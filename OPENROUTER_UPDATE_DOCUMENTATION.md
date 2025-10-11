# OpenRouter Prompt and Tools Update Documentation

## Overview

This document describes the updates made to the OpenRouter AI integration in SyzyChat to reflect all supported features and capabilities. The system prompt has been enhanced to provide comprehensive guidance to the AI about available formatting and visualization options.

## Changes Made

### 1. Updated System Prompts

Updated the OpenRouter system prompts in three files to include comprehensive feature descriptions:

- **syzychat.js** - Main library file
- **lambda-handler.js** - Lambda function handler
- **lambda-package/lambda-handler.js** - Lambda package handler

### 2. Features Documented in System Prompt

The updated system prompt now describes the following features:

#### Mermaid Diagrams
- **Supported Types:** Flowcharts, Sequence diagrams, Class diagrams, State diagrams, Entity Relationship diagrams, Gantt charts, Pie charts, Git graphs
- **Usage:** AI responds with Mermaid syntax wrapped in ```mermaid code blocks
- **Example Provided:** Sample flowchart with decision nodes

#### Markdown Rendering
- **Supported Elements:** Headers, Bold/Italic text, Lists, Code blocks, Links, Images, Tables, Blockquotes
- **Usage:** Full markdown syntax support for structured text content

#### Electronic Schematics
- **Supported Components:**
  - RESISTOR/R (e.g., R1 220Ω)
  - CAPACITOR/C (e.g., C1 100µF)
  - INDUCTOR/L (e.g., L1 10mH)
  - LED (e.g., D1 Red)
  - BATTERY/V (e.g., V1 9V)
  - GROUND/GND
- **Usage:** Text-based circuit descriptions with component specifications

#### Emoji Support
- **Supported Shortcodes:** :smile:, :heart:, :thumbsup:, :rocket:, :fire:, :star:, :check:, :warning:
- **Usage:** Emoji shortcodes in AI responses for engaging communication

#### HTML Rendering
- **Usage:** Safe HTML content rendering for rich formatting

#### RAG Multi-Conversation Support
- **Features:** Context sharing across conversations, semantic search, document storage
- **Usage:** Enhanced context-aware responses

### 3. Response Guidelines

The system prompt includes guidelines for the AI to:
- Use appropriate formatting based on user requests
- Prefer Mermaid diagrams for visual representations
- Use markdown for structured text content
- Use emoji shortcodes for engaging responses
- Ensure technical diagrams are syntactically correct
- Use proper electronic schematic format for circuit requests

## Testing

### Automated Tests

A comprehensive test suite has been created in `test-openrouter-prompt.js` that validates:

1. **System Prompt Content** - Ensures all required features are mentioned
2. **Prompt Structure** - Validates system role, examples, and guidelines
3. **Consistency** - Confirms all files have matching prompts
4. **Token Configuration** - Verifies max_tokens (1000) and temperature (0.7)
5. **Error Handling** - Confirms robust error handling for 401, 429, 402 status codes

**Test Results:**
```
✅ All system prompts include comprehensive features (9/10 features detected)
✅ Prompt structure is correct with examples and guidelines
✅ All three files are consistent
✅ Token configuration is appropriate
✅ Error handling is robust
```

### Manual Testing Instructions

To manually test the updated OpenRouter integration:

#### Prerequisites
1. Obtain an OpenRouter API key from https://openrouter.ai/
2. Set up environment variable or configure in code:
   ```bash
   export SYZYCHAT_OPEN_ROUTER_API_KEY=your-api-key
   ```

#### Test Cases

**Test 1: Mermaid Diagram Generation**
```javascript
const chat = new SyzyChat({ openRouterApiKey: 'your-key' });
await chat.initialize();

const response = await chat.sendToOpenRouter(
    'Create a flowchart showing a simple login process',
    { model: 'openai/gpt-3.5-turbo' }
);

// Expected: Response should contain Mermaid syntax in ```mermaid blocks
console.log(response.message);
```

**Test 2: Emoji Usage**
```javascript
const response = await chat.sendToOpenRouter(
    'Give me an encouraging message for a developer',
    { model: 'openai/gpt-3.5-turbo' }
);

// Expected: Response should include emoji shortcodes like :rocket: :fire:
console.log(response.message);
```

**Test 3: Markdown Formatting**
```javascript
const response = await chat.sendToOpenRouter(
    'Explain three benefits of using markdown in 3 points',
    { model: 'openai/gpt-3.5-turbo' }
);

// Expected: Response should use markdown headers, lists, bold/italic
console.log(response.message);
```

**Test 4: Circuit/Schematic Understanding**
```javascript
const response = await chat.sendToOpenRouter(
    'Describe the components needed for a simple LED circuit',
    { model: 'openai/gpt-3.5-turbo' }
);

