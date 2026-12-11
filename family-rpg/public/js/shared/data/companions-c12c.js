// 第4部 第1章 第3幕「水をためる国」の 魔物の 仲間（companions.js で まぜる）
// 第26回の きまり（data/companions-c12b.js と おなじ）:
// ・ふつうの 魔物は 1/10〜1/16・強い 魔物は 1/22〜1/26
// ・growth の 合計は 今までの 仲間と おなじ はば（力の 魔物 5.8〜6.1・呪文の 魔物 6.8〜7.3）
// ・learn の 技は 味方が 使っても うごく もの（ボスの しかけの 技は 入れない）
// ・mix … 系統まぜ配合で 生まれる 相手の 系統（breed-mix.js）
// ・6しゅ とも 系統配合（familyPool）の 子には ならない（noFamily。まぜ配合の 子には なる）
// ・ランクは 出現表から（tools/gen-monster-ranks.mjs の 表 … data/monster-ranks.js）
// ・ここは ほかの データを import しない（酒場・ゲストの 一覧からも 読む ため）
export const FRIENDS_C12C = {
  c12c_frog: {
    rate: 1 / 10, mix: ['slime'], names: ['ケロカラ', 'ヒデリ', 'カワキ', 'ゲコタ'],
    growth: { hp: 1.3, mp: 0.45, str: 1.15, def: 1.2, agi: 0.85, mag: 0.45, heal: 0.45 },
    learn: [[1, 'm_bite'], [4, 'm12c_fr_tongue'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm12c_fr_dust']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'ひでりガエル。仲間になると、雨がふりそうな日を、ゲコゲコ鳴いて教えてくれる。',
  },
  c12c_vulture: {
    rate: 1 / 14, mix: ['dragon'], names: ['カレタカ', 'ハゲマル', 'ソラミ', 'クルリ'],
    growth: { hp: 1.05, mp: 0.5, str: 1.3, def: 0.9, agi: 1.35, mag: 0.45, heal: 0.45 },
    learn: [[1, 'm_bite'], [4, 'm12c_vu_claw'], [9, 'baikiruto'], [14, 'sukara'], [20, 'm12c_vu_wind']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'かれ谷ハゲタカ。仲間になると、空の上から、水のある場所をさがしてくれる。',
  },
  c12c_bonefish: {
    rate: 1 / 16, mix: ['beast'], names: ['ホネオ', 'カラボネ', 'ウオスケ', 'ヒラリ'],
    growth: { hp: 1.0, mp: 1.15, str: 0.8, def: 1.0, agi: 1.0, mag: 1.3, heal: 0.8 },
    learn: [[1, 'm_tackle'], [4, 'm12c_bf_bite'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm12c_bf_curse']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'ひからびウオ。仲間になると、水たまりを見つけるたびに、うれしそうに泳ぎまわる。',
  },
  c12c_guard: {
    rate: 1 / 12, mix: ['undead'], names: ['ガードン', 'ピピロ', 'メタル', 'ボルト'],
    growth: { hp: 1.3, mp: 0.4, str: 1.2, def: 1.45, agi: 0.65, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_tackle'], [4, 'm12c_gd_slash'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm12c_gd_guard']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'ダムの番兵ロボ。仲間になると、夜の見張りを、ひと晩じゅうしてくれる。',
  },
  c12c_beetle: {
    rate: 1 / 22, mix: ['material'], names: ['ポンタ', 'ツノスケ', 'ジャブ', 'ミズノ'],
    growth: { hp: 1.2, mp: 0.5, str: 1.3, def: 1.25, agi: 0.75, mag: 0.5, heal: 0.5 },
    learn: [[1, 'm_bite'], [4, 'm12c_bt_horn'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm12c_bt_jet']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'ポンプカブト。仲間になると、井戸の水を、くみ上げるのを手伝ってくれる。',
  },
  c12c_spider: {
    rate: 1 / 24, mix: ['spirit'], names: ['バルブ', 'サビコ', 'シュッポ', 'クモリン'],
    growth: { hp: 0.95, mp: 1.2, str: 0.8, def: 0.9, agi: 1.15, mag: 1.4, heal: 0.75 },
    learn: [[1, 'm_bite'], [4, 'm12c_sp_bite'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm12c_sp_steam']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'バルブグモ。仲間になると、ふろのお湯を、ちょうどよい熱さにしてくれる。',
  },
};

// 6しゅ とも 系統配合の 子には ならない（companions.js の familyPool。まぜ配合の 子には なる）
for (const sp of Object.keys(FRIENDS_C12C)) FRIENDS_C12C[sp].noFamily = true;
