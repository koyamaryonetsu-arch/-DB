// 第6部 第1章 第2幕の 魔物の 仲間（companions.js で まぜる。きまりは companions-c18a.js と おなじ）※ ネタバレ注意
// ・どの 魔物も 自分だけの 技 2つ（m18_〜）・覚え方は 1ぴきずつ ちがう 形・まぜ配合で 生まれる（mix）・系統配合の 子には ならない（noFamily）
// ・ここは ほかの データを import しない
export const FRIENDS_C18B = {
  // 力・全体
  c18b_kagi: {
    rate: 1 / 16, mix: ['dragon'], names: ['フック', 'ツルベエ', 'モチアゲ', 'カギマル'],
    growth: { hp: 1.2, mp: 0.7, str: 1.5, def: 1.15, agi: 1.05, mag: 0.5, heal: 0.4 },
    learn: [[1, 'm_tackle'], [8, 'm18_kg_hook'], [27, 'chikaratame'], [38, 'm18_kg_swing'], [63, 'issen'], [81, 'm_harden']],
    gear: { weapons: ['claw', 'axe'], armor: ['heavy'], shield: false, head: false },
    note: 'つりかぎ。仲間になると、重い荷物を、だまって持ってくれる。いらない時も持ち上げるので、下ろしてと言うこと。',
  },
  // いやし・闇
  c18b_uwagi: {
    rate: 1 / 20, mix: ['human', 'undead'], names: ['コート', 'ソデル', 'ヌクミ', 'ウラジ'],
    growth: { hp: 1.15, mp: 1.25, str: 0.55, def: 1.0, agi: 0.9, mag: 1.2, heal: 1.3 },
    learn: [[1, 'gira'], [9, 'm18_uw_sleeve'], [25, 'behoimi'], [36, 'm18_uw_lining'], [60, 'mikawashi'], [83, 'behomara']],
    gear: { weapons: ['staff', 'fan'], armor: ['robe', 'cloth'], shield: false, head: 'hat' },
    note: 'からっぽの上着。仲間になると、寒い夜は、だれかの肩にかかっている。朝には、自分でたたまって待つ。',
  },
  // 早い・補助
  c18b_ita: {
    rate: 1 / 15, mix: ['slime'], names: ['イタチ', 'ワタリ', 'ハシル', 'トントン'],
    growth: { hp: 1.0, mp: 0.9, str: 1.3, def: 0.95, agi: 1.55, mag: 0.6, heal: 0.6 },
    learn: [[1, 'm_bite'], [7, 'm18_it_dash'], [22, 'mikawashi'], [34, 'm18_it_bridge'], [57, 'chikaratame'], [78, 'issen']],
    gear: { weapons: ['dagger', 'claw'], armor: ['cloth'], shield: false, head: false },
    note: '板ばしり。仲間になると、道の白い線の上だけを歩く。とぎれた所では、次の線まで、板を一枚置いてくれる。',
  },
  // 魔法・雷と 風
  c18b_bin: {
    rate: 1 / 21, mix: ['slime', 'spirit'], names: ['ラムネ', 'ソラビン', 'ゴロタ', 'シケリ'],
    growth: { hp: 0.95, mp: 1.4, str: 0.45, def: 0.85, agi: 1.15, mag: 1.55, heal: 0.6 },
    learn: [[1, 'gira'], [10, 'm18_bn_uncork'], [29, 'begirama'], [41, 'm18_bn_bolt'], [68, 'mikawashi']],
    gear: { weapons: ['staff'], armor: ['robe'], shield: false, head: false },
    note: 'びん詰めの嵐。仲間になると、明日の天気を、びんの中で先に見せてくれる。栓は、自分で開けるまで待つこと。',
  },
  // 守り
  c18b_yado: {
    rate: 1 / 17, mix: ['beast', 'material'], names: ['ヤドリ', 'ビイドロ', 'カタヅケ', 'チョキナ'],
    growth: { hp: 1.4, mp: 0.8, str: 1.2, def: 1.6, agi: 0.55, mag: 0.7, heal: 0.7 },
    learn: [[1, 'm_bite'], [10, 'm18_yd_pinch'], [24, 'm_harden'], [39, 'm18_yd_glint'], [59, 'gd_wall'], [80, 'chikaratame']],
    gear: { weapons: ['bat', 'axe'], armor: ['heavy'], shield: true, head: false },
    note: 'ガラスのやどかり。仲間になると、家の窓を、毎朝みがいてくれる。気に入ったびんは、かくしておく事。',
  },
  // 光・強める
  c18b_tegami: {
    rate: 1 / 22, mix: ['undead', 'spirit'], names: ['アテナシ', 'ハイケイ', 'キッテ', 'フウトウ'],
    growth: { hp: 1.05, mp: 1.35, str: 0.55, def: 0.9, agi: 0.95, mag: 1.45, heal: 1.0 },
    learn: [[1, 'gira'], [9, 'm18_tg_paper'], [26, 'behoimi'], [35, 'm18_tg_stamp'], [61, 'begirama'], [86, 'behomara']],
    gear: { weapons: ['staff', 'fan'], armor: ['robe'], shield: false, head: 'hat' },
    note: '宛名なし。仲間になると、家族の名前を、一人ずつ聞いてくる。書き終わると、少しだけ、背がのびる。',
  },
};
for (const sp of Object.keys(FRIENDS_C18B)) FRIENDS_C18B[sp].noFamily = true;
