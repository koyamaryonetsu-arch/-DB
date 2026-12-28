// 地図の 分け方（リレミト・導きの糸・ルーラ・帰り道の羽 の きまり）※ 新しい 地図を 足す 時は ここを 見る
//   地図の kind（'field'・'town'・'dungeon'）は 絵や 音や 魔物の きまりにも 使うので、移動の きまりは べつに 分ける:
//   'world'   … 地上の 世界・町の 地図。ルーラ ○ / リレミト ×（もう 外に いる）
//   'under'   … 広く 歩ける、もう 1つの 世界（大地の下・地下の川・根の国）。ルーラ ○ / リレミト → 地上（カナトコ鉱山の 入口の 外）
//   'open'    … 空の 見える 森や 島（星ふるえの森・空の小島・星座の島・豆の木 など）。ルーラ ○ / リレミト → 入ってきた 所
//   'house'   … たてものの 中（カジノ・劇場・秘密のダンジョンの 入口の 広間 など）。ルーラ ○ / リレミト ×
//   'dungeon' … 洞窟・塔・城。ルーラは 天井に ぶつかる / リレミト → その ダンジョンの 入口の すぐ 外（それが 大地の下なら 大地の下）
//   決め方: map.warpKind（地図の データに 書いた 時）→ 下の 表 → field・town は 'world'・ほかは 'dungeon'（indoor でも）
//   使えない 所: map.noEscape（糸・リレミト・羽。ひみつのダンジョンと、溶岩から にげて いる 間 だけ）・map.noRura（{ from, until: しるし, text, exit }。その しるしが 立つ まで）
// world・client の どちらからも 読む（world の ファイルを import しない）
import { MAPS } from '../maps/index.js';
import { SANDSEA_POS } from '../maps/duna.js';
import { RIVER_POS } from '../maps/c9c-rows.js';
import { KUMOI_VORTEX10C, KUMOI_BACK10C } from '../maps/c10c-rows.js';
import { C17C, C17C_HOME, PART5_C17C_OPEN } from '../maps/c17c-flags.js';
import { PART5_C17D_OPEN } from '../maps/c17d-flags.js';
import { HILL17D } from '../maps/c17d-names.js';
import { PART6_C18A_OPEN, C18A_MAP } from '../maps/c18a-flags.js';
import { landName } from '../land-names.js';

const KINDS = {
  under: ['c9b_under', 'c9c_river', 'c10g_1', 'c10g_2'],
  open: ['c9a_forest', 'c9a_crater', 'lab_city', 'c10c_isles1', 'c10c_isles2', 'c10c_isles3', 'c11a_isle1', 'c11a_isle2', 'c11a_isle3',
    'c12a_isle', 'c12a_forest', 'c14b_stalk_1', 'c14b_stalk_2', 'c14c_lamp', 'c14c_wind'],
  house: ['casino', 'sugoroku_hall', 'medal_castle', 'monarena', 'rival_hall', 'c12a_house', 'c12d_oldroom', 'sd_gate',
    'fq_shop', 'fq_inn2', 'fq_th_lobby', 'fq_th_hall', 'fq_th_machine', 'fq_th_roof'],
};
const KIND_OF = new Map(Object.entries(KINDS).flatMap(([k, ids]) => ids.map((id) => [id, k])));

export function warpKind(m) {
  if (!m) return null;
  if (m.warpKind) return m.warpKind;
  const k = KIND_OF.get(m.id) || (/^rival_room_/.test(m.id) ? 'house' : null);
  return k || (m.kind === 'dungeon' ? 'dungeon' : 'world');
}
// ルーラを 唱えられる 地図か（map.ruraHere … 天井の とても 高い 森や 船の 中。リレミトは ダンジョンと 同じで、いちばん 外へ）
export const ruraMapOk = (m) => !!m && (warpKind(m) !== 'dungeon' || !!m.ruraHere);
// リレミト・導きの糸が 使える 地図か（洞窟・塔・空の 見える 島・大地の下）
export const escapeMapOk = (m) => ['dungeon', 'under', 'open'].includes(warpKind(m));
// ルーラ・帰り道の羽を 今は 使わせない わけ（なければ ''）。flags … 物語の もちぬしの しるし
//   map.noRura { from, until, text, exit } … from の しるしが 立ってから・until の しるしが 立つ まで（どちらも なくて よい）。
//   exit … 糸・リレミトも 使わせない（物語の 場面の とちゅう・空の 船の 甲板。noExitText）
export function noRuraText(m, flags = null) {
  const n = m?.noRura;
  return n?.text && held(n, flags) ? n.text : '';
}
export function noExitText(m, flags = null) {
  const n = m?.noRura;
  return n?.exit && held(n, flags) ? n.text : '';
}
const held = (n, flags) => (!n.from || !!flags?.[n.from]) && !(n.until && flags?.[n.until]);
// 番号の 大地（第5部 第3章。野営地で はじめて 名前を よんでから、相棒が 帰って くる まで。空が 白く なって すぐは、鉄の森から 野営地へ 飛んで 帰れる）:
//   名もない大地の 中どうしは、行き先の 名前が 番号なので 飛べない（noNameText。from・to … 地図の id）。ほかの 世界へは 飛べて、ほかの 世界からは 野営地などへ もどれる（船でも）。
//   糸・リレミトは いつも どおり。終わりの 幕の 旗が 閉じて いる 時は とめない（しるしが 立たないので、ずっと 飛べなく なって しまう）
export const NO_NAME_TEXT = '行き先の名前が、番号になっている。\nこの大地に名前がもどるまで、飛べない';
export const NO_NAME_NOTE = 'この大地の名前は、番号になっている。\n今は、ほかの所へだけ飛べる';
const inLand17 = (id) => /^c1[567]/.test(id || '');
export const noNameLand = (from, flags = null) => PART5_C17C_OPEN && inLand17(from) && !!flags?.[C17C.start] && !flags[C17C_HOME] && (PART5_C17D_OPEN || !flags[C17C.act3]);
export const noNameText = (from, to, flags = null) => (inLand17(to) && noNameLand(from, flags) ? NO_NAME_TEXT : '');

