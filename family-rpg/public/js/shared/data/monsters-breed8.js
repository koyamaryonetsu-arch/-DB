// 第139回 M1（docs/plan-r139-new-monsters.md の 3-2）: 配合だけで 会える 魔物 8しゅ（どれも S ランク。系統ごとに 1ぴき）
//
//   ぷるりん大行進（スライム … 何回も 当てる）・こがねぎつね（けもの … まどわす・炎）・ひまわり砲台（植物 … ためて 大きい）・
//   おばけ団長（悪魔 … いろいろな 弱らせ方）・楽団の精（精霊 … みんなを 強くする）・幽霊列車（ゾンビ … 全体に 当てて 早い）・
//   お菓子の城（物質 … 守る・治す）・本の竜（ドラゴン … いろいろな 呪文）
//
// ・やせいには いない（breedOnly・rate 0）。系統配合・まぜ配合の 子にも ならない（recipeOnly）。下の RECIPES_BREED8（どちらの 親も Lv50 いじょう）だけ
//   親は 第4部（第10〜13章）の 魔物。今までの きまった 組み合わせには どの 組も かさならない（test/monsters-r139b.test.js）
// ・自分だけの 技（bd_〜）は 3つずつ: Lv1（生まれて すぐ 使える 小さい 技）・Lv50・Lv120（いちばんの 技）
// ・絵: 絵の 係が MONSTER_ART・MON_FINE に しゅぞくIDで 登録すると それを 使う。それまでは 近い 魔物の 絵（art・artScale・tint）
// ・技の 絵は render/skfx-m2.js
// monsters.js・companions.js・abilities.js が まぜる。ここは ほかの データを import しない

const mon = (o) => ({ exp: 0, gold: 0, breedOnly: true, breed8: true, ...o });

