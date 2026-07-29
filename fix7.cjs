const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

code = code.replace(/<motion\.div \s*layout\s*activeSpeakerId === 'local' \? 'border-\[#e8702a\] ring-2 ring-\[#e8702a\]' : 'border-white\/10 hover:border-white\/30'\s*}\`}/, 
  "<motion.div layout className={\`relative w-full max-h-full aspect-video rounded-xl overflow-hidden bg-black shadow-lg group border transition-all duration-500 \${activeSpeakerId === 'local' ? 'border-[#e8702a] ring-2 ring-[#e8702a]' : 'border-white/10 hover:border-white/30'}\`}");

code = code.replace(/<motion\.div \s*layout\s*key=\{peer\.peerId\}\s*activeSpeakerId === peer\.peerId \? 'border-\[#e8702a\] ring-2 ring-\[#e8702a\]' : 'border-white\/10 hover:border-white\/30'\s*}\`}/,
  "<motion.div layout key={peer.peerId} className={\`relative w-full max-h-full aspect-video rounded-xl overflow-hidden bg-black shadow-lg group border transition-all duration-500 \${activeSpeakerId === peer.peerId ? 'border-[#e8702a] ring-2 ring-[#e8702a]' : 'border-white/10 hover:border-white/30'}\`}");

fs.writeFileSync('src/components/StudyRoom.tsx', code);
