// 第150回 第5部 第1章 第1幕の 絵（タイル・首長の 群れ・相棒・人・魔物とボス・背景）
import test from 'node:test';
import assert from 'node:assert/strict';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { Painter } from '../public/js/client/render/pixel.js';
import { C15A_PAINTERS, C15A_FRAMES, C15A_STAND, c15aLook, c15aBlockSpec } from '../public/js/client/render/tiles-c15a.js';
import { SCENE_OF } from '../public/js/client/render/c15-scenery.js';
import { SCENE_PARTS } from '../public/js/client/render/c15-scene-parts.js';
import { herdNow, footSpots, underFoot, HERD_SPEED } from '../public/js/shared/c15-herd.js';
import { KIND, KINDS, STAGES } from '../public/js/client/render/c15-buddy-art.js';
import { C15A_SPECIALS } from '../public/js/client/render/c15a-npc-art.js';
import { C9A_SPECIALS } from '../public/js/client/render/c9a-npc-art.js';
import { paintSpecial } from '../public/js/client/render/chars.js';
import { MON_FINE, paintMon } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';
const at0 = (m) => (x, y) => (x < 0 || y < 0 || x >= m.w || y >= m.h ? -1 : m.tiles[y * m.w + x]);
// 地図は 物語の 係の 枝に ある。まだ 無い 時は 小さな 代わりで 見る
const caveOf = () => MAPS.c15a_cave_1 || { w: 12, h: 9, tiles: Array.from({ length: 108 }, (_, i) => { const x = i % 12, y = (i / 12) | 0; return x < 2 || x > 9 || y < 2 || y > 6 || (x > 4 && x < 7 && y === 4) ? T.C15A_SWALL : T.C15A_SFLOOR; }) };
const HERD = MAPS.c15a_grass?.herd || { y: 22, x0: -26, x1: 90 };

