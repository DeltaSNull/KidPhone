/* Ta-Da Safari, with real taps:
   - it's the first card in Games; "Ta-Da Safari! Up, up and away!", the balloon, "Off to the ...!", then three hiding spots;
   - "Listen! Who is hiding?": a wrong spot says "Nobody here!", a second one makes the animal peek out; the right one
     brings it out ("It's a llama!") with what it wants ("The llama wants a burrito!");
   - a wrong food is only an "uh-uh" and shows the wish again, and after two the right one glows; the right one brings the
     trick ("Ta-da! ..."), and it stays until the arrow; tapping it plays it again;
   - it grows: three foods, four, then the wish hides (a tap on the bubble shows it), then two foods, later two to remember;
   - a visit begins in one of the newest places;
   - after a place's five, "Who made that sound?" twice, a show, and the balloon goes somewhere else;
   - the book has all fifty (a short phone scrolls it), shadows until they're met: one already met only says hello; a shadow flies to where it hides
     (one trip at a time), and the safari goes on from there until none is left; all shadows again after a restart;
   - all fifty have their own sound, food, trick and lines; every line is recorded; nothing is stored; leaving is quiet;
   - in every step what can be tapped is on screen, big enough and apart; no page errors.
   Portrait (a whole place), landscape with Reduce Motion, and a short phone. Run in Chromium, or with --webkit. */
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
const HELLO = 'Ta-Da Safari! Up, up and away!', LISTEN = 'Listen! Who is hiding?', NOBODY = 'Nobody here!', WHO = 'Who made that sound?', SHOW = 'Ta-da! What a show!', BOOK = 'My animal book! Who is still hiding?';

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch();
  try {
    for (const [viewport, reducedMotion] of [[{width:390, height:844}, 'no-preference'], [{width:844, height:390}, 'reduce'], [{width:375, height:667}, 'no-preference']]){
      if (process.env.VIEW && process.env.VIEW !== String(viewport.width)) continue;   // (one layout: VIEW=390)
      const tag = `${viewport.width}x${viewport.height}${reducedMotion === 'reduce' ? ' (reduced motion)' : ''}`;
      const context = await browser.newContext({viewport, hasTouch:true, isMobile:true, reducedMotion});
      await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
      await context.addInitScript(() => {
        if (!localStorage.getItem('toyphone.settings')) localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off'}));
        let s = 4321; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
      });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      await page.touchscreen.tap(viewport.width/2, viewport.height/2); await page.waitForTimeout(300);
      const st = () => page.evaluate(() => window.__toyPhone.tada());
      const said = () => page.evaluate(() => window.__toyPhone.voice().log.map(l => typeof l === 'string' ? l : l.text));
      const logLen = async () => (await said()).length;
      const sayWait = (line, after, timeout = 15000) => page.waitForFunction(([t, n]) => window.__toyPhone.voice().log.slice(n).some(l => (typeof l === 'string' ? l : l.text).startsWith(t)), [line, after], {timeout});
      const until = (fn, arg, timeout = 15000) => page.waitForFunction(fn, arg, {timeout});
      const ready = (phase, timeout) => until(p => { const s = window.__toyPhone.tada(); return s.phase === p && !s.busy; }, phase, timeout);
      const settled = () => page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.animationName === 'appIn' || (a.effect?.target?.closest?.('#tadasafari') && a.effect.getComputedTiming().iterations !== Infinity)).map(a => a.finished.catch(() => {}))));
      const touch = async sel => { await settled(); if (/tds-page/.test(sel)) await page.locator(sel).first().scrollIntoViewIfNeeded(); const b = await page.locator(sel).first().boundingBox(); assert.ok(b, sel); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); await page.waitForTimeout(120); };
      const shot = async name => { if (SHOTS) await page.screenshot({path:path.join(SHOTS, `tada-${viewport.width}x${viewport.height}-${name}.png`)}); };
      // what can be tapped now
      const layout = async (label, active) => {
        await settled();
        const bad = await page.evaluate(sels => {
          const box = el => el.getBoundingClientRect(), out = [];
          const parts = [...document.querySelectorAll(['#tadasafari .game-back', '#tdsBookBtn', '#tadasafari .lesson-replay', ...sels].join(', '))].filter(el => !el.closest('[hidden]') && !(el.matches('.tds-page') && box(el).bottom > box(el.parentNode).bottom && el.parentNode.scrollHeight > el.parentNode.clientHeight + 2));   // (the rest of a scrolling book is checked by scrolling)
          parts.forEach(el => {
            const r = box(el), name = el.getAttribute('aria-label') || el.className;
            if (r.left < 0 || r.top < 0 || r.right > innerWidth + .5 || r.bottom > innerHeight + .5) out.push(`${name} off screen`);
            if (r.width < 44 || r.height < 44) out.push(`${name} small ${Math.round(r.width)}x${Math.round(r.height)}`);
            const hit = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2);
            if (!hit || !el.contains(hit)) out.push(`${name} covered by ${hit && (hit.getAttribute('aria-label') || hit.className)}`);
          });
          parts.forEach((a, i) => parts.slice(i + 1).forEach(b => { const p = box(a), q = box(b);
            if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) out.push(`${a.getAttribute('aria-label') || a.className} overlaps ${b.getAttribute('aria-label') || b.className}`); }));
          return out;
        }, active);
        check(!bad.length, `${tag}: ${label}: what can be tapped is on screen, big enough and apart ${JSON.stringify(bad)}`);
      };

      const stored = () => page.evaluate(() => Object.keys(localStorage).sort().join());
      const full = viewport.width === 390;

      // the card: first of Find and solve
      await page.evaluate(() => window.__toyPhone.go('games'));
      await until(() => !document.querySelector('#games').hidden);
      const names = await page.$$eval('#gameList .gamecard', cs => cs.map(c => c.getAttribute('aria-label')));
      check(names.indexOf('Hide and Seek') === names.indexOf('Ta-Da Safari') + 1, `${tag}: Ta-Da Safari leads Find and solve, before Hide and Seek`);
      const before = await stored();
      await page.locator('#gameList .gamecard[aria-label="Ta-Da Safari"]').scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
      let n = await logLen();
      await touch('#gameList .gamecard.g-tada');
      await sayWait(HELLO, n); await sayWait('Off to the ', n);
      check((await st()).phase === 'fly' && await page.locator('.tds-balloon').count() === 1, `${tag}: "${HELLO}", and the balloon flies`);
      await sayWait(LISTEN, n); await ready('find');
      let s = await st();
      const home = s.place;
      check(await page.locator('.tds-spot').count() === 3 && s.left === 4, `${tag}: "${LISTEN}": three hiding places in ${home}, five animals to find`);
      check(['bugs', 'river', 'mountain', 'valley'].includes(home), `${tag}: a visit begins in one of the newest places (${home})`);

      // the fifty: five a place, each with its own food
      const all = s.animals;
      check(all.length === 50 && new Set(all.map(a => a.k)).size === 50 && new Set(all.map(a => a.f)).size === 50 && new Set(all.map(a => a.p)).size === 10 && all.every(a => all.filter(b => b.p === a.p).length === 5), `${tag}: fifty animals, five in each of ten places, fifty different foods`);
      await layout('finding', ['#tdsSpots .tds-spot']); await shot('find');

      // two wrong spots, then the right one
      const wrongSpots = [0, 1, 2].filter(i => i !== s.spot);
      n = await logLen(); await touch(`.tds-spot[data-i="${wrongSpots[0]}"]`); await sayWait(NOBODY, n);
      check((await st()).phase === 'find' && await page.locator('.tds-peek').count() === 0, `${tag}: a wrong spot: "${NOBODY}", and it goes on hiding`);
      await touch(`.tds-spot[data-i="${wrongSpots[1]}"]`);
      check(await page.locator(`.tds-spot[data-i="${s.spot}"] .tds-peek`).count() === 1, `${tag}: after two wrong spots it peeks out of its own`);

      const kinds = [];
      /* one animal, from its hiding place to its trick */
      const feed = async (i, tryWrong) => {
        const a = await st(); n = await logLen();
        if (a.phase === 'find') await touch(`.tds-spot[data-i="${a.spot}"]`);
        await sayWait("It's a", n); await sayWait('The ', n); await ready('want');
        s = await st(); kinds.push(s.kind);
        check(s.offered.includes(s.food) && s.need.every(f => s.offered.includes(f)) && !s.offered.some((f, j) => s.offered.some((g, k) => k > j && s.alike.some(l => l.includes(f) && l.includes(g)))), `${tag}: ${s.animal} (${s.kind}): wants ${s.need.join(' and ')}; ${s.offered.length} foods, no two alike ${JSON.stringify(s.offered)}`);
        await layout(`${s.animal}'s foods`, ['#tdsThink', '#tdsTray .tds-food']); await shot(`want-${i}`);
        if (s.kind === 'memory' || s.kind === 'both'){
          check(s.hidden && await page.locator('#tdsThink .tds-quest').count() === 1, `${tag}: now the wish hides, to be remembered`);
          await touch('#tdsThink'); check(await page.locator('#tdsThink .tds-want').count() === s.need.length && s.need.length === (s.kind === 'both' ? 2 : 1), `${tag}: a tap on the bubble shows it again (${s.need.join(' and ')})`);
          await until(() => document.querySelector('#tdsThink .tds-quest'));
        }
        if (tryWrong){
          const no = s.offered.find(f => !s.need.includes(f));
          await touch(`[data-food="${no}"]`); await page.waitForTimeout(200); check((await st()).phase === 'want' && (await st()).misses === 1, `${tag}: a wrong food is only an "uh-uh"`);
          await touch(`[data-food="${no}"]`); check(await page.locator(`.tds-food.hint`).evaluateAll(xs => xs.map(x => x.dataset.food).join()) === s.need[0], `${tag}: after two, the right food glows`);
        }
        n = await logLen();
        for (const f of s.need){ await until(() => !window.__toyPhone.tada().busy); await touch(`[data-food="${f}"]`); }
        await sayWait('Ta-da! ', n); await until(() => window.__toyPhone.tada().next && !window.__toyPhone.tada().busy);
        s = await st();
        check(s.phase === 'trick' && /tk-/.test(s.pose) && s.bits > 0 && s.met.includes(s.animal), `${tag}: ${s.animal} does its trick (${s.pose.replace(/.*tk-(\S+).*/, '$1')}, ${s.bits} bits) and stays to be shown`);
      };
      await feed(0, true);
      await layout('the trick', ['#tdsNext', '#tdsPal']); await shot('trick');
      await until(() => { const p = document.querySelector('#tdsPal'); return p && window.__toyPhone.tada().phase === 'trick'; }); await page.waitForTimeout(1500);
      await touch('#tdsPal'); check((await st()).bits > 0 && (await st()).phase === 'trick', `${tag}: a tap plays the trick again`);
      await touch('#tdsNext'); await ready('find');
      check(await page.locator('.tds-friend[data-k]').count() === 1 && await page.locator('.tds-friend.new').count() === 4, `${tag}: the picnic cloth shows who was met, and a ? for each still hiding`);
      const friend = await page.locator('.tds-friend[data-k]').getAttribute('aria-label');
      n = await logLen(); await layout('the next one', ['#tdsSpots .tds-spot', '.tds-friend[data-k]']); await touch('.tds-friend[data-k]'); await sayWait(`That's the ${friend}!`, n);

      if (full){
        for (let i = 1; i < 5; i++){ if (i === 4) await page.evaluate(() => window.__toyPhone.tadaFed(5)); await feed(i); await touch('#tdsNext'); if (i < 4) await ready('find'); }
        check(kinds.join() === 'three,three,four,four,two', `${tag}: it grows: ${kinds.join(', ')}`);
        for (let q = 0; q < 2; q++){
          await until(k => { const x = window.__toyPhone.tada(); return x.phase === 'quiz' && !x.busy && x.asks === k; }, q); await sayWait(WHO, 0); s = await st();
          await layout('who made that sound', ['.tds-act', '.tds-hear']); await shot('quiz');
          if (!q){ const w = await page.locator('.tds-act').evaluateAll((xs, k) => xs.map(x => x.dataset.k).find(x => x !== k), s.animal); n = await logLen(); await touch(`.tds-act[data-k="${w}"]`); await sayWait("That's the ", n); await sayWait(WHO, n); await ready('quiz'); check((await st()).asks === 0, `${tag}: a wrong animal plays its own sound, then "${WHO}" again`); }
          await touch(`.tds-act[data-k="${s.animal}"]`);
        }
        await sayWait(SHOW, 0, 20000); await until(() => window.__toyPhone.tada().next);
        check((await st()).phase === 'show' && await page.locator('.tds-act').count() === 5, `${tag}: two right, then all five: "${SHOW}"`);
        await layout('the show', ['.tds-act', '#tdsNext']); await shot('show');
        n = await logLen(); await touch('#tdsNext'); await sayWait('Off to the ', n);
        await page.waitForTimeout(1300); const b = await page.locator('.tds-balloon').boundingBox(); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2);
        await until(() => window.__toyPhone.tada().phase === 'find', undefined, 700); check(await page.locator('.tds-balloon').count() === 0, `${tag}: a tap on the balloon lands it at once`); await ready('find');
        check((await st()).place !== home, `${tag}: the balloon goes on to another place (${home}, then ${(await st()).place})`);
        // remembering
        await page.evaluate(() => window.__toyPhone.tadaFed(4)); await feed(9);
        check(kinds.at(-1) === 'memory', `${tag}: and the hidden wish comes too`);
        await touch('#tdsNext'); await ready('find'); await page.evaluate(() => window.__toyPhone.tadaFed(10)); await feed(10);
        check(kinds.at(-1) === 'both', `${tag}: and later, two foods to remember`);
        await touch('#tdsNext'); await ready('find');
      }

      // the book, any time: all fifty, shadows until they're met; one already met only says hello, there in the book
      s = await st(); let hiding = s.animal; const there = s.place, known = s.met;
      const pages = () => page.locator('.tds-page').evaluateAll(bs => bs.map(b => ({k:b.dataset.k, shadow:!!b.querySelector('.shadow'), star:!!b.querySelector('.tds-page-star'), here:b.classList.contains('here')})));
      const bookTap = async () => { await page.waitForTimeout(550); await touch('#tdsBookBtn'); };   // (the button takes one tap in half a second)
      n = await logLen(); await bookTap(); await sayWait(BOOK, n); await ready('book');
      let book = await pages();
      check(book.length === 50 && book.every(b => b.shadow === !known.includes(b.k) && b.star === known.includes(b.k)), `${tag}: the book has all fifty: ${known.length} met, in color with a star, and ${50 - known.length} shadows`);
      await layout('the book', ['.tds-page']); await shot('book');
      const reach = await page.evaluate(() => { const b = document.querySelector('#tdsBook'), B = b.getBoundingClientRect(), last = b.lastElementChild; b.scrollTop = 1e5; const r = last.getBoundingClientRect(), m = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2), ok = r.bottom <= B.bottom + .5 && last.contains(m), top = document.elementFromPoint(innerWidth/2, B.top + 30), over = !!(top && top.closest('.tds-page')); const moved = b.scrollTop; b.scrollTop = 0; return {ok, over, moved, across:getComputedStyle(b).gridTemplateColumns.split(' ').length}; });
      check(reach.ok && (viewport.width > viewport.height || !reach.over) && reach.across % 5 === 0, `${tag}: the last page can be reached, nothing slides under the buttons, and each place keeps to a row ${JSON.stringify(reach)}`);
      const old = all.find(a => known.includes(a.k)); n = await logLen(); await touch(`.tds-page[data-k="${old.k}"]`); await sayWait("That's the ", n); await page.waitForTimeout(300); s = await st();
      check(s.phase === 'book' && s.place === there && await page.locator('#tdsBook').isVisible(), `${tag}: tapping one already met says who it is and goes nowhere`);
      await bookTap(); await ready('find'); s = await st();
      check(s.place === there && s.animal === hiding, `${tag}: the button closes the book, and the same one is still hiding`);
      // a shadow: there, hiding like all the others (never only its own food), and one trip at a time
      const guest = all.find(a => a.p !== there && !known.includes(a.k)), other = all.find(a => a.p !== there && a.p !== guest.p && !known.includes(a.k));
      await bookTap(); await ready('book'); n = await logLen(); await touch(`.tds-page[data-k="${guest.k}"]`); await sayWait('Off to the ', n); await ready('find'); s = await st();
      check(s.animal === guest.k && s.place === guest.p && s.trip === guest.k && await page.locator('.tds-spot').count() === 3, `${tag}: a shadow flies there: ${guest.k} is the first one hiding`);
      await bookTap(); await ready('book'); await touch(`.tds-page[data-k="${other.k}"]`); await page.waitForTimeout(300); s = await st(); book = await pages();
      check(s.phase === 'book' && s.trip === guest.k && book.filter(b => b.here).map(b => b.k).join() === guest.k, `${tag}: another shadow has to wait: ${guest.k} glows until it's met`);
      await touch(`.tds-page[data-k="${guest.k}"]`); await ready('find'); check((await st()).animal === guest.k, `${tag}: and tapping the glowing one goes on to it`);
      await feed(20); s = await st();
      check(kinds.at(-1) !== 'solo' && s.met.includes(guest.k) && !s.trip, `${tag}: met like any other, with real choices of food (${kinds.at(-1)})`);
      await touch('#tdsNext'); await ready('find'); s = await st();
      check(s.place === guest.p && !s.met.includes(s.animal), `${tag}: and the safari goes on from there, with one still a shadow (${s.animal})`);
      hiding = s.animal;

      // leaving: nothing asks behind the Home screen; coming back, it is still hiding; nothing was stored
      await page.evaluate(() => window.__toyPhone.go('home')); n = await logLen(); await page.waitForTimeout(2800);
      check(!(await said()).slice(n).some(l => /Listen|hiding|wants|Ta-da/.test(l)), `${tag}: nothing asks after leaving`);
      await page.evaluate(() => window.__toyPhone.go('tadasafari')); await sayWait(LISTEN, n); await ready('find');
      check((await st()).animal === hiding, `${tag}: coming back, the same one is hiding`);
      // only shadows from here on: the last two, wherever they are; then the whole book in color, and the safari starts over
      if (full){
        const last = all.filter(a => a.p !== s.place).find(a => !s.met.includes(a.k)); s = await st();
        await page.evaluate(ks => window.__toyPhone.tadaMeet(ks), all.map(a => a.k).filter(k => k !== last.k && k !== s.animal));
        await feed(21); await touch('#tdsNext');
        for (let i = 0; i < 2; i++){   // (two rounds of "Who made that sound?" and a show here, then the last one's place, and the same there)
          for (let q = 0; q < 2; q++){ await until(k => { const x = window.__toyPhone.tada(); return x.phase === 'quiz' && !x.busy && x.asks === k; }, q); await touch(`.tds-act[data-k="${(await st()).animal}"]`); }
          await until(() => window.__toyPhone.tada().phase === 'show' && window.__toyPhone.tada().next && !window.__toyPhone.tada().busy); n = await logLen(); await touch('#tdsNext');
          if (!i){ await ready('find'); check((await st()).animal === last.k, `${tag}: it goes straight to the last one hiding (${last.k})`); await feed(22); await touch('#tdsNext'); }
        }
        await sayWait('Wow! You found all fifty animals!', n); book = await pages();
        check(book.every(b => !b.shadow) && (await st()).crowned, `${tag}: the last one found: the whole book in color, and a cheer`); await shot('book-full');
        n = await logLen(); await bookTap(); await sayWait('Off to the ', n); await ready('find');
        check((await st()).left === 4, `${tag}: and the safari goes round again`); hiding = (await st()).animal;
        await page.evaluate(() => window.__toyPhone.go('home')); await page.evaluate(() => window.__toyPhone.go('tadasafari')); await ready('find');
        check((await st()).met.length === 50, `${tag}: still all found after leaving the game`);
        await page.reload(); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded); check((await st()).met.length === 0, `${tag}: all shadows again when the toy is opened anew`);
      }
      check(await stored() === before, `${tag}: nothing is stored (${before})`);

      const missing = await page.evaluate(() => window.__toyPhone.voiceMissing());
      check(!missing.length, `${tag}: every line is recorded ${JSON.stringify(missing).slice(0, 300)}`);
      check(!errors.length, `${tag}: no page errors ${JSON.stringify(errors)}`);
      await context.close();
    }
  } finally {
    await browser.close(); server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
