// 第6部 第2章 第1幕の 魔物 8・ボス「ねこそぎ」「ながあめ」（戦いの 係。docs/part6/plan-c19.md・docs/part6-c19a.md）※ ネタバレ注意
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない。姿の 絵は 絵の 係。ボスの しかけは shared/battle-c19a.js（土台は battle-c18.js）
//   ねこそぎ … 三つの 芽が 芽→つぼみ→実と 育つ。「つむ」と 残りが 一段 育つ。実を つんだ 人の 次の 攻撃は 大きい。残すと 食べて、太る
//   ながあめ … 今・次・その次の 空が 見える。「かさを開く」は 次の 二つの 空の 間。どしゃ降りを 防ぎ、雷を 呼ぶ。だれも 開いて いなければ、雷は ながあめに
// ・2つの 島は どちらを 先に 回っても よいので、強さは 同じくらい。どれも たおさない（HP が 1 に なると 勝ち）
// ・強さは tools/sim-ch18.mjs で 合わせた（Lv180・店ランク30。docs/part6-c19a.md）

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C19A_MINIONS = ['c19a_jishi', 'c19a_hamaki', 'c19a_korogari', 'c19a_tamari', 'c19a_kasa', 'c19a_nagagutu', 'c19a_kagetori', 'c19a_sekitome'];
export const C19A_NEKO = 'c19a_nekosogi', C19A_AME = 'c19a_nagaame';
export const C19A_MEDAL = { [C19A_NEKO]: 'boss_c19a_nekosogi', [C19A_AME]: 'boss_c19a_nagaame' };

