// 第4部 第3章 第1幕「霧の向こう」の 魔物の 仲間（companions.js で まぜる）
// ・第26回の きまり: ふつうの 魔物は 1/10〜1/16・強い 魔物は 1/20〜1/24・growth の 合計は 今までの 仲間と おなじ はば（力の 魔物 5.8〜6.1・呪文の 魔物 6.8〜7.3）
// ・第139回の きまり: どの 魔物も 自分だけの 技 2つ（m14_〜）。覚え方（いくつ・いつ・ほかの 技）は 1ぴきずつ ちがう 形に する
// ・mix … 系統まぜ配合で 生まれる 相手の 系統（breed-mix.js）。6しゅ とも 系統配合（familyPool）の 子には ならない（noFamily）
// ・ランクは 出現表から（tools/gen-monster-ranks.mjs の 表 … data/monster-ranks.js）
// ・ここは ほかの データを import しない（酒場・ゲストの 一覧からも 読む ため）
export const FRIENDS_C14A = {
  // 守る: みんなの 前で くるくる。ぴかぴかで 守りを 上げる
  c14a_plate: {
    rate: 1 / 10, mix: ['slime'], names: ['サラリン', 'まるまる', 'コトリ', 'ピカザラ'],
    growth: { hp: 1.1, mp: 0.6, str: 1.05, def: 1.45, agi: 0.85, mag: 0.55, heal: 0.4 },
    learn: [[1, 'm_harden'], [6, 'm14_pl_spin'], [19, 'kabau'], [34, 'm14_pl_shine'], [58, 'gd_wall']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'おさらくん。仲間になると、ごはんの時間に、一番に食卓へ飛んでいく。',
  },
  // 惑わす: 霧で 見えなく して 冷たい 手で さわる
  c14a_mist: {
    rate: 1 / 20, mix: ['demon'], names: ['キリン坊', 'もやもや', 'ハクション', 'かくれんぼ'],
    growth: { hp: 0.9, mp: 1.2, str: 0.75, def: 0.85, agi: 1.25, mag: 1.4, heal: 0.6 },
    learn: [[1, 'hyado'], [4, 'manusa'], [11, 'm14_ms_touch'], [23, 'hyadaruko'], [36, 'rariho'], [52, 'm14_ms_hide'], [78, 'sg_mahyado']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'きりわらべ。仲間になると、かくれんぼで本気を出しすぎて、だれも見つけられない。',
  },
  // 吸う: 口を 開けて 吸いこんで、粉を ふく
  c14a_sack: {
    rate: 1 / 16, mix: ['plant'], names: ['スカスカ', 'フクロウ太', 'ムギオ', 'ぺこりん'],
    growth: { hp: 1.45, mp: 0.5, str: 1.2, def: 0.95, agi: 0.6, mag: 0.8, heal: 0.4 },
    learn: [[1, 'm_swing'], [9, 'm14_sk_suck'], [27, 'm_soul_chill'], [64, 'm14_sk_puff']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'からぶくろ。仲間になると、買い物の荷物を全部入れてくれる。返してくれるかは、おなか次第。',
  },
  // 早い・何回も: 行列で がぶがぶ。踊りで みんなを 早く
  c14a_mouse: {
    rate: 1 / 12, mix: ['spirit'], names: ['チュータロ', 'ツラレ', 'ステップ', 'リズム'],
    growth: { hp: 0.9, mp: 0.6, str: 1.25, def: 0.8, agi: 1.6, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_bite'], [3, 'mikawashi'], [14, 'm14_mo_parade'], [30, 'baikiruto'], [42, 'm14_mo_dance'], [70, 'issen']],
    gear: { weapons: ['dagger'], armor: ['cloth'], shield: false, head: false },
    note: 'つられネズミ。仲間になると、だれかの鼻歌に合わせて、しっぽで拍子を取る。',
  },
  // すくう・配る: すくい上げて 守りを くずす。スープは あつあつ
  c14a_spoon: {
    rate: 1 / 20, mix: ['material'], names: ['サジノスケ', 'おたまる', 'スクウタ', 'ひとさじ'],
    growth: { hp: 1.15, mp: 0.75, str: 1.3, def: 1.1, agi: 0.75, mag: 0.6, heal: 0.4 },
    learn: [[1, 'm_swing'], [8, 'm14_sp_scoop'], [17, 'hoimi'], [29, 'sukara'], [46, 'behoimi'], [61, 'm14_sp_soup'], [82, 'm_blaze']],
    gear: { weapons: ['spear'], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'おさじ兵。仲間になると、おかわりをよそう時だけ、きりっと敬礼する。',
  },
  // 重い・ぶつかる: ふたを とばして、みんなを ひいて いく
  c14a_barrel: {
    rate: 1 / 24, mix: ['dragon'], names: ['ゴロタン', 'タルゾウ', 'ころすけ丸', 'トメテ'],
    growth: { hp: 1.35, mp: 0.4, str: 1.35, def: 1.4, agi: 0.55, mag: 0.5, heal: 0.4 },
    learn: [[1, 'm_tackle'], [12, 'm14_br_pop'], [25, 'chikaratame'], [48, 'm14_br_roll'], [75, 'm_avalanche']],
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: '坂が大好きな樽。仲間になると、坂道で一番に下に着く。もどってくるのは、一番最後。',
  },
};

// 6しゅ とも 系統配合の 子には ならない（companions.js の familyPool。まぜ配合の 子には なる）
for (const sp of Object.keys(FRIENDS_C14A)) FRIENDS_C14A[sp].noFamily = true;
