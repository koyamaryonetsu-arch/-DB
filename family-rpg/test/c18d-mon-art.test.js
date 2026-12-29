// 第6部 第1章 第4幕: 魔物6ぴき・借り巣・息づまり・大息づまりの 絵
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MON_FINE, FRAMES, paintMon } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';

const B = ['muku', 'yurumu', 'tome', 'hodoke'], POSES = { c18d_kumo: [], c18d_eda: [], c18d_hane: [], c18d_kara: [], c18d_nenrin: [], c18d_hazure: [], c18d_karisu: ['fukai', 'asai', 'ochi', 'saru'], c18d_ikizumari: B, c18d_ooiki: [...B, 'ibiki'] };
for (const [id, poses] of Object.entries(POSES)) test(`${id}: 姿の わくが おなじ・動く・左右と 上の はしで 切れない・簡単な 絵にも 全部 入る`, () => {
  const seen = new Set(), box = JSON.stringify([MON_FINE[id].size, MON_FINE[id].pad]);
  for (const art of [id, ...poses.map((p) => `${id}~${p}`)]) {
    assert.equal(JSON.stringify([MON_FINE[art].size, MON_FINE[art].pad]), box, art); assert.deepEqual(MONSTER_ART[art].size, MON_FINE[art].size, art); assert.equal(fineOf(art)?.art, art);
    const idle = new Set();
    for (let f = 0; f < FRAMES; f++) {
      const m = paintMon({ art, f }), px = new Uint32Array(m.rgba.buffer), on = (i) => px[i] >>> 24 === 255; let h = 7, all = 0, side = 0, top = 0;
      for (let i = 0; i < px.length; i += 7) { h = (h * 31 + px[i]) >>> 0; if (on(i)) all++; }
      for (let y = 0; y < m.h; y++) { if (on(y * m.w)) side++; if (on((y + 1) * m.w - 1)) side++; } for (let x = 0; x < m.w; x++) if (on(x)) top++;
      assert.ok(m.h <= 1024, `${art} たて ${m.h}`); assert.deepEqual([side, top], [0, 0], `${art} ${f} はしで 切れる`); assert.ok(all > 400, `${art} ${f} 絵が ない`); if (f < 6) idle.add(h); if (f === 0) seen.add(h);
    }
    assert.ok(idle.size >= 3, `${art} 立つ 絵が 動く`);
    // こまかい 絵を 出さない 機械の 絵には よはくが ない。わくの 外へ 出た 枝先や くちばしは、まっすぐ 切れて 見える（c18d-mon-art.js の FIT で ちぢめて 入れる）
    for (const f of [0, 1]) { let n = 0; const out = []; MONSTER_ART[art].draw({ w: MON_FINE[art].size[0], rect: (x, y, w) => { n++; if (x < -0.006 || x + w > 1.006 || y < -0.006) out.push([x, y, w].map((v) => +v.toFixed(3))); } }, f); assert.ok(n > 300, art); assert.deepEqual(out.slice(0, 3), [], `${art} ${f} 簡単な 絵が わくの 外へ 出る`); }
  }
  assert.equal(seen.size, poses.length + 1);
});