export const MONSTERS_BREED8 = {
  pururin_parade: mon({
    name: 'ぷるりん大行進', lv: 90, hp: 2500, mp: 180, str: 430, def: 270, agi: 270, mag: 170,
    race: 'slime', size: 'l', hit: 'smash', art: 'pururin_tower', artScale: 1.25, tint: { hueTo: 40, sat: 1.05, light: 1.08 },
    resist: { bolt: 1.2, wind: 0.8, fire: 0.8, confuse: 0.3, sleep: 0.5 },
    actions: [{ w: 2, id: 'attack' }, { w: 2, id: 'bd_yamakuzure' }, { w: 1, id: 'bd_poyopoyo' }],
    desc: '小さなぷるりんが山のように重なって、旗をふりながら歩く。いつもだれかが、転がり落ちている。',
  }),
  kogane_gitsune: mon({
    name: 'こがねぎつね', lv: 92, hp: 2150, mp: 360, str: 300, def: 230, agi: 320, mag: 410,
    race: 'beast', size: 'l', hit: 'bite', art: 'dark_wolf', artScale: 1.35, tint: { hueTo: 42, sat: 1.35, light: 1.35 },
    resist: { fire: 0.2, ice: 1.2, water: 1.3, confuse: 0.1, dark: 0.8 },
    actions: [{ w: 2, id: 'attack' }, { w: 2, id: 'bd_kokonotsu' }, { w: 1, id: 'bd_kitsunebi' }],
    desc: '金色の毛の大きなきつね。九本の尾の先に火がともる。人をからかうのが大好きだが、うそはつかない。',
  }),
  himawari_cannon: mon({
    name: 'ひまわり砲台', lv: 94, hp: 3100, mp: 190, str: 500, def: 350, agi: 110, mag: 190,
    race: 'plant', size: 'l', hit: 'smash', art: 'rose_queen', artScale: 1.35, tint: { hueTo: 50, sat: 1.4, light: 1.15 },
    resist: { fire: 0.8, light: 0.3, ice: 1.4, dark: 1.2, sleep: 0.5 },
    actions: [{ w: 2, id: 'attack' }, { w: 2, id: 'bd_tane' }, { w: 1, id: 'bd_taihou' }],
    desc: 'お日様の方を向いて大きくなった、ひまわりの砲台。種をドーンと飛ばす。夜は、うつむいてねている。',
  }),
  obake_danchou: mon({
    name: 'おばけ団長', lv: 96, hp: 2350, mp: 380, str: 310, def: 260, agi: 270, mag: 390,
    race: 'demon', size: 'l', hit: 'slash', art: 'koakuma', artScale: 1.8, tint: { hueTo: 330, sat: 1.1, light: 0.95 },
    resist: { dark: 0.3, light: 1.3, confuse: 0.2, blind: 0.3, sleep: 0.5 },
    actions: [{ w: 2, id: 'attack' }, { w: 2, id: 'bd_bikkuri' }, { w: 1, id: 'bd_muchi' }],
    desc: '夜だけ開く、おばけサーカスの団長。高い帽子からテントを出して、お客さんをびっくりさせるのが生きがい。',
  }),
  gakudan_sei: mon({
    name: '楽団の精', lv: 98, hp: 2300, mp: 430, str: 250, def: 260, agi: 250, mag: 370,
    race: 'spirit', size: 'l', flying: true, hit: 'magic', art: 'bell_sprite', artScale: 1.6, tint: { hueTo: 280, sat: 0.85, light: 1.12 },
    resist: { wind: 0.5, light: 0.7, dark: 1.2, silence: 0.1, sleep: 0.4 },
    actions: [{ w: 2, id: 'attack' }, { w: 2, id: 'bagima' }, { w: 1, id: 'bd_shirabe', cond: 'notRecent:bd_shirabe' }],
    desc: '指揮棒を持った音楽の精霊。周りにうかぶ楽器は、みんな自分で音を鳴らす。拍手をもらうと光る。',
  }),
  yurei_ressha: mon({
    name: '幽霊列車', lv: 100, hp: 2700, mp: 200, str: 450, def: 300, agi: 340, mag: 200,
    race: 'undead', size: 'l', hit: 'smash', art: 'minecart_ghost', artScale: 1.7, tint: { hueTo: 215, sat: 0.9, light: 0.95 },
    resist: { dark: 0.3, light: 1.4, fire: 0.7, poison: 0, sleep: 0, water: 1.2 },
    actions: [{ w: 2, id: 'attack' }, { w: 2, id: 'bd_kiteki' }, { w: 1, id: 'bd_tokkyuu' }],
    desc: '青い火で走る、古い機関車のおばけ。夜の霧の中から汽笛が聞こえたら、もう通り過ぎた後だ。',
  }),
  okashi_shiro: mon({
    name: 'お菓子の城', lv: 102, hp: 3200, mp: 250, str: 290, def: 450, agi: 110, mag: 190,
    race: 'material', size: 'l', hit: 'smash', art: 'gold_golem', artScale: 1.35, tint: { hueTo: 335, sat: 0.75, light: 1.3 },
    resist: { fire: 1.3, water: 1.2, blast: 0.7, bolt: 0.7, poison: 0, sleep: 0.3 },
    actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'bd_biscuit', cond: 'notRecent:bd_biscuit' }, { w: 1, id: 'bd_oyatsu', cond: 'allyHurt' }],
    desc: 'ビスケットのかべにクリームの屋根の、歩くお城。おなかがすいた子には、そっと窓からおやつをくれる。',
  }),
  hon_ryu: mon({
    name: '本の竜', lv: 104, hp: 2450, mp: 450, str: 300, def: 290, agi: 220, mag: 460,
    race: 'dragon', size: 'l', hit: 'magic', art: 'great_dragon', artScale: 0.95, tint: { hueTo: 30, sat: 0.55, light: 1.2 },
    resist: { fire: 1.3, ice: 0.7, bolt: 0.7, wind: 0.8, dark: 0.7, silence: 0.1, sleep: 0.4 },
    actions: [{ w: 1, id: 'attack' }, { w: 2, id: 'bd_mitsu' }, { w: 1, id: 'bd_shiori' }],
    desc: '図書館の一番奥で、千年読まれなかった本が竜になった。うろこの一枚一枚に、物語が書いてある。',
  }),
};

