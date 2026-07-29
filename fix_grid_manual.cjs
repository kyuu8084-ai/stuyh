const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const target = `<div \n            className="flex-1 grid gap-4 p-4 md:p-8 overflow-y-auto custom-scrollbar place-content-center items-center w-full h-full"\n            style={{ \n              gridTemplateColumns: \`repeat(\${\n                Math.ceil(Math.sqrt(peers.length + 1))\n              }, minmax(0, 1fr))\` \n            }}\n          >`;

const replacement = `<motion.div \n            drag\n            dragMomentum={false}\n            className="absolute right-8 top-32 z-30 grid gap-3 p-3 liquid-glass-strong overflow-y-auto custom-scrollbar place-content-center items-center cursor-grab active:cursor-grabbing"\n            style={{ \n              width: '360px',\n              maxHeight: '60vh',\n              gridTemplateColumns: \`repeat(\${\n                Math.ceil(Math.sqrt(peers.length + 1))\n              }, minmax(0, 1fr))\` \n            }}\n          >`;

if (code.includes(target)) {
  code = code.replace(target, replacement);
  console.log('replaced video grid');
} else {
  // Let's use a simpler replace
  code = code.replace(/<div \s*className="flex-1 grid gap-4 p-4 md:p-8 overflow-y-auto custom-scrollbar place-content-center items-center w-full h-full"\s*style=\{\{\s*gridTemplateColumns: `repeat\(\$\{\s*Math\.ceil\(Math\.sqrt\(peers\.length \+ 1\)\)\s*\}\}, minmax\(0, 1fr\)\)` \s*\}\}\s*>/gs, replacement);
}

fs.writeFileSync('src/components/StudyRoom.tsx', code);