// 出入り口の ない 所へ 台本で 入る ダンジョンの「入口の すぐ 外」
export const SCRIPT_ENTRY = {
  ...(PART5_C17D_OPEN ? { c17d_ship: { map: HILL17D.map, x: HILL17D.stand.x + 0.5, y: HILL17D.stand.y + 1.5, dir: 'down' } } : {}), // 丘に すわった 船（下りる 時と 同じ 所）
  ...(PART6_C18A_OPEN ? { [C18A_MAP.drift]: { map: HILL17D.map, x: HILL17D.stand.x + 0.5, y: HILL17D.stand.y + 1.5, dir: 'down' } } : {}), // 嵐の 内側の 浜 → 丘（船の 山からは、まず 浜の 船の 口へ）
  temple_dome: { map: 'sand_sea', x: SANDSEA_POS.nest.x + 0.5, y: SANDSEA_POS.nest.y - 3.5, dir: 'up' }, // 砂クジラが はこぶ 所と 同じ
  c10b_blue1: { map: 'c9c_river', x: RIVER_POS.shore.x + 1.5, y: RIVER_POS.gate.y + 1.5, dir: 'right' }, // ピラミッドの 岸の いかだ乗り場
  c10c_isles1: { map: KUMOI_VORTEX10C.map, x: KUMOI_BACK10C.x + 0.5, y: KUMOI_BACK10C.y + 0.5, dir: 'down' }, // 光の うずの そば
};
// 出入り口の ほかの つながり（落ちる ふきぬけ・トロッコ）
export const SCRIPT_LINKS = { c9c_p1: ['c9c_p2'], c9c_p2: ['c9c_p1'], fq_mine_room: ['fq_old_mine'] };
// 地下の 世界から 地上へ: この ダンジョンの 外
export const UNDER_TOP = 'mine1';

// ───── 行き先の 一らんの 見出し（世界ごと）─────
const REGIONS = [
  ['ミドリナ地方', ['overworld']],
  ['風の海', ['sea']],
  ['シロガネ地方', ['north']],
  ['コガネ地方', ['south', 'duna', 'sand_sea']],
  ['クモイ地方（雲の上）', ['kumoi', 'hanono', 'hoshiyomi']],
  ['星ふるえの森・大地の下', ['c9a_', 'c9b_', 'c9c_', 'c10g_']],
  ['星の海・月の都', ['c11']],
  ['まだ見ぬ大陸', ['c12', 'c13', 'c14']],
  ['嵐の内', ['c18']],
  ['名もない大地', ['c15', 'c16', 'c17']], // 家族が 名前を つけた あとは、その 名前（regionName）
];
export function regionName(mapId) {
  const m = MAPS[mapId];
  if (m?.past) return '千年前';
  const r = REGIONS.find(([, keys]) => keys.some((k) => (k.endsWith('_') || /^c1\d$/.test(k) ? mapId.startsWith(k) : k === mapId)));
  if (r?.[0] === '名もない大地') return landName('land') || r[0];
  return r ? r[0] : m?.name?.split('　')[0] || '';
}
// 行き先（[{ id, name, map }]）を 世界ごとに まとめる: [{ label: 見出し, header: true }, { label, value } …]。世界が 1つ だけなら 見出しは なし
export function groupPlaces(list) {
  const by = new Map();
  for (const p of list) {
    const r = regionName(p.map);
    if (!by.has(r)) by.set(r, []);
    by.get(r).push({ label: p.name, value: p.id });
  }
  if (by.size < 2) return [...by.values()].flat();
  return [...by].flatMap(([label, items]) => [{ header: true, label }, ...items]);
}
