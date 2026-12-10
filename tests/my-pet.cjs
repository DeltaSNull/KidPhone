/* My Pet (R-56, the owner's request), with real taps, in portrait and landscape:
   - the card in Games, after Weather Wardrobe; the first visit asks "Pick a pet!" with four pets (puppy, kitty, bunny,
     chick) and no care buttons yet; picking one says "This is your puppy!" and keeps only which pet it is;
   - on its own the pet soon wants something, in a thought bubble and out loud ("Puppy is hungry!");
   - food: a bowl of three, each tapped (or the pet tapped) flies to its mouth, then "Yum yum!"; bath: rubbing makes
     bubbles, then a rinse and "All clean!"; ball: three throws, the pet runs to it and brings it back ("Fetch!");
     bed: night, z's, then "Good morning!" (a tap wakes it early); doing what it wanted gets "Puppy loves you!" and then
     a different wish (a ball left out untouched doesn't stop it); something else is fine too, and the wish stays;
   - stroking makes hearts; another button mid-way switches; the speaker or the quiet reminder says the wish again and
     lights its button; the paw button picks another pet (its food on the food button), and coming back says hello;
   - leaving tidies up; nothing else is stored; every line is recorded; everything fits on screen.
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

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch();
  try {
    for (const viewport of [{width:390, height:844}, {width:844, height:390}]){
      const tag = `${viewport.width}x${viewport.height}`, portrait = viewport.height > viewport.width;
      const context = await browser.newContext({viewport, hasTouch:true, isMobile:true});
      await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
      await context.addInitScript(() => {
        if (!localStorage.getItem('toyphone.settings')) localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off'}));
      });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      const touch = async selector => { const box = await page.locator(selector).first().boundingBox(); await page.touchscreen.tap(box.x + box.width/2, box.y + box.height/2); };
      const wait = ms => page.waitForTimeout(ms);
      const pet = () => page.evaluate(() => window.__toyPhone.pet());
      const said = () => page.evaluate(() => window.__toyPhone.voice().log.map(l => typeof l === 'string' ? l : l.text));
      const until = async (fn, ms = 12000, what = 'a condition') => { const end = Date.now() + ms; for (;;){ const v = await fn(); if (v) return v; if (Date.now() > end) throw new Error(`${tag}: timed out waiting for ${what} (${JSON.stringify(await pet())}; said ${JSON.stringify((await said()).slice(-4))})`); await wait(120); } };
      const hears = (line, ms) => until(async () => (await said()).includes(line), ms, `"${line}"`);
      const heardSince = async (n, line) => (await said()).slice(n).includes(line);
      const hearsSince = (n, line, ms = 4000) => until(() => heardSince(n, line), ms, `"${line}"`);
      const spot = async (x, y) => { const b = await page.locator('#mpPal').boundingBox(); await page.touchscreen.tap(b.x + b.width*x, b.y + b.height*y); };
      await page.touchscreen.tap(viewport.width/2, viewport.height/2); await wait(300);

      // 1. the card, and the first visit's pet picker
      await page.evaluate(() => window.__toyPhone.go('games')); await wait(500);
      const cards = await page.$$eval('#gameList .gamecard', bs => bs.map(b => b.getAttribute('aria-label')));
      check(cards[cards.indexOf('Weather Wardrobe') + 1] === 'My Pet', `${tag}: My Pet follows Weather Wardrobe in Games`);
      await page.locator('#gameList .gamecard[aria-label="My Pet"]').evaluate(b => b.scrollIntoView({block:'nearest', behavior:'instant'})); await wait(300);
      check(/1\s*player/.test(await page.locator('#gameList .gamecard[aria-label="My Pet"] .gplay').innerText()), `${tag}: the card says 1 player`);
      await touch('#gameList .gamecard[aria-label="My Pet"]'); await wait(800);
      let st = await pet();
      const pets = await page.$$eval('#mpPick .mp-pet', bs => bs.map(b => b.getAttribute('aria-label')));
      check(st.mode === 'pick' && pets.join() === 'Puppy,Kitty,Bunny,Chick' && await page.locator('#mpPick').isVisible(), `${tag}: the first visit picks a pet (${pets.join(', ')})`);
      check((await said()).includes('Pick a pet!') && !(await page.locator('#mpCare').isVisible()) && !(await page.locator('#mpSwap').isVisible()), `${tag}: "Pick a pet!", with no care buttons yet`);
      const pickBoxes = await page.locator('#mpPick .mp-pet').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }));
      check(pickBoxes.every(([l, t, r, b]) => l >= 0 && t >= 0 && r <= viewport.width && b <= viewport.height && r - l >= 80 && b - t >= 80), `${tag}: the four pets are big and on screen`);
      await touch('#mpPick .mp-pet[data-a="dog"]'); await hears('This is your puppy!');
      st = await pet();
      check(st.mode === 'room' && st.pet === 'dog' && JSON.stringify(st.picked) === '{"a":"dog"}', `${tag}: picking the puppy keeps only which pet it is`);
      check(await page.locator('#mpPal .mp-pic img').count() === 1 && await page.locator('#mpCare .mp-do').count() === 4, `${tag}: the puppy is in its room with four care buttons`);

      // 2. it soon wants something on its own
      st = await until(async () => { const s = await pet(); return s.wish && s; }, 9000, 'a wish');
      await until(async () => (await said()).some(l => /^Puppy (is hungry|wants a bath|wants to play|is sleepy)!$/.test(l)), 3000, 'the wish to be said');
      check(await page.locator('#mpWish').isVisible(), `${tag}: it wants something (${st.wish}), shown and said`);

      // the layout: the room's pieces on screen and apart
      const boxes = await page.locator('#mypet .game-back, #mpSwap, #mpReplay, #mpPal, #mpWish, .mp-do').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return {n:e.id || e.dataset.do || e.className, l:r.left, t:r.top, r:r.right, b:r.bottom, w:r.width, h:r.height}; }));
      const hit = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
      check(boxes.every(b => b.l >= 0 && b.t >= 0 && b.r <= viewport.width && b.b <= viewport.height), `${tag}: the buttons, the pet and its bubble are on screen`);
      const btns = boxes.filter(b => !['mpPal', 'mpWish'].includes(b.n));
      check(btns.every((a, i) => btns.every((b, j) => i === j || !hit(a, b))) && boxes.filter(b => b.n === 'mpPal' || b.n === 'mpWish').every(a => btns.every(b => !hit(a, b))), `${tag}: nothing overlaps a button`);
      check(boxes.filter(b => ['eat', 'bath', 'play', 'sleep'].includes(b.n)).every(b => b.w >= 56 && b.h >= 56), `${tag}: the care buttons are big (56 px or more)`);
      const palBox = boxes.find(b => b.n === 'mpPal');
      check(palBox.w >= (portrait ? 180 : 150), `${tag}: the pet is big (${Math.round(palBox.w)} px)`);

      // 3. food: three bites, then "Yum yum!" and love
      let n = (await said()).length; await page.evaluate(() => window.__toyPhone.petWish('eat')); await hearsSince(n, 'Puppy is hungry!');
      await touch('.mp-do[data-do="eat"]'); await wait(300);
      check(await page.locator('.mp-bowl .mp-bite').count() === 3 && (await pet()).busy === 'eat', `${tag}: food: a bowl of three`);
      n = (await said()).length;
      await touch('.mp-bite:not(.gone)'); await until(async () => (await pet()).count === 1, 3000, 'a bite');
      await wait(200); await spot(.5, .55); await until(async () => (await pet()).count === 2, 3000, 'a bite by tapping the pet');
      check(true, `${tag}: a bite flies to its mouth, and tapping the pet gives the next one`);
      await wait(200); await touch('.mp-bite:not(.gone)');
      await hearsSince(n, 'Puppy loves you!', 9000);
      st = await pet();
      check(await heardSince(n, 'Yum yum!') && st.wish === null && st.last === 'eat' && st.loved === 1 && st.busy === null && await page.locator('.mp-bowl').count() === 0, `${tag}: "Yum yum!", then "Puppy loves you!", and the bowl goes`);
      check(!(await page.locator('#mpWish').isVisible()), `${tag}: the bubble goes once it has what it wanted`);

      // 4. bath: rub (taps across the pet) makes bubbles, then a rinse and "All clean!"
      n = (await said()).length; await page.evaluate(() => window.__toyPhone.petWish('bath')); await hearsSince(n, 'Puppy wants a bath!');
      n = (await said()).length;
      await touch('.mp-do[data-do="bath"]'); await hearsSince(n, 'Rub, rub, rub!');
      check(await page.locator('.mp-tub').count() === 1, `${tag}: bath: the tub, and "Rub, rub, rub!"`);
      for (const [x, y] of [[.25, .35], [.45, .35], [.65, .35], [.8, .45], [.25, .6], [.45, .6], [.65, .6], [.8, .65]]){ await spot(x, y); await wait(90); }
      check((await pet()).count === 8 && await page.locator('.mp-bub').count() === 8, `${tag}: eight rubs, eight bubbles`);
      await hearsSince(n, 'Puppy loves you!', 9000);
      check(await heardSince(n, 'All clean!') && await page.locator('.mp-bub, .mp-tub').count() === 0 && (await pet()).loved === 2, `${tag}: rinsed, "All clean!", and love`);

      // 5. ball: three throws, it runs to the ball and brings it back
      n = (await said()).length; await page.evaluate(() => window.__toyPhone.petWish('play')); await hearsSince(n, 'Puppy wants to play!');
      n = (await said()).length;
      await touch('.mp-do[data-do="play"]'); await wait(300);
      let ran = false;
      for (let k = 0; k < 3; k++){
        await touch('.mp-ball');
        await until(async () => { const s = await pet(); ran = ran || s.east; return s.busy !== 'play' || (s.count === k + 1 && !s.held); }, 6000, `throw ${k + 1} to come back`);
        if (k < 2){ check(await page.locator('.mp-ball').isVisible() && await page.locator('.mp-held').count() === 0, `${tag}: throw ${k + 1}: it brings the ball back`); await wait(300); }
      }
      check(ran && await heardSince(n, 'Fetch!'), `${tag}: ball: "Fetch!", and it runs off to the ball`);
      await hearsSince(n, 'Puppy loves you!', 9000);
      check((await pet()).loved === 3 && await page.locator('.mp-ball').count() === 0, `${tag}: three throws, then love`);

      // 6. bed: night and z's; a tap wakes it early: "Good morning!"
      n = (await said()).length; await page.evaluate(() => window.__toyPhone.petWish('sleep')); await hearsSince(n, 'Puppy is sleepy!');
      n = (await said()).length;
      await touch('.mp-do[data-do="sleep"]');
      await until(async () => await page.locator('#mpRoom .mp-z').count() > 0, 4000, 'a z'); await hearsSince(n, 'Night night!');
      st = await pet();
      check(st.night && await page.locator('#mpNight').isVisible() && await page.locator('.mp-bed').count() === 1 && await heardSince(n, 'Night night!'), `${tag}: bed: night falls, "Night night!", and z's float up`);
      await wait(1000); await spot(.5, .5); await hearsSince(n, 'Good morning!', 3000);
      check(!(await pet()).night && !(await page.locator('#mpNight').isVisible()), `${tag}: a tap wakes it: "Good morning!"`);
      await until(async () => (await pet()).loved === 4, 4000, 'love after sleeping');

      // 7. something else than it wants is fine, and the wish stays
      n = (await said()).length; await page.evaluate(() => window.__toyPhone.petWish('eat')); await hearsSince(n, 'Puppy is hungry!');
      n = (await said()).length;
      await touch('.mp-do[data-do="bath"]'); await wait(300);
      for (const [x, y] of [[.25, .35], [.45, .35], [.65, .35], [.8, .45], [.25, .6], [.45, .6], [.65, .6], [.8, .65]]){ await spot(x, y); await wait(90); }
      await hearsSince(n, 'All clean!', 6000); await until(async () => (await pet()).busy === null, 4000, 'the bath to end');
      st = await pet();
      check(st.wish === 'eat' && st.loved === 4 && !(await heardSince(n, 'Puppy loves you!')) && await page.locator('#mpWish').isVisible(), `${tag}: a bath when it's hungry is fine; it still wants food`);

      // 8. another button mid-way switches; stroking makes hearts
      await touch('.mp-do[data-do="sleep"]'); await wait(400); await touch('.mp-do[data-do="eat"]'); await wait(400);
      st = await pet();
      check(st.busy === 'eat' && !st.night && await page.locator('.mp-bed').count() === 0 && await page.locator('.mp-bowl').count() === 1, `${tag}: another button mid-way switches (bed, then food)`);
      await touch('.mp-do[data-do="eat"]'); await wait(200);
      check((await pet()).busy === 'eat', `${tag}: the same button again just keeps going`);
      for (let k = 0; k < 3; k++){ await touch('.mp-bite:not(.gone)'); await until(async () => (await pet()).count === k + 1 || (await pet()).busy !== 'eat', 3000, 'a bite'); await wait(150); }
      await hearsSince(n, 'Puppy loves you!', 9000); await until(async () => (await pet()).busy === null, 3000, 'the meal to end');
      await spot(.4, .4); await wait(150);
      check(await page.locator('#mpPal .mp-heart').count() >= 1, `${tag}: a tap on the pet makes a heart`);

      // 9. a different wish comes after love, even with the ball left out untouched; the speaker says it again and lights its button
      await touch('.mp-do[data-do="play"]'); await wait(200);
      st = await until(async () => { const s = await pet(); return s.wish && s; }, 14000, 'the next wish');
      check(st.wish !== st.last, `${tag}: then it wants something different (${st.last}, then ${st.wish})`);
      check(st.busy === 'play' && await page.locator('.mp-ball').count() === 1, `${tag}: a ball left out untouched doesn't stop it asking`);
      n = (await said()).length; await wait(1300); await touch('#mpReplay'); await wait(500);
      const line = {eat:'Puppy is hungry!', bath:'Puppy wants a bath!', play:'Puppy wants to play!', sleep:'Puppy is sleepy!'}[st.wish];
      check(await heardSince(n, line) && await page.locator(`.mp-do[data-do="${st.wish}"].want`).count() === 1, `${tag}: the speaker says "${line}" again and lights its button`);
      check(!!await until(async () => (await page.evaluate(() => window.__toyPhone.quiet())).waiting, 8000, 'the quiet reminder to wait'), `${tag}: the quiet reminder waits on a wish`);

      // 10. another pet, and coming back
      await touch('#mpSwap'); await wait(600);
      check((await pet()).mode === 'pick' && await page.locator('#mpPick .mp-pet.on[data-a="dog"]').count() === 1, `${tag}: the paw button picks again, the puppy marked`);
      await touch('#mpPick .mp-pet[data-a="cat"]'); await hears('This is your kitty!');
      st = await pet();
      const foodIcon = await page.locator('.mp-do[data-do="eat"] img').getAttribute('src'), fish = await page.evaluate(() => window.__toyPhone.pic('fish').match(/src="([^"]+)"/)[1]);
      check(st.pet === 'cat' && JSON.stringify(st.picked) === '{"a":"cat"}' && foodIcon === fish, `${tag}: now a kitty, with fish on the food button`);
      await touch('.mp-do[data-do="sleep"]'); await wait(500);
      await page.evaluate(() => window.__toyPhone.go('games')); await wait(500);
      check(!(await page.evaluate(() => document.querySelector('#mpRoom').classList.contains('night'))) && (await pet()).busy === null, `${tag}: leaving tidies up (no night, nothing going on)`);
      n = (await said()).length;
      await page.evaluate(() => window.__toyPhone.go('mypet')); await hears('Hello, Kitty!');
      check((await pet()).mode === 'room' && !(await page.locator('#mpPick').isVisible()), `${tag}: coming back, "Hello, Kitty!", straight to the room`);

      // 11. stored, recorded, no errors
      const keys = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('toyphone.')).sort());
      check(keys.every(k => ['toyphone.settings', 'toyphone.pet', 'toyphone.offline'].includes(k) || !/pet/i.test(k)) && await page.evaluate(() => localStorage.getItem('toyphone.pet')) === '{"a":"cat"}', `${tag}: only which pet it is is kept (${keys.join(', ')})`);
      check(await page.evaluate(() => window.__toyPhone.voiceMissing().map(l => l.replace(/^\w+\|/, '')).filter(l => /Puppy|Kitty|Bunny|Chick|pet|Yum yum|Rub, rub|All clean|Fetch|Night night|Good morning/.test(l)).length === 0), `${tag}: every line is recorded`);
      check(errors.length === 0, `${tag}: no page errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
