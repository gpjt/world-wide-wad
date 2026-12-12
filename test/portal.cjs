// End-to-end test of the portals between the street, the palace and the moor: three real servers on three ports, as three
// sites, and one browser that walks from one to another through every portal there is. Also what each site does with the link that brought a visitor to it.
// Each site also has a portal to Nerathis, which is in a repository of its own. Here a plain web server stands in for it: these
// checks are this side of those portals (the link each one takes, and where a visitor from Nerathis arrives); Nerathis tests its side.
// Run with: node test/portal.cjs
const path = require('path'), fs = require('fs'), http = require('http');
const { startServer, asUser, REPO } = require('./server.cjs');
const { launch, serveLibrary, watch, checker } = require('./scenes.cjs');

const HOSTILE_NAME = '<img src=x onerror="window.__xss=1">';

const { check, fails } = checker();
const near = (a, b, tol) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= tol;

(async () => {
  const street = await startServer({ place: 'scenes/amagasa/place.json', page: 'scenes/amagasa/dist/index.html' });
  // An arrival steps up to a metre aside when a server answers, so that people do not stand inside each other: hence "within 1.3 m" below.
  const palace = await startServer({ place: 'scenes/palazzo/place.json', page: 'scenes/palazzo/dist/index.html' });
  const moor = await startServer({ place: 'scenes/hainmoor/place.json', page: 'scenes/hainmoor/dist/index.html' });
  const sea = http.createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end('<!DOCTYPE html><title>a stand-in for Nerathis</title>'); });
  await new Promise((r) => sea.listen(0, '127.0.0.1', r)); sea.port = sea.address().port;
  const browser = await launch();
  const context = await browser.newContext({ viewport: { width: 900, height: 520 } }), page = await context.newPage(), errs = [];
  // The visitor is Ada, who has signed in at all three sites before she sets out: each site keeps its own account of who has.
  await asUser(context, 'ada@example.com');
  for (const site of [street, palace, moor]) await context.request.get(site.http + 'auth/google/login');
  watch(page, errs);
  await serveLibrary(page);
  // Each site's portals are told which ports the others are on for this run; in the built pages they are 8765, 8766 and 8767.
  await page.addInitScript(([toStreet, toPalace, toMoor, toSea]) => {
    const amagasa = ':' + toStreet + '/', palazzo = ':' + toPalace + '/', hainmoor = ':' + toMoor + '/', nerathis = ':' + toSea + '/';
    window.__SCENE_TEST__ = { manual: false, q: { reflection: 256 }, portals: true, portalHref: { palazzo, hainmoor, nerathis } };
    window.__PALAZZO_TEST__ = { manual: false, portals: true, portalHref: { amagasa, hainmoor, nerathis } };
    window.__HAINMOOR_TEST__ = { manual: false, portals: true, portalHref: { amagasa, lariano: palazzo, nerathis } };
  }, [street.port, palace.port, moor.port, sea.port]);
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
  await until('document.body.dataset.mode === "walk"');
  check('the street offers a watcher who has signed in a way to join in', (await until('document.body.dataset.net === "watch" && !document.querySelector("#chat .wwwad-join").hidden')) && (await page.evaluate(() => document.querySelector('#chat .wwwad-join').textContent)) === 'Join in');
  await page.click('#chat .wwwad-join'); await page.fill('#name', 'Ada'); await page.click('#swatches button:nth-child(2)'); await page.click('#who .wwwad-go');
  check('and she joins in as Ada', await until('document.body.dataset.net === "on"'));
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
    check('the Back button returns to the street, and it is usable', back.port === String(street.port) && !back.faded && back.mode === 'walk', back);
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

  // --- the three portals to Nerathis, and where a visitor from there arrives ---
  const toSea = async (what, from, start, slug, back, at, y) => {
    await fresh(from.http + '#from=somewhere.example&name=Ada&colour=%23ff2e88');
    await until('document.body.dataset.mode === "walk" && __dbg.net.present');
    await page.evaluate((s) => __dbg.view(s), start); await page.evaluate(() => document.getElementById('view').focus());
    await page.keyboard.down('KeyW');
    const named = await until('document.getElementById("door").classList.contains("on")', 30000), text = await page.evaluate(() => document.getElementById('door').textContent);
    check(what + ': coming up to it, the page names the site', named && text === 'To Nerathis \u00b7 127.0.0.1:' + sea.port, text);
    const went = await page.waitForURL((url) => url.port === String(sea.port), { timeout: 60000 }).then(() => true, () => false);
    await page.keyboard.up('KeyW');
    const link = new URLSearchParams(new URL(page.url()).hash.slice(1));
    check(what + ': walking in takes the browser there, asking for the place by the portal that leads back, as Ada',
      went && link.get('arrive') === slug && link.get('from') === '127.0.0.1:' + from.port && link.get('name') === 'Ada' && link.get('colour') === '#ff2e88', page.url());
    await fresh(from.http + '#arrive=' + back);
    const s = await where();
    check(what + ': someone who comes from Nerathis arrives by that portal, with their back to it', s.mode === 'walk' && near(s.me, at, 1.3) && Math.abs(s.y - y) < 0.15 && !(await page.evaluate(() => document.getElementById('door').classList.contains('on'))), s);
  };
  await toSea('street to Nerathis', street, { walk: [12.6, 14.5], yaw: 270 }, 'amagasa-door', 'nerathis-gate', [14.6, 14.5], 0);
  await toSea('palace to Nerathis', palace, { walk: [0, 49.8], yaw: 180 }, 'palazzo-door', 'nerathis-door', [0, 48.8], 1.4);
  await toSea('moor to Nerathis', moor, { walk: [-2.6, -1.9], yaw: 54 }, 'hainmoor-door', 'nerathis-gate', [-3.9, -2.8], 5.37);

  // --- what a site does with the link that brought the visitor ---
  await fresh(palace.http + '#arrive=quay');
  let p = await where();
  check('a link that only names a spot starts the visitor walking at that spot', p.mode === 'walk' && near(p.me, [-1.5, 46.8], 1.3) && p.hash === '#arrive=quay', p);
  await fresh(palace.http + '#arrive=the-moon');
  p = await where();
  check('an unknown spot falls back to the default', near(p.me, [0, 3.5], 1.3), p);

  await context.request.get(street.http + 'auth/signout');      // someone who has not signed in at the street (Ada, signed in and known there, would be made a denizen at once)
  await fresh(street.http + '#arrive=catwalk&from=somewhere.example');
  check('a watcher who walks through a portal arrives walking, and still a watcher', (await until('document.body.dataset.mode === "walk" && document.body.dataset.net === "watch"')) && (await page.evaluate(() => !__dbg.net.joined && !document.querySelector('#chat .wwwad-join').hidden)));
  check('and a watcher carries no name or colour onward', await page.evaluate(() => JSON.stringify(__dbg.net.identity()) === '{}'));
  await context.request.get(street.http + 'auth/google/login');
  await fresh(street.http + '#arrive=catwalk&from=evil.example&name=' + encodeURIComponent(HOSTILE_NAME) + '&colour=' + encodeURIComponent('red;background:url(//evil.example)'));
  await until('document.body.dataset.mode === "walk" && __dbg.net.present'); p = await where();
  check('the street, reached through a portal link, starts walking at the named spot', p.mode === 'walk' && near(p.me, [-3.6, 62.5], 1.3) && Math.abs(p.y - 4.4) < 0.1, p);
  const who = await page.evaluate(() => ({ name: __dbg.net.name, colour: __dbg.net.colour, xss: window.__xss, made: document.querySelectorAll('img[src="x"]').length, hash: location.hash }));
  check('a hostile name in the link is kept as text, cut to 24 characters, and nothing in it runs', who.name === HOSTILE_NAME.slice(0, 24) && who.xss === undefined && who.made === 0, who);
  check('a colour that is not a colour is ignored', /^#[0-9a-f]{6}$/.test(who.colour), who);
  check('the address is tidied to the spot alone', who.hash === '#arrive=catwalk', who);

  // --- a site she has not signed in to ---
  await context.request.get(palace.http + 'auth/signout');
  await fresh(palace.http + '#from=somewhere.example&name=Ada&colour=%23ff2e88');
  check('a denizen who walks into a site she has not signed in to arrives a watcher, and is offered sign-in', (await until('document.body.dataset.net === "watch" && !__dbg.net.joined && !document.querySelector("#chat .wwwad-join").hidden'))
    && (await page.evaluate(() => document.querySelector('#chat .wwwad-join').textContent)) === 'Sign in with Google', await page.evaluate(() => [document.body.dataset.net, __dbg.net.joined, document.querySelector('#chat .wwwad-join').textContent]));

  check('no page errors or warnings', errs.length === 0, errs);
  await browser.close(); await street.stop(); await palace.stop(); await moor.stop(); sea.close();
  console.log(fails.length ? fails.length + ' FAILED: ' + fails.join('; ') : 'all checks passed');
  process.exit(fails.length ? 1 : 0);
})().catch((err) => { console.error(err); process.exit(1); });
