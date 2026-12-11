// 第4部 第1章 第2幕「大うずの帯」の 魔物の 仲間（companions.js で まぜる）
// 第26回の きまり（data/companions-c12a.js と おなじ）:
// ・ふつうの 魔物は 1/10〜1/16・強い 魔物は 1/22〜1/26
// ・growth の 合計は 今までの 仲間と おなじ はば（力の 魔物 5.8〜6.1・呪文の 魔物 6.8〜7.3）
// ・learn の 技は 味方が 使っても うごく もの（ボスの しかけの 技は 入れない）
// ・mix … 系統まぜ配合で 生まれる 相手の 系統（breed-mix.js）
// ・6しゅ とも 系統配合（familyPool）の 子には ならない（noFamily。まぜ配合の 子には なる）
// ・ランクは 出現表から（tools/gen-monster-ranks.mjs の 表 … data/monster-ranks.js）
// ・ここは ほかの データを import しない（酒場・ゲストの 一覧からも 読む ため）
export const FRIENDS_C12B = {
  c12b_jelly: {
    rate: 1 / 12, mix: ['spirit'], names: ['クルクル', 'ビリリ', 'ウズミ', 'プカリ'],
    growth: { hp: 1.0, mp: 1.2, str: 0.75, def: 0.95, agi: 1.0, mag: 1.3, heal: 0.8 },
    learn: [[1, 'm_tackle'], [4, 'm12b_jl_sting'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm12b_jl_spin']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'うずまきクラゲ。仲間になると、夜の海で、ぼんやり光って道を照らしてくれる。',
  },
  c12b_squid: {
    rate: 1 / 22, mix: ['dragon'], names: ['イカスケ', 'スミマル', 'ジュッポン', 'ウズイカ'],
    growth: { hp: 1.1, mp: 0.45, str: 1.3, def: 1.0, agi: 1.25, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_bite'], [4, 'm12b_sq_grab'], [9, 'baikiruto'], [14, 'sukara'], [20, 'm12b_sq_ink']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: '渦潮イカ。仲間になると、10本の足で、荷物をいっぺんに運んでくれる。',
  },
  c12b_merman: {
    rate: 1 / 14, mix: ['beast'], names: ['モリオ', 'ウロコ', 'シオナリ', 'カイト'],
    growth: { hp: 1.15, mp: 0.55, str: 1.3, def: 1.1, agi: 1.0, mag: 0.5, heal: 0.5 },
    learn: [[1, 'm_bite'], [4, 'm12b_mm_spear'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm12b_mm_wave']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: '渦潮魚人。仲間になると、船が大うずに近づきすぎないよう、見張ってくれる。',
  },
  c12b_conch: {
    rate: 1 / 10, mix: ['slime'], names: ['マキマキ', 'カラッポ', 'ホラガイ', 'グルリ'],
    growth: { hp: 1.35, mp: 0.4, str: 1.15, def: 1.5, agi: 0.6, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_tackle'], [4, 'm12b_cn_spin'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm12b_cn_shell']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'まき貝の番兵。仲間になると、耳にあてると、海の音を聞かせてくれる。',
  },
  c12b_coral: {
    rate: 1 / 16, mix: ['undead'], names: ['シンジュ', 'パール', 'ゴロタ', 'ピカリン'],
    growth: { hp: 1.25, mp: 0.5, str: 1.3, def: 1.3, agi: 0.55, mag: 0.5, heal: 0.5 },
    learn: [[1, 'm_tackle'], [4, 'm12b_cr_punch'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm12b_cr_flash']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: '真珠ゴーレム。仲間になると、体の真珠を、ぴかぴかにみがいてくれる。',
  },
  c12b_siren: {
    rate: 1 / 24, mix: ['material'], names: ['ウタコ', 'アワミ', 'セイラ', 'ララ'],
    growth: { hp: 0.95, mp: 1.25, str: 0.75, def: 0.85, agi: 1.15, mag: 1.4, heal: 0.75 },
    learn: [[1, 'm_tackle'], [4, 'm12b_sr_bubble'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm12b_sr_song']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'うずの歌姫。仲間になると、ねむれない夜に、子守歌を歌ってくれる。',
  },
};

// 6しゅ とも 系統配合の 子には ならない（companions.js の familyPool。まぜ配合の 子には なる）
for (const sp of Object.keys(FRIENDS_C12B)) FRIENDS_C12B[sp].noFamily = true;
