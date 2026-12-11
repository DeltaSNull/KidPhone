/* Late family voice and real-camera saves must still belong to the action that started them. When the phone's storage
   is full, a pretend-camera picture makes room by letting the oldest go; if it still can't be kept, the narrator says
   a plain "Click!" instead of "You got a picture of...". Run in Chromium, or with --webkit. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium, webkit } = require('playwright');
const WEBKIT = process.argv.includes('--webkit');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(
  'window.__toyPhone = {',
  'window.lifecycleProbe = {Photos, PhotoDB, MAX_PHOTOS, loadClip, openSettings};\nwindow.__toyPhone = {'
);
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const file = path.join(root, url.pathname === '/' ? 'index.html' : url.pathname);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader('Content-Type', file.endsWith('.html') ? 'text/html' : 'application/octet-stream');
  if (file.endsWith('index.html')) res.end(html);
  else fs.createReadStream(file).pipe(res);
});

function familyWav(){
  const wav = Buffer.alloc(44 + 11200);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(8000, 24);
  wav.writeUInt32LE(16000, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(wav.length - 44, 40);
  for (let i = 44; i < wav.length; i += 2) wav.writeInt16LE(Math.round(Math.sin(i * .5) * 2000), i);
  return wav;
}

async function checkCall(context, origin){
  const page = await context.newPage();
  await context.route('**/assets/family/family.json', route => route.fulfill({
    json:{contacts:[{name:'Test caller', clips:['delayed-test.wav']}]}
  }));
  let release;
  const delayed = new Promise(resolve => { release = resolve; });
  await context.route('**/delayed-test.wav', async route => {
    await delayed;
    await route.fulfill({body:familyWav(), contentType:'audio/wav'});
  });
  await context.addInitScript(() => {
    window.testFamilyStarts = 0;
    const node = AudioBufferSourceNode.prototype, start = node.start;
    node.start = function(...args){
      if (Math.abs((this.buffer?.duration ?? 0) - .7) < .001) window.testFamilyStarts++;
      return start.apply(this, args);
    };
  });
  await page.goto(origin);
  await page.locator('[data-app="phone"]').tap();
  await page.getByRole('button', {name:'Call Test caller'}).tap();
  await page.waitForFunction(() => window.__toyPhone.call() === 'talking');
  await page.waitForTimeout(500);
  await page.locator('#hangupBtn').tap();
  await page.waitForFunction(() => window.__toyPhone.call() === null);
  release();
  await page.waitForFunction(async () => !!(await window.lifecycleProbe.loadClip('assets/family/delayed-test.wav')));
  const late = await page.evaluate(() => window.testFamilyStarts);

  // The same decoded file still plays on a subsequent active call.
  await page.getByRole('button', {name:'Call Test caller'}).tap();
  await page.waitForFunction(before => window.testFamilyStarts > before, late);
  assert.equal(late, 0, 'family audio that finishes loading after Hang Up stays silent');
  await page.close();
}

