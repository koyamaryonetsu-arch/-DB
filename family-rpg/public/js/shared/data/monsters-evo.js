// 第139回 M1（docs/plan-r139-new-monsters.md の 3-1）: はじめの 仲間が、最後まで 強く なる 進化 12しゅ
//
//   ぷるりん → はねぷるりん → ぷるりん天使（治す）／ツノうさぎ → つきみうさぎ → 十五夜うさぎ（早い・何回も）
//   こぶしキノコ → げんこつキノコ → キノコ大王（ためて 大きい）／がいこつ剣士 → がいこつ剣豪 → 冥府の剣聖（会心・受け流す）
//   火こぞう → ほむら若衆 → ほむら大将（みんなの 攻撃を 上げる）／ゆきんこ → ゆきむすめ → ふぶき姫（氷で 弱らせる）
//
// ・Lv50 で A ランク・Lv100 で S ランク。しくみは ポケモンの 進化と 同じ（world/evolve.js の「みまもる／とめる」）
//   もとの 6ぴきは いつでも 今の ままで いられる（強さも 技も 前の まま）
// ・やせいには いない（breedOnly・rate 0）。系統配合・まぜ配合の 子にも ならない（recipeOnly）。
//   会い方は 進化と、同じ しゅぞくの 新生配合だけ（ポケモンの 進化の すがたと 同じ）
// ・系統（race）は もとの 魔物と 同じ（奥義・系統配合が かわらない ように。火こぞうの 系統は 精霊）
// ・自分だけの 技（ev_〜）は A が Lv50・70、S が Lv75・90・120。もとの 魔物の 技も つづけて 覚えている
//   （ぷるりんの 体当たり・スカラだけは 入れない。どの 魔物も 同じに なる 共通の 技〈体当たり・スカラ・ホイミ・バイキルト〉は 決まりで 入れず、ホイミだけ 治す 役の ぷるりんの 家族に 残す）
// ・名前の 一覧（names）は もとの 魔物と 同じ … 進化しても 名前が かわらない（しゅぞくの 名前の ままの 子だけ 新しい 名前に）
// ・絵: 絵の 係が MONSTER_ART・MON_FINE に しゅぞくIDで 登録すると それを 使う。それまでは もとの 魔物の 絵（art・artScale・tint）
// ・技の 絵は render/skfx-m1.js（主役の 体の 部分・持ち物の 一覧も そこに ある）
// monsters.js・companions.js・abilities.js が まぜる。ここは ほかの データを import しない

const mon = (o) => ({ exp: 0, gold: 0, breedOnly: true, evo: true, ...o });

