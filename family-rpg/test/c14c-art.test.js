// 第147回 C: 第4部 第3章 第3幕「四つのほしがり」の 絵（タイル・人・魔物・ほしがりの 弱った すがた・背景）
import test from 'node:test';
import assert from 'node:assert/strict';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { Painter } from '../public/js/client/render/pixel.js';
import { C14C_PAINTERS, C14C_PROPS, C14C_FRAMES, C14C_SIDES, C14C_FLOOR_H, c14cBlockSpec } from '../public/js/client/render/tiles-c14c.js';
import { blockSpec, FLOOR_H } from '../public/js/client/render/field3d.js';
import { propPainter } from '../public/js/client/render/tex3d.js';
import { MON_FINE, paintMon } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { paintSpecial } from '../public/js/client/render/chars.js';
import { C14C_SPECIALS } from '../public/js/client/render/c14c-npc-art.js';
import { C9A_SPECIALS } from '../public/js/client/render/c9a-npc-art.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';

const tiles = Object.entries(T).filter(([k]) => k.startsWith('C14C_'));
test('タイル 1141〜1200: どれも 絵が あり、すける 所が ない。たてた ものは わくに 入る', () => {
  assert.equal(tiles.length, 31);
  for (const [k, id] of tiles) {
    assert.ok(id >= 1141 && id <= 1200 && TILE_INFO[id], k);
    for (let v = 0; v < 4; v++) for (let f = 0; f < (C14C_FRAMES[id] || 1); f++) for (const m of [0, 1, 2]) { const p = new Painter(16, 16); C14C_PAINTERS[id](p, v, f, m); assert.ok(p.px.every((c) => /^#[0-9a-f]{6}$/i.test(c || '')), `${k} ${v} ${f} ${m}`); }
    if (C14C_PROPS[id]) { const p = propPainter(id); assert.ok(p.h <= (k.includes('MILL') ? 128 : 48) && p.w <= 76 && p.px.some(Boolean), k); }
    if (TILE_INFO[id].solid && ![T.C14C_W_DEEP, T.C14C_I_SKY].includes(id)) assert.ok(C14C_PROPS[id] || c14cBlockSpec(id, 0), `${k} 立体`);
    if (c14cBlockSpec(id, 1)) assert.equal(blockSpec(id, 3, 4).h, c14cBlockSpec(id, 1).h, k);
    if (C14C_FLOOR_H[id]) assert.equal(FLOOR_H[id], C14C_FLOOR_H[id], k);
  }
  for (const id of C14C_SIDES) assert.ok(!TILE_INFO[id].solid);
});
const same = (a, b) => Buffer.from(a.rgba.buffer).equals(Buffer.from(b.rgba.buffer));
test('魔物 4・ほしがり 4: 弱った すがたは ふだんと ちがい、わくは おなじ。古い 絵の 代わりも ある', () => {
  const ids = Object.keys(MON_FINE).filter((k) => k.startsWith('c14c_'));
  assert.deepEqual(ids.sort(), ['c14c_hb', 'c14c_hb~weak', 'c14c_hf', 'c14c_hf~weak', 'c14c_hl', 'c14c_hl~weak', 'c14c_hw', 'c14c_hw~weak', 'c14c_m_bread', 'c14c_m_lamp', 'c14c_m_water', 'c14c_m_wind']);
  for (const id of ids) {
    assert.deepEqual(MONSTER_ART[id].size, MON_FINE[id].size, id);
    const a = paintMon({ art: id, f: 0 }); assert.ok(!same(a, paintMon({ art: id, f: 2 })), `${id} うごく`);
    if (id.includes('~')) { const b = id.split('~')[0]; assert.deepEqual(MON_FINE[id].size, MON_FINE[b].size); assert.ok(!same(a, paintMon({ art: b, f: 0 })), id); }
    let n = 0; MONSTER_ART[id].draw({ w: 24, h: 24, rect(x, y, w, h, c) { assert.match(c, /^#[0-9a-f]{6}$/); n++; } }, 1); assert.ok(n > 60, id);
  }
});
test('人の 絵: 今の 王 4人（子どもの 顔も）・小さな 光・食卓の 小物', () => {
  for (const k of C14C_SPECIALS) assert.ok(C9A_SPECIALS.includes(k), k);
  const px = (k, d = 'down') => paintSpecial(k, d, 0).px.join();
  for (const [a, b] of [['c12c_king', 'c14c_king_water'], ['c13a_king', 'c14c_king_bread'], ['c13b_queen', 'c14c_king_lamp'], ['c13c_king', 'c14c_king_wind']]) {
    for (const d of ['down', 'left', 'right', 'up']) assert.equal(paintSpecial(b, d, 0).res, 8);
    assert.notEqual(px(b), px(`${b}_kodomo`)); assert.equal(px(`${a}_kodomo`), px(`${b}_kodomo`));
    assert.equal(paintSpecial(`${a}_face_kodomo`, 'down', 0).w, 336); assert.notEqual(px(`${b}_face`), px(`${b}_face_kodomo`));
  }
  assert.equal(new Set([1, 2, 3, 4].map((n) => px(`c14c_light_${n}`))).size, 4);
  for (const k of ['water', 'bread', 'lamp', 'wind']) assert.ok(paintSpecial(`c14c_item_${k}`, 'down', 0).px.some(Boolean));
  assert.equal(paintSpecial('c14c_light_5', 'down', 0), null);
});
test('戦いの 背景 4つ（昼と 夜）', () => { for (const id of ['c14c_water', 'c14c_bread', 'c14c_lamp', 'c14c_wind']) { assert.equal(battleBgSpec(id).hi, 3); assert.ok(battleBgSpec(`${id}_night`).night && battleBgSpec(`${id}_night`).deco === id); } });
