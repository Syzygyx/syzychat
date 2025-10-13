/**
 * List.js - A vanilla JavaScript collapsible list component
 * Inspired by react-collapsed but for vanilla JS
 */
class List {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      itemSelector: '.list-item',
      triggerSelector: '.list-trigger',
      contentSelector: '.list-content',
      iconSelector: '.list-icon',
      allowMultiple: true,
      duration: 300,
      easing: 'ease-in-out',
      collapsed: false,
      onToggle: null,
      ...options
    };
    
    this.items = new Map();
    this.init();
  }
  
  init() {
    this.container.classList.add('list-container');
    this.setupItems();
  }
  
  setupItems() {
    const items = this.container.querySelectorAll(this.options.itemSelector);
    
    items.forEach((item, index) => {
      const trigger = item.querySelector(this.options.triggerSelector);
      const content = item.querySelector(this.options.contentSelector);
      const icon = item.querySelector(this.options.iconSelector);
      
      if (trigger && content) {
        const listItem = {
          element: item,
          trigger,
          content,
          icon,
          collapsed: this.options.collapsed,
          isAnimating: false
        };
        
        this.items.set(index, listItem);
        
        // Set initial state
        this.setItemState(listItem, this.options.collapsed);
        
        // Add click handler
        trigger.addEventListener('click', (e) => {
          e.preventDefault();
          this.toggleItem(index);
        });
      }
    });
  }
  
  setItemState(item, collapsed) {
    if (collapsed) {
      item.content.style.height = '0px';
      item.content.style.overflow = 'hidden';
      item.content.style.opacity = '0';
      item.element.classList.add('collapsed');
    } else {
      item.content.style.height = 'auto';
      item.content.style.overflow = 'visible';
      item.content.style.opacity = '1';
      item.element.classList.remove('collapsed');
    }
    
    if (item.icon) {
      item.icon.textContent = collapsed ? '▶' : '▼';
    }
    
    item.collapsed = collapsed;
  }
  
  toggleItem(index) {
    const item = this.items.get(index);
    if (!item || item.isAnimating) return;
    
    if (!this.options.allowMultiple) {
      // Close all other items
      this.items.forEach((otherItem, otherIndex) => {
        if (otherIndex !== index && !otherItem.collapsed) {
          this.collapseItem(otherIndex);
        }
      });
    }
    
    if (item.collapsed) {
      this.expandItem(index);
    } else {
      this.collapseItem(index);
    }
  }
  
  expandItem(index) {
    const item = this.items.get(index);
    if (!item || item.isAnimating || !item.collapsed) return;
    
    item.isAnimating = true;
    
    // Get target height
    item.content.style.height = 'auto';
    const targetHeight = item.content.scrollHeight;
    
    // Reset and animate
    item.content.style.height = '0px';
    item.content.style.overflow = 'hidden';
    item.content.style.transition = `height ${this.options.duration}ms ${this.options.easing}, opacity ${this.options.duration}ms ${this.options.easing}`;
    
    // Force reflow
    item.content.offsetHeight;
    
    // Animate to target
    item.content.style.height = targetHeight + 'px';
    item.content.style.opacity = '1';
    
    // Update state
    item.element.classList.remove('collapsed');
    if (item.icon) {
      item.icon.textContent = '▼';
    }
    
    // Clean up
    setTimeout(() => {
      item.content.style.height = 'auto';
      item.content.style.overflow = 'visible';
      item.content.style.transition = '';
      item.collapsed = false;
      item.isAnimating = false;
      
      if (this.options.onToggle) {
        this.options.onToggle(index, false);
      }
    }, this.options.duration);
  }
  
  collapseItem(index) {
    const item = this.items.get(index);
    if (!item || item.isAnimating || item.collapsed) return;
    
    item.isAnimating = true;
    
    // Get current height
    const currentHeight = item.content.scrollHeight;
    item.content.style.height = currentHeight + 'px';
    item.content.style.overflow = 'hidden';
    item.content.style.transition = `height ${this.options.duration}ms ${this.options.easing}, opacity ${this.options.duration}ms ${this.options.easing}`;
    
    // Force reflow
    item.content.offsetHeight;
    
    // Animate to 0
    item.content.style.height = '0px';
    item.content.style.opacity = '0';
    
    // Update state
    item.element.classList.add('collapsed');
    if (item.icon) {
      item.icon.textContent = '▶';
    }
    
    // Clean up
    setTimeout(() => {
      item.collapsed = true;
      item.isAnimating = false;
      
      if (this.options.onToggle) {
        this.options.onToggle(index, true);
      }
    }, this.options.duration);
  }
  
  expandAll() {
    this.items.forEach((item, index) => {
      if (item.collapsed) {
        this.expandItem(index);
      }
    });
  }
  
  collapseAll() {
    this.items.forEach((item, index) => {
      if (!item.collapsed) {
        this.collapseItem(index);
      }
    });
  }
  
  setItemCollapsed(index, collapsed) {
    const item = this.items.get(index);
    if (!item) return;
    
    if (collapsed === item.collapsed) return;
    
    if (collapsed) {
      this.collapseItem(index);
    } else {
      this.expandItem(index);
    }
  }
  
  getItemCollapsed(index) {
    const item = this.items.get(index);
    return item ? item.collapsed : false;
  }
  
  addItem(html, index = null) {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    const newItem = tempDiv.firstElementChild;
    
    if (index === null) {
      index = this.items.size;
    }
    
    this.container.appendChild(newItem);
    
    // Setup the new item
    const trigger = newItem.querySelector(this.options.triggerSelector);
    const content = newItem.querySelector(this.options.contentSelector);
    const icon = newItem.querySelector(this.options.iconSelector);
    
    if (trigger && content) {
      const listItem = {
        element: newItem,
        trigger,
        content,
        icon,
        collapsed: this.options.collapsed,
        isAnimating: false
      };
      
      this.items.set(index, listItem);
      this.setItemState(listItem, this.options.collapsed);
      
      // Add click handler
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        this.toggleItem(index);
      });
    }
    
    return index;
  }
  
  removeItem(index) {
    const item = this.items.get(index);
    if (!item) return;
    
    item.element.remove();
    this.items.delete(index);
  }
  
  destroy() {
    this.items.forEach(item => {
      item.content.style.transition = '';
      item.content.style.height = '';
      item.content.style.overflow = '';
      item.content.style.opacity = '';
    });
    this.items.clear();
  }
}

// CSS for the list component
const listCSS = `
.list-container {
  width: 100%;
}

.list-item {
  margin-bottom: 4px;
}

.list-trigger {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: 4px;
}

.list-trigger:hover {
  background: rgba(255, 255, 255, 0.05);
}

.list-trigger.active {
  background: rgba(74, 158, 255, 0.1);
  border-left: 2px solid #4a9eff;
}

.list-icon {
  margin-right: 8px;
  font-size: 12px;
  color: #888;
  transition: transform 0.2s ease;
  min-width: 12px;
}

.list-content {
  overflow: hidden;
  transition: height 0.3s ease, opacity 0.3s ease;
}

.list-item.collapsed .list-content {
  height: 0 !important;
  opacity: 0;
}

.list-item-name {
  flex: 1;
  font-size: 14px;
  color: #e0e0e0;
}

.list-item-meta {
  font-size: 12px;
  color: #888;
  margin-left: 8px;
}
`;

// Inject CSS
const style = document.createElement('style');
style.textContent = listCSS;
document.head.appendChild(style);

// Export for use
window.List = List;