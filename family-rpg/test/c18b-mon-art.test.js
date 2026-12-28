// 第6部 第1章 第2幕: 魔物6ぴき・綱切り・声集め・荷・びん・ひびき合いの 輪の 絵
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MON_FINE, FRAMES, paintMon } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';

const POSES = { c18b_kagi: [], c18b_uwagi: [], c18b_ita: [], c18b_bin: [], c18b_yado: [], c18b_tegami: [], c18b_tsuna: ['hang', 'blade', 'cut', 'dizzy', 'down'], c18b_koe: ['call', 'sing', 'crack', 'down', 'moon'], c18b_load: ['ikari', 'ishi'], c18b_vial: ['atk', 'heal', 'def'], c18b_chord: [] };
const STILL = new Set(['c18b_load', 'c18b_vial', 'c18b_chord']); // しかけの 小さい 絵: ほとんど 動かない
for (const [id, poses] of Object.entries(POSES)) test(`${id}: 姿の わくが おなじ・動く・はしで 切れない・古い 絵の 代わり`, () => {
  const seen = new Set(), box = JSON.stringify([MON_FINE[id].size, MON_FINE[id].pad]);
  for (const art of [id, ...poses.map((p) => `${id}~${p}`)]) {
    assert.equal(JSON.stringify([MON_FINE[art].size, MON_FINE[art].pad]), box, art); assert.deepEqual(MONSTER_ART[art].size, MON_FINE[art].size, art); assert.equal(fineOf(art)?.art, art);
    const idle = new Set();
    for (let f = 0; f < FRAMES; f++) {
      const m = paintMon({ art, f }); assert.ok(m.h <= 1024, `${art} たて ${m.h}: 塗る 道具は 1024ドットより 下を 塗らない（足もとが だまって 切れる）。大きさ + 上の よはくを 126まで に`); const px = new Uint32Array(m.rgba.buffer), on = (i) => px[i] >>> 24 > 200; let h = 0, side = 0, top = 0, base = 0, all = 0;
      for (let i = 0; i < px.length; i += 7) { h = (h * 31 + px[i]) >>> 0; if (on(i)) all++; }
      for (let y = 0; y < m.h; y++) { if (on(y * m.w)) side++; if (on((y + 1) * m.w - 1)) side++; } for (let x = 0; x < m.w; x++) { if (on(x)) top++; if (on((m.h - 1) * m.w + x)) base++; }
      assert.deepEqual([side, top], [0, 0], `${art} ${f} はしで 切れる`); assert.ok(base < 60, `${art} ${f} 下で 切れる ${base}`); assert.ok(all > 400, `${art} ${f} 絵が ない`); if (f < 6) idle.add(h); if (f === 0) seen.add(h);
    }
    if (!STILL.has(id)) assert.ok(idle.size >= 4, `${art} 立つ 絵が 動く`);
  }
  assert.equal(seen.size, poses.length + 1);
});
