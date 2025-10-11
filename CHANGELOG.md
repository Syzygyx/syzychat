# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2025-10-11

### Added
- Initial release of syzychat library
- `Rule` class for defining individual chat rules
- `RuleManager` class for managing global project rules
- `RuleViolation` class for representing rule violations
- `RuleSeverity` enum with INFO, WARNING, and ERROR levels
- Predefined validators:
  - `synthetic_data_validator` - Detects synthetic data without proper marking
  - `mock_data_validator` - Detects mock data without proper marking
  - `contains_keywords` - Checks for specific keywords
  - `max_length_validator` - Enforces maximum content length
  - `pattern_validator` - Validates using regex patterns
- Configuration file support (`.syzychat-rules.json`)
- Rule enable/disable functionality
- Rule metadata support for categorization and organization
- Comprehensive documentation in README.md
- Three example scripts:
  - `basic_usage.py` - Basic rule management and validation
  - `config_file_usage.py` - Configuration file handling
  - `custom_validators.py` - Creating custom validators
- Complete test suite with 22 unit tests
- MIT License
- setup.py for package installation

### Features
- Define global rules that apply to all chats in a project
- Validate content against multiple rules simultaneously
- Flexible validator system supporting custom validation logic
- JSON-based configuration for persisting rules
- Rule categorization using metadata
- Multiple severity levels for violations
- Easy rule management (add, remove, enable, disable)
- Template generation for quick setup

[0.1.0]: https://github.com/Syzygyx/syzychat/releases/tag/v0.1.0