test('タイル 1301〜1360: どれも 絵が あり、すける 所が ない。立って いる 物には こまかい 絵が ある', () => {
  const L = Object.entries(T).filter(([k]) => k.startsWith('C15A_')); assert.ok(L.length >= 50);
  for (const [k, id] of L) {
    assert.ok(TILE_INFO[id] && C15A_PAINTERS[id] && id >= 1301 && id <= 1360, k);
    for (const v of [0, 5, 15]) for (let f = 0; f < (C15A_FRAMES[id] || 1); f++) for (const m of [0, 15, 64, 68, 200]) { const p = new Painter(16, 16); C15A_PAINTERS[id](p, v, f, m); assert.ok(p.px.every((c) => /^#[0-9a-f]{6}$/.test(c)), `${k} ${v} ${f} ${m}`); }
    if (SCENE_OF[id]) for (const n of SCENE_OF[id][0]) assert.ok(SCENE_PARTS[n], `${k} ${n}`);
  }
  for (const k of ['tower', 'washing', 'tentroll', 'stake']) assert.ok(SCENE_PARTS[k], k);
});
test('貝の どうくつ: かべの 上の 面・下の 面と 床は、はっきり ちがう 明るさ', () => {
  const lum = (id, v, m) => { const p = new Painter(16, 16); C15A_PAINTERS[id](p, v, 0, m); return p.px.reduce((s, c) => s + parseInt(c.slice(1, 3), 16) + parseInt(c.slice(3, 5), 16) + parseInt(c.slice(5, 7), 16), 0) / 768; };
  for (let v = 0; v < 16; v++) { const fl = lum(T.C15A_SFLOOR, v, 0), top = lum(T.C15A_SWALL, v, 128 | 64), face = lum(T.C15A_SWALL, v, 64 | 4); assert.ok(fl - face > 40 && face - top > 15, `${v} ${fl} ${face} ${top}`); }
  const m = caveOf(), at = at0(m);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (at(x, y) === T.C15A_SWALL) assert.equal(!!(c15aLook(T.C15A_SWALL, at, x, y)[1] & 4), at(x, y + 1) !== T.C15A_SWALL && at(x, y + 1) !== -1);
  assert.ok(c15aBlockSpec(T.C15A_SWALL, 0).h > 1);
});
test('首長の 群れ: 時刻だけで 場所が きまり、足は 地面に ついて いる 間 すべらない', () => {
  const herd = HERD, now = 1.7e12;
  assert.deepEqual(herdNow(herd, now), herdNow(herd, now)); assert.ok(HERD_SPEED > 0 && herdNow(herd, now).length > 0);
  for (const d of herdNow(herd, now)) for (const s of footSpots(d)) assert.ok(Number.isFinite(s.x + s.y));
  const d0 = herdNow(herd, now)[0], d1 = herdNow(herd, now + 60)[0], A = footSpots(d0), B = footSpots(d1); assert.ok(d0.x !== d1.x && A.some((a) => B.some((b) => Math.hypot(a.x - b.x, a.y - b.y) < 0.02)), '体は 進み、ついて いる 足は うごかない');
  assert.equal(!!underFoot(herd, -500, -500, now), false);
});
test('相棒（6段）・卵・葉・チズ・ドンドコ族: 絵が あって、しぐさで かわる。形は ひとことで 首長に かえられる', () => {
  assert.equal(KIND, 'trike'); assert.ok(KINDS.longneck && Object.keys(STAGES).length === 6);
  for (const k of C15A_SPECIALS) assert.ok(C9A_SPECIALS.includes(k), k);
  const pic = (k, d = 'down', f = 0) => { const p = paintSpecial(k, d, f); assert.ok(p && p.px.some(Boolean), `${k} ${d}`); return p.px.join(); };
  assert.equal(new Set([1, 2, 3, 4, 5, 6].map((s) => pic(`c15_buddy_${s}`))).size, 6);
  for (const d of ['left', 'right', 'up']) pic('c15_buddy_2', d);
  for (const k of ['c15_egg', 'c15_egg_crack', 'c15_egg_hatch', 'c15_leaf', 'c15_leaf_empty', 'c15_buddy_face']) pic(k);
  for (const k of ['c15_chizu', 'c15_dondoko_1', 'c15_dondoko_2', 'c15_dondoko_3']) { assert.notEqual(pic(k), pic(`${k}_odoroku`), k); pic(k, 'left'); pic(k, 'up'); pic(`${k}_face`); }
});
const same = (a, b) => a.w === b.w && a.h === b.h && Buffer.from(a.rgba.buffer).equals(Buffer.from(b.rgba.buffer));
test('魔物 8・大ガニ・大ヤドカリ: 動く。姿ちがいは わくが おなじで 絵が ちがう。古い 絵の 代わりも ある', () => {
  const ids = Object.keys(MON_FINE).filter((k) => k.startsWith('c15a_')); assert.equal(ids.length, 18);
  for (const id of ids) {
    assert.deepEqual(MONSTER_ART[id].size, MON_FINE[id].size, id);
    const a = paintMon({ art: id, f: 0 }); assert.ok(!same(a, paintMon({ art: id, f: 2 })), `${id} うごく`);
    if (id.includes('~')) { const b = id.split('~')[0]; assert.deepEqual(MON_FINE[id].size, MON_FINE[b].size); assert.ok(!same(a, paintMon({ art: b, f: 0 })), id); }
    let n = 0; MONSTER_ART[id].draw({ w: 24, h: 24, rect(x, y, w, h, c) { assert.match(c, /^#[0-9a-f]{6}$/); n++; } }, 1); assert.ok(n > 60, id);
  }
});
test('戦いの 背景 3つ（昼と 夜）', () => { for (const id of ['c15a_beach', 'c15a_grass', 'c15a_shell']) { assert.equal(battleBgSpec(id).hi, 3); assert.ok(battleBgSpec(`${id}_night`).night && battleBgSpec(`${id}_night`).deco === id); } });
test('第3幕 ドンドコ村: タイル 1521〜1564・立って いる 物・人・太鼓の 合図・魔物・色の こわれが ない', async () => {
  const { C15C_PAINTERS, C15C_FRAMES } = await import('../public/js/client/render/tiles-c15c.js'), { C15C_SPECIALS, C15C_SIG_BEAT } = await import('../public/js/client/render/c15c-npc-art.js'), { C15C } = await import('../public/js/client/render/mon-fine-c15c.js');
  const L = Object.entries(T).filter(([k]) => k.startsWith('C15C_')); assert.equal(L.length, 44);
  for (const [k, id] of L) { assert.ok(TILE_INFO[id] && C15C_PAINTERS[id] && id >= 1521 && id <= 1590, k); for (const v of [0, 5, 15, 21, 40]) for (let f = 0; f < (C15C_FRAMES[id] || 1); f++) for (const m of [0, 15, 17, 18, 0x55, 0xff, 68, 200]) { const p = new Painter(16, 16); C15C_PAINTERS[id](p, v, f, m); assert.ok(p.px.every((c) => /^#[0-9a-f]{6}$/.test(c)), `${k} ${v} ${f} ${m}`); } if (C15A_STAND.has(id) && k !== 'C15C_FILL') assert.ok(SCENE_OF[id], k); }
  for (const k of ['bigtree', 'fall0', 'fall3', 'ship15c']) assert.ok(SCENE_PARTS[k], k);
  for (const k of C15C_SPECIALS) assert.ok(C9A_SPECIALS.includes(k), k);
  for (const k of ['c15c_oodon', 'c15c_doko', 'c15c_master', 'c15c_cookb', 'c15c_nurse']) for (const d of ['down', 'left', 'right', 'up']) assert.ok(paintSpecial(k, d, 1).px.some(Boolean), k);
  assert.deepEqual(C15C_SIG_BEAT, { 1: 'DdD', 2: 'dD', 3: 'ddD', 4: 'DDDD', 5: 'dDd' }); assert.equal(new Set([1, 2, 3, 4, 5].map((n) => paintSpecial(`c15c_sig_${n}_say`, 'down', 0).px.join())).size, 5);
  for (const id of ['c15c_village', 'c15c_jungle', 'c15c_fall', 'c15c_cove']) assert.ok(battleBgSpec(id).hi === 3 && battleBgSpec(`${id}_night`).night && battleBgSpec(`${id}_night`).deco === id, id);
  for (const id of ['c15c_cage~open', 'c15c_cage~full']) { assert.deepEqual(MON_FINE[id].size, MON_FINE.c15c_cage.size); assert.ok(MONSTER_ART[id] && !same(paintMon({ art: id, f: 0 }), paintMon({ art: 'c15c_cage', f: 0 })), id); }
  for (const id of Object.keys(C15C)) { assert.deepEqual(MONSTER_ART[id].size, MON_FINE[id].size); assert.ok(!same(paintMon({ art: id, f: 0 }), paintMon({ art: id, f: 2 })), id); }
});
