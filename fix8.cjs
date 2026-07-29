const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const target = `            {/* User Video/Avatar */}
            <motion.div layout className={\`relative w-full max-h-full aspect-video rounded-xl overflow-hidden bg-black shadow-lg group border transition-all duration-500 \${activeSpeakerId === 'local' ? 'border-[#e8702a] ring-2 ring-[#e8702a]' : 'border-white/10 hover:border-white/30'}\`}
            >
              {isCameraOff && profilePic ? (
                <img src={profilePic} alt="Me" className="w-full h-full object-cover" />
              ) : isCameraOff ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-white/20">
                  <User size={48} />
                </div>
              ) : (
                <video
                  ref={userVideoRef}
                  autoPlay
                  muted
                  playsInline
                />
              )}
                {auth.currentUser?.displayName || "You"}
              </div>

              {/* Maximize Button */}`;

const replacement = `            {/* User Video/Avatar */}
            <motion.div layout className={\`relative w-full max-h-full aspect-video rounded-xl overflow-hidden bg-black shadow-lg group border transition-all duration-500 \${activeSpeakerId === 'local' ? 'border-[#e8702a] ring-2 ring-[#e8702a]' : 'border-white/10 hover:border-white/30'}\`}
            >
              {isCameraOff && profilePic ? (
                <img src={profilePic} alt="Me" className="w-full h-full object-cover" />
              ) : isCameraOff ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-white/20">
                  <User size={48} />
                </div>
              ) : (
                <video
                  ref={userVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover bg-white/5"
                />
              )}
              
              <div className="absolute bottom-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                {auth.currentUser?.displayName || "You"}
                {isMuted && <MicOff size={12} className="text-red-500 ml-1" />}
              </div>

              {/* Maximize Button */}`;

code = code.replace(target, replacement);

const targetPeer = `                  )}
                    {peer.userName || "Student"}
                  </div>

                  {/* Maximize Button for Peer */}`;

const replacementPeer = `                  )}
                  
                  <div className="absolute bottom-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    {peer.userName || "Student"}
                  </div>

                  {/* Maximize Button for Peer */}`;

code = code.replace(targetPeer, replacementPeer);

fs.writeFileSync('src/components/StudyRoom.tsx', code);
