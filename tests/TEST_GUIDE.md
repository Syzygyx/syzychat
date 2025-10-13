# SyzyChat AI Backend Testing Guide

This guide explains how to test the AI backend improvements and ensure everything is working correctly.

## Test Files

### 1. test-lambda-function.js
Unit tests for the Lambda function that don't require deployment or network access.
- Tests CORS preflight handling
- Tests request validation
- Tests error handling
- Tests response format

**Run with:**
```bash
node tests/test-lambda-function.js
```

**Expected output:** 6/6 tests passing

### 2. test-ai-backend.js
Integration tests for the AI backend that test the full stack including the frontend.
- Tests AI status checking
- Tests message sending and responses
- Tests error handling
- Tests timeout logic
- Tests conversation title generation
- Tests AI status light updates

**Requirements:**
```bash
npm install playwright
npx playwright install chromium
```

**Run with:**
```bash
node tests/test-ai-backend.js
```

**Note:** These tests require the deployed Lambda backend to be accessible.

### 3. mock-backend.js
Mock HTTP server that simulates the Lambda backend for local development and testing.
- Proper CORS handling
- Request/response logging
- Simulates AI responses
- Handles edge cases

**Run with:**
```bash
node tests/mock-backend.js
```

Then update `config.js`:
```javascript
window.SYZYCHAT_CONFIG = {
    backendUrl: 'http://localhost:3000',
};
```

## Test Results

### Lambda Function Unit Tests ✅

All 6 unit tests pass successfully:

```
=================================
Lambda Function Unit Tests
=================================

Test: OPTIONS preflight request
  ✓ PASSED

Test: GET health check
  ✓ PASSED

Test: POST with valid message
  ✓ PASSED

Test: POST with missing message
  ✓ PASSED

Test: POST with invalid JSON
  ✓ PASSED

Test: POST without API key
  ✓ PASSED

=================================
Test Summary
=================================
Total: 6
Passed: 6 ✓
Failed: 0 ✗
Success Rate: 100.0%
```

### Mock Backend Tests ✅

The mock backend successfully handles:
- ✅ OPTIONS preflight requests with proper CORS headers
- ✅ POST requests with valid message payload
- ✅ Returns properly formatted JSON responses
- ✅ Logs all requests for debugging

Example successful request:
```bash
curl -X POST http://localhost:3000/ \
  -H "Content-Type: application/json" \
  -d '{"message": "test"}'
```

Response:
```json
{
  "success": true,
  "response": "This is a simulated response from the AI backend...",
  "agent": "syzychat_mock_agent",
  "timestamp": "2025-10-13T02:56:49.726Z",
  "model": "mock-model",
  "usage": {
    "prompt_tokens": 4,
    "completion_tokens": 101,
    "total_tokens": 105,
    "cost": 0
  }
}
```

## Testing Workflow

### For Local Development

1. **Start the mock backend:**
   ```bash
   node tests/mock-backend.js
   ```

2. **Update config.js:**
   ```javascript
   window.SYZYCHAT_CONFIG = {
       backendUrl: 'http://localhost:3000',
   };
   ```

3. **Open chat.html in your browser**

4. **Test the following:**
   - Send a message
   - Verify AI response appears
   - Check AI status light (should be green)
   - Check browser console for errors (should be none)
   - Try sending multiple messages
   - Test different message types

### For Lambda Deployment Testing

1. **Deploy the improved Lambda function:**
   ```bash
   # Copy improved function
   cp lambda-function-improved.js lambda-function.js
   
   # Deploy using your preferred method
   # (AWS CLI, Serverless Framework, AWS Console, etc.)
   ```

2. **Update config.js with Lambda URL:**
   ```javascript
   window.SYZYCHAT_CONFIG = {
       backendUrl: 'https://YOUR_LAMBDA_URL.amazonaws.com',
   };
   ```

3. **Run unit tests:**
   ```bash
   node tests/test-lambda-function.js
   ```

4. **Run integration tests (if Playwright is available):**
   ```bash
   node tests/test-ai-backend.js
   ```

5. **Manual testing:**
   - Open chat.html
   - Send messages
   - Verify responses
   - Check browser console
   - Check CloudWatch logs

