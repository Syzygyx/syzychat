const { pipeline } = require('@xenova/transformers');

/**
 * RAGEngine - Retrieval-Augmented Generation engine for cross-conversation context
 */
class RAGEngine {
  constructor() {
    this.embeddings = new Map(); // messageId -> embedding vector
    this.messageIndex = new Map(); // messageId -> message metadata
    this.embeddingModel = null;
    this.isInitialized = false;
  }

  /**
   * Initialize the embedding model
   */
  async initialize() {
    if (this.isInitialized) {
      return;
    }

    try {
      // Use a lightweight sentence transformer model
      this.embeddingModel = await pipeline(
        'feature-extraction',
        'Xenova/all-MiniLM-L6-v2'
      );
      this.isInitialized = true;
      console.log('RAG Engine initialized successfully with transformer model');
    } catch (error) {
      console.warn('Failed to initialize transformer model, using fallback embedding:', error.message);
      // Fallback to simple TF-IDF like embeddings
      this.embeddingModel = null;
      this.isInitialized = true;
      console.log('RAG Engine initialized with fallback embedding method');
    }
  }

  /**
   * Generate embedding for a text
   * @param {string} text - Input text
   * @returns {Array} Embedding vector
   */
  async generateEmbedding(text) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      if (this.embeddingModel) {
        const output = await this.embeddingModel(text, { pooling: 'mean', normalize: true });
        return Array.from(output.data);
      } else {
        // Fallback: Simple hash-based embedding
        return this.generateSimpleEmbedding(text);
      }
    } catch (error) {
      console.error('Failed to generate embedding:', error);
      // Return simple embedding as fallback
      return this.generateSimpleEmbedding(text);
    }
  }

  /**
   * Generate a simple embedding using character n-grams and word statistics
   * @param {string} text - Input text
   * @returns {Array} Embedding vector
   */
  generateSimpleEmbedding(text) {
    const embeddingSize = 128;
    const embedding = new Array(embeddingSize).fill(0);
    
    // Limit text length to prevent DoS
    const maxLength = 10000;
    const safeText = text.slice(0, maxLength);
    
    const words = safeText.toLowerCase().split(/\s+/).slice(0, 1000); // Limit words
    
    // Character-level features (bounded)
    const charLength = Math.min(safeText.length, maxLength);
    for (let i = 0; i < charLength; i++) {
      const charCode = safeText.charCodeAt(i);
      const index = charCode % embeddingSize;
      embedding[index] += 1;
    }
    
    // Word-level features (bounded)
    words.forEach((word, wordIdx) => {
      const wordLength = Math.min(word.length, 100); // Limit word length
      for (let i = 0; i < wordLength; i++) {
        const charCode = word.charCodeAt(i);
        const index = (charCode + wordIdx) % embeddingSize;
        embedding[index] += 0.5;
      }
    });
    
    // Normalize the embedding
    const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map(val => norm > 0 ? val / norm : 0);
  }

  /**
   * Calculate cosine similarity between two vectors
   * @param {Array} vecA - First vector
   * @param {Array} vecB - Second vector
   * @returns {number} Cosine similarity score (0-1)
   */
  cosineSimilarity(vecA, vecB) {
    if (vecA.length !== vecB.length) {
      throw new Error('Vectors must have the same length');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * Index a message for RAG retrieval
   * @param {Object} message - Message object with id, content, conversationId, etc.
   */
  async indexMessage(message) {
    if (!message.id || !message.content) {
      return;
    }

    try {
      const embedding = await this.generateEmbedding(message.content);
      this.embeddings.set(message.id, embedding);
      this.messageIndex.set(message.id, {
        id: message.id,
        content: message.content,
        conversationId: message.conversationId,
        conversationName: message.conversationName,
        role: message.role,
        timestamp: message.timestamp
      });
    } catch (error) {
      console.error('Failed to index message:', error);
    }
  }

  /**
   * Index multiple messages at once
   * @param {Array} messages - Array of message objects
   */
  async indexMessages(messages) {
    const promises = messages.map(message => this.indexMessage(message));
    await Promise.all(promises);
  }

  /**
   * Search for relevant context across all indexed messages
   * @param {string} query - Search query
   * @param {number} topK - Number of top results to return
   * @param {string} excludeConversationId - Conversation ID to exclude from results
   * @returns {Array} Array of relevant messages with similarity scores
   */
  async search(query, topK = 5, excludeConversationId = null) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (this.embeddings.size === 0) {
      return [];
    }

    try {
      const queryEmbedding = await this.generateEmbedding(query);
      const results = [];

      for (const [messageId, embedding] of this.embeddings.entries()) {
        const metadata = this.messageIndex.get(messageId);
        
        // Skip messages from excluded conversation
        if (excludeConversationId && metadata.conversationId === excludeConversationId) {
          continue;
        }

        const similarity = this.cosineSimilarity(queryEmbedding, embedding);
        results.push({
          ...metadata,
          similarity
        });
      }

      // Sort by similarity and return top K
      results.sort((a, b) => b.similarity - a.similarity);
      return results.slice(0, topK);
    } catch (error) {
      console.error('Failed to search:', error);
      return [];
    }
  }

  /**
   * Get contextual suggestions for a conversation
   * @param {string} conversationId - Current conversation ID
   * @param {string} recentContext - Recent messages from current conversation
   * @param {number} topK - Number of suggestions to return
   * @returns {Array} Array of relevant messages from other conversations
   */
  async getSuggestedContext(conversationId, recentContext, topK = 3) {
    return await this.search(recentContext, topK, conversationId);
  }

  /**
   * Clear all indexed data
   */
  clearIndex() {
    this.embeddings.clear();
    this.messageIndex.clear();
  }

  /**
   * Get index statistics
   * @returns {Object} Statistics about indexed messages
   */
  getStats() {
    return {
      totalMessages: this.embeddings.size,
      isInitialized: this.isInitialized
    };
  }
}

module.exports = RAGEngine;
