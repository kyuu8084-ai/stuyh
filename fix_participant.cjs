const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');
code = code.replace(/setParticipantCount\(users\.length \+ 1\);\n/g, '');
code = code.replace(/setParticipantCount\(prev => Math\.max\(1, prev - 1\)\);\n/g, '');
fs.writeFileSync('src/components/StudyRoom.tsx', code);
