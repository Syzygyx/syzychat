# syzychat

Syzygyx Chat - Electronic Schematic Editing and Rendering

## Overview

Syzychat is a chat interface with integrated electronic schematic generation and rendering capabilities. Users can request schematics in natural language, and the system generates SVG-based circuit diagrams that are displayed directly in the chat interface.

## Features

- 🔌 **Electronic Schematic Generation**: Generate circuit diagrams from natural language requests
- 💬 **Interactive Chat Interface**: Clean, modern chat UI with real-time messaging
- 📝 **Markdown Support**: Rich text formatting with markdown
- 📊 **Mermaid Diagrams**: Support for Mermaid diagram rendering
- 🖼️ **SVG Rendering**: High-quality vector graphics for schematics
- 🎨 **Golden Layout Integration**: Flexible panel layout for chat, schematics, and help
- ⚡ **Real-time Updates**: Instant schematic generation and display

## Supported Schematic Types

1. **ESP32 to ELM327 Connection**: UART communication between ESP32 and ELM327 OBD-II adapter
2. **LED Circuits**: Simple LED with resistor circuits
3. **Arduino Sensor Circuits**: Arduino with sensor connections
4. **Custom Circuits**: Extensible architecture for additional circuit types

## Installation

```bash
# Clone the repository
git clone https://github.com/Syzygyx/syzychat.git
cd syzychat

# Install dependencies
npm install

# Build the project
npm run build

# Start the server
npm start
```

## Usage

### Starting the Server

```bash
npm start
```

Then open your browser to `http://localhost:3000`

### Example Commands

Try these commands in the chat interface:

- `Generate a schematic to connect ESP32 to ELM327`
- `Show me an LED circuit with resistor`
- `Create an Arduino sensor circuit`
- `help` - Display available commands

### Development

```bash
# Watch mode for development
npm run dev

# Run linting
npm run lint

# Run tests
npm test
```

## Architecture

### Project Structure

```
syzychat/
├── src/
│   ├── schematic/
│   │   └── SchematicGenerator.ts    # Core schematic generation logic
│   ├── chat/
│   │   ├── ChatManager.ts           # Chat message management
│   │   └── MessageRenderer.ts       # Message rendering (text, markdown, schematics)
│   ├── server.ts                    # Express server
│   └── index.ts                     # Library entry point
├── public/
│   ├── css/
│   │   ├── styles.css               # Main styles
│   │   ├── golden-layout-base.css   # Golden Layout base
│   │   └── goldenlayout-light-theme.css
│   ├── js/
│   │   └── app.js                   # Client-side application
│   └── index.html                   # Main HTML page
├── package.json
└── tsconfig.json
```

### Core Components

#### SchematicGenerator
Generates SVG-based electronic schematics from natural language descriptions. Supports:
- Component placement and pin mapping
- Connection routing with right-angle bends
- Grid-based layout
- Customizable dimensions

#### MessageRenderer
Handles rendering of different message types:
- Plain text
- Markdown with syntax highlighting
- Mermaid diagrams
- Electronic schematics
- HTML content

#### ChatManager
Manages chat state and message flow:
- Message storage and retrieval
- Input processing and routing
- Response generation

## API Endpoints

### POST /api/message
Send a chat message and receive a response.

**Request:**
```json
{
  "content": "Generate a schematic to connect ESP32 to ELM327"
}
```

**Response:**
```json
{
  "messages": [
    {
      "id": "msg-1",
      "html": "<div class='message'>...</div>"
    }
  ]
}
```

### POST /api/schematic
Generate a schematic directly.

**Request:**
```json
{
  "description": "ESP32 to ELM327 connection"
}
```

**Response:**
```json
{
  "svg": "<svg>...</svg>"
}
```

### GET /api/messages
Retrieve all chat messages.

### DELETE /api/messages
Clear all chat messages.

## Extending Schematics

To add new schematic types, extend the `SchematicGenerator` class:

```typescript
import { SchematicGenerator } from './src/schematic/SchematicGenerator';

class CustomGenerator extends SchematicGenerator {
  generateCustomCircuit() {
    // Add your components
    const component = {
      id: 'custom',
      type: 'custom',
      x: 100,
      y: 100,
      label: 'Custom Component',
      pins: { 'pin1': { x: 150, y: 110 } }
    };
    
    this.components.push(component);
    return this.renderSVG();
  }
}
```

## Future Enhancements

- [ ] PNG/PDF export functionality
- [ ] KiCAD file format support
- [ ] Component library expansion
- [ ] Interactive schematic editing
- [ ] Netlist generation
- [ ] BOM (Bill of Materials) generation
- [ ] Integration with EasyEDA API
- [ ] Real-time collaboration features
- [ ] Schematic version history

## Technologies Used

- **TypeScript**: Type-safe development
- **Node.js**: Server runtime
- **Express**: Web server framework
- **Golden Layout**: Flexible UI layout system
- **Mermaid**: Diagram rendering
- **SVG**: Vector graphics for schematics

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and questions, please open an issue on GitHub.
