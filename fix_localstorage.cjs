const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

code = code.replace(/localStorage\.setItem\(\`profilePic_\$\{auth\.currentUser\?\.uid \|\| 'anon'\}\`, base64String\);/, 
  'try { localStorage.setItem(`profilePic_${auth.currentUser?.uid || "anon"}`, base64String); } catch (e) { console.warn("Quota exceeded for profile pic", e); }');

fs.writeFileSync('src/components/StudyRoom.tsx', code);
console.log('Fixed localStorage');
