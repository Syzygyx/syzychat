const { test, expect } = require('@playwright/test');

test.describe('SyzyChat Example Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/example.html');
  });

  test('should load the example page', async ({ page }) => {
    await expect(page).toHaveTitle(/SyzyChat/);
  });

  test('should display status information', async ({ page }) => {
    await expect(page.locator('#status')).toBeVisible();
    await expect(page.locator('text=Rocket.Chat')).toBeVisible();
    await expect(page.locator('text=GoldenLayout')).toBeVisible();
    await expect(page.locator('text=OpenRouter')).toBeVisible();
  });

  test('should have working emoji demo', async ({ page }) => {
    await page.click('button:has-text("Demo Emoji")');
    await expect(page.locator('#emojiOutput')).toBeVisible();
    await expect(page.locator('#emojiOutput')).toContainText('😊');
  });

  test('should have working markdown demo', async ({ page }) => {
    await page.click('button:has-text("Demo Markdown")');
    await expect(page.locator('#markdownOutput')).toBeVisible();
    await expect(page.locator('#markdownOutput strong')).toBeVisible();
  });

  test('should have working HTML demo', async ({ page }) => {
    await page.click('button:has-text("Demo HTML")');
    await expect(page.locator('#htmlOutput')).toBeVisible();
    await expect(page.locator('#htmlOutput div')).toBeVisible();
  });

  test('should have working Mermaid demo', async ({ page }) => {
    await page.click('button:has-text("Demo Mermaid")');
    await expect(page.locator('#mermaidOutput')).toBeVisible();
    
    // Wait for Mermaid to render
    await page.waitForTimeout(2000);
    
    // Check if SVG is rendered (Mermaid creates SVG elements)
    const svgElement = page.locator('#mermaidOutput svg');
    await expect(svgElement).toBeVisible();
  });

  test('should have working dark mode toggle', async ({ page }) => {
    await page.click('button:has-text("Toggle Dark Mode")');
    await expect(page.locator('#darkModeOutput')).toBeVisible();
    await expect(page.locator('#darkModeOutput')).toContainText('Dark Mode Status');
    
    // Check if dark mode class is applied to body
    await expect(page.locator('body')).toHaveClass(/syzychat-dark-mode/);
  });

  test('should have working dark mode content demo', async ({ page }) => {
    await page.click('button:has-text("Demo Dark Mode Content")');
    await expect(page.locator('#darkModeOutput')).toBeVisible();
    await expect(page.locator('#darkModeOutput')).toContainText('Dark Mode Content Demo');
  });

  test('should have working LangGraph demo', async ({ page }) => {
    await page.click('button:has-text("Demo LangGraph")');
    await expect(page.locator('#langGraphOutput')).toBeVisible();
    await expect(page.locator('#langGraphOutput')).toContainText('Input Text');
    await expect(page.locator('#langGraphOutput')).toContainText('Extracted Terms');
  });

  test('should have working message sending', async ({ page }) => {
    await page.click('button:has-text("Send Message")');
    await expect(page.locator('#messageOutput')).toBeVisible();
    await expect(page.locator('#messageOutput')).toContainText('Message sent');
  });
});