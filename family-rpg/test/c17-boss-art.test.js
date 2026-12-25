// 第159回: 第5部 第3章の ボス 4体の 絵。姿の わくが おなじ・動く・はしで 切れない・古い 絵の 代わりも ある・戦いの 姿の 名前と 合う
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MON_FINE, FRAMES, paintMon } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { fineOf, monActor } from '../public/js/client/render/mon-fine-cache.js';
import { C17_POSES } from '../public/js/client/battle-c17.js';

const BOSS = { c17a_pikapikan: ['foam', 'shine', 'clean', 'sleep'], c17b_kazoeru: ['count', 'dizzy', 'calm'], c17c_tsumamia: ['hold', 'drop', 'calm'], c17d_zeroban: ['oh', 'calm'] };
for (const [id, poses] of Object.entries(BOSS)) test(`${id}: 姿の わくが おなじで 絵が ちがう・動く・はしで 切れない・古い 絵の 代わり`, () => {
  const seen = new Set(), box = JSON.stringify([MON_FINE[id].size, MON_FINE[id].pad]);
  for (const art of [id, ...poses.map((p) => `${id}~${p}`)]) {
    assert.equal(JSON.stringify([MON_FINE[art].size, MON_FINE[art].pad]), box, art); assert.deepEqual(MONSTER_ART[art].size, MON_FINE[art].size, art); assert.equal(fineOf(art)?.art, art);
    const idle = new Set();
    for (let f = 0; f < FRAMES; f++) {
      const m = paintMon({ art, f }), px = new Uint32Array(m.rgba.buffer), on = (i) => px[i] >>> 24 > 200; let h = 0, side = 0, top = 0, foot = 0;
      for (let i = 0; i < px.length; i += 7) h = (h * 31 + px[i]) >>> 0; for (let y = 0; y < m.h; y++) { if (on(y * m.w)) side++; if (on((y + 1) * m.w - 1)) side++; } for (let x = 0; x < m.w; x++) if (on(x)) top++;
      for (let y = Math.floor(m.h * 0.94); y < m.h; y++) for (let x = 0; x < m.w; x++) if (on(y * m.w + x)) foot++;
      assert.deepEqual([side, top], [0, 0], `${art} ${f} はしで 切れる`); if (!id.includes('tsuma')) assert.ok(foot > 200, `${art} ${f} 足もと`); if (f < 6) idle.add(h); if (f === 0) seen.add(h);
    }
    assert.ok(idle.size >= 4, `${art} 立つ 絵が 動く`);
  }
  assert.equal(seen.size, poses.length + 1);
});
test('戦いの 姿の 名前は ぜんぶ 絵が ある', () => {
  const kinds = { cleaner: 'c17a_pikapikan', counter: 'c17b_kazoeru', claw: 'c17c_tsumamia', zero: 'c17d_zeroban' };
  for (const [k, id] of Object.entries(kinds)) for (const p of C17_POSES[k]) assert.ok(MON_FINE[`${id}~${p}`], `${id}~${p}`);
  assert.equal(typeof monActor, 'function');
});
