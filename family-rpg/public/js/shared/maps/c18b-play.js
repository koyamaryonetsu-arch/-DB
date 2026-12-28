// 第6部 第1章 第2幕: しかけの 線・かご・巻いた 布・眠って いる 魔物・夜の 山番の クガを 地図に 足す（しかけの 係。c18b-people.js の 終わりから 1行で よぶ）※ ネタバレ注意
//   もとの 表は c18b-rows.js（つり合いの かご SCALES18B・落ちる 荷 LOADS18B・布 CLOTHS18B・坂 SLIDES18B・眠る 所 SLEEPERS18B）、台本は data/story-c18b-play.js
import { npc, after, act } from './c16-kit.js';
import { C18B, C18B_MAP as W } from './c18b-flags.js';
import { C18B_MARK as K, KUGA18 } from './c18b-names.js';
import { BOTTLE_POS18B, CLOTHS18B, SCALES18B, SLEEPERS18B } from './c18b-rows.js';

export const YAMA_KUGA18 = { x: BOTTLE_POS18B[0].arrive.x + 3, y: BOTTLE_POS18B[0].arrive.y - 1 };
// 線 [地図, 名前, 台本, x, y, w, h, 出る 時]
const LINES = [
  [W.r1, 'c18b_basket_event', 'c18b_basket_event', 13, 22, 18, 6, after(K.ship, [K.basket])],
  [W.r1, 'c18b_drop_event', 'c18b_drop_event', 25, 22, 6, 7, after(K.basket, [K.drop])], [W.r1, 'c18b_drop_event_w', 'c18b_drop_event', 13, 22, 6, 7, after(K.basket, [K.drop])],
  [W.b1, 'c18b_sleep_event', 'c18b_sleep_event', 5, 35, 18, 1, after(K.norun, [K.sleep])], [W.b1, 'c18b_sleep_event_b', 'c18b_sleep_event', 21, 22, 19, 1, after(K.norun, [K.sleep])],
  [W.b2, 'c18b_blue_event', 'c18b_blue_event', 5, 20, 31, 1, after(K.norun, [K.blue])], [W.b2, 'c18b_big_event', 'c18b_big_event', 5, 7, 35, 4, after(K.norun, [K.big])],
  [W.b3, 'c18b_murmur_event', 'c18b_murmur_event', 5, 23, 35, 4, after(K.norun, [K.murmur])],
];
export function attachPlay18b(maps) {
  if (!maps[W.r1] || !maps[W.b1]) return;
  for (const [m, id, script, x, y, w, h, show] of LINES) maps[m].triggers.push({ id, x, y, w, h, script, show });
  [W.r1, W.r2, W.r3].forEach((id, i) => SCALES18B[i].forEach((q) => act(maps[id], q.x, q.y, `c18b_basket_${q.pair}`)));
  [W.b1, W.b2, W.b3].forEach((id, i) => { maps[id].sleepers18 = SLEEPERS18B[i]; CLOTHS18B[i].forEach((q) => act(maps[id], q.x, q.y, `c18b_roll_${q.flag}`, after(K.norun, [q.flag]))); });
  // 夜だけ。山番の 間に 夜が 明けても、終わるまでは いる
  const kuga = (id, show) => npc(id, KUGA18, [YAMA_KUGA18.x, YAMA_KUGA18.y], 'c18b_kuga_hi', 'c18b_yama_kuga', { dir: 'left', show });
  maps[W.b1].npcs.push(kuga('c18b_yama_kuga', after([C18B.eater, '@night'])), kuga('c18b_yama_kuga2', after('@yama18', ['@night'])));
}
