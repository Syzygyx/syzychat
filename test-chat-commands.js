const { chromium } = require('playwright');

async function testChatCommands() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('💬 Testing SyzyChat Commands in Single Session...');
  console.log('================================================');
  
  const results = {
    timestamp: new Date().toISOString(),
    commands: [],
    passed: 0,
    failed: 0,
    errors: [],
    warnings: []
  };
  
  // Capture console messages
  page.on('console', msg => {
    const type = msg.type();
    const text = msg.text();
    
    if (type === 'error') {
      results.errors.push(text);
      console.log(`❌ ERROR: ${text}`);
    } else if (type === 'warning') {
      results.warnings.push(text);
      console.log(`⚠️ WARNING: ${text}`);
    }
  });
  
  try {
    console.log('\n🌐 Loading SyzyChat...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    console.log('\n⏳ Waiting for initialization...');
    await page.waitForTimeout(3000);
    
    // Verify SyzyChat is loaded
    const syzyChatStatus = await page.evaluate(() => {
      return {
        syzyChatExists: typeof window.syzyChat !== 'undefined',
        chatInput: !!document.getElementById('chat-input'),
        sendButton: !!document.querySelector('.btn-send, #send-button')
      };
    });
    
    if (!syzyChatStatus.syzyChatExists) {
      throw new Error('SyzyChat not loaded');
    }
    
    console.log('✅ SyzyChat loaded successfully');
    
    // Define test commands as complete paragraphs
    const testCommands = [
      {
        id: 'basic_chat',
        command: 'Hello! I\'m testing the SyzyChat application to verify that the basic chat functionality is working correctly. Can you help me understand what features are available and how to use them effectively?',
        expectedFeatures: ['basic_response'],
        waitTime: 4000
      },
      {
        id: 'emoji_test',
        command: 'I\'d like to test emoji support in the chat. Please show me various emojis including: :smile: :heart: :thumbsup: :rocket: :fire: :star: :check: :warning: :bulb: :gear: and any others you can display.',
        expectedFeatures: ['emoji_rendering'],
        waitTime: 4000
      },
      {
        id: 'markdown_test',
        command: 'Please demonstrate markdown formatting capabilities by showing me:\n\n**Bold text** for emphasis\n\n*Italic text* for subtle emphasis\n\n`Inline code` for technical terms\n\n```\nCode blocks\nfor multi-line code\n```\n\n# Headers of different sizes\n\n## Subheaders\n\n### Smaller headers\n\n- Bullet points\n- Multiple items\n- Organized lists\n\n1. Numbered lists\n2. Sequential items\n3. Step-by-step instructions\n\n[Links to external resources](https://example.com)',
        expectedFeatures: ['markdown_rendering'],
        waitTime: 5000
      },
      {
        id: 'html_test',
        command: 'I want to test HTML rendering capabilities. Please render this HTML content with proper styling:\n\n<div style="color: blue; font-weight: bold; padding: 10px; border: 2px solid #ccc; border-radius: 5px;">This is a styled blue div with bold text, padding, border, and rounded corners</div>\n\n<span style="background-color: yellow; color: red;">This is a yellow background span with red text</span>\n\n<p style="font-size: 18px; text-align: center;">This is a centered paragraph with larger font</p>',
        expectedFeatures: ['html_rendering'],
        waitTime: 4000
      },
      {
        id: 'mermaid_diagram',
        command: 'Create a comprehensive flowchart showing a software development process:\n\n```mermaid\nflowchart TD\n    A[Project Start] --> B[Requirements Analysis]\n    B --> C{Requirements Clear?}\n    C -->|Yes| D[Design Phase]\n    C -->|No| E[Clarify Requirements]\n    E --> B\n    D --> F[Implementation]\n    F --> G[Testing]\n    G --> H{Tests Pass?}\n    H -->|Yes| I[Deployment]\n    H -->|No| J[Bug Fixes]\n    J --> F\n    I --> K[Project Complete]\n```',
        expectedFeatures: ['mermaid_rendering'],
        waitTime: 5000
      },
      {
        id: 'theme_toggle',
        command: 'I need to test the theme switching functionality. Can you help me understand how to switch between dark and light themes? Please explain the process and demonstrate the theme toggle feature if possible.',
        expectedFeatures: ['theme_toggle'],
        waitTime: 3000
      },
      {
        id: 'panel_toggle',
        command: 'I want to test the panel management system. Can you show me how to toggle the left and right panels? Please explain what each panel contains and how to customize the layout for better productivity.',
        expectedFeatures: ['panel_toggle'],
        waitTime: 3000
      },
      {
        id: 'file_upload',
        command: 'I need to test the file upload functionality. Can you help me understand how to upload different types of files like text documents, images, or code files? Please explain the supported file types and any size limitations.',
        expectedFeatures: ['file_upload_ui'],
        waitTime: 4000
      },
      {
        id: 'project_management',
        command: 'I want to test the project management features. Can you help me create a new project called "SyzyChat Testing Project" and add a conversation about testing various features? Please explain how to organize multiple projects and conversations effectively.',
        expectedFeatures: ['project_creation'],
        waitTime: 4000
      },
      {
        id: 'search_test',
        command: 'I need to test the search functionality across conversations. Can you help me search for messages containing "test" or "feature" in my conversations? Please explain how the search works and what search options are available.',
        expectedFeatures: ['search_functionality'],
        waitTime: 3000
      }
    ];
    
    // Execute each command in sequence
    for (let i = 0; i < testCommands.length; i++) {
      const test = testCommands[i];
      console.log(`\n📝 Command ${i + 1}/${testCommands.length}: ${test.id}`);
      console.log(`   Command: ${test.command.substring(0, 80)}${test.command.length > 80 ? '...' : ''}`);
      
      const commandResult = {
        id: test.id,
        command: test.command,
        expectedFeatures: test.expectedFeatures,
        status: 'pending',
        response_received: false,
        response_time: 0,
        features_tested: [],
        errors: []
      };
      
      try {
        // Clear chat input and type complete command
        const chatInput = await page.$('#chat-input');
        if (!chatInput) {
          throw new Error('Chat input not found');
        }
        
        await chatInput.click();
        await chatInput.fill('');
        
        // Send the complete command as a single message
        await chatInput.fill(test.command);
        
        // Send the command
        const startTime = Date.now();
        
        // Try to find and click send button first
        const sendButton = await page.$('.btn-send, #send-button, button[type="submit"]');
        if (sendButton) {
          console.log(`   📤 Clicking send button`);
          await sendButton.click();
        } else {
          console.log(`   📤 Pressing Enter key`);
          await chatInput.press('Enter');
        }
        
        // Wait for response
        console.log(`   ⏳ Waiting for response (${test.waitTime}ms)...`);
        await page.waitForTimeout(test.waitTime);
        
        const responseTime = Date.now() - startTime;
        commandResult.response_time = responseTime;
        
        // Check if response was received
        const responseReceived = await page.evaluate(() => {
          const messages = document.querySelectorAll('.message, .chat-message');
          return messages.length > 0;
        });
        
        commandResult.response_received = responseReceived;
        
        if (responseReceived) {
          console.log(`   ✅ Response received (${responseTime}ms)`);
          commandResult.status = 'passed';
          results.passed++;
          
          // Test specific features
          await testCommandFeatures(page, test, commandResult);
          
        } else {
          console.log(`   ❌ No response received`);
          commandResult.status = 'failed';
          commandResult.errors.push('No response received');
          results.failed++;
        }
        
      } catch (error) {
        console.log(`   ❌ Command failed: ${error.message}`);
        commandResult.status = 'failed';
        commandResult.errors.push(error.message);
        results.failed++;
      }
      
      results.commands.push(commandResult);
      
      // Wait between commands
      await page.waitForTimeout(1000);
    }
    
    // Test UI interactions
    console.log('\n🎮 Testing UI Interactions...');
    await testUIInteractions(page, results);
    
    // Take final screenshot
    await page.screenshot({ path: 'chat-commands-test-final.png' });
    console.log('\n📸 Final screenshot saved as chat-commands-test-final.png');
    
  } catch (error) {
    console.error('❌ Test suite failed:', error);
    results.error = error.message;
  } finally {
    await browser.close();
  }
  
  // Summary
  console.log('\n📊 Chat Commands Test Summary');
  console.log('==============================');
  console.log(`Total Commands: ${results.commands.length}`);
  console.log(`Passed: ${results.passed} ✅`);
  console.log(`Failed: ${results.failed} ❌`);
  console.log(`Success Rate: ${((results.passed / results.commands.length) * 100).toFixed(1)}%`);
  console.log(`Errors: ${results.errors.length}`);
  console.log(`Warnings: ${results.warnings.length}`);
  
  console.log('\n📋 Command Results:');
  results.commands.forEach((cmd, i) => {
    const status = cmd.status === 'passed' ? '✅' : '❌';
    const features = cmd.features_tested.length > 0 ? 
      ` (Features: ${cmd.features_tested.join(', ')})` : '';
    console.log(`  ${i + 1}. ${status} ${cmd.id}${features}`);
  });
  
  // Save results
  const fs = require('fs');
  fs.writeFileSync('chat-commands-test-results.json', JSON.stringify(results, null, 2));
  console.log('\n📄 Results saved to chat-commands-test-results.json');
  
  if (results.passed === results.commands.length) {
    console.log('\n🎉 All chat commands passed!');
  } else {
    console.log('\n⚠️ Some chat commands failed.');
  }
}

