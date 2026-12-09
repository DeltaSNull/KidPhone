/* Run one browser test file, and run it once more only if the browser engine itself crashed (R-51).
   On the CI runners WebKit sometimes crashes a page or exits partway through a long file: "page.evaluate: Target
   crashed" in navigation.cjs (2026-12-09), "Target page, context or browser has been closed" in pages.cjs (2026-11-27,
   12-03 and 12-08). Those say nothing about the toy, but each one stopped main from deploying.
     node tests/retry-crash.cjs tests/navigation.cjs --webkit
   The file runs again from the start only when it failed, its output names an engine crash, and no check had failed
   before the crash. A failed check (an AssertionError, a "FAIL" line or "check(s) failed"), any other error, or a
   second crash fails the step as before. */
const { spawn } = require('node:child_process');
const CRASH = /Target crashed|Page crashed|Target page, context or browser has been closed|Browser has been closed|browser has disconnected/i;
const FAILED = /AssertionError|check\(s\) failed|^\s*FAIL /m;
const [file, ...args] = process.argv.slice(2);
if (!file){ console.error('usage: node tests/retry-crash.cjs <test file> [arguments]'); process.exit(2); }

const run = () => new Promise(done => {
  let out = '';
  const child = spawn(process.execPath, [file, ...args], {stdio:['inherit', 'pipe', 'pipe']});
  child.stdout.on('data', d => { out += d; process.stdout.write(d); });
  child.stderr.on('data', d => { out += d; process.stderr.write(d); });
  child.on('close', code => done({code:code ?? 1, out}));
});

(async () => {
  let result = await run();
  if (result.code && CRASH.test(result.out) && !FAILED.test(result.out)){
    console.log(`\n(the browser crashed during ${file}, before any check failed; running the whole file once more)\n`);
    result = await run();
  }
  process.exit(result.code);
})();
