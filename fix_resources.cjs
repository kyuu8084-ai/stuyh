const fs = require('fs');
let content = fs.readFileSync('src/components/Resources.tsx', 'utf8');

if (!content.includes('import PomodoroTimer')) {
  content = content.replace("import { Menu, X } from 'lucide-react';", 
`import { Menu, X } from 'lucide-react';
import PomodoroTimer from './study-tools/PomodoroTimer';
import TodoList from './study-tools/TodoList';
import QuickNotes from './study-tools/QuickNotes';`);
}

const oldSection = `{/* Section 2 */}
        <section className="flex flex-col md:flex-row w-full items-start md:items-end gap-8 md:gap-0" aria-label="Hero information">
          <div className="flex-[2] w-full">
            <h2 className={\`font-semibold uppercase text-2xl md:text-4xl tracking-widest text-white/95 drop-shadow-lg \${isVisible ? 'animate-reveal-up' : ''}\`}>
              {language === 'en' ? 'Resources' : 'Tài Nguyên'}<span className="transition-colors duration-500" style={{ color: activeIndex === 0 ? '#F598F2' : '#ffffff' }}>.</span>
            </h2>
          </div>
          <div className="flex-1 w-full md:pl-[24px] lg:pl-[50px] flex flex-col items-start gap-6 lg:gap-8">
            <div className={\`p-6 md:p-8 rounded-3xl bg-black/40 backdrop-blur-xl border border-white/10 shadow-2xl \${isVisible ? 'animate-reveal-right' : ''}\`}>
              <p className="text-sm md:text-base leading-relaxed tracking-wide font-medium text-white drop-shadow">
                {language === 'en' 
                  ? 'Discover the ideal learning space with our collection of music, wallpapers, and focus tools. Enhance productivity and stay inspired every day.'
                  : 'Khám phá không gian học tập lý tưởng với bộ sưu tập âm nhạc, hình nền và công cụ tập trung. Nâng cao năng suất và duy trì cảm hứng mỗi ngày.'}
              </p>
              <button className="btn-hover mt-6 lg:mt-8 overflow-hidden relative border border-white/40 bg-white/5 rounded-full px-8 py-3 lg:px-10 lg:py-4 text-xs font-semibold uppercase tracking-widest transition-colors duration-400">
                {language === 'en' ? 'Explore Now' : 'khám phá ngay'}
              </button>
            </div>
          </div>
        </section>`;

const newSection = `{/* Main Content Area - Tools Grid */}
        <section className="flex flex-col lg:flex-row w-full items-start gap-8 mt-auto z-10" aria-label="Study Tools">
          {/* Left: Titles & Descriptions */}
          <div className="flex-[1] w-full flex flex-col gap-6 lg:gap-8 justify-end">
            <h2 className={\`font-semibold uppercase text-2xl md:text-4xl tracking-widest text-white/95 drop-shadow-lg \${isVisible ? 'animate-reveal-up' : ''}\`}>
              {language === 'en' ? 'Resources' : 'Tài Nguyên'}<span className="transition-colors duration-500" style={{ color: activeIndex === 0 ? '#F598F2' : '#ffffff' }}>.</span>
            </h2>
            <div className={\`p-6 md:p-8 rounded-3xl bg-black/40 backdrop-blur-xl border border-white/10 shadow-2xl \${isVisible ? 'animate-reveal-up delay-80' : ''}\`}>
              <p className="text-sm md:text-base leading-relaxed tracking-wide font-medium text-white/90 drop-shadow">
                {language === 'en' 
                  ? 'Your ideal learning space. Utilize these tools to enhance productivity, maintain focus, and stay inspired.'
                  : 'Không gian học tập lý tưởng. Sử dụng các công cụ này để nâng cao năng suất, duy trì sự tập trung và cảm hứng.'}
              </p>
            </div>
          </div>
          
          {/* Right: Study Tools Grid */}
          <div className={\`flex-[2.5] w-full grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6 \${isVisible ? 'animate-reveal-right' : ''}\`}>
            <PomodoroTimer language={language} />
            <div className="flex flex-col gap-4 lg:gap-6">
              <TodoList language={language} />
              <QuickNotes language={language} />
            </div>
          </div>
        </section>`;

if (content.includes('{/* Section 2 */}')) {
  content = content.replace(oldSection, newSection);
}

fs.writeFileSync('src/components/Resources.tsx', content);
