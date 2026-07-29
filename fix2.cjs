const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const target = `            <AnimatePresence>
              {isWhiteboardOpen && (
                <motion.div
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 z-30 pointer-events-auto flex items-center justify-center p-12"
                >
                  <div className="w-full h-full max-w-4xl">
                    <Whiteboard 
                      socket={socketRef.current} 
                      roomId={roomId} 
                      onClose={() => setIsWhiteboardOpen(false)} 
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>`;

const replacement = `            <AnimatePresence>
              {isWhiteboardOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="absolute inset-0 z-30 pointer-events-auto flex items-center justify-center p-12"
                >
                  <div className="w-full h-full max-w-4xl">
                    <Whiteboard 
                      socket={socketRef.current} 
                      roomId={roomId} 
                      onClose={() => setIsWhiteboardOpen(false)} 
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>`;

code = code.replace(target, replacement);
fs.writeFileSync('src/components/StudyRoom.tsx', code);
