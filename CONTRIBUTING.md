# Contributing to syzychat

Thank you for your interest in contributing to syzychat! This document provides guidelines and instructions for contributing.

## Getting Started

### Prerequisites

- Python 3.7 or higher
- pip
- git

### Setting Up Your Development Environment

1. **Fork and clone the repository**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/syzychat.git
   cd syzychat
   ```

2. **Install development dependencies**:
   ```bash
   pip install -e .
   pip install pytest python-dotenv
   ```

3. **Set up your environment**:
   ```bash
   cp .env.example .env
   # Edit .env with test credentials (not real production secrets!)
   ```

## Development Workflow

### Running Tests

Always run tests before submitting changes:

```bash
# Run all tests
python -m pytest tests/

# Run tests with coverage
python -m pytest tests/ --cov=syzychat

# Run specific test file
python -m pytest tests/test_config.py
```

### Code Style

- Follow PEP 8 guidelines
- Use meaningful variable and function names
- Add docstrings to all public functions and classes
- Keep functions focused and single-purpose

### Making Changes

1. **Create a new branch** for your feature or bugfix:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**:
   - Write clear, concise code
   - Add tests for new functionality
   - Update documentation as needed

3. **Test your changes**:
   ```bash
   python -m pytest tests/
   ```

4. **Commit your changes**:
   ```bash
   git add .
   git commit -m "Description of your changes"
   ```

5. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create a Pull Request** on GitHub

## Security Guidelines

### Never Commit Secrets

- **NEVER** commit `.env` files with real secrets
- Always use `.env.example` for documentation
- Use placeholder values in examples
- Review your commits before pushing

### Testing with Secrets

For testing:
- Use fake/dummy credentials in tests
- Use environment variable mocking in unit tests
- Never use production credentials in development

### Reporting Security Issues

Please see [SECURITY.md](SECURITY.md) for information on reporting security vulnerabilities.

## Adding New Features

When adding new features:

1. **Discuss first**: Open an issue to discuss major changes
2. **Write tests**: Add comprehensive test coverage
3. **Update documentation**: Update README.md and add docstrings
4. **Follow patterns**: Use existing code patterns and conventions
5. **Keep it minimal**: Add only what's necessary

### Configuration Changes

If you need to add new configuration variables:

1. Update `Config.REQUIRED_SECRETS` or add optional configuration
2. Add property methods to the `Config` class
3. Update `.env.example` with the new variable
4. Update `README.md` with documentation
5. Add tests for the new configuration

## Documentation

### README.md

Update the README when:
- Adding new features
- Changing configuration requirements
- Updating setup instructions
- Adding new examples

### Docstrings

All public functions and classes should have docstrings:

```python
def my_function(param1: str, param2: int) -> bool:
    """
    Brief description of what the function does.
    
    Args:
        param1: Description of first parameter.
        param2: Description of second parameter.
        
    Returns:
        Description of return value.
        
    Raises:
        ExceptionType: When this exception is raised.
    """
    pass
```

## Testing Guidelines

### Writing Tests

- Use descriptive test names: `test_config_with_all_secrets`
- Test both success and failure cases
- Use mocking for external dependencies
- Keep tests isolated and independent

### Test Coverage

Aim for high test coverage:
- All new code should have tests
- Critical paths should have comprehensive tests
- Edge cases should be covered

## Pull Request Process

1. **Update documentation** with details of changes
2. **Add tests** for new functionality
3. **Ensure all tests pass**
4. **Update CHANGELOG** if applicable
5. **Request review** from maintainers

### PR Checklist

Before submitting a PR, ensure:

- [ ] All tests pass
- [ ] Documentation is updated
- [ ] Code follows style guidelines
- [ ] No secrets are committed
- [ ] Changes are minimal and focused
- [ ] Commit messages are clear

## Questions?

If you have questions:
- Check existing issues and documentation
- Open a new issue for discussion
- Contact the maintainers

## License

By contributing, you agree that your contributions will be licensed under the same license as the project.

Thank you for contributing to syzychat! 🎉
