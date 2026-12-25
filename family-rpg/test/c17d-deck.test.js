// 第159回 第5部 第3章 第4幕の 土地の 絵: 星の 甲板（maps/c17d-rows.js・render/c17d-deck.js・render/c17dx-npc-art.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { MAPS, bodyPoints } from '../public/js/shared/maps/index.js';
import { buildDeck } from '../public/js/shared/maps/c17d.js';
import { DECK_POS17D as P, DECK_ROWS17D as ROWS, DECK_C17D, half17d } from '../public/js/shared/maps/c17d-rows.js';
import { PART5_C17D_OPEN, C17D_MAP } from '../public/js/shared/maps/c17d-flags.js';
import { C17C_PAINTERS } from '../public/js/client/render/tiles-c17c.js';
import { HIDDEN15 } from '../public/js/client/c15b-view.js';
import { BOX17D, U17D } from '../public/js/client/render/c17d-deck.js';
import { paintC17dxSpecial, C17DX_SPECIALS } from '../public/js/client/render/c17dx-npc-art.js';

test('旗が 閉じて いる 間は、地図が ない・ほかの 地図は この マスを つかわない', () => {
  assert.equal(!!MAPS[C17D_MAP.deck], PART5_C17D_OPEN);
  for (const m of Object.values(MAPS)) if (m.id !== C17D_MAP.deck) assert.ok(!m.deck17 && !m.tiles.some((id) => id >= 1971 && id <= 1973), m.id);
});
test('マス 1971〜1973: 番号が 重ならない・代わりの 絵が ある・1まい絵が かわりに 出る', () => {
  const ids = Object.values(T); for (const k of ['DECK', 'RAIL', 'BED']) { const id = T[`C17D_${k}`]; assert.equal(ids.filter((v) => v === id).length, 1, k); assert.equal(!!TILE_INFO[id].solid, k !== 'DECK'); assert.ok(C17C_PAINTERS[id] && HIDDEN15.has(id), k); }
});
test('甲板: 歩ける 所は かならず 絵の 甲板の 上・まわりは ぜんぶ 手すり・どこへも 歩いて 行ける・ゆりかごの 左右を 2人で 通れる', () => {
  const m = buildDeck(), at = (x, y) => ROWS[y]?.[x] || ' ', free = (x, y) => bodyPoints(x, y).every(([a, b]) => { const t = TILE_INFO[m.tiles[Math.floor(b) * m.w + Math.floor(a)]]; return t && t.id !== T.VOID && !t.solid; });
  ROWS.forEach((r, y) => [...r].forEach((c, x) => { if (c !== ' ') { for (const d of [0.15, 0.85]) assert.ok(Math.abs(x + 0.5 - DECK_C17D.x) <= half17d(y + d) + 0.7, `${x},${y}`); assert.ok(x >= BOX17D[0] && y >= BOX17D[1] && x < BOX17D[2] && y < BOX17D[3]); } if (c === 'd') for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) assert.notEqual(at(x + a, y + b), ' ', `${x},${y}`); }));
  const seen = new Set(), go = [[P.arrive.x, P.arrive.y]]; while (go.length) { const [x, y] = go.pop(), k = `${x},${y}`; if (seen.has(k) || at(x, y) !== 'd') continue; seen.add(k); go.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  assert.equal(seen.size, ROWS.join('').split('d').length - 1); for (const k of ['arrive', 'zero', 'stand', 'star']) assert.ok(seen.has(`${P[k].x},${P[k].y}`), k);
  for (const s of [-1, 1]) { let w = 0; for (let x = 0; x < 6; x += 0.1) if (free(DECK_C17D.x + s * x, P.bed.y + 0.5)) w += 0.1; assert.ok(w >= 1.4, `${s} ${w}`); }
  assert.ok((BOX17D[2] - BOX17D[0]) * U17D <= 2048 && (BOX17D[3] - BOX17D[1]) * U17D <= 2048);
});
test('ゆりかごの 絵: わくから はみ出さない', () => {
  for (const k of C17DX_SPECIALS) for (const f of [0, 1]) { const p = paintC17dxSpecial(k, 'down', f).done; let e = 0; for (let x = 0; x < p.w; x++) e += !!p.px[x]; for (let y = 0; y < p.h; y++) e += !!p.px[y * p.w] + !!p.px[y * p.w + p.w - 1]; assert.equal(e, 0, `${k}${f}`); assert.ok(p.px.some(Boolean)); }
});
