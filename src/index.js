import { PDFViewer } from './pdf-viewer';
import { MarkdownViewer } from './markdown-viewer';
import { WindowManager } from './window-manager';
import './styles.css';

class SyzyChat {
  constructor(container) {
    this.container = container;
    this.windowManager = new WindowManager(container);
  }

  openPDFViewer(fileUrl, title = 'PDF Viewer') {
    const window = this.windowManager.createWindow(title);
    new PDFViewer(window.content, { fileUrl, title });
  }

  openMarkdownViewer(content, title = 'Markdown Viewer') {
    const window = this.windowManager.createWindow(title);
    new MarkdownViewer(window.content, { content, title });
  }

  openFileFromInput(file) {
    const reader = new FileReader();
    const fileType = file.name.split('.').pop().toLowerCase();

    if (fileType === 'pdf') {
      reader.onload = (e) => {
        const blob = new Blob([e.target.result], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        this.openPDFViewer(url, file.name);
      };
      reader.readAsArrayBuffer(file);
    } else if (fileType === 'md' || fileType === 'markdown') {
      reader.onload = (e) => {
        this.openMarkdownViewer(e.target.result, file.name);
      };
      reader.readAsText(file);
    } else {
      console.error('Unsupported file type:', fileType);
    }
  }
}

export default SyzyChat;
