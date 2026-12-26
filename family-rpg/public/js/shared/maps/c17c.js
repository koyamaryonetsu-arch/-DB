// 第5部 第3章 第3幕「名前が消える朝」（第159回 物語の 係）の マップ（maps/index.js の buildMaps で まぜる。第2幕の あと）※ ネタバレ注意（docs/plan-part5-ch3.md）
//   新しい 地図は 友だちの 背中の 道 c17c_back だけ。ほかは、今 ある 第1・2章の 地図の 上に、場面の 線と 浮いた 物を 重ねる（地図の 写しは 作らない）
//   出て くる のは どれも 第2幕の あと（c17_act2）の 人だけ。前の 章の 人には 今まで どおり
import { npc, after, trig, base, add } from './c16-kit.js';
import { T } from '../tiles.js';
import { TC } from './c17c-tiles.js';
import { C17C, C17C_CALLS, C17C_HOME, C17C_MAP, C17C_NEED, C17C_TRACKS, PART5_C17C_OPEN } from './c17c-flags.js';
import { CALL17, CALL17_KEYS, SHORE17, place17, TSUMA17 } from './c17c-names.js';
import { C15C_MAP } from './c15c-flags.js';
import { BEACH_POS15A as B } from './c15a-rows.js';
import { BACK_ROWS17C, BACK_POS17C } from './c17c-rows.js';

