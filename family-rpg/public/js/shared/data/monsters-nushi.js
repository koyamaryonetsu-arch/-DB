// 第139回 M1（3回目）: 夜の 地方に まれに 出る「幻の主」10ぴき（ランク SS）。docs/plan-r139-new-monsters.md の 3-3 と 8
// monsters.js・companions.js・abilities.js・items.js・encounters.js が まぜる。ここは ほかの データを import しない
//
// ・仲間の すがた（nushi_〜。図鑑・配合・技の 絵は これ）と、戦う 相手の すがた（nushi_〜_w。数えない 形。図鑑には 出ない）を 分ける
//   （ボスの 仲間 ss_〜 と 同じ 考え。相手の 強さ・しかけが 仲間に 出ない）
// ・出かたは 手配の 魔物（data/quests-v2.js）と 同じ しくみ: その 地方の きまった わくに、夜だけ、光る 1体。ふれると「戦う／はなれる」。world/nushi.js
//     need … 章（幕）の クリアの フラグ。物語の とちゅうには 出ない（行ける ように なってから Lv が はなれて いない 所か、クリアの 後）
// ・たおすと「しるし」（大事な物）を 1人 1つ（はじめて だけ）。同じ 系統の S ランク 2ひきと しるしで 生まれる（素材配合）。やせいでは 仲間に ならない
// ・しかけは 1ぴき 1つ。かならず 前ぶれが ある（今 ある telegraph・chant・stance・reflect・burrow だけ）
// ・技の 絵は render/skfx-m3.js（敵が 使っても 出る）。敵だけの 技（mnu_〜）は fxAs の 技の 絵を 使う

const SS = (o) => ({ rank: 'SS', rate: 0, breedOnly: true, recipeOnly: true, materialOnly: true, ...o });
const mon = (o) => ({ exp: 0, gold: 0, breedOnly: true, actions: [{ w: 1, id: 'attack' }], ...o });
const ST = { sleep: 0.4, poison: 0.4, confuse: 0.4, paralyze: 0.5 };

// ───────────── 仲間の すがた ─────────────
export const MONSTERS_NUSHI = {
  nushi_ginga: mon({
    name: '銀河ぷるりん', lv: 115, hp: 3000, mp: 600, str: 330, def: 330, agi: 280, mag: 400,
    race: 'slime', size: 'l', hit: 'magic', art: 'pururin', artScale: 2.0, tint: { hueTo: 262, sat: 1.1, light: 0.78 },
    resist: { ...ST, light: 0.6, dark: 0.6 },
    desc: '体の中で、小さな銀河がゆっくり回っているぷるりん。耳をあてると、遠い星の歌が聞こえる。',
  }),
  nushi_okami: mon({
    name: '月食いの大狼', lv: 120, hp: 2900, mp: 240, str: 520, def: 300, agi: 420, mag: 180,
    race: 'beast', size: 'l', hit: 'bite', art: 'star_wolf', artScale: 1.45, tint: { hueTo: 248, sat: 0.6, light: 0.62 },
    resist: { ...ST, dark: 0.5, light: 1.3 },
    desc: '月をおやつにする大きな狼。食べた分だけ体の模様が光り、夜が明ける前に、ちゃんと空へ返しに行く。',
  }),
  nushi_kame: mon({
    name: '島ガメ', lv: 128, hp: 4200, mp: 260, str: 420, def: 620, agi: 110, mag: 220,
    race: 'beast', size: 'xl', hit: 'bash', art: 'c10r_turtle', artScale: 1.7, tint: { hueTo: 128, sat: 0.7, light: 1.15 },
    resist: { ...ST, water: 0.4, fire: 0.8, bolt: 1.3 },
    desc: 'こうらの上に、森と滝のある島がのっているカメ。千年に1回だけ泳ぐ向きを変えるので、地図が合わなくなる。',
  }),
  nushi_sakura: mon({
    name: '千年桜の主', lv: 135, hp: 3300, mp: 640, str: 260, def: 360, agi: 200, mag: 380,
    race: 'plant', size: 'xl', hit: 'magic', art: 'elder_treant', artScale: 1.0, tint: { hueTo: 335, sat: 0.75, light: 1.2 },
    resist: { ...ST, fire: 1.3, ice: 0.8, wind: 0.7 },
    desc: '花びらの衣をまとった、桜の大木のおじいさん。千年分の春を覚えていて、昔話を始めると朝になる。',
  }),
  nushi_kagami: mon({
    name: '鏡の魔王', lv: 142, hp: 3300, mp: 560, str: 420, def: 430, agi: 270, mag: 520,
    race: 'demon', size: 'l', hit: 'slash', art: 'mirror_knight', artScale: 1.5, tint: { hueTo: 280, sat: 0.9, light: 0.8 },
    resist: { ...ST, light: 0.5, dark: 0.5, blast: 1.3 },
    desc: '割れた鏡のよろいを着た魔王。映った顔が、みんなちがうことを考えているので、一人でも会議ができる。',
  }),
};

