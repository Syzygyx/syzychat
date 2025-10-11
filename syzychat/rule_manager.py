"""
RuleManager class for managing and enforcing global chat rules.
"""

import json
import os
from pathlib import Path
from typing import List, Optional, Dict, Any

from .rule import Rule, RuleViolation, RuleSeverity


class RuleManager:
    """Manages global rules for all chats in a project."""
    
    DEFAULT_CONFIG_FILE = ".syzychat-rules.json"
    
    def __init__(self, config_path: Optional[str] = None):
        """
        Initialize the RuleManager.
        
        Args:
            config_path: Path to the rules configuration file.
                        If None, looks for .syzychat-rules.json in current directory.
        """
        self.rules: Dict[str, Rule] = {}
        self.config_path = config_path or self.DEFAULT_CONFIG_FILE
        self._load_rules()
    
    def add_rule(self, rule: Rule) -> None:
        """
        Add a rule to the manager.
        
        Args:
            rule: The Rule to add
        """
        self.rules[rule.rule_id] = rule
    
    def remove_rule(self, rule_id: str) -> bool:
        """
        Remove a rule from the manager.
        
        Args:
            rule_id: ID of the rule to remove
            
        Returns:
            True if rule was removed, False if it didn't exist
        """
        if rule_id in self.rules:
            del self.rules[rule_id]
            return True
        return False
    
    def get_rule(self, rule_id: str) -> Optional[Rule]:
        """
        Get a rule by its ID.
        
        Args:
            rule_id: ID of the rule to retrieve
            
        Returns:
            The Rule if found, None otherwise
        """
        return self.rules.get(rule_id)
    
    def enable_rule(self, rule_id: str) -> bool:
        """
        Enable a rule.
        
        Args:
            rule_id: ID of the rule to enable
            
        Returns:
            True if rule was enabled, False if it didn't exist
        """
        rule = self.get_rule(rule_id)
        if rule:
            rule.enabled = True
            return True
        return False
    
    def disable_rule(self, rule_id: str) -> bool:
        """
        Disable a rule.
        
        Args:
            rule_id: ID of the rule to disable
            
        Returns:
            True if rule was disabled, False if it didn't exist
        """
        rule = self.get_rule(rule_id)
        if rule:
            rule.enabled = False
            return True
        return False
    
    def validate_content(self, content: str) -> List[RuleViolation]:
        """
        Validate content against all enabled rules.
        
        Args:
            content: The content to validate
            
        Returns:
            List of RuleViolation objects for any violated rules
        """
        violations = []
        for rule in self.rules.values():
            violation = rule.validate(content)
            if violation:
                violations.append(violation)
        return violations
    
    def get_all_rules(self) -> List[Rule]:
        """
        Get all rules.
        
        Returns:
            List of all rules
        """
        return list(self.rules.values())
    
    def get_enabled_rules(self) -> List[Rule]:
        """
        Get all enabled rules.
        
        Returns:
            List of enabled rules
        """
        return [rule for rule in self.rules.values() if rule.enabled]
    
    def save_rules(self, path: Optional[str] = None) -> None:
        """
        Save rules to a configuration file.
        
        Args:
            path: Path to save the configuration file.
                 If None, uses the config_path from initialization.
        """
        save_path = path or self.config_path
        rules_data = {
            "rules": [rule.to_dict() for rule in self.rules.values()]
        }
        
        with open(save_path, 'w') as f:
            json.dump(rules_data, f, indent=2)
    
    def _load_rules(self) -> None:
        """Load rules from the configuration file if it exists."""
        if not os.path.exists(self.config_path):
            # Initialize with default rules if no config exists
            self._init_default_rules()
            return
        
        try:
            with open(self.config_path, 'r') as f:
                data = json.load(f)
                
            for rule_data in data.get("rules", []):
                rule = Rule.from_dict(rule_data)
                self.add_rule(rule)
                
        except (json.JSONDecodeError, KeyError, ValueError) as e:
            print(f"Warning: Could not load rules from {self.config_path}: {e}")
            self._init_default_rules()
    
    def _init_default_rules(self) -> None:
        """Initialize with a set of default rules."""
        # Default rules will be added by users, so we start with an empty set
        pass
    
    def create_config_template(self, path: Optional[str] = None) -> None:
        """
        Create a template configuration file with example rules.
        
        Args:
            path: Path where to create the template.
                 If None, uses the default config path.
        """
        template_path = path or self.config_path
        
        # Example rules
        example_rules = [
            {
                "rule_id": "no_synthetic_data",
                "name": "Avoid Synthetic Data",
                "description": "Avoid using synthetic or artificially generated data unless explicitly marked as such.",
                "severity": "warning",
                "enabled": True,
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
                "enabled": True,
                "metadata": {
                    "category": "data_quality",
                    "examples": ["Use actual data sources", "Label mock data with 'MOCK:' prefix"]
                }
            },
            {
                "rule_id": "denote_test_data",
                "name": "Denote Test Data",
                "description": "Clearly denote when mock, synthetic, or test data is being used.",
                "severity": "info",
                "enabled": True,
                "metadata": {
                    "category": "data_quality",
                    "examples": ["Use [TEST DATA] markers", "Add clear comments when using test data"]
                }
            }
        ]
        
        template_data = {
            "rules": example_rules
        }
        
        with open(template_path, 'w') as f:
            json.dump(template_data, f, indent=2)
