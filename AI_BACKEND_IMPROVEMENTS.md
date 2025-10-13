# AI Backend Improvements

This document outlines the improvements made to the SyzyChat AI backend for enhanced reliability, performance, and error handling.

## Overview

The AI backend has been significantly improved to provide a more robust and reliable experience for users. These improvements address CORS issues, payload format mismatches, error handling, and add comprehensive testing.

## Key Improvements

### 1. Frontend Improvements (syzychat.js)

#### Fixed Payload Format Mismatch
- **Issue**: `checkAIStatus()` was sending `{messages: [...]}` while backend expected `{message: "..."}`
- **Fix**: Updated to send `{message: "test"}` for consistency
- **Impact**: AI status checks now work correctly

#### Added Timeout Handling
- All backend requests now have timeout protection:
  - `checkAIStatus()`: 10 second timeout
  - `getAIResponse()`: 30 second timeout  
  - `generateConversationTitle()`: 15 second timeout
- Uses `AbortController` API for proper request cancellation
- User-friendly timeout error messages

#### Implemented Retry Logic
- `getAIResponse()` now retries failed requests up to 2 times
- Exponential backoff (1s, 2s delays between retries)
- Skips retries for timeout errors
- Improves reliability for transient network issues

#### Enhanced Error Handling
- Better error messages for users:
  - "AI request timed out. Please try again."
  - "Unable to connect to AI service. Please check your internet connection."
  - "AI backend not configured"
- Detailed logging for debugging
- Proper error propagation

#### Improved Title Generation
- No longer records title generation failures as critical errors
- Falls back to simple title generation silently
- Removes quotes from AI-generated titles automatically
- Better timeout handling (15s vs 30s for messages)

#### Better Response Validation
- Validates response structure before processing
- Checks for required fields (`success`, `response`)
- Logs warnings for unexpected response formats
- Graceful degradation on validation failures

### 2. Backend Improvements (lambda-function-improved.js)

#### Enhanced CORS Handling
- Properly handles OPTIONS preflight requests
- Correct CORS headers on all responses:
  - `Access-Control-Allow-Origin: *`
  - `Access-Control-Allow-Headers: Content-Type, Authorization`
  - `Access-Control-Allow-Methods: POST, OPTIONS, GET`
- Added GET endpoint for health checks

#### Better Request Validation
- Validates JSON parsing with try-catch
- Checks message type (must be string)
- Enforces message length limit (10,000 characters)
- Returns appropriate 400 errors for invalid input

#### Improved Error Responses
- Structured error responses with details
- Better logging for debugging
- HTTP status codes align with error types
- User-friendly error messages

#### Timeout Protection
- 25 second timeout for OpenRouter API calls
- Prevents hanging requests
- Returns timeout error to client

#### Enhanced Logging
- Logs request/response sizes
- Tracks API response status
- Logs errors with context
- Helps with debugging production issues

### 3. Testing Infrastructure

#### Comprehensive Test Suite (tests/test-ai-backend.js)
Tests cover:
1. **AI Status Check**: Verifies backend URL configuration and status checking
2. **Message Response**: Tests end-to-end message sending and response
3. **Error Handling**: Validates error catching with invalid backend
4. **Timeout Logic**: Confirms timeout mechanisms are in place
5. **Title Generation**: Tests conversation title generation
6. **Status Light**: Verifies UI status indicator updates

Run tests with:
```bash
npm install playwright
node tests/test-ai-backend.js
```

#### Mock Backend Server (tests/mock-backend.js)
- Local HTTP server for development and testing
- Simulates Lambda backend behavior
- Proper CORS handling
- Realistic response delays (500ms)
- Request logging and statistics

Run mock backend:
```bash
node tests/mock-backend.js
```

Then update `config.js`:
```javascript
window.SYZYCHAT_CONFIG = {
    backendUrl: 'http://localhost:3000',
};
```

### 4. Documentation

#### Lambda Deployment Guide
To deploy the improved Lambda function:

1. **Update Lambda Function Code**:
   ```bash
   # Copy improved function
   cp lambda-function-improved.js lambda-function.js
   
   # If using AWS CLI:
   zip function.zip lambda-function-improved.js
   aws lambda update-function-code \
     --function-name syzychat-backend \
     --zip-file fileb://function.zip
   ```

