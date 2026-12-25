// 第5部 第2章 第1幕「熱いおとなり、寒いおとなり」の 魔物の 仲間（companions.js で まぜる。きまりは companions-c15a.js と おなじ）
// ・どの 魔物も 自分だけの 技 2つ（m16_〜）・覚え方は 1ぴきずつ ちがう 形・まぜ配合で 生まれる（mix）・系統配合の 子には ならない（noFamily）
// ・rate は どれも 1回の 戦いで 5% より 上（メインの 約束: 4.5% いじょう）
// ・ここは ほかの データを import しない
export const FRIENDS_C16A = {
  // かたい・みんなを 温める
  c16a_pebble: {
    rate: 1 / 14, mix: ['dragon'], names: ['ホカイシ', 'ぽかすけ', 'アンカ', 'やけまる'],
    growth: { hp: 1.3, mp: 0.8, str: 1.2, def: 1.6, agi: 0.5, mag: 0.6, heal: 0.5 },
    learn: [[1, 'm_tackle'], [8, 'm16_pb_roll'], [23, 'm_harden'], [40, 'm16_pb_warm'], [66, 'gd_wall']],
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'ヤケイシ。仲間になると、寒い夜は、寝袋の足元に入ってくれる。小さい石たちも、ならんで入る。',
  },
  // 氷・会心
  c16a_icicle: {
    rate: 1 / 15, mix: ['slime'], names: ['ツララちゃん', 'さかさん', 'ピキーン', 'しずくまる'],
    growth: { hp: 0.95, mp: 1.1, str: 1.15, def: 0.8, agi: 1.2, mag: 1.3, heal: 0.4 },
    learn: [[1, 'hyado'], [6, 'm16_ic_drop'], [20, 'hyadaruko'], [36, 'm16_ic_drip'], [58, 'issen']],
    gear: { weapons: ['spear', 'dagger'], armor: ['cloth'], shield: false, head: false },
    note: 'ツララン。仲間になると、天井にぶら下がって寝る。朝、「おはよう」を、さかさまに言う。',
  },
  // 早い・火と氷
  c16a_half: {
    rate: 1 / 16, mix: ['spirit'], names: ['ハンコ', 'なつふゆ', 'どっちーぬ', 'まんなか'],
    growth: { hp: 1.05, mp: 0.9, str: 1.3, def: 0.8, agi: 1.5, mag: 0.9, heal: 0.4 },
    learn: [[1, 'm_bite'], [7, 'm16_hf_tail'], [21, 'piorimu'], [33, 'm16_hf_which'], [52, 'mikawashi'], [75, 'issen']],
    gear: { weapons: ['claw'], armor: ['cloth'], shield: false, head: false },
    note: 'ハンブンコ。仲間になると、おやつも、左手と右手に半分ずつ持つ。どちらから食べるかで、また、なやむ。',
  },
  // 風・手当て
  c16a_bird: {
    rate: 1 / 14, mix: ['material'], names: ['しわしわ', 'ユザメン', 'フヤケ', 'クチュン'],
    growth: { hp: 1.05, mp: 1.3, str: 0.7, def: 0.9, agi: 1.1, mag: 1.2, heal: 1.0 },
    learn: [[1, 'hoimi'], [9, 'm16_bd_sneeze'], [24, 'behoimi'], [35, 'm16_bd_wing'], [49, 'kiarii'], [71, 'behomara']],
    gear: { weapons: ['staff', 'fan'], armor: ['cloth'], shield: false, head: false },
    note: 'ユザメドリ。仲間になると、おふろの後に、必ずだれかの手ぬぐいを借りる。返す時は、びしょびしょ。',
  },
  // 魔法・目かくし
  c16a_steam: {
    rate: 1 / 13, mix: ['beast'], names: ['ホワン', 'ゆげすけ', 'もわりん', 'ほっぺさん'],
    growth: { hp: 1.1, mp: 1.25, str: 0.5, def: 0.9, agi: 1.0, mag: 1.45, heal: 0.6 },
    learn: [[1, 'gira'], [5, 'm16_st_fog'], [18, 'manusa'], [31, 'm16_st_cheek'], [56, 'begirama']],
    gear: { weapons: ['staff'], armor: ['cloth'], shield: false, head: false },
    note: 'ユゲマル。仲間になると、窓をくもらせて、指で絵をかく。描いてあるのは、たいてい、家族の顔。',
  },
  // どっしり・のんびり
  c16a_toad: {
    rate: 1 / 16, mix: ['undead'], names: ['ノボさん', 'ゲコ吉', 'ながゆ', 'ひゃくかぞえ'],
    growth: { hp: 1.6, mp: 0.8, str: 1.3, def: 1.1, agi: 0.6, mag: 0.8, heal: 0.4 },
    learn: [[1, 'm_tackle'], [10, 'm16_td_towel'], [28, 'chikaratame'], [44, 'm16_td_croak'], [63, 'baikiruto'], [82, 'gd_wall']],
    gear: { weapons: ['bat'], armor: ['cloth'], shield: false, head: false },
    note: 'ノボセガエル。仲間になると、おふろから、なかなか出てこない。みんなで、外から百まで数える。',
  },
};
for (const sp of Object.keys(FRIENDS_C16A)) FRIENDS_C16A[sp].noFamily = true;
