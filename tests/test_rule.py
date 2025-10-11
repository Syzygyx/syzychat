"""Tests for the Rule class."""

import unittest
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from syzychat import Rule, RuleViolation, RuleSeverity


class TestRule(unittest.TestCase):
    """Test cases for Rule class."""
    
    def test_rule_creation(self):
        """Test creating a basic rule."""
        rule = Rule(
            rule_id="test_rule",
            name="Test Rule",
            description="A test rule",
            severity=RuleSeverity.WARNING
        )
        
        self.assertEqual(rule.rule_id, "test_rule")
        self.assertEqual(rule.name, "Test Rule")
        self.assertEqual(rule.description, "A test rule")
        self.assertEqual(rule.severity, RuleSeverity.WARNING)
        self.assertTrue(rule.enabled)
    
    def test_rule_with_validator(self):
        """Test rule with a validator function."""
        def test_validator(content: str) -> bool:
            return "forbidden" in content.lower()
        
        rule = Rule(
            rule_id="test_rule",
            name="Test Rule",
            description="No forbidden words",
            validator=test_validator,
            severity=RuleSeverity.ERROR
        )
        
        # Test violation
        violation = rule.validate("This contains forbidden content")
        self.assertIsNotNone(violation)
        self.assertEqual(violation.rule_id, "test_rule")
        self.assertEqual(violation.severity, RuleSeverity.ERROR)
        
        # Test no violation
        no_violation = rule.validate("This is clean content")
        self.assertIsNone(no_violation)
    
    def test_disabled_rule(self):
        """Test that disabled rules don't produce violations."""
        def always_violates(content: str) -> bool:
            return True
        
        rule = Rule(
            rule_id="test_rule",
            name="Test Rule",
            description="Always violates",
            validator=always_violates,
            enabled=False
        )
        
        violation = rule.validate("Any content")
        self.assertIsNone(violation)
    
    def test_rule_to_dict(self):
        """Test converting rule to dictionary."""
        rule = Rule(
            rule_id="test_rule",
            name="Test Rule",
            description="A test rule",
            severity=RuleSeverity.INFO,
            enabled=True,
            metadata={"category": "test"}
        )
        
        rule_dict = rule.to_dict()
        
        self.assertEqual(rule_dict["rule_id"], "test_rule")
        self.assertEqual(rule_dict["name"], "Test Rule")
        self.assertEqual(rule_dict["description"], "A test rule")
        self.assertEqual(rule_dict["severity"], "info")
        self.assertTrue(rule_dict["enabled"])
        self.assertEqual(rule_dict["metadata"]["category"], "test")
    
    def test_rule_from_dict(self):
        """Test creating rule from dictionary."""
        rule_dict = {
            "rule_id": "test_rule",
            "name": "Test Rule",
            "description": "A test rule",
            "severity": "warning",
            "enabled": False,
            "metadata": {"owner": "test_team"}
        }
        
        rule = Rule.from_dict(rule_dict)
        
        self.assertEqual(rule.rule_id, "test_rule")
        self.assertEqual(rule.name, "Test Rule")
        self.assertEqual(rule.severity, RuleSeverity.WARNING)
        self.assertFalse(rule.enabled)
        self.assertEqual(rule.metadata["owner"], "test_team")


class TestRuleViolation(unittest.TestCase):
    """Test cases for RuleViolation class."""
    
    def test_violation_creation(self):
        """Test creating a rule violation."""
        violation = RuleViolation(
            rule_id="test_rule",
            message="Test violation message",
            severity=RuleSeverity.ERROR,
            context={"line": 42}
        )
        
        self.assertEqual(violation.rule_id, "test_rule")
        self.assertEqual(violation.message, "Test violation message")
        self.assertEqual(violation.severity, RuleSeverity.ERROR)
        self.assertEqual(violation.context["line"], 42)
    
    def test_violation_str(self):
        """Test string representation of violation."""
        violation = RuleViolation(
            rule_id="test_rule",
            message="Test message",
            severity=RuleSeverity.WARNING
        )
        
        str_repr = str(violation)
        self.assertIn("WARNING", str_repr)
        self.assertIn("test_rule", str_repr)
        self.assertIn("Test message", str_repr)


if __name__ == '__main__':
    unittest.main()
