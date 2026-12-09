/* Weather Wardrobe, with real taps:
   - it's in the Games menu, ninth, for one player; it opens with "Welcome to the weather wardrobe!", the friend ("The ... wants to play outside!"), "Look outside!", the weather, "Put on the things in
     the pictures!"; the first friend shows where to tap (the first thing glows: "Tap the glowing one!");
   - something that doesn't fit the weather jumps on and falls off ("A raincoat? Silly!" "It's sunny!"); after two, the
     next thing glows and is named ("Try the sun hat!"); the right thing goes on and is named ("A sun hat!"), its picture
     on the card turns from a grey shape to a tick; tapping it again changes nothing;
   - all on: "All ready! Let's go outside!", the friend plays outside in that weather (a swim, puddles, a snowman, the
     kite), a face in the row; five: "Five happy friends! Hooray!"; each stage brings its weather and clothes ("Now it can
     snow!", "A windy day! Fly a kite!"), the last hides the pictures ("Now you choose!", "What does it need?");
   - coats, boots and the scarf are painted onto every animal's own pixels and stay inside its outline;
   - a quiet while: the weather said again and the next thing glows; the stage picker (stars on stages done); every
     control on screen, big enough, nothing a child touches overlapping anything else.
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
const SAYS = {sunny:"It's sunny!", rainy:"It's raining!", snowy:"It's snowing!", windy:"It's windy!"};
const PLAY = {sunny:'Splash! A swim in the sea!', rainy:'Splash! Puddle jumping!', snowy:"Let's build a snowman!", windy:'Up goes the kite!'};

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
        let s = 1618; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;   // (the same friends every run)
      });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      await page.touchscreen.tap(viewport.width/2, viewport.height/2); await page.waitForTimeout(300);
      const st = () => page.evaluate(() => window.__toyPhone.wardrobe());
      const log = () => page.evaluate(() => window.__toyPhone.voice().log.length);
      const said = (line, after) => page.evaluate(([t, n]) => window.__toyPhone.voice().log.slice(n).some(l => (typeof l === 'string' ? l : l.text) === t), [line, after]);
      const sayWait = (line, after, timeout = 15000) => page.waitForFunction(([t, n]) => window.__toyPhone.voice().log.slice(n).some(l => (typeof l === 'string' ? l : l.text) === t), [line, after], {timeout});
      const dressing = (timeout = 15000) => page.waitForFunction(() => window.__toyPhone.wardrobe().mode === 'dress', null, {timeout});
      const touch = async sel => { const b = await page.locator(sel).first().boundingBox(); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); };
      const shot = async name => { if (SHOTS) await page.screenshot({path:path.join(SHOTS, `wardrobe-${viewport.width}x${viewport.height}-${name}.png`)}); };
      // one thing from the wardrobe, then wait until it has landed (one tap per 180 ms: a palm-mash counts once)
      const put = async (it, expect) => {
        const b = await st(); await touch(`.ww-item[data-item="${it}"]`);
        await page.waitForFunction(([w, m]) => { const s = window.__toyPhone.wardrobe(); return s.worn.length !== w || s.misses !== m; }, [b.worn.length, b.misses], {timeout:4000})
          .catch(() => { throw new Error(`${tag}: the ${it} tap didn't land (${JSON.stringify(b.worn)})`); });
        if (expect !== false) await page.waitForFunction(() => ['dress', 'out', 'busy'].includes(window.__toyPhone.wardrobe().mode), null, {timeout:4000});
        await page.waitForTimeout(220);
      };
      // dress the friend in what the weather needs, then watch it play outside
      const dressAll = async (checks = true) => {
        await dressing(20000); let s = await st(); const n0 = await log(), h0 = s.happy, w = s.weather;
        for (const it of s.left){
          await put(it); const t = await st();
          if (checks) check(t.worn.includes(it) && t.list.includes(`${it}:got`), `${tag}: ${s.pal} (${w}): the ${it} goes on and is ticked on the card`);
        }
        await sayWait("All ready! Let's go outside!", n0); await page.waitForFunction(() => window.__toyPhone.wardrobe().out, null, {timeout:15000});
        await sayWait(PLAY[w], n0, 20000);
        await page.waitForFunction(h => window.__toyPhone.wardrobe().happy === h + 1, h0, {timeout:15000});
        if (checks) check(true, `${tag}: ${s.pal} goes outside: "${PLAY[w]}"`);
      };
      const fits = async what => {
        const boxes = await page.evaluate(() => {
          const r = el => { const b = el.getBoundingClientRect(); return {x:b.x, y:b.y, w:b.width, h:b.height}; };
          const sel = ['#wardrobe .game-back', '#wwDays', '#wwReplay', '#wwPal', '#wwWindow', '#wwList', '#wwRow', ...[...document.querySelectorAll('.ww-item')].map((_, i) => `.ww-item:nth-child(${i + 1})`)];
          return sel.map(s => { const el = document.querySelector(s); return el && el.getClientRects().length ? {s, ...r(el)} : null; }).filter(Boolean);
        });
        for (const b of boxes) check(b.x >= -1 && b.y >= -1 && b.x + b.w <= viewport.width + 1 && b.y + b.h <= viewport.height + 1, `${tag}: ${what}: ${b.s} is on screen`);
        for (const b of boxes.filter(b => /item|Days|Replay|back/.test(b.s))) check(b.w >= 44 && b.h >= 44, `${tag}: ${what}: ${b.s} is at least 44px (${Math.round(b.w)})`);
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++){
          const a = boxes[i], b = boxes[j], ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          check(ox <= 0 || oy <= 0, `${tag}: ${what}: ${a.s} and ${b.s} don't overlap (${Math.round(ox)}x${Math.round(oy)})`);
        }
      };

      // 1. the card and the first friend
      await page.evaluate(() => window.__toyPhone.go('games')); await page.waitForTimeout(400);
      const names = await page.$$eval('#gameList .gamecard', cs => cs.map(c => c.getAttribute('aria-label')));
      check(names[8] === 'Weather Wardrobe', `${tag}: Weather Wardrobe is ninth in the Games menu ${JSON.stringify(names)}`);
      const card = page.locator('.gamecard[aria-label="Weather Wardrobe"]');
      check((await card.locator('.gplay').textContent()).trim() === '1 player', `${tag}: its card says 1 player`);
      await card.scrollIntoViewIfNeeded(); const cb = await card.boundingBox(); const n0 = await log();
      await page.touchscreen.tap(cb.x + cb.width/2, cb.y + cb.height/2);
      await page.waitForFunction(() => !document.querySelector('#wardrobe').hidden);
      await sayWait('Welcome to the weather wardrobe!', n0);
      let s = await st();
      await sayWait(`The ${s.name} wants to play outside!`, n0);
      await sayWait('Look outside!', n0); await sayWait("It's sunny!", n0); await sayWait('Put on the things in the pictures!', n0); await sayWait('Tap the glowing one!', n0);
      check(s.stage === 1 && s.weather === 'sunny' && s.items.join() === 'sunhat,sunglasses,raincoat,boots' && s.needs.join() === 'sunhat,sunglasses' && s.list.join() === 'sunhat:todo,sunglasses:todo' && s.guide.join() === 'sunhat',
        `${tag}: the first friend (${s.pal}): sunny, four things in the wardrobe, two grey shapes on the card, the sun hat glowing`);
      await dressing(); await shot('1-start'); await fits('the first friend');

      // the clothes fit every animal: painted inside its outline (the scarf's tail may hang free)
      if (full){
        const fit = await page.evaluate(async () => {
          const px = async html => { const img = new Image(); img.src = html.match(/src="([^"]+)"/)[1]; await img.decode(); const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, 32, 32); return g.getImageData(0, 0, 32, 32).data; };
          const out = [];
          const T = window.__toyPhone;
          for (const a of T.wardrobeAnimals()){
            const bare = await px(T.wardrobeLook(a, [])), worn = await px(T.wardrobeLook(a, ['raincoat', 'boots'])), warm = await px(T.wardrobeLook(a, ['coat']));
            let changed = 0, outside = 0, coat = 0; for (let i = 0; i < 1024; i++){ const k = i*4; if (worn[k + 3] > 128 && bare[k + 3] <= 128) outside++; if (worn[k] !== bare[k] || worn[k + 1] !== bare[k + 1] || worn[k + 2] !== bare[k + 2]) changed++; if (warm[k] !== bare[k] || warm[k + 1] !== bare[k + 1] || warm[k + 2] !== bare[k + 2]) coat++; }
            out.push([a, changed, outside, coat]);
          }
          return out; });
        for (const [a, changed, outside, coat] of fit) check(changed > 25 && outside === 0 && coat > 20, `${tag}: the ${a}'s raincoat, boots and warm coat are painted on (${changed} and ${coat} pixels) and stay inside its outline`);
      }

      if (full){
        // 2. things that don't fit the weather, the hint, the right things
        let n = await log(); await put('raincoat');
        await page.waitForFunction(() => window.__toyPhone.wardrobe().on.includes('raincoat:off'), null, {timeout:3000}); const fell = true;   // (it tumbles off within a second)
        await sayWait('A raincoat? Silly!', n); await sayWait("It's sunny!", n); s = await st();
        check(fell && s.misses === 1 && !s.worn.length && !s.hint.length, `${tag}: a raincoat in the sun: it falls off, "A raincoat? Silly!" "It's sunny!"`);
        await page.waitForTimeout(400); n = await log(); await put('boots');
        await sayWait('Try the sun hat!', n); s = await st();
        check(s.misses === 2 && s.hint.join() === 'sunhat', `${tag}: boots too: "Try the sun hat!" and it glows`);
        await shot('2-hint');
        n = await log(); await touch('.ww-need[data-item="sunglasses"]'); await sayWait('Try the sunglasses!', n); s = await st();
        check(s.hint.includes('sunglasses'), `${tag}: a tap on the grey sunglasses on the card: "Try the sunglasses!" and they glow in the wardrobe`);
        await page.waitForTimeout(800);
        n = await log(); await put('sunhat'); await sayWait('A sun hat!', n);
        await page.waitForFunction(() => window.__toyPhone.wardrobe().on.includes('sunhat'), null, {timeout:3000}); s = await st();   // (once it has flown onto the head)
        check(s.worn.join() === 'sunhat' && s.on.includes('sunhat') && s.list.join() === 'sunhat:got,sunglasses:todo' && s.guide.join() === 'sunglasses' && !s.hint.length,
          `${tag}: the sun hat goes on, is ticked, and the sunglasses glow next`);
        await touch('.ww-item[data-item="sunhat"]'); await page.waitForTimeout(400); s = await st();
        check(s.worn.join() === 'sunhat' && s.misses === 0, `${tag}: the sun hat again changes nothing`);
        await put('sunglasses'); await page.waitForFunction(() => window.__toyPhone.wardrobe().out, null, {timeout:15000}); await sayWait('Splash! A swim in the sea!', n);
        const before = await page.locator('#wwOut .ww-splash').count(); await page.touchscreen.tap(viewport.width/2, viewport.height*.55); await page.waitForTimeout(120);
        check(await page.locator('#wwOut .ww-splash').count() > before, `${tag}: outside, a tap makes another splash`);
        await page.waitForFunction(() => window.__toyPhone.wardrobe().happy === 1, null, {timeout:15000});
        s = await st(); check(s.happy === 1 && await page.locator('#wwRow .ss-slot.got').count() === 1, `${tag}: a swim in the sea, and a face in the row`);

        // quick taps all land: two wrong things in a row count as two
        await dressing(25000); s = await st(); const w2 = s.items.filter(i => !s.needs.includes(i)); n = await log();
        await touch(`.ww-item[data-item="${w2[0]}"]`); await page.waitForTimeout(200); await touch(`.ww-item[data-item="${w2[1]}"]`);
        await page.waitForFunction(() => window.__toyPhone.wardrobe().misses === 2, null, {timeout:4000}); await sayWait(`Try the ${{raincoat:'raincoat', boots:'boots', sunhat:'sun hat', sunglasses:'sunglasses'}[s.needs[0]]}!`, n);
        check((await st()).hint.join() === s.needs[0], `${tag}: two quick wrong taps both count: the hint comes`);
        await dressAll(false);

        // 3. every stage and weather
        const seen = new Set(['sunny']); let lastStage = 1;
        for (let i = 0; i < 14; i++){
          await dressing(25000); s = await st(); const n1 = await log();
          if (s.stage !== lastStage){
            const news = {2:'Now it can snow!', 3:'A windy day! Fly a kite!', 4:'Now you choose!'}[s.stage];
            await sayWait(news, n1 - 8); check(s.stage === 4 || await page.locator('.ww-item.new').count() > 0, `${tag}: stage ${s.stage}: "${news}" ${JSON.stringify(s.items)}`);
            lastStage = s.stage;
          }
          if (s.stage === 4){ await sayWait('What does it need?', n1 - 6); check(s.list.every(x => x.endsWith(':secret')), `${tag}: the last stage: question marks on the card and "What does it need?"`); }
          seen.add(s.weather);
          if (s.happy === 5) await shot('3-snow');
          const nb = await log(); await dressAll();
          if ((await st()).happy % 5 === 0){ await sayWait('Five happy friends! Hooray!', nb); await page.waitForFunction(() => document.querySelectorAll('#wwRow .ss-slot.got').length === 0, null, {timeout:15000}); check(true, `${tag}: five happy friends: "Hooray!" and a fresh row`); }
          if (s.stage === 4) break;
        }
        check(['sunny', 'rainy', 'snowy', 'windy'].every(w => seen.has(w)), `${tag}: every weather came ${JSON.stringify([...seen])}`);

        // 4. a quiet while: the weather again, and the next thing glows
        n = await log(); await page.evaluate(() => window.__toyPhone.wardrobeJump(1, 'rainy')); await sayWait('Put on the things in the pictures!', n);
        await page.waitForTimeout(3000); n = await log(); await page.waitForTimeout(15600); s = await st();
        check(await said("It's raining!", n) && s.hint.join() === 'raincoat', `${tag}: fifteen quiet seconds: "It's raining!" again and the raincoat glows`);

        // 5. the stage picker
        await touch('#wwDays'); n = await log(); await page.waitForTimeout(300);
        check(await page.locator('#wwMap .ww-pick').count() === 4 && await page.locator('#wwMap .st-place-star').count() >= 3, `${tag}: the stage picker: four stages, stars on the ones done`);
        await sayWait('Which weather today?', n); await shot('4-picker');
        await touch('#wwMap .ww-pick[data-stage="2"]'); s = await st();
        check(!s.map && s.stage === 2 && s.items.length === 9, `${tag}: picking the second starts it, with its nine things`);
      } else {
        // the fullest wardrobe laid out, and two friends dressed
        await page.evaluate(() => window.__toyPhone.wardrobeJump(2, 'snowy')); await dressing(20000);
        await fits('the full wardrobe'); await shot('1-full');
        await dressAll();
        await page.evaluate(() => window.__toyPhone.wardrobeJump(2, 'windy')); await dressAll(false);
        check((await st()).happy === 2, `${tag}: two friends dressed and out to play`);
      }
      // leaving stops it
      await touch('#wardrobe .game-back'); await page.waitForTimeout(500);
      check(await page.evaluate(() => document.querySelector('#wardrobe').hidden && window.__toyPhone.wardrobe().mode === 'off'), `${tag}: the Games button goes back to the Games menu and stops the game`);
      check(errors.length === 0, `${tag}: no page errors ${JSON.stringify(errors)}`);
      await browser.close();
    }
  } finally { server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