// ───────────── 生まれかた（companions.js の BREED_RECIPES に まぜる）─────────────
const LV = 50;
export const RECIPES_BREED8 = [
  { a: 'c13a_jam', b: 'c11c_tsun', minLv: LV, child: 'pururin_parade' }, // ジャムぷるりん ＋ たいようのトランプへい（列に なって 行進）
  { a: 'c12a_wolf', b: 'c13d_wisp', minLv: LV, child: 'kogane_gitsune' }, // もりかげオオカミ ＋ 約束ランプ（尾に ともる 火）
  { a: 'c13a_potato', b: 'c12c_beetle', minLv: LV, child: 'himawari_cannon' }, // ころころイモ ＋ ポンプカブト（畑と 大砲）
  { a: 'c13b_gargoyle', b: 'c13a_box', minLv: LV, child: 'obake_danchou' }, // ねむらずガーゴイル ＋ ぬすみばこ（びっくり箱）
  { a: 'c12b_siren', b: 'c12b_conch', minLv: LV, child: 'gakudan_sei' }, // うずの歌姫 ＋ まき貝の番兵（歌と 貝の ラッパ）
  { a: 'c12a_mummy', b: 'c12c_guard', minLv: LV, child: 'yurei_ressha' }, // ふなのりミイラ ＋ ダムの番兵ロボ（旅人と 機械）
  { a: 'c13a_bird', b: 'c12d_golem', minLv: LV, child: 'okashi_shiro' }, // むぎつぶドリ ＋ こけむしゴーレム（小麦と 石の かべ）
  { a: 'c13d_serpent', b: 'c11b_lamp', minLv: LV, child: 'hon_ryu' }, // ぬしヘビ ＋ なふだランプ（湖の 主と、名前を 読む 明かり）
];