// 人数で 合わせる 表（battle-c9a.js の pickPeople。bare は 仲間 なしの 2人・3人）
const PEOPLE = {
  few: { hp: [1.25, 1.2, 1, 1, 1.1], atk: [1, 1, 1, 1, 1.05] },
  bare: { hp: [0.85, 0.72], atk: [1, 1] },
  solo: { hp: 0.9, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
// ねこそぎ: big 実を つんだ 人の 次の 攻撃 ／ bud つぼみの 回復（最大HPの わりあい）／ fat 太った 時の 力（1〜5人ごとに、0・1・2回）／ pull 根くらべの おくれ ／ wait … beat 動いた あとの のび・reach ひげが のびた あと（全員に 番が 来るまで）・eat 食べた あと
// head … 最初の 一手だけの おくれ（家族が 一度も 命令を えらべない まま 倒れない ように）
const NEKO = { kind: 'nekosogi', head: 360, big: 2.9, bud: 0.08, fat: [[1, 1.15, 1.35], [1, 1.2, 1.5], [1, 1.3, 1.7], [1, 1.2, 1.5], [1, 1.25, 1.6]], pull: 60, wait: { beat: 170, reach: 330, eat: 40 }, ...PEOPLE, few: { hp: [1.25, 1.02, 1, 1, 1], atk: [1, 1, 1, 1, 1] } };
// ながあめ: ko 小雨・zaa どしゃ降り（全員の 傷。最大HPの わりあい・1〜5人）／ inside かさの 中 ／ kami かさに 落ちた 人の 傷・by 隣の しびれ（番の おくれ）／ hit … hare 晴れ間・down 雷が 自分に 落ちた あと ／ self 雷が 自分に 落ちた 傷 ／ every 空が 移る 間（ふだん・半分から。1 … 毎回）／ wait … beat 動いた あと・sky 空が 移った あと・rest 1回休み
const AME = { kind: 'nagaame', head: 160, ko: 0.05, zaa: [0.5, 0.74, 0.755, 0.765, 0.78], inside: 0.25, kami: [0.6, 0.7, 0.75, 0.75, 0.75], by: 90, hit: { hare: 1.7, down: 1.5 }, self: 0.03, wait: { beat: 150, sky: 200, rest: 330 }, ...PEOPLE };
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };
const DMGK = { k: 1.6, few: [0.97, 0.95, 1, 0.98, 1.15], bare: [0.89, 0.82], solo: 0.8 };
const st = { poison: 0.5, sleep: 0.5, confuse: 0.5 }, el = (o) => ({ fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o, ...st });
const act = (a, b, wb = 1, wa = 2) => [{ w: 3, id: a }, { w: wb, id: b, cond: `notRecent:${b}` }, { w: wa, id: 'attack' }];

export const MONSTERS_C19A = {
  // ── 種の 島 ──
  c19a_jishi: {
    name: 'ひっつきジシ', lv: 180, hp: 6420, mp: 260, str: 1170, def: 850, agi: 540, mag: 520, exp: 41600, gold: 7420,
    race: 'beast', size: 'm', hit: 'smash', region: 9,
    resist: el({ wind: 0.7, ice: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: act('m20_js_rush', 'm20_js_shake'),
    desc: '山を三つこえた所の種を、背中に付けて来る。本人は、かゆいだけだ。花が咲くと、少しだけ、歩き方がゆっくりになる。',
  },
  c19a_hamaki: {
    name: '葉まき虫', lv: 180, hp: 5980, mp: 300, str: 1130, def: 920, agi: 470, mag: 560, exp: 41400, gold: 7400,
    race: 'beast', size: 'm', hit: 'bash', region: 9,
    resist: el({ bolt: 0.7, fire: 1.3 }), drops: { common: ['moonherb', 10], rare: ['seed_def', 160] },
    actions: act('m20_hm_thread', 'm20_hm_wrap'),
    desc: '巻く葉を、毎日、選び直す。気に入った葉が見つかった日は、家から出て来ない。中の虫を見た人は、いない。',
  },
  c19a_korogari: {
    name: 'ころがり草', lv: 180, hp: 5760, mp: 240, str: 1150, def: 800, agi: 600, mag: 520, exp: 41500, gold: 7410,
    race: 'plant', size: 'm', hit: 'bash', region: 9,
    resist: el({ wind: 0.6, fire: 1.45 }), drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: act('m20_kg_roll', 'm20_kg_twig'),
    desc: '砂漠では、風にまかせて、種をまいて歩く草。この島では、四十年、風を待った。通った跡に、点々と、芽が出る。炎がよく効く。',
  },
  c19a_tamari: {
    name: 'たまりざや', lv: 180, hp: 6240, mp: 280, str: 1140, def: 830, agi: 450, mag: 540, exp: 41700, gold: 7430,
    race: 'plant', size: 'm', hit: 'smash', region: 9,
    resist: el({ light: 0.7, wind: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_hp', 160] },
    actions: [{ w: 3, id: 'm20_tm_burst', cond: 'notRecent:m20_tm_burst' }, { w: 2, id: 'm20_tm_hold', cond: 'notRecent:m20_tm_hold' }, { w: 2, id: 'attack' }],
    desc: 'はじける日を、自分では選べない。となりのさやがはじけると、つられる。中の種は、毎年、一つぶ多い。',
  },
  // ── 雨の 島 ──
  c19a_kasa: {
    name: 'かさ忘れ', lv: 180, hp: 5820, mp: 400, str: 1120, def: 780, agi: 560, mag: 900, exp: 41500, gold: 7410,
    race: 'material', size: 'm', hit: 'slash', region: 9,
    resist: el({ ice: 0.5, bolt: 1.45 }), drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: act('m20_ks_shut', 'm20_ks_rain', 2),
    desc: 'どこかの店先に、忘れられたかさ。雨の強い日ほど、機嫌がいい。持ち主が来たら、すぐ閉じられるように、ふちを、そろえている。雷がよく効く。',
  },
  c19a_nagagutu: {
    name: '水長ぐつ', lv: 180, hp: 6300, mp: 380, str: 1140, def: 870, agi: 430, mag: 880, exp: 41600, gold: 7420,
    race: 'material', size: 'm', hit: 'smash', region: 9,
    resist: el({ fire: 0.7, ice: 1.45 }), drops: { common: ['jou_herb', 10], rare: ['seed_hp', 160] },
    actions: act('m20_ng_step', 'm20_ng_spill'),
    desc: '片方が先に行って、片方が待つ。並んで歩けた日は、まだ無い。中の水は、だれかがぬいだ日のままだ。冷やすと、動けなくなる。',
  },
  c19a_kagetori: {
    name: 'かげ水鳥', lv: 180, hp: 5520, mp: 420, str: 860, def: 770, agi: 620, mag: 940, exp: 41400, gold: 7400,
    race: 'spirit', size: 'm', hit: 'magic', region: 9,
    resist: el({ dark: 0.5, light: 1.45 }), drops: { common: ['magic_water', 12], rare: ['seed_agi', 160] },
    actions: act('m20_kt_splash', 'm20_kt_dive'),
    desc: '渡って行った鳥の、影だけが残った。段の水に、空が映る日を、待っている。光を当てると、自分が、どこにいるか分かる。',
  },
  c19a_sekitome: {
    name: 'せきとめ', lv: 180, hp: 6480, mp: 260, str: 1130, def: 960, agi: 380, mag: 560, exp: 41800, gold: 7440,
    race: 'beast', size: 'l', hit: 'smash', region: 9,
    resist: el({ ice: 0.7, bolt: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm20_sk_away', cond: 'notRecent:m20_sk_away' }, { w: 2, id: 'm20_sk_store', cond: 'notRecent:m20_sk_store' }, { w: 2, id: 'attack' }],
    desc: '一日中、水路で寝ている。だれかが困って、初めて、起きる。どいた後は、また、同じ所にもどる。',
  },

  // ── ボス「ねこそぎ」（種の 島の 穴）──
  [C19A_NEKO]: {
    name: 'ねこそぎ', lv: 180, hp: 72000, mp: 9999, str: 3500, def: 710, agi: 340, mag: 1880, exp: 322000, gold: 97000,
    speed: 4.8, race: 'plant', size: 'xl', boss: true, turns: 1, hit: 'smash', region: 9, spdK: SPDK, dmgK: { ...DMGK, few: [0.97, 0.9, 1.05, 1.11, 1.62], bare: [0.66, 0.82], solo: 0.535 },
    drops: { bonus: ['c19a_futohige', 'star_iron'], medal: C19A_MEDAL[C19A_NEKO] }, resist: RES({}), c18: NEKO,
    actions: [{ w: 3, id: 'm20n_swipe' }, { w: 2, id: 'm20n_soil', cond: 'notRecent:m20n_soil' }, { w: 2, id: 'm20n_pull', cond: 'notRecent:m20n_pull' }],
    desc: '島の下で、四十年、太り続けた根。植えた物を、根ごと持って行く。植え方も、育て方も、実は、だれよりもよく知っている。',
  },
  // ── ボス「ながあめ」（雨の 島の 一番 上）──
  [C19A_AME]: {
    name: 'ながあめ', lv: 180, hp: 78000, mp: 9999, str: 3500, def: 710, agi: 340, mag: 1880, exp: 322000, gold: 97000,
    speed: 4.8, race: 'spirit', size: 'xl', boss: true, turns: 1, hit: 'magic', region: 9, spdK: SPDK, dmgK: DMGK,
    drops: { bonus: ['c19a_shizuku', 'star_iron'], medal: C19A_MEDAL[C19A_AME] }, resist: RES({}), c18: AME,
    actions: [{ w: 3, id: 'm20a_drop' }, { w: 2, id: 'm20a_flow', cond: 'notRecent:m20a_flow' }],
    desc: '四十年ぶんの雨雲が、行き場を無くして、体になった物。やみ方を、忘れている。空の順番だけは、一度も、まちがえた事がない。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる）。種の 島は 根のひげ・雨の 島は 雨の糸
export const C19A_MAT_DROPS = {
  c19a_jishi: ['c19a_hige', 4], c19a_hamaki: ['c19a_hige', 2], c19a_korogari: ['c19a_hige', 3], c19a_tamari: ['c19a_hige', 3],
  c19a_kasa: ['c19a_ito', 3], c19a_nagagutu: ['c19a_ito', 2], c19a_kagetori: ['c19a_ito', 3], c19a_sekitome: ['c19a_ito', 4],
};
