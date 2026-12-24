// 第158回: 第5部 第2章 第4幕「燃える氷」の 絵。相棒の 5段めは 4段めと 体・足・わくが おなじ（乗り物と くらが ずれない）・ボスの 5つの 姿
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paintC15Buddy, STAGES, C15_BUDDY_SPECIALS } from '../public/js/client/render/c15-buddy-art.js';
import { BUDDY_RIDES, grownRide } from '../public/js/client/render/vehicle-fine-buddy.js';
import { paintMount, fineSeat, stateOf } from '../public/js/client/render/vehicle-fine.js';
import { VEHICLE_ART } from '../public/js/client/render/vehicle-art.js';
import { MON_FINE, paintMon } from '../public/js/client/render/mon-fine.js';

test('相棒の 5段め: わくと 体は 4段めと おなじ。ちがうのは 頭の まわりだけ', () => {
  for (const k of ['size', 'k', 'head', 'leg', 'u', 'frill']) assert.deepEqual(STAGES[5][k], STAGES[4][k], k);
  assert.ok(C15_BUDDY_SPECIALS.includes('c15_buddy_5') && C15_BUDDY_SPECIALS.includes('c15_buddy_5_roar'));
  for (const dir of ['left', 'right', 'down', 'up']) for (const w of ['', '_sit', '_roar']) {
    const a = paintC15Buddy(`c15_buddy_4${w}`, dir, 0).done, b = paintC15Buddy(`c15_buddy_5${w}`, dir, 0).done; assert.deepEqual([a.w, a.h, a.res], [b.w, b.h, b.res]);
    let n = 0, low = 0, edge = 0; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const i = y * b.w + x; if ((a.px[i] || null) !== (b.px[i] || null)) { n++; if (y > b.h * 0.84) low++; } if (b.px[i] && (y === 0 || x === 0 || x === b.w - 1)) edge++; }
    assert.ok(n > 500, `${dir}${w} 頭が かわる`); assert.equal(low, 0, `${dir}${w} 足は かわらない`); assert.equal(edge, 0, `${dir}${w} 切れない`);
  }
});
test('ヒエモエ: 5つの 姿の わくが おなじで 絵が ちがう・はしで 切れない', () => {
  const ids = ['', '~red', '~blue', '~steam', '~calm'].map((s) => `c16d_hiemoe${s}`), seen = new Set(), box = JSON.stringify([MON_FINE.c16d_hiemoe.size, MON_FINE.c16d_hiemoe.pad]);
  for (const art of ids) {
    assert.equal(JSON.stringify([MON_FINE[art].size, MON_FINE[art].pad]), box, art); const m = paintMon({ art, f: 0 }), px = new Uint32Array(m.rgba.buffer); let h = 0, top = 0;
    for (let i = 0; i < px.length; i += 7) h = (h * 31 + px[i]) >>> 0; for (let x = 0; x < m.w; x++) if (px[x] >>> 24 > 127) top++; assert.equal(top, 0, `${art} 上で 切れる`); seen.add(h);
  }
  assert.equal(seen.size, 5);
});
test('乗った 時の 絵の 5段め: 頭だけ ちがい、くら・足・乗る 人の 場所は おなじ。5段めの 時だけ 切りかわる', () => {
  for (const id of ['c15_buddy_run', 'c15_buddy_ride', 'c15_buddy_ride_ao', 'c15_buddy_ride_mi']) {
    assert.ok(BUDDY_RIDES[`${id}_5`]); assert.equal(grownRide(id, 5), `${id}_5`); for (const n of [0, 1, 4]) assert.equal(grownRide(id, n), id);
    for (const v of ['side', 'front', 'back']) assert.deepEqual(fineSeat(`${id}_5`, v, stateOf(1), VEHICLE_ART[`${id}_5`].rider(v, 0)), fineSeat(id, v, stateOf(1), VEHICLE_ART[id].rider(v, 0)));
  }
  // うしろ姿の えりが、わくの 上で 平らに 切れない（4段め・5段め とも）
  for (const id of ['c15_buddy_ride', 'c15_buddy_ride_5']) for (const v of ['side', 'front', 'back']) for (const f of [0, 1, 2, 3, 4, 5]) { const m = paintMount({ id, view: v, f }), top = Math.min(m.lo.y, m.hi.y); for (const l of [m.lo, m.hi]) if (l.y === top) { let n = 0; for (let x = 0; x < l.w; x++) if (l.rgba[x * 4 + 3] > 200) n++; assert.ok(n < 20, `${id} ${v} ${f} ${n}`); } }
  assert.equal(grownRide('horse', 5), 'horse'); assert.equal(grownRide(null, 5), null); assert.equal(grownRide('c15_buddy_run_5', 5), 'c15_buddy_run_5');
  // 画素: ちがう 所は 頭の まわりだけ（くらより うしろ・足もとは 0）
  for (const f of [0, 3]) {
    const flat = (id) => { const m = paintMount({ id, view: 'side', f }), o = new Map(); for (const l of [m.lo, m.hi]) { const px = new Uint32Array(l.rgba.buffer); for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (px[y * l.w + x]) o.set(`${l.x + x},${l.y + y}`, px[y * l.w + x]); } return [o, m.hi.x + m.hi.w, m.hi.y + m.hi.h, m.hi.x, m.hi.y]; };
    const [a, r, b, x0, y0] = flat('c15_buddy_ride'), [c, r2, b2] = flat('c15_buddy_ride_5'); assert.deepEqual([r2, b2], [r, b]); let n = 0, rear = 0, low = 0;
    for (const k of new Set([...a.keys(), ...c.keys()])) if (a.get(k) !== c.get(k)) { const [x, y] = k.split(',').map(Number); n++; if (x > x0 + (r - x0) * 0.62) rear++; if (y > y0 + (b - y0) * 0.75) low++; }
    assert.ok(n > 500, `${n}`); assert.deepEqual([rear, low], [0, 0]);
  }
});
test('森の 魔物 4ひき: 動く・はしで 切れない・古い 絵の 代わりが ボスにも ある', async () => {
  const { C16D } = await import('../public/js/client/render/mon-fine-c16d.js'), { C16D_BOSS } = await import('../public/js/client/render/mon-fine-c16d-boss.js'), { MONSTER_ART } = await import('../public/js/client/render/monsters.js'), F = await import('../public/js/client/render/mon-fine.js');
  assert.deepEqual(Object.keys(C16D), ['c16d_mouse', 'c16d_shroom', 'c16d_moleling', 'c16d_jelly']);
  for (const id of [...Object.keys(C16D), ...Object.keys(C16D_BOSS)]) assert.deepEqual(MONSTER_ART[id].size, F.MON_FINE[id].size, id);
  for (const id of Object.keys(C16D)) {
    const a = F.paintMon({ art: id, f: 0 }), b = F.paintMon({ art: id, f: 2 }); assert.ok(!Buffer.from(a.rgba.buffer).equals(Buffer.from(b.rgba.buffer)), id);
    for (let f = 0; f < F.FRAMES; f++) { const m = F.paintMon({ art: id, f }); for (let y = 0; y < m.h; y++) assert.ok(m.rgba[y * m.w * 4 + 3] < 255 && m.rgba[((y + 1) * m.w - 1) * 4 + 3] < 255, `${id} ${f} よこ`); for (let x = 0; x < m.w; x++) assert.ok(m.rgba[x * 4 + 3] < 255, `${id} ${f} 上`); }
  }
});
