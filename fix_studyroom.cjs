const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

// Add missing interfaces
if (!code.includes('interface ChatMessage {')) {
  code = code.replace('interface StudyRoomProps {', 'interface ChatMessage { id: string; senderId: string; senderName: string; text: string; timestamp: Date; }\ninterface StudyRoomProps {');
}

// Add missing state variables
const missingState = `
  const [goals, setGoals] = useState<any[]>([]);
  const [sharedNotes, setSharedNotes] = useState('');
  const [newGoalText, setNewGoalText] = useState('');
  const [goalInput, setGoalInput] = useState('');
  const [notes, setNotes] = useState('');
  const [inputText, setInputText] = useState('');
  const screenTrackRef = useRef<MediaStreamTrack | null>(null);
  const callsRef = useRef<Map<string, any>>(new Map());
  const [recommendedRooms, setRecommendedRooms] = useState<any[]>([]);
`;

if (!code.includes('const [goals, setGoals]')) {
  code = code.replace(/const \[activeSidebarTab, setActiveSidebarTab\] = useState<'chat' \| 'goals' \| 'notes' \| null>\(null\);/, 
    "const [activeSidebarTab, setActiveSidebarTab] = useState<'chat' | 'goals' | 'notes' | null>(null);\n" + missingState);
}

// Fix saveNotes
if (!code.includes('const saveNotes = ')) {
  code = code.replace(/const toggleTimer = \(\) => setTimerActive\(prev => !prev\);/,
    "const toggleTimer = () => setTimerActive(prev => !prev);\n  const saveNotes = () => { socketRef.current.emit('update-notes', { roomId, notes }); };"
  );
}

// Fix initPeerManager parameter
code = code.replace(/initPeerManager\(\);/g, 'initPeerManager(undefined);');

fs.writeFileSync('src/components/StudyRoom.tsx', code);
console.log('Fixed missing types and state');
