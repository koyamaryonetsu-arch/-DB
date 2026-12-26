// おいかけっこの森 ★4「夜の遊園地」の データ（部屋の 名前・主・技・見た目装備・称号）。fd-storm.js だけ 読む（family-dungeon.js と items-fd.js が 読む）
//   ★4を 出す・閉じる … family-dungeon.js の FD_LIST の chase の lv（4つ目の 数を 消すと 閉じる。ここは そのままで よい）
//   遊びの 中みは world/qv-scenes-fd-night.js・絵は client/render/mon-fine-fd4.js と fd-props-night.js
import { FD_STORM_TITLE } from './fd-storm.js';
export const FD_MAPS_NIGHT = ['famdun_n', 'famdun_n2']; // 夜の 地図（★1〜3の 地図とは べつ。run.slot）
export const FD_KURO = 'fd_kuro', FD_KURO_NAME = 'クロマク', FD_YORU = 'fd_yoru';
export const FD_LIFE = { 4: 3, 5: 2 }; // 家族の ハート（★ごと。ない ★は 失敗が ない）
// 部屋（説明は 1行だけ）
export const FD_ROOMS_NIGHT = {
  yoru: { t: 'ちょうちんの夜道', s: '鬼を避けて、鍵を集めろ！' },
  tomare: { t: '止まれ！', s: '像が見ている間は、動くな！' },
};
export const MONSTERS_NIGHT = {
  [FD_KURO]: {
    name: FD_KURO_NAME, lv: 60, hp: 5200, mp: 999, str: 150, def: 80, agi: 70, mag: 100, exp: 0, gold: 0,
    race: 'undead', size: 'l', hit: 'claw', region: 1, boss: true, turns: 1, dexExtra: true,
    resist: { fire: 1, ice: 1, wind: 1, blast: 1, bolt: 1, light: 1, dark: 1, poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 }, drops: {},
    actions: [{ w: 3, id: 'fd_kclaw' }, { w: 2, id: 'fd_kmaku', cond: 'notRecent:fd_kmaku' }, { w: 1, id: 'fd_kdark', cond: 'notRecent:fd_kdark' }, { w: 1, id: 'attack' }],
    desc: '閉園した遊園地に、夜だけ現れる座長。黒い幕にかくれ、赤いちょうちんを下げて、客が残っていないか見て回る。',
  },
};
// 強さの 形は チョロマルの 技と 同じ（言葉と 絵だけ ちがう）
export const ABILITIES_NIGHT = {
  fd_kclaw: { name: '暗がりの爪', kind: 'monster', mp: 0, target: 'enemy', effect: { type: 'phys', mult: 1.5 }, cast: '{a}の長い爪が、暗がりから{t}をねらう！', anim: 'slash_multi', desc: '暗がりから、1人に大きなダメージ。' },
  fd_kmaku: { name: '黒い幕', kind: 'monster', mp: 0, target: 'enemies', effect: { type: 'phys', mult: 0.75 }, cast: '{a}は、黒い幕でみんなを包んだ！', anim: 'hit_all', desc: '幕を広げて、みんなにダメージ。' },
  fd_kdark: { name: '消灯', kind: 'monster', mp: 0, target: 'enemies', effect: { type: 'status', status: 'blind', chance: 0.25, turns: [2, 2] }, cast: '{a}は、明かりを全部消した！', anim: 'breath', desc: '明かりを消して、みんなの目をくらませることがある。' },
};
// 初めて クリアした 時の 見た目装備（強くない）と 称号（記録から 出すので、セーブには 足さない）
export const FD_NIGHT_PRIZES = { 4: 'fdf_kurohat', 5: 'fdf_raihelm' };
export const FD_TITLES = { 4: '夜の遊園地の案内人', 5: FD_STORM_TITLE };
