// 第4部 第2章 第1幕「食べ物の国」の 魔物の 仲間（companions.js で まぜる）
// 第26回の きまり（data/companions-c12d.js と おなじ）:
// ・ふつうの 魔物は 1/10〜1/16・強い 魔物は 1/22〜1/26
// ・growth の 合計は 今までの 仲間と おなじ はば（力の 魔物 5.8〜6.1・呪文の 魔物 6.8〜7.3）
// ・learn の 技は 味方が 使っても うごく もの（ボスの しかけの 技は 入れない）
// ・mix … 系統まぜ配合で 生まれる 相手の 系統（breed-mix.js）
// ・6しゅ とも 系統配合（familyPool）の 子には ならない（noFamily。まぜ配合の 子には なる）
// ・ランクは 出現表から（tools/gen-monster-ranks.mjs の 表 … data/monster-ranks.js）
// ・ここは ほかの データを import しない（酒場・ゲストの 一覧からも 読む ため）
export const FRIENDS_C13A = {
  c13a_bird: {
    rate: 1 / 10, mix: ['dragon'], names: ['ムギコ', 'ツブリ', 'ホミノ', 'コッコ'],
    growth: { hp: 1.0, mp: 0.5, str: 1.25, def: 0.9, agi: 1.4, mag: 0.5, heal: 0.45 },
    learn: [[1, 'm_bite'], [4, 'm13a_bd_peck'], [9, 'baikiruto'], [14, 'sukara'], [20, 'm13a_bd_wind']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'むぎつぶドリ。仲間になると、おいしい麦のありかを、歌で教えてくれる。',
  },
  c13a_potato: {
    rate: 1 / 14, mix: ['slime'], names: ['ゴロタ', 'ポテコ', 'イモスケ', 'ホクホク'],
    growth: { hp: 1.35, mp: 0.4, str: 1.25, def: 1.4, agi: 0.6, mag: 0.45, heal: 0.45 },
    learn: [[1, 'm_tackle'], [4, 'm13a_pt_roll'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm13a_pt_skin']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'ころころイモ。仲間になると、たき火のそばで、ほくほくに温まってくれる。',
  },
  c13a_rat: {
    rate: 1 / 12, mix: ['material'], names: ['チュータ', 'チーズン', 'カジリ', 'ネズコ'],
    growth: { hp: 1.05, mp: 0.5, str: 1.25, def: 1.0, agi: 1.3, mag: 0.5, heal: 0.45 },
    learn: [[1, 'm_bite'], [4, 'm13a_rt_bite'], [9, 'baikiruto'], [14, 'sukara'], [20, 'm13a_rt_smell']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'チーズネズミ。仲間になると、食料庫の隠し戸を、においで見つけてくれる。',
  },
  c13a_jam: {
    rate: 1 / 16, mix: ['plant'], names: ['ジャム', 'イチゴン', 'ベリィ', 'トロリ'],
    growth: { hp: 1.0, mp: 1.2, str: 0.8, def: 0.95, agi: 1.05, mag: 1.35, heal: 0.8 },
    learn: [[1, 'm_tackle'], [4, 'm13a_jm_splat'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm13a_jm_goo']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'ジャムぷるりん。仲間になると、かたいパンに、あまいジャムをぬってくれる。',
  },
  c13a_mush: {
    rate: 1 / 20, mix: ['spirit'], names: ['モリタケ', 'キノッピ', 'カサオ', 'シイコ'],
    growth: { hp: 1.05, mp: 1.15, str: 0.85, def: 1.0, agi: 0.85, mag: 1.3, heal: 0.8 },
    learn: [[1, 'm_tackle'], [4, 'm13a_ms_bonk'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm13a_ms_spore']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'もりもりキノコ。仲間になると、雨の日に、大きなかさで雨宿りさせてくれる。',
  },
  c13a_box: {
    rate: 1 / 24, mix: ['demon'], names: ['ハコマル', 'ガブバコ', 'フタオ', 'オベント'],
    growth: { hp: 1.25, mp: 0.45, str: 1.3, def: 1.35, agi: 0.65, mag: 0.45, heal: 0.45 },
    learn: [[1, 'm_bite'], [4, 'm13a_bx_chomp'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm13a_bx_lid']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'ぬすみばこ。仲間になると、遠足のおべんとうを、ほかほかのまま、しまってくれる。',
  },
};

// 6しゅ とも 系統配合の 子には ならない（companions.js の familyPool。まぜ配合の 子には なる）
for (const sp of Object.keys(FRIENDS_C13A)) FRIENDS_C13A[sp].noFamily = true;
