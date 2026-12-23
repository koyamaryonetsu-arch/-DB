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
    race: 'slime', size: 'l', hit: 'magic', art: 'pururin', artScale: 2.5, tint: { hueTo: 262, sat: 1.1, light: 0.78 },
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
    resist: { ...ST, fire: 0.8, bolt: 1.3 },
    desc: 'こうらの上に、森と滝のある島がのっているカメ。千年に1回だけ泳ぐ向きを変えるので、地図が合わなくなる。',
  }),
  nushi_sakura: mon({
    name: '千年桜の主', lv: 135, hp: 3300, mp: 640, str: 260, def: 360, agi: 200, mag: 380,
    race: 'plant', size: 'xl', hit: 'magic', art: 'elder_treant', box: [88, 94], tint: { hueTo: 335, sat: 0.75, light: 1.2 },
    resist: { ...ST, fire: 1.3, ice: 0.8, wind: 0.7 },
    desc: '花びらの衣をまとった、桜の大木のおじいさん。千年分の春を覚えていて、昔話を始めると朝になる。',
  }),
  nushi_kagami: mon({
    name: '鏡の魔王', lv: 142, hp: 3300, mp: 560, str: 420, def: 430, agi: 270, mag: 520,
    race: 'demon', size: 'l', hit: 'slash', art: 'mirror_knight', artScale: 1.5, tint: { hueTo: 280, sat: 0.9, light: 0.8 },
    resist: { ...ST, light: 0.5, dark: 0.5, blast: 1.3 },
    desc: '割れた鏡のよろいを着た魔王。映った顔が、みんなちがうことを考えているので、一人でも会議ができる。',
  }),
  nushi_tori: mon({
    name: '虹の大鳥', lv: 150, hp: 3200, mp: 620, str: 300, def: 340, agi: 400, mag: 420,
    race: 'spirit', size: 'xl', hit: 'magic', art: 'phoenix', box: [96, 84], tint: { hueTo: 190, sat: 0.8, light: 1.2 },
    resist: { ...ST, wind: 0.4, light: 0.6, dark: 1.3 },
    desc: '尾が七色の光の帯になっている大きな鳥。雨上がりの虹は、この鳥が空を一回りしたあと。',
  }),
  nushi_kujira: mon({
    name: '星の骨くじら', lv: 158, hp: 4400, mp: 520, str: 440, def: 420, agi: 160, mag: 500,
    race: 'undead', size: 'xl', hit: 'bash', art: 'sand_whale', box: [104, 70], tint: { hueTo: 232, sat: 0.5, light: 1.15 },
    resist: { ...ST, dark: 0.4, ice: 0.7, light: 1.3 },
    desc: '骨の間に星空がつまっているくじら。海だと思って泳いでいたら、いつのまにか空だった。気にしていない。',
  }),
  nushi_robo: mon({
    name: 'キズナオー', lv: 165, hp: 3900, mp: 260, str: 600, def: 560, agi: 220, mag: 200,
    race: 'material', size: 'xl', hit: 'bash', art: 'c12c_guard', box: [80, 96], tint: { hueTo: 210, sat: 1.3, light: 1.1 },
    resist: { ...ST, poison: 0, fire: 0.7, ice: 0.7, bolt: 1.3 },
    desc: '消防車、電車、飛行機、ショベルカー、船。5つの乗り物が合体した巨人。だれが頭になるかは、毎朝じゃんけんで決める。',
  }),
  nushi_ryu: mon({
    name: '星渡りの竜', lv: 172, hp: 3400, mp: 900, str: 380, def: 400, agi: 330, mag: 640,
    race: 'dragon', size: 'xl', hit: 'magic', art: 'water_dragon', box: [104, 86], tint: { hueTo: 238, sat: 0.9, light: 0.75 },
    resist: { ...ST, light: 0.5, dark: 0.7, ice: 1.3 },
    desc: '夜空の色をした、細長い竜。流れ星のひげが光った時に願い事を言うと、「ふむ」と返事をしてくれる。',
  }),
  nushi_futago: mon({
    name: '白夜と極夜', lv: 180, hp: 3700, mp: 480, str: 480, def: 400, agi: 420, mag: 480,
    race: 'dragon', size: 'xl', hit: 'bite', art: 'thunder_dragon', box: [100, 92], tint: { hueTo: 250, sat: 0.4, light: 1.1 },
    resist: { ...ST, light: 0.6, dark: 0.6, bolt: 1.3 },
    desc: '白い竜が白夜で、黒い竜が極夜。明けない昼としずまない月を取り合って千年けんか中だが、ねる時はくっついている。',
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
  // 後の 5ひきは、ぜんぶ 今の 物語の さいご（四つの王の約束）の クリアの 後だけ
  { id: 'tori', sp: 'nushi_tori', map: 'c13a_road', zone: 't13a_road', area: [4, 10, 34, 24], need: 'c13_act4', lv: 150, glow: '#ff9ad8', item: 'nu_mark_tori', land: '実りの国へ続く、麦の道', bg: 'c13a_road_night' },
  { id: 'kujira', sp: 'nushi_kujira', map: 'c11_sea', zone: 't11a_sea', area: [2, 38, 38, 46], need: 'c13_act4', lv: 158, glow: '#9ad0ff', item: 'nu_mark_kujira', land: '島がうかぶ、星の海', bg: 'c11a_deck_night' },
  { id: 'robo', sp: 'nushi_robo', map: 'south', zone: 's_pdesert', area: [66, 66, 72, 30], need: 'c13_act4', lv: 165, glow: '#ffb04a', item: 'nu_mark_robo', land: 'コガネ地方の、東の砂漠', bg: 'desert_night' },
  { id: 'ryu', sp: 'nushi_ryu', map: 'c13c_field', zone: 't13c_road', area: [20, 18, 38, 20], need: 'c13_act4', lv: 172, glow: '#8aa0ff', item: 'nu_mark_ryu', land: '魔法の国へ続く、西の山道', bg: 'c13c_road_night' },
  // 千年前: 時の砂時計で いつでも 行ける（シロガネ地方の 地上 ⇔ 千年前）
  { id: 'futago', sp: 'nushi_futago', map: 'c7i_snow', zone: 't7_snow', area: [6, 48, 44, 18], need: 'c13_act4', lv: 180, glow: '#ffffff', item: 'nu_mark_futago', land: '千年前のシロガネの雪原', bg: 'snowfield_night' },
];
export const NUSHI_BY_ID = Object.fromEntries(NUSHI.map((n) => [n.id, n]));
export const NUSHI_BY_SP = Object.fromEntries(NUSHI.map((n) => [n.sp, n]));
export const nushiSym = (n) => `nu_${n.id}`;
export const NUSHI_BY_SYM = Object.fromEntries(NUSHI.map((n) => [nushiSym(n), n]));
export const nushiFoe = (sp) => `${sp}_w`;
// 図鑑に つける 名前: 戦う すがた（nushi_〜_w）の「見た・倒した・属性・落とし物」は 仲間の すがた（図鑑に のる 方）へ。ほかの 魔物は そのまま
export const dexSpecies = (sp) => (/^nushi_[a-z]+_w$/.test(sp) ? sp.slice(0, -2) : sp);
export const nushiEnc = (n) => `nushi_${n.id}`;
// もう しるしを もらったか（1人 1回。引っ越しコードにも 入る）
export const nushiFlag = (n) => `nu_${n.id}`;

// ───────────── しるし（大事な物）─────────────
const RACE = { ginga: 'スライム系', okami: 'けもの系', kame: 'けもの系', sakura: '植物系', kagami: '悪魔系', tori: '精霊系', kujira: 'ゾンビ系', robo: '物質系', ryu: 'ドラゴン系', futago: 'ドラゴン系' };
const MARK = {
  ginga: ['銀河のしるし', 'ぎんがのしるし', '小さな銀河が、中でくるくる回る玉'],
  okami: ['欠けた月のしるし', 'かけたつきのしるし', '大きな歯形の付いた、月のかけら'],
  kame: ['島のしるし', 'しまのしるし', '木が1本だけ生えた、てのひらにのる島'],
  sakura: ['千年桜のしるし', 'せんねんざくらのしるし', 'いつまでもかれない、桜の小枝'],
  kagami: ['鏡のしるし', 'かがみのしるし', '自分だけ、少しおくれて動く小さな鏡'],
  tori: ['虹のしるし', 'にじのしるし', '見る向きで色が変わる、大きな羽'],
  kujira: ['星くじらのしるし', 'ほしくじらのしるし', 'のぞくと星空が見える、小さな骨の輪'],
  robo: ['きずなのしるし', 'きずなのしるし', '5つの乗り物の絵がかいてある、丸いバッジ'],
  ryu: ['流れ星のしるし', 'ながれぼしのしるし', 'まだ少し温かい、流れ星の竜のひげ'],
  futago: ['昼と夜のしるし', 'ひるとよるのしるし', '白いうろこと黒いうろこが、くるくる回る輪'],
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
  nushi_tori: SS({
    names: ['ナナイロ', 'レイン', 'にじまる', 'アーチ'], hint: hint('tori'),
    growth: { hp: 1.38, mp: 1.15, str: 0.8, def: 1.14, agi: 1.4, mag: 1.24, heal: 1.25 },
    learn: [[1, 'nu_tori_1'], [8, 'bagima'], [20, 'behoimi'], [35, 'piorimu'], [50, 'nu_tori_2'], [65, 'behomara'], [80, 'sg_bagikurosu'], [95, 'nu_tori_3'], [120, 'nu_tori_4']],
    gear: { weapons: ['fan', 'staff'], armor: ['cloth', 'robe'], shield: false, head: false },
    note: '虹をかける鳥の主。七色の光で、みんなをまとめて強くする。',
  }),
  nushi_kujira: SS({
    names: ['ホシクジ', 'ボーン', 'うみぼし', 'ざぶーん'], hint: hint('kujira'),
    growth: { hp: 1.8, mp: 1.2, str: 1.25, def: 1.2, agi: 0.65, mag: 1.55, heal: 0.5 },
    learn: [[1, 'nu_kujira_1'], [8, 'm_soul_chill'], [20, 'm_stomp'], [35, 'm_king_press'], [50, 'nu_kujira_2'], [65, 'm_wraith_mist'], [80, 'sg_mahyado'], [95, 'nu_kujira_3'], [120, 'nu_kujira_4']],
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: '夜空を泳ぐくじらの主。動きはゆっくりでも、一度動けば敵全体を丸ごと巻きこむ。',
  }),
  nushi_robo: SS({
    names: ['キズナン', 'ゴーゴー', 'ガッタイ', 'ハタラキ'], hint: hint('robo'),
    growth: { hp: 1.6, mp: 0.75, str: 1.75, def: 1.6, agi: 0.9, mag: 0.6, heal: 0.6 },
    learn: [[1, 'nu_robo_1'], [8, 'kabau'], [20, 'm_harden'], [35, 'm_stomp'], [50, 'nu_robo_2'], [65, 'm_gold_punch'], [80, 'gd_wall'], [95, 'nu_robo_3'], [120, 'nu_robo_4']],
    gear: { weapons: ['hammer', 'axe'], armor: ['heavy'], shield: true, head: 'helm' },
    note: '5つの乗り物が合体したロボの主。みんなの前に立ち、力をためて大きな一発をたたきこむ。',
  }),
  nushi_ryu: SS({
    names: ['ナガレ', 'ミルキー', 'セイガ', 'ひげぼし'], hint: hint('ryu'),
    growth: { hp: 1.5, mp: 1.3, str: 1.0, def: 1.2, agi: 1.2, mag: 1.83, heal: 0.5 },
    learn: [[1, 'nu_ryu_1'], [8, 'hyadaruko'], [20, 'iora'], [35, 'merazoma'], [50, 'nu_ryu_2'], [65, 'mk_raiden'], [80, 'sg_mahyado'], [95, 'nu_ryu_3'], [120, 'nu_ryu_4']],
    gear: { weapons: ['staff'], armor: ['cloth', 'robe'], shield: false, head: false },
    note: '星と星の間を渡る竜の主。だれよりも強い呪文で、夜空の星を呼ぶ。',
  }),
  nushi_futago: SS({
    names: ['ビャクヤ', 'オセロ', 'アサトヨ', 'モノクロ'], hint: hint('futago'),
    growth: { hp: 1.4, mp: 1.1, str: 1.4, def: 1.1, agi: 1.55, mag: 1.35, heal: 0.6 },
    learn: [[1, 'nu_futago_1'], [8, 'm_dragon_claw'], [20, 'm_blaze'], [35, 'dq_dark_breath'], [50, 'nu_futago_2'], [65, 'm_jade_flare'], [80, 'dk_ikari'], [95, 'nu_futago_3'], [120, 'nu_futago_4']],
    gear: { weapons: ['claw', 'sword'], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: '白と黒の、双子の竜の主。1回の力は少し弱いけれど、代わりばんこに2回動く。',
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
    desc: '満月にほえる。自分の攻撃力と素早さが上がり、次の一撃の力が1.8倍になる（何回も当たる技や全体の技は、最初の1回だけ。呪文には効かない）。',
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

  // ───── 虹の大鳥: みんなを 強くする（虹）─────
  nu_tori_1: {
    name: '七色の羽かざり', kana: 'なないろのはねかざり', kind: 'monster', mp: 4, target: 'ally', role: 'sup',
    effect: { type: 'buff', stats: ['atk', 'mag'], mult: 1.2, dur: 30 },
    desc: '虹色の羽を1本、頭にさしてあげる。仲間1人の攻撃力とかしこさを上げる。',
    cast: '{a}が、虹色の羽を1本、そっとさしてくれた。', anim: 'heal_dance',
  },
  nu_tori_2: {
    name: '虹の羽ばたき', kana: 'にじのはばたき', kind: 'monster', mp: 15, target: 'enemies',
    effect: { type: 'magic', element: 'light', base: [72, 86], thr: 55, status: { status: 'blind', chance: 0.3, turns: [2, 3] } },
    desc: '大きなつばさで、七色の風を起こす。敵全体に光のダメージ。目がちかちかすることもある。',
    cast: '{a}が、大きくひと羽ばたき。七色の風が、ごうっと吹いた！', anim: 'wind_petal',
  },
  nu_tori_3: {
    name: '雨上がりの歌', kana: 'あめあがりのうた', kind: 'monster', mp: 22, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'cure', statuses: ['poison', 'sleep', 'paralyze', 'confuse', 'silence', 'blind'] }, { type: 'buff', stats: ['def', 'agi'], mult: 1.3, dur: 45 }, { type: 'regen', base: [30, 36], thr: 60, dur: 35 }] },
    desc: '雨を上がらせる歌を歌う。仲間全員の悪い状態を治し、守備力と素早さを上げる。HPも少しずつ回復する。',
    cast: '{a}が歌うと、雨雲がすうっと消えて、お日様が顔を出した！', anim: 'heal_dance',
  },
  nu_tori_4: {
    name: '七色の大空', kana: 'なないろのおおぞら', kind: 'monster', mp: 38, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stats: ['atk', 'mag', 'def', 'agi'], mult: 1.35, dur: 50 }, { type: 'heal', base: [90, 110], thr: 75 }] },
    desc: '空いっぱいに、大きな虹をかける。仲間全員の攻撃力・かしこさ・守備力・素早さを大きく上げ、HPも回復する。',
    cast: '{a}が、空の端から端まで飛んだ。\nその後ろに…見たこともない、大きな虹！！', anim: 'kizuna_wall',
  },
  // ───── 星の骨くじら: 全体に 大きい（星の 海）─────
  nu_kujira_1: {
    name: '星くずしおふき', kana: 'ほしくずしおふき', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'magic', element: 'dark', base: [11, 15], thr: 10 },
    desc: '頭の上から、星くずをぷしゅーっと吹き上げる。敵全体に闇の小さなダメージ。',
    cast: 'ぷしゅーっ！{a}の頭から、星くずが吹き上がった！', anim: 'void',
  },
  nu_kujira_2: {
    name: '夜空の大波', kana: 'よぞらのおおなみ', kind: 'monster', mp: 16, target: 'enemies',
    effect: { type: 'magic', element: 'ice', base: [78, 92], thr: 55, debuff: { stat: 'agi', mult: 0.8, dur: 25, chance: 0.5 } },
    desc: '骨の尾で夜空をたたいて、星の波を起こす。敵全体に氷のダメージ。素早さを下げることもある。',
    cast: '{a}の尾が、夜空をばしゃんとたたいた！\n空が…波打った！？', anim: 'ice1',
  },
  nu_kujira_3: {
    name: '丸ごとひとのみ', kana: 'まるごとひとのみ', kind: 'monster', mp: 24, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', element: 'dark', base: [140, 160], thr: 78 }, { type: 'status', status: 'confuse', chance: 0.35, turns: [1, 3], quiet: true }] },
    desc: '大きな口で丸ごと飲み込み、おなかの星空でくるくる回して、吐き出す。敵全体に闇の大ダメージ。混乱させることもある。',
    cast: '{a}が、あーーんと大きな口を開けた…！', anim: 'void',
  },
  nu_kujira_4: {
    name: '星海大ジャンプ', kana: 'せいかいだいじゃんぷ', kind: 'monster', mp: 38, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', element: 'void', base: [196, 222], thr: 85 }, { type: 'debuff', stat: 'atk', mult: 0.8, dur: 30, chance: 0.6 }] },
    desc: '星の海から高くはねて、銀河のしぶきと一緒に落ちる。敵全体に、どんな敵にも効く大ダメージ。攻撃力を下げることもある。',
    cast: '{a}が、星の海の底から、高く、高くはねた！！', anim: 'blast2',
  },
  // ───── キズナオー: ためて 大きい・かばう（5つの 乗り物）─────
  nu_robo_1: {
    name: 'びよよんパンチ', kana: 'びよよんぱんち', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'phys', mult: 1.3 },
    desc: '腕のばねが、びよよーんと伸びる。敵1体にダメージ。',
    cast: '{a}の腕が、びよよーーんと伸びた！', anim: 'smash',
  },
  nu_robo_2: {
    name: 'みんなの大きな盾', kana: 'みんなのおおきなたて', kind: 'monster', mp: 12, target: 'self', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'cover', target: 'self', all: true, defMult: 1.5 }, { type: 'buff', stat: 'def', mult: 1.4, dur: 40 }] },
    desc: 'ショベルと船を合わせた、大きな盾を構える。自分の守備力を上げて、仲間全員への攻撃を代わりに受ける。',
    cast: '{a}「ミンナ、ウシロニ、カクレテ！」\nガシャン！大きな盾ができた。', anim: 'charge',
  },
  nu_robo_3: {
    name: 'エンジン全開', kana: 'えんじんぜんかい', kind: 'monster', mp: 14, target: 'self', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'charge', mult: 2.5 }, { type: 'buff', stats: ['atk', 'agi'], mult: 1.3, dur: 45 }] },
    desc: '5つのエンジンを回す。自分の攻撃力と素早さが上がり、次の一撃の力が2.5倍になる（何回も当たる技や全体の技は、最初の1回だけ。呪文には効かない）。',
    cast: 'ブルン、ブルン、ブオオーーン！！\n{a}の5つのエンジンが、全部回った！', anim: 'warcry',
  },
  nu_robo_4: {
    name: '五台大合体', kana: 'ごだいだいがったい', kind: 'monster', mp: 32, target: 'enemy',
    effect: { type: 'phys', mult: 2.7, ignoreDef: 0.25 },
    desc: '消防車、電車、飛行機、ショベルカー、船、全員集合！合体して、必殺の一発。敵1体に、とても大きなダメージ。',
    cast: '「消防車！」「電車！」「飛行機！」「ショベルカー！」「船！」\n五台、大合体！！{a}、参上！', anim: 'gigabreak',
  },
  // ───── 星渡りの竜: 呪文（流れ星）─────
  nu_ryu_1: {
    name: '流れ星のひげ', kana: 'ながれぼしのひげ', kind: 'monster', mp: 4, target: 'enemy', spellLike: true,
    effect: { type: 'magic', element: 'light', base: [22, 28], thr: 12 },
    desc: 'ひげをぴんとはじいて、小さな流れ星を飛ばす。敵1体に光のダメージ。',
    cast: '{a}がひげをはじくと、小さな流れ星が飛んだ！', anim: 'holy',
  },
  nu_ryu_2: {
    name: '願い事を三回', kana: 'ねがいごとをさんかい', kind: 'monster', mp: 8, target: 'self', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'mag', mult: 1.5, dur: 55 }, { type: 'buff', stat: 'agi', mult: 1.2, dur: 55 }, { type: 'atbSet', value: 70, msg: '{t}は早口なので、次の番も早い！' }] },
    desc: '流れ星が消える前に、早口で願い事を三回言う。自分のかしこさがとても上がり、素早さも上がる。次の番も早く来る。',
    cast: '{a}「星よ星よ星よ、力を力を力を！」\n…間に合った！', anim: 'charge',
  },
  nu_ryu_3: {
    name: '隕石投げ', kana: 'いんせきなげ', kind: 'monster', mp: 26, target: 'enemy', spellLike: true,
    effect: { type: 'magic', element: 'blast', base: [240, 266], thr: 85 },
    desc: '落ちてきた隕石を尾で受け止めて、思い切り投げつける。敵1体に爆発の大ダメージ。',
    cast: '空から、真っ赤な隕石が落ちてきた！\n{a}は、尾でひょいと受け止めて…投げた！', anim: 'blast2',
  },
  nu_ryu_4: {
    name: '星渡り大流星群', kana: 'ほしわたりだいりゅうせいぐん', kind: 'monster', mp: 42, target: 'enemies', spellLike: true,
    effect: { type: 'magic', element: 'light', base: [206, 234], thr: 88 },
    desc: '夜空を丸く一回りして、数え切れない流れ星を呼ぶ。敵全体に光の大ダメージ。',
    cast: '{a}が、夜空を大きく一回りした。\n一つ、二つ、三つ…星が、全部、流れ始めた！！', anim: 'blast2',
  },
  // ───── 白夜と極夜: 2回 動く（弱めの 2回）─────
  nu_futago_1: {
    name: '白黒ガブガブ', kana: 'しろくろがぶがぶ', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'phys', mult: 0.62, hits: 2, atbAfter: 20 },
    desc: '白い竜がかぷり、黒い竜がかぷり。敵1体に2回ダメージ。次の番が、少し早く来る。',
    cast: '{a}「お先に！」「次、ぼく！」\n白い竜がガブリ！黒い竜もガブリ！', anim: 'slash_heavy',
  },
  nu_futago_2: {
    name: '白い息と黒い息', kana: 'しろいいきとくろいいき', kind: 'monster', mp: 16, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', element: 'light', base: [40, 48], thr: 55 }, { type: 'magic', element: 'dark', base: [40, 48], thr: 55 }] },
    desc: '白い光の息と、黒い闇の息を順番にはく。敵全体に、光と闇の2回のダメージ。',
    cast: '{a}が、大きく息を吸った。\n白い竜がふうーーっ！黒い竜もふうーーっ！', anim: 'void',
  },
  nu_futago_3: {
    name: '昼と夜の交代', kana: 'ひるとよるのこうたい', kind: 'monster', mp: 14, target: 'self', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stats: ['atk', 'mag', 'agi'], mult: 1.3, dur: 50 }, { type: 'atbSet', value: 100, msg: '{t}は、もう一度すぐに動ける！' }] },
    desc: '片方が休んで、片方が前に出る。自分の攻撃力・かしこさ・素早さが上がり、すぐにもう一度動ける。',
    cast: '{a}「つかれた。交代。」「よしきた！」\n白い竜と黒い竜が、ぱっと入れ替わった！', anim: 'warcry',
  },
  nu_futago_4: {
    name: '太陽と月の輪', kana: 'たいようとつきのわ', kind: 'monster', mp: 38, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', element: 'light', base: [94, 108], thr: 85 }, { type: 'magic', element: 'dark', base: [94, 108], thr: 85 }, { type: 'atbSet', target: 'self', value: 30, msg: '{t}は、まだ動けそうだ！' }] },
    desc: '2ひきが空で輪になって、太陽と月を重ねる。敵全体に、光と闇の2回の大ダメージ。次の番も、少し早く来る。',
    cast: '{a}が、空でくるりと輪になった。\nこの時だけは…けんかをしない！！', anim: 'blast2',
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
    effect: { type: 'reflect', kind: 'mirror' }, cast: '{a}のよろいの鏡が、一斉にかがやき出した…！', anim: 'charge',
    desc: '次の番まで、呪文を跳ね返す。武器や、呪文ではない技で攻めよう。',
  },
  mnu_tori_ame: {
    name: '雨を呼ぶ', kind: 'monster', mp: 0, target: 'self',
    effect: { type: 'telegraph', next: 'mnu_tori_niji', windup: 25, banner: '！雨の後に、虹で強くなる！' }, cast: 'ぽつ、ぽつ…{a}が鳴くと、雨がふり始めた。\n（雨が上がると、虹で強くなってしまう！今のうちに備えよう）', anim: 'charge',
    desc: '次の番に虹がかかって、力が上がる。強くなった力は、打ち消す技で消せる。',
  },
  mnu_tori_niji: {
    name: '七色の虹', kind: 'monster', mp: 0, target: 'self', fxAs: 'nu_tori_4',
    effect: { type: 'buff', stats: ['atk', 'mag'], mult: 1.5, dur: 26 }, cast: '雨が上がって、大きな虹がかかった！\n{a}の羽が、七色に光り出す…！', anim: 'charge',
    desc: '虹の光で、攻撃力とかしこさが大きく上がる。打ち消す技で消すか、守りながら時間がたつのを待とう。',
  },
  mnu_kujira_moguru: {
    name: '夜空にもぐる', kind: 'monster', mp: 0, target: 'self',
    effect: { type: 'burrow', next: 'mnu_kujira_nomu', place: 'sky', warnLines: ['頭の上の星が、ぐらりとゆれた…！（来る！身を守ろう！）'] }, cast: '{a}は、夜空の深い所へ、ざぶんともぐった…！', anim: 'sky_burrow',
    desc: '次の番まで、ねらえない。もどってくる時に「丸ごとひとのみ」。',
  },
  mnu_kujira_nomu: {
    name: '丸ごとひとのみ', kind: 'monster', mp: 0, target: 'enemies', fxAs: 'nu_kujira_3',
    effect: { type: 'magic', element: 'dark', base: [138, 156], thr: 78 }, cast: 'ざばあっ！{a}が、大きな口を開けて飛び出した！！', anim: 'void',
    desc: '夜空の底から飛び出して、みんなを飲み込む大ダメージ。身を守れば、たえられる。',
  },
  mnu_robo_3: {
    name: 'カウントダウン', kind: 'monster', mp: 0, target: 'self',
    effect: { type: 'telegraph', next: 'mnu_robo_2', banner: '！合体まで、あと3つ！' }, cast: '{a}「ガッタイ、スルヨ。」\n消防車と電車が、走ってきた！「サン！」', anim: 'charge',
    desc: '3、2、1と数えた後に「五台大合体」。その間は攻撃してこないので、回復と守りの準備をしよう。',
  },
  mnu_robo_2: {
    name: 'カウントダウン', kind: 'monster', mp: 0, target: 'self',
    effect: { type: 'telegraph', next: 'mnu_robo_1', banner: '！合体まで、あと2つ！' }, cast: '飛行機とショベルカーが、やってきた！\n{a}「ニィ！」', anim: 'charge',
    desc: '「五台大合体」まで、あと2つ。',
  },
  mnu_robo_1: {
    name: 'カウントダウン', kind: 'monster', mp: 0, target: 'self',
    effect: { type: 'telegraph', next: 'mnu_robo_go', banner: '！次に合体する！身を守れ！' }, cast: '最後に、船がやってきた！\n{a}「イチ！」（次が来る！身を守ろう！）', anim: 'charge',
    desc: '次の番に「五台大合体」。身を守ろう。',
  },
  mnu_robo_go: {
    name: '五台大合体', kind: 'monster', mp: 0, target: 'enemies', fxAs: 'nu_robo_4',
    effect: { type: 'phys', mult: 1.4 }, cast: '「消防車！」「電車！」「飛行機！」「ショベルカー！」「船！」\n五台、大合体！！{a}の必殺の一発！', anim: 'gigabreak',
    desc: '合体した大きな力で、みんなに大ダメージ。身を守れば、たえられる。',
  },
  mnu_ryu_uta: {
    name: '星を呼ぶ呪文', kind: 'monster', mp: 0, target: 'self',
    effect: { type: 'telegraph', next: 'mnu_ryu_ochiru', chant: 0.05, windup: 40 }, cast: '{a}が、夜空に向かって呪文を唱え始めた…！\n星が、1つずつ、またたきを止める。', anim: 'charge',
    desc: '次の番に「星渡り大流星群」。大きなダメージを与えるか、呪文を封じると止まる。',
  },
  mnu_ryu_ochiru: {
    name: '星渡り大流星群', kind: 'monster', mp: 0, target: 'enemies', fxAs: 'nu_ryu_4', spellLike: true,
    effect: { type: 'magic', element: 'light', base: [170, 190], thr: 88 }, cast: '{a}の呪文が完成した！\n星が…全部、落ちてくる！！', anim: 'blast2',
    desc: '夜空の星を全部落とす呪文。みんなに、とても大きなダメージ。',
  },
  mnu_futago_wa: {
    name: '輪になって回る', kind: 'monster', mp: 0, target: 'self',
    effect: { type: 'telegraph', next: 'mnu_futago_hiru', windup: 30 }, cast: '白い竜と黒い竜が、輪になって回り始めた…！\n（白い光と黒い闇が、続けて2回来る！）', anim: 'charge',
    desc: '次の番に白い光、その次の番に黒い闇。2回続けて身を守ろう。',
  },
  mnu_futago_hiru: {
    name: '白夜の光', kind: 'monster', mp: 0, target: 'enemies', fxAs: 'nu_futago_2',
    effect: { type: 'multi', parts: [{ type: 'magic', element: 'light', base: [84, 96], thr: 85 }, { type: 'telegraph', next: 'mnu_futago_yoru' }] }, cast: '白い竜が、明けない昼の光を放った！\n（黒い竜も、息を吸い込んでいる…！）', anim: 'holy',
    desc: '白い光で、みんなに大きなダメージ。次は、黒い闇が来る。',
  },
  mnu_futago_yoru: {
    name: '極夜の闇', kind: 'monster', mp: 0, target: 'enemies', fxAs: 'nu_futago_4',
    effect: { type: 'magic', element: 'dark', base: [104, 118], thr: 85 }, cast: '黒い竜が、明けない夜の闇を放った！', anim: 'void',
    desc: '黒い闇で、みんなに大ダメージ。白い光を受けた後なので、回復もしておこう。',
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
    ...m, breedOnly: undefined, boss: true, size: 'xl', mp: 9999, drops: { common: ['seed_hp', 4], rare: ['seed_hp', 32] }, soft: { from: 0.6, k: 0.4, top: 0.9 }, artScale: Math.round((m.artScale || 1) * FOE_K * 100) / 100, box: m.box?.map((v) => Math.round(v * FOE_K)), fineAs: sp, fineK: FOE_K, nushi: true,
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
    lv: 142, hp: 42000, str: 1000, def: 480, agi: 260, mag: 1000, exp: 90000, gold: 12000, turns: 2, speed: 1.35, dmgK: 5.7, human: [0.55, 0.73, 0.88, 1.1],
    drops: { common: ['seed_mag', 4] },
    actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'nu_kagami_1' }, NR('nu_kagami_3', 1), NR('nu_kagami_4', 1), { w: 2, id: 'mnu_kagami_hikari', cond: ['t:noReflect', 'notRecent:mnu_kagami_hikari'] }],
  }),
  nushi_tori_w: foe('nushi_tori', {
    lv: 150, hp: 42000, str: 1000, def: 480, agi: 330, mag: 1050, exp: 100000, gold: 13000, turns: 2, speed: 1.35, dmgK: 5.2, human: [0.42, 0.62, 0.76, 0.92],
    drops: { common: ['seed_agi', 4] },
    actions: [{ w: 4, id: 'attack' }, NR('nu_tori_2', 3), NR('mnu_tori_ame', 2)],
  }),
  nushi_kujira_w: foe('nushi_kujira', {
    lv: 158, hp: 42000, str: 1050, def: 520, agi: 200, mag: 1100, exp: 110000, gold: 14000, turns: 2, speed: 1.3, dmgK: 6.2, human: [0.5, 0.72, 0.86, 1.1],
    drops: { common: ['seed_hp', 4] },
    actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'nu_kujira_1' }, NR('nu_kujira_2'), NR('mnu_kujira_moguru')],
  }),
  nushi_robo_w: foe('nushi_robo', {
    lv: 165, hp: 42000, str: 1150, def: 600, agi: 240, mag: 900, exp: 120000, gold: 15000, turns: 2, speed: 1.35, dmgK: 4.7, human: [0.55, 0.67, 0.7, 0.74],
    drops: { common: ['seed_str', 4] },
    actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'nu_robo_1' }, NR('mnu_robo_3')],
  }),
  nushi_ryu_w: foe('nushi_ryu', {
    lv: 172, hp: 42000, str: 1100, def: 520, agi: 320, mag: 1250, exp: 135000, gold: 17000, turns: 2, speed: 1.4, dmgK: 8.6, human: [0.15, 0.31, 0.34, 0.32], resist: { silence: 0.5 },
    drops: { common: ['seed_mag', 4] },
    actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'nu_ryu_1' }, NR('nu_ryu_3', 1), NR('mnu_ryu_uta')],
  }),
  nushi_futago_w: foe('nushi_futago', {
    lv: 180, hp: 42000, str: 1200, def: 560, agi: 360, mag: 1200, exp: 150000, gold: 20000, turns: 2, speed: 1.45, dmgK: 5.3, human: [0.38, 0.55, 0.62, 0.86],
    drops: { common: ['seed_str', 4] },
    actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'nu_futago_1' }, NR('nu_futago_2'), NR('mnu_futago_wa')],
  }),
};
export function addNushiHidden(table) {
  for (const [id, v] of Object.entries(MONSTERS_NUSHI_FOE)) if (!Object.prototype.hasOwnProperty.call(table, id)) Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
}
// きまった 戦い（encounters.js の FIXED_ENCOUNTERS に まぜる）。sureFlee … かならず にげられる
export const FIXED_NUSHI = Object.fromEntries(NUSHI.map((n) => [nushiEnc(n), { group: [[nushiFoe(n.sp), 1, 1]], bg: n.bg, bgm: 'boss', canFlee: true, sureFlee: true, nushi: true, boss: true }]));
