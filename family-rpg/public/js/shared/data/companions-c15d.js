// 第5部 第1章 第4幕「大あごの王」の 魔物の 仲間（companions.js で まぜる。きまりは companions-c15a.js と おなじ）
// ・どの 魔物も 自分だけの 技 2つ（m15_〜）・覚え方は 1ぴきずつ ちがう 形・まぜ配合で 生まれる（mix）・系統配合の 子には ならない（noFamily）
// ・ここは ほかの データを import しない
export const FRIENDS_C15D = {
  // とても かたい・みんなを 守る
  c15d_skull: {
    rate: 1 / 14, mix: ['beast'], names: ['アバラン', 'ほねやどん', 'カポちゃん', 'おうちくん'],
    growth: { hp: 1.35, mp: 0.7, str: 1.2, def: 1.6, agi: 0.5, mag: 0.5, heal: 0.4 },
    learn: [[1, 'm_harden'], [9, 'm15_sk_drop'], [24, 'gd_wall'], [42, 'm15_sk_house'], [64, 'baikiruto']],
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'ホネカブリ。仲間になると、雨の日は、だれかを骨の家に入れてくれる。足は、だいたいはみ出す。',
  },
  // 走る・鳴らす
  c15d_club: {
    rate: 1 / 16, mix: ['material'], names: ['ガラちゃん', 'カラコロ', 'しゃらしゃ', 'マラカ'],
    growth: { hp: 1.05, mp: 0.8, str: 1.35, def: 0.8, agi: 1.45, mag: 0.6, heal: 0.4 },
    learn: [[1, 'm_bite'], [8, 'm15_cl_spin'], [21, 'piorimu'], [37, 'm15_cl_rattle'], [55, 'mikawashi'], [78, 'issen']],
    gear: { weapons: ['claw'], armor: ['cloth'], shield: false, head: false },
    note: 'ガラガラシッポ。仲間になると、夜中にトイレへ行くたびに、みんなが目を覚ます。',
  },
  // 風・手当て
  c15d_vulture: {
    rate: 1 / 14, mix: ['spirit'], names: ['ホウキ先生', 'きれいずき', 'サッサ', 'ピカ番長'],
    growth: { hp: 1.05, mp: 1.3, str: 0.7, def: 0.9, agi: 1.0, mag: 1.2, heal: 1.1 },
    learn: [[1, 'hoimi'], [7, 'm15_vu_sweep'], [22, 'behoimi'], [34, 'm15_vu_check'], [48, 'kiarii'], [72, 'behomara']],
    gear: { weapons: ['staff', 'fan'], armor: ['cloth'], shield: false, head: false },
    note: 'ソラノソウジヤ。仲間になると、荷物をいつも、大きい順にならべてくれる。食べかけも、しまわれる。',
  },
  // 砂・かくれる
  c15d_dust: {
    rate: 1 / 12, mix: ['slime'], names: ['ハックン', 'もくもく', 'すなぼう', 'クシュン'],
    growth: { hp: 1.15, mp: 1.2, str: 0.5, def: 0.9, agi: 1.0, mag: 1.4, heal: 0.6 },
    learn: [[1, 'mera'], [6, 'm15_du_sneeze'], [19, 'manusa'], [32, 'm15_du_hide'], [58, 'mikawashi']],
    gear: { weapons: ['staff'], armor: ['cloth'], shield: false, head: false },
    note: 'スナケムリン。仲間になると、こしょうを見ただけで、少し広がる。拾い集めるのは、みんなの仕事。',
  },
  // かたい・光
  c15d_beetle: {
    rate: 1 / 16, mix: ['dragon'], names: ['ツヤまる', 'ピカリ', 'きゅっきゅ', 'かがみん'],
    growth: { hp: 1.1, mp: 0.9, str: 1.15, def: 1.45, agi: 0.7, mag: 0.9, heal: 0.4 },
    learn: [[1, 'm_tackle'], [10, 'm15_bt_tackle'], [27, 'm_harden'], [45, 'm15_bt_shine'], [69, 'gd_wall']],
    gear: { weapons: ['dagger'], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'ホネミガキ。仲間になると、なべを顔がうつるまでみがく。そして、ごはんの時間を忘れる。',
  },
  // とても 早い・会心
  c15d_raptor: {
    rate: 1 / 22, mix: ['undead'], names: ['カゲまる', 'ヨルノスケ', 'クロッカ', 'ぷるぷる'],
    growth: { hp: 1.05, mp: 0.7, str: 1.5, def: 0.7, agi: 1.7, mag: 0.6, heal: 0.4 },
    learn: [[1, 'm_bite'], [5, 'm15_rp_dash'], [17, 'mikawashi'], [30, 'm15_rp_glare'], [51, 'chikaratame'], [68, 'piorimu'], [84, 'issen']],
    gear: { weapons: ['claw'], armor: ['cloth'], shield: false, head: false },
    note: 'カゲバシリ。仲間になると、こわい話の夜は、だれかの寝袋に入ってくる。朝には、知らん顔。',
  },
};
for (const sp of Object.keys(FRIENDS_C15D)) FRIENDS_C15D[sp].noFamily = true;
