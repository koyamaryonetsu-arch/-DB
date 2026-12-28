// 謎解きの扉（家族ダンジョンの 5つ目の扉）の 決まりと、ボスの 戦い。ほかの 大きな 表は 読まない（monsters.js・abilities.js・encounters.js が ここを 読む）
//   ・遊びは 2つ: 脱出ゲーム（'escape'）と 名探偵（'case'）。扉は 1つ・★と タイムは べつべつ（data/family-dungeon.js の FD_LIST の no 4・5）
//   ・場所の 表は data/mystery-place-e.js・-c.js（地図は maps/mystery-maps.js）／ 土台は world/mystery.js ／ 画面は client/mystery.js
import { MONSTERS_MYC, ABILITIES_MYC } from './mystery-boss-c.js';

export const MY_DOOR = '謎解きの扉';
export const MY_KEYS = { escape: ['e1', 'e2', 'e3', 'e4', 'e5'], case: ['c1', 'c2', 'c3', 'c4', 'c5'] };
export const placeOf = (mode, star) => MY_KEYS[mode][Math.max(1, Math.min(5, star)) - 1];
export const myMap = (key, slot = 0) => `famdun_my_${key}${slot ? 'b' : ''}`; // 2組が 同時に 遊べる
export const isMyMap = (id) => /^famdun_my_/.test(String(id || ''));
export const keyOfMap = (id) => /^famdun_my_([ec]\d)/.exec(String(id || ''))?.[1] || '';
export const MARKS = ['月', '太陽', '星', '花', 'しずく', '炎', '葉'];

