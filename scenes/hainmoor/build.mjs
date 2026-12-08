// Assemble the single-file page: src/*.js in name order, inlined into src/page.html.
import fs from 'node:fs';
import path from 'node:path';
const root = path.dirname(new URL(import.meta.url).pathname);
const parts = fs.readdirSync(path.join(root, 'src')).filter((f) => f.endsWith('.js')).sort();
const client = ['wwwad.js', 'wwwad-chat.js', 'wwwad-visitors.js', 'wwwad-links.js'].map((f) => fs.readFileSync(path.join(root, '..', '..', 'client', f), 'utf8')).join('\n');     // the shared client, chat box and portal links
// The views through the two portals: small pictures of the other scenes, carried in the page. They are the same pictures the
// street and the palace show of each other, copied from scenes/amagasa/src/portal-palazzo.jpg and scenes/palazzo/src/portal-amagasa.jpg;
// the build scripts beside those files say how each is rendered from its scene. After remaking one there, copy it here again.
const data = (f) => `'data:image/jpeg;base64,${fs.readFileSync(path.join(root, 'src', f)).toString('base64')}'`;
const picture = `const PICTURE_PALAZZO = ${data('portal-palazzo.jpg')};\nconst PICTURE_AMAGASA = ${data('portal-amagasa.jpg')};`;
const code = client + '\n' + picture + '\n' + parts.map((f) => fs.readFileSync(path.join(root, 'src', f), 'utf8')).join('\n');
const page = fs.readFileSync(path.join(root, 'src', 'page.html'), 'utf8');
if (!page.includes('/*__CODE__*/')) throw new Error('placeholder missing');
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'app.mjs'), code);                 // for `node --check`
fs.writeFileSync(path.join(root, 'dist', 'index.html'), page.replace('/*__CODE__*/', () => code));
console.log(`built dist/index.html from ${parts.length} parts and the client, ${(code.length / 1024).toFixed(1)} KB of script`);
