// 第140回 C: 第4部 第3章 第1幕「霧の向こう」の 絵（魔物・フエフキンの 曲ごとの 構え・人・タイル・たてた もの・戦いの 背景）
import test from 'node:test';
import assert from 'node:assert/strict';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { Painter } from '../public/js/client/render/pixel.js';
import { C14A_PAINTERS, C14A_PROPS, C14A_FRAMES, c14aBlockSpec } from '../public/js/client/render/tiles-c14a.js';
import { blockSpec } from '../public/js/client/render/field3d.js';
import { propPainter } from '../public/js/client/render/tex3d.js';
import { MON_FINE, paintMon } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { paintSpecial } from '../public/js/client/render/chars.js';
import { C14A_SPECIALS, C14A_MOODS } from '../public/js/client/render/c14a-npc-art.js';
import { C9A_SPECIALS } from '../public/js/client/render/c9a-npc-art.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';

const tiles = Object.entries(T).filter(([k]) => k.startsWith('C14A_'));
test('タイル 981〜1040: どれも 絵が あり、すける 所が ない。たてた ものは わくに 入る', () => {
  assert.equal(tiles.length, 49);
  for (const [k, id] of tiles) {
    assert.ok(id >= 981 && id <= 1040 && TILE_INFO[id], k);
    for (let v = 0; v < 4; v++) for (let f = 0; f < (C14A_FRAMES[id] || 1); f++) for (const m of [0, 1, 2]) { const p = new Painter(16, 16); C14A_PAINTERS[id](p, v, f, m); assert.ok(p.px.every((c) => /^#[0-9a-f]{6}$/i.test(c || '')), `${k} ${v} ${f} ${m}`); }
    if (C14A_PROPS[id]) { const p = propPainter(id); assert.ok(p.h <= 46 && p.w <= 48 && p.px.some(Boolean), k); }
    if (TILE_INFO[id].solid && id !== T.C14A_MIST) assert.ok(C14A_PROPS[id] || c14aBlockSpec(id, 0), `${k} 立体`);
    if (c14aBlockSpec(id, 1)) assert.deepEqual(blockSpec(id, 3, 4).h, c14aBlockSpec(id, 1).h, k);
  }
  assert.ok(TILE_INFO[T.C14A_MIST].solid && TILE_INFO[T.C14A_MIST_THIN].anim && !TILE_INFO[T.C14A_MIST_THIN].solid && TILE_INFO[T.C14A_TABLE_WET].talkThrough);
});
const same = (a, b) => Buffer.from(a.rgba.buffer).equals(Buffer.from(b.rgba.buffer));
test('フエフキンの 曲ごとの 構え 3つは、ふだんの 絵と ちがい、わくは おなじ', () => {
  const base = paintMon({ art: 'c14a_piper', f: 0 });
  for (const m of ['march', 'lull', 'dance']) { const id = `c14a_piper~${m}`; assert.deepEqual(MON_FINE[id].size, MON_FINE.c14a_piper.size); const a = paintMon({ art: id, f: 0 }); assert.equal(a.w, base.w); assert.ok(!same(a, base), id); assert.ok(!same(a, paintMon({ art: id, f: 2 })), `${id} うごく`); }
  for (const id of Object.keys(MON_FINE).filter((k) => k.startsWith('c14a_'))) { let n = 0; assert.deepEqual(MONSTER_ART[id].size, MON_FINE[id].size, id); MONSTER_ART[id].draw({ w: 24, h: 24, rect(x, y, w, h, c) { assert.match(c, /^#[0-9a-f]{6}$/); n++; } }, 1); assert.ok(n > 60, id); }
});
test('人の 絵: オワン・フエフキンの 4方向と 表情・大きい 顔', () => {
  assert.equal(C14A_SPECIALS.length, 20); // 第146回で「がまんする」が ふえた
  for (const k of C14A_SPECIALS) assert.ok(C9A_SPECIALS.includes(k), k);
  for (const id of ['c14a_owan', 'c14a_piper_npc']) {
    const seen = new Set();
    for (const m of C14A_MOODS) for (const d of ['down', 'left', 'right', 'up']) { const p = paintSpecial(m ? `${id}_${m}` : id, d, 0); assert.equal(p.res, 8); assert.ok(p.px.some(Boolean)); if (d === 'down') seen.add(p.px.join()); }
    assert.equal(seen.size, C14A_MOODS.length, `${id} 表情`);
    const l = paintSpecial(id, 'left', 1), r = paintSpecial(id, 'right', 1); assert.equal(l.px[l.w * 60 + 20], r.px[r.w * 60 + r.w - 21]);
    for (const m of C14A_MOODS) assert.equal(paintSpecial(m ? `${id}_face_${m}` : `${id}_face`, 'down', 0).w, 336);
  }
  assert.equal(paintSpecial('c14a_owan_naku', 'down', 0), null);
});
test('戦いの 背景 3つ（昼と 夜）', () => { for (const id of ['c14a_road', 'c14a_store', 'c14a_attic']) { assert.equal(battleBgSpec(id).hi, 3); assert.ok(battleBgSpec(`${id}_night`).night && battleBgSpec(`${id}_night`).deco === id); } });

// 第140回 A班: 谷の 霧の海（render/fog-sea.js）
test('霧の海: 通れない 所は こい 霧・道の まん中は 晴れて いる・しらべる 物は うもれない・まんなかの湖の 南の 岸は 晴れると 道・ほかの マップには ない', async () => {
  const { fogField, fogAlpha, FOG_PAD, FOG_RES } = await import('../public/js/client/render/fog-sea.js');
  const { MAPS } = await import('../public/js/shared/maps/index.js');
  assert.deepEqual(Object.values(MAPS).filter((m) => m.fogSea).map((m) => m.id).sort(), ['c13d_lake', 'c14a_road', 'c14a_town', 'c14b_foot']);
  const m = MAPS.c14a_road, f = fogField(m);
  const at = (x, y) => { const X = Math.floor((x + 0.5 + FOG_PAD) * FOG_RES), Y = Math.floor((y + 0.5 + FOG_PAD) * FOG_RES); return fogAlpha(f.v[Y * f.W + X], X, Y); };
  let fog = 0, thin = 0, road = 0, hid = 0;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const id = m.tiles[y * m.w + x], a = at(x, y);
    if (id === T.C14A_MIST) { fog++; if (a < 0.45) thin++; } else if (id === T.C14A_ROAD && y > 1 && y < m.h - 2) { road++; if (a > 0.5) hid++; }
  }
  assert.ok(fog > 900 && thin / fog < 0.03, `うすすぎる 霧 ${thin}/${fog}`);
  assert.ok(road > 100 && hid === 0, `霧に かくれた 道 ${hid}/${road}`);
  // まんなかの湖: 霧の 間は こい・晴れたら まん中の 2マス・岸や 湖には かからない
  const L = MAPS.c13d_lake, [f0, f1] = [fogField(L), fogField(L, true)];
  const k0 = (c) => c.x === 27 || c.x === 28;
  const on = (g, x, y) => { const X = Math.floor((x + 0.5 + FOG_PAD) * FOG_RES), Y = Math.floor((y + 0.5 + FOG_PAD) * FOG_RES); return fogAlpha(g.v[Y * g.W + X], X, Y); };
  for (const c of L.fogSea.hole.cells.filter((k) => k.y < 43)) assert.ok(on(f0, c.x, c.y) > 0.5 && on(f1, c.x, c.y) < 0.3 + (k0(c) ? 0 : 0.35), `${c.x},${c.y} ${on(f0, c.x, c.y)} ${on(f1, c.x, c.y)}`);
  assert.ok(on(f0, 27, 38) === 0 && on(f0, 27, 24) === 0 && on(f0, 2, 2) === 0);
  for (const a of m.actions) assert.ok(at(a.x, a.y) < 0.3, `${a.script} ${at(a.x, a.y)}`);
});