export const MONSTERS_EVO = {
  // ───── ぷるりん ─────
  hane_pururin: mon({
    name: 'はねぷるりん', lv: 50, hp: 900, mp: 160, str: 150, def: 130, agi: 130, mag: 140,
    race: 'slime', size: 's', flying: true, hit: 'smash', art: 'pururin', artScale: 1.2, tint: { hueTo: 195, sat: 0.8, light: 1.2 },
    resist: { bolt: 1.3, wind: 0.6, light: 0.8, sleep: 0.6 },
    actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'behoimi', cond: 'allyHurt' }, { w: 1, id: 'ev_haneyasume', cond: 'allyHurt' }],
    desc: '背中に小さな白い羽が生えたぷるりん。つかれた仲間を見つけると、羽を広げて休ませてくれる。',
  }),
  pururin_tenshi: mon({
    name: 'ぷるりん天使', lv: 100, hp: 2700, mp: 420, str: 300, def: 300, agi: 230, mag: 330,
    race: 'slime', size: 'm', flying: true, hit: 'magic', art: 'pururin', artScale: 1.6, tint: { hueTo: 48, sat: 0.7, light: 1.35 },
    resist: { light: 0.4, dark: 1.2, wind: 0.6, bolt: 1.2, sleep: 0.3, poison: 0.5 },
    actions: [{ w: 2, id: 'attack' }, { w: 2, id: 'ev_hikarinowa' }, { w: 2, id: 'ev_tenshi_shizuku', cond: 'allyHurt' }],
    desc: '頭の上に光の輪がうかぶ、天使になったぷるりん。空から降らせる光は、倒れた者も起こすという。',
  }),
  // ───── ツノうさぎ ─────
  tsukimi_usagi: mon({
    name: 'つきみうさぎ', lv: 50, hp: 880, mp: 90, str: 200, def: 120, agi: 190, mag: 80,
    race: 'beast', size: 's', hit: 'smash', art: 'tsunousagi', artScale: 1.25, tint: { hueTo: 230, sat: 0.7, light: 1.15 },
    resist: { light: 0.7, sleep: 0.7 },
    actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'ev_mochitsuki' }, { w: 1, id: 'ev_tsuki_jump' }],
    desc: '月を見るのが大好きなうさぎ。小さなきねを持っていて、ぺったんぺったん、もちをついている。',
  }),
  jugoya_usagi: mon({
    name: '十五夜うさぎ', lv: 100, hp: 2500, mp: 200, str: 470, def: 260, agi: 330, mag: 160,
    race: 'beast', size: 'm', hit: 'smash', art: 'tsunousagi', artScale: 1.7, tint: { hueTo: 45, sat: 0.9, light: 1.3 },
    resist: { light: 0.4, dark: 0.8, sleep: 0.4, paralyze: 0.6 },
    actions: [{ w: 2, id: 'attack' }, { w: 2, id: 'ev_kine_midare' }, { w: 1, id: 'ev_mangetsu' }],
    desc: '十五夜の満月から力をもらった、銀色のうさぎ。大きなきねをふるい、目にも止まらぬ速さで飛び回る。',
  }),
  // ───── こぶしキノコ ─────
  genkotsu_kinoko: mon({
    name: 'げんこつキノコ', lv: 50, hp: 1150, mp: 80, str: 230, def: 160, agi: 80, mag: 70,
    race: 'plant', size: 'm', hit: 'smash', art: 'kobushi', artScale: 1.4, tint: { hueTo: 15, sat: 1.15, light: 0.95 },
    resist: { fire: 1.4, wind: 0.8, poison: 0.3, sleep: 0.5 },
    actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'ev_genkotsu' }, { w: 1, id: 'ev_houshi', cond: 'notRecent:ev_houshi' }],
    desc: 'げんこつが岩のように大きくなったキノコ。きりの中で力をためて、ドスンと一発なぐる。',
  }),
  kinoko_daiou: mon({
    name: 'キノコ大王', lv: 100, hp: 3500, mp: 180, str: 560, def: 370, agi: 130, mag: 150,
    race: 'plant', size: 'l', hit: 'smash', art: 'kobushi', artScale: 2.0, tint: { hueTo: 350, sat: 1.3, light: 1.0 },
    resist: { fire: 1.3, wind: 0.7, blast: 0.8, poison: 0, sleep: 0.3 },
    actions: [{ w: 2, id: 'attack' }, { w: 2, id: 'ev_daiou_genkotsu' }, { w: 1, id: 'ev_kinoko_koushin' }],
    desc: '森のキノコたちの王様。かさのかんむりをかぶり、小さなキノコの兵隊をたくさん連れている。',
  }),
  // ───── がいこつ剣士 ─────
  gaikotsu_kengou: mon({
    name: 'がいこつ剣豪', lv: 50, hp: 980, mp: 80, str: 230, def: 160, agi: 140, mag: 70,
    race: 'undead', size: 'm', hit: 'slash', art: 'skeleton', artScale: 1.15, tint: { hueTo: 210, sat: 0.6, light: 1.05 },
    resist: { fire: 1.3, light: 1.6, dark: 0.6, poison: 0, sleep: 0 },
    actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'ev_iai' }, { w: 1, id: 'ev_hone_kamae', cond: 'notRecent:ev_hone_kamae' }],
    desc: '旅をしながら剣の腕を磨いた、がいこつの剣士。さやから刀をぬいた時には、もう勝負がついている。',
  }),
  meifu_kensei: mon({
    name: '冥府の剣聖', lv: 100, hp: 2850, mp: 190, str: 540, def: 340, agi: 260, mag: 150,
    race: 'undead', size: 'l', hit: 'slash', art: 'skeleton', artScale: 1.5, tint: { hueTo: 265, sat: 0.8, light: 0.95 },
    resist: { fire: 1.2, light: 1.4, dark: 0.3, poison: 0, sleep: 0, paralyze: 0.5 },
    actions: [{ w: 2, id: 'attack' }, { w: 2, id: 'ev_muon' }, { w: 1, id: 'ev_sanzu' }],
    desc: '死者の国で一番の剣の達人。青白い舟に乗って現れ、音もなく刀をふるう。弱い者は決して切らない。',
  }),
  // ───── 火こぞう ─────
  homura_wakashu: mon({
    name: 'ほむら若衆', lv: 50, hp: 850, mp: 170, str: 170, def: 120, agi: 150, mag: 190,
    race: 'spirit', size: 'm', hit: 'smash', art: 'fire_imp', artScale: 1.35, tint: { hueTo: 18, sat: 1.2, light: 1.0 },
    resist: { fire: 0.2, ice: 1.4, water: 1.4, sleep: 0.6 },
    actions: [{ w: 2, id: 'attack' }, { w: 2, id: 'ev_hinowa' }, { w: 1, id: 'ev_hi_taiko', cond: 'notRecent:ev_hi_taiko' }],
    desc: 'お祭りが大好きな、炎の若者。はっぴを着て太鼓を打ち鳴らすと、だれでも元気がわいてくる。',
  }),
  homura_taishou: mon({
    name: 'ほむら大将', lv: 100, hp: 2600, mp: 400, str: 390, def: 280, agi: 250, mag: 430,
    race: 'spirit', size: 'l', hit: 'slash', art: 'fire_imp', artScale: 1.9, tint: { hueTo: 5, sat: 1.35, light: 0.95 },
    resist: { fire: 0.1, ice: 1.2, water: 1.3, sleep: 0.3, confuse: 0.5 },
    actions: [{ w: 2, id: 'attack' }, { w: 2, id: 'ev_taika' }, { w: 1, id: 'ev_shutsujin', cond: 'notRecent:ev_shutsujin' }],
    desc: '炎の仲間をまとめる大将。大きな火のうちわを一ふりすると、みんなの心に火がともる。',
  }),
  // ───── ゆきんこ ─────
  yuki_musume: mon({
    name: 'ゆきむすめ', lv: 50, hp: 780, mp: 190, str: 120, def: 120, agi: 150, mag: 200,
    race: 'spirit', size: 'm', hit: 'magic', art: 'snow_wisp', artScale: 1.3, tint: { hueTo: 205, sat: 0.9, light: 1.1 },
    resist: { ice: 0, fire: 1.4, water: 0.7, sleep: 0.3 },
    actions: [{ w: 2, id: 'attack' }, { w: 2, id: 'ev_tsurara' }, { w: 1, id: 'ev_konayuki', cond: 'notRecent:ev_konayuki' }],
    desc: 'つららの髪飾りをつけた、雪の精霊のむすめ。おどると粉雪がまって、足元がすべりやすくなる。',
  }),
  fubuki_hime: mon({
    name: 'ふぶき姫', lv: 100, hp: 2400, mp: 450, str: 280, def: 270, agi: 250, mag: 460,
    race: 'spirit', size: 'l', hit: 'magic', art: 'snow_wisp', artScale: 1.8, tint: { hueTo: 220, sat: 0.7, light: 1.3 },
    resist: { ice: 0, fire: 1.3, water: 0.5, wind: 0.8, sleep: 0.2, confuse: 0.5 },
    actions: [{ w: 2, id: 'attack' }, { w: 2, id: 'ev_fubuki_miya' }, { w: 1, id: 'ev_shiroi_toiki', cond: 'notRecent:ev_shiroi_toiki' }],
    desc: '雪のお宮に住む、ふぶきの姫。白い息をふうっとふくと、見渡す限りが銀色の世界になる。',
  }),
};

