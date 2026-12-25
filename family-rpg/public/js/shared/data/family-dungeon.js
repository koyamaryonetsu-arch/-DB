// 家族ダンジョン（家族 2〜5人で 遊ぶ、5〜10分の 小さな ダンジョン）の データ。ほかの ファイルは 読まない
//   入口（ルミナの町の 広場）→ 部屋 2つ（毎回 ちがう）→ 主「チョロマル」（追いかけて 囲む → 戦う → にげる → もう一度）→ 宝箱
//   遊びの 中みは world/qv-scenes-fd.js・にげる 動きは fd-chase.js・戦いの しかけは battle-fd.js・地図は maps/family-dungeon.js
export const FAMILY_DUNGEON_OPEN = false; // 開けると、町に 入口と 案内人が 出る

export const FD_MAPS = ['famdun', 'famdun2']; // 同じ 地図 2つ（2組が 同時に 遊べる）
export const isFdMap = (id) => FD_MAPS.includes(id);
export const FD_NAME = '家族ダンジョン';
export const FD_BOSS = 'fd_nushi', FD_BOSS_NAME = 'チョロマル', FD_MAME = 'fd_mame', FD_MAME_NAME = 'チョロマメ';
export const FD_MAX = 5;

// 強さ（選ぶ だけ。家族や 仲間の 強さに 合わせて 変えない）。lv … めやす
export const FD_TIERS = [
  { id: 1, name: 'ふつう', lv: 40, gold: 1500, mats: [['jou_herb', 2]], big: { gold: 6000, item: ['seed_hp', 1] } },
  { id: 2, name: '強い', lv: 90, gold: 4000, mats: [['jou_herb', 3]], big: { gold: 15000, item: ['seed_hp', 2] } },
  { id: 3, name: 'とても強い', lv: 150, gold: 8000, mats: [['jou_herb', 4]], big: { gold: 30000, item: ['seed_hp', 3] } },
];
export const tierOf = (n) => FD_TIERS[Math.max(0, Math.min(FD_TIERS.length - 1, (Number(n) || 1) - 1))];
export const fdEnc = (tier, last) => `fd_${tier}${last ? 'b' : 'a'}`;

// 部屋の 遊び（説明は 1行だけ）
export const FD_ROOMS = {
  catch: { t: 'つかまえろ！', s: '2人ではさんで、さわろう！' },
};
// 主が 弱点を 見せる 時間（ミリ秒）: もと ＋ 部屋の できばえ（0〜1）ごと
export const FD_WEAK = { base: 5000, room: 6000 };

export const MONSTERS_FD = {
  [FD_BOSS]: {
    name: FD_BOSS_NAME, lv: 40, hp: 5200, mp: 999, str: 150, def: 80, agi: 70, mag: 100, exp: 0, gold: 0,
    race: 'beast', size: 'l', hit: 'claw', region: 1, boss: true, turns: 1,
    resist: { fire: 1, ice: 1, wind: 1, blast: 1, bolt: 1, light: 1, dark: 1, poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 }, drops: {},
    actions: [{ w: 3, id: 'fd_dash' }, { w: 2, id: 'fd_tail', cond: 'notRecent:fd_tail' }, { w: 1, id: 'fd_scarf', cond: 'notRecent:fd_scarf' }, { w: 1, id: 'attack' }],
    desc: '家族ダンジョンの主。すばしっこくて、いたずらが大好き。つかまるのは悔しいけれど、追いかけっこは、もっと好き。',
  },
};
export const ABILITIES_FD = {
  fd_dash: { name: 'びゅんびゅん体当たり', kind: 'monster', mp: 0, target: 'enemy', effect: { type: 'phys', mult: 1.5 }, cast: '{a}は、びゅんびゅん走って、{t}にぶつかった！', anim: 'tackle', desc: '走り回って、1人に大きなダメージ。' },
  fd_tail: { name: '星のしっぽ', kind: 'monster', mp: 0, target: 'enemies', effect: { type: 'phys', mult: 0.75 }, cast: '{a}は、星のしっぽをぐるんと回した！', anim: 'hit_all', desc: 'しっぽを回して、みんなにダメージ。' },
  fd_scarf: { name: 'マフラーばたばた', kind: 'monster', mp: 0, target: 'enemies', effect: { type: 'status', status: 'blind', chance: 0.25, turns: [2, 2] }, cast: '{a}は、マフラーをばたばたさせて、砂ぼこりを上げた！', anim: 'breath', desc: '砂ぼこりで、みんなの目をくらませることがある。' },
};
// 人数ごとの 倍（1〜5人）。人数と 段 だけで きまる
const PEOPLE = { hp: [0.45, 1, 1.5, 2, 2.5], atk: [0.75, 1, 1.05, 1.1, 1.15] };
export const FIXED_FD = Object.fromEntries(FD_TIERS.flatMap((t) => [0, 1].map((last) => [fdEnc(t.id, last), {
  group: [[FD_BOSS, 1, 1]], bg: 'forest', bgm: last ? 'boss' : 'battle_strong', canFlee: false, boss: true, loseOk: true, famOnly: true, enemyLv: t.lv, enemyCurve: true, people: PEOPLE,
}])));

export function hideFd(table, add, open = FAMILY_DUNGEON_OPEN) {
  if (!open) for (const k of Object.keys(add)) if (Object.hasOwn(table, k)) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
