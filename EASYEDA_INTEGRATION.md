# EasyEDA Integration Tool Documentation

## Overview

The EasyEDA Integration Tool provides seamless electronic schematic creation and editing capabilities within SyzyChat, powered by OpenRouter AI for intelligent design assistance.

## Features

- **AI-Powered Design Assistance** - Get intelligent suggestions and help with circuit design using OpenRouter
- **Schematic Creation** - Create electronic schematics from scratch or from text descriptions
- **Schematic Editing** - Add, remove, and modify components in your schematics
- **Component Library** - Access a comprehensive library of electronic components
- **Validation** - Validate your schematics for common issues
- **Export** - Export to EasyEDA-compatible JSON format or text format
- **Multiple Schematics** - Manage multiple schematics simultaneously

## Installation

### Include the EasyEDA Tool

Add the EasyEDA tool script to your HTML:

```html
<script src="easyeda-tool.js"></script>
<script src="syzychat-v0.2.0.js"></script>
```

Or in Node.js:

```javascript
const { SyzyChat } = require('./syzychat-v0.2.0.js');
const EasyEDATool = require('./easyeda-tool.js');
```

## Setup

### Basic Setup

```javascript
const chat = new SyzyChat({
    openRouterApiKey: 'your-openrouter-api-key',
    enableEasyEDA: true
});

await chat.init();
```

### Setup with Backend URL (Recommended for Production)

```javascript
const chat = new SyzyChat({
    backendUrl: 'https://your-backend-url.com/api/chat',
    enableEasyEDA: true
});

await chat.init();
```

### Environment Variables

Create a `.env` file:

```bash
SYZYCHAT_OPEN_ROUTER_API_KEY=your-api-key-here
```

Then initialize without API key in code:

```javascript
const chat = new SyzyChat({
    enableEasyEDA: true
});
await chat.init();
```

## Usage

### Creating a New Schematic

```javascript
// Create an empty schematic
const schematic = chat.createEasyEDASchematic('LED Circuit', 'Simple LED circuit with resistor');
console.log(schematic);
// {
//   id: 'schematic_1234567890_abc123',
//   name: 'LED Circuit',
//   description: 'Simple LED circuit with resistor',
//   components: [],
//   connections: [],
//   metadata: { ... }
// }
```

### Creating from Text Description

```javascript
const circuitDescription = `
# Simple LED Circuit
BATTERY V1 9V
RESISTOR R1 220Ω
LED D1 Red
GROUND GND
`;

const schematic = chat.createEasyEDASchematicFromText('LED Circuit', circuitDescription);
console.log(schematic);
// Schematic with all components automatically added
```

### Adding Components Manually

```javascript
const schematicId = schematic.id;

// Add a resistor
chat.addEasyEDAComponent(schematicId, {
    type: 'RESISTOR',
    value: '1kΩ',
    position: { x: 100, y: 100 }
});

// Add an LED
chat.addEasyEDAComponent(schematicId, {
    type: 'LED',
    value: 'Red',
    position: { x: 200, y: 100 }
});

// Add a battery
chat.addEasyEDAComponent(schematicId, {
    type: 'BATTERY',
    value: '9V',
    position: { x: 50, y: 50 }
});
```

### Getting AI Assistance

```javascript
// Ask for design help
const response = await chat.getEasyEDAAIAssistance(
    'How do I design a simple LED circuit with a 9V battery?'
);
console.log(response.response);
// "For a simple LED circuit with a 9V battery, you'll need:
//  1. A current-limiting resistor (220Ω is typical for a standard LED)
//  2. An LED (typically 20mA, 2V forward voltage)
//  3. The battery (9V)
//  4. Ground connection
//  
//  BATTERY V1 9V
//  RESISTOR R1 220Ω
//  LED D1 Red
//  GROUND GND
//  ..."

// Get component recommendations
const advice = await chat.getEasyEDAAIAssistance(
    'What resistor value should I use for a red LED with a 12V power supply?',
    { temperature: 0.5 } // Lower temperature for more consistent answers
);
```

### Listing Schematics

```javascript
const schematics = chat.listEasyEDASchematics();
console.log(schematics);
// [
//   {
//     id: 'schematic_1234567890_abc123',
//     name: 'LED Circuit',
//     description: 'Simple LED circuit',
//     componentCount: 4,
//     connectionCount: 0,
//     created: '2025-10-12T20:00:00.000Z',
//     modified: '2025-10-12T20:05:00.000Z'
//   },
//   ...
// ]
```

### Getting a Schematic

```javascript
const schematic = chat.getEasyEDASchematic(schematicId);
console.log(schematic.name);
console.log(schematic.components.length);
```

### Validating a Schematic

