import test from 'node:test';
import assert from 'node:assert/strict';
import { advance } from '../src/game/track.ts';
test('SIG-01 replay, erro e estado terminal', () => {
  const replay = () =>
    [2, 3, 2, 1, 3, 1].reduce(
      (log, key) => [...log, advance(log.at(-1), key)],
      [0],
    );
  assert.deepEqual(replay(), [0, 1, 0, 1, 2, 3, 3]);
  assert.deepEqual(replay(), replay());
});
