/**
 * EasyEDA Integration Tool for SyzyChat
 * 
 * Provides integration with EasyEDA for electronic schematic creation and editing
 * using OpenRouter AI for intelligent assistance.
 * 
 * Features:
 * - OpenRouter-powered AI assistance for schematic design
 * - EasyEDA schematic creation
 * - EasyEDA schematic editing
 * - Component library access
 * - Export to various formats
 */

class EasyEDATool {
  /**
   * Initialize EasyEDA Tool
   * @param {Object} options - Configuration options
   * @param {string} options.openRouterApiKey - OpenRouter API key for AI assistance
   * @param {string} options.backendUrl - Backend URL for API calls
   * @param {boolean} options.enableAIAssistance - Enable AI-powered design assistance
   */
  constructor(options = {}) {
    this.openRouterApiKey = options.openRouterApiKey || null;
    this.backendUrl = options.backendUrl || null;
    this.enableAIAssistance = options.enableAIAssistance !== false;
    this.initialized = false;
    this.schematics = new Map();
    this.currentSchematic = null;
    
    // EasyEDA component library
    this.componentLibrary = {
      resistor: { type: 'RESISTOR', symbol: 'R', defaultValue: '1kΩ' },
      capacitor: { type: 'CAPACITOR', symbol: 'C', defaultValue: '100µF' },
      inductor: { type: 'INDUCTOR', symbol: 'L', defaultValue: '10mH' },
      led: { type: 'LED', symbol: 'D', defaultValue: 'Red' },
      diode: { type: 'DIODE', symbol: 'D', defaultValue: '1N4148' },
      transistor: { type: 'TRANSISTOR', symbol: 'Q', defaultValue: '2N2222' },
      ic: { type: 'IC', symbol: 'U', defaultValue: '555' },
      battery: { type: 'BATTERY', symbol: 'V', defaultValue: '9V' },
      ground: { type: 'GROUND', symbol: 'GND', defaultValue: null },
      wire: { type: 'WIRE', symbol: 'W', defaultValue: null }
    };
  }

  /**
   * Initialize the EasyEDA tool
   */
  async initialize() {
    if (this.initialized) {
      return true;
    }

    try {
      // Validate configuration
      if (this.enableAIAssistance && !this.openRouterApiKey) {
        console.warn('EasyEDA Tool: AI assistance enabled but no OpenRouter API key provided');
      }

      this.initialized = true;
      console.log('EasyEDA Tool initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize EasyEDA Tool:', error);
      return false;
    }
  }

