import fs from 'node:fs';
const apiUrl = (process.env.API_URL || 'http://localhost:3000').replace(/\/$/, '');
const tpl = fs.readFileSync('vercel.template.json', 'utf8').replaceAll('API_URL_PLACEHOLDER', apiUrl);
fs.writeFileSync('vercel.json', tpl);
console.log('[app] vercel.json rendered with API_URL=', apiUrl);
