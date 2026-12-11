/* Unlocked Settings lock again (cold-eyes review, Dec 11): after a minute with no touch inside Settings they close, so a
   phone put down with Settings open doesn't stay unlocked; a touch inside Settings starts the minute again. The minute is
   shortened through a test hook. Run in Chromium, or with --webkit. */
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
    await context.addInitScript(() => localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off'})));
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.waitForFunction(() => window.__toyPhone);
    const hold = async () => {
      await page.locator('#clock').dispatchEvent('pointerdown', {pointerId:1});
      await page.waitForFunction(() => !document.getElementById('settings').hidden, null, {timeout:10000});
      await page.locator('#clock').dispatchEvent('pointerup', {pointerId:1});
    };
    const shown = () => page.locator('#settings').isVisible();

    await hold();
    check(await shown(), 'the clock hold opens Settings (no PIN)');
    await page.evaluate(() => window.__toyPhone.settingsIdle(4000));
    await page.waitForTimeout(2500);
    await page.locator('#settings').dispatchEvent('pointerdown');
    await page.waitForTimeout(2500);
    check(await shown(), 'a touch inside Settings starts the idle minute again');
    await page.waitForFunction(() => document.getElementById('settings').hidden, null, {timeout:6000});
    check(!(await shown()) && await page.locator('#home').isVisible(), 'with no touch for the idle time, Settings close and the toy is back');
    check(await page.evaluate(() => [...document.getElementById('screen').children].every(el => !el.inert)), 'nothing is left blocked after Settings close themselves');
    check(errors.length === 0, `no JavaScript errors ${errors.join('; ')}`);
    await context.close();
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
