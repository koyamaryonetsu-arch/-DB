// 第6部 第2章 第1幕の 場面の 音（sfx-c19a.js）※ ネタバレ注意: 台本が 使う 名前が ぜんぶ ある・音の 出ない 所でも 落ちない・器の 音の ならび
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SFX_C19A, C19A_SFX_IDS, UTSUWA19 } from '../public/js/client/sfx-c19a.js';

test('第6部 第2章 第1幕: 台本が 使う 音が ぜんぶ あり、音の 出ない 所でも 落ちない', () => {
  const WANT = ['kumu', 'kogu', 'fumu', 'nobiru', 'pon', 'pasha', 'ita', 'hiku', 'zaa', 'neiki', 'gi', 'shizuku', 'tarai', 'nabe', 'wan', 'bin'];
  assert.deepEqual([...C19A_SFX_IDS].sort(), WANT.map((k) => `c19a_${k}`).sort());
  for (const id of C19A_SFX_IDS) SFX_C19A[id]({ ctx: null, noise() {} }, () => {});
});

test('第6部 第2章 第1幕: 器は たらいが いちばん 低く、びんが いちばん 高い。4つとも ちがう 高さ', () => {
  const low = (k) => { const f = []; SFX_C19A[`c19a_${k}`]({ ctx: null, noise() {} }, (x) => f.push(x)); return Math.min(...f); };
  const got = ['tarai', 'nabe', 'wan', 'bin'].map(low);
  assert.deepEqual(got, Object.values(UTSUWA19)); assert.ok(got.every((f, i) => !i || f > got[i - 1] * 1.4));
});
