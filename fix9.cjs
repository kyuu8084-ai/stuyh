const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const target = code.substring(code.indexOf('{activeSidebarTab === \'chat\' && ('), code.indexOf('</motion.aside>'));

const replacement = `{activeSidebarTab === 'chat' && (
                  <div className="flex-1 flex flex-col h-full overflow-hidden">
                    <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pt-4 pb-4">
                      {messages.map((msg, idx) => {
                        const isMe = msg.senderId === socketRef.current?.id;
                        return (
                          <motion.div 
                            initial={{ opacity: 0, x: isMe ? 20 : -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            key={idx} 
                            className={\`flex flex-col \${isMe ? 'items-end' : 'items-start'}\`}
                          >
                            {!isMe && (
                                <span className="text-[10px] opacity-50 block mb-1 font-bold">
                                  {msg.senderName}
                                </span>
                            )}
                            <div className={\`max-w-[90%] p-4 rounded-2xl text-[11px] leading-relaxed shadow-lg \${
                              isMe 
                                ? 'bg-[#e8702a] text-white rounded-br-none shadow-[#e8702a]/10' 
                                : "bg-white/10 text-white rounded-bl-none"
                            }\`}>
                              {msg.text}
                            </div>
                          </motion.div>
                        );
                      })}
                      <div ref={chatEndRef} />
                    </div>
                    <form onSubmit={sendMessage} className="flex gap-2 shrink-0 pt-4 border-t border-white/10 bg-transparent">
                      <div className="flex-1 relative group">
                        <input 
                          type="text" 
                          value={inputText}
                          onChange={(e) => setInputText(e.target.value)}
                          placeholder={t.typeMessage}
                          className="w-full bg-white/5 border border-white/10 rounded-full px-5 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#e8702a]/50 focus:bg-white/10 transition-all pr-12"
                        />
                      </div>
                      <button 
                        type="submit" 
                        disabled={!inputText.trim()}
                        className="w-12 h-12 rounded-full bg-[#e8702a] flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#d2611f] transition-colors shrink-0"
                      >
                        <Send size={16} />
                      </button>
                    </form>
                  </div>
                )}

                {activeSidebarTab === 'goals' && (
                  <div className="flex-1 flex flex-col h-full overflow-hidden">
                    <form onSubmit={addGoal} className="shrink-0 pt-4 pb-4 sticky top-0 bg-transparent z-10">
                      <div className="relative group">
                        <input 
                          type="text" 
                          value={goalInput}
                          onChange={(e) => setGoalInput(e.target.value)}
                          placeholder={t.addNewGoal}
                          className="w-full bg-white/5 border border-white/10 rounded-full px-5 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#e8702a]/50 focus:bg-white/10 transition-all pr-12"
                        />
                        <button 
                          type="submit"
                          disabled={!goalInput.trim()}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 disabled:opacity-50 transition-colors"
                        >
                          <Send size={12} />
                        </button>
                      </div>
                    </form>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
                      <AnimatePresence>
                        {goals.length === 0 ? (
                          <div className="text-center text-white/30 text-xs py-8 italic">
                            No goals yet. Start by adding one!
                          </div>
                        ) : (
                          goals.map(goal => (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              key={goal.id} 
                              className={\`group flex items-start gap-3 p-4 rounded-2xl border transition-all \${
                                goal.completed ? 'bg-white/5 border-white/5' : 'bg-white/10 border-white/10 hover:border-white/20'
                              }\`}
                            >
                              <button 
                                onClick={() => toggleGoal(goal.id)}
                                className={\`mt-0.5 shrink-0 transition-colors \${goal.completed ? 'text-green-500' : 'text-white/40 hover:text-white'}\`}
                              >
                                {goal.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                              </button>
                              <div className="flex-1 min-w-0">
                                <p className={\`text-sm leading-relaxed break-words \${goal.completed ? 'text-white/40 line-through' : 'text-white/90'}\`}>
                                  {goal.text}
                                </p>
                                <span className="text-[10px] text-white/30 uppercase tracking-widest block mt-2">
                                  {goal.authorName}
                                </span>
                              </div>
                              <button 
                                onClick={() => deleteGoal(goal.id)}
                                className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-500 transition-colors shrink-0 p-1"
                              >
                                <Trash2 size={14} />
                              </button>
                            </motion.div>
                          ))
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                )}

                {activeSidebarTab === 'notes' && (
                  <div className="flex-1 flex flex-col h-full pt-4">
                    <textarea 
                      value={notes}
                      onChange={(e) => {
                        setNotes(e.target.value);
                        saveNotes(e.target.value);
                      }}
                      placeholder={t.typeNotes}
                      className="flex-1 bg-white/5 border border-white/10 rounded-2xl p-5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#e8702a]/50 focus:bg-white/10 transition-all resize-none custom-scrollbar leading-relaxed"
                    />
                    <div className="shrink-0 pt-4 flex justify-between items-center text-[10px] text-white/30 uppercase tracking-widest font-bold">
                      <span>{language === 'vi' ? 'Tự động lưu' : 'Auto-saving'}</span>
                      <Sparkles size={12} className="text-[#e8702a]" />
                    </div>
                  </div>
                )}
              </div>
`;

code = code.replace(target, replacement);
fs.writeFileSync('src/components/StudyRoom.tsx', code);
