# Syzychat Examples

This document provides examples of how to use the Syzychat electronic schematic chat interface.

## Getting Started

1. Start the server:
```bash
npm start
```

2. Open your browser to `http://localhost:3000`

3. Type commands in the chat interface

## Example Commands

### ESP32 to ELM327 Connection

**Command:**
```
Generate a schematic to connect ESP32 to ELM327
```

**What it does:**
Creates a UART communication schematic between an ESP32 microcontroller and an ELM327 OBD-II adapter. The schematic includes:
- TX/RX connections for serial communication
- Power (3V3/VCC) connections
- Ground connections

**Use case:** Automotive diagnostics projects where you want to read OBD-II data from a car using an ESP32.

---

### LED Circuit

**Command:**
```
Show me an LED circuit
```

**What it does:**
Creates a basic LED circuit with:
- 5V power source
- 220Ω current-limiting resistor
- LED with anode and cathode properly connected

**Use case:** Learning basic electronics, creating indicator lights, or testing circuits.

---

### Arduino Sensor Circuit

**Command:**
```
Create an Arduino sensor circuit
```

**What it does:**
Creates an Arduino-based sensor circuit with:
- Arduino board with A0 (analog input), GND, and 5V pins
- DHT22 temperature/humidity sensor
- Proper power and data connections

**Use case:** IoT projects, weather stations, or environmental monitoring systems.

---

## API Usage

### Using the REST API

You can also generate schematics programmatically using the REST API:

```bash
# Generate a schematic
curl -X POST http://localhost:3000/api/schematic \
  -H "Content-Type: application/json" \
  -d '{"description":"ESP32 to ELM327 connection"}'
```

Response:
```json
{
  "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"800\" height=\"600\">...</svg>"
}
```

### Send a chat message

```bash
curl -X POST http://localhost:3000/api/message \
  -H "Content-Type: application/json" \
  -d '{"content":"Generate a schematic to connect ESP32 to ELM327"}'
```

Response:
```json
{
  "messages": [
    {
      "id": "msg-0",
      "html": "<div class='message'>...</div>"
    },
    {
      "id": "msg-1",
      "html": "<div class='message message-schematic'>...</div>"
    }
  ]
}
```

---

## Programmatic Usage

### Using the Library

```typescript
import { SchematicGenerator, ChatManager } from 'syzychat';

// Generate a schematic
const generator = new SchematicGenerator();
const svg = generator.generateFromRequest({
  description: 'ESP32 to ELM327 connection'
});

console.log(svg); // SVG string

// Use the chat manager
const chatManager = new ChatManager();
const userMessage = chatManager.addMessage('Generate a schematic', 'user');
const renderedHTML = chatManager.renderMessage(userMessage);
```

---

## Features Demonstrated

### 1. Natural Language Processing
The system understands natural language requests and maps them to appropriate schematic types:
- Keywords like "ESP32", "ELM327" → ESP32-ELM327 schematic
- Keywords like "LED" → LED circuit schematic
- Keywords like "Arduino", "sensor" → Arduino sensor schematic

### 2. SVG Rendering
All schematics are generated as SVG (Scalable Vector Graphics), which means:
- They scale perfectly at any size
- They can be easily exported or embedded
- They render crisply on any display

### 3. Golden Layout Integration
The interface uses a flexible panel layout:
- **Chat panel**: For conversation and command input
- **Help panel**: Quick reference for commands
- **Schematic View**: Dedicated panel for viewing generated schematics
- Panels can be resized and rearranged

### 4. Zoom Controls
The schematic view includes zoom controls:
- 🔍+ : Zoom in
- 🔍- : Zoom out
- Reset: Return to original size

---

## Advanced Usage

### Custom Schematic Types

To add your own schematic type, extend the `SchematicGenerator` class:

```typescript
import { SchematicGenerator, Component } from 'syzychat';

class CustomGenerator extends SchematicGenerator {
  generateCustomCircuit(): string {
    // Define your components
    const myComponent: Component = {
      id: 'comp1',
      type: 'custom',
      x: 100,
      y: 100,
      label: 'My Component',
      pins: {
        'pin1': { x: 150, y: 110 },
        'pin2': { x: 150, y: 130 }
      }
    };
    
    this.components.push(myComponent);
    
    // Add connections
    // ... your connection logic
    
    return this.renderSVG();
  }
}
```

### Markdown Support

The chat also supports markdown formatting:

**Command:**
```
**Bold text** and *italic text* and `code`
```

### Help Command

**Command:**
```
help
```

Shows available commands and features.

---

## Tips and Tricks

1. **Be Descriptive**: The more specific your request, the better the result
2. **Use Keywords**: Include component names (ESP32, Arduino, LED, etc.)
3. **Check the Schematic View**: The right panel always shows the latest schematic
4. **Zoom as Needed**: Use zoom controls for detailed inspection
5. **Export**: Right-click on schematics in the browser to save as image

---

## Troubleshooting

### Schematic not showing?
- Check that your command includes relevant keywords
- Try one of the example commands first
- Check the browser console for errors

### Server not starting?
- Ensure Node.js is installed
- Run `npm install` to install dependencies
- Check that port 3000 is available

### Build errors?
- Run `npm run build` to rebuild TypeScript
- Check for TypeScript errors in the console

---

## Next Steps

- Explore adding custom schematic types
- Integrate with KiCAD or EasyEDA APIs
- Add export functionality (PNG, PDF)
- Implement component libraries
- Add netlist generation
