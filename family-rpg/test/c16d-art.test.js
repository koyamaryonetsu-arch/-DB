// 第158回: 第5部 第2章 第4幕「燃える氷」の 絵。相棒の 5段めは 4段めと 体・足・わくが おなじ（乗り物と くらが ずれない）・ボスの 5つの 姿
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paintC15Buddy, STAGES, C15_BUDDY_SPECIALS } from '../public/js/client/render/c15-buddy-art.js';
import { BUDDY_RIDES } from '../public/js/client/render/vehicle-fine-buddy.js';
import { MON_FINE, paintMon } from '../public/js/client/render/mon-fine.js';

test('相棒の 5段め: わくと 体は 4段めと おなじ。ちがうのは 頭の まわりだけ', () => {
  for (const k of ['size', 'k', 'head', 'leg', 'u', 'frill']) assert.deepEqual(STAGES[5][k], STAGES[4][k], k);
  assert.ok(C15_BUDDY_SPECIALS.includes('c15_buddy_5') && C15_BUDDY_SPECIALS.includes('c15_buddy_5_roar'));
  for (const dir of ['left', 'right', 'down', 'up']) for (const w of ['', '_sit', '_roar']) {
    const a = paintC15Buddy(`c15_buddy_4${w}`, dir, 0).done, b = paintC15Buddy(`c15_buddy_5${w}`, dir, 0).done; assert.deepEqual([a.w, a.h, a.res], [b.w, b.h, b.res]);
    let n = 0, low = 0, edge = 0; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const i = y * b.w + x; if ((a.px[i] || null) !== (b.px[i] || null)) { n++; if (y > b.h * 0.84) low++; } if (b.px[i] && (y === 0 || x === 0 || x === b.w - 1)) edge++; }
    assert.ok(n > 500, `${dir}${w} 頭が かわる`); assert.equal(low, 0, `${dir}${w} 足は かわらない`); assert.equal(edge, 0, `${dir}${w} 切れない`);
  }
  assert.equal(Object.keys(BUDDY_RIDES).length, 4);
});
test('ヒエモエ: 5つの 姿の わくが おなじで 絵が ちがう・はしで 切れない', () => {
  const ids = ['', '~red', '~blue', '~steam', '~calm'].map((s) => `c16d_hiemoe${s}`), seen = new Set(), box = JSON.stringify([MON_FINE.c16d_hiemoe.size, MON_FINE.c16d_hiemoe.pad]);
  for (const art of ids) {
    assert.equal(JSON.stringify([MON_FINE[art].size, MON_FINE[art].pad]), box, art); const m = paintMon({ art, f: 0 }), px = new Uint32Array(m.rgba.buffer); let h = 0, top = 0;
    for (let i = 0; i < px.length; i += 7) h = (h * 31 + px[i]) >>> 0; for (let x = 0; x < m.w; x++) if (px[x] >>> 24 > 127) top++; assert.equal(top, 0, `${art} 上で 切れる`); seen.add(h);
  }
  assert.equal(seen.size, 5);
});
