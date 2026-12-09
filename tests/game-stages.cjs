/* Game stages and the tabbed Settings, with real taps:
   - "Game stages" (Settings > Games) is Step by step by default: no button jumps to another place or stage in Snack
     Time, Train Tracks, Cookie Shop, Animal Kitchen, Animal Doctor, Weather Wardrobe or Firefly Festival, and Animal
     Delivery's shortcut to its harder rounds is gone (it's still offered after a finished route);
   - step by step, Firefly Festival's lanterns lead on to the switch puzzles (Next, not Play again, after the last one);
   - Pick any stage, chosen in Settings, brings the maps and pickers back, and they work; Step by step hides them again;
   - Settings shows one tab at a time (Access, Sound, Camera, Games, More), opens on the last tab used, moves with the
     arrow keys, and Letter Path's letters fold away under one button; there's no volume setting (the phone's buttons);
   - an old or unknown saved value means step by step.
   Portrait and landscape. Run in Chromium, or with --webkit. */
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
// each game's jump button, and the screen it's on
const SKIPS = [['snacktime', '#stMapBtn'], ['tracks', '#ctMapBtn'], ['cookies', '#ckLevels'], ['kitchen', '#akDishes'], ['doctor', '#drStages'],
  ['wardrobe', '#wwDays'], ['fireflies', '#ffLevels'], ['delivery', '#adChallenge']];

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const engine = process.argv.includes('--webkit') ? webkit : chromium;
  const browser = await engine.launch();
  try {
    for (const viewport of [{width:390, height:844}, {width:844, height:390}]){
      const tag = `${viewport.width}x${viewport.height}`;
      const context = await browser.newContext({viewport, hasTouch:true, isMobile:true});
      await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
      // a family that had picked a volume before: it's dropped; no stages setting yet
      await context.addInitScript(() => { if (!sessionStorage.getItem('seeded')){ sessionStorage.setItem('seeded', '1'); localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off', vol:1})); } });
      const page = await context.newPage(); const errors = [];
      page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      await page.touchscreen.tap(viewport.width/2, viewport.height/3); await page.waitForTimeout(300);
      const touch = async selector => { const l = page.locator(selector).first(); await l.scrollIntoViewIfNeeded(); const b = await l.boundingBox(); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); await page.waitForTimeout(200); };
      const go = async id => { await page.evaluate(id => window.__toyPhone.go(id), id); await page.waitForTimeout(700); };
      const shown = selector => page.locator(selector).first().evaluate(el => !!el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
      const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('toyphone.settings') || '{}'));
      const hold = async () => { const b = await page.locator('#clock').boundingBox(); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2);
        await page.locator('#clock').focus(); await page.keyboard.down('Enter'); await page.locator('#settings').waitFor({state:'visible'}); await page.keyboard.up('Enter'); await page.waitForTimeout(200); };
      const openTab = () => page.evaluate(() => [...document.querySelectorAll('#settings .spane')].filter(p => !p.hidden).map(p => p.id));

      // 1. step by step: no jump buttons, and the games still start
      for (const [id, skip] of SKIPS){
        await go(id);
        check(await page.locator(`#${id}`).isVisible() && !(await shown(skip)), `${tag} ${id}: no button to skip ahead (${skip})`);
      }
      await go('delivery');
      check(await page.evaluate(() => { const f = document.getElementById('adFinish'); f.hidden = false; const shown = getComputedStyle(document.getElementById('adMore')).display !== 'none'; f.hidden = true; return shown; }),
        `${tag} delivery: the harder rounds are still offered after a finished route`);

      // 2. step by step, the lanterns lead on to the switch puzzles
      if (viewport.width < viewport.height){
        await go('fireflies');
        for (let round = 1; round <= 6; round++){
          for (let i = 0; i < 6; i++){ const dark = page.locator('#fireflies .ff-lantern[data-lit="false"]'); if (!await dark.count()) break; await touch('#fireflies .ff-lantern[data-lit="false"]'); }
          await page.locator('#ffNext').waitFor({state:'visible', timeout:5000});
          if (round < 6) await touch('#ffNext');
        }
        check(await page.locator('#ffRestart').isHidden(), `${tag}: after the last lantern puzzle it's Next, not Play again`);
        await touch('#ffNext');
        check(await page.locator('#fireflies .ff-switch:visible').count() > 0, `${tag}: and Next starts the switch puzzles`);
      }

      // 3. Settings: tabs, the last tab, arrows, the letters folded, no volume
      await go('home'); await hold();
      check(JSON.stringify(await openTab()) === '["settingsAccess"]' && await page.locator('#tabAccess').getAttribute('aria-selected') === 'true', `${tag}: Settings opens on Access, one tab at a time`);
      check(await page.locator('[data-vol]').count() === 0 && !('vol' in await saved()), `${tag}: no volume setting, and the old saved one is gone`);
      const tabs = await page.locator('#settings [role="tab"]').allTextContents();
      check(JSON.stringify(tabs) === '["Access","Sound","Camera","Games","More"]', `${tag}: tabs ${tabs.join(', ')}`);
      check(await page.locator('#settings .snav').evaluate(n => n.scrollWidth <= n.clientWidth + 1 && [...n.children].every(t => t.scrollWidth <= t.clientWidth + 1)), `${tag}: every tab's name fits`);
      await touch('#tabSchool');
      check(JSON.stringify(await openTab()) === '["settingsSchool"]' && await page.locator('#tabSchool').getAttribute('aria-selected') === 'true', `${tag}: Games shows the game and School settings`);
      check(await page.locator('[data-stages="step"]').getAttribute('aria-pressed') === 'true', `${tag}: Game stages is Step by step`);
      check(await page.locator('#pathGrid').isHidden() && await page.locator('#pathFoldBtn').getAttribute('aria-expanded') === 'false', `${tag}: Letter Path's letters start folded away`);
      await touch('#pathFoldBtn');
      check(await page.locator('#pathGrid').isVisible() && await page.locator('#pathGrid .lp-chip').count() === 26 && await page.locator('#pathFoldBtn').getAttribute('aria-expanded') === 'true', `${tag}: one tap shows all 26 letters`);
      await touch('#pathGrid .lp-chip[data-pl="b"]');
      check(await page.locator('#pathInfo').isVisible(), `${tag}: and a letter's page opens`);
      await touch('#pathFoldBtn');
      check(await page.locator('#pathGrid').isHidden() && await page.locator('#pathInfo').isHidden(), `${tag}: and folds away again`);
      await page.locator('#tabSchool').focus(); await page.keyboard.press('ArrowRight');
      check(JSON.stringify(await openTab()) === '["settingsTools"]' && await page.evaluate(() => document.activeElement.id) === 'tabTools', `${tag}: the arrow keys move between tabs`);
      await page.keyboard.press('ArrowLeft');
      check(JSON.stringify(await openTab()) === '["settingsSchool"]', `${tag}: both ways`);

      // 4. Pick any stage brings them back, and they work
      await touch('[data-stages="pick"]');
      check((await saved()).stages === 'pick' && await page.locator('[data-stages="pick"]').getAttribute('aria-pressed') === 'true', `${tag}: Pick any stage is saved`);
      await touch('#doneBtn');
      for (const [id, skip] of SKIPS){ await go(id); check(await shown(skip), `${tag} ${id}: the jump button is back`); }
      await go('cookies'); await touch('#ckLevels');
      check(await page.locator('#ckMap .ck-pick').count() === 5, `${tag}: the Cookie Shop's picker opens with its five stages`);
      await touch('#ckMap .ck-pick[data-stage="3"]');
      check(await page.locator('#ckMap').isHidden(), `${tag}: and picking one starts it`);
      await go('home'); await hold();
      check(JSON.stringify(await openTab()) === '["settingsSchool"]', `${tag}: Settings opens on the last tab used`);
      check(await page.locator('#pathGrid').isHidden(), `${tag}: with the letters folded again`);
      await touch('[data-stages="step"]'); await touch('#doneBtn');
      await go('kitchen');
      check(!(await shown('#akDishes')) && (await saved()).stages === 'step', `${tag}: Step by step hides them again`);

      // 5. an unknown saved value means step by step
      await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('toyphone.settings')); s.stages = 'everything'; localStorage.setItem('toyphone.settings', JSON.stringify(s)); });
      await page.reload(); await page.waitForFunction(() => window.__toyPhone); await go('doctor');
      check(!(await shown('#drStages')), `${tag}: an unknown saved value is step by step`);
      check(errors.length === 0, `${tag}: no page errors ${errors.join(' | ')}`);
      await context.close();
    }
    console.log('\nGame stages and Settings tabs checks passed.');
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
