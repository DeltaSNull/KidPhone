/* Odd saved data never stops the toy from loading (cold-eyes review, Dec 11): saved photos that are valid JSON but not a
   list, and unreadable settings, still give a working toy whose clock hold opens Settings. Run in Chromium, or with --webkit. */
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
    for (const [what, seed] of [
      ['photos saved as an object, settings unreadable', {'toyphone.photos':'{}', 'toyphone.settings':'{'}],
      ['photos saved as a number', {'toyphone.photos':'42', 'toyphone.settings':JSON.stringify({incoming:false})}],
      ['photos saved as null', {'toyphone.photos':'null', 'toyphone.settings':JSON.stringify({incoming:false})}]
    ]){
      const context = await browser.newContext({viewport:{width:390, height:844}, hasTouch:true, isMobile:true});
      await context.route('https://fonts.googleapis.com/**', r => r.fulfill({contentType:'text/css', body:''}));
      await context.route('https://fonts.gstatic.com/**', r => r.abort());
      await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
      await context.route('**/assets/voice/voice.json', r => r.fulfill({status:404, body:''}));
      await context.addInitScript(seed => { for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v); }, seed);
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(`http://127.0.0.1:${server.address().port}/`);
      await page.waitForFunction(() => window.__toyPhone, null, {timeout:15000});
      check(typeof await page.evaluate(() => window.__toyPhone.photos()) === 'number', `${what}: the toy loads (its photo list is a list again)`);
      await page.locator('#clock').dispatchEvent('pointerdown', {pointerId:1});
      await page.waitForFunction(() => !document.getElementById('settings').hidden || !document.getElementById('parentGate').hidden, null, {timeout:10000});
      await page.locator('#clock').dispatchEvent('pointerup', {pointerId:1});
      check(await page.locator('#settings').isVisible(), `${what}: the clock hold still opens Settings`);
      check(errors.length === 0, `${what}: no JavaScript errors ${errors.join('; ')}`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
