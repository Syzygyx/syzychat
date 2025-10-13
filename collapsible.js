/**
 * Collapsible Component - Vanilla JS implementation inspired by react-collapsed
 * Provides smooth collapsible animations for any HTML element
 */
class Collapsible {
  constructor(element, options = {}) {
    this.element = element;
    this.options = {
      duration: 300,
      easing: 'ease-in-out',
      collapsed: false,
      onToggle: null,
      ...options
    };
    
    this.isCollapsed = this.options.collapsed;
    this.isAnimating = false;
    
    this.init();
  }
  
  init() {
    // Set initial state
    if (this.isCollapsed) {
      this.element.style.height = '0px';
      this.element.style.overflow = 'hidden';
    } else {
      this.element.style.height = 'auto';
    }
    
    // Add transition styles
    this.element.style.transition = `height ${this.options.duration}ms ${this.options.easing}`;
    
    // Store original height
    this.originalHeight = this.element.scrollHeight;
  }
  
  toggle() {
    if (this.isAnimating) return;
    
    this.isCollapsed ? this.expand() : this.collapse();
  }
  
  expand() {
    if (this.isAnimating || !this.isCollapsed) return;
    
    this.isAnimating = true;
    this.isCollapsed = false;
    
    // Set height to auto to get the full height
    this.element.style.height = 'auto';
    const targetHeight = this.element.scrollHeight;
    
    // Reset height to 0 and animate to target
    this.element.style.height = '0px';
    
    // Force reflow
    this.element.offsetHeight;
    
    // Animate to target height
    this.element.style.height = targetHeight + 'px';
    
    // Clean up after animation
    setTimeout(() => {
      this.element.style.height = 'auto';
      this.element.style.overflow = 'visible';
      this.isAnimating = false;
      
      if (this.options.onToggle) {
        this.options.onToggle(false);
      }
    }, this.options.duration);
  }
  
  collapse() {
    if (this.isAnimating || this.isCollapsed) return;
    
    this.isAnimating = true;
    this.isCollapsed = true;
    
    // Get current height
    const currentHeight = this.element.scrollHeight;
    this.element.style.height = currentHeight + 'px';
    this.element.style.overflow = 'hidden';
    
    // Force reflow
    this.element.offsetHeight;
    
    // Animate to 0
    this.element.style.height = '0px';
    
    // Clean up after animation
    setTimeout(() => {
      this.isAnimating = false;
      
      if (this.options.onToggle) {
        this.options.onToggle(true);
      }
    }, this.options.duration);
  }
  
  setCollapsed(collapsed) {
    if (collapsed === this.isCollapsed) return;
    
    if (collapsed) {
      this.collapse();
    } else {
      this.expand();
    }
  }
  
  getCollapsed() {
    return this.isCollapsed;
  }
  
  destroy() {
    this.element.style.transition = '';
    this.element.style.height = '';
    this.element.style.overflow = '';
  }
}

/**
 * CollapsibleList - Manages multiple collapsible items
 */
class CollapsibleList {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      itemSelector: '.collapsible-item',
      triggerSelector: '.collapsible-trigger',
      contentSelector: '.collapsible-content',
      allowMultiple: false,
      ...options
    };
    
    this.items = new Map();
    this.init();
  }
  
  init() {
    const items = this.container.querySelectorAll(this.options.itemSelector);
    
    items.forEach((item, index) => {
      const trigger = item.querySelector(this.options.triggerSelector);
      const content = item.querySelector(this.options.contentSelector);
      
      if (trigger && content) {
        const collapsible = new Collapsible(content, {
          collapsed: true,
          onToggle: (collapsed) => {
            this.updateTriggerState(trigger, collapsed);
            this.handleToggle(item, collapsed);
          }
        });
        
        this.items.set(index, {
          element: item,
          trigger,
          content,
          collapsible
        });
        
        // Add click handler
        trigger.addEventListener('click', (e) => {
          e.preventDefault();
          this.toggleItem(index);
        });
      }
    });
  }
  
  toggleItem(index) {
    const item = this.items.get(index);
    if (!item) return;
    
    if (!this.options.allowMultiple) {
      // Close all other items
      this.items.forEach((otherItem, otherIndex) => {
        if (otherIndex !== index && !otherItem.collapsible.getCollapsed()) {
          otherItem.collapsible.collapse();
        }
      });
    }
    
    item.collapsible.toggle();
  }
  
  updateTriggerState(trigger, collapsed) {
    const icon = trigger.querySelector('.collapse-icon');
    if (icon) {
      icon.textContent = collapsed ? '▶' : '▼';
    }
    
    // Add/remove collapsed class
    if (collapsed) {
      trigger.classList.add('collapsed');
    } else {
      trigger.classList.remove('collapsed');
    }
  }
  
  handleToggle(item, collapsed) {
    // Emit custom event
    const event = new CustomEvent('collapsibleToggle', {
      detail: {
        item: item.element,
        collapsed
      }
    });
    
    this.container.dispatchEvent(event);
  }
  
  expandAll() {
    this.items.forEach(item => {
      if (item.collapsible.getCollapsed()) {
        item.collapsible.expand();
      }
    });
  }
  
  collapseAll() {
    this.items.forEach(item => {
      if (!item.collapsible.getCollapsed()) {
        item.collapsible.collapse();
      }
    });
  }
  
  destroy() {
    this.items.forEach(item => {
      item.collapsible.destroy();
    });
    this.items.clear();
  }
}

// Export for use
window.Collapsible = Collapsible;
window.CollapsibleList = CollapsibleList;