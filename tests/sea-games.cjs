/* Puffer Puff, Whale Spout, Crab Castle, Lobster Snip, Lantern Fish, Megalodon and Old MacDonald (on the same stage), played with a real finger (the mouse stands in where it has to stay down).
   node tests/sea-games.cjs [puffer|whale|crab|lobster|lantern|meg|farm] [--webkit]    (no name: all seven)
   Every game: its card's place and "1 player", buttons on the screen, a hand that shows how, every level played to its end,
   the green arrow, turning the phone halfway, keys, every line recorded, nothing stored, and no drawing once it's left.
   - Puffer Puff: the three sizes are said as it grows; the wrong size does nothing but say so; letting go early keeps the treasure.
   - Whale Spout: nobody falls on the first sea; shaking tips a rider off later, and it climbs back on; clouds from above only.
   - Crab Castle: off the edge goes splat; a crooked castle loses its top to the first tide, never the second; taps splash it down.
   - Lobster Snip: a swipe or a tap snips one rope; the wrong one first, the wrong shell or too soon only means another try.
   - Lantern Fish: a light through a dark sea wakes friends and flowers; too fast, the wrong friend or a flower that went out only mean another try.
   - Megalodon: wobbly teeth are wiggled and pulled out, time flies, the sand is brushed away, the fossils go into the jaw; a sneeze slimes only a finger that stays.
   - Old MacDonald: animals run from the dog and into the truck; the wrong one is sent back; coins are counted; then they all come back to dance.
   Set SHOTS=<dir> to save screenshots, VIEW=390 to run one layout. */
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const ROOT = path.resolve(__dirname, '..'), SHOTS = process.env.SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive:true });
const types = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.mp3':'audio/mpeg', '.png':'image/png', '.webmanifest':'application/manifest+json' };
const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname, file = path.join(ROOT, pathname === '/' ? 'index.html' : pathname);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()){ res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type':types[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
});
const check = (ok, msg) => { assert.ok(ok, msg); console.log('ok  ' + msg); };

