const fs = require('fs');

let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const missingCode = `
const StudyRoom: React.FC<StudyRoomProps> = ({ roomId, onLeave, onJoinRoom, language }) => {
  const [peers, setPeers] = useState<PeerState[]>([]);
  const [userStream, setUserStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [activeSpeakerId, setActiveSpeakerId] = useState<string | null>(null);
  const [maximizedPeerId, setMaximizedPeerId] = useState<string | 'local' | null>(null);
  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  
  const [activeAmbience, setActiveAmbience] = useState('none');
  const [ambienceVolume, setAmbienceVolume] = useState(0.3);
  const [roomLight, setRoomLight] = useState(0.4);
  const [isAmbienceMenuOpen, setIsAmbienceMenuOpen] = useState(false);
  const [profilePic, setProfilePic] = useState<string | undefined>(undefined);
  const [activeSidebarTab, setActiveSidebarTab] = useState<'chat' | 'goals' | 'notes' | null>(null);
  
  const [timerActive, setTimerActive] = useState(false);
  const [timerMode, setTimerMode] = useState<'work' | 'break'>('work');
  const [time, setTime] = useState(25 * 60);
  const [timerTime, setTimerTime] = useState(25 * 60);
  const [initialTime, setInitialTime] = useState(25 * 60);
  const [isTimerVisible, setIsTimerVisible] = useState(true);
  const [sessionStartTime, setSessionStartTime] = useState<Date>(new Date());
  
  const [reactions, setReactions] = useState<Record<string, { id: string; emoji: string }[]>>({});

  const userVideoRef = useRef<HTMLVideoElement>(null);
  const socketRef = useRef<any>(null);
  const peerManagerRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>();
  const audioAnalyzers = useRef<Map<string, { analyzer: AnalyserNode, dataArray: Uint8Array }>>(new Map());

  // Handle translation
  const t = TRANSLATIONS[language];

  // Voice activity detection
  const setupAudioAnalysis = (stream: MediaStream, peerId: string) => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioContext.createMediaStreamSource(stream);
      const analyzer = audioContext.createAnalyser();
      analyzer.fftSize = 256;
      source.connect(analyzer);
      const dataArray = new Uint8Array(analyzer.frequencyBinCount);
      audioAnalyzers.current.set(peerId, { analyzer, dataArray });
    } catch (err) {
      console.warn("Failed to setup audio analysis for", peerId, err);
    }
  };

  const checkAudioLevels = useCallback(() => {
    let maxLevel = 0;
    let currentSpeaker = null;

    audioAnalyzers.current.forEach(({ analyzer, dataArray }, peerId) => {
      analyzer.getByteFrequencyData(dataArray);
      const sum = dataArray.reduce((a, b) => a + b, 0);
      const average = sum / dataArray.length;
      if (average > maxLevel && average > 30) {
        maxLevel = average;
        currentSpeaker = peerId;
      }
    });

    setActiveSpeakerId(currentSpeaker);
    rafRef.current = requestAnimationFrame(checkAudioLevels);
  }, []);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(checkAudioLevels);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [checkAudioLevels]);

  // Main initialization
  useEffect(() => {
    if (!roomId) return;
    
    // Load local profile pic
    const savedPic = localStorage.getItem(\`profilePic_\${auth.currentUser?.uid || 'anon'}\`);
    if (savedPic) setProfilePic(savedPic);

    socketRef.current = io(window.location.origin);
    const userName = auth.currentUser?.displayName || "Student";
    
    const initPeerManager = (stream?: MediaStream) => {
      const manager = new PeerManager(socketRef.current!, roomId, userName, stream);
      peerManagerRef.current = manager;

      manager.onStream((peerId, peerStream, pName) => {
        setupAudioAnalysis(peerStream, peerId);
        setPeers(prev => {
          if (prev.find(p => p.peerId === peerId)) {
            return prev.map(p => p.peerId === peerId ? { ...p, stream: peerStream, userName: pName || p.userName } : p);
          }
          return [...prev, { peerId, stream: peerStream, userName: pName }];
`;

const splitted = code.split('];\n        });\n      });');
if(splitted.length === 2) {
  code = splitted[0] + '];\n' + missingCode + '\n        });\n      });' + splitted[1];
  fs.writeFileSync('src/components/StudyRoom.tsx', code);
  console.log("Replaced successfully!");
} else {
  console.log("Could not find match.");
}
