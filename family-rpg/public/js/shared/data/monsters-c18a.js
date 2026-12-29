// 第6部 第1章 第1幕「鳥のいない朝」の 魔物 6・中ボス「錨鳴らし」・ボス「船呑み」（戦いの 係。docs/plan-part6.md の 3・docs/part6-c18a.md）※ ネタバレ注意
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない。姿の 絵は 絵の 係。ボスの しかけは shared/battle-c18a.js（土台は battle-c18.js）
//   錨鳴らし … いかりを 下ろす（固い・動けない）→ 引き上げる 時に 胸が 開く（今だ）→ 重い 一撃
//   船呑み … 息を 吸う たびに 1歩ずつ 引き寄せられる。近いほど、与える 分も 受ける 分も 大きい。口の 前で 次の 息が 来ると 飲まれる
// ・どちらも たおさない（HP が 1 に なると 勝ち。錨鳴らしは 船の 山を 止めて いた 者・船呑みは 雲へ もぐる）
// ・数は tools/sim-ch18.mjs で 合わせた（Lv180・店ランク26）

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C18A_MINIONS = ['c18a_tako', 'c18a_fumi', 'c18a_ho', 'c18a_keel', 'c18a_zou', 'c18a_sencho'];
export const C18A_IKARI = 'c18a_ikari', C18A_NOMI = 'c18a_funanomi';
export const C18A_MEDAL = { [C18A_IKARI]: 'boss_c18a_ikari', [C18A_NOMI]: 'boss_c18a_funanomi' };

