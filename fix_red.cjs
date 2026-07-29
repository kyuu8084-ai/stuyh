const fs = require('fs');

let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

code = code.replace(/bg-white\/40\/10/g, 'bg-white/10');
code = code.replace(/hover:bg-white\/40 hover:text-white/g, 'hover:bg-white/20 hover:text-white');

fs.writeFileSync('src/components/StudyRoom.tsx', code);
