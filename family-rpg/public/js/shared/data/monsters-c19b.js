// 第6部 第2章 第2幕の 魔物 8・ボス「鳴りやまず」「くすぶり」（戦いの 係。docs/part6/plan-c19b.md・docs/part6-c19b.md）※ ネタバレ注意
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない。姿の 絵は 絵の 係。ボスの しかけは shared/battle-c19b.js（土台は battle-c18.js）
//   鳴りやまず … 同じ 事を 続けると 重なって 強く なる。耳を すました 次の 番に、重なった 数だけ その人へ 返る。「だまる」で 消せる。みんなの 音が 消えて いれば、今だ
//   くすぶり … けむりは 二つだけ・消えない。包まれた 者は ねらわれにくく、打つ 力も 落ちる。「あおぐ」で 送る。二つとも ボスに かかると、せきこむ
// ・2つの 島は どちらを 先に 回っても よいので、強さは 同じくらい。どれも たおさない（HP が 1 に なると 勝ち）
// ・強さは tools/sim-ch18.mjs で 合わせた（Lv180・店ランク31。docs/part6-c19b.md）

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C19B_MINIONS = ['c19b_otogai', 'c19b_shiotsuno', 'c19b_oumu', 'c19b_warekane', 'c19b_susu', 'c19b_kemuneko', 'c19b_futa', 'c19b_gotoku'];
export const C19B_NARI = 'c19b_nariyamazu', C19B_KUSU = 'c19b_kusuburi';
export const C19B_MEDAL = { [C19B_NARI]: 'boss_c19b_nariyamazu', [C19B_KUSU]: 'boss_c19b_kusuburi' };

