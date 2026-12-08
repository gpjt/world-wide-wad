// End-to-end test of the portals between the street, the palace and the moor: three real servers on three ports, as three
// sites, and one browser that walks from one to another through every portal there is. Also what each site does with the link that brought a visitor to it.
// Run with: node test/portal.cjs
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const { startServer, REPO } = require('./server.cjs');

const THREE_DIR = path.resolve(path.dirname(require.resolve('three')), '..'), CDN = 'https://cdn.jsdelivr.net/npm/three@0.185.1/';
const HOSTILE_NAME = '<img src=x onerror="window.__xss=1">';

const fails = [];
const check = (name, ok, detail) => { console.log(ok ? '  ok  ' : '  FAIL', name, ok ? '' : JSON.stringify(detail === undefined ? '' : detail)); if (!ok) fails.push(name); };
const near = (a, b, tol) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= tol;

(async () => {
  const street = await startServer({ place: 'scenes/amagasa/place.json', page: 'scenes/amagasa/dist/index.html' });
  // An arrival steps up to a metre aside when a server answers, so that people do not stand inside each other: hence "within 1.3 m" below.
  const palace = await startServer({ place: 'scenes/palazzo/place.json', page: 'scenes/palazzo/dist/index.html' });
  const moor = await startServer({ place: 'scenes/hainmoor/place.json', page: 'scenes/hainmoor/dist/index.html' });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, headless: true, args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 900, height: 520 } })).newPage(), errs = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') { const t = m.text(); if (!/GPU stall|ERR_FAILED|Failed to load resource|WebSocket connection to/.test(t)) errs.push(m.type() + ': ' + t); } });
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  await page.route('**/*', (route) => { const url = route.request().url();
    if (url.startsWith(CDN)) return route.fulfill({ path: path.join(THREE_DIR, url.slice(CDN.length)), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } });
    if (process.env.NO_FONTS && /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(url)) return route.abort();
    return route.continue(); });
  // Each site's portals are told which ports the others are on for this run; in the built pages they are 8765, 8766 and 8767.
  await page.addInitScript(([toStreet, toPalace, toMoor]) => {
    const amagasa = ':' + toStreet + '/', palazzo = ':' + toPalace + '/', hainmoor = ':' + toMoor + '/';
    window.__SCENE_TEST__ = { manual: false, q: { reflection: 256 }, portals: true, portalHref: { palazzo, hainmoor } };
    window.__PALAZZO_TEST__ = { manual: false, portals: true, portalHref: { amagasa, hainmoor } };
    window.__HAINMOOR_TEST__ = { manual: false, portals: true, portalHref: { amagasa, lariano: palazzo } };
  }, [street.port, palace.port, moor.port]);
  const ready = () => page.waitForFunction('window.__ready === true', null, { timeout: 120000 });
  const until = (js, ms = 20000) => page.waitForFunction(js, null, { timeout: ms }).then(() => true, () => false);
  const where = () => page.evaluate(() => ({ mode: document.body.dataset.mode, me: [+__dbg.P.x.toFixed(2), +__dbg.P.z.toFixed(2)], y: +__dbg.P.gy.toFixed(2), hash: location.hash, port: location.port, faded: document.getElementById('fade').classList.contains('on') }));
  const fresh = async (url) => { await page.goto('about:blank'); await page.goto(url); await ready(); };       // a change of fragment alone does not reload a page

  // --- the palace's place file ---
  await fresh(palace.http);
  const arrivals = JSON.parse(fs.readFileSync(path.join(REPO, 'scenes/palazzo/place.json'), 'utf8')).arrivals;
  const places = await page.evaluate(() => __dbg.PLACES.map((p, i) => { __dbg.view({ place: i }); return { name: p[0], x: p[1], z: p[2], y: +__dbg.P.gy.toFixed(2), yaw: p[3] }; }));
  check("the palace's place.json lists the same arrival points as its Places menu", arrivals.length === places.length && arrivals.every((a, i) => a.name === places[i].name && a.p[0] === places[i].x && a.p[2] === places[i].z && Math.abs(a.p[1] - places[i].y) < 0.05 && a.yaw === places[i].yaw), { arrivals, places });

  // --- walking from the street to the palace ---
  await fresh(street.http);
  check('the street offers a name box', await until('!document.getElementById("who").hidden'));
  await page.fill('#name', 'Ada'); await page.click('#swatches button:nth-child(2)');
  await page.click('#enter'); await until('document.body.dataset.mode === "walk"');
  await page.evaluate(() => __dbg.view({ place: __dbg.PLACES.findIndex((p) => p[0] === 'Catwalk'), yaw: 180, pitch: 0 })); await page.waitForTimeout(600);
  check('far from the gate, nothing says where it leads', await page.evaluate(() => !document.getElementById('door').classList.contains('on')));
  await page.evaluate(() => document.getElementById('view').focus());
  await page.keyboard.down('KeyW');
  check('coming up to the gate, the page says where it leads', await until('document.getElementById("door").classList.contains("on")', 30000));
  const sign = await page.evaluate(() => document.getElementById('door').textContent);
  check('and names the site, as a browser shows a link', sign === 'To the Palazzo · 127.0.0.1:' + palace.port, sign);
  await page.screenshot({ path: path.join(REPO, 'scenes/amagasa/shots/portal_approach.jpg'), type: 'jpeg', quality: 88 });
  const arrived = await page.waitForURL((url) => url.port === String(palace.port), { timeout: 60000 }).then(() => true, () => false);
  await page.keyboard.up('KeyW');
  check('walking into the gate takes the browser to the palace', arrived, page.url());
  if (arrived) {
    await ready(); await page.waitForTimeout(800);
    const p = await where();
    check('arriving through a portal skips the title card', p.mode === 'walk', p);
    check('just outside the door that leads back, facing away from it', near(p.me, [0, 18.5], 1.3) && Math.abs(p.y - 1.4) < 0.1 && await page.evaluate(() => Math.abs(Math.cos(__dbg.P.yaw) + 1) < 0.01), p);
    check('the address keeps the spot and nothing of who walked in', p.hash === '#arrive=amagasa-door', p);
    await until('__dbg.net.present');
    const kept = await page.evaluate(() => [__dbg.net.name, __dbg.net.colour]);
    check('and is present there under the same name and colour', kept[0] === 'Ada' && kept[1] === '#ff2e88', kept);
    await page.screenshot({ path: path.join(REPO, 'scenes/palazzo/shots/portal_arrived.jpg'), type: 'jpeg', quality: 88 });
    await page.goBack(); await ready(); await page.waitForTimeout(800);
    const back = await where();
    check('the Back button returns to the street, and it is usable', back.port === String(street.port) && !back.faded && (back.mode === 'intro' || back.mode === 'walk'), back);
  }

  // --- and walking back, through the archway under the palace's stairs ---
  await fresh(palace.http + '#from=somewhere.example&name=Ada&colour=%23ff2e88');
  await until('document.body.dataset.mode === "walk"');
  await page.evaluate(() => __dbg.view({ walk: [0.4, 24], yaw: 0, pitch: 0 })); await page.waitForTimeout(600);
  check('far from the archway, nothing says where it leads', await page.evaluate(() => !document.getElementById('door').classList.contains('on')));
  await page.evaluate(() => document.getElementById('view').focus());
  await page.keyboard.down('KeyW');
  check('coming up to the archway, the page says where it leads', await until('document.getElementById("door").classList.contains("on")', 30000));
  const sign2 = await page.evaluate(() => document.getElementById('door').textContent);
  check('and names the site', sign2 === 'To Amagasa Street \u00b7 127.0.0.1:' + street.port, sign2);
  await page.screenshot({ path: path.join(REPO, 'scenes/palazzo/shots/portal_approach.jpg'), type: 'jpeg', quality: 88 });
  await page.waitForFunction(() => __dbg.P.z < 17, null, { timeout: 30000 }).catch(() => {});
  await page.keyboard.up('KeyW'); await page.waitForTimeout(700);                 // stand still for the picture, so the page does not change under it
  await page.screenshot({ path: path.join(REPO, 'scenes/palazzo/shots/portal_door.jpg'), type: 'jpeg', quality: 88 });
  await page.keyboard.down('KeyW');
  const home = await page.waitForURL((url) => url.port === String(street.port), { timeout: 60000 }).then(() => true, () => false);
  await page.keyboard.up('KeyW');
  check('walking into the archway takes the browser to the street', home, page.url());
  if (home) {
    await ready(); await until('document.body.dataset.mode === "walk" && __dbg.net.present');
    const s = await where(), me = await page.evaluate(() => ({ name: __dbg.net.name, colour: __dbg.net.colour }));
    check('arriving on the catwalk, by the gate, already walking', s.mode === 'walk' && near(s.me, [-3.6, 62.5], 1.3) && Math.abs(s.y - 4.4) < 0.1 && s.hash === '#arrive=catwalk', s);
    check('under the same name and colour as before', me.name === 'Ada' && me.colour === '#ff2e88', me);
    await page.screenshot({ path: path.join(REPO, 'scenes/amagasa/shots/portal_back.jpg'), type: 'jpeg', quality: 88 });
  }

  // --- the four portals to and from the moor ---
  // Each time: arrive at a site as someone who walked in from elsewhere, stand a few metres short of the portal facing it, and walk.
  const hop = async (what, from, start, sign, to, slug, at, y) => {
    await fresh(from.http + '#from=somewhere.example&name=Ada&colour=%23ff2e88');
    await until('document.body.dataset.mode === "walk" && __dbg.net.present');
    await page.evaluate((s) => __dbg.view(s), start); await page.evaluate(() => document.getElementById('view').focus());
    await page.keyboard.down('KeyW');
    const named = await until('document.getElementById("door").classList.contains("on")', 30000), text = await page.evaluate(() => document.getElementById('door').textContent);
    check(what + ': coming up to it, the page names the site', named && text === sign + ' \u00b7 127.0.0.1:' + to.port, text);
    const went = await page.waitForURL((url) => url.port === String(to.port), { timeout: 60000 }).then(() => true, () => false);
    await page.keyboard.up('KeyW');
    check(what + ': walking in takes the browser there', went, page.url());
    if (!went) return;
    await ready(); await until('document.body.dataset.mode === "walk" && __dbg.net.present');
    const s = await where(), me = await page.evaluate(() => ({ name: __dbg.net.name, colour: __dbg.net.colour }));
    check(what + ': arriving just outside the portal that leads back, already walking', s.mode === 'walk' && near(s.me, at, 1.3) && Math.abs(s.y - y) < 0.15 && s.hash === '#arrive=' + slug, s);
    check(what + ': under the same name and colour', me.name === 'Ada' && me.colour === '#ff2e88', me);
    await page.waitForTimeout(500); await page.screenshot({ path: path.join(REPO, 'scenes', to === moor ? 'hainmoor' : to === palace ? 'palazzo' : 'amagasa', 'shots', 'portal_from_' + what.replace(/\W+/g, '_') + '.jpg'), type: 'jpeg', quality: 88 });
  };
  await hop('street to moor', street, { walk: [25.5, -38.7], yaw: 270 }, 'To Hainmoor', moor, 'barrow-chamber', [56.2, -18], 3.01);
  await hop('moor to street', moor, { walk: [55.4, -18], yaw: 270, under: 4 }, 'To Amagasa Street', street, 'hainmoor-gate', [27.6, -38.7], 0);
  await hop('palace to moor', palace, { walk: [28.3, 51.3], yaw: 180 }, 'To Hainmoor', moor, 'lariano-gate', [0, -3.7], 5.38);
  await hop('moor to palace', moor, { walk: [0, -2.6], yaw: 0 }, 'To Palazzo Lariano', palace, 'hainmoor-door', [28.3, 52.7], 1.85);

  // --- what a site does with the link that brought the visitor ---
  await fresh(palace.http + '#arrive=quay');
  let p = await where();
  check('a link that only names a spot still shows the title card', p.mode === 'intro', p);
  await page.click('#enter'); await until('document.body.dataset.mode === "walk"'); p = await where();
  check('and Enter then goes to that spot', near(p.me, [-1.5, 46.8], 1.3) && p.hash === '#arrive=quay', p);
  await fresh(palace.http + '#arrive=the-moon');
  await page.click('#enter'); await until('document.body.dataset.mode === "walk"'); p = await where();
  check('an unknown spot falls back to the default', near(p.me, [0, 3.5], 1.3), p);

  await fresh(street.http + '#arrive=catwalk&from=evil.example&name=' + encodeURIComponent(HOSTILE_NAME) + '&colour=' + encodeURIComponent('red;background:url(//evil.example)'));
  await until('document.body.dataset.mode === "walk" && __dbg.net.present'); p = await where();
  check('the street, reached through a portal link, starts walking at the named spot', p.mode === 'walk' && near(p.me, [-3.6, 62.5], 1.3) && Math.abs(p.y - 4.4) < 0.1, p);
  const who = await page.evaluate(() => ({ name: __dbg.net.name, colour: __dbg.net.colour, xss: window.__xss, made: document.querySelectorAll('img[src="x"]').length, hash: location.hash }));
  check('a hostile name in the link is kept as text, cut to 24 characters, and nothing in it runs', who.name === HOSTILE_NAME.slice(0, 24) && who.xss === undefined && who.made === 0, who);
  check('a colour that is not a colour is ignored', /^#[0-9a-f]{6}$/.test(who.colour), who);
  check('the address is tidied to the spot alone', who.hash === '#arrive=catwalk', who);

  check('no page errors or warnings', errs.length === 0, errs);
  await browser.close(); await street.stop(); await palace.stop(); await moor.stop();
  console.log(fails.length ? fails.length + ' FAILED: ' + fails.join('; ') : 'all checks passed');
  process.exit(fails.length ? 1 : 0);
})().catch((err) => { console.error(err); process.exit(1); });
