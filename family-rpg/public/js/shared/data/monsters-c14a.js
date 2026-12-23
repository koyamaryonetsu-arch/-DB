// 第4部 第3章 第1幕「霧の向こう」の 魔物・中ボス・幕の ボス（B: 戦い。docs/plan-part4.md の 16-3）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない（じゅんかんを さける）
// 姿の 絵は C班（MONSTER_ART・MON_FINE に この id で 入れると、下の かりの 絵〈art・box・tint〉は 使われない）。ボスの しかけは shared/battle-c14a.js
//
// 出現表（encounters-c14a.js）: t14a_road（谷の道。Lv147）・t14a_store（空っぽの大倉。Lv148）
// ふつうの 魔物 6しゅ（どれも 仲間に なる。region: 7。box … 見た目の 大きさ［はば, 高さ］）
//   道 … おさらくん・きりわらべ ／ 大倉 … からぶくろ・つられネズミ・おさじ兵・ころがりダル
//
// ・中ボス「大ネズミのガブロク」（大倉の とちゅう。Lv148。笛の 音に つられて いる だけの、食いしんぼう）
//   1. 前ぶれ「笛の音に、耳をすませた…」（攻撃 しない）→ つぎの 番に 子ネズミを 呼ぶ
//   2. 前ぶれの 間に ねむり・沈黙・音の 技（歌・太鼓・おたけび など）を 使うと、笛の 音が 聞こえなく なって 止まる（しくみは これ 1つ）
//   3. HP が 1 に なると 目が 覚める（たおさない。勝ち）
// ・幕の ボス「笛吹きフエフキン」（屋根うら。Lv149。ハーメルンの 笛ふきの もじり）
//   1. 前ぶれ「○○の曲を、吹き始めた！」（攻撃 しない）→ つぎの 番に、その 曲の こと が 起きる。曲は 3つ:
//      行進の曲 … みんなに 大きな ダメージ（守った 人は 小さい）・子守歌 … 前ぶれの 間に 動いて いない 人・身を 守った 人が ねむる・
//      踊りの曲 … 名前を よばれた 1人が つられて 仲間を なぐる（その 人が 身を 守れば ふんばる）
//      ＝ 行進は みんなで 守る・子守歌は 守らずに 動く・踊りは 名前の 人だけ 守る（しくみは これ 1つ。おぼえれば そなえられる）
//   2. HP が 1 に なると 笛を 下ろす（たおさない。勝ち）
// ・ボスの 数（dmgK・hp・speed・人数の 表）は 第110回の 物さし（docs/plan-r110-power.md の 3）で tools/sim-ch14.mjs を 使って 合わせた

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

// ───── ふつうの 魔物 ─────
export const C14A_ROAD_MON = ['c14a_plate', 'c14a_mist'];
export const C14A_STORE_MON = ['c14a_sack', 'c14a_mouse', 'c14a_spoon', 'c14a_barrel'];
export const C14A_MINIONS = [...C14A_ROAD_MON, ...C14A_STORE_MON];

// 中ボス・よばれて 出る 子ネズミ（数えない 形）・幕の ボス
export const C14A_RAT = 'c14a_bigrat';
export const C14A_PUP = 'c14a_pup';
export const C14A_PIPER = 'c14a_piper';
export const RAT_NAME = '大ネズミのガブロク';
export const RAT_SHORT = 'ガブロク';
export const PIPER_NAME = '笛吹きフエフキン';
export const PIPER_SHORT = 'フエフキン';
export const C14A_BOSSES = [C14A_RAT, C14A_PIPER];
// 笛の 曲（battle-c14a.js の SONGS）
export const C14A_SONGS = ['march', 'lull', 'dance'];

// ボスの 小さな メダル（world/battles.js … たおした 人が まだ もらって いなければ 1まい。c.medalSpots の id）
export const C14A_MEDAL = { [C14A_RAT]: 'boss_c14a_rat', [C14A_PIPER]: 'boss_c14a_piper' };

