const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const formatTimeFunc = `
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return \`\${m.toString().padStart(2, '0')}:\${s.toString().padStart(2, '0')}\`;
  };
`;

if (!code.includes('const formatTime = ')) {
  code = code.replace(/const t = TRANSLATIONS\[language\];/, formatTimeFunc + '\n  const t = TRANSLATIONS[language];');
  fs.writeFileSync('src/components/StudyRoom.tsx', code);
  console.log('Added formatTime');
} else {
  console.log('formatTime already exists');
}
