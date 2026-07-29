const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const replacement = `          {/* Discovery Overlay */}
          <AnimatePresence>
            {isDiscoveryOpen && (
              <motion.div
                initial={{ opacity: 0, x: 20, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.95 }}
                className="absolute right-6 top-6 bottom-6 w-80 bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl pointer-events-auto flex flex-col overflow-hidden z-40"
              >
                <div className="p-6 border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-[#e8702a]" />
                    <span className="text-xs font-bold uppercase tracking-wider">{t.discover}</span>
                  </div>
                  <button onClick={() => setIsDiscoveryOpen(false)} className="text-white/40 hover:text-white">
                    <X size={16} />
                  </button>
                </div>
                
                <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                  <div className="mb-6">
                    <h4 className="text-sm font-bold">{t.suggested}</h4>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1">{t.basedOnInterest}</p>
                  </div>
                  <div className="space-y-3">
                    {recommendedRooms.map((room) => (
                      <div 
                        key={room.id}
                        className="group p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/20 transition-all cursor-pointer hover:bg-white/10"
                      >
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-[#e8702a]/10 transition-colors">
                                <Users size={16} className="text-white/40 group-hover:text-[#e8702a]" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-white group-hover:text-[#e8702a] transition-colors">{room.name[language]}</p>
                                <div className="flex items-center gap-2 mt-1 opacity-40">
                                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                  <span className="text-[10px] uppercase tracking-widest">{room.participants} online</span>
                                </div>
                              </div>
                            </div>
                            <button 
                              onClick={() => {
                                if (room.id !== roomId) {
                                  onJoinRoom(room.id);
                                  setIsDiscoveryOpen(false);
                                }
                              }}
                              className={\`px-4 py-2 rounded-full text-[10px] font-bold uppercase transition-all \${
                                room.id === roomId 
                                  ? 'bg-white/10 text-white/40 cursor-default' 
                                  : 'bg-[#e8702a] text-white hover:bg-[#d2611f]'
                              }\`}
                            >
                              {room.id === roomId ? 'Current' : 'Join'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>`;

code = code.replace(/\{\/\* Discovery Overlay \*\/\}[\s\S]*?<\/AnimatePresence>/m, replacement);
fs.writeFileSync('src/components/StudyRoom.tsx', code);
