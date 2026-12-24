// 第5部 第2章 第4幕「燃える氷」の 魔物の 仲間（companions.js で まぜる。きまりは companions-c16bc.js と おなじ）
// ・どの 魔物も 自分だけの 技 2つ（m16d_〜）・覚え方は 1ぴきずつ ちがう 形・まぜ配合で 生まれる（mix）・系統配合の 子には ならない（noFamily）
// ・ユラリンは 少し めずらしい。rate は どれも 1回の 戦いで 4.5% いじょう
// ・ここは ほかの データを import しない
export const FRIENDS_C16D = {
  // 早い・力
  c16d_mouse: {
    rate: 1 / 14, mix: ['spirit'], names: ['ソロリ', 'あとまる', 'チョンチョン', 'しのび'],
    growth: { hp: 1.05, mp: 0.9, str: 1.3, def: 0.95, agi: 1.5, mag: 0.7, heal: 0.4 },
    learn: [[1, 'm_bite'], [6, 'm16d_ms_step'], [23, 'mikawashi'], [36, 'm16d_ms_trail'], [58, 'piorimu'], [78, 'issen']],
    gear: { weapons: ['dagger', 'claw'], armor: ['cloth'], shield: false, head: false },
    note: 'アトツケ。仲間になると、かくれんぼで、いつもだれかの真うしろにいる。見つけたら、うれしそうに光る。',
  },
  // いやし・あかり
  c16d_shroom: {
    rate: 1 / 13, mix: ['material'], names: ['ボワン', 'ぽわすけ', 'あかりん', 'フワット'],
    growth: { hp: 1.25, mp: 1.3, str: 0.6, def: 1.15, agi: 0.6, mag: 1.15, heal: 1.1 },
    learn: [[1, 'hoimi'], [9, 'm16d_sh_spore'], [20, 'behoimi'], [35, 'm16d_sh_lamp'], [54, 'kiarii'], [74, 'behomara']],
    gear: { weapons: ['staff'], armor: ['robe'], shield: false, head: false },
    note: 'ボワット。仲間になると、夜中にトイレに起きた人を、ぼわっと照らしてくれる。くすぐられるのは、1日3回まで。',
  },
  // 守り・力もち
  c16d_moleling: {
    rate: 1 / 14, mix: ['dragon'], names: ['モグピカ', 'はなまる', 'ポコタ', 'ほたろう'],
    growth: { hp: 1.35, mp: 0.8, str: 1.4, def: 1.35, agi: 0.75, mag: 0.6, heal: 0.6 },
    learn: [[1, 'm_tackle'], [11, 'm16d_ml_pop'], [27, 'm_harden'], [40, 'm16d_ml_glow'], [62, 'chikaratame'], [81, 'gd_wall']],
    gear: { weapons: ['claw', 'bat'], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'モグホタル。仲間になると、テントの下から、おはようを言いに来る。朝は、鼻のあかりを、少し弱くしてくれる。',
  },
  // 雷の 魔法・ふわふわ
  c16d_jelly: {
    rate: 1 / 21, mix: ['plant'], names: ['ゆらちゃん', 'プカリン', 'ヒラヒラ', 'くらりん'],
    growth: { hp: 1.0, mp: 1.4, str: 0.5, def: 0.9, agi: 1.15, mag: 1.45, heal: 0.7 },
    learn: [[1, 'gira'], [10, 'm16d_jl_zap'], [24, 'rariho'], [37, 'm16d_jl_sway'], [56, 'begirama']],
    gear: { weapons: ['staff', 'fan'], armor: ['robe'], shield: false, head: false },
    note: 'ユラリン。仲間になると、洗たく物といっしょに、ゆらゆらゆれている。取りこむ時、時々まちがえる。',
  },
};
for (const sp of Object.keys(FRIENDS_C16D)) FRIENDS_C16D[sp].noFamily = true;
