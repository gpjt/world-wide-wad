// Serve the two sites on this machine: the street on port 8765 and the palace on 8766, each with its
// own server process, as separate sites would be. (Hainmoor, on 8767, and Nerathis, on 8768, are served from their own
// repositories by the same command there.) Anything after `npm run serve --` goes to both servers, for example `--host 0.0.0.0`
// to let a phone on the same network in. Ctrl-C stops them all.
//
// Sign-in: the servers read their Google keys from the environment (docs/SIGN-IN-SETUP.md). If the file ~/.config/wwwad/dev.env exists
// (or the one named by WWWAD_ENV_FILE), its NAME=value lines are added to the environment first; anything already set wins.
// With no keys the sites still run, and every visitor is a watcher.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const REPO = path.resolve(__dirname, '..');
const SITES = [['amagasa', 8765], ['palazzo', 8766]];
const extra = process.argv.slice(2);

const env = Object.assign({}, process.env), envFile = process.env.WWWAD_ENV_FILE || path.join(os.homedir(), '.config', 'wwwad', 'dev.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
    const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);       // NAME=value; blank lines and # comments do not match
    if (m && env[m[1]] === undefined) env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
  console.log('sign-in settings read from ' + envFile);
}

const children = SITES.map(([scene, port]) => {
  const child = spawn('uv', ['run', '--project', 'server', 'wwwad-server', '--place', `scenes/${scene}/place.json`, '--page', `scenes/${scene}/dist/index.html`, '--port', String(port), ...extra], { cwd: REPO, stdio: 'inherit', env });
  child.on('exit', (code) => { if (!stopping) { console.error(`the ${scene} server stopped (code ${code}); stopping the others`); stop(code || 1); } });
  return child;
});
let stopping = false;
function stop(code) { stopping = true; for (const child of children) if (child.exitCode === null) child.kill('SIGTERM'); process.exitCode = code; }
process.on('SIGINT', () => stop(0)); process.on('SIGTERM', () => stop(0));
