/* Octo Climb, with real taps and drags:
   - the card sits after Turtle Tide, says "1 player", and opens at the foot of the ship with a hand on the first hold;
   - 240 climbs (40 of each kind) are fair: from under each hold the next one is in reach, with a swinging one at its farthest;
   - a tap on a hold in reach sticks an arm there and the body follows, in the hold's color; so does pulling an arm to it;
   - too far: the arm springs back and nothing changes; a slippery hold lets go, and the arm before it holds on;
   - silly hats pile up on its head; every climb can be climbed to the bell, which brings the green arrow and the next climb;
   - turning the phone starts the climb again at the new size; leaving stops the drawing; nothing is stored; every line is recorded.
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
      const st = () => page.evaluate(() => window.__toyPhone.octo()), jump = i => page.evaluate(i => window.__toyPhone.octoJump(i), i), until = (fn, arg, ms = 20000) => page.waitForFunction(fn, arg, { timeout:ms });
      const shot = async name => { if (SHOTS) await page.screenshot({ path:path.join(SHOTS, `octo-${vp.width}-${name}.png`) }); };
      const settled = () => page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.animationName === 'appIn').map(a => a.finished.catch(() => {}))));
      const touch = async sel => { const b = await page.locator(sel).first().boundingBox(); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); };
      const at = async (x, y) => { const r = await page.locator('#ocStage').boundingBox(); return [r.x + x*r.width, r.y + y*r.height]; }, tapAt = async h => page.touchscreen.tap(...await at(h.x, h.y));
      const still = () => until(() => { const o = window.__toyPhone.octo(); return !o.pull && o.body.v < 9; });
      const shown = h => h.y > .03 && h.y < .97;
      /* one step up: the next hold of the way, or the bell */
      const step = async () => { await still(); const s = await st(), low = s.stuck.length ? s.stuck.at(-1) : 99, h = s.bell.reach && shown(s.bell) ? s.bell : s.holds.filter(h => h.main && h.reach && h.id < low && shown(h)).sort((a, b) => a.id - b.id)[0]; if (!h) return false; await tapAt(h); await page.waitForTimeout(120); return true; };

      await page.touchscreen.tap(vp.width/2, 18); await page.waitForTimeout(300);
      await touch('[data-app="games"]'); await page.locator('#gameList').waitFor({ state:'visible' }); await settled();
      const names = await page.$$eval('#gameList .gamecard', cs => cs.map(c => c.getAttribute('aria-label')));
      check(names.indexOf('Octo Climb') === names.indexOf('Turtle Tide') + 1 && names.indexOf('Dino Buddies') === names.indexOf('Octo Climb') + 1, `${tag}: the card sits between Turtle Tide and Dino Buddies`);
      await page.locator('.gamecard.g-octo').scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
      check(/1\s*player/.test(await page.locator('.gamecard.g-octo .gplay').innerText()), `${tag}: the card says 1 player`);
      await touch('.gamecard.g-octo'); await page.locator('#ocStage').waitFor({ state:'visible' }); await settled();
      let s = await st(); check(s.active && s.climb === 0 && s.phase === 'climb' && !s.stuck.length, `${tag}: opens at the foot of the first ship`);
      const boxes = await page.evaluate(() => { const app = document.getElementById('octoclimb').getBoundingClientRect(); return [...document.querySelectorAll('#octoclimb .game-back, #ocReplay, #ocHud, #ocStage')].map(e => { const r = e.getBoundingClientRect(); return [r.left >= app.left - 1 && r.right <= app.right + 1 && r.top >= app.top - 1 && r.bottom <= app.bottom + 1, r.width]; }); });
      check(boxes.every(b => b[0]) && boxes[0][1] >= 54 && boxes[1][1] >= 54, `${tag}: the buttons are on the screen and big enough`);
      await until(() => window.__toyPhone.octo().hint); check((await st()).holds.some(h => h.id === 4 && h.reach), `${tag}: a hand shows the first hold`); await shot('1-start');

      // fair climbs
      const unfair = await page.evaluate(() => { const out = [];
        for (let c = 0; c < 6; c++) for (let k = 0; k < 40; k++){ window.__toyPhone.octoJump(c); const s = window.__toyPhone.octo(), P = h => ({x:h.x*s.w, y:h.y*s.h, sw:h.sw ? 9 : 0}), way = [P(s.bell), ...s.holds.filter(h => h.main).sort((a, b) => a.id - b.id).map(P)], n = way.length;
          const first = Math.hypot(way[n - 1].x - s.body.x*s.w, way[n - 1].y - s.body.y*s.h); if (first > 64) out.push([c, 'start', Math.round(first)]);
          for (let i = n - 1; i > 0; i--){ const a = way[i], b = way[i - 1], under = way[i + 1] || a, x = a.x*.85 + under.x*.15, y = a.y*.85 + under.y*.15 + 12, d = Math.hypot(Math.abs(b.x - x), b.y - y); if (d > 64) out.push([c, i, Math.round(d)]); if (b.x < 9 || b.x > s.w - 9) out.push([c, i, 'off']); } }
        return out; });
      check(!unfair.length, `${tag}: 240 climbs: every next hold is in reach ${JSON.stringify(unfair.slice(0, 5))}`);

      // a tap, then a pull
      await jump(1); s = await st(); let h = s.holds.find(h => h.id === 7); await tapAt(h); await until(() => window.__toyPhone.octo().stuck.length === 1); s = await st();
      check(s.stuck[0] === 7 && s.hue === h.k, `${tag}: a tap sticks an arm to the ${h.k} hold, and the octopus turns ${h.k}`);
      await still(); s = await st(); h = s.holds.find(h => h.id === 6); { await page.mouse.move(...await at(s.body.x, s.body.y)); await page.mouse.down(); await page.mouse.move(...await at((s.body.x + h.x)/2, (s.body.y + h.y)/2 + .01), { steps:4 }); await page.waitForTimeout(150); await shot('2-pull'); await page.mouse.move(...await at(h.x, h.y), { steps:4 }); await until(() => window.__toyPhone.octo().stuck.includes(6)); await page.mouse.up(); }
      check(true, `${tag}: and an arm can be pulled to a hold`);
      // too far
      await still(); s = await st(); const far = s.holds.filter(h => !h.reach && shown(h)).sort((a, b) => a.y - b.y)[0];
      if (far){ const was = s.stuck.join(); await tapAt(far); await page.waitForTimeout(1300); s = await st(); check(s.stuck.join() === was && !s.pull, `${tag}: too far, and the arm springs back`); }

      // every climb, to the bell
      let hats = 0;
      for (let c = 0; c < s.climbs; c++){
        await jump(c); let tries = 0;
        for (; tries < 45; tries++){ s = await st(); if (s.phase !== 'climb') break; const hat = s.hats.find(x => !x.got && x.reach && shown(x)); if (hat){ await still(); await tapAt((await st()).hats.find(x => x.k === hat.k)); await page.waitForTimeout(350); } if (!await step()) await page.waitForTimeout(150); }
        s = await st(); hats = Math.max(hats, s.pile.length); check(s.phase === 'party', `${tag}: climb ${c + 1}: up to the bell in ${tries} steps, with ${s.pile.length} hats`); if (c === 1 || c === 5){ await page.waitForTimeout(700); await shot('3-bell-' + (c + 1)); }
      }
      check(hats >= 2, `${tag}: silly hats pile up on its head`);
      await until(() => window.__toyPhone.octo().next); await touch('#ocNext'); await until(() => window.__toyPhone.octo().climb === 6 && window.__toyPhone.octo().phase === 'climb'); check(true, `${tag}: the green arrow leads to another climb, and they never run out`);

      // slippery
      await jump(3); let slipped = false;
      for (let t = 0; t < 14 && !slipped; t++){ await step(); await page.waitForTimeout(350); s = await st(); const last = s.holds.find(h => h.id === s.stuck.at(-1)); if (last?.slip){ const prior = s.stuck[0]; await until(id => !window.__toyPhone.octo().stuck.includes(id), last.id); s = await st(); slipped = true; check(s.stuck.length === 1 && s.stuck[0] === prior && s.phase === 'climb', `${tag}: a slippery hold lets go, the arm before it doesn't`); } }
      check(slipped, `${tag}: climb 4 has a slippery hold`);

      if (vp.width === 390){
        const port = async () => (await st()).ports.find(o => shown(o)); await jump(0); await still(); const o = await port(); if (o){ await tapAt(o); await page.waitForTimeout(120); check((await st()).ports.some(q => q.t > 0), `${tag}: someone peeks out of a porthole`); }
        await jump(1); await page.setViewportSize({ width:844, height:390 }); await until(() => window.__toyPhone.octo().w > window.__toyPhone.octo().h); check(await step() && (await st()).phase === 'climb', `${tag}: turned, the climb is there at the new size`);
        await page.setViewportSize({ width:vp.width, height:vp.height }); await until(() => window.__toyPhone.octo().h > window.__toyPhone.octo().w);
        await page.locator('#ocStage').focus(); await page.keyboard.press('ArrowUp'); await until(() => window.__toyPhone.octo().stuck.length === 1); check(true, `${tag}: the up arrow key climbs too`);
      }
      const missing = await page.evaluate(() => window.__toyPhone.voiceMissing()); check(!missing.length, `${tag}: every line is recorded ${JSON.stringify(missing.slice(0, 4))}`);
      await touch('#octoclimb .game-back'); await page.waitForTimeout(500);
      const r0 = await page.evaluate(() => window.__rafCount); await page.waitForTimeout(350); const r1 = await page.evaluate(() => window.__rafCount);
      check(!(await st()).active && r1 === r0, `${tag}: leaving stops the drawing`);
      check(!(await page.evaluate(() => Object.keys(localStorage).filter(k => /octo|climb/i.test(k)))).length, `${tag}: nothing is stored`);
      assert.deepEqual(errors, [], `${tag}: no page errors`); await context.close();
    }
    console.log(`Octo Climb (${process.argv.includes('--webkit') ? 'WebKit' : 'Chromium'}): all checks passed.`);
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
