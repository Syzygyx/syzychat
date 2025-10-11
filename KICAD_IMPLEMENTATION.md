# KiCAD Schematic Generation Implementation

## Overview

SyzyChat now supports generating KiCAD-compatible schematic files (`.kicad_sch`) from structured text input, with optional KiCanvas visualization for real-time preview.

## Features

- ✅ Generate valid KiCAD 6+ schematic files
- ✅ Structured text input format for easy circuit definition
- ✅ Support for common electronic components (resistors, capacitors, LEDs, etc.)
- ✅ KiCanvas integration for in-browser visualization
- ✅ Download generated `.kicad_sch` files
- ✅ Automatic component placement
- ✅ S-expression format output compatible with KiCAD

## Architecture

### Components

1. **KiCADGenerator** (`kicad-generator.js`)
   - Parses structured text input
   - Generates KiCAD S-expression format
   - Creates component library symbols
   - Handles component instances and connections

2. **KiCanvas Integration** (`libs/kicanvas-stub.js`)
   - Stub implementation for development
   - Replace with actual KiCanvas library in production
   - Provides visualization interface

3. **SyzyChat Integration** (`syzychat.js`)
   - `renderKiCADSchematic()` method
   - Message type handler for 'kicad'
   - Fallback rendering when KiCanvas unavailable

## Usage

### Basic Example

```javascript
const chat = new SyzyChat({ enableKiCAD: true });
await chat.initialize();

const circuit = `
# Simple LED Circuit
BATTERY V1 9V
RESISTOR R1 220Ω
LED D1 Red
GROUND GND
`;

await chat.sendMessage(circuit, { type: 'kicad' });
```

### Advanced Example with Positioning

```javascript
const circuit = `
# Complex Power Supply
BATTERY V1 12V 50 100
RESISTOR R1 1kΩ 100 100
CAPACITOR C1 100µF 150 100
LED D1 Green 200 100
GROUND GND 250 100
`;

const schematic = chat.renderKiCADSchematic(circuit);
// Schematic is rendered with KiCanvas if available
// Otherwise shows file preview with download button
```

## Input Format

### Component Syntax

```
# Title (optional comment)
COMPONENT_TYPE reference [value] [x y]
```

### Supported Component Types

| Type | Aliases | Example | Description |
|------|---------|---------|-------------|
| RESISTOR | R | `R1 220Ω` | Resistor |
| CAPACITOR | C | `C1 100µF` | Capacitor |
| INDUCTOR | L | `L1 10mH` | Inductor |
| LED | - | `D1 Red` | Light Emitting Diode |
| BATTERY | V | `V1 9V` | Voltage Source |
| GROUND | GND | `GND` | Ground Connection |

### Position Coordinates

- `x y` - Optional coordinates in schematic units
- If omitted, automatic placement is used
- Origin is top-left corner

### Comments

Lines starting with `#`, `//`, or `;` are treated as comments

## File Format

Generated files follow KiCAD 6+ S-expression format:

```lisp
(kicad_sch (version 20211123) (generator SyzyChat)
  (uuid <unique-id>)
  (paper "A4")
  (title_block
    (title "<circuit-title>")
    (date "<current-date>")
    (rev "1")
  )
  (lib_symbols
    ; Component symbol definitions
  )
  ; Symbol instances
  ; Wire connections
  ; Labels
  (sheet_instances
    (path "/" (page "1"))
  )
  (symbol_instances
    ; Component instances
  )
)
```

## KiCanvas Integration

### Using the CDN Version

```html
<script src="https://unpkg.com/kicanvas@latest/dist/kicanvas.umd.js"></script>
<script src="kicad-generator.js"></script>
<script src="syzychat.js"></script>
```

### Using the Stub (Development)

```html
<script src="libs/kicanvas-stub.js"></script>
<script src="kicad-generator.js"></script>
<script src="syzychat.js"></script>
```

The stub provides:
- File preview display
- Download functionality
- Basic information about the schematic

## API Reference

### `renderKiCADSchematic(content)`

Generates and renders a KiCAD schematic from structured text input.

**Parameters:**
- `content` (string) - Structured text description of the circuit

**Returns:**
- DOM element containing the rendered schematic or preview

**Example:**
```javascript
const content = `
# LED Circuit
BATTERY V1 9V
RESISTOR R1 220Ω
LED D1 Red
GROUND GND
`;

const element = chat.renderKiCADSchematic(content);
document.body.appendChild(element);
```

### KiCADGenerator Class

#### `constructor()`
Creates a new KiCAD generator instance.

#### `parseSchematicInput(input)`
Parses structured text input into schematic data.

**Parameters:**
- `input` (string) - Structured text description

**Returns:**
- Object with `{ title, components, wires, labels }`

#### `generateSchematic(data)`
Generates a complete KiCAD schematic file from parsed data.

**Parameters:**
- `data` (object) - Parsed schematic data

**Returns:**
- String containing KiCAD S-expression format

#### `generate(input)`
Convenience method that combines parsing and generation.

**Parameters:**
- `input` (string) - Structured text description

**Returns:**
- String containing KiCAD S-expression format

## Testing

A comprehensive test suite is provided in `test-kicad.html`:

```bash
# Start a local server
python3 -m http.server 8080

# Open in browser
http://localhost:8080/test-kicad.html
```

### Test Cases

1. **Simple LED Circuit** - Basic components
2. **RC Filter Circuit** - Resistor-Capacitor combination
3. **Power Supply Circuit** - Multiple capacitors and power components
4. **Complex Circuit** - Multiple components with custom positioning
5. **Custom Input** - User-defined circuit testing

## Security Considerations

1. **Input Validation** - All user input is parsed and validated
2. **XSS Prevention** - Content is sanitized before rendering
3. **File Generation** - Generated files use safe S-expression format
4. **No External Dependencies** - Core generation works without network access

## Future Enhancements

- [ ] Add support for wires and connections
- [ ] Implement net labels
- [ ] Support for more component types (transistors, ICs, etc.)
- [ ] Component rotation and mirroring
- [ ] Multi-sheet schematics
- [ ] Import existing KiCAD files
- [ ] Real-time collaborative editing
- [ ] Component value validation
- [ ] Schematic validation (ERC)

## Troubleshooting

### KiCanvas Not Loading

**Problem:** KiCanvas library not available

**Solution:** 
1. Check network connection
2. Verify CDN URL is accessible
3. Use the stub version for development
4. Check browser console for errors

### Invalid KiCAD File

**Problem:** Generated file won't open in KiCAD

**Solution:**
1. Verify KiCAD version is 6.0 or later
2. Check file format version (20211123)
3. Validate S-expression syntax
4. Check component UUIDs are unique

### Component Not Rendering

**Problem:** Component appears but doesn't display correctly

**Solution:**
1. Check component type is supported
2. Verify syntax matches documentation
3. Check for special characters in values
4. Ensure coordinates are within bounds

## Contributing

To contribute to KiCAD functionality:

1. Test with real KiCAD application
2. Follow S-expression format standards
3. Add tests for new features
4. Update documentation
5. Ensure backward compatibility

## License

This implementation is part of SyzyChat and follows the same ISC license.

## References

- [KiCAD Documentation](https://docs.kicad.org/)
- [KiCAD File Format](https://dev-docs.kicad.org/en/file-formats/)
- [KiCanvas GitHub](https://github.com/theacodes/kicanvas)
- [S-Expression Format](https://en.wikipedia.org/wiki/S-expression)
