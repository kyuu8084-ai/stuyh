const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(/if \(link === t\.nav\[1\]\) setCurrentView\('dashboard'\);/, "if (link === t.nav[1]) setCurrentView('resources');");

fs.writeFileSync('src/App.tsx', content);
