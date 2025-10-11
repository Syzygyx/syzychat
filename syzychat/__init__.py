"""
Syzychat - A chat library with global rule enforcement.

This library provides functionality to define and enforce rules across all chats
in a project, ensuring consistency and adherence to project standards.
"""

from .rule import Rule, RuleViolation, RuleSeverity
from .rule_manager import RuleManager
from . import validators

__version__ = "0.1.0"
__all__ = ["Rule", "RuleViolation", "RuleSeverity", "RuleManager", "validators"]
