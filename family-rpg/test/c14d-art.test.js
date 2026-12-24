// 第148回 C: 第4部 第3章 第4幕「わけあう日」の 絵（魔物・ボスの 姿・背景・谷の いちばん下と 夜明けの 食卓の タイル）
import test from 'node:test';
import assert from 'node:assert/strict';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { Painter } from '../public/js/client/render/pixel.js';
import { C14D_PAINTERS, C14D_PROPS, C14D_FRAMES, C14D_SIDES, c14dBlockSpec, c14dVariant } from '../public/js/client/render/tiles-c14d.js';
import { blockSpec } from '../public/js/client/render/field3d.js';
import { propPainter } from '../public/js/client/render/tex3d.js';
import { MON_FINE, paintMon } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';

const tiles = Object.entries(T).filter(([k]) => k.startsWith('C14D_'));
test('タイル 1241〜1280: どれも 絵が あり、すける 所が ない。たてた ものは わくに 入る', () => {
  assert.equal(tiles.length, 40);
  for (const [k, id] of tiles) {
    assert.ok(id >= 1241 && id <= 1280 && TILE_INFO[id], k);
    for (const v of id === T.C14D_BIGPLATE ? [0, 9, 27, 36, 63] : [0, 1, 2, 3, 7]) for (let f = 0; f < (C14D_FRAMES[id] || 1); f++) for (const m of [0, 1, 2]) { const p = new Painter(16, 16); C14D_PAINTERS[id](p, v, f, m); assert.ok(p.px.every((c) => /^#[0-9a-f]{6}$/i.test(c || '')), `${k} ${v} ${f} ${m}`); }
    if (C14D_PROPS[id]) { const p = propPainter(id); assert.ok(p.h <= 52 && p.w <= 54 && p.px.some(Boolean), `${k} ${p.w}×${p.h}`); }
    if (TILE_INFO[id].solid && id !== T.C14D_ABYSS) assert.ok(C14D_PROPS[id] || c14dBlockSpec(id, 0), `${k} 立体`);
    if (c14dBlockSpec(id, 1)) assert.equal(blockSpec(id, 3, 4).h, c14dBlockSpec(id, 1).h, k);
  }
  for (const id of C14D_SIDES) assert.equal(!!TILE_INFO[id].solid, id === T.C14DX_SIDE, `${id}`); // C14DX_SIDE は 門の 両わき（床と 同じ 絵・通れない）
  for (let x = 0; x < 20; x++) assert.notEqual(c14dVariant(T.C14D_TABLE, x, 13, 0), c14dVariant(T.C14D_TABLE, x + 1, 13, 0), 'となりと おなじ ごちそうが ならばない');
  assert.equal(new Set(Array.from({ length: 64 }, (_, i) => c14dVariant(T.C14D_BIGPLATE, 8 + (i & 7), 16 + (i >> 3), 0))).size, 64, '大皿の もようは 8×8マスで 1まい');
});
const same = (a, b) => Buffer.from(a.rgba.buffer).equals(Buffer.from(b.rgba.buffer));
test('魔物 4・ボスの 5つの 姿: わくは おなじで 絵が ちがう。わくの はしで 切れない。古い 絵の 代わりも ある', () => {
  const ids = Object.keys(MON_FINE).filter((k) => k.startsWith('c14d_'));
  assert.deepEqual(ids.sort(), ['c14d_big', 'c14d_big~calm', 'c14d_big~grow1', 'c14d_big~grow2', 'c14d_big~small', 'c14d_m_chair', 'c14d_m_mist', 'c14d_m_page', 'c14d_m_plate']);
  for (const id of ids) {
    assert.deepEqual(MONSTER_ART[id].size, MON_FINE[id].size, id);
    const a = paintMon({ art: id, f: 0 }); assert.ok(!same(a, paintMon({ art: id, f: 2 })), `${id} うごく`);
    for (const f of [0, 7, 8]) { const m = paintMon({ art: id, f }); let e = 0; for (let y = 0; y < m.h; y++) for (const x of [0, m.w - 1]) if (m.rgba[(y * m.w + x) * 4 + 3] === 255) e++; for (let x = 0; x < m.w; x++) if (m.rgba[x * 4 + 3] === 255) e++; assert.equal(e, 0, `${id} コマ ${f}`); }
    if (id.includes('~')) { assert.deepEqual(MON_FINE[id].size, MON_FINE.c14d_big.size); assert.ok(!same(a, paintMon({ art: 'c14d_big', f: 0 })), id); }
    let n = 0; MONSTER_ART[id].draw({ w: 24, h: 24, rect(x, y, w, h, c) { assert.match(c, /^#[0-9a-f]{6}$/); n++; } }, 1); assert.ok(n > 60, id);
  }
  assert.ok(!Object.keys(MONSTERS).some((k) => k.includes('~')), '姿の 絵は 魔物の 一覧に 入らない');
});
test('戦いの 背景 3つ（昼と 夜）', () => { for (const id of ['c14d_deep', 'c14d_big', 'c14d_dawn']) { assert.equal(battleBgSpec(id).hi, 3); assert.ok(battleBgSpec(`${id}_night`).night && battleBgSpec(`${id}_night`).deco === id); } });
