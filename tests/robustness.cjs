/* Robustness (the Dec 11 review): things a grown-up never sees until they bite, each with real taps where it matters.
   - The screen may sleep: one wake-lock request however fast the taps come; let go after a while with nothing touched
     and on the break screen; asked for again on the next tap (not on the break screen).
   - Unlocked Settings close by themselves after a minute with nothing touched inside.
   - The phone's motion is listened to only while the pretend camera is on screen (not after going home).
   - A sound recording that failed to download once is fetched again when that sound is next wanted.
   - Nothing from other sites: with every other site blocked the words still use Pixelify Sans (it's bundled), and no
     request leaves the toy's own site.
   - Saved data of the wrong shape (photos that aren't a list, half-written settings, odd saved games) never stops the
     toy from starting: Settings still opens with the clock hold, and the games that read it still open.
   Portrait. Run in Chromium, or with --webkit. */
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const ROOT = path.resolve(__dirname, '..');
const types = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.mp3':'audio/mpeg', '.png':'image/png', '.webmanifest':'application/manifest+json'};
const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const file = path.join(ROOT, pathname === '/' ? 'index.html' : pathname);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()){ res.writeHead(404); res.end(); return; }
  res.writeHead(200, {'content-type':types[path.extname(file)] || 'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
const check = (condition, message) => { assert.ok(condition, message); console.log('ok  ' + message); };
const BASE = {incoming:false, camera:'pretend', look:'drag', tilt:'off'};

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch();
  const errors = [];
  /* a fresh toy: `store` is written to localStorage before the page loads (raw strings stay as they are) */
  const open = async ({store = {}, init = null, ready = true} = {}) => {
    const context = await browser.newContext({viewport:{width:390, height:844}, hasTouch:true, isMobile:true});
    await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
    const seed = {'toyphone.settings':JSON.stringify(BASE), ...store};
    await context.addInitScript(seed => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', '1'); for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, seed);
    if (init) await context.addInitScript(init);
    const page = await context.newPage();
    page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    if (ready){ await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded); await page.touchscreen.tap(195, 300); await page.waitForTimeout(300); }
    return {context, page};
  };
  const tapOn = async (page, selector) => { const box = await page.locator(selector).first().boundingBox(); await page.touchscreen.tap(box.x + box.width/2, box.y + box.height/2); };
  try {
    /* ---------- 1. the screen may sleep ---------- */
    {
      // a pretend wake lock that answers a little late (so fast taps arrive while it's still asking) and counts
      const fakeLock = () => {
        const w = window.__wl = {requests:0, releases:0, held:0};
        Object.defineProperty(navigator, 'wakeLock', {configurable:true, value:{request(){
          w.requests++;
          return new Promise(ok => setTimeout(() => {
            const handlers = []; let gone = false; w.held++;
            ok({addEventListener:(t, f) => { if (t === 'release') handlers.push(f); }, release(){ if (!gone){ gone = true; w.releases++; w.held--; handlers.forEach(f => f()); } return Promise.resolve(); }});
          }, 250));
        }}});
      };
      const {context, page} = await open({store:{'toyphone.settings':JSON.stringify({...BASE, play:15}), 'toyphone.pet':{a:'dog'}}, init:fakeLock});
      const wl = () => page.evaluate(() => ({...window.__wl, ...window.__toyPhone.awake()}));
      await page.waitForFunction(() => window.__wl.held === 1 && !window.__toyPhone.awake().asking, null, {timeout:5000});
      // let it go first, then five quick taps on the pet while the new request is on its way
      await page.evaluate(() => window.__toyPhone.awakeIdle(1200)); await page.touchscreen.tap(30, 760);
      await page.waitForFunction(() => window.__wl.held === 0, null, {timeout:5000});
      let w = await wl();
      check(w.releases === 1 && !w.on, `1: nothing touched for a while lets the screen sleep (${w.releases} release)`);
      await page.evaluate(() => window.__toyPhone.awakeIdle(180000));
      await page.evaluate(() => window.__toyPhone.go('mypet')); await page.waitForTimeout(600);
      const before = (await wl()).requests;
      const box = await page.locator('#mpPal').boundingBox();
      for (let i = 0; i < 5; i++) await page.touchscreen.tap(box.x + box.width*(.3 + i*.1), box.y + box.height*.5);
      await page.waitForFunction(() => window.__wl.held === 1 && !window.__toyPhone.awake().asking, null, {timeout:5000}); await page.waitForTimeout(300);
      w = await wl();
      check(w.requests - before === 1 && w.held === 1 && w.on, `1: five fast taps ask once (${w.requests - before} request, ${w.held} held)`);
      // the break: home, then the fifteen minutes are used up; the break screen lets go, and a tap there doesn't ask again
      await page.evaluate(() => window.__toyPhone.go('home')); await page.waitForTimeout(300);
      await page.evaluate(() => window.__toyPhone.playTime(15*60000 + 1000));
      await page.waitForFunction(() => window.__toyPhone.session().shown, null, {timeout:15000});
      await page.waitForFunction(() => window.__wl.held === 0, null, {timeout:3000});
      const atBreak = await wl();
      await tapOn(page, '#btOwl'); await page.touchscreen.tap(195, 200); await page.waitForTimeout(600);
      w = await wl();
      check(atBreak.releases === w.releases && w.held === 0 && !w.on && w.requests === atBreak.requests, `1: the break screen lets the screen sleep, and taps there don't wake it (${w.releases} releases, ${w.requests} requests)`);
      await context.close();
    }

    /* ---------- 2. bad saved data never stops the toy ---------- */
    {
      const bad = {'toyphone.photos':'{}', 'toyphone.settings':'{', 'toyphone.access':'"school"', 'toyphone.abc':'{"stats":null}', 'toyphone.path':'{"stars":5}',
        'toyphone.session':'[1,2]', 'toyphone.players':'7', 'toyphone.dinobuddies':'"x"', 'toyphone.paintpals':'null'};
      const {context, page} = await open({store:bad, ready:false});
      await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded, null, {timeout:20000});
      check(await page.evaluate(() => !!window.__toyPhone && !document.getElementById('home').hidden), '2: saved photos that are not a list, broken settings and odd saved games: the toy still starts');
      await page.touchscreen.tap(195, 300); await page.waitForTimeout(300); await page.evaluate(() => window.__toyPhone.go('home')); await page.waitForTimeout(300);
      await page.locator('#clock').dispatchEvent('pointerdown', {pointerId:1}); await page.waitForTimeout(2900);
      await page.waitForFunction(() => !document.getElementById('parentGate').hidden || !document.getElementById('settings').hidden, null, {timeout:10000});
      await page.locator('#clock').dispatchEvent('pointerup', {pointerId:1});
      check(await page.locator('#settings').isVisible(), '2: and the clock hold still opens Settings');
      await page.locator('#doneBtn').click(); await page.waitForTimeout(300);
      for (const app of ['abcsnack', 'letterpath', 'photos', 'dinobuddies', 'paintpals']){ await page.evaluate(a => window.__toyPhone.go(a), app); await page.waitForTimeout(700); }
      check(!errors.length, `2: ABC Snack, Letter Path, Photos, Dino Buddies and Paint Pals open with that saved data (${errors.length} errors)`);
      await context.close();
    }

    /* ---------- 6. Settings lock again when left open ---------- */
    {
      const {context, page} = await open();
      const real = await page.evaluate(() => window.__toyPhone.settingsIdle());
      check(real === 60000, `6: unlocked Settings close after a minute with nothing touched inside (${real/1000} s)`);
      await page.evaluate(() => window.__toyPhone.settingsIdle(2500));   // (the same, shortened for the test)
      await page.locator('#clock').dispatchEvent('pointerdown', {pointerId:1}); await page.waitForTimeout(2900);
      await page.waitForFunction(() => !document.getElementById('settings').hidden, null, {timeout:10000});
      await page.locator('#clock').dispatchEvent('pointerup', {pointerId:1});
      await page.waitForTimeout(1500); await tapOn(page, '[data-settings-jump="settingsSound"]'); await page.waitForTimeout(1500);
      check(await page.locator('#settings').isVisible(), '6: a touch inside keeps them open');
      await page.waitForFunction(() => document.getElementById('settings').hidden, null, {timeout:4000});
      check(await page.locator('#settings').isHidden() && await page.locator('#parentGate').isHidden(), '6: and with nothing touched they close by themselves');
      await context.close();
    }

    /* ---------- 8. the phone's motion is listened to only while the pretend camera shows ---------- */
    {
      const count = () => {
        try{ Object.defineProperty(DeviceOrientationEvent, 'requestPermission', {configurable:true, value:undefined}); }catch(e){}   // (motion allowed without asking, as on Android)
        window.__orient = 0; const add = window.addEventListener, remove = window.removeEventListener, seen = new Set();
        window.addEventListener = function(t, f, o){ if (t === 'deviceorientation' && !seen.has(f)){ seen.add(f); window.__orient++; } return add.call(this, t, f, o); };
        window.removeEventListener = function(t, f, o){ if (t === 'deviceorientation' && seen.has(f)){ seen.delete(f); window.__orient--; } return remove.call(this, t, f, o); };
      };
      const {context, page} = await open({store:{'toyphone.settings':JSON.stringify({...BASE, look:'move'})}, init:count});
      const orient = () => page.evaluate(() => window.__orient);
      await page.evaluate(() => window.__toyPhone.go('home')); await page.waitForTimeout(400);
      const atHome = await orient();
      await page.evaluate(() => window.__toyPhone.go('camera')); await page.waitForTimeout(800);
      const inCamera = await orient();
      await page.evaluate(() => window.__toyPhone.go('home')); await page.waitForTimeout(400);
      const after = await orient();
      check(atHome === 0 && inCamera === 1 && after === 0, `8: Move the phone listens only while the pretend camera is up (home ${atHome}, camera ${inCamera}, home again ${after})`);
      await context.close();
    }

    /* ---------- 9. a sound that didn't download once is asked for again ---------- */
    {
      const context = await browser.newContext({viewport:{width:390, height:844}, hasTouch:true, isMobile:true});
      await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
      let woofs = 0;
      await context.route('**/assets/sounds/woof.mp3', r => (++woofs === 1 ? r.fulfill({status:503, body:''}) : r.continue()));
      await context.addInitScript(s => localStorage.setItem('toyphone.settings', s), JSON.stringify(BASE));
      const page = await context.newPage();
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      await page.waitForFunction(() => window.__toyPhone.sounds().includes('moo'), null, {timeout:10000});
      const first = await page.evaluate(() => window.__toyPhone.sounds().includes('woof'));
      await page.touchscreen.tap(195, 300); await page.waitForTimeout(4300);
      await page.evaluate(() => window.__toyPhone.playFx('woof'));   // (the synthesized woof this time; the recording is fetched again)
      await page.waitForFunction(() => window.__toyPhone.sounds().includes('woof'), null, {timeout:10000});
      check(!first && woofs === 2, `9: a recording that failed to download once comes in when it's next wanted (${woofs} requests)`);
      await context.close();
    }

    /* ---------- 4. no other site: the display font is part of the toy ---------- */
    {
      const context = await browser.newContext({viewport:{width:390, height:844}, hasTouch:true, isMobile:true});
      const elsewhere = [];
      await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => { elsewhere.push(r.request().url()); r.abort(); });
      await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
      await context.addInitScript(s => localStorage.setItem('toyphone.settings', s), JSON.stringify(BASE));
      const page = await context.newPage();
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      await page.evaluate(() => Promise.all([document.fonts.load('500 20px "Pixelify Sans"'), document.fonts.load('700 20px "Pixelify Sans"')]));
      const font = await page.evaluate(() => ({ok500:document.fonts.check('500 20px "Pixelify Sans"'), ok700:document.fonts.check('700 20px "Pixelify Sans"'),
        loaded:[...document.fonts].filter(f => /Pixelify/.test(f.family) && f.status === 'loaded').map(f => f.weight)}));
      check(font.ok500 && font.ok700 && font.loaded.length >= 1, `4: with every other site blocked, the words still use Pixelify Sans (weights loaded: ${font.loaded.join(', ')})`);
      check(elsewhere.length === 0, `4: the toy asks no other site for anything ${JSON.stringify(elsewhere)}`);
      await context.close();
    }

    check(!errors.length, `no page errors ${JSON.stringify(errors)}`);
  } finally {
    await browser.close(); server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
