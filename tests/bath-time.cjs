/* Bath Time, with real taps:
   - it's on the Games list after Firefly Festival (before Goodnight Barn: the bath comes before bed); it opens with
     "Bath time! Let's fill the tub." and the faucet glows;
   - the faucet three times fills the tub; "Now add the bubbles!" and the bottle; three squirts, then "In you go, Bear!";
   - "Wash the <part>!" four times (ears, nose, hands, tummy or toes): a wrong part says its name and asks again, and
     after two tries the right one glows; the right one gets suds;
   - "Toy time!": the duck, the boat and the whale each play; then "Now rinse with the cup!" and two pours wash the
     suds away; "Squeaky clean! Pull the plug!" empties the tub; "Towel time!", the towel, "All clean! Bath time is
     done!", and the next friend (the panda) starts a new bath;
   - leaving mid-bath stops it (nothing asks behind the Home screen); coming back starts that bath over;
   - in every step, what can be tapped is on screen, big enough and apart; every line is recorded; no page errors.
   Portrait, landscape with Reduce Motion, and a short phone. Run in Chromium, or with --webkit. */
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
const HELLO = "Bath time! Let's fill the tub.", SOAP = 'Now add the bubbles!', PLAY = 'Toy time!', RINSE = 'Now rinse with the cup!',
  PLUG = 'Squeaky clean! Pull the plug!', TOWEL = 'Towel time!', DONE = 'All clean! Bath time is done!';
