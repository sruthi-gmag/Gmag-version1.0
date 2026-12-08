// Builds ONE html file from allure-results that opens by double-click, no install needed.
// Trace zips (huge, and they contain login details) are left out of the file.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const results = 'allure-results';
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'allure-client-'));
const out = 'allure-report-single';

fs.cpSync(results, temp, { recursive: true });

const strip = (o) => {
  if (Array.isArray(o)) return o.forEach(strip);
  if (o && typeof o === 'object') {
    if (Array.isArray(o.attachments)) {
      o.attachments = o.attachments.filter((a) => !String(a.source || '').endsWith('.zip'));
    }
    Object.values(o).forEach(strip);
  }
};

for (const f of fs.readdirSync(temp)) {
  const file = path.join(temp, f);
  if (f.endsWith('.zip')) fs.rmSync(file);
  else if (f.endsWith('-result.json')) {
    const json = JSON.parse(fs.readFileSync(file, 'utf8'));
    strip(json);
    fs.writeFileSync(file, JSON.stringify(json));
  }
}

const cmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
execFileSync(cmd, ['allure', 'generate', temp, '--single-file', '--clean', '-o', out], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
fs.rmSync(temp, { recursive: true, force: true });

const size = (fs.statSync(path.join(out, 'index.html')).size / 1048576).toFixed(1);
console.log(`Share this file: ${path.resolve(out, 'index.html')} (${size} MB)`);