// ───────────── 出る 所（world/nushi.js・図鑑の ヒント・酒場の うわさ）─────────────
//   area … [x, y, はば, 高さ]（その zone の 歩ける マスだけ）。land … うわさ・しるしの せつめいの「どこの 夜」（子ども むけ。くわしい 場所は 言わない）
export const NUSHI = [
  { id: 'ginga', sp: 'nushi_ginga', map: 'overworld', zone: 'plains', area: [9, 57, 72, 16], need: 'c10_act4', lv: 115, glow: '#b08aff', item: 'nu_mark_ginga', land: 'ミドリナの西の、広い平原', bg: 'grass_night' },
  { id: 'okami', sp: 'nushi_okami', map: 'north', zone: 'n_forest', area: [18, 70, 22, 34], need: 'c11_act1', lv: 120, glow: '#ffe9a0', item: 'nu_mark_okami', land: 'シロガネ地方の、静かな雪の森', bg: 'snowforest_night' },
  { id: 'kame', sp: 'nushi_kame', map: 'c12b_sea', zone: 't12b_sea', area: [18, 0, 36, 30], need: 'c12_act2', lv: 128, glow: '#6af0c0', item: 'nu_mark_kame', land: '大うずの消えた、広い海', bg: 'c12b_ocean_night' },
  { id: 'sakura', sp: 'nushi_sakura', map: 'kumoi', zone: 't5_kumoi', area: [28, 10, 12, 28], need: 'c12_act4', lv: 135, glow: '#ffa8d0', item: 'nu_mark_sakura', land: '雲の下の、クモイ地方', bg: 'kumoi_night' },
  { id: 'kagami', sp: 'nushi_kagami', map: 'c13b_field', zone: 't13b_road', area: [18, 0, 40, 40], need: 'c13_act2', lv: 142, glow: '#c0e8ff', item: 'nu_mark_kagami', land: '明かりの国へ続く、北の暗い道', bg: 'c13b_road_night' },
];
export const NUSHI_BY_ID = Object.fromEntries(NUSHI.map((n) => [n.id, n]));
export const NUSHI_BY_SP = Object.fromEntries(NUSHI.map((n) => [n.sp, n]));
export const nushiSym = (n) => `nu_${n.id}`;
export const NUSHI_BY_SYM = Object.fromEntries(NUSHI.map((n) => [nushiSym(n), n]));
export const nushiFoe = (sp) => `${sp}_w`;
export const nushiEnc = (n) => `nushi_${n.id}`;
// もう しるしを もらったか（1人 1回。引っ越しコードにも 入る）
export const nushiFlag = (n) => `nu_${n.id}`;

// ───────────── しるし（大事な物）─────────────
const RACE = { ginga: 'スライム系', okami: 'けもの系', kame: 'けもの系', sakura: '植物系', kagami: '悪魔系' };
const MARK = {
  ginga: ['銀河のしるし', 'ぎんがのしるし', '小さな銀河が、中でくるくる回る玉'],
  okami: ['欠けた月のしるし', 'かけたつきのしるし', '大きな歯形の付いた、月のかけら'],
  kame: ['島のしるし', 'しまのしるし', '木が1本だけ生えた、てのひらにのる島'],
  sakura: ['千年桜のしるし', 'せんねんざくらのしるし', 'いつまでもかれない、桜の小枝'],
  kagami: ['鏡のしるし', 'かがみのしるし', '自分だけ、少しおくれて動く小さな鏡'],
};
export const NUSHI_ITEMS = Object.fromEntries(NUSHI.map((n) => [n.item, {
  name: MARK[n.id][0], type: 'key',
  desc: `${MARK[n.id][2]}。${RACE[n.id]}のSランク2ひきの配合で使うと、${MONSTERS_NUSHI[n.sp].name}が生まれる。`,
}]));
export const NUSHI_ITEM_KANA = Object.fromEntries(NUSHI.map((n) => [n.item, MARK[n.id][1]]));
// 素材配合: 同じ 系統の S ランク 2ひき ＋ しるし（しるしは なくなる）
const S = 6;
export const MATERIAL_RECIPES_NUSHI = NUSHI.map((n) => ({ a: { race: MONSTERS_NUSHI[n.sp].race, minRank: S }, b: { race: MONSTERS_NUSHI[n.sp].race, minRank: S }, item: n.item, child: n.sp }));

