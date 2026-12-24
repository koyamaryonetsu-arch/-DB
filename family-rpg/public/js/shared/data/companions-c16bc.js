// 第5部 第2章 第2幕「火の山」・第3幕「氷の山」の 魔物の 仲間（companions.js で まぜる。きまりは companions-c16a.js と おなじ）
// ・どの 魔物も 自分だけの 技 2つ（m16b_〜・m16c_〜）・覚え方は 1ぴきずつ ちがう 形・まぜ配合で 生まれる（mix）・系統配合の 子には ならない（noFamily）
// ・アカリトカゲ（D）と フブクロウ（C）は 少し めずらしい（どの 章にも F〜C が いる 決まり。test/monsters-r43a.test.js）
// ・rate は どれも 1回の 戦いで 5% より 上（メインの 約束: 4.5% いじょう）
// ・ここは ほかの データを import しない
export const FRIENDS_C16B = {
  // はずかしがり・会心
  c16b_coal: {
    rate: 1 / 14, mix: ['undead'], names: ['すみちゃん', 'モジモジ', 'カゲロウ', 'ちらりん'],
    growth: { hp: 1.05, mp: 0.9, str: 1.4, def: 1.1, agi: 1.25, mag: 0.7, heal: 0.4 },
    learn: [[1, 'm_tackle'], [7, 'm16b_cl_spark'], [22, 'piorimu'], [34, 'm16b_cl_nook'], [53, 'mikawashi'], [77, 'issen']],
    gear: { weapons: ['dagger'], armor: ['cloth'], shield: false, head: false },
    note: 'スミッコ。仲間になると、テントの一番すみっこで寝る。朝になると、少しだけ、みんなの近くに来ている。',
  },
  // 魔法・あかり
  c16b_crystal: {
    rate: 1 / 21, mix: ['material'], names: ['アカリン', 'きらすけ', 'ランプ', 'ヒカルト'],
    growth: { hp: 1.15, mp: 1.2, str: 0.8, def: 1.2, agi: 0.7, mag: 1.4, heal: 0.4 },
    learn: [[1, 'gira'], [8, 'm16b_cr_shine'], [19, 'begirama'], [38, 'm16b_cr_lamp'], [61, 'merazoma']],
    gear: { weapons: ['staff', 'claw'], armor: ['robe'], shield: false, head: false },
    note: 'アカリトカゲ。仲間になると、夜の本読みを、横で照らしてくれる。おもしろい所で、少し明るくなる。',
  },
  // はずむ・力もち
  c16b_popper: {
    rate: 1 / 14, mix: ['slime'], names: ['ポンタ', 'はずみん', 'ドキドキ', 'ぽんきち'],
    growth: { hp: 1.35, mp: 0.7, str: 1.45, def: 1.3, agi: 0.9, mag: 0.6, heal: 0.4 },
    learn: [[1, 'm_tackle'], [10, 'm16b_pp_bounce'], [25, 'chikaratame'], [42, 'm16b_pp_pop'], [64, 'baikiruto'], [80, 'gd_wall']],
    gear: { weapons: ['bat'], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'ポンガン。仲間になると、階段を下りるのが、とても速い。上るのは、だれかにだっこしてもらう。',
  },
  // 風と 火・手当て
  c16b_moth: {
    rate: 1 / 13, mix: ['plant'], names: ['ひのか', 'ぽかりん', 'ホタルナ', 'ひらりん'],
    growth: { hp: 0.95, mp: 1.35, str: 0.6, def: 0.8, agi: 1.35, mag: 1.15, heal: 1.0 },
    learn: [[1, 'hoimi'], [6, 'm16b_mt_dance'], [21, 'behoimi'], [32, 'm16b_mt_powder'], [50, 'kiarii'], [73, 'behomara']],
    gear: { weapons: ['fan', 'staff'], armor: ['cloth'], shield: false, head: false },
    note: 'ヒノコガ。仲間になると、寒い朝、みんなの手袋の中に、先に入っていてくれる。手袋が、ほかほかになる。',
  },
};
export const FRIENDS_C16C = {
  // 守り・いやし
  c16c_yeti: {
    rate: 1 / 14, mix: ['slime'], names: ['ゆきぼう', 'かさねちゃん', 'ドッサリ', 'きのまる'],
    growth: { hp: 1.35, mp: 1.0, str: 1.05, def: 1.4, agi: 0.6, mag: 0.7, heal: 0.8 },
    learn: [[1, 'm_tackle'], [9, 'm16c_yk_drop'], [24, 'm_harden'], [37, 'm16c_yk_kasa'], [59, 'behoimi'], [79, 'gd_wall']],
    gear: { weapons: ['staff'], armor: ['cloth'], shield: false, head: false },
    note: 'ユキノコ。仲間になると、雨の日に、かさに入れてくれる。おじぎは、おたがい、しないほうがいい。',
  },
  // 早い・すべる
  c16c_seal: {
    rate: 1 / 15, mix: ['dragon'], names: ['ツルリン', 'ドイテー', 'おなかまる', 'スイスイ'],
    growth: { hp: 1.25, mp: 0.8, str: 1.3, def: 0.9, agi: 1.45, mag: 0.6, heal: 0.4 },
    learn: [[1, 'm_bite'], [5, 'm16c_sl_slide'], [20, 'piorimu'], [41, 'm16c_sl_floor'], [57, 'mikawashi'], [76, 'issen']],
    gear: { weapons: ['claw'], armor: ['cloth'], shield: false, head: false },
    note: 'スベリン。仲間になると、廊下のぞうきんがけを、毎日してくれる。止まる時は、かべが、どしんと鳴る。',
  },
  // 氷の 魔法・手当て
  c16c_lantern: {
    rate: 1 / 13, mix: ['beast'], names: ['アオビ', 'しずか', 'ゆらゆら', 'コトリン'],
    growth: { hp: 0.95, mp: 1.35, str: 0.5, def: 1.0, agi: 0.9, mag: 1.45, heal: 0.95 },
    learn: [[1, 'hyado'], [8, 'm16c_ln_flame'], [23, 'hyadaruko'], [33, 'm16c_ln_quiet'], [55, 'behomara']],
    gear: { weapons: ['staff'], armor: ['robe'], shield: false, head: false },
    note: 'コオリビ。仲間になると、夜のトイレに、ついてきてくれる。青くて冷たいけれど、いっしょだと、こわくない。',
  },
  // ねむい・風
  c16c_owl: {
    rate: 1 / 21, mix: ['spirit'], names: ['ホワホワ', 'ネボスケ', 'ふくたろう', 'ウトリン'],
    growth: { hp: 1.1, mp: 1.15, str: 0.9, def: 0.9, agi: 1.2, mag: 1.2, heal: 0.6 },
    learn: [[1, 'm_bite'], [10, 'm16c_ow_snow'], [26, 'rariho'], [39, 'm16c_ow_futon'], [60, 'mikawashi']],
    gear: { weapons: ['claw', 'fan'], armor: ['cloth'], shield: false, head: false },
    note: 'フブクロウ。仲間になると、みんなより先にねて、みんなより後に起きる。羽は、最高のまくら。',
  },
};
for (const t of [FRIENDS_C16B, FRIENDS_C16C]) for (const sp of Object.keys(t)) t[sp].noFamily = true;
