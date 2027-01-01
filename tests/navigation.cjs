/* Navigation and leaving (R-29), with real taps, in portrait and landscape:
   - every regular game has the same Games button as School's School button (the grid picture, top left, or in the
     tool row of the two-player games), 56px or more, on screen, not on top of anything the children play with or
     another control; it goes back to the Games menu. Wild Tap's inner screens step back with an arrow. Games that
     speak a goal have the berry speaker (Snack Time's is new);
   - leaving any activity (Home) stops it: no timers left for it, no voice, no new sounds, no animations left on its
     screen, no animation-frame loop still running, and sounds it had started fade out at once.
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
// what the children play with in each game: the Games button must not sit on any of it
const PLAY = {tadasafari:'#tdsScene .tds-spot, #tdsPal, #tdsTray button', wildtap:'#wt-menu .wt-tile', matchup:'#muBoard .mu-card', splish:'#ssPal, #ssDuck', hideseek:'#hideseek .hs-bush', tracks:'#ctBoard .ct-cell', cookies:'#cookies .ck-tool, #ckPlate, #ckPal, #ckThink', kitchen:'#kitchen .ak-food, #akVessel, #akPal, #akCard', doctor:'#doctor .dr-tool, #drPal', wardrobe:'#wardrobe .ww-item, #wwPal', bathtime:'#btTap, #btFront', goodnight:'#gbWins .gb-win', snacktime:'#stFoods .st-food, #stAnimal, #stThink', sharkreef:'#srStage', dinobuddies:'.db-side, #dbEgg', paintpals:'.pp-easel',
  turtletide:'#ttStage', octoclimb:'#ocStage', pufferpuff:'#ppStage', whalespout:'#wsStage', crabcastle:'#ccStage', lobstersnip:'#lbStage', lanternfish:'#lfStage', megalodon:'#mdStage', oldmacdonald:'#omStage',
  balltrail:'#balltrail .mg-board', starflight:'#starflight .mg-board'};
const CONTROLS = '.round, .sc-back, .wt-back, .who-btn';
const ACTIVITIES = ['tadasafari', 'wildtap', 'matchup', 'splish', 'hideseek', 'tracks', 'cookies', 'kitchen', 'doctor', 'wardrobe', 'mypet', 'bathtime', 'goodnight', 'snacktime', 'sharkreef', 'turtletide', 'octoclimb', 'pufferpuff', 'whalespout', 'crabcastle', 'lobstersnip', 'lanternfish', 'megalodon', 'oldmacdonald', 'dinobuddies', 'paintpals', 'balltrail', 'starflight', 'letterpath', 'abczoo', 'abcsnack', 'caterpillar', 'numzoo', 'numsnack', 'delivery', 'dinopicnic',
  'sorting', 'patterntrain', 'moresnacks', 'storytime', 'feelings', 'today', 'playtogether', 'words', 'sayit', 'readygo', 'morebubbles', 'peekaboo', 'phone', 'camera', 'photos', 'music'];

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
        // count what keeps happening: animation frames, and sounds started (oscillators, recordings, voice clips)
        window.__raf = 0; window.__snd = 0;
        const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => raf(t => { window.__raf++; cb(t); });
        const AC = window.AudioContext || window.webkitAudioContext;
        for (const m of ['createOscillator', 'createBufferSource']){ const f = AC.prototype[m]; AC.prototype[m] = function(){ window.__snd++; return f.call(this); }; }
      });
      const page = await context.newPage(), errors = [];
      // (WebKit reports a clip download that a reload cuts off as an "access control checks" error; the toy catches it)
      page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      const touch = async selector => { const box = await page.locator(selector).first().boundingBox(); await page.touchscreen.tap(box.x + box.width/2, box.y + box.height/2); };
      const box = sel => page.locator(sel).evaluateAll(els => els.filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map(e => { const r = e.getBoundingClientRect(); return {l:r.left, t:r.top, r:r.right, b:r.bottom, w:r.width, h:r.height, id:e.id || e.className}; }));
      const where = r => `${r.id} ${[r.l, r.t, r.r, r.b].map(Math.round).join(',')}`;   // (named in a failure: which element, and its box)
      const hit = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
      await page.touchscreen.tap(viewport.width/2, viewport.height/2); await page.waitForTimeout(300);

      // 1. the Games button in every regular game
      for (const g of Object.keys(PLAY)){
        await page.evaluate(g => window.__toyPhone.go(g), g); await page.waitForTimeout(g === 'snacktime' ? 1700 : 500);   // (Snack Time: once its foods are dealt)
        if (g === 'tadasafari') await page.waitForFunction(() => window.__toyPhone.tada().phase === 'find');   // (Ta-Da Safari: once the balloon has landed)
        if (await page.locator(`#${g} .who-btn:visible`).count()){ await touch(`#${g} .who-btn:visible`); await page.waitForTimeout(400); }   // (two-player games ask how many first)
        // WebKit can start appIn on the first layout read, after the time-based wait above.
        await page.waitForFunction(id => getComputedStyle(document.getElementById(id)).transform === 'none', g);
        // ...and then the screen's own entrance: Animal Doctor's patient slides in from the left for half a second, under
        // where the Games button is, and WebKit 27 can start that slide only after appIn (looping animations don't end)
        await page.evaluate(id => Promise.race([new Promise(resolve => setTimeout(resolve, 3000)), Promise.all(document.getElementById(id).getAnimations({subtree:true})
          .filter(a => isFinite(a.effect?.getComputedTiming().endTime)).map(a => a.finished.catch(() => {})))]), g);
        const [back] = await box(`#${g} .game-back`), plays = await box(`#${g} ${PLAY[g].split(', ').join(`, #${g} `)}`.replace(`#${g} #${g}`, `#${g}`));
        const others = (await page.locator(`#${g} :is(${CONTROLS})`).evaluateAll(els => els.filter(e => !e.classList.contains('game-back') && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map(e => { const r = e.getBoundingClientRect(); return {l:r.left, t:r.top, r:r.right, b:r.bottom, id:e.id || e.className}; })));
        check(back && back.w >= 56 && back.h >= 56 && back.l >= 0 && back.t >= 0 && back.r <= viewport.width && back.b <= viewport.height && await page.locator(`#${g} .game-back`).getAttribute('aria-label') === 'Games',
          `${tag} ${g}: a Games button, ${back && Math.round(back.w)}px, on screen`);
        const covered = [...plays, ...others].filter(o => hit(back, o));
        // (and then the screen's layout: its grid tracks as laid out, and where each of its parts went)
        const layout = plays.length && !covered.length ? '' : await page.evaluate(g => { const screen = document.getElementById(g), cs = getComputedStyle(screen), r = screen.getBoundingClientRect();
          return `screen ${[r.left, r.top, r.right, r.bottom].map(Math.round)} columns "${cs.gridTemplateColumns}" rows "${cs.gridTemplateRows}"; ` + [...screen.children].filter(e => e.getClientRects().length).map(e => { const b = e.getBoundingClientRect(); return `${e.id || e.className} ${[b.left, b.top, b.right, b.bottom].map(Math.round)}`; }).join('; '); }, g);
        check(plays.length > 0 && !covered.length, `${tag} ${g}: it isn't on anything the children play with, or on another control`
          + (plays.length && !covered.length ? '' : ` (Games ${back && where(back)}; ${plays.length ? 'on ' + covered.map(where).join('; ') : 'nothing to play with on screen'}; ${layout})`));
        await touch(`#${g} .game-back`); await page.waitForTimeout(400);
        check(await page.locator('#games').isVisible(), `${tag} ${g}: it goes back to the Games menu`);
      }
      await page.evaluate(() => window.__toyPhone.go('wildtap')); await page.waitForTimeout(400);
      await touch('#wildtap [data-wt="find"]'); await page.waitForTimeout(400);
      check(await page.locator('#wtRepeat').isVisible() && await page.locator('#wt-find .wt-back').evaluate(b => b.querySelector('img') && b.querySelector('img').getAttribute('alt') !== null), `${tag} wildtap: Find It has the speaker, and an arrow back to the Wild Tap menu`);
      await touch('#wt-find .wt-back'); await page.waitForTimeout(300);
      check(await page.locator('#wt-menu').isVisible(), `${tag} wildtap: the arrow steps back to the Wild Tap menu`);
      await page.evaluate(() => window.__toyPhone.go('snacktime')); await page.waitForTimeout(500);
      check(await page.locator('#snacktime').isVisible() && await page.locator('#stReplay').isHidden(), `${tag} snacktime: with "Animal names" off (the default) the wish isn't said, so there's no speaker`);
      await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('toyphone.settings')); s.voice = {...(s.voice || {}), names:true}; localStorage.setItem('toyphone.settings', JSON.stringify(s)); });
      await page.reload(); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded); await page.touchscreen.tap(viewport.width/2, viewport.height/2); await page.waitForTimeout(300);
      await page.evaluate(() => window.__toyPhone.go('snacktime')); await page.waitForTimeout(1600);
      const said = (await page.evaluate(() => window.__toyPhone.voice().log)).length;
      check(await page.locator('#stReplay').isVisible(), `${tag} snacktime: with it on, the berry speaker shows`);
      await touch('#stReplay'); await page.waitForTimeout(700);
      check((await page.evaluate(() => window.__toyPhone.voice().log)).length > said, `${tag} snacktime: the speaker says what the animal wants again`);

      // Keyboard focus follows both menus in each direction.
      for (const [menu, id, label] of [['games','bathtime','Bath Time'], ['games','dinobuddies','Dino Buddies'], ['school','sorting','Sorting Station']]){
        await page.evaluate(menu => window.__toyPhone.go(menu), menu);
        const card = page.locator(`#${menu}`).getByRole('button', {name:label, exact:true});
        const back = page.locator(`#${id} :is(.sc-back, .game-back)`);
        await page.waitForFunction(menu => getComputedStyle(document.getElementById(menu)).transform === 'none', menu);
        await card.focus();
        const center = await card.evaluate(b => {
          const r = b.getBoundingClientRect(), apps = document.querySelector('#apps').getBoundingClientRect();
          return [r.left + r.width/2 - apps.left, r.top + r.height/2 - apps.top];
        });
        await card.press('Enter');
        const origin = await page.locator('#' + id).evaluate(app => app.style.transformOrigin.split(' ').map(parseFloat));
        check(origin.every((coordinate, i) => Math.abs(coordinate - center[i]) < 2), `${tag} ${label}: opens from the card's center`);
        const player = page.locator(`#${id} .who:not([hidden]) .who-btn.last`);
        if (await player.isVisible()){
          check(await player.evaluate(b => document.activeElement === b), `${tag} ${label}: keyboard launch focuses the player picker`);
          await player.press('Enter');
        }
        check(await back.evaluate(b => document.activeElement === b), `${tag} ${label}: keyboard launch focuses its back button`);
        await back.press('Enter');
        check(await card.evaluate(b => document.activeElement === b), `${tag} ${label}: keyboard back returns focus to its card`);
      }

      // 2. leaving any activity stops it
      await page.evaluate(() => window.__toyPhone.go('home')); await page.waitForTimeout(800);
      const base = await page.evaluate(() => new Promise(done => { const r0 = window.__raf; setTimeout(() => done(window.__raf - r0), 1500); }));
      for (const a of ACTIVITIES){
        await page.evaluate(a => window.__toyPhone.go(a), a); await page.waitForTimeout(700);
        await page.touchscreen.tap(viewport.width/2, viewport.height*.55); await page.waitForTimeout(250);
        await page.evaluate(() => { window.__oldBus = window.__toyPhone.fxNode(); });
        await touch('#homeBtn'); await page.waitForTimeout(400);
        const after = await page.evaluate(a => new Promise(done => {
          const t = window.__toyPhone, s0 = window.__snd, r0 = window.__raf, v0 = t.voice().log.length, timers = t.timers();
          setTimeout(() => {
            const left = document.getElementById(a), anims = document.getAnimations().filter(x => x.effect && x.effect.target && left.contains(x.effect.target) && x.playState === 'running');
            done({sounds:window.__snd - s0, frames:window.__raf - r0, said:t.voice().log.length - v0, timers, anims:anims.length, speaking:t.voice().speaking,
              faded:!window.__oldBus || (window.__oldBus !== t.fxNode() && window.__oldBus.gain.value < .05)});
          }, 1500);
        }), a);
        check(after.timers === 0 && after.said === 0 && !after.speaking && after.sounds === 0 && after.anims === 0 && after.frames <= base + 6 && after.faded,
          `${tag} ${a}: leaving stops everything ${JSON.stringify(after)} (home's own frames: ${base})`);
      }
      check(errors.length === 0, `${tag}: no JavaScript errors ${errors.join('; ')}`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
