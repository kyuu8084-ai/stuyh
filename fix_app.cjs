const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Import Resources
if (!content.includes("import Resources")) {
  content = content.replace("import Dashboard from './components/Dashboard';", "import Dashboard from './components/Dashboard';\nimport Resources from './components/Resources';");
}

// Update state type
content = content.replace(/useState<'landing' \| 'community' \| 'dashboard'>/, "useState<'landing' | 'community' | 'dashboard' | 'resources'>");

// Update currentView mapping for mobile nav
content = content.replace(/} else if \(link === t\.nav\[1\]\) {\n\s*setCurrentView\('dashboard'\);/, "} else if (link === t.nav[1]) {\n                    setCurrentView('resources');");

// Update rendering section
content = content.replace(/return <Dashboard onBack=\{\(\) => setCurrentView\('landing'\)\} language=\{language\} \/>;/, 
  "return <Dashboard onBack={() => setCurrentView('landing')} language={language} />;\n  }\n  if (currentView === 'resources') {\n    return <Resources onBack={() => setCurrentView('landing')} language={language} />;"
);

// We also need to update the desktop nav in App.tsx (if it exists) to navigate correctly
// The desktop nav seems to be:
// {t.nav.map((link) => ( ... onClick={() => ... } ))} Let's check how desktop nav is rendered in App.tsx

fs.writeFileSync('src/App.tsx', content);
