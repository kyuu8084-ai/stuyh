const fs = require('fs');

let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

code = code.replace(/bg-white text-white rounded-br-none/g, 'bg-white text-black rounded-br-none');
code = code.replace(/text-white border-b-2 border-white/g, 'text-white border-b-2 border-white/80');

fs.writeFileSync('src/components/StudyRoom.tsx', code);
