# Input Occlusion Fix - October 2025

## Problem Statement
Users reported that the input field in the SyzyChat widget was being blocked or obscured on various devices, making it difficult to interact with the chat interface. The issue manifested as:
- Input field partially or completely hidden behind browser UI elements
- Send button cut off or not fully visible
- Inability to see what is being typed
- Poor user experience on mobile devices

## Root Cause Analysis

The input occlusion issue was caused by multiple compounding factors:

### 1. Inadequate ScrollIntoView Behavior
**Problem:** The original code used `scrollIntoView({ block: 'nearest' })` which doesn't guarantee the input will be fully visible.
- `'nearest'` only scrolls if the element is not already in view
- Doesn't account for partial visibility
- Can leave the input partially obscured by the virtual keyboard

**Fix:** Changed to `scrollIntoView({ block: 'end', inline: 'nearest' })`
- `'end'` aligns the element at the bottom of the scrollable area
- Guarantees full visibility of the input field
- Works consistently across different viewport sizes

### 2. Insufficient Viewport Height Calculation
**Problem:** The viewport height calculation only accounted for 80px of overhead when the keyboard appears.
- Mobile keyboards can take up 50-60% of viewport height
- Browser toolbars (address bar, navigation) add additional overhead
- Safe area insets on notched devices need extra clearance
- Result: Panel was too tall, pushing input off-screen

**Fix:** Increased clearance from 80px to 100px
```javascript
const availableHeight = viewportHeight - 100; // Increased from 80
```
This provides better safety margin for:
- Toggle button (60px)
- Margins (20px)
- Extra safety buffer (20px) for browser UI variations

### 3. Missing Input Focus Handler
**Problem:** When users tapped directly on the input field, there was no event handler to ensure visibility.
- Only the panel open event triggered scroll-to-view
- Direct taps on input didn't adjust viewport
- No accommodation for keyboard animation timing

**Fix:** Added dedicated focus event handler with proper timing
```javascript
inputElement.addEventListener('focus', () => {
    setTimeout(() => {
        handleViewportResize();
        inputElement.scrollIntoView({ behavior: 'smooth', block: 'end', inline: 'nearest' });
    }, 300); // Wait for keyboard animation
});
```

### 4. Flexbox Overflow Issues
**Problem:** The messages container could overflow and push the input container out of view.
- Missing `min-height: 0` on flex child
- Can cause flexbox to ignore constraints
- Messages can expand beyond available space

**Fix:** Added proper flexbox constraints
```css
.syzychat-messages {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    min-height: 0; /* Critical for proper flexbox behavior */
}
```

### 5. Z-Index Stacking Issues
**Problem:** In some scenarios, the messages could visually overlap the input container.
- No explicit z-index on input container
- Could be obscured by message bubbles
- Particularly problematic with long messages

**Fix:** Added explicit z-index
```css
.syzychat-input-container {
    position: relative;
    z-index: 10; /* Ensures input stays on top */
}
```

## Implementation Details

### Code Changes

#### File: `syzychat-widget.js`

**1. Improved ScrollIntoView (3 locations)**
```javascript
// Before
inputElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

// After
inputElement.scrollIntoView({ 
    behavior: 'smooth', 
    block: 'end',  // Guarantees full visibility
    inline: 'nearest' 
});
```

**2. Enhanced Viewport Calculation**
```javascript
// Before
const availableHeight = viewportHeight - 80;

// After  
const availableHeight = viewportHeight - 100; // +20px safety margin
```

**3. New Input Focus Handler**
```javascript
inputElement.addEventListener('focus', () => {
    if (isIOS || window.innerWidth <= 768) {
        setTimeout(() => {
            handleViewportResize();
            inputElement.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'end', 
                inline: 'nearest' 
            });
        }, 300); // Delay for keyboard animation
    }
});
```

**4. Flexbox Constraints**
```css
.syzychat-messages {
    min-height: 0; /* Added */
    overflow-x: hidden; /* Added */
}
```

**5. Z-Index Stacking**
```css
.syzychat-input-container {
    position: relative; /* Added */
    z-index: 10; /* Added */
}
```

## Testing Recommendations

### Manual Testing Checklist

1. **Mobile Devices (iOS)**
   - [ ] iPhone 14/15 Pro (notched display)
   - [ ] iPhone SE (smaller screen)
   - [ ] iPad (tablet size)
   - Test in both portrait and landscape orientations

2. **Mobile Devices (Android)**
   - [ ] Samsung Galaxy S21+ (large screen)
   - [ ] Google Pixel 5 (medium screen)
   - [ ] Budget Android device (smaller screen)
   - Test with different keyboard apps (Gboard, SwiftKey)

