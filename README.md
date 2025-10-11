# syzychat

A Python library for managing and enforcing global chat rules across all chats in a project. Syzychat helps maintain consistency and adherence to defined standards, improving the quality and reliability of chat interactions.

## Features

- **Global Rule Management**: Define rules that apply to all chats in a project
- **Flexible Rule System**: Create custom rules with custom validators
- **Rule Enforcement**: Automatically validate content against defined rules
- **Severity Levels**: Configure rules with different severity levels (INFO, WARNING, ERROR)
- **Configuration Files**: Store and load rules from JSON configuration files
- **Extensible Validators**: Use built-in validators or create your own
- **Rule Templates**: Quick-start with pre-defined rule templates

## Installation

Since this is a library in development, you can install it locally:

```bash
git clone https://github.com/Syzygyx/syzychat.git
cd syzychat
pip install -e .
```

## Quick Start

### 1. Create a Rule Manager

```python
from syzychat import RuleManager

# Create a rule manager (looks for .syzychat-rules.json by default)
manager = RuleManager()
```

### 2. Add Rules

```python
from syzychat import Rule, RuleSeverity, validators

# Add a rule to detect synthetic data
synthetic_rule = Rule(
    rule_id="no_synthetic_data",
    name="Avoid Synthetic Data",
    description="Synthetic data should be clearly marked when used",
    validator=validators.synthetic_data_validator,
    severity=RuleSeverity.WARNING
)
manager.add_rule(synthetic_rule)

# Add a rule to detect mock data
mock_rule = Rule(
    rule_id="no_mock_data",
    name="Avoid Mock Data",
    description="Mock data should be clearly marked when used",
    validator=validators.mock_data_validator,
    severity=RuleSeverity.WARNING
)
manager.add_rule(mock_rule)
```

### 3. Validate Content

```python
# Validate some content
content = "We're using synthetic data for this test."
violations = manager.validate_content(content)

if violations:
    for violation in violations:
        print(violation)
else:
    print("No violations found!")
```

## Common Rules

### 1. Avoid Synthetic Data

Prevents the use of synthetic or artificially generated data without proper marking:

```python
from syzychat import Rule, RuleSeverity, validators

rule = Rule(
    rule_id="no_synthetic_data",
    name="Avoid Synthetic Data",
    description="Avoid using synthetic or artificially generated data unless explicitly marked",
    validator=validators.synthetic_data_validator,
    severity=RuleSeverity.WARNING,
    enabled=True
)
```

**Violation Example**: "Using synthetic data for testing"
**Compliant Example**: "Using synthetic data [marked as test data] for testing"

### 2. Avoid Mock Data

Prevents the use of mock data without proper denoting:

```python
rule = Rule(
    rule_id="no_mock_data",
    name="Avoid Mock Data",
    description="Avoid using mock data unless clearly denoted",
    validator=validators.mock_data_validator,
    severity=RuleSeverity.WARNING,
    enabled=True
)
```

**Violation Example**: "Let's use mock data here"
**Compliant Example**: "Let's use mock data [mock] here"

### 3. Custom Keyword Rules

Create rules that detect specific keywords:

```python
rule = Rule(
    rule_id="no_placeholder_text",
    name="No Placeholder Text",
    description="Avoid using placeholder text like lorem ipsum",
    validator=validators.contains_keywords(['lorem ipsum', 'todo', 'fixme']),
    severity=RuleSeverity.INFO,
    enabled=True
)
```

### 4. Maximum Length Rule

Enforce maximum content length:

```python
rule = Rule(
    rule_id="max_message_length",
    name="Maximum Message Length",
    description="Messages should not exceed 1000 characters",
    validator=validators.max_length_validator(1000),
    severity=RuleSeverity.WARNING,
    enabled=True
)
```

## Configuration File

You can store rules in a `.syzychat-rules.json` file:

```json
{
  "rules": [
    {
      "rule_id": "no_synthetic_data",
      "name": "Avoid Synthetic Data",
      "description": "Avoid using synthetic or artificially generated data unless explicitly marked as such.",
      "severity": "warning",
      "enabled": true,
      "metadata": {
        "category": "data_quality",
        "examples": ["Use real data from production", "Mark synthetic data clearly"]
      }
    },
    {
      "rule_id": "no_mock_data",
      "name": "Avoid Mock Data",
      "description": "Avoid using mock data in production contexts. If mock data is necessary, it must be clearly denoted.",
      "severity": "warning",
      "enabled": true,
      "metadata": {
        "category": "data_quality"
      }
    }
  ]
}
```

### Generate Configuration Template

```python
manager = RuleManager()
manager.create_config_template(".syzychat-rules.json")
```

This creates a template file with example rules that you can customize.

## Custom Validators

You can create custom validators for specific use cases:

