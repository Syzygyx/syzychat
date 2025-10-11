const { test, expect } = require('@playwright/test');

test.describe('SyzyChat Full Chat Application', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/chat.html');
    // Wait for GoldenLayout to initialize
    await page.waitForTimeout(2000);
  });

  test('should load the chat application', async ({ page }) => {
    await expect(page).toHaveTitle(/SyzyChat.*Full Chat Application/);
  });

  test('should have GoldenLayout interface', async ({ page }) => {
    // Check if GoldenLayout container exists
    await expect(page.locator('#layout-container')).toBeVisible();
    
    // Check for main panels
    await expect(page.locator('.chat-panel')).toBeVisible();
    await expect(page.locator('.status-panel')).toBeVisible();
    await expect(page.locator('.features-panel')).toBeVisible();
  });

  test('should have chat interface elements', async ({ page }) => {
    await expect(page.locator('.chat-title')).toContainText('SyzyChat');
    await expect(page.locator('#chat-input')).toBeVisible();
    await expect(page.locator('#send-btn')).toBeVisible();
    await expect(page.locator('#chat-messages')).toBeVisible();
  });

  test('should display welcome message', async ({ page }) => {
    await expect(page.locator('.message.system')).toContainText('Welcome to SyzyChat');
  });

  test('should have working chat input', async ({ page }) => {
    const chatInput = page.locator('#chat-input');
    await chatInput.fill('Hello, SyzyChat!');
    await expect(chatInput).toHaveValue('Hello, SyzyChat!');
  });

  test('should send message on Enter key', async ({ page }) => {
    const chatInput = page.locator('#chat-input');
    await chatInput.fill('Test message');
    await chatInput.press('Enter');
    
    // Wait for message to be processed
    await page.waitForTimeout(1000);
    
    // Check if user message appears
    await expect(page.locator('.message.user')).toContainText('Test message');
  });

  test('should send message on button click', async ({ page }) => {
    const chatInput = page.locator('#chat-input');
    const sendBtn = page.locator('#send-btn');
    
    await chatInput.fill('Button test message');
    await sendBtn.click();
    
    // Wait for message to be processed
    await page.waitForTimeout(1000);
    
    // Check if user message appears
    await expect(page.locator('.message.user')).toContainText('Button test message');
  });

  test('should have working clear chat button', async ({ page }) => {
    // First send a message
    await page.locator('#chat-input').fill('Test message');
    await page.locator('#send-btn').click();
    await page.waitForTimeout(1000);
    
    // Then clear chat
    await page.click('button:has-text("Clear")');
    
    // Check if welcome message appears again
    await expect(page.locator('.message.system')).toContainText('Chat cleared');
  });

  test('should have working dark mode toggle', async ({ page }) => {
    await page.click('button:has-text("Toggle Theme")');
    
    // Check if dark mode class is applied
    await expect(page.locator('body')).toHaveClass(/syzychat-dark-mode/);
  });

  test('should have working feature toggles', async ({ page }) => {
    // Test emoji toggle
    const emojiToggle = page.locator('.feature-toggle').first().locator('.toggle-switch');
    await emojiToggle.click();
    await expect(emojiToggle).not.toHaveClass(/active/);
    
    // Click again to turn back on
    await emojiToggle.click();
    await expect(emojiToggle).toHaveClass(/active/);
  });

  test('should have API key input', async ({ page }) => {
    await expect(page.locator('#api-key-input')).toBeVisible();
    await expect(page.locator('button:has-text("Save Key")')).toBeVisible();
  });

  test('should save API key', async ({ page }) => {
    const apiKeyInput = page.locator('#api-key-input');
    const saveBtn = page.locator('button:has-text("Save Key")');
    
    await apiKeyInput.fill('test-api-key');
    await saveBtn.click();
    
    // Check if success message appears
    await expect(page.locator('.message.system')).toContainText('API key saved successfully');
  });

  test('should display status information', async ({ page }) => {
    await expect(page.locator('#status-content')).toBeVisible();
    await expect(page.locator('text=OpenRouter')).toBeVisible();
    await expect(page.locator('text=Dark Mode')).toBeVisible();
    await expect(page.locator('text=Messages')).toBeVisible();
  });

  test('should handle long messages', async ({ page }) => {
    const longMessage = 'This is a very long message that should test the chat interface with a lot of text to see how it handles wrapping and display. '.repeat(10);
    
    await page.locator('#chat-input').fill(longMessage);
    await page.locator('#send-btn').click();
    await page.waitForTimeout(1000);
    
    await expect(page.locator('.message.user')).toContainText(longMessage.substring(0, 50));
  });

  test('should handle empty messages gracefully', async ({ page }) => {
    const sendBtn = page.locator('#send-btn');
    
    // Try to send empty message
    await sendBtn.click();
    
    // Should not add any new messages
    const messages = page.locator('.message');
    const messageCount = await messages.count();
    expect(messageCount).toBe(1); // Only the welcome message
  });

  test('should have responsive design', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Check if elements are still visible
    await expect(page.locator('#chat-input')).toBeVisible();
    await expect(page.locator('#send-btn')).toBeVisible();
    
    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect(page.locator('#chat-input')).toBeVisible();
  });
});