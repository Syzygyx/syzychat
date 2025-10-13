# Baseline API Testing

## Overview

This automated workflow tests the SyzyChat API endpoint (`/api/chat`) against a comprehensive set of baseline questions. The workflow runs the tests, grades the responses, and generates detailed reports.

## Files

### `baseline.json`
Contains the test suite with questions, expected answers, and expected features:
- **test_suite**: Name of the test suite
- **version**: Version of the test suite
- **tests**: Array of test cases with:
  - `id`: Unique test identifier
  - `category`: Test category (e.g., "Basic Functionality", "Markdown Rendering")
  - `question`: The question to send to the API
  - `expected_answer`: Keywords expected in the response (used for grading)
  - `expected_features`: Features that should be present in the response
  - `priority`: Test priority (high, medium, low)

### `test-baseline-api.js`
Node.js script that:
1. Loads questions from `baseline.json`
2. Sends each question to the API endpoint
3. Collects and analyzes responses
4. Grades responses based on expected answers and features
5. Generates `baseline-results.json` with detailed results

### `.github/workflows/baseline-api-test.yml`
GitHub Actions workflow that:
- Runs on manual trigger, schedule (daily at 2 AM UTC), or when baseline files change
- Executes the test script against the API
- Generates test summary in GitHub Actions UI
- Archives test results as artifacts

### `baseline-results.json` (generated)
Contains test results with:
- Overall statistics (passed, failed, scores)
- Individual test results with:
  - Question and response
  - Score (0-100)
  - Status (passed/failed)
  - Response time
  - Feedback and errors

## Usage

### Run Manually via GitHub Actions

1. Go to the **Actions** tab in GitHub
2. Select **"Baseline API Testing"** workflow
3. Click **"Run workflow"**
4. Optionally specify a custom API endpoint (default: `https://f8.syzygyx.com/api/chat`)
5. View results in the workflow run

### Run Locally

```bash
# Set the API endpoint (optional)
export API_ENDPOINT="https://f8.syzygyx.com/api/chat"

# Run the tests
node test-baseline-api.js

# View results
cat baseline-results.json
```

### Scheduled Runs

The workflow runs automatically daily at 2 AM UTC to monitor API health and performance.

## Grading System

Tests are graded on a scale of 0-100 based on:

1. **Expected Answer Matching**: Checks if keywords from `expected_answer` appear in the response
   - Score = (matched keywords / total keywords) × 100

2. **Feature Detection**: Checks if `expected_features` are present in the response
   - Supported features:
     - `basic_response`: Response has reasonable length
     - `emoji_rendering`: Response contains emojis
     - `markdown_rendering`: Response has markdown formatting
     - `html_rendering`: Response contains HTML tags
     - `mermaid_rendering`: Response has Mermaid diagram syntax
     - `code_blocks`: Response includes code blocks
     - `ai_responses`: Response shows AI-like behavior

3. **Pass/Fail Threshold**: Tests with score ≥ 50 are marked as **passed**

## Test Results

### View in GitHub Actions
- Navigate to the workflow run
- Check the **Summary** tab for overview
- Download artifacts for detailed JSON results

### Artifacts
Test results are archived for 30 days and include:
- `baseline-results.json`: Complete test results with all details

## API Endpoint Requirements

The API endpoint must:
- Accept POST requests with JSON body: `{ "message": "...", "model": "..." }`
- Return JSON response with:
  - `response` or `message` field containing the AI response
  - HTTP status 200 for successful requests
- Support HTTPS
- Handle concurrent requests gracefully

## Example API Response

```json
{
  "success": true,
  "response": "Hello! I can help you test the chat functionality...",
  "timestamp": "2025-10-13T02:58:26.136Z",
  "model": "openai/gpt-3.5-turbo"
}
```

## Troubleshooting

### All tests fail with connection errors
- Check if the API endpoint is accessible
- Verify the domain name resolves correctly
- Ensure HTTPS is properly configured

### Low scores but responses received
- Review `expected_answer` keywords in baseline.json
- Check if response format matches expected features
- Adjust grading criteria if needed

### Tests timeout
- Increase `TIMEOUT_MS` in test-baseline-api.js
- Check API response times
- Verify API isn't rate-limited

## Extending the Tests

To add new tests:

1. Edit `baseline.json`
2. Add a new test object with:
   ```json
   {
     "id": "unique_id",
     "category": "Category Name",
     "question": "Your test question",
     "expected_answer": "keywords to match",
     "expected_features": ["feature1", "feature2"],
     "priority": "high"
   }
   ```
3. Commit and push changes
4. Workflow will automatically run with new tests

## Monitoring

### Key Metrics
- **Success Rate**: Percentage of passed tests
- **Average Score**: Mean score across all tests
- **Response Time**: Time taken for each API call

### Alerts
- Workflow fails if any test fails (exit code 1)
- Check GitHub Actions notifications for failures
- Review artifacts for detailed failure analysis
