const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const timerFuncs = `
  const toggleTimer = () => setTimerActive(prev => !prev);
  const resetTimer = () => {
    setTimerActive(false);
    setTimerTime(initialTime);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerActive && timerTime > 0) {
      interval = setInterval(() => {
        setTimerTime(prev => prev - 1);
      }, 1000);
    } else if (timerTime === 0) {
      setTimerActive(false);
      // could play a sound here
    }
    return () => clearInterval(interval);
  }, [timerActive, timerTime]);
`;

code = code.replace(/const t = TRANSLATIONS\[language\];/, timerFuncs + '\n  const t = TRANSLATIONS[language];');
fs.writeFileSync('src/components/StudyRoom.tsx', code);
console.log('Timer funcs added');
