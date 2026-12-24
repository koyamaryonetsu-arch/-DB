// 第154回 第5部 第1章 第4幕「大あごの王」の 絵: 魔物 6・長と 王（姿ちがい）・背景・台本の 小物・相棒に 乗る・フィールドの 王
//   （前は test/c15a-art.test.js の おわりに あった。タイルと 立って いる 物の たしかめは、下の「第1幕の 地面が ある 時だけ」）
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { MON_FINE, paintMon, FRAMES } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { C15D } from '../public/js/client/render/mon-fine-c15d.js';
import { C15D_BOSS } from '../public/js/client/render/mon-fine-c15d-boss.js';
import { C9A_SPECIALS } from '../public/js/client/render/c9a-npc-art.js';
import { paintC15dSpecial, C15D_SPECIALS } from '../public/js/client/render/c15d-npc-art.js';
import { paintC15Buddy } from '../public/js/client/render/c15-buddy-art.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';

const same = (a, b) => a.rgba.length === b.rgba.length && Buffer.from(a.rgba.buffer).equals(Buffer.from(b.rgba.buffer));
const has = (f) => existsSync(new URL(`../public/js/client/render/${f}`, import.meta.url));

test('魔物 6・長と 王: 動く・姿ちがいは わくが おなじで 絵が ちがう・わくの はしで 切れない・古い 絵の 代わり', () => {
  assert.equal(Object.keys(C15D).length, 6); assert.deepEqual(Object.keys(C15D_BOSS), ['c15d_pack', 'c15d_pack~call', 'c15d_pack~bow', 'c15d_king', 'c15d_king~open', 'c15d_king~bone', 'c15d_king~roar', 'c15d_king~kneel', 'c15d_king~egg']);
  for (const id of [...Object.keys(C15D), ...Object.keys(C15D_BOSS)]) {
    assert.deepEqual(MONSTER_ART[id].size, MON_FINE[id].size, id); const a = paintMon({ art: id, f: 0 }); assert.ok(!same(a, paintMon({ art: id, f: 2 })), id);
    if (id.includes('~')) { const b = id.split('~')[0]; assert.deepEqual(MON_FINE[id].size, MON_FINE[b].size); assert.ok(!same(a, paintMon({ art: b, f: 0 })), id); }
    for (let f = 0; f < FRAMES; f++) { const m = paintMon({ art: id, f }); for (let y = 0; y < m.h; y++) assert.ok(m.rgba[y * m.w * 4 + 3] < 255 && m.rgba[((y + 1) * m.w - 1) * 4 + 3] < 255, `${id} ${f} よこ`); for (let x = 0; x < m.w; x++) assert.ok(m.rgba[x * 4 + 3] < 255, `${id} ${f} 上`); }
  }
});
test('タイル 1611〜1634 の 名前・背景 4つ（夜も）・台本の 小物・王の 卵は 相棒の 卵と ちがう', () => {
  const L = Object.entries(T).filter(([k]) => k.startsWith('C15D_')); assert.equal(L.length, 24); for (const [k, id] of L) assert.ok(TILE_INFO[id] && id >= 1611 && id <= 1660, k);
  for (const id of ['c15d_bone', 'c15d_deep', 'c15d_run', 'c15d_last']) assert.ok(battleBgSpec(id).hi === 3 && battleBgSpec(`${id}_night`).deco === id, id);
  assert.equal(C15D_SPECIALS.length, 9);
  for (const k of C15D_SPECIALS) { assert.ok(C9A_SPECIALS.includes(k), k); assert.ok(paintC15dSpecial(k, 'left', 1).done.px.some(Boolean), k); }
  assert.notEqual(paintC15dSpecial('c15d_egg_item', 'down', 0).done.px.join(), paintC15Buddy('c15_egg', 'down', 0).done.px.join());
});
test('相棒に 乗る（くら 3色）: 3つの むき・人の いち・これまでの 絵・足の うごき', async () => {
  const { FINE, paintMount, fineSeat, stateOf, hasFine } = await import('../public/js/client/render/vehicle-fine.js'), { VEHICLE_ART } = await import('../public/js/client/render/vehicle-art.js'), { VEHICLES_C15D } = await import('../public/js/shared/data/vehicles-c15d.js');
  assert.deepEqual(Object.keys(VEHICLES_C15D), ['c15_buddy_ride', 'c15_buddy_ride_ao', 'c15_buddy_ride_mi']);
  const px = (m) => Buffer.from(m.hi.rgba.buffer).toString('base64');
  for (const v of ['side', 'front', 'back']) { const R = fineSeat('c15_buddy_ride', v, stateOf(0), VEHICLE_ART.c15_buddy_ride.rider(v, 0)); assert.ok(Number.isFinite(R.x + R.y)); assert.deepEqual(VEHICLE_ART.c15_buddy_ride.size(v), FINE.c15_buddy_ride.size(v)); const L = [...Object.keys(VEHICLES_C15D), 'c15_buddy_run'].map((id) => { assert.ok(hasFine(id) && VEHICLE_ART[id], id); const m = paintMount({ id, view: v, f: 0 }); assert.ok(m.lo && m.hi, id); return px(m); }); assert.equal(new Set(L).size, 4); }
  assert.notEqual(px(paintMount({ id: 'c15_buddy_ride', view: 'side', f: 0 })), px(paintMount({ id: 'c15_buddy_ride', view: 'side', f: 3 })));
});
test('大あごの王（フィールド）: 時刻だけで 場所が きまる・足音・見つかる 所', async () => {
  const { kingNow, kingFeet, kingSteps, kingSees } = await import('../public/js/shared/c15d-king.js'), K = { path: [[40, 12], [6, 12]] };
  const a = kingNow(K, 9000), b = kingNow(K, 9000); assert.deepEqual(a, b); assert.ok(a.x > 6 && a.x < 40);
  const c = kingNow(K, 9050), wx = (d, f) => d.x + d.dir * f.dx * d.s / 16, A = kingFeet(a), C = kingFeet(c); assert.ok(a.x !== c.x && A.some((f, i) => f.down && C[i].down && Math.abs(wx(a, f) - wx(c, C[i])) < 0.01), 'ついて いる 足は すべらない');
  let n = 0; for (let t = 0; t < 12000; t += 100) n += kingSteps(K, t, t + 100).length; assert.ok(n > 3, `足音 ${n}`);
  const d = a.dir; assert.ok(kingSees(a, a.x + d * 9, a.y + 0.5)); assert.ok(!kingSees(a, a.x + d * 60, a.y));
});
// 第1幕の 地面・景色（tiles-c15a.js・c15-scenery.js・c15-dino.js）と つないだ あとの たしかめ。まだ ない 間は とばす
test('骨の 谷の 地面と 立って いる 物・フィールドの 王の 部品', { skip: !has('tiles-c15a.js') || !has('c15-scenery.js') || !has('c15-dino-parts.js') }, async () => {
  const { C15D_PAINTERS, C15D_FRAMES } = await import('../public/js/client/render/tiles-c15d.js'), { SCENE_OF } = await import('../public/js/client/render/c15-scenery.js'), { DINO_PARTS, paintDinoPart } = await import('../public/js/client/render/c15-dino-parts.js'), { Painter } = await import('../public/js/client/render/pixel.js'), { poseKing } = await import('../public/js/client/render/c15d-king.js'), { kingNow } = await import('../public/js/shared/c15d-king.js');
  const SCENE_PARTS = DINO_PARTS.scene, L = Object.entries(T).filter(([k]) => k.startsWith('C15D_'));
  for (const [k, id] of L) { assert.ok(TILE_INFO[id] && C15D_PAINTERS[id] && id >= 1611 && id <= 1660, k); for (const v of [0, 5, 10, 15]) for (let f = 0; f < (C15D_FRAMES[id] || 1); f++) for (const m of [0, 15, 17, 18, 0x55, 0xff, 68, 200]) { const p = new Painter(16, 16); C15D_PAINTERS[id](p, v, f, m); assert.ok(p.px.every((c) => /^#[0-9a-f]{6}$/.test(c)), `${k} ${v} ${m}`); } }
  for (const [k, id] of L) if (SCENE_OF[id]) for (const n of SCENE_OF[id][0]) assert.ok(SCENE_PARTS[n], k); for (const k of ['bonegate', 'ribs0', 'ribs1', 'nestback', 'nestfront', 'blamp1']) assert.ok(SCENE_PARTS[k], k);
  for (const k of Object.keys(DINO_PARTS.king)) { const m = paintDinoPart({ kind: 'king', part: k }); let n = 0; for (let y = 0; y < m.h; y++) { if (m.rgba[y * m.w * 4 + 3] > 200 || m.rgba[((y + 1) * m.w - 1) * 4 + 3] > 200) n++; } assert.equal(n, 0, `${k} が わくで 切れて いる`); }
  const d = { ...kingNow({ path: [[40, 12], [6, 12]] }, 9000), t: 9000, at: 0 }; for (const act of ['', 'roar', 'sniff', 'kneel', 'shut']) { const Q = poseKing({ ...d, act, go: act ? 0 : 1 }, 6); assert.ok(Q.length > 20 && Q.every((q) => q.part === 'dust' || DINO_PARTS.king[q.part]) && Q.flatMap((q) => q.p.flat()).every(Number.isFinite), act); }
});
