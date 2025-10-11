"""
Rule class for defining and evaluating chat rules.
"""

from typing import Optional, Callable, Dict, Any
from enum import Enum


class RuleSeverity(Enum):
    """Severity levels for rule violations."""
    INFO = "info"
    WARNING = "warning"
    ERROR = "error"


class RuleViolation:
    """Represents a violation of a chat rule."""
    
    def __init__(
        self,
        rule_id: str,
        message: str,
        severity: RuleSeverity = RuleSeverity.WARNING,
        context: Optional[Dict[str, Any]] = None
    ):
        """
        Initialize a rule violation.
        
        Args:
            rule_id: The ID of the violated rule
            message: Description of the violation
            severity: Severity level of the violation
            context: Additional context about the violation
        """
        self.rule_id = rule_id
        self.message = message
        self.severity = severity
        self.context = context or {}
    
    def __str__(self) -> str:
        return f"[{self.severity.value.upper()}] {self.rule_id}: {self.message}"
    
    def __repr__(self) -> str:
        return f"RuleViolation(rule_id='{self.rule_id}', severity={self.severity})"


class Rule:
    """Represents a chat rule that can be enforced across all chats in a project."""
    
    def __init__(
        self,
        rule_id: str,
        name: str,
        description: str,
        validator: Optional[Callable[[str], bool]] = None,
        severity: RuleSeverity = RuleSeverity.WARNING,
        enabled: bool = True,
        metadata: Optional[Dict[str, Any]] = None
    ):
        """
        Initialize a Rule.
        
        Args:
            rule_id: Unique identifier for the rule
            name: Human-readable name of the rule
            description: Detailed description of what the rule enforces
            validator: Optional function to validate if content violates the rule
                      Should return True if rule is violated, False otherwise
            severity: Severity level when rule is violated
            enabled: Whether the rule is currently active
            metadata: Additional metadata about the rule
        """
        self.rule_id = rule_id
        self.name = name
        self.description = description
        self.validator = validator
        self.severity = severity
        self.enabled = enabled
        self.metadata = metadata or {}
    
    def validate(self, content: str) -> Optional[RuleViolation]:
        """
        Validate content against this rule.
        
        Args:
            content: The content to validate
            
        Returns:
            RuleViolation if the rule is violated, None otherwise
        """
        if not self.enabled:
            return None
        
        if self.validator is None:
            return None
        
        try:
            if self.validator(content):
                return RuleViolation(
                    rule_id=self.rule_id,
                    message=f"Rule '{self.name}' violated: {self.description}",
                    severity=self.severity,
                    context={"content_length": len(content)}
                )
        except Exception as e:
            # If validator throws an exception, create a violation for it
            return RuleViolation(
                rule_id=self.rule_id,
                message=f"Error validating rule '{self.name}': {str(e)}",
                severity=RuleSeverity.ERROR,
                context={"error": str(e)}
            )
        
        return None
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert rule to dictionary representation."""
        return {
            "rule_id": self.rule_id,
            "name": self.name,
            "description": self.description,
            "severity": self.severity.value,
            "enabled": self.enabled,
            "metadata": self.metadata
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "Rule":
        """Create a Rule from dictionary representation."""
        severity = RuleSeverity(data.get("severity", "warning"))
        return cls(
            rule_id=data["rule_id"],
            name=data["name"],
            description=data["description"],
            severity=severity,
            enabled=data.get("enabled", True),
            metadata=data.get("metadata", {})
        )
