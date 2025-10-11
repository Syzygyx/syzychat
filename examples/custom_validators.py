#!/usr/bin/env python3
"""
Example of creating and using custom validators with syzychat rules.
"""

import sys
import os
import re

# Add parent directory to path for imports
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from syzychat import Rule, RuleManager, RuleSeverity, validators


def contains_email_validator(content: str) -> bool:
    """
    Custom validator to detect email addresses in content.
    Returns True if email is found (indicating a violation).
    """
    email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
    return bool(re.search(email_pattern, content))


def contains_phone_number_validator(content: str) -> bool:
    """
    Custom validator to detect phone numbers in content.
    Returns True if phone number is found (indicating a violation).
    """
    phone_patterns = [
        r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b',  # 123-456-7890 or 123.456.7890 or 1234567890
        r'\(\d{3}\)\s*\d{3}[-.]?\d{4}',    # (123) 456-7890
        r'\+\d{1,3}\s*\d{1,14}',           # International format
    ]
    
    for pattern in phone_patterns:
        if re.search(pattern, content):
            return True
    return False


def contains_credit_card_validator(content: str) -> bool:
    """
    Custom validator to detect potential credit card numbers.
    Returns True if credit card pattern is found (indicating a violation).
    """
    # Simple pattern for credit card numbers (groups of 4 digits)
    cc_pattern = r'\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b'
    return bool(re.search(cc_pattern, content))


def requires_code_review_validator(content: str) -> bool:
    """
    Custom validator to detect code changes that require review.
    Returns True if certain keywords are found.
    """
    keywords = ['security', 'authentication', 'password', 'database', 'sql', 'api key']
    content_lower = content.lower()
    return any(keyword in content_lower for keyword in keywords)


def all_caps_validator(content: str) -> bool:
    """
    Custom validator to detect messages that are mostly in all caps.
    Returns True if more than 50% of letters are uppercase (shouting).
    """
    # Get only letters
    letters = [c for c in content if c.isalpha()]
    if len(letters) < 10:  # Skip short messages
        return False
    
    uppercase_count = sum(1 for c in letters if c.isupper())
    uppercase_ratio = uppercase_count / len(letters)
    
    return uppercase_ratio > 0.5


def main():
    print("=== Syzychat Rules - Custom Validators Example ===\n")
    
    # Create a RuleManager
    manager = RuleManager()
    
    # Add PII (Personally Identifiable Information) detection rules
    print("Adding PII detection rules...\n")
    
    email_rule = Rule(
        rule_id="no_email_addresses",
        name="No Email Addresses",
        description="Email addresses should not be shared in chat",
        validator=contains_email_validator,
        severity=RuleSeverity.ERROR,
        metadata={"category": "pii", "risk": "high"}
    )
    manager.add_rule(email_rule)
    
    phone_rule = Rule(
        rule_id="no_phone_numbers",
        name="No Phone Numbers",
        description="Phone numbers should not be shared in chat",
        validator=contains_phone_number_validator,
        severity=RuleSeverity.ERROR,
        metadata={"category": "pii", "risk": "high"}
    )
    manager.add_rule(phone_rule)
    
    credit_card_rule = Rule(
        rule_id="no_credit_cards",
        name="No Credit Card Numbers",
        description="Credit card numbers must never be shared in chat",
        validator=contains_credit_card_validator,
        severity=RuleSeverity.ERROR,
        metadata={"category": "pii", "risk": "critical"}
    )
    manager.add_rule(credit_card_rule)
    
    # Add code review rule
    code_review_rule = Rule(
        rule_id="requires_code_review",
        name="Requires Code Review",
        description="Changes to security-sensitive code require review",
        validator=requires_code_review_validator,
        severity=RuleSeverity.WARNING,
        metadata={"category": "security", "requires_review": True}
    )
    manager.add_rule(code_review_rule)
    
    # Add communication etiquette rule
    caps_rule = Rule(
        rule_id="no_all_caps",
        name="No Shouting",
        description="Avoid typing in all caps (considered shouting)",
        validator=all_caps_validator,
        severity=RuleSeverity.INFO,
        metadata={"category": "etiquette"}
    )
    manager.add_rule(caps_rule)
    
    print(f"Total rules loaded: {len(manager.get_all_rules())}\n")
    
    # Test the custom validators
    print("=== Testing Custom Validators ===\n")
    
    test_cases = [
        ("Normal message", "This is a regular chat message with no issues."),
        ("Email", "Please contact me at john.doe@example.com for more info."),
        ("Phone", "You can reach me at 555-123-4567 or (555) 987-6543."),
        ("Credit Card", "Here's the payment card: 4532 1234 5678 9010"),
        ("Security Code", "Updated the database authentication module with new password hashing."),
        ("All Caps", "THIS IS AN URGENT MESSAGE THAT NEEDS IMMEDIATE ATTENTION!!!"),
        ("Mixed PII", "Contact john@example.com or call 555-0123"),
    ]
    
    for label, content in test_cases:
        print(f"Test: {label}")
        print(f"Content: '{content}'")
        violations = manager.validate_content(content)
        
        if violations:
            print(f"  ⚠️  Found {len(violations)} violation(s):")
            for violation in violations:
                print(f"     {violation}")
        else:
            print("  ✓ No violations")
        print()
    
    # Demonstrate using the pattern validator from built-in validators
    print("=== Using Built-in Pattern Validator ===\n")
    
    # Create a rule to detect URLs
    url_rule = Rule(
        rule_id="no_external_urls",
        name="No External URLs",
        description="External URLs should be reviewed before sharing",
        validator=validators.pattern_validator(
            r'https?://(?!internal\.company\.com)[^\s]+',
            should_match=True
        ),
        severity=RuleSeverity.WARNING,
        metadata={"category": "security"}
    )
    manager.add_rule(url_rule)
    
    url_tests = [
        "Check out this link: https://external-site.com/article",
        "Our internal docs: https://internal.company.com/docs",
        "No URLs in this message",
    ]
    
    for content in url_tests:
        print(f"Content: '{content}'")
        violations = manager.validate_content(content)
        url_violations = [v for v in violations if v.rule_id == "no_external_urls"]
        
        if url_violations:
            print("  ⚠️  External URL detected")
        else:
            print("  ✓ No external URLs")
        print()
    
    print("=== Example Complete ===")


if __name__ == "__main__":
    main()
