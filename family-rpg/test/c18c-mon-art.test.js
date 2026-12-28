// 第6部 第1章 第3幕: 魔物6ぴき・灯食い・ほころびの 絵
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MON_FINE, FRAMES, paintMon } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';

const POSES = { c18c_tsugi: [], c18c_itokiri: [], c18c_yonabe: [], c18c_sakasa: [], c18c_nezu: [], c18c_nuke: [], c18c_hikui: ['tojiru', 'oriru', 'kaji', 'mayou', 'kieru', 'shiro'], c18c_hokorobi: ['half', 'shut', 'suu', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8'] };
const SAME = { c18c_hokorobi: 2 }; // half と n4・shut と n8 は おなじ 絵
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
    assert.ok(idle.size >= 4, `${art} 立つ 絵が 動く`);
  }
  assert.equal(seen.size, poses.length + 1 - (SAME[id] || 0));
});
