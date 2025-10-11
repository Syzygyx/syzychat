"""
Configuration management module for syzychat.

This module handles loading and validating secrets from environment variables,
with support for .env files during development.
"""

import os
from typing import Optional, Dict, Any
import warnings


class ConfigurationError(Exception):
    """Raised when required configuration is missing or invalid."""
    pass


class Config:
    """
    Configuration manager for syzychat.
    
    This class loads and validates required secrets from environment variables.
    It supports loading from .env files during development (requires python-dotenv).
    
    Required environment variables:
        - OPENROUTER_API_KEY: API key for OpenRouter service
        - GOOGLE_OAUTH_CLIENT_ID: Google OAuth client ID
        - GOOGLE_OAUTH_CLIENT_SECRET: Google OAuth client secret
    
    Example usage:
        >>> from syzychat import Config
        >>> config = Config()
        >>> api_key = config.openrouter_api_key
    """
    
    REQUIRED_SECRETS = [
        "OPENROUTER_API_KEY",
        "GOOGLE_OAUTH_CLIENT_ID",
        "GOOGLE_OAUTH_CLIENT_SECRET"
    ]
    
    def __init__(self, load_dotenv: bool = True):
        """
        Initialize configuration manager.
        
        Args:
            load_dotenv: If True, attempt to load .env file (requires python-dotenv).
                        Defaults to True for convenience during development.
        """
        if load_dotenv:
            self._try_load_dotenv()
        
        self._config: Dict[str, Any] = {}
        self._load_configuration()
    
    def _try_load_dotenv(self) -> None:
        """
        Attempt to load environment variables from .env file.
        
        This is optional and will fail silently if python-dotenv is not installed
        or if no .env file exists.
        """
        try:
            from dotenv import load_dotenv
            # Load from .env file if it exists
            if os.path.exists('.env'):
                load_dotenv()
            elif os.path.exists('.env.local'):
                load_dotenv('.env.local')
        except ImportError:
            # python-dotenv not installed, which is fine for production
            pass
    
    def _load_configuration(self) -> None:
        """
        Load and validate configuration from environment variables.
        
        Raises:
            ConfigurationError: If required secrets are missing.
        """
        missing_secrets = []
        
        for secret in self.REQUIRED_SECRETS:
            value = os.environ.get(secret)
            if not value:
                missing_secrets.append(secret)
            else:
                # Store the secret value
                self._config[secret] = value
        
        if missing_secrets:
            error_message = self._build_error_message(missing_secrets)
            raise ConfigurationError(error_message)
    
    def _build_error_message(self, missing_secrets: list) -> str:
        """
        Build a helpful error message for missing configuration.
        
        Args:
            missing_secrets: List of missing secret names.
            
        Returns:
            Formatted error message with setup instructions.
        """
        message_parts = [
            "Missing required configuration. The following environment variables are not set:",
            ""
        ]
        
        for secret in missing_secrets:
            message_parts.append(f"  - {secret}")
        
        message_parts.extend([
            "",
            "Setup instructions:",
            "",
            "For local development:",
            "  1. Copy .env.example to .env",
            "  2. Fill in your actual secret values",
            "  3. Install python-dotenv: pip install python-dotenv",
            "",
            "For production/GitHub Actions:",
            "  1. Go to repository Settings > Secrets and variables > Actions",
            "  2. Add each required secret with its value",
            "",
            "For more information, see the README.md file."
        ])
        
        return "\n".join(message_parts)
    
    @property
    def openrouter_api_key(self) -> str:
        """Get the OpenRouter API key."""
        return self._config["OPENROUTER_API_KEY"]
    
    @property
    def google_oauth_client_id(self) -> str:
        """Get the Google OAuth client ID."""
        return self._config["GOOGLE_OAUTH_CLIENT_ID"]
    
    @property
    def google_oauth_client_secret(self) -> str:
        """Get the Google OAuth client secret."""
        return self._config["GOOGLE_OAUTH_CLIENT_SECRET"]
    
    def get(self, key: str, default: Optional[str] = None) -> Optional[str]:
        """
        Get a configuration value by key.
        
        Args:
            key: Configuration key name.
            default: Default value if key is not found.
            
        Returns:
            Configuration value or default.
        """
        return self._config.get(key, default)
    
    def validate(self) -> bool:
        """
        Validate that all required configuration is present.
        
        Returns:
            True if all required secrets are configured.
            
        Raises:
            ConfigurationError: If validation fails.
        """
        # If we got here, configuration was already validated in __init__
        return True
    
    def to_dict(self) -> Dict[str, str]:
        """
        Get configuration as a dictionary (with secrets masked).
        
        Returns:
            Dictionary with secret keys and masked values for logging.
        """
        return {
            key: self._mask_secret(value)
            for key, value in self._config.items()
        }
    
    @staticmethod
    def _mask_secret(value: str) -> str:
        """
        Mask a secret value for safe logging.
        
        Args:
            value: Secret value to mask.
            
        Returns:
            Masked value showing only first and last 4 characters.
        """
        if len(value) <= 8:
            return "****"
        return f"{value[:4]}...{value[-4:]}"


def get_config(load_dotenv: bool = True) -> Config:
    """
    Factory function to get a Config instance.
    
    Args:
        load_dotenv: If True, attempt to load .env file.
        
    Returns:
        Configured Config instance.
        
    Raises:
        ConfigurationError: If required secrets are missing.
    """
    return Config(load_dotenv=load_dotenv)
