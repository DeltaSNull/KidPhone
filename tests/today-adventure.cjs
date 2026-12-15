/* Today's Adventure (R-52: P3-01, P3-07, P3-08), with real taps, in portrait and landscape:
   - the card leads the School menu (the whole width) and the thirteen games follow in their order;
   - an adventure is letters, then counting, then thinking or directions; it starts on the path with the friend, who walks
     to each stop; the stop to play glows, the others wait, and a tap on one that isn't next only points to the right one;
   - each stop is three right answers in the game itself (ABC Snack, 123 Snack, Dino Picnic, Animal Delivery, Sorting
     Station, Pattern Train), then back to the path for a star; the game's School button goes back to the path too, and
     that stop is still the one to play;
   - after the third star: the big star, "That's today's adventure!", then a picture and a spoken line for something to
     do away from the phone, with an idea for the grown-up; Another adventure starts over;
   - the same games opened from the School list don't count, the adventure picks up where it was from the card, and
     leaving School ends it. Nothing is stored.
   Run in Chromium, or with --webkit. */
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
const GAMES = 'ABC Zoo,123 Zoo,Letter Path,ABC Snack,ABC Caterpillar,123 Snack,Dino Picnic,More Snacks,Animal Delivery,Sorting Station,Pattern Train,Story Time,Feelings Friends,Play Together';
const START = "Today's adventure! Three stops. Let's go!", STAR = 'Hooray! A star!', END = "That's today's adventure!";

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch();
  try {
    // portrait: counting snacks and a delivery; landscape: the dino picnic and the pattern train; Sorting in both, on Another adventure
    for (const [viewport, plan, doFor, plan2] of [
      [{width:390, height:844}, ['abcsnack', 'numsnack', 'delivery'], 'numsnack', ['abcsnack', 'dinopicnic', 'sorting']],
      [{width:844, height:390}, ['abcsnack', 'dinopicnic', 'patterntrain'], 'patterntrain', ['abcsnack', 'numsnack', 'sorting']]]){
      const tag = `${viewport.width}x${viewport.height}`;
      const context = await browser.newContext({viewport, hasTouch:true, isMobile:true});
      await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
      await context.addInitScript(() => {
        if (!localStorage.getItem('toyphone.settings')) localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off', stages:'pick'}));
      });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      // (after a screen's zoom-in: a box measured mid-zoom is not where things are when the finger lands; a delivery spot
      // measured 50 ms in is bare ground by then, so a slow runner's tap delivered nothing)
      const touch = async selector => {
        await page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.animationName === 'appIn').map(a => a.finished.catch(() => {}))));
        const box = await page.locator(selector).first().boundingBox(); await page.touchscreen.tap(box.x + box.width/2, box.y + box.height/2);
      };
      const wait = ms => page.waitForTimeout(ms);
      const today = () => page.evaluate(() => window.__toyPhone.today());
      const current = () => page.evaluate(() => document.querySelector('#apps > section:not([hidden])').id);
      const said = () => page.evaluate(() => window.__toyPhone.voice().log.map(l => typeof l === 'string' ? l : l.text));
      const until = async (fn, ms = 15000, what = 'a condition') => { const end = Date.now() + ms; for (;;){ const v = await fn(); if (v) return v; if (Date.now() > end) throw new Error(`${tag}: timed out waiting for ${what} (on ${await current()}; ${JSON.stringify(await today())}; said: ${(await said()).slice(-4).join(' | ')})`); await wait(150); } };
      const waiting = () => until(async () => (await today()).phase === 'wait', 15000, 'the path to wait for a tap');
      await page.touchscreen.tap(viewport.width/2, viewport.height/2); await wait(300);

      // 1. the card leads the School menu
      await page.evaluate(() => window.__toyPhone.go('school')); await wait(500);
      const cards = await page.$$eval('#schoolList .gamecard', bs => bs.map(b => b.getAttribute('aria-label')));
      check(cards[0] === "Today's Adventure" && cards.slice(1).join() === GAMES, `${tag}: Today's Adventure leads the School menu, the games follow in order`);
      const span = await page.evaluate(() => { const l = document.getElementById('schoolList').getBoundingClientRect(), c = document.querySelector('#schoolList .gamecard').getBoundingClientRect(); return c.width / l.width; });
      check(span > .95, `${tag}: its card is the whole width (${span.toFixed(2)})`);

      // 2. the start: the path, the friend walking to the first stop, the stop glowing
      await page.evaluate(([p, d]) => window.__toyPhone.todayPlan(p, d), [plan, doFor]);
      await touch('#schoolList .gamecard[aria-label="Today\'s Adventure"]');
      await until(async () => (await current()) === 'today', 3000, 'the path');
      let st = await today();
      check(JSON.stringify(st.plan) === JSON.stringify(plan) && st.at === 0 && st.phase === 'intro' && st.spot === 0, `${tag}: an adventure starts at the beginning of the path (${st.plan.join(', ')})`);
      await waiting(); st = await today();
      const lines = await said();
      check(lines.includes(START) && lines.at(-1) === 'First stop: letter snacks!' && st.spot === 1, `${tag}: "${START}", then the friend walks to the first stop: "${lines.at(-1)}"`);
      const marks = await page.$$eval('#tdMap .td-stop', bs => bs.map(b => b.classList.contains('now') ? 'now' : b.classList.contains('later') ? 'later' : b.classList.contains('done') ? 'done' : '-'));
      check(marks.join() === 'now,later,later', `${tag}: the first stop glows, the other two wait (${marks})`);
      check((await page.$$eval('#tdStars span.on', s => s.length)) === 0 && await page.locator('#tdStars span').count() === 3, `${tag}: three stars to earn, none yet`);
      // on screen, apart, big enough; the friend stands on the path, not on another stop
      const boxes = await page.evaluate(() => {
        const m = document.getElementById('tdMap').getBoundingClientRect(), r = e => { const b = e.getBoundingClientRect(); return {l:b.left, t:b.top, r:b.right, b:b.bottom, w:b.width, h:b.height}; };
        return {map:r(document.getElementById('tdMap')), stops:[...document.querySelectorAll('#tdMap .td-stop')].map(r), goal:r(document.querySelector('#tdMap .td-goal')), friend:r(document.querySelector('#tdMap .td-friend')),
          top:[...document.querySelectorAll('#today .sc-back, #today .lesson-replay')].map(r), screen:r(document.getElementById('today')), m:{l:m.left}};
      });
      const hit = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
      const all = [...boxes.stops, boxes.goal];
      check(all.every(b => b.l >= boxes.screen.l - 1 && b.r <= boxes.screen.r + 1 && b.t >= boxes.screen.t - 1 && b.b <= boxes.screen.b + 1), `${tag}: the stops and the big star are on screen`);
      check(all.every((a, i) => all.every((b, j) => i === j || !hit(a, b))), `${tag}: the stops and the big star don't overlap`);
      check(boxes.stops.every(b => b.w >= 56 && b.h >= 56), `${tag}: each stop is a big target (${boxes.stops.map(b => Math.round(b.w) + 'x' + Math.round(b.h)).join(', ')})`);
      check(all.every(a => boxes.top.every(b => !hit(a, b))), `${tag}: nothing on the path sits under the School button or the speaker`);
      check(boxes.stops.slice(1).every(b => !hit(b, boxes.friend)) && boxes.friend.l >= boxes.screen.l - 1 && boxes.friend.r <= boxes.screen.r + 1, `${tag}: the friend stands beside the first stop, on screen`);
      check(await page.evaluate(() => window.__toyPhone.quiet().waiting), `${tag}: the quiet reminder knows the path is waiting`);

      // 3. a stop that isn't next only points to the one that is
      const before = (await said()).length;
      await touch('#tdMap .td-stop[data-stop="' + plan[2] + '"]'); await wait(500);
      check((await current()) === 'today' && (await said()).slice(before).includes('First stop: letter snacks!') && await page.locator('#tdMap .td-stop.now.wig').count() === 1,
        `${tag}: tapping the last stop first says the first stop again and wiggles it`);

      // 4. the first stop: three letters for three animals, then back to the path for a star
      await touch('#tdMap .td-stop.now'); await until(async () => (await current()) === 'abcsnack', 3000, 'ABC Snack');
      st = await today();
      check(st.inStop === 'abcsnack' && st.act === 'abcsnack', `${tag}: the glowing stop opens ABC Snack, which counts for the adventure`);
      const feedLetter = async () => {   // (after the cookies have popped in: a tap during their entrance can land beside them)
        const want = await until(() => page.evaluate(() => window.__toyPhone.school().snack.want), 15000, 'an animal to want a letter');
        await wait(500); await touch(`#asFoods [data-l="${want}"]`);
      };
      for (let i = 0; i < 3; i++){ await feedLetter(); if (i < 2) await until(() => page.evaluate(n => window.__toyPhone.school().snack.fed > n && !window.__toyPhone.school().snack.want, i), 10000, 'the bite'); }
      await until(async () => (await current()) === 'today', 15000, 'the way back to the path');
      check((await page.evaluate(() => window.__toyPhone.school().snack.fed)) === 3, `${tag}: after three animals fed, back to the path`);
      await waiting(); st = await today();
      const after1 = await said();
      check(after1.includes(STAR) && st.at === 1 && st.spot === 2 && /^Next stop: (counting snacks|the dino picnic)!$/.test(after1.at(-1)), `${tag}: "${STAR}", and on to "${after1.at(-1)}"`);
      check((await page.$$eval('#tdStars span.on', s => s.length)) === 1 && await page.locator('#tdMap .td-stop[data-stop="abcsnack"].done .td-badge .px').count() === 1, `${tag}: one star at the top, and one on the first stop`);

      // 5. the School button in a stop goes back to the path, and that stop is still the one to play
      await touch('#tdMap .td-stop.now'); await until(async () => (await current()) === plan[1], 3000, plan[1]);
      await wait(400); await touch(`#${plan[1]} .sc-back`);
      await until(async () => (await current()) === 'today', 3000, 'the path after the School button');
      await waiting(); await until(async () => (await said()).at(-1).startsWith('Next stop:'), 5000, 'the stop said again'); st = await today();
      check(st.at === 1 && st.spot === 2, `${tag}: the School button in a stop goes back to the path, the same stop next`);

      // 6. the counting stop
      await touch('#tdMap .td-stop.now'); await until(async () => (await current()) === plan[1], 3000, plan[1]);
      for (let i = 0; i < 3; i++){
        if (plan[1] === 'numsnack'){
          const want = await until(() => page.evaluate(() => window.__toyPhone.numbers().snack.want), 15000, 'an animal to want snacks');
          for (let k = 0; k < want; k++){ await touch('#nsBasket'); await wait(350); }
          if (await page.locator('#nsFeed:visible').count()) await touch('#nsFeed');
          if (i < 2) await until(() => page.evaluate(n => window.__toyPhone.numbers().snack.fed > n && !window.__toyPhone.numbers().snack.want, i), 10000, 'the snacks eaten');
        } else {
          const want = await until(() => page.evaluate(() => window.__toyPhone.dinos().want), 15000, 'a dino to want snacks');
          for (let k = 0; k < want; k++){ await touch('#dpSpread .dp-snack:not(.gone)'); await wait(350); }
          if (await page.locator('#dpFeed:visible').count()) await touch('#dpFeed');
          if (i < 2) await until(() => page.evaluate(n => window.__toyPhone.dinos().fed > n && !window.__toyPhone.dinos().want, i), 10000, 'the snacks eaten');
        }
      }
      await until(async () => (await current()) === 'today', 15000, 'the path after counting');
      await waiting(); st = await today();
      check(st.at === 2 && (await said()).at(-1).startsWith('Last stop:'), `${tag}: three counted, a second star, and on to "${(await said()).at(-1)}"`);

      // 7. the last stop: three deliveries, or Pattern Train's first three trains
      await touch('#tdMap .td-stop.now'); await until(async () => (await current()) === plan[2], 3000, plan[2]);
      if (plan[2] === 'delivery'){
        check(!(await page.locator('#adChallenge').isVisible()) && await page.locator('#adRoute span').count() === 3, `${tag}: Animal Delivery as a stop: three deliveries on its route, no shortcut to the harder ones`);
        for (let i = 0; i < 3; i++){
          const d = await until(async () => { const s = await page.evaluate(() => window.__toyPhone.delivery()); return !s.busy && s.itemKey && s.rights === i && s; }, 15000, 'a delivery')
            .catch(async error => { const s = await page.evaluate(() => window.__toyPhone.delivery()); throw Error(`${error.message} (delivery: busy ${s.busy}, item ${s.itemKey}, rights ${s.rights}, done ${s.done}, advanced ${s.advanced})`); });
          await touch(`.ad-parcel[data-item="${d.itemKey}"]`); await touch(`.ad-spot[data-spot="${d.target}"]`); await wait(300);
        }
      } else {
        for (let solved = 0; solved < 3;){
          const s = await until(async () => { const a = await page.evaluate(() => window.__toyPhone.adventure()); return (a.phase === 'ask' && !a.busy && a.right) ? a : (a.phase === 'done' ? a : null); }, 20000, 'a question');
          if (s.phase === 'done') break;
          check(s.total === 3, `${tag}: ${plan[2]} as a stop has three questions (question ${s.solved + 1})`);
          await wait(500); await touch(`#${plan[2]} [data-choice="${s.right}"]`); solved++;
          await until(async () => { const a = await page.evaluate(() => window.__toyPhone.adventure()); return a.solved === solved; }, 5000, 'the answer');
        }
      }
      await until(async () => (await current()) === 'today', 20000, 'the path after the last stop');

      // 8. the end: the big star, then something to do away from the phone
      await until(async () => !(await page.locator('#tdEnd').isHidden()), 20000, 'the end');
      await until(async () => (await said()).at(-1) !== END, 8000, 'the action line');
      st = await today();
      const end = await said(), act = end.at(-1);
      check(st.won && st.phase === 'end' && end.includes(STAR) && end.includes(END), `${tag}: the third star, then "${END}"`);
      check(await page.locator('#tdMap').isHidden() && (await page.$$eval('#tdStars span.on', s => s.length)) === 3, `${tag}: all three stars`);
      const doPics = await page.locator('#tdDo .td-pic .px').count(), doLabel = await page.locator('#tdDo').getAttribute('aria-label');
      const together = (await page.locator('#tdTogether').textContent()).trim();
      check(/^Now /.test(act) && doLabel === act && doPics >= 2 && /^Together: /.test(together), `${tag}: something to do away from the phone, said and pictured: "${act}" (${doPics} pictures; "${together}")`);
      const expect = {numsnack:'Now find three toys!', patterntrain:'Now clap, stomp, clap, stomp!'}[doFor];
      check(act === expect, `${tag}: it goes with one of the stops (${doFor})`);
      const endBoxes = await page.locator('#tdDo, #tdAgain, #tdTogether, #today .sc-back, #today .lesson-replay').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return {l:r.left, t:r.top, r:r.right, b:r.bottom}; }));
      check(endBoxes.every((a, i) => endBoxes.every((b, j) => i === j || !hit(a, b))) && endBoxes.every(b => b.t >= 0 && b.b <= viewport.height && b.l >= 0 && b.r <= viewport.width), `${tag}: the end picture, Another adventure, the grown-up's idea and the top buttons all fit, apart`);
      const before2 = (await said()).length; await touch('#tdReplay'); await wait(400);
      check((await said()).slice(before2).includes(act), `${tag}: the speaker says the away-from-the-phone line again`);

      // 9. Another adventure: from the start again (here with Sorting as the last stop)
      await page.evaluate(([p]) => window.__toyPhone.todayPlan(p, 'sorting'), [plan2]);
      await touch('#tdAgain');
      st = await today();
      check(st.phase === 'intro' && st.at === 0 && !st.won && !(await page.locator('#tdMap').isHidden()), `${tag}: Another adventure starts a new one`);
      await waiting();

      // 10. it picks up where it was from the card; the same games from the list don't count; leaving School ends it
      await touch('#tdMap .td-stop.now'); await until(async () => (await current()) === 'abcsnack', 3000, 'ABC Snack');
      for (let i = 0; i < 3; i++){ await feedLetter(); if (i < 2) await until(() => page.evaluate(n => window.__toyPhone.school().snack.fed > n && !window.__toyPhone.school().snack.want, i), 10000, 'the bite'); }
      await until(async () => (await current()) === 'today', 15000, 'the path'); await waiting();
      await touch('#today .sc-back'); await until(async () => (await current()) === 'school', 3000, 'School'); await wait(600);
      await touch('#schoolList .gamecard[aria-label="ABC Snack"]'); await until(async () => (await current()) === 'abcsnack', 3000, 'ABC Snack from the list');
      st = await today();
      check(st.inStop === null && st.at === 1 && (await page.evaluate(() => document.documentElement.classList.contains('on-trip'))) === false, `${tag}: ABC Snack opened from the School list doesn't count for the adventure`);
      for (let i = 0; i < 3; i++){ await feedLetter(); await until(() => page.evaluate(n => window.__toyPhone.school().snack.fed > n, i), 10000, 'the bite'); }
      await wait(3500);
      check((await current()) === 'abcsnack' && (await today()).at === 1, `${tag}: three letters there and ABC Snack just goes on`);
      await touch('#abcsnack .sc-back'); await until(async () => (await current()) === 'school', 3000, 'School'); await wait(600);
      await touch('#schoolList .gamecard[aria-label="Today\'s Adventure"]'); await until(async () => (await current()) === 'today', 3000, 'the path');
      await waiting(); await until(async () => (await said()).at(-1).startsWith('Next stop:'), 5000, 'the stop said again'); st = await today();
      check(st.at === 1 && JSON.stringify(st.plan) === JSON.stringify(plan2), `${tag}: the card picks the adventure up at its second stop`);
      // Sorting as a stop: its first three questions
      await page.evaluate(() => window.__toyPhone.todayPlan(['abcsnack', 'numsnack', 'sorting'], 'sorting'));
      await page.evaluate(() => window.__toyPhone.go('home')); await wait(400);
      check((await today()).plan === null, `${tag}: leaving School ends the adventure (nothing kept)`);
      await page.evaluate(() => window.__toyPhone.go('today')); await waiting();
      // on to the Sorting stop the quick way (winning stops through the games themselves is covered above)
      for (let k = 0; k < 2; k++){
        await touch('#tdMap .td-stop.now'); const app = (await today()).plan[k];
        await until(async () => (await current()) === app, 3000, app);
        await page.evaluate(app => window.__toyPhone.todayDone(app), app);
        await until(async () => (await current()) === 'today', 5000, 'the path'); await waiting();
      }
      await touch('#tdMap .td-stop.now'); await until(async () => (await current()) === 'sorting', 3000, 'Sorting Station');
      for (let solved = 0; solved < 3; solved++){
        const s = await until(async () => { const a = await page.evaluate(() => window.__toyPhone.adventure()); return a.phase === 'ask' && !a.busy && a.right && a; }, 20000, 'a sorting question');
        check(s.total === 3, `${tag}: Sorting Station as a stop has three questions (question ${solved + 1}: ${s.ask})`);
        await wait(500); await touch(`#sorting [data-choice="${s.right}"]`);
        await until(async () => (await page.evaluate(() => window.__toyPhone.adventure())).solved === solved + 1, 5000, 'the answer');
      }
      await until(async () => (await current()) === 'today', 20000, 'the path after Sorting');
      await until(async () => !(await page.locator('#tdEnd').isHidden()), 20000, 'the end');
      await until(async () => (await said()).at(-1) === 'Now find something red!', 8000, 'the Sorting action line');
      check(true, `${tag}: after Sorting Station: "Now find something red!"`);
      check(await page.evaluate(() => !Object.keys(localStorage).some(k => /today|adventure|trip/i.test(k))), `${tag}: nothing about the adventure is stored`);
      check(await page.evaluate(() => window.__toyPhone.voiceMissing().filter(l => /stop|adventure|star!|^Now /i.test(l)).length === 0), `${tag}: every adventure line is recorded`);
      check(errors.length === 0, `${tag}: no page errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
