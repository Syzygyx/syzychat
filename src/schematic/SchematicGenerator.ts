/**
 * SchematicGenerator - Generates electronic schematics as SVG
 */

export interface Component {
  id: string;
  type: string;
  x: number;
  y: number;
  label: string;
  pins: { [key: string]: { x: number; y: number } };
}

export interface Connection {
  from: { componentId: string; pin: string };
  to: { componentId: string; pin: string };
}

export interface SchematicRequest {
  description: string;
  components?: string[];
}

export class SchematicGenerator {
  private width: number;
  private height: number;
  private components: Component[];
  private connections: Connection[];

  constructor(width = 800, height = 600) {
    this.width = width;
    this.height = height;
    this.components = [];
    this.connections = [];
  }

  /**
   * Parse a natural language request and generate a schematic
   */
  generateFromRequest(request: SchematicRequest): string {
    this.components = [];
    this.connections = [];

    const description = request.description.toLowerCase();

    // Simple parsing logic for common patterns
    if (description.includes('esp32') && description.includes('elm327')) {
      return this.generateESP32toELM327();
    } else if (description.includes('led')) {
      return this.generateLEDCircuit();
    } else if (description.includes('arduino') && description.includes('sensor')) {
      return this.generateArduinoSensor();
    }

    // Default: simple circuit
    return this.generateDefaultCircuit();
  }

  /**
   * Generate ESP32 to ELM327 connection schematic
   */
  private generateESP32toELM327(): string {
    const esp32: Component = {
      id: 'esp32',
      type: 'microcontroller',
      x: 100,
      y: 200,
      label: 'ESP32',
      pins: {
        'TX': { x: 180, y: 220 },
        'RX': { x: 180, y: 260 },
        'GND': { x: 180, y: 300 },
        '3V3': { x: 180, y: 340 }
      }
    };

    const elm327: Component = {
      id: 'elm327',
      type: 'obd',
      x: 500,
      y: 200,
      label: 'ELM327',
      pins: {
        'RX': { x: 500, y: 220 },
        'TX': { x: 500, y: 260 },
        'GND': { x: 500, y: 300 },
        'VCC': { x: 500, y: 340 }
      }
    };

    this.components.push(esp32, elm327);

    this.connections.push(
      { from: { componentId: 'esp32', pin: 'TX' }, to: { componentId: 'elm327', pin: 'RX' } },
      { from: { componentId: 'esp32', pin: 'RX' }, to: { componentId: 'elm327', pin: 'TX' } },
      { from: { componentId: 'esp32', pin: 'GND' }, to: { componentId: 'elm327', pin: 'GND' } },
      { from: { componentId: 'esp32', pin: '3V3' }, to: { componentId: 'elm327', pin: 'VCC' } }
    );

    return this.renderSVG();
  }

  /**
   * Generate a simple LED circuit
   */
  private generateLEDCircuit(): string {
    const battery: Component = {
      id: 'battery',
      type: 'power',
      x: 100,
      y: 200,
      label: '5V',
      pins: {
        'pos': { x: 150, y: 200 },
        'neg': { x: 150, y: 300 }
      }
    };

    const resistor: Component = {
      id: 'resistor',
      type: 'resistor',
      x: 300,
      y: 200,
      label: '220Ω',
      pins: {
        'in': { x: 250, y: 200 },
        'out': { x: 350, y: 200 }
      }
    };

    const led: Component = {
      id: 'led',
      type: 'led',
      x: 450,
      y: 200,
      label: 'LED',
      pins: {
        'anode': { x: 450, y: 200 },
        'cathode': { x: 450, y: 300 }
      }
    };

    this.components.push(battery, resistor, led);

    this.connections.push(
      { from: { componentId: 'battery', pin: 'pos' }, to: { componentId: 'resistor', pin: 'in' } },
      { from: { componentId: 'resistor', pin: 'out' }, to: { componentId: 'led', pin: 'anode' } },
      { from: { componentId: 'led', pin: 'cathode' }, to: { componentId: 'battery', pin: 'neg' } }
    );

    return this.renderSVG();
  }

