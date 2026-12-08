// What does the page say when it cannot start? Case 1: the library never arrives. Case 2: no WebGL.
//   node test/fail.cjs <scene>
const { sceneArg, launch, serve, checker } = require('./scenes.cjs');
(async () => {
  const scene = sceneArg(), { check, finish } = checker();
  for (const mode of ['nolib', 'nogl']) {
    const browser = await launch(mode === 'nogl' ? ['--disable-3d-apis', '--no-sandbox'] : undefined);
    const page = await (await browser.newContext({ viewport: { width: 600, height: 400 } })).newPage();
    await serve(page, scene, { noLib: mode === 'nolib' });
    await page.goto(scene.origin + 'index.html'); await page.waitForTimeout(2500);
    const [msg, disabled] = await page.evaluate(() => [document.getElementById('status').textContent, document.getElementById('enter').disabled]);
    console.log(mode, '=>', JSON.stringify([msg, disabled]));
    check(mode + ': says the 3D view could not start', /could not start the 3D view/.test(msg), msg);
    if (mode === 'nolib') check('nolib: names the missing library', /library did not load/.test(msg), msg);
    check(mode + ': Enter stays disabled', disabled === true, disabled);
    await browser.close();
  }
  finish();
})().catch((e) => { console.error(e); process.exit(1); });
