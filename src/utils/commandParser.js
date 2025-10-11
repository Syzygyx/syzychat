/**
 * CommandParser class to parse and interpret user commands for Google Docs
 */
export class CommandParser {
  constructor() {
    this.patterns = {
      create: /create\s+(?:a\s+)?(?:google\s+)?doc(?:ument)?\s+(?:titled\s+|named\s+)?['""]([^'""]+)['""]|create\s+(?:a\s+)?(?:google\s+)?doc(?:ument)?\s+(?:titled\s+|named\s+)?(\S+)/i,
      update: /update\s+(?:google\s+)?doc(?:ument)?\s+['""]([^'""]+)['""]|update\s+(?:google\s+)?doc(?:ument)?\s+(\S+)/i,
      get: /(?:show|get|open|view|display)\s+(?:google\s+)?doc(?:ument)?\s+['""]([^'""]+)['""]|(?:show|get|open|view|display)\s+(?:google\s+)?doc(?:ument)?\s+(\S+)/i,
      delete: /delete\s+(?:google\s+)?doc(?:ument)?\s+['""]([^'""]+)['""]|delete\s+(?:google\s+)?doc(?:ument)?\s+(\S+)/i,
      list: /list\s+(?:all\s+)?(?:google\s+)?docs?(?:uments)?|show\s+(?:all\s+)?(?:google\s+)?docs?(?:uments)?/i,
      search: /search\s+(?:for\s+)?(?:google\s+)?docs?(?:uments)?\s+(?:with\s+)?['""]([^'""]+)['""]|search\s+(?:for\s+)?(?:google\s+)?docs?(?:uments)?\s+(?:with\s+)?(\S+)/i,
      help: /help|commands|what\s+can\s+you\s+do/i
    };
  }

  /**
   * Parse user input and extract command and parameters
   * @param {string} input - User input string
   * @returns {Object} Parsed command object
   */
  parse(input) {
    if (!input || typeof input !== 'string') {
      return { action: 'unknown', params: {} };
    }

    const trimmedInput = input.trim();

    // Check for create command
    const createMatch = trimmedInput.match(this.patterns.create);
    if (createMatch) {
      const title = createMatch[1] || createMatch[2];
      const content = this.extractContent(trimmedInput, 'with content');
      return {
        action: 'create',
        params: { title, content }
      };
    }

    // Check for update command
    const updateMatch = trimmedInput.match(this.patterns.update);
    if (updateMatch) {
      const title = updateMatch[1] || updateMatch[2];
      const content = this.extractContent(trimmedInput, 'with');
      return {
        action: 'update',
        params: { title, content }
      };
    }

    // Check for get/view command
    const getMatch = trimmedInput.match(this.patterns.get);
    if (getMatch) {
      const title = getMatch[1] || getMatch[2];
      return {
        action: 'get',
        params: { title }
      };
    }

    // Check for delete command
    const deleteMatch = trimmedInput.match(this.patterns.delete);
    if (deleteMatch) {
      const title = deleteMatch[1] || deleteMatch[2];
      return {
        action: 'delete',
        params: { title }
      };
    }

    // Check for list command
    if (this.patterns.list.test(trimmedInput)) {
      return {
        action: 'list',
        params: {}
      };
    }

    // Check for search command
    const searchMatch = trimmedInput.match(this.patterns.search);
    if (searchMatch) {
      const query = searchMatch[1] || searchMatch[2];
      return {
        action: 'search',
        params: { query }
      };
    }

    // Check for help command
    if (this.patterns.help.test(trimmedInput)) {
      return {
        action: 'help',
        params: {}
      };
    }

    return {
      action: 'unknown',
      params: { input: trimmedInput }
    };
  }

  /**
   * Extract content from command string
   * @param {string} input - Full input string
   * @param {string} keyword - Keyword to look for (e.g., "with content")
   * @returns {string|null} Extracted content or null
   */
  extractContent(input, keyword) {
    const regex = new RegExp(`${keyword}\\s+['""]([^'""]+)['""]|${keyword}\\s+(.+)$`, 'i');
    const match = input.match(regex);
    if (match) {
      return match[1] || match[2];
    }
    return null;
  }

  /**
   * Get help text for available commands
   * @returns {string} Help text
   */
  getHelpText() {
    return `
Available Google Docs Commands:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📝 Create a document:
   • Create a Google Doc titled "Meeting Notes"
   • Create doc "Project Plan" with content "Initial content"

📄 View a document:
   • Show Google Doc "Meeting Notes"
   • View doc "Project Plan"

✏️  Update a document:
   • Update Google Doc "Meeting Notes" with "New content"
   • Update doc "Project Plan" with "Additional text"

🗑️  Delete a document:
   • Delete Google Doc "Old Notes"
   • Delete doc "Archived"

📋 List all documents:
   • List all Google Docs
   • Show docs

🔍 Search for documents:
   • Search Google Docs "Meeting"
   • Search docs with "Project"

❓ Show this help:
   • help
   • commands

Notes:
• Document titles can be quoted or unquoted
• Content is specified after "with" or "with content"
    `.trim();
  }

  /**
   * Validate if a command is valid
   * @param {Object} parsedCommand - Result from parse()
   * @returns {boolean} True if valid
   */
  isValid(parsedCommand) {
    return parsedCommand && parsedCommand.action !== 'unknown';
  }
}

export default CommandParser;
