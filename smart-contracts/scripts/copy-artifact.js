const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', 'artifacts', 'contracts', 'CivicSphereDAO.sol', 'CivicSphereDAO.json');
const destDir = path.join(__dirname, '..', '..', 'civicsphere-frontend', 'public', 'dao');
const dest = path.join(destDir, 'CivicSphereDAO.json');

if (!fs.existsSync(src)) {
  console.error('Artifact not found. Run "npm run compile" first.');
  process.exit(1);
}
fs.mkdirSync(destDir, { recursive: true });
fs.copyFileSync(src, dest);
console.log('Copied artifact to', dest);
