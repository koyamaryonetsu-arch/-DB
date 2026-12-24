// 第5部 第1章 第1幕「大きな足跡」の 魔物・大ガニ・ヤドロックの 技（戦いの 係。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（shared/battle-c15a.js の c15aEffect）:
//   c15aRaise … はさみうちの 前ぶれ（攻撃 しない）・c15aSnap … 名前の 人を はさむ・c15aDizzy … 目を 回して いる（攻撃 しない）
//   c15aTight … 貝が きゅうくつ（攻撃 しない）・c15aOff … 貝を ぬぐ（攻撃 しない。はだか）・c15aOn … 新しい 貝が 空から（みんな）・c15aSpin … 貝ごと 回る（貝で 絵と 文が かわる）
// 絵は ぜんぶ client/render/skfx-m8.js
export const RAISE = 'm15t_raise';
export const SNAP = 'm15t_snap';
export const DIZZY = 'm15t_dizzy';
export const TIGHT = 'm15h_tight';
export const OFF = 'm15h_off';
export const ON = 'm15h_on';
export const SPIN = 'm15h_spin';
const M = { kind: 'monster', mp: 0 };

export const C15A_ABILITIES = {
  // ── タタタリュウ ──
  m15_rn_kick: {
    name: 'タタタキック', kana: 'たたたきっく', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'phys', mult: 0.5, hits: 3 }, cast: 'タタタタタッ！{a}が、{t}の周りを走りながら、3回けった！', anim: 'slash_multi',
    desc: '走りながら、1体に3回続けてけりを入れる。',
  },
  m15_rn_dash: {
    name: '砂けむりダッシュ', kana: 'すなけむりだっしゅ', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.62 }, { type: 'status', status: 'blind', chance: 0.3, turns: [2, 3] }] }, cast: '{a}が、波打ちぎわを、一気にかけぬけた！砂けむりが、もうもうと上がる！', anim: 'quake',
    desc: '砂けむりを上げて走り抜け、敵みんなにダメージ。目が見えにくくなることがある。',
  },
  // ── カイガメリュウ ──
  m15_sb_roll: {
    name: '二枚貝転がし', kana: 'にまいがいころがし', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 1.45, idn: { recoil: 'slow' } }, cast: 'パタン、ゴロゴロゴロ…！{a}が、貝の中に入って、{t}に転がってきた！', anim: 'smash',
    desc: '貝に入って転がり、1体に大きなダメージ。起き上がるのに、少し時間がかかる。',
  },
  m15_sb_shut: {
    name: '貝のふた', kana: 'かいのふた', kind: 'monster', mp: 7, target: 'allies', role: 'sup',
    effect: { type: 'buff', stat: 'def', mult: 1.3, dur: 30 }, cast: '{a}が、大きな貝を、ぱかっと開いた！みんなを、貝のかげに入れてくれた！', anim: 'buff',
    desc: '大きな貝のかげに、みんなを入れて、守りを上げる。',
  },
  // ── ヨコドリュウ ──
  m15_gs_snatch: {
    name: 'よこどり', kana: 'よこどり', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.15, critBonus: 0.1 }, { type: 'atbSet', sub: 20, chance: 0.4, msg: '{t}は、びっくりして、動きが止まった！', failMsg: '{t}は、しっかりにぎっていた！' }] }, cast: 'ひゅっ！{a}が、{t}のお弁当めがけて、飛び込んできた！', anim: 'slash_heavy',
    desc: '急降下して、1体にダメージ。びっくりして、次の番が遅れることがある。',
  },
  m15_gs_flock: {
    name: '海鳥のさわぎ', kana: 'うみどりのさわぎ', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'magic', base: [122, 138], thr: 99, element: 'wind' }, cast: 'ミャアミャアミャア！{a}が呼ぶと、たくさんの翼が、風を起こした！', anim: 'wind_petal',
    desc: '仲間を呼んで羽ばたき、敵みんなに風のダメージ。',
  },
  // ── ゴッツンリュウ ──
  m15_dm_bump: {
    name: 'ごっつん頭突き', kana: 'ごっつんずつき', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.35 }, { type: 'status', status: 'confuse', chance: 0.15, turns: [1, 2] }] }, cast: '{a}が、頭を下げて…ごっつーん！{t}に、あいさつした！', anim: 'smash',
    desc: '固い頭で、1体に大きなダメージ。頭がくらくらして、混乱することがある。',
  },
  m15_dm_quake: {
    name: 'ドコドコ行進', kana: 'どこどここうしん', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.66 }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.25 }] }, cast: 'ドコドコドコドコ！{a}が、仲間と一緒に、足音をそろえて走ってきた！', anim: 'quake',
    desc: '地面をゆらして走り、敵みんなにダメージ。素早さを下げることがある。',
  },
  // ── コブンブン ──
  m15_ar_club: {
    name: 'こぶハンマー', kana: 'こぶはんまー', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.4 }, { type: 'debuff', stat: 'def', mult: 0.85, chance: 0.3 }] }, cast: 'ブゥン…ドゴンッ！{a}のしっぽのこぶが、{t}に落ちてきた！', anim: 'smash',
    desc: 'しっぽのこぶで、1体に大きなダメージ。守りを下げることがある。',
  },
  m15_ar_swing: {
    name: 'ブンブン大回転', kana: 'ぶんぶんだいかいてん', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'phys', mult: 0.72 }, cast: 'ブンブンブンッ！うれしくなった{a}が、しっぽを、ぐるんぐるん回した！', anim: 'quake',
    desc: 'しっぽを大きく回して、敵みんなにダメージ。',
  },
  // ── ウマバッタ ──
  m15_bg_hop: {
    name: '大空ジャンプ', kana: 'おおぞらじゃんぷ', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'phys', mult: 1.25, critBonus: 0.14 }, cast: 'びよーーーん！{a}が、雲まではねて、{t}の上に落ちてきた！', anim: 'smash',
    desc: '高く高くはねて、1体をふみつける。会心が出やすい。',
  },
  m15_bg_chirp: {
    name: '羽音の合図', kana: 'はおとのあいず', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'buff', stat: 'agi', mult: 1.2, dur: 26 }, cast: 'ギチギチギチッ！{a}が、羽を鳴らして、合図を出した！みんなの足が、軽くなる！', anim: 'buff',
    desc: '羽を鳴らして、味方みんなの素早さを上げる。',
  },
  // ── マキマイマイ ──
  m15_sn_spin: {
    name: 'うずまきアタック', kana: 'うずまきあたっく', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 1.3 }, cast: 'くるくるくるっ！{a}が、貝の中に入って、こまのように回りながら、{t}に当たった！', anim: 'smash',
    desc: '貝の中に入って、回りながら1体に体当たり。',
  },
  m15_sn_uzu: {
    name: 'ねむりのうず', kana: 'ねむりのうず', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [116, 130], thr: 99, element: 'water' }, { type: 'status', status: 'sleep', chance: 0.18, turns: [1, 2] }] }, cast: '{a}の貝のうずが、ゆっくり回り出した…。見ていると、まぶたが重くなる！', anim: 'ice2',
    desc: 'うずまきの水で、敵みんなにダメージ。見つめていると、ねむくなることがある。',
  },
  // ── フワランプ ──
  m15_jl_zap: {
    name: 'びりびり足', kana: 'びりびりあし', kind: 'monster', mp: 7, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [182, 204], thr: 99, element: 'bolt' }, { type: 'status', status: 'paralyze', chance: 0.12, turns: [1, 2] }] }, cast: '{a}の長い足が、{t}の肩を、とんとんした。…びりびりっ！', anim: 'bolt2',
    desc: '長い足でさわって、1体に雷のダメージ。しびれることがある。',
  },
  m15_jl_glow: {
    name: 'ふわふわ明かり', kana: 'ふわふわあかり', kind: 'monster', mp: 10, target: 'allies', role: 'heal',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [92, 108], thr: 75 }, { type: 'buff', stat: 'def', mult: 1.12, dur: 26 }] }, cast: '{a}が、ふわっと明るくなった。優しい光が、みんなを包む！', anim: 'heal1',
    desc: '優しい光で、味方みんなのHPを回復する。守りも、少し上がる。',
  },

  // ── 大ガニの チョキと パチ ──
  m15t_choki: { name: 'チョッキン', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.34 }, cast: 'チョッキン！{a}が、右の大きなはさみで、{t}を切りつけた！', anim: 'slash_heavy', desc: '右の大きなはさみで、1人にダメージ。' },
  m15t_foam: { name: 'カニのあわ', ...M, target: 'enemies', effect: { type: 'magic', base: [178, 196], thr: 99, element: 'water' }, cast: 'ぶくぶくぶくっ！{a}が、あわを、山のように吹き出した！', anim: 'ice2', desc: 'たくさんのあわで、敵みんなに水のダメージ。' },
  m15t_pachi: { name: 'パチパチばさみ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.18, hits: 2 }, cast: 'パチパチッ！{a}が、左の大きなはさみで、{t}を2回はさんだ！', anim: 'slash_multi', desc: '左の大きなはさみで、1人を2回はさむ。' },
  m15t_sand: { name: '砂かけ横歩き', ...M, target: 'enemies', effect: { type: 'magic', base: [178, 196], thr: 99, element: 'wind' }, cast: 'カサカサカサッ！{a}が、横歩きで走り回って、砂をまき上げた！', anim: 'quake', desc: '砂をまき上げて、敵みんなにダメージ。' },
  [RAISE]: { name: 'はさみを振り上げる', ...M, target: 'self', effect: { type: 'c15aRaise' }, cast: '', anim: 'charge', desc: '2ひきで、1人にねらいを付ける。その間に攻撃を当てると、2ひきがぶつかって、目を回す。' },
  [SNAP]: { name: 'はさみうち', ...M, target: 'enemy', effect: { type: 'c15aSnap' }, cast: '', anim: 'gigabreak', desc: '両側から、大きなはさみで1人をはさむ。とても大きなダメージ。身を守れば、ふんばれる。' },
  [DIZZY]: { name: '目を回す', ...M, target: 'self', effect: { type: 'c15aDizzy' }, cast: '', anim: 'charge', desc: 'ぶつかって、目を回している。攻撃してこない。今が攻めどき。' },

  // ── 大ヤドカリの ヤドロック ──
  m15h_punch: { name: 'げんこつハサミ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.37 }, cast: '{a}が、げんこつのようなはさみを、{t}に振り下ろした！', anim: 'smash', desc: '丸くてかたいはさみで、1人にダメージ。' },
  [SPIN]: { name: '貝ごと大回転', ...M, target: 'enemies', effect: { type: 'c15aSpin', base: [176, 194] }, cast: '', anim: 'quake', desc: '貝に入ったまま回って、敵みんなにダメージ。鏡の貝の時は、光が跳ね返る。' },
  [TIGHT]: { name: '貝がきゅうくつ', ...M, target: 'self', effect: { type: 'c15aTight' }, cast: '', anim: 'charge', desc: '貝がきゅうくつになって、もぞもぞしている。もうすぐ、貝をぬぐ。' },
  [OFF]: { name: '貝をぬぐ', ...M, target: 'self', effect: { type: 'c15aOff' }, cast: '', anim: 'charge', desc: '貝をぬいで、はだかになる。何でもよく効くが、次の番に、別の貝が落ちてくる。' },
  [ON]: { name: '貝の着がえ', ...M, target: 'enemies', effect: { type: 'c15aOn' }, cast: '', anim: 'quake', desc: '空から、大きな貝が落ちてくる。敵みんなに、とても大きなダメージ。身を守れば、ふんばれる。' },
};
