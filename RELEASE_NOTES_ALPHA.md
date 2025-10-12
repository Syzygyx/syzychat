# SyzyChat Alpha Release v0.1.0-alpha

**Release Date:** January 12, 2025  
**Version:** 0.1.0-alpha  
**Status:** Alpha (Testing Phase)

## 🎉 What's New

SyzyChat Alpha brings a comprehensive AI chat experience with advanced features for both standalone use and website integration.

### ✨ Key Features

#### 🤖 **Enhanced Chat Interface**
- **Enter to Send**: Press Enter to send messages, Shift+Enter for new lines
- **Full Height Design**: Chat panel now uses the full viewport height
- **System Prompt Editor**: Customize the AI's behavior with an editable system prompt
- **Settings Panel**: Comprehensive settings management

#### 🔧 **Google Sheets Integration**
- **Create Spreadsheets**: Generate new Google Sheets programmatically
- **Data Management**: Add, update, and retrieve spreadsheet data
- **Natural Language Commands**: Use plain English to manage sheets
- **API Integration**: Full Google Sheets API support

#### 🎯 **Context-Aware Popup Widget**
- **Smart Context**: Automatically understands page content and highlighted text
- **Embeddable**: Easy integration into any website
- **Resizable & Movable**: Flexible positioning and sizing
- **Conversation History**: Maintains context across interactions

#### 🧬 **Scientific Visualization**
- **Molecular Structures**: SMILES/InChI support for chemical visualization
- **Mermaid Diagrams**: Process flows, organizational charts, and system architectures
- **Enhanced Rendering**: Automatic detection and rendering of scientific content

#### 💬 **Conversation Management**
- **History Tracking**: Backend conversation history with Lambda function
- **Context Preservation**: Maintains conversation context across sessions
- **API Integration**: Seamless OpenRouter API integration

## 🚀 Getting Started

### Main Chat Interface
Visit: https://syzygyx.github.io/syzychat/chat.html

### Popup Widget Demo
Visit: https://syzygyx.github.io/syzychat/widget.html

### Integration
```html
<script src="https://syzygyx.github.io/syzychat/syzychat-widget.js"></script>
<script>
  SyzyChat.init({
    title: "AI Assistant",
    contextAware: true,
    includePageContent: true
  });
</script>
```

## 🔧 Technical Architecture

### Backend
- **AWS Lambda**: Serverless function handling API requests
- **Express.js**: Web framework for request handling
- **OpenRouter API**: AI model integration
- **Conversation Storage**: In-memory conversation management

### Frontend
- **Vanilla JavaScript**: No framework dependencies
- **Responsive Design**: Mobile and desktop optimized
- **Modern ES6+**: Latest JavaScript features
- **CSS Grid/Flexbox**: Modern layout techniques

### Testing
- **Playwright**: End-to-end browser testing
- **Multi-browser**: WebKit, Chromium, Firefox support
- **Automated**: Comprehensive test suite

## 🐛 Known Issues

1. **Google Sheets OAuth**: Requires proper OAuth setup for production use
2. **Browser Permissions**: Some features may need additional permissions
3. **Performance**: Large conversation histories may impact performance
4. **Mobile UI**: Some UI elements may need mobile optimization

## 🔮 Roadmap

### Beta Release (v0.2.0-beta)
- [ ] Production Google Sheets OAuth integration
- [ ] Database-backed conversation storage
- [ ] Advanced widget customization
- [ ] Mobile app support

### Stable Release (v1.0.0)
- [ ] Full production deployment
- [ ] Comprehensive documentation
- [ ] Plugin system
- [ ] Enterprise features

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines for details.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- OpenRouter for AI API access
- AWS Lambda for serverless backend
- GitHub Pages for hosting
- Playwright for testing framework

---

**Note:** This is an alpha release intended for testing and feedback. Some features may be unstable or incomplete. Please report any issues you encounter.

**Support:** For questions or issues, please open an issue on GitHub or contact the development team.