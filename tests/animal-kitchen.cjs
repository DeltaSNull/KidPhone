/* Animal Kitchen, with real taps:
   - it's in the Games menu, seventh, for one player; it opens with "Welcome to the kitchen!", "Let's follow the recipe!"
     and the first order ("The monkey wants fruit salad!"); the recipe card shows each step, the first one glowing;
   - a wrong food: "Oops! Look at the recipe!" and the step on the card glows; after two misses the right food glows and
     the narrator names it; the right food flies into the bowl;
   - every kind of step: foods from the shelf, counting ("Add four blueberries!": "One!", "Two!", ...), chopping on the
     board (the food in more pieces each tap), cracking the egg (two taps), stirring by rubbing or by taps, the stove (the
     soup's colour), the oven (it covers the dish, then the dish), the pan, the blender, toppings, serving: "Yum!" and a
     face in the row of five; "Five happy customers! Hooray!" and a fresh row;
   - all twenty-four dishes in order, the last six's foods asked as "What goes in next?", then "You cooked everything! What a chef!";
   - a quiet while: the step is said again and the right food glows; the dish picker jumps to any dish (stars on the ones
     made); every control is on screen, big enough, and nothing a child touches overlaps anything else.
   Portrait (every dish), landscape with Reduce Motion, and short Safari. Run in Chromium, or with --webkit. */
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
const YUM = ['Yum! Just right!', 'Mmm, delicious!', 'Thank you! Yummy!'];
const ORDER = ['fruitsalad', 'smoothie', 'grapeshake', 'salad', 'slaw', 'juice', 'soup', 'crumble', 'porridge', 'honeymilk', 'peasoup', 'pancakes', 'muffins', 'mango',
  'bananabread', 'cherrypie', 'berrycrumble', 'cornmuffins', 'pizza', 'pie', 'stew', 'noodles', 'omelette', 'pepperpizza'];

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
        let s = 4242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;   // (the same shelves every run)
      });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      await page.touchscreen.tap(viewport.width/2, viewport.height/2); await page.waitForTimeout(300);
      const st = () => page.evaluate(() => window.__toyPhone.kitchen());
      const log = () => page.evaluate(() => window.__toyPhone.voice().log.length);
      const said = (line, after) => page.evaluate(([t, n]) => window.__toyPhone.voice().log.slice(n).some(l => (typeof l === 'string' ? l : l.text) === t), [line, after]);
      const sayWait = (line, after, timeout = 15000) => page.waitForFunction(([t, n]) => window.__toyPhone.voice().log.slice(n).some(l => (typeof l === 'string' ? l : l.text) === t), [line, after], {timeout});
      const sayAny = (lines, after, timeout = 15000) => page.waitForFunction(([ts, n]) => window.__toyPhone.voice().log.slice(n).some(l => ts.includes(typeof l === 'string' ? l : l.text)), [lines, after], {timeout});
      const stepWait = (si, timeout = 15000) => page.waitForFunction(si => { const s = window.__toyPhone.kitchen(); return s.mode === 'step' && s.si === si; }, si, {timeout});
      const touch = async sel => { const b = await page.locator(sel).first().boundingBox(); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); await page.waitForTimeout(200); };   // (the shelf ignores taps closer than 150 ms)
      const shot = async name => { if (SHOTS) await page.screenshot({path:path.join(SHOTS, `kitchen-${viewport.width}x${viewport.height}-${name}.png`)}); };
      const rub = async () => {   // round and round in the bowl with a finger (pointer events, as Safari sends them)
        const b = await page.locator('#akVessel').boundingBox(), cx = b.x + b.width/2, cy = b.y + b.height*.45, r = b.width*.22;
        await page.mouse.move(cx + r, cy); await page.mouse.down();
        for (let i = 1; i <= 40 && (await st()).step === 'stir'; i++){ await page.mouse.move(cx + r*Math.cos(i*.6), cy + r*.6*Math.sin(i*.6), {steps:2}); await page.waitForTimeout(16); }
        await page.mouse.up();
      };
      // do the step on show, the way a child would (by = 'tap' | 'rub' for stirring); checks what each kind of step shows
      const doStep = async (by = 'tap') => {
        const s = await st(), n = await log();
        if (s.step === 'add' || s.step === 'top'){
          for (let i = 0; i < (s.count || 1); i++){
            await touch(`.ak-food[data-food="${s.food}"]`);
            if (s.count){ await sayWait(['One!', 'Two!', 'Three!', 'Four!'][i], n, 5000); await page.waitForTimeout(200); }   // (see the board taps below)
          }
          if (s.count){ const t = await st(); check(t.si > s.si || t.cnt === s.count, `${tag}: ${s.recipe}: counted ${s.count} ${s.food} out loud, one dot each`); }
        } else if (s.step === 'chop' || s.step === 'crack'){
          check(s.board && s.slices === 0, `${tag}: ${s.recipe}: the cutting board is out, empty (${s.step} ${s.food})`);
          await touch(`.ak-food[data-food="${s.food}"]`);
          await page.waitForFunction(() => { const k = window.__toyPhone.kitchen(); return k.mode === 'step' && k.phase === 1; }, null, {timeout:5000});
          check((await st()).slices === 1, `${tag}: ${s.recipe}: the ${s.food} is on the board`);
          const taps = s.step === 'chop' ? 4 : 2;
          // each tap only once the last one has been seen to land, and a moment after: the board takes one tap per 120 ms (a
          // palm-mash counts once), and on a busy machine two taps sent 200 ms apart can reach the page closer than that
          for (let i = 0; i < taps; i++){
            const before = await st();
            await touch('#akBoard');
            await page.waitForFunction(([c, si]) => { const k = window.__toyPhone.kitchen(); return k.cnt > c || k.si !== si || k.mode !== 'step'; }, [before.cnt, before.si], {timeout:3000})
              .catch(() => { throw new Error(`${tag}: ${s.recipe}: ${s.step} tap ${i + 1} on the board didn't register (cnt ${before.cnt})`); });
            const t = await st();
            if (i < taps - 1) check(t.cnt === i + 1 && (s.step === 'chop' ? t.slices === i + 2 : t.slices === 1), `${tag}: ${s.recipe}: ${s.step === 'chop' ? `chop ${i + 1}: ${i + 2} pieces` : 'the egg cracks'}`);
            await page.waitForTimeout(150);
          }
        } else if (s.step === 'stir'){
          if (by === 'rub') await rub(); else for (let i = 0; i < 5; i++) await touch('#akVessel');
        } else if (s.step === 'heat'){
          await touch('#akAct');
          if (s.food === 'oven'){ await page.waitForTimeout(400); check((await st()).oven, `${tag}: ${s.recipe}: into the oven`); }
          await sayWait("Ding! It's ready!", n, 9000);
          const t = await st();
          check(s.food === 'stove' ? t.fill && !t.dish : t.dish && !t.oven, `${tag}: ${s.recipe}: ${s.food} done: ${s.food === 'stove' ? 'the pot is full of it' : 'the dish is ready'}`);
        } else if (s.step === 'serve'){
          check(s.dish, `${tag}: ${s.recipe}: the finished dish is out`);
          await touch(by === 'pal' ? '#akPal' : '#akVessel');
          await sayAny(YUM, n);
          await page.waitForFunction(h => window.__toyPhone.kitchen().happy === h, s.happy + 1, {timeout:10000});
          return;
        }
        await page.waitForFunction(([si, r]) => { const k = window.__toyPhone.kitchen(); return k.recipe !== r || k.si > si; }, [s.si, s.recipe], {timeout:12000}).catch(async () => {   // (say why, if it ever stalls)
          const k = await st(), said = await page.evaluate(() => window.__toyPhone.voice().log.slice(-4));
          throw new Error(`${tag}: ${s.recipe}: step ${s.si} (${s.step}) didn't move on ${JSON.stringify({mode:k.mode, si:k.si, step:k.step, cnt:k.cnt, phase:k.phase, recipe:k.recipe, bits:k.bits, said, errors})}`); });
      };
      const cook = async (by) => {   // a whole dish, from wherever it is
        const s0 = await st(); let guard = 0;
        if (s0.mode === 'intro') await stepWait(0, 20000);
        while ((await st()).recipe === s0.recipe && (await st()).happy === s0.happy && guard++ < 20){ await page.waitForFunction(() => window.__toyPhone.kitchen().mode === 'step', null, {timeout:15000}); await doStep(by); }
      };
      // nothing a child touches overlaps anything else, all on screen and big enough
      const fits = async what => {
        const boxes = await page.evaluate(() => {
          const r = el => { const b = el.getBoundingClientRect(); return {x:b.x, y:b.y, w:b.width, h:b.height}; };
          const vis = el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
          const sel = ['#kitchen .game-back', '#akDishes', '#akReplay', '#akPal', '#akVessel', '#akBoard', '#akAct', '#akCard', '#akRow', ...[...document.querySelectorAll('.ak-food')].map((_, i) => `.ak-food:nth-child(${i + 1})`)];
          return sel.map(s => { const el = document.querySelector(s); return el && vis(el) ? {s, ...r(el)} : null; }).filter(Boolean);
        });
        for (const b of boxes) check(b.x >= -1 && b.y >= -1 && b.x + b.w <= viewport.width + 1 && b.y + b.h <= viewport.height + 1, `${tag}: ${what}: ${b.s} is on screen`);
        for (const b of boxes.filter(b => /food|Act|Dishes|Replay|back/.test(b.s))) check(b.w >= 44 && b.h >= 44, `${tag}: ${what}: ${b.s} is at least 44px (${Math.round(b.w)})`);
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++){
          const a = boxes[i], b = boxes[j], pad = /Pal|Vessel/.test(a.s + b.s) ? 6 : 0;   // (the animal and pot pictures have a little air at their edges)
          const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          check(ox <= pad || oy <= pad, `${tag}: ${what}: ${a.s} and ${b.s} don't overlap (${Math.round(ox)}x${Math.round(oy)})`);
        }
      };

      // 1. the card and the first order
      await page.evaluate(() => window.__toyPhone.go('games')); await page.waitForTimeout(400);
      const names = await page.$$eval('#gameList .gamecard', cs => cs.map(c => c.getAttribute('aria-label')));
      check(names[6] === 'Animal Kitchen', `${tag}: Animal Kitchen is seventh in the Games menu ${JSON.stringify(names)}`);
      const card = page.locator('.gamecard[aria-label="Animal Kitchen"]');
      check((await card.locator('.gplay').textContent()).trim() === '1 player', `${tag}: its card says 1 player`);
      await card.scrollIntoViewIfNeeded(); const cb = await card.boundingBox(); const n0 = await log();
      await page.touchscreen.tap(cb.x + cb.width/2, cb.y + cb.height/2);
      await page.waitForFunction(() => !document.querySelector('#kitchen').hidden);
      await sayWait('Welcome to the kitchen!', n0); await sayWait("Let's follow the recipe!", n0); await sayWait('The monkey wants fruit salad!', n0);
      let s = await st();
      check(s.recipe === 'fruitsalad' && s.pal === 'monkey' && s.steps.join() === 'add:banana,add:strawberry,stir,serve' && s.now === 0,
        `${tag}: the monkey wants fruit salad; the card shows banana, strawberry, the spoon and the monkey, the first glowing ${JSON.stringify(s.steps)}`);
      check(s.shelf.length === 3 && s.shelf.includes('banana') && s.shelf.includes('strawberry'), `${tag}: three foods on the shelf, the two it needs among them ${JSON.stringify(s.shelf)}`);
      await stepWait(0); await sayWait('Add the banana!', n0);
      await shot('1-order'); await fits('the first dish');

      if (full){
        // 2. wrong foods, then the right one
        const decoy = s.shelf.find(f => f !== 'banana' && f !== 'strawberry');
        let n = await log(); await touch(`.ak-food[data-food="${decoy}"]`);
        await sayWait('Oops! Look at the recipe!', n); s = await st();
        check(s.misses === 1 && s.look && s.si === 0 && s.bits === 0 && !s.hint.length, `${tag}: the ${decoy}: "Oops! Look at the recipe!", the banana on the card glows, nothing goes in`);
        await page.waitForTimeout(300); n = await log(); await touch('.ak-food[data-food="strawberry"]');
        await sayWait('Add the banana!', n); s = await st();
        check(s.misses === 2 && s.hint.join() === 'banana', `${tag}: a second miss (the strawberry, too soon): the banana glows on the shelf and is named`);
        await shot('2-hint');
        await touch('.ak-food[data-food="banana"]'); await stepWait(1); s = await st();
        check(s.bits === 1 && s.ticks === 1 && s.now === 1 && !s.hint.length, `${tag}: the banana flies into the bowl; its step is ticked and the strawberry's glows`);
        await doStep(); s = await st();
        check(s.step === 'stir' && s.bits === 2, `${tag}: the strawberry goes in: now stir`);
        n = await log(); await doStep('rub'); s = await st();
        check(s.step === 'serve' && s.dish, `${tag}: rubbing round the bowl stirs it; the fruit salad is ready to serve`);
        await sayWait('Give it to the monkey!', n); await shot('3-serve');
        n = await log(); await doStep('pal'); s = await st();
        check(s.happy === 1 && await page.locator('#akRow .ss-slot.got').count() === 1, `${tag}: given to the monkey (a tap on it): "Yum!", and a face in the row`);

        // 3. every dish in order with real taps
        await page.waitForFunction(() => window.__toyPhone.kitchen().recipe === 'smoothie', null, {timeout:15000});
        n = await log(); await sayWait('The hippo wants a watermelon smoothie!', n - 2 < 0 ? 0 : n - 2);
        for (let i = 1; i < ORDER.length; i++){
          await page.waitForFunction(r => window.__toyPhone.kitchen().recipe === r, ORDER[i], {timeout:20000});
          const r = await st(); n = await log();
          if (r.tier >= 5){ await stepWait(0, 20000); const first = (await st()); if (first.step === 'add') await sayWait('What goes in next?', n); }
          if (i === 4) await shot('4-crumble');
          await cook();
          check((await st()).happy === i + 1, `${tag}: ${ORDER[i]} cooked and served (${i + 1} happy)`);
          if ((i + 1) % 5 === 0) { await sayWait('Five happy customers! Hooray!', n); await page.waitForFunction(() => document.querySelectorAll('#akRow .ss-slot.got').length === 0, null, {timeout:15000}); check(true, `${tag}: five happy customers: "Hooray!" and a fresh row`); }
        }
        n = await log(); await sayWait('You cooked everything! What a chef!', n - 3);
        await page.waitForFunction(() => window.__toyPhone.kitchen().mode === 'intro' || window.__toyPhone.kitchen().mode === 'step', null, {timeout:15000});
        s = await st(); check(s.recipe !== 'pepperpizza', `${tag}: after the pepper pizza, any other dish (${s.recipe})`);

        // 4. a quiet while: the step again, and the food glows
        await page.evaluate(() => window.__toyPhone.kitchenJump('soup')); await stepWait(0, 20000); n = await log();
        await page.waitForTimeout(15600); s = await st();
        check(await said('Chop the carrot!', n) && s.hint.join() === 'carrot', `${tag}: fifteen quiet seconds: "Chop the carrot!" again and the carrot glows`);

        // 5. the dish picker
        await touch('#akDishes'); n = await log();
        check(await page.locator('#akMap .ak-pick').count() === 24 && await page.locator('#akMap .st-place-star').count() === 24, `${tag}: the dish picker: twenty-four dishes, a star on each one made`);
        await sayWait('What shall we cook?', n); await shot('5-picker');
        await touch('#akMap .ak-pick[data-dish="pancakes"]'); s = await st();
        check(!s.map && s.recipe === 'pancakes', `${tag}: picking the pancakes starts them`);
        await stepWait(0, 20000); await shot('6-pancakes');
      } else {
        // the fullest dish (board, egg, oven) laid out and cooked
        await page.evaluate(() => window.__toyPhone.kitchenJump('pie')); await stepWait(0, 20000);
        await fits('the pumpkin pie'); await shot('1-pie');
        await touch('.ak-food[data-food="pumpkin"]'); await page.waitForFunction(() => { const k = window.__toyPhone.kitchen(); return k.mode === 'step' && k.phase === 1; }, null, {timeout:5000});
        await fits('chopping'); await shot('2-board');
        for (let i = 0; i < 4; i++) await touch('#akBoard');
        await cook();
        check((await st()).happy === 1, `${tag}: the pumpkin pie made and served`);
        // picked just as the pig walks off (its "Yum!" over; not its chewing, a CSS animation): the fish stew, which the pie
        // leads to, mustn't take over half a second later
        await page.waitForFunction(() => document.querySelector('#akPal').getAnimations().some(a => !(a instanceof CSSAnimation)) && window.__toyPhone.kitchen().mode === 'eat', null, {polling:10, timeout:15000});
        await page.evaluate(() => window.__toyPhone.kitchenJump('soup')); await stepWait(0, 20000);
        await doStep(); await page.waitForTimeout(4000); s = await st();
        check(s.recipe === 'soup' && s.si === 1 && s.bits === 3, `${tag}: picked straight after a meal, the carrot soup stays put (${s.recipe}, step ${s.si})`);
        await doStep();
        await fits('the stove'); await shot('3-stove');
        await cook();
        check((await st()).happy === 2, `${tag}: the carrot soup made and served`);
      }
      check(errors.length === 0, `${tag}: no page errors ${JSON.stringify(errors)}`);
      await browser.close();
    }
  } finally { server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
