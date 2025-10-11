import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';

// Set the worker source to local file
pdfjsLib.GlobalWorkerOptions.workerSrc = '/public/js/pdf.worker.min.js';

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
    this.container.innerHTML = `
      <div class="pdf-viewer">
        <div class="pdf-controls">
          <button class="prev-page">Previous</button>
          <span class="page-info">Page: <span class="page-num">1</span> / <span class="page-count">0</span></span>
          <button class="next-page">Next</button>
          <input type="number" class="zoom-level" value="100" min="50" max="200" step="10">
          <span>%</span>
        </div>
        <div class="pdf-canvas-container">
          <canvas class="pdf-canvas"></canvas>
        </div>
      </div>
    `;

    this.setupControls();
    this.loadPDF(this.state.fileUrl);
  }

  setupControls() {
    const prevBtn = this.container.querySelector('.prev-page');
    const nextBtn = this.container.querySelector('.next-page');
    const zoomInput = this.container.querySelector('.zoom-level');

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
      
      this.container.querySelector('.page-count').textContent = this.numPages;
      
      this.renderPage(this.currentPage);
    } catch (error) {
      console.error('Error loading PDF:', error);
      this.container.querySelector('.pdf-canvas-container').innerHTML = 
        `<div class="error">Error loading PDF: ${error.message}</div>`;
    }
  }

  async renderPage(pageNum) {
    if (!this.pdfDoc) return;

    try {
      const page = await this.pdfDoc.getPage(pageNum);
      const canvas = this.container.querySelector('.pdf-canvas');
      const context = canvas.getContext('2d');
      
      const zoomLevel = parseInt(this.container.querySelector('.zoom-level').value) / 100;
      const viewport = page.getViewport({ scale: 1.5 * zoomLevel });

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };

      await page.render(renderContext).promise;
      this.container.querySelector('.page-num').textContent = pageNum;
    } catch (error) {
      console.error('Error rendering page:', error);
    }
  }
}
