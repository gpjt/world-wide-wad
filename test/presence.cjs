// Presence and chat, end to end: the real server, and two real pages of one scene, one desktop-sized with keyboard
// and mouse, one phone-sized with touch. Each must see the other arrive, move, talk and leave, and both must carry
// on alone when the server goes away and find each other again when it comes back.
//   npm run build && node test/presence.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { startServer, REPO } = require('./server.cjs');

const THREE_DIR = path.resolve(path.dirname(require.resolve('three')), '..');
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.185.1/';
// The same test runs against either scene: `node test/presence.cjs` for the street, `node test/presence.cjs palazzo` for the palace, `node test/presence.cjs hainmoor` for the moor.
// What differs is only where things are: two spots a few metres apart on open floor (the first further along -Z, so that from
// the second, heading 0 looks at it), and which place the third entry of the Places menu is.
const SCENES = {
  amagasa: { front: [0.6, 50], behind: [1.0, 54.5], third: ['the market', [-14.6, 1.2]], phoneDensity: 2 },
  palazzo: { front: [0.6, -3], behind: [1.0, 1.5], third: ['the great hall', [0, -27.2]], phoneDensity: 1 },       // the palace at double density is more than software rendering can screenshot in time
  hainmoor: { front: [0.6, 26], behind: [1.0, 30.5], third: ['the barrow', [38.5, -17.2]], phoneDensity: 2 },
};
const SCENE = process.argv[2] || 'amagasa', AT = SCENES[SCENE];
if (!AT) { console.error('unknown scene: ' + SCENE); process.exit(1); }
const PLACE = `scenes/${SCENE}/place.json`, PAGE = `scenes/${SCENE}/dist/index.html`;
const SHOTS = path.join(REPO, `scenes/${SCENE}/shots`);
const HOSTILE_NAME = '<img src=x onerror="window.__xss=1">';
const LINE = "let's head over to the palazzo";

