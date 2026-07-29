const fs = require('fs');

let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

code = code.replace(/className="font-playfair italic text-xl"/g, 'className="italic text-xl" style={{ fontFamily: "\'Source Serif 4\', serif" }}');

fs.writeFileSync('src/components/StudyRoom.tsx', code);
