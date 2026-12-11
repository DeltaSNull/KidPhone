/* Screen wake lock (cold-eyes review, Dec 11): the toy keeps the screen on while a child plays, but
   - five fast taps make one wake-lock request, not two locks of which one is never let go;
   - "Time for a break!" lets go of it (and a tap on the break screen doesn't ask again);
   - after a stretch with no touch it lets go too, and the next tap asks again.
   navigator.wakeLock is replaced by a stub that counts requests and releases. Run in Chromium, or with --webkit. */
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const ROOT = path.resolve(__dirname, '..');
const WEBKIT = process.argv.includes('--webkit');
const types = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.mp3':'audio/mpeg', '.png':'image/png'};
const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const file = path.join(ROOT, pathname === '/' ? 'index.html' : pathname);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()){ res.writeHead(404); res.end(); return; }
  res.writeHead(200, {'content-type':types[path.extname(file)] || 'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
const check = (condition, message) => { assert.ok(condition, message); console.log('ok  ' + message); };

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await (WEBKIT ? webkit : chromium).launch();
  try {
    const context = await browser.newContext({viewport:{width:390, height:844}, hasTouch:true, isMobile:true});
    await context.route('https://fonts.googleapis.com/**', r => r.fulfill({contentType:'text/css', body:''}));
    await context.route('https://fonts.gstatic.com/**', r => r.abort());
    await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
    await context.addInitScript(() => {
      localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off', play:15}));
      window.__wl = {requests:0, releases:0, held:0};
      const lockApi = {request(){
        window.__wl.requests++;
        return new Promise(resolve => setTimeout(() => {
          const lock = new EventTarget(); lock.released = false; window.__wl.held++;
          lock.release = () => { if (!lock.released){ lock.released = true; window.__wl.releases++; window.__wl.held--; lock.dispatchEvent(new Event('release')); } return Promise.resolve(); };
          resolve(lock);
        }, 80));
      }};
      Object.defineProperty(navigator, 'wakeLock', {configurable:true, get: () => lockApi});
    });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.waitForFunction(() => window.__toyPhone);
    const wl = () => page.evaluate(() => ({...window.__wl, ...window.__toyPhone.awake()}));
    const fiveTaps = () => page.evaluate(() => { for (let i = 0; i < 5; i++) document.getElementById('homeBtn').dispatchEvent(new PointerEvent('pointerdown', {bubbles:true, cancelable:true, pointerId:i + 1})); });

    await fiveTaps();
    await page.waitForTimeout(400);
    let w = await wl();
    check(w.requests === 1 && w.held === 1 && w.releases === 0, `five fast taps make one wake-lock request (${w.requests}) and hold one lock`);

    // Time for a break: the lock is let go of, and a tap on the break screen doesn't ask again
    await page.evaluate(() => window.__toyPhone.playTime(16 * 60000));
    await page.locator('#breakTime').waitFor({state:'visible', timeout:150000});
    await page.waitForTimeout(300);
    w = await wl();
    check(w.releases === 1 && w.held === 0, 'the break screen lets go of the wake lock');
    await page.evaluate(() => document.getElementById('btOwl').dispatchEvent(new PointerEvent('pointerdown', {bubbles:true, cancelable:true})));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));   // (coming back to the toy asks again, but not on the break screen)
    await page.waitForTimeout(400);
    w = await wl();
    check(w.requests === 1 && w.held === 0, 'nothing on the break screen asks for the screen to stay on again');

    // a new session (a parent starts over in a fresh page): idle for a while lets go; the next tap asks again
    await page.evaluate(() => { localStorage.setItem('toyphone.session', JSON.stringify({day:new Date().toDateString(), used:0, ended:false})); });
    await page.reload(); await page.waitForFunction(() => window.__toyPhone);
    await page.evaluate(() => window.__toyPhone.awakeIdle(600));
    await fiveTaps(); await page.waitForTimeout(300);
    check((await wl()).held === 1, 'playing again holds the lock');
    await page.waitForFunction(() => window.__wl.held === 0, null, {timeout:12000});
    check(true, 'with no touch for a while the lock is let go of');
    await fiveTaps(); await page.waitForTimeout(300);
    w = await wl();
    check(w.held === 1 && w.requests === 2, 'the next tap asks for it again (one request)');
    check(errors.length === 0, `no JavaScript errors ${errors.join('; ')}`);
    await context.close();
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