// ───────────── 仲間に なった とき ─────────────
const hint = (id) => { const n = NUSHI_BY_ID[id]; return `${MARK[id][0]} ＋ ${RACE[id]}のSランク2ひき（しるしは、${n.land}の夜に出る主を倒すともらえる）`; };
export const FRIENDS_NUSHI = {
  nushi_ginga: SS({
    names: ['ギンガ', 'ほしぷる', 'コスモ', 'きらる'], hint: hint('ginga'),
    growth: { hp: 1.25, mp: 1.25, str: 1.1, def: 1.2, agi: 1.2, mag: 1.35, heal: 1.15 },
    learn: [[1, 'nu_ginga_1'], [8, 'behoimi'], [20, 'iora'], [35, 'piorimu'], [50, 'nu_ginga_2'], [65, 'sukuruto'], [80, 'merazoma'], [95, 'nu_ginga_3'], [120, 'nu_ginga_4']],
    gear: { weapons: ['staff', 'fan'], armor: ['cloth', 'robe'], shield: true, head: 'hat' },
    note: '銀河の主。攻撃も回復も補助も、何でもできる。いる所が、そのまま宇宙になる。',
  }),
  nushi_okami: SS({
    names: ['クロガネ', 'ツキハミ', 'ヨルノ', 'おぼろ'], hint: hint('okami'),
    growth: { hp: 1.25, mp: 0.8, str: 1.65, def: 1.05, agi: 1.75, mag: 0.7, heal: 0.6 },
    learn: [[1, 'nu_okami_1'], [8, 'mikawashi'], [20, 'dq_chomp'], [35, 'kiaitame'], [50, 'nu_okami_2'], [65, 'm_howl'], [80, 'issen'], [95, 'nu_okami_3'], [120, 'nu_okami_4']],
    gear: { weapons: ['claw', 'dagger'], armor: ['cloth'], shield: false, head: false },
    note: '月を食べる狼の主。だれよりも速く動いて、会心の一撃をねらう。',
  }),
  nushi_kame: SS({
    names: ['シマゾウ', 'ノンビリ', 'もくもく', 'こうらさん'], hint: hint('kame'),
    growth: { hp: 1.75, mp: 0.9, str: 1.2, def: 1.95, agi: 0.55, mag: 0.7, heal: 0.95 },
    learn: [[1, 'nu_kame_1'], [8, 'm_water_breath'], [20, 'kabau'], [35, 'sukuruto'], [50, 'nu_kame_2'], [65, 'm_avalanche'], [80, 'gd_wall'], [95, 'nu_kame_3'], [120, 'nu_kame_4']],
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: true, head: false },
    note: '島を乗せたカメの主。だれよりも固く、みんなを自分の島に乗せて守る。',
  }),
  nushi_sakura: SS({
    names: ['ハルじい', 'おうか', 'さくらもち', 'チヨ'], hint: hint('sakura'),
    growth: { hp: 1.35, mp: 1.3, str: 0.75, def: 1.2, agi: 0.85, mag: 1.1, heal: 1.65 },
    learn: [[1, 'nu_sakura_1'], [8, 'kiarii'], [20, 'm_petal_heal'], [35, 'zao'], [50, 'nu_sakura_2'], [65, 'behomara'], [80, 'm_forest_blessing'], [95, 'nu_sakura_3'], [120, 'nu_sakura_4']],
    gear: { weapons: ['staff'], armor: ['cloth', 'robe'], shield: false, head: 'hat' },
    note: '千年生きた桜の主。花びらで傷を治し、倒れた仲間を優しく起こす。',
  }),
  nushi_kagami: SS({
    names: ['ミラージュ', 'カガミン', 'うつろ', 'リフレ'], hint: hint('kagami'),
    growth: { hp: 1.3, mp: 1.3, str: 1.2, def: 1.4, agi: 1.15, mag: 1.6, heal: 0.5 },
    learn: [[1, 'nu_kagami_1'], [8, 'manusa'], [20, 'm_trick_light'], [35, 'mahoton'], [50, 'nu_kagami_2'], [65, 'm_arcane_burst'], [80, 'sg_mahyado'], [95, 'nu_kagami_3'], [120, 'nu_kagami_4']],
    gear: { weapons: ['sword', 'staff'], armor: ['cloth', 'heavy'], shield: true, head: 'helm' },
    note: '鏡の主。みんなの前に立って攻撃を跳ね返し、いくつもの顔で敵を弱らせる。',
  }),
};