/* ----- each game: t has the page and a few hands ----- */
const GAMES = {
  puffer:{ id:'pufferpuff', k:'pp', card:'g-puffer', name:'Puffer Puff', after:'Octo Climb', async play(t){
    const { page, st, jump, until, shot, said, tag, down, up, vp } = t;
    const ready = () => until(() => { const s = window.__toyPhone.puffer(); return s.fish.st === 'wait' || s.phase !== 'play'; });
    /* hold until it is n big, then let go */
    const puff = async (n, x, y) => { await ready(); const s = await st(); if (s.phase !== 'play') return; await down(x ?? s.fish.x, y ?? s.fish.y); await until(n => { const f = window.__toyPhone.puffer().fish; return f.st === 'puff' && f.n >= n; }, n); await up(); };
    let s = await st(); check(s.level === 0 && s.job === 'pop' && s.all === 5 && s.got === 0, `${tag}: opens with five bubbles to pop`);
    await until(() => window.__toyPhone.puffer().hint); check(true, `${tag}: a hand shows where to hold`); await shot('1-hint');
    await ready(); await down(.5, .6); await until(() => window.__toyPhone.puffer().fish.n === 3); await page.waitForTimeout(250); await shot('2-biggest'); s = await st();
    check(s.fish.r > 22 && await said('Big!') && await said('Bigger!'), `${tag}: held, it puffs up: "Big!", "Bigger!", and the biggest`);
    await up(); await page.waitForTimeout(200); s = await st(); check(s.fish.st === 'zoom', `${tag}: let go, it zooms off`); await shot('3-zoom');
    /* the smallest real puff, the finger resting low, never on a bubble: each one still gets a bubble, however far up it is */
    await ready(); await jump(0); const left = (await st()).all; let puffs = 0; for (; puffs < 24 && (await st()).phase === 'play'; puffs++){ await puff(1, .5, .93); await until(() => ['swim', 'wait'].includes(window.__toyPhone.puffer().fish.st)); }
    check(puffs <= left && left === 5, `${tag}: a finger resting low and only "Big!": ${puffs} puffs for ${left} bubbles, the top one too`);
    await until(() => window.__toyPhone.puffer().next); check((await st()).got === 5, `${tag}: all the bubbles are popped`); await shot('4-party'); await t.next(1);
    for (let lv = 1; lv < s.levels; lv++){
      await jump(lv); s = await st(); let wrongs = 0;
      if (s.job === 'plug' || s.job === 'boing') for (let i = 0; i < s.all; i++){
        await ready(); const need = (await st()).need, off = need === 3 ? 2 : 3;
        if (i === 0){ await puff(off); await until(() => !['puff', 'rest'].includes(window.__toyPhone.puffer().fish.st) ); const line = s.job === 'plug' ? (off < need ? 'Too small! Puff up bigger!' : 'Too big! Let go sooner!') : (off < need ? 'Not high enough! Puff up bigger!' : 'Too high! Let go sooner!');
          await until(l => window.__toyPhone.voice().log.includes(l), line); s = await st(); wrongs += s.got === 0 ? 1 : 0; await until(() => window.__toyPhone.puffer().fish.st === 'wait'); }
        const got = (await st()).got; await puff(need); if (lv < 4 && !i){ await page.waitForTimeout(350); await shot('5-' + s.job); } await until(g => window.__toyPhone.puffer().got > g, got);
      } else if (s.job === 'lift'){
        await ready(); await down(.5, .5); await until(() => window.__toyPhone.puffer().got === 1); await page.waitForTimeout(150); if (lv === 2) await shot('5-lift'); await up(); await page.waitForTimeout(400); s = await st(); wrongs = s.got === 1 && s.phase === 'play' ? 1 : 0;
        await ready(); await down(.5, .5); await until(() => window.__toyPhone.puffer().got === window.__toyPhone.puffer().all); await up();
      } else { wrongs = 1; for (let i = 0; i < 30 && (await st()).phase === 'play'; i++){ await ready(); const open = (await st()).goals.map((g, k) => ({...g, k})).filter(g => !g.got), b = open.at(-1); if (!b) break; await puff(i % 2 ? 3 : 1, b.x, b.y); if (i % 2 === 0){ await until(() => ['swim', 'wait'].includes(window.__toyPhone.puffer().fish.st)); check((await st()).goals[b.k].got, `${tag}: it goes for the bubble the finger points at (${b.k + 1})`); } } }
      await until(() => ['soon', 'party'].includes(window.__toyPhone.puffer().phase)); s = await st();
      check(s.got === s.all && wrongs === 1, `${tag}: job ${lv + 1} (${s.job}): ${s.job === 'pop' ? 'all popped' : s.job === 'lift' ? 'letting go shuts the lid, what came out stays out; then all of it' : 'the wrong size only says so, the right ones do it'}`);
    }
    await until(() => window.__toyPhone.puffer().next); await t.next(s.levels);
    if (vp.width === 390){
      await jump(7); await puff((await st()).need); await until(() => window.__toyPhone.puffer().got === 1); await t.turn(); s = await st(); check(s.got === 1 && s.level === 7 && s.w > s.h, `${tag}: turned, the plugged hole is still plugged`); await shot('6-turned');
      await puff((await st()).need); await until(() => window.__toyPhone.puffer().got === 2); await t.turnBack(); await jump(0); await ready(); await page.locator('#ppStage').focus(); await page.keyboard.down(' '); await until(() => window.__toyPhone.puffer().fish.n === 1); await page.keyboard.up(' '); await until(() => window.__toyPhone.puffer().fish.st === 'zoom'); check(true, `${tag}: the space bar puffs too`);
    }
  } },

  whale:{ id:'whalespout', k:'ws', card:'g-whale', name:'Whale Spout', after:'Puffer Puff', async play(t){
    const { page, st, jump, until, shot, said, tag, down, move, up, vp } = t;
    const aboard = () => until(() => { const s = window.__toyPhone.whale(); return s.phase !== 'play' || (s.crew.length && s.crew.every(r => r.st === 'ride')); });
    const lift = async () => { await aboard(); const s = await st(); if (s.phase !== 'play') return; const q = s.goal, trip = s.trip, x = s.whale.x; await down(x, Math.max(.03, q.y - (q.k === 'cloud' ? .15 : .06)));
      for (let i = 1; i <= 6; i++){ await move(x + (q.x - x)*i/6, Math.max(.03, q.y - (q.k === 'cloud' ? .15 : .06))); await page.waitForTimeout(90); }
      if (q.k === 'cloud'){ await until(() => { const s = window.__toyPhone.whale(); return s.crew[0].y < s.goal.y - .05 && Math.abs(s.crew[0].x - s.goal.x) < .06; }); await up(); }
      await until(n => { const s = window.__toyPhone.whale(); return s.trip > n || !s.crew.length; }, trip); await up(); };
    let s = await st(); check(s.level === 0 && s.phase === 'play' && s.all === 2, `${tag}: opens on the first sea, two friends to lift`);
    await aboard(); await until(() => window.__toyPhone.whale().hint); check(true, `${tag}: a friend hops on, and a hand shows the way up`); await shot('1-hint');
    { const lo = s.whale.lo, hi = s.whale.hi; await down(lo, .5); for (let i = 0; i < 10; i++){ await move(i % 2 ? lo : hi, .75); await page.waitForTimeout(220); } await up(); s = await st(); check(s.falls === 0, `${tag}: on the first sea nobody can fall off`); }
    await aboard(); s = await st(); if (s.trip === 0){ await down(s.whale.x, Math.max(.05, s.goal.y - .06)); await page.waitForTimeout(900); await shot('2-spout'); await up(); }
    while ((await st()).phase === 'play') await lift();
    await until(() => window.__toyPhone.whale().next); check((await st()).safe === 2 && await said('Penguin made it!'), `${tag}: both are up on the iceberg`); await page.waitForTimeout(900); await shot('3-party'); await t.next(1);
    const spots = new Set();
    for (let lv = 1; lv < s.levels; lv++){ await jump(lv); for (let i = 0; i < 20 && (await st()).phase === 'play'; i++){ await aboard(); const g = (await st()).goal; if (g) spots.add(g.k); if (lv === 5 && !i){ await shot('4-two'); } await lift(); } s = await st(); check(s.safe === s.all, `${tag}: sea ${lv + 1}: all ${s.all} are up${s.falls ? ` (after ${s.falls} splash${s.falls > 1 ? 'es' : ''})` : ''}`); }
    check(spots.size === 3, `${tag}: icebergs, boats and clouds`); await until(() => window.__toyPhone.whale().next); await t.next(s.levels);
    await jump(2); await aboard(); s = await st(); await down(s.goal.x, .9); await page.waitForTimeout(700); check((await st()).safe === 0, `${tag}: from below, a cloud is no floor`); await up();
    await jump(4); await aboard(); await down(.5, .78); await page.waitForTimeout(500); for (let i = 0; i < 30 && !(await st()).falls; i++){ await move(i % 2 ? 0 : 1, .78); await page.waitForTimeout(500); } await shot('5-splash'); await up(); check((await st()).falls > 0 && await said('Whoops! Splash!'), `${tag}: shaken about, a friend falls off with a splash`);
    await aboard(); check((await st()).phase === 'play', `${tag}: and climbs back on`);
    if (vp.width === 390){
      await jump(3); await lift(); await aboard(); await t.turn(); await aboard(); s = await st(); check(s.safe === 1 && s.trip === 1 && s.w > s.h, `${tag}: turned, who was up is still up`); await shot('6-turned'); await lift(); await until(() => window.__toyPhone.whale().safe === 2); await t.turnBack();
      await jump(0); await aboard(); await page.locator('#wsStage').focus(); await page.keyboard.down('ArrowUp'); await until(() => window.__toyPhone.whale().whale.hh > 25); await page.keyboard.down('ArrowRight'); await until(() => window.__toyPhone.whale().safe === 1); await page.keyboard.up('ArrowRight'); await page.keyboard.up('ArrowUp'); check(true, `${tag}: the arrow keys work too`);
    }
  } },

  crab:{ id:'crabcastle', k:'cc', card:'g-castle', name:'Crab Castle', after:'Whale Spout', async play(t){
    const { page, st, jump, until, shot, said, tag, tapAt, vp } = t;
    /* wait for the crab to be off by between a and b of what's under it, and drop */
    const drop = async (a, b) => { await page.evaluate(([a, b]) => new Promise((yes, no) => { const t0 = performance.now(), stage = document.getElementById('ccStage'), go = () => { const s = window.__toyPhone.crab(), q = Math.abs(s.off)/s.tw; if (s.phase !== 'play') return yes(); if (s.load && q >= a && q <= b){ const r = stage.getBoundingClientRect(), o = { bubbles:true, cancelable:true, pointerId:7, pointerType:'touch', isPrimary:true, clientX:r.left + r.width/2, clientY:r.top + r.height*.6 }; stage.dispatchEvent(new PointerEvent('pointerdown', o)); stage.dispatchEvent(new PointerEvent('pointerup', o)); return yes(); } if (performance.now() - t0 > 20000) return no(new Error('the crab never got there: ' + JSON.stringify(s))); requestAnimationFrame(go); }; go(); }), [a, b]); await until(() => !window.__toyPhone.crab().falling); };
    const stackUp = async () => { for (let i = 0; i < 12 && (await st()).phase === 'play'; i++) await drop(0, .1); };
    let s = await st(); check(s.level === 0 && s.phase === 'play' && s.n === 3 && !s.stack.length, `${tag}: opens with three pieces to stack`);
    await until(() => window.__toyPhone.crab().hint); check(true, `${tag}: a hand shows to tap`); await shot('1-hint');
    await until(() => window.__toyPhone.crab().load && Math.abs(window.__toyPhone.crab().off) < 8); await tapAt(.5, .6); await until(() => window.__toyPhone.crab().stack.length === 1); s = await st(); check(s.stack[0].home, `${tag}: a tap drops the sand, it sticks, and a ${s.stack[0].home} moves in`);
    await drop(.72, 9); s = await st(); check(s.stack.length === 1 && s.misses === 1 && await said('Splat! Try again!'), `${tag}: off the edge it goes splat, and there is more sand`);
    await drop(0, .1); await page.waitForTimeout(500); await shot('2-stack'); await stackUp(); s = await st(); check(s.phase === 'tide' && s.flag && s.stack.length === 3, `${tag}: the flag goes on top`);
    await until(() => window.__toyPhone.crab().wave); await page.waitForTimeout(2500); await shot('3-tide'); await until(() => window.__toyPhone.crab().next); check((await st()).stack.length === 3 && await said('It stood up! Hooray!'), `${tag}: a straight castle stands the tide`); await shot('4-party');
    for (let i = 0; i < 12 && (await st()).stack.length; i++){ await tapAt(.5, Math.min(.95, (await st()).top + .03)); if (!i){ await page.waitForTimeout(180); await shot('5-knock'); } await page.waitForTimeout(420); }
    s = await st(); check(!s.stack.length && s.out === 3 && !s.flag, `${tag}: taps splash it down, and all three hop out`); await t.next(1);
    // crooked: the top goes with the first tide, the second is gentle
    await jump(1); await drop(0, .1); await drop(0, .1); await drop(.4, .47); await stackUp(); s = await st(); check(s.phase === 'tide' && s.stack.length === 4, `${tag}: a crooked piece still sticks`); await until(() => window.__toyPhone.crab().phase === 'play', null, 12000); s = await st();
    check(s.stack.length === 2 && s.tides === 1 && await said('Some fell down! Stack it up again!'), `${tag}: the tide takes it, and what was on it; the rest stands`);
    await drop(.4, .47); await stackUp(); await until(() => window.__toyPhone.crab().phase === 'party', null, 12000); check((await st()).stack.length === 4, `${tag}: the second tide takes nothing`);
    for (let lv = 2; lv < s.levels; lv++){ await jump(lv); await stackUp(); s = await st(); check(s.stack.length === s.n && s.top > .1, `${tag}: castle ${lv + 1}: ${s.n} pieces and a flag`); if (lv === s.levels - 1){ await until(() => window.__toyPhone.crab().next, null, 14000); check((await st()).stack.length === s.n, `${tag}: and it stands`); await shot('6-tall'); await t.next(s.levels); } }
    if (vp.width === 390){
      await jump(2); await drop(0, .1); await drop(0, .1); await t.turn(); s = await st(); check(s.stack.length === 2 && s.w > s.h && s.phase === 'play', `${tag}: turned, the castle is still there`); await drop(0, .1); check((await st()).stack.length === 3, `${tag}: and can be built on`); await shot('7-turned'); await t.turnBack();
      await jump(0); await page.locator('#ccStage').focus(); await until(() => window.__toyPhone.crab().load && Math.abs(window.__toyPhone.crab().off) < 8); await page.keyboard.press(' '); await until(() => window.__toyPhone.crab().stack.length === 1); check(true, `${tag}: the space bar drops too`);
    }
  } },

  lobster:{ id:'lobstersnip', k:'lb', card:'g-lobster', name:'Lobster Snip', after:'Crab Castle', async play(t){
    const { page, st, jump, until, shot, said, tag, tapAt, down, move, up, vp } = t;
    /* swipe across one rope (pick says which, from the state now), until it is snipped */
    const swipe = async q => { await down(q.x - .06, q.y + .01); await move(q.x, q.y); await move(q.x + .06, q.y - .01); await up(); };
    const snip = async pick => { const end = Date.now() + 45000; for (let i = 0; i < 12 && Date.now() < end;){ const s = await st(), q = pick(s); if (!q || !q.live){ await page.waitForTimeout(60); continue; } i++; await swipe(q); try{ await until(n => window.__toyPhone.lobster().snips > n, s.snips, 900); return; }catch(e){} } throw new Error(`${tag}: the rope would not be snipped: ${JSON.stringify(await st())}`); };
    const ready = () => until(() => { const s = window.__toyPhone.lobster(); return s.phase !== 'play' || s.ropes.some(r => r.live && typeof r.b === 'number'); });
    const solve = async () => { for (let i = 0; i < 90 && (await st()).phase === 'play'; i++){ await until(() => { const s = window.__toyPhone.lobster(); return s.phase !== 'play' || (s.best && s.best.live); }); if ((await st()).phase === 'play') await snip(s => s.phase === 'play' ? s.best : s.ropes[0]); await page.waitForTimeout(120); } };
    const hanging = s => s.babes.findIndex(b => b.st === 'hang'), mine = (s, i = hanging(s)) => s.ropes.filter(r => r.b === i && r.live).sort((a, b) => a.ax - b.ax), shellOf = (s, i = hanging(s)) => s.shells.length === 1 ? s.shells[0] : s.shells.find(h => h.c === s.babes[i].c);
    let s = await st(); check(s.level === 0 && s.phase === 'play' && s.all === 3 && s.home === 0, `${tag}: opens with three babies on ropes`);
    await until(() => window.__toyPhone.lobster().hint); check(true, `${tag}: a hand shows a swipe across a rope`); await shot('1-hint');
    await ready(); s = await st(); await tapAt(s.babes[1].x, s.babes[1].y); await page.waitForTimeout(300); s = await st(); check(s.snips === 0 && s.babes[1].st === 'hang', `${tag}: tapping a baby only makes it swing`);
    await snip(s => mine(s, 0)[0]); await page.waitForTimeout(150); await shot('2-snip'); await until(() => window.__toyPhone.lobster().home === 1); check(await said('One baby!'), `${tag}: a swipe snips the rope, and the baby drops into its shell`);
    s = await st(); { const q = mine(s, 1)[0]; await tapAt(q.x, q.y); } await until(() => window.__toyPhone.lobster().home === 2); check(true, `${tag}: a tap on a rope snips it too`);
    await solve(); await until(() => window.__toyPhone.lobster().next); check((await st()).home === 3 && await said('All the babies are home! Hooray!') && await said('Everybody dance!'), `${tag}: all home, and everybody dances`); await shot('3-party');
    { const n = (await st()).snips; await snip(s => s.ropes.find(r => r.party && r.live && r.x > .3)); check((await st()).snips > n, `${tag}: the party's streamers can be snipped`); } await t.next(1);
    await solve(); s = await st(); check(s.job === 'up' && s.babes.every(b => ['up', 'line'].includes(b.st)), `${tag}: bubbles let go go up to the boat`); await shot('4-boat');
    // two ropes: the one over the shell first is the wrong one
    await jump(2); await ready(); s = await st(); { const near = q => Math.abs(q.ax - shellOf(s).x); check(mine(s).length === 2, `${tag}: a baby on two ropes`); await snip(s => mine(s).sort((a, b) => near(a) - near(b))[0]); }
    s = await st(); check(mine(s).length === 1 && s.babes[0].st === 'hang', `${tag}: snip one, and it swings from the other`); await page.waitForTimeout(500); await shot('5-swing'); await page.waitForTimeout(700); await snip(s => mine(s)[0]);
    await until(() => window.__toyPhone.lobster().babes[0].miss === 1); check((await st()).home === 0 && await said('Oops! Try again!'), `${tag}: beside the shell it only bounces`); await until(() => window.__toyPhone.lobster().babes[0].st === 'carry'); await page.waitForTimeout(250); await shot('6-bubble'); await ready(); check(mine(await st()).length === 2, `${tag}: a bubble brings it back up to its two ropes`);
    if (vp.width === 390){ await page.waitForTimeout(500); s = await st(); const [a, b] = mine(s), n = s.snips; await down(a.x - .08, a.y); for (let i = 1; i <= 8; i++) await move(a.x - .08 + (b.x - a.x + .16)*i/8, a.y); await up(); await page.waitForTimeout(700); check((await st()).snips === n + 1, `${tag}: one swipe through both ropes snips only the first`); }
    await solve(); check((await st()).home === 2, `${tag}: the other way round it lands in the shell`);
    // after two misses the wrong rope only twangs
    if (vp.width === 375){ await jump(2); const near = (s, q) => Math.abs(q.ax - shellOf(s).x), wrong = s => mine(s).sort((a, b) => near(s, a) - near(s, b))[0]; for (let i = 1; i < 3; i++){ await ready(); await snip(wrong); await page.waitForTimeout(1100); await snip(s => mine(s)[0]); await until(n => window.__toyPhone.lobster().babes[0].miss === n, i); await until(() => window.__toyPhone.lobster().babes[0].st === 'carry'); }
      await ready(); await page.waitForTimeout(500); s = await st(); const q = wrong(s), n = s.snips; await tapAt(q.x, q.y); await page.waitForTimeout(700); check((await st()).snips === n && mine(await st()).length === 2, `${tag}: after two misses the wrong rope only twangs`); await until(() => window.__toyPhone.lobster().hint); check(true, `${tag}: and the hand shows the right one`); await solve(); }
    // under the boat: too soon misses
    // (the boat sails on while the claw is on its way, so on a slow machine it can be back over the shell: then try again)
    for (let i = 0; i < 5; i++){ await jump(3); await ready(); await until(() => { const s = window.__toyPhone.lobster(), b = s.babes[0]; return Math.abs(b.x - s.shells[0].x)*s.w > 40 && s.ropes.some(r => r.live); }); const q = mine(await st(), 0)[0]; if (q) await tapAt(q.x, q.y); const r = await until(() => { const b = window.__toyPhone.lobster().babes[0]; return b.miss === 1 ? 'miss' : b.st === 'in' ? 'in' : ''; }, null, 5000).then(h => h.jsonValue(), () => ''); if (r === 'miss') break; }
    check((await st()).babes[0].miss === 1, `${tag}: under the boat, too soon misses the shell`); await solve(); check((await st()).home === 3, `${tag}: over the shell it lands in it`);
    // two shells: the color matters
    await jump(4); await ready(); s = await st(); { const x = shellOf(s).x; await snip(s => mine(s).sort((a, b) => Math.abs(a.ax - x) - Math.abs(b.ax - x))[0]); } await page.waitForTimeout(1100); await snip(s => mine(s)[0]); await until(() => window.__toyPhone.lobster().babes[0].miss === 1); const wrong = s.shells.find(h => h.c !== s.babes[0].c).c; check(await said(`That's the ${wrong} shell! Try again!`), `${tag}: the ${wrong} shell sends the ${s.babes[0].c} baby back`);
    { await ready(); await snip(s => s.ropes.find(r => r.b === 'junk')); await until(() => window.__toyPhone.lobster().junk.st === 'lie'); check((await st()).junk.st === 'lie', `${tag}: the trumpet can be snipped down as well`); }
    await solve(); check((await st()).home === 3, `${tag}: every baby in the shell of its color`);
    for (let lv = 5; lv < s.levels; lv++){ await jump(lv); if (lv === 7){ await ready(); await page.waitForTimeout(500); await shot('7-three'); } await solve(); s = await st(); check(s.home === s.all && s.home >= 3, `${tag}: level ${lv + 1} (${s.job}): all ${s.all} are home`); }
    await until(() => window.__toyPhone.lobster().next); await t.next(s.levels);
    if (vp.width === 390){
      await jump(4); await snip(s => s.best); await until(() => { const s = window.__toyPhone.lobster(); return s.home === 1 || (s.best && s.best.live); }); if (!(await st()).home) await snip(s => s.best || s.ropes.find(r => r.b === 0)); await until(() => window.__toyPhone.lobster().home === 1); await t.turn(); await ready(); s = await st(); check(s.home === 1 && s.level === 4 && s.shells.some(h => h.n === 1), `${tag}: turned, who was home is still home`); await shot('8-turned'); await t.turnBack();
      await jump(0); await ready(); await page.locator('#lbStage').focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press(' '); await until(() => window.__toyPhone.lobster().home === 1); check(true, `${tag}: the arrow keys and the space bar work too`);
    }
  } },

  lantern:{ id:'lanternfish', k:'lf', card:'g-lantern', name:'Lantern Fish', after:'Lobster Snip', async play(t){
    const { page, st, jump, until, shot, said, tag, tapAt, down, move, up, vp } = t;
    let at = null;   // where the finger is, while it is down
    const go = async (x, y, slow) => { const s = await st(); if (!at){ at = [s.lamp.x, s.lamp.y]; await down(...at); } const [x0, y0] = at, d = Math.hypot((x - x0)*s.w, (y - y0)*s.h), n = Math.max(1, Math.ceil(d/(slow ? 1.4 : 9))); for (let i = 1; i <= n; i++){ await move(x0 + (x - x0)*i/n, y0 + (y - y0)*i/n); if (slow) await page.waitForTimeout(40); } at = [x, y]; };
    const off = async () => { if (at) await up(); at = null; }, dark = () => until(() => !window.__toyPhone.lantern().bright), thing = async i => (await st()).things.find(b => b.i === i), awake = i => until(i => window.__toyPhone.lantern().things.find(b => b.i === i).st === 'up', i);
    const solve = async () => { await dark(); for (let i = 0; i < 160; i++){ const s = await st(); if (s.phase !== 'play') break; if (s.big){ if (s.big.left.length) await go(...s.big.left[s.big.left.length >> 1]); await page.waitForTimeout(40); continue; } const b = s.things.find(b => b.i === s.want); await go(b.x, b.y, s.job === 'shy'); await until(w => { const s = window.__toyPhone.lantern(); return s.phase !== 'play' || s.want !== w; }, s.want, 6000).catch(() => {}); } await off(); const s = await st(); check(s.got === s.all && s.phase !== 'play', `${tag}: level ${s.level + 1} (${s.job}): all ${s.all} done`); };
    let s = await st(); check(s.level === 0 && s.phase === 'play' && s.all === 3 && s.got === 0 && s.dark > .9 && !s.touched, `${tag}: opens on a dark sea with three friends asleep`);
    await until(() => window.__toyPhone.lantern().hint); check(true, `${tag}: a hand shows where to slide`); await shot('1-dark'); check((await st()).got === 0, `${tag}: nobody wakes before a touch`);
    { const b = s.things.find(b => b.i === s.want); await go(b.x, b.y); await until(() => window.__toyPhone.lantern().fish.x > 0); const l = (await st()).lamp; await page.waitForTimeout(250); await shot('2-light'); await awake(b.i); const m = (await st()).lamp; check(Math.hypot(m.x - b.x, m.y - b.y) < .06 && !!l, `${tag}: the light goes where the finger goes`); check(await said(`You found a ${b.k === 'fish' ? 'clownfish' : b.k}!`), `${tag}: a friend in the light wakes up`); }
    { const b = await thing((await st()).want); await off(); for (let i = 0; i < 3 && (await thing(b.i)).st !== 'up'; i++){ await tapAt(b.x, b.y); await page.waitForTimeout(150); } await page.waitForTimeout(200); const l = (await st()).lamp; check(l.y !== 0 && (await st()).phase === 'play', `${tag}: taps move the light as well`); }
    await solve(); await until(() => window.__toyPhone.lantern().next); check(await said('Everybody is awake!') && await said('Disco time! Tap tap tap!') && (await st()).dark < .05, `${tag}: the lights come on, and it's a disco`); { const n = (await st()).taps; await tapAt(.5, .4); await until(n => window.__toyPhone.lantern().taps > n, n); check(true, `${tag}: a tap makes colored sparks`); } await shot('3-disco'); await t.next(1);
    await solve(); check(await said('All the flowers are glowing!'), `${tag}: every flower glows`); await shot('4-flowers');
    // something big: one stroke shows a part of it only
    await jump(2); s = await st(); await go(s.big.x, s.big.y); await page.waitForTimeout(300); s = await st(); check(s.big.st === 'dark' && s.big.seen > .02 && s.big.seen < .7, `${tag}: the light shows a piece of something big, and it stays to be seen (${s.big.seen.toFixed(2)})`); await shot('5-big'); await solve(); check(await said('Wow! A giant manta ray!'), `${tag}: it is a manta ray`);
    // shy eels: a quick light sends them down, a slow one doesn't
    await jump(3); s = await st(); { const b = s.things.find(b => b.i === s.want); await go(b.x, b.y, true); await until(i => { const b = window.__toyPhone.lantern().things.find(b => b.i === i); return b.st === 'up'; }, b.i); check((await st()).away === 0, `${tag}: a slow light, and the eel comes out`); await shot('6-eel');
      const e = await thing((await st()).want); for (let i = 0; i < 8 && !(await st()).away; i++){ await go(e.x + (i % 2 ? .16 : -.16), e.y); await page.waitForTimeout(90); } check((await st()).away > 0 && (await thing(e.i)).st !== 'up' && await said('Too fast! Slow down!'), `${tag}: a quick light, and it hides`); await go(e.x, e.y, true); await awake(e.i); check(true, `${tag}: a light that rests brings it out again`); } await solve();
    // by heart: a good look first
    await jump(4); s = await st(); check(s.bright && s.dark < .1, `${tag}: first there is light, to see who is where`); await shot('7-look'); await dark(); await until(() => window.__toyPhone.lantern().dark > .9); s = await st(); check(await said('Good night, lights!') && await said(`Find the ${s.name === 'fish' ? 'clownfish' : s.name}!`), `${tag}: then the dark, and somebody to find`);
    { const o = s.things.find(b => b.i !== s.want), n = o.k === 'fish' ? 'clownfish' : o.k; await go(o.x, o.y); check(await said(`That's a ${n}!`), `${tag}: somebody else says who it is`); s = await st(); check(s.got === 0 && s.away === 1, `${tag}: and the search goes on`); } await solve();
    // flowers that go to sleep again
    await jump(5); { s = await st(); const b = s.things.find(b => b.i === s.want), far = s.things.reduce((a, c) => Math.hypot(c.x - b.x, c.y - b.y) > Math.hypot(a.x - b.x, a.y - b.y) ? c : a); await go(b.x, b.y); await awake(b.i); await go(far.x, far.y); await until(i => window.__toyPhone.lantern().things.find(b => b.i === i).st === 'dark', b.i, 15000); check((await st()).away === 1, `${tag}: a flower left alone goes to sleep again`); } await solve();
    for (let lv = 6; lv < s.levels; lv++){ await jump(lv); await solve(); if (lv === 6) check(await said('Wow! A yellow submarine!'), `${tag}: the second big thing is a submarine`); }
    await until(() => window.__toyPhone.lantern().next); await t.next(s.levels);
    if (vp.width === 390){
      await jump(1); s = await st(); { const b = s.things.find(b => b.i === s.want); await go(b.x, b.y); await awake(b.i); await off(); await t.turn(); s = await st(); check(s.got === 1 && s.all === 5 && s.things.every(b => b.x > 0 && b.x < 1 && b.y > 0 && b.y < 1), `${tag}: turned, what glows still glows`); await shot('8-turned'); await t.turnBack(); }
      await jump(0); await page.locator('#lfStage').focus(); const y = (await st()).lamp.y; await page.keyboard.down('ArrowUp'); await until(y => window.__toyPhone.lantern().lamp.y < y - .15, y); await page.keyboard.up('ArrowUp'); check(true, `${tag}: the arrow keys move the light too`);
    }
  } },
  meg:{ id:'megalodon', k:'md', card:'g-meg', name:'Megalodon', after:'Lantern Fish', async play(t){
    const { page, st, jump, until, shot, said, tag, down, move, up, tapAt, vp } = t, awake = () => until(() => { const s = window.__toyPhone.meg(); return s.up && s.gape > .95; });
    /* hold a tooth and go from side to side until stop(state), or it is loose */
    const wiggle = async (i, stop = () => false) => { let s = await st(); const a = s.teeth[i]; await down(a.x, a.y); for (let n = 0; n < 40; n++){ await move(a.x + (n % 2 ? -1 : 1)*11/s.w, a.y); await page.waitForTimeout(50); const q = await st(); if (q.teeth[i].loose || q.sneeze || stop(q)) break; } s = await st(); return s; };
    const pull = async i => { for (let n = 0; n < 6; n++){ const s = await st(), a = s.teeth[i]; if (!a.loose) break; await down(a.x, a.y); for (let k = 1; k <= 7; k++) await move(a.x, a.y + (a.up ? 1 : -1)*k*3/s.h); await up(); await page.waitForTimeout(60); } };
    const wiped = async () => { for (let n = 0; n < 30; n++){ const s = await st(); if (!s.slime.length) break; await tapAt(s.slime[0].x, s.slime[0].y); await page.waitForTimeout(40); } };
    const dentist = async () => { await awake(); for (let n = 0; n < 30; n++){ const s = await st(); if (s.part !== 'mouth') break; if (s.sneeze){ await up(); await until(() => !window.__toyPhone.meg().sneeze); continue; } const a = s.teeth.find(a => a.wob && !a.out); if (!a){ await page.waitForTimeout(150); continue; } if (!a.loose){ await wiggle(a.i); await up(); } else await pull(a.i); } await until(() => window.__toyPhone.meg().part === 'time'); };
    const time = async () => { await until(() => window.__toyPhone.meg().part === 'time'); await page.waitForTimeout(700); await down(.75, .5); for (let n = 0; n < 900 && (await st()).age < 1; n++) await move(.5 + Math.cos(n*.5)*.25, .5 + Math.sin(n*.5)*.2); await up(); await until(() => window.__toyPhone.meg().part === 'dig'); };
    const dig = async () => { for (const f of (await st()).finds){ await down(f.x - f.r, f.y); for (let n = 0; n < 60 && !(await st()).finds.find(q => q.x === f.x && q.y === f.y).got; n++) await move(f.x + (n % 2 ? -1 : 1)*f.r, f.y + ((n % 12)/5.5 - 1)*f.r*(await st()).w/(await st()).h); await up(); } };
    let s = await st(); check(s.level === 0 && s.teeth.length === 9 && s.all === 1 && s.drops.length === 0 && !s.jaw.length, `${tag}: opens with nine teeth, one of them wobbly`); check(await said('This is Meg, the megalodon! Meg is so, so big!'), `${tag}: it says hello`);
    await awake(); await until(() => window.__toyPhone.meg().hint); check((await st()).drops.length === 0, `${tag}: a hand shows how, and nothing comes out by itself`); await shot('1-hint'); check(await said('Wiggle the wobbly tooth! Side to side!'), `${tag}: it says what to do`);
    s = await st(); const w = s.teeth.find(a => a.wob), solid = s.teeth[6]; await tapAt(solid.x, solid.y); await page.waitForTimeout(100); s = await st(); check(!s.teeth[6].out && s.teeth[6].wig === 0, `${tag}: a tooth that isn't wobbly stays where it is`);
    await wiggle(w.i, s => s.teeth[w.i].wig >= 2); await shot('2-wiggle'); await up(); check((await st()).teeth[w.i].wig >= 2, `${tag}: side to side makes it looser`);
    await wiggle(w.i); await up(); check((await st()).teeth[w.i].loose && await said("It's loose! Pull it out!"), `${tag}: "It's loose! Pull it out!"`);
    await pull(w.i); check((await st()).drops.length === 1 && await said('Pop! It came out!'), `${tag}: pop, it's out`); await shot('3-pop'); await until(i => { const a = window.__toyPhone.meg().teeth[i]; return !a.out && a.grown; }, w.i); check(await said('Look! A new tooth!'), `${tag}: a new one grows in its place`);
    await until(() => window.__toyPhone.meg().part === 'time'); await page.waitForTimeout(900); const age = (await st()).age; for (let n = 0; n < 4; n++){ await tapAt(.5, .5); await page.waitForTimeout(350); } check((await st()).age > age + .1, `${tag}: taps make time go by too`); await shot('4-time'); await time();
    check(await said('A hundred years!') && await said('A thousand years!') && await said('A million years!'), `${tag}: a hundred, a thousand, a million years`); s = await st(); check(s.finds.length === 1 && !s.finds[0].got, `${tag}: and the tooth is under the sand of a beach`);
    await dig(); check((await st()).finds[0].got && await said("A megalodon tooth! It's bigger than a hand!"), `${tag}: brushed free, it is a fossil`); await shot('5-dig');
    await until(() => window.__toyPhone.meg().phase === 'party'); check((await st()).jaw.join() === String(w.i), `${tag}: back in its own place in the museum's jaw`); await page.waitForTimeout(300); await shot('6-museum'); await tapAt(.5, .4); check((await st()).chomp, `${tag}: a tap makes the jaw bite`); await until(() => window.__toyPhone.meg().next); await t.next(1);
    /* pulled too soon, it stays */
    await awake(); { const s = await st(), a = s.teeth.find(a => a.wob); const heard = () => page.evaluate(() => window.__toyPhone.voice().log.includes('Not yet! Wiggle it first!')); await down(a.x, a.y); for (let n = 0; n < 40 && !(await heard()); n++){ await move(a.x, a.y); await move(a.x, a.y + 24/s.h); await page.waitForTimeout(150); } await up(); check(!(await st()).drops.length && await heard(), `${tag}: pulled too soon, it only stretches`); }
    /* the sneeze, with and without a finger in the mouth */
    await jump(2); await awake(); await wiggle(6, s => s.sneeze); await until(() => window.__toyPhone.meg().slime.length > 0); await up(); check(await said('Eww, shark slime! Wipe it off!'), `${tag}: a finger that stays for the sneeze gets slimed`); await shot('7-slime'); await wiped(); check(!(await st()).slime.length, `${tag}: and the slime is wiped off`);
    await jump(2); await awake(); await wiggle(6, s => s.sneeze); await up(); await until(() => window.__toyPhone.meg().sneeze === 'choo'); check(!(await st()).slime.length && await said('Phew! That was close!'), `${tag}: fingers out in time: "Phew!"`);
    for (const lv of vp.width === 390 ? [1, 4, 7] : vp.width === 844 ? [3, 5] : [2, 6]){
      await jump(lv); s = await st(); if (s.hide) check(s.teeth.every(a => !a.wob || !a.found), `${tag}: level ${lv + 1}: nothing shows which tooth is wobbly`); await dentist(); const n = (await st()).drops.length; await time(); await dig(); await until(() => window.__toyPhone.meg().phase === 'party'); s = await st();
      check(n === s.all && s.finds.every(f => f.got || f.k !== 'tooth') && s.drops.every(d => s.jaw.includes(d.i)), `${tag}: level ${lv + 1}: ${n} out, ${n} found again, ${n} in the jaw`); if (lv === 5) check(s.jaw.length === 9 && await said('The jaw is full! You found every tooth!'), `${tag}: after six the jaw is full`);
    }
    if (vp.width === 390){
      await jump(1); await awake(); await wiggle(1); await up(); await pull(1); await until(() => window.__toyPhone.meg().drops.some(d => d.st === 'lie')); await t.turn(); s = await st(); check(s.drops.length === 1 && s.teeth.every(a => a.x > 0 && a.x < 1 && a.y > 0 && a.y < 1), `${tag}: turned, the tooth that came out stays out`); await shot('8-turned'); await dentist(); await time(); const k = (await st()).finds.findIndex(f => f.k === 'tooth'), f = (await st()).finds[k]; await down(f.x - f.r, f.y); for (let n = 0; n < 60 && !(await st()).finds[k].got; n++) await move(f.x + (n % 2 ? -1 : 1)*f.r, f.y + ((n % 12)/5.5 - 1)*f.r*2); await up(); await t.turnBack(); check((await st()).finds[k].got, `${tag}: and turned back, a tooth that was found stays found`);
      await jump(0); await awake(); await page.locator('#mdStage').focus(); for (let n = 0; n < 5; n++){ await page.keyboard.press(n % 2 ? 'ArrowLeft' : 'ArrowRight'); await page.waitForTimeout(60); } await page.keyboard.press('ArrowDown'); check((await st()).drops.length === 1, `${tag}: the arrow keys wiggle and pull too`);
    }
  } },
  farm:{ id:'oldmacdonald', k:'om', card:'g-farm', name:'Old MacDonald', after:'Train Tracks', async play(t){
    const { page, st, jump, until, shot, said, tag, down, move, up, tapAt, vp } = t;
    let held = false; const to = async (x, y) => { if (held) await move(x, y); else { await down(x, y); held = true; } }, off = async () => { if (held) await up(); held = false; };
    /* walk the dog round behind an animal, then push it to (X, Y) until done(state) */
    const herd = async (pick, goal, done, ms = 45000) => {
      const end = Date.now() + ms; for (;;){
        const s = await st(); if (done(s)) break; if (Date.now() > end) throw new Error(`${tag}: nobody got there: ${JSON.stringify(s)}`); const a = pick(s); if (!a){ await off(); await page.waitForTimeout(60); continue; }
        const g = goal(s), X = (g.x - a.x)*s.w, Y = (g.y - a.y)*s.h, n = Math.hypot(X, Y) || 1, D = s.reach*s.w*.6, dx = (s.dog.x - a.x)*s.w, dy = (s.dog.y - a.y)*s.h, d = Math.hypot(dx, dy) || 1;
        if ((dx*X + dy*Y)/n/d > -.2 && d < D*2){ const side = dx*Y - dy*X > 0 ? 1 : -1; await to(a.x + (Y/n*side*1.5*D - X/n*D*.3)/s.w, a.y + (-X/n*side*1.5*D - Y/n*D*.3)/s.h); } else await to(a.x - X/n*D/s.w, a.y - Y/n*D/s.h);
        await page.waitForTimeout(45);
      } await off();
    };
    const gate = s => s.gate, sell = async () => { const { turn } = await st(); await herd(s => s.herd.find(a => a.want), gate, s => s.turn > turn || s.truck === 'pay' || s.phase !== 'play'); };
    const pay = async () => { const { turn } = await st(); await until(() => window.__toyPhone.farm().truck === 'pay'); for (let i = 0; i < 60; i++){ const s = await st(); if (s.turn > turn || s.phase !== 'play' || s.truck === 'bye') break; const c = s.coins.find(c => !c.got && c.ready); if (c) await tapAt(c.x, c.y); await page.waitForTimeout(180); } const s = await st(); check(s.paid === s.count && s.count >= 2, `${tag}: ${s.count} coins, each counted`); await until(n => { const s = window.__toyPhone.farm(); return s.turn > n || s.phase !== 'play'; }, turn); };
    const day = async () => { for (let i = 0; i < 4 && (await st()).phase === 'play'; i++){ await sell(); await pay(); } };
    let s = await st(); check(s.level === 0 && s.herd.length === 1 && s.trucks === 1 && s.sold === 0, `${tag}: opens with one cow and one truck`); check(await said('Old MacDonald had a market!'), `${tag}: it says hello`);
    await until(() => window.__toyPhone.farm().truck === 'here'); await until(() => window.__toyPhone.farm().hint); check((await st()).sold === 0, `${tag}: a hand shows how, and nobody is sold by itself`); await shot('1-hint');
    check(await said('I want the one that says moo!'), `${tag}: the customer asks by sound`);
    { const a = (await st()).herd[0]; await to(a.x, Math.min(.95, a.y + .1)); await until(y => window.__toyPhone.farm().herd[0].y < y - .04, a.y); check(true, `${tag}: the cow runs from the dog`); await shot('2-run'); await off(); }
    await sell(); check(await said('In goes the cow!') && await said('Time to pay! Touch the coins!'), `${tag}: the cow is in the truck; time to pay`); await until(() => window.__toyPhone.farm().coins.every(c => c.ready)); await shot('3-pay'); await pay(); check(await said('Two!'), `${tag}: "Two!"`);
    await until(() => window.__toyPhone.farm().phase === 'soon'); check(await said('No more customers! Oh, it is so quiet now.'), `${tag}: the farm is quiet`); await until(() => window.__toyPhone.farm().singing); check(await said('Surprise! Everybody came back for the barn dance!'), `${tag}: and everybody comes back to dance`); await shot('4-dance');
    { const d = (await st()).dancers.find(d => d.k === 'cow'); await page.waitForTimeout(600); await tapAt(d.x, d.y); await until(() => window.__toyPhone.farm().dancers.find(d => d.k === 'cow').hop); check(true, `${tag}: a tap makes the cow jump`); }
    await until(() => window.__toyPhone.farm().next); await t.next(1);
    s = await st(); check(s.choir.join() === 'cow' && s.trucks === 2, `${tag}: the song has its first verse; two trucks today`); await until(() => window.__toyPhone.farm().truck === 'here');
    await herd(s => s.herd.find(a => a.k === 'sheep'), gate, s => s.misses > 0); check(await said("Oops, that's the sheep!") && (await st()).herd.find(a => a.k === 'sheep').st === 'field', `${tag}: the wrong one is sent back, and nothing is lost`);
    await jump(1); await until(() => window.__toyPhone.farm().truck === 'here'); await herd(s => s.herd.find(a => a.k === 'pig'), s => s.props[0], s => s.herd.some(a => a.dirty) || s.truck === 'pay'); { const s = await st(); if (s.truck !== 'pay'){ check(s.herd.find(a => a.k === 'pig').dirty === 1 && await said('The pig loves mud!'), `${tag}: the pig rolls in the mud`); await shot('5-mud'); } }
    for (const lv of vp.width === 390 ? [2, 3, 4] : vp.width === 844 ? [3, 5, 7] : [1, 6, 7]){
      await jump(lv); s = await st(); await until(() => window.__toyPhone.farm().truck === 'here'); if (lv > 3) check(s.ear && !s.hint, `${tag}: level ${lv + 1}: only a note in the bubble, so it has to be heard`); if (lv === 5) await shot('6-hay'); await day(); s = await st();
      check(s.phase !== 'play' && s.turn === s.trucks && s.sold >= s.trucks, `${tag}: level ${lv + 1}: ${s.sold} sold to ${s.trucks} customers`);
    }
    await jump(7); await until(() => window.__toyPhone.farm().truck === 'here'); check((await st()).choir.length === 7, `${tag}: by the last level the song has seven verses`);
    if (vp.width === 390){
      await sell(); await pay(); const n = (await st()).sold; await t.turn(); s = await st(); check(s.sold === n && s.turn === 1 && s.w > s.h && s.herd.every(a => a.st !== 'field' || (a.x > 0 && a.x < s.gate.x + .05 && a.y > 0 && a.y < 1)), `${tag}: turned, who was sold is still sold, and the rest are in the field`); await shot('7-turned'); await sell(); await pay(); await t.turnBack();
      await jump(0); await page.locator('#omStage').focus(); const y = (await st()).dog.y; await page.keyboard.down('ArrowUp'); await until(y => window.__toyPhone.farm().dog.y < y - .1, y); await page.keyboard.up('ArrowUp'); check(true, `${tag}: the arrow keys lead the dog too`);
    }
  } }
};

