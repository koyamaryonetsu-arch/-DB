// 第6部 第1章 第4幕「からの巣」の 魔物 6・中ボス「借り巣」・ボス「息づまり」・寄り道「大息づまり」（戦いの 係。docs/part6/plan-c18d.md・docs/part6-c18d.md）※ ネタバレ注意
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない。姿の 絵は 絵の 係。ボスの しかけは shared/battle-c18d.js（土台は battle-c18.js）
//   借り巣 … 三つの 巣を 移る。動く 前に 次の 巣の 枝が ゆれる。「先に入る」で ふさいで、細い枝に 続けて 二回 → 落ちる（今だ）
//   息づまり … 一人ずつの 胸に 風が たまる。「息を吐く」で 返す。重なると ぶつかる・ためすぎると むせる
//   大息づまり … しかけは 同じ。むせるのが 一つ 早く、数は 見えない（何度でも）
// ・どれも たおさない（HP が 1 に なると 勝ち）
// ・強さは tools/sim-ch18.mjs で 合わせた（Lv180・店ランク29。docs/part6-c18d.md）

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C18D_MINIONS = ['c18d_kumo', 'c18d_eda', 'c18d_hane', 'c18d_kara', 'c18d_nenrin', 'c18d_hazure'];
export const C18D_KARI = 'c18d_karisu', C18D_IKI = 'c18d_ikizumari', C18D_OOIKI = 'c18d_ooiki';
export const C18D_MEDAL = { [C18D_KARI]: 'boss_c18d_karisu', [C18D_IKI]: 'boss_c18d_ikizumari', [C18D_OOIKI]: 'boss_c18d_ooiki' };