// ───────────── 自分だけの 技（4つずつ。Lv1・50・95・120）─────────────
//   物さし: Lv1 … 今の Lv1〜5 の 技／Lv50 … 奥義の Lv45〜60／Lv95・120 … 今の いちばん 上の 技（系統の 奥義・進化の S の Lv120）と 同じ くらい まで
export const NUSHI_ABILITIES = {
  // ───── 銀河ぷるりん: 何でも できる（銀河）─────
  nu_ginga_1: {
    name: '星つぶころり', kana: 'ほしつぶころり', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'magic', element: 'light', base: [20, 26], thr: 12 },
    desc: '体の中の小さな星を、ころりと転がす。敵1体に光のダメージ。',
    cast: '{a}の体から、小さな星がころりと転がり出た！', anim: 'holy',
  },
  nu_ginga_2: {
    name: '銀河のゆりかご', kana: 'ぎんがのゆりかご', kind: 'monster', mp: 16, target: 'allies', role: 'heal',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [55, 68], thr: 60 }, { type: 'buff', stats: ['def', 'mag'], mult: 1.2, dur: 35 }] },
    desc: '銀河のうずの真ん中で、みんなをゆらす。仲間全員のHPを回復し、守備力とかしこさを上げる。',
    cast: 'ゆらり、ゆらり…{a}の銀河が、みんなを優しく包んだ。', anim: 'heal_dance',
  },
  nu_ginga_3: {
    name: '星雲シャワー', kana: 'せいうんしゃわー', kind: 'monster', mp: 20, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', element: 'light', base: [125, 145], thr: 75 }, { type: 'debuff', stat: 'def', mult: 0.8, dur: 30, chance: 0.6 }] },
    desc: '色とりどりの星雲を、シャワーのように降らせる。敵全体に光のダメージ。守備力を下げることもある。',
    cast: '{a}の頭の上に、七色の星雲が広がって…降ってきた！', anim: 'holy',
  },
  nu_ginga_4: {
    name: '銀河大回転', kana: 'ぎんがだいかいてん', kind: 'monster', mp: 36, target: 'enemies',
    effect: { type: 'magic', element: 'void', base: [200, 226], thr: 85 },
    desc: '本物の銀河を呼んで、大きく回す。敵全体に、どんな敵にも効く大ダメージ。',
    cast: '{a}の体の銀河が、空いっぱいに広がって…ぐるんと回った！！', anim: 'blast2',
  },
  // ───── 月食いの大狼: 早い・会心（月夜）─────
  nu_okami_1: {
    name: '月影走り', kana: 'つきかげばしり', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'phys', mult: 1.2, atbAfter: 25 },
    desc: '月の影の中を走り抜けて、敵1体にダメージ。次の番が、少し早く来る。',
    cast: '{a}が、月の影にとけるように走り抜けた！', anim: 'slash_heavy',
  },
  nu_okami_2: {
    name: '三日月のキバ', kana: 'みかづきのきば', kind: 'monster', mp: 12, target: 'enemy',
    effect: { type: 'phys', mult: 0.85, hits: 3, critBonus: 0.22 },
    desc: '三日月の形のキバで、敵1体を3回切りさく。会心の一撃が、とても出やすい。',
    cast: '{a}のキバが、三日月のように光った！', anim: 'slash_heavy',
  },
  nu_okami_3: {
    name: '満月の遠ぼえ', kana: 'まんげつのとおぼえ', kind: 'monster', mp: 14, target: 'self',
    effect: { type: 'multi', parts: [{ type: 'buff', stats: ['atk', 'agi'], mult: 1.4, dur: 50 }, { type: 'charge', mult: 1.8 }] },
    desc: '満月に向かって、長くほえる。自分の攻撃力と素早さが上がり、次の攻撃も強くなる。',
    cast: '{a}が、満月に向かってほえた！\nワオオオーーン…！', anim: 'warcry',
  },
  nu_okami_4: {
    name: '月食い', kana: 'つきくい', kind: 'monster', mp: 30, target: 'enemy',
    effect: { type: 'phys', mult: 2.18, element: 'dark', forceCrit: true },
    desc: '月を飲み込んで、真っ暗な夜の中からおそいかかる。敵1体に、必ず会心の一撃。',
    cast: '{a}が月をぱくりと飲み込んだ！真っ暗な中で、2つの目だけが光る…！', anim: 'gigabreak',
  },
  // ───── 島ガメ: 守る（島）─────
  nu_kame_1: {
    name: '波おし', kana: 'なみおし', kind: 'monster', mp: 3, target: 'enemies',
    effect: { type: 'magic', element: 'water', base: [10, 14], thr: 10 },
    desc: '前足で水をぐいっとおして、波を起こす。敵全体に水の小さなダメージ。',
    cast: '{a}が、前足で水をぐいーっとおした！', anim: 'big_wave',
  },
  nu_kame_2: {
    name: '木陰で一休み', kana: 'こかげでひとやすみ', kind: 'monster', mp: 14, target: 'allies', role: 'heal',
    effect: { type: 'multi', parts: [{ type: 'regen', base: [30, 38], thr: 45, dur: 35 }, { type: 'buff', stat: 'def', mult: 1.25, dur: 40 }] },
    desc: 'こうらの森の木陰で、みんなで休む。仲間全員の守備力が上がり、しばらくHPが少しずつ回復する。',
    cast: '{a}「…のっていくかい？」\nみんなは、島の木陰で一休みした。', anim: 'heal_dance',
  },
  nu_kame_3: {
    name: '島ごとドシン', kana: 'しまごとどしん', kind: 'monster', mp: 20, target: 'enemies',
    effect: { type: 'phys', mult: 1.75, debuff: { stat: 'agi', mult: 0.75, dur: 25, chance: 0.5 } },
    desc: '島を乗せたまま高くはねて、ドシンと落ちる。敵全体に大きなダメージ。素早さを下げることもある。',
    cast: '{a}が、島ごと…飛んだ！？\nド、シーーーン！！', anim: 'quake',
  },
  nu_kame_4: {
    name: '動く島の守り', kana: 'うごくしまのまもり', kind: 'monster', mp: 30, target: 'allies',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'def', mult: 1.35, dur: 50 }, { type: 'regen', base: [45, 55], thr: 60, dur: 40 }, { type: 'cover', target: 'self', all: true }] },
    desc: '大きな島になって、みんなを上に乗せる。仲間全員の守備力を大きく上げ、HPも少しずつ回復する。攻撃は全部、自分が受ける。',
    cast: 'ゴゴゴゴ…{a}がのびをすると、海から島が丸ごと現れた！', anim: 'kizuna_wall',
  },
  // ───── 千年桜の主: 治す・生き返らせる（桜）─────
  nu_sakura_1: {
    name: '花のばんそうこう', kana: 'はなのばんそうこう', kind: 'monster', mp: 3, target: 'ally', role: 'heal',
    effect: { type: 'heal', base: [34, 42], thr: 20 },
    desc: '傷に花びらを1枚、ぺたりとはる。仲間1人のHPを回復する。',
    cast: '{a}「いたいの、いたいの、とんでいけ。」\n花びらが1枚、ぺたり。', anim: 'heal1',
  },
  nu_sakura_2: {
    name: '千本花吹雪', kana: 'せんぼんはなふぶき', kind: 'monster', mp: 15, target: 'enemies',
    effect: { type: 'magic', element: 'wind', base: [72, 86], thr: 55, status: { status: 'sleep', chance: 0.3, turns: [1, 2] } },
    desc: '枝をひとふりして、花びらの嵐を起こす。敵全体に風のダメージ。見とれて、ねむることもある。',
    cast: '{a}が枝をひとふり。ごうっと、花びらの嵐が舞い上がった！', anim: 'wind_petal',
  },
  nu_sakura_3: {
    name: '千年の目覚まし', kana: 'せんねんのめざまし', kind: 'monster', mp: 22, target: 'deadAlly', role: 'heal',
    effect: { type: 'revive', hpRatio: 1 },
    desc: '千年分の春の光で、優しく起こす。倒れた仲間1人を、満タンのHPで生き返らせる。',
    cast: '{a}「これこれ、春じゃよ。起きなさい。」', anim: 'revive',
  },
  nu_sakura_4: {
    name: '満開千年桜', kana: 'まんかいせんねんざくら', kind: 'monster', mp: 38, target: 'allies', role: 'heal',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [190, 220], thr: 75 }, { type: 'cure', statuses: ['poison', 'sleep', 'paralyze', 'confuse', 'silence', 'blind'] }, { type: 'regen', base: [28, 34], thr: 60, dur: 30 }] },
    desc: '千年に一度の、満開の桜をさかせる。仲間全員のHPを大きく回復し、悪い状態も全部治す。しばらく回復も続く。',
    cast: '{a}が目を閉じると、枝という枝に、花が一斉にさいた…！', anim: 'heal_dance',
  },
  // ───── 鏡の魔王: はね返す・弱らせる（鏡の間）─────
  nu_kagami_1: {
    name: '鏡のかけら', kana: 'かがみのかけら', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'magic', element: 'dark', base: [19, 25], thr: 12, status: { status: 'blind', chance: 0.2, turns: [2, 3] } },
    desc: '鏡のかけらを飛ばして、敵1体に闇のダメージ。まぼろしを見せることもある。',
    cast: '{a}のよろいから、鏡のかけらが飛び出した！', anim: 'ice1',
  },
  nu_kagami_2: {
    name: '身代わりの鏡', kana: 'みがわりのかがみ', kind: 'monster', mp: 12, target: 'self',
    effect: { type: 'multi', parts: [{ type: 'cover', target: 'self', all: true, defMult: 1.4 }, { type: 'stance', stance: 'counter', mult: 1.7 }] },
    desc: '大きな鏡を並べて、みんなの前に立つ。攻撃を代わりに受けて、なぐってきた敵に跳ね返す。',
    cast: '{a}が指を鳴らすと、大きな鏡がずらりと並んだ！', anim: 'charge',
  },
  nu_kagami_3: {
    name: '千の顔', kana: 'せんのかお', kind: 'monster', mp: 18, target: 'enemies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'debuff', stat: 'atk', mult: 0.7, dur: 35, chance: 0.75 }, { type: 'debuff', stat: 'def', mult: 0.7, dur: 35, chance: 0.75 }, { type: 'status', status: 'confuse', chance: 0.4, turns: [1, 3], quiet: true }] },
    desc: '鏡の中の千の顔が、一斉に話しかける。敵全体の攻撃力と守備力を下げ、混乱させることもある。',
    cast: '鏡の中で、千の{a}が、一斉にしゃべり始めた！', anim: 'void',
  },
  nu_kagami_4: {
    name: '割れない鏡の間', kana: 'われないかがみのま', kind: 'monster', mp: 34, target: 'enemies',
    effect: { type: 'magic', element: 'dark', base: [185, 210], thr: 85, dispel: true },
    desc: '出口のない鏡の部屋に閉じ込めて、光を何度も跳ね返す。敵全体に闇の大ダメージ。強くなっていた力も消す。',
    cast: '気がつくと、前も後ろも鏡…。{a}の部屋へようこそ！', anim: 'blast2',
  },

  // ───────────── 敵の 時だけの 技（しかけの 前ぶれ など）。fxAs … 絵を 借りる 技（skfx-m3.js）─────────────
  mnu_ginga_tame: {
    name: '銀河が回り始めた', kind: 'monster', mp: 0, target: 'self',
    effect: { type: 'telegraph', next: 'mnu_ginga_mawaru', chant: 0.045, windup: 45 }, cast: '{a}の体の銀河が、だんだん速く回り始めた…！', anim: 'charge',
    desc: '力をためて、次の番に「銀河大回転」。その前に大きなダメージを与えると止まる。',
  },
  mnu_ginga_mawaru: {
    name: '銀河大回転', kind: 'monster', mp: 0, target: 'enemies', fxAs: 'nu_ginga_4',
    effect: { type: 'magic', element: 'void', base: [128, 146], thr: 85 }, cast: '{a}の体の銀河が、空いっぱいに広がって…ぐるんと回った！！', anim: 'blast2',
    desc: '本物の銀河を呼んで、大きく回す。みんなに大ダメージ。身を守れば、たえられる。',
  },
  mnu_okami_tame: {
    name: '月を飲み込む', kind: 'monster', mp: 0, target: 'self',
    effect: { type: 'telegraph', next: 'mnu_okami_kuu', windup: 40 }, cast: '{a}が、夜空の月をぱくりと飲み込んだ！\n辺りが真っ暗になった…。（次に、だれか1人がねらわれる！身を守ろう！）', anim: 'charge',
    desc: '次の番に「月食い」。だれか1人に、とても大きなダメージ。身を守れば、たえられる。',
  },
  mnu_okami_kuu: {
    name: '月食い', kind: 'monster', mp: 0, target: 'enemy', fxAs: 'nu_okami_4',
    effect: { type: 'phys', mult: 2.6, element: 'dark' }, cast: '真っ暗な中で、2つの目が光った！\n{a}が、{t}におそいかかる…！', anim: 'gigabreak',
    desc: '月を飲み込んだ後の、必殺のキバ。1人にとても大きなダメージ。身を守れば、たえられる。',
  },
  mnu_kame_kora: {
    name: 'こうらにこもる', kind: 'monster', mp: 0, target: 'self', fxAs: 'nu_kame_4',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'def', mult: 1.5, dur: 18 }, { type: 'stance', stance: 'counter', mult: 1.2 }] }, cast: '{a}が、首と手足をすっと引っ込めた…！\nこうらが、岩のように固くなった！', anim: 'charge',
    desc: '守備力が上がり、なぐると反撃される。呪文で攻めるか、力をためて待とう。',
  },
  mnu_sakura_tame: {
    name: 'つぼみがふくらむ', kind: 'monster', mp: 0, target: 'self',
    effect: { type: 'telegraph', next: 'mnu_sakura_saku', chant: 0.05, windup: 45 }, cast: '{a}の枝の先で、つぼみが一斉にふくらみ始めた…！', anim: 'charge',
    desc: '次の番に満開になって、HPを大きく回復する。その前に大きなダメージを与えると止まる。',
  },
  mnu_sakura_saku: {
    name: '満開', kind: 'monster', mp: 0, target: 'self', fxAs: 'nu_sakura_4',
    effect: { type: 'heal', base: [1, 1], ofMax: 0.06 }, cast: '{a}の桜が、一斉に満開になった！\n花の光が、傷をいやしていく…。', anim: 'heal1',
    desc: '満開の花の光で、自分のHPを大きく回復する。',
  },
  mnu_sakura_ne: {
    name: '大きな根っこ', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.45 }, cast: '地面がもり上がって、{a}の太い根っこが飛び出した！', anim: 'smash',
    desc: '太い根っこで、1人に大きなダメージ。',
  },
  mnu_kagami_hikari: {
    name: '鏡のかがやき', kind: 'monster', mp: 0, target: 'self', fxAs: 'nu_kagami_2',
    effect: { type: 'reflect', kind: 'glow' }, cast: '{a}のよろいの鏡が、一斉にかがやき出した…！', anim: 'charge',
    desc: '次の番まで、呪文を跳ね返す。武器や、呪文ではない技で攻めよう。',
  },
};

