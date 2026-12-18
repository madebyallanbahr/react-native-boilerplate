import { globSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';
for (const os of ['android', 'ios']) {
  const files = globSync('build/native/_expo/static/js/' + os + '/**/*.hbc');
  const total = files.reduce((n, file) => n + statSync(file).size, 0);
  console.log(os, total, 'bytes Hermes');
  assert(
    total > 0 && total <= 3 * 1024 * 1024,
    'Review Hermes budget for ' + os,
  );
}
