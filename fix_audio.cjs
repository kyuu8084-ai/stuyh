const fs = require('fs');

let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

code = code.replace(
  /const AMBIENT_SOUNDS = \[\s*\{ id: 'none'.*?\}\s*\];/s,
  `const AMBIENT_SOUNDS = [
  { id: 'none', name: { en: 'None', vi: 'Không' }, icon: VolumeX, url: null },
  { id: 'forest', name: { en: 'Forest', vi: 'Rừng' }, icon: TreePine, url: 'https://actions.google.com/sounds/v1/ambiences/outdoor_summer_ambience.ogg' },
  { id: 'rain', name: { en: 'Rain', vi: 'Mưa' }, icon: CloudRain, url: 'https://actions.google.com/sounds/v1/weather/rain_heavy_loud.ogg' },
  { id: 'cafe', name: { en: 'Cafe', vi: 'Cà phê' }, icon: Coffee, url: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg' },
  { id: 'lofi', name: { en: 'Lofi', vi: 'Thư giãn' }, icon: Wind, url: 'https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3' },
];`
);

fs.writeFileSync('src/components/StudyRoom.tsx', code);
