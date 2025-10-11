# syzychat

A secure, reusable chat library with OpenRouter and Google OAuth integration.

## Features

- 🔐 Secure configuration management for API keys and secrets
- 🌍 Environment variable support for all deployment scenarios
- 🔄 Easy integration with GitHub Actions and CI/CD pipelines
- 📝 Comprehensive documentation and examples
- ✅ Built-in validation and helpful error messages

## Installation

```bash
pip install python-dotenv  # Optional, for .env file support during development
```

## Quick Start

### 1. Local Development Setup

For local development, you can use a `.env` file to store your secrets:

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env and add your actual secret values
# NEVER commit .env to version control!
```

Edit the `.env` file with your actual credentials:

```env
OPENROUTER_API_KEY=your_actual_api_key_here
GOOGLE_OAUTH_CLIENT_ID=your_actual_client_id_here
GOOGLE_OAUTH_CLIENT_SECRET=your_actual_client_secret_here
```

### 2. Using the Configuration

```python
from syzychat import Config, ConfigurationError

try:
    # Initialize configuration (automatically loads from .env if present)
    config = Config()
    
    # Access your secrets
    api_key = config.openrouter_api_key
    client_id = config.google_oauth_client_id
    client_secret = config.google_oauth_client_secret
    
    # Your application logic here
    print("Configuration loaded successfully!")
    
except ConfigurationError as e:
    print(f"Configuration error: {e}")
    # Handle missing configuration appropriately
```

## Configuration

### Required Secrets

syzychat requires the following environment variables to be set:

| Variable | Description | Where to Get It |
|----------|-------------|-----------------|
| `OPENROUTER_API_KEY` | API key for OpenRouter service | [OpenRouter Keys](https://openrouter.ai/keys) |
| `GOOGLE_OAUTH_CLIENT_ID` | Google OAuth 2.0 client ID | [Google Cloud Console](https://console.cloud.google.com/apis/credentials) |
| `GOOGLE_OAUTH_CLIENT_SECRET` | Google OAuth 2.0 client secret | [Google Cloud Console](https://console.cloud.google.com/apis/credentials) |

### Setup Methods

#### Method 1: Using .env File (Local Development)

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` with your actual values:
   ```env
   OPENROUTER_API_KEY=sk-or-v1-abc123...
   GOOGLE_OAUTH_CLIENT_ID=123456789-abc.apps.googleusercontent.com
   GOOGLE_OAUTH_CLIENT_SECRET=GOCSPX-abc123...
   ```

3. Install python-dotenv (if not already installed):
   ```bash
   pip install python-dotenv
   ```

4. The Config class will automatically load from `.env`

**Important**: The `.env` file is already in `.gitignore` and will never be committed to version control.

#### Method 2: Environment Variables (Production/CI/CD)

Set environment variables directly in your shell or deployment environment:

```bash
export OPENROUTER_API_KEY="your_api_key"
export GOOGLE_OAUTH_CLIENT_ID="your_client_id"
export GOOGLE_OAUTH_CLIENT_SECRET="your_client_secret"
```

#### Method 3: GitHub Secrets (GitHub Actions)

For projects using GitHub Actions:

1. Go to your repository on GitHub
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Add each of the following secrets:
   - Name: `OPENROUTER_API_KEY`, Value: your OpenRouter API key
   - Name: `GOOGLE_OAUTH_CLIENT_ID`, Value: your Google OAuth client ID
   - Name: `GOOGLE_OAUTH_CLIENT_SECRET`, Value: your Google OAuth client secret

5. In your GitHub Actions workflow, pass the secrets as environment variables:

```yaml
name: Example Workflow

on: [push]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.9'
      
      - name: Run application
        env:
          OPENROUTER_API_KEY: ${{ secrets.OPENROUTER_API_KEY }}
          GOOGLE_OAUTH_CLIENT_ID: ${{ secrets.GOOGLE_OAUTH_CLIENT_ID }}
          GOOGLE_OAUTH_CLIENT_SECRET: ${{ secrets.GOOGLE_OAUTH_CLIENT_SECRET }}
        run: |
          python your_script.py
```

