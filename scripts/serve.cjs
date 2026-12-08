// Serve the three sites on this machine: the street on port 8765, the palace on 8766 and the moor on 8767, each with its
// own server process, as separate sites would be. Anything after `npm run serve --` goes to both servers, for example `--host 0.0.0.0`
// to let a phone on the same network in. Ctrl-C stops them all.
const { spawn } = require('child_process');
const path = require('path');
const REPO = path.resolve(__dirname, '..');
const SITES = [['amagasa', 8765], ['palazzo', 8766], ['hainmoor', 8767]];
const extra = process.argv.slice(2);

const children = SITES.map(([scene, port]) => {
  const child = spawn('uv', ['run', '--project', 'server', 'wwwad-server', '--place', `scenes/${scene}/place.json`, '--page', `scenes/${scene}/dist/index.html`, '--port', String(port), ...extra], { cwd: REPO, stdio: 'inherit' });
  child.on('exit', (code) => { if (!stopping) { console.error(`the ${scene} server stopped (code ${code}); stopping the others`); stop(code || 1); } });
  return child;
});
let stopping = false;
function stop(code) { stopping = true; for (const child of children) if (child.exitCode === null) child.kill('SIGTERM'); process.exitCode = code; }
process.on('SIGINT', () => stop(0)); process.on('SIGTERM', () => stop(0));
