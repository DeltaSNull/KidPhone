/* The pretend camera listens to the phone's motion only while it runs (cold-eyes review, Dec 11): opening Camera adds the
   deviceorientation listener, and going Home (or leaving Camera any other way) removes it, so the phone doesn't keep
   sending motion readings to a toy that isn't using them. Run in Chromium, or with --webkit. */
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
    await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
    await context.route('**/assets/voice/voice.json', r => r.fulfill({status:404, body:''}));
    await context.addInitScript(() => {
      localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'move', tilt:'off'}));
      const live = window.__orientListeners = new Set();
      const add = window.addEventListener, remove = window.removeEventListener;
      window.addEventListener = function(type, fn, opts){ if (type === 'deviceorientation') live.add(fn); return add.call(this, type, fn, opts); };
      window.removeEventListener = function(type, fn, opts){ if (type === 'deviceorientation') live.delete(fn); return remove.call(this, type, fn, opts); };
    });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.waitForFunction(() => window.__toyPhone);
    const count = () => page.evaluate(() => window.__orientListeners.size);
    const go = name => page.evaluate(name => window.__toyPhone.go(name), name);
    check(await count() === 0, 'at Home nothing listens to the phone\'s motion');
    await go('camera'); await page.waitForTimeout(500);
    check(await count() === 1, 'the pretend camera listens while it is open');
    await go('home'); await page.waitForTimeout(300);
    check(await count() === 0, 'going Home removes the motion listener');
    await go('camera'); await page.waitForTimeout(300); await go('photos'); await page.waitForTimeout(300);
    check(await count() === 0, 'leaving Camera for Photos removes it too');
    await go('camera'); await page.waitForTimeout(300);
    check(await count() === 1, 'coming back to Camera listens again (one listener)');
    check(errors.length === 0, `no JavaScript errors ${errors.join('; ')}`);
    await context.close();
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