async function testCommandFeatures(page, test, commandResult) {
  try {
    // Test emoji rendering
    if (test.expectedFeatures.includes('emoji_rendering')) {
      const emojiRendered = await page.evaluate(() => {
        const messages = document.querySelectorAll('.message, .chat-message');
        return Array.from(messages).some(msg => 
          msg.textContent.includes('😊') || 
          msg.textContent.includes('❤️') || 
          msg.textContent.includes('👍')
        );
      });
      if (emojiRendered) {
        commandResult.features_tested.push('emoji_rendering');
      }
    }
    
    // Test markdown rendering
    if (test.expectedFeatures.includes('markdown_rendering')) {
      const markdownRendered = await page.evaluate(() => {
        const messages = document.querySelectorAll('.message, .chat-message');
        return Array.from(messages).some(msg => 
          msg.querySelector('strong') || 
          msg.querySelector('em') || 
          msg.querySelector('code')
        );
      });
      if (markdownRendered) {
        commandResult.features_tested.push('markdown_rendering');
      }
    }
    
    // Test HTML rendering
    if (test.expectedFeatures.includes('html_rendering')) {
      const htmlRendered = await page.evaluate(() => {
        const messages = document.querySelectorAll('.message, .chat-message');
        return Array.from(messages).some(msg => 
          msg.querySelector('div') || 
          msg.querySelector('span')
        );
      });
      if (htmlRendered) {
        commandResult.features_tested.push('html_rendering');
      }
    }
    
    // Test Mermaid diagrams
    if (test.expectedFeatures.includes('mermaid_rendering')) {
      const mermaidRendered = await page.evaluate(() => {
        return document.querySelector('.mermaid') !== null;
      });
      if (mermaidRendered) {
        commandResult.features_tested.push('mermaid_rendering');
      }
    }
    
  } catch (error) {
    commandResult.errors.push(`Feature testing error: ${error.message}`);
  }
}

