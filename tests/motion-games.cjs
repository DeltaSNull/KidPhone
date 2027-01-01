/* Ball Trail and Star Flight: steering by a held finger and by tilt, hedges, a garden of five new mazes (mushrooms, tunnels), six animals that
   each move in their own way, both endings and replays, going on where he was,
   motion only after a grown-up allowed it (never asked from a game), Touch only, turning the screen, and cleanup.
   Run in Chromium, or with --webkit. The page's clock is faked, so a "hold for two seconds" takes no real time. */
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const ROOT = path.resolve(__dirname, '..');
const useWebkit = process.argv.includes('--webkit');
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
  fs.mkdirSync(path.join(__dirname, 'screenshots'), {recursive:true});
  const browser = await (useWebkit ? webkit : chromium).launch();
  try {
    for (const viewport of [{width:390, height:844}, {width:844, height:390}, {width:375, height:667}]){
      const tag = `${viewport.width}x${viewport.height}`; if (process.env.ONLY && process.env.ONLY !== tag) continue;   // (ONLY=390x844: one of the three)
      const context = await browser.newContext({viewport, hasTouch:true, isMobile:true});
      await context.route('https://fonts.googleapis.com/**', r => r.fulfill({contentType:'text/css', body:''}));
      await context.route('https://fonts.gstatic.com/**', r => r.abort());
      await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
      await context.addInitScript(() => {
        // Games allowed, Camera off: the tilt games still get motion, with their own setting.
        const tilt = sessionStorage.getItem('test.tilt') || 'on';
        localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', silent:false, tilt}));
        localStorage.setItem('toyphone.access', JSON.stringify({mode:'custom', apps:{games:true, school:true, camera:false, photos:false, music:false, phone:false}}));
        // Safari's motion question, as the toy sees it: counted, answered with whatever the test says
                window.permissionCount = 0; window.permissionResult = sessionStorage.getItem('test.perm') || 'granted';
        window.DeviceOrientationEvent ||= class {};
        window.DeviceOrientationEvent.requestPermission = () => { window.permissionCount++; return Promise.resolve(window.permissionResult); };
      });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => errors.push(e.message));
      const open = async () => {
        await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone);
        await page.clock.install();
        // A stand-in for the screen's turn: WebKit's own angle can ignore a property set over it.
        await page.evaluate(() => { window.turn = {angle:0}; Object.defineProperty(screen, 'orientation', {configurable:true, get:() => window.turn}); });
        await page.clock.runFor(100);
      };
      // (the opening zoom is a CSS animation, which runs on real time, not the test clock: wait for it before measuring)
      const go = async id => { await page.evaluate(id => window.__toyPhone.go(id), id); await page.clock.runFor(2300);
        await page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.animationName === 'appIn').map(a => a.finished.catch(() => {})))); };
      const state = () => page.evaluate(() => window.__toyPhone.motionGames());
      const run = ms => page.clock.runFor(ms);
      const sensor = (beta, gamma) => page.evaluate(([beta, gamma]) => { const e = new Event('deviceorientation'); Object.assign(e, {alpha:0, beta, gamma}); window.dispatchEvent(e); }, [beta, gamma]);
      const lit = id => page.locator(`#${id} ${id==='starflight'?'.mg-bite':'.ss-slot'}.got`).count();
      // hold a finger at (x, y), in the field's own units (its shorter side is 100), for a while, then let go
      const hold = async (id, x, y, ms = 2200) => {
        const [bx, by, u] = await page.locator(`#${id} .mg-board`).evaluate(e => { const r = e.getBoundingClientRect(); return [r.x + e.clientLeft, r.y + e.clientTop, parseFloat(e.style.getPropertyValue('--u'))]; });
        await page.mouse.move(bx + x*u, by + y*u);
        await page.mouse.down(); await run(ms); await page.mouse.up(); await run(50);
      };
      // roll the ball along the maze's own path, corner by corner
      // (hop: where on the path the ball comes out of the tunnel. The finger rests on the first hole; the ball waits at the second)
      const near = (q, p, d) => Math.hypot(q.x - p[0], q.y - p[1]) < d;
      const follow = async () => { const {path, hop} = await state(); for (let k = 1; k < path.length; k++) for (let i = 0; i < 14; i++){ const q = await state(); if (q.done || near(q, path[k], k === hop ? 9 : 4) || (k === hop - 1 && near(q, path[hop], 9))) break; const [a, b] = path[k === hop ? k - 1 : k]; await hold('balltrail', a, b, 600); await run(k >= hop - 1 && k <= hop ? 700 : 0); } };

      await open();
      const asked = await page.evaluate(() => window.permissionCount);
      check(asked >= 1, `${tag}: when the toy opens it checks for Safari's earlier yes to motion (no question without a tap)`);
      await go('games');
      const cards = await page.$$eval('#gameList .gamecard', cs => cs.map(c => c.getAttribute('aria-label')));
      check(JSON.stringify(cards) === JSON.stringify(['Shark Reef', 'Turtle Tide', 'Octo Climb', 'Puffer Puff', 'Whale Spout', 'Crab Castle', 'Lobster Snip', 'Lantern Fish', 'Megalodon', 'Animal Doctor', 'Weather Wardrobe', 'My Pet', 'Bath Time', 'Splish Splash', 'Goodnight Barn', 'Snack Time', 'Cookie Shop', 'Animal Kitchen', 'Ta-Da Safari', 'Hide and Seek', 'Match Up', 'Train Tracks', 'Old MacDonald', 'Wild Tap', 'Dino Buddies', 'Paint Pals', 'Ball Trail', 'Star Flight']), `${tag}: the Games menu has its 24 games, group by group ${JSON.stringify(cards)}`);

      // Shark Reef uses the same grown-up permission as Ball Trail and Star Flight.
      const reef = () => page.evaluate(() => window.__toyPhone.sharkReef());
      await go('sharkreef');
      const start = await reef();
      await sensor(0, 0); await sensor(0, 18); await run(600);
      check(start.tilt && (await reef()).x > start.x + 5 && await page.evaluate(() => window.permissionCount) === asked, `${tag}: tilt steers the shark without a permission request`);
      await go('games');
      check(!(await reef()).tilt, `${tag}: leaving the reef stops the motion listener`);

      // --- Ball Trail
      await go('balltrail');
      check(await page.evaluate(() => window.permissionCount) === asked, `${tag}: opening a tilt game never asks Safari`);
      check((await state()).tilt, `${tag}: with motion allowed, the game listens for tilt`);
      check(await page.locator('#balltrail .mg-route').count() === 1, `${tag}: a visible route preview guides the first turns`);
      let st; const board = await page.locator('#balltrail .mg-board').boundingBox();
      check(board.width > 200 && board.y >= 0 && board.y + board.height <= viewport.height && board.x + board.width <= viewport.width, `${tag}: the field is big and fits on screen ${JSON.stringify(board)}`);
      { const all = await page.locator('#balltrail').boundingBox(); st = await state();
        check(board.width*board.height > all.width*all.height*.76, `${tag}: the garden fills the screen (${Math.round(board.width*board.height/all.width/all.height*100)}%)`);
        check(Math.abs(Math.min(st.W, st.H) - 100) < .01 && Math.abs(st.W/st.H - (board.width - 18)/(board.height - 18)) < .01, `${tag}: a unit is as long across as down`); }
      check(await lit('balltrail') === 0 && await page.locator('#balltrail .mg-got span').count() === 5, `${tag}: five empty star slots`);

      // The texture must roll on front/back travel too, and stop when the ball stops.
      const texture = () => page.locator('#balltrail .mg-me canvas').evaluate(c=>c.toDataURL());
      const initialTexture = await texture();
      st = await state(); const from = [st.x, st.y];
      await hold('balltrail',from[0],from[1]+12,1000);
      st = await state();
      check(Math.abs(st.rotation[0])>.1 && await texture() !== initialTexture, `${tag}: forward travel rotates the sphere about its horizontal axis`);
      const stoppedTexture = await texture();await run(300);
      check(await texture() === stoppedTexture, `${tag}: releasing touch stops motion and texture rolling together`);
      await hold('balltrail',from[0],from[1]-10,1000);
      check(await texture() !== stoppedTexture, `${tag}: backward travel rolls the texture back, not just slides`);
      await go('balltrail');

      // tilt: the first reading is the grip; tipping from it rolls the ball toward the hedge (beside it upright, below it sideways)
      st = await state(); const tall = st.H > st.W, c = tall ? 'x' : 'y', tip = tall ? [35, 18] : [53, 0], c0 = st[c];
      await sensor(35, 0); await sensor(...tip); await run(400);
      check((await state())[c] > c0 + 2, `${tag}: tipping the phone rolls the ball that way`);
      for (let i = 0; i < 8; i++){ await sensor(...tip); await run(300); }
      { const a = await state(); await sensor(...tip); await run(300); const b = await state(), edge = tall ? a.W : a.H, by = (l, t, w, h) => tall ? Math.abs(a.x + 6 - l) < 1.5 && a.y > t - 6 && a.y < t + h + 6 : Math.abs(a.y + 6 - t) < 1.5 && a.x > l - 6 && a.x < l + w + 6;
        check(Math.abs(a[c] - b[c]) < .3 && (Math.abs(a[c] + 6 - edge) < 1 || a.walls.some(w => by(...w))), `${tag}: the hedge stops the ball ${JSON.stringify([a.x, a.y])}`); }
      const hedgeTexture=await texture();await sensor(...tip);await run(300);
      check(await texture()===hedgeTexture,`${tag}: pushing against a hedge does not spin a stationary ball`);
      // a finger lifted: tilt counts from how the phone is held now, so the same tip no longer rolls it
      st = await state();
      await hold('balltrail', st.x, st.y, 200);
      const c1 = (await state())[c];
      await sensor(...tip); await sensor(...tip); await run(600);
      check(Math.abs((await state())[c] - c1) < .3, `${tag}: letting go re-centers tilt`);
      // the screen turned a quarter: the phone's front-back tip now moves the ball sideways
      await go('balltrail');
      await page.evaluate(() => { window.turn.angle = 90; }); await sensor(35, 0); await run(50);
      st = await state(); await sensor(53, 0); await run(400);
      check((await state()).x > st.x + 2, `${tag}: in landscape the tilt follows the screen`);
      await page.evaluate(() => { window.turn.angle = 0; });

      // a held finger steers along every maze, in two gardens that are not the same. The way is wide enough everywhere.
      const wide = q => { let least = 99; q.path.slice(1).forEach((p, i) => { if (i + 1 === q.hop) return; const a = q.path[i], n = Math.ceil(Math.hypot(p[0]-a[0], p[1]-a[1]));
        for (let k = 0; k <= n; k++){ const x = a[0] + (p[0]-a[0])*k/n, y = a[1] + (p[1]-a[1])*k/n; least = Math.min(least, x, y, q.W - x, q.H - y, ...q.walls.map(([l, t, w, h]) => Math.hypot(Math.max(l - x, 0, x - l - w), Math.max(t - y, 0, y - t - h)))); } }); return least; };
      const all = await page.evaluate(() => window.__toyPhone.tada().animals.map(a => a.k)), kinds = [], plans = [];
      for (const garden of [1, 2]){
        if (garden === 1) await go('balltrail');
        else { await page.locator('#balltrail .mg-replay').click(); await run(2300); check((await state()).round===0 && (await state()).got===0 && !(await state()).done, `${tag}: garden replay starts a fresh five-route journey`); }
        const said = () => page.evaluate(() => window.__toyPhone.voice().log.join(' | '));
        if (garden === 1) check((await said()).includes('Roll the ball to the star!'), `${tag}: the game says what to do, with the usual voice settings`);
        for (let r = 0; r < 5; r++){
          st = await state(); kinds.push(st.maze); plans.push(st.plan);
          check(st.round === r && !st.done && Math.hypot(st.x - st.path[0][0], st.y - st.path[0][1]) < .5, `${tag}: maze ${r+1} (${st.maze}) starts by itself ${JSON.stringify([st.round, st.done, st.x, st.y])}`);
          check(wide(st) >= 8, `${tag}: ${st.maze}: the ball has room all the way (${wide(st).toFixed(1)})`);
          check(await page.locator('#balltrail .mg-route').count() === (r < 3 ? 1 : 0), `${tag}: the trail is shown for the first three mazes only`);
          if (garden === 1 && r === 4) await page.screenshot({animations:'disabled', path:path.join(__dirname, 'screenshots', `motion-maze-${tag}.png`)});
          if (garden === 1 && r === 3){ await run(15000); check(await page.locator('#balltrail .mg-route').count() === 1, `${tag}: after a while the trail comes to help`); }
          check(await page.locator('#balltrail .mg-shroom').count() === st.shrooms.length && await page.locator('#balltrail .mg-hole').count() === (st.holes ? 2 : 0) && !!st.holes === (r === 2 || r === 4) && (r !== 1 || st.shrooms.length > 0), `${tag}: ${st.maze}: ${st.shrooms.length} mushrooms, ${st.holes ? 'a tunnel' : 'no tunnel'}`);
          if (r === 2 && garden === 1) check((await said()).includes('A tunnel! In you go!'), `${tag}: the first tunnel is pointed out`);
          if (r === 1 && garden === 2){ await page.evaluate(() => window.__toyPhone.go('home')); await run(300); await go('balltrail'); st = await state(); check(st.round === 1 && st.got === 1 && await lit('balltrail') === 1, `${tag}: leaving and coming back goes on with the next maze, the star he had still there`); }
          await follow(); st = await state();
          check(st.done && st.got === r + 1 && await lit('balltrail') >= r, `${tag}: ${st.maze}: a finger rolls the ball to the star ${JSON.stringify([st.x, st.y, st.path])}`);
          await run(2100);
          const pal = page.locator('#balltrail .mg-friend'); await pal.evaluate(e => Promise.all(e.getAnimations().map(a => a.finished.catch(() => {}))));
          const name = await pal.getAttribute('aria-label'), b = await pal.boundingBox(), area = await page.locator('#balltrail').boundingBox();
          check(all.includes(st.friends[r]) && await lit('balltrail') === r + 1, `${tag}: one of the safari's animals pops out of the star (${name}) and goes in its box`);
          check(b.x >= area.x - 8 && b.y >= area.y - 8 && b.x + b.width <= area.x + area.width + 8 && b.y + b.height <= area.y + area.height + 8, `${tag}: all of it is on the screen ${JSON.stringify(b)}`);
          if (r === 0 && garden === 1){ await run(1300); check(new RegExp(`It's an? ${name}!`).test(await said()), `${tag}: its name is said ${await said()}`);
            await pal.click(); await run(1500); check(await pal.count() === 1 && await pal.evaluate(e => e.matches('.back.hop')), `${tag}: a tap shows its trick and it stays a little longer`); }
          await run(5400);
        }
        await run(2000); st = await state();
        check(st.round===4 && st.got===5 && new Set(st.friends).size === 5, `${tag}: five-star garden remains finished until replay, with five different animals ${st.friends}`);
        check(await page.locator('#balltrail .mg-finish .mg-friends .px').count()===5, `${tag}: the ending shows the five animals`);
        if (garden === 1) await page.screenshot({animations:'disabled',path:path.join(__dirname,'screenshots',`motion-garden-finish-${tag}.png`)});
      }
      check(new Set(kinds).size === 5 && new Set(plans).size >= 8, `${tag}: five kinds of maze, dug new for the second garden ${new Set(plans).size}`);
      // the phone turned in the middle of a maze: the field takes the new shape, the ball isn't in a hedge, and the way is open
      await go('balltrail'); st = await state(); await hold('balltrail', ...st.path[1], 900);
      await page.setViewportSize({width:viewport.height, height:viewport.width}); await page.waitForTimeout(400); await run(200);
      let q = await state(); check((q.H > q.W) !== (st.H > st.W) && q.walls.every(([l, t, w, h]) => !(q.x + 6 > l && q.x - 6 < l + w && q.y + 6 > t && q.y - 6 < t + h)), `${tag}: turning the phone keeps the ball clear of the hedges ${JSON.stringify(q)}`);
      await follow(); check((await state()).done, `${tag}: and the maze can still be finished`);
      await page.setViewportSize(viewport); await page.waitForTimeout(400); await run(200);
      check(await page.locator('#balltrail .mg-board').evaluate(e => { const [w, h] = getComputedStyle(e).backgroundSize.split(' ').map(parseFloat); return Math.abs(w - e.offsetWidth) < 4 && Math.abs(h - e.offsetHeight) < 4; }), `${tag}: turned back while the surprise is out: the hedges still go all the way round`);

      // leaving stops listening; a reading after that does nothing
      await go('home'); st = await state();
      check(st.id === null && !st.tilt, `${tag}: leaving the game stops listening for tilt`);
      await sensor(20, 40);

      // --- Star Flight: longer food stages, alternating flying/ground animals.
      await page.evaluate(()=>window.__toyPhone.go('starflight'));
      const introFood = await page.locator('#starflight .mg-star').first().evaluate(e=>e.style.top);
      await run(1000);
      check(await page.locator('#starflight .mg-next .mg-journey span').count()===6, `${tag}: the visual journey includes all six animals`);
      check(await page.evaluate(() => window.__toyPhone.voice().log.includes('The parrot wants a blueberry!')), `${tag}: it says who wants what, with the usual voice settings`);
      check(await page.locator('#starflight .mg-next').count()===1 && await page.locator('#starflight .mg-star').first().evaluate(e=>e.style.top)===introFood, `${tag}: animal and food preview pauses falling food before play`);
      await run(1400);
      check((await state()).tilt && (await state()).target===8 && await lit('starflight') === 0, `${tag}: the first animal needs eight blueberries, not five quick stars`);
      const poses=async()=>{const seen=new Set();for(let i=0;i<12;i++){await run(60);seen.add(await page.locator('#starflight .mg-body').evaluate(e=>[...e.querySelectorAll('.px')].map(p=>getComputedStyle(p).visibility).join()));}return seen;};
      check((await poses()).size===2, `${tag}: flying animals beat their wings (two pictures, one at a time)`);
      const moves={parrot:'fly',dog:'run',eagle:'glide',monkey:'swing',butterfly:'flutter',panda:'climb'}, ways={parrot:'fall',dog:'fall',eagle:'leap',monkey:'fall',butterfly:'bloom',panda:'stalk'};
      const places=new Set(), campaign=[['parrot','blueberry',true,1,8],['dog','bone',false,1,8],['eagle','fish',true,2,10],['monkey','banana',false,2,10],['butterfly','flower',true,3,12],['panda','bamboo',false,3,12]];
      for(const [animal,food,flying,difficulty,target] of campaign){
        { const back = await page.locator('#starflight').evaluate(e => [e.dataset.habitat, e.style.backgroundImage.length]); check(back[0] && back[1] > 1000 && !places.has(back[0]), `${tag}: each animal has its own place ${back}`); places.add(back[0]); }
        st=await state();check(st.animal===animal&&st.food===food&&st.flying===flying&&st.level===difficulty&&st.target===target,`${tag}: stage ${st.round+1} is ${animal}/${food}, level ${difficulty}, goal ${target}`);
        if(animal==='parrot'||animal==='dog'||animal==='butterfly')await page.screenshot({animations:'disabled',path:path.join(__dirname,'screenshots',`motion-playing-${animal}-${tag}.png`)});
        check(st.move===moves[animal]&&st.way===ways[animal],`${tag}: ${animal}: ${st.move}, its food: ${st.way}`);
        for(let i=0;i<30&&(await state()).intro>0;i++)await run(100);   // (its hello first; it moves after that)
        { const mid=[st.W/2,st.H/2], sel='starflight';
          if(animal==='parrot'){await hold(sel,mid[0]-20,mid[1],500);const a=await state();await run(300);check(Math.abs((await state()).x-a.x)<.5,`${tag}: the parrot stops where the finger lets go`);}
          if(animal==='dog'){
            const ground=st.y;await hold(sel,st.x,st.H*.3,250);check((await state()).y<ground-8,`${tag}: a finger up high makes the puppy jump`);await run(1800);check(Math.abs((await state()).y-ground)<.01,`${tag}: and it lands again`);
            await sensor(35,0);await sensor(55,0);await run(500);check(Math.abs((await state()).y-ground)<.01,`${tag}: it ignores forward/back tilt`);
            await hold(sel,20,ground,900);await sensor(35,0);await run(60);const sideX=(await state()).x;await sensor(35,20);await run(200);check((await state()).x>sideX,`${tag}: sideways tilt runs it along`);
            await sensor(35,0);await run(1600);check((await poses()).size===1,`${tag}: standing still, its legs are still`);}
          // (how far it gets by itself, once the finger is off)
          const coasts=async()=>{const a=await state();let far=0;for(let i=0;i<8;i++){await run(60);const b=await state();far=Math.max(far,Math.hypot(b.x-a.x,b.y-a.y));}return far;};
          if(animal==='eagle'){await hold(sel,20,mid[1],350);check(await coasts()>.5,`${tag}: the eagle glides on when the finger lets go`);check(await page.locator('#starflight .mg-lake').count()===1,`${tag}: over the water the fish leap from`);}
          if(animal==='monkey'){await hold(sel,25,mid[1],600);check(await coasts()>.5&&await page.locator('#starflight .mg-vine').count()===1,`${tag}: the monkey swings on under its vine ${JSON.stringify(await state())}`);}
          if(animal==='butterfly'){await run(300);const a=await state();await run(900);const b=await state();check(b.y>a.y+1||a.y>a.H-13,`${tag}: the butterfly sinks slowly between flutters`);}
          if(animal==='panda'){const n=await page.locator('#starflight .mg-stalk').count(), on=x=>Array.from({length:n},(_,i)=>st.W*(i+.5)/n).some(v=>Math.abs(v-x)<.5);check(n>=4&&on(st.x),`${tag}: the panda holds on to one of ${n} stalks`);let a;for(let i=0;i<5;i++){await hold(sel,st.W/n/2,st.y,900);a=await state();if(a.stalk===0)break;}await run(400);a=await state();check(a.stalk===0&&on(a.x),`${tag}: and hops from stalk to stalk ${JSON.stringify([n,st.x,a.x,a.stalk,a.W])}`);}
        }
        if(difficulty>1){
          let hit=false;
          for(let i=0;i<100&&!hit;i++){st=await state();const bad=st.stars.find(s=>!s.good);if(bad.y<4||bad.y>st.H-4){await run(300);continue;}await hold('starflight',bad.x,Math.max(6,Math.min(st.H-6,bad.y+4)),200);hit=(await state()).rejected>0;}
          st=await state();check(hit&&st.got<target&&!st.done,`${tag}: another animal's food gives a gentle cue instead of ending the stage`);
        }
        for(let i=0;i<550&&!(await state()).done;i++){
          st=await state();const seen=st.stars.filter(s=>s.good&&s.y>0&&s.y<st.H);if(!seen.length){await run(200);continue;}const near=seen.reduce((a,b)=>Math.hypot(st.x-a.x,st.y-a.y)<Math.hypot(st.x-b.x,st.y-b.y)?a:b);
          await hold('starflight',near.x,Math.max(6,Math.min(st.H-6,near.y+4)),200);
        }
        st=await state();check(st.done&&st.got===target&&await lit('starflight')===target,`${tag}: ${animal} stage completes only after ${target} matching foods`);
        if(animal==='parrot'||animal==='dog'||animal==='butterfly')await page.screenshot({animations:'disabled',path:path.join(__dirname,'screenshots',`motion-${animal}-${tag}.png`)});
        if(animal!=='panda'){await run(1000);check(await page.locator('#starflight .mg-journey .visited').count()===st.round+1,`${tag}: only animals already helped are marked visited`);await run(4300);check(!(await state()).done&&(await state()).got===0,`${tag}: the next animal starts with an empty collection`);}
        if(animal==='parrot'){await page.evaluate(()=>window.__toyPhone.go('home'));await run(300);await page.evaluate(()=>window.__toyPhone.go('starflight'));await run(2500);check((await state()).animal==='dog',`${tag}: leaving and coming back goes on with the puppy`);}
      }
      await run(6000);
      check((await state()).animal==='panda' && (await state()).done && await page.locator('#starflight .mg-finish .mg-friends .px').count()===6,`${tag}: the six-animal ending stays for a deliberate replay`);
      await page.screenshot({animations:'disabled',path:path.join(__dirname,'screenshots',`motion-journey-finish-${tag}.png`)});
      await page.locator('#starflight .mg-replay').click(); await run(2300);
      check((await state()).animal==='parrot' && (await state()).level===1 && (await state()).got===0,`${tag}: replay resets the journey to its calm first encounter`);
      check(errors.length === 0, `${tag}: no JavaScript errors ${errors.join('; ')}`);

      // --- motion not allowed: touch still steers, and the game still never asks
      await page.evaluate(() => sessionStorage.setItem('test.perm', 'denied'));
      await open(); await go('balltrail');
      const before = await page.evaluate(() => window.permissionCount);
      st = await state();
      check(!st.tilt, `${tag}: with motion not allowed, the game doesn't listen for tilt`);
      await hold('balltrail', st.x, st.y + 12, 1000);
      check((await state()).y > st.y + 5 && await page.evaluate(() => window.permissionCount) === before, `${tag}: a finger still steers, and nothing asks Safari`);

      await go('sharkreef');
      check(!(await reef()).tilt && await page.evaluate(() => window.permissionCount) === before, `${tag}: denied motion stays off in Shark Reef`);

      // --- Touch only (settings): no tilt even with motion allowed
      await page.evaluate(() => { sessionStorage.removeItem('test.perm'); sessionStorage.setItem('test.tilt', 'off'); });
      await open(); await go('balltrail');
      check(!(await state()).tilt && await page.evaluate(() => window.permissionCount) === 0, `${tag}: Touch only: no tilt, and motion is never asked for`);
      await go('sharkreef');
      check(!(await reef()).tilt && await page.evaluate(() => window.permissionCount) === 0, `${tag}: Touch only also disables Shark Reef tilt`);
      await page.evaluate(() => sessionStorage.clear());

      check(errors.length === 0, `${tag}: no JavaScript errors ${errors.join('; ')}`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
