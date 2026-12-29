/* Goodnight Barn, with real taps:
   - it's on the Games list after Bath Time (the bath comes before bed); it opens with "Goodnight Barn! It's bedtime." and then asks
     for one of the four friends in the barn's windows ("Put the cow to bed!");
   - a wrong window: the ask again and nothing sleeps; after two tries the right window glows; an asleep friend
     only says shh; the right window: the blanket, the light out, "Goodnight, cow!", and the next ask;
   - all four asleep: "Everyone is asleep. Shh!", the stars, then the sun and "Tap the sun to wake up!";
     the sun: "Good morning, everyone!" and a new night with four new friends;
   - leaving mid-night stops it (nothing asks behind the Home screen); coming back starts the night over;
   - the windows, the sun and the buttons are on screen, big enough and don't overlap; every line is recorded;
     no page errors. Portrait, landscape with Reduce Motion, and a short phone. Run in Chromium, or with --webkit. */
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
const HELLO = "Goodnight Barn! It's bedtime.", ASLEEP = 'Everyone is asleep. Shh!', SUN = 'Tap the sun to wake up!', MORNING = 'Good morning, everyone!';
const NAME = {cow:'cow', pig:'pig', sheep:'sheep', horse:'horse', duck:'duck', chick:'chick', dog:'puppy', cat:'kitty', goat:'goat', bunny:'bunny', mouse:'mouse', bear:'bear'};

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch();
  try {
    for (const [viewport, reducedMotion] of [[{width:390, height:844}, 'no-preference'], [{width:844, height:390}, 'reduce'], [{width:375, height:667}, 'no-preference']]){
      const tag = `${viewport.width}x${viewport.height}${reducedMotion === 'reduce' ? ' (reduced motion)' : ''}`;
      const context = await browser.newContext({viewport, hasTouch:true, isMobile:true, reducedMotion});
      await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
      await context.addInitScript(() => {
        if (!localStorage.getItem('toyphone.settings')) localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off'}));
        let s = 777; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
      });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      await page.touchscreen.tap(viewport.width/2, viewport.height/2); await page.waitForTimeout(300);
      const st = () => page.evaluate(() => window.__toyPhone.goodnight());
      const said = () => page.evaluate(() => window.__toyPhone.voice().log.map(l => typeof l === 'string' ? l : l.text));
      const logLen = async () => (await said()).length;
      const sayWait = (line, after, timeout = 15000) => page.waitForFunction(([t, n]) => window.__toyPhone.voice().log.slice(n).some(l => (typeof l === 'string' ? l : l.text) === t), [line, after], {timeout});
      const until = (fn, arg, timeout = 15000) => page.waitForFunction(fn, arg, {timeout});
      const settled = () => page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.animationName === 'appIn' || (a.effect?.target?.closest?.('#goodnight') && a.effect.getComputedTiming().iterations !== Infinity)).map(a => a.finished.catch(() => {}))));
      const touch = async sel => { await settled(); const b = await page.locator(sel).first().boundingBox(); assert.ok(b, sel); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); await page.waitForTimeout(120); };
      const shot = async name => { if (SHOTS) await page.screenshot({path:path.join(SHOTS, `goodnight-${viewport.width}x${viewport.height}-${name}.png`)}); };
      const layout = async label => {
        await settled();
        const bad = await page.evaluate(() => {
          const box = el => el.getBoundingClientRect(), out = [];
          const parts = [...document.querySelectorAll('#goodnight .game-back, #goodnight .lesson-replay, #goodnight .gb-win, #goodnight .gb-sun:not([hidden])')];
          parts.forEach(el => {
            const r = box(el);
            if (r.left < 0 || r.top < 0 || r.right > innerWidth + .5 || r.bottom > innerHeight + .5) out.push(`${el.className} off screen`);
            if (r.width < 44 || r.height < 44) out.push(`${el.className} small ${Math.round(r.width)}x${Math.round(r.height)}`);
            const hit = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2);
            if (!hit || !el.contains(hit)) out.push(`${el.className} covered by ${hit && hit.className}`);
          });
          parts.forEach((a, i) => parts.slice(i + 1).forEach(b => { const p = box(a), q = box(b);
            if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) out.push(`${a.className} overlaps ${b.className}`); }));
          return out;
        });
        check(!bad.length, `${tag}: ${label}: everything on screen, big enough and apart ${JSON.stringify(bad)}`);
      };

      // the card, after Splish Splash
      await touch('.dock-app[data-app="games"], [data-app="games"]').catch(async () => { await page.evaluate(() => window.__toyPhone.go('games')); });
      await until(() => !document.querySelector('#games').hidden);
      const names = await page.$$eval('#gameList .gamecard', cs => cs.map(c => c.getAttribute('aria-label')));
      check(names[names.indexOf('Splish Splash') + 1] === 'Goodnight Barn', `${tag}: Goodnight Barn comes after Splish Splash ${JSON.stringify(names)}`);
      let n = await logLen();
      await page.locator('#gameList .gamecard.g-night').scrollIntoViewIfNeeded(); await touch('#gameList .gamecard.g-night');
      await sayWait(HELLO, n);
      await until(() => !window.__toyPhone.goodnight().busy && !!window.__toyPhone.goodnight().want);
      let s = await st();
      check(s.pals.length === 4 && s.pals.every(a => ['cow', 'pig', 'sheep', 'horse'].includes(a)), `${tag}: the first night: cow, pig, sheep and horse in the windows ${JSON.stringify(s.pals)}`);
      await sayWait(`Put the ${NAME[s.want]} to bed!`, n);
      check(true, `${tag}: it asks "Put the ${NAME[s.want]} to bed!" after the hello`);
      await layout('the first ask'); await shot('ask');

      // a wrong window twice: the ask again, then the glow; nothing sleeps
      const wrong = s.pals.find(a => a !== s.want);
      n = await logLen(); await touch(`#gbWins [data-pal="${wrong}"]`);
      await sayWait(`Put the ${NAME[s.want]} to bed!`, n);
      check((await st()).asleep.length === 0, `${tag}: a wrong window: the ask again, nobody asleep`);
      await touch(`#gbWins [data-pal="${wrong}"]`);
      check(await page.locator(`#gbWins [data-pal="${s.want}"]`).evaluate(el => el.classList.contains('hint')), `${tag}: after two tries the right window glows`);

      // put everyone to bed
      for (let i = 0; i < 4; i++){
        s = await st();
        const who = s.want; n = await logLen();
        const w = `#gbWins [data-pal="${who}"]`, step = async () => (await st()).step;
        await touch(w); check(await step() === 'blanket', `${tag}: ${NAME[who]}: the blanket is ready at once`);
        if (i === 0){ await sayWait('Pull up the blanket!', n); await layout('the blanket'); await shot('blanket'); }
        if (i % 2 === 0){ const b = await page.locator(w).boundingBox(); await page.mouse.move(b.x + b.width/2, b.y + b.height*.8); await page.mouse.down(); await page.mouse.move(b.x + b.width/2, b.y + b.height*.4, {steps:4});
          check(await step() === 'blanket' && await page.locator(w).evaluate(el => parseFloat(el.style.getPropertyValue('--pull')) > 5), `${tag}: the blanket comes along with the finger`); await page.mouse.up(); }
        else await touch(w);   // (a tap is enough)
        check(await step() === 'lamp' && !(await st()).asleep.includes(who), `${tag}: ${NAME[who]}: tucked in, and the light is next`);
        if (i === 0) await sayWait('Switch off the light!', n); else await page.waitForTimeout(150);
        await touch(w);
        check((await st()).asleep.includes(who) && (await st()).busy, `${tag}: ${NAME[who]}: a tap turns the light off right away`);
        { const other = (await st()).pals.find(a => !(s.asleep.includes(a) || a === who)); if (other){ await touch(`#gbWins [data-pal="${other}"]`); check(await page.locator(`#gbWins [data-pal="${other}"]`).evaluate(el => el.classList.contains('gb-hop')), `${tag}: while the voice says goodnight, another friend still answers a tap`); } }
        await sayWait(`Goodnight, ${NAME[who]}!`, n);
        check(await page.locator(`#gbWins [data-pal="${who}"]`).getAttribute('data-sleep') === 'true', `${tag}: "Goodnight, ${NAME[who]}!" and the ${NAME[who]} is asleep`);
        if (i === 0){
          const before = (await st()).asleep.length;
          await until(() => !window.__toyPhone.goodnight().busy);
          await touch(`#gbWins [data-pal="${who}"]`);
          check((await st()).asleep.length === before && (await page.locator(`#gbWins [data-pal="${who}"]`).getAttribute('data-sleep')) === 'true', `${tag}: tapping a sleeping friend doesn't wake it`);
        }
        if (i < 3) await until(() => !window.__toyPhone.goodnight().busy && !!window.__toyPhone.goodnight().want);
      }
      await sayWait(ASLEEP, n);
      check((await st()).isNight, `${tag}: all asleep: "${ASLEEP}" and the night`);
      await sayWait(SUN, n, 20000);
      check((await st()).sun, `${tag}: then the sun and "${SUN}"`);
      await layout('the sun'); await shot('night');

      n = await logLen(); await touch('#gbSun');
      await sayWait(MORNING, n);
      await until(() => window.__toyPhone.goodnight().night === 1 && !!window.__toyPhone.goodnight().want);
      s = await st();
      check(s.pals.every(a => ['duck', 'chick', 'dog', 'cat'].includes(a)) && s.asleep.length === 0 && !s.isNight, `${tag}: "${MORNING}" and a new night with new friends ${JSON.stringify(s.pals)}`);

      // leaving mid-night: nothing asks behind the Home screen
      await page.evaluate(() => window.__toyPhone.go('home'));
      n = await logLen(); await page.waitForTimeout(2500);
      check(!(await said()).slice(n).some(l => /to bed|Goodnight/.test(l)), `${tag}: nothing asks after leaving`);
      n = await logLen(); await page.evaluate(() => window.__toyPhone.go('goodnight'));
      await sayWait(HELLO, n); await until(() => !!window.__toyPhone.goodnight().want);
      check((await st()).asleep.length === 0, `${tag}: coming back starts the night over`);

      const missing = await page.evaluate(() => window.__toyPhone.voiceMissing());
      check(!missing.some(m => /bed|Goodnight|asleep|sun|morning/i.test(JSON.stringify(m))), `${tag}: every Goodnight Barn line is recorded ${JSON.stringify(missing).slice(0, 300)}`);
      check(!errors.length, `${tag}: no page errors ${JSON.stringify(errors)}`);
      await context.close();
    }
  } finally {
    await browser.close(); server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
