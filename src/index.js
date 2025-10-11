import { GoldenLayout } from 'golden-layout';
import { PDFViewer } from './pdf-viewer';
import { MarkdownViewer } from './markdown-viewer';
import './styles.css';

class SyzyChat {
  constructor(container) {
    this.container = container;
    this.layout = null;
    this.initLayout();
  }

  initLayout() {
    const config = {
      root: {
        type: 'row',
        content: []
      }
    };

    this.layout = new GoldenLayout(this.container);
    
    // Register components
    this.layout.registerComponentFactoryFunction('pdfViewer', (container, state) => {
      return new PDFViewer(container, state);
    });

    this.layout.registerComponentFactoryFunction('markdownViewer', (container, state) => {
      return new MarkdownViewer(container, state);
    });

    this.layout.loadLayout(config);
  }

  openPDFViewer(fileUrl, title = 'PDF Viewer') {
    const newItemConfig = {
      type: 'component',
      componentType: 'pdfViewer',
      componentState: { fileUrl, title },
      title: title
    };

    this.layout.root.contentItems[0].addChild(newItemConfig);
  }

  openMarkdownViewer(content, title = 'Markdown Viewer') {
    const newItemConfig = {
      type: 'component',
      componentType: 'markdownViewer',
      componentState: { content, title },
      title: title
    };

    this.layout.root.contentItems[0].addChild(newItemConfig);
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
