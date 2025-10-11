/**
 * KiCAD Schematic File Generator
 * 
 * Generates KiCAD 6+ compatible .kicad_sch files from structured input data
 */

class KiCADGenerator {
  constructor() {
    this.version = '20211123';
    this.generator = 'SyzyChat';
    this.uuid_counter = 0;
  }

  /**
   * Generate a UUID for KiCAD components
   */
  generateUUID() {
    this.uuid_counter++;
    const timestamp = Date.now().toString(16);
    const random = Math.random().toString(16).substring(2, 10);
    const counter = this.uuid_counter.toString(16).padStart(4, '0');
    return `${timestamp}-${random}-${counter}`;
  }

  /**
   * Sanitize input string to prevent injection
   * @param {string} str - Input string
   * @returns {string} Sanitized string
   */
  sanitizeInput(str) {
    if (typeof str !== 'string') {
      return '';
    }
    // Remove potentially dangerous characters for S-expression format
    return str.replace(/[<>{}[\]]/g, '').trim();
  }

  /**
   * Validate component reference
   * @param {string} reference - Component reference (e.g., R1, C2)
   * @returns {boolean} True if valid
   */
  validateReference(reference) {
    // Must start with letter, can contain letters, numbers, underscores
    return /^[A-Za-z][A-Za-z0-9_]{0,15}$/.test(reference);
  }

  /**
   * Validate coordinate value
   * @param {number} coord - Coordinate value
   * @returns {boolean} True if valid
   */
  validateCoordinate(coord) {
    return typeof coord === 'number' && 
           !isNaN(coord) && 
           isFinite(coord) && 
           coord >= -10000 && 
           coord <= 10000;
  }

  /**
   * Parse structured schematic input with validation
   * @param {string} input - Structured text input
   * @returns {Object} Parsed schematic data
   * @throws {Error} If input is invalid
   */
  parseSchematicInput(input) {
    if (typeof input !== 'string') {
      throw new Error('Input must be a string');
    }
    
    if (input.length > 100000) {
      throw new Error('Input too large (max 100KB)');
    }

    const lines = input.trim().split('\n');
    const components = [];
    const wires = [];
    const labels = [];
    let title = 'Untitled Schematic';
    
    // Limits to prevent abuse
    const MAX_COMPONENTS = 100;
    const MAX_WIRES = 200;
    const MAX_LABELS = 50;
    
    let currentY = 100;
    const xSpacing = 30;
    const ySpacing = 25;
    
    for (const line of lines) {
      const trimmed = line.trim();
      
      // Skip empty lines and comments
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith(';')) {
        continue;
      }
      
      // Parse title
      if (trimmed.startsWith('#')) {
        const rawTitle = trimmed.substring(1).trim();
        title = this.sanitizeInput(rawTitle);
        if (title.length > 100) {
          title = title.substring(0, 100);
        }
        continue;
      }
      
      // Parse component: TYPE reference value [x y]
      const componentMatch = trimmed.match(/^(RESISTOR|R|CAPACITOR|C|INDUCTOR|L|LED|BATTERY|V|GROUND|GND|IC|TRANSISTOR|Q)\s+(\S+)(?:\s+(\S+))?(?:\s+(\d+)\s+(\d+))?$/i);
      if (componentMatch) {
        const [, type, reference, value, x, y] = componentMatch;
        
        // Validate reference
        if (!this.validateReference(reference)) {
          console.warn(`Invalid component reference: ${reference}, skipping`);
          continue;
        }
        
        // Check for duplicate references
        if (components.some(c => c.reference === reference)) {
          console.warn(`Duplicate component reference: ${reference}, skipping`);
          continue;
        }
        
        // Parse and validate coordinates
        const xCoord = x ? parseInt(x) : (components.length * xSpacing + 50);
        const yCoord = y ? parseInt(y) : currentY;
        
        if (!this.validateCoordinate(xCoord) || !this.validateCoordinate(yCoord)) {
          console.warn(`Invalid coordinates for ${reference}: (${xCoord}, ${yCoord}), using defaults`);
        }
        
        // Check component limit
        if (components.length >= MAX_COMPONENTS) {
          console.warn(`Maximum number of components (${MAX_COMPONENTS}) reached, skipping remaining`);
          continue;
        }
        
        components.push({
          type: type.toUpperCase(),
          reference: this.sanitizeInput(reference),
          value: this.sanitizeInput(value || ''),
          x: xCoord,
          y: yCoord,
          uuid: this.generateUUID()
        });
        currentY += ySpacing;
        continue;
      }
      
      // Parse wire: WIRE x1 y1 x2 y2
      const wireMatch = trimmed.match(/^WIRE\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)$/i);
      if (wireMatch) {
        const [, x1, y1, x2, y2] = wireMatch;
        const coords = [parseInt(x1), parseInt(y1), parseInt(x2), parseInt(y2)];
        
        if (wires.length >= MAX_WIRES) {
          console.warn(`Maximum number of wires (${MAX_WIRES}) reached, skipping remaining`);
          continue;
        }
        
        if (coords.every(c => this.validateCoordinate(c))) {
          wires.push({
            x1: coords[0],
            y1: coords[1],
            x2: coords[2],
            y2: coords[3],
            uuid: this.generateUUID()
          });
        } else {
          console.warn(`Invalid wire coordinates: ${coords.join(', ')}, skipping`);
        }
        continue;
      }
      
