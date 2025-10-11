"""
Basic usage example for syzychat.

This example demonstrates how to initialize and use the Config class
to securely load API keys and secrets.
"""

from syzychat import Config, ConfigurationError


def main():
    """Main example function."""
    print("=== syzychat Configuration Example ===\n")
    
    try:
        # Initialize configuration
        # This will load from .env file if present, or from environment variables
        print("Loading configuration...")
        config = Config()
        
        print("✓ Configuration loaded successfully!\n")
        
        # Access secrets (for demonstration, we'll just show they're loaded)
        print("Available configuration:")
        print(f"  - OpenRouter API Key: {'✓ Configured' if config.openrouter_api_key else '✗ Missing'}")
        print(f"  - Google OAuth Client ID: {'✓ Configured' if config.google_oauth_client_id else '✗ Missing'}")
        print(f"  - Google OAuth Client Secret: {'✓ Configured' if config.google_oauth_client_secret else '✗ Missing'}")
        
        print("\n=== Masked Configuration (safe for logging) ===")
        for key, value in config.to_dict().items():
            print(f"  {key}: {value}")
        
        print("\n=== Configuration Validation ===")
        if config.validate():
            print("✓ All required secrets are properly configured")
        
        print("\n=== Example: Using the Configuration ===")
        # In a real application, you would use these values:
        # Note: to_dict() returns masked values (e.g., "sk-t...6789") safe for logging
        # The actual secret values would be accessed via properties like config.openrouter_api_key
        config_dict = config.to_dict()
        
        # Safe to print - values are already masked by to_dict()
        print(f"Ready to use OpenRouter API with key: {config_dict['OPENROUTER_API_KEY']}")
        print(f"Ready to use Google OAuth with client ID: {config_dict['GOOGLE_OAUTH_CLIENT_ID']}")
        
    except ConfigurationError as e:
        print("✗ Configuration Error!\n")
        print(str(e))
        print("\nPlease configure your secrets before running this example.")
        return 1
    
    return 0


if __name__ == "__main__":
    exit(main())
