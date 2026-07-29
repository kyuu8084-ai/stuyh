const fs = require('fs');

let content = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

// 1. Update background image for StudyRoom
content = content.replace(
  /className="fixed inset-0 z-\[100\] bg-\[#1A1A1A\] flex flex-col text-white font-inter"\s+style=\{\{ fontFamily: "'Inter', sans-serif" \}\}/g,
  `className="fixed inset-0 z-[100] flex flex-col text-white font-inter bg-black"\n      style={{ \n        fontFamily: "'Inter', sans-serif",\n        backgroundImage: 'url("https://soft-zoom-63098134.figma.site/_assets/v11/0b4a435b2df2747593c43d7a1c9b4578f7d8d90c.png")', \n        backgroundSize: 'cover', \n        backgroundPosition: 'center' \n      }}`
);

// 2. Remove bg from main
content = content.replace(
  /<main className="relative z-20 flex-1 w-full flex overflow-hidden bg-\[#1A1A1A\]">/g,
  `<main className="relative z-20 flex-1 w-full flex overflow-hidden">`
);

// 3. Update footer bg
content = content.replace(
  /<footer className="relative z-20 p-4 md:p-8 flex items-center md:justify-center gap-3 md:gap-6 bg-\[#1A1A1A\] border-t border-white\/5 overflow-x-auto custom-scrollbar no-scrollbar-mobile whitespace-nowrap">/g,
  `<footer className="relative z-20 p-4 md:p-8 flex items-center md:justify-center gap-3 md:gap-6 bg-black/40 backdrop-blur-md border-t border-white/10 overflow-x-auto custom-scrollbar no-scrollbar-mobile whitespace-nowrap">`
);

// 4. Update timer widget wrapper
content = content.replace(
  /<motion\.div\s+initial=\{\{ opacity: 0, y: -20, scale: 0\.95 \}\}\s+animate=\{\{ opacity: 1, y: 0, scale: 1 \}\}\s+exit=\{\{ opacity: 0, y: -20, scale: 0\.95 \}\}\s+className="absolute left-6 top-6 w-64 bg-black\/60 backdrop-blur-xl border border-white\/10 rounded-3xl p-6 pointer-events-auto flex flex-col gap-6 shadow-2xl z-40"\s*>/gs,
  `<motion.div\n                  drag\n                  dragMomentum={false}\n                  initial={{ opacity: 0, y: -20, scale: 0.95 }}\n                  animate={{ opacity: 1, y: 0, scale: 1 }}\n                  exit={{ opacity: 0, y: -20, scale: 0.95 }}\n                  className="absolute left-6 top-6 w-52 bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl p-5 pointer-events-auto flex flex-col gap-5 shadow-2xl z-40 cursor-grab active:cursor-grabbing"\n                >`
);

// 5. Update SVG size
content = content.replace(
  /<svg className="w-40 h-40 transform -rotate-90">/g,
  `<svg className="w-32 h-32 transform -rotate-90">`
);
content = content.replace(
  /<circle\s+cx="80"\s+cy="80"\s+r="70"/g,
  `<circle\n                        cx="64"\n                        cy="64"\n                        r="56"`
);
content = content.replace(
  /<motion\.circle\s+cx="80"\s+cy="80"\s+r="70"/g,
  `<motion.circle\n                        cx="64"\n                        cy="64"\n                        r="56"`
);
content = content.replace(/strokeWidth="8"/g, 'strokeWidth="6"');

content = content.replace(/initial=\{\{ strokeDasharray: 440, strokeDashoffset: 440 \}\}/g, `initial={{ strokeDasharray: 352, strokeDashoffset: 352 }}`);
content = content.replace(/animate=\{\{ strokeDashoffset: 440 \* \(timerTime \/ initialTime\) \}\}/g, `animate={{ strokeDashoffset: 352 * (timerTime / initialTime) }}`);

// Update text size inside SVG
content = content.replace(
  /<span className="text-4xl font-light tracking-tighter tabular-nums">/g,
  `<span className="text-3xl font-light tracking-tighter tabular-nums">`
);

fs.writeFileSync('src/components/StudyRoom.tsx', content);
