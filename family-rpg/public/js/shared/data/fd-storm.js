// おいかけっこの森 ★5「あらしの森」の データ（部屋の 名前・主・技・ごほうび）。何も 読まない（family-dungeon.js と items-fd.js・vehicles.js が 読む）
//   ★5を 出す・閉じる … family-dungeon.js の FD_LIST の chase の lv（5つ目の 数を 消すと 閉じる）
//   遊びの 中みは world/qv-scenes-fd-storm.js・絵は client/render/mon-fine-fd5.js と fd-props-storm.js
export const FD_MAPS_STORM = ['famdun_s', 'famdun_s2']; // あらしの 地図（run.slot）
export const FD_RAI = 'fd_raiga', FD_FU = 'fd_fuuga', FD_RAI_NAME = 'ライガ', FD_FU_NAME = 'フウガ';
export const FD_ROOMS_STORM = {
  michi: { t: '声の道案内', s: '案内役にしか、道は見えない！' },
  kuzure: { t: 'くずれる床', s: '踏んだ床は消える。追い詰めろ！' },
};
const WOLF = {
  lv: 60, hp: 5200, mp: 999, str: 150, def: 80, agi: 70, mag: 100, exp: 0, gold: 0,
  race: 'beast', size: 'l', hit: 'claw', region: 1, boss: true, turns: 1, dexExtra: true,
  resist: { fire: 1, ice: 1, wind: 1, blast: 1, bolt: 1, light: 1, dark: 1, poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 }, drops: {},
};
export const MONSTERS_STORM = {
  [FD_RAI]: { ...WOLF, name: FD_RAI_NAME, actions: [{ w: 3, id: 'fd_rkiba' }, { w: 2, id: 'fd_rrai', cond: 'notRecent:fd_rrai' }, { w: 1, id: 'attack' }], desc: '雷をまとった黒いおおかみ。あらしの夜にだけ、相棒のフウガと森へ降りてくる。片方が捕まっても、必ず助けにもどる。' },
  [FD_FU]: { ...WOLF, name: FD_FU_NAME, actions: [{ w: 3, id: 'fd_ftsume' }, { w: 2, id: 'fd_ftatsu', cond: 'notRecent:fd_ftatsu' }, { w: 1, id: 'fd_fhoe', cond: 'notRecent:fd_fhoe' }, { w: 1, id: 'attack' }], desc: '風をまとった灰色のおおかみ。足音がしない。ライガとは反対の方へ走って、追う人を引き離す。' },
};
// 強さの 形は チョロマルの 技と 同じ（言葉と 絵だけ ちがう）
const phys = (mult) => ({ type: 'phys', mult });
export const ABILITIES_STORM = {
  fd_rkiba: { name: '雷の牙', kind: 'monster', mp: 0, target: 'enemy', effect: phys(1.5), cast: '{a}は、光る牙で{t}にかみついた！', anim: 'slash_multi', desc: '雷をまとった牙で、1人に大きなダメージ。' },
  fd_rrai: { name: '落雷', kind: 'monster', mp: 0, target: 'enemies', effect: phys(0.75), cast: '{a}がほえると、雷が落ちた！', anim: 'hit_all', desc: '雷を落として、みんなにダメージ。' },
  fd_ftsume: { name: '風の爪', kind: 'monster', mp: 0, target: 'enemy', effect: phys(1.5), cast: '{a}の姿が消えた！　{t}の後ろだ！', anim: 'slash_multi', desc: '目に見えない速さで、1人に大きなダメージ。' },
  fd_ftatsu: { name: '黒い竜巻', kind: 'monster', mp: 0, target: 'enemies', effect: phys(0.75), cast: '{a}は、黒い竜巻を起こした！', anim: 'hit_all', desc: '竜巻で、みんなにダメージ。' },
  fd_fhoe: { name: 'あらしの遠ぼえ', kind: 'monster', mp: 0, target: 'enemies', effect: { type: 'status', status: 'blind', chance: 0.25, turns: [2, 2] }, cast: '{a}の遠ぼえで、雨が横なぐりになった！', anim: 'breath', desc: '雨で、みんなの目をくらませることがある。' },
};
// ★5の 初クリア: 乗り物（速さは ほかの 地上の 乗り物と 同じ。強くない）
export const FD_STORM_RIDE = 'fd_storm_wolf';
export const VEHICLES_STORM = { [FD_STORM_RIDE]: { name: 'あらしのおおかみ', price: 9000, jobs: [], gift: true, desc: 'あらしの森で認めてくれた、黒いおおかみ。背中のたてがみに、小さな雷が走る。' } };
export const FD_STORM_TITLE = 'あらしを追う者';