// A step that never settles fails with its name instead of holding the job until its time limit.
function within(ms, what, promise){
  let timer;
  const late = new Promise((resolve, reject) => { timer = setTimeout(() => reject(Error(`No answer from ${what} in ${ms / 1000} s`)), ms); });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

async function checkPhotos(context, origin){
  // Use a synthetic video stream so capture and encoding run without a real camera.
  await context.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const frame = document.createElement('canvas');
      frame.width = 320;
      frame.height = 240;
      if (!frame.captureStream) throw new DOMException('no canvas captureStream in this browser for the fake camera', 'NotSupportedError');
      const paint = frame.getContext('2d'), stream = frame.captureStream(15);
      const track = stream.getVideoTracks()[0];
      const draw = () => {
        if (track.readyState !== 'live') return;
        paint.fillStyle = '#7658A7';
        paint.fillRect(0, 0, frame.width, frame.height);
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
      return stream;
    };
  });
  const page = await context.newPage();
  await page.goto(origin);
  await page.waitForFunction(() => window.lifecycleProbe.PhotoDB.ok() && window.__toyPhone.photos() > 0)
    .catch(error => { throw Error('Photo storage did not start', {cause:error}); });
  // The live-camera captures need the fake camera above to show frames in a video. Playwright's WebKit on Linux can't
  // (like parent-controls, the live camera is then checked in Chromium); the album checks run everywhere.
  // (bounded: in WebKit a video's play() can stay pending for good, which once held this step until the job's time limit)
  const noCamera = await page.evaluate(async () => {
    const video = document.createElement('video'); let stream = null;
    const attempt = (async () => {
      stream = await navigator.mediaDevices.getUserMedia({video:true});
      video.muted = true; video.playsInline = true; video.srcObject = stream; video.play().catch(() => {});
      for (let i = 0; i < 30 && !video.videoWidth; i++) await new Promise(resolve => setTimeout(resolve, 100));
      return video.videoWidth > 0 ? '' : 'its stream shows no frames in a video';
    })();
    const late = new Promise(resolve => setTimeout(() => resolve('no answer from the fake camera in 5 s'), 5000));
    try { return await Promise.race([attempt, late]); }
    catch (error) { return `${error && error.name}: ${error && error.message}`; }
    finally { if (stream) stream.getTracks().forEach(track => track.stop()); video.srcObject = null; }
  });
  const live = !noCamera;
  if (!live) console.log(`--  live-camera captures not checked here (the fake camera can't run: ${noCamera}); Chromium checks them`);
  let afterEncode = 0;
  if (live){
    await page.locator('[data-app="camera"]').tap();
    await page.locator('[data-mode="photo"]').tap();
    await page.waitForFunction(() => document.querySelector('#camVideo').videoWidth > 0)
      .catch(async error => { throw Error('The fake camera did not start: ' + JSON.stringify(await page.evaluate(() => window.__toyPhone.cam())), {cause:error}); });

    // Capture a real frame, but pause its encoding across the parent's clear.
    await page.evaluate(() => {
      const original = HTMLCanvasElement.prototype.toBlob;
      window.restorePhotoEncoding = () => { HTMLCanvasElement.prototype.toBlob = original; };
      HTMLCanvasElement.prototype.toBlob = function(callback, ...args){
        original.call(this, blob => { window.encodedPhoto = () => callback(blob); }, ...args);
      };
    });
    await page.locator('#shutter').tap();
    await page.waitForFunction(() => window.encodedPhoto)
      .catch(error => { throw Error('The real shutter did not encode a frame', {cause:error}); });
    await page.evaluate(() => window.lifecycleProbe.openSettings());
    await page.locator('[data-settings-jump="settingsTools"]').tap();   // (Photos is under More)
    await page.locator('#clearBtn').tap();
    await page.locator('#yesClear').tap();
    await page.evaluate(() => {
      window.encodedPhoto();
      window.restorePhotoEncoding();
    });
    await page.waitForTimeout(300);
    afterEncode = await page.evaluate(() => window.__toyPhone.photos());
  }

  // The album checks below are about the toy's own bookkeeping, not the browser's database. Playwright's WebKit runs
  // each test in a private (ephemeral) session, whose database can't keep a picture file ("Error preparing Blob/File
  // data"); a real phone's can, and without that the toy falls back to browser storage. So where the database refuses
  // a file, a stand-in that keeps files in memory takes its place for this page.
  const noFiles = await within(15000, 'trying the photo database', page.evaluate(async () => {
    const {PhotoDB} = window.lifecycleProbe;
    try { await PhotoDB.put('test-probe', new Blob(['probe'])); PhotoDB.del('test-probe'); return ''; }
    catch (error) {
      const files = new Map();
      PhotoDB.put = async (id, blob) => { await new Promise(resolve => setTimeout(resolve)); files.set(id, blob); };
      return `${error && error.name}: ${error && error.message}`;
    }
  }));
  if (noFiles) console.log(`--  the browser's photo database can't keep a picture file here (${noFiles}); a stand-in keeps them in memory`);

  // Hold publication after the database accepts the blob, then clear before the write's caller resumes.
  const afterWrite = await within(20000, 'the pending-write check', page.evaluate(async () => {
    const {Photos, PhotoDB} = window.lifecycleProbe;
    Photos.clear();
    const actualPut = PhotoDB.put;
    let release, saved, failed;
    const committed = new Promise((resolve, reject) => { saved = resolve; failed = reject; });
    const pending = new Promise(resolve => { release = resolve; });
    PhotoDB.put = async (id, blob) => {
      try { await actualPut(id, blob); }
      catch (error) { failed(error); throw error; }
      saved();
      await pending;
    };
    try {
      const add = Photos.addBlob(new Blob(['test photo']), {names:[]});
      await committed;
      Photos.clear();
      release();
      await add;
      return Photos.list.length;
    } finally {
      PhotoDB.put = actualPut;
    }
  }));

  // A fresh capture after the clear can still fall back to browser storage.
  if (live){
    await page.locator('#doneBtn').tap();
    await page.evaluate(() => {
      window.lifecycleProbe.PhotoDB.put = async () => { throw Error('Test quota failure'); };
    });
    await page.locator('#shutter').tap();
    await page.waitForFunction(() => window.__toyPhone.photoInfo().some(photo => photo.real && !photo.db));
    await page.reload();
    await page.waitForFunction(() => window.__toyPhone.photoInfo().some(photo => photo.real && photo.src.startsWith('data:')));
  }

  const albums = await within(30000, 'the album-limit check', page.evaluate(async () => {
    const {Photos, PhotoDB, MAX_PHOTOS} = window.lifecycleProbe;
    Photos.clear();
    const blob = new Blob(['test photo']);
    await Promise.all(Array.from({length:MAX_PHOTOS - 1}, () => Photos.addBlob(blob, {names:[]})));
    await Promise.all([Photos.addBlob(blob, {names:[]}), Photos.addBlob(blob, {names:[]})]);
    const cap = Photos.list.length;
    const before = Photos.list.map(photo => photo.id);
    const actualPut = PhotoDB.put;
    PhotoDB.put = async () => { throw Error('Test quota failure'); };
    try { await Photos.addBlob(blob, {names:[]}); }
    catch {}
    finally { PhotoDB.put = actualPut; }
    return {cap, expected:MAX_PHOTOS, before, after:Photos.list.map(photo => photo.id)};
  }));
  assert.deepEqual({
    afterEncode, afterWrite, count:albums.cap, failedWriteKeptPhotos:albums.after.join() === albums.before.join()
  }, {
    afterEncode:0, afterWrite:0, count:albums.expected, failedWriteKeptPhotos:true
  }, (live ? 'clear beats pending captures, ' : 'clear beats a pending write, ') + 'overlapping writes respect the album limit, and a rejected write keeps existing photos');
  console.log(live ? 'ok  clear beats pending captures, overlapping writes respect the album limit, a rejected write keeps existing photos'
    : 'ok  clear beats a pending write, overlapping writes respect the album limit, a rejected write keeps existing photos');
  await page.close();
}

