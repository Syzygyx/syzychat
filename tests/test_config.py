"""Tests for configuration management."""

import os
import pytest
from unittest.mock import patch

from syzychat import Config, ConfigurationError


class TestConfig:
    """Test cases for Config class."""
    
    def test_config_with_all_secrets(self):
        """Test configuration with all required secrets present."""
        env_vars = {
            "OPENROUTER_API_KEY": "test_api_key_123",
            "GOOGLE_OAUTH_CLIENT_ID": "test_client_id_456",
            "GOOGLE_OAUTH_CLIENT_SECRET": "test_client_secret_789"
        }
        
        with patch.dict(os.environ, env_vars, clear=True):
            config = Config(load_dotenv=False)
            
            assert config.openrouter_api_key == "test_api_key_123"
            assert config.google_oauth_client_id == "test_client_id_456"
            assert config.google_oauth_client_secret == "test_client_secret_789"
    
    def test_config_missing_openrouter_key(self):
        """Test configuration error when OPENROUTER_API_KEY is missing."""
        env_vars = {
            "GOOGLE_OAUTH_CLIENT_ID": "test_client_id",
            "GOOGLE_OAUTH_CLIENT_SECRET": "test_client_secret"
        }
        
        with patch.dict(os.environ, env_vars, clear=True):
            with pytest.raises(ConfigurationError) as exc_info:
                Config(load_dotenv=False)
            
            assert "OPENROUTER_API_KEY" in str(exc_info.value)
    
    def test_config_missing_google_oauth_id(self):
        """Test configuration error when GOOGLE_OAUTH_CLIENT_ID is missing."""
        env_vars = {
            "OPENROUTER_API_KEY": "test_api_key",
            "GOOGLE_OAUTH_CLIENT_SECRET": "test_client_secret"
        }
        
        with patch.dict(os.environ, env_vars, clear=True):
            with pytest.raises(ConfigurationError) as exc_info:
                Config(load_dotenv=False)
            
            assert "GOOGLE_OAUTH_CLIENT_ID" in str(exc_info.value)
    
    def test_config_missing_google_oauth_secret(self):
        """Test configuration error when GOOGLE_OAUTH_CLIENT_SECRET is missing."""
        env_vars = {
            "OPENROUTER_API_KEY": "test_api_key",
            "GOOGLE_OAUTH_CLIENT_ID": "test_client_id"
        }
        
        with patch.dict(os.environ, env_vars, clear=True):
            with pytest.raises(ConfigurationError) as exc_info:
                Config(load_dotenv=False)
            
            assert "GOOGLE_OAUTH_CLIENT_SECRET" in str(exc_info.value)
    
    def test_config_missing_all_secrets(self):
        """Test configuration error when all secrets are missing."""
        with patch.dict(os.environ, {}, clear=True):
            with pytest.raises(ConfigurationError) as exc_info:
                Config(load_dotenv=False)
            
            error_msg = str(exc_info.value)
            assert "OPENROUTER_API_KEY" in error_msg
            assert "GOOGLE_OAUTH_CLIENT_ID" in error_msg
            assert "GOOGLE_OAUTH_CLIENT_SECRET" in error_msg
            assert "Setup instructions" in error_msg
    
    def test_config_get_method(self):
        """Test the get method for retrieving configuration values."""
        env_vars = {
            "OPENROUTER_API_KEY": "test_api_key",
            "GOOGLE_OAUTH_CLIENT_ID": "test_client_id",
            "GOOGLE_OAUTH_CLIENT_SECRET": "test_client_secret"
        }
        
        with patch.dict(os.environ, env_vars, clear=True):
            config = Config(load_dotenv=False)
            
            assert config.get("OPENROUTER_API_KEY") == "test_api_key"
            assert config.get("NONEXISTENT_KEY") is None
            assert config.get("NONEXISTENT_KEY", "default") == "default"
    
    def test_config_validate(self):
        """Test the validate method."""
        env_vars = {
            "OPENROUTER_API_KEY": "test_api_key",
            "GOOGLE_OAUTH_CLIENT_ID": "test_client_id",
            "GOOGLE_OAUTH_CLIENT_SECRET": "test_client_secret"
        }
        
        with patch.dict(os.environ, env_vars, clear=True):
            config = Config(load_dotenv=False)
            assert config.validate() is True
    
    def test_config_to_dict_masks_secrets(self):
        """Test that to_dict masks secret values."""
        env_vars = {
            "OPENROUTER_API_KEY": "test_api_key_123456",
            "GOOGLE_OAUTH_CLIENT_ID": "test_client_id_789012",
            "GOOGLE_OAUTH_CLIENT_SECRET": "test_secret_345678"
        }
        
        with patch.dict(os.environ, env_vars, clear=True):
            config = Config(load_dotenv=False)
            config_dict = config.to_dict()
            
            # Check that secrets are masked
            assert "test_api_key_123456" not in str(config_dict.values())
            assert "test_client_id_789012" not in str(config_dict.values())
            assert "test_secret_345678" not in str(config_dict.values())
            
            # Check that masked values contain '...'
            for value in config_dict.values():
                assert "..." in value or value == "****"
    
    def test_mask_secret_short_value(self):
        """Test masking of short secret values."""
        masked = Config._mask_secret("short")
        assert masked == "****"
    
    def test_mask_secret_long_value(self):
        """Test masking of long secret values."""
        secret = "this_is_a_long_secret_value"
        masked = Config._mask_secret(secret)
        
        # Should show first and last 4 characters
        assert masked.startswith("this")
        assert masked.endswith("alue")
        assert "..." in masked
        assert len(masked) < len(secret)
    
    def test_error_message_format(self):
        """Test that error messages are helpful and well-formatted."""
        with patch.dict(os.environ, {}, clear=True):
            with pytest.raises(ConfigurationError) as exc_info:
                Config(load_dotenv=False)
            
            error_msg = str(exc_info.value)
            
            # Check for helpful content
            assert "Missing required configuration" in error_msg
            assert "Setup instructions" in error_msg
            assert "local development" in error_msg.lower()
            assert "GitHub Actions" in error_msg or "production" in error_msg.lower()
            assert ".env.example" in error_msg
    
    def test_config_without_dotenv_loading(self):
        """Test configuration without attempting to load .env file."""
        env_vars = {
            "OPENROUTER_API_KEY": "test_api_key",
            "GOOGLE_OAUTH_CLIENT_ID": "test_client_id",
            "GOOGLE_OAUTH_CLIENT_SECRET": "test_client_secret"
        }
        
        with patch.dict(os.environ, env_vars, clear=True):
            # Should work fine without dotenv
            config = Config(load_dotenv=False)
            assert config.openrouter_api_key == "test_api_key"
