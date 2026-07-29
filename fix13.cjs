const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const target = `          {/* Video Grid (Zoom-style) */}
          <div 
            style={{ 
              gridTemplateColumns: \`repeat(\${
                Math.ceil(Math.sqrt(peers.length + 1))
              }, minmax(0, 1fr))\` 
            }}
          >`;

const replacement = `          {/* Video Grid (Zoom-style) */}
          <div 
            className="flex-1 grid gap-4 p-4 md:p-8 overflow-y-auto custom-scrollbar place-content-center items-center w-full h-full"
            style={{ 
              gridTemplateColumns: \`repeat(\${
                Math.ceil(Math.sqrt(peers.length + 1))
              }, minmax(0, 1fr))\` 
            }}
          >`;

code = code.replace(target, replacement);
fs.writeFileSync('src/components/StudyRoom.tsx', code);
