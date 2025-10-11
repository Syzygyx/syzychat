# Syzychat Examples

This directory contains examples demonstrating how to use the syzychat library for managing and enforcing global chat rules.

## Examples

### 1. `basic_usage.py`

Demonstrates the fundamental features of syzychat:
- Creating a RuleManager
- Adding rules with built-in validators
- Validating content against rules
- Managing rules (enabling/disabling)
- Saving and loading rule configurations

**Run:**
```bash
python basic_usage.py
```

**Key concepts:**
- Using `synthetic_data_validator` and `mock_data_validator`
- Creating custom rules with keyword validators
- Rule severity levels (INFO, WARNING, ERROR)
- Configuration file management

### 2. `config_file_usage.py`

Shows how to work with rule configuration files:
- Creating custom configuration files
- Loading rules from JSON files
- Organizing rules by category and metadata
- Modifying and persisting rule configurations
- Using metadata for rule organization

**Run:**
```bash
python config_file_usage.py
```

**Key concepts:**
- JSON-based rule configuration
- Rule metadata and categorization
- Configuration file lifecycle
- Dynamic rule loading

### 3. `custom_validators.py`

Demonstrates how to create custom validators for specific use cases:
- PII (Personally Identifiable Information) detection
  - Email addresses
  - Phone numbers
  - Credit card numbers
- Security-sensitive code detection
- Communication etiquette (all caps detection)
- Pattern-based validation using regex

**Run:**
```bash
python custom_validators.py
```

**Key concepts:**
- Writing custom validator functions
- Using built-in pattern validators
- Implementing domain-specific rules
- Risk-based severity classification

## Running the Examples

All examples can be run directly from the command line:

```bash
cd examples
python <example_name>.py
```

Make sure you have the syzychat package available in your Python path. If running from a development environment:

```bash
cd /path/to/syzychat
pip install -e .
cd examples
python basic_usage.py
```

## Understanding the Examples

### Rule Structure

Each rule consists of:
- **rule_id**: Unique identifier
- **name**: Human-readable name
- **description**: What the rule enforces
- **validator**: Function that checks for violations
- **severity**: INFO, WARNING, or ERROR
- **enabled**: Whether the rule is active
- **metadata**: Additional information (category, owner, etc.)

### Validator Functions

Validators are functions that:
- Take a string (content) as input
- Return `True` if the content violates the rule
- Return `False` if the content is compliant

Example:
```python
def my_validator(content: str) -> bool:
    return "forbidden_word" in content.lower()
```

### Configuration Files

Rules can be stored in JSON format:

```json
{
  "rules": [
    {
      "rule_id": "my_rule",
      "name": "My Rule",
      "description": "Description of what this rule does",
      "severity": "warning",
      "enabled": true,
      "metadata": {
        "category": "my_category"
      }
    }
  ]
}
```

Note: Validators cannot be serialized to JSON, so rules loaded from configuration files won't have active validators unless you attach them programmatically.

## Common Use Cases

### Data Quality
- Detect synthetic/mock data usage
- Ensure test data is properly marked
- Validate data sources

### Security
- Prevent PII leakage
- Flag security-sensitive changes
- Detect sensitive patterns

### Compliance
- Enforce company policies
- Maintain professional communication
- Ensure required approvals

### Content Moderation
- Filter inappropriate content
- Enforce style guidelines
- Validate message formats

## Extending the Examples

You can extend these examples by:

1. Adding new custom validators for your use case
2. Creating rule templates for your organization
3. Integrating with your chat system
4. Building automated enforcement workflows
5. Creating reporting dashboards for violations

## Need Help?

Refer to the main [README.md](../README.md) for comprehensive API documentation and usage guidelines.
