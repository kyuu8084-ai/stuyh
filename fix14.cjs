const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');
code = code.replace(/const \[participantCount, setParticipantCount\] = useState\(1\);\n/g, '');
code = code.replace(/setParticipantCount\(prev => prev \+ 1\);\n/g, '');
code = code.replace(/setParticipantCount\(prev => prev - 1\);\n/g, '');
fs.writeFileSync('src/components/StudyRoom.tsx', code);
