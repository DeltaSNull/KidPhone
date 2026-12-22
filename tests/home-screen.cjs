/* Home and the installed app's real room (R-66). On an owner's phone the toy, added to the home screen, had about 100px
   less than the phone's height (the notch and the home bar), and Home's icons ran under the status bar and off the bottom:
   every other test here gives the toy the whole screen. So, with those bars taken off the page:
   - Home's six icons and their names are whole, on the screen and clear of each other, at every phone and tablet shape;
   - when iOS lays the page out short of the screen, the toy fills the screen, also when it says so late;
   - no other screen has anything sticking out of it;
   - Photos lives inside Camera: the little picture opens it, a button goes back, and a parent's choices still hold;
   - a finger never leaves a keyboard's focus box behind.
   Run in Chromium, or with --webkit. */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium, webkit} = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => { const p = path.join(ROOT, new URL(req.url, 'http://local').pathname), f = p === ROOT + path.sep ? path.join(p, 'index.html') : p;
  if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ res.writeHead(404); return res.end(); }
  res.setHeader('content-type', f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : f.endsWith('.json') ? 'application/json' : 'application/octet-stream'); fs.createReadStream(f).pipe(res); });
const check = (ok, message) => { assert.ok(ok, message); console.log('ok  ' + message); };

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch();
  /* top, foot: the status bar and home bar (safe areas, which are 0 here). late: they come this many ms after the page. screenH: an installed app */
  const open = async (width, height, {top = 0, foot = 0, late = 0, screenH = 0, access = null} = {}) => {
    const context = await browser.newContext({viewport:{width, height}, hasTouch:true, isMobile:true});
    await context.route('**/assets/family/family.json', r => r.fulfill({json:{contacts:[]}}));
    await context.addInitScript(o => {
      localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off'}));
      if (o.access) localStorage.setItem('toyphone.access', JSON.stringify(o.access));
      if (o.screenH){
        Object.defineProperty(navigator, 'standalone', {get:() => true});
        Object.defineProperty(screen, 'width', {get:() => o.width}); Object.defineProperty(screen, 'height', {get:() => o.screenH});
      }
      const st = document.createElement('style'); st.textContent = `:root{padding-top:${o.top}px!important; padding-bottom:${o.foot}px!important}`;
      const put = () => document.head.appendChild(st);
      if (o.late) setTimeout(put, o.late);
      else new MutationObserver((m, ob) => { if (document.head){ put(); ob.disconnect(); } }).observe(document, {childList:true, subtree:true});
    }, {width, top, foot, late, screenH, access});
    const page = await context.newPage(), errors = []; page.on('pageerror', e => { if (!/due to access control checks/.test(e.message)) errors.push(e.message); });
    await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone);
    await page.touchscreen.tap(width/2, top + 18); await page.waitForTimeout(400);
    const touch = async sel => { const b = await page.locator(sel).first().boundingBox(); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); await page.waitForTimeout(500); };
    return {context, page, errors, touch, done:async () => { assert.deepEqual(errors, [], 'no page errors'); await context.close(); }};
  };
  const inTurn = async (jobs, lanes) => { let k = 0; await Promise.all(Array.from({length:lanes}, async () => { while (k < jobs.length) await jobs[k++](); })); };
  try {
    // ----- Home at every shape. [width, height, status bar, home bar]
    await inTurn([[440, 894, 62, 34], [402, 812, 62, 34], [393, 793, 59, 34], [430, 873, 59, 34], [375, 762, 50, 34], [390, 844], [390, 664], [440, 763], [375, 667], [375, 553], [320, 568], [320, 460],
      [844, 390], [932, 430, 0, 21], [750, 331, 0, 21], [667, 375], [568, 320], [768, 1024], [1024, 768]].map(([w, h, top = 0, foot = 0]) => async () => {
      const {page, done} = await open(w, h, {top, foot});
      const r = await page.evaluate(() => {
        const a = document.querySelector('#apps').getBoundingClientRect(), box = e => { const r = e.getBoundingClientRect(); return {l:r.left, t:r.top, r:r.right, b:r.bottom, w:r.width}; };
        const icons = [...document.querySelectorAll('.appicon')].map(e => { const t = box(e.querySelector('.tile')), n = box(e.querySelector('.lbl')); return {n:e.dataset.app, w:t.w, l:Math.min(t.l, n.l), t:t.t, r:Math.max(t.r, n.r), b:n.b}; });
        return {icons, out:icons.filter(i => i.l < a.left || i.r > a.right || i.t < a.top || i.b > a.bottom).map(i => i.n),
          over:icons.filter((i, k) => icons.some((j, m) => m > k && i.l < j.r && j.l < i.r && i.t < j.b && j.t < i.b)).map(i => i.n)};
      });
      const room = h - top - foot, least = h > w && room < 480 ? 56 : Math.min(w, h) < 360 || (h > w && room < 600) ? 84 : 100;
      check(r.icons.map(i => i.n).join() === 'phone,camera,music,games,school,words' && !r.out.length && !r.over.length && r.icons.every(i => i.w >= least),
        `${w}x${h}${top || foot ? ` less ${top + foot}px of bars` : ''}: six icons with their names, on the screen and apart (${Math.round(r.icons[0].w)}px) ${JSON.stringify([r.out, r.over])}`);
      await done();
    }), 4);

    // ----- the installed app, laid out a status bar short of the screen: it fills the screen, whenever the phone says how tall the bar is
    await Promise.all([0, 700].map(async late => {
      const {page, done} = await open(440, 894, {top:62, foot:34, late, screenH:956}); await page.waitForTimeout(late + 300);
      const r = await page.evaluate(() => [document.documentElement.getBoundingClientRect().height, document.querySelector('#device').getBoundingClientRect().bottom]);
      check(r[0] === 956 && r[1] === 956 - 34, `installed, laid out 62px short${late ? ', the status bar known late' : ''}: the toy goes down to the home bar ${r}`);
      if (!late){   // (behind the notch and the home bar it goes on in the case's own colors: no band)
        await page.setViewportSize({width:440, height:956}); await page.waitForTimeout(400);
        const shot = (await page.screenshot()).toString('base64'), px = await page.evaluate(async b => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'), k = i.width/440; c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
          return [10, 70, 900, 940].map(y => [...g.getImageData(Math.round(430*k), Math.round(y*k), 1, 1).data].slice(0, 3)); }, shot);
        const far = (p, q) => Math.max(...p.map((v, i) => Math.abs(v - q[i])));
        check(far(px[2], px[3]) <= 4 && far(px[0], px[1]) <= 14, `and no band of another color at the bottom or the top ${JSON.stringify(px)}`);
      }
      await done();
    }));

    // ----- every other screen in that room: nothing sticks out of it
    const names = await (async () => { const {page, done} = await open(390, 844); const n = await page.evaluate(() => [...document.querySelectorAll('#apps > .app')].map(e => e.id)); await done(); return n; })();
    check(names.length >= 40, `${names.length} screens to look at`);
    const half = Math.ceil(names.length/2);
    await Promise.all([[440, 894, 62, 34], [932, 430, 0, 21]].flatMap(([w, h, top, foot]) => [names.slice(0, half), names.slice(half)].map(async list => {
      const {page, done} = await open(w, h, {top, foot}), bad = [];
      for (const name of list){
        await page.evaluate(a => window.__toyPhone.go(a), name); await page.waitForTimeout(650);
        const look = () => page.evaluate(name => {
          const app = document.getElementById(name), a = document.querySelector('#apps').getBoundingClientRect();
          const slides = e => { for (let p = e.parentElement; p && p !== app.parentElement; p = p.parentElement){ const c = getComputedStyle(p); if (/auto|scroll/.test(c.overflowX + c.overflowY)) return true; } return false; };
          return [...app.querySelectorAll('button, [role=button]')].filter(e => {
            const r = e.getBoundingClientRect(); if (!r.width || e.closest('[hidden]') || getComputedStyle(e).visibility === 'hidden' || e.closest('.tds-balloon') || slides(e)) return false;
            return r.left < a.left - 9 || r.right > a.right + 9 || r.top < a.top - 9 || r.bottom > a.bottom + 9;   // (9: a frame's own edge and shadow)
          }).map(e => e.id || e.className || e.tagName);
        }, name);
        let out = await look(); if (out.length){ await page.waitForTimeout(2000); out = await look(); }   // (an animal may still be walking in)
        if (out.length) bad.push(name + ': ' + out.slice(0, 3));
      }
      check(!bad.length, `${w}x${h} less ${top + foot}px of bars: ${list[0]} to ${list.at(-1)}, nothing sticks out ${bad.join('; ')}`);
      await done();
    })));

    // ----- Photos inside Camera
    await Promise.all([[390, 844], [844, 390]].map(async ([w, h]) => {
      const at = `${w}x${h}`, {page, done, touch} = await open(w, h);
      check(!(await page.locator('.appicon[data-app="photos"]').count()), `${at}: Home has no icon of its own for Photos`);
      await touch('.appicon[data-app="camera"]'); await touch('#shutter'); await page.waitForTimeout(300);
      await touch('#lastShot'); check(await page.locator('#viewer').isVisible(), `${at}: the little picture beside the shutter opens the newest photo`);
      const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
      check(ring === 'none', `${at}: no keyboard focus box after a finger (${ring})`);
      await touch('#vGrid'); check(await page.locator('#toCam').isVisible() && await page.locator('#pgrid .pic').count() >= 1, `${at}: then all the pictures`);
      const apart = await page.evaluate(() => { const [a, b] = ['#toCam', '#pgrid .pic'].map(s => document.querySelector(s).getBoundingClientRect()); return a.right <= b.left || a.bottom <= b.top; });
      check(apart, `${at}: the way back covers no picture`);
      await touch('#toCam'); check(await page.locator('#camera').isVisible(), `${at}: and the camera button goes back`);
      await done();
    }));
    // a parent's choices: each of the two can be off without the other
    const all = {school:true, words:true, games:true, camera:true, photos:true, music:true, phone:true}, custom = apps => ({v:2, mode:'custom', apps:{...all, ...apps}, pin:null, pinEnabled:false});
    await Promise.all([[{camera:false}, 6], [{photos:false}, 6], [{camera:false, photos:false}, 5]].map(async ([off, n]) => {
      const {page, done, touch} = await open(390, 844, {access:custom(off)}), icon = page.locator('.appicon[data-app="camera"]'), what = Object.keys(off).join(' and ') + ' off';
      check(await page.locator('.appicon:visible').count() === n, `${what}: ${n} icons`);
      if (n === 5){ await done(); return; }
      await touch('.appicon[data-app="camera"]');
      if (off.camera === false) check(await page.locator('#photos').isVisible() && await icon.locator('.lbl').textContent() === 'Photos' && !(await page.locator('#toCam').isVisible()), `${what}: the icon is Photos, opens the pictures, and nothing there leads to the camera`);
      else check(await page.locator('#camera').isVisible() && !(await page.locator('#lastShot').isVisible()), `${what}: the camera opens, without the way to the pictures`);
      await done();
    }));
  } finally { await browser.close(); server.close(); }
  console.log('\nHOME SCREEN CHECKS PASSED');
})().catch(e => { console.error(e); process.exit(1); });
