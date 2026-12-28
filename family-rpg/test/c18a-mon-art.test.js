// 第173回 第6部 第1章 第1幕: 魔物6ぴき・錨鳴らし・船呑みの 絵
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MON_FINE, FRAMES, paintMon } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';

const POSES = { c18a_tako: [], c18a_fumi: [], c18a_ho: [], c18a_keel: [], c18a_zou: [], c18a_sencho: [], c18a_ikari: ['drop', 'lift', 'down'], c18a_funanomi: ['inhale', 'hold', 'spit', 'down'] };
for (const [id, poses] of Object.entries(POSES)) test(`${id}: 姿の わくが おなじ・動く・はしで 切れない・古い 絵の 代わり`, () => {
  const seen = new Set(), box = JSON.stringify([MON_FINE[id].size, MON_FINE[id].pad]);
  for (const art of [id, ...poses.map((p) => `${id}~${p}`)]) {
    assert.equal(JSON.stringify([MON_FINE[art].size, MON_FINE[art].pad]), box, art); assert.deepEqual(MONSTER_ART[art].size, MON_FINE[art].size, art); assert.equal(fineOf(art)?.art, art);
    const idle = new Set();
    for (let f = 0; f < FRAMES; f++) {
      const m = paintMon({ art, f }), px = new Uint32Array(m.rgba.buffer), on = (i) => px[i] >>> 24 > 200; let h = 0, side = 0, top = 0, foot = 0, base = 0;
      for (let i = 0; i < px.length; i += 7) h = (h * 31 + px[i]) >>> 0;
      for (let y = 0; y < m.h; y++) { if (on(y * m.w)) side++; if (on((y + 1) * m.w - 1)) side++; } for (let x = 0; x < m.w; x++) { if (on(x)) top++; if (on((m.h - 1) * m.w + x)) base++; }
      for (let y = Math.floor(m.h * 0.8); y < m.h; y++) for (let x = 0; x < m.w; x++) if (on(y * m.w + x)) foot++;
      assert.deepEqual([side, top], [0, 0], `${art} ${f} はしで 切れる`); assert.ok(base < 60, `${art} ${f} 下で 切れる ${base}`); assert.ok(foot > 200, `${art} ${f} 足もと`); if (f < 6) idle.add(h); if (f === 0) seen.add(h);
    }
    assert.ok(idle.size >= 4, `${art} 立つ 絵が 動く`);
  }
  assert.equal(seen.size, poses.length + 1);
});
