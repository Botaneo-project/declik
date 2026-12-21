const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '..');
const provenance = JSON.parse(fs.readFileSync(path.join(root, 'provenance.json')));
for (const [file, expected] of Object.entries(provenance.files)) {
  const content = fs.readFileSync(path.join(root, file));
  assert.equal(crypto.createHash('sha256').update(content).digest('hex'), expected.sha256,
    `${file} diffère de la version de référence`);
  if (file.endsWith('.html')) {
    const script = content.toString('utf8').match(/<script>([\s\S]*?)<\/script>/);
    assert.ok(script, 'Script applicatif introuvable');
    new Function(script[1]);
  }
}
const release=JSON.parse(fs.readFileSync(path.join(root,'dist/version.json'),'utf8'));
const page=fs.readFileSync(path.join(root,'dist/index.html'),'utf8');
assert.equal(release.build,page.match(/<meta name="declik-build" content="([a-f0-9]{64})">/)?.[1]);
assert.equal(release.sha256,provenance.files['dist/index.html'].sha256);
assert.equal(release.version,provenance.version);
console.log(`OK : intégrité de Déclik ${provenance.version}, page/manifeste cohérents et syntaxe JavaScript valide.`);
