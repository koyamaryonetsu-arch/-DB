// 第5部「名もない大地」第3章「落ちてきた星」第3幕「名前が消える朝」の 魔物・ボス「ツマミーア」（戦いの 係。docs/plan-part5-ch3.md の 第3幕・docs/part5-ch3/serifu-c17cd.txt）
// ※ ネタバレ注意。monsters.js・loot.js が まぜる。ここは ほかの データを 読まない。姿の 絵は 絵の 係。ボスの しかけは shared/battle-c17c.js
//   ツマミーア … 大きな つめの 運び手。1人を つまみ上げる → だれかが 名前を よぶと 手が すべって、自分の 荷物が 頭に 落ちる（わるものでは ない。荷物に 名前が あるとは 知らなかった だけ）
// ・数は tools/sim-ch15.mjs で 合わせた

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C17C_MINIONS = ['c17c_parcel'];
export const C17C_TSUMA = 'c17c_tsumamia';
export const C17C_MEDAL = { [C17C_TSUMA]: 'boss_c17c_tsumamia' };

// ツマミーアの しかけ（battle-c17c.js）
//   warn … first・every … つまみ上げるまでの 本体の 番・wait … その あと のびる ゲージ（この 間に 名前を よぶ）
//   claw … drop よばない 時の ダメージ（最大HP の わりあい）
//   rest … 荷物の 下に いる 番の 数・restWait・rested・few・bare・solo・monK … ピカピカンと おなじ
const TSUMA = {
  kind: 'claw', warn: { first: 2, every: 3, wait: 420 }, claw: { drop: 0.3 }, big: 1, rest: 3, restWait: 110, rested: 1.9,
  few: { hp: [0.85, 0.72, 0.8, 0.92, 0.88], atk: [1, 0.9, 0.92, 1, 1] },
  bare: { hp: [0.55, 0.68], atk: [0.9, 1] },
  solo: { hp: 0.36, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };
const st = { poison: 0.5, sleep: 0.5, confuse: 0.5 }, el = (o) => ({ fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o, ...st });
const act = (a, b, wb = 1, wa = 2) => [{ w: 3, id: a }, { w: wb, id: b, cond: `notRecent:${b}` }, { w: wa, id: 'attack' }];

export const MONSTERS_C17C = {
  // ── 番号の 大地（Lv176）──
  c17c_parcel: {
    name: 'コヅツミ', lv: 176, hp: 7480, mp: 270, str: 1050, def: 810, agi: 400, mag: 640, exp: 33400, gold: 6640,
    race: 'material', size: 'm', hit: 'smash', region: 8,
    resist: el({ wind: 0.7, fire: 1.3 }), drops: { common: ['moonherb', 10], rare: ['seed_hp', 160] },
    actions: act('m17c_pk_bump', 'm17c_pk_open'),
    desc: 'あて先を忘れられた、小さな荷物。だれかのおうちにとどく日を、ずっと夢見ている。リボンが自慢。炎がよく効く。',
  },

  // ── ボス「ツマミーア」（海岸の 空）──
  [C17C_TSUMA]: {
    name: 'ツマミーア', lv: 178, hp: 54000, mp: 9999, str: 3200, def: 660, agi: 340, mag: 1750, exp: 190000, gold: 59000,
    speed: 4.8, race: 'dragon', size: 'l', boss: true, turns: 1, hit: 'smash', region: 8, spdK: SPDK, dmgK: { k: 2.6, few: [0.95, 1, 1, 1, 1], bare: [0.64, 0.82], solo: 0.45 },
    drops: { bonus: ['c17c_tag', 'star_iron'], medal: C17C_MEDAL[C17C_TSUMA] }, resist: RES({}), c17: TSUMA,
    actions: [{ w: 3, id: 'm17t_poke' }, { w: 2, id: 'm17t_pile', cond: 'notRecent:m17t_pile' }, { w: 1, id: 'm17t_wind', cond: 'notRecent:m17t_wind' }],
    desc: '大きなつめで、何でもつまむ、空の運び手。まじめで、丁寧。荷物を落としたことは、一度もない。今日までは。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる）
export const C17C_MAT_DROPS = { c17c_parcel: ['c17c_tape', 2] };
