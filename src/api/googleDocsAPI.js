import { google } from 'googleapis';

/**
 * GoogleDocsAPI class provides methods to interact with Google Docs
 */
export class GoogleDocsAPI {
  constructor(auth) {
    this.auth = auth;
    this.docs = google.docs({ version: 'v1', auth: auth.getClient() });
    this.drive = google.drive({ version: 'v3', auth: auth.getClient() });
  }

  /**
   * Create a new Google Doc
   * @param {string} title - Title of the document
   * @returns {Promise<Object>} Created document information
   */
  async createDocument(title) {
    try {
      const response = await this.docs.documents.create({
        requestBody: {
          title: title
        }
      });
      return {
        documentId: response.data.documentId,
        title: response.data.title,
        revisionId: response.data.revisionId,
        url: `https://docs.google.com/document/d/${response.data.documentId}/edit`
      };
    } catch (error) {
      throw new Error(`Failed to create document: ${error.message}`);
    }
  }

  /**
   * Get document content
   * @param {string} documentId - Google Docs document ID
   * @returns {Promise<Object>} Document data
   */
  async getDocument(documentId) {
    try {
      const response = await this.docs.documents.get({
        documentId: documentId
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get document: ${error.message}`);
    }
  }

  /**
   * Update document content
   * @param {string} documentId - Google Docs document ID
   * @param {string} content - New content to add
   * @param {number} index - Index position to insert content (default: 1)
   * @returns {Promise<Object>} Update response
   */
  async updateDocument(documentId, content, index = 1) {
    try {
      const requests = [
        {
          insertText: {
            location: {
              index: index
            },
            text: content
          }
        }
      ];

      const response = await this.docs.documents.batchUpdate({
        documentId: documentId,
        requestBody: {
          requests: requests
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to update document: ${error.message}`);
    }
  }

  /**
   * Delete a Google Doc (move to trash)
   * @param {string} documentId - Google Docs document ID
   * @returns {Promise<void>}
   */
  async deleteDocument(documentId) {
    try {
      await this.drive.files.delete({
        fileId: documentId
      });
    } catch (error) {
      throw new Error(`Failed to delete document: ${error.message}`);
    }
  }

  /**
   * List user's Google Docs
   * @param {number} maxResults - Maximum number of results (default: 10)
   * @returns {Promise<Array>} Array of document information
   */
  async listDocuments(maxResults = 10) {
    try {
      const response = await this.drive.files.list({
        q: "mimeType='application/vnd.google-apps.document' and trashed=false",
        pageSize: maxResults,
        fields: 'files(id, name, createdTime, modifiedTime, webViewLink)'
      });
      return response.data.files || [];
    } catch (error) {
      throw new Error(`Failed to list documents: ${error.message}`);
    }
  }

  /**
   * Search for documents by title
   * @param {string} title - Document title to search for
   * @returns {Promise<Array>} Array of matching documents
   */
  async searchDocuments(title) {
    try {
      const response = await this.drive.files.list({
        q: `mimeType='application/vnd.google-apps.document' and name contains '${title}' and trashed=false`,
        fields: 'files(id, name, createdTime, modifiedTime, webViewLink)'
      });
      return response.data.files || [];
    } catch (error) {
      throw new Error(`Failed to search documents: ${error.message}`);
    }
  }

  /**
   * Extract plain text content from document
   * @param {Object} document - Document object from getDocument
   * @returns {string} Plain text content
   */
  extractTextContent(document) {
    if (!document || !document.body || !document.body.content) {
      return '';
    }

    let text = '';
    const content = document.body.content;

    for (const element of content) {
      if (element.paragraph) {
        const paragraph = element.paragraph;
        if (paragraph.elements) {
          for (const elem of paragraph.elements) {
            if (elem.textRun && elem.textRun.content) {
              text += elem.textRun.content;
            }
          }
        }
      }
    }

    return text;
  }

  /**
   * Replace all text in a document
   * @param {string} documentId - Google Docs document ID
   * @param {string} newContent - New content to replace with
   * @returns {Promise<Object>} Update response
   */
  async replaceAllText(documentId, newContent) {
    try {
      const doc = await this.getDocument(documentId);
      const requests = [];

      if (doc.body && doc.body.content && doc.body.content.length > 1) {
        const endIndex = doc.body.content[doc.body.content.length - 1].endIndex;
        requests.push({
          deleteContentRange: {
            range: {
              startIndex: 1,
              endIndex: endIndex - 1
            }
          }
        });
      }

      requests.push({
        insertText: {
          location: {
            index: 1
          },
          text: newContent
        }
      });

      const response = await this.docs.documents.batchUpdate({
        documentId: documentId,
        requestBody: {
          requests: requests
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to replace text: ${error.message}`);
    }
  }
}

export default GoogleDocsAPI;