export const C17C_BACK_NAME = '友達の背中';
const LEG = { ' ': T.VOID, n: TC.NECK, N: TC.NECK_E, k: TC.KING, K: TC.KING_E, d: TC.DORO, D: TC.DORO_E, m: TC.MOFU, M: TC.MOFU_E, h: TC.HAND, H: TC.HAND_E };
function buildBackRoad() {
  const m = base(C17C_MAP.back, C17C_BACK_NAME, BACK_ROWS17C, LEG, 'safe:c17c', { ground: TC.NECK, outside: 'c15drift', bg2d: '#dce4e4', bgm: C17C_TRACKS.land, noRura: { text: '友達が、背中で道を作っている。\n空の船まで、歩いて行こう' }, back17: 1, drift: { v: 0.9 } });
  trig(m, 'c17c_end_event', { x: 0, y: 0, w: m.w, h: m.h }, after(C17C.act3)); // 第3幕の 後に ここに のこった 人は、どこを 歩いても つづきへ
  trig(m, 'c17c_top_event', BACK_POS17C.top, after(C17C.float, C17C.act3));
  trig(m, 'c17c_down_event', { x: 0, y: BACK_POS17C.arrive.y + 3, w: m.w, h: 2 }, { all: [C17C.float] }); // 首の 根もと: 砂浜へ 下りる
  return m;
}
// 浮いて いる 物（番号の 間だけ。よぶと 下りる）: [id, 名前, 地図の 所, x, y, 絵, 高さ, 台本]。調べると ひとこと（影だけ 消す noShadow。deco に すると 画面で 選べない）
const FLOAT = [
  ['pot', '浮いたなべ', 'camp', B.fire.x + 2, B.fire.y + 2, 'c17cx_pot', 1.4, 'wood'], ['wood', '浮いたまき', 'camp', B.fire.x - 3, B.fire.y + 3, 'c15ax_wood', 0.9, 'wood'],
  ['stone1', '浮いた石', 'beach', 27, 22, 'c17cx_stone', 0.8, 'stone'], ['dome1', '浮いた竜', 'beach', 31, 26, 'mon:c15a_dome', 2.2, 'dino'], ['run1', '浮いた竜', 'river', 54, 45, 'mon:c15a_runner', 1.8, 'dino'], ['stone2', '浮いた石', 'river', 41, 46, 'c17cx_stone', 0.6, 'stone'],
  ['stone3', '浮いた石', 'cave', 40, 63, 'c17cx_stone', 0.9, 'stone'], ['run2', '浮いた竜', 'hill1', CALL17.hill1.stand.x - 9, CALL17.hill1.stand.y + 3, 'mon:c15b_ostrich', 2, 'dino'], ['stone4', '浮いた石', 'valley1', 31, 50, 'c17cx_stone', 0.8, 'stone'],
];
export function attachC17c(maps, open = PART5_C17C_OPEN) {
  add(maps, [buildBackRoad()]);
  if (!open) return;
  const add1 = (id, n) => maps[id]?.npcs.push(n);
  // 名前を よぶ 7つの 所
  for (const k of CALL17_KEYS) { const q = CALL17[k], m = maps[q.map]; if (m) trig(m, `c17c_${k}_event`, q.zone, k === 'camp' ? after(C17C_NEED, C17C_CALLS.camp) : after(C17C.start, C17C_CALLS[k])); }
  // のこり 2つで チズが よぶ（とちゅうで 切れた 時は、その 地図で 1歩 動くと つづき）
  for (const id of new Set(CALL17_KEYS.map((k) => CALL17[k].map))) trig(maps[id], 'c17c_rest_event', { x: 0, y: 0, w: maps[id].w, h: maps[id].h }, after(C17C.start, C17C.rest));
  // 海岸の 上（船 → 歌 → つめ → 相棒が ねむる）。どこで 切れても その つづきから
  trig(maps[SHORE17.map], 'c17c_ship_event', SHORE17.zone, after(C17C.rest, C17C.float));
  // 首長が 頭を 下ろして 待って いる
  add1(SHORE17.map, npc('c17c_neck', '首長', [SHORE17.neck.x, SHORE17.neck.y], 'c17cx_neckhead', 'c17c_climb_event', { big: true, show: after(C17C.float, C17C.act3) }));
  for (const [id, name, k, x, y, art, lift, x1] of FLOAT) { const n = npc(`c17c_f_${id}`, name, [x, y], art, `c17c_x_${x1}`, { solid: false, show: after(C17C_NEED, C17C_CALLS[k]) }); n.lift = lift; n.noShadow = true; add1(CALL17[k].map, n); }
  add1(SHORE17.map, npc('c17c_ship', '空の船', [SHORE17.stand.x - 3, SHORE17.stand.y - 1], 'monf:c15c_ship@96', 'c17c_x_ship', { solid: false, big: true, show: after(C17C_NEED, C17C.ship) })); { const n = maps[SHORE17.map].npcs.at(-1); n.lift = 6; n.noShadow = true; }
  // 船団: 海に もどった あと、海岸で 朝を 待つ
  const S = SHORE17.stand, on = after(C17C.float, C17C_HOME);
  for (const [id, name, x, y, art] of [['cap', 'ツリバリ船長', S.x + 5, S.y - 1, 'c15c_captain'], ['uki', 'ウキ', S.x + 7, S.y + 2, 'c15c_ukio'], ['omo', 'オモリ', S.x + 9, S.y, 'c15c_omori'], ['ree', 'リール', S.x + 6, S.y + 4, 'c15c_reel'], ['tik', 'チクタク', S.x + 9, S.y + 4, 'c15c_tick']]) add1(SHORE17.map, npc(`c17c_${id}`, name, [x, y], art, `c17c_x_${id}`, { show: on }));
  add1(SHORE17.map, npc('c17c_tsuma', TSUMA17, [S.x + 3, S.y + 5], 'monf:c17c_tsumamia~calm@84', 'c17c_x_tsuma', { show: on }));
  // 村の 三本角（相棒が いない 間、代わりに 乗せて くれる）
  add1(C15C_MAP.village, npc('c17c_horn', '村の三本角', [27, 45], 'c15_buddy_4', 'c17c_x_horn', { show: on }));
  // 曲: 番号の 大地は どこでも c17c（よんだ 所の 楽器が 重なる。client/audio-scene.js の name17State）。太鼓の 村は いつもの 曲
  for (const m of Object.values(maps)) {
    if (!place17(m)) continue; const was = m.bgmAt, own = m.bgm;
    m.bgmAt = (x, y, night, has) => (has?.(C17C_NEED) && !has?.(C17C_HOME) ? C17C_TRACKS.land : was ? was(x, y, night, has) : own);
  }
}