// ガブロクの しかけ（battle-c14a.js の rat）
//   call … 子ネズミを 呼ぶ（first … はじめの 前ぶれまでの 本体の 番・every … その あと・wait … 耳を すませて いる 間 つぎの 番まで のびる ゲージ・
//     n … 1回に 来る 数・max … いっしょに いられる 数・hp … 子ネズミの HP〈本体の さいだいHP の わりあい〉・
//     cheer … もう いっぱいの 時に 子ネズミの 力が 上がる 倍）
//   few … 人数（家族の キャラの 数）で 合わせる [1人, 2人, 3人, 4人, 5人]（hp・atk）・bare … 仲間なしの 2人・3人・solo … 仲間なしの ひとり・monK … 魔物の 仲間 1体ごと
//   dmgK … ボスの ダメージの 倍率（battle.js の damage。人数の 表 few・bare・solo）・spdK … 人数で かわる 速さ
const RAT = (o) => ({
  kind: 'rat', call: { first: 2, every: 3, wait: 300, n: 2, max: 4, hp: 0.07, cheer: 1.2 },
  few: { hp: [0.8, 0.8, 0.9, 1, 1.1], atk: [1, 0.9, 0.95, 1, 1] },
  bare: { hp: [0.3, 0.64], atk: [0.8, 0.95] },
  solo: { hp: 0.48, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const RAT_DMGK = { k: 1.1, few: [0.95, 1, 1, 1, 1.05], bare: [0.65, 0.85], solo: 0.7 };
const RAT_SPDK = { solo: 0.5 };
const RAT_RES = { ...BOSS_STATUS, fire: 1.2, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0 };

// フエフキンの しかけ（battle-c14a.js の piper）
//   song … 曲を 吹く（first・every … 上と おなじ・wait … 吹いて いる 間 つぎの 番まで のびる ゲージ ＝ そなえる ための 間・
//     march … 行進の 力〈物理。みんな〉・guardCut … 守った 人の わりあい・sleep … 子守歌で ねむる 番の 数・dance … 踊りで 仲間を なぐる 力〈物理。1人〉）
const PIPER = (o) => ({
  kind: 'piper', song: { first: 2, every: 3, wait: 420, march: 0.62, guardCut: 0.35, sleep: [2, 3], dance: 0.44 },
  few: { hp: [0.9, 0.8, 0.9, 1, 1.15], atk: [1, 0.9, 0.95, 1, 1] },
  bare: { hp: [0.52, 0.76], atk: [1, 1] },
  solo: { hp: 0.42, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const PIPER_DMGK = { k: 1.1, few: [0.95, 1, 1, 1, 1], bare: [0.65, 0.85], solo: 0.7 };
const PIPER_SPDK = { solo: 0.5 };
const PIPER_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 0.8, blast: 1.0, bolt: 1.2, light: 1.0, dark: 1.0 };

export const MONSTERS_C14A = {
  // ── 谷の道（霧の 晴れた 所。Lv147）──
  c14a_plate: {
    name: 'おさらくん', lv: 147, hp: 5160, mp: 200, str: 780, def: 580, agi: 300, mag: 460, exp: 13620, gold: 4620,
    race: 'material', size: 's', hit: 'smash', region: 7, art: 'gear_beetle', box: [44, 40], tint: { hueTo: 205, sat: 0.2, light: 1.4 },
    resist: { fire: 0.9, ice: 1.0, wind: 1.0, blast: 1.3, bolt: 1.0, light: 0.8, dark: 1.0, poison: 0, sleep: 0.4, confuse: 0.6 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm14_pl_spin' }, { w: 2, id: 'm14_pl_shine', cond: 'notRecent:m14_pl_shine' }, { w: 1, id: 'attack' }],
    desc: '食卓から、ころころ転がってきたお皿の魔物。上に何か乗せてもらうのを、ずっと待っている。爆発がよく効く。',
  },
  c14a_mist: {
    name: 'きりわらべ', lv: 147, hp: 5020, mp: 280, str: 700, def: 470, agi: 340, mag: 590, exp: 13660, gold: 4640,
    race: 'spirit', size: 's', hit: 'magic', region: 7, art: 'snow_wisp', box: [44, 48], tint: { hueTo: 210, sat: 0.35, light: 1.25 },
    resist: { fire: 1.3, ice: 0.5, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.2, sleep: 0.4, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm14_ms_touch' }, { w: 2, id: 'm14_ms_hide', cond: 'notRecent:m14_ms_hide' }, { w: 1, id: 'attack' }],
    desc: '谷の霧から生まれた、いたずら好きな子。かくれんぼが得意だが、くしゃみで見つかる。炎がよく効く。',
  },

  // ── 空っぽの大倉（1〜3階。Lv148）──
  c14a_sack: {
    name: 'からぶくろ', lv: 148, hp: 5380, mp: 160, str: 820, def: 500, agi: 250, mag: 480, exp: 13780, gold: 4680,
    race: 'undead', size: 'm', hit: 'smash', region: 7, art: 'mimic', box: [50, 54], tint: { hueTo: 38, sat: 0.6, light: 1.1 },
    resist: { fire: 1.3, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 0.7, poison: 0, sleep: 0.4, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_hp', 160] },
    actions: [{ w: 3, id: 'm14_sk_suck' }, { w: 2, id: 'm14_sk_puff', cond: 'notRecent:m14_sk_puff' }, { w: 1, id: 'attack' }],
    desc: '中身がなくなって、おなかをすかせた麦の袋。口を開けて、何でも吸い込もうとする。炎がよく効く。',
  },
  c14a_mouse: {
    name: 'つられネズミ', lv: 148, hp: 4980, mp: 180, str: 800, def: 460, agi: 380, mag: 420, exp: 13720, gold: 4660,
    race: 'beast', size: 's', hit: 'bite', region: 7, art: 'hinezumi', box: [48, 42], tint: { hueTo: 25, sat: 0.35, light: 1.0 },
    resist: { fire: 1.0, ice: 1.3, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.6, sleep: 0.6, confuse: 0.7 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm14_mo_parade' }, { w: 2, id: 'm14_mo_dance', cond: 'notRecent:m14_mo_dance' }, { w: 1, id: 'attack' }],
    desc: '遠くの笛の音に、足が勝手に動いてしまうネズミ。止まりたいのに、列からはなれられない。氷がよく効く。',
  },
  c14a_spoon: {
    name: 'おさじ兵', lv: 148, hp: 5240, mp: 220, str: 840, def: 560, agi: 280, mag: 500, exp: 13840, gold: 4700,
    race: 'plant', size: 'm', hit: 'smash', region: 7, art: 'tsurara_sou', box: [42, 60], tint: { hueTo: 32, sat: 0.7, light: 0.95 },
    resist: { fire: 1.3, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.4, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_str', 160] },
    actions: [{ w: 3, id: 'm14_sp_scoop' }, { w: 2, id: 'm14_sp_soup', cond: 'notRecent:m14_sp_soup' }, { w: 1, id: 'attack' }],
    desc: '大なべをかきまぜていた、木のおさじの兵隊。今日も列を作って、いない料理人を待つ。炎がよく効く。',
  },
  c14a_barrel: {
    name: 'ころがりダル', lv: 148, hp: 5460, mp: 140, str: 850, def: 610, agi: 230, mag: 460, exp: 13880, gold: 4720,
    race: 'material', size: 'm', hit: 'bash', region: 7, art: 'cog_roller', box: [56, 54], tint: { hueTo: 28, sat: 0.7, light: 0.9 },
    resist: { fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.4 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm14_br_roll' }, { w: 2, id: 'm14_br_pop', cond: 'notRecent:m14_br_pop' }, { w: 1, id: 'attack' }],
    desc: '坂を見ると、転がらずにいられない樽。止まり方は、だれにも教わっていない。雷がよく効く。',
  },

  // ── 中ボス: 大ネズミのガブロク（大倉の とちゅう。Lv148）──
  // がぶりつき（1人）・しっぽのムチ（1人）・大きなげっぷ（みんな）・木箱ころがし（みんな）／ とくべつ … 耳を すませる（前ぶれ）→ 子ネズミを 呼ぶ
  [C14A_RAT]: {
    name: RAT_NAME, short: RAT_SHORT, lv: 148, hp: 27000, mp: 9999, str: 2420, def: 480, agi: 290, mag: 1420, exp: 104000, gold: 37500,
    race: 'beast', size: 'xl', boss: true, turns: 1, speed: 5.1, hit: 'bite', art: 'hinezumi', box: [112, 96], tint: { hueTo: 270, sat: 0.3, light: 0.8 },
    dmgK: RAT_DMGK, spdK: RAT_SPDK,
    drops: { bonus: ['star_iron', 'beast_fang'], medal: C14A_MEDAL[C14A_RAT] }, resist: RAT_RES,
    c14a: RAT({ role: 'rat' }),
    actions: [{ w: 3, id: 'm14g_bite' }, { w: 2, id: 'm14g_tail', cond: 'notRecent:m14g_tail' }, { w: 2, id: 'm14g_burp', cond: 'notRecent:m14g_burp' }, { w: 2, id: 'm14g_crate', cond: 'notRecent:m14g_crate' }],
    desc: '大倉にすむネズミの親分。本当は気のいい食いしん坊だが、笛の音がすると、目がうずまきになってしまう。',
  },

  // ── 幕の ボス: 笛吹きフエフキン（屋根うら。Lv149）──
  // 笛のひと突き（1人）・はね回る音ぷ（1人）・つむじ風の調べ（みんな）・調子っぱずれ（みんな）／ とくべつ … 曲を 吹き始める（前ぶれ）→ その 曲
  [C14A_PIPER]: {
    name: PIPER_NAME, short: PIPER_SHORT, lv: 149, hp: 25000, mp: 9999, str: 2480, def: 470, agi: 310, mag: 1460, exp: 204000, gold: 60000,
    race: 'human', size: 'xl', boss: true, turns: 1, speed: 6.8, hit: 'magic', art: 'c13a_grincho', box: [84, 108], tint: { hueTo: 300, sat: 0.6, light: 1.0 },
    dmgK: PIPER_DMGK, spdK: PIPER_SPDK,
    drops: { bonus: ['c14a_flute_shard', 'star_iron'], medal: C14A_MEDAL[C14A_PIPER] }, resist: PIPER_RES,
    c14a: PIPER({ role: 'piper' }),
    actions: [{ w: 3, id: 'm14p_poke' }, { w: 2, id: 'm14p_note', cond: 'notRecent:m14p_note' }, { w: 2, id: 'm14p_gust', cond: 'notRecent:m14p_gust' }, { w: 1, id: 'm14p_off', cond: 'notRecent:m14p_off' }],
    desc: '色とりどりの服を着た、旅の笛吹き。笛を吹くと、動物も食べ物も、みんなついて行ってしまう。約束のお代を、まだもらっていないらしい。',
  },
};

// 数えない 形の 魔物（図鑑・魔物の 数・配合に 出ない … Object.keys に 出ない。monsters.js が addC14aHidden を よぶ）
//   c14a_pup … ガブロクが 呼ぶ 子ネズミ（経験値・お金・落とし物 なし。HP は battle-c14a.js が 本体の わりあいで 決める）
export const C14A_HIDDEN = {
  [C14A_PUP]: {
    name: '子ネズミ', lv: 148, hp: 2000, mp: 999, str: 1500, def: 360, agi: 320, mag: 800, exp: 0, gold: 0,
    race: 'beast', size: 's', boss: false, turns: 1, speed: 1.8, hit: 'bite', noBefriend: true, hidden: true, art: 'hinezumi', box: [36, 32], tint: { hueTo: 25, sat: 0.35, light: 1.0 },
    dmgK: { k: 0.8, few: [0.95, 1, 1, 1, 1], bare: [0.65, 0.85], solo: 0.6 }, spdK: { solo: 0.5 },
    drops: {}, resist: { fire: 1.0, ice: 1.3, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 },
    actions: [{ w: 3, id: 'm14g_nibble' }, { w: 1, id: 'attack' }],
    desc: '笛の音につられて、出てきた子ネズミ。ガブロクの後ろを、ちょろちょろついて回る。',
  },
};
export function addC14aHidden(table) {
  for (const [id, v] of Object.entries(C14A_HIDDEN)) {
    if (Object.prototype.hasOwnProperty.call(table, id)) continue;
    Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
  }
}

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C14A_MAT_DROPS = {
  c14a_plate: ['silver_shard', 3],
  c14a_mist: ['ice_crystal', 3],
  c14a_sack: ['cloud_cotton', 3],
  c14a_mouse: ['beast_fang', 3],
  c14a_spoon: ['earth_root', 3],
  c14a_barrel: ['iron_shard', 3],
};
