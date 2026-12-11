/* A sound that fails to download once is tried again (cold-eyes review, Dec 11): the recorded roar fails on its first
   request (a bad signal), the synthesized roar stands in, and the next time the roar plays the recording loads and is
   kept. A file that isn't audio is a failed load, not an unhandled rejection. Run in Chromium, or with --webkit. */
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
    let roarAsks = 0;
    await context.route('**/assets/sounds/roar.mp3', r => { roarAsks++; return roarAsks === 1 ? r.fulfill({status:503, body:''}) : r.continue(); });
    await context.route('**/assets/sounds/moo.mp3', r => r.fulfill({contentType:'audio/mpeg', body:'not an mp3'}));   // can't be decoded
    await context.addInitScript(() => localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off'})));
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.recorded().includes('quack'), null, {timeout:20000});
    await page.waitForTimeout(500);
    const rec = () => page.evaluate(() => window.__toyPhone.recorded());
    check(!(await rec()).includes('roar') && roarAsks === 1, 'the roar recording failed to download the first time');
    await page.touchscreen.tap(195, 500); await page.waitForTimeout(200);
    await page.evaluate(() => window.__toyPhone.renderFx('roar', 0.5));   // the roar plays: synthesized this time
    await page.waitForFunction(() => window.__toyPhone.recorded().includes('roar'), null, {timeout:10000});
    check(roarAsks === 2, 'playing the roar again downloads the recording a second time, and it is kept');
    check(!(await rec()).includes('moo'), 'a file that is not audio is not kept as a recording');
    check(errors.length === 0, `no JavaScript errors or unhandled rejections ${errors.join('; ')}`);
    await context.close();
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