// ───────────── 仲間に なった とき ─────────────
const P = (o) => ({ rank: 'S', rate: 0, breedOnly: true, recipeOnly: true, ...o });
export const FRIENDS_BREED8 = {
  pururin_parade: P({
    names: ['わっしょい', 'ぷるたい', 'はたもち', 'ぽよぽよ'],
    growth: { hp: 1.2, mp: 0.85, str: 1.35, def: 1.1, agi: 1.35, mag: 0.8, heal: 0.9 },
    learn: [[1, 'bd_poyopoyo'], [5, 'm_king_press'], [10, 'piorimu'], [20, 'm_jelly_spin'], [35, 'dq_karakuri_rush'], [50, 'bd_yamakuzure'], [70, 'm_warcry'], [95, 'dq_royal_press'], [120, 'bd_daikoushin']],
    note: '小さなぷるりんの集まり。とにかく数が多く、何回も続けて当てる技が得意。旗を持てば負けない。',
  }),
  kogane_gitsune: P({
    names: ['こがね', 'コンタ', 'いなほ', 'たまも'],
    growth: { hp: 1.05, mp: 1.2, str: 0.9, def: 0.95, agi: 1.45, mag: 1.5, heal: 0.8 },
    learn: [[1, 'bd_kitsunebi'], [5, 'manusa'], [10, 'merami'], [20, 'medapani'], [35, 'dq_lantern'], [50, 'bd_kokonotsu'], [70, 'merazoma'], [95, 'dq_rose_charm'], [120, 'bd_maboroshi']],
    gear: { weapons: ['claw', 'fan', 'staff'], armor: ['cloth', 'robe'], shield: false, head: 'hat' },
    note: '九つの火を持つきつね。とても素早く、敵を混乱させたり、まぼろしを見せたりしながら焼く。',
  }),
  himawari_cannon: P({
    names: ['サンフラ', 'たねゾウ', 'ひなた', 'ドーン'],
    growth: { hp: 1.4, mp: 0.9, str: 1.6, def: 1.3, agi: 0.7, mag: 0.9, heal: 0.95 },
    learn: [[1, 'bd_tane'], [5, 'm_root_heal'], [10, 'chikaratame'], [20, 'm_branch_whip'], [35, 'tamashii'], [50, 'bd_nikkou'], [70, 'issen'], [95, 'bm_hakai'], [120, 'bd_taihou']],
    note: 'ひまわりの砲台。動きはおそいが、日の光をためて一発を打つ。一発の大きさなら、だれにも負けない。',
  }),
  obake_danchou: P({
    names: ['だんちょう', 'シルク', 'バケット', 'ドロン'],
    growth: { hp: 1.15, mp: 1.25, str: 1.05, def: 1.05, agi: 1.25, mag: 1.35, heal: 0.75 },
    learn: [[1, 'bd_muchi'], [5, 'rariho'], [10, 'rukani'], [20, 'm_trick_light'], [35, 'm_dark_bolt'], [50, 'bd_bikkuri'], [70, 'mahoton'], [95, 'sm_jigo'], [120, 'bd_circus']],
    gear: { weapons: ['whip', 'staff', 'dagger'], armor: ['cloth', 'robe'], shield: false, head: 'hat' },
    note: 'おばけサーカスの団長。ねむり・混乱・まぼろし・毒と、弱らせ方の種類が一番多い。むちを装備できる。',
  }),
  gakudan_sei: P({
    names: ['マエスト', 'ドレミ', 'カノン', 'ソナタ'],
    growth: { hp: 1.15, mp: 1.35, str: 0.8, def: 1.1, agi: 1.25, mag: 1.35, heal: 1.3 },
    learn: [[1, 'bd_shirabe'], [5, 'bagi'], [10, 'baikiruto'], [20, 'bagima'], [35, 'sukuruto'], [50, 'bd_march'], [70, 'sg_bagikurosu'], [95, 'behomara'], [120, 'bd_koukyou']],
    note: '音楽の精霊。仲間の素早さ・守り・攻撃・魔力を、曲で次々に上げる。いるだけで、みんなが強くなる。',
  }),
  yurei_ressha: P({
    names: ['ポッポ', 'シュポー', 'よぎり', 'テツ'],
    growth: { hp: 1.25, mp: 0.95, str: 1.35, def: 1.15, agi: 1.55, mag: 0.9, heal: 0.5 },
    learn: [[1, 'bd_kiteki'], [5, 'm_glare'], [10, 'mawashigeri'], [20, 'm_soul_chill'], [35, 'm_king_press'], [50, 'bd_tokkyuu'], [70, 'm_wraith_mist'], [95, 'm_avalanche'], [120, 'bd_shuuten']],
    // 列車の 体: 武器は 持てない。かたい 鉄の 板は 着られる
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: 'helm' },
    note: '機関車のおばけ。敵みんなをはね飛ばしながら走り抜け、次の番もすぐに来る。武器は持てない。',
  }),
  okashi_shiro: P({
    names: ['ショコラ', 'マカロン', 'パフェ', 'ビスケ'],
    growth: { hp: 1.45, mp: 1.1, str: 0.95, def: 1.6, agi: 0.65, mag: 0.85, heal: 1.35 },
    learn: [[1, 'bd_biscuit'], [5, 'kabau'], [10, 'behoimi'], [20, 'm_harden'], [35, 'm_stomp'], [50, 'bd_oyatsu'], [70, 'gd_wall'], [95, 'sg_behoma'], [120, 'bd_toride']],
    // 城の 屋根が ある: 頭には 何も のせられない
    gear: { weapons: ['axe'], armor: ['cloth', 'heavy'], shield: true, head: false },
    note: '歩くお菓子のお城。仲間の前に立って守り、おやつで少しずつ治す。攻撃は苦手。',
  }),
  hon_ryu: P({
    names: ['ページ', 'ものがたり', 'しおり', 'ブック'],
    growth: { hp: 1.45, mp: 1.4, str: 1.25, def: 1.3, agi: 1.15, mag: 1.5, heal: 0.4 },
    learn: [[1, 'bd_shiori'], [5, 'gira'], [10, 'hyadaruko'], [20, 'iora'], [35, 'mk_raiden'], [50, 'bd_mitsu'], [70, 'merazoma'], [95, 'sg_mahyado'], [120, 'bd_oshimai']],
    gear: { weapons: ['staff'], armor: ['cloth', 'robe'], shield: false, head: 'hat' },
    note: '古い本でできた竜。炎・氷・爆発・雷・光と、色々な呪文を読み上げる。弱点を探すのが上手。',
  }),
};

