const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const target = `<Whiteboard socket={socketRef.current} roomId={roomId} onClose={() => setIsWhiteboardOpen(false)} />
                    </div>`;

code = code.replace(target, `<div className="w-full h-full max-w-5xl"><Whiteboard socket={socketRef.current} roomId={roomId} onClose={() => setIsWhiteboardOpen(false)} /></div>`);
fs.writeFileSync('src/components/StudyRoom.tsx', code);
