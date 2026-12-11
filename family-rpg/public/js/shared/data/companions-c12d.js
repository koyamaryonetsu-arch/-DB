// 第4部 第1章 第4幕「みなもとの約束」の 魔物の 仲間（companions.js で まぜる）
// 第26回の きまり（data/companions-c12c.js と おなじ）:
// ・ふつうの 魔物は 1/10〜1/16・強い 魔物は 1/22〜1/26
// ・growth の 合計は 今までの 仲間と おなじ はば（力の 魔物 5.8〜6.1・呪文の 魔物 6.8〜7.3）
// ・learn の 技は 味方が 使っても うごく もの（ボスの しかけの 技は 入れない）
// ・mix … 系統まぜ配合で 生まれる 相手の 系統（breed-mix.js）
// ・6しゅ とも 系統配合（familyPool）の 子には ならない（noFamily。まぜ配合の 子には なる）
// ・ランクは 出現表から（tools/gen-monster-ranks.mjs の 表 … data/monster-ranks.js）
// ・ここは ほかの データを import しない（酒場・ゲストの 一覧からも 読む ため）
export const FRIENDS_C12D = {
  c12d_bat: {
    rate: 1 / 10, mix: ['dragon'], names: ['タキコ', 'シブキ', 'バサリ', 'コモリ'],
    growth: { hp: 1.0, mp: 0.5, str: 1.25, def: 0.9, agi: 1.4, mag: 0.5, heal: 0.45 },
    learn: [[1, 'm_bite'], [4, 'm12d_bt_fang'], [9, 'baikiruto'], [14, 'sukara'], [20, 'm12d_bt_echo']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'たきうらコウモリ。仲間になると、くらい洞窟でも、道を音で教えてくれる。',
  },
  c12d_golem: {
    rate: 1 / 22, mix: ['undead'], names: ['コケマル', 'モッシー', 'イワオ', 'ミドリン'],
    growth: { hp: 1.35, mp: 0.4, str: 1.25, def: 1.45, agi: 0.6, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_tackle'], [4, 'm12d_gl_punch'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm12d_gl_moss']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'こけむしゴーレム。仲間になると、体のこけに、小さな花をさかせてくれる。',
  },
  c12d_mole: {
    rate: 1 / 12, mix: ['beast'], names: ['モグタ', 'ホリー', 'シミズ', 'ツチノ'],
    growth: { hp: 1.25, mp: 0.45, str: 1.25, def: 1.2, agi: 0.85, mag: 0.45, heal: 0.45 },
    learn: [[1, 'm_bite'], [4, 'm12d_ml_claw'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm12d_ml_spout']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'いわしみずモグラ。仲間になると、のどがかわいた時に、わき水をほり当ててくれる。',
  },
  c12d_slime: {
    rate: 1 / 14, mix: ['slime'], names: ['ミナモ', 'プルン', 'スイスイ', 'シズク'],
    growth: { hp: 1.0, mp: 1.2, str: 0.8, def: 0.95, agi: 1.05, mag: 1.35, heal: 0.8 },
    learn: [[1, 'm_tackle'], [4, 'm12d_sl_bounce'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm12d_sl_mist']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'みなもとぷるりん。仲間になると、体の中の水で、ぴかぴかに顔をあらってくれる。',
  },
  c12d_crab: {
    rate: 1 / 24, mix: ['material'], names: ['ガニマル', 'ハサミン', 'コウラ', 'カニタ'],
    growth: { hp: 1.25, mp: 0.45, str: 1.3, def: 1.35, agi: 0.65, mag: 0.45, heal: 0.45 },
    learn: [[1, 'm_bite'], [4, 'm12d_cr_pinch'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm12d_cr_shell']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'みずうみガニ。仲間になると、湖の小石を、ハサミできれいにならべてくれる。',
  },
  c12d_fish: {
    rate: 1 / 16, mix: ['spirit'], names: ['アオヌシ', 'ギョロ', 'ヒレマル', 'ミズオ'],
    growth: { hp: 1.0, mp: 1.15, str: 0.85, def: 0.95, agi: 1.1, mag: 1.3, heal: 0.75 },
    learn: [[1, 'm_bite'], [4, 'm12d_fs_bite'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm12d_fs_splash']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'あおぬしウオ。仲間になると、湖のおいしい水のある場所を、教えてくれる。',
  },
};

// 6しゅ とも 系統配合の 子には ならない（companions.js の familyPool。まぜ配合の 子には なる）
for (const sp of Object.keys(FRIENDS_C12D)) FRIENDS_C12D[sp].noFamily = true;
