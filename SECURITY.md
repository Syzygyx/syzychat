# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

If you discover a security vulnerability in syzychat, please report it by opening a security advisory on GitHub. We take security seriously and will respond promptly.

## Security Best Practices

### Secret Management

1. **Never commit secrets to version control**
   - The `.env` file is included in `.gitignore`
   - Use `.env.example` for documentation only
   - Always use environment variables or secret management systems

2. **Rotate secrets regularly**
   - Change API keys and OAuth credentials periodically
   - Immediately rotate any secrets that may have been exposed
   - Use different secrets for development, staging, and production

3. **Limit secret access**
   - Only share secrets with team members who need them
   - Use GitHub Secrets for CI/CD pipelines
   - Consider using dedicated secret management tools for production

4. **Monitor for exposed secrets**
   - Enable GitHub's secret scanning
   - Use pre-commit hooks to prevent accidental commits
   - Audit access logs regularly

### GitHub Secrets Configuration

When using syzychat in GitHub Actions:

1. Navigate to your repository **Settings** → **Secrets and variables** → **Actions**
2. Add the following repository secrets:
   - `OPENROUTER_API_KEY`
   - `GOOGLE_OAUTH_CLIENT_ID`
   - `GOOGLE_OAUTH_CLIENT_SECRET`

3. Reference secrets in your workflows:
```yaml
env:
  OPENROUTER_API_KEY: ${{ secrets.OPENROUTER_API_KEY }}
  GOOGLE_OAUTH_CLIENT_ID: ${{ secrets.GOOGLE_OAUTH_CLIENT_ID }}
  GOOGLE_OAUTH_CLIENT_SECRET: ${{ secrets.GOOGLE_OAUTH_CLIENT_SECRET }}
```

### Environment-Specific Configuration

Use separate credentials for each environment:

- **Development**: Use `.env` file with development API keys
- **Staging**: Use environment variables with staging credentials
- **Production**: Use secure secret management system with production credentials

### What to Do If Secrets Are Exposed

If you accidentally expose secrets:

1. **Immediately rotate the compromised credentials**:
   - Generate new API keys at [OpenRouter](https://openrouter.ai/keys)
   - Create new OAuth credentials at [Google Cloud Console](https://console.cloud.google.com/apis/credentials)

2. **Update all systems with new credentials**:
   - Update `.env` files locally
   - Update GitHub Secrets
   - Update production secret management systems

3. **Review access logs** for unauthorized usage

4. **Report the incident** if sensitive data may have been accessed

## Dependency Security

syzychat has minimal dependencies to reduce attack surface:

- **Required dependencies**: None
- **Optional dependencies**: `python-dotenv` (for .env file support)

We recommend:
- Regularly updating all dependencies
- Using tools like `pip-audit` or `safety` to check for known vulnerabilities
- Reviewing dependency changes before updating

## Code Security

- Configuration values are validated at initialization
- Secrets are masked in logs and debug output
- No secrets are stored in memory longer than necessary
- All user input should be validated by consuming applications

## Reporting Security Issues

**Please do not report security vulnerabilities through public GitHub issues.**

Instead:
1. Open a security advisory at https://github.com/Syzygyx/syzychat/security/advisories
2. Or email [add your security contact email here]

Include:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fixes (if any)

We will acknowledge receipt within 48 hours and provide a detailed response within 7 days.