const ORDER = ['bear', 'panda', 'koala'];
const PARTS = ['ears', 'nose', 'hands', 'tummy', 'toes'];
const at = part => part === 'toes' ? '#btToes' : `#btPal .bt-zone[data-part="${part}"]`;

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
        let s = 4321; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
      });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => { if (!/assets\/voice\/\w+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
      await page.touchscreen.tap(viewport.width/2, viewport.height/2); await page.waitForTimeout(300);
      const st = () => page.evaluate(() => window.__toyPhone.bath());
      const said = () => page.evaluate(() => window.__toyPhone.voice().log.map(l => typeof l === 'string' ? l : l.text));
      const logLen = async () => (await said()).length;
      const sayWait = (line, after, timeout = 15000) => page.waitForFunction(([t, n]) => window.__toyPhone.voice().log.slice(n).some(l => (typeof l === 'string' ? l : l.text) === t), [line, after], {timeout});
      const until = (fn, arg, timeout = 15000) => page.waitForFunction(fn, arg, {timeout});
      const ready = (step, timeout) => until(s => { const b = window.__toyPhone.bath(); return b.step === s && !b.busy; }, step, timeout);
      const settled = () => page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.animationName === 'appIn' || (a.effect?.target?.closest?.('#bathtime') && a.effect.getComputedTiming().iterations !== Infinity)).map(a => a.finished.catch(() => {}))));
      const touch = async sel => { await settled(); const b = await page.locator(sel).first().boundingBox(); assert.ok(b, sel); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); await page.waitForTimeout(120); };
      const shot = async name => { if (SHOTS) await page.screenshot({path:path.join(SHOTS, `bath-${viewport.width}x${viewport.height}-${name}.png`)}); };
      // what can be tapped now (the parts while washing, the toys while playing, the faucet while filling, the plug, the tool)
      const layout = async (label, active) => {
        await settled();
        const bad = await page.evaluate(sels => {
          const box = el => el.getBoundingClientRect(), out = [];
          const parts = [...document.querySelectorAll(['#bathtime .game-back', '#bathtime .lesson-replay', ...sels].join(', '))].filter(el => !el.closest('[hidden]'));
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

      // the card: after My Pet, before Splish Splash
      await page.evaluate(() => window.__toyPhone.go('games'));
      await until(() => !document.querySelector('#games').hidden);
      const names = await page.$$eval('#gameList .gamecard', cs => cs.map(c => c.getAttribute('aria-label')));
      check(names.indexOf('Bath Time') === names.indexOf('My Pet') + 1 && names.indexOf('Splish Splash') === names.indexOf('Bath Time') + 1, `${tag}: Bath Time comes after My Pet and before Splish Splash ${JSON.stringify(names)}`);
      let n = await logLen();
      await page.locator('#gameList .gamecard.g-bath').scrollIntoViewIfNeeded(); await touch('#gameList .gamecard.g-bath');
      await sayWait(HELLO, n); await ready('fill');
      check(await page.locator('#btTap').evaluate(el => el.classList.contains('bt-cue')) && ORDER.includes((await st()).friend), `${tag}: "${HELLO}", a friend's bath, and the faucet glows`);
      await layout('filling', ['#btTap']); await shot('fill');

      // fill and bubbles
      const first = (await st()).friend, Name = first[0].toUpperCase() + first.slice(1), then = ORDER[(ORDER.indexOf(first) + 1) % 3];
      await touch('#btTap'); check((await st()).flowing, `${tag}: a tap on the faucet runs the water`);
      await until(() => !window.__toyPhone.bath().flowing); const some = (await st()).level;
      check(some > .1 && some < .6, `${tag}: and it stops by itself, a bit fuller (${some.toFixed(2)})`);
      { const b = await page.locator('#btTap').boundingBox(); await page.mouse.move(b.x + b.width/2, b.y + b.height/2); await page.mouse.down(); await page.waitForTimeout(900);
        check((await st()).flowing && (await st()).level > some + .15, `${tag}: a held finger keeps it running`); await until(() => window.__toyPhone.bath().step === 'soap'); await page.mouse.up(); }
      n = await logLen(); await sayWait(SOAP, 0); await ready('soap');
      check((await st()).water === 'inset(18.0% 0px 0px 0px)' || /18(\.0)?%/.test((await st()).water), `${tag}: the faucet fills the tub (${(await st()).water}), then "${SOAP}"`);
      await layout('the bubbles', ['#btTool']);
      for (let i = 0; i < 3; i++) await touch('#btTool');
      await sayWait(`In you go, ${Name}!`, n); await ready('wash');
      let s = await st();
      check(s.bubbles === 12 && !s.tool, `${tag}: three squirts make the bubbles, the bottle goes, "In you go, ${Name}!"`);
      await sayWait(`Wash the ${s.want}!`, n);
      await layout('washing', ['#btPal .bt-zone', '#btToes']); await shot('wash');

      // a wrong part twice: its name, the ask again, then the glow
      const wrong = PARTS.find(p => p !== s.want);
      n = await logLen(); await touch(at(wrong));
      await sayWait(`That's the ${wrong}!`, n); await sayWait(`Wash the ${s.want}!`, n);
      check((await st()).suds === 0, `${tag}: a wrong part: "That's the ${wrong}!", "Wash the ${s.want}!" again, no suds`);
      await until(() => !window.__toyPhone.bath().busy);
      await touch(at(wrong)); await page.waitForTimeout(150);
      check(await page.locator(at(s.want)).first().evaluate(el => el.classList.contains('hint')), `${tag}: after two tries the ${s.want} glows`);

      // wash the four parts it asks for
      const washed = [];
      for (let i = 0; i < 4; i++){
        await until(() => { const b = window.__toyPhone.bath(); return b.step === 'wash' && !!b.want && !b.busy; });
        s = await st(); const before = s.suds; n = await logLen();
        const part = s.want, b = await page.locator(at(part)).first().boundingBox(), X = b.x + b.width/2, Y = b.y + b.height/2; washed.push(part);
        if (i % 2){ let taps = 0; while ((await st()).want === part && taps < 12){ await touch(at(part)); taps++; await page.waitForTimeout(130); } check(taps >= 3 && taps <= 7, `${tag}: ${part}: taps wash it too (${taps})`); }
        else {
          await page.mouse.move(X, Y); await page.mouse.down(); check((await st()).sponge && (await st()).want === part, `${tag}: ${part}: a finger holds the sponge, and one touch is not enough`);
          for (let k = 0; k < 60 && (await st()).want === part; k++) await page.mouse.move(X + (k % 2 ? 1 : -1)*b.width*.4, Y, {steps:4});
          await page.mouse.up(); check((await st()).want !== part && !(await st()).sponge, `${tag}: ${part}: rubbing back and forth washes it`);
        }
        await until(k => window.__toyPhone.bath().suds > k, before);
      }
      check(new Set(washed).size === 4 && washed.every(p => PARTS.includes(p)), `${tag}: four different parts asked and washed, each with suds ${JSON.stringify(washed)}`);
      await sayWait(PLAY, n); await ready('toys');
      await layout('toy time', ['#btToys .bt-toy']); await shot('toys');
      for (const t of ['duck', 'boat', 'whale']) await touch(`#btToys [data-toy="${t}"]`);
      check((await st()).played.length === 3, `${tag}: "${PLAY}": the duck, the boat and the whale all play`);
      await sayWait(RINSE, n); await ready('rinse');
      check((await st()).tool === 'cup', `${tag}: then "${RINSE}" and the cup`);
      await layout('rinsing', ['#btTool']);
      await touch('#btTool'); await page.waitForTimeout(200);
      const half = (await st()).suds;
      await touch('#btTool');
      await sayWait(PLUG, n); await ready('drain');
      check(half > 0 && (await st()).suds === 0 && (await page.locator('#btToys .bt-toy').count()) === 0, `${tag}: two pours rinse the suds away (${half} left after one), the toys float off, "${PLUG}"`);
      await layout('the plug', ['#btPlug']); await shot('plug');
      await touch('#btPlug');
      await sayWait(TOWEL, n); await ready('towel');
      check(/90(\.0)?%/.test((await st()).water) && !(await st()).plug, `${tag}: the plug empties the tub, then "${TOWEL}"`);
      await touch('#btTool');
      await sayWait(DONE, n); await until(() => window.__toyPhone.bath().tool === 'next' && !window.__toyPhone.bath().busy);
      check(await page.locator('#btPal .bt-wrap').count() === 1, `${tag}: the towel goes round the ${first}, "${DONE}", and the next friend waits`);
      await layout('done', ['#btTool']); await shot('done');
      n = await logLen(); await touch('#btTool');
      await sayWait(HELLO, n); await ready('fill');
      s = await st();
      check(s.friend === then && s.bubbles === 0 && s.suds === 0 && await page.locator('#btPal .bt-wrap').count() === 0, `${tag}: the next friend: the ${then}'s bath starts with an empty tub`);

      // leaving mid-bath: nothing asks behind the Home screen; coming back starts that bath over
      await touch('#btTap'); await touch('#btTap');
      await page.evaluate(() => window.__toyPhone.go('home'));
      n = await logLen(); await page.waitForTimeout(2500);
      check(!(await said()).slice(n).some(l => /bubbles|Wash the|In you go|cup|plug|Towel/.test(l)), `${tag}: nothing asks after leaving`);
      n = await logLen(); await page.evaluate(() => window.__toyPhone.go('bathtime'));
      await sayWait(HELLO, n); await ready('fill');
      s = await st();
      check(s.friend === ORDER[(ORDER.indexOf(then) + 1) % 3] && s.level === 0 && /90(\.0)?%/.test(s.water), `${tag}: coming back starts a bath for a different friend, with an empty tub`);

      const missing = await page.evaluate(() => window.__toyPhone.voiceMissing());
      check(!missing.some(m => /bath|bubbles|Wash the|That's the|In you go|Toy time|cup|plug|Towel|All clean/i.test(JSON.stringify(m))), `${tag}: every Bath Time line is recorded ${JSON.stringify(missing).slice(0, 300)}`);
      check(!errors.length, `${tag}: no page errors ${JSON.stringify(errors)}`);
      await context.close();
    }
  } finally {
    await browser.close(); server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
