const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const target = `                        <button 
                          key={sound.id}
                          onClick={() => setActiveAmbience(sound.id)}
                          className={\`flex flex-col items-center gap-2 p-2 rounded-xl transition-all \${
                          }\`}`;

const replacement = `                        <button 
                          key={sound.id}
                          onClick={() => setActiveAmbience(sound.id)}
                          className={\`flex flex-col items-center gap-2 p-2 rounded-xl transition-all \${
                            activeAmbience === sound.id ? 'bg-[#e8702a] text-white' : 'text-white/40 hover:text-white hover:bg-white/10'
                          }\`}`;

code = code.replace(target, replacement);
fs.writeFileSync('src/components/StudyRoom.tsx', code);