// もとの 魔物の 進化（companions.js が MONSTER_FRIENDS の evolve に 入れる）
export const EVOLVE_EVO = {
  pururin: { lv: 50, to: 'hane_pururin' }, hane_pururin: { lv: 100, to: 'pururin_tenshi' },
  tsunousagi: { lv: 50, to: 'tsukimi_usagi' }, tsukimi_usagi: { lv: 100, to: 'jugoya_usagi' },
  kobushi: { lv: 50, to: 'genkotsu_kinoko' }, genkotsu_kinoko: { lv: 100, to: 'kinoko_daiou' },
  skeleton: { lv: 50, to: 'gaikotsu_kengou' }, gaikotsu_kengou: { lv: 100, to: 'meifu_kensei' },
  fire_imp: { lv: 50, to: 'homura_wakashu' }, homura_wakashu: { lv: 100, to: 'homura_taishou' },
  snow_wisp: { lv: 50, to: 'yuki_musume' }, yuki_musume: { lv: 100, to: 'fubuki_hime' },
};

// ───────────── 仲間に なった とき ─────────────
const P = (o) => ({ rate: 0, breedOnly: true, recipeOnly: true, ...o });
// A の すがたの 技（S の すがたも 覚えている）
const PURU = [[1, 'hoimi'], [5, 'mera'], [10, 'kiariku'], [15, 'behoimi'], [20, 'merami'], [26, 'behomara'], [35, 'zao'], [50, 'ev_haneyasume'], [70, 'ev_fuwafuwa']];
const USA = [[1, 'm_horn'], [4, 'mikawashi'], [8, 'piorimu'], [12, 'kamaitachi'], [17, 'mawashigeri'], [22, 'issen'], [35, 'gh_shinsoku'], [50, 'ev_mochitsuki'], [70, 'ev_tsuki_jump']];
const KINO = [[1, 'seiken'], [3, 'm_sleep_powder'], [7, 'kiarii'], [11, 'bakuretsu'], [16, 'kiaitame'], [22, 'hyakuretsu'], [35, 'm_stomp'], [50, 'ev_genkotsu'], [70, 'ev_houshi']];
const HONE = [[1, 'm_swing'], [5, 'chikaratame'], [10, 'm_glare'], [15, 'mawashigeri'], [21, 'tamashii'], [35, 'tsurugimai'], [50, 'ev_iai'], [70, 'ev_hone_kamae']];
const HOMU = [[1, 'mera'], [4, 'm_fire_spark'], [8, 'gira'], [12, 'merami'], [17, 'begirama'], [26, 'm_blaze'], [35, 'piorimu'], [50, 'ev_hi_taiko'], [70, 'ev_hinowa']];
const YUKI = [[1, 'hyado'], [4, 'm_snow_flurry'], [8, 'rariho'], [12, 'hyadaruko'], [18, 'sg_mahyado'], [26, 'manusa'], [35, 'm_blizzard_breath'], [50, 'ev_konayuki'], [70, 'ev_tsurara']];

