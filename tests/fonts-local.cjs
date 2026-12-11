/* The toy's fonts are bundled (cold-eyes review, Dec 11): launching it asks no other site for anything (Google Fonts used
   to get the phone's address on every launch and hold first paint), and the pixel display font still renders with every
   fonts.* request refused. Run in Chromium, or with --webkit. */
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const ROOT = path.resolve(__dirname, '..');
const WEBKIT = process.argv.includes('--webkit');
const types = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.mp3':'audio/mpeg', '.png':'image/png', '.webmanifest':'application/manifest+json'};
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
    const outside = [];
    await context.route(/^https?:\/\/(?!127\.0\.0\.1[:/])/, r => { outside.push(r.request().url()); r.abort(); });
    await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
    await context.addInitScript(() => localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off'})));
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.waitForFunction(() => window.__toyPhone);
    await page.touchscreen.tap(195, 500); await page.waitForTimeout(500);
    await page.evaluate(() => document.fonts.ready);
    check(!/fonts\.(googleapis|gstatic)\.com/.test(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')), 'index.html names no Google Fonts address');
    check(outside.length === 0, `launching and tapping asks no other site for anything${outside.length ? ': ' + outside.join(', ') : ''}`);
    const loaded = await page.evaluate(async () => {
      await Promise.all([document.fonts.load('500 24px "Pixelify Sans"', 'Toy Phone'), document.fonts.load('700 24px "Pixelify Sans"', 'Toy Phone')]);
      return [...document.fonts].filter(f => f.family.replace(/"/g, '') === 'Pixelify Sans' && f.status === 'loaded').map(f => String(f.weight));
    });
    check(loaded.includes('500') && loaded.includes('700'), `the bundled Pixelify Sans renders in weights ${[...new Set(loaded)].join(' and ')}`);
    check(errors.length === 0, `no JavaScript errors ${errors.join('; ')}`);
    await context.close();
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
