/* Lint the toy's own script: the inline <script> in index.html (padded so a report's line and column are those in
   index.html) and sw.js. The rules are in eslint.config.cjs: no duplicate keys, no unused variables, no undefined names.
   Run: npm run lint */
const fs = require('node:fs'), path = require('node:path');
const { ESLint } = require('eslint');
const root = path.resolve(__dirname, '..');

(async () => {
  const eslint = new ESLint({cwd:root, overrideConfigFile:path.join(root, 'eslint.config.cjs')});
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), results = [];
  const re = /<script>([^]*?)<\/script>/g;
  let scripts = 0;
  for (let m; (m = re.exec(html)); scripts++){
    const before = html.slice(0, m.index + '<script>'.length);
    const pad = '\n'.repeat(before.split('\n').length - 1) + ' '.repeat(before.length - before.lastIndexOf('\n') - 1);
    for (const r of await eslint.lintText(pad + m[1], {filePath:path.join(root, `index.html.script${scripts}.js`)})) results.push(['index.html', r]);
  }
  if (!scripts) throw new Error('no inline <script> found in index.html');
  for (const r of await eslint.lintFiles(['sw.js'])) results.push(['sw.js', r]);
  let problems = 0;
  for (const [name, r] of results) for (const m of r.messages){
    problems++; console.log(`${name}:${m.line}:${m.column}  ${m.ruleId || 'parse'}  ${m.message}`);
  }
  console.log(problems ? `${problems} problem${problems === 1 ? '' : 's'}` : `lint: index.html's script and sw.js are clean`);
  process.exitCode = problems ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
