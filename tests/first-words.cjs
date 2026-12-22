/* First Words (R-64), with real taps: a Home section of four small apps for saying first words together.
   - Home has the icon, on usual and small phones, and nothing on Home runs off the screen; its menu has the four cards;
   - Say It: the word twice, then a quiet turn of four seconds or more (nothing said, a glow), then the fun part by
     itself, or at once on a tap; the arrow only after that; four words, each twice, before new ones;
   - Ready, Set, Go!: "Ready." "Set." and the turn before "Go!"; then the next toy waits for a tap;
   - More Bubbles: five bubbles to pop, "All gone!", "More?" and the turn before more come;
   - Peekaboo: "Where's the dog?" and the turn before "Peekaboo!"; a tap brings the next friend;
   - every line in the slow voice; opening Settings and closing it starts the round over; leaving stops it; a parent can
     switch the section off; nothing is stored and the microphone is never asked for.
   Portrait, landscape with Reduce Motion. Run in Chromium, or with --webkit. */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium, webkit} = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const types = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.mp3':'audio/mpeg', '.png':'image/png', '.webmanifest':'application/manifest+json'};
const server = http.createServer((req, res) => {
  const name = new URL(req.url, 'http://localhost').pathname, file = path.join(ROOT, name === '/' ? 'index.html' : name);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()){ res.writeHead(404); res.end(); return; }
  res.writeHead(200, {'content-type':types[path.extname(file)] || 'application/octet-stream'}); fs.createReadStream(file).pipe(res);
});
const check = (ok, message) => { assert.ok(ok, message); console.log('ok  ' + message); };

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch();
  const open = async (width, height, more = {}) => {
    const context = await browser.newContext({viewport:{width, height}, hasTouch:true, isMobile:true, ...more});
    await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
    await context.addInitScript(() => {
      if (!localStorage.getItem('toyphone.settings')) localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off'}));
      window.__asked = 0; const m = navigator.mediaDevices; if (m) m.getUserMedia = () => { window.__asked++; return Promise.reject(new Error('no')); };
    });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
    await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
    await page.touchscreen.tap(width/2, 18); await page.waitForTimeout(400);
    const touch = async sel => { const b = await page.locator(sel).first().boundingBox(); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); };
    return {context, page, errors, touch, st:() => page.evaluate(() => window.__toyPhone.words()), log:() => page.evaluate(() => window.__toyPhone.voice().log),
      phase:p => page.waitForFunction(p => window.__toyPhone.words().phase === p, p, {timeout:20000, polling:50})};
  };
  try {
    // Home on every size: all six icons whole and on the screen (home-screen.cjs has the installed app's shapes)
    await Promise.all([[390, 844], [390, 664], [375, 667], [320, 568], [844, 390], [667, 375], [568, 320]].map(async ([w, h]) => {
      const {context, page, errors, touch} = await open(w, h);
      const boxes = await page.evaluate(() => { const a = document.querySelector('#apps').getBoundingClientRect(); return [...document.querySelectorAll('.appicon')].map(e => { const r = e.getBoundingClientRect(); return {n:e.dataset.app, w:r.width, ok:r.left >= a.left - 1 && r.right <= a.right + 1 && r.top >= a.top - 1 && r.bottom <= a.bottom + 1}; }); });
      check(boxes.length === 6 && boxes.every(b => b.ok && b.w >= 84), `${w}x${h}: six icons, all on the screen ${JSON.stringify(boxes.filter(b => !b.ok || b.w < 84))}`);
      await touch('.appicon[data-app="words"]'); await page.waitForTimeout(500);
      const cards = await page.locator('#wordsList .gamecard:visible').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(), n = e.querySelector('.gname').getBoundingClientRect(); return {n:e.getAttribute('aria-label'), ok:r.width >= 80 && r.height >= 100 && r.bottom <= innerHeight && n.left >= r.left && n.right <= r.right}; }));
      check(cards.map(c => c.n).join() === 'Say It,Ready, Set, Go!,More Bubbles,Peekaboo' && cards.every(c => c.ok), `${w}x${h}: four cards, their names whole`);
      assert.deepEqual(errors, []); await context.close();
    }));

    await Promise.all([[390, 844, {}], [844, 390, {reducedMotion:'reduce'}]].map(async ([w, h, more]) => {
      const tag = `${w}x${h}`, {context, page, errors, touch, st, log, phase} = await open(w, h, more);
      const go = async card => { await page.evaluate(() => window.__toyPhone.go('words')); await page.waitForTimeout(450); await touch(`.gamecard[aria-label="${card}"]`); await page.waitForTimeout(100); };
      const stored = () => page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort())), before = await stored();
      const middle = async sel => touch(sel);

      // ----- Say It
      let n = (await log()).length; await go('Say It'); await phase('hear');
      let t = Date.now(), said = (await log()).slice(n);
      check(said.length === 2 && said[0] === said[1], `${tag} Say It: the word twice, then the child's turn (${said.join(' ')})`);
      check(await page.locator('#fwSay.fw-hear').count() === 1 && await page.locator('#fwNext').isHidden(), `${tag} Say It: a soft glow, and no arrow yet`);
      await phase('fun'); const waited = Date.now() - t;
      await phase('rest');
      check(waited >= 3800 && waited < 7000 && (await log()).length === n + 3, `${tag} Say It: a quiet turn (${waited} ms), then the fun part by itself: "${(await log()).at(-1)}"`);
      await phase('rest'); check(await page.locator('#fwNext').isVisible(), `${tag} Say It: now the arrow`);
      const back = await page.locator('#sayit .sc-back').boundingBox(), nx = await page.locator('#fwNext').boundingBox();
      check(back.width >= 56 && nx.width >= 60 && back.x + back.width < nx.x, `${tag} Say It: the way back and the arrow are big and apart`);
      const seen = [(await st()).word];
      for (let i = 0; i < 8; i++){
        await touch('#fwNext'); await phase('say'); seen.push((await st()).word); await phase('hear');
        await page.waitForTimeout(100); await middle('#fwSay'); await phase('fun'); await phase('rest'); await page.waitForTimeout(250);
      }
      const four = new Set(seen.slice(0, 8));
      check(four.size === 4 && new Set(seen.slice(0, 4)).size === 4 && !four.has(seen[8]), `${tag} Say It: four words, each twice, then a new one (${seen.join(' ')}); a tap answers at once`);
      n = (await log()).length; await middle('#fwSay'); await page.waitForTimeout(300); await phase('rest');
      check((await log()).length === n + 1, `${tag} Say It: a tap on the picture says it again`);

      // ----- Ready, Set, Go!
      n = (await log()).length; await go('Ready, Set, Go!'); await phase('hear');
      check((await log()).slice(n).join(' ') === 'Ready. Set.', `${tag} Ready, Set, Go!: "Ready." "Set." and the wait`);
      await phase('fun'); check((await log()).at(-1).startsWith('Go!'), `${tag} Ready, Set, Go!: "Go!"`);
      const toy = (await st()).toy; await phase('rest'); check((await st()).toy !== toy && (await log()).at(-1) === 'Again?', `${tag} Ready, Set, Go!: another toy: "Again?"`);
      await page.waitForTimeout(600); await middle('#fwGo'); await phase('hear'); await page.waitForTimeout(550); await middle('#fwGo'); await phase('fun');
      check((await st()).rounds === 2, `${tag} Ready, Set, Go!: a tap starts it, and a tap in the wait is "Go!"`);

      // ----- More Bubbles
      n = (await log()).length; await go('More Bubbles'); await page.waitForFunction(() => window.__toyPhone.words().bubbles === 5);
      const crowd = await page.evaluate(() => { const b = [...document.querySelectorAll('.fw-pop')].map(e => e.getBoundingClientRect()), k = document.querySelector('#morebubbles .sc-back').getBoundingClientRect(), a = document.querySelector('#apps').getBoundingClientRect();
        const hit = (p, q) => p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom; return {small:Math.min(...b.map(r => r.width)), bad:b.filter((r, i) => hit(r, k) || r.left < a.left || r.right > a.right || r.bottom > a.bottom || b.some((q, j) => j > i && hit(r, q))).length}; });
      check(crowd.small >= 80 && !crowd.bad, `${tag} More Bubbles: five big bubbles, clear of each other and the way back ${JSON.stringify(crowd)}`);
      for (let i = 5; i > 0; i--){ await touch('.fw-pop:not(.gone)'); await page.waitForFunction(k => window.__toyPhone.words().bubbles === k, i - 1); await page.waitForTimeout(150); }
      await phase('hear'); check((await log()).slice(-3).join(' ') === 'Pop! All gone! More?', `${tag} More Bubbles: all popped: "All gone!" "More?" and the wait`);
      await page.waitForTimeout(600); await touch('#fwWand'); await page.waitForFunction(() => window.__toyPhone.words().bubbles === 5);
      check((await log()).at(-1) === 'More! More bubbles!', `${tag} More Bubbles: a tap (or a while) brings more`);

      // ----- Peekaboo
      n = (await log()).length; await go('Peekaboo'); await phase('hear');
      check((await log()).slice(n).join(' ') === "Where's the dog?" && await page.locator('.fw-peek.open').count() === 0, `${tag} Peekaboo: hidden: "Where's the dog?" and the wait`);
      await page.waitForTimeout(200); await middle('#fwPeek'); await phase('fun'); await phase('rest');
      check((await log()).at(-1) === 'Peekaboo! Hi, dog!' && await page.locator('.fw-peek.open').count() === 1, `${tag} Peekaboo: "Peekaboo! Hi, dog!"`);
      await page.waitForTimeout(500); await middle('#fwPeek'); await phase('hear'); check((await st()).pal === 'cat', `${tag} Peekaboo: a tap, and the next friend hides`);

      // ----- Settings in the middle of the wait: afterwards the round starts over; leaving stops it
      n = (await log()).length; await page.locator('#clock').dispatchEvent('pointerdown', {pointerId:1}); await page.locator('#settings').waitFor({state:'visible', timeout:10000}); await page.locator('#clock').dispatchEvent('pointerup', {pointerId:1});
      n = (await log()).length; await page.waitForTimeout(5000); check((await log()).length === n, `${tag}: nothing goes on behind Settings`); await page.keyboard.press('Escape');
      await page.waitForFunction(k => window.__toyPhone.voice().log.length > k, n, {timeout:8000}); check((await log()).at(-1) === "Where's the cat?", `${tag}: back from Settings, the round starts over`);
      await phase('hear'); await touch('#peekaboo .sc-back'); await page.waitForTimeout(400); n = (await log()).length;
      check(await page.locator('#words').isVisible(), `${tag}: the way back goes to First Words`);
      await page.waitForTimeout(5200); check((await log()).length === n && (await st()).phase === 'off', `${tag}: nothing goes on after leaving`);

      const v = await page.evaluate(() => window.__toyPhone.voice());
      check(!v.fallbacks.length && await page.evaluate(() => window.__toyPhone.voiceMissing().length) === 0, `${tag}: every line has its recording`);
      check(await stored() === before && await page.evaluate(() => window.__asked) === 0, `${tag}: nothing stored, no microphone or camera asked for`);
      await page.evaluate(() => localStorage.setItem('toyphone.access', JSON.stringify({v:2, mode:'custom', apps:{words:false}}))); await page.reload(); await page.waitForFunction(() => window.__toyPhone);
      await page.evaluate(() => window.__toyPhone.go('sayit')); check(await page.locator('.appicon[data-app="words"]').isHidden() && await page.locator('#home').isVisible(), `${tag}: a parent can switch First Words off`);
      assert.deepEqual(errors, [], tag + ': no page errors'); await context.close();
    }));
    console.log('First Words: say it, wait, and the fun part.');
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