// 人数で 合わせる 表（battle-c9a.js の pickPeople。bare は 仲間 なしの 2人・3人）
const PEOPLE = {
  few: { hp: [1.25, 1.02, 1, 1, 1], atk: [1, 1, 1, 1, 1] },
  bare: { hp: [0.85, 0.72], atk: [1, 1] },
  solo: { hp: 0.9, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
// 鳴りやまず: up 重なった 数ごとの 強さ（1・2・3。与える ダメージと いやし）／ mamo 守りの 音の 受ける ダメージ ／ back 返る 大きさ（最大HPの わりあい）・backm 守りの 音 ／ every 耳を すますまでの ふつうの 番（ふだん・半分から）／ open 自分の 音が ひびいた あと ／ wait … beat 動いた あと・mimi 耳を すました あと（全員に 番が 来るまで）・kaeru 返した あと・rest 今だ
// head … 最初の 一手だけの おくれ（家族が 一度も 命令を えらべない まま 倒れない ように）
const NARI = { kind: 'nariyamazu', head: 360, up: [1, 1.2, 1.45], mamo: [1, 0.88, 0.76], back: [0.17, 0.77, 0.98], backm: [0.04, 0.07, 0.1], every: [3, 3], open: 2.2, wait: { beat: 150, mimi: 330, kaeru: 95, rest: 330 }, ...PEOPLE };
// くすぶり: weak 包まれた 人の 力 ／ veil 包まれた 人の 受ける ダメージ ／ fog ボスに かかった 時の 効きぐあい・dim その 時の ボスの 力 ／ open せきこんで いる 間 ／ haze はぜ火（最大HPの わりあい。身を 守ると 半分）・graze けむりの 中で かすった 時・miss はずれる わりあい ／ hot 白い 火の はね返り ／ every 赤く なるまでの ふつうの 番 ／ wait … beat・aka 赤く なった あと・haze はぜた あと・seki せきこんだ あと
const KUSU = { kind: 'kusuburi', head: 360, weak: 0.55, veil: 0.6, fog: 0.6, dim: 0.75, open: 1.6, haze: 1.05, kona: 0.48, graze: 0.12, miss: 0.5, hot: 0.05, every: 3, wait: { beat: 80, aka: 330, haze: 80, seki: 300 }, ...PEOPLE };
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, water: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };
const DMGK = { k: 1.6, few: [0.97, 0.95, 1, 1.05, 1.3], bare: [0.8, 0.82], solo: 0.6 };
const st = { poison: 0.5, sleep: 0.5, confuse: 0.5 }, el = (o) => ({ fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o, ...st });
const act = (a, b, wb = 1, wa = 2) => [{ w: 3, id: a }, { w: wb, id: b, cond: `notRecent:${b}` }, { w: wa, id: 'attack' }];

export const MONSTERS_C19B = {
  // ── 音の 島 ──
  c19b_otogai: {
    name: '音ため貝', lv: 180, hp: 6520, mp: 280, str: 1160, def: 930, agi: 380, mag: 560, exp: 42200, gold: 7520,
    race: 'beast', size: 'm', hit: 'smash', region: 9,
    resist: el({ ice: 0.7, bolt: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm21_og_dasu', cond: 'notRecent:m21_og_dasu' }, { w: 2, id: 'm21_og_nomu', cond: 'notRecent:m21_og_nomu' }, { w: 2, id: 'attack' }],
    desc: '気に入った音は、うずの一番おくへ、しまう。出し方を、忘れた音もある。耳を当てると、いやがる。',
  },
  c19b_shiotsuno: {
    name: '塩角ジカ', lv: 180, hp: 6180, mp: 260, str: 1190, def: 820, agi: 590, mag: 520, exp: 42100, gold: 7510,
    race: 'beast', size: 'm', hit: 'smash', region: 9,
    resist: el({ fire: 0.7, wind: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: act('m21_st_furi', 'm21_st_kemu'),
    desc: '雨に当たると、角がとけて、頭が軽くなる。この島に、雨は降らない。だから、毎年、少しずつ、右へ曲がって歩く。',
  },
  c19b_oumu: {
    name: 'おうむ石', lv: 180, hp: 5880, mp: 380, str: 1080, def: 960, agi: 450, mag: 880, exp: 42000, gold: 7500,
    race: 'material', size: 'm', hit: 'bash', region: 9,
    resist: el({ bolt: 0.7, dark: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: act('m21_om_kaesu', 'm21_om_zure', 2),
    desc: '言われた事を、同じ調子で返す。ほめると、ほめる。ただし、少し遅れるので、けんかの時は、話がこじれる。',
  },
  c19b_warekane: {
    name: '割れ鐘', lv: 180, hp: 6060, mp: 260, str: 1150, def: 900, agi: 470, mag: 540, exp: 42200, gold: 7520,
    race: 'material', size: 'm', hit: 'smash', region: 9,
    resist: el({ light: 0.7, ice: 1.45 }), drops: { common: ['moonherb', 10], rare: ['seed_hp', 160] },
    actions: act('m21_wk_ware', 'm21_wk_fuse'),
    desc: 'しずんだ船の鐘に、だれかが、引っ越した。鳴らすのは、出て行けの合図。氷で冷やすと、割れ目がせまくなって、鳴れない。',
  },
  // ── 夕けむりの 島 ──
  c19b_susu: {
    name: 'すすだるま', lv: 180, hp: 6240, mp: 260, str: 1150, def: 840, agi: 500, mag: 540, exp: 42000, gold: 7500,
    race: 'spirit', size: 'm', hit: 'smash', region: 9,
    resist: el({ fire: 0.6, water: 1.45 }), drops: { common: ['jou_herb', 10], rare: ['seed_hp', 160] },
    actions: act('m21_sd_koro', 'm21_sd_hata', 2),
    desc: '大きくなると、えんとつに、つまる。つまると、そうじの人が来る。小さくなって、また始める。水がよく効く。',
  },
  c19b_kemuneko: {
    name: 'けむり猫', lv: 180, hp: 5560, mp: 300, str: 1120, def: 760, agi: 650, mag: 640, exp: 42100, gold: 7510,
    race: 'spirit', size: 'm', hit: 'slash', region: 9,
    resist: el({ dark: 0.6, wind: 1.4 }), drops: { common: ['magic_water', 12], rare: ['seed_agi', 160] },
    actions: act('m21_kn_tsume', 'm21_kn_usu'),
    desc: '魚を焼く家に、毎晩、寄る。だれも、追い払わない。朝になると、いない。しっぽの分だけ、屋根に、残っている事がある。',
  },
  c19b_futa: {
    name: 'ふたおどり', lv: 180, hp: 5900, mp: 340, str: 1130, def: 900, agi: 560, mag: 860, exp: 42100, gold: 7510,
    race: 'material', size: 'm', hit: 'bash', region: 9,
    resist: el({ fire: 0.6, bolt: 1.3 }), drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: act('m21_fo_koboshi', 'm21_fo_otosu', 2),
    desc: 'だれも、火を見ていないと、出る。じっと見ていると、出ない。五まいの大きさは、少しずつちがい、一番下が、一番えらい。',
  },
  c19b_gotoku: {
    name: '五徳ガニ', lv: 180, hp: 6420, mp: 260, str: 1170, def: 950, agi: 410, mag: 520, exp: 42300, gold: 7530,
    race: 'beast', size: 'm', hit: 'slash', region: 9,
    resist: el({ fire: 0.4, ice: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: act('m21_gk_hasami', 'm21_gk_hi'),
    desc: '火を消さないのが、自慢。なべを乗せてもらうのを、待っている。乗せると、ゆだる前に、歩き出す。',
  },

  // ── ボス「鳴りやまず」（音の 島の くぼ地）──
  [C19B_NARI]: {
    name: '鳴りやまず', lv: 180, hp: 70000, mp: 9999, str: 3500, def: 710, agi: 340, mag: 1880, exp: 326000, gold: 99000,
    speed: 4.8, race: 'material', size: 'xl', boss: true, turns: 1, hit: 'magic', region: 9, spdK: SPDK, dmgK: { ...DMGK, few: [1.3, 1.4, 1.5, 1.55, 1.9], bare: [1.25, 1.35], solo: 0.8 },
    drops: { bonus: ['c19b_hana', 'star_iron'], medal: C19B_MEDAL[C19B_NARI] }, resist: RES({}), c18: NARI,
    actions: [{ w: 3, id: 'm21n_mane' }, { w: 2, id: 'm21n_hibiki', cond: 'notRecent:m21n_hibiki' }, { w: 1, id: 'm21n_kasa', cond: 'notRecent:m21n_kasa' }],
    desc: '四十年、しまわれたままの音が、重なって、体になった物。だまり方を、知らない。だれの声も、一度聞けば、覚えている。',
  },
  // ── ボス「くすぶり」（夕けむりの 島の 古い えんとつ）──
  [C19B_KUSU]: {
    name: 'くすぶり', lv: 180, hp: 54000, mp: 9999, str: 3500, def: 710, agi: 340, mag: 1880, exp: 326000, gold: 99000,
    speed: 4.8, race: 'spirit', size: 'xl', boss: true, turns: 1, hit: 'magic', region: 9, spdK: SPDK, dmgK: { ...DMGK, few: [1.65, 1.8, 1.85, 1.95, 2.4], bare: [1.38, 1.45], solo: 0.76 },
    drops: { bonus: ['c19b_renga', 'star_iron'], medal: C19B_MEDAL[C19B_KUSU] }, resist: RES({}), c18: KUSU,
    actions: [{ w: 3, id: 'm21k_iki' }, { w: 2, id: 'm21k_hai', cond: 'notRecent:m21k_hai' }],
    desc: '四十年、灰の中で、消えずにいた火。けむりが無いと、少し、さむがる。だれかの夕飯を、作っていた事だけは、覚えている。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる）。音の 島は 鳴る塩・夕けむりの 島は 夕焼けのすす
export const C19B_MAT_DROPS = {
  c19b_otogai: ['c19b_narushio', 4], c19b_shiotsuno: ['c19b_narushio', 3], c19b_oumu: ['c19b_narushio', 3], c19b_warekane: ['c19b_narushio', 2],
  c19b_susu: ['c19b_yususu', 4], c19b_kemuneko: ['c19b_yususu', 3], c19b_futa: ['c19b_yususu', 2], c19b_gotoku: ['c19b_yususu', 3],
};