async function checkFullStorage(context, origin){
  await context.addInitScript(() => localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'pretend', look:'drag', tilt:'off', voice:{camera:true}})));
  const page = await context.newPage();
  await page.goto(origin);
  await page.waitForFunction(() => window.__toyPhone && window.__toyPhone.voice().loaded);
  await page.touchscreen.tap(195, 300); await page.waitForTimeout(300);
  // sixty pictures already saved, then the storage says it's full (a quota error) for every new picture file
  const fill = mode => page.evaluate(mode => {
    const {Photos, MAX_PHOTOS} = window.lifecycleProbe;
    if (window.restoreSetItem) window.restoreSetItem();
    Photos.clear();
    for (let i = 0; i < MAX_PHOTOS; i++) Photos.add('data:image/png;base64,iVBORw0KGgo=', {names:[], px:true, t:i});
    const original = Storage.prototype.setItem, stored = () => Object.keys(localStorage).filter(k => k.startsWith('toyphone.photo.')).length;
    window.restoreSetItem = () => { Storage.prototype.setItem = original; };
    Storage.prototype.setItem = function(k, v){
      // 'full': no room for a sixty-first picture file; 'stuck': no room for any picture file at all
      if (String(k).startsWith('toyphone.photo.') && (mode === 'stuck' || stored() >= MAX_PHOTOS)) throw new DOMException('full', 'QuotaExceededError');
      return original.call(this, k, v);
    };
    return {count:Photos.list.length, oldest:Photos.list.at(-1).id};
  }, mode);
  const shoot = async () => {
    const n = (await page.evaluate(() => window.__toyPhone.voice().log)).length;
    const box = await page.locator('#shutter').boundingBox(); await page.touchscreen.tap(box.x + box.width/2, box.y + box.height/2);
    await page.waitForFunction(n => window.__toyPhone.voice().log.length > n, n, {timeout:8000});
    return page.evaluate(n => ({said:window.__toyPhone.voice().log.slice(n), list:window.lifecycleProbe.Photos.list.map(p => p.id),
      stored:Object.keys(localStorage).filter(k => k.startsWith('toyphone.photo.')).map(k => k.slice(15))}), n);
  };
  await page.evaluate(() => window.__toyPhone.go('camera')); await page.waitForTimeout(800);

  let before = await fill('full'), after = await shoot();
  const newest = after.list[0];
  assert.ok(before.count === 60 && after.list.length === 60 && !after.list.includes(before.oldest) && after.stored.includes(newest) && !after.said.some(l => l === 'Click!'),
    `storage full: the oldest picture makes room and the new one is saved ${JSON.stringify({count:after.list.length, said:after.said})}`);
  console.log('ok  storage full: the oldest picture makes room, the new one is saved and celebrated');

  await page.waitForTimeout(700);   // (the shutter ignores a second tap within half a second)
  before = await fill('stuck'); after = await shoot();
  assert.ok(after.said.some(l => l === 'Click!' || /^Wow! You found the hiding \w+!$/.test(l)) && !after.said.some(l => /You got a picture/.test(l)) && !after.stored.includes(after.list[0]),
    `storage refusing every picture: no "You got a picture" ${JSON.stringify({said:after.said})}`);
  console.log('ok  storage refusing every picture: a plain "Click!", no "You got a picture"');
  await page.evaluate(() => window.restoreSetItem());
  await page.close();
}

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}/`;
  let browser;
  try {
    // (WebKit has no autoplay switch and no camera permission to grant: the fake camera above stands in for getUserMedia,
    // and every sound here follows a real tap)
    browser = WEBKIT ? await webkit.launch() : await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
    const outcomes = [];
    for (const run of [checkCall, checkPhotos, checkFullStorage]){
      const context = await browser.newContext({
        viewport:{width:390, height:844}, isMobile:true, hasTouch:true, ...(WEBKIT ? {} : {permissions:['camera']})
      });
      await context.addInitScript(webkit => {
        if (!localStorage.getItem('toyphone.settings')){
          localStorage.setItem('toyphone.settings', JSON.stringify({incoming:false, camera:'both', look:'drag', tilt:'off'}));
        }
        // WebKit's camera permission stays "prompt" (Playwright can't grant it there), so the toy would show a grown-up
        // the Getting ready card over everything; start as a phone whose camera has already worked this visit
        if (webkit) sessionStorage.setItem('toyphone.camOK', '1');
      }, WEBKIT);
      try { await run(context, origin); }
      catch (error){ outcomes.push(error); }
      finally { await context.close(); }
    }
    if (outcomes.length) throw new AggregateError(outcomes, 'Phone and Camera/Photos regressions');
    console.log(`Phone audio and Camera/Photos lifecycle checks passed (${WEBKIT ? 'webkit' : 'chromium'}).`);
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