// 人数で 合わせる 表（battle-c9a.js の pickPeople）
//   few … 自動の 仲間が いる 時の 人の 数（1〜5人）・bare … 仲間 なしの 2人・3人・solo … 1人だけ・monK … 魔物の 仲間 1ぴきごと
const PEOPLE = {
  few: { hp: [1.25, 1.2, 1, 1, 1], atk: [1, 1, 1, 1, 1] },
  bare: { hp: [0.85, 0.72], atk: [1, 1] },
  solo: { hp: 0.65, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
// head … 戦いの はじめ、最初の 一手だけの おくれ（家族が 一度も 命令を えらべない まま 倒れない ように。測り方は docs/part6-c18a.md）
// 錨鳴らし: stand 立って いる 番の 数（はじめ・その あと）・hold 下ろして いる 番の 数・guard その 間に 通る ダメージ・open 引き上げる 時の ダメージ・wait 引き上げて から 次の 番までの のび
const IKARI = { kind: 'ikari', head: 200, stand: { first: 2, every: 3 }, hold: 2, guard: 0.22, open: 2.7, wait: 420, ...PEOPLE };
// 船呑み: breath … first・every 息までの 番・wait 吸いはじめて から 息までの のび・deep この HP から 2歩の 息が まじる
//   give・take … 遠い・近い・口の前 の 与える 倍・受ける 倍／ eat … k 飲まれた 時の ダメージ（最大HP の わりあい）・wear 中で 1回 休む ごとの ダメージ・turns 休む 番・spit 吐き出させる ダメージ・feed 1人 飲む ごとに ふさがる 傷（どちらも ボスの 最大HP の わりあい）／ rest むせる 番・rested その 間の 倍
const NOMI = {
  kind: 'nomi', head: 380, breath: { first: 1, every: 2, wait: 700, deep: 0.5 }, give: [0.8, 1.2, 1.7], take: [0.8, 1.05, 1.25], eat: { k: 0.85, wear: 0.35, turns: 3, spit: 0.05, feed: 0.12 }, rest: 1, rested: 1.25, ...PEOPLE,
};
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };
const st = { poison: 0.5, sleep: 0.5, confuse: 0.5 }, el = (o) => ({ fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o, ...st });
const act = (a, b, wb = 1, wa = 2) => [{ w: 3, id: a }, { w: wb, id: b, cond: `notRecent:${b}` }, { w: wa, id: 'attack' }];

export const MONSTERS_C18A = {
  // ── 吹きだまりの浜 ──
  c18a_tako: {
    name: 'はぐれ凧', lv: 180, hp: 7520, mp: 280, str: 1070, def: 760, agi: 560, mag: 700, exp: 38700, gold: 6980,
    race: 'spirit', size: 'm', hit: 'slash', region: 9,
    resist: el({ wind: 0.6, fire: 1.3 }), drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: act('m18_tk_dive', 'm18_tk_read'),
    desc: '武者絵の大凧。糸を切ったのは、風か、持ち主か。竹の骨だけになっても、まだ上を向いている。炎がよく効く。',
  },
  c18a_fumi: {
    name: '文くらげ', lv: 180, hp: 7180, mp: 360, str: 880, def: 700, agi: 420, mag: 860, exp: 38900, gold: 7010,
    race: 'slime', size: 'm', hit: 'magic', region: 9,
    resist: el({ ice: 0.7, bolt: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: act('m18_fm_ink', 'm18_fm_light'),
    desc: '流れ着いた手紙を、一通ずつ抱いて漂う。宛名は、とうに読めない。それでも、放そうとしない。雷がよく効く。',
  },
  c18a_ho: {
    name: '帆まとい', lv: 180, hp: 7760, mp: 240, str: 1120, def: 800, agi: 480, mag: 560, exp: 38700, gold: 6990,
    race: 'beast', size: 'm', hit: 'claw', region: 9,
    resist: el({ wind: 0.7, ice: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: act('m18_ho_rend', 'm18_ho_run'),
    desc: '破れた帆をかぶった、四つ足の風。帆の下に、体はない。立ち止まると、ただの布にもどってしまう。氷がよく効く。',
  },

  // ── 船の山 ──
  c18a_keel: {
    name: '竜骨食い', lv: 180, hp: 8120, mp: 220, str: 1140, def: 880, agi: 360, mag: 520, exp: 39300, gold: 7100,
    race: 'beast', size: 'm', hit: 'smash', region: 9,
    resist: el({ dark: 0.7, fire: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: act('m18_kl_bore', 'm18_kl_coil'),
    desc: '船の背骨だけを選んで食べる、よろいの長虫。これに目をつけられた船は、三日で山の土台になる。炎がよく効く。',
  },
  c18a_zou: {
    name: 'さまよう船首像', lv: 180, hp: 7640, mp: 380, str: 860, def: 820, agi: 400, mag: 880, exp: 39500, gold: 7130,
    race: 'material', size: 'm', hit: 'magic', region: 9,
    resist: el({ light: 0.7, dark: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: act('m18_zo_song', 'm18_zo_calm'),
    desc: '船を失った船首像。目を閉じたまま、前だけを向いて歌う。乗っていた人の数だけ、歌に節がある。闇がよく効く。',
  },
  c18a_sencho: {
    name: '姿なき船長', lv: 180, hp: 7900, mp: 300, str: 1130, def: 790, agi: 520, mag: 780, exp: 39500, gold: 7140,
    race: 'undead', size: 'm', hit: 'slash', region: 9,
    resist: el({ dark: 0.6, light: 1.3 }), drops: { common: ['moonherb', 10], rare: ['seed_str', 160] },
    actions: act('m18_sn_blade', 'm18_sn_chart'),
    desc: 'コートと帽子の中は、風だけ。今も海図に線を引いている。帰りの線だけが、いつも途中で切れている。光がよく効く。',
  },

  // ── 中ボス「錨鳴らし」（船の山 3階）──
  [C18A_IKARI]: {
    name: '錨鳴らし', lv: 180, hp: 72000, mp: 9999, str: 3420, def: 700, agi: 330, mag: 1800, exp: 238000, gold: 72000,
    speed: 4.8, race: 'undead', size: 'l', boss: true, turns: 1, hit: 'smash', region: 9, spdK: SPDK, dmgK: { k: 1.2, few: [0.97, 0.9, 1, 1, 1], bare: [0.8, 0.82], solo: 0.6 },
    drops: { bonus: ['c18a_anchor', 'star_iron'], medal: C18A_MEDAL[C18A_IKARI] }, resist: RES({}), c18: IKARI,
    actions: [{ w: 3, id: 'm18i_claw' }, { w: 2, id: 'm18i_chain', cond: 'notRecent:m18i_chain' }, { w: 1, id: 'm18i_toll', cond: 'notRecent:m18i_toll' }],
    desc: '大きないかりを引きずる影。腰の鎖は、山の船の、どれか一せきずつに、つながっている。何も答えない。',
  },
  // ── ボス「船呑み」（頂上）──
  [C18A_NOMI]: {
    name: '船呑み', lv: 180, hp: 58000, mp: 9999, str: 3560, def: 700, agi: 340, mag: 1860, exp: 290000, gold: 88000,
    speed: 4.8, race: 'beast', size: 'xl', boss: true, turns: 1, hit: 'smash', region: 9, spdK: SPDK, dmgK: { k: 2.8, few: [1, 1, 1, 1, 1], bare: [0.8, 0.82], solo: 0.52 },
    drops: { bonus: ['c18a_wind', 'star_iron'], medal: C18A_MEDAL[C18A_NOMI] }, resist: RES({}), c18: NOMI,
    actions: [{ w: 3, id: 'm18n_bite' }, { w: 2, id: 'm18n_mast', cond: 'notRecent:m18n_mast' }, { w: 1, id: 'm18n_growl', cond: 'notRecent:m18n_growl' }],
    desc: '嵐の口に住みついた、大きな口。吸うだけで、一度もはいた事がない。腹の中で、飲んだ船の鐘が、まだ鳴っている。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる）
export const C18A_MAT_DROPS = {
  c18a_tako: ['c18a_cloth', 3], c18a_fumi: ['c18a_cloth', 4], c18a_ho: ['c18a_cloth', 2],
  c18a_keel: ['c18a_iron', 2], c18a_zou: ['c18a_iron', 4], c18a_sencho: ['c18a_iron', 3],
};