      // Parse label: LABEL text x y
      const labelMatch = trimmed.match(/^LABEL\s+"([^"]+)"\s+(\d+)\s+(\d+)$/i);
      if (labelMatch) {
        const [, text, x, y] = labelMatch;
        const xCoord = parseInt(x);
        const yCoord = parseInt(y);
        
        if (labels.length >= MAX_LABELS) {
          console.warn(`Maximum number of labels (${MAX_LABELS}) reached, skipping remaining`);
          continue;
        }
        
        if (this.validateCoordinate(xCoord) && this.validateCoordinate(yCoord)) {
          labels.push({
            text: this.sanitizeInput(text),
            x: xCoord,
            y: yCoord,
            uuid: this.generateUUID()
          });
        } else {
          console.warn(`Invalid label coordinates: (${xCoord}, ${yCoord}), skipping`);
        }
      }
    }
    
    return {
      title,
      components,
      wires,
      labels
    };
  }

  /**
   * Get KiCAD library symbol definition for a component type
   */
  getLibSymbol(type, reference) {
    const symbols = {
      'RESISTOR': this.createResistorSymbol(reference),
      'R': this.createResistorSymbol(reference),
      'CAPACITOR': this.createCapacitorSymbol(reference),
      'C': this.createCapacitorSymbol(reference),
      'LED': this.createLEDSymbol(reference),
      'BATTERY': this.createBatterySymbol(reference),
      'V': this.createBatterySymbol(reference),
      'GROUND': this.createGroundSymbol(reference),
      'GND': this.createGroundSymbol(reference),
      'INDUCTOR': this.createInductorSymbol(reference),
      'L': this.createInductorSymbol(reference)
    };
    
    return symbols[type] || this.createGenericSymbol(reference, type);
  }

  createResistorSymbol(reference) {
    return `    (symbol "${reference}" (pin_numbers hide) (pin_names (offset 0))
      (property "Reference" "${reference}" (id 0) (at 2.032 0 90))
      (property "Value" "R" (id 1) (at 0 0 90))
      (symbol "${reference}_0_1"
        (rectangle (start -1.016 -2.54) (end 1.016 2.54)
          (stroke (width 0.254)) (fill (type none)))
      )
      (symbol "${reference}_1_1"
        (pin passive line (at 0 3.81 270) (length 1.27)
          (name "~" (effects (font (size 1.27 1.27))))
          (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 0 -3.81 90) (length 1.27)
          (name "~" (effects (font (size 1.27 1.27))))
          (number "2" (effects (font (size 1.27 1.27)))))
      )
    )`;
  }

  createCapacitorSymbol(reference) {
    return `    (symbol "${reference}" (pin_numbers hide) (pin_names (offset 0.254))
      (property "Reference" "${reference}" (id 0) (at 0.635 2.54 0))
      (property "Value" "C" (id 1) (at 0.635 -2.54 0))
      (symbol "${reference}_0_1"
        (polyline
          (pts (xy -2.032 -0.762) (xy 2.032 -0.762))
          (stroke (width 0.508)) (fill (type none)))
        (polyline
          (pts (xy -2.032 0.762) (xy 2.032 0.762))
          (stroke (width 0.508)) (fill (type none)))
      )
      (symbol "${reference}_1_1"
        (pin passive line (at 0 3.81 270) (length 2.794)
          (name "~" (effects (font (size 1.27 1.27))))
          (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 0 -3.81 90) (length 2.794)
          (name "~" (effects (font (size 1.27 1.27))))
          (number "2" (effects (font (size 1.27 1.27)))))
      )
    )`;
  }

  createLEDSymbol(reference) {
    return `    (symbol "${reference}" (pin_numbers hide) (pin_names (offset 1.016) hide)
      (property "Reference" "${reference}" (id 0) (at 0 2.54 0))
      (property "Value" "LED" (id 1) (at 0 -2.54 0))
      (symbol "${reference}_0_1"
        (polyline
          (pts (xy -1.27 -1.27) (xy -1.27 1.27))
          (stroke (width 0.254)) (fill (type none)))
        (polyline
          (pts (xy -1.27 0) (xy 1.27 0))
          (stroke (width 0)) (fill (type none)))
        (polyline
          (pts (xy 1.27 -1.27) (xy 1.27 1.27) (xy -1.27 0) (xy 1.27 -1.27))
          (stroke (width 0.254)) (fill (type none)))
      )
      (symbol "${reference}_1_1"
        (pin passive line (at -3.81 0 0) (length 2.54)
          (name "K" (effects (font (size 1.27 1.27))))
          (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 3.81 0 180) (length 2.54)
          (name "A" (effects (font (size 1.27 1.27))))
          (number "2" (effects (font (size 1.27 1.27)))))
      )
    )`;
  }

  createBatterySymbol(reference) {
    return `    (symbol "${reference}" (pin_numbers hide) (pin_names (offset 0) hide)
      (property "Reference" "${reference}" (id 0) (at 2.54 2.54 0))
      (property "Value" "Battery" (id 1) (at 2.54 -2.54 0))
      (symbol "${reference}_0_1"
        (polyline
          (pts (xy -0.762 1.27) (xy -0.762 -1.27))
          (stroke (width 0.254)) (fill (type none)))
        (polyline
          (pts (xy 0.254 1.905) (xy 0.254 -1.905))
          (stroke (width 0.254)) (fill (type none)))
      )
      (symbol "${reference}_1_1"
        (pin passive line (at -3.81 0 0) (length 3.048)
          (name "~" (effects (font (size 1.27 1.27))))
          (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 3.81 0 180) (length 3.556)
          (name "~" (effects (font (size 1.27 1.27))))
          (number "2" (effects (font (size 1.27 1.27)))))
      )
    )`;
  }

  createGroundSymbol(reference) {
    return `    (symbol "${reference}" (power) (pin_names (offset 0))
      (property "Reference" "#PWR" (id 0) (at 0 -6.35 0))
      (property "Value" "GND" (id 1) (at 0 -3.81 0))
      (symbol "${reference}_0_1"
        (polyline
          (pts (xy 0 0) (xy 0 -1.27) (xy 1.27 -1.27) (xy 0 -2.54) (xy -1.27 -1.27) (xy 0 -1.27))
          (stroke (width 0)) (fill (type none)))
      )
      (symbol "${reference}_1_1"
        (pin power_in line (at 0 0 270) (length 0) hide
          (name "GND" (effects (font (size 1.27 1.27))))
          (number "1" (effects (font (size 1.27 1.27)))))
      )
    )`;
  }

  createInductorSymbol(reference) {
    return `    (symbol "${reference}" (pin_numbers hide) (pin_names (offset 0))
      (property "Reference" "${reference}" (id 0) (at 2.032 0 90))
      (property "Value" "L" (id 1) (at 0 0 90))
      (symbol "${reference}_0_1"
        (arc (start 0 -2.54) (end 0 2.54) (radius 2.54) (stroke (width 0.254)) (fill (type none)))
      )
      (symbol "${reference}_1_1"
        (pin passive line (at 0 3.81 270) (length 1.27)
          (name "~" (effects (font (size 1.27 1.27))))
          (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 0 -3.81 90) (length 1.27)
          (name "~" (effects (font (size 1.27 1.27))))
          (number "2" (effects (font (size 1.27 1.27)))))
      )
    )`;
  }

  createGenericSymbol(reference, type) {
    return `    (symbol "${reference}" (pin_numbers hide) (pin_names (offset 1.016))
      (property "Reference" "${reference}" (id 0) (at 0 2.54 0))
      (property "Value" "${type}" (id 1) (at 0 -2.54 0))
      (symbol "${reference}_0_1"
        (rectangle (start -2.54 1.27) (end 2.54 -1.27)
          (stroke (width 0.254)) (fill (type none)))
      )
      (symbol "${reference}_1_1"
        (pin passive line (at -5.08 0 0) (length 2.54)
          (name "~" (effects (font (size 1.27 1.27))))
          (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 5.08 0 180) (length 2.54)
          (name "~" (effects (font (size 1.27 1.27))))
          (number "2" (effects (font (size 1.27 1.27)))))
      )
    )`;
  }

  /**
   * Generate a complete KiCAD schematic file
   * @param {Object} data - Parsed schematic data
   * @returns {string} KiCAD schematic file content
   */
  generateSchematic(data) {
    const { title, components, wires, labels } = data;
    
    // Generate lib_symbols section
    const libSymbols = components.map(comp => 
      this.getLibSymbol(comp.type, comp.reference)
    ).join('\n');
    
    // Generate symbol instances
    const symbolInstances = components.map(comp => {
      return `  (symbol (lib_id "${comp.reference}") (at ${comp.x} ${comp.y} 0) (unit 1)
    (in_bom yes) (on_board yes)
    (uuid ${comp.uuid})
    (property "Reference" "${comp.reference}" (id 0) (at ${comp.x} ${comp.y - 5} 0))
    (property "Value" "${comp.value || comp.type}" (id 1) (at ${comp.x} ${comp.y + 5} 0))
  )`;
    }).join('\n');
    
    // Generate wires
    const wireStrings = wires.map(wire => {
      return `  (wire (pts (xy ${wire.x1} ${wire.y1}) (xy ${wire.x2} ${wire.y2}))
    (stroke (width 0) (type default) (color 0 0 0 0))
    (uuid ${wire.uuid})
  )`;
    }).join('\n');
    
    // Generate labels
    const labelStrings = labels.map(label => {
      return `  (label "${label.text}" (at ${label.x} ${label.y} 0)
    (effects (font (size 1.27 1.27)) (justify left bottom))
    (uuid ${label.uuid})
  )`;
    }).join('\n');
    
    // Assemble the complete schematic
    const schematic = `(kicad_sch (version ${this.version}) (generator ${this.generator})

  (uuid ${this.generateUUID()})

  (paper "A4")

  (title_block
    (title "${title}")
    (date "${new Date().toISOString().split('T')[0]}")
    (rev "1")
  )

  (lib_symbols
${libSymbols}
  )

${symbolInstances}

${wireStrings}

${labelStrings}

  (sheet_instances
    (path "/" (page "1"))
  )

  (symbol_instances
${components.map(comp => `    (path "/${comp.uuid}" (reference "${comp.reference}") (unit 1) (value "${comp.value || comp.type}") (footprint ""))`).join('\n')}
  )
)`;
    
    return schematic;
  }

  /**
   * Generate KiCAD schematic from text input
   * @param {string} input - Structured text input
   * @returns {string} KiCAD schematic file content
   */
  generate(input) {
    const data = this.parseSchematicInput(input);
    return this.generateSchematic(data);
  }
}

// Export for different module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = KiCADGenerator;
}
