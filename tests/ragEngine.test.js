// Mock the transformers library
jest.mock('@xenova/transformers', () => ({
  pipeline: jest.fn(async () => {
    return async (text, options) => {
      // Return a mock embedding - deterministic based on text length
      const length = text.length;
      const mockEmbedding = new Float32Array(384);
      for (let i = 0; i < 384; i++) {
        mockEmbedding[i] = Math.sin(i * length / 100);
      }
      return { data: mockEmbedding };
    };
  })
}));

const RAGEngine = require('../src/modules/ragEngine');

describe('RAGEngine', () => {
  let engine;

  beforeEach(() => {
    engine = new RAGEngine();
  });

  describe('Initialization', () => {
    test('should initialize successfully', async () => {
      await engine.initialize();
      expect(engine.isInitialized).toBe(true);
    });

    test('should not initialize twice', async () => {
      await engine.initialize();
      await engine.initialize(); // Should not throw
      expect(engine.isInitialized).toBe(true);
    });
  });

  describe('Embeddings', () => {
    test('should generate embeddings for text', async () => {
      const embedding = await engine.generateEmbedding('Hello world');
      
      expect(embedding).toBeDefined();
      expect(Array.isArray(embedding)).toBe(true);
      expect(embedding.length).toBeGreaterThan(0);
    });

    test('should calculate cosine similarity', () => {
      const vecA = [1, 0, 0];
      const vecB = [1, 0, 0];
      const similarity = engine.cosineSimilarity(vecA, vecB);
      
      expect(similarity).toBeCloseTo(1.0, 5);
    });

    test('should calculate cosine similarity for different vectors', () => {
      const vecA = [1, 0, 0];
      const vecB = [0, 1, 0];
      const similarity = engine.cosineSimilarity(vecA, vecB);
      
      expect(similarity).toBeCloseTo(0.0, 5);
    });
  });

  describe('Indexing', () => {
    test('should index a message', async () => {
      const message = {
        id: 'msg1',
        content: 'Hello world',
        conversationId: 'conv1',
        conversationName: 'Test Chat',
        role: 'user',
        timestamp: new Date().toISOString()
      };

      await engine.indexMessage(message);
      
      expect(engine.embeddings.has('msg1')).toBe(true);
      expect(engine.messageIndex.has('msg1')).toBe(true);
    });

    test('should index multiple messages', async () => {
      const messages = [
        {
          id: 'msg1',
          content: 'Hello world',
          conversationId: 'conv1',
          conversationName: 'Test Chat',
          role: 'user',
          timestamp: new Date().toISOString()
        },
        {
          id: 'msg2',
          content: 'Hi there',
          conversationId: 'conv2',
          conversationName: 'Another Chat',
          role: 'assistant',
          timestamp: new Date().toISOString()
        }
      ];

      await engine.indexMessages(messages);
      
      expect(engine.embeddings.size).toBe(2);
    });
  });

  describe('Search', () => {
    beforeEach(async () => {
      const messages = [
        {
          id: 'msg1',
          content: 'How to implement authentication in Node.js',
          conversationId: 'conv1',
          conversationName: 'Node Discussion',
          role: 'user',
          timestamp: new Date().toISOString()
        },
        {
          id: 'msg2',
          content: 'Best practices for React components',
          conversationId: 'conv2',
          conversationName: 'React Discussion',
          role: 'user',
          timestamp: new Date().toISOString()
        },
        {
          id: 'msg3',
          content: 'Using JWT tokens for authentication',
          conversationId: 'conv1',
          conversationName: 'Node Discussion',
          role: 'assistant',
          timestamp: new Date().toISOString()
        }
      ];

      await engine.indexMessages(messages);
    });

    test('should search for relevant messages', async () => {
      const results = await engine.search('authentication security', 5);
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0]).toHaveProperty('similarity');
      expect(results[0]).toHaveProperty('content');
    });

    test('should return top K results', async () => {
      const results = await engine.search('React Node.js', 2);
      
      expect(results.length).toBeLessThanOrEqual(2);
    });

    test('should exclude conversation from search', async () => {
      const results = await engine.search('authentication', 5, 'conv1');
      
      const hasExcluded = results.some(r => r.conversationId === 'conv1');
      expect(hasExcluded).toBe(false);
    });

    test('should get suggested context', async () => {
      const suggestions = await engine.getSuggestedContext(
        'conv2',
        'authentication security',
        3
      );
      
      expect(Array.isArray(suggestions)).toBe(true);
      const hasCurrentConv = suggestions.some(s => s.conversationId === 'conv2');
      expect(hasCurrentConv).toBe(false);
    });
  });

  describe('Management', () => {
    test('should clear index', async () => {
      const message = {
        id: 'msg1',
        content: 'Test message',
        conversationId: 'conv1',
        conversationName: 'Test',
        role: 'user',
        timestamp: new Date().toISOString()
      };

      await engine.indexMessage(message);
      engine.clearIndex();
      
      expect(engine.embeddings.size).toBe(0);
      expect(engine.messageIndex.size).toBe(0);
    });

    test('should get stats', async () => {
      const stats = engine.getStats();
      
      expect(stats).toHaveProperty('totalMessages');
      expect(stats).toHaveProperty('isInitialized');
    });
  });
});
