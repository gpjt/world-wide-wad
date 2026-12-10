// Where the portals lead is written into each page when it is built (scripts/sites.mjs). Run with: node --test test/sites.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { readSites, sitesConstant } from '../scripts/sites.mjs';

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const write = (value) => { const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'wwwad-sites-')), 'sites.json'); fs.writeFileSync(f, typeof value === 'string' ? value : JSON.stringify(value)); return f; };

test('by default the sites are three ports of one machine', () => {
  assert.deepEqual(readSites('sites.json'), { amagasa: ':8765/', palazzo: ':8766/', hainmoor: ':8767/' });
});

test('the deployed sites have https addresses of their own', () => {
  const sites = readSites('deploy/sites.json');
  for (const address of Object.values(sites)) assert.match(address, /^https:\/\/[a-z0-9.-]+\/$/);
  assert.equal(new Set(Object.values(sites)).size, 3, 'three different sites');
});

test('a sites file with something wrong in it stops the build', () => {
  const good = { amagasa: 'https://a.example/', palazzo: 'https://p.example/', hainmoor: 'https://h.example/' };
  assert.deepEqual(readSites(write(good)), good);
  for (const bad of [{ ...good, palazzo: undefined }, { ...good, amagasa: 'http://a.example/' }, { ...good, amagasa: 'https://a.example' }, { ...good, hainmoor: 'javascript:alert(1)' },
    { ...good, hainmoor: 'https://h.example/"; alert(1); "' }, { ...good, palazzo: 8766 }, 'not json', null]) assert.throws(() => readSites(write(bad)), /sites/, JSON.stringify(bad));
});

test('only the three known sites reach the page', () => {
  const line = sitesConstant(write({ amagasa: ':1/', palazzo: ':2/', hainmoor: ':3/', extra: '</script>' }));
  assert.equal(line.includes('extra'), false);
  assert.match(line, /^const WWWAD_SITES = \{"amagasa":":1\/","palazzo":":2\/","hainmoor":":3\/"\};/);
});

test('a page built for deployment links its portals to the deployed sites, and the default build to the ports', () => {
  // The build writes into scenes/<name>/dist, which other tests use: so build one scene for deployment, look, and put the default back.
  const build = (env) => execFileSync('node', ['scenes/hainmoor/build.mjs'], { cwd: REPO, env: { ...process.env, ...env } });
  const page = () => fs.readFileSync(path.join(REPO, 'scenes/hainmoor/dist/index.html'), 'utf8');
  try {
    build({ WWWAD_SITES: 'deploy/sites.json' });
    assert.ok(page().includes('const WWWAD_SITES = {"amagasa":"https://amagasa.gilesthomas.com/","palazzo":"https://palazzo.gilesthomas.com/","hainmoor":"https://hainmoor.gilesthomas.com/"};'));
  } finally { build({ WWWAD_SITES: '' }); }
  assert.ok(page().includes('const WWWAD_SITES = {"amagasa":":8765/","palazzo":":8766/","hainmoor":":8767/"};'));
});
