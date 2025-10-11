#!/usr/bin/env python3
"""
Example of using syzychat rules with a configuration file.
"""

import sys
import os
import json

# Add parent directory to path for imports
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from syzychat import RuleManager


def main():
    print("=== Syzychat Rules - Configuration File Example ===\n")
    
    # Create a custom configuration file
    config_path = "custom-rules.json"
    
    custom_config = {
        "rules": [
            {
                "rule_id": "data_quality_1",
                "name": "No Synthetic Data",
                "description": "Synthetic data must be clearly marked",
                "severity": "error",
                "enabled": True,
                "metadata": {
                    "category": "data_quality",
                    "owner": "data_team"
                }
            },
            {
                "rule_id": "data_quality_2",
                "name": "No Mock Data",
                "description": "Mock data must be properly denoted",
                "severity": "warning",
                "enabled": True,
                "metadata": {
                    "category": "data_quality",
                    "owner": "data_team"
                }
            },
            {
                "rule_id": "content_policy_1",
                "name": "Professional Language",
                "description": "Maintain professional communication standards",
                "severity": "warning",
                "enabled": True,
                "metadata": {
                    "category": "content_policy",
                    "owner": "compliance_team"
                }
            }
        ]
    }
    
    # Save custom configuration
    print("Creating custom configuration file...")
    with open(config_path, 'w') as f:
        json.dump(custom_config, f, indent=2)
    print(f"✓ Created {config_path}\n")
    
    # Load rules from the configuration file
    print("Loading rules from configuration file...")
    manager = RuleManager(config_path=config_path)
    print(f"✓ Loaded {len(manager.get_all_rules())} rules\n")
    
    # Display loaded rules
    print("=== Loaded Rules ===\n")
    for rule in manager.get_all_rules():
        status = "✓ Enabled" if rule.enabled else "✗ Disabled"
        print(f"{status} [{rule.severity.value.upper()}] {rule.name}")
        print(f"   ID: {rule.rule_id}")
        print(f"   Description: {rule.description}")
        if rule.metadata:
            print(f"   Category: {rule.metadata.get('category', 'N/A')}")
            print(f"   Owner: {rule.metadata.get('owner', 'N/A')}")
        print()
    
    # Demonstrate rule filtering by category
    print("=== Rules by Category ===\n")
    
    # Get rules by category using metadata
    categories = {}
    for rule in manager.get_all_rules():
        category = rule.metadata.get('category', 'uncategorized')
        if category not in categories:
            categories[category] = []
        categories[category].append(rule)
    
    for category, rules in categories.items():
        print(f"{category.upper()}:")
        for rule in rules:
            print(f"  - {rule.name} (ID: {rule.rule_id})")
        print()
    
    # Modify and save configuration
    print("=== Modifying Rules ===\n")
    
    print("Disabling 'content_policy_1' rule...")
    manager.disable_rule("content_policy_1")
    
    print("Saving modified configuration...")
    manager.save_rules(config_path)
    print(f"✓ Saved to {config_path}\n")
    
    # Verify the changes
    print("Reloading configuration to verify changes...")
    manager2 = RuleManager(config_path=config_path)
    
    content_policy_rule = manager2.get_rule("content_policy_1")
    if content_policy_rule and not content_policy_rule.enabled:
        print("✓ Confirmed: 'content_policy_1' is now disabled\n")
    
    # Clean up
    print("Cleaning up example files...")
    if os.path.exists(config_path):
        os.remove(config_path)
        print(f"✓ Removed {config_path}")
    
    print("\n=== Example Complete ===")


if __name__ == "__main__":
    main()
