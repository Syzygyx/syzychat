"""Tests for the RuleManager class."""

import unittest
import tempfile
import os
import json
import sys

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from syzychat import Rule, RuleManager, RuleSeverity


class TestRuleManager(unittest.TestCase):
    """Test cases for RuleManager class."""
    
    def setUp(self):
        """Set up test fixtures."""
        # Create temporary directory for test config files
        self.temp_dir = tempfile.mkdtemp()
        self.config_path = os.path.join(self.temp_dir, "test-rules.json")
    
    def tearDown(self):
        """Clean up test fixtures."""
        # Remove temporary files
        if os.path.exists(self.config_path):
            os.remove(self.config_path)
        if os.path.exists(self.temp_dir):
            os.rmdir(self.temp_dir)
    
    def test_manager_creation(self):
        """Test creating a RuleManager."""
        manager = RuleManager(config_path=self.config_path)
        self.assertIsNotNone(manager)
        self.assertEqual(len(manager.get_all_rules()), 0)
    
    def test_add_rule(self):
        """Test adding a rule to the manager."""
        manager = RuleManager(config_path=self.config_path)
        
        rule = Rule(
            rule_id="test_rule",
            name="Test Rule",
            description="A test rule"
        )
        
        manager.add_rule(rule)
        self.assertEqual(len(manager.get_all_rules()), 1)
        self.assertEqual(manager.get_rule("test_rule"), rule)
    
    def test_remove_rule(self):
        """Test removing a rule from the manager."""
        manager = RuleManager(config_path=self.config_path)
        
        rule = Rule(
            rule_id="test_rule",
            name="Test Rule",
            description="A test rule"
        )
        
        manager.add_rule(rule)
        self.assertTrue(manager.remove_rule("test_rule"))
        self.assertEqual(len(manager.get_all_rules()), 0)
        self.assertFalse(manager.remove_rule("nonexistent"))
    
    def test_enable_disable_rule(self):
        """Test enabling and disabling rules."""
        manager = RuleManager(config_path=self.config_path)
        
        rule = Rule(
            rule_id="test_rule",
            name="Test Rule",
            description="A test rule",
            enabled=True
        )
        
        manager.add_rule(rule)
        
        # Disable the rule
        self.assertTrue(manager.disable_rule("test_rule"))
        self.assertFalse(manager.get_rule("test_rule").enabled)
        
        # Enable the rule
        self.assertTrue(manager.enable_rule("test_rule"))
        self.assertTrue(manager.get_rule("test_rule").enabled)
    
    def test_validate_content(self):
        """Test validating content against rules."""
        manager = RuleManager(config_path=self.config_path)
        
        def test_validator(content: str) -> bool:
            return "bad" in content.lower()
        
        rule = Rule(
            rule_id="test_rule",
            name="Test Rule",
            description="No bad words",
            validator=test_validator,
            severity=RuleSeverity.WARNING
        )
        
        manager.add_rule(rule)
        
        # Test with violation
        violations = manager.validate_content("This is bad content")
        self.assertEqual(len(violations), 1)
        self.assertEqual(violations[0].rule_id, "test_rule")
        
        # Test without violation
        violations = manager.validate_content("This is good content")
        self.assertEqual(len(violations), 0)
    
    def test_get_enabled_rules(self):
        """Test getting only enabled rules."""
        manager = RuleManager(config_path=self.config_path)
        
        rule1 = Rule(rule_id="rule1", name="Rule 1", description="Rule 1", enabled=True)
        rule2 = Rule(rule_id="rule2", name="Rule 2", description="Rule 2", enabled=False)
        rule3 = Rule(rule_id="rule3", name="Rule 3", description="Rule 3", enabled=True)
        
        manager.add_rule(rule1)
        manager.add_rule(rule2)
        manager.add_rule(rule3)
        
        enabled_rules = manager.get_enabled_rules()
        self.assertEqual(len(enabled_rules), 2)
        enabled_ids = [r.rule_id for r in enabled_rules]
        self.assertIn("rule1", enabled_ids)
        self.assertIn("rule3", enabled_ids)
        self.assertNotIn("rule2", enabled_ids)
    
    def test_save_and_load_rules(self):
        """Test saving and loading rules from configuration file."""
        manager = RuleManager(config_path=self.config_path)
        
        rule1 = Rule(
            rule_id="rule1",
            name="Rule 1",
            description="First rule",
            severity=RuleSeverity.WARNING,
            metadata={"category": "test"}
        )
        rule2 = Rule(
            rule_id="rule2",
            name="Rule 2",
            description="Second rule",
            severity=RuleSeverity.ERROR
        )
        
        manager.add_rule(rule1)
        manager.add_rule(rule2)
        manager.save_rules()
        
        # Verify file was created
        self.assertTrue(os.path.exists(self.config_path))
        
        # Load rules in a new manager
        manager2 = RuleManager(config_path=self.config_path)
        self.assertEqual(len(manager2.get_all_rules()), 2)
        
        loaded_rule1 = manager2.get_rule("rule1")
        self.assertEqual(loaded_rule1.name, "Rule 1")
        self.assertEqual(loaded_rule1.severity, RuleSeverity.WARNING)
        self.assertEqual(loaded_rule1.metadata["category"], "test")
    
    def test_create_config_template(self):
        """Test creating configuration template."""
        manager = RuleManager(config_path=self.config_path)
        template_path = os.path.join(self.temp_dir, "template.json")
        
        manager.create_config_template(template_path)
        
        # Verify template was created
        self.assertTrue(os.path.exists(template_path))
        
        # Verify template has example rules
        with open(template_path, 'r') as f:
            data = json.load(f)
        
        self.assertIn("rules", data)
        self.assertGreater(len(data["rules"]), 0)
        
        # Check that example rules have required fields
        for rule in data["rules"]:
            self.assertIn("rule_id", rule)
            self.assertIn("name", rule)
            self.assertIn("description", rule)
        
        # Clean up
        os.remove(template_path)


if __name__ == '__main__':
    unittest.main()
