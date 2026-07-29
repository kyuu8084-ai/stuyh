const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const target = `                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider opacity-60">{t.lighting}</span>
                    <span className="text-[10px] opacity-40">{Math.round(roomLight * 100)}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="0.8" 
                    step="0.01" 
                    value={roomLight}
                    onChange={(e) => setRoomLight(parseFloat(e.target.value))}
                  />
                </div>
                
                  {AMBIENT_SOUNDS.map((sound) => {`;

const replacement = `                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider opacity-60">{t.lighting}</span>
                    <span className="text-[10px] opacity-40">{Math.round(roomLight * 100)}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="0.8" 
                    step="0.01" 
                    value={roomLight}
                    onChange={(e) => setRoomLight(parseFloat(e.target.value))}
                  />
                </div>
                
                <div className="grid grid-cols-4 gap-2">
                  {AMBIENT_SOUNDS.map((sound) => {`;

code = code.replace(target, replacement);
fs.writeFileSync('src/components/StudyRoom.tsx', code);
