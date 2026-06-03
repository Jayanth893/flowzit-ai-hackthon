const fs = require('fs');
const path = require('path');

function searchDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      if (file !== 'node_modules') {
        searchDir(filePath);
      }
    } else if (file.endsWith('.js')) {
      const content = fs.readFileSync(filePath, 'utf8');
      if (content.includes("pre('save'")) {
        console.log(`Found in: ${filePath}`);
        // print matching lines
        const lines = content.split('\n');
        lines.forEach((line, idx) => {
          if (line.includes("pre('save'")) {
            console.log(`  Line ${idx + 1}: ${line.trim()}`);
            console.log(`  Line ${idx + 2}: ${lines[idx + 1] ? lines[idx + 1].trim() : ''}`);
            console.log(`  Line ${idx + 3}: ${lines[idx + 2] ? lines[idx + 2].trim() : ''}`);
            console.log(`  Line ${idx + 4}: ${lines[idx + 3] ? lines[idx + 3].trim() : ''}`);
          }
        });
      }
    }
  }
}

searchDir(path.join(__dirname, '..', 'server'));
