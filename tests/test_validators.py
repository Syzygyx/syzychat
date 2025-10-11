"""Tests for predefined validators."""

import unittest
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from syzychat import validators


class TestValidators(unittest.TestCase):
    """Test cases for predefined validators."""
    
    def test_contains_keywords(self):
        """Test the contains_keywords validator."""
        validator = validators.contains_keywords(['forbidden', 'banned'])
        
        # Test with violation
        self.assertTrue(validator("This contains forbidden content"))
        self.assertTrue(validator("This has banned words"))
        
        # Test without violation
        self.assertFalse(validator("This is clean content"))
    
    def test_contains_keywords_case_insensitive(self):
        """Test case-insensitive keyword matching."""
        validator = validators.contains_keywords(['Test'], case_sensitive=False)
        
        self.assertTrue(validator("test"))
        self.assertTrue(validator("TEST"))
        self.assertTrue(validator("Test"))
        self.assertTrue(validator("TeSt"))
    
    def test_contains_keywords_case_sensitive(self):
        """Test case-sensitive keyword matching."""
        validator = validators.contains_keywords(['Test'], case_sensitive=True)
        
        self.assertTrue(validator("Test"))
        self.assertFalse(validator("test"))
        self.assertFalse(validator("TEST"))
    
    def test_synthetic_data_validator(self):
        """Test the synthetic_data_validator."""
        # Test violations (synthetic data without markers)
        self.assertTrue(validators.synthetic_data_validator("Using synthetic data here"))
        self.assertTrue(validators.synthetic_data_validator("Generated data for testing"))
        self.assertTrue(validators.synthetic_data_validator("This is fake data"))
        
        # Test compliant (synthetic data with markers)
        self.assertFalse(validators.synthetic_data_validator("Using synthetic data [marked as test]"))
        self.assertFalse(validators.synthetic_data_validator("Generated data [synthetic] for demo"))
        self.assertFalse(validators.synthetic_data_validator("Note: this is clearly synthetic data"))
        
        # Test clean content
        self.assertFalse(validators.synthetic_data_validator("Using real production data"))
    
    def test_mock_data_validator(self):
        """Test the mock_data_validator."""
        # Test violations (mock data without markers)
        self.assertTrue(validators.mock_data_validator("Let's use mock data"))
        self.assertTrue(validators.mock_data_validator("Here's some dummy data"))
        self.assertTrue(validators.mock_data_validator("Sample data for the demo"))
        
        # Test compliant (mock data with markers)
        self.assertFalse(validators.mock_data_validator("Using mock data [mock] here"))
        self.assertFalse(validators.mock_data_validator("Dummy data [test] for demo"))
        self.assertFalse(validators.mock_data_validator("Note: this is clearly mock data"))
        
        # Test clean content
        self.assertFalse(validators.mock_data_validator("Using actual customer data"))
    
    def test_max_length_validator(self):
        """Test the max_length_validator."""
        validator = validators.max_length_validator(10)
        
        # Test violation
        self.assertTrue(validator("This is a long message"))
        
        # Test compliant
        self.assertFalse(validator("Short"))
        self.assertFalse(validator("Exactly10!"))
    
    def test_pattern_validator(self):
        """Test the pattern_validator."""
        # Test pattern should match (violation when found)
        email_validator = validators.pattern_validator(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', should_match=True)
        
        self.assertTrue(email_validator("Contact me at test@example.com"))
        self.assertFalse(email_validator("No email here"))
        
        # Test pattern should not match (violation when not found)
        header_validator = validators.pattern_validator(r'^# .+', should_match=False)
        
        self.assertTrue(header_validator("No header here"))
        self.assertFalse(header_validator("# This has a header"))


if __name__ == '__main__':
    unittest.main()
