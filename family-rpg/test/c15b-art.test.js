// 第151回 第5部 第1章 第2幕の 絵（タイル・立って いる 物・地面の 1まい絵・魔物とボス・背景）
import test from 'node:test';
import assert from 'node:assert/strict';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { Painter } from '../public/js/client/render/pixel.js';
import { C15B_PAINTERS } from '../public/js/client/render/tiles-c15b.js';
import { SCENE_OF } from '../public/js/client/render/c15-scenery.js';
import { SCENE_PARTS } from '../public/js/client/render/c15-scene-parts.js';
import { SCENE_PARTS_B } from '../public/js/client/render/c15b-scene-parts.js';
import { SCENE_PARTS_D } from '../public/js/client/render/c15d-scene-parts.js';
import { paintDinoPart } from '../public/js/client/render/c15-dino-parts.js';
import { MON_FINE, paintMon } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';

test('タイル 1441〜1444: どれも 絵が あり、すける 所が ない。岩の 柱・小鳥の 木には こまかい 絵が ある', () => {
  for (const k of ['BELOW', 'RTOP', 'SPIRE', 'PERCH']) {
    const id = T[`C15B_${k}`]; assert.ok(id >= 1441 && id <= 1500 && TILE_INFO[id] && C15B_PAINTERS[id], k);
    for (let v = 0; v < 16; v++) { const p = new Painter(16, 16); C15B_PAINTERS[id](p, v, 0, 0); assert.ok(p.px.every((c) => /^#[0-9a-f]{6}$/.test(c)), `${k} ${v}`); }
  }
  assert.deepEqual(SCENE_OF[T.C15B_SPIRE][0], ['spire0', 'spire1', 'spire2']); assert.deepEqual(SCENE_OF[T.C15B_PERCH][0], ['perch']);
});
test('立って いる 物 8つ: 絵が わくから はみ出さない。第2幕の 地図の scenery は ぜんぶ 絵が ある', () => {
  assert.deepEqual(Object.keys(SCENE_PARTS_B).sort(), ['bigfeather', 'birdnest', 'daisies', 'perch', 'shroom', 'spire0', 'spire1', 'spire2']);
  for (const k of Object.keys(SCENE_PARTS_B)) {
    assert.ok(SCENE_PARTS[k] === SCENE_PARTS_B[k] && !SCENE_PARTS_D[k], `${k} の 名前が ほかの 幕と かち合わない`);
    const m = paintDinoPart({ kind: 'scene', part: k }), a = (x, y) => m.rgba[(y * m.w + x) * 4 + 3]; let n = 0; for (let i = 3; i < m.rgba.length; i += 4) n += m.rgba[i] > 0; assert.ok(n > 1500, k);
    for (let x = 0; x < m.w; x++) assert.ok(!a(x, 0) && !a(x, m.h - 1), `${k} たて`); for (let y = 0; y < m.h; y++) assert.ok(!a(0, y) && !a(m.w - 1, y), `${k} よこ`);
  }
  for (const id of ['c15b_sea', 'c15b_back', 'c15b_rock', 'c15b_nest']) for (const s of MAPS[id].scenery || []) assert.ok(SCENE_PARTS[s.k], `${id} ${s.k}`);
});
const same = (a, b) => a.w === b.w && a.h === b.h && Buffer.from(a.rgba.buffer).equals(Buffer.from(b.rgba.buffer));
test('魔物 6・オオツバサ・ドスン: わくの 大きさ・動く・はしで 切れない。姿ちがいは わくが おなじで 絵が ちがう。古い 絵の 代わりも ある', () => {
  const SIZE = { c15b_ostrich: [40, 46], c15b_lizard: [46, 30], c15b_flower: [46, 38], c15b_mole: [44, 36], c15b_seed: [38, 38], c15b_kite: [50, 36], c15b_wing: [132, 100], 'c15b_wing~dive': [132, 100], 'c15b_wing~tired': [132, 100], c15b_dosun: [140, 98], 'c15b_dosun~ball': [140, 98], 'c15b_dosun~dizzy': [140, 98], 'c15b_dosun~sleep': [140, 98] };
  assert.deepEqual(Object.keys(MON_FINE).filter((k) => k.startsWith('c15b_')).sort(), Object.keys(SIZE).sort());
  for (const [id, size] of Object.entries(SIZE)) {
    assert.deepEqual(MON_FINE[id].size, size, id); assert.deepEqual(MONSTER_ART[id].size, size, id);
    const a = paintMon({ art: id, f: 0 }); assert.ok(!same(a, paintMon({ art: id, f: 2 })), `${id} うごく`);
    if (id.includes('~')) assert.ok(!same(a, paintMon({ art: id.split('~')[0], f: 0 })), id);
    for (const f of [0, 7, 8, 10, 11]) { const m = paintMon({ art: id, f }), q = (x, y) => m.rgba[(y * m.w + x) * 4 + 3] === 255; let cut = 0; for (let x = 0; x < m.w; x++) cut += q(x, 0); for (let y = 0; y < m.h; y++) cut += q(0, y) + q(m.w - 1, y); assert.equal(cut, 0, `${id} コマ ${f}`); }
    let n = 0; MONSTER_ART[id].draw({ w: 24, h: 24, rect(x, y, w, h, c) { assert.match(c, /^#[0-9a-f]{6}$/); n++; } }, 1); assert.ok(n > 60, id);
  }
});
test('戦いの 背景 4つ（昼と 夜）', () => { for (const id of ['c15b_sea', 'c15b_rock', 'c15b_nest', 'c15b_back']) { assert.equal(battleBgSpec(id).hi, 3); assert.ok(battleBgSpec(`${id}_night`).night && battleBgSpec(`${id}_night`).deco === id); } });