const N_PURU = ['ぷるる', 'ぷるお', 'ぷるみ', 'ぷるたろう'], N_USA = ['ツノすけ', 'ピョンタ', 'うさみ', 'ツノまる'], N_KINO = ['コブシン', 'キノパン', 'こぶりん', 'ナグール'];
const N_HONE = ['ホネゾウ', 'カラコロ', 'ボーン', 'しろほね'], N_HOMU = ['ヒノコ', 'メラメラ', 'ボッ', 'ほむら'], N_YUKI = ['ゆきんこ', 'ミノ', 'ふわり', 'ハツユキ'];

export const FRIENDS_EVO = {
  hane_pururin: P({
    rank: 'A', names: N_PURU,
    growth: { hp: 1.1, mp: 1.15, str: 0.9, def: 1.0, agi: 1.25, mag: 1.0, heal: 1.4 },
    learn: [...PURU, [95, 'sg_behoma']],
    gear: { weapons: ['staff', 'fan'], armor: ['cloth', 'robe'], shield: false, head: 'hat' },
    note: '羽の生えたぷるりん。仲間を治すのが得意で、MPも少し分けてくれる。Lv100で、もう一度進化する。',
  }),
  pururin_tenshi: P({
    rank: 'S', names: N_PURU,
    growth: { hp: 1.2, mp: 1.25, str: 0.95, def: 1.1, agi: 1.25, mag: 1.1, heal: 1.45 },
    learn: [...PURU, [75, 'ev_tenshi_shizuku'], [90, 'ev_hikarinowa'], [120, 'ev_shukufuku']],
    gear: { weapons: ['staff', 'fan'], armor: ['cloth', 'robe'], shield: false, head: 'hat' },
    note: '天使になったぷるりん。回復の力は一番。攻撃しながら治す技や、倒れた仲間を起こす技も使う。',
  }),
  tsukimi_usagi: P({
    rank: 'A', names: N_USA,
    growth: { hp: 1.05, mp: 0.75, str: 1.3, def: 0.95, agi: 1.55, mag: 0.65, heal: 0.7 },
    learn: [...USA, [95, 'hyakuretsu']],
    gear: { weapons: ['claw'], armor: ['cloth', 'gi'], shield: false, head: 'hat' },
    note: 'きねを持った、月見の好きなうさぎ。とても素早く、続けて打つ技が得意。Lv100で、もう一度進化する。',
  }),
  jugoya_usagi: P({
    rank: 'S', names: N_USA,
    growth: { hp: 1.15, mp: 0.9, str: 1.31, def: 1.05, agi: 1.58, mag: 0.75, heal: 0.8 },
    learn: [...USA, [75, 'ev_kine_midare'], [90, 'ev_mangetsu'], [120, 'ev_utage']],
    gear: { weapons: ['claw'], armor: ['cloth', 'gi'], shield: false, head: 'hat' },
    note: '満月の力を持つうさぎ。だれよりも素早く、きねで何回も打つ。月見の宴で、みんなを速くする。',
  }),
  genkotsu_kinoko: P({
    rank: 'A', names: N_KINO,
    growth: { hp: 1.3, mp: 0.7, str: 1.45, def: 1.2, agi: 0.85, mag: 0.55, heal: 0.85 },
    learn: [...KINO, [95, 'mouko']],
    gear: { weapons: ['claw'], armor: ['cloth', 'gi'], shield: false, head: 'hat' },
    note: '大きなげんこつのキノコ。きりにかくれて力をため、次の一発で大ダメージ。Lv100で、もう一度進化する。',
  }),
  kinoko_daiou: P({
    rank: 'S', names: N_KINO,
    growth: { hp: 1.5, mp: 0.8, str: 1.65, def: 1.35, agi: 0.9, mag: 0.65, heal: 0.95 },
    learn: [...KINO, [75, 'ev_daiou_genkotsu'], [90, 'ev_kinoko_koushin'], [120, 'ev_mori_ichigeki']],
    gear: { weapons: ['claw'], armor: ['cloth', 'gi', 'heavy'], shield: false, head: 'hat' },
    note: 'キノコたちの王様。動きはおそいが、HPと力はけたちがい。力をためてからの一発は、山もゆらす。',
  }),
  gaikotsu_kengou: P({
    rank: 'A', names: N_HONE, crit: 0.03,
    growth: { hp: 1.1, mp: 0.75, str: 1.28, def: 1.15, agi: 1.05, mag: 0.6, heal: 0.55 },
    learn: [...HONE, [95, 'ms_soul']],
    note: '刀の達人のがいこつ。会心の一撃が出やすく、相手の攻撃を受け流して切り返す。Lv100で、もう一度進化する。',
  }),
  meifu_kensei: P({
    rank: 'S', names: N_HONE, crit: 0.04,
    growth: { hp: 1.15, mp: 0.9, str: 1.35, def: 1.25, agi: 1.08, mag: 0.7, heal: 0.65 },
    learn: [...HONE, [75, 'ev_muon'], [90, 'ev_sanzu'], [120, 'ev_kensei']],
    note: '死者の国の剣の達人。必ず会心になる一太刀を持つ。守りのかたい敵にも強い。',
  }),
  homura_wakashu: P({
    rank: 'A', names: N_HOMU,
    growth: { hp: 1.05, mp: 1.25, str: 1.05, def: 0.95, agi: 1.3, mag: 1.4, heal: 0.8 },
    learn: [...HOMU, [95, 'merazoma']],
    gear: { weapons: ['staff', 'fan', 'boomerang'], armor: ['cloth', 'robe', 'gi'], shield: false, head: 'hat' },
    note: 'お祭り好きの、炎の若者。太鼓を鳴らして、みんなの攻撃力と魔力を上げる。Lv100で、もう一度進化する。',
  }),
  homura_taishou: P({
    rank: 'S', names: N_HOMU,
    growth: { hp: 1.2, mp: 1.3, str: 1.2, def: 1.1, agi: 1.3, mag: 1.45, heal: 0.85 },
    learn: [...HOMU, [75, 'ev_shutsujin'], [90, 'ev_taika'], [120, 'ev_homura_matsuri']],
    gear: { weapons: ['staff', 'fan', 'boomerang', 'spear'], armor: ['cloth', 'robe', 'gi', 'heavy'], shield: false, head: 'helm' },
    note: '炎の大将。号令でみんなを強く、速くして、敵の守りは下げる。仲間が多いほど、たのもしい。',
  }),
  yuki_musume: P({
    rank: 'A', names: N_YUKI,
    growth: { hp: 0.95, mp: 1.4, str: 0.7, def: 0.9, agi: 1.25, mag: 1.45, heal: 1.1 },
    learn: [...YUKI, [95, 'm_soul_chill']],
    note: '雪の精霊のむすめ。粉雪で敵の足を止め、つららで凍らせる。Lv100で、もう一度進化する。',
  }),
  fubuki_hime: P({
    rank: 'S', names: N_YUKI,
    growth: { hp: 1.2, mp: 1.4, str: 0.75, def: 1.15, agi: 1.3, mag: 1.55, heal: 1.1 },
    learn: [...YUKI, [75, 'ev_shiroi_toiki'], [90, 'ev_fubuki_miya'], [120, 'ev_ginsekai']],
    note: 'ふぶきの姫。敵の攻撃力・素早さ・守備力を、次々に下げる。強い相手ほど、この子の出番。',
  }),
};
// ───────────── 自分だけの 技（A 2つ・S 3つ × 6組 ＝ 30）─────────────
//   物さし: 系統の 奥義（Lv30・45・60）・S ランクの 看板の 技（骨の王のいかり・竜王へんしん・世界じゅの いのり）・破壊の一撃・ベホマ
//   A（Lv50・70）は 奥義の Lv30〜60 と 同じ くらい、S（Lv75・90）は 奥義の Lv60 と 同じ くらい、S の Lv120 は 1〜2わり 上まで
const STATUS_ALL = ['poison', 'sleep', 'paralyze', 'confuse', 'blind', 'silence'];
const HURRY = '{t}は、すぐに動けそうだ！';

