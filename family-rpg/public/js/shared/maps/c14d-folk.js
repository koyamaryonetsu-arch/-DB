// 第4部 第3章 第4幕「わけあう日」の、祭りの 村の 人（第148回 A役）。maps/c14d.js が 今の 村に 置く・ことばは data/story-c14d-folk.js
// ※ ネタバレ注意（docs/plan-part4.md の 19）
//   guest … その 招待状の 人（来る ことに なった 時だけ。あとから よんでも 来る）/ once … わけあう日の 場面の 間だけ（席が 一つも 空かない ように）/ after … 次の日から / ほかは ずっと
//   席: 北の 食卓 … 北がわ y=12・南がわ y=14（一品の お皿の 前の 席〈まん中から 1つおき〉は、いつもは 空けて おく）/ 南の 食卓 … 北がわ y=19（まん中は あの子の 席）
import { C14D_GUESTS } from './c14d-names.js';

const G = (k) => C14D_GUESTS[k];
const N = (key, name, sprite, x, extra = {}) => ({ key, name, sprite, x, y: 12, dir: 'down', ...extra });
const S = (key, name, sprite, x, extra = {}) => ({ key, name, sprite, x, y: 14, dir: 'up', ...extra });
const O = (key, name, sprite, x, extra = {}) => ({ key, name, sprite, x, y: 19, dir: 'down', ...extra });
const host = (k, x, y, dir, extra = {}) => ({ key: k, name: G(k).who, sprite: G(k).art, x, y, dir, guest: k, ...extra });

