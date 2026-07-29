const fs = require('fs');

let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

// Replace background
code = code.replace(
  /<motion\.div \s*initial=\{\{ opacity: 0 \}\}\s*animate=\{\{ opacity: 1 \}\}\s*exit=\{\{ opacity: 0 \}\}\s*className="fixed inset-0 z-\[100\] flex flex-col text-white font-inter bg-black"\s*style=\{\{ \s*fontFamily: "'Inter', sans-serif",\s*backgroundImage: 'url\("https:\/\/soft-zoom-63098134.figma.site\/_assets\/v11\/0b4a435b2df2747593c43d7a1c9b4578f7d8d90c.png"\)', \s*backgroundSize: 'cover', \s*backgroundPosition: 'center' \s*\}\}\s*>/gs,
  `<motion.div \n      initial={{ opacity: 0 }}\n      animate={{ opacity: 1 }}\n      exit={{ opacity: 0 }}\n      className="fixed inset-0 z-[100] flex flex-col text-white font-inter bg-black overflow-hidden"\n      style={{ fontFamily: "'Poppins', sans-serif" }}\n    >\n      <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none" src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260315_073750_51473149-4350-4920-ae24-c8214286f323.mp4" />`
);

// Replace video grid
code = code.replace(
  /<div \s*className="flex-1 grid gap-4 p-4 md:p-8 overflow-y-auto custom-scrollbar place-content-center items-center w-full h-full"\s*style=\{\{ \s*gridTemplateColumns: `repeat\(\$\{\s*Math\.ceil\(Math\.sqrt\(peers\.length \+ 1\)\)\s*\}\}, minmax\(0, 1fr\)\)` \s*\}\}\s*>/gs,
  `<motion.div \n            drag\n            dragMomentum={false}\n            className="absolute right-8 top-32 z-30 grid gap-3 p-3 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2rem] shadow-2xl overflow-y-auto custom-scrollbar place-content-center items-center cursor-grab active:cursor-grabbing"\n            style={{ \n              width: '360px',\n              maxHeight: '60vh',\n              gridTemplateColumns: \`repeat(\${\n                Math.ceil(Math.sqrt(peers.length + 1))\n              }, minmax(0, 1fr))\` \n            }}\n          >`
);

// Close video grid with motion.div instead of div
code = code.replace(
  /                  \)\(\)\s*\)\}\s*<\/motion\.div>\s*\}\)\}\s*<\/div>\s*\{\/\* Left Sidebar/gs,
  `                  )()\n                )}\n              </motion.div>\n            ))}\n          </motion.div>\n\n          {/* Left Sidebar`
);

fs.writeFileSync('src/components/StudyRoom.tsx', code);