const fails = [];
const check = (name, ok, detail) => { console.log(ok ? '  ok  ' : '  FAIL', name, ok ? '' : JSON.stringify(detail === undefined ? '' : detail)); if (!ok) fails.push(name); };
const near = (a, b, tol) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= tol;

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  let server = await startServer({ place: PLACE, page: PAGE });
  // One browser each, as two people would have. (Two software-rendered pages in one browser also starve each other.)
  const launch = () => chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, headless: true, args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const browsers = [], errs = [];

  async function visitor(label, contextOptions) {
    const browser = await launch(); browsers.push(browser);
    const page = await (await browser.newContext(contextOptions)).newPage();
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') { const t = m.text(); if (!/GPU stall|ERR_FAILED|Failed to load resource|WebSocket connection to/.test(t)) errs.push(label + ' ' + m.type() + ': ' + t); } });
    page.on('pageerror', (e) => errs.push(label + ' pageerror: ' + e.message));
    await page.route('**/*', (route) => { const url = route.request().url();
      if (url.startsWith(CDN)) return route.fulfill({ path: path.join(THREE_DIR, url.slice(CDN.length)), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } });
      if (process.env.NO_FONTS && /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(url)) return route.abort();
      return route.continue(); });
    await page.addInitScript(() => { window.__SCENE_TEST__ = { manual: false, q: { reflection: 256 } }; window.__HAINMOOR_TEST__ = { manual: false }; window.__PALAZZO_TEST__ = { manual: false, q: { reflection: 128, terrainN: 110, midTrees: 120, nearTrees: 90 } }; });       // each scene reads its own; the palace is thinned out, since two software-rendered copies of all of it are too slow to test with
    await page.goto(server.http);
    await page.waitForFunction('window.__ready === true', null, { timeout: 120000 });
    return page;
  }
  // What one page knows: where it is, and who else it can see.
  const see = (page) => page.evaluate(() => ({ mode: document.body.dataset.mode, net: document.body.dataset.net, me: [+__dbg.P.x.toFixed(2), +__dbg.P.z.toFixed(2)], others: __dbg.visitors(), drawn: __dbg.net.drawn,
    chatShown: getComputedStyle(document.getElementById('chat')).display !== 'none', chatOpen: document.getElementById('chat').classList.contains('open'),
    lines: [...document.querySelectorAll('#chat .wwwad-line')].map((l) => l.textContent), focus: document.activeElement && (document.activeElement.id || document.activeElement.className) }));
  const until = (page, js, ms = 20000) => page.waitForFunction(js, null, { timeout: ms }).then(() => true, () => false);
  const fire = (page, type, id, x, y) => page.evaluate(([type, id, x, y]) => { document.getElementById('view').dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true, isPrimary: true })); }, [type, id, x, y]);

  const desk = await visitor('desktop', { viewport: { width: 1024, height: 576 } });
  const phone = await visitor('phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: AT.phoneDensity });

  console.log('--- the title card');
  check('desktop: the name box appears because a server answered', await until(desk, '!document.getElementById("who").hidden'));
  check('phone: the name box appears because a server answered', await until(phone, '!document.getElementById("who").hidden'));
  const arrivals = JSON.parse(fs.readFileSync(path.join(REPO, PLACE), 'utf8')).arrivals;
  const places = await desk.evaluate(() => __dbg.PLACES.map((p) => ({ name: p[0], x: p[1], z: p[2], yaw: p[3], y: __dbg.floorAt(p[1], p[2], p[5] === undefined ? 1e9 : p[5]) })));       // p[5]: for a place under a roof (the moor's barrow), the height to look for the floor below
  check('place.json lists the same arrival points as the Places menu', arrivals.length === places.length && arrivals.every((a, i) => a.name === places[i].name && a.p[0] === places[i].x && a.p[2] === places[i].z && Math.abs(a.p[1] - places[i].y) < 0.05 && a.yaw === places[i].yaw), { arrivals, places });
  await phone.screenshot({ path: path.join(SHOTS, 'presence_phone_title.jpg'), type: 'jpeg', quality: 85 });

  console.log('--- arriving');
  await desk.fill('#name', 'Ada'); await desk.click('#swatches button:nth-child(2)');
  await desk.press('#name', 'Enter');                       // Enter in the name box walks in
  check('desktop: Enter in the name box starts walking', await until(desk, 'document.body.dataset.mode === "walk" && document.body.dataset.net === "on"'));
  let d = await see(desk);
  check('desktop: alone at first, and told so', d.others.length === 0 && d.lines.includes('Nobody else is here yet.'), d);

  await phone.fill('#name', HOSTILE_NAME); await phone.tap('#swatches button:nth-child(4)');
  await phone.tap('#enter');
  check('phone: Enter starts walking and joins', await until(phone, 'document.body.dataset.mode === "walk" && document.body.dataset.net === "on"'));
  check('desktop sees the phone arrive', await until(desk, '__dbg.visitors().length === 1'));
  check('phone sees the desktop already there', await until(phone, '__dbg.visitors().length === 1'));
  d = await see(desk); let p = await see(phone);
  check('phone knows the desktop as Ada, in the colour she chose', p.others[0].name === 'Ada' && p.others[0].colour === '#ff2e88', p.others);
  check('phone is told one other person is here', p.lines.includes('One other person is here.'), p.lines);
  check('desktop is told who arrived', d.lines.some((l) => l.endsWith(' arrived')), d.lines);
  check('each sees the other where the other says it is', near(d.others[0].target.filter((_, i) => i !== 1), p.me, 0.05) && near(p.others[0].target.filter((_, i) => i !== 1), d.me, 0.05), { d, p });
  check('the two did not arrive on exactly the same spot', !near(d.me, p.me, 0.02), { desktop: d.me, phone: p.me });       // each steps aside at random, so now and then they land close: only the very same spot is a failure
  check('a figure is drawn for the other on each page', (await until(desk, '__dbg.net.drawn === 1')) && (await until(phone, '__dbg.net.drawn === 1')), { desktop: (await see(desk)).drawn, phone: (await see(phone)).drawn });

  console.log('--- a hostile name is only ever text');
  const hostile = await desk.evaluate(() => ({ xss: window.__xss, tags: document.querySelectorAll('#labels img, #chat .wwwad-log img, #labels script, #chat .wwwad-log script').length, label: document.querySelector('#labels .wwwad-name').textContent }));
  check('the name is shown as text, cut to 24 characters, and nothing in it ran', hostile.xss === undefined && hostile.tags === 0 && hostile.label === HOSTILE_NAME.slice(0, 24), hostile);

  console.log('--- moving');
  await desk.keyboard.down('KeyW'); await desk.waitForTimeout(3000); await desk.keyboard.up('KeyW'); await desk.waitForTimeout(1500);
  const d2 = await see(desk); p = await see(phone);
  check('desktop walked', !near(d2.me, d.me, 0.3), { from: d.me, to: d2.me });
  check('phone sees the desktop where it walked to', near([p.others[0].target[0], p.others[0].target[2]], d2.me, 0.1), { seen: p.others[0].target, actual: d2.me });
  check('the figure on the phone glided there and did not stay behind', near([p.others[0].at[0], p.others[0].at[2]], d2.me, 0.5), { drawnAt: p.others[0].at, actual: d2.me });
  await fire(phone, 'pointerdown', 11, 90, 640); await fire(phone, 'pointermove', 11, 90, 590); await phone.waitForTimeout(2500); await fire(phone, 'pointerup', 11, 90, 590); await phone.waitForTimeout(1500);
  const p2 = await see(phone); d = await see(desk);
  check('phone walked with the joystick', !near(p2.me, p.me, 0.3), { from: p.me, to: p2.me });
  check('desktop sees the phone where it walked to', near([d.others[0].target[0], d.others[0].target[2]], p2.me, 0.1), { seen: d.others[0].target, actual: p2.me });

  console.log('--- seeing each other');
  // Stand the phone a few metres behind the desktop visitor, looking at her back.
  await desk.evaluate((at) => __dbg.view({ walk: at, yaw: 0 }), AT.front); await phone.evaluate((at) => __dbg.view({ walk: at, yaw: 5, pitch: 2 }), AT.behind);
  await phone.waitForTimeout(2500);
  const tag = await phone.evaluate(() => { const v = __dbg.visitors()[0], r = document.querySelector('#labels .wwwad-tag').getBoundingClientRect(); return { shown: v.shown, box: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] }; });
  check("the desktop visitor's name is on the phone's screen", tag.shown && tag.box[0] >= 0 && tag.box[2] <= 390 && tag.box[1] >= 0 && tag.box[3] <= 844, tag);
  await phone.screenshot({ path: path.join(SHOTS, 'presence_phone_sees_desktop.jpg'), type: 'jpeg', quality: 88 });
  await desk.evaluate((at) => __dbg.view({ walk: at, yaw: 180, pitch: 2 }), AT.front); await desk.waitForTimeout(2500);
  await desk.screenshot({ path: path.join(SHOTS, 'presence_desktop_sees_phone.jpg'), type: 'jpeg', quality: 88 });
  // A name is drawn to scale with its owner: 13 cm lettering, 12.5 px in the CSS, so its size on screen follows the distance and the height of the view.
  const tagScale = (page) => page.evaluate(() => { const nm = document.querySelector('#labels .wwwad-name'), v = __dbg.visitors()[0], c = __dbg.camera;
    const depth = Math.hypot(v.at[0] - c.position.x, v.at[2] - c.position.z), want = 0.13 * c.projectionMatrix.elements[5] * innerHeight / 2 / depth / 12.5;
    return { got: +(nm.getBoundingClientRect().height / nm.offsetHeight).toFixed(2), want: +Math.min(2.6, Math.max(0.8, want)).toFixed(2), depth: +depth.toFixed(1) }; });
  const ds = await tagScale(desk), ps = await tagScale(phone);
  check('names are sized to scale with the figure under them', Math.abs(ds.got - ds.want) < 0.12 && Math.abs(ps.got - ps.want) < 0.12 && ds.got !== 1 && ps.got !== ds.got, { desktop: ds, phone: ps });

  console.log('--- talking, from a keyboard');
  await desk.focus('#view');
  const before = (await see(desk)).me;
  await desk.keyboard.press('Enter');
  d = await see(desk);
  check('desktop: Enter opens the chat box and puts the cursor in it', d.chatOpen && d.focus === 'wwwad-input', d);
  await desk.keyboard.type(LINE + ' wasd', { delay: 15 });
  await desk.waitForTimeout(600);
  check('desktop: typing W A S D into the chat does not walk', near((await see(desk)).me, before, 0.01), { before, after: (await see(desk)).me });
  await desk.keyboard.press('Enter');
  check('phone hears it', await until(phone, `[...document.querySelectorAll('#chat .wwwad-line')].some((l) => l.textContent === ${JSON.stringify('Ada' + LINE + ' wasd')})`));
  check('desktop sees its own line come back', await until(desk, `[...document.querySelectorAll('#chat .wwwad-line')].some((l) => l.textContent === ${JSON.stringify('Ada' + LINE + ' wasd')})`));
  d = await see(desk);
  check('desktop: sending closes the chat box and hands the keys back to walking', !d.chatOpen && d.focus === 'view', d);
  check("phone: what she said shows over the desktop visitor's head", (await phone.evaluate(() => document.querySelector('#labels .wwwad-said').textContent)) === LINE + ' wasd');
  await phone.screenshot({ path: path.join(SHOTS, 'presence_phone_hears.jpg'), type: 'jpeg', quality: 88 });
  await desk.keyboard.down('KeyW'); await desk.waitForTimeout(1500); await desk.keyboard.up('KeyW');
  check('desktop: W walks again after chatting', !near((await see(desk)).me, before, 0.05));

  console.log('--- talking, from a phone');
  await phone.tap('#chat .wwwad-button');
  p = await see(phone);
  check('phone: the Chat button opens the text box', p.chatOpen && p.focus === 'wwwad-input', p);
  await phone.screenshot({ path: path.join(SHOTS, 'presence_phone_chat_open.jpg'), type: 'jpeg', quality: 88 });
  await phone.fill('#chat .wwwad-input', '<b>sure</b> & see you there');
  await phone.tap('#chat .wwwad-send');
  const reply = HOSTILE_NAME.slice(0, 24) + '<b>sure</b> & see you there';
  check('desktop hears the phone, markup and all, as plain text', await until(desk, `[...document.querySelectorAll('#chat .wwwad-line')].some((l) => l.textContent === ${JSON.stringify(reply)})`), (await see(desk)).lines);
  check('nothing typed into chat became an element', (await desk.evaluate(() => document.querySelectorAll('#chat .wwwad-line b').length === document.querySelectorAll('#chat .wwwad-line:not(.sys)').length && window.__xss === undefined)));
  check('phone: sending closes the text box', !(await see(phone)).chatOpen);

  console.log('--- the Places menu');
  await desk.click('#placesBtn'); await desk.click('#places button:nth-child(3)'); await desk.waitForTimeout(1500);
  d = await see(desk);
  check('desktop jumped to ' + AT.third[0], near(d.me, AT.third[1], 1.3), d.me);
  check('phone sees the desktop there: the server allowed the jump', await until(phone, `(() => { const t = __dbg.visitors()[0].target; return Math.hypot(t[0] - ${d.me[0]}, t[2] - ${d.me[1]}) < 0.1; })()`), (await see(phone)).others);

  console.log('--- leaving and coming back');
  await desk.click('#placesBtn'); await desk.click('#places button.alt');
  check('phone sees the desktop leave', await until(phone, '__dbg.visitors().length === 0 && __dbg.net.drawn === 0 && document.querySelectorAll("#labels .wwwad-tag").length === 0'));
  check('phone is told who left', (await see(phone)).lines.includes('Ada left'), (await see(phone)).lines);
  d = await see(desk);
  check('desktop is back at the title, with no chat', d.mode === 'intro' && !d.chatShown, d);
  await desk.click('#enter');
  check('desktop walks in again and the phone sees her', await until(phone, '__dbg.visitors().length === 1 && __dbg.visitors()[0].name === "Ada"'));
  check('desktop sees the phone again', await until(desk, '__dbg.visitors().length === 1'));

  console.log('--- the server goes away');
  const port = server.port;
  await server.stop();
  check('desktop: everyone vanishes and the chat goes', await until(desk, '__dbg.visitors().length === 0 && document.body.dataset.net === "off" && getComputedStyle(document.getElementById("chat")).display === "none"'));
  check('phone: everyone vanishes and the chat goes', await until(phone, '__dbg.visitors().length === 0 && document.body.dataset.net === "off" && getComputedStyle(document.getElementById("chat")).display === "none"'));
  await desk.focus('#view');
  const alone = (await see(desk)).me;
  await desk.keyboard.down('KeyW'); await desk.waitForTimeout(2000); await desk.keyboard.up('KeyW');
  d = await see(desk);
  check('desktop: still walking, alone', d.mode === 'walk' && !near(d.me, alone, 0.05), { from: alone, to: d.me });

  console.log('--- and comes back');
  server = await startServer({ place: PLACE, page: PAGE, port });
  check('desktop finds the phone again without reloading', await until(desk, '__dbg.visitors().length === 1 && document.body.dataset.net === "on"', 60000));
  check('phone finds the desktop again without reloading', await until(phone, '__dbg.visitors().length === 1 && document.body.dataset.net === "on"', 60000));

  check('no page errors or warnings on either page', errs.length === 0, errs);
  for (const browser of browsers) await browser.close();
  await server.stop();
  if (fails.length) { console.log(fails.length + ' check(s) FAILED: ' + fails.join('; ')); process.exit(1); }
  console.log('all checks passed');
})().catch((e) => { console.error(e); process.exit(1); });
