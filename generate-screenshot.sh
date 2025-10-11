#!/bin/bash
# Generate screenshots of molecular visualization

echo "📸 Generating screenshots of molecular visualization..."

# Check if chromium is available
if ! command -v chromium &> /dev/null; then
    echo "❌ Chromium not found. Cannot generate screenshots."
    exit 1
fi

# Get the absolute path to the test file
TEST_FILE="file://$(pwd)/test-molecule.html"

echo "📄 Test file: $TEST_FILE"

# Generate screenshot with chromium
chromium --headless --disable-gpu --screenshot=molecular-visualization-demo.png \
    --window-size=1400,2000 \
    --virtual-time-budget=5000 \
    "$TEST_FILE" 2>/dev/null

if [ -f "molecular-visualization-demo.png" ]; then
    echo "✅ Screenshot saved: molecular-visualization-demo.png"
else
    echo "❌ Failed to generate screenshot"
    exit 1
fi

echo "🎉 Done!"
