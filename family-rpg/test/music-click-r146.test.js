// 第146回: 音の 出だしの「プチッ」… GainNode は はじめ 1 なので、音の 始まりの 前に 0 に して おく（music-engine.js・audio.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('音の 出だし: 0 から 始まる 音量は、作った 時から 0', () => {
  const bad = [];
  let n = 0;
  for (const f of ['music-engine.js', 'audio.js', 'music-amb.js']) readFileSync(new URL(`../public/js/client/${f}`, import.meta.url), 'utf8').split('\n').forEach((l, i, src) => {
    const m = l.match(/^\s*(\w+)\.gain\.setValueAtTime\(0, t0?\);/);
    if (!m) return;
    n++;
    if (!src[i - 1].includes(`${m[1]}.gain.value = 0;`)) bad.push(`${f}:${i + 1}`);
  });
  assert.ok(n >= 5, `${n}`);
  assert.deepEqual(bad, []);
});
