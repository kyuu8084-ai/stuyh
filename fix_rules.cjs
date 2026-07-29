const fs = require('fs');
let code = fs.readFileSync('firestore.rules', 'utf8');

code = code.replace(/allow read: if isSignedIn\(\) && isOwner\(existing\(\)\.userId\);/, 'allow read: if isSignedIn() && resource.data.userId == request.auth.uid;');

fs.writeFileSync('firestore.rules', code);
console.log('Rules updated');
