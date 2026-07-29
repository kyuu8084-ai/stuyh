const fs = require('fs');
let content = fs.readFileSync('src/components/Resources.tsx', 'utf8');
content = content.replace(/boxShadow: \\`0 0 10px \\\${activeIndex === 0 \? '#F598F2' : '#ffffff'}\\`/g, "boxShadow: `0 0 10px ${activeIndex === 0 ? '#F598F2' : '#ffffff'}`");
fs.writeFileSync('src/components/Resources.tsx', content);