## API Reference

### Config Class

The main configuration class that manages secrets and environment variables.

#### Methods

- `__init__(load_dotenv: bool = True)`: Initialize configuration
  - `load_dotenv`: If True, attempt to load from .env file (default: True)

#### Properties

- `openrouter_api_key`: Returns the OpenRouter API key
- `google_oauth_client_id`: Returns the Google OAuth client ID
- `google_oauth_client_secret`: Returns the Google OAuth client secret

#### Additional Methods

- `get(key: str, default: Optional[str] = None)`: Get a configuration value
- `validate()`: Validate all required configuration is present
- `to_dict()`: Get configuration as dictionary (with masked secrets for logging)

### ConfigurationError Exception

Raised when required configuration is missing or invalid. The exception message includes helpful setup instructions.

## Security Best Practices

### 1. Never Commit Secrets

- ✅ The `.env` file is in `.gitignore`
- ✅ Always use `.env.example` for documentation
- ✅ Never hardcode secrets in your source code
- ❌ Never commit `.env` files to version control

### 2. Rotate Secrets Regularly

Periodically rotate your API keys and OAuth credentials:

- **OpenRouter**: Generate new API keys at [OpenRouter Keys](https://openrouter.ai/keys)
- **Google OAuth**: Create new credentials at [Google Cloud Console](https://console.cloud.google.com/apis/credentials)

### 3. Use Different Secrets for Different Environments

- Use separate API keys for development, staging, and production
- Never use production secrets in development environments

### 4. Limit Secret Access

- Only share secrets with team members who need them
- Use GitHub's secret management for team collaboration
- Consider using a secrets manager (AWS Secrets Manager, HashiCorp Vault, etc.) for production

### 5. Monitor for Exposed Secrets

- Enable GitHub's secret scanning in your repository settings
- Use tools like [git-secrets](https://github.com/awslabs/git-secrets) to prevent accidental commits
- Immediately rotate any secrets that may have been exposed

## Examples

### Example 1: Basic Usage

```python
from syzychat import Config

# Load configuration
config = Config()

# Use in your application
print(f"Using OpenRouter API: {config.openrouter_api_key[:10]}...")
```

### Example 2: Error Handling

```python
from syzychat import Config, ConfigurationError

try:
    config = Config()
except ConfigurationError as e:
    print("Setup required! Please configure your secrets:")
    print(e)
    exit(1)

# Continue with your application...
```

### Example 3: Without .env File (Production)

```python
# In production, you might not want to load .env files
from syzychat import Config

config = Config(load_dotenv=False)
# This will only use environment variables, not .env files
```

### Example 4: Custom Configuration Check

```python
from syzychat import Config

config = Config()

# Validate configuration
if config.validate():
    print("✓ All required secrets are configured")
    
# Get masked configuration for logging
print("Current configuration:")
for key, value in config.to_dict().items():
    print(f"  {key}: {value}")
```

## Troubleshooting

### "Missing required configuration" Error

This error means one or more required environment variables are not set.

**Solution**: 
1. Check that your `.env` file exists and contains all required variables
2. Verify that `python-dotenv` is installed if using `.env` files
3. Ensure environment variables are properly set in your deployment environment

### Configuration Not Loading from .env

**Possible causes**:
1. `python-dotenv` is not installed - run `pip install python-dotenv`
2. `.env` file is in the wrong location - it should be in your working directory
3. `.env` file has syntax errors - check for proper `KEY=value` format

### GitHub Actions Can't Find Secrets

**Solution**:
1. Verify secrets are added in repository settings
2. Check that secret names match exactly (case-sensitive)
3. Ensure secrets are passed as environment variables in your workflow

## Contributing

Contributions are welcome! Please ensure that:

- You never commit secrets or `.env` files
- You update documentation for any configuration changes
- You follow security best practices

## License

[Add your license here]

## Support

For issues or questions:
- Open an issue on GitHub
- Check existing documentation
- Review the examples above