// ───────────── 戦う 相手の すがた（数えない 形）─────────────
const BOSS_ST = { sleep: 0, poison: 0.3, confuse: 0.1, blind: 0.3, silence: 0.2, paralyze: 0.1 };
// 戦う 人数で 強さを 合わせる（world/battles.js の setup・tools/sim-nushi.mjs）。主に いどむ ころの 仲間の 魔物（S ランク）は 人より たくさん ダメージを 出す ので、
//   手配の 魔物の 表（scaleByPeople。魔物は 半人ぶん）では なく、人（1）と 魔物（1.6）の 力の 合計で HP を きめる。めやすは 人2＋魔物2（1倍）
export const NUSHI_PEOPLE = { mon: 1.6, base: 5.2, mix: 1, spd: [0.72, 0.85, 0.94, 1] };
export function nushiScale(b) {
  const a = b.allies || [], T = NUSHI_PEOPLE, h = a.filter((x) => !(x.kind === 'monster' || x.mon)).length, m = a.length - h, n = Math.max(1, Math.min(4, a.length));
  const hp = Math.max(0.2, Math.min(1.35, (h + m * T.mon) / T.base)), mix = Math.min(1, m / 2) * (n / 4);
  for (const e of b.enemies) {
    const human = MONSTERS_NUSHI_FOE[e.species]?.human;
    if (!human) continue;
    const pure = human[n - 1], atk = pure + (T.mix - pure) * mix; // human … 人だけの 時の 攻撃（1〜4人）
    e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * hp));
    e.atk = Math.round(e.atk * atk); e.mag = Math.round(e.mag * atk);
    e.speed = (e.speed || 1) * T.spd[n - 1];
  }
  return hp;
}
const NR = (id, w = 2) => ({ w, id, cond: `notRecent:${id}` });
const FOE_K = 1.18; // 戦う 時は 少し 大きい（細かい 絵 MON_FINE[仲間の すがた] も この 倍率で。mon-fine-cache.js の fineOf）
const foe = (sp, o) => {
  const m = MONSTERS_NUSHI[sp];
  return {
    ...m, breedOnly: undefined, boss: true, size: 'xl', mp: 9999, drops: { common: ['seed_hp', 4], rare: ['seed_hp', 32] }, soft: { from: 0.6, k: 0.4, top: 0.9 }, artScale: Math.round((m.artScale || 1) * FOE_K * 100) / 100, fineAs: sp, fineK: FOE_K, nushi: true,
    ...o, resist: { ...m.resist, ...BOSS_ST, ...(o.resist || {}) },
  };
};
export const MONSTERS_NUSHI_FOE = {
  nushi_ginga_w: foe('nushi_ginga', {
    lv: 115, hp: 42000, str: 800, def: 330, agi: 230, mag: 600, exp: 60000, gold: 9000, turns: 2, speed: 1.25, dmgK: 3.6, human: [0.5, 0.55, 0.62, 0.74],
    drops: { common: ['seed_mag', 4] },
    actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'nu_ginga_1' }, NR('nu_ginga_3'), { w: 1, id: 'nu_ginga_2', cond: ['hpBelow:0.7', 'notRecent:nu_ginga_2'] }, NR('mnu_ginga_tame')],
  }),
  nushi_okami_w: foe('nushi_okami', {
    lv: 120, hp: 42000, str: 760, def: 320, agi: 330, mag: 500, exp: 66000, gold: 9500, turns: 2, speed: 1.35, dmgK: 3.3, human: [0.42, 0.62, 0.76, 0.97],
    drops: { common: ['seed_agi', 4] },
    actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'nu_okami_1' }, NR('nu_okami_2'), { w: 1, id: 'nu_okami_3', cond: ['hpBelow:0.7', 'notRecent:nu_okami_3'] }, NR('mnu_okami_tame')],
  }),
  nushi_kame_w: foe('nushi_kame', {
    lv: 128, hp: 42000, str: 900, def: 560, agi: 150, mag: 800, exp: 74000, gold: 10000, turns: 2, speed: 1.2, dmgK: 3.95, human: [0.72, 0.79, 0.88, 0.87],
    drops: { common: ['seed_def', 4] },
    actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'nu_kame_1' }, NR('nu_kame_3'), NR('mnu_kame_kora')],
  }),
  nushi_sakura_w: foe('nushi_sakura', {
    lv: 135, hp: 42000, str: 900, def: 430, agi: 220, mag: 900, exp: 82000, gold: 11000, turns: 2, speed: 1.3, dmgK: 5.1, human: [0.52, 0.68, 0.75, 0.85],
    drops: { common: ['seed_hp', 4] },
    actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'mnu_sakura_ne' }, NR('nu_sakura_2', 3), { w: 2, id: 'mnu_sakura_tame', cond: ['hpBelow:0.8', 'notRecent:mnu_sakura_tame'] }],
  }),
  nushi_kagami_w: foe('nushi_kagami', {
    lv: 142, hp: 42000, str: 1000, def: 480, agi: 260, mag: 1000, exp: 90000, gold: 12000, turns: 2, speed: 1.35, dmgK: 5.7, human: [0.55, 0.73, 0.88, 1.04],
    drops: { common: ['seed_mag', 4] },
    actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'nu_kagami_1' }, NR('nu_kagami_3', 1), NR('nu_kagami_4', 1), { w: 2, id: 'mnu_kagami_hikari', cond: ['t:noReflect', 'notRecent:mnu_kagami_hikari'] }],
  }),
};
export function addNushiHidden(table) {
  for (const [id, v] of Object.entries(MONSTERS_NUSHI_FOE)) if (!Object.prototype.hasOwnProperty.call(table, id)) Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
}
// きまった 戦い（encounters.js の FIXED_ENCOUNTERS に まぜる）。sureFlee … かならず にげられる
export const FIXED_NUSHI = Object.fromEntries(NUSHI.map((n) => [nushiEnc(n), { group: [[nushiFoe(n.sp), 1, 1]], bg: n.bg, bgm: 'boss', canFlee: true, sureFlee: true, nushi: true, boss: true }]));
