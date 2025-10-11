const { test, expect } = require('@playwright/test');

test.describe('SyzyChat Core Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/example.html');
  });

  test('should initialize SyzyChat correctly', async ({ page }) => {
    // Check if SyzyChat is available in global scope
    const syzyChatAvailable = await page.evaluate(() => {
      return typeof window.SyzyChat !== 'undefined';
    });
    expect(syzyChatAvailable).toBe(true);
  });

  test('should have all required methods', async ({ page }) => {
    const methods = await page.evaluate(() => {
      const chat = new window.SyzyChat();
      return {
        hasInitialize: typeof chat.initialize === 'function',
        hasSendMessage: typeof chat.sendMessage === 'function',
        hasProcessMessage: typeof chat.processMessage === 'function',
        hasRenderEmoji: typeof chat.renderEmoji === 'function',
        hasRenderMarkdown: typeof chat.renderMarkdown === 'function',
        hasRenderHTML: typeof chat.renderHTML === 'function',
        hasRenderMermaid: typeof chat.renderMermaid === 'function',
        hasEnableDarkMode: typeof chat.enableDarkMode === 'function',
        hasDisableDarkMode: typeof chat.disableDarkMode === 'function',
        hasToggleDarkMode: typeof chat.toggleDarkMode === 'function',
        hasIsDarkMode: typeof chat.isDarkMode === 'function',
        hasGetStatus: typeof chat.getStatus === 'function'
      };
    });

    expect(methods.hasInitialize).toBe(true);
    expect(methods.hasSendMessage).toBe(true);
    expect(methods.hasProcessMessage).toBe(true);
    expect(methods.hasRenderEmoji).toBe(true);
    expect(methods.hasRenderMarkdown).toBe(true);
    expect(methods.hasRenderHTML).toBe(true);
    expect(methods.hasRenderMermaid).toBe(true);
    expect(methods.hasEnableDarkMode).toBe(true);
    expect(methods.hasDisableDarkMode).toBe(true);
    expect(methods.hasToggleDarkMode).toBe(true);
    expect(methods.hasIsDarkMode).toBe(true);
    expect(methods.hasGetStatus).toBe(true);
  });

  test('should render emoji correctly', async ({ page }) => {
    const emojiResult = await page.evaluate(() => {
      const chat = new window.SyzyChat({ enableEmoji: true });
      return chat.renderEmoji('Hello :smile: :rocket:');
    });

    expect(emojiResult).toContain('😊');
    expect(emojiResult).toContain('🚀');
  });

  test('should render markdown correctly', async ({ page }) => {
    const markdownResult = await page.evaluate(() => {
      const chat = new window.SyzyChat({ enableMarkdown: true });
      const element = chat.renderMarkdown('# Hello\n**Bold text**');
      return element.innerHTML;
    });

    expect(markdownResult).toContain('<h1>Hello</h1>');
    expect(markdownResult).toContain('<strong>Bold text</strong>');
  });

  test('should render HTML correctly', async ({ page }) => {
    const htmlResult = await page.evaluate(() => {
      const chat = new window.SyzyChat({ enableHTML: true });
      const element = chat.renderHTML('<div>Test HTML</div>');
      return element.innerHTML;
    });

    expect(htmlResult).toContain('<div>Test HTML</div>');
  });

  test('should handle dark mode correctly', async ({ page }) => {
    const darkModeResult = await page.evaluate(() => {
      const chat = new window.SyzyChat({ enableDarkMode: true, darkMode: false });
      
      const initialDark = chat.isDarkMode();
      chat.toggleDarkMode();
      const afterToggle = chat.isDarkMode();
      
      return { initialDark, afterToggle };
    });

    expect(darkModeResult.initialDark).toBe(false);
    expect(darkModeResult.afterToggle).toBe(true);
  });

  test('should return correct status', async ({ page }) => {
    const status = await page.evaluate(() => {
      const chat = new window.SyzyChat({
        enableEmoji: true,
        enableMarkdown: true,
        enableMermaid: true,
        enableHTML: true,
        enableDarkMode: true,
        darkMode: true
      });
      return chat.getStatus();
    });

    expect(status.features.emoji).toBe(true);
    expect(status.features.markdown).toBe(true);
    expect(status.features.mermaid).toBe(true);
    expect(status.features.html).toBe(true);
    expect(status.features.darkMode).toBe(true);
    expect(status.darkMode).toBe('enabled');
  });

  test('should handle message processing', async ({ page }) => {
    const messageResult = await page.evaluate(() => {
      const chat = new window.SyzyChat({
        enableEmoji: true,
        enableMarkdown: true
      });
      
      return chat.processMessage('Hello :smile: **world**', 'markdown');
    });

    expect(messageResult).toBeDefined();
  });

  test('should handle OpenRouter API calls', async ({ page }) => {
    const apiResult = await page.evaluate(async () => {
      const chat = new window.SyzyChat({
        openRouterApiKey: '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'
      });
      
      try {
        const response = await chat.sendToOpenRouter('Hello, AI!');
        return { success: true, hasMessage: !!response.message };
      } catch (error) {
        return { success: false, error: error.message };
      }
    });

    expect(apiResult.success).toBe(true);
    expect(apiResult.hasMessage).toBe(true);
  });

  test('should handle LangGraph functionality', async ({ page }) => {
    const langGraphResult = await page.evaluate(() => {
      const chat = new window.SyzyChat();
      chat.configureLangGraph({
        maxNodes: 10,
        maxEdges: 20,
        minRelationStrength: 0.2
      });
      
      const text = 'The cat sat on the mat. The dog ran in the park.';
      const extracted = chat.extractTermsAndRelationships(text);
      
      return {
        hasTerms: Array.isArray(extracted.terms),
        hasRelationships: Array.isArray(extracted.relationships),
        hasMetadata: !!extracted.metadata
      };
    });

    expect(langGraphResult.hasTerms).toBe(true);
    expect(langGraphResult.hasRelationships).toBe(true);
    expect(langGraphResult.hasMetadata).toBe(true);
  });

  test('should handle configuration options', async ({ page }) => {
    const configResult = await page.evaluate(() => {
      const chat = new window.SyzyChat({
        enableEmoji: false,
        enableMarkdown: false,
        enableMermaid: false,
        enableHTML: false,
        enableDarkMode: false
      });
      
      return {
        emoji: chat.options.enableEmoji,
        markdown: chat.options.enableMarkdown,
        mermaid: chat.options.enableMermaid,
        html: chat.options.enableHTML,
        darkMode: chat.options.enableDarkMode
      };
    });

    expect(configResult.emoji).toBe(false);
    expect(configResult.markdown).toBe(false);
    expect(configResult.mermaid).toBe(false);
    expect(configResult.html).toBe(false);
    expect(configResult.darkMode).toBe(false);
  });
});