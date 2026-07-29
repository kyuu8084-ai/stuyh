const fs = require('fs');

let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

code = code.replace(
  /              <\/motion\.div>\n            \}\)\}\n          <\/div>\n        <\/div>\n\n        \{\/\* Unified Sidebar \*\/\}/gs,
  `              </motion.div>\n            ))}\n          </motion.div>\n        </div>\n\n        {/* Unified Sidebar */}`
);

fs.writeFileSync('src/components/StudyRoom.tsx', code);
