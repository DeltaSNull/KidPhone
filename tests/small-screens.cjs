/* A small phone held either way (iPhone SE) and a usual one: nothing covers anything else, runs off the screen or is
   squashed. Each check is a fault this toy once had (R-62). Also: no recorded line has a word that would be spelled out. */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium, webkit} = require('playwright');
const ROOT = path.resolve(__dirname, '..'), useWebkit = process.argv.includes('--webkit');
const server = http.createServer((req, res) => { const p = path.join(ROOT, new URL(req.url, 'http://local').pathname), f = p === ROOT + path.sep ? path.join(p, 'index.html') : p;
  if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ res.writeHead(404); return res.end(); }
  res.setHeader('content-type', f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); fs.createReadStream(f).pipe(res); });

/* a word without a vowel is read letter by letter by a speech model ("S, H, H"): make_voices.py has a rule for these five */
const clips = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/voice/voice.json'), 'utf8')).clips);
const spelled = clips.map(k => k.slice(k.indexOf('|') + 1)).filter(t => /(?<![\w'’/])(?!(?:mm+|hmm+|grr+|brr+|shh*)\b)[bcdfghjklmnpqrstvwxz]{2,}\b/i.test(t));
assert.deepEqual(spelled, [], 'every recorded word can be said, not spelled');

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await (useWebkit ? webkit : chromium).launch();
  try {
    await Promise.all([[667, 375], [375, 667], [844, 390], [390, 844]].map(async ([width, height]) => {
      const at = `${width}x${height}`, context = await browser.newContext({viewport:{width, height}, hasTouch:true, isMobile:true});
      await context.addInitScript(() => localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off'})));
      const page = await context.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.__toyPhone); await page.touchscreen.tap(width/2, 20);
      const open = async app => { await page.evaluate(a => window.__toyPhone.go(a), app); await page.locator('#' + app).waitFor({state:'visible'}); await page.waitForTimeout(700);
        await page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.animationName === 'appIn').map(a => a.finished.catch(() => {})))); };   // (a busy machine may still be showing the screen's opening zoom: its boxes aren't where they'll be)
      const box = sel => page.locator(sel).first().evaluate(el => { const r = el.getBoundingClientRect(); return {l:r.left, t:r.top, r:r.right, b:r.bottom, w:r.width, h:r.height}; });
      const apart = async (a, b, what) => { const [p, q] = [await box(a), await box(b)]; assert.ok(p.r <= q.l + 1 || q.r <= p.l + 1 || p.b <= q.t + 1 || q.b <= p.t + 1, `${at}: ${what} ${JSON.stringify([p, q])}`); };
      await open('numzoo'); await apart('#numzoo .nz-frame', '#numzoo .nz-grid', 'the number buttons leave the counting boxes uncovered');
      await open('abczoo'); await apart('#abczoo .az-letters', '#abczoo .az-word', 'the letters leave the word uncovered'); await apart('#abczoo .az-show', '#abczoo .az-grid', 'the letter and picture are beside the buttons');
      await open('tracks'); const last = await box('#ctSteps .ct-step:last-child'), app = await box('#tracks'); assert.ok(last.b <= app.b + 1, `${at}: every train of the row is on the screen`);
      await open('delivery'); await apart('#adRoute', '#adWorld [data-place="tree"]', 'the stars leave the tree uncovered');
      // what is really on the screen: green all the way along the bottom, and (sideways) in the two bottom corners beside the tools
      const ad = await box('#delivery'), shot = (await page.screenshot({clip:{x:ad.l, y:ad.b - 26, width:ad.w, height:12}})).toString('base64');
      const greens = await page.evaluate(async src => { const im = new Image(); im.src = 'data:image/png;base64,' + src; await im.decode();
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
        return [.05, .2, .8, .95].map(f => { const [r, g, b] = x.getImageData(Math.round(im.width*f), im.height >> 1, 1, 1).data; return g > r + 20 && g > b + 20; }); }, shot);
      assert.deepEqual(greens, [true, true, true, true], `${at}: the grass goes down to the bottom of the screen, from side to side`);
      await open('wardrobe'); await page.locator('#wwList .ww-need').first().waitFor();
      const need = await box('#wwList .ww-need'); assert.ok(need.w >= 22 && need.h >= 22 && need.w > need.h*.5, `${at}: the clothes on the list can be seen ${JSON.stringify(need)}`);
      assert.deepEqual(errors, [], at + ': no page errors'); await context.close();
    }));
    console.log(`Small screens (${useWebkit ? 'WebKit' : 'Chromium'}): nothing covered, cut off or squashed; every recorded word can be said.`);
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
