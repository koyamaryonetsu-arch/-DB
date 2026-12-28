// 第6部 第1章 第1幕の 魔物の 仲間（companions.js で まぜる。きまりは companions-c17a.js と おなじ）※ ネタバレ注意
// ・どの 魔物も 自分だけの 技 2つ（m18_〜）・覚え方は 1ぴきずつ ちがう 形・まぜ配合で 生まれる（mix）・系統配合の 子には ならない（noFamily）
// ・ここは ほかの データを import しない
export const FRIENDS_C18A = {
  // 早い・力
  c18a_tako: {
    rate: 1 / 16, mix: ['dragon'], names: ['イトキレ', 'カザミネ', 'タケホネ', 'オオダコ'],
    growth: { hp: 1.0, mp: 0.9, str: 1.35, def: 0.85, agi: 1.5, mag: 0.7, heal: 0.4 },
    learn: [[1, 'm_bite'], [8, 'm18_tk_dive'], [24, 'mikawashi'], [36, 'm18_tk_read'], [61, 'chikaratame'], [82, 'issen']],
    gear: { weapons: ['dagger', 'fan'], armor: ['cloth'], shield: false, head: false },
    note: 'はぐれ凧。仲間になると、だれかが糸を持つまで、出発しようとしない。切れた所は、自分で結び直してある。',
  },
  // いやし・水
  c18a_fumi: {
    rate: 1 / 20, mix: ['spirit'], names: ['フミノ', 'アテナ', 'シオリ', 'ナギサ'],
    growth: { hp: 1.05, mp: 1.45, str: 0.55, def: 0.8, agi: 0.95, mag: 1.3, heal: 1.4 },
    learn: [[1, 'gira'], [11, 'm18_fm_ink'], [23, 'behoimi'], [37, 'm18_fm_light'], [64, 'behomara']],
    gear: { weapons: ['staff'], armor: ['robe'], shield: false, head: false },
    note: '文くらげ。仲間になると、手紙を一通だけ、あずけてくれる。読めなくても、ぬらさずに持っていると、よく懐く。',
  },
  // 力・風
  c18a_ho: {
    rate: 1 / 15, mix: ['spirit'], names: ['ホロ', 'マスト', 'ハヤセ', 'シロホ'],
    growth: { hp: 1.2, mp: 0.8, str: 1.45, def: 1.0, agi: 1.2, mag: 0.8, heal: 0.4 },
    learn: [[1, 'm_tackle'], [9, 'm18_ho_rend'], [28, 'chikaratame'], [42, 'm18_ho_run'], [66, 'issen']],
    gear: { weapons: ['claw'], armor: ['cloth'], shield: false, head: false },
    note: '帆まとい。仲間になると、眠る時だけ、ただの布になる。朝、たたんでしまわないよう、気をつけること。',
  },
  // 守り
  c18a_keel: {
    rate: 1 / 17, mix: ['dragon'], names: ['リュウコツ', 'カシメ', 'ヨロイ', 'キール'],
    growth: { hp: 1.45, mp: 0.6, str: 1.3, def: 1.55, agi: 0.6, mag: 0.45, heal: 0.4 },
    learn: [[1, 'm_bite'], [10, 'm18_kl_bore'], [26, 'm_harden'], [35, 'm18_kl_coil'], [58, 'gd_wall'], [79, 'chikaratame']],
    gear: { weapons: ['bat', 'axe'], armor: ['heavy'], shield: true, head: false },
    note: '竜骨食い。仲間になると、家の柱を一本ずつたしかめて回る。かじるのは、もう直らない柱だけ。',
  },
  // 歌・魔法
  c18a_zou: {
    rate: 1 / 22, mix: ['human', 'spirit'], names: ['ミヨシ', 'カナデ', 'ミナト', 'ウタハ'],
    growth: { hp: 1.0, mp: 1.45, str: 0.6, def: 1.15, agi: 0.8, mag: 1.45, heal: 1.1 },
    learn: [[1, 'gira'], [12, 'm18_zo_song'], [27, 'behoimi'], [40, 'm18_zo_calm'], [62, 'begirama'], [85, 'behomara']],
    gear: { weapons: ['staff', 'fan'], armor: ['robe'], shield: false, head: true },
    note: 'さまよう船首像。仲間になると、いつも列の先頭に立つ。目は閉じたままなのに、道をまちがえた事がない。',
  },
  // つりあい・剣
  c18a_sencho: {
    rate: 1 / 24, mix: ['human'], names: ['センドウ', 'カイズ', 'ノーバディ', 'ロジャー'],
    growth: { hp: 1.05, mp: 1.0, str: 1.4, def: 0.95, agi: 1.25, mag: 1.05, heal: 0.4 },
    learn: [[1, 'm_bite'], [7, 'm18_sn_blade'], [30, 'mikawashi'], [39, 'm18_sn_chart'], [63, 'issen'], [84, 'chikaratame']],
    gear: { weapons: ['sword', 'dagger'], armor: ['heavy', 'cloth'], shield: false, head: true },
    note: '姿なき船長。仲間になると、海図に、みんなの家を書きこむ。線は、そこから外へ向かって引かれている。',
  },
};
for (const sp of Object.keys(FRIENDS_C18A)) FRIENDS_C18A[sp].noFamily = true;
