/* ESLint on index.html's inline script: duplicate object keys (one silently replaced the letter X picture), unused
   variables and names that are never defined. The script is linted where it stands, so a problem's line number is its
   line in index.html. No browser needed. */
const fs = require('node:fs');
const path = require('node:path');
const { ESLint } = require('eslint');
const globals = require('globals');

const file = path.join(__dirname, '..', 'index.html');
const lines = fs.readFileSync(file, 'utf8').split('\n');
const open = lines.findIndex(line => /^<script>\s*$/.test(line));
const close = lines.findIndex((line, i) => i > open && /^<\/script>/.test(line));
if (open < 0 || close < 0) throw Error('index.html: the inline <script> ... </script> lines were not found');
const code = lines.map((line, i) => i > open && i < close ? line : '').join('\n');   // (blank lines keep the numbering)

(async () => {
  const eslint = new ESLint({
    overrideConfigFile: true,
    overrideConfig: {
      languageOptions: {ecmaVersion: 'latest', sourceType: 'script', globals: {...globals.browser}},
      rules: {
        'no-dupe-keys': 'error',
        'no-unused-vars': ['error', {vars: 'all', args: 'none', caughtErrors: 'none'}],
        'no-undef': 'error'
      }
    }
  });
  const [result] = await eslint.lintText(code, {filePath: path.join(__dirname, 'index.inline.js')});
  for (const m of result.messages) console.error(`index.html:${m.line}:${m.column}  ${m.message}  (${m.ruleId || 'syntax'})`);
  if (result.messages.length){
    console.error(`${result.messages.length} problem(s) in index.html's script.`);
    process.exitCode = 1;
  } else console.log('index.html script: no duplicate keys, unused variables or undefined names.');
})().catch(error => { console.error(error); process.exitCode = 1; });