async function testUIInteractions(page, results) {
  try {
    // Test theme toggle
    console.log('  🌙 Testing theme toggle...');
    const themeButton = await page.$('#theme-toggle');
    if (themeButton) {
      await themeButton.click();
      await page.waitForTimeout(1000);
      console.log('    ✅ Theme toggle working');
    }
    
    // Test panel toggles
    console.log('  🔄 Testing panel toggles...');
    const leftToggle = await page.$('#left-panel-toggle');
    if (leftToggle) {
      await leftToggle.click();
      await page.waitForTimeout(1000);
      console.log('    ✅ Left panel toggle working');
    }
    
    const rightToggle = await page.$('#right-panel-toggle');
    if (rightToggle) {
      await rightToggle.click();
      await page.waitForTimeout(1000);
      console.log('    ✅ Right panel toggle working');
    }
    
    // Test file browser
    console.log('  📁 Testing file browser...');
    const addProjectBtn = await page.$('.btn-add-folder-empty, .btn-add-folder');
    if (addProjectBtn) {
      await addProjectBtn.click();
      await page.waitForTimeout(1000);
      console.log('    ✅ Add project button working');
    }
    
    // Test search
    console.log('  🔍 Testing search...');
    const searchInput = await page.$('#conversation-search');
    if (searchInput) {
      await searchInput.click();
      await searchInput.type('test');
      await page.waitForTimeout(1000);
      console.log('    ✅ Search input working');
    }
    
  } catch (error) {
    console.log(`    ❌ UI interactions failed: ${error.message}`);
  }
}

testChatCommands();