/* Play Together (R-53: P3-03), with real taps, in portrait and landscape:
   - the card is last on the School menu;
   - every page is one big picture the toddler can tap, with a written idea for the grown-up and its line spoken when it
     shows; the arrows turn the pages both ways, and the pictures come in a new order each time;
   - names and copy-me pages: a tap makes the sound and says the word; in and out: the ball goes in the box and out
     again; one and more: up to four apples, then one again; turns: "My turn!", "Your turn!"; open and closed: the box
     opens on a surprise and closes; the same: the other picture is only named, the twin gets "The same!", then a new one;
   - no right or wrong (nothing marked, no stars), no quiet reminder, nothing stored; everything on screen and apart.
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
const PAGES = 16, KINDS = 7;

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch();
  try {
    for (const viewport of [{width:390, height:844}, {width:844, height:390}]){
      const tag = `${viewport.width}x${viewport.height}`;
      const context = await browser.newContext({viewport, hasTouch:true, isMobile:true});
      await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
      await context.addInitScript(() => {
        if (!localStorage.getItem('toyphone.settings')) localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off'}));
        window.__snd = 0;
        const AC = window.AudioContext || window.webkitAudioContext;
        for (const m of ['createOscillator', 'createBufferSource']){ const f = AC.prototype[m]; AC.prototype[m] = function(){ window.__snd++; return f.call(this); }; }
      });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      const touch = async selector => { const box = await page.locator(selector).first().boundingBox(); await page.touchscreen.tap(box.x + box.width/2, box.y + box.height/2); };
      const wait = ms => page.waitForTimeout(ms);
      const state = () => page.evaluate(() => window.__toyPhone.together());
      const said = () => page.evaluate(() => window.__toyPhone.voice().log.map(l => typeof l === 'string' ? l : l.text));
      const saidSince = async n => (await said()).slice(n);
      // a line waits for the sound before it (up to 1.6 s): wait for it, then for the picture to take taps again (0.4 s after
      // the word starts)
      const heard = async (n, test = () => true) => { const end = Date.now() + 5000; for (;;){ const s = await saidSince(n); if (s.some(test)) { await wait(550); return saidSince(n); } if (Date.now() > end) return s; await wait(100); } };
      await page.touchscreen.tap(viewport.width/2, viewport.height/2); await wait(300);

      // the card, last on the School menu
      await page.evaluate(() => window.__toyPhone.go('school')); await wait(500);
      const cards = await page.$$eval('#schoolList .gamecard', bs => bs.map(b => b.getAttribute('aria-label')));
      check(cards.at(-1) === 'Play Together' && cards.at(-2) === 'Feelings Friends', `${tag}: Play Together is last on the School menu`);
      await page.locator('#schoolList .gamecard[aria-label="Play Together"]').evaluate(b => b.scrollIntoView({block:'nearest', behavior:'instant'})); await wait(300);
      await touch('#schoolList .gamecard[aria-label="Play Together"]'); await wait(700);
      let st = await state();
      check(await page.evaluate(() => !document.getElementById('playtogether').hidden) && st.pages === PAGES && st.at === 0, `${tag}: it opens on the first of ${PAGES} pictures`);
      check((await said()).includes(st.ask) && st.idea.length > 20, `${tag}: the first picture's line is said ("${st.ask}") and an idea for the grown-up is written ("${st.idea}")`);

      // a new order each time
      const order1 = st.order.join();
      await page.evaluate(() => window.__toyPhone.go('school')); await wait(300);
      let differs = false;
      for (let i = 0; i < 4 && !differs; i++){ await page.evaluate(() => window.__toyPhone.go('playtogether')); await wait(300); differs = (await state()).order.join() !== order1; }
      check(differs, `${tag}: the pictures come in a new order each time`);
      const kinds = (await state()).order;
      check(kinds.length === PAGES && new Set(kinds).size === PAGES, `${tag}: each picture once (${kinds.join(', ')})`);
      const NAMED = ['duck', 'cow', 'dog', 'cat', 'frog', 'ball', 'apple', 'bus'];
      check(kinds.every((k, i) => NAMED.includes(k) === (i % 2 === 0)), `${tag}: a picture to name, then something else, in turn`);

      // on screen, apart, big enough (measured once the screen has finished zooming in)
      await page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.animationName === 'appIn').map(a => a.finished.catch(() => {}))));
      const boxes = await page.locator('#ptPic, #ptPrev, #ptNext, #ptIdea, #playtogether .sc-back, #ptReplay').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return {id:e.id || e.className, l:r.left, t:r.top, r:r.right, b:r.bottom, w:r.width, h:r.height}; }));
      const hit = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
      check(boxes.every(b => b.l >= 0 && b.t >= 0 && b.r <= viewport.width && b.b <= viewport.height), `${tag}: the picture, the arrows, the idea and the top buttons are on screen`);
      check(boxes.every((a, i) => boxes.every((b, j) => i === j || !hit(a, b))), `${tag}: none of them overlap`);
      const big = boxes.find(b => b.id === 'ptPic');
      check(big.w >= 150 && big.h >= 150, `${tag}: the picture is big (${Math.round(big.w)}x${Math.round(big.h)})`);

      // every kind of page, through the arrows
      const seen = new Set();
      for (let i = 0; i < PAGES; i++){
        st = await state();
        if (!seen.has(st.kind)){
          seen.add(st.kind);
          if (st.kind === 'name' || st.kind === 'copy'){
            const n = (await said()).length, s0 = await page.evaluate(() => window.__snd);
            await touch('#ptPic');
            const after = await heard(n), s1 = await page.evaluate(() => window.__snd);
            check(after.length === 1 && after[0] !== st.ask && s1 > s0, `${tag}: ${st.kind} (${st.n}): a tap makes its sound and says "${after[0]}"${errors.length ? errors.join() : ""}${after.length ? "" : JSON.stringify([n, s0, s1, (await said()).slice(-4), await page.evaluate(() => { const r = document.getElementById("ptPic").getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2); return [r.top, r.height, e && (e.id || e.className)]; })])}`);
          }
          if (st.kind === 'inout'){
            let n = (await said()).length; await touch('#ptPic');
            check((await heard(n)).includes('In!') && (await state()).inBox && await page.locator('#ptPic .pt-ball.in').count() === 1, `${tag}: in and out: a tap puts the ball in the box ("In!")`);
            n = (await said()).length; await touch('#ptPic');
            check((await heard(n)).includes('Out!') && !(await state()).inBox, `${tag}: and another takes it out ("Out!")`);
          }
          if (st.kind === 'more'){
            const counts = [];
            for (let k = 0; k < 4; k++){ counts.push(await page.locator('#ptPic .pt-one').count()); const n = (await said()).length; await touch('#ptPic'); await heard(n); }
            counts.push(await page.locator('#ptPic .pt-one').count());
            check(counts.join() === '1,2,3,4,1' && (await said()).includes('More apples!'), `${tag}: one and more: apples ${counts.join(', ')} ("More apples!", then one again)`);
          }
          if (st.kind === 'turns'){
            const n = (await said()).length, who = [];
            for (let k = 0; k < 3; k++){ const m = (await said()).length; await touch('#ptPic'); await heard(m); who.push(await page.locator('#ptPic .pt-kid').evaluateAll(ks => ks.findIndex(k => k.classList.contains('on')))); }
            const lines = (await saidSince(n)).filter(l => /turn!$/.test(l));
            check(who.join() === '1,0,1' && lines.join() === 'Your turn!,My turn!,Your turn!', `${tag}: turns: each tap passes the turn ("${lines.join('", "')}")`);
          }
          if (st.kind === 'open'){
            let n = (await said()).length; await touch('#ptPic');
            check((await heard(n, l => l === 'Open!')).includes('Open!') && (await state()).open && await page.locator('#ptPic .pt-surprise.up').count() === 1, `${tag}: open and closed: a tap opens the box ("Open!") on a surprise`);
            n = (await said()).length; await touch('#ptPic');
            check((await heard(n, l => l === 'Closed!')).includes('Closed!') && !(await state()).open && await page.locator('#ptPic .pt-surprise.up').count() === 0, `${tag}: and another closes it ("Closed!")`);
          }
          if (st.kind === 'match'){
            const {target, choices} = st.match, other = choices.find(c => c !== target);
            check(choices.length === 2 && choices.includes(target) && other && await page.locator('#ptPic .pt-target').count() === 1, `${tag}: the same: a ${target} to match, a ${choices.join(' and a ')} to choose from`);
            let n = (await said()).length; await touch(`#ptPic .pt-choice[data-n="${other}"]`);
            let after = await heard(n);
            check(after.length === 1 && after[0].toLowerCase().startsWith(other) && (await state()).match.target === target && await page.locator('#ptPic .pt-choice.same').count() === 0, `${tag}: the other one is just named ("${after[0]}"), nothing wrong`);
            n = (await said()).length; await touch('#ptPic .pt-target');
            after = await heard(n);
            check(after.length === 1 && after[0].toLowerCase().startsWith(target), `${tag}: the picture to match is named too ("${after[0]}")`);
            n = (await said()).length; await touch(`#ptPic .pt-choice[data-n="${target}"]`);
            check((await heard(n, l => l === 'The same!')).includes('The same!') && await page.locator('#ptPic .pt-choice.same').count() === 1, `${tag}: its twin: "The same!"`);
            let next = null; for (let k = 0; k < 30 && !next; k++){ await wait(100); const m = (await state()).match; if (m && m.target !== target) next = m; }
            check(next && next.choices.includes(next.target) && await page.locator('#ptPic .pt-choice.same').count() === 0, `${tag}: then a new picture to match (${next && next.target})`);
            await wait(400);
          }
        }
        if (i < PAGES - 1){ await touch('#ptNext'); await wait(450); }
      }
      check(seen.size === KINDS, `${tag}: all ${KINDS} kinds of page (${[...seen].join(', ')})`);
      check((await state()).at === PAGES - 1, `${tag}: the next arrow went through all ${PAGES}`);
      await touch('#ptNext'); await wait(450);
      st = await state();
      check(st.at === 0 && st.pages === PAGES, `${tag}: past the last, a fresh set starts`);
      await touch('#ptPrev'); await wait(450);
      check((await state()).at === PAGES - 1, `${tag}: the back arrow steps back (to the end of the set)`);
      const n2 = (await said()).length, ask = (await state()).ask; await wait(1300); await touch('#ptReplay');
      check((await heard(n2, l => l === ask)).includes(ask), `${tag}: the speaker says the picture's line again`);

      // nothing marked, nothing nagging, nothing stored
      check(await page.locator('#playtogether .sa-stars, #playtogether .hint, #playtogether .yes').count() === 0, `${tag}: no stars, hints or right answers`);
      check(!(await page.evaluate(() => window.__toyPhone.quiet().waiting)), `${tag}: no quiet reminder (the grown-up leads)`);
      check(await page.evaluate(() => !Object.keys(localStorage).some(k => /together|toddler/i.test(k))), `${tag}: nothing stored`);
      check(await page.evaluate(() => window.__toyPhone.voiceMissing().map(l => l.replace(/^\w+\|/, '')).filter(l => /turn!|^In!$|^Out!$|^Open!$|^Closed!$|same|in the box|apple|Where's|Can you|Clap|Wave|Stomp|ball and the box/.test(l)).length === 0), `${tag}: every line is recorded`);
      check(errors.length === 0, `${tag}: no page errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