// 人数で 合わせる 表（battle-c9a.js の pickPeople。bare は 仲間 なしの 2人・3人）
const PEOPLE = {
  few: { hp: [1.25, 1.2, 1, 1, 1], atk: [1, 1, 1, 1, 1] },
  bare: { hp: [0.85, 0.72], atk: [1, 1] },
  solo: { hp: 0.65, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
// 借り巣: hit 巣ごとの 効き（futoi 深い・ha 普通・hoso 浅い・ochi 落ちた 時）／ like 行きたがる 重み ／ drop 移った 時に 降る 羽 ／ poke つつき出す 傷（最大HPの わりあい。guard 身を 守って いた 時。1〜5人）／ wait ゆれた・移った・落ちた あとの のび
// head … 最初の 一手だけの おくれ（家族が 一度も 命令を えらべない まま 倒れない ように。大息づまりも 同じ 数）
const KARISU = { kind: 'karisu', head: 40, hit: { futoi: 0.55, ha: 0.95, hoso: 1.35, ochi: 2.3 }, like: { futoi: 5, ha: 3, hoso: 2 }, drop: { futoi: [0.5, 0.48, 0.47, 0.54, 0.54], ha: [0.3, 0.26, 0.26, 0.3, 0.3], hoso: 0 }, poke: { k: [0.16, 0.22, 0.24, 0.24, 0.24], guard: [0.08, 0.1, 0.11, 0.11, 0.11] }, wait: { sway: 170, move: 60, fall: 330 }, ...PEOPLE, solo: { hp: 0.9, atk: 1 } };
// 息づまり: cap むせる 数 ／ blow 吐き返す 傷（ボスの 最大HPの わりあい。1・2・3）／ shut 帆が 張って いる 時の 倍・loose ゆるんだ 時の 倍（吐いた 強さごと）／ clash ぶつかった 時の 傷 ／ choke むせた 人数ごとの 全員の 傷・chokeN 人数の 倍 ／ stillEvery 息を 止めるまで・aimEvery こぶが 向くまで ／ wait … beat 動いた あとの のび・aim こぶが 向いた あと・snore いびきが とぎれた あと（全員に 番が 来るまで）・cough むせた 人
const IKI = { kind: 'ikizumari', head: 40, cap: 4, blow: { k: [0.006, 0.018, 0.04] }, shut: 0.85, loose: [1, 1.3, 1.6], clash: 0.16, choke: [0.52, 0.7, 0.8, 0.88], chokeN: [0.9, 0.95, 0.97, 1, 1.05], stillEvery: 4, aimEvery: 2, wait: { beat: 235, aim: 460, cough: 60 }, ...PEOPLE, solo: { hp: 0.9, atk: 1 } };
const OOIKI = { ...IKI, kind: 'ooiki', cap: 3, dim: 1, snoreEvery: 5, choke: [0.44, 0.62, 0.74, 0.84], roar: { k: [0.36, 0.44, 0.48, 0.48, 0.5], guard: [0.14, 0.16, 0.18, 0.18, 0.19] }, wait: { beat: 230, aim: 460, cough: 60, snore: 460 } };
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };
const DMGK = { k: 1.6, few: [0.97, 0.9, 1, 1, 1], bare: [0.8, 0.82], solo: 0.45 };
const st = { poison: 0.5, sleep: 0.5, confuse: 0.5 }, el = (o) => ({ fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o, ...st });
const act = (a, b, wb = 1, wa = 2) => [{ w: 3, id: a }, { w: wb, id: b, cond: `notRecent:${b}` }, { w: wa, id: 'attack' }];

export const MONSTERS_C18D = {
  // ── からの 巣の 森 ──
  c18d_kumo: {
    name: '空き巣グモ', lv: 180, hp: 5980, mp: 270, str: 1150, def: 810, agi: 570, mag: 540, exp: 41000, gold: 7330,
    race: 'beast', size: 'm', hit: 'slash', region: 9,
    resist: el({ dark: 0.7, fire: 1.3 }), drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: act('m19_ak_drop', 'm19_ak_web'),
    desc: 'だれもいない巣に、先に糸を張る。中の物は、取らない。帰って来た時、最初にかかるのが自分だと、まだ気づいていない。',
  },
  c18d_eda: {
    name: '枝ひろい', lv: 180, hp: 6340, mp: 240, str: 1160, def: 860, agi: 460, mag: 520, exp: 41100, gold: 7340,
    race: 'beast', size: 'm', hit: 'smash', region: 9,
    resist: el({ wind: 0.7, fire: 1.45 }), drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: act('m19_eh_swing', 'm19_eh_pile'),
    desc: '落ちた枝を集めて、体にしている獣。良い枝を見つけると、古い枝を一本、きちんと置いて行く。炎がよく効く。',
  },
  c18d_hane: {
    name: '羽ぬけ', lv: 180, hp: 5820, mp: 410, str: 850, def: 760, agi: 520, mag: 920, exp: 41200, gold: 7350,
    race: 'spirit', size: 'm', hit: 'magic', region: 9,
    resist: el({ wind: 0.5, ice: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: act('m19_hn_heap', 'm19_hn_wish'),
    desc: 'ぬけた羽が集まって、歩いている。飛べると思っている時が、一番危ない。',
  },
  c18d_kara: {
    name: '殻かぶり', lv: 180, hp: 6080, mp: 260, str: 1130, def: 930, agi: 440, mag: 530, exp: 41000, gold: 7330,
    race: 'beast', size: 'm', hit: 'smash', region: 9,
    resist: el({ ice: 0.7, bolt: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: act('m19_kk_bump', 'm19_kk_hide'),
    desc: '大きすぎる殻を、かぶっている。出るのは、いつでもできる。出た事は、ない。',
  },
  // ── 幹の 中 ──
  c18d_nenrin: {
    name: '年輪うず', lv: 180, hp: 5560, mp: 400, str: 870, def: 780, agi: 480, mag: 930, exp: 40800, gold: 7310,
    race: 'material', size: 'm', hit: 'magic', region: 9,
    resist: el({ light: 0.7, dark: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_hp', 160] },
    actions: act('m19_nr_year', 'm19_nr_hundred'),
    desc: '木の年輪が、うずになって、抜け出した物。目を回すのは、たいてい、本人。',
  },
  c18d_hazure: {
    name: '葉ずれ', lv: 180, hp: 5480, mp: 330, str: 1120, def: 770, agi: 620, mag: 600, exp: 40900, gold: 7320,
    race: 'spirit', size: 'm', hit: 'slash', region: 9,
    resist: el({ wind: 0.7, bolt: 1.3 }), drops: { common: ['moonherb', 10], rare: ['seed_heal', 160] },
    actions: act('m19_hz_edge', 'm19_hz_rustle'),
    desc: 'うすい葉が、人の形に重なっている。後ろに立つ。振り返ると、葉が一枚、落ちている。',
  },

  // ── 中ボス「借り巣」（森 3階の 手前）──
  [C18D_KARI]: {
    name: '借り巣', lv: 180, hp: 66000, mp: 9999, str: 3520, def: 710, agi: 345, mag: 1840, exp: 262000, gold: 79000,
    speed: 4.8, race: 'beast', size: 'xl', boss: true, turns: 1, hit: 'claw', region: 9, spdK: SPDK, dmgK: { ...DMGK, solo: 0.76 },
    drops: { bonus: ['c18d_kareeda', 'star_iron'], medal: C18D_MEDAL[C18D_KARI] }, resist: RES({}), c18: KARISU,
    actions: [{ w: 3, id: 'm19k_peck' }, { w: 2, id: 'm19k_rain', cond: 'notRecent:m19k_rain' }, { w: 1, id: 'm19k_twig', cond: 'notRecent:m19k_twig' }],
    desc: 'ほかの鳥の巣に入って、大きくなった影。よその巣の枝を、体にさしている。自分の巣の作り方は、だれにも習っていない。',
  },
  // ── ボス「息づまり」（うろの 手前）──
  [C18D_IKI]: {
    name: '息づまり', lv: 180, hp: 74000, mp: 9999, str: 3500, def: 710, agi: 340, mag: 1900, exp: 318000, gold: 96000,
    speed: 4.8, race: 'spirit', size: 'xl', boss: true, turns: 1, hit: 'smash', region: 9, spdK: SPDK, dmgK: { ...DMGK, solo: 0.84 },
    drops: { bonus: ['c18d_kobu', 'star_iron'], medal: C18D_MEDAL[C18D_IKI] }, resist: RES({}), c18: IKI,
    actions: [{ w: 3, id: 'm19i_knob' }, { w: 2, id: 'm19i_whirl', cond: 'notRecent:m19i_whirl' }],
    desc: '長い間、行き先の無かった風が、木のこぶをまとった物。吐き出し方を、忘れている。少しずつなら、思い出せる。',
  },
  // ── 寄り道「大息づまり」（幹の 一番下。何度でも）──
  [C18D_OOIKI]: {
    name: '大息づまり', lv: 180, hp: 88000, mp: 9999, str: 3640, def: 710, agi: 350, mag: 2300, exp: 340000, gold: 98000,
    speed: 4.8, race: 'spirit', size: 'xl', boss: true, turns: 1, hit: 'smash', region: 9, spdK: SPDK, dmgK: { ...DMGK, solo: 0.84 },
    drops: { bonus: ['c18d_kobu', 'star_iron'], medal: C18D_MEDAL[C18D_OOIKI] }, resist: RES({}), c18: OOIKI,
    actions: [{ w: 3, id: 'm19i_knob' }, { w: 2, id: 'm19o_roll', cond: 'notRecent:m19o_roll' }],
    desc: '根の底で眠っている、だれよりも古い風。いびき一つで、幹が鳴る。起こさなければ、何もしない。起こしたのは、こちら。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる）。森は 若枝の皮・幹は 息の葉
export const C18D_MAT_DROPS = {
  c18d_kumo: ['c18d_kawa', 3], c18d_eda: ['c18d_kawa', 4], c18d_hane: ['c18d_kawa', 2], c18d_kara: ['c18d_kawa', 2],
  c18d_nenrin: ['c18d_iki_ha', 3], c18d_hazure: ['c18d_iki_ha', 4],
};
