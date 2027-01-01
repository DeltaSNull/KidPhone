/* The Games and School menus and what a grown-up can take off them:
   - cards come in groups, each with a picture and a name; two across upright, four across lying down, nothing cut off
   - Settings, Games, "Choose the games": one switch per game. Off: its card goes, it can't be opened, an empty group goes too;
     it holds after a reload; the last game stays; switching off the game that is open goes Home
   - coming back to a game goes on where he was: the sea games, Match Up (Ball Trail and Star Flight: motion-games.cjs)
   Run in Chromium, or with --webkit. */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { chromium, webkit } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const types = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.mp3':'audio/mpeg', '.png':'image/png', '.webmanifest':'application/manifest+json'};
const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname, file = path.join(ROOT, pathname === '/' ? 'index.html' : pathname);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()){ res.writeHead(404); res.end(); return; }
  res.writeHead(200, {'content-type':types[path.extname(file)] || 'application/octet-stream'}); fs.createReadStream(file).pipe(res);
});
const check = (condition, message) => { assert.ok(condition, message); console.log('ok  ' + message); };
const GAMES = [['Sea', 9], ['Taking care', 6], ['Food', 3], ['Find and solve', 4], ['Tap and move', 6]], SCHOOL = [['', 1], ['Letters', 4], ['Numbers', 4], ['Thinking', 3], ['Stories and feelings', 3]];

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch();
  try {
    for (const viewport of [{width:390, height:844}, {width:844, height:390}, {width:320, height:568}]){
      const tag = `${viewport.width}x${viewport.height}`, context = await browser.newContext({viewport, hasTouch:true, isMobile:true});
      await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
      await context.addInitScript(() => { if (!localStorage.getItem('toyphone.settings')) localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off'})); });
      const page = await context.newPage(), errors = []; page.on('pageerror', e => { if (!/due to access control checks/.test(e.message)) errors.push(e.message); });
      const open = async () => { await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone); };
      const go = async id => { await page.evaluate(id => window.__toyPhone.go(id), id); await page.waitForTimeout(400); };
      await open();

      // 1. the groups
      for (const [list, want] of [['games', GAMES], ['school', SCHOOL]]){
        await go(list);
        const sets = await page.$$eval(`#${list} .gset`, gs => gs.map(g => { const head = g.querySelector('.ghead'), cards = [...g.querySelectorAll('.gamecard')], tops = cards.map(c => Math.round(c.getBoundingClientRect().top));
          return {name:head ? head.textContent.trim() : '', pic:!head || !!head.querySelector('.px'), n:cards.length, row:tops.filter(t => t === tops[0]).length, small:cards.filter(c => c.getBoundingClientRect().height < 96 || c.getBoundingClientRect().width < 100).length,
            cut:cards.filter(c => { const l = c.querySelector('.gname').getBoundingClientRect(), b = c.getBoundingClientRect(); return l.left < b.left || l.right > b.right; }).map(c => c.getAttribute('aria-label'))}; }));
        check(JSON.stringify(sets.map(s => [s.name, s.n])) === JSON.stringify(want), `${tag} ${list}: ${want.length} groups, in order ${JSON.stringify(sets.map(s => [s.name, s.n]))}`);
        check(sets.every(s => s.pic && !s.small && !s.cut.length), `${tag} ${list}: every group has its picture, every card is big enough and its name fits ${JSON.stringify(sets.flatMap(s => s.cut))}`);
        const across = viewport.width > viewport.height ? 4 : 2; check(sets.filter(s => s.name).every(s => s.row === Math.min(across, s.n)), `${tag} ${list}: ${across} cards across`);
        check(await page.locator(`#${list}List`).evaluate(e => e.scrollWidth <= e.clientWidth + 1).catch(() => true), `${tag} ${list}: nothing sticks out sideways`);
      }

      // 2. a switch for each game
      const hold = async () => { const b = await page.locator('#clock').boundingBox(); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2);
        await page.locator('#clock').focus(); await page.keyboard.down('Enter'); await page.locator('#settings').waitFor({state:'visible'}); await page.keyboard.up('Enter'); await page.waitForTimeout(200); };
      const flip = async id => { const b = page.locator(`[data-game="${id}"]`); await b.scrollIntoViewIfNeeded(); await b.tap(); await page.waitForTimeout(120); };
      const shown = () => page.$$eval('#gameList .gamecard', cs => cs.filter(c => !c.hidden).map(c => c.getAttribute('aria-label')));
      /* upright, the last card of an odd group takes the whole row, and only that one (odd: at least so many groups are) */
      const alone = odd => viewport.width > viewport.height || page.$$eval('#gameList .gset', (gs, n) => { const last = gs.map(g => [...g.querySelectorAll('.gamecard')].filter(c => c.offsetWidth)).filter(cs => cs.length).map(cs => [cs.length % 2, cs.at(-1)]), wide = c => c.getBoundingClientRect().width > c.parentElement.clientWidth*.9; return last.filter(([odd]) => odd).length >= n && last.every(([odd, c]) => wide(c) === !!odd); }, odd);
      await go('games'); await page.waitForTimeout(400); check(await alone(2), `${tag}: the last card of Sea and of Food takes the whole row`);
      await go('crabcastle'); await hold(); await page.locator('#tabSchool').tap();
      check(await page.locator('#gamesFold').isHidden(), `${tag}: the list of games is folded away at first`);
      await page.locator('#gamesFoldBtn').scrollIntoViewIfNeeded(); await page.locator('#gamesFoldBtn').tap();
      check(await page.locator('[data-game]').count() === 28 && await page.locator('[data-game][aria-checked="true"]').count() === 28 && await page.locator('[data-game="fireflies"]').count() === 0, `${tag}: a switch for each of the 28 games, all on, none for the one put away`);
      check(await page.$$eval('[data-game]', bs => bs.every(b => b.getBoundingClientRect().height >= 44 && b.scrollWidth <= b.clientWidth + 1)), `${tag}: big enough, names not cut off`);
      if (process.env.SHOTS) await page.screenshot({path:path.join(process.env.SHOTS, `menus-settings-${tag}.png`)});
      await flip('crabcastle'); await flip('snacktime'); await flip('cookies'); await flip('kitchen');
      check(/24 of 28/.test(await page.locator('#gamesNote').textContent()), `${tag}: it says how many are left`);
      await page.locator('#doneBtn').tap(); await page.waitForTimeout(300);
      check(await page.locator('#crabcastle').isHidden() && await page.locator('#home').isVisible(), `${tag}: the open game was switched off: Home`);
      await open(); await go('games');
      let names = await shown(); check(names.length === 24 && !names.includes('Crab Castle') && !names.includes('Cookie Shop'), `${tag}: after a reload their cards are still gone (${names.length})`);
      check(await page.locator('#gameList .gset[aria-label="Food"]').isHidden(), `${tag}: a group with no games left is gone`);
      check(await alone(0), `${tag}: a card left on its own takes the whole row`);
      await go('crabcastle'); check(await page.locator('#crabcastle').isHidden(), `${tag}: and it can't be opened another way`);
      // never none at all
      await page.evaluate(() => { const ids = [...document.querySelectorAll('[data-game]')].map(b => b.dataset.game), a = JSON.parse(localStorage.getItem('toyphone.access')); a.off = ids.slice(1).concat('today', 7); localStorage.setItem('toyphone.access', JSON.stringify(a)); });
      await open(); await go('games'); check((await shown()).join() === 'Shark Reef', `${tag}: one game left on`);
      await go('school'); check(await page.locator('.gamecard[aria-label="Today\'s Adventure"]').isVisible(), `${tag}: a damaged list can't hide School games`);
      await go('today'); check(await page.locator('#today').isVisible(), `${tag}: and they still open`);
      await go('home'); await hold(); await page.locator('#tabSchool').tap(); await page.locator('#gamesFoldBtn').scrollIntoViewIfNeeded(); await page.locator('#gamesFoldBtn').tap(); await flip('sharkreef');
      check(/Keep at least one/.test(await page.locator('#gamesNote').textContent()) && await page.locator('[data-game="sharkreef"]').getAttribute('aria-checked') === 'true', `${tag}: the last one stays on`);
      await flip('turtletide'); check((await shown()).length === 2, `${tag}: switching one on brings its card back`);
      await page.evaluate(() => localStorage.removeItem('toyphone.access')); await open();

      // 3. coming back goes on where he was
      for (const [id, hook, jump, key] of [['turtletide', 'turtle', 'turtleJump', 'beach'], ['octoclimb', 'octo', 'octoJump', 'climb'], ['pufferpuff', 'puffer', 'pufferJump', 'level'], ['whalespout', 'whale', 'whaleJump', 'level'], ['crabcastle', 'crab', 'crabJump', 'level'], ['lobstersnip', 'lobster', 'lobsterJump', 'level'], ['lanternfish', 'lantern', 'lanternJump', 'level'], ['megalodon', 'meg', 'megJump', 'level'], ['oldmacdonald', 'farm', 'farmJump', 'level']]){
        await go(id); const first = await page.evaluate(([h, k]) => window.__toyPhone[h]()[k], [hook, key]);
        await page.evaluate(j => window.__toyPhone[j](3), jump); await go('home'); await go(id);
        const s = await page.evaluate(h => window.__toyPhone[h](), hook); check(first === 0 && s[key] === 3 && !s.next, `${tag} ${id}: starts at the first level, and coming back goes on with the fourth (${first}, ${s[key]})`);
      }
      check(!(await page.evaluate(() => Object.keys(localStorage))).some(k => /turtle|octo|puffer|whale|crab|match/.test(k)), `${tag}: nothing about it is stored`);
      check(!errors.length, `${tag}: no JavaScript errors ${errors.slice(0, 3).join(' | ')}`);
      await context.close();
    }
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); server.close(); process.exitCode = 1; });
