/* Animal Doctor, with real taps:
   - it's in the Games menu, eighth, for one player; the first patient guides the soap tap and then the patient tap; three tools at first;
   - a tap with no tool: "Pick a tool first!"; the stethoscope always works (a heartbeat, "Ba-dum, ba-dum! A happy
     heart!") and is never a miss; a tool that isn't needed: "Try another tool.", then "Try the soap!" and it glows after another miss;
   - every trouble treated with real taps: germs (one tap of soap each), a scrape (a bandage that stays), a fever (the
     thermometer, "A fever! ...", three rubs of ice), a thorn (three tweezer taps), a runny nose (two tissue taps: Achoo,
     then wiped), a sore paw (an X-ray shows the paw, then a wrap stays on);
   - all better: the worried face turns happy, "All better! ...", a face in the row; five: "You helped five animals. Great work!" and a toy surprise; each stage brings its tools ("New tools! ..."), the last asks "What does it need?";
   - a quiet while: the trouble said again and its tool glows; the stage picker (stars on stages done); every control on
     screen, big enough, and nothing a child touches overlapping anything else.
   Portrait (every stage), landscape with Reduce Motion, and short Safari. Run in Chromium, or with --webkit. */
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
const SHOTS = process.env.SHOTS;
const WELL = ['All better! Thank you, doctor!', 'Hooray! All better!', 'You are a super doctor!'];

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const engine = process.argv.includes('--webkit') ? webkit : chromium;
  try {
    for (const [viewport, reducedMotion, full] of [[{width:390, height:844}, 'no-preference', true], [{width:844, height:390}, 'reduce', false], [{width:390, height:664}, 'no-preference', false]]){
      const tag = `${viewport.width}x${viewport.height}${reducedMotion === 'reduce' ? ' (reduced motion)' : ''}`;
      const browser = await engine.launch();   // (a browser of its own for each layout)
      const context = await browser.newContext({viewport, hasTouch:true, isMobile:true, reducedMotion});
      await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
      await context.addInitScript(() => {
        localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off', stages:'pick'}));
        let s = 2718; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;   // (the same patients every run)
      });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      await page.touchscreen.tap(viewport.width/2, viewport.height/2); await page.waitForTimeout(300);
      const st = () => page.evaluate(() => window.__toyPhone.doctor());
      const log = () => page.evaluate(() => window.__toyPhone.voice().log.length);
      const said = (line, after) => page.evaluate(([t, n]) => window.__toyPhone.voice().log.slice(n).some(l => (typeof l === 'string' ? l : l.text) === t), [line, after]);
      const sayWait = (line, after, timeout = 15000) => page.waitForFunction(([t, n]) => window.__toyPhone.voice().log.slice(n).some(l => (typeof l === 'string' ? l : l.text) === t), [line, after], {timeout});
      const sayAny = (lines, after, timeout = 15000) => page.waitForFunction(([ts, n]) => window.__toyPhone.voice().log.slice(n).some(l => ts.includes(typeof l === 'string' ? l : l.text)), [lines, after], {timeout});
      const treating = (timeout = 15000) => page.waitForFunction(() => window.__toyPhone.doctor().mode === 'treat', null, {timeout});
      const touch = async sel => { const b = await page.locator(sel).first().boundingBox(); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); };
      const shot = async name => { if (SHOTS) await page.screenshot({path:path.join(SHOTS, `doctor-${viewport.width}x${viewport.height}-${name}.png`)}); };
      const pick = async t => { if ((await st()).tool !== t){ await touch(`.dr-tool[data-tool="${t}"]`); await page.waitForFunction(t => window.__toyPhone.doctor().tool === t, t, {timeout:3000}); await page.waitForTimeout(170); } };
      // one tap on the patient, then wait until it has landed (the patient takes one tap per 180 ms: a palm-mash counts once)
      const sig = s => JSON.stringify([s.mode, s.probs.map(p => [p.step, p.hits, p.done, p.germs])]);
      const tapPal = async () => {
        const b = sig(await st()), n = await log(), patient = page.locator('#drPal');
        // The next patient can still be sliding in. Wait for a stable, hit-testable tap target.
        await patient.tap({timeout:4000});
        await page.waitForFunction(b => { const s = window.__toyPhone.doctor(); return JSON.stringify([s.mode, s.probs.map(p => [p.step, p.hits, p.done, p.germs])]) !== b; }, b, {timeout:4000}).catch(async () => {
          const why = await page.evaluate(n => {
            const box = document.querySelector('#drPal').getBoundingClientRect();
            const e = document.elementFromPoint(box.x + box.width/2, box.y + box.height/2), s = window.__toyPhone.doctor();
            return {tool:s.tool, misses:s.misses, mode:s.mode, at:e && (e.id || e.className), said:window.__toyPhone.voice().log.slice(n).map(l => typeof l === 'string' ? l : l.text)}; }, n);
          throw new Error(`${tag}: a tap on the patient didn't land (${b}) ${JSON.stringify(why)}`); });
        await page.waitForTimeout(200); };
      // treat everything, the way a child would: the right tool, then taps; checks what each trouble does on the way
      const treatAll = async (checks = true) => {
        const n0 = await log(), h0 = (await st()).happy;
        for (let guard = 0; guard < 40; guard++){
          let s = await st(); if (s.mode === 'well' || s.happy > h0) break;
          if (s.mode !== 'treat'){ await page.waitForTimeout(250); continue; }
          const p = s.probs.find(q => !q.done); if (!p) break;
          await pick(p.need); await tapPal(); s = await st(); const q = s.probs.find(x => x.k === p.k);
          if (!checks) continue;
          if (p.k === 'germs') check(q.done || q.germs === p.germs - 1, `${tag}: ${s.pat}: one germ gone (${q.germs} left)`);
          if (p.k === 'scrape') { await page.waitForFunction(() => window.__toyPhone.doctor().marks.includes('band on'), null, {timeout:3000}); check(true, `${tag}: ${s.pat}: the bandage goes on and stays`); }
          if (p.k === 'fever' && p.step === 0){ await treating(); const n = await log(); check((await st()).probs.find(x => x.k === 'fever').step === 1, `${tag}: ${s.pat}: the thermometer: a fever`); await sayWait('A fever! Cool it with the ice pack!', n0); }
          if (p.k === 'thorn' && q.hits < 3) check(!q.done, `${tag}: ${s.pat}: the thorn wiggles (${q.hits} of 3)`);
          if (p.k === 'cold' && q.hits === 1) check(!q.done, `${tag}: ${s.pat}: Achoo! (the tissue, once)`);
          if (p.k === 'paw' && p.step === 0){
            check((await st()).xray, `${tag}: ${s.pat}: the X-ray shows the paw`);
            await treating();
            check((await st()).probs.find(x => x.k === 'paw').need === 'wrap', 'The next treatment is a wrap');
            await sayWait('Put a wrap on the sore paw.', n0);
          }
          if (p.k === 'paw' && p.step === 1) check((await st()).marks.includes('wrap'), `${tag}: ${s.pat}: the wrap stays on`);
          if (p.k === 'fever' && p.step === 1 && q.hits < 3) {
            check(await page.locator('#drProgress .filled').count() === q.hits, `${tag}: one progress dot lights for each ice pack tap`);
          }
        }
        await page.waitForFunction(h => window.__toyPhone.doctor().happy === h + 1, h0, {timeout:15000});
        const s = await st(); check(s.mood === 'happy', `${tag}: ${s.pat} is all better: the happy face`);
        await sayAny(WELL, n0);
      };
      // nothing a child touches overlaps anything else, all on screen and big enough
      const fits = async what => {
        const boxes = await page.evaluate(() => {
          const r = el => { const b = el.getBoundingClientRect(); return {x:b.x, y:b.y, w:b.width, h:b.height}; };
          const sel = ['#doctor .game-back', '#drStages', '#drReplay', '#drPal', '#drRow', ...[...document.querySelectorAll('.dr-tool')].map((_, i) => `.dr-tool:nth-child(${i + 1})`)];
          return sel.map(s => { const el = document.querySelector(s); return el && el.getClientRects().length ? {s, ...r(el)} : null; }).filter(Boolean);
        });
        for (const b of boxes) check(b.x >= -1 && b.y >= -1 && b.x + b.w <= viewport.width + 1 && b.y + b.h <= viewport.height + 1, `${tag}: ${what}: ${b.s} is on screen`);
        for (const b of boxes.filter(b => /tool|Stages|Replay|back/.test(b.s))) check(b.w >= 44 && b.h >= 44, `${tag}: ${what}: ${b.s} is at least 44px (${Math.round(b.w)})`);
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++){
          const a = boxes[i], b = boxes[j], ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          check(ox <= 0 || oy <= 0, `${tag}: ${what}: ${a.s} and ${b.s} don't overlap (${Math.round(ox)}x${Math.round(oy)})`);
        }
      };

      // 1. the card and the first patient
      await page.evaluate(() => window.__toyPhone.go('games')); await page.waitForTimeout(400);
      const names = await page.$$eval('#gameList .gamecard', cs => cs.map(c => c.getAttribute('aria-label')));
      check(names[7] === 'Animal Doctor', `${tag}: Animal Doctor is eighth in the Games menu ${JSON.stringify(names)}`);
      const card = page.locator('.gamecard[aria-label="Animal Doctor"]');
      check((await card.locator('.gplay').textContent()).trim() === '1 player', `${tag}: its card says 1 player`);
      await card.scrollIntoViewIfNeeded(); const cb = await card.boundingBox(); const n0 = await log();
      await page.touchscreen.tap(cb.x + cb.width/2, cb.y + cb.height/2);
      await page.waitForFunction(() => !document.querySelector('#doctor').hidden);
      check((await page.locator('#drGuide').textContent({timeout:2500})).trim() === 'Tap the soap!', 'The first patient immediately shows the soap instruction');
      check(await page.locator('.dr-tool[data-tool="soap"].guide').count() === 1, 'The soap is highlighted');
      check(await page.locator('#drStages img').getAttribute('src') !== await page.locator('.dr-tool[data-tool="steth"] img').getAttribute('src'), 'The picker and the stethoscope have distinct pictures');
      let s = await st();
      check(s.stage === 1 && s.tools.join() === 'steth,soap,bandage' && s.probs.length === 1 && s.probs[0].k === 'germs' && s.mood === 'sad',
        `${tag}: the first patient (${s.pat}) has germs and a worried face; three tools ${JSON.stringify(s.tools)}`);
      await sayWait('Tap the soap!', n0); await treating();
      const beforePatientCue = await log();
      await pick('soap');
      check((await page.locator('#drGuide').textContent()).trim() === 'Now tap your patient!' &&
        await page.locator('#drPal.guide').count() === 1, 'Picking soap points to the patient');
      await sayWait('Now tap your patient!', beforePatientCue);
      await tapPal();
      check(await page.locator('#drGuide').isHidden(), 'The coach clears after the first successful treatment tap');
      await shot('1-germs'); await fits('the first patient');

      if (full){
        // 2. no tool, the stethoscope, the wrong tool
        await touch('.dr-tool[data-tool="soap"]');
        let n = await log(); await touch('#drPal'); await sayWait('Pick a tool first!', n);
        check(true, `${tag}: a tap with no tool: "Pick a tool first!"`);
        await page.waitForTimeout(300); n = await log(); await pick('steth'); await touch('#drPal'); await sayWait('A stethoscope helps you hear the heartbeat.', n);
        s = await st(); check(s.misses === 0 && s.marks.includes('heart'), `${tag}: the stethoscope: a heartbeat and hearts, never a miss`);
        await page.waitForTimeout(300); n = await log(); await pick('bandage'); await touch('#drPal'); await sayWait('Try another tool.', n);
        s = await st(); check(s.misses === 1 && !s.hint.length, `${tag}: the bandage on germs: "Try another tool."`);
        const feedback = 'Try another tool.';
        await page.waitForFunction(t => {
          const toy = window.__toyPhone;
          return toy.voiceFile(t) && toy.voice().last?.text === t && toy.voice().last.id === 'n';
        }, feedback, {timeout:5000});
        check(true, 'The wrong-tool prompt plays its recorded narrator clip');
        await page.waitForTimeout(300); n = await log(); await touch('#drPal'); await sayWait('Try the soap!', n);
        s = await st(); check(s.misses === 2 && s.hint.join() === 'soap', `${tag}: again: "Try the soap!" and the soap glows`);
        await shot('2-hint');
        await treatAll();
        check((await st()).happy === 1 && await page.locator('#drRow .ss-slot.got').count() === 1, `${tag}: one happy patient in the row`);

        // 3. every stage, every trouble
        const seen = new Set(['germs']); let lastStage = 1;
        for (let i = 0; i < 13; i++){
          await treating(20000); s = await st();
          if (s.stage !== lastStage){
            if (s.stage < 5) check(s.tools.length > 3 && await page.locator('.dr-tool.new').count() > 0, `${tag}: stage ${s.stage}: new tools in the tray ${JSON.stringify(s.tools)}`);
            else { await sayWait('Now you are the doctor!', 0); check(s.tools.length === 9, `${tag}: the last stage: "Now you are the doctor!", all nine tools`); }
            lastStage = s.stage; }
          if (s.stage === 5){ const n5 = await log(); await sayWait('What does it need?', n5 - 6); check(s.probs.length >= 2, `${tag}: the last stage: ${s.probs.length} troubles and "What does it need?"`); }
          s.probs.forEach(p => seen.add(p.k));
          if (s.happy === 4){ await shot('3-two'); }
          const nb = await log(); await treatAll();
          if ((await st()).happy % 5 === 0){
            await sayWait('You helped five animals. Great work!', nb);
            check(await page.locator('#drSurprise').isVisible(), 'A toy pops up on the fifth happy patient');
            await page.waitForFunction(() => document.querySelectorAll('#drRow .ss-slot.got').length === 0, null, {timeout:15000});
            check(true, `${tag}: five happy patients: a celebration and a fresh row`);
          }
          if ((await st()).stage === 5 && s.stage === 5) break;
        }
        check(['germs', 'scrape', 'fever', 'thorn', 'cold', 'paw'].every(k => seen.has(k)), `${tag}: every kind of trouble came and was treated ${JSON.stringify([...seen])}`);

        // 4. a quiet while: the trouble again, and its tool glows
        n = await log(); await page.evaluate(() => window.__toyPhone.doctorJump(1, ['scrape'])); await sayWait('A boo-boo! It needs a bandage!', n);   // (counted from the end of the words)
        await page.waitForTimeout(3000); n = await log(); await page.waitForTimeout(15600); s = await st();
        check(await said('A boo-boo! It needs a bandage!', n) && s.hint.join() === 'bandage', `${tag}: fifteen quiet seconds: "A boo-boo! It needs a bandage!" again and the bandage glows`);

        // 5. the stage picker
        await touch('#drStages'); n = await log(); await page.waitForTimeout(300);
        check(await page.locator('#drMap .dr-pick').count() === 5 && await page.locator('#drMap .st-place-star').count() >= 4, `${tag}: the stage picker: five stages, stars on the ones done`);
        await sayWait('Which patients today?', n); await shot('4-picker');
        await touch('#drMap .dr-pick[data-stage="3"]'); s = await st();
        check(!s.map && s.stage === 3 && s.tools.length === 7, `${tag}: picking the third starts it, with its seven tools`);

        // A second patient tap can land inside the bandage animation. It must never place a second bandage.
        await page.evaluate(() => window.__toyPhone.doctorJump(0, ['scrape', 'germs']));
        await treating();
        await pick('bandage');
        await page.evaluate(async () => {
          const patient = document.querySelector('#drPal');
          const tap = () => patient.dispatchEvent(new PointerEvent('pointerdown', {pointerType:'touch', bubbles:true, cancelable:true}));
          tap();
          await new Promise(resolve => setTimeout(resolve, 190));
          tap();
        });
        await page.waitForTimeout(500);
        check(await page.locator('#drPal .dr-mark.band.on').count() === 1, 'Two quick taps place only one bandage on a patient with two symptoms');
      } else {
        // the fullest tray laid out, and three troubles treated
        await page.evaluate(() => window.__toyPhone.doctorJump(3, ['fever', 'thorn', 'paw'])); await treating(20000);
        await fits('the full tray'); await shot('1-full');
        await treatAll();
        await page.evaluate(() => window.__toyPhone.doctorJump(2, ['cold', 'germs', 'scrape'])); await treating(20000);
        await treatAll(false);
        check((await st()).happy === 2, `${tag}: two more patients all better`);
      }
      // leaving stops it
      await touch('#doctor .game-back'); await page.waitForTimeout(500);
      check(await page.evaluate(() => document.querySelector('#doctor').hidden && window.__toyPhone.doctor().mode === 'off'), `${tag}: the Games button goes back to the Games menu and stops the game`);
      check(errors.length === 0, `${tag}: no page errors ${JSON.stringify(errors)}`);
      await browser.close();
    }
  } finally { server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