// ───────────── 自分だけの 技（3つ × 8 ＝ 24）─────────────
//   物さし: Lv1 … 今の Lv1〜5 の 技（ぷるりん斬り・いばらのムチ・メラ・おたけび）／Lv50 … 奥義の Lv45〜60／Lv120 … 奥義の Lv60 の 1〜2わり 上まで（進化の S と 同じ）
export const BREED8_ABILITIES = {
  // ───── ぷるりん大行進: 数が 多い ─────
  bd_poyopoyo: {
    name: 'ぽよぽよ三連', kana: 'ぽよぽよさんれん', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 0.5, hits: 3 },
    desc: '小さなぷるりんが3びき、順番にぶつかっていく。敵1体に、小さなダメージを3回。',
    cast: '「えいっ！」「やあっ！」「それっ！」{a}の、ぽよぽよ三連！', anim: 'tackle',
  },
  bd_yamakuzure: {
    name: 'ぷるりん山くずれ', kana: 'ぷるりんやまくずれ', kind: 'monster', mp: 18, target: 'enemies',
    effect: { type: 'phys', mult: 0.47, hits: 8, random: true },
    desc: '高く重なったぷるりんの山が、ぐらりと倒れる。敵にランダムで8回、ぽよんぽよんと降り注ぐ。',
    cast: '{a}の山が、ぐらぐらゆれて…くずれたー！', anim: 'quake',
  },
  bd_daikoushin: {
    name: 'ぷるぷるパレード', kana: 'ぷるぷるぱれーど', kind: 'monster', mp: 32, target: 'enemies',
    effect: { type: 'phys', mult: 0.55, hits: 9, random: true, critBonus: 0.05 },
    desc: '色とりどりのぷるりんが、旗とラッパで大パレード。敵にランダムで9回ぶつかる。会心の一撃も出やすい。',
    cast: 'パンパカパーン！町じゅうのぷるりんが集まってきた！{a}の、大パレード！', anim: 'quake',
  },
  // ───── こがねぎつね: まどわす・炎 ─────
  bd_kitsunebi: {
    name: 'ゆらゆらきつね火', kana: 'ゆらゆらきつねび', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'magic', element: 'fire', base: [14, 18], thr: 10, status: { status: 'blind', chance: 0.2, turns: [2, 3] } },
    desc: '尾の先の火を、ふわりと飛ばす。敵1体に炎のダメージ。まぼろしに包むこともある。',
    cast: '{a}の尾の火が、ゆらゆらと飛んでいった。', anim: 'fire1',
  },
  bd_kokonotsu: {
    name: '九つの尾火', kana: 'ここのつのおび', kind: 'monster', mp: 17, target: 'enemies',
    effect: { type: 'magic', element: 'fire', base: [90, 110], thr: 60, status: { status: 'confuse', chance: 0.3, turns: [1, 2] } },
    desc: '九本の尾の火が、輪になって回りながらおそいかかる。敵全体に炎のダメージ。目が回って混乱することもある。',
    cast: '{a}の九本の尾が、ぱっと開いた！九つの火が回り出す！', anim: 'fire_tornado',
  },
  bd_maboroshi: {
    name: '黄金の大まぼろし', kana: 'おうごんのおおまぼろし', kind: 'monster', mp: 34, target: 'enemies',
    effect: {
      type: 'multi',
      parts: [
        { type: 'magic', element: 'fire', base: [140, 165], thr: 80 },
        { type: 'status', status: 'confuse', chance: 0.45, turns: [1, 3], quiet: true },
        { type: 'status', status: 'blind', chance: 0.5, turns: [2, 4], quiet: true },
      ],
    },
    desc: '赤い鳥居がどこまでも続く、金色のまぼろしの世界へさそいこむ。敵全体に炎の大ダメージ。混乱やまぼろしにかかりやすい。',
    cast: 'コーン…と{a}の鳴き声がひびいて、赤い鳥居がどこまでも続いていく…！', anim: 'fire_wave',
  },
  // ───── ひまわり砲台: ためて 大きい ─────
  bd_tane: {
    name: '種でっぽう', kana: 'たねでっぽう', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.55, acc: 0.95 },
    desc: '大きな種を、ポンッと打ち出す。敵1体に、普通の攻撃より強いダメージ。',
    cast: '{a}は、大きな種をポンッと打ち出した！', anim: 'hit',
  },
  bd_nikkou: {
    name: 'お日様チャージ', kana: 'おひさまちゃーじ', kind: 'monster', mp: 8, target: 'self', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [110, 130], thr: 60 }, { type: 'charge', mult: 2.5 }] },
    desc: '花をいっぱいに開いて、お日様の光を浴びる。自分のHPを回復して、次の攻撃が2.5倍になる。',
    cast: '{a}は、お日様の方を向いて、花をいっぱいに開いた！', anim: 'charge',
  },
  bd_taihou: {
    name: '真夏の大砲', kana: 'まなつのたいほう', kind: 'monster', mp: 28, target: 'enemy',
    effect: { type: 'phys', mult: 3.9, element: 'light', ignoreDef: 0.3 },
    desc: '夏の光を全部つめこんだ、お日様の玉を打つ。敵1体に、光のものすごいダメージ。守りのかたい敵にも効く。',
    cast: '{a}の花が、まぶしくかがやく…！真夏の大砲、発射！', anim: 'star_light',
  },
  // ───── おばけ団長: いろいろな 弱らせ方 ─────
  bd_muchi: {
    name: 'ぴしゃりとむち', kana: 'ぴしゃりとむち', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'phys', mult: 1.25, debuff: { stat: 'atk', mult: 0.85, dur: 25, chance: 0.5 } },
    desc: '「さあ、静かに！」と、むちを鳴らす。敵1体にダメージ。攻撃力が下がることもある。',
    cast: '{a}「さあ、静かに！」ぴしゃりとむちが鳴った！', anim: 'slash_fast',
  },
  bd_bikkuri: {
    name: 'びっくり箱の夜', kana: 'びっくりばこのよる', kind: 'monster', mp: 16, target: 'enemies', role: 'sup',
    effect: {
      type: 'multi',
      parts: [
        { type: 'status', status: 'sleep', chance: 0.3, turns: [1, 2], quiet: true },
        { type: 'status', status: 'confuse', chance: 0.3, turns: [1, 2], quiet: true },
        { type: 'status', status: 'blind', chance: 0.4, turns: [2, 3], quiet: true },
        { type: 'status', status: 'poison', chance: 0.4, quiet: true },
      ],
    },
    desc: '箱から何が飛び出すかは、お楽しみ。敵全体が、ねむり・混乱・まぼろし・毒のどれかにかかる（いくつもかかることもある）。',
    cast: '{a}「さあさあ、この箱を開けてごらん！」ビヨヨーン！', anim: 'sleep',
  },
  bd_circus: {
    name: 'おばけサーカス', kana: 'おばけさーかす', kind: 'monster', spellLike: true, mp: 34, target: 'enemies',
    effect: {
      type: 'multi',
      parts: [
        { type: 'magic', element: 'dark', base: [120, 145], thr: 80 },
        { type: 'debuff', stat: 'def', mult: 0.8, dur: 30, chance: 0.65 },
        { type: 'debuff', stat: 'atk', mult: 0.8, dur: 30, chance: 0.65 },
        { type: 'debuff', stat: 'agi', mult: 0.8, dur: 30, chance: 0.65 },
      ],
    },
    desc: '大きなテントに敵をまねいて、おばけのショーを見せる。敵全体に闇の大ダメージ。守備力・攻撃力・素早さが下がりやすい。',
    cast: '{a}「ようこそ、真夜中のサーカスへ！」大きなテントが立ち上がった！', anim: 'dark_wings',
  },
  // ───── 楽団の精: みんなを 強くする ─────
  bd_shirabe: {
    name: '軽やかな調べ', kana: 'かろやかなしらべ', kind: 'monster', mp: 4, target: 'allies', role: 'sup',
    effect: { type: 'buff', stat: 'agi', mult: 1.15, dur: 30 },
    desc: '笛のような、はずむ音を鳴らす。仲間全員の素早さが少し上がる。',
    cast: '{a}が指揮棒をふると、足取りの軽くなる曲が流れた。', anim: 'heal_dance',
  },
  bd_march: {
    name: '勇気のマーチ', kana: 'ゆうきのまーち', kind: 'monster', mp: 18, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stats: ['def', 'mag'], mult: 1.25, dur: 40 }, { type: 'cure', statuses: ['sleep', 'paralyze', 'confuse', 'silence'] }] },
    desc: '太鼓とラッパの、胸をはりたくなる曲。仲間全員の守備力と魔力が上がり、ねむりや混乱も吹き飛ぶ。',
    cast: 'タッタカ、タッタカ！{a}の楽団が、勇気のマーチを鳴らした！', anim: 'heal_dance',
  },
  bd_koukyou: {
    name: '夜明けの交響曲', kana: 'よあけのこうきょうきょく', kind: 'monster', mp: 38, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stats: ['atk', 'mag', 'def', 'agi'], mult: 1.25, dur: 45 }, { type: 'mpHeal', base: [10, 16] }] },
    desc: '全ての楽器が一つになる、大きな曲。仲間全員の攻撃力・魔力・守備力・素早さが上がり、MPも回復する。',
    cast: '静かな笛の音から始まって…全ての楽器が鳴り響いた！{a}の、夜明けの交響曲！', anim: 'heal_dance',
  },
  // ───── 幽霊列車: 全体に 当てて 早い ─────
  bd_kiteki: {
    name: '霧の汽笛', kana: 'きりのきてき', kind: 'monster', mp: 3, target: 'enemies',
    effect: { type: 'phys', mult: 0.62 },
    desc: '「ポーッ！」と汽笛を鳴らして、蒸気を吹き出す。敵全体に小さなダメージ。',
    cast: 'ポーーーッ！{a}の汽笛が、霧の中にひびいた！', anim: 'wind1',
  },
  bd_tokkyuu: {
    name: '真夜中の特急', kana: 'まよなかのとっきゅう', kind: 'monster', mp: 16, target: 'enemies',
    effect: { type: 'phys', mult: 1.2, atbAfter: 45 },
    desc: 'ものすごい速さで、敵の間を走り抜ける。敵全体にダメージ。止まらずに走るので、次の番が早く来る。',
    cast: 'ガタンゴトン、ガタンゴトン…{a}が、ものすごい速さで走ってきた！', anim: 'quake',
  },
  bd_shuuten: {
    name: '終点のない旅', kana: 'しゅうてんのないたび', kind: 'monster', mp: 32, target: 'enemies',
    effect: { type: 'phys', mult: 1.7, element: 'dark', critBonus: 0.08, atbAfter: 50 },
    desc: 'どこにも着かない線路を、いつまでも走り続ける。敵全体に闇の大ダメージ。走り終わっても、またすぐに走り出す。',
    cast: '「次は、終点…では、ありません」{a}の線路が、霧の中へ伸びていく…！', anim: 'dark_slash',
  },
  // ───── お菓子の城: 守る・治す ─────
  bd_biscuit: {
    name: 'ビスケットのかべ', kana: 'びすけっとのかべ', kind: 'monster', mp: 4, target: 'allies', role: 'sup',
    effect: { type: 'buff', stat: 'def', mult: 1.12, dur: 30 },
    desc: 'さくさくのビスケットを、みんなの前に積み上げる。仲間全員の守備力が少し上がる。',
    cast: '{a}は、みんなの前にビスケットのかべを積み上げた！', anim: 'guard',
  },
  bd_oyatsu: {
    name: '三時のおやつ', kana: 'さんじのおやつ', kind: 'monster', mp: 16, target: 'allies', role: 'heal',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [40, 52], thr: 50 }, { type: 'regen', base: [18, 23], thr: 45, dur: 30 }] },
    desc: 'ケーキとクッキーと紅茶で、一休み。仲間全員のHPを回復する。おなかがいっぱいで、しばらくの間もずっと回復が続く。',
    cast: 'カランカラン、三時のかねが鳴った！{a}の、おやつの時間！', anim: 'heal_dance',
  },
  bd_toride: {
    name: 'クリーム大とりで', kana: 'くりーむおおとりで', kind: 'monster', mp: 34, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'def', mult: 1.35, dur: 45 }, { type: 'heal', base: [85, 105], thr: 60 }, { type: 'cover', target: 'self', all: true }] },
    desc: 'お城がぐんぐん大きくなって、みんなを中に入れる。仲間全員の守備力がとても上がり、HPも回復する。しばらく仲間全員をかばう。',
    cast: '{a}が、もくもくと大きくなっていく…！みんな、中へどうぞ！', anim: 'guard',
  },
  // ───── 本の竜: いろいろな 呪文 ─────
  bd_shiori: {
    name: 'しおりの矢', kana: 'しおりのや', kind: 'monster', spellLike: true, mp: 2, target: 'enemy',
    effect: { type: 'magic', element: 'light', base: [20, 27], thr: 12 },
    desc: '光るしおりを、矢のように飛ばす。敵1体に光のダメージ。',
    cast: '{a}のページから、光るしおりが飛び出した！', anim: 'holy',
  },
  bd_mitsu: {
    name: '三つの章', kana: 'みっつのしょう', kind: 'monster', spellLike: true, aiSum: true, mp: 15, target: 'enemies',
    effect: {
      type: 'multi',
      parts: [
        { type: 'magic', element: 'fire', base: [50, 58], thr: 30 },
        { type: 'magic', element: 'ice', base: [50, 58], thr: 30 },
        { type: 'magic', element: 'bolt', base: [50, 58], thr: 30 },
      ],
    },
    desc: '「火の山の章」「氷の国の章」「雷の塔の章」を続けて読む。敵全体に、炎・氷・雷のダメージを1回ずつ。',
    cast: 'パラパラパラ…{a}が、三つの章を読み始めた！', anim: 'fire_wave',
  },
  bd_oshimai: {
    name: '物語の終わり', kana: 'ものがたりのおわり', kind: 'monster', spellLike: true, mp: 32, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', element: 'void', base: [193, 217], thr: 85, dispel: true }, { type: 'status', status: 'silence', chance: 0.5, turns: [2, 3], quiet: true }] },
    desc: '世界を1さつの本にして、パタンと閉じる。敵全体に、どんな敵にも効く大ダメージ。強くなっていた力を消し、呪文もふうじる。',
    cast: '「めでたし、めでたし」{a}が、大きな本をゆっくりと閉じた…。', anim: 'blast2',
  },
};
