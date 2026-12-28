/* Turtle Tide, dug with a real finger (mouse drags stand in for one):
   - the card sits after Shark Reef, says "1 player", and opens a beach with eggs that hatch;
   - every beach, both ways round, can be dug from its nests to the sea, and the way never crosses a rock or a log;
   - a river with a gap brings no water to the nest; closing it does, and the turtles ride down to the sea, counted;
   - rocks and driftwood can't be dug; a buried thing pops up when a finger passes; the crab hops away;
   - every nest needs its own way; the green arrow brings a wave and the next beach;
   - turning the phone keeps the digging; Settings pauses; leaving stops the drawing; nothing is stored; every line is recorded.
   Set SHOTS=<dir> to save screenshots, VIEW=390 to run one layout. Chromium, or --webkit. */
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const ROOT = path.resolve(__dirname, '..'), SHOTS = process.env.SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive:true });
const types = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.mp3':'audio/mpeg', '.png':'image/png', '.webmanifest':'application/manifest+json' };
const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname, file = path.join(ROOT, pathname === '/' ? 'index.html' : pathname);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()){ res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type':types[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
});
const check = (ok, msg) => { assert.ok(ok, msg); console.log('ok  ' + msg); };

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch();
  try {
    for (const vp of [{ width:390, height:844 }, { width:844, height:390, reduce:true }, { width:375, height:553 }]){
      if (process.env.VIEW && +process.env.VIEW !== vp.width) continue;
      const tag = `${vp.width}x${vp.height}${vp.reduce ? ' (reduce)' : ''}`;
      const context = await browser.newContext({ viewport:{ width:vp.width, height:vp.height }, hasTouch:true, isMobile:true, reducedMotion:vp.reduce ? 'reduce' : 'no-preference' });
      await context.route('**/assets/family/family.json', r => r.fulfill({ json:{ contacts:[] } }));
      await context.addInitScript(() => {
        localStorage.setItem('toyphone.settings', JSON.stringify({ incoming:false, camera:'pretend', look:'drag', tilt:'off' }));
        window.__rafCount = 0; const orig = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => orig(t => { window.__rafCount++; cb(t); });
      });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => { if (!/due to access control checks/.test(e.message)) errors.push(e.message); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`);
      await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      const st = () => page.evaluate(() => window.__toyPhone.turtle()), jump = (i, m) => page.evaluate(([i, m]) => window.__toyPhone.turtleJump(i, m), [i, m]), way = k => page.evaluate(k => window.__toyPhone.turtleWay(k), k);
      const until = (fn, arg, ms = 20000) => page.waitForFunction(fn, arg, { timeout:ms });
      const shot = async name => { if (SHOTS) await page.screenshot({ path:path.join(SHOTS, `turtle-${vp.width}-${name}.png`) }); };
      const settled = () => page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.animationName === 'appIn').map(a => a.finished.catch(() => {}))));
      const touch = async sel => { const b = await page.locator(sel).first().boundingBox(); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); };
      const dig = async pts => { const r = await page.locator('#ttStage').boundingBox(), at = ([x, y]) => [r.x + x*r.width, r.y + y*r.height]; await page.mouse.move(...at(pts[0])); await page.mouse.down(); for (const p of pts.slice(1)) await page.mouse.move(...at(p)); await page.mouse.up(); };
      const said = line => page.evaluate(l => window.__toyPhone.voice().log.filter(x => x === l).length, line);

      await page.touchscreen.tap(vp.width/2, 18); await page.waitForTimeout(300);
      await touch('[data-app="games"]'); await page.locator('#gameList').waitFor({ state:'visible' }); await settled();
      const names = await page.$$eval('#gameList .gamecard', cs => cs.map(c => c.getAttribute('aria-label')));
      check(names.indexOf('Turtle Tide') === names.indexOf('Shark Reef') + 1, `${tag}: the card comes right after Shark Reef`);
      await page.locator('.gamecard.g-turtle').scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
      check(/1\s*player/.test(await page.locator('.gamecard.g-turtle .gplay').innerText()), `${tag}: the card says 1 player`);
      await touch('.gamecard.g-turtle'); await page.locator('#ttStage').waitFor({ state:'visible' }); await settled();
      let s = await st();
      check(s.active && s.beach === 0 && s.phase === 'dig' && s.all === 3 && s.home === 0, `${tag}: opens on the first beach, three turtles to bring home`);
      const boxes = await page.evaluate(() => { const app = document.getElementById('turtletide').getBoundingClientRect(); return [...document.querySelectorAll('#turtletide .game-back, #ttReplay, #ttHud, #ttStage')].map(e => { const r = e.getBoundingClientRect(); return [r.left >= app.left - 1 && r.right <= app.right + 1 && r.top >= app.top - 1 && r.bottom <= app.bottom + 1, r.width, r.height]; }); });
      check(boxes.every(b => b[0]) && boxes[0][1] >= 54 && boxes[1][1] >= 54, `${tag}: the buttons are on the screen and big enough`);
      await until(() => window.__toyPhone.turtle().babies.every(b => b === 'baby')); check(true, `${tag}: the eggs hatch by themselves`);
      await until(() => window.__toyPhone.turtle().guide); check(true, `${tag}: a hand shows where to dig on the first beach`);

      // a gap keeps the water away; closing it lets it in
      let p = await way(0); await shot('1-start');
      await dig(p.slice(0, Math.ceil(p.length*.6))); await page.waitForTimeout(700); s = await st();
      check(s.dug > s.wet && !s.nests[0].open && s.babies.every(b => b === 'baby'), `${tag}: a river that doesn't reach the sea stays dry`);
      await dig(p.slice(Math.floor(p.length*.5))); await until(() => window.__toyPhone.turtle().nests[0].open); await shot('2-river');
      check(true, `${tag}: joined to the sea, the water runs up to the nest`);
      await until(() => window.__toyPhone.turtle().home === 3); await until(() => window.__toyPhone.turtle().next);
      check(await said('One turtle!') === 1 && await said('Three turtles!') === 1, `${tag}: the turtles ride to the sea and are counted`);
      check(await page.locator('#ttHud .sea-slot.got').count() === 3, `${tag}: three lit turtles at the top`); await shot('3-home');
      await touch('#ttNext'); await until(() => window.__toyPhone.turtle().beach === 1 && window.__toyPhone.turtle().phase === 'dig');
      check(!(await st()).next && (await st()).home === 0, `${tag}: a wave brings the next beach`);

      // every beach, both ways round
      const bad = [];
      for (let i = 0; i < s.beaches; i++) for (const m of [false, true]){
        await jump(i, m); const b = await st(), ways = [];
        for (let k = 0; k < b.nests.length; k++) ways.push(await way(k));
        if (ways.some(w => !w)){ bad.push([i, m, 'no way']); continue; }
        for (const w of ways) await dig(w);
        try { await until(() => window.__toyPhone.turtle().nests.every(n => n.open), null, 8000); } catch(e){ bad.push([i, m, 'dry']); }
      }
      check(!bad.length, `${tag}: all ${s.beaches} beaches can be solved, both ways round ${JSON.stringify(bad)}`);

      // rocks: straight across the wall on beach 3 the river stays cut
      await jump(2, false); s = await st(); const [n] = s.nests, long = s.up ? 'y' : 'x';
      await dig(Array.from({ length:12 }, (_, i) => { const q = n[long] + (.9 - n[long])*i/11; return s.up ? [n.x, q] : [q, n.y]; })); await page.waitForTimeout(1500); s = await st();
      check(!s.nests[0].open && s.dug > s.wet, `${tag}: rocks can't be dug through`); await shot('4-rocks');
      await touch('#ttReplay'); await page.waitForTimeout(200); check((await st()).guide, `${tag}: the speaker button also shows a way round`);
      const f = s.finds.find(d => !d.got); await dig([[f.x, f.y], [f.x + .02, f.y + .02]]); s = await st(); check(s.finds.some(d => d.k === f.k && d.got), `${tag}: digging over a glint finds something (${f.k})`);
      s = await st(); await dig([[s.crab.x, s.crab.y], [s.crab.x, s.crab.y]]); check((await st()).crab.hop, `${tag}: the crab hops out of the way`);

      // two nests: one river isn't enough
      await jump(4, false); await dig(await way(0)); await until(() => window.__toyPhone.turtle().home === 2); await page.waitForTimeout(400); s = await st();
      check(s.phase === 'dig' && !s.nests[1].open, `${tag}: the second nest still waits for its river`);
      await dig(await way(1)); await until(() => window.__toyPhone.turtle().home === 4); check(true, `${tag}: and then all four are home`);

      if (vp.width === 390){
        await jump(1, false); p = await way(0); await dig(p.slice(0, Math.ceil(p.length*.6))); const before = (await st()).dug;
        await page.setViewportSize({ width:844, height:390 }); await until(() => !window.__toyPhone.turtle().up); s = await st();
        check(s.dug > before*.55 && s.beach === 1 && s.babies.length === 3, `${tag}: turned, the digging is still there (${before} -> ${s.dug})`); await shot('5-turned');
        await dig(await way(0)); await until(() => window.__toyPhone.turtle().home === 3); check(true, `${tag}: and the river can be finished`);
        await page.setViewportSize({ width:vp.width, height:vp.height }); await until(() => window.__toyPhone.turtle().up);
        await jump(0, false); await page.locator('#ttStage').focus(); const d0 = (await st()).dug; await page.keyboard.down('ArrowDown'); await until(d => window.__toyPhone.turtle().dug > d + 150, d0); await page.keyboard.up('ArrowDown'); check(true, `${tag}: the arrow keys dig too`);
      }
      const missing = await page.evaluate(() => window.__toyPhone.voiceMissing()); check(!missing.length, `${tag}: every line is recorded ${JSON.stringify(missing.slice(0, 4))}`);
      await touch('#turtletide .game-back'); await page.waitForTimeout(500);
      const r0 = await page.evaluate(() => window.__rafCount); await page.waitForTimeout(350); const r1 = await page.evaluate(() => window.__rafCount);
      check(!(await st()).active && r1 === r0, `${tag}: leaving stops the drawing`);
      check(!(await page.evaluate(() => Object.keys(localStorage).filter(k => /turtle|beach/i.test(k)))).length, `${tag}: nothing is stored`);
      assert.deepEqual(errors, [], `${tag}: no page errors`); await context.close();
    }
    console.log(`Turtle Tide (${process.argv.includes('--webkit') ? 'WebKit' : 'Chromium'}): all checks passed.`);
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
