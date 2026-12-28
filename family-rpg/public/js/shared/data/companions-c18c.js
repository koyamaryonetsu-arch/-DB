// 第6部 第1章 第3幕の 魔物の 仲間（companions.js で まぜる。きまりは companions-c18a.js と おなじ）※ ネタバレ注意
// ・どの 魔物も 自分だけの 技 2つ（m18_〜）・覚え方は 1ぴきずつ ちがう 形・まぜ配合で 生まれる（mix）・系統配合の 子には ならない（noFamily）
// ・ここは ほかの データを import しない
export const FRIENDS_C18C = {
  // 体力・力
  c18c_tsugi: {
    rate: 1 / 17, mix: ['beast', 'spirit'], names: ['ハギレ', 'モコヌノ', 'ツギタ', 'パッチ'],
    growth: { hp: 1.55, mp: 0.65, str: 1.45, def: 1.2, agi: 0.75, mag: 0.45, heal: 0.6 },
    learn: [[1, 'm_bite'], [9, 'm18_ts_patch'], [26, 'm_harden'], [37, 'm18_ts_roll'], [58, 'chikaratame'], [82, 'issen']],
    gear: { weapons: ['claw', 'axe'], armor: ['heavy', 'cloth'], shield: false, head: false },
    note: 'つぎはぎ。仲間になると、だれかの服が破れた日に、自分の布を少し分けてくれる。色は、選べない。',
  },
  // 早い・手数
  c18c_ito: {
    rate: 1 / 16, mix: ['beast'], names: ['プツリ', 'イトマル', 'チョキタ', 'マキオ'],
    growth: { hp: 0.95, mp: 0.8, str: 1.45, def: 0.95, agi: 1.6, mag: 0.5, heal: 0.4 },
    learn: [[1, 'm_bite'], [7, 'm18_ik_snap'], [23, 'mikawashi'], [35, 'm18_ik_ball'], [59, 'issen'], [79, 'chikaratame']],
    gear: { weapons: ['dagger', 'claw'], armor: ['cloth'], shield: false, head: false },
    note: '糸切り虫。仲間になると、ぬい物の終わりに、糸の端を切りに来てくれる。早く来すぎる日もある。',
  },
  // 早い・いやし
  c18c_yonabe: {
    rate: 1 / 20, mix: ['material', 'undead'], names: ['ハリオ', 'ヨナガミ', 'ヌイト', 'マチコ'],
    growth: { hp: 0.95, mp: 1.15, str: 1.15, def: 0.9, agi: 1.45, mag: 0.6, heal: 1.15 },
    learn: [[1, 'm_tackle'], [8, 'm18_yn_run'], [27, 'behoimi'], [38, 'm18_yn_hem'], [62, 'mikawashi'], [84, 'behomara']],
    gear: { weapons: ['dagger', 'staff'], armor: ['cloth', 'robe'], shield: false, head: true },
    note: '夜なべ針。仲間になると、朝、服のボタンが全部そろっている。ありがとうと言うと、部屋のすみに立てかかる。',
  },
  // 魔法・氷と 闇
  c18c_teru: {
    rate: 1 / 21, mix: ['spirit', 'human'], names: ['テルル', 'アメフリ', 'サカサ', 'ポツリ'],
    growth: { hp: 1.0, mp: 1.4, str: 0.45, def: 0.9, agi: 0.95, mag: 1.55, heal: 0.75 },
    learn: [[1, 'gira'], [10, 'm18_te_pour'], [28, 'begirama'], [40, 'm18_te_drip'], [66, 'mikawashi']],
    gear: { weapons: ['staff', 'fan'], armor: ['robe'], shield: false, head: false },
    note: '逆さてるてる。仲間になると、軒下にぶら下がって、明日の雨を先に見ている。晴れにしたい日は、起こしてあげること。',
  },
  // 守り
  c18c_nezumi: {
    rate: 1 / 15, mix: ['beast', 'dragon'], names: ['マキマキ', 'ツナオ', 'ロープ', 'ムスビ'],
    growth: { hp: 1.2, mp: 0.8, str: 1.2, def: 1.4, agi: 1.2, mag: 0.45, heal: 0.6 },
    learn: [[1, 'm_bite'], [8, 'm18_nz_spin'], [22, 'm_harden'], [36, 'm18_nz_knot'], [60, 'gd_wall'], [81, 'issen']],
    gear: { weapons: ['whip', 'claw'], armor: ['gi'], shield: false, head: false },
    note: '綱ねずみ。仲間になると、からまったひもを、一晩でほどいてくれる。しっぽだけは、時々、自分でからまっている。',
  },
  // 光・強める
  c18c_nukegara: {
    rate: 1 / 22, mix: ['spirit', 'material'], names: ['ホヤ', 'ナゴリ', 'シンノスケ', 'アカルタ'],
    growth: { hp: 1.0, mp: 1.5, str: 0.45, def: 0.95, agi: 0.9, mag: 1.45, heal: 0.9 },
    learn: [[1, 'gira'], [9, 'm18_nk_ember'], [25, 'behoimi'], [39, 'm18_nk_shade'], [63, 'begirama'], [85, 'behomara']],
    gear: { weapons: ['staff'], armor: ['robe'], shield: false, head: true },
    note: '灯のぬけがら。仲間になると、夜のろう下に、だまって立っていてくれる。明るくはない。けれど、こわくなくなる。',
  },
};
for (const sp of Object.keys(FRIENDS_C18C)) FRIENDS_C18C[sp].noFamily = true;
