/* The quiet reminder, with real taps: every activity that waits for an answer asks its question again after fifteen
   quiet seconds (no touch, no voice), as the newer games already did:
   - School: ABC Snack, ABC Caterpillar, 123 Snack, Dino Picnic, Letter Path (Hear), Animal Delivery, Sorting Station, Pattern Train,
     More Snacks, Story Time's questions, Feelings Friends; Games: Snack Time, Wild Tap's Find It, Cookie Shop, Train Tracks;
   - the real wait is fifteen seconds after the voice stops; at most two reminders until the next touch, and a touch
     starts the count again; nothing behind Settings or after leaving; Snack Time with "Animal names" off (the default)
     wiggles the bubble without a word, and with it on says the wish again;
   - Animal Kitchen, Animal Doctor and Weather Wardrobe keep their own reminders (not doubled).
   (Most checks shorten the wait with the test hook quietAfter; one uses the real fifteen seconds.) Portrait. Run in
   Chromium, or with --webkit. */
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

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch();
  const errors = [];
  const open = async (names = false) => {
    const context = await browser.newContext({viewport:{width:390, height:844}, hasTouch:true, isMobile:true});
    await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
    await context.addInitScript(names => localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off', voice:{names}})), names);
    const page = await context.newPage();
    page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
    await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
    await page.touchscreen.tap(195, 300); await page.waitForTimeout(300);
    return {context, page};
  };
  try {
    let {context, page} = await open();
    const said = () => page.evaluate(() => window.__toyPhone.voice().log);
    const quiet = () => page.evaluate(() => window.__toyPhone.quiet());
    const touch = async selector => { const box = await page.locator(selector).first().boundingBox(); await page.touchscreen.tap(box.x + box.width/2, box.y + box.height/2); };
    // waiting for an answer, the voice done and the quiet clock running (not the gap between two lines)
    const waiting = (spoken = 0, timeout = 40000) => page.waitForFunction(n => { const q = window.__toyPhone.quiet(), v = window.__toyPhone.voice(); return v.log.length > n && q.waiting && !q.times && q.quiet >= 1000 && !v.speaking; }, spoken, {timeout, polling:100});
    // the line asked again: the last thing said before the quiet comes round once more
    const again = async (tag, spoken, timeout = 10000) => {
      let asked, heard;
      for (let tries = 0; ; tries++){
        await waiting(spoken); const before = await said(); asked = before.at(-1);
        await page.waitForFunction(n => window.__toyPhone.voice().log.length > n, before.length, {timeout});
        heard = (await said()).at(-1);   // (the speaker's words: the question, without a first-time "Add snacks, then tap the check!")
        // a slow machine can leave a long gap between a welcome and the question: that next line is not a reminder yet
        if ((await quiet()).times || tries >= 3) break;
        spoken = before.length;
      }
      check((asked.includes(heard) || heard.includes(asked)) && (await quiet()).times === 1, `${tag}: a quiet while, and it asks again: "${heard}"${heard === asked ? '' : ` (asked: "${asked}")`}`);
    };

    // 1. the real wait, in ABC Snack: fifteen seconds after the voice stops, twice at most, a touch starts again
    await page.evaluate(() => window.__toyPhone.go('abcsnack'));
    await waiting(1);   // (the welcome, then the question: on a slow machine the gap between them can pass for quiet)
    for (let n = 0; n !== (await said()).length; ){ n = (await said()).length; await page.waitForTimeout(2000); if ((await said()).length > n) await waiting(n); }
    const asked = (await said()).at(-1), t0 = Date.now() - (await quiet()).quiet;
    await page.waitForFunction(q => window.__toyPhone.voice().log.filter(t => t === q).length >= 2, asked, {timeout:20000});
    const waited = (Date.now() - t0)/1000;
    check(waited > 14 && waited < 17,`ABC Snack: "${asked}" is asked again after fifteen quiet seconds (${waited.toFixed(1)} s)`);
    await page.evaluate(() => window.__toyPhone.quietAfter(2500));
    await page.waitForFunction(q => window.__toyPhone.voice().log.filter(t => t === q).length >= 3, asked, {timeout:8000});
    await page.waitForTimeout(4000);
    check((await said()).filter(t => t === asked).length === 3 && (await quiet()).times === 2, 'two reminders, then it waits quietly for a touch');
    await touch('#asScene'); await page.waitForTimeout(200);
    check((await quiet()).times === 0, 'a touch starts the count again');
    await page.waitForFunction(q => window.__toyPhone.voice().log.filter(t => t === q).length >= 4, asked, {timeout:8000});
    check(true, 'and after another quiet while, it asks again');

    // 2. nothing behind Settings, nothing once the child has left
    let n = (await said()).length;
    await page.evaluate(() => { document.getElementById('settings').hidden = false; });
    await page.waitForTimeout(3500);
    check((await said()).length === n, 'not while Settings is open');
    await page.evaluate(() => { document.getElementById('settings').hidden = true; window.__toyPhone.go('home'); });
    n = (await said()).length; await page.waitForTimeout(3500);
    check((await said()).length === n, 'not after leaving for Home');

    // 3. every activity that waits for an answer
    for (const g of ['numsnack', 'caterpillar', 'dinopicnic', 'delivery', 'sorting', 'patterntrain', 'moresnacks', 'feelings', 'cookies', 'tracks']){
      const spoken = (await said()).length;
      await page.evaluate(g => window.__toyPhone.go(g), g);
      await again(g, spoken);
      await page.evaluate(() => window.__toyPhone.go('home')); await page.waitForTimeout(300);
    }
    // Story Time: a book in questions mode (the default); the question, not the pages read together
    await page.evaluate(() => window.__toyPhone.go('storytime')); await page.waitForTimeout(800);
    let spoken = (await said()).length; await touch('#storytime .sa-book'); await again('storytime', spoken, 12000);
    await page.evaluate(() => window.__toyPhone.go('home')); await page.waitForTimeout(300);
    // Wild Tap: Find It
    await page.evaluate(() => window.__toyPhone.go('wildtap')); await page.waitForTimeout(500);
    spoken = (await said()).length; await touch('#wildtap [data-wt="find"]'); await again('wildtap Find It', spoken);
    await page.evaluate(() => window.__toyPhone.go('home')); await page.waitForTimeout(300);
    // Letter Path: meet a, trace it, then Hear asks "Which one starts with A?" again
    await page.evaluate(() => window.__toyPhone.go('letterpath')); await page.waitForTimeout(900);
    await touch('.lp-stone[data-l="a"]'); await page.waitForFunction(() => window.__toyPhone.path().next, null, {timeout:15000});
    await touch('#lpNext'); await page.waitForTimeout(900);
    const cdp = page.context().browser().browserType().name() === 'chromium' ? await page.context().newCDPSession(page) : null;
    for (let k = 0; k < 6; k++){
      const pts = await page.evaluate(() => window.__toyPhone.pathPts()); if (!pts) break;
      if (cdp){
        const at = ([x, y]) => [{x, y, id:1}];
        await cdp.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:at(pts[0])});
        for (let i = 1; i < pts.length; i += 2) await cdp.send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:at(pts[i])});
        await cdp.send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:at(pts.at(-1))}); await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]});
      } else {
        await page.mouse.move(...pts[0]); await page.mouse.down(); for (let i = 1; i < pts.length; i += 2) await page.mouse.move(...pts[i]); await page.mouse.move(...pts.at(-1)); await page.mouse.up();
      }
      await page.waitForTimeout(200);
    }
    await page.waitForFunction(() => window.__toyPhone.path().step === 'hear', null, {timeout:15000});
    await again('letterpath Hear', (await said()).length - 1);
    await page.evaluate(() => window.__toyPhone.go('home')); await page.waitForTimeout(300);

    // 4. the newer games keep their own reminder (one, not two)
    await page.evaluate(() => window.__toyPhone.go('wardrobe')); await page.waitForTimeout(1500);
    check(!(await quiet()).waiting, 'Weather Wardrobe, Animal Doctor and Animal Kitchen keep their own reminders (not registered twice)');
    await page.evaluate(() => window.__toyPhone.go('home'));

    // 5. Snack Time: Animal names off (the default) wiggles the bubble, without a word
    await page.evaluate(() => window.__toyPhone.go('snacktime'));
    await waiting(); n = (await said()).length;
    await page.waitForFunction(() => document.getElementById('stThink').classList.contains('wig'), null, {timeout:8000});
    check((await said()).length === n && (await quiet()).times === 1, 'Snack Time, Animal names off: the bubble wiggles, without a word');
    await context.close();
    // ... and with it on, the wish is said again
    ({context, page} = await open(true));
    await page.evaluate(() => { window.__toyPhone.quietAfter(2500); window.__toyPhone.go('snacktime'); });
    await again('snacktime, Animal names on', 0);
    await context.close();

    check(!errors.length, `no JavaScript errors ${errors.slice(0, 3).join(' | ')}`);
  } finally {
    await browser.close(); server.close();
  }
  console.log('\nQuiet reminder checks passed.');
})().catch(e => { console.error(e); process.exit(1); });
