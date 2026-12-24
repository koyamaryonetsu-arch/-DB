// 第5部 第1章 第1幕「大きな足跡」の 魔物の 仲間（companions.js で まぜる。きまりは companions-c14b.js と おなじ）
// ・どの 魔物も 自分だけの 技 2つ（m15_〜）・覚え方（いくつ・いつ・ほかの 技）は 1ぴきずつ ちがう 形
// ・mix … 系統まぜ配合で 生まれる 相手の 系統（breed-mix.js）。系統配合（familyPool）の 子には ならない（noFamily）
// ・ここは ほかの データを import しない
export const FRIENDS_C15A = {
  // とても 早い・何回も
  c15a_runner: {
    rate: 1 / 12, mix: ['beast'], names: ['タタまる', 'ハシリン', 'スタタ', 'なみのり'],
    growth: { hp: 1.0, mp: 0.5, str: 1.35, def: 0.75, agi: 1.7, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_bite'], [5, 'm15_rn_kick'], [18, 'piorimu'], [41, 'm15_rn_dash'], [68, 'issen']],
    gear: { weapons: ['claw'], armor: ['cloth'], shield: false, head: false },
    note: 'タタタリュウ。仲間になると、おつかいが一番早い。ただし、頼んだ物は、半分忘れている。',
  },
  // 守る: 貝の かげに みんなを 入れる
  c15a_shellback: {
    rate: 1 / 16, mix: ['slime'], names: ['ハマグリン', 'かいのすけ', 'フタバ', 'ぱかまる'],
    growth: { hp: 1.35, mp: 0.6, str: 1.05, def: 1.65, agi: 0.5, mag: 0.5, heal: 0.4 },
    learn: [[1, 'm_harden'], [8, 'm15_sb_roll'], [22, 'kabau'], [39, 'm15_sb_shut'], [54, 'gd_wall'], [76, 'm_avalanche']],
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'カイガメリュウ。仲間になると、お昼寝の時、背中の貝を貸してくれる。中は、少し海のにおいがする。',
  },
  // 急降下・風
  c15a_gullsaur: {
    rate: 1 / 12, mix: ['spirit'], names: ['ミャアゴ', 'かもまる', 'ヨコヨコ', 'サンドリ'],
    growth: { hp: 0.9, mp: 0.8, str: 1.2, def: 0.7, agi: 1.6, mag: 0.8, heal: 0.4 },
    learn: [[1, 'm_bite'], [6, 'm15_gs_snatch'], [17, 'mikawashi'], [29, 'baikiruto'], [47, 'm15_gs_flock'], [62, 'chikaratame'], [83, 'issen']],
    gear: { weapons: ['dagger'], armor: ['cloth'], shield: false, head: false },
    note: 'ヨコドリュウ。仲間になると、お弁当は取らなくなるが、じっと見てくるので、結局、1つあげる事になる。',
  },
  // 力: 頭突き
  c15a_dome: {
    rate: 1 / 14, mix: ['material'], names: ['ゴツンタ', 'まるあたま', 'イシオ', 'ごつまる'],
    growth: { hp: 1.3, mp: 0.4, str: 1.55, def: 1.2, agi: 0.75, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_tackle'], [7, 'm15_dm_bump'], [26, 'chikaratame'], [51, 'm15_dm_quake']],
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'ゴッツンリュウ。仲間になると、朝のあいさつの前に、みんな、なべをかぶるようになった。',
  },
  // 重い・守りを くずす
  c15a_armor: {
    rate: 1 / 20, mix: ['material'], names: ['ブンタ', 'こぶすけ', 'ヨロイ丸', 'トンカチ'],
    growth: { hp: 1.45, mp: 0.4, str: 1.5, def: 1.45, agi: 0.45, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_harden'], [10, 'm15_ar_club'], [30, 'sukara'], [45, 'm15_ar_swing'], [71, 'm_avalanche']],
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'コブンブン。仲間になると、くい打ちも、もちつきも、一ぴきで終わる。ほめると、またブンブンするので注意。',
  },
  // 早く する・高く とぶ
  c15a_bug: {
    rate: 1 / 10, mix: ['plant'], names: ['ピョンタ', 'バッタロウ', 'ギチギチ', 'くさのり'],
    growth: { hp: 1.05, mp: 0.6, str: 1.25, def: 0.85, agi: 1.5, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_bite'], [4, 'm15_bg_hop'], [20, 'baikiruto'], [33, 'm15_bg_chirp'], [59, 'chikaratame'], [80, 'issen']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'ウマバッタ。仲間になると、背中に乗せてくれる。降りる時は、好きな所ではなく、着いた所で降りる。',
  },
  // 水の 呪文・ねむらせる
  c15a_snail: {
    rate: 1 / 16, mix: ['spirit'], names: ['うずまる', 'ノンビ', 'マキロウ', 'デンデ'],
    growth: { hp: 1.25, mp: 1.15, str: 0.8, def: 1.4, agi: 0.4, mag: 1.35, heal: 0.7 },
    learn: [[1, 'hyado'], [9, 'm15_sn_spin'], [24, 'rariho'], [43, 'm15_sn_uzu'], [57, 'hyadaruko'], [72, 'kabau'], [85, 'sg_mahyado']],
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'マキマイマイ。仲間になると、待ち合わせには、前の日の夜から出発してくれる。',
  },
  // 雷・みんなを 回復
  c15a_jelly: {
    rate: 1 / 24, mix: ['slime'], names: ['ぴかりん', 'フワミ', 'でんきち', 'ゆらら'],
    growth: { hp: 0.95, mp: 1.4, str: 0.4, def: 0.8, agi: 1.0, mag: 1.4, heal: 1.2 },
    learn: [[1, 'hoimi'], [11, 'm15_jl_zap'], [25, 'behoimi'], [36, 'kiarii'], [49, 'm15_jl_glow'], [66, 'behomara']],
    gear: { weapons: ['staff'], armor: ['cloth'], shield: false, head: false },
    note: 'フワランプ。仲間になると、夜の読書の時だけ、枕元に来てくれる。ねむくなると、先に消える。',
  },
};
for (const sp of Object.keys(FRIENDS_C15A)) FRIENDS_C15A[sp].noFamily = true;
