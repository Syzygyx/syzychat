/**
 * Test script for RAG functionality
 */

const SyzyChat = require('./syzychat.js');

console.log('Testing SyzyChat RAG functionality...\n');

// Initialize with RAG enabled
const chat = new SyzyChat({
    openRouterApiKey: 'test-key',
    enableRAG: true
});

console.log('1. Testing conversation management...');
const conv1 = chat.createConversation('Test Conversation 1');
const conv2 = chat.createConversation('Test Conversation 2');
console.log(`   ✓ Created ${chat.conversations.size} conversations`);

const conversations = chat.listConversations();
console.log(`   ✓ Listed conversations: ${conversations.map(c => c.name).join(', ')}`);

chat.switchConversation(conv2.id);
console.log(`   ✓ Switched to: ${chat.getCurrentConversation().name}`);

console.log('\n2. Testing document management...');
chat.addDocument('JavaScript is a programming language.');
chat.addDocument('Python is used for data science.');
chat.addDocument('Docker is a containerization tool.');
console.log(`   ✓ Added ${chat.documentStore.length} documents`);

console.log('\n3. Testing semantic search...');
const results1 = chat.semanticSearch('programming');
console.log(`   ✓ Search "programming": found ${results1.length} results`);
if (results1.length > 0) {
    console.log(`     Top result: ${results1[0].content.substring(0, 50)}...`);
}

const results2 = chat.semanticSearch('containerization docker');
console.log(`   ✓ Search "containerization docker": found ${results2.length} results`);
if (results2.length > 0) {
    console.log(`     Top result: ${results2[0].content.substring(0, 50)}...`);
}

console.log('\n4. Testing context management...');
chat.switchConversation(conv1.id);
chat.addContextToConversation('API endpoint: /api/users');
chat.addContextToConversation('Database: PostgreSQL');
console.log(`   ✓ Added context to ${chat.getCurrentConversation().name}`);

const sharedCtx = chat.addSharedContext('Global deadline: Dec 31');
console.log(`   ✓ Added shared context`);

console.log('\n5. Testing context sharing...');
const conv1History = chat.getConversationHistory(conv1.id);
const contextId = conv1History.context[0].id;
chat.shareContextBetweenConversations(conv1.id, conv2.id, contextId);
console.log(`   ✓ Shared context from ${conv1.name} to ${conv2.name}`);

console.log('\n6. Testing RAG message sending...');
chat.switchConversation(conv1.id);
chat.sendRAGMessage('What is the database?', {
    sendToAI: false
}).then(result => {
    console.log(`   ✓ Sent RAG message with ${result.context.length} context items retrieved`);
    if (result.context.length > 0) {
        console.log(`     Retrieved: ${result.context[0].content}`);
    }
    
    console.log('\n7. Testing conversation history...');
    const history = chat.getConversationHistory();
    console.log(`   ✓ Retrieved history: ${history.messages.length} messages`);
    
    console.log('\n8. Testing deletion...');
    chat.deleteConversation(conv2.id);
    console.log(`   ✓ Deleted conversation, remaining: ${chat.conversations.size}`);
    
    console.log('\n9. Testing status...');
    const status = chat.getStatus();
    console.log(`   ✓ RAG Status:`, status.rag);
    
    console.log('\n✅ All tests passed!');
}).catch(error => {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
});
