#!/usr/bin/env python3
"""
Example of basic usage of syzychat rules.
"""

import sys
import os

# Add parent directory to path for imports
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from syzychat import Rule, RuleManager, RuleSeverity, validators


def main():
    print("=== Syzychat Rules - Basic Usage Example ===\n")
    
    # Create a RuleManager
    manager = RuleManager()
    
    # Example 1: Add a rule to avoid synthetic data
    print("1. Adding rule to detect synthetic data mentions...")
    synthetic_rule = Rule(
        rule_id="no_synthetic_data",
        name="Avoid Synthetic Data",
        description="Synthetic data should be clearly marked when used",
        validator=validators.synthetic_data_validator,
        severity=RuleSeverity.WARNING
    )
    manager.add_rule(synthetic_rule)
    
    # Example 2: Add a rule to avoid mock data
    print("2. Adding rule to detect mock data mentions...")
    mock_rule = Rule(
        rule_id="no_mock_data",
        name="Avoid Mock Data",
        description="Mock data should be clearly marked when used",
        validator=validators.mock_data_validator,
        severity=RuleSeverity.WARNING
    )
    manager.add_rule(mock_rule)
    
    # Example 3: Add a custom rule using keyword validator
    print("3. Adding custom keyword rule...")
    custom_rule = Rule(
        rule_id="no_lorem_ipsum",
        name="No Lorem Ipsum",
        description="Avoid using lorem ipsum placeholder text",
        validator=validators.contains_keywords(['lorem ipsum', 'dolor sit amet']),
        severity=RuleSeverity.INFO
    )
    manager.add_rule(custom_rule)
    
    print(f"\nTotal rules loaded: {len(manager.get_all_rules())}\n")
    
    # Test content validation
    print("=== Testing Content Validation ===\n")
    
    test_cases = [
        "This is a normal message with real data.",
        "We're using synthetic data for this test.",
        "The system uses synthetic data [marked as test data] for development.",
        "Let's use some mock data to demonstrate this feature.",
        "Here's some mock data [mock] that we can use for testing.",
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit."
    ]
    
    for i, content in enumerate(test_cases, 1):
        print(f"Test case {i}: '{content[:60]}...' " if len(content) > 60 else f"Test case {i}: '{content}'")
        violations = manager.validate_content(content)
        
        if violations:
            print(f"  ⚠️  Found {len(violations)} violation(s):")
            for violation in violations:
                print(f"     {violation}")
        else:
            print("  ✓ No violations")
        print()
    
    # Demonstrate rule management
    print("=== Rule Management ===\n")
    
    print("Disabling 'no_lorem_ipsum' rule...")
    manager.disable_rule("no_lorem_ipsum")
    
    print("Testing with disabled rule:")
    violations = manager.validate_content("Lorem ipsum dolor sit amet")
    if violations:
        print(f"  Found {len(violations)} violation(s)")
    else:
        print("  ✓ No violations (rule is disabled)")
    print()
    
    # Save rules configuration
    print("Saving rules configuration to .syzychat-rules.json...")
    manager.save_rules()
    print("✓ Configuration saved\n")
    
    # Create template
    print("Creating template configuration...")
    manager.create_config_template(".syzychat-rules-template.json")
    print("✓ Template created at .syzychat-rules-template.json\n")
    
    print("=== Example Complete ===")


if __name__ == "__main__":
    main()