```python
def custom_validator(content: str) -> bool:
    """
    Return True if the content violates the rule, False otherwise.
    """
    # Your custom logic here
    if "forbidden_term" in content.lower():
        return True
    return False

rule = Rule(
    rule_id="custom_rule",
    name="Custom Rule",
    description="My custom rule description",
    validator=custom_validator,
    severity=RuleSeverity.ERROR
)
```

## Built-in Validators

### `synthetic_data_validator`
Detects mentions of synthetic data without proper marking.

### `mock_data_validator`
Detects mentions of mock data without proper marking.

### `contains_keywords(keywords, case_sensitive=False)`
Creates a validator that checks for specific keywords.

### `max_length_validator(max_length)`
Creates a validator that enforces maximum content length.

### `pattern_validator(pattern, should_match=True)`
Creates a validator based on regex patterns.

## Rule Management

### Enable/Disable Rules

```python
# Disable a rule
manager.disable_rule("no_lorem_ipsum")

# Enable a rule
manager.enable_rule("no_lorem_ipsum")
```

### Get Rules

```python
# Get all rules
all_rules = manager.get_all_rules()

# Get only enabled rules
enabled_rules = manager.get_enabled_rules()

# Get a specific rule
rule = manager.get_rule("no_synthetic_data")
```

### Save Configuration

```python
# Save current rules to configuration file
manager.save_rules()

# Save to a specific path
manager.save_rules("my-custom-rules.json")
```

## API Reference

### `Rule`

Represents a chat rule.

**Constructor Parameters:**
- `rule_id` (str): Unique identifier for the rule
- `name` (str): Human-readable name
- `description` (str): Detailed description
- `validator` (Callable, optional): Function to validate content
- `severity` (RuleSeverity): Severity level (INFO, WARNING, ERROR)
- `enabled` (bool): Whether the rule is active (default: True)
- `metadata` (dict, optional): Additional metadata

**Methods:**
- `validate(content: str) -> Optional[RuleViolation]`: Validate content against the rule
- `to_dict() -> dict`: Convert rule to dictionary
- `from_dict(data: dict) -> Rule`: Create rule from dictionary

### `RuleManager`

Manages global rules for a project.

**Constructor Parameters:**
- `config_path` (str, optional): Path to configuration file (default: `.syzychat-rules.json`)

**Methods:**
- `add_rule(rule: Rule)`: Add a rule
- `remove_rule(rule_id: str) -> bool`: Remove a rule
- `get_rule(rule_id: str) -> Optional[Rule]`: Get a specific rule
- `enable_rule(rule_id: str) -> bool`: Enable a rule
- `disable_rule(rule_id: str) -> bool`: Disable a rule
- `validate_content(content: str) -> List[RuleViolation]`: Validate content against all rules
- `get_all_rules() -> List[Rule]`: Get all rules
- `get_enabled_rules() -> List[Rule]`: Get enabled rules
- `save_rules(path: str = None)`: Save rules to file
- `create_config_template(path: str = None)`: Create template configuration

### `RuleViolation`

Represents a rule violation.

**Attributes:**
- `rule_id` (str): ID of the violated rule
- `message` (str): Description of the violation
- `severity` (RuleSeverity): Severity level
- `context` (dict): Additional context

### `RuleSeverity`

Enum for severity levels:
- `RuleSeverity.INFO`: Informational
- `RuleSeverity.WARNING`: Warning
- `RuleSeverity.ERROR`: Error

## Examples

See the `examples/` directory for complete examples:

- `basic_usage.py`: Demonstrates basic rule management and validation

To run the example:

```bash
cd examples
python basic_usage.py
```

## Use Cases

### 1. Data Quality Enforcement

Ensure that all chats maintain high data quality standards by detecting and preventing the use of synthetic or mock data without proper marking.

### 2. Content Moderation

Enforce content guidelines by creating rules that detect inappropriate language, profanity, or prohibited content.

### 3. Compliance

Implement compliance rules that ensure all chats adhere to regulatory requirements or company policies.

### 4. Style Guidelines

Enforce style guidelines such as maximum message length, required formatting, or mandatory fields.

### 5. Testing Standards

Ensure that test data is always clearly marked and distinguished from production data.

## Testing

The library includes comprehensive unit tests. To run the tests:

```bash
# Run all tests
python -m unittest discover -s tests -p "test_*.py" -v

# Or use the test runner script
./run_tests.sh

# Run specific test file
python -m unittest tests.test_rule
python -m unittest tests.test_rule_manager
python -m unittest tests.test_validators
```

The test suite covers:
- Rule creation and management
- Rule validation logic
- RuleManager functionality
- Configuration file handling
- All built-in validators

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

When contributing:
1. Add tests for new features
2. Ensure all tests pass
3. Update documentation as needed
4. Follow existing code style

## License

This project is licensed under the MIT License.

## Support

For issues, questions, or contributions, please visit the [GitHub repository](https://github.com/Syzygyx/syzychat)