export const PARTY_FOLK = [
  // 北の 食卓の 北がわ
  host('granny', 17, 12, 'down'), N('luca', 'ルカ', 'luca', 18, { guest: 'granny' }), host('donga', 19, 12, 'down'), host('obaba', 20, 12, 'down'), host('ami', 21, 12, 'down'),
  host('barga', 22, 12, 'down'), N('sara', 'サラ', 'sara', 23, { guest: 'barga' }), host('pipi', 24, 12, 'down'), N('sorane', '長ソラネ', 'sorane', 25, { guest: 'pipi' }), N('yukina', 'ユキナ', 'yukina', 26, { guest: 'astel' }),
  // 北の 食卓の 南がわ
  host('queen', 18, 14, 'up'), S('hotaru', '星の子ホタル', 'c11b_hotaru', 20, { guest: 'queen' }), host('trio', 22, 14, 'up'), S('g1', '食べ物の国の人', 'c14b_fair_3b', 24, { once: true }), S('g2', '水の国の人', 'c14b_fair_7b', 26, { once: true }),
  { key: 'trio2', name: 'ボヤッチ', sprite: 'c9a_boyacchi', x: 27, y: 21, dir: 'up', guest: 'trio' }, { key: 'trio3', name: 'ズラッカ', sprite: 'c9a_zurakka', x: 28, y: 23, dir: 'left', guest: 'trio' },
  // 立って いる 人
  host('orca', 15, 14, 'right'), host('sui', 14, 21, 'right'), host('mermaid', 28, 15, 'left', { tub: true }), { key: 'merkid', name: '人魚の子どもミルル', sprite: 'c12b_merkid', x: 30, y: 15, dir: 'left', guest: 'mermaid', tub: true },
  host('astel', 35, 13, 'left', { big: true }), { key: 'dog', name: 'ポチ', sprite: 'dog', x: 16, y: 16, dir: 'right', guest: 'granny' },
  { key: 'flute', name: 'フエフキン', sprite: 'c14a_piper_npc', x: 14, y: 17, dir: 'right' },
  // わけあう日の 場面の 間だけ: 四人の 王・第2章の 4人・四つの 国の 人
  O('kw', 'ミズハ王', 'c12c_king', 23, { once: true }), O('kb', 'ハーベスタ王', 'c13a_king', 24, { once: true }), O('kl', 'ルミエラ女王', 'c13b_queen', 25, { once: true }), O('kf', 'ゼフィル王', 'c13c_king', 26, { once: true }),
  O('g3', '風の国の人', 'c14b_fair_9b', 16), O('doctor', 'ドクター・ワイダム', 'c12c_doctor', 17, { once: true }), O('g4', '明かりの国の人', 'c14b_fair_10b', 18), O('g5', '食べ物の国の子', 'c14b_fair_4b', 19),
  { key: 'grincho', name: '緑のグリンチョ', sprite: 'c13a_grincho', x: 13, y: 24, dir: 'right', once: true }, { key: 'dracul', name: 'ドラキュロン', sprite: 'c13b_dracul', x: 15, y: 24, dir: 'right', once: true }, { key: 'witch', name: 'ウエスティア', sprite: 'c13c_witch', x: 27, y: 24, dir: 'left', once: true },
  O('nami', '編み物のナミばあさん', 'onsen_granny', 27, { once: true }),
  S('f1', '水の国の人', 'c14b_fair_1', 17, { once: true }), S('f2', '食べ物の国の人', 'c14b_fair_6', 19, { once: true }), S('f3', '明かりの国の人', 'c14b_fair_5', 21, { once: true }), S('f4', '風の国の人', 'c14b_fair_12', 23, { once: true }), S('f5', '水の国の子', 'c14b_fair_11', 25, { once: true }),
  // 南の 食卓の 南がわ（まん中は 家族の 席。mate … ついて くる 仲間が いる 時は、その 分だけ かくす〈data/story-c14d.js〉）
  ...[[19, '風の国の人', '1c'], [23, '食べ物の国の人', '5b'], [18, '水の国の子', '11c'], [24, '明かりの国の人', '12c']].map(([x, name, q], i) => ({ key: `m${i + 1}`, name, sprite: `c14b_fair_${q}`, x, y: 21, dir: 'up', once: true, mate: true })),
  ...[[16, '明かりの国の人', '6c'], [17, '食べ物の国の人', '2b'], [25, '風の国の子', '8b'], [26, '水の国の人', '9c']].map(([x, name, q], i) => ({ key: `n${i + 1}`, name, sprite: `c14b_fair_${q}`, x, y: 21, dir: 'up' })),
  // 次の日から: 王が 帰った 席に、また 四つの 国から
  O('a1', '水の国の人', 'c14b_fair_3c', 23, { after: true }), O('a2', '食べ物の国の子', 'c14b_fair_4c', 24, { after: true }), O('a3', '風の国の人', 'c14b_fair_10c', 26, { after: true }),
  // 祭りの 村に、ずっと いる 人（四つの 国から、毎日 だれかが 来る）
  { key: 'v1', name: '水の国の人', sprite: 'c14b_fair_2', x: 11, y: 14, dir: 'right' }, { key: 'v2', name: '風の国の子', sprite: 'c14b_fair_8', x: 29, y: 21, dir: 'left' }, { key: 'v3', name: '食べ物の国の人', sprite: 'c14b_fair_10', x: 23, y: 24, dir: 'left' }, { key: 'v4', name: '明かりの国の子', sprite: 'c14b_fair_4', x: 17, y: 23, dir: 'right' },
];
// 招いた 人が まだ 来て いない 席には、四つの 国の 人が すわる（よべば、その 人に かわる）
const FILL = [3, 7, 9, 1, 2, 5, 6, 10, 12, 4];
export const PARTY_FILL = PARTY_FOLK.filter((f) => f.guest && (f.y === 12 || f.y === 14)).map((f, i) => ({ key: `z_${f.key}`, name: ['水の国の人', '食べ物の国の人', '明かりの国の人', '風の国の人'][i % 4], sprite: `c14b_fair_${FILL[i % FILL.length]}${['', 'b', 'c'][Math.floor(i / FILL.length)]}`, x: f.x, y: f.y, dir: f.dir, seatOf: f.guest }));
