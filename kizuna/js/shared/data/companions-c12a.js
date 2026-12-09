// 第4部 第1章 第1幕「流れついた手紙」の 魔物の 仲間（companions.js で まぜる）
// 第26回の きまり（data/companions-c11a.js と おなじ）:
// ・ふつうの 魔物は 1/10〜1/16・強い 魔物は 1/22〜1/26
// ・growth の 合計は 今までの 仲間と おなじ はば（力の 魔物 5.8〜6.1・呪文の 魔物 6.8〜7.3）
// ・learn の 技は 味方が 使っても うごく もの（ボスの しかけの 技は 入れない）
// ・mix … 系統まぜ配合で 生まれる 相手の 系統（breed-mix.js）
// ・6しゅ とも 系統配合（familyPool）の 子には ならない（noFamily。まぜ配合の 子には なる）
// ・ランクは 出現表から（tools/gen-monster-ranks.mjs の 表 … data/monster-ranks.js）
// ・ここは ほかの データを import しない（酒場・ゲストの 一覧からも 読む ため）
export const FRIENDS_C12A = {
  c12a_kodama: {
    rate: 1 / 12, mix: ['spirit'], names: ['コダマ', 'モリモリ', 'エダッコ', 'ヤッホー'],
    growth: { hp: 1.05, mp: 1.1, str: 0.8, def: 1.0, agi: 0.85, mag: 1.3, heal: 0.9 },
    learn: [[1, 'm_tackle'], [4, 'm12a_kd_branch'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm12a_kd_echo']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: '森のこだま。仲間になると、森で迷子になった時、遠くまで声を返してくれる。',
  },
  c12a_wolf: {
    rate: 1 / 20, mix: ['dragon'], names: ['コカゲ', 'モリマル', 'ハヤテ', 'クロスケ'],
    growth: { hp: 1.05, mp: 0.45, str: 1.3, def: 0.95, agi: 1.35, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_bite'], [4, 'm12a_wf_fang'], [9, 'baikiruto'], [14, 'sukara'], [20, 'm12a_wf_howl']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'もりかげオオカミ。仲間になると、夜の森の見回りを、こっそりしてくれる。',
  },
  c12a_mummy: {
    rate: 1 / 14, mix: ['material'], names: ['フナノリ', 'ホータイ', 'セイラー', 'カジトリ'],
    growth: { hp: 1.25, mp: 0.5, str: 1.2, def: 1.3, agi: 0.6, mag: 0.55, heal: 0.5 },
    learn: [[1, 'm_tackle'], [4, 'm12a_mm_rope'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm12a_mm_sand']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'ふなのりミイラ。仲間になると、昔の船の結び方を、丁寧に教えてくれる。',
  },
  c12a_scorp: {
    rate: 1 / 14, mix: ['undead'], names: ['サビバサミ', 'スナボシ', 'チクリン', 'カッチン'],
    growth: { hp: 1.15, mp: 0.4, str: 1.3, def: 1.35, agi: 0.85, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_bite'], [4, 'm12a_sc_pinch'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm12a_sc_tail']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'すなぶねサソリ。仲間になると、砂の中に落とした物を、はさみで拾ってくれる。',
  },
  c12a_sheep: {
    rate: 1 / 10, mix: ['slime'], names: ['ツキワタ', 'モコモコ', 'メエル', 'ワタボシ'],
    growth: { hp: 1.2, mp: 0.6, str: 1.1, def: 1.15, agi: 0.7, mag: 0.6, heal: 0.6 },
    learn: [[1, 'm_tackle'], [4, 'm12a_sh_tackle'], [9, 'hoimi'], [14, 'sukara'], [20, 'm12a_sh_fluff']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'つきわたひつじ。仲間になると、ふわふわの毛で、まくらを作ってくれる。',
  },
  c12a_hare: {
    rate: 1 / 22, mix: ['spirit'], names: ['ツキミ', 'ピョンタ', 'モチモチ', 'ルナ'],
    growth: { hp: 0.95, mp: 1.2, str: 0.85, def: 0.9, agi: 1.3, mag: 1.3, heal: 0.6 },
    learn: [[1, 'm_tackle'], [4, 'm12a_hr_kick'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm12a_hr_moon']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'つきうさぎ。仲間になると、月がきれいな夜に、もちつきを見せてくれる。',
  },
};

// 6しゅ とも 系統配合の 子には ならない（companions.js の familyPool。まぜ配合の 子には なる）
for (const sp of Object.keys(FRIENDS_C12A)) FRIENDS_C12A[sp].noFamily = true;