2. **Verify Environment Variables**:
   Ensure `OPENROUTER_API_KEY` is set in Lambda environment variables.

3. **Test the Deployment**:
   ```bash
   curl -X POST https://YOUR_LAMBDA_URL/ \
     -H "Content-Type: application/json" \
     -d '{"message": "test"}'
   ```

#### Testing Guide

**Manual Testing Steps**:
1. Open `chat.html` in browser
2. Open browser console (F12)
3. Check for CORS errors - should be none
4. Send a test message
5. Verify AI response appears
6. Check AI status light (should be green/online)

**Automated Testing**:
```bash
# Install dependencies
npm install playwright

# Run AI backend tests
node tests/test-ai-backend.js

# Run with visible browser (for debugging)
HEADLESS=false node tests/test-ai-backend.js
```

## Breaking Changes

None. All improvements are backward compatible.

## Migration Guide

### For Existing Deployments

1. **Update syzychat.js** on your website
2. **Deploy improved Lambda function** (optional but recommended)
3. **Test the integration** using the test suite
4. **Monitor logs** for any issues

### For New Deployments

Follow the standard deployment guide with the new files:
- Use `syzychat.js` (already updated)
- Deploy `lambda-function-improved.js` as your Lambda function
- Set `OPENROUTER_API_KEY` environment variable
- Update `config.js` with your Lambda URL

## Performance Improvements

- **Reduced Failed Requests**: Retry logic handles transient failures
- **Faster Failure Detection**: Timeout protection prevents hanging
- **Better Error Recovery**: Errors don't cascade to unrelated operations
- **Optimized Title Generation**: Doesn't block critical operations

## Security Improvements

- **Input Validation**: Prevents malformed requests from reaching OpenRouter
- **Message Length Limits**: Protects against abuse
- **Better Error Messages**: Don't leak sensitive information
- **Proper CORS**: Prevents unauthorized cross-origin requests

## Monitoring and Debugging

### Frontend Logging
All backend operations log to browser console:
```javascript
// Success
console.log('OpenRouter response successful');

// Errors
console.error('AI status check failed:', error);
console.warn('Lambda backend returned status 500');
```

### Backend Logging
Lambda function logs to CloudWatch:
```javascript
// Request tracking
console.log('Received event:', JSON.stringify(event));

// Response tracking
console.log('OpenRouter response status:', res.statusCode);

// Error tracking
console.error('OpenRouter API failed:', error);
```

## Troubleshooting

### Issue: CORS Errors
**Symptom**: "CORS policy: No 'Access-Control-Allow-Origin' header"
**Solution**: 
1. Deploy `lambda-function-improved.js` 
2. Verify Lambda Function URL settings allow all origins
3. Check CloudWatch logs for request/response headers

### Issue: Timeouts
**Symptom**: "AI request timed out"
**Solution**:
1. Check Lambda timeout setting (should be 30+ seconds)
2. Check OpenRouter API status
3. Verify network connectivity
4. Check CloudWatch logs for slow responses

### Issue: No Response
**Symptom**: Spinner keeps spinning, no AI response
**Solution**:
1. Open browser console, check for errors
2. Verify `backendUrl` in config.js is correct
3. Test Lambda URL directly with curl
4. Check AI status light indicator

### Issue: Empty Responses
**Symptom**: Response area is blank
**Solution**:
1. Check CloudWatch logs for backend errors
2. Verify OpenRouter API key is valid
3. Check response format in network tab
4. Ensure response has `success: true` and `response` field

## Future Enhancements

Potential improvements for future versions:
- [ ] Add response streaming for longer responses
- [ ] Implement request rate limiting on frontend
- [ ] Add response caching for repeated queries
- [ ] Support conversation context/history
- [ ] Add model selection in UI
- [ ] Implement token usage tracking
- [ ] Add A/B testing for different prompts
- [ ] Support file attachments in messages

## Support

For issues or questions:
1. Check this documentation
2. Run the test suite
3. Check browser console for errors
4. Review CloudWatch logs (Lambda)
5. Open an issue on GitHub with logs and error details
