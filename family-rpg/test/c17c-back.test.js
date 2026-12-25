// 第159回 第5部 第3章 第3幕の 土地の 絵: 友だちの 背中（render/c17c-back.js）・止まった 波などの 小物（render/c17c-npc-art.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { TC, TC_OLD } from '../public/js/shared/maps/c17c-tiles.js';
import { MAPS, bodyPoints } from '../public/js/shared/maps/index.js';
import { BACK_ROWS17C } from '../public/js/shared/maps/c17c-rows.js';
import { C17C_PAINTERS } from '../public/js/client/render/tiles-c17c.js';
import { BACKS17, U17 } from '../public/js/client/render/c17c-back.js';
import { HIDDEN15 } from '../public/js/client/c15b-view.js';
import { BACK_POS17C } from '../public/js/shared/maps/c17c-rows.js';
import { walkStep } from '../public/js/client/walk.js';
import { paleMap17, paleState } from '../public/js/client/render/c17c-pale.js';
import { c15Light } from '../public/js/client/render/c15-light.js';
import { paintC17cxSpecial, C17CX_SPECIALS } from '../public/js/client/render/c17cx-npc-art.js';
import { C17C_FINE } from '../public/js/client/render/c17c-npc-art.js';

test('タイル 1961〜1970: 番号が 重ならない・絵が ある・通れる／通れないが、代わりの 絵の 時と おなじ・体の 絵が かわりに 出る', () => {
  const ids = Object.values(T), L = Object.entries(T).filter(([k]) => k.startsWith('C17C_')); assert.equal(L.length, 10);
  for (const [k, id] of L) { const n = k.slice(5); assert.ok(id >= 1961 && id <= 1970); assert.equal(ids.filter((v) => v === id).length, 1, k); assert.equal(TC[n], id); assert.equal(!!TILE_INFO[id].solid, !!TILE_INFO[T[TC_OLD[n]]].solid, k); assert.ok(C17C_PAINTERS[id] && HIDDEN15.has(id), k); }
});
test('友だちの 絵の わく: 歩ける マスが ぜんぶ 絵の 中・ふるい スマホでも 出せる 大きさ', () => {
  const own = { n: 'neck', k: 'king', d: 'doro', m: 'mofu', h: 'hand' };
  BACK_ROWS17C.forEach((r, y) => [...r].forEach((c, x) => { if (!own[c]) return; const [, x0, y0, x1, y1] = BACKS17.find(([k]) => k === own[c]); assert.ok(x - 1 >= x0 && x + 2 <= x1 && y - 1 >= y0 && y + 2 <= y1, `${c} ${x},${y}`); }));
  let px = 0; for (const [k, x0, y0, x1, y1] of BACKS17) { const w = (x1 - x0) * U17, h = (y1 - y0) * U17; assert.ok(w <= 2048 && h <= 2048, k); px += w * h; } assert.ok(px < 4e6, `${px}`);
});
test('この 絵を つかう 地図は 友だちの 背中だけ（第1章の 首長の 背中は もとの まま）', () => {
  assert.deepEqual(Object.values(MAPS).filter((m) => m.back17).map((m) => m.id), Object.values(MAPS).filter((m) => m.id === 'c17c_back').map((m) => m.id));
  for (const m of Object.values(MAPS)) if (m.id !== 'c17c_back') assert.ok(!m.tiles.some((id) => id >= 1961 && id <= 1970), m.id);
});
test('小物: 名前は 仮の 絵と おなじ・わくから はみ出さない', () => {
  for (const k of C17C_FINE) { assert.ok(C17CX_SPECIALS.includes(`c17cx_${k}`), k); for (const f of [0, 1]) { const p = paintC17cxSpecial(`c17cx_${k}`, 'down', f).done; let e = 0; const at = (x, y) => p.px[y * p.w + x]; for (let x = 0; x < p.w; x++) if (at(x, 0)) e++; for (let y = 0; y < p.h; y++) e += !!at(0, y) + !!at(p.w - 1, y); assert.equal(e, 0, `${k}${f} が 切れて いる`); assert.ok(p.px.some(Boolean)); } }
});
test('道: 体は いつも 友だちの 絵の 上（外へ 出ない）・どの はしへも、おしつけても 引っかからずに 着く・2人 ならべる はば', () => {
  const m = MAPS.c17c_back, free = (x, y) => bodyPoints(x, y).every(([a, b]) => { const t = TILE_INFO[m.tiles[Math.floor(b) * m.w + Math.floor(a)]]; return a >= 0 && b >= 0 && a < m.w && b < m.h && t && !t.solid && t.id !== T.VOID; });
  const E = { doro: [74, 11.75, 12.7], mofu: [46.5, 9.1, 10.6], hand: [21, 8.6, 7.6], king: [98.5, 9, 11] }, on = (x, y) => (y > 111 ? Math.abs(x - (15.5 + 5 * Math.sin((y - 112) / 5.6))) <= 3.55 : Object.values(E).some(([c, a, b]) => ((x - 15.5) / a) ** 2 + ((y - c) / b) ** 2 <= 1.02));
  let n = 0; for (let y = 0.25; y < m.h; y += 0.25) for (let x = 0.25; x < m.w; x += 0.25) if (free(x, y)) { n++; for (const [a, b] of bodyPoints(x, y)) assert.ok(on(a, b), `${a},${b} が 絵の 外`); } assert.ok(n > 3000);
  // 首の どの 高さでも、体の まん中が 左右に 3マス半 動ける（2人と 相棒が 横に ならべる）
  for (let y = 114.5; y < 154; y += 0.5) { let w = 0; for (let x = 0; x < m.w; x += 0.1) if (free(x, y)) w += 0.1; assert.ok(w >= 3.4, `${y} ${w}`); }
  // 指を ざつに 動かしても（上 ＋ 次の 所の 方。左の はし・まん中・右の はしに いる 人）、つぎへ とぶ 所まで 止まらない
  const stops = [{ y: BACK_POS17C.arrive.y, x: BACK_POS17C.arrive.x }, ...BACK_POS17C.hops.map((h) => h.to)], ends = [...BACK_POS17C.hops.map((h) => h.y + 2), BACK_POS17C.stand.y + 1];
  stops.forEach((p, i) => { for (const side of [-1, 0, 1]) { const me = { x: p.x + 0.5 + side, y: p.y + 0.5 }; let stay = 0, k = 0; while (me.y > ends[i] && k++ < 3000) { const was = me.y, c = i ? 15.5 : 15.5 + 5 * Math.sin((me.y - 1.5 - 112) / 5.6), dx = c + side * 1.4 - me.x; walkStep(free, me, Math.abs(dx) > 0.4 ? Math.sign(dx) : 0, -1, 0.08); stay = me.y < was - 1e-4 ? 0 : stay + 1; assert.ok(stay < 25, `${i} ${side} で 引っかかる ${me.x},${me.y}`); } assert.ok(me.y <= ends[i], `${i} ${side}`); } });
});
test('小さい 地図: よんで いない 所は うすい 紙の 色・よんだ 所と 暗い（行って いない）所は その まま', () => {
  assert.equal(paleMap17(null, 3, 3, '#123456'), '#123456'); const s = { map: { w: 4, h: 1 }, a: [1, 1, 0, 0], b: [1, 1, 0, 0], r: 9, k: 1, x: 0, y: 0 };
  for (const c of ['#3c80d6', '#5bab4b', '#ead79c']) { const v = paleMap17(s, 0, 0, c), n = [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)); assert.match(v, /^#[0-9a-f]{6}$/); assert.ok(Math.min(...n) > 160 && Math.max(...n) - Math.min(...n) < 24, v); assert.equal(paleMap17(s, 3, 0, c), c); }
  assert.equal(paleState({ map: MAPS.c17c_back, hasFlag: () => true, actors: new Map(), me: { x: 1, y: 1 } }), null);
});
test('友だちの 背中の 光: 昼は その まま・夜も 少しだけ 暗い（白い 空）', () => {
  const f = (frac) => ({ map: MAPS.c17c_back, hasFlag: () => false, actors: new Map(), me: { x: 15, y: 100 }, game: { sky: { frac: () => frac } } });
  assert.equal(c15Light(f(0.3)), null); const n = c15Light(f(0.8)); assert.ok(n && Math.min(...n) >= 210, `${n}`);
});
