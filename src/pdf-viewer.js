import * as pdfjsLib from 'pdfjs-dist';

// Set the worker source
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

export class PDFViewer {
  constructor(container, state) {
    this.container = container;
    this.state = state;
    this.pdfDoc = null;
    this.currentPage = 1;
    this.numPages = 0;
    
    this.render();
  }

  render() {
    const element = this.container.element;
    element.innerHTML = `
      <div class="pdf-viewer">
        <div class="pdf-controls">
          <button id="prev-page">Previous</button>
          <span id="page-info">Page: <span id="page-num">1</span> / <span id="page-count">0</span></span>
          <button id="next-page">Next</button>
          <input type="number" id="zoom-level" value="100" min="50" max="200" step="10">
          <span>%</span>
        </div>
        <div class="pdf-canvas-container">
          <canvas id="pdf-canvas"></canvas>
        </div>
      </div>
    `;

    this.setupControls();
    this.loadPDF(this.state.fileUrl);
  }

  setupControls() {
    const element = this.container.element;
    
    const prevBtn = element.querySelector('#prev-page');
    const nextBtn = element.querySelector('#next-page');
    const zoomInput = element.querySelector('#zoom-level');

    prevBtn.addEventListener('click', () => {
      if (this.currentPage > 1) {
        this.currentPage--;
        this.renderPage(this.currentPage);
      }
    });

    nextBtn.addEventListener('click', () => {
      if (this.currentPage < this.numPages) {
        this.currentPage++;
        this.renderPage(this.currentPage);
      }
    });

    zoomInput.addEventListener('change', () => {
      this.renderPage(this.currentPage);
    });
  }

  async loadPDF(url) {
    try {
      const loadingTask = pdfjsLib.getDocument(url);
      this.pdfDoc = await loadingTask.promise;
      this.numPages = this.pdfDoc.numPages;
      
      const element = this.container.element;
      element.querySelector('#page-count').textContent = this.numPages;
      
      this.renderPage(this.currentPage);
    } catch (error) {
      console.error('Error loading PDF:', error);
      const element = this.container.element;
      element.querySelector('.pdf-canvas-container').innerHTML = 
        `<div class="error">Error loading PDF: ${error.message}</div>`;
    }
  }

  async renderPage(pageNum) {
    if (!this.pdfDoc) return;

    try {
      const page = await this.pdfDoc.getPage(pageNum);
      const element = this.container.element;
      const canvas = element.querySelector('#pdf-canvas');
      const context = canvas.getContext('2d');
      
      const zoomLevel = parseInt(element.querySelector('#zoom-level').value) / 100;
      const viewport = page.getViewport({ scale: 1.5 * zoomLevel });

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };

      await page.render(renderContext).promise;
      element.querySelector('#page-num').textContent = pageNum;
    } catch (error) {
      console.error('Error rendering page:', error);
    }
  }
}