async function run(browser, base, hook, vp){
  const game = GAMES[hook], tag = `${game.name} ${vp.width}x${vp.height}${vp.reduce ? ' (reduce)' : ''}`;
  const context = await browser.newContext({ viewport:{ width:vp.width, height:vp.height }, hasTouch:true, isMobile:true, reducedMotion:vp.reduce ? 'reduce' : 'no-preference' });
  await context.route('**/assets/family/family.json', r => r.fulfill({ json:{ contacts:[] } }));
  await context.addInitScript(() => {
    localStorage.setItem('toyphone.settings', JSON.stringify({ incoming:false, camera:'pretend', look:'drag', tilt:'off' }));
    window.__rafCount = 0; const orig = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => orig(t => { window.__rafCount++; cb(t); });
  });
  const page = await context.newPage(), errors = [];
  page.on('pageerror', e => { if (!/due to access control checks/.test(e.message)) errors.push(e.message); });
  await page.goto(base); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
  const stage = `#${game.k}Stage`, st = () => page.evaluate(h => window.__toyPhone[h](), hook), until = (fn, arg, ms = 20000) => page.waitForFunction(fn, arg, { timeout:ms });
  const spot = async (x, y) => { const r = await page.locator(stage).boundingBox(); return [r.x + Math.min(.985, Math.max(.015, x))*r.width, r.y + Math.min(.985, Math.max(.015, y))*r.height]; };
  const touch = async sel => { const b = await page.locator(sel).first().boundingBox(); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); };
  const settled = () => page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.animationName === 'appIn').map(a => a.finished.catch(() => {}))));
  const t = { page, st, until, tag, vp, tapAt:async (x, y) => page.touchscreen.tap(...await spot(x, y)),
    jump:i => page.evaluate(([h, i]) => window.__toyPhone[h + 'Jump'](i), [hook, i]),
    down:async (x, y) => { await page.mouse.move(...await spot(x, y)); await page.mouse.down(); }, move:async (x, y) => page.mouse.move(...await spot(x, y)), up:() => page.mouse.up(),
    /* (a line waits for a loud sound to end, so give it a moment) */
    said:line => page.waitForFunction(l => window.__toyPhone.voice().log.includes(l), line, { timeout:5000 }).then(() => true, () => false),
    shot:async name => { if (SHOTS) await page.screenshot({ path:path.join(SHOTS, `${hook}-${vp.width}-${name}.png`) }); },
    next:async lv => { await touch(`#${game.k}Next`); await until(([h, lv]) => { const s = window.__toyPhone[h](); return s.level === lv && s.phase === 'play'; }, [hook, lv]); check(!(await st()).next, `${tag}: the arrow and a wave bring number ${lv + 1}`); },
    turn:async () => { await page.setViewportSize({ width:vp.height, height:vp.width }); await until(h => { const s = window.__toyPhone[h](); return s.w > s.h; }, hook); },
    turnBack:async () => { await page.setViewportSize({ width:vp.width, height:vp.height }); await until(h => { const s = window.__toyPhone[h](); return s.h > s.w; }, hook); } };

  await page.touchscreen.tap(vp.width/2, 18); await page.waitForTimeout(300);
  await touch('[data-app="games"]'); await page.locator('#gameList').waitFor({ state:'visible' }); await settled();
  const names = await page.$$eval('#gameList .gamecard', cs => cs.map(c => c.getAttribute('aria-label'))), card = `.gamecard.${game.card}`;
  check(names.indexOf(game.name) === names.indexOf(game.after) + 1, `${tag}: the card comes right after ${game.after}`);
  await page.locator(card).scrollIntoViewIfNeeded(); await page.waitForTimeout(200); await t.shot('0-card');
  await touch(card); await page.locator(stage).waitFor({ state:'visible' }); await settled();
  const boxes = await page.evaluate(([id, k]) => { const app = document.getElementById(id).getBoundingClientRect(); return [`#${id} .game-back`, `#${k}Replay`, `#${k}Hud`, `#${k}Stage`].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left >= app.left - 1 && r.right <= app.right + 1 && r.top >= app.top - 1 && r.bottom <= app.bottom + 1, r.width]; }); }, [game.id, game.k]);
  check(boxes.every(b => b[0]) && boxes[0][1] >= 54 && boxes[1][1] >= 54, `${tag}: the buttons are on the screen and big enough`);
  await game.play(t);
  const missing = await page.evaluate(() => window.__toyPhone.voiceMissing()); check(process.env.NOVOICE || !missing.length, `${tag}: every line is recorded ${JSON.stringify(missing.slice(0, 4))}`);
  await touch(`#${game.id} .game-back`); await page.waitForTimeout(500);
  const r0 = await page.evaluate(() => window.__rafCount); await page.waitForTimeout(350); const r1 = await page.evaluate(() => window.__rafCount);
  check(!(await st()).active && r1 === r0, `${tag}: leaving stops the drawing`);
  check(!(await page.evaluate(() => Object.keys(localStorage).filter(k => /puff|whale|crab|castle|lobster|lantern|mega|farm|macdonald/i.test(k)))).length, `${tag}: nothing is stored`);
  assert.deepEqual(errors, [], `${tag}: no page errors`); await context.close();
}

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const asked = process.argv.slice(2).filter(a => GAMES[a]), engine = process.argv.includes('--webkit') ? webkit : chromium, browser = await engine.launch(), base = `http://127.0.0.1:${server.address().port}/`;
  try {
    // one game at a time, its three layouts side by side (each in its own context)
    for (const hook of asked.length ? asked : Object.keys(GAMES)) await Promise.all([{ width:390, height:844 }, { width:844, height:390, reduce:true }, { width:375, height:553 }].filter(vp => !process.env.VIEW || +process.env.VIEW === vp.width).map(vp => run(browser, base, hook, vp)));
    console.log(`Sea games${asked.length ? ` (${asked.join(', ')})` : ''}, ${engine === webkit ? 'WebKit' : 'Chromium'}: all checks passed.`);
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
