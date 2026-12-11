/* ESLint for the toy's own script (see tools/lint.cjs): only the rules that catch real mistakes in one big file. */
const globals = require('globals');
const rules = {
  'no-dupe-keys':'error',                 // a second key silently replaces the first (the fox picture, R-57 review)
  'no-undef':'error',
  'no-unused-vars':['error', {args:'none', caughtErrors:'none', ignoreRestSiblings:true}]
};
module.exports = [
  {files:['**/index.html.script*.js'], languageOptions:{ecmaVersion:'latest', sourceType:'script', globals:{...globals.browser}}, rules},
  {files:['sw.js'], languageOptions:{ecmaVersion:'latest', sourceType:'script', globals:{...globals.serviceworker}}, rules}
];
