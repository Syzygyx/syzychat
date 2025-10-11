"""
Predefined validators for common chat rules.
"""

import re
from typing import List


def contains_keywords(keywords: List[str], case_sensitive: bool = False):
    """
    Create a validator that checks if content contains any of the specified keywords.
    
    Args:
        keywords: List of keywords to check for
        case_sensitive: Whether the check should be case-sensitive
        
    Returns:
        A validator function that returns True if any keyword is found
    """
    def validator(content: str) -> bool:
        if not case_sensitive:
            content = content.lower()
            keywords_normalized = [k.lower() for k in keywords]
        else:
            keywords_normalized = keywords
        
        for keyword in keywords_normalized:
            if keyword in content:
                return True
        return False
    
    return validator


def synthetic_data_validator(content: str) -> bool:
    """
    Validator for detecting mentions of synthetic data without proper denoting.
    
    Returns True if synthetic data is mentioned without clear markers.
    """
    synthetic_keywords = [
        'synthetic data',
        'artificially generated',
        'generated data',
        'fake data',
        'simulated data'
    ]
    
    denoting_markers = [
        '[synthetic]',
        '[generated]',
        '[test]',
        'note:',
        'marked as',
        'denoted as',
        'clearly synthetic'
    ]
    
    content_lower = content.lower()
    
    # Check if synthetic data is mentioned
    has_synthetic = any(keyword in content_lower for keyword in synthetic_keywords)
    
    if not has_synthetic:
        return False
    
    # Check if it's properly denoted
    has_marker = any(marker in content_lower for marker in denoting_markers)
    
    # Violation if synthetic data is mentioned but not properly denoted
    return has_synthetic and not has_marker


def mock_data_validator(content: str) -> bool:
    """
    Validator for detecting mentions of mock data without proper denoting.
    
    Returns True if mock data is mentioned without clear markers.
    """
    mock_keywords = [
        'mock data',
        'mocked',
        'dummy data',
        'placeholder data',
        'sample data'
    ]
    
    denoting_markers = [
        '[mock]',
        '[dummy]',
        '[test]',
        '[sample]',
        'note:',
        'marked as',
        'denoted as',
        'clearly mock'
    ]
    
    content_lower = content.lower()
    
    # Check if mock data is mentioned
    has_mock = any(keyword in content_lower for keyword in mock_keywords)
    
    if not has_mock:
        return False
    
    # Check if it's properly denoted
    has_marker = any(marker in content_lower for marker in denoting_markers)
    
    # Violation if mock data is mentioned but not properly denoted
    return has_mock and not has_marker


def profanity_validator(content: str) -> bool:
    """
    Validator for detecting profanity or inappropriate language.
    
    Returns True if profanity is detected.
    """
    # This is a basic example - in production, use a comprehensive profanity filter library
    profanity_list = [
        'badword1',  # Placeholder - replace with actual words if needed
        'badword2',
    ]
    
    content_lower = content.lower()
    
    for word in profanity_list:
        if word in content_lower:
            return True
    
    return False


def max_length_validator(max_length: int):
    """
    Create a validator that checks if content exceeds maximum length.
    
    Args:
        max_length: Maximum allowed length
        
    Returns:
        A validator function that returns True if content is too long
    """
    def validator(content: str) -> bool:
        return len(content) > max_length
    
    return validator


def pattern_validator(pattern: str, should_match: bool = True):
    """
    Create a validator based on a regex pattern.
    
    Args:
        pattern: Regex pattern to match
        should_match: If True, violation occurs when pattern matches.
                     If False, violation occurs when pattern doesn't match.
        
    Returns:
        A validator function
    """
    compiled_pattern = re.compile(pattern, re.IGNORECASE)
    
    def validator(content: str) -> bool:
        matches = compiled_pattern.search(content) is not None
        return matches if should_match else not matches
    
    return validator
