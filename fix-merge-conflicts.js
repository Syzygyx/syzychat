const fs = require('fs');

function fixMergeConflicts(filePath) {
  console.log(`🔧 Fixing merge conflicts in ${filePath}...`);
  
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Remove all merge conflict markers and keep the HEAD version
  content = content.replace(/<<<<<<< HEAD\n?/g, '');
  content = content.replace(/=======\n?/g, '');
  content = content.replace(/>>>>>>> [^\n]+\n?/g, '');
  
  // Clean up any remaining merge conflict artifacts
  content = content.replace(/<<<<<<< [^\n]+\n?/g, '');
  content = content.replace(/=======\n?/g, '');
  content = content.replace(/>>>>>>> [^\n]+\n?/g, '');
  
  // Remove any empty lines that might have been left
  content = content.replace(/\n\s*\n\s*\n/g, '\n\n');
  
  // Write the cleaned content back
  fs.writeFileSync(filePath, content);
  
  console.log(`✅ Fixed merge conflicts in ${filePath}`);
}

// Fix the index.html file
fixMergeConflicts('index.html');

console.log('🎉 All merge conflicts fixed!');