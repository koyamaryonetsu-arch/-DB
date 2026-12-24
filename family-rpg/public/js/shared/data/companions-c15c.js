// 第5部 第1章 第3幕「ドンドコ村」の 魔物の 仲間（companions.js で まぜる。きまりは companions-c15a.js と おなじ）
// ・どの 魔物も 自分だけの 技 2つ（m15_〜）・覚え方は 1ぴきずつ ちがう 形・まぜ配合で 生まれる（mix）・系統配合の 子には ならない（noFamily）
// ・ここは ほかの データを import しない
export const FRIENDS_C15C = {
  // 太鼓で なぐる・みんなを 応援
  c15c_frog: {
    rate: 1 / 14, mix: ['slime'], names: ['ポンポコ', 'ドンちゃん', 'ケロドン', 'はらつづみ'],
    growth: { hp: 1.35, mp: 0.8, str: 1.4, def: 1.05, agi: 0.8, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_tackle'], [8, 'm15_fr_drum'], [23, 'chikaratame'], [39, 'm15_fr_beat'], [62, 'baikiruto']],
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'タイコガエル。仲間になると、おなかの音で、みんなより先に、ごはんの時間を知らせる。',
  },
  // くすぐる・木の実を 投げる
  c15c_vine: {
    rate: 1 / 16, mix: ['beast'], names: ['ブラリン', 'ツルすけ', 'ぶらんこ', 'こちょ丸'],
    growth: { hp: 1.05, mp: 0.6, str: 1.35, def: 0.8, agi: 1.5, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_swing'], [6, 'm15_vn_tickle'], [20, 'mikawashi'], [35, 'piorimu'], [49, 'm15_vn_fruit'], [75, 'issen']],
    gear: { weapons: ['whip'], armor: ['cloth'], shield: false, head: false },
    note: 'ツルツルヅル。仲間になると、高い所の物を取ってくれるが、ぶらんこを1回させないと返さない。',
  },
  // ぱくっ・夕立
  c15c_flower: {
    rate: 1 / 12, mix: ['spirit'], names: ['かさこ', 'アメフリ', 'パクリン', 'みずたま'],
    growth: { hp: 1.1, mp: 1.25, str: 0.9, def: 1.05, agi: 0.6, mag: 1.35, heal: 0.7 },
    learn: [[1, 'mera'], [5, 'hoimi'], [12, 'm15_ks_munch'], [28, 'behoimi'], [43, 'm15_ks_rain'], [57, 'kiarii'], [80, 'behomara']],
    gear: { weapons: ['staff'], armor: ['cloth'], shield: false, head: false },
    note: 'パックンカサ。仲間になると、雨の日のお迎えに来てくれる。帰り道は、かさの中がせまい。',
  },
  // 切る・みんなを かくす
  c15c_leaf: {
    rate: 1 / 14, mix: ['material'], names: ['ハッパマル', 'こっそり', 'もみじ', 'カサリ'],
    growth: { hp: 1.1, mp: 0.6, str: 1.3, def: 1.5, agi: 0.8, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_harden'], [10, 'm15_lf_edge'], [31, 'mikawashi'], [52, 'm15_lf_hide'], [70, 'gd_wall']],
    gear: { weapons: ['dagger'], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'コノハガクレ。仲間になると、点呼のたびに、いない事になる。いつも、となりにいるのに。',
  },
  // とても 早い・声まね
  c15c_toucan: {
    rate: 1 / 16, mix: ['undead'], names: ['オウムン', 'まねっこ', 'クチバシ', 'ゴハンダ'],
    growth: { hp: 0.9, mp: 0.9, str: 1.25, def: 0.7, agi: 1.7, mag: 0.8, heal: 0.4 },
    learn: [[1, 'm_bite'], [7, 'm15_tc_peck'], [18, 'piorimu'], [33, 'manusa'], [46, 'm15_tc_mimic'], [65, 'mikawashi'], [83, 'issen']],
    gear: { weapons: ['claw'], armor: ['cloth'], shield: false, head: false },
    note: 'マネシドリュウ。仲間になると、だれかのねごとを覚えて、次の朝、みんなの前で言う。',
  },
  // 体当たり・水しぶき
  c15c_otter: {
    rate: 1 / 22, mix: ['plant'], names: ['スベリン', 'ザブザブ', 'ツルッパ', 'たきのぼ'],
    growth: { hp: 1.3, mp: 0.7, str: 1.45, def: 0.9, agi: 1.25, mag: 0.6, heal: 0.4 },
    learn: [[1, 'm_tackle'], [9, 'm15_ot_slide'], [26, 'piorimu'], [41, 'm15_ot_splash'], [59, 'chikaratame'], [77, 'm_avalanche']],
    gear: { weapons: ['claw'], armor: ['cloth'], shield: false, head: false },
    note: 'タキスベリ。仲間になると、階段を見つけるたびに、上まで登って、下まですべる。',
  },
};
for (const sp of Object.keys(FRIENDS_C15C)) FRIENDS_C15C[sp].noFamily = true;
