// 第159回 第5部 第3章 第3幕の 土地の 絵: 友だちの 背中（render/c17c-back.js）・止まった 波などの 小物（render/c17c-npc-art.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { TC, TC_OLD } from '../public/js/shared/maps/c17c-tiles.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { BACK_ROWS17C } from '../public/js/shared/maps/c17c-rows.js';
import { C17C_PAINTERS } from '../public/js/client/render/tiles-c17c.js';
import { BACKS17, U17 } from '../public/js/client/render/c17c-back.js';
import { HIDDEN15 } from '../public/js/client/c15b-view.js';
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
test('小物: 名前は 仮の 絵と おなじ・わくから はみ出さない（首長の 頭の 上は うすく とける）', () => {
  for (const k of C17C_FINE) { assert.ok(C17CX_SPECIALS.includes(`c17cx_${k}`), k); for (const f of [0, 1]) { const p = paintC17cxSpecial(`c17cx_${k}`, 'down', f).done; let e = 0; const at = (x, y) => p.px[y * p.w + x]; for (let x = 0; x < p.w; x++) if (at(x, 0)) e++; for (let y = 0; y < p.h; y++) e += !!at(0, y) + !!at(p.w - 1, y); assert.equal(e, 0, `${k}${f} が 切れて いる`); assert.ok(p.px.some(Boolean)); } }
});
