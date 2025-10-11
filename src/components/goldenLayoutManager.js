/**
 * GoldenLayoutManager handles the layout and display of chat and Google Docs panels
 * This is a simplified integration that sets up Golden Layout configuration
 */
export class GoldenLayoutManager {
  constructor(containerElement) {
    this.container = containerElement;
    this.layout = null;
    this.panels = new Map();
  }

  /**
   * Initialize Golden Layout with default configuration
   * @returns {Object} Layout configuration
   */
  initializeLayout() {
    const config = {
      settings: {
        showPopoutIcon: false,
        showMaximiseIcon: true,
        showCloseIcon: true
      },
      content: [{
        type: 'row',
        content: [
          {
            type: 'component',
            componentName: 'chatPanel',
            componentState: { label: 'Chat Interface' },
            title: 'SyzyChat',
            width: 50
          },
          {
            type: 'stack',
            content: [
              {
                type: 'component',
                componentName: 'docsPanel',
                componentState: { label: 'Google Docs' },
                title: 'Documents'
              }
            ],
            width: 50
          }
        ]
      }]
    };

    return config;
  }

  /**
   * Register a component with the layout
   * @param {string} name - Component name
   * @param {Function} component - Component constructor or render function
   */
  registerComponent(name, component) {
    this.panels.set(name, component);
  }

  /**
   * Open a Google Doc in a new panel
   * @param {Object} docInfo - Document information
   * @returns {Object} Panel reference
   */
  openDocumentPanel(docInfo) {
    const panelId = `doc-${docInfo.documentId || docInfo.id}`;
    
    const panelConfig = {
      type: 'component',
      componentName: 'docViewer',
      componentState: {
        documentId: docInfo.documentId || docInfo.id,
        title: docInfo.title || docInfo.name,
        url: docInfo.url || docInfo.webViewLink
      },
      title: docInfo.title || docInfo.name
    };

    return {
      id: panelId,
      config: panelConfig,
      docInfo
    };
  }

  /**
   * Create a chat panel configuration
   * @returns {Object} Chat panel config
   */
  createChatPanel() {
    return {
      type: 'component',
      componentName: 'chatPanel',
      componentState: { label: 'Chat Interface' },
      title: 'SyzyChat'
    };
  }

  /**
   * Create a document list panel configuration
   * @param {Array} documents - List of documents
   * @returns {Object} Document list panel config
   */
  createDocumentListPanel(documents) {
    return {
      type: 'component',
      componentName: 'docsList',
      componentState: {
        documents: documents
      },
      title: 'My Documents'
    };
  }

  /**
   * Get layout state for persistence
   * @returns {Object} Current layout state
   */
  getLayoutState() {
    return {
      panels: Array.from(this.panels.keys()),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Restore layout from saved state
   * @param {Object} state - Saved layout state
   */
  restoreLayoutState(state) {
    if (state && state.panels) {
      console.log('Restoring layout state:', state);
    }
  }

  /**
   * Generate HTML for a document viewer iframe
   * @param {Object} docInfo - Document information
   * @returns {string} HTML string
   */
  generateDocViewerHTML(docInfo) {
    const url = docInfo.url || docInfo.webViewLink;
    return `
      <div class="doc-viewer-container">
        <div class="doc-viewer-header">
          <h3>${docInfo.title || docInfo.name}</h3>
          <a href="${url}" target="_blank" class="external-link">
            Open in Google Docs ↗
          </a>
        </div>
        <iframe 
          src="${url}" 
          class="doc-viewer-iframe"
          frameborder="0"
          allowfullscreen>
        </iframe>
      </div>
    `;
  }

  /**
   * Generate HTML for document list
   * @param {Array} documents - List of documents
   * @returns {string} HTML string
   */
  generateDocumentListHTML(documents) {
    if (!documents || documents.length === 0) {
      return '<div class="empty-state">No documents found</div>';
    }

    const items = documents.map(doc => `
      <div class="doc-list-item" data-doc-id="${doc.id}">
        <div class="doc-title">${doc.name}</div>
        <div class="doc-meta">
          <span class="doc-modified">Modified: ${new Date(doc.modifiedTime).toLocaleDateString()}</span>
        </div>
        <div class="doc-actions">
          <button class="btn-view" data-doc-id="${doc.id}">View</button>
          <button class="btn-edit" data-doc-id="${doc.id}">Edit</button>
        </div>
      </div>
    `).join('');

    return `
      <div class="doc-list-container">
        ${items}
      </div>
    `;
  }
}

export default GoldenLayoutManager;
