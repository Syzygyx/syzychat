# Pyodide Integration Testing Guide

## Overview

This guide provides comprehensive testing procedures for the Pyodide integration in SyzyChat.

## Test Files

### 1. `test-pyodide.html`
Basic functionality test with examples.

**What it tests:**
- Pyodide initialization
- Code editor functionality
- Code execution
- Output display
- Package management UI
- Example code snippets

**How to test:**
1. Open `test-pyodide.html` in a web browser
2. Wait for Pyodide to initialize (30-60 seconds)
3. Try example code snippets
4. Test package installation
5. Verify output display

### 2. `demo-pyodide-integration.html`
Full integration demo showing all features.

**What it tests:**
- Complete UI rendering
- Multiple example categories
- Package installation
- Error handling
- Execution history

**How to test:**
1. Open `demo-pyodide-integration.html` in a browser
2. Wait for initialization
3. Try examples from different categories
4. Test package installation (e.g., numpy)
5. Verify error handling with invalid code

### 3. `demo-ai-python-chat.html`
AI-powered Python code generation and execution.

**What it tests:**
- OpenRouter integration
- AI code generation
- Automatic code execution
- Chat interface
- Code editor synchronization

**How to test:**
1. Open `demo-ai-python-chat.html` in a browser
2. Enter OpenRouter API key
3. Use quick prompts or custom requests
4. Verify generated code is displayed
5. Check code loads into editor
6. Verify execution results

### 4. `test-pyodide-automated.js`
Automated test suite using Playwright.

**What it tests:**
- Script loading
- UI rendering
- Status updates
- Code execution

**How to run:**
```bash
npm install
npx playwright install chromium
node test-pyodide-automated.js
```

## Manual Testing Checklist

### Basic Functionality

- [ ] **Initialization**
  - [ ] Pyodide loads without errors
  - [ ] Status indicator shows "Ready"
  - [ ] UI renders correctly

- [ ] **Code Execution**
  - [ ] Simple print statement works
  - [ ] Functions execute correctly
  - [ ] Loops and iterations work
  - [ ] Return values are captured
  - [ ] stdout is captured
  - [ ] stderr is captured

- [ ] **Error Handling**
  - [ ] Syntax errors are caught
  - [ ] Runtime errors are displayed
  - [ ] Timeout protection works
  - [ ] Error messages are clear

### Package Management

- [ ] **Standard Library**
  - [ ] math module works
  - [ ] statistics module works
  - [ ] random module works
  - [ ] datetime module works

- [ ] **External Packages**
  - [ ] numpy can be installed
  - [ ] Package installation UI works
  - [ ] Installed packages list updates
  - [ ] Packages persist during session

### User Interface

- [ ] **Editor**
  - [ ] Code can be typed
  - [ ] Code can be pasted
  - [ ] Editor is resizable
  - [ ] Syntax is readable

- [ ] **Controls**
  - [ ] Run button executes code
  - [ ] Clear button clears output
  - [ ] Reset button resets runtime
  - [ ] History button shows history

- [ ] **Output**
  - [ ] Output displays correctly
  - [ ] Copy button copies output
  - [ ] Output is scrollable
  - [ ] Colors indicate success/error

### Integration

- [ ] **SyzyChat Integration**
  - [ ] Pyodide tool initializes with SyzyChat
  - [ ] Configuration options work
  - [ ] Tool can be accessed from SyzyChat instance

- [ ] **OpenRouter Integration**
  - [ ] AI can generate code
  - [ ] Generated code can be executed
  - [ ] Chat interface works
  - [ ] Conversation history maintained

## Test Cases

### Test Case 1: Hello World

**Input:**
```python
print("Hello, World!")
```

**Expected Output:**
```
Output:
Hello, World!

Execution time: ~50-200ms
```

**Status:** Should succeed

---

### Test Case 2: Variables and Math

**Input:**
```python
x = 10
y = 20
result = x + y
print(f"{x} + {y} = {result}")
```

**Expected Output:**
```
Output:
10 + 20 = 30

Execution time: ~50-200ms
```

**Status:** Should succeed

---

### Test Case 3: Function Definition

**Input:**
```python
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(f"Factorial of 5: {factorial(5)}")
```

**Expected Output:**
```
Output:
Factorial of 5: 120

Execution time: ~50-200ms
```

**Status:** Should succeed

---

### Test Case 4: Error Handling

**Input:**
```python
print(undefined_variable)
```

**Expected Output:**
```
Error: NameError: name 'undefined_variable' is not defined

Execution time: ~50-200ms
```

**Status:** Should fail gracefully

---

### Test Case 5: Division by Zero

**Input:**
```python
result = 10 / 0
```

**Expected Output:**
```
Error: ZeroDivisionError: division by zero

Execution time: ~50-200ms
```

**Status:** Should fail gracefully

---

### Test Case 6: NumPy (Requires Installation)

**Input:**
```python
import numpy as np

arr = np.array([1, 2, 3, 4, 5])
print(f"Array: {arr}")
print(f"Mean: {np.mean(arr)}")
```

