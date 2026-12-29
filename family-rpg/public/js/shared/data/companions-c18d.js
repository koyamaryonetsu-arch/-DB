// 第6部 第1章 第4幕の 魔物の 仲間（companions.js で まぜる。きまりは companions-c18a.js と おなじ）※ ネタバレ注意
// ・どの 魔物も 自分だけの 技 2つ（m19_〜）・覚え方は 1ぴきずつ ちがう 形・まぜ配合で 生まれる（mix）・系統配合の 子には ならない（noFamily）
// ・ここは ほかの データを import しない
export const FRIENDS_C18D = {
  // 早い・弱める
  c18d_kumo: {
    rate: 1 / 18, mix: ['undead'], names: ['ルスケ', 'イトミ', 'アキノ', 'カカリ'],
    growth: { hp: 1.05, mp: 0.85, str: 1.4, def: 0.95, agi: 1.55, mag: 0.55, heal: 0.4 },
    learn: [[1, 'm_bite'], [8, 'm19_ak_drop'], [24, 'mikawashi'], [36, 'm19_ak_web'], [61, 'issen'], [80, 'chikaratame']],
    gear: { weapons: ['dagger', 'whip'], armor: ['cloth'], shield: false, head: false },
    note: '空き巣グモ。仲間になると、出かける時、戸口に糸を一本張ってくれる。帰った時、その糸を切るのは、いつも本人。',
  },
  // 体力・力
  c18d_eda: {
    rate: 1 / 16, mix: ['material'], names: ['コエダ', 'タキギ', 'ヒロイ', 'エダゾウ'],
    growth: { hp: 1.5, mp: 0.65, str: 1.55, def: 1.25, agi: 0.7, mag: 0.45, heal: 0.6 },
    learn: [[1, 'm_tackle'], [7, 'm19_eh_swing'], [25, 'm_harden'], [38, 'm19_eh_pile'], [57, 'chikaratame'], [83, 'issen']],
    gear: { weapons: ['bat', 'axe'], armor: ['heavy', 'gi'], shield: true, head: false },
    note: '枝ひろい。仲間になった日に、枝を、一本、くれた。どこが良い枝なのかは、教えてくれない。',
  },
  // 魔法・風
  c18d_hane: {
    rate: 1 / 21, mix: ['beast'], names: ['フワリン', 'ヌケタ', 'ハネオ', 'ウケル'],
    growth: { hp: 0.95, mp: 1.45, str: 0.45, def: 0.85, agi: 1.15, mag: 1.55, heal: 0.7 },
    learn: [[1, 'gira'], [10, 'm19_hn_heap'], [27, 'begirama'], [41, 'm19_hn_wish'], [65, 'mikawashi']],
    gear: { weapons: ['fan', 'staff'], armor: ['robe'], shield: false, head: false },
    note: '羽ぬけ。仲間になると、高い所へ登っては、風を待っている。来なかった日は、階段で下りて来る。',
  },
  // 守り
  c18d_kara: {
    rate: 1 / 17, mix: ['dragon'], names: ['マルカ', 'カポリ', 'コロモ', 'ハンブン'],
    growth: { hp: 1.35, mp: 0.8, str: 1.15, def: 1.6, agi: 0.6, mag: 0.45, heal: 0.9 },
    learn: [[1, 'm_tackle'], [9, 'm19_kk_bump'], [23, 'm_harden'], [37, 'm19_kk_hide'], [59, 'gd_wall'], [82, 'behoimi']],
    gear: { weapons: ['bat', 'spear'], armor: ['heavy'], shield: true, head: false },
    note: '殻かぶり。仲間になった日に、殻の向きを、変えた。それだけだ。前が見えているのかは、まだ分からない。',
  },
  // 魔法・光と 風
  c18d_nenrin: {
    rate: 1 / 22, mix: ['spirit'], names: ['グルリ', 'ネンネン', 'モクメ', 'ワッカ'],
    growth: { hp: 1.05, mp: 1.4, str: 0.45, def: 1.05, agi: 0.85, mag: 1.6, heal: 0.7 },
    learn: [[1, 'gira'], [9, 'm19_nr_year'], [29, 'begirama'], [43, 'm19_nr_hundred'], [67, 'm_harden']],
    gear: { weapons: ['staff'], armor: ['robe'], shield: false, head: 'hat' },
    note: '年輪うず。仲間になると、一年に一つずつ、輪がふえる。数えようとすると、二人とも目が回る。',
  },
  // 早い・手数
  c18d_hazure: {
    rate: 1 / 20, mix: ['human'], names: ['ハズエ', 'サヤ', 'コノハ', 'ウラハ'],
    growth: { hp: 0.95, mp: 1.0, str: 1.4, def: 0.85, agi: 1.6, mag: 0.7, heal: 0.5 },
    learn: [[1, 'm_tackle'], [8, 'm19_hz_edge'], [22, 'mikawashi'], [39, 'm19_hz_rustle'], [63, 'issen'], [84, 'chikaratame']],
    gear: { weapons: ['dagger', 'fan'], armor: ['cloth', 'robe'], shield: false, head: 'hat' },
    note: '葉ずれ。仲間になると、列の一番後ろを歩く。振り返ると、いない。葉が一枚あれば、ちゃんと来ている。',
  },
};
for (const sp of Object.keys(FRIENDS_C18D)) FRIENDS_C18D[sp].noFamily = true;
