const fs = require('fs');
let content = fs.readFileSync('src/components/Resources.tsx', 'utf8');

// Replace imports
content = content.replace("import RealClock from './study-tools/RealClock';", "import DraggableClockWidget from './study-tools/DraggableClockWidget';");
content = content.replace("import CustomTimer from './study-tools/CustomTimer';\n", "");

const oldSection = `{/* Right: Clock & Timer */}
          <div className={\`flex-[1] w-full grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-4 lg:gap-6 \${isVisible ? 'animate-reveal-right' : ''}\`}>
            <RealClock language={language} />
            <CustomTimer language={language} />
          </div>`;

const newSection = `{/* Right: Draggable Clock Widget */}
          <div className={\`flex-[1] w-full flex justify-center lg:justify-end items-start \${isVisible ? 'animate-reveal-right' : ''}\`}>
            <DraggableClockWidget language={language} />
          </div>`;

if (content.includes('{/* Right: Clock & Timer */}')) {
  content = content.replace(oldSection, newSection);
}

fs.writeFileSync('src/components/Resources.tsx', content);
