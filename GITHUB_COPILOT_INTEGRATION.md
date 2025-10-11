# GitHub Copilot Commands Integration

This document describes the GitHub Copilot commands integration with LangChain.js in SyzyChat.

## Overview

SyzyChat now supports GitHub operations through LangChain.js using special commands. These commands allow users to interact with GitHub repositories directly from the chat interface.

## Supported Commands

### `/create-pr` - Create Pull Request

Creates a new pull request in the configured repository.

**Syntax:**
```
/create-pr <title> | <body> | <base> | <head>
```

**Parameters:**
- `title`: Title of the pull request
- `body`: Description/body of the pull request
- `base`: Base branch (e.g., "main")
- `head`: Head branch (the branch with your changes)

**Example:**
```javascript
await chat.processWithLangChain(
    '/create-pr Feature Update | Added new feature | main | feature-branch'
);
```

### `/review-pr` - Review Pull Request

Submits a review comment on an existing pull request.

**Syntax:**
```
/review-pr <pr_number> | <comment>
```

**Parameters:**
- `pr_number`: The number of the pull request
- `comment`: Your review comment

**Example:**
```javascript
await chat.processWithLangChain(
    '/review-pr 123 | Looks good to me! LGTM 👍'
);
```

### `/fix-issue` - Comment on Issue

Adds a comment to an existing GitHub issue.

**Syntax:**
```
/fix-issue <issue_number> | <comment>
```

**Parameters:**
- `issue_number`: The number of the issue
- `comment`: Your comment text

**Example:**
```javascript
await chat.processWithLangChain(
    '/fix-issue 456 | Working on this issue now'
);
```

## Configuration

To use GitHub commands, you need to configure LangChain with GitHub credentials:

```javascript
chat.configureLangChain({
    model: 'gpt-3.5-turbo',
    temperature: 0.7,
    maxTokens: 1000,
    enableGitHubCommands: true,
    githubToken: 'your-github-token',
    githubOwner: 'your-username-or-org',
    githubRepo: 'your-repository'
});
```

### Configuration Options

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| `enableGitHubCommands` | boolean | Yes | Enable/disable GitHub command processing |
| `githubToken` | string | Yes | GitHub personal access token |
| `githubOwner` | string | Yes | Repository owner (username or organization) |
| `githubRepo` | string | Yes | Repository name |

### GitHub Token Setup

1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Generate a new token with the following permissions:
   - `repo` (Full control of private repositories)
   - `write:discussion` (if you want to comment on discussions)
3. Copy the token and use it in your configuration

**Security Note:** Never commit your GitHub token to source control. Use environment variables or secure configuration management.

## Usage Examples

### Complete Example

```javascript
// Initialize SyzyChat
const chat = new SyzyChat();

// Configure with GitHub integration
chat.configureLangChain({
    model: 'gpt-3.5-turbo',
    enableGitHubCommands: true,
    githubToken: process.env.GITHUB_TOKEN,
    githubOwner: 'Syzygyx',
    githubRepo: 'syzychat'
});

// Create a pull request
const prResponse = await chat.processWithLangChain(
    '/create-pr Add New Feature | This PR adds an awesome new feature | main | feature-branch'
);
console.log(prResponse.output);

// Review a pull request
const reviewResponse = await chat.processWithLangChain(
    '/review-pr 123 | Great work! Just a few minor suggestions.'
);
console.log(reviewResponse.output);

// Comment on an issue
const issueResponse = await chat.processWithLangChain(
    '/fix-issue 456 | I am working on fixing this bug now'
);
console.log(issueResponse.output);
```

### Response Format

When a GitHub command is executed, the response includes:

```javascript
{
    input: "original command",
    output: "human-readable result message",
    type: "github-command" | "github-command-error",
    command: "/create-pr" | "/review-pr" | "/fix-issue",
    data: { /* GitHub API response data */ },
    error: "error message if failed",
    config: { /* LangChain configuration */ }
}
```

## Error Handling

The integration includes comprehensive error handling:

- **Missing Configuration**: Throws error if GitHub token/owner/repo not configured
- **Invalid Parameters**: Validates command parameters before making API calls
- **API Errors**: Catches and reports GitHub API errors with helpful messages
- **Network Errors**: Handles network failures gracefully

Example error response:
```javascript
{
    input: "/create-pr Test",
    output: "Error executing GitHub command: Branch name (head) is required...",
    type: "github-command-error",
    command: "/create-pr",
    error: "Branch name (head) is required. Usage: /create-pr <title> | <body> | <base> | <head>",
    config: { /* config */ }
}
```

## Testing

A test suite is included to verify the integration:

```bash
node test-github-commands.js
```

A visual demo page is also available:

```bash
# Start a local server
python3 -m http.server 8080

# Open in browser
http://localhost:8080/test-github-copilot-demo.html
```

## Security Considerations

1. **Token Security**: Always use environment variables or secure vaults for tokens
2. **Input Validation**: All user input is validated before being sent to GitHub API
3. **Error Messages**: Error messages do not expose sensitive information
4. **Rate Limiting**: Be aware of GitHub API rate limits (5,000 requests/hour for authenticated requests)
5. **Permissions**: Use tokens with minimal required permissions

## Implementation Details

The integration is implemented in `syzychat.js` with the following key methods:

- `configureLangChain(config)`: Extended to accept GitHub configuration
- `processWithLangChain(message)`: Enhanced to detect and route GitHub commands
- `_isGitHubCommand(message)`: Detects if a message is a GitHub command
- `_processGitHubCommand(message)`: Routes commands to appropriate handlers
- `_handleCreatePR(args)`: Handles `/create-pr` command
- `_handleReviewPR(args)`: Handles `/review-pr` command
- `_handleFixIssue(args)`: Handles `/fix-issue` command
- `_createPullRequest(params)`: Makes GitHub API call to create PR
- `_reviewPullRequest(prNumber, comment)`: Makes GitHub API call to review PR
- `_commentOnIssue(issueNumber, comment)`: Makes GitHub API call to comment on issue

## Future Enhancements

Potential improvements for future versions:

- [ ] Support for more GitHub operations (merge PR, close issue, etc.)
- [ ] Batch operations (multiple commands in one message)
- [ ] AI-powered code review suggestions
- [ ] Integration with GitHub Actions
- [ ] Support for GitHub Projects and Milestones
- [ ] Webhook integration for real-time updates
- [ ] Support for GitHub Discussions

## Troubleshooting

### Command Not Recognized

Make sure:
- `enableGitHubCommands` is set to `true`
- Command starts with `/` (forward slash)
- Command name is spelled correctly

### Authentication Errors

Check:
- Token is valid and not expired
- Token has required permissions (`repo` scope)
- Owner and repo names are correct

### API Errors

Common issues:
- **403 Forbidden**: Token lacks required permissions or rate limit exceeded
- **404 Not Found**: Repository, PR, or issue doesn't exist
- **422 Unprocessable Entity**: Invalid parameters (e.g., head branch doesn't exist)

## License

This integration is part of SyzyChat and follows the same license terms as the main project.
