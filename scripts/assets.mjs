import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { PNG } from 'pngjs';
import { validateBytes } from 'gltf-validator';
import { NodeIO } from '@gltf-transform/core';
const folder = 'assets/game/';
const manifest = JSON.parse(readFileSync(folder + 'manifest.json'));
assert.deepEqual(
  manifest.map((a) => a.file).sort(),
  readdirSync(folder)
    .filter((f) => f !== 'manifest.json')
    .sort(),
);
for (const { file, author, source, license } of manifest) {
  assert(
    /^[a-z0-9-]+\.(png|glb)$/.test(file) &&
      author?.trim() &&
      source?.trim() &&
      ['MIT', 'CC0-1.0', 'CC-BY-4.0'].includes(license),
    file,
  );
  const bytes = readFileSync(folder + file);
  assert(bytes.length <= 1024 * 1024, file);
  if (file.endsWith('.png')) {
    assert(
      Math.max(bytes.readUInt32BE(16), bytes.readUInt32BE(20)) <= 1024,
      file,
    );
    PNG.sync.read(bytes);
  } else {
    const report = await validateBytes(bytes);
    assert.equal(report.issues.numErrors, 0, JSON.stringify(report.issues));
    const doc = await new NodeIO().readBinary(bytes);
    const root = doc.getRoot();
    assert.equal(
      root.listTextures().length,
      0,
      'Use untextured GLB for this profile',
    );
    let triangles = 0;
    for (const node of root.listNodes())
      for (const p of node.getMesh()?.listPrimitives() ?? []) {
        assert.equal(p.getMode(), 4);
        triangles +=
          (p.getIndices() ?? p.getAttribute('POSITION')).getCount() / 3;
      }
    assert(triangles > 0 && triangles <= 10000, file);
  }
  console.log(file, bytes.length);
}
