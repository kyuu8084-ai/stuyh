const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const target = `            {/* Pomodoro Overlay */}
            <AnimatePresence>
              {isTimerVisible && (
                <motion.div
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="absolute left-6 top-0 w-64 bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 pointer-events-auto flex flex-col gap-6 shadow-2xl z-40"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Timer size={18} className="text-[#e8702a]" />
                      <span className="text-xs font-bold uppercase tracking-widest">{timerMode === 'work' ? t.focus : t.break}</span>
                    </div>
                    <button onClick={() => setIsTimerVisible(false)} className="text-white/40 hover:text-white">
                      <X size={16} />
                    </button>
                  </div>
                  <div className="relative flex items-center justify-center">
                    <svg className="w-40 h-40 transform -rotate-90">
                      <circle
                        cx="80"
                        cy="80"
                        r="70"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-white/10"
                      />
                      <motion.circle
                        cx="80"
                        cy="80"
                        r="70"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray="440"
                        animate={{ strokeDashoffset: 440 * (timerTime / initialTime) }}
                        transition={{ duration: 1, ease: "linear" }}
                        className="text-[#e8702a]"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-4xl font-light tracking-tighter tabular-nums">{formatTime(timerTime)}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-4">
                    <button 
                      onClick={resetTimer}
                      className="w-10 h-10 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 transition-all"
                    >
                      <RotateCcw size={18} />
                    </button>
                    <button 
                      onClick={toggleTimer}
                      className="w-14 h-14 rounded-full bg-[#e8702a] flex items-center justify-center hover:scale-110 transition-all shadow-lg shadow-[#e8702a]/20"
                    >
                      {timerActive ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" className="ml-1" />}
                    </button>
                    <div className="w-10 h-10" /> {/* Spacer */}
                  </div>
                    <button 
                      onClick={() => {
                        setTimerMode('work');
                        setTimerActive(false);
                      }}
                      className={\`flex-1 py-2 rounded-full text-[10px] font-bold uppercase transition-all \${
                        timerMode === 'work' ? 'bg-white text-black' : 'text-white/40 hover:text-white'
                      }\`}
                    >
                    </button>
                    <button 
                      onClick={() => {
                        setTimerMode('break');
                        setTimerActive(false);
                      }}
                      className={\`flex-1 py-2 rounded-full text-[10px] font-bold uppercase transition-all \${
                        timerMode === 'break' ? 'bg-white text-black' : 'text-white/40 hover:text-white'
                      }\`}
                    >
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>`;

const replacement = `            {/* Pomodoro Overlay */}
            <AnimatePresence>
              {isTimerVisible && (
                <motion.div
                  initial={{ opacity: 0, y: -20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  className="absolute left-6 top-6 w-64 bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 pointer-events-auto flex flex-col gap-6 shadow-2xl z-40"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Timer size={18} className="text-[#e8702a]" />
                      <span className="text-xs font-bold uppercase tracking-widest">{timerMode === 'work' ? t.focus : t.break}</span>
                    </div>
                    <button onClick={() => setIsTimerVisible(false)} className="text-white/40 hover:text-white">
                      <X size={16} />
                    </button>
                  </div>
                  <div className="relative flex items-center justify-center">
                    <svg className="w-40 h-40 transform -rotate-90">
                      <circle
                        cx="80"
                        cy="80"
                        r="70"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-white/10"
                      />
                      <motion.circle
                        cx="80"
                        cy="80"
                        r="70"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray="440"
                        animate={{ strokeDashoffset: 440 * (timerTime / initialTime) }}
                        transition={{ duration: 1, ease: "linear" }}
                        className="text-[#e8702a]"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-4xl font-light tracking-tighter tabular-nums">{formatTime(timerTime)}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-4">
                    <button 
                      onClick={resetTimer}
                      className="w-10 h-10 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 transition-all"
                    >
                      <RotateCcw size={18} />
                    </button>
                    <button 
                      onClick={toggleTimer}
                      className="w-14 h-14 rounded-full bg-[#e8702a] flex items-center justify-center hover:scale-110 transition-all shadow-lg shadow-[#e8702a]/20"
                    >
                      {timerActive ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" className="ml-1" />}
                    </button>
                    <div className="w-10 h-10" />
                  </div>
                  <div className="flex bg-white/10 rounded-full p-1 mt-2">
                    <button 
                      onClick={() => {
                        setTimerMode('work');
                        setTimerActive(false);
                      }}
                      className={\`flex-1 py-2 rounded-full text-[10px] font-bold uppercase transition-all \${
                        timerMode === 'work' ? 'bg-white text-black' : 'text-white/40 hover:text-white'
                      }\`}
                    >
                      Work
                    </button>
                    <button 
                      onClick={() => {
                        setTimerMode('break');
                        setTimerActive(false);
                      }}
                      className={\`flex-1 py-2 rounded-full text-[10px] font-bold uppercase transition-all \${
                        timerMode === 'break' ? 'bg-white text-black' : 'text-white/40 hover:text-white'
                      }\`}
                    >
                      Break
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>`;

// using sed for safety since the exact target string might slightly vary
code = code.replace(/\{\/\* Pomodoro Overlay \*\/\}[\s\S]*?<\/AnimatePresence>/m, replacement);
fs.writeFileSync('src/components/StudyRoom.tsx', code);
