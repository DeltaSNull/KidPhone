/* Shark Reef, with real taps:
   - it sits right after Snack Time and before Dino Buddies in Games ("1 player");
   - opening it shows Sunny Reef with the Reef Shark, fish, bubble-trapped sea friends, swaying kelp, clam and closed chest;
   - Sonar ping pulses targets and counts up; tapping/swimming rescues ocean friends into the trailing pod and eats fish with counting;
   - three taps on the unlocked treasure chest open the Bubble Party and reveal the green Dive Arrow;
   - advancing moves through all four zones and sharks: Reef Shark, Hammerhead, Whale Shark and Megalodon (Ancient Sea);
   - the Reef Log is look-only in default step-only mode and jumps when Pick any stage is on;
   - leaving stops animation frames, clears timers and stores nothing in localStorage; every spoken line is recorded.
   Set SHOTS=<dir> to save screenshots. Run in Chromium, or with --webkit. */
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const ROOT = path.resolve(__dirname, '..');
const SHOTS = process.env.SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const types = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.mp3':'audio/mpeg', '.png':'image/png', '.webmanifest':'application/manifest+json' };
const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const file = path.join(ROOT, pathname === '/' ? 'index.html' : pathname);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()){ res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type':types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
const check = (ok, msg) => { assert.ok(ok, msg); console.log('ok  ' + msg); };

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch();
  try {
    const viewports = [
      { width:390, height:844, reduce:false },
      { width:844, height:390, reduce:true },
      { width:375, height:667, reduce:false },
      { width:667, height:375, reduce:false }
    ];
    for (const vp of viewports){
      const tag = `${vp.width}x${vp.height}${vp.reduce ? ' (reduce)' : ''}`;
      const context = await browser.newContext({ viewport:{ width:vp.width, height:vp.height }, hasTouch:true, isMobile:true, reducedMotion:vp.reduce ? 'reduce' : 'no-preference' });
      await context.route('**/assets/family/family.json', r => r.fulfill({ json:{ contacts:[] } }));
      await context.addInitScript(() => {
        if (!localStorage.getItem('toyphone.settings')) localStorage.setItem('toyphone.settings', JSON.stringify({ incoming:false, camera:'pretend', look:'drag', tilt:'off' }));
        window.__rafCount = 0;
        const orig = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = cb => orig(t => { window.__rafCount++; cb(t); });
      });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`);
      await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      const st = () => page.evaluate(() => window.__toyPhone.sharkReef());
      const shot = async name => { if (SHOTS) await page.screenshot({ path:path.join(SHOTS, `sharkreef-${vp.width}x${vp.height}-${name}.png`) }); };
      const touch = async sel => { const b = await page.locator(sel).first().boundingBox(); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); };
      const settled = () => page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.animationName === 'appIn').map(a => a.finished.catch(() => {}))));
      const layout = async label => {
        await settled();
        const res = await page.evaluate(() => {
          const app = document.getElementById('sharkreef').getBoundingClientRect();
          const els = [...document.querySelectorAll('#sharkreef .game-back, #srLogBtn, #srReplay, #srSonar:not([hidden]), #srNext:not([hidden])')];
          const boxes = els.map(e => { const r = e.getBoundingClientRect(); return { id:e.id || e.className, l:r.left, t:r.top, r:r.right, b:r.bottom, w:r.width, h:r.height }; });
          const off = boxes.filter(b => b.l < app.left - 1 || b.t < app.top - 1 || b.r > app.right + 1 || b.b > app.bottom + 1 || b.w < 54 || b.h < 54);
          const over = [];
          for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++){
            const a = boxes[i], b = boxes[j];
            if (a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1) over.push([a.id, b.id]);
          }
          return { off, over, hud:document.getElementById('srHud').getBoundingClientRect().width <= app.width - 4 };
        });
        check(!res.off.length && !res.over.length && res.hud, `${tag} ${label}: controls fit cleanly and never overlap ${JSON.stringify(res)}`);
      };

      await page.touchscreen.tap(vp.width / 2, 18); await page.waitForTimeout(300);
      await page.locator('[data-app="games"]').waitFor({ state:'visible' });
      await touch('[data-app="games"]'); await page.waitForTimeout(500);
      const names = await page.$$eval('#gameList .gamecard', cs => cs.map(c => c.getAttribute('aria-label')));
      check(names.indexOf('Shark Reef') === names.indexOf('Snack Time') + 1 && names.indexOf('Dino Buddies') === names.indexOf('Shark Reef') + 1, `${tag}: Shark Reef sits between Snack Time and Dino Buddies`);
      await page.locator('#gameList .gamecard.g-shark').scrollIntoViewIfNeeded();
      check(/1\s*player/.test(await page.locator('#gameList .gamecard.g-shark .gplay').innerText()), `${tag}: card says 1 player`);
      await touch('#gameList .gamecard.g-shark'); await page.locator('#srStage').waitFor({ state:'visible' });
      await settled();

      const s0 = await st();
      check(s0.active && s0.zone === 'reef' && s0.shark === 'reef' && s0.phase === 'swim', `${tag}: starts in Sunny Reef with Reef Shark`);
      check(s0.fishGoal === 3 && s0.friendGoal === 3 && s0.bubbles.length === 3 && s0.fishes.length === 3, `${tag}: spawns 3 fish and 3 bubble friends`);
      await layout('dive-1');
      await shot('01-reef');

      // Sonar ping
      await touch('#srSonar'); await page.waitForTimeout(300);
      check((await st()).pingSeq >= 1, `${tag}: Sonar ping fires`);

      // Open clam releases poppable bubbles
      await touch('#srStage .sr-clam'); await page.waitForTimeout(350);
      check((await st()).partyBubbles >= 3, `${tag}: opening clam releases poppable bubbles`);

      if (vp.width === 390){
        // Reef Log is look-only in default step-only mode
        await touch('#srLogBtn'); await page.waitForTimeout(300);
        check(await page.locator('#srStage').evaluate(el => el.inert) && await page.locator('#srReplay').isHidden(), `${tag}: the log disables the covered game controls`);
        check((await st()).logOpen, `${tag}: Reef Log opens`);
        await shot('02-log');
        await touch('#srLogSharks .sr-log-card:nth-child(4)'); await page.waitForTimeout(300);
        check((await st()).zone === 'reef' && (await st()).logOpen, `${tag}: step-only mode keeps Reef Log look-only`);
        await touch('#srLogBtn'); await page.waitForTimeout(250);
        check(!(await st()).logOpen, `${tag}: Reef Log closes`);

        // Rescue all 3 ocean friends by tapping their bubbles
        for (const k of ['dolphin', 'pufferfish', 'crab']){
          await touch(`#srStage .sr-bub[data-friend="${k}"]`);
          await page.waitForTimeout(280);
        }
        check((await st()).pod.length === 3 && (await st()).met.length === 3, `${tag}: rescued all 3 ocean friends into the pod`);

        // With no friends left in bubbles the replay highlights fish.
        const beforeHint = (await st()).pingSeq;
        await touch('#srReplay');
        check((await st()).pingSeq === beforeHint + 1, `${tag}: fish-only hint highlights the remaining fish`);
        // Steer toward moving fish. Retry with their new positions on slow browsers.
        for (let step = 0; step < 30; step++){
          const cur = await st();
          if (cur.phase !== 'swim' || !cur.fishes.length) break;
          const f = cur.fishes[0], b = await page.locator('#srStage').boundingBox();
          const px = b.x + (f.x / cur.W) * b.width, py = b.y + (f.y / cur.H) * b.height;
          await page.mouse.move(px, py); await page.mouse.down();
          await page.waitForTimeout(420);
          await page.mouse.up();
        }
        const ready = await st();
        check(ready.fishGot === 3 && ready.phase === 'chest', `${tag}: eating all fish unlocks the treasure chest (${JSON.stringify({ phase:ready.phase, fishGot:ready.fishGot, pod:ready.pod })})`);
        await layout('chest');
        await shot('03-chest');

        // Tap treasure chest 3 times to trigger Bubble Party
        for (let i = 0; i < 3; i++){ await touch('#srStage .sr-chest'); await page.waitForTimeout(220); }
        await page.waitForTimeout(1300);
        const party = await st();
        check(party.phase === 'party' && party.next && party.cleared.includes('reef'), `${tag}: chest opens Bubble Party and shows Dive Arrow`);
        await layout('party');
        await shot('04-party');

        // Advance through Kelp Forest (Hammerhead), Glow Deep (Whale Shark), Ancient Sea (Megalodon)
        await touch('#srNext'); await page.waitForTimeout(550);
        check((await st()).zone === 'kelp' && (await st()).shark === 'hammerhead', `${tag}: dive 2 is Kelp Forest with Hammerhead`);
        await shot('05-kelp');
        await page.evaluate(() => window.__toyPhone.sharkReefJump(2)); await page.waitForTimeout(400);
        check((await st()).zone === 'deep' && (await st()).shark === 'whaleshark', `${tag}: dive 3 is Glow Deep with Whale Shark`);
        await shot('06-deep');
        await page.evaluate(() => window.__toyPhone.sharkReefJump(3)); await page.waitForTimeout(400);
        check((await st()).zone === 'ancient' && (await st()).shark === 'megalodon', `${tag}: dive 4 is Ancient Sea with Megalodon`);
        await shot('07-megalodon');

        // Pick any stage mode lets Reef Log jump
        await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('toyphone.settings') || '{}'); s.stages = 'pick'; localStorage.setItem('toyphone.settings', JSON.stringify(s)); });
        await page.reload(); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
        await page.touchscreen.tap(vp.width / 2, 18); await page.waitForTimeout(300);
        await page.evaluate(() => window.__toyPhone.go('sharkreef')); await page.waitForTimeout(500);
        await touch('#srLogBtn'); await page.waitForTimeout(250);
        await touch('#srLogSharks .sr-log-card:nth-child(4)'); await page.waitForTimeout(400);
        check((await st()).zone === 'ancient' && !(await st()).logOpen, `${tag}: Pick any stage lets Reef Log jump straight to Megalodon`);

        // Quiet reminder
        await page.evaluate(() => window.__toyPhone.quietAfter(1200));
        await page.waitForFunction(() => window.__toyPhone.quiet().times > 0, null, {timeout:15000});
        await page.waitForFunction(() => window.__toyPhone.voice().log.filter(x => x === 'Pop the bubbles!').length >= 2, null, {timeout:15000});
        check((await st()).phase === 'swim', `${tag}: quiet reminder repeats goal`);
      }

      if (vp.width === 375){
        const x = (await st()).x;
        await page.locator('#srStage').focus();
        await page.keyboard.press('Space');
        await page.keyboard.down('ArrowRight');
        await page.waitForFunction(x => window.__toyPhone.sharkReef().x > x + 5, x);
        await page.keyboard.up('ArrowRight');
        check((await st()).pingSeq === 2, `${tag}: arrow keys steer and Space sends sonar`);
        await page.setViewportSize({width:667, height:375});
        await page.waitForFunction(() => window.__toyPhone.sharkReef().W > 100);
        await layout('turned');
      }
      // Leaving stops animation loop & voice cleanly
      const missing = await page.evaluate(() => window.__toyPhone.voiceMissing());
      check(!missing.length, `${tag}: zero missing voice clips (${JSON.stringify(missing.slice(0, 4))})`);
      await touch('#sharkreef .game-back'); await page.waitForTimeout(400);
      const r0 = await page.evaluate(() => window.__rafCount); await page.waitForTimeout(350);
      const r1 = await page.evaluate(() => window.__rafCount);
      check(!(await st()).active && r1 === r0, `${tag}: leaving stops Shark Reef animation loop (${r0} -> ${r1})`);
      const keys = await page.evaluate(() => Object.keys(localStorage).filter(k => /shark|reef/i.test(k)));
      check(!keys.length, `${tag}: stores nothing in localStorage`);
      assert.deepEqual(errors, [], `${tag}: no page errors`);
      await context.close();
    }
    console.log(`Shark Reef (${process.argv.includes('--webkit') ? 'WebKit' : 'Chromium'}): all checks passed.`);
  } finally {
    await browser.close(); server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
