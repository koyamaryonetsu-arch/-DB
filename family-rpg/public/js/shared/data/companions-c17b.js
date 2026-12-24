// 第5部 第3章 第2幕「ねむる卵の船」の 魔物の 仲間（companions.js で まぜる。きまりは companions-c17a.js と おなじ）
export const FRIENDS_C17B = {
  // 光の 魔法・いやし
  c17b_lamp: {
    rate: 1 / 20, mix: ['material'], names: ['ポッポ', 'あかりん', 'ルクス', 'ともしび'],
    growth: { hp: 1.0, mp: 1.35, str: 0.55, def: 0.95, agi: 1.15, mag: 1.4, heal: 0.9 },
    learn: [[1, 'gira'], [9, 'm17b_lp_glow'], [23, 'm17b_lp_night'], [44, 'behoimi'], [66, 'begirama']],
    gear: { weapons: ['staff', 'fan'], armor: ['robe'], shield: false, head: false },
    note: 'ミマワリン。仲間になると、夜中のトイレに、ついて来てくれる。ドアの前で、ちゃんと待っている。',
  },
  // 守り・体力
  c17b_dust: {
    rate: 1 / 14, mix: ['beast'], names: ['もふまる', 'フワリ', 'ころもん', 'わたすけ'],
    growth: { hp: 1.5, mp: 0.8, str: 1.2, def: 1.4, agi: 0.6, mag: 0.55, heal: 0.85 },
    learn: [[1, 'm_tackle'], [6, 'm17b_ds_achoo'], [20, 'm_harden'], [36, 'm17b_ds_fluff'], [58, 'gd_wall'], [79, 'behomara']],
    gear: { weapons: ['bat', 'axe'], armor: ['heavy'], shield: true, head: false },
    note: 'ホコリン。仲間になると、なくした靴下を、体の中から出してくれる。洗うと、一回り小さくなる。',
  },
  // 力・はさみ
  c17b_snip: {
    rate: 1 / 16, mix: ['plant'], names: ['まるがり', 'チョッキン', 'ニワシ', 'トピア'],
    growth: { hp: 1.15, mp: 0.7, str: 1.5, def: 1.15, agi: 1.15, mag: 0.55, heal: 0.4 },
    learn: [[1, 'm_bite'], [10, 'm17b_sn_snip'], [26, 'chikaratame'], [39, 'm17b_sn_shape'], [61, 'mikawashi'], [82, 'issen']],
    gear: { weapons: ['claw', 'sword'], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'カリコット。仲間になると、おにぎりも、雪玉も、真ん丸にしてくれる。三角のおにぎりは、がまんしている。',
  },
  // 早い・風と みつ
  c17b_petal: {
    rate: 1 / 21, mix: ['spirit'], names: ['はなまる', 'ミツ', 'ブンタ', 'ペタル'],
    growth: { hp: 0.95, mp: 1.3, str: 0.65, def: 0.85, agi: 1.45, mag: 1.3, heal: 0.85 },
    learn: [[1, 'gira'], [8, 'm17b_pt_storm'], [22, 'piorimu'], [40, 'm17b_pt_honey'], [64, 'begirama']],
    gear: { weapons: ['staff', 'fan'], armor: ['robe'], shield: false, head: false },
    note: 'ハナハコビ。仲間になると、朝、まくらの横に花が置いてある。だれの誕生日も、一日もまちがえない。',
  },
};
for (const sp of Object.keys(FRIENDS_C17B)) FRIENDS_C17B[sp].noFamily = true;
