const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8');
// A display:block author rule on <small> must not override the hidden attribute.
assert.match(html, /\[hidden\]\s*\{\s*display\s*:\s*none\s*!important\s*\}/);
const elements = new Map();
const context = {
  document: {documentElement:{dataset:{}},getElementById(id) {
    if (!elements.has(id)) elements.set(id, {style:{},setAttribute() {},addEventListener() {}});
    return elements.get(id);
  }},
  window: {addEventListener() {}}
};
vm.createContext(context);
vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], context);
vm.runInContext('stream = {};', context);
for (const count of [0, 2, 5, 6, 5, 0]) {
  vm.runInContext(`photos.length = ${count}; updateCount();`, context);
  assert.equal(elements.get('limit').hidden, count < 6, `Avertissement à ${count}/6`);
  assert.equal(elements.get('capture').disabled, count >= 6, `Capture à ${count}/6`);
  assert.equal(elements.get('count').textContent, `${count}/6 photos`);
}
console.log('OK : avertissement masqué à 0/6, 2/6 et 5/6, visible à 6/6, masqué après retrait.');
