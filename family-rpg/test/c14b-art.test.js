// 第146回 C: 第4部 第3章 第2幕「五つめの国」の 絵（タイル・人・魔物・ボスの 構え・背景）
import test from 'node:test';
import assert from 'node:assert/strict';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { Painter } from '../public/js/client/render/pixel.js';
import { C14B_PAINTERS, C14B_PROPS, C14B_FRAMES, C14B_SIDES, c14bBlockSpec, c14bVariant } from '../public/js/client/render/tiles-c14b.js';
import { blockSpec } from '../public/js/client/render/field3d.js';
import { propPainter } from '../public/js/client/render/tex3d.js';
import { MON_FINE, paintMon } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { paintSpecial } from '../public/js/client/render/chars.js';
import { C14B_SPECIALS } from '../public/js/client/render/c14b-npc-art.js';
import { C14A_MOODS } from '../public/js/client/render/c14a-npc-art.js';
import { C9A_SPECIALS } from '../public/js/client/render/c9a-npc-art.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';

const tiles = Object.entries(T).filter(([k]) => k.startsWith('C14B_'));
test('タイル 1061〜1120: どれも 絵が あり、すける 所が ない。たてた ものは わくに 入る', () => {
  assert.equal(tiles.length, 60);
  for (const [k, id] of tiles) {
    assert.ok(id >= 1061 && id <= 1120 && TILE_INFO[id], k);
    for (const v of [0, 1, 3, 7, 13]) for (let f = 0; f < (C14B_FRAMES[id] || 1); f++) for (const m of [0, 1, 2]) { const p = new Painter(16, 16); C14B_PAINTERS[id](p, v, f, m); assert.ok(p.px.every((c) => /^#[0-9a-f]{6}$/i.test(c || '')), `${k} ${v} ${f} ${m}`); }
    if (C14B_PROPS[id]) { const p = propPainter(id), big = k.startsWith('C14B_STALK_'); assert.ok(p.h <= (big ? 128 : 48) && p.w <= (big ? 100 : 66) && p.px.some(Boolean), k); }
    if (TILE_INFO[id].solid && id !== T.C14B_SKY && id !== T.C14B_SOIL) assert.ok(C14B_PROPS[id] || c14bBlockSpec(id, 0), `${k} 立体`);
    if (c14bBlockSpec(id, 1)) assert.equal(blockSpec(id, 3, 4).h, c14bBlockSpec(id, 1).h, k);
  }
  for (const id of C14B_SIDES) assert.ok(!TILE_INFO[id].solid);
  // となりの 食卓に おなじ ごちそうが ならばない
  for (let x = 0; x < 20; x++) assert.notEqual(c14bVariant(T.C14B_TABLE, x, 13, 0), c14bVariant(T.C14B_TABLE, x + 1, 13, 0));
});
const same = (a, b) => Buffer.from(a.rgba.buffer).equals(Buffer.from(b.rgba.buffer));
test('魔物・中ボス・ボス: 構えの 絵は ふだんと ちがい、わくは おなじ。古い 絵の 代わりも ある', () => {
  const ids = Object.keys(MON_FINE).filter((k) => k.startsWith('c14b_'));
  assert.deepEqual(ids.sort(), ['c14b_bean', 'c14b_beetle', 'c14b_clock', 'c14b_cushion', 'c14b_egg', 'c14b_egg~crack', 'c14b_giant', 'c14b_giant~mame', 'c14b_giant~nabe', 'c14b_giant~saji', 'c14b_giant~sara', 'c14b_goose', 'c14b_goose~shake', 'c14b_gosling', 'c14b_teapot', 'c14b_vine']);
  for (const id of ids) {
    assert.deepEqual(MONSTER_ART[id].size, MON_FINE[id].size, id);
    const a = paintMon({ art: id, f: 0 }); assert.ok(!same(a, paintMon({ art: id, f: 2 })), `${id} うごく`);
    if (id.includes('~')) { const b = id.split('~')[0]; assert.deepEqual(MON_FINE[id].size, MON_FINE[b].size); const q = paintMon({ art: b, f: 0 }); assert.ok(q.w !== a.w || q.h !== a.h || !same(a, q), id); }
    let n = 0; MONSTER_ART[id].draw({ w: 24, h: 24, rect(x, y, w, h, c) { assert.match(c, /^#[0-9a-f]{6}$/); n++; } }, 1); assert.ok(n > 60, id);
  }
});
test('人の 絵: 祭りの 36人・4人の 子・ガリガン（若い・年より・大皿を かつぐ）・豆の木の のびる だんかい', () => {
  for (const k of C14B_SPECIALS) assert.ok(C9A_SPECIALS.includes(k), k);
  const seen = new Set(), who = [...Array.from({ length: 12 }, (_, i) => ['', 'b', 'c'].map((c) => `c14b_fair_${i + 1}${c}`)).flat(), 'c14b_king_water', 'c14b_king_bread', 'c14b_king_lamp', 'c14b_king_wind', 'c14b_giant_npc', 'c14b_giant_old', 'c14b_giant_npc_sara', 'c14b_giant_old_sara'];
  for (const id of who) { for (const d of ['down', 'left', 'right', 'up']) { const p = paintSpecial(id, d, 0); assert.equal(p.res, 8, id); if (d === 'down') seen.add(p.px.join()); } assert.equal(paintSpecial(`${id}_face`, 'down', 0).w, 336); }
  assert.equal(seen.size, who.length, 'みんな ちがう 絵');
  assert.equal(paintSpecial('c14b_giant_old', 'down', 0).w, paintSpecial('c14b_giant_old_sara', 'down', 0).w);
  assert.equal(new Set(C14A_MOODS.map((m) => paintSpecial(m ? `c14b_giant_old_${m}` : 'c14b_giant_old', 'down', 0).px.join())).size, C14A_MOODS.length);
  for (const k of ['c14b_grow_1', 'c14b_grow_5', 'c14b_stalk_new', 'c14b_stalk_old']) assert.ok(paintSpecial(k, 'down', 0).px.some(Boolean), k);
  assert.equal(paintSpecial('c14b_fair_13', 'down', 0), null);
});
test('戦いの 背景 3つ（昼と 夜）', () => { for (const id of ['c14b_stalk', 'c14b_house', 'c14b_hall']) { assert.equal(battleBgSpec(id).hi, 3); assert.ok(battleBgSpec(`${id}_night`).night && battleBgSpec(`${id}_night`).deco === id); } });
