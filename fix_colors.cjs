const fs = require('fs');

let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

code = code.replace(/bg-\[#e8702a\]\/20/g, 'bg-white/10');
code = code.replace(/bg-\[#e8702a\]\/10/g, 'bg-white/5');
code = code.replace(/bg-\[#e8702a\]/g, 'bg-white');
code = code.replace(/bg-white text-white/g, 'bg-white text-black');
code = code.replace(/text-\[#e8702a\]/g, 'text-white');
code = code.replace(/border-\[#e8702a\]\/40/g, 'border-white/30');
code = code.replace(/border-\[#e8702a\]\/50/g, 'border-white/30');
code = code.replace(/border-\[#e8702a\]/g, 'border-white');
code = code.replace(/shadow-\[#e8702a\]\/20/g, 'shadow-white/20');
code = code.replace(/shadow-\[#e8702a\]\/10/g, 'shadow-white/10');
code = code.replace(/bg-\[#d2611f\]/g, 'bg-white/80');
code = code.replace(/ring-\[#e8702a\]/g, 'ring-white/50');
code = code.replace(/text-\[#e8702a\]/g, 'text-white');
code = code.replace(/bg-red-500/g, 'bg-white/40');
code = code.replace(/text-red-500/g, 'text-white');

fs.writeFileSync('src/components/StudyRoom.tsx', code);
