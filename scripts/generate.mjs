import { Document, NodeIO } from '@gltf-transform/core';
import { PNG } from 'pngjs';
import { writeFileSync } from 'node:fs';
const icon = new PNG({ width: 64, height: 64 });
for (let y = 0; y < 64; y++)
  for (let x = 0; x < 64; x++) {
    if (Math.abs(x - 31.5) + Math.abs(y - 31.5) < 30)
      icon.data.set([198, 249, 122, 255], 4 * (64 * y + x));
  }
writeFileSync('assets/game/beacon.png', PNG.sync.write(icon));
const doc = new Document();
const buffer = doc.createBuffer();
const position = doc
  .createAccessor()
  .setType('VEC3')
  .setArray(
    new Float32Array([0, 1, 0, -1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, -1, 0, -1, 0]),
  )
  .setBuffer(buffer);
const indices = doc
  .createAccessor()
  .setType('SCALAR')
  .setArray(
    new Uint16Array([
      0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1, 5, 2, 1, 5, 3, 2, 5, 4, 3, 5, 1, 4,
    ]),
  )
  .setBuffer(buffer);
const mesh = doc
  .createMesh()
  .addPrimitive(
    doc
      .createPrimitive()
      .setAttribute('POSITION', position)
      .setIndices(indices),
  );
doc.createScene().addChild(doc.createNode().setMesh(mesh));
await new NodeIO().write('assets/game/beacon.glb', doc);