  /**
   * Generate Arduino sensor circuit
   */
  private generateArduinoSensor(): string {
    const arduino: Component = {
      id: 'arduino',
      type: 'microcontroller',
      x: 100,
      y: 200,
      label: 'Arduino',
      pins: {
        'A0': { x: 180, y: 220 },
        'GND': { x: 180, y: 260 },
        '5V': { x: 180, y: 300 }
      }
    };

    const sensor: Component = {
      id: 'sensor',
      type: 'sensor',
      x: 450,
      y: 200,
      label: 'DHT22',
      pins: {
        'DATA': { x: 450, y: 220 },
        'GND': { x: 450, y: 260 },
        'VCC': { x: 450, y: 300 }
      }
    };

    this.components.push(arduino, sensor);

    this.connections.push(
      { from: { componentId: 'arduino', pin: 'A0' }, to: { componentId: 'sensor', pin: 'DATA' } },
      { from: { componentId: 'arduino', pin: 'GND' }, to: { componentId: 'sensor', pin: 'GND' } },
      { from: { componentId: 'arduino', pin: '5V' }, to: { componentId: 'sensor', pin: 'VCC' } }
    );

    return this.renderSVG();
  }

  /**
   * Generate a default simple circuit
   */
  private generateDefaultCircuit(): string {
    const comp1: Component = {
      id: 'comp1',
      type: 'generic',
      x: 150,
      y: 200,
      label: 'Component 1',
      pins: {
        'out': { x: 200, y: 220 }
      }
    };

    const comp2: Component = {
      id: 'comp2',
      type: 'generic',
      x: 450,
      y: 200,
      label: 'Component 2',
      pins: {
        'in': { x: 450, y: 220 }
      }
    };

    this.components.push(comp1, comp2);
    this.connections.push(
      { from: { componentId: 'comp1', pin: 'out' }, to: { componentId: 'comp2', pin: 'in' } }
    );

    return this.renderSVG();
  }

  /**
   * Render the schematic as SVG
   */
  private renderSVG(): string {
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}">`;
    
    // Add white background
    svg += `<rect width="${this.width}" height="${this.height}" fill="white"/>`;
    
    // Add grid
    svg += this.renderGrid();
    
    // Render connections first (so they appear under components)
    for (const connection of this.connections) {
      svg += this.renderConnection(connection);
    }
    
    // Render components
    for (const component of this.components) {
      svg += this.renderComponent(component);
    }
    
    svg += '</svg>';
    return svg;
  }

  /**
   * Render grid background
   */
  private renderGrid(): string {
    let grid = '<g class="grid" opacity="0.1">';
    
    // Vertical lines
    for (let x = 0; x < this.width; x += 50) {
      grid += `<line x1="${x}" y1="0" x2="${x}" y2="${this.height}" stroke="#000" stroke-width="1"/>`;
    }
    
    // Horizontal lines
    for (let y = 0; y < this.height; y += 50) {
      grid += `<line x1="0" y1="${y}" x2="${this.width}" y2="${y}" stroke="#000" stroke-width="1"/>`;
    }
    
    grid += '</g>';
    return grid;
  }

  /**
   * Render a single component
   */
  private renderComponent(component: Component): string {
    let svg = '<g class="component">';
    
    // Component body
    const width = 80;
    const height = Math.max(60, Object.keys(component.pins).length * 40 + 20);
    
    svg += `<rect x="${component.x}" y="${component.y}" width="${width}" height="${height}" 
            fill="#e3f2fd" stroke="#1976d2" stroke-width="2" rx="5"/>`;
    
    // Component label
    svg += `<text x="${component.x + width/2}" y="${component.y + 20}" 
            text-anchor="middle" font-family="Arial" font-size="14" font-weight="bold" fill="#1976d2">
            ${component.label}
          </text>`;
    
    // Component pins
    for (const [pinName, pinPos] of Object.entries(component.pins)) {
      svg += `<circle cx="${pinPos.x}" cy="${pinPos.y}" r="4" fill="#ff9800" stroke="#e65100" stroke-width="2"/>`;
      svg += `<text x="${pinPos.x - 25}" y="${pinPos.y + 5}" 
              font-family="Arial" font-size="11" fill="#333">
              ${pinName}
            </text>`;
    }
    
    svg += '</g>';
    return svg;
  }

  /**
   * Render a connection between pins
   */
  private renderConnection(connection: Connection): string {
    const fromComp = this.components.find(c => c.id === connection.from.componentId);
    const toComp = this.components.find(c => c.id === connection.to.componentId);
    
    if (!fromComp || !toComp) return '';
    
    const fromPin = fromComp.pins[connection.from.pin];
    const toPin = toComp.pins[connection.to.pin];
    
    if (!fromPin || !toPin) return '';
    
    // Draw a line with right-angle bends
    const midX = (fromPin.x + toPin.x) / 2;
    
    return `<g class="connection">
              <path d="M ${fromPin.x} ${fromPin.y} L ${midX} ${fromPin.y} L ${midX} ${toPin.y} L ${toPin.x} ${toPin.y}" 
                    stroke="#4caf50" stroke-width="2" fill="none"/>
            </g>`;
  }
}
