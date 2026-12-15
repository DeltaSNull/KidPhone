/* ABC Caterpillar (R-58), with real taps:
   - it's in School right after ABC Snack ("Letters in order"); it opens with "ABC Caterpillar! Feed it the next letter!"
     and "What comes after A?", and the caterpillar carries A;
   - leaves: two the first time through the first line, then three (one of them the letter after the right one when it
     can be); the right leaf is always there, never a letter already on the caterpillar or a look-alike of the right one;
   - a wrong leaf: "That's X!" and nothing grows; after two tries the right leaf glows; the right one: a new part with
     that letter, said ("B!"), then "What comes after B?"; a part says its letter when tapped; the ear and the head ask again;
   - the end of a line (A to G): "A butterfly!", the first butterfly lit at the top, and the next caterpillar starts at H;
   - the letter buttons start any line; after a jump ahead, the lines missed come next; all five: "Now I know my ABCs!",
     the parade and the Again button, which starts over with little letters (Grows); step by step hides the buttons;
   - leaving while a leaf flies stops it (nothing grows behind the Home screen); coming back starts that line again;
   - everything is on screen and big enough to tap, and the leaves, the caterpillar and the buttons don't overlap;
   - nothing is stored; every line is recorded; no page errors.
   The whole alphabet in portrait, in landscape with Reduce Motion (step by step), and on a short phone (where the end's
   parade once slid under the line buttons). Run in Chromium, or with --webkit. */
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
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), LINES = [['A', 'G'], ['H', 'K'], ['L', 'P'], ['Q', 'V'], ['W', 'Z']];
const MIRROR = ['bd', 'pq', 'mw', 'nu', 'MW', 'NZ'];
const ENTER = 'ABC Caterpillar! Feed it the next letter!', FLY = 'A butterfly!', DONE = 'Now I know my ABCs!';

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch();
  try {
    for (const [viewport, reducedMotion, stages, whole] of [[{width:390, height:844}, 'no-preference', 'pick', true], [{width:844, height:390}, 'reduce', 'step', true], [{width:375, height:667}, 'no-preference', 'pick', true]]){
      const tag = `${viewport.width}x${viewport.height}${reducedMotion === 'reduce' ? ' (reduced motion)' : ''}`;
      const context = await browser.newContext({viewport, hasTouch:true, isMobile:true, reducedMotion});
      await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
      await context.addInitScript(stages => {
        if (!localStorage.getItem('toyphone.settings')) localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off', stages}));
        let s = 4242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;   // (the same leaves every run)
      }, stages);
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      await page.touchscreen.tap(viewport.width/2, viewport.height/2); await page.waitForTimeout(300);
      const st = () => page.evaluate(() => window.__toyPhone.caterpillar());
      const said = () => page.evaluate(() => window.__toyPhone.voice().log.map(l => typeof l === 'string' ? l : l.text));
      const logLen = async () => (await said()).length;
      const sayWait = (line, after, timeout = 15000) => page.waitForFunction(([t, n]) => window.__toyPhone.voice().log.slice(n).some(l => (typeof l === 'string' ? l : l.text) === t), [line, after], {timeout});
      const until = (fn, arg, timeout = 15000) => page.waitForFunction(fn, arg, {timeout});
      // wait for the screen's zoom-in and the leaves' pop-in (not the endless glows) before measuring or tapping
      const settled = () => page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.animationName === 'appIn' || (a.effect?.target?.closest?.('#caterpillar') && a.effect.getComputedTiming().iterations !== Infinity)).map(a => a.finished.catch(() => {}))));
      const touch = async sel => { await settled(); const b = await page.locator(sel).first().boundingBox(); assert.ok(b, sel); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); await page.waitForTimeout(120); };
      const shot = async name => { if (SHOTS) await page.screenshot({path:path.join(SHOTS, `caterpillar-${viewport.width}x${viewport.height}-${name}.png`)}); };
      const ready = async () => { await until(() => { const c = window.__toyPhone.caterpillar(); return c.want && !c.busy && c.leaves.length; }); await settled(); return st(); };
      const fair = [];   // every deal: the right leaf there, nothing on the caterpillar, no look-alike
      const note = s => {
        const shown = L => s.little ? L.toLowerCase() : L;
        if (!s.leaves.includes(s.want) || s.leaves.some(L => L !== s.want && (s.have.includes(L) || MIRROR.some(m => m.includes(shown(L)) && m.includes(shown(s.want))))) || new Set(s.leaves).size !== s.leaves.length)
          fair.push(`${s.want}: ${s.leaves}`);
      };
      // everything on screen, big enough, the center of each control is that control, and no two overlap
      const layout = async what => {
        await settled();
        const r = await page.evaluate(() => {
          const box = e => { const b = e.getBoundingClientRect(); return {x:b.left, y:b.top, w:b.width, h:b.height, r:b.right, b:b.bottom}; };
          const vis = e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
          const app = box(document.querySelector('#caterpillar'));
          const ctl = [...document.querySelectorAll('#caterpillar button')].filter(vis).map(e => ({id:e.id || e.className.split(' ').find(c => c.startsWith('cp-') || c === 'sc-back') + (e.dataset.l ? ':' + e.dataset.l : e.getAttribute('aria-label') ? ':' + e.getAttribute('aria-label') : ''), ...box(e),
            hit:(() => { const b = e.getBoundingClientRect(), x = b.left + b.width/2, y = b.top + b.height*(e.classList.contains('cp-seg') ? .5 : .5), h = document.elementFromPoint(x, y); return !!h && e.contains(h); })(), seg:e.classList.contains('cp-seg') || e.classList.contains('cp-head')}));
          const body = document.querySelector('#cpBody'), parts = [...body.children].filter(vis);
          const bodyBox = parts.length ? parts.map(box).reduce((u, b) => ({x:Math.min(u.x, b.x), y:Math.min(u.y, b.y), r:Math.max(u.r, b.r), b:Math.max(u.b, b.b)})) : null;
          return {app, ctl, body:bodyBox};
        });
        const out = r.ctl.filter(c => c.x < r.app.x - 1 || c.y < r.app.y - 1 || c.r > r.app.r + 1 || c.b > r.app.b + 1 || c.r > viewport.width + 1 || c.b > viewport.height + 1);
        const small = r.ctl.filter(c => c.w < 44 || c.h < 44), hidden = r.ctl.filter(c => !c.hit);
        const flat = r.ctl.filter(c => !c.seg), groups = [...flat, ...(r.body ? [{id:'caterpillar', ...r.body}] : [])];
        const hits = [];
        for (let i = 0; i < groups.length; i++) for (let j = i + 1; j < groups.length; j++){
          const a = groups[i], b = groups[j];
          if (Math.min(a.r, b.r) - Math.max(a.x, b.x) > 1 && Math.min(a.b, b.b) - Math.max(a.y, b.y) > 1) hits.push(`${a.id}/${b.id}`);
        }
        check(!out.length && !small.length && !hidden.length && !hits.length, `${tag}: ${what}: ${r.ctl.length} controls on screen, big enough and not covered ${JSON.stringify({out:out.map(c => c.id), small:small.map(c => `${c.id} ${Math.round(c.w)}x${Math.round(c.h)}`), hidden:hidden.map(c => c.id), hits})}`);
      };
      // feed the right leaf and wait for the next question (or the end of the line)
      const feed = async () => {
        const s = await ready(); note(s);
        await touch(`.cp-leaf[data-l="${s.want}"]`);
        await until(([n, line]) => { const c = window.__toyPhone.caterpillar(); return c.have.length === n || c.line !== line || c.ended; }, [s.have.length + 1, s.line]);
        return s;
      };
      const finishLine = async () => { const s = await st(), line = s.line; for (;;){ const c = await st(); if (c.line !== line || c.ended) break; if (c.have.at(-1) === LINES[line][1]) { await until(l => { const c = window.__toyPhone.caterpillar(); return c.line !== l || c.ended; }, line, 30000); break; } await feed(); } };

      // 1. the School card, and the first caterpillar
      await page.evaluate(() => window.__toyPhone.go('school')); await page.waitForTimeout(500);
      const names = await page.$$eval('#schoolList .gamecard', cs => cs.map(c => `${c.getAttribute('aria-label')} | ${c.textContent.trim()}`));
      const at = names.findIndex(n => n.startsWith('ABC Caterpillar |'));
      check(at > 0 && names[at - 1].startsWith('ABC Snack |') && /Letters in order/.test(names[at]), `${tag}: the ABC Caterpillar card ("Letters in order") comes right after ABC Snack in School`);
      const before = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])));
      let n = await logLen();
      await page.locator('#schoolList .gamecard.g-cat').scrollIntoViewIfNeeded(); await touch('#schoolList .gamecard.g-cat');
      await until(() => !!document.querySelector('#caterpillar:not([hidden])'));
      await sayWait(ENTER, n); await sayWait('What comes after A?', n);
      let s = await ready();
      check(s.line === 0 && s.have.join() === 'A' && s.want === 'B' && s.leaves.length === 2 && !s.little, `${tag}: "${ENTER}", "What comes after A?": the caterpillar carries A, and two big-letter leaves ${s.leaves}`);
      const levelsShown = await page.locator('#cpLevels').isVisible();
      check(levelsShown === (stages === 'pick'), `${tag}: the letter buttons to start any line are ${stages === 'pick' ? 'there with Pick any stage' : 'hidden step by step'}`);
      await layout('the first leaves'); await shot('1-start');

      if (viewport.width === 390){
        // 2. wrong leaves, then the right one
        const wrong = s.leaves.find(L => L !== s.want);
        n = await logLen(); await touch(`.cp-leaf[data-l="${wrong}"]`); await sayWait(`That's ${wrong}!`, n);
        s = await st(); check(s.misses === 1 && s.have.join() === 'A' && !s.hint.length, `${tag}: a wrong leaf: "That's ${wrong}!" and nothing grows`);
        await page.waitForTimeout(400); n = await logLen(); await touch(`.cp-leaf[data-l="${wrong}"]`); await sayWait(`That's ${wrong}!`, n);
        s = await st(); check(s.misses === 2 && s.hint.join() === 'B', `${tag}: after two tries the right leaf glows`);
        await shot('2-hint');
        n = await logLen(); await touch('.cp-leaf[data-l="B"]');
        await sayWait('B!', n); await sayWait('What comes after B?', n);
        s = await ready(); note(s);
        check(s.have.join() === 'A,B' && s.parts.join() === 'A,B' && s.want === 'C' && !s.hint.length, `${tag}: the right leaf: a new part with B, "B!", then "What comes after B?"`);
        // 3. a part says its letter; the ear and the head ask again
        n = await logLen(); await touch('.cp-seg[data-l="A"]'); await sayWait('A!', n);
        n = await logLen(); await touch('#cpReplay'); await sayWait('What comes after B?', n);
        await page.waitForTimeout(1300); n = await logLen(); await touch('.cp-head'); await sayWait('What comes after B?', n);
        check(true, `${tag}: tapping A says "A!"; the ear and the caterpillar's head ask "What comes after B?" again`);
        await layout('a longer caterpillar');
      }

      if (whole){
        // 4. to the end of the first line: the song, a butterfly, and H
        n = await logLen();
        for (;;){ s = await st(); if (s.have.length >= 5) break; await feed(); }
        await layout('five parts'); await shot('3-five');
        await finishLine();
        await sayWait(FLY, n, 1000);
        s = await ready(); note(s);
        check(s.flown.join() === '0' && s.line === 1 && s.have.join() === 'H' && s.want === 'I' && s.leaves.length === 3 && s.leaves.includes('K'),
          `${tag}: A to G: "${FLY}", the first butterfly lights up, and the next caterpillar starts at H with three leaves (I among them, and K) ${s.leaves}`);
        check(await page.locator('#cpFlies span.on').count() === 1, `${tag}: one butterfly is lit at the top`);
        // 5. jump ahead to W (a letter button, or the hook step by step); after Z, back to the line missed
        if (stages === 'pick') await touch('.cp-level[aria-label="From W"]'); else await page.evaluate(() => window.__toyPhone.caterpillarJump(4));
        s = await ready(); note(s);
        check(s.line === 4 && s.have.join() === 'W' && s.want === 'X', `${tag}: ${stages === 'pick' ? 'the W button' : 'a jump'} starts the last line at W`);
        await finishLine(); s = await ready(); note(s);
        check(s.flown.join() === '0,4' && s.line === 1 && s.have.join() === 'H', `${tag}: after Z, the first line missed (H) comes next`);
        await finishLine(); await finishLine(); await finishLine();
        await sayWait(DONE, 0, 20000);
        s = await st();
        check(s.ended && s.flown.join() === '0,1,2,3,4' && await page.locator('#cpParade span').count() === 5 && await page.locator('#cpFlies span.on').count() === 5 && await page.locator('#cpAgain').isVisible(),
          `${tag}: all five lines: "${DONE}", five butterflies and the Again button`);
        await layout('the end'); await shot('4-end');
        const together = await page.locator('#cpTogether').boundingBox(), again = await page.locator('#cpAgain').boundingBox(), parade = await page.locator('#cpParade').boundingBox();
        const levels = levelsShown ? await page.locator('#cpLevels').boundingBox() : null, flies = await page.locator('#cpFlies').boundingBox();
        const apart = (a, b) => !b || a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1 || a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1;
        check([together, again, parade].every(a => apart(a, levels) && apart(a, flies)) && apart(together, again) && apart(parade, again) && apart(parade, together) && together.y + together.height <= viewport.height,
          `${tag}: the end: the parade, Again and the grown-ups' line sit apart, clear of the buttons at the top ${JSON.stringify({together, again, parade, levels, flies})}`);
        // 6. again: little letters this time (Grows), three leaves from the start
        await touch('#cpAgain'); s = await ready(); note(s);
        check(!s.ended && s.round === 1 && s.little && s.line === 0 && s.have.join() === 'A' && s.leaves.length === 3 && !s.flown.length, `${tag}: Again: from A, now with little letters and three leaves`);
        await layout('little letters');
      }

      if (viewport.width === 375){
        // 7. a letter button in the middle, then leaving while a leaf flies
        await touch('.cp-level[aria-label="From Q"]'); s = await ready(); note(s);
        check(s.line === 3 && s.have.join() === 'Q' && s.want === 'R' && s.leaves.length === 3, `${tag}: the Q button starts that line`);
        await layout('from Q');
        await feed(); s = await ready();
        await touch(`.cp-leaf[data-l="${s.want}"]`);
        await page.locator('#homeBtn').tap(); await page.waitForTimeout(1500);
        const gone = await st();
        check(gone.have.join() === s.have.join() && !(await page.locator('#caterpillar .cp-bite').count()), `${tag}: leaving while the leaf flies: nothing grows behind the Home screen`);
        n = await logLen(); await page.evaluate(() => window.__toyPhone.go('caterpillar')); await sayWait(ENTER, n);
        s = await ready(); note(s);
        check(s.line === 3 && s.have.join() === 'Q' && s.want === 'R', `${tag}: coming back starts that line again, at Q`);
        await layout('back again');
      }

      check(!fair.length, `${tag}: every set of leaves had the right one, nothing already on the caterpillar, no look-alikes ${fair.join('; ')}`);
      const afterStore = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])));
      check(afterStore === before, `${tag}: nothing is stored`);
      if (viewport.width === 390){
        const missing = await page.evaluate(() => window.__toyPhone.voiceMissing());
        check(missing.length === 0, `every line is recorded ${missing.slice(0, 4).join(', ')}`);
      }
      check(!errors.length, `${tag}: no page errors ${errors.join('; ')}`);
      await context.close();
    }

    // the letter screens on a small phone turned sideways (667x375, the iPhone SE): ABC Zoo's big/little button once sat
    // under the School button, because its tiles took their size from the height alone
    {
      const viewport = {width:667, height:375}, context = await browser.newContext({viewport, hasTouch:true, isMobile:true});
      await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
      await context.addInitScript(() => localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off', stages:'pick'})));
      const page = await context.newPage();
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      for (const [app, sel] of [['abczoo', '#abczoo button'], ['abcsnack', '#abcsnack button'], ['caterpillar', '#caterpillar button:not(.cp-seg):not(.cp-head)']]){
        await page.evaluate(a => window.__toyPhone.go(a), app); await page.waitForTimeout(1500);
        await page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.animationName === 'appIn').map(a => a.finished.catch(() => {}))));
        const boxes = await page.locator(sel).evaluateAll(bs => bs.filter(b => { const r = b.getBoundingClientRect(); return r.width && r.height && getComputedStyle(b).visibility !== 'hidden'; })
          .map(b => { const r = b.getBoundingClientRect(); return {id:b.id || b.getAttribute('aria-label') || b.className, x:r.left, y:r.top, r:r.right, b:r.bottom}; }));
        const bad = boxes.filter(c => c.r - c.x < 44 || c.b - c.y < 44 || c.x < 0 || c.y < 0 || c.r > viewport.width || c.b > viewport.height).map(c => c.id), hits = [];
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++){
          const a = boxes[i], b = boxes[j];
          if (Math.min(a.r, b.r) - Math.max(a.x, b.x) > 1 && Math.min(a.b, b.b) - Math.max(a.y, b.y) > 1) hits.push(`${a.id}/${b.id}`);
        }
        check(boxes.length > 2 && !bad.length && !hits.length, `667x375: ${app}'s ${boxes.length} buttons are on screen, big enough and apart ${JSON.stringify({bad, hits})}`);
        await page.evaluate(() => window.__toyPhone.go('home')); await page.waitForTimeout(300);
      }
      await context.close();
    }
  } finally {
    await browser.close(); server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
