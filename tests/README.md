# SyzyChat Mobile Testing Suite

This directory contains documentation for the mobile testing infrastructure.

## Test Location

All test files are located in the root directory for easier execution:

### Automated Tests
- **`../test-mobile-manual.js`** - Focused iPhone 12 mobile test ✅ VERIFIED
- **`../test-mobile-messaging.js`** - Multi-device test suite

### Test Pages
- **`../test-mobile-simple.html`** - Simple widget test
- **`../test-mobile-standalone.html`** - Minimal test  
- **`../test-mobile-widget.html`** - Comprehensive test

### Documentation
- **`../MOBILE_TEST_VERIFICATION.md`** - Detailed test results
- **`../TEST_EXECUTION_SUMMARY.md`** - Executive summary
- **`../MOBILE_TESTING_RESULTS.md`** - Test methodology

## Quick Start

```bash
# From repository root
python3 -m http.server 8080 &
node test-mobile-manual.js
```

## Test Results

✅ **ALL TESTS PASSED** - Mobile messaging functionality verified working

See `../MOBILE_TEST_VERIFICATION.md` for detailed results and screenshots.
