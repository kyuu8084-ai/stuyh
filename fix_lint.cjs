const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

// Fix saveNotes
code = code.replace(/const saveNotes = \(\) => \{ socketRef\.current\.emit\('update-notes', \{ roomId, notes \}\); \};/,
  "const saveNotes = (newNotes: string) => { socketRef.current.emit('update-notes', { roomId, notes: newNotes }); };"
);

// Fix ChatMessage
code = code.replace(/interface ChatMessage \{ id: string; senderId: string; senderName: string; text: string; timestamp: Date; \}/,
  "interface ChatMessage { id: string; senderId: string; senderName: string; text: string; timestamp: number; }"
);

// Fix missing id in receive-message
code = code.replace(/setMessages\(prev => \[\.\.\.prev, \{[\s\S]*?senderId: payload\.senderId,[\s\S]*?\}\]\);/, 
  "setMessages(prev => [...prev, {\n        id: Math.random().toString(36).substring(7),\n        senderId: payload.senderId,\n        senderName: payload.senderName,\n        text: payload.message,\n        timestamp: Date.now()\n      }]);"
);

// Fix missing id in send-message
code = code.replace(/setMessages\(prev => \[\.\.\.prev, \{[\s\S]*?senderId: socketRef\.current\.id,[\s\S]*?\}\]\);/, 
  "setMessages(prev => [...prev, {\n      id: Math.random().toString(36).substring(7),\n      senderId: socketRef.current.id,\n      senderName: senderName,\n      text: inputText,\n      timestamp: Date.now()\n    }]);"
);

// Fix useRef line 186
code = code.replace(/const rafRef = useRef<number>\(\);/, "const rafRef = useRef<number>(0);");


fs.writeFileSync('src/components/StudyRoom.tsx', code);
console.log('Fixed lint issues');
