const fs = require('fs');

let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const target = `              </motion.div>\n            ))}\n          </div>\n        </div>\n        {/* Unified Sidebar */}`;
const replacement = `              </motion.div>\n            ))}\n          </motion.div>\n        </div>\n        {/* Unified Sidebar */}`;

code = code.split('            ))}\n          </div>\n        </div>\n\n        {/* Unified Sidebar */}').join('            ))}\n          </motion.div>\n        </div>\n\n        {/* Unified Sidebar */}');

fs.writeFileSync('src/components/StudyRoom.tsx', code);
