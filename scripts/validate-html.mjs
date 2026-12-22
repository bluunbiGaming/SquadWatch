import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf8');
const markup = html.replace(/<script\b[\s\S]*?<\/script>/gi, '');
const ids = [...markup.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
const seen = new Set();
const duplicates = [];
for (const id of ids) {
  if (seen.has(id)) duplicates.push(id);
  seen.add(id);
}
if (duplicates.length) {
  console.error('Duplicate HTML IDs:', [...new Set(duplicates)].join(', '));
  process.exitCode = 1;
}
const required = [
  'gameRoot','scene','controls','stickArea','cameraStickArea','action','attack',
  'phoneButton','phonePanel','worldSelector','travelEarthCity',
  'travelMars','travelNeptune','travelWarehouse','startScreen','startGameButton'
];
const missing = required.filter(id => !seen.has(id));
if (missing.length) {
  console.error('Missing required game elements:', missing.join(', '));
  process.exitCode = 1;
}
if (!/<script\s+type=["']module["']\s+src=["']game\.js\?v=[^"']+["']><\/script>/.test(html)) {
  console.error('Main game module script or cache version is missing.');
  process.exitCode = 1;
}
if (!process.exitCode) console.log('HTML smoke checks passed: unique IDs, core game controls, and versioned module script.');
