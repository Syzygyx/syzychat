# Changelog

All notable changes to SyzyChat will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0-alpha] - 2025-01-12

### Added
- **Enter Key Submission**: Press Enter to send messages, Shift+Enter for new lines
- **Full Height Chat Panel**: Chat interface now uses full viewport height
- **System Prompt Editor**: Editable system prompt with localStorage persistence
- **Google Sheets Integration**: Full API support for creating and managing spreadsheets
- **Context-Aware Popup Widget**: Smart widget that understands page content and highlighted text
- **Conversation History**: Backend conversation management with Lambda function
- **Molecular Visualization**: SMILES/InChI support for chemical structure rendering
- **Mermaid Diagram Support**: Enhanced diagram rendering for process flows and architectures
- **Resizable Chat Panel**: Movable and resizable chat interface
- **Settings Panel**: Comprehensive settings management
- **Widget Demo Page**: Standalone widget testing page

### Enhanced
- **Lambda Function**: Fixed syntax errors and improved error handling
- **API Integration**: Better OpenRouter API integration with conversation history
- **UI/UX**: Improved responsive design and user experience
- **Error Handling**: Enhanced error detection and reporting
- **Security**: Improved API key management and CORS handling

### Fixed
- **502 Bad Gateway**: Resolved Lambda function syntax errors
- **Enter Key Issues**: Fixed Enter key not working in popup widget
- **CORS Issues**: Resolved cross-origin resource sharing problems
- **API Key Exposure**: Secured API key handling and removed exposed keys
- **Widget Visibility**: Fixed popup widget not appearing on GitHub Pages

### Technical Details
- **Backend**: AWS Lambda function with Express.js
- **Frontend**: Vanilla JavaScript with modern ES6+ features
- **Styling**: Custom CSS with responsive design
- **Testing**: Playwright-based end-to-end testing
- **Deployment**: GitHub Pages with Lambda Function URL

### Known Issues
- Google Sheets API requires proper OAuth setup for production use
- Some advanced features may need additional browser permissions
- Performance optimization needed for large conversation histories

### Breaking Changes
- None in this alpha release

### Migration Guide
- No migration needed for this alpha release
- Existing users can continue using the chat interface normally

---

## Previous Versions

### [0.0.1] - Initial Development
- Basic chat interface
- OpenRouter API integration
- Simple message handling
- Basic UI components