// ───── 番人（脱出ゲーム）─────
const BODY = {
  lv: 60, hp: 5200, mp: 999, str: 150, def: 80, agi: 70, mag: 100, exp: 0, gold: 0,
  race: 'material', size: 'l', hit: 'claw', region: 1, boss: true, turns: 1, dexExtra: true,
  resist: { fire: 1, ice: 1, wind: 1, blast: 1, bolt: 1, light: 1, dark: 1, poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 }, drops: {},
};
const acts = (n) => [{ w: 3, id: `my_g${n}a` }, { w: 2, id: `my_g${n}b`, cond: `notRecent:my_g${n}b` }, { w: 1, id: `my_g${n}c`, cond: `notRecent:my_g${n}c` }, { w: 1, id: 'attack' }];
const guard = (n, name, desc, o = {}) => ({ ...BODY, ...o, name, art: `mys_g${n}`, actions: acts(n), desc });
export const MONSTERS_MY = {
  my_g1: guard(1, '錠前の執事', '古い洋館の玄関に立つ執事。頭は大きな錠前で、だれも合う鍵を見た事がない。客が帰る事を、決して許さない。'),
  my_g2: guard(2, '沈黙の潜水士', '海の底の研究所を見張る、潜水服の大男。胸の水そうで光るクラゲが、本当の姿だといううわさがある。'),
  my_g3: guard(3, '刻み目のふくろう', '止まった塔の歯車から生まれた、真ちゅうの大ふくろう。両目の時計が動き出すと、だれも塔から出られない。'),
  my_g4: guard(4, '黄金のひつぎの王', '砂にうもれた墓の主。天秤で客の心を量り、重い者を砂の腕で引き止める。'),
  my_g5: guard(5, '鳥かごの看守', '空にうかぶ牢獄の看守。胸の鳥かごに、つかまえた者の夢を入れて歩く。'),
  ...MONSTERS_MYC,
};
// 強さの 形は どの 番人も 同じ（言葉と 絵だけ ちがう）
const phys = (mult) => ({ type: 'phys', mult }), M = { kind: 'monster', mp: 0 }, blind = { type: 'status', status: 'blind', chance: 0.25, turns: [2, 2] };
const trio = (n, a, b, c) => ({
  [`my_g${n}a`]: { ...M, name: a[0], target: 'enemy', effect: phys(1.5), cast: a[1], anim: a[2] || 'slash_multi', desc: '1人に大きなダメージ。' },
  [`my_g${n}b`]: { ...M, name: b[0], target: 'enemies', effect: phys(0.75), cast: b[1], anim: b[2] || 'hit_all', desc: 'みんなにダメージ。' },
  [`my_g${n}c`]: { ...M, name: c[0], target: 'enemies', effect: blind, cast: c[1], anim: 'breath', desc: 'みんなの目をくらませることがある。' },
});
export const ABILITIES_MY = {
  ...trio(1, ['鍵の剣', '{a}の鍵の剣が、{t}の足元をこじ開けた！'], ['閉館の礼', '{a}が丁寧に礼をすると、重い扉が次々に閉まった！'], ['消える燭台', '{a}は、燭台の火をふき消した！']),
  ...trio(2, ['三つまたのもり', '{a}のもりが、{t}をおそう！'], ['水圧の波', '{a}は、水のかべを押し出した！'], ['暗い泡', '胸の水そうから、黒い泡が吹き出した！']),
  ...trio(3, ['真ちゅうのつめ', '{a}は、音もなく{t}へ舞い降りた！'], ['歯車の羽ばたき', '{a}が羽ばたくと、歯車が飛び散った！'], ['止まった目', '{a}の目の時計が、逆に回り始めた！']),
  ...trio(4, ['裁きのつえ', '{a}は、黄金のつえで{t}を打ち据えた！'], ['砂の腕', '床の砂が大きな腕になり、みんなをなぎ払った！'], ['砂嵐', '{a}は、墓の砂をまき上げた！']),
  ...trio(5, ['くさりの鉄球', '{a}の鉄球が、{t}をめがけて飛んできた！', 'tackle'], ['くさりの輪', '{a}は、長いくさりを振り回した！'], ['青いランタン', '{a}のランタンが、目のくらむ光を放った！']),
  ...ABILITIES_MYC,
};
// 人数の 倍（1〜5人）×段の ちょうせい（1回 2分くらい。tools/sim-mystery-boss.mjs）
export const MY_LV = [30, 90, 150, 165, 175];
const SPD = [1, 1, 1.25, 1.5, 1.7]; // 人が 多い ほど、よく 動く（1発で 倒れない ように、攻撃は その分 ひかえめ）
const PEOPLE = [ // 主の 強さ（★ごと・1〜5人の 時の 倍）。家族の ふつうの 人が 1回目で 勝てる わりあい ★1 95%・★2 85%・★3 70%・★4 55%・★5 40%（tools/sim-mystery-boss.mjs で はかる）
  { hp: [1.3, 1.75, 3, 4.16, 3.99], atk: [1.4, 1.59, 1.56, 1.6, 1.9], spd: SPD },
  { hp: [0.38, 0.54, 0.76, 1, 0.99], atk: [1.51, 2.65, 3.15, 3.85, 4.45], spd: SPD },
  { hp: [0.23, 0.24, 0.33, 0.45, 0.48], atk: [2.67, 4.2, 4.6, 5, 5.7], spd: SPD },
  { hp: [0.24, 0.25, 0.35, 0.49, 0.52], atk: [3.05, 4.95, 5.4, 5.85, 6.75], spd: SPD },
  { hp: [0.28, 0.29, 0.35, 0.49, 0.53], atk: [3.3, 5.45, 6.3, 6.85, 7.65], spd: SPD },
];
export const MY_CASES = ['雪に閉ざされた山荘（容疑者4人）　めやす　レベル30', '夜の豪華客船（容疑者5人）　めやす　レベル90', '古い劇場（容疑者5人）　めやす　レベル150', '霧の島の灯台屋敷（容疑者6人）　めやす　レベル165', '仮面舞踏会の城（容疑者7人）　めやす　レベル175']; // 名探偵の ★ごとの 1行
export const STRONG = 1.05; // 名探偵で 外した 時（体力と 攻撃）
export const FIXED_MY = Object.fromEntries(['e', 'c'].flatMap((k) => MY_LV.map((lv, i) => [`my_${k}${i + 1}`, {
  group: [[`my_${k === 'e' ? 'g' : 'k'}${i + 1}`, 1, 1]], bg: `mys_${k}${i + 1}`, bgm: 'boss', canFlee: false, boss: true, loseOk: true, famOnly: true, enemyLv: lv, enemyCurve: true,
  people: PEOPLE[i],
}]).filter(([, e]) => MONSTERS_MY[e.group[0][0]])));
