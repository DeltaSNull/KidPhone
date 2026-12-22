/* Behavioral checks for parent access policy. Run in Chromium or with --webkit. */
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const ROOT = path.resolve(__dirname, '..');
const useWebkit = process.argv.includes('--webkit');
const types = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.mp3':'audio/mpeg', '.png':'image/png', '.webmanifest':'application/manifest+json'};
const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname.replace(/^\/KidPhone/, '') || '/';
  const file = path.join(ROOT, pathname === '/' ? 'index.html' : pathname);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()){ res.writeHead(404); res.end(); return; }
  res.writeHead(200, {'content-type':types[path.extname(file)] || 'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
const check = (condition, message) => { assert.ok(condition, message); console.log('ok  ' + message); };
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await (useWebkit ? webkit : chromium).launch(useWebkit ? {} : {args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
  try {
    const context = await browser.newContext({viewport:{width:390,height:844}, hasTouch:true, isMobile:true});
    const errors = [];
    await context.route('https://fonts.googleapis.com/**', r => r.fulfill({contentType:'text/css', body:''}));
    await context.route('https://fonts.gstatic.com/**', r => r.abort());
    await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
    const page = await context.newPage(); page.on('pageerror', e => errors.push(e.message));
    // These checks don't use the recorded voice, so it stays off: after the first touch the toy fetches its clips in the
    // background, and WebKit reports every download a reload cuts off as an "access control checks" page error (see
    // tests/pages.cjs). Waiting for the downloads to finish took long enough to outlast the 30-second PIN cooldown.
    // Without voice.json the toy speaks as it does from a file:// page, and nothing is downloading when a test reloads.
    await context.route('**/assets/voice/voice.json', r => r.fulfill({status:404, body:''}));
    // WebKit has hung waiting for a reload's "load" event, always the one right after the background/foreground check
    // below (PR #14's run #76, PR #17's first run and its re-run). The toy is ready once its script has run (every
    // caller then waits for window.__toyPhone), so a reload waits for the new page to commit; a late "load" is only
    // logged, with the page's state, to show what WebKit was still waiting for.
    const reload = async () => {
      await page.reload({waitUntil:'commit'});
      await page.waitForLoadState('load', {timeout:10000}).catch(async () => console.log('note: the reloaded page had not fired "load" after 10 s',
        JSON.stringify(await page.evaluate(() => ({ready:document.readyState, toy:!!window.__toyPhone,
          sheets:[...document.styleSheets].map(s => s.href).filter(Boolean)})).catch(e => e.message))));
    };
    await page.addInitScript(() => {
      // Only seed once; reload assertions must exercise persisted application writes.
      if (!localStorage.getItem('toyphone.settings')) localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', silent:false}));
      if (sessionStorage.getItem('restoreCamera')) window.claude = {hot:{data:{app:'camera'}}};
      window.permissionCalls = {motion:0, camera:0};
      window.DeviceOrientationEvent ||= class {};
      window.DeviceOrientationEvent.requestPermission = () => { window.permissionCalls.motion++; return Promise.resolve('granted'); };
      const media = navigator.mediaDevices;
      if (media){ const original = media.getUserMedia.bind(media); media.getUserMedia = (...args) => { window.permissionCalls.camera++; return original(...args); }; }
    });
    const url = `http://127.0.0.1:${server.address().port}/KidPhone/index.html`;
    const visible = id => page.locator(id).isVisible();
    const reveal = async selector => { for (let i = 0; i < 2; i++){ const o = await page.locator(selector).first().evaluate(el => { const p = el.closest('#settings .spane'); if (p && p.hidden) return `[data-settings-jump="${p.id}"]`; const f = el.closest('#settings .sfold'); return f && f.hidden ? `[aria-controls="${f.id}"]` : null; }); if (!o) return; await page.locator(o).tap(); await page.waitForTimeout(160); } };   // (Settings shows one tab at a time)
    const tap = async selector => { await reveal(selector); await page.locator(selector).first().tap(); await page.waitForTimeout(140); };
    const waitVisible = id => page.locator(id).waitFor({state:'visible'});
    const pin = async digits => { for (const digit of digits) await tap(`[data-pin="${digit}"]`); };
    const hold = async () => {
      // Keep holding until the PIN gate or settings opens, like a parent would: the page's 3-second timer can fire
      // late on a busy runner, and letting go at a fixed 3.1 s then cancels the hold.
      await page.locator('#clock').dispatchEvent('pointerdown', {pointerId:1});
      await page.waitForTimeout(2900);
      await page.waitForFunction(() => !document.getElementById('parentGate').hidden || !document.getElementById('settings').hidden, null, {timeout:10000});
      await page.locator('#clock').dispatchEvent('pointerup', {pointerId:1});
    };
    const unlock = async digits => { await hold(); await waitVisible('#parentGate'); await pin(digits); try { await waitVisible('#settings'); } catch(e) { console.log('PIN gate state:', await page.locator('#pinMessage').textContent(), await page.locator('#pinDots').textContent()); throw e; } };
    const go = name => page.evaluate(name => window.__toyPhone.go(name), name);
    await page.goto(url); await page.waitForFunction(() => window.__toyPhone);
    check(await visible('#home'), 'legacy/default launch preserves full phone');
    await hold(); await waitVisible('#settings');
    check(await page.locator('#parentPinToggle').getAttribute('aria-checked') === 'false', 'PIN is off by default and appears before app access');
    check(await page.locator('#settings .srow').first().locator('#parentPinToggle').count() === 1, 'PIN toggle is at the top of settings');
    await tap('[data-schoolfx="quiet"]');
    check(await page.evaluate(() => JSON.parse(localStorage.getItem('toyphone.settings')).schoolFx) === 'quiet', 'a setting on another tab still saves (School sounds, on Sound)');
    await tap('[data-schoolfx="on"]');
    await tap('[data-access="school"]');
    check(!(await visible('#parentGate')), 'School only works without forcing PIN setup');
    await tap('#doneBtn'); await go('games');
    check(await visible('#school'), 'PIN-off School-only mode still blocks games');
    await reload(); await page.waitForFunction(() => window.__toyPhone); await hold();
    check(await visible('#settings') && !(await visible('#parentGate')), 'PIN-off policy persists and clock hold opens settings directly');
    await tap('[data-access="custom"]'); await tap('[data-allow="games"]');
    check(await page.evaluate(() => JSON.parse(localStorage.getItem('toyphone.access')).apps.games === false), 'Custom app toggles work with PIN off');
    await tap('[data-allow="games"]');
    await tap('[data-access="school"]'); await tap('#parentPinToggle'); await tap('#pinCancel');
    check(await visible('#settings') && await page.locator('#parentPinToggle').getAttribute('aria-checked') === 'false', 'canceling PIN setup returns to settings with PIN off');
    await tap('#parentPinToggle'); await waitVisible('#parentGate');
    check(await page.locator('[data-pin="5"]').evaluate(el => /Press Start 2P/.test(getComputedStyle(el).fontFamily)) && await page.locator('[data-pin="Clear"]').evaluate(el => !/Press Start 2P/.test(getComputedStyle(el).fontFamily)), 'PIN digits use the 8-bit number font (5 never reads as S); Back and Clear stay in words');
    await pin('2580'); await pin('2581');
    check(/did not match/.test(await page.locator('#pinMessage').textContent()), 'mismatched confirmation does not set PIN');
    check(await page.evaluate(() => !JSON.parse(localStorage.getItem('toyphone.access') || '{}').pin), 'mismatch leaves stored PIN unset');
    await pin('2580'); await pin('2580'); await waitVisible('#settings');
    const policy = await page.evaluate(() => JSON.parse(localStorage.getItem('toyphone.access')));
    check(policy.mode === 'school' && policy.pinEnabled && /^[0-9a-f]{64}$/.test(policy.pin.hash) && /^[0-9a-f]{32}$/.test(policy.pin.salt) && Object.keys(policy.pin).sort().join() === 'hash,salt', 'school mode and enabled salted PIN digest saved without plaintext PIN');
    await tap('#doneBtn'); check(await visible('#school'), 'School-only activation enters School');
    for (const route of ['home','camera','photos','games','wildtap','dinobuddies','snacktime','paintpals','balltrail','starflight','phone','music','unknown']){
      await go(route); check(await visible('#school'), `${route} cannot escape School-only mode`);
    }
    await go('abczoo'); check(await visible('#abczoo'), 'school lessons remain available');
    await tap('#homeBtn'); check(await visible('#school'), 'physical Home returns to School');
    await page.evaluate(() => window.__toyPhone.ringIn());
    check(await page.evaluate(() => window.__toyPhone.call()) === null, 'forced test ring also respects disabled Phone');
    await hold(); await pin('1111');
    check(!(await visible('#settings')) && /did not match/.test(await page.locator('#pinMessage').textContent()), 'wrong PIN does not open settings');
    await tap('#homeBtn'); check(!(await visible('#parentGate')), 'Home cancels PIN entry without unlocking');
    // Store permission-enabled preferences to ensure access policy wins over old camera settings.
    await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('toyphone.settings')); s.camera='both'; s.look='move'; localStorage.setItem('toyphone.settings', JSON.stringify(s)); sessionStorage.setItem('restoreCamera','1'); });
    await reload(); await page.waitForFunction(() => window.__toyPhone);
    check(await visible('#school') && !(await visible('#ready')), 'reload blocks restored Camera state and skips permission onboarding');
    check(await page.evaluate(() => permissionCalls.motion + permissionCalls.camera) === 0, 'disabled camera requests neither motion nor media permission');
    await unlock('2580');
    check(await page.locator('[data-camera="both"]').isDisabled(), 'camera controls disabled while camera unavailable');
    check(await page.locator('[data-tilt="on"]').isDisabled(), 'Tilt games controls disabled while Games is unavailable');
    await tap('#doneBtn');
    check(await page.evaluate(() => permissionCalls.motion + permissionCalls.camera) === 0, 'Done does not trigger disabled motion permission');
    await unlock('2580'); await tap('#parentPinBtn');
    for (const easy of ['1111', '1234', '9876']){
      await pin(easy);
      check(/too easy/.test(await page.locator('#pinMessage').textContent()) && await visible('#parentGate'), `a new PIN can't be ${easy} (too easy to guess)`);
    }
    await pin('3690'); await pin('3690'); await waitVisible('#settings');
    await tap('#doneBtn'); await hold(); await pin('2580');
    check(!(await visible('#settings')), 'old PIN rejected after changing PIN');
    await pin('3690'); await waitVisible('#settings');
    await tap('#parentPinToggle');
    check(await page.locator('#parentPinToggle').getAttribute('aria-checked') === 'false', 'unlocked settings can turn PIN off');
    await tap('#doneBtn'); await reload(); await page.waitForFunction(() => window.__toyPhone); await hold();
    check(await visible('#settings') && !(await visible('#parentGate')) && await visible('#school'), 'disabled PIN stays off after reload without removing School restrictions');
    await tap('#parentPinToggle');
    check(await page.locator('#parentPinToggle').getAttribute('aria-checked') === 'true' && !(await visible('#parentGate')), 'PIN can be re-enabled using the retained digest');
    await tap('#doneBtn'); await unlock('3690');
    await page.evaluate(() => { window.originalStorageWrite = Storage.prototype.setItem; Storage.prototype.setItem = function(k,v){ if(k==='toyphone.access') throw new Error('Test storage full'); return originalStorageWrite.call(this,k,v); }; });
    await tap('#parentPinToggle');
    check(await page.locator('#parentPinToggle').getAttribute('aria-checked') === 'true', 'failed storage write does not silently turn off PIN protection');
    await page.evaluate(() => { Storage.prototype.setItem = window.originalStorageWrite; });
    await tap('[data-access="custom"]');
    for (const app of ['words','games','camera','photos','phone','school']) await tap(`[data-allow="${app}"]`);
    await tap('[data-allow="music"]');
    check(/at least one/.test(await page.locator('#accessNote').textContent()), 'Custom cannot disable every app');
    await tap('#doneBtn'); await tap('#homeBtn');
    check(await page.locator('.appicon:visible').count() === 1, 'Custom home displays only allowed app');
    await go('abcsnack'); check(await visible('#home'), 'disabled School also blocks its nested lessons');
    await go('music'); check(await visible('#music'), 'allowed Custom app works');
    await tap('#homeBtn'); await unlock('3690'); await tap('[data-access="full"]'); await tap('#doneBtn'); await tap('#homeBtn');
    check(await page.locator('.appicon:visible').count() === 7, 'Full phone restores all apps');
    // Calls must stop immediately when the parent restricts the app.
    await page.evaluate(() => window.__toyPhone.ringIn());
    await page.waitForFunction(() => window.__toyPhone.call() === 'ringing');
    await unlock('3690'); await tap('[data-access="school"]');
    check(await page.evaluate(() => window.__toyPhone.call()) === null, 'switching to School-only ends active call');
    await tap('#doneBtn');
    // A real fake-device stream exercises resource shutdown in Chromium.
    if (!useWebkit){
      await unlock('3690'); await tap('[data-access="full"]'); await tap('#doneBtn'); await go('camera');
      await tap('[data-mode="photo"]');
      await page.waitForFunction(() => window.__toyPhone.cam().tracks > 0);
      await unlock('3690'); await tap('[data-access="school"]');
      check(await page.evaluate(() => window.__toyPhone.cam().tracks) === 0, 'School-only stops active camera stream');
      await tap('#doneBtn');
    }
    await page.setViewportSize({width:844,height:390}); await hold();
    check(await page.locator('[data-pin="0"]').evaluate(el => { const r=el.getBoundingClientRect(), s=el.closest('.sheet').getBoundingClientRect(); return r.top >= s.top && r.bottom <= s.bottom; }), 'entire PIN keypad fits in landscape without scrolling');
    check(await page.locator('#pinKeys .sbtn').evaluateAll(keys => keys.every(k => k.scrollWidth <= k.clientWidth)), 'every PIN key label fits inside its key in landscape');
    fs.mkdirSync(path.join(ROOT, 'tests/screenshots'), {recursive:true});
    await page.screenshot({path:path.join(ROOT, `tests/screenshots/parent-pin-${useWebkit?'webkit':'chromium'}.png`)});
    await pin('3690'); await waitVisible('#settings');
    // Backgrounding must relock parent settings even if the phone remains on the same page.
    await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', {configurable:true, value:'hidden'}); document.dispatchEvent(new Event('visibilitychange')); });
    check(!(await visible('#settings')), 'backgrounding closes and relocks settings');
    // Remove the test-owned override before returning to the foreground and navigating.
    await page.evaluate(() => { delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); });
    check(await page.evaluate(() => document.visibilityState) === 'visible', 'foreground restores native visibility');
    check(!(await visible('#settings')), 'foreground return keeps settings locked');
    // A child's next touch, as on a phone: it rebuilds the sound the background parked (a suspended AudioContext),
    // so the reload below starts from the same audio state as every other reload here.
    await tap('#homeBtn');
    await reload(); await page.waitForFunction(() => window.__toyPhone);
    await hold();
    for (let i=0; i<3; i++) await pin('1111');
    await page.locator('#parentGate').waitFor({state:'hidden', timeout:5000});
    check(!(await visible('#settings')), 'three wrong PINs in a row close the gate: the 3-second hold is needed again');
    await hold(); await pin('1111'); await pin('1111');
    check(/wait 30 seconds/.test(await page.locator('#pinMessage').textContent()), 'five bad PINs in all trigger a 30-second cooldown');
    await reload(); await page.waitForFunction(() => window.__toyPhone); await hold(); await pin('3690');
    check(!(await visible('#settings')) && /wait/.test(await page.locator('#pinMessage').textContent()), 'PIN cooldown survives reload');
    // more misses wait longer: ten in all, two minutes
    const setAccess = patch => page.evaluate(patch => { const p = JSON.parse(localStorage.getItem('toyphone.access')); Object.assign(p, typeof patch === 'object' ? patch : {}); if (patch === 'far') p.until = Date.now() + 1e9; localStorage.setItem('toyphone.access', JSON.stringify(p)); }, patch);
    await setAccess({attempts:9, until:0}); await reload(); await page.waitForFunction(() => window.__toyPhone); await hold(); await pin('1111');
    const waited = await page.evaluate(() => JSON.parse(localStorage.getItem('toyphone.access')).until - Date.now());
    check(waited > 100000 && waited <= 120000 && /wait 2 minutes/.test(await page.locator('#pinMessage').textContent()), `ten bad PINs in all wait longer than five: ${Math.round(waited/1000)} s`);
    // a saved wait far in the future is cut to the longest (ten minutes), shown as soon as the gate opens
    await setAccess('far'); await reload(); await page.waitForFunction(() => window.__toyPhone); await hold();
    const far = await page.locator('#pinMessage').textContent();
    check(/wait (10|9) minutes/.test(far), `a saved wait of years is cut to ten minutes ("${far}")`);
    await setAccess({attempts:0, until:0}); await tap('#homeBtn');
    // The service worker is intentionally HTTPS-only; exercise actual cached offline launch on the secure localhost origin.
    await page.evaluate(async () => { await navigator.serviceWorker.register('/KidPhone/sw.js', {scope:'/KidPhone/'}); await navigator.serviceWorker.ready; });
    await reload(); await page.waitForFunction(() => navigator.serviceWorker.controller && window.__toyPhone);
    check(await visible('#school'), 'a launch under the service worker preserves School-only policy');
    if (useWebkit){
      // Playwright WebKit on Linux throws an internal browser error when a service-worker-controlled page is reloaded after
      // context.setOffline(true) (see tests/pages.cjs). The policy lives in localStorage, not the network, so check that the
      // worker cached the offline shell; Chromium below does the full forced-offline launch.
      const cached = await page.evaluate(async () => ({index:!!(await caches.match('index.html')), manifest:!!(await caches.match('manifest.webmanifest'))}));
      check(cached.index && cached.manifest, 'WebKit service worker cached the offline shell ' + JSON.stringify(cached));
    } else {
      await page.waitForTimeout(800); await context.setOffline(true); await reload(); await page.waitForFunction(() => window.__toyPhone);
      check(await visible('#school'), 'cached offline launch preserves School-only policy');
    }
    await context.setOffline(false);
    await page.evaluate(() => { const p=JSON.parse(localStorage.getItem('toyphone.access')); p.v=1; delete p.pinEnabled; p.attempts=0; p.until=0; localStorage.setItem('toyphone.access',JSON.stringify(p)); });
    await reload(); await page.waitForFunction(() => window.__toyPhone); await hold();
    check(await visible('#parentGate') && !(await visible('#settings')), 'legacy configured PIN stays enabled when migrating to optional PIN');
    check(errors.length === 0, 'no JavaScript errors: ' + errors.join('; '));
    await context.close();
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1; }).finally(() => server.close());