  /**
   * Create a new schematic
   * @param {string} name - Schematic name
   * @param {string} description - Schematic description
   * @returns {Object} New schematic object
   */
  createSchematic(name, description = '') {
    const schematicId = `schematic_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const schematic = {
      id: schematicId,
      name: name,
      description: description,
      components: [],
      connections: [],
      metadata: {
        created: new Date().toISOString(),
        modified: new Date().toISOString(),
        version: '1.0.0'
      }
    };

    this.schematics.set(schematicId, schematic);
    this.currentSchematic = schematicId;

    return schematic;
  }

  /**
   * Get a schematic by ID
   * @param {string} schematicId - Schematic ID
   * @returns {Object|null} Schematic object or null if not found
   */
  getSchematic(schematicId) {
    return this.schematics.get(schematicId) || null;
  }

  /**
   * Update schematic metadata
   * @param {string} schematicId - Schematic ID
   * @param {Object} updates - Updates to apply
   */
  updateSchematic(schematicId, updates) {
    const schematic = this.schematics.get(schematicId);
    if (!schematic) {
      throw new Error(`Schematic not found: ${schematicId}`);
    }

    Object.assign(schematic, updates);
    schematic.metadata.modified = new Date().toISOString();

    return schematic;
  }

  /**
   * Add a component to the schematic
   * @param {string} schematicId - Schematic ID
   * @param {Object} component - Component definition
   * @returns {Object} Updated schematic
   */
  addComponent(schematicId, component) {
    const schematic = this.schematics.get(schematicId);
    if (!schematic) {
      throw new Error(`Schematic not found: ${schematicId}`);
    }

    const componentId = `${component.type}_${schematic.components.length + 1}`;
    const fullComponent = {
      id: componentId,
      type: component.type,
      symbol: component.symbol || this.componentLibrary[component.type.toLowerCase()]?.symbol || component.type,
      value: component.value || this.componentLibrary[component.type.toLowerCase()]?.defaultValue || '',
      position: component.position || { x: 0, y: 0 },
      rotation: component.rotation || 0,
      properties: component.properties || {}
    };

    schematic.components.push(fullComponent);
    schematic.metadata.modified = new Date().toISOString();

    return schematic;
  }

  /**
   * Remove a component from the schematic
   * @param {string} schematicId - Schematic ID
   * @param {string} componentId - Component ID to remove
   */
  removeComponent(schematicId, componentId) {
    const schematic = this.schematics.get(schematicId);
    if (!schematic) {
      throw new Error(`Schematic not found: ${schematicId}`);
    }

    const index = schematic.components.findIndex(c => c.id === componentId);
    if (index !== -1) {
      schematic.components.splice(index, 1);
      schematic.metadata.modified = new Date().toISOString();
    }

    return schematic;
  }

  /**
   * Connect two components
   * @param {string} schematicId - Schematic ID
   * @param {string} fromComponentId - Source component ID
   * @param {string} toComponentId - Target component ID
   * @param {Object} options - Connection options
   */
  connectComponents(schematicId, fromComponentId, toComponentId, options = {}) {
    const schematic = this.schematics.get(schematicId);
    if (!schematic) {
      throw new Error(`Schematic not found: ${schematicId}`);
    }

    const connection = {
      id: `conn_${schematic.connections.length + 1}`,
      from: fromComponentId,
      to: toComponentId,
      type: options.type || 'wire',
      label: options.label || ''
    };

    schematic.connections.push(connection);
    schematic.metadata.modified = new Date().toISOString();

    return schematic;
  }

  /**
   * Parse text description into schematic components
   * @param {string} description - Text description of circuit
   * @returns {Array} Array of components
   */
  parseSchematicDescription(description) {
    const lines = description.trim().split('\n');
    const components = [];

    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine || trimmedLine.startsWith('#')) {
        continue;
      }

      // Parse component lines (e.g., "RESISTOR R1 220Ω" or "LED D1 Red")
      const parts = trimmedLine.split(/\s+/);
      if (parts.length >= 2) {
        const type = parts[0].toUpperCase();
        const symbol = parts[1];
        const value = parts.slice(2).join(' ') || '';

        components.push({
          type: type,
          symbol: symbol,
          value: value
        });
      }
    }

    return components;
  }

  /**
   * Create schematic from text description
   * @param {string} name - Schematic name
   * @param {string} description - Text description of circuit
   * @returns {Object} Created schematic
   */
  createSchematicFromDescription(name, description) {
    const schematic = this.createSchematic(name, 'Auto-generated from description');
    const components = this.parseSchematicDescription(description);

    for (const component of components) {
      this.addComponent(schematic.id, component);
    }

    return schematic;
  }

  /**
   * Get AI assistance for schematic design
   * @param {string} prompt - Design prompt or question
   * @param {Object} options - Options for AI request
   * @returns {Promise<Object>} AI response
   */
  async getAIAssistance(prompt, options = {}) {
    if (!this.enableAIAssistance) {
      throw new Error('AI assistance is not enabled');
    }

    if (!this.openRouterApiKey && !this.backendUrl) {
      throw new Error('OpenRouter API key or backend URL required for AI assistance');
    }

    try {
      const systemPrompt = `You are an expert electronics engineer helping with EasyEDA schematic design.
Provide clear, practical advice about circuit design, component selection, and schematic best practices.
When suggesting circuits, use this format:
COMPONENT_TYPE SYMBOL VALUE
Example:
RESISTOR R1 220Ω
LED D1 Red
BATTERY V1 9V
GROUND GND`;

      const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ];

      let response;

      if (this.backendUrl) {
        // Use backend API
        const result = await fetch(this.backendUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            message: prompt,
            systemPrompt: systemPrompt
          })
        });

        if (!result.ok) {
          throw new Error(`Backend API error: ${result.status}`);
        }

        response = await result.json();
      } else {
        // Direct OpenRouter API call
        const result = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.openRouterApiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://syzygyx.github.io/syzychat',
            'X-Title': 'SyzyChat EasyEDA Tool'
          },
          body: JSON.stringify({
            model: options.model || 'openai/gpt-3.5-turbo',
            messages: messages,
            max_tokens: options.maxTokens || 1000,
            temperature: options.temperature || 0.7
          })
        });

        if (!result.ok) {
          const errorData = await result.json();
          throw new Error(`OpenRouter API error: ${errorData.error?.message || result.statusText}`);
        }

        const data = await result.json();
        response = {
          response: data.choices?.[0]?.message?.content || 'No response generated',
          usage: data.usage
        };
      }

      return response;
    } catch (error) {
      console.error('AI assistance error:', error);
      throw error;
    }
  }

  /**
   * Export schematic to EasyEDA JSON format
   * @param {string} schematicId - Schematic ID
   * @returns {Object} EasyEDA-compatible JSON
   */
  exportToEasyEDA(schematicId) {
    const schematic = this.schematics.get(schematicId);
    if (!schematic) {
      throw new Error(`Schematic not found: ${schematicId}`);
    }

    // EasyEDA JSON format (simplified)
    return {
      docType: '3',
      title: schematic.name,
      description: schematic.description,
      components: schematic.components.map((comp, idx) => ({
        gId: comp.id,
        type: comp.type,
        symbol: comp.symbol,
        value: comp.value,
        x: comp.position.x,
        y: comp.position.y,
        rotation: comp.rotation
      })),
      connections: schematic.connections.map(conn => ({
        gId: conn.id,
        from: conn.from,
        to: conn.to,
        type: conn.type
      })),
      metadata: schematic.metadata
    };
  }

  /**
   * Export schematic to text format
   * @param {string} schematicId - Schematic ID
   * @returns {string} Text representation
   */
  exportToText(schematicId) {
    const schematic = this.schematics.get(schematicId);
    if (!schematic) {
      throw new Error(`Schematic not found: ${schematicId}`);
    }

    let text = `# ${schematic.name}\n`;
    if (schematic.description) {
      text += `# ${schematic.description}\n`;
    }
    text += '\n';

    for (const component of schematic.components) {
      text += `${component.type} ${component.symbol}`;
      if (component.value) {
        text += ` ${component.value}`;
      }
      text += '\n';
    }

    return text;
  }