3. **Browsers**
   - [ ] iOS Safari (most critical)
   - [ ] Chrome Mobile (iOS and Android)
   - [ ] Firefox Mobile
   - [ ] Samsung Internet
   - [ ] Desktop browsers with mobile viewport emulation

4. **Screen Sizes**
   - [ ] 320px width (iPhone SE)
   - [ ] 375px width (iPhone 12/13)
   - [ ] 414px width (iPhone 12/13 Pro Max)
   - [ ] 768px width (iPad portrait)
   - [ ] 1024px width (iPad landscape)

5. **Scenarios to Test**
   - [ ] Open chat widget - input should be visible
   - [ ] Tap on input field - input should scroll into full view
   - [ ] Type multiple lines - input should expand properly
   - [ ] Rotate device - input should remain visible
   - [ ] Send message - input should clear and remain visible
   - [ ] Scroll messages - input should stay fixed at bottom

### Automated Testing (Future Enhancement)

Consider adding Playwright/Puppeteer tests:
```javascript
test('input field is fully visible on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('http://localhost:8080/chat');
    await page.click('#syzychat-toggle');
    await page.click('#syzychat-input');
    
    const inputBox = await page.locator('#syzychat-input').boundingBox();
    const viewportHeight = page.viewportSize().height;
    
    // Input should be fully within viewport
    expect(inputBox.y + inputBox.height).toBeLessThanOrEqual(viewportHeight);
});
```

## Browser Compatibility

### Supported Features
- **CSS `env()` for safe-area-insets**: iOS 11.2+, Android 9+
- **Visual Viewport API**: iOS 13+, Chrome 61+, Safari 13+
- **`scrollIntoView` with options**: All modern browsers
- **CSS `@supports`**: All modern browsers

### Fallback Behavior
- Devices without Visual Viewport API: Falls back to window.resize events
- Older iOS versions: CSS safe-area-insets gracefully ignored
- Older browsers: Basic scrollIntoView still functions

## Performance Impact

- **Minimal**: Changes are primarily CSS and event handler additions
- **No additional network requests**
- **No additional library dependencies**
- **Negligible CPU/memory impact**: Event handlers use debouncing via timeouts

## Known Limitations

1. **Virtual keyboard prediction**: Keyboard height is estimated (not directly measurable in web)
2. **Third-party keyboards**: Some custom keyboards may behave differently
3. **Browser-specific quirks**: Some browsers have non-standard safe area handling
4. **Landscape mode**: Very short viewport height (< 300px) may still have constraints

## Future Enhancements

1. **Use CSS `dvh` units** when browser support improves (dynamic viewport height)
2. **Implement Keyboard API** when standardized (for precise keyboard height)
3. **Add IntersectionObserver** for automatic visibility detection
4. **Implement scroll position memory** to maintain position after keyboard dismissal
5. **Add user preference** for auto-focus behavior

## Monitoring & Metrics

Track these metrics to measure fix effectiveness:
- User interaction rate with input field
- Input field visibility duration
- Keyboard dismissal/reopen frequency
- User agent distribution of reports
- Screen size distribution of issues

## Support & Troubleshooting

### Common Issues

**Input still not visible on iPhone X/11**
- Ensure viewport meta tag includes `viewport-fit=cover`
- Verify iOS version is 11.2+ for safe-area-inset support

**Input hidden in landscape mode**
- Expected on very small screens (<500px height)
- Consider disabling auto-focus in landscape
- User can scroll manually if needed

**Keyboard covers input on Android**
- Check browser version (need Chrome 61+)
- Some Android keyboards don't resize viewport
- May need additional Android-specific handling

### Debug Tips

```javascript
// Add to browser console for debugging
window.visualViewport.addEventListener('resize', () => {
    console.log('Viewport height:', visualViewport.height);
    console.log('Offset:', visualViewport.offsetTop);
    console.log('Input position:', document.getElementById('syzychat-input').getBoundingClientRect());
});
```

## Version History

- **v1.0** (October 2025): Initial fix for input occlusion issue
  - Improved scrollIntoView behavior
  - Enhanced viewport calculations
  - Added focus event handlers
  - Fixed flexbox constraints
  - Added z-index stacking

## References

- [Visual Viewport API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Visual_Viewport_API)
- [CSS env() - MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/env)
- [scrollIntoView - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView)
- [iOS Safari Web Content Guide](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/)

## Contributors

- Implementation: GitHub Copilot
- Review: Project maintainers
- Testing: Community feedback

---

**Last Updated:** October 13, 2025  
**Status:** ✅ Implemented - Awaiting manual device testing  
**Priority:** High - User experience critical issue
