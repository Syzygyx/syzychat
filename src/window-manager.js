export class WindowManager {
  constructor(container) {
    this.container = container;
    this.windows = [];
    this.windowCounter = 0;
    this.initContainer();
  }

  initContainer() {
    this.container.classList.add('syzychat-container');
  }

  createWindow(title) {
    // Hide welcome message if it exists
    const welcomeMsg = this.container.querySelector('#welcome-message');
    if (welcomeMsg) {
      welcomeMsg.style.display = 'none';
    }

    const windowId = `window-${this.windowCounter++}`;
    
    const windowElement = document.createElement('div');
    windowElement.className = 'syzychat-window';
    windowElement.id = windowId;

    // Create window header
    const header = document.createElement('div');
    header.className = 'syzychat-window-header';
    
    const titleEl = document.createElement('div');
    titleEl.className = 'syzychat-window-title';
    titleEl.textContent = title;
    
    const closeBtn = document.createElement('button');
    closeBtn.className = 'syzychat-window-close';
    closeBtn.innerHTML = '×';
    closeBtn.addEventListener('click', () => this.closeWindow(windowId));
    
    header.appendChild(titleEl);
    header.appendChild(closeBtn);

    // Create window content
    const content = document.createElement('div');
    content.className = 'syzychat-window-content';

    windowElement.appendChild(header);
    windowElement.appendChild(content);
    this.container.appendChild(windowElement);

    // Make window draggable
    this.makeDraggable(windowElement, header);

    const windowObj = {
      id: windowId,
      element: windowElement,
      content: content,
      title: title
    };

    this.windows.push(windowObj);
    return windowObj;
  }

  closeWindow(windowId) {
    const index = this.windows.findIndex(w => w.id === windowId);
    if (index !== -1) {
      const window = this.windows[index];
      window.element.remove();
      this.windows.splice(index, 1);
    }
  }

  makeDraggable(element, handle) {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;

    handle.addEventListener('mousedown', dragMouseDown);

    function dragMouseDown(e) {
      e.preventDefault();
      pos3 = e.clientX;
      pos4 = e.clientY;
      document.addEventListener('mouseup', closeDragElement);
      document.addEventListener('mousemove', elementDrag);
      element.style.zIndex = WindowManager.getNextZIndex();
    }

    function elementDrag(e) {
      e.preventDefault();
      pos1 = pos3 - e.clientX;
      pos2 = pos4 - e.clientY;
      pos3 = e.clientX;
      pos4 = e.clientY;
      element.style.top = (element.offsetTop - pos2) + 'px';
      element.style.left = (element.offsetLeft - pos1) + 'px';
    }

    function closeDragElement() {
      document.removeEventListener('mouseup', closeDragElement);
      document.removeEventListener('mousemove', elementDrag);
    }
  }

  static zIndex = 1000;
  static getNextZIndex() {
    return ++WindowManager.zIndex;
  }
}