**Expected Output:**
```
Output:
Array: [1 2 3 4 5]
Mean: 3.0

Execution time: ~100-500ms
```

**Status:** Should succeed (after numpy installation)

---

### Test Case 7: Long Running Code (Timeout)

**Input:**
```python
# This should timeout
import time
while True:
    time.sleep(1)
```

**Expected Output:**
```
Error: Execution timeout after 30000ms

Execution time: ~30000ms
```

**Status:** Should timeout

---

### Test Case 8: Complex Algorithm

**Input:**
```python
def is_prime(n):
    if n < 2:
        return False
    for i in range(2, int(n**0.5) + 1):
        if n % i == 0:
            return False
    return True

primes = [n for n in range(2, 50) if is_prime(n)]
print(f"Primes up to 50: {primes}")
```

**Expected Output:**
```
Output:
Primes up to 50: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]

Execution time: ~100-500ms
```

**Status:** Should succeed

---

## Performance Testing

### Initialization Performance

**Test:** Measure time to initialize Pyodide

**Procedure:**
1. Open browser DevTools
2. Load test page
3. Note "Pyodide loaded successfully" timestamp
4. Calculate time from page load

**Expected:** 2-10 seconds depending on connection

---

### Execution Performance

**Test:** Measure code execution time

**Procedure:**
1. Execute simple code
2. Note execution time in output
3. Execute complex code
4. Compare times

**Expected:**
- Simple operations: 50-200ms
- Complex operations: 100-1000ms
- With numpy: 200-2000ms

---

### Memory Usage

**Test:** Monitor memory usage during session

**Procedure:**
1. Open browser DevTools > Performance
2. Start profiling
3. Execute various code snippets
4. Install packages
5. Check memory usage

**Expected:**
- Initial: ~50-100MB
- After packages: ~100-200MB
- After heavy use: <500MB

---

## Browser Compatibility

Test on the following browsers:

- [ ] **Chrome/Chromium**
  - Version: 89+
  - Status: Full support

- [ ] **Firefox**
  - Version: 85+
  - Status: Full support

- [ ] **Safari**
  - Version: 14.1+
  - Status: Full support

- [ ] **Edge**
  - Version: 89+
  - Status: Full support

---

## Security Testing

### Input Validation

**Test:** Try potentially dangerous code

**Test Cases:**
1. File system access attempts
2. Network requests
3. OS command execution
4. Memory-intensive operations

**Expected:** All should be sandboxed and fail safely

---

### Timeout Protection

**Test:** Verify timeout mechanism

**Procedure:**
1. Execute infinite loop
2. Verify timeout after 30 seconds
3. Verify browser remains responsive

**Expected:** Code stops, error shown, UI responsive

---

## Integration Testing

### With SyzyChat

**Test:** Pyodide integration with main library

**Procedure:**
```javascript
const chat = new SyzyChat({ 
    enablePyodide: true 
});
await chat.initialize();

const result = await chat.pyodideTool.executeCode('print("test")');
console.log(result);
```

**Expected:** Code executes successfully

---

### With OpenRouter

**Test:** AI code generation and execution

**Procedure:**
1. Initialize integration with API key
2. Request code generation
3. Verify code is generated
4. Execute generated code
5. Verify results

**Expected:** Complete flow works end-to-end

---

## Troubleshooting Guide

### Issue: Pyodide doesn't load

**Symptoms:** Loading spinner forever, no "Ready" status

**Solutions:**
1. Check browser console for errors
2. Verify network connectivity
3. Try different CDN in configuration
4. Clear browser cache

---

### Issue: Package installation fails

**Symptoms:** Error when installing package

**Solutions:**
1. Check package name spelling
2. Verify package exists in Pyodide
3. Check network connectivity
4. Try installing after Pyodide fully loads

---

### Issue: Code execution times out

**Symptoms:** "Execution timeout" error

**Solutions:**
1. Optimize code to run faster
2. Increase timeout in configuration
3. Break computation into smaller chunks
4. Check for infinite loops

---

### Issue: Memory issues

**Symptoms:** Browser becomes slow or crashes

**Solutions:**
1. Use reset() to clear memory
2. Reduce data size in operations
3. Close and reopen browser
4. Use more efficient algorithms

---

## Reporting Issues

When reporting issues, include:

1. Browser name and version
2. Operating system
3. Error message (if any)
4. Code being executed
5. Expected vs actual behavior
6. Console logs
7. Screenshots (if applicable)

## Continuous Testing

For continuous integration:

```bash
# Run automated tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test
npm test test-pyodide-automated.js
```

---

## Success Criteria

The Pyodide integration is considered successful if:

- ✅ All manual test cases pass
- ✅ No critical errors in automated tests
- ✅ Performance is acceptable
- ✅ All supported browsers work
- ✅ Security measures are effective
- ✅ Documentation is complete
- ✅ Integration with SyzyChat works
- ✅ OpenRouter integration works

---

## Next Steps

After testing is complete:

1. Document any issues found
2. Create bug reports for failures
3. Update documentation based on findings
4. Gather user feedback
5. Plan improvements
6. Prepare for release