```javascript
const validation = chat.validateEasyEDASchematic(schematicId);
console.log(validation);
// {
//   valid: true,
//   issues: [],
//   warnings: ['No ground connection found']
// }

if (!validation.valid) {
    console.error('Schematic has issues:', validation.issues);
}

if (validation.warnings.length > 0) {
    console.warn('Schematic warnings:', validation.warnings);
}
```

### Exporting Schematics

#### Export to EasyEDA Format

```javascript
const easyedaJson = chat.exportEasyEDASchematic(schematicId);
console.log(JSON.stringify(easyedaJson, null, 2));
// EasyEDA-compatible JSON format
```

#### Export to Text Format

```javascript
if (chat.easyedaTool) {
    const textExport = chat.easyedaTool.exportToText(schematicId);
    console.log(textExport);
    // # LED Circuit
    // # Simple LED circuit
    // 
    // BATTERY V1 9V
    // RESISTOR R1 220Ω
    // LED D1 Red
    // GROUND GND
}
```

### Advanced: Direct Tool Access

For advanced usage, you can access the EasyEDA tool directly:

```javascript
if (chat.easyedaTool) {
    // Connect components
    chat.easyedaTool.connectComponents(schematicId, 'BATTERY_1', 'RESISTOR_1');
    
    // Remove components
    chat.easyedaTool.removeComponent(schematicId, 'LED_1');
    
    // Update schematic metadata
    chat.easyedaTool.updateSchematic(schematicId, {
        description: 'Updated description'
    });
    
    // Get component library
    const library = chat.easyedaTool.getComponentLibrary();
    console.log(library);
}
```

## Component Library

The EasyEDA tool supports the following components:

| Component | Type | Symbol | Default Value | Example |
|-----------|------|--------|---------------|---------|
| Resistor | `RESISTOR` | R | 1kΩ | `RESISTOR R1 220Ω` |
| Capacitor | `CAPACITOR` | C | 100µF | `CAPACITOR C1 10µF` |
| Inductor | `INDUCTOR` | L | 10mH | `INDUCTOR L1 100µH` |
| LED | `LED` | D | Red | `LED D1 Blue` |
| Diode | `DIODE` | D | 1N4148 | `DIODE D2 1N4007` |
| Transistor | `TRANSISTOR` | Q | 2N2222 | `TRANSISTOR Q1 BC547` |
| IC | `IC` | U | 555 | `IC U1 LM358` |
| Battery | `BATTERY` | V | 9V | `BATTERY V1 12V` |
| Ground | `GROUND` | GND | - | `GROUND GND` |
| Wire | `WIRE` | W | - | `WIRE W1` |

## API Reference

### SyzyChat Methods

#### `createEasyEDASchematic(name, description)`
Create a new empty schematic.

**Parameters:**
- `name` (string): Schematic name
- `description` (string, optional): Schematic description

**Returns:** Schematic object

#### `createEasyEDASchematicFromText(name, description)`
Create a schematic from text description.

**Parameters:**
- `name` (string): Schematic name
- `description` (string): Circuit description in text format

**Returns:** Schematic object with components

#### `addEasyEDAComponent(schematicId, component)`
Add a component to a schematic.

**Parameters:**
- `schematicId` (string): Schematic ID
- `component` (object): Component definition
  - `type` (string): Component type (e.g., 'RESISTOR', 'LED')
  - `value` (string): Component value
  - `position` (object, optional): Position { x, y }
  - `rotation` (number, optional): Rotation in degrees

**Returns:** Updated schematic

#### `getEasyEDAAIAssistance(prompt, options)`
Get AI assistance for circuit design.

**Parameters:**
- `prompt` (string): Question or design prompt
- `options` (object, optional): Request options
  - `model` (string): AI model to use (default: 'openai/gpt-3.5-turbo')
  - `temperature` (number): Response randomness 0-1 (default: 0.7)
  - `maxTokens` (number): Maximum response length (default: 1000)

**Returns:** Promise<{ response: string, usage: object }>

#### `exportEasyEDASchematic(schematicId)`
Export schematic to EasyEDA JSON format.

**Parameters:**
- `schematicId` (string): Schematic ID

**Returns:** EasyEDA-compatible JSON object

#### `listEasyEDASchematics()`
List all schematics.

**Returns:** Array of schematic summaries

#### `getEasyEDASchematic(schematicId)`
Get a specific schematic.

**Parameters:**
- `schematicId` (string): Schematic ID

**Returns:** Schematic object or null

#### `validateEasyEDASchematic(schematicId)`
Validate a schematic.

**Parameters:**
- `schematicId` (string): Schematic ID

**Returns:** { valid: boolean, issues: array, warnings: array }

## Examples

### Example 1: Simple LED Circuit

