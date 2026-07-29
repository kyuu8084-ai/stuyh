const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');
html = html.replace(
  /<link href="https:\/\/fonts\.googleapis\.com\/css2\?family=Instrument\+Serif:ital@0;1&display=swap" rel="stylesheet">/,
  `<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&family=Source+Serif+4:ital,wght@1,400&display=swap" rel="stylesheet">`
);

fs.writeFileSync('index.html', html);
