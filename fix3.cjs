const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const target = `<Whiteboard 
                        socket={socketRef.current} 
                    <div className="w-full h-full max-w-4xl">
                        roomId={roomId} 
                        onClose={() => setIsWhiteboardOpen(false)} 
                      />`;

const target2 = `                    <Whiteboard 
                      socket={socketRef.current} 
                  <div className="w-full h-full max-w-4xl">
                      roomId={roomId} 
                      onClose={() => setIsWhiteboardOpen(false)} 
                    />`;

code = code.replace(target, `<Whiteboard socket={socketRef.current} roomId={roomId} onClose={() => setIsWhiteboardOpen(false)} />`).replace(target2, `<Whiteboard socket={socketRef.current} roomId={roomId} onClose={() => setIsWhiteboardOpen(false)} />`);
fs.writeFileSync('src/components/StudyRoom.tsx', code);
