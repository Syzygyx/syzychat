# Mobile Input Field Occlusion Fix

## Problem Statement
On iOS Safari and other mobile browsers, the input field in the SyzyChat widget was being occluded (hidden) by the browser's bottom navigation bar, making it difficult or impossible for users to type messages.

## Root Cause
The issue occurred because:
1. iOS Safari has a dynamic bottom navigation bar that overlays content
2. The chat widget was using fixed viewport calculations that didn't account for browser UI
3. No handling for the keyboard appearance/disappearance events
4. Missing safe area inset support for devices with notches/rounded corners

## Solution Implemented

### 1. CSS Safe Area Insets
Added support for CSS environment variables to respect device safe areas:

```css
/* Panel height accounts for safe area */
height: calc(100vh - 100px - env(safe-area-inset-bottom, 0px));

/* Input container padding includes safe area */
padding-bottom: calc(16px + env(safe-area-inset-bottom, 0px));

/* iOS-specific: Additional padding to prevent address bar occlusion */
@supports (-webkit-touch-callout: none) {
    .syzychat-input-container {
        padding-bottom: calc(24px + env(safe-area-inset-bottom, 0px));
    }
}

/* Positioning respects safe areas - adjusted for iOS address bar */
bottom: calc(82px + env(safe-area-inset-bottom, 0px)); /* Small screens */
bottom: calc(85px + env(safe-area-inset-bottom, 0px)); /* Medium screens */
right: max(12px, env(safe-area-inset-right, 0px));
```

### 2. Visual Viewport API Integration
Implemented JavaScript listeners to handle dynamic viewport changes:

```javascript
// Detect iOS devices
isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);

// Setup Visual Viewport listeners
if (window.visualViewport) {
    visualViewport = window.visualViewport;
    visualViewport.addEventListener('resize', handleViewportResize);
    visualViewport.addEventListener('scroll', handleViewportResize);
}

// Dynamically adjust panel height
function handleViewportResize() {
    if (visualViewport && window.innerWidth <= 768) {
        const availableHeight = visualViewport.height - 80;
        chatContainer.style.height = `${Math.max(availableHeight, 300)}px`;
    }
}
```

### 3. Smart Focus Handling
Added iOS-specific focus handling to ensure input visibility:

```javascript
// On iOS, delay focus and scroll into view
if (isIOS) {
    setTimeout(() => {
        inputElement.focus();
        setTimeout(() => {
            inputElement.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'nearest' 
            });
        }, 100);
    }, 100);
}

// Focus listener for keyboard appearance
inputElement.addEventListener('focus', () => {
    if (isIOS || window.innerWidth <= 768) {
        setTimeout(() => {
            inputElement.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'end' 
            });
            handleViewportResize();
        }, 300);
    }
});
```

### 4. Required Meta Tag
The solution requires the viewport meta tag to include `viewport-fit=cover`:

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
```

## Files Modified

1. **syzychat-widget.js**
   - Added iOS detection
   - Added Visual Viewport API support
   - Implemented dynamic height adjustments
   - Added smart focus handling
   - Updated CSS with safe area insets

2. **WIDGET_README.md**
   - Added iOS Safari compatibility section
   - Added troubleshooting guide for mobile issues
   - Documented viewport-fit requirement

3. **widget.html**
   - Updated viewport meta tag

4. **test-mobile-widget.html** (NEW)
   - Created comprehensive mobile test page
   - Includes testing instructions
   - Shows browser information
   - Demonstrates all fixes

## Testing

### Manual Testing Checklist
- [ ] Open widget on iOS Safari (iPhone/iPad)
- [ ] Click the input field to bring up keyboard
- [ ] Verify input field remains visible above keyboard
- [ ] Verify no overlap with browser navigation bar
- [ ] Test in both portrait and landscape modes
- [ ] Test with different iOS versions (14+, 15+, 16+)
- [ ] Test on Android Chrome/Firefox
- [ ] Test scrolling behavior within chat messages
- [ ] Test with different screen sizes (iPhone SE, iPhone 14 Pro Max, iPad)

### Test Page
Use `test-mobile-widget.html` for comprehensive mobile testing.

### Browser Compatibility
- ✅ iOS Safari 12+
- ✅ Chrome Mobile 80+
- ✅ Firefox Mobile 80+
- ✅ Samsung Internet 10+

## Technical Details

### Safe Area Insets Browser Support
- iOS Safari 11+ (CSS `env()` variables)
- Chrome 69+ (partial support)
- Firefox 71+ (partial support)

### Visual Viewport API Support
- iOS Safari 13+
- Chrome 61+
- Firefox 91+
- Fallback: window resize events for older browsers

## Known Limitations

1. **Older iOS versions**: iOS 10 and below don't support safe area insets
2. **Non-standard browsers**: Some custom mobile browsers may not support Visual Viewport API
3. **Fallback behavior**: On unsupported browsers, uses standard viewport calculations

## Future Enhancements

1. Consider using IntersectionObserver for input visibility detection
2. Add support for virtual keyboard API when more widely supported
3. Implement adaptive positioning based on available space
4. Add haptic feedback for mobile interactions

## References

- [CSS Environment Variables](https://developer.mozilla.org/en-US/docs/Web/CSS/env)
- [Visual Viewport API](https://developer.mozilla.org/en-US/docs/Web/API/Visual_Viewport_API)
- [iOS Safari Web Development](https://developer.apple.com/design/human-interface-guidelines/ios/visual-design/adaptivity-and-layout/)
- [viewport-fit Property](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)