  /**
   * List all schematics
   * @returns {Array} Array of schematic summaries
   */
  listSchematics() {
    return Array.from(this.schematics.values()).map(s => ({
      id: s.id,
      name: s.name,
      description: s.description,
      componentCount: s.components.length,
      connectionCount: s.connections.length,
      created: s.metadata.created,
      modified: s.metadata.modified
    }));
  }

  /**
   * Delete a schematic
   * @param {string} schematicId - Schematic ID
   */
  deleteSchematic(schematicId) {
    return this.schematics.delete(schematicId);
  }

  /**
   * Get component library
   * @returns {Object} Component library
   */
  getComponentLibrary() {
    return this.componentLibrary;
  }

  /**
   * Validate schematic
   * @param {string} schematicId - Schematic ID
   * @returns {Object} Validation results
   */
  validateSchematic(schematicId) {
    const schematic = this.schematics.get(schematicId);
    if (!schematic) {
      throw new Error(`Schematic not found: ${schematicId}`);
    }

    const issues = [];
    const warnings = [];

    // Check for empty schematic
    if (schematic.components.length === 0) {
      issues.push('Schematic has no components');
    }

    // Check for ground connection
    const hasGround = schematic.components.some(c => c.type === 'GROUND');
    if (!hasGround) {
      warnings.push('No ground connection found');
    }

    // Check for power source
    const hasPower = schematic.components.some(c => 
      c.type === 'BATTERY' || c.type === 'POWER'
    );
    if (!hasPower) {
      warnings.push('No power source found');
    }

    // Check for unconnected components
    const connectedComponents = new Set();
    for (const conn of schematic.connections) {
      connectedComponents.add(conn.from);
      connectedComponents.add(conn.to);
    }

    const unconnectedComponents = schematic.components
      .filter(c => !connectedComponents.has(c.id) && c.type !== 'GROUND')
      .map(c => c.id);

    if (unconnectedComponents.length > 0) {
      warnings.push(`Unconnected components: ${unconnectedComponents.join(', ')}`);
    }

    return {
      valid: issues.length === 0,
      issues: issues,
      warnings: warnings
    };
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = EasyEDATool;
}

// Browser global
if (typeof window !== 'undefined') {
  window.EasyEDATool = EasyEDATool;
}