### For CI/CD Pipeline

1. **Pre-deployment:**
   ```bash
   node tests/test-lambda-function.js
   ```

2. **Post-deployment:**
   ```bash
   # Test health endpoint
   curl https://YOUR_LAMBDA_URL.amazonaws.com/
   
   # Test message endpoint
   curl -X POST https://YOUR_LAMBDA_URL.amazonaws.com/ \
     -H "Content-Type: application/json" \
     -d '{"message": "test"}'
   ```

3. **Integration tests:**
   ```bash
   node tests/test-ai-backend.js
   ```

## Manual Testing Checklist

### Basic Functionality
- [ ] Chat loads without errors
- [ ] AI status check runs on load
- [ ] AI status light appears and shows correct status
- [ ] Can send a message
- [ ] Receive AI response within 30 seconds
- [ ] Response appears in chat correctly
- [ ] Conversation title is generated

### Error Handling
- [ ] Invalid backend URL shows user-friendly error
- [ ] Network timeout shows appropriate message
- [ ] Backend error shows appropriate message
- [ ] Errors don't crash the application
- [ ] Can recover from errors by sending new message

### CORS
- [ ] No CORS errors in browser console
- [ ] OPTIONS preflight succeeds
- [ ] POST requests succeed
- [ ] All responses include CORS headers

### Performance
- [ ] AI status check completes in <10 seconds
- [ ] Message responses arrive in <30 seconds
- [ ] Title generation doesn't block message sending
- [ ] Retry logic works for transient failures
- [ ] Timeouts prevent hanging requests

## Troubleshooting Test Failures

### Unit Tests Fail

**Problem:** Lambda function tests fail
**Solution:**
1. Check that `lambda-function-improved.js` exists
2. Verify Node.js version (should be 14+)
3. Check for syntax errors in Lambda function
4. Review error messages for specific issues

### Mock Backend Won't Start

**Problem:** Port 3000 already in use
**Solution:**
```bash
# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
# Edit mock-backend.js and change port variable
```

### Integration Tests Fail

**Problem:** Playwright not installed
**Solution:**
```bash
npm install playwright
npx playwright install chromium
```

**Problem:** Backend not accessible
**Solution:**
1. Verify backend URL in config.js
2. Check Lambda function is deployed
3. Test backend directly with curl
4. Check CloudWatch logs for errors

### CORS Errors

**Problem:** CORS policy errors in browser
**Solution:**
1. Verify Lambda function includes CORS headers
2. Deploy improved Lambda function
3. Check Lambda Function URL settings
4. Test OPTIONS request with curl

## Adding New Tests

### Unit Tests

Add to `test-lambda-function.js`:

```javascript
{
    name: 'Your test name',
    event: {
        httpMethod: 'POST',
        body: JSON.stringify({ message: 'test' })
    },
    env: {
        OPENROUTER_API_KEY: 'test-key'
    },
    expected: {
        statusCode: 200,
        hasHeaders: true,
        hasCorsHeaders: true,
        bodyContains: 'success'
    }
}
```

### Integration Tests

Add to `test-ai-backend.js`:

```javascript
await runTest('Your test name', async () => {
    const page = await browser.newPage();
    try {
        await page.goto(TEST_CONFIG.url);
        // Your test logic here
        return true;
    } finally {
        await page.close();
    }
}, results);
```

## Continuous Monitoring

### Metrics to Track
- Request success rate
- Average response time
- Error rate by type
- CORS error frequency
- Timeout frequency

### CloudWatch Logs
Monitor for:
- "OPENROUTER_API_KEY not configured"
- "OpenRouter API failed"
- "Request timed out"
- "Invalid JSON"

### Frontend Console
Monitor for:
- "AI status check failed"
- "Lambda backend request failed"
- "AI service unavailable"
- CORS policy errors

## Support

For issues or questions:
1. Check this testing guide
2. Run the test suite
3. Check browser console for errors
4. Review CloudWatch logs (Lambda)
5. Consult AI_BACKEND_IMPROVEMENTS.md
6. Open an issue on GitHub with test results and logs
