const fs = require('fs');

function fixFile(file) {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/const (\w+) = onSnapshot\(([^,]+), \(([^)]+)\) => \{([\s\S]*?)\}\);/g, (match, p1, p2, p3, p4) => {
    return `const ${p1} = onSnapshot(${p2}, (${p3}) => {${p4}}, (error) => { console.error("Firebase onSnapshot error in ${file}:", error); });`;
  });
  fs.writeFileSync(file, content);
}

fixFile('src/components/Dashboard.tsx');
fixFile('src/components/Community.tsx');
console.log('Fixed onSnapshots');
