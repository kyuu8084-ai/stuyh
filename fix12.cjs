const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const target = `        <button 
          onClick={toggleMute}
          className={\`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all \${
          }\`}
        >`;

const replacement = `        <button 
          onClick={toggleMute}
          className={\`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all \${
            isMuted ? 'bg-[#e8702a] text-white shadow-lg shadow-[#e8702a]/20' : 'bg-white/10 hover:bg-white/20 text-white'
          }\`}
        >`;

code = code.replace(target, replacement);
fs.writeFileSync('src/components/StudyRoom.tsx', code);