// Expected: Response should mention RESISTOR, LED, BATTERY, GROUND
console.log(response.message);
```

**Test 5: Error Handling**
```javascript
// Test with invalid API key
const chat = new SyzyChat({ openRouterApiKey: 'invalid-key' });
try {
    await chat.sendToOpenRouter('Hello');
} catch (error) {
    // Expected: "Invalid API key" or "Authentication failed" error
    console.log(error.message);
}
```

## Integration with Existing Features

### Rendering Pipeline

The updated OpenRouter responses integrate seamlessly with existing rendering features:

1. **Mermaid Responses** → Automatically rendered by `renderMermaid()`
2. **Markdown Content** → Processed by `renderMarkdown()`
3. **Emoji Shortcodes** → Converted by `renderEmoji()`
4. **Circuit Descriptions** → Visualized by `renderSchematic()`

### Example Integration

```javascript
// Initialize SyzyChat with all features
const chat = new SyzyChat({
    openRouterApiKey: 'your-key',
    enableMarkdown: true,
    enableMermaid: true,
    enableEmoji: true,
    enableSchematic: true,
    enableHTML: true
});

await chat.initialize();

// Get AI response
const response = await chat.sendToOpenRouter(
    'Create a sequence diagram for a REST API call'
);

// Process and render the response
const rendered = chat.processMessage(response.message, 'markdown');
// Mermaid diagrams in the response will be automatically rendered!

document.getElementById('output').appendChild(rendered);
```

## Configuration Options

### Token Limits
- **Default:** 1000 tokens
- **Configurable:** Pass `maxTokens` in options
- **Recommendation:** Increase for complex diagrams (1500-2000 tokens)

```javascript
const response = await chat.sendToOpenRouter(message, {
    maxTokens: 2000,  // For complex responses
    temperature: 0.7
});
```

### Temperature
- **Default:** 0.7
- **Range:** 0.0 (deterministic) to 1.0 (creative)
- **Recommendation:** 0.7 for balanced responses

## Error Handling

The implementation includes robust error handling:

| Status Code | Error | Description |
|------------|-------|-------------|
| 401 | Authentication Failed | Invalid or missing API key |
| 429 | Rate Limit Exceeded | Too many requests, retry later |
| 402 | Insufficient Credits | Add funds to OpenRouter account |
| Other | API Error | Generic error with details |

All errors are logged with masked API keys for security.

## Security Considerations

1. **API Key Masking** - Keys are automatically masked in logs (e.g., `sk-o***r123`)
2. **Environment Variables** - Supports secure configuration via env vars
3. **Validation** - Placeholder API keys are detected and warned about
4. **Error Messages** - Provide helpful guidance without exposing sensitive data

## Performance Considerations

1. **Token Usage** - Default 1000 tokens balances cost and quality
2. **Temperature** - 0.7 provides good balance of creativity and accuracy
3. **Caching** - Consider implementing response caching for repeated queries
4. **Rate Limits** - Implement client-side rate limiting to avoid 429 errors

## Future Enhancements

Potential improvements for the OpenRouter integration:

1. **Streaming Responses** - Implement streaming for real-time output
2. **Context Management** - Add conversation history to prompts
3. **Tool Use** - Implement OpenRouter's function calling for dynamic features
4. **Model Selection** - Add UI for selecting different AI models
5. **Prompt Templates** - Create specialized prompts for specific use cases
6. **Token Optimization** - Implement adaptive token limits based on request type

## Troubleshooting

### Common Issues

**Issue: "OpenRouter API key not configured"**
- Solution: Set the API key via environment variable or options

**Issue: "Rate limit exceeded"**
- Solution: Wait and retry, or upgrade OpenRouter plan

**Issue: Diagrams not rendering**
- Solution: Ensure `enableMermaid: true` and Mermaid library is loaded

**Issue: Emoji not converting**
- Solution: Ensure `enableEmoji: true` and response is processed through `renderEmoji()`

## References

- [OpenRouter API Documentation](https://openrouter.ai/docs)
- [Mermaid Documentation](https://mermaid.js.org/)
- [SyzyChat README](./README.md)
- [Test File](./test-openrouter-prompt.js)

## Changelog

### Version 1.0 (Current)
- ✅ Added comprehensive system prompt with all features
- ✅ Updated prompt in all three files (syzychat.js, lambda-handler.js, lambda-package)
- ✅ Included examples for Mermaid diagrams
- ✅ Added response guidelines
- ✅ Documented all supported features
- ✅ Created comprehensive test suite
- ✅ Verified error handling
- ✅ Ensured consistency across files

## Support

For issues or questions:
1. Check the [GitHub issue tracker](https://github.com/Syzygyx/syzychat/issues)
2. Review the [README](./README.md) for configuration help
3. Run the test suite: `node test-openrouter-prompt.js`
4. Enable debug logging: `console.log('OpenRouter response:', response)`
