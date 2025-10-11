# Syzychat Quick Start Guide

Get started with syzychat in 5 minutes!

## Step 1: Install

```bash
git clone https://github.com/Syzygyx/syzychat.git
cd syzychat
pip install -e .
```

## Step 2: Create Your First Rule

```python
from syzychat import Rule, RuleManager, RuleSeverity, validators

# Create a rule manager
manager = RuleManager()

# Add a rule to detect synthetic data
rule = Rule(
    rule_id="no_synthetic_data",
    name="Avoid Synthetic Data",
    description="Synthetic data must be clearly marked",
    validator=validators.synthetic_data_validator,
    severity=RuleSeverity.WARNING
)
manager.add_rule(rule)
```

## Step 3: Validate Content

```python
# Validate some content
content = "We're using synthetic data for testing"
violations = manager.validate_content(content)

if violations:
    for v in violations:
        print(f"⚠️  {v}")
else:
    print("✓ No violations!")
```

## Step 4: Save Your Rules

```python
# Save rules to configuration file
manager.save_rules(".syzychat-rules.json")
```

## Step 5: Use Configuration File

```python
# Next time, just load from config
manager = RuleManager(config_path=".syzychat-rules.json")
```

## Common Patterns

### Pattern 1: Detect PII (Email, Phone)

```python
import re

def email_validator(content: str) -> bool:
    pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
    return bool(re.search(pattern, content))

rule = Rule(
    rule_id="no_email",
    name="No Email Addresses",
    description="Don't share email addresses in chat",
    validator=email_validator,
    severity=RuleSeverity.ERROR
)
```

### Pattern 2: Enforce Keywords

```python
rule = Rule(
    rule_id="no_placeholder",
    name="No Placeholder Text",
    description="Replace TODO and FIXME before committing",
    validator=validators.contains_keywords(['TODO', 'FIXME', 'XXX']),
    severity=RuleSeverity.INFO
)
```

### Pattern 3: Maximum Length

```python
rule = Rule(
    rule_id="max_length",
    name="Message Length Limit",
    description="Keep messages under 500 characters",
    validator=validators.max_length_validator(500),
    severity=RuleSeverity.WARNING
)
```

### Pattern 4: URL Detection

```python
rule = Rule(
    rule_id="no_external_urls",
    name="No External URLs",
    description="External URLs require approval",
    validator=validators.pattern_validator(r'https?://(?!internal\.)[^\s]+'),
    severity=RuleSeverity.WARNING
)
```

## Configuration File Template

Create a template to share with your team:

```python
manager = RuleManager()
manager.create_config_template(".syzychat-rules.json")
```

This creates a file with example rules that you can customize:

```json
{
  "rules": [
    {
      "rule_id": "no_synthetic_data",
      "name": "Avoid Synthetic Data",
      "description": "Synthetic data must be clearly marked",
      "severity": "warning",
      "enabled": true,
      "metadata": {
        "category": "data_quality"
      }
    }
  ]
}
```

## Rule Management

```python
# Enable/disable rules
manager.disable_rule("no_lorem_ipsum")
manager.enable_rule("no_lorem_ipsum")

# Get specific rule
rule = manager.get_rule("no_synthetic_data")

# Get all enabled rules
enabled = manager.get_enabled_rules()

# Remove a rule
manager.remove_rule("old_rule")
```

## Best Practices

1. **Start Simple**: Begin with 2-3 essential rules
2. **Use Metadata**: Organize rules by category and owner
3. **Appropriate Severity**: Use ERROR for critical issues, WARNING for recommendations, INFO for suggestions
4. **Clear Descriptions**: Write clear rule descriptions so users understand violations
5. **Test Your Rules**: Write tests for custom validators
6. **Share Configuration**: Commit `.syzychat-rules.json` to your repository

## Next Steps

- Read the full [README.md](README.md) for comprehensive documentation
- Explore [examples/](examples/) for more advanced usage
- Run tests with `./run_tests.sh` to see the test suite
- Create custom validators for your specific use case

## Need Help?

- Check the [examples directory](examples/) for working code
- Read the [API Reference](README.md#api-reference) in the README
- Review test files in [tests/](tests/) for usage patterns

Happy rule enforcing! 🚀