export const EVO_ABILITIES = {
  // ───── ぷるりん: 治す ─────
  ev_haneyasume: {
    name: 'はねやすめ', kana: 'はねやすめ', kind: 'monster', mp: 14, target: 'allies', role: 'heal',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [55, 70], thr: 50 }, { type: 'mpHeal', base: [6, 10] }] },
    desc: '白い羽をいっぱいに広げて、みんなを休ませる。仲間全員のHPを回復して、MPも少し回復する。',
    cast: '{a}は、白い羽をふわりと広げた。はねやすめ！', anim: 'heal_dance',
  },
  ev_fuwafuwa: {
    name: 'ふわふわ飛び', kana: 'ふわふわとび', kind: 'monster', mp: 12, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'eva', add: 0.15, dur: 40 }, { type: 'cure', statuses: ['sleep', 'paralyze', 'confuse'] }] },
    desc: 'みんなを羽に乗せて、ふわふわ空にうかぶ。仲間全員が攻撃をかわしやすくなり、ねむりやマヒも治る。',
    cast: '{a}の羽に乗って、みんなの体がふわりとうかんだ！', anim: 'buff',
  },
  ev_tenshi_shizuku: {
    name: '天使のしずく', kana: 'てんしのしずく', kind: 'monster', mp: 11, target: 'ally', role: 'heal',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [260, 300], thr: 70 }, { type: 'cure', statuses: STATUS_ALL }] },
    desc: '光の輪からこぼれた、一てきのしずく。仲間1人のHPをとても大きく回復して、悪いじょうたいも全て治す。',
    cast: '{a}の光の輪から、きらりとしずくがこぼれた。', anim: 'heal2',
  },
  ev_hikarinowa: {
    name: '光の輪', kana: 'ひかりのわ', kind: 'monster', spellLike: true, mp: 24, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', element: 'light', base: [95, 115], thr: 80 }, { type: 'heal', target: 'allies', base: [45, 60], thr: 60 }] },
    desc: '頭の上の光の輪を投げる。輪は敵全体を光で打ってから、仲間の所へもどってきて、みんなのHPを回復する。',
    cast: '{a}は、頭の上の光の輪を投げた！', anim: 'holy',
  },
  ev_shukufuku: {
    name: '空からの祝福', kana: 'そらからのしゅくふく', kind: 'monster', mp: 36, target: 'allies', role: 'heal',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [100, 125], thr: 70 }, { type: 'revive', target: 'deadAllies', hpRatio: 0.4 }, { type: 'regen', base: [10, 13], thr: 40, dur: 24 }] },
    desc: '雲の間から光と羽が降ってくる、天使の一番の技。仲間全員のHPを大きく回復し、倒れた仲間も生き返る。しばらく少しずつ回復する。',
    cast: '雲の間から光が差して、白い羽が降ってきた…！{a}の、空からの祝福！', anim: 'heal_dance',
  },

  // ───── ツノうさぎ: 早い・何回も 当てる ─────
  ev_mochitsuki: {
    name: 'もちつき', kana: 'もちつき', kind: 'monster', mp: 10, target: 'enemy',
    effect: { type: 'phys', mult: 0.85, hits: 3, debuff: { stat: 'agi', mult: 0.8, dur: 25, chance: 0.4 } },
    desc: '「ぺったん、ぺったん、ぺったん！」と、きねで敵1体を3回打つ。もちがくっついて、素早さが下がることもある。',
    cast: '{a}は、きねを振り上げた！ぺったん、ぺったん、もちつき！', anim: 'punch_multi',
  },
  ev_tsuki_jump: {
    name: '月へのジャンプ', kana: 'つきへのじゃんぷ', kind: 'monster', mp: 10, target: 'enemy',
    effect: { type: 'phys', mult: 2.1, critBonus: 0.08, atbAfter: 50 },
    desc: '月まで届きそうなジャンプから、真っ直ぐけり下ろす。敵1体に大きなダメージ。身軽なので、次の番が早く来る。',
    cast: '{a}は、月に向かって高く高くはねた！', anim: 'tackle',
  },
  ev_kine_midare: {
    name: 'きねの乱れ打ち', kana: 'きねのみだれうち', kind: 'monster', mp: 24, target: 'enemies',
    effect: { type: 'phys', mult: 0.6, hits: 7, random: true },
    desc: '目が回るほど速く、きねを振り回す。敵にランダムで7回、続けて打つ。',
    cast: '{a}のきねが、いくつにも見える…！きねの乱れ打ち！', anim: 'punch_multi',
  },
  ev_mangetsu: {
    name: '満月落とし', kana: 'まんげつおとし', kind: 'monster', mp: 16, target: 'enemy',
    effect: { type: 'phys', mult: 3.0, element: 'light', ignoreDef: 0.3 },
    desc: '夜空の満月をきねで打って、敵の上に落とす。敵1体に、光のとても大きなダメージ。守りのかたい敵にも効く。',
    cast: '{a}は、満月をめがけてきねをふりぬいた…！満月落とし！', anim: 'star_light',
  },
  ev_utage: {
    name: '十五夜の宴', kana: 'じゅうごやのうたげ', kind: 'monster', mp: 28, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stats: ['agi', 'atk'], mult: 1.25, dur: 40 }, { type: 'atbSet', add: 30, msg: HURRY }, { type: 'heal', base: [45, 60], thr: 60 }] },
    desc: '満月の下で、みんなで月見だんごを食べる。仲間全員の素早さと攻撃力が上がり、HPも回復して、すぐに動けるようになる。',
    cast: 'まんまるの月が昇った！{a}と、十五夜の宴の始まりだ！', anim: 'heal_dance',
  },

  // ───── こぶしキノコ: ためて 大きい ─────
  ev_genkotsu: {
    name: 'げんこつ突き', kana: 'げんこつづき', kind: 'monster', mp: 10, target: 'enemy',
    effect: { type: 'phys', mult: 2.5, ignoreDef: 0.15 },
    desc: '岩のようなげんこつを、真っ直ぐ突き出す。敵1体に大きなダメージ。力をためてから使うと、もっと強い。',
    cast: '{a}は、大きなげんこつを引いて…！げんこつ突き！', anim: 'punch',
  },
  ev_houshi: {
    name: 'ほうしの霧', kana: 'ほうしのきり', kind: 'monster', mp: 10, target: 'enemies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'status', status: 'blind', chance: 0.45, turns: [2, 3], quiet: true }, { type: 'charge', target: 'self', mult: 2.2 }] },
    desc: 'かさから粉をまいて、きりにかくれる。敵全体の攻撃が外れやすくなることがある。その間に力をためて、次の攻撃が2.2倍になる。',
    cast: '{a}は、かさをゆすって粉をまいた！辺りがきりに包まれる…！', anim: 'sleep',
  },
  ev_daiou_genkotsu: {
    name: '大王げんこつ', kana: 'だいおうげんこつ', kind: 'monster', mp: 16, target: 'enemy',
    effect: { type: 'phys', mult: 3.3, ignoreDef: 0.35, acc: 0.95 },
    desc: '王様の特大のげんこつを、上から落とす。敵1体に、とても大きなダメージ。守りのかたい敵にも効く。',
    cast: '{a}のげんこつが、みるみる大きくなった…！大王げんこつ！', anim: 'punch',
  },
  ev_kinoko_koushin: {
    name: 'きのこの行進', kana: 'きのこのこうしん', kind: 'monster', mp: 24, target: 'enemies',
    effect: { type: 'phys', mult: 0.55, hits: 3, status: { status: 'poison', chance: 0.4 } },
    desc: '小さなキノコの兵隊が、列になってふみつけていく。敵全体に3回ずつダメージ。毒にすることもある。',
    cast: 'ピッ、ピッ、ピッ！{a}の号令で、キノコの兵隊が歩き出した！', anim: 'quake',
  },
  ev_mori_ichigeki: {
    name: '森の一撃', kana: 'もりのいちげき', kind: 'monster', mp: 32, target: 'enemies',
    effect: { type: 'phys', mult: 1.95, ignoreDef: 0.2 },
    desc: '森じゅうの力を、右のげんこつに集めて大地を打つ。敵全体に、とても大きなダメージ。力をためてから使うのがおすすめ。',
    cast: '森じゅうの木々が、{a}に力をくれた…！森の一撃！', anim: 'quake',
  },

  // ───── がいこつ剣士: 会心・受け流す ─────
  ev_iai: {
    name: '居合い', kana: 'いあい', kind: 'monster', mp: 10, target: 'enemy',
    effect: { type: 'phys', mult: 1.9, critBonus: 0.3 },
    desc: 'さやから刀をぬく、その一瞬で切る。敵1体に大きなダメージ。会心の一撃がとても出やすい。',
    cast: '{a}は、静かに刀に手をそえて…居合い！', anim: 'slash_fast',
  },
  ev_hone_kamae: {
    name: '骨の構え', kana: 'ほねのかまえ', kind: 'monster', mp: 8, target: 'self', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stats: ['def', 'eva'], mult: 1.3, add: 0.15, dur: 30 }, { type: 'stance', stance: 'counter', mult: 1.8, ignoreDef: 0.2 }] },
    desc: '骨をカタカタずらして、攻撃を受け流す構え。守備力が上がり、攻撃をかわしやすくなる。次の番までになぐられたら、切り返す。',
    cast: '{a}は、骨をカタカタと鳴らして、ゆらりと構えた。', anim: 'guard',
  },
  ev_muon: {
    name: '無音の一太刀', kana: 'むおんのひとたち', kind: 'monster', mp: 16, target: 'enemy',
    effect: { type: 'phys', mult: 1.25, forceCrit: true },
    desc: '音もなく、気がついた時には切られている。敵1体に、必ず会心の一撃。守備力は関係ない。',
    cast: '全ての音が消えた…。{a}の、無音の一太刀。', anim: 'slash_fast',
  },
  ev_sanzu: {
    name: '三途の舟斬り', kana: 'さんずのふなぎり', kind: 'monster', mp: 26, target: 'enemies',
    effect: { type: 'phys', mult: 1.6, critBonus: 0.08, dispel: true },
    desc: '青白い舟に乗って、川を渡りながら切り抜ける。敵全体に大ダメージ。敵が強くなっていた力も消す。',
    cast: '青白い川が流れてきた…。{a}は舟に乗り、すべるように切り抜けた！', anim: 'slash_multi',
  },
  ev_kensei: {
    name: '剣聖の極み', kana: 'けんせいのきわみ', kind: 'monster', mp: 28, target: 'enemy',
    effect: { type: 'phys', mult: 0.55, hits: 5, critBonus: 0.2 },
    desc: '剣の道の、一番奥の技。敵1体を、五つの太刀筋で続けて切る。どの一太刀も会心になりやすい。',
    cast: '{a}は、ゆっくりと目を開いた…。剣聖の極み！', anim: 'slash_multi',
  },

  // ───── 火こぞう: みんなの 攻撃を 上げる ─────
  ev_hi_taiko: {
    name: '火の太鼓', kana: 'ひのたいこ', kind: 'monster', mp: 15, target: 'allies', role: 'sup',
    effect: { type: 'buff', stats: ['atk', 'mag'], mult: 1.25, dur: 40 },
    desc: 'ドンドンドン！燃える太鼓を打ち鳴らす。仲間全員の攻撃力と魔力が上がる。',
    cast: 'ドン、ドドン！{a}は、燃える太鼓を打ち鳴らした！', anim: 'warcry',
  },
  ev_hinowa: {
    name: '火の輪くぐり', kana: 'ひのわくぐり', kind: 'monster', mp: 14, target: 'enemies',
    effect: { type: 'magic', element: 'fire', base: [110, 135], thr: 65 },
    desc: '大きな火の輪をくぐり抜けて、炎をまとったまま飛び込む。敵全体に炎のダメージ。',
    cast: '「それっ！」{a}は、火の輪をくぐって飛び込んだ！', anim: 'fire_tornado',
  },
  ev_shutsujin: {
    name: '出陣の炎', kana: 'しゅつじんのほのお', kind: 'monster', mp: 22, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stats: ['atk', 'mag'], mult: 1.2, dur: 40 }, { type: 'atbSet', add: 40, msg: '{t}は、勢いよく走り出した！' }] },
    desc: '火のうちわをかかげて「出陣！」とさけぶ。仲間全員の攻撃力と魔力が上がり、すぐに動けるようになる。',
    cast: '{a}「みんな、行くぞ！出陣だーっ！」', anim: 'warcry',
  },
  ev_taika: {
    name: '大火の采配', kana: 'たいかのさいはい', kind: 'monster', mp: 26, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', element: 'fire', base: [130, 155], thr: 80 }, { type: 'debuff', stat: 'def', mult: 0.8, dur: 30, chance: 0.55 }] },
    desc: '火のうちわを一ふりして、大きな炎に命令する。敵全体に炎の大ダメージ。敵の守備力が下がることもある。',
    cast: '{a}がうちわをふると、炎が生き物のように走り出した！', anim: 'fire_wave',
  },
  ev_homura_matsuri: {
    name: 'ほむら祭り', kana: 'ほむらまつり', kind: 'monster', mp: 36, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', element: 'fire', base: [145, 170], thr: 80 }, { type: 'buff', target: 'allies', stats: ['atk', 'mag'], mult: 1.25, dur: 40 }] },
    desc: '炎のみこしと花火で大騒ぎ。敵全体に炎の大ダメージ。その上、仲間全員の攻撃力と魔力も上がる。',
    cast: '「わっしょい、わっしょい！」{a}の、ほむら祭りだ！', anim: 'fire_tornado',
  },

  // ───── ゆきんこ: 氷で 弱らせる ─────
  ev_konayuki: {
    name: '粉雪の舞', kana: 'こなゆきのまい', kind: 'monster', mp: 12, target: 'enemies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'debuff', stat: 'agi', mult: 0.75, dur: 30, chance: 0.75 }, { type: 'debuff', stat: 'atk', mult: 0.85, dur: 30, chance: 0.6 }] },
    desc: 'そでをひるがえして、粉雪を散らす。敵全体の素早さが下がり、手がかじかんで攻撃力も下がる。',
    cast: '{a}がくるりと回ると、粉雪がきらきらとまい始めた。', anim: 'ice1',
  },
  ev_tsurara: {
    name: 'つららの髪飾り', kana: 'つららのかみかざり', kind: 'monster', spellLike: true, mp: 12, target: 'enemy',
    effect: { type: 'magic', element: 'ice', base: [165, 195], thr: 75, status: { status: 'paralyze', chance: 0.25, turns: [1, 2] } },
    desc: '髪からぬいたつららを、するどく投げる。敵1体に氷の大ダメージ。凍って動けなくなることもある。',
    cast: '{a}は、つららの髪飾りをすっとぬいた！', anim: 'ice2',
  },
  ev_shiroi_toiki: {
    name: '白い吐息', kana: 'しろいといき', kind: 'monster', mp: 18, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', element: 'ice', base: [75, 90], thr: 70, breath: true }, { type: 'debuff', stat: 'atk', mult: 0.75, dur: 30, chance: 0.8 }, { type: 'debuff', stat: 'agi', mult: 0.8, dur: 30, chance: 0.6 }] },
    desc: '真っ白な息を、ふうっとふきかける。敵全体に氷のダメージ。攻撃力が大きく下がり、素早さも下がりやすい。',
    cast: '{a}は、真っ白な息を、ふうっとふきかけた…。', anim: 'ice2',
  },
  ev_fubuki_miya: {
    name: 'ふぶきの宮', kana: 'ふぶきのみや', kind: 'monster', spellLike: true, mp: 28, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', element: 'ice', base: [130, 155], thr: 80 }, { type: 'buff', target: 'allies', stat: 'def', mult: 1.2, dur: 40 }] },
    desc: '雪と氷のお宮を建てる。吹雪が敵全体に氷の大ダメージを与え、お宮のかべが仲間全員の守備力を上げる。',
    cast: '雪がうずまいて、大きなお宮になった！{a}の、ふぶきの宮！', anim: 'blizzard',
  },
  ev_ginsekai: {
    name: '銀世界', kana: 'ぎんせかい', kind: 'monster', spellLike: true, mp: 36, target: 'enemies',
    effect: {
      type: 'multi',
      parts: [
        { type: 'magic', element: 'ice', base: [165, 190], thr: 80 },
        { type: 'debuff', stat: 'def', mult: 0.75, dur: 30, chance: 0.8 },
        { type: 'atbSet', sub: 35, chance: 0.5, msg: '{t}は、かちんと凍って止まった！', failMsg: '{t}は、氷をはらいのけた！' },
      ],
    },
    desc: '見渡す限りを、銀色の雪でおおう。敵全体に氷の大ダメージ。守備力が下がり、凍って動きが止まる敵もいる。',
    cast: '世界から色が消えて、全てが銀色になった…。{a}の、銀世界。', anim: 'blizzard',
  },
};
