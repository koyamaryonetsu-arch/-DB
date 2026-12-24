// 第4部 第3章 第2幕「五つめの国」の 魔物の 仲間（companions.js で まぜる）
// ・第26回の きまり: ふつうの 魔物は 1/10〜1/16・強い 魔物は 1/20〜1/24・growth の 合計は 今までの 仲間と おなじ はば（力の 魔物 5.8〜6.1・呪文の 魔物 6.8〜7.3）
// ・第139回の きまり: どの 魔物も 自分だけの 技 2つ（m14_〜）。覚え方（いくつ・いつ・ほかの 技）は 1ぴきずつ ちがう 形に する
// ・mix … 系統まぜ配合で 生まれる 相手の 系統（breed-mix.js）。系統配合（familyPool）の 子には ならない（noFamily）
// ・ここは ほかの データを import しない
export const FRIENDS_C14B = {
  // 早い・何回も: 豆の 兄弟。芽を 出して みんなを 少しずつ 回復
  c14b_bean: {
    rate: 1 / 12, mix: ['slime'], names: ['マメタロ', 'さやまる', 'ポンポン', 'イチニサン'],
    growth: { hp: 0.95, mp: 0.7, str: 1.2, def: 0.85, agi: 1.45, mag: 0.5, heal: 0.4 },
    learn: [[1, 'm_bite'], [5, 'm14_bn_pop'], [16, 'piorimu'], [38, 'm14_bn_sprout'], [57, 'baikiruto'], [74, 'issen']],
    gear: { weapons: ['dagger'], armor: ['cloth'], shield: false, head: false },
    note: 'はじけマメ。仲間になると、節分の日だけは、おし入れから出てこない。',
  },
  // のびる: 巻きついて 遅らせる。大技は 出した あと 遅い
  c14b_vine: {
    rate: 1 / 16, mix: ['spirit'], names: ['グルリン', 'ノビタツ', 'つるきち', 'クルクル丸'],
    growth: { hp: 1.35, mp: 0.5, str: 1.5, def: 0.9, agi: 0.75, mag: 0.5, heal: 0.4 },
    learn: [[1, 'm_swing'], [7, 'm14_vn_wrap'], [33, 'chikaratame'], [66, 'm14_vn_sky']],
    gear: { weapons: ['whip'], armor: ['cloth'], shield: false, head: false },
    note: 'のびのびヅル。仲間になると、高いたなの物を取ってくれるが、ついでに自分もからまる。',
  },
  // 守る: かさで みんなを おおう。角で 投げる
  c14b_beetle: {
    rate: 1 / 10, mix: ['material'], names: ['カジリン', 'アマガサ', 'ハモグ', 'つのまる'],
    growth: { hp: 1.05, mp: 0.6, str: 1.15, def: 1.5, agi: 0.85, mag: 0.45, heal: 0.4 },
    learn: [[1, 'm_harden'], [9, 'm14_bt_toss'], [21, 'mikawashi'], [44, 'm14_bt_umbrella'], [63, 'gd_wall']],
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: '葉っぱかじり。仲間になると、雨の日に、みんなへ葉っぱのかさを配る。かじったあとは気にしない。',
  },
  // 回復と 炎: お茶を ついで、おこると ふっとう
  c14b_teapot: {
    rate: 1 / 20, mix: ['undead'], names: ['おちゃば', 'ユノミ', 'チャチャ', 'ポッポ'],
    growth: { hp: 1.05, mp: 1.3, str: 0.55, def: 1.05, agi: 0.65, mag: 1.2, heal: 1.3 },
    learn: [[1, 'mera'], [2, 'hoimi'], [13, 'm14_pt_boil'], [24, 'behoimi'], [37, 'm14_pt_tea'], [55, 'kiarii'], [79, 'behomara']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'ポットばあや。仲間になると、だれかが帰ってくる少し前に、必ずお茶をわかしている。',
  },
  // ふんわり: ねむらせる・羽を 飛ばす
  c14b_cushion: {
    rate: 1 / 14, mix: ['slime'], names: ['ザブトン', 'フカフカ', 'モコザブ', 'ひるね'],
    growth: { hp: 1.6, mp: 0.6, str: 1.05, def: 1.0, agi: 0.8, mag: 0.55, heal: 0.4 },
    learn: [[1, 'm_tackle'], [10, 'm14_cs_sleepy'], [31, 'kabau'], [49, 'm14_cs_feather'], [72, 'm_avalanche']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'ふかふかザブ。仲間になると、みんなが座ってくれるのを、わくわくしながら待っている。',
  },
  // 重い 一撃と、みんなを 早く・強く
  c14b_clock: {
    rate: 1 / 24, mix: ['dragon'], names: ['ボーンじい', 'フリコ', 'コッチ', 'ひるどき'],
    growth: { hp: 1.15, mp: 0.7, str: 1.4, def: 1.15, agi: 0.6, mag: 0.7, heal: 0.4 },
    learn: [[1, 'm_swing'], [8, 'm14_ck_pendulum'], [18, 'sukara'], [28, 'chikaratame'], [41, 'baikiruto'], [60, 'm14_ck_bong'], [81, 'issen']],
    gear: { weapons: ['spear'], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'ボンボンじいや。仲間になると、朝は必ず起こしてくれる。おやつの時間も、3回くらい教えてくれる。',
  },
};
for (const sp of Object.keys(FRIENDS_C14B)) FRIENDS_C14B[sp].noFamily = true;
