// The street's side of its three portals, and what the street does with the link that brought a visitor to it. One real server,
// the street's, and one browser. The palace, Hainmoor and Nerathis are in repositories of their own; here a plain web server stands
// in for each: these checks are the link each portal takes, where a visitor from there arrives, and the Back button. Each of those
// sites tests its own side. (Until 14 December 2026 the palace was built here and this test walked a browser into it and back; no
// test now walks a browser from one real site into another.)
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
  const standIn = async (name) => {
    const site = http.createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end('<!DOCTYPE html><title>a stand-in for ' + name + '</title>'); });
    await new Promise((r) => site.listen(0, '127.0.0.1', r)); site.port = site.address().port; site.title = name;
    return site;
  };
  const palace = await standIn('the palace'), moor = await standIn('Hainmoor'), sea = await standIn('Nerathis');
  const browser = await launch();
  const context = await browser.newContext({ viewport: { width: 900, height: 520 } }), page = await context.newPage(), errs = [];
  // The visitor is Ada, who has signed in at the street before she sets out.
  await asUser(context, 'ada@example.com');
  await context.request.get(street.http + 'auth/google/login');
  watch(page, errs);
  await serveLibrary(page);
  // The street's portals are told which ports the stand-ins are on for this run; in the built page they are 8766 to 8768.
  await page.addInitScript(([toPalace, toMoor, toSea]) => {
    const palazzo = ':' + toPalace + '/', hainmoor = ':' + toMoor + '/', nerathis = ':' + toSea + '/';
    window.__SCENE_TEST__ = { manual: false, q: { reflection: 256 }, portals: true, portalHref: { palazzo, hainmoor, nerathis } };
  }, [palace.port, moor.port, sea.port]);
  const ready = () => page.waitForFunction('window.__ready === true', null, { timeout: 120000 });
  const until = (js, ms = 20000) => page.waitForFunction(js, null, { timeout: ms }).then(() => true, () => false);
  const where = () => page.evaluate(() => ({ mode: document.body.dataset.mode, me: [+__dbg.P.x.toFixed(2), +__dbg.P.z.toFixed(2)], y: +__dbg.P.gy.toFixed(2), hash: location.hash, port: location.port, faded: document.getElementById('fade').classList.contains('on') }));
  const fresh = async (url) => { await page.goto('about:blank'); await page.goto(url); await ready(); };       // a change of fragment alone does not reload a page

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
    const link = new URLSearchParams(new URL(page.url()).hash.slice(1));
    check('asking for the place just outside the door that leads back, as Ada', link.get('arrive') === 'amagasa-door' && link.get('from') === '127.0.0.1:' + street.port && link.get('name') === 'Ada' && link.get('colour') === '#ff2e88', page.url());
    await page.goBack(); await ready(); await page.waitForTimeout(800);
    const back = await where();
    check('the Back button returns to the street, and it is usable', back.port === String(street.port) && !back.faded && back.mode === 'walk', back);
  }

  // --- and coming back from the palace: its archway asks the street for the catwalk ---
  await fresh(street.http + '#arrive=catwalk&from=somewhere.example&name=Ada&colour=%23ff2e88');
  await until('document.body.dataset.mode === "walk" && __dbg.net.present');
  {
    const s = await where(), me = await page.evaluate(() => ({ name: __dbg.net.name, colour: __dbg.net.colour }));
    check('someone who comes from the palace arrives on the catwalk, by the gate, already walking', s.mode === 'walk' && near(s.me, [-3.6, 62.5], 1.3) && Math.abs(s.y - 4.4) < 0.1 && s.hash === '#arrive=catwalk', s);
    check('under the name and colour the link carried', me.name === 'Ada' && me.colour === '#ff2e88', me);
    await page.screenshot({ path: path.join(REPO, 'scenes/amagasa/shots/portal_back.jpg'), type: 'jpeg', quality: 88 });
  }

  // --- the portals to Hainmoor and to Nerathis, and where a visitor from each arrives ---
  // Each time: arrive at a site as someone who walked in from elsewhere, stand a few metres short of the portal facing it, and walk.
  // slug: the place the link asks the other site for. back: the place here that the other site's portal asks for.
  const leave = async (what, from, start, sign, to, slug, back, at, y) => {
    await fresh(from.http + '#from=somewhere.example&name=Ada&colour=%23ff2e88');
    await until('document.body.dataset.mode === "walk" && __dbg.net.present');
    await page.evaluate((s) => __dbg.view(s), start); await page.evaluate(() => document.getElementById('view').focus());
    await page.keyboard.down('KeyW');
    const named = await until('document.getElementById("door").classList.contains("on")', 30000), text = await page.evaluate(() => document.getElementById('door').textContent);
    check(what + ': coming up to it, the page names the site', named && text === sign + ' \u00b7 127.0.0.1:' + to.port, text);
    const went = await page.waitForURL((url) => url.port === String(to.port), { timeout: 60000 }).then(() => true, () => false);
    await page.keyboard.up('KeyW');
    const link = new URLSearchParams(new URL(page.url()).hash.slice(1));
    check(what + ': walking in takes the browser there, asking for the place by the portal that leads back, as Ada',
      went && link.get('arrive') === slug && link.get('from') === '127.0.0.1:' + from.port && link.get('name') === 'Ada' && link.get('colour') === '#ff2e88', page.url());
    await fresh(from.http + '#arrive=' + back);
    const s = await where();
    check(what + ': someone who comes from ' + to.title + ' arrives by that portal, with their back to it', s.mode === 'walk' && near(s.me, at, 1.3) && Math.abs(s.y - y) < 0.15 && !(await page.evaluate(() => document.getElementById('door').classList.contains('on'))), s);
  };
  await leave('street to moor', street, { walk: [25.5, -38.7], yaw: 270 }, 'To Hainmoor', moor, 'barrow-chamber', 'hainmoor-gate', [27.6, -38.7], 0);
  await leave('street to Nerathis', street, { walk: [12.6, 14.5], yaw: 270 }, 'To Nerathis', sea, 'amagasa-door', 'nerathis-gate', [14.6, 14.5], 0);

  // --- what a site does with the link that brought the visitor ---
  await fresh(street.http + '#arrive=crossing');
  let p = await where();
  check('a link that only names a spot starts the visitor walking at that spot', p.mode === 'walk' && near(p.me, [0.4, 10.5], 1.3) && p.hash === '#arrive=crossing', p);
  await fresh(street.http + '#arrive=the-moon');
  p = await where();
  check('an unknown spot falls back to the default', near(p.me, [0.6, 58], 1.3), p);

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
  await context.request.get(street.http + 'auth/signout');
  await fresh(street.http + '#from=somewhere.example&name=Ada&colour=%23ff2e88');
  check('a denizen who walks into a site she has not signed in to arrives a watcher, and is offered sign-in', (await until('document.body.dataset.net === "watch" && !__dbg.net.joined && !document.querySelector("#chat .wwwad-join").hidden'))
    && (await page.evaluate(() => document.querySelector('#chat .wwwad-join').textContent)) === 'Sign in with Google', await page.evaluate(() => [document.body.dataset.net, __dbg.net.joined, document.querySelector('#chat .wwwad-join').textContent]));

  check('no page errors or warnings', errs.length === 0, errs);
  await browser.close(); await street.stop(); palace.close(); moor.close(); sea.close();
  console.log(fails.length ? fails.length + ' FAILED: ' + fails.join('; ') : 'all checks passed');
  process.exit(fails.length ? 1 : 0);
})().catch((err) => { console.error(err); process.exit(1); });