```javascript
const chat = new SyzyChat({
    openRouterApiKey: 'your-api-key',
    enableEasyEDA: true
});
await chat.init();

// Create from text
const circuit = `
BATTERY V1 9V
RESISTOR R1 220Ω
LED D1 Red
GROUND GND
`;

const schematic = chat.createEasyEDASchematicFromText('LED Circuit', circuit);

// Validate
const validation = chat.validateEasyEDASchematic(schematic.id);
if (validation.valid) {
    console.log('✅ Circuit is valid!');
}

// Export
const json = chat.exportEasyEDASchematic(schematic.id);
console.log('EasyEDA JSON:', json);
```

### Example 2: AI-Assisted Design

```javascript
// Ask AI for help
const help = await chat.getEasyEDAAIAssistance(
    'I need to design a voltage divider to reduce 12V to 5V. What resistor values should I use?'
);
console.log(help.response);

// Create the circuit based on AI recommendation
const schematic = chat.createEasyEDASchematic('Voltage Divider');
chat.addEasyEDAComponent(schematic.id, {
    type: 'BATTERY',
    value: '12V'
});
chat.addEasyEDAComponent(schematic.id, {
    type: 'RESISTOR',
    value: '4.7kΩ'
});
chat.addEasyEDAComponent(schematic.id, {
    type: 'RESISTOR',
    value: '3.3kΩ'
});
chat.addEasyEDAComponent(schematic.id, {
    type: 'GROUND'
});
```

### Example 3: Multiple Schematics

```javascript
// Create multiple circuits
const led = chat.createEasyEDASchematic('LED Circuit');
const timer = chat.createEasyEDASchematic('555 Timer');
const amplifier = chat.createEasyEDASchematic('Op-Amp Circuit');

// List all
const allSchematics = chat.listEasyEDASchematics();
console.log(`Total schematics: ${allSchematics.length}`);

// Work with specific schematic
allSchematics.forEach(s => {
    console.log(`${s.name}: ${s.componentCount} components`);
});
```

## Troubleshooting

### Issue: "EasyEDA Tool not initialized"

**Solution:** Make sure to set `enableEasyEDA: true` in SyzyChat options:

```javascript
const chat = new SyzyChat({
    enableEasyEDA: true,
    openRouterApiKey: 'your-api-key'
});
await chat.init();
```

### Issue: "OpenRouter API key required"

**Solution:** Provide either an API key or backend URL:

```javascript
// Option 1: Direct API key
const chat = new SyzyChat({
    openRouterApiKey: 'sk-or-v1-...',
    enableEasyEDA: true
});

// Option 2: Backend URL (recommended)
const chat = new SyzyChat({
    backendUrl: 'https://your-backend.com/api/chat',
    enableEasyEDA: true
});
```

### Issue: AI assistance not working

**Checklist:**
1. Verify API key is valid
2. Check network connectivity
3. Ensure OpenRouter API is accessible
4. Check browser console for errors
5. Verify backend URL is correct (if using backend)

## Security Best Practices

1. **Never commit API keys** - Use environment variables
2. **Use backend proxy** - Protect API keys by routing through your backend
3. **Rate limiting** - Implement rate limiting on AI assistance calls
4. **Input validation** - Validate user input before creating schematics
5. **HTTPS only** - Always use HTTPS in production

## Performance Tips

1. **Batch operations** - Add multiple components before validating
2. **Cache AI responses** - Cache common AI assistance queries
3. **Lazy loading** - Only load EasyEDA tool when needed
4. **Limit schematic size** - Keep schematics under 100 components for best performance

## Integration with Existing Features

### With Schematic Rendering

```javascript
// Create schematic
const schematic = chat.createEasyEDASchematicFromText('Circuit', circuitText);

// Render using existing renderer
const textFormat = chat.easyedaTool.exportToText(schematic.id);
const rendered = chat.renderSchematic(textFormat);
document.body.appendChild(rendered);
```

### With OpenRouter AI

```javascript
// Use for general chat
const response = await chat.sendToOpenRouter('Explain Ohm\'s law');

// Use for circuit-specific help
const circuitHelp = await chat.getEasyEDAAIAssistance('Explain this circuit');
```

## Roadmap

Future enhancements planned:

- [ ] Real-time collaboration
- [ ] Component search and filtering
- [ ] Simulation integration
- [ ] PCB layout export
- [ ] Schematic versioning
- [ ] Component parameter validation
- [ ] Net list generation
- [ ] SPICE export

## Support

For issues, questions, or feature requests:
- GitHub Issues: https://github.com/Syzygyx/syzychat/issues
- Documentation: https://github.com/Syzygyx/syzychat

## License

This tool is part of SyzyChat and follows the same license.
