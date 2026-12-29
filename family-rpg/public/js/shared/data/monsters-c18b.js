// 第6部 第1章 第2幕「びんの山」の 魔物 6・中ボス「綱切り」・ボス「声集め」（戦いの 係。docs/part6/plan-c18b.md・docs/part6-c18b.md）※ ネタバレ注意
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない。姿の 絵は 絵の 係。ボスの しかけは shared/battle-c18b.js（土台は battle-c18.js）
//   綱切り … 頭の 上に つるした 荷が、刃の 番に まとめて 落ちる。「引く」で 相手の 上へ 送ると、重なった 数だけ 大きく ふらつく
//   声集め … 栓を 抜いた 次の 番に、最後の 声が びんに 入る。三本が ちがう 声なら 響き合う（今だ）・そろわなければ びんが 開く
// ・どちらも たおさない（HP が 1 に なると 勝ち。綱切りは 置き去りの 大ばさみ・声集めは 山に 積もった 声）
// ・★ 数は まだ 測って いない 下の 案（tools/sim-ch18.mjs で 合わせる。Lv180・店ランク27）

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C18B_MINIONS = ['c18b_kagi', 'c18b_uwagi', 'c18b_ita', 'c18b_bin', 'c18b_yado', 'c18b_tegami'];
export const C18B_TSUNA = 'c18b_tsuna', C18B_KOE = 'c18b_koe';
export const C18B_MEDAL = { [C18B_TSUNA]: 'boss_c18b_tsuna', [C18B_KOE]: 'boss_c18b_koe' };

// 人数で 合わせる 表（battle-c9a.js の pickPeople。bare は 仲間 なしの 2人・3人）
const PEOPLE = {
  few: { hp: [1.25, 1.2, 1, 1, 1], atk: [1, 1, 1, 1, 1] },
  bare: { hp: [0.85, 0.72], atk: [1, 1] },
  solo: { hp: 0.65, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
// 綱切り: head 最初の 一手だけの おくれ（docs/part6-c18a.md）・hangs 1回りに つるす 荷（1〜5人）・wait 刃を 上げて から 落ちるまでの のび・fall … k 頭の 上に 落ちた 時（最大HPの わりあい）・guard 身を 守って いた 時・boss 綱切りに 落ちた 1つ分（ボスの 最大HP）／ rest ふらつく 番・heavy その 間の 倍（1つ・2つ…）
const TSUNA = { kind: 'tsuna', head: 280, hangs: [1, 1, 2, 3, 3], wait: 560, fall: { k: 1.0, guard: 0.4, boss: 0.015 }, rest: 1, heavy: [1.3, 1.7, 2.1, 2.3, 2.3], ...PEOPLE };
// 声集め: every 栓を 抜くまでの 番・wait 栓を 抜いて から 歌までの のび・open … atk 攻めの 声が 1・2・3本の 時の 全員への ダメージ・heal いやしの 声 1本で ふさがる 傷 ／ chord … k 響き合いで けずれる 分・rested 休みの 間の 倍 ／ rest 休む 番
const KOE = { kind: 'koe', every: 1, wait: 520, open: { atk: [0.3, 0.6, 0.85], heal: 0.025 }, chord: { k: 0.04, rested: 1.5 }, rest: 2, ...PEOPLE };
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };
const st = { poison: 0.5, sleep: 0.5, confuse: 0.5 }, el = (o) => ({ fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o, ...st });
const act = (a, b, wb = 1, wa = 2) => [{ w: 3, id: a }, { w: wb, id: b, cond: `notRecent:${b}` }, { w: wa, id: 'attack' }];

export const MONSTERS_C18B = {
  // ── 宙づりの船団 ──
  c18b_kagi: {
    name: 'つりかぎ', lv: 180, hp: 7680, mp: 240, str: 1130, def: 830, agi: 500, mag: 540, exp: 39600, gold: 7160,
    race: 'material', size: 'm', hit: 'slash', region: 9,
    resist: el({ wind: 0.7, bolt: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: act('m18_kg_hook', 'm18_kg_swing'),
    desc: '荷を下ろした後も、何かを持ち上げたがっているかぎ。人をつるしては、落とさずに、そっともどす。雷がよく効く。',
  },
  c18b_uwagi: {
    name: 'からっぽの上着', lv: 180, hp: 7480, mp: 360, str: 870, def: 760, agi: 480, mag: 880, exp: 39700, gold: 7170,
    race: 'spirit', size: 'm', hit: 'magic', region: 9,
    resist: el({ dark: 0.7, fire: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: act('m18_uw_sleeve', 'm18_uw_lining'),
    desc: '綱に干されたまま、持ち主を待つ上着。そでを通してくれる人を見つけると、うれしくて、強く抱きすぎる。炎がよく効く。',
  },
  c18b_ita: {
    name: '板ばしり', lv: 180, hp: 7540, mp: 260, str: 1110, def: 780, agi: 580, mag: 520, exp: 39600, gold: 7160,
    race: 'beast', size: 'm', hit: 'claw', region: 9,
    resist: el({ wind: 0.7, ice: 1.3 }), drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: act('m18_it_dash', 'm18_it_bridge'),
    desc: '船と船の間の、細い板の上だけを走る獣。地面に下りると、どちらへ行けばよいか、分からなくなる。氷がよく効く。',
  },

  // ── びんの山（夜の山番で 4ひきまで 一度に 出る。1組が 長く ならない HP）──
  c18b_bin: {
    name: 'びん詰めの嵐', lv: 180, hp: 6120, mp: 380, str: 860, def: 720, agi: 520, mag: 900, exp: 39900, gold: 7200,
    race: 'spirit', size: 'm', hit: 'magic', region: 9,
    resist: el({ bolt: 0.6, light: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: act('m18_bn_uncork', 'm18_bn_bolt'),
    desc: 'だれかが、嵐を少しだけ、びんに入れて持ち帰ろうとした。中の雲は、今も外の天気をまねている。光がよく効く。',
  },
  c18b_yado: {
    name: 'ガラスのやどかり', lv: 180, hp: 6780, mp: 240, str: 1100, def: 900, agi: 360, mag: 600, exp: 39900, gold: 7200,
    race: 'beast', size: 'm', hit: 'smash', region: 9,
    resist: el({ ice: 0.7, bolt: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: act('m18_yd_pinch', 'm18_yd_glint'),
    desc: '気に入ったびんを背負うやどかり。家の中が丸見えなので、いつも、きれいに片付けている。雷がよく効く。',
  },
  c18b_tegami: {
    name: '宛名なし', lv: 180, hp: 6380, mp: 400, str: 850, def: 740, agi: 440, mag: 910, exp: 40000, gold: 7210,
    race: 'undead', size: 'm', hit: 'magic', region: 9,
    resist: el({ light: 0.6, fire: 1.3 }), drops: { common: ['moonherb', 10], rare: ['seed_heal', 160] },
    actions: act('m18_tg_paper', 'm18_tg_stamp'),
    desc: '宛名のにじんだ手紙が、集まって立ち上がった物。すれちがう人の顔を、一人ずつ、のぞきこむ。炎がよく効く。',
  },

  // ── 中ボス「綱切り」（宙づりの船団 3階）──
  [C18B_TSUNA]: {
    name: '綱切り', lv: 180, hp: 58000, mp: 9999, str: 3480, def: 710, agi: 335, mag: 1820, exp: 246000, gold: 74000,
    speed: 4.8, race: 'material', size: 'l', boss: true, turns: 1, hit: 'slash', region: 9, spdK: SPDK, dmgK: { k: 1.6, few: [0.97, 0.9, 1, 1, 1], bare: [0.8, 0.82], solo: 0.55 },
    drops: { bonus: ['c18b_blade', 'star_iron'], medal: C18B_MEDAL[C18B_TSUNA] }, resist: RES({}), c18: TSUNA,
    actions: [{ w: 3, id: 'm18t_snip' }, { w: 2, id: 'm18t_sweep', cond: 'notRecent:m18t_sweep' }, { w: 1, id: 'm18t_whir', cond: 'notRecent:m18t_whir' }],
    desc: '船大工が置いていった、大ばさみ。綱を切るのが仕事だから、切る物をつるし続けている。切ってよい物かは、知らない。',
  },
  // ── ボス「声集め」（びんの山の上）──
  [C18B_KOE]: {
    name: '声集め', lv: 180, hp: 58000, mp: 9999, str: 3480, def: 710, agi: 340, mag: 1880, exp: 298000, gold: 90000,
    speed: 4.8, race: 'spirit', size: 'xl', boss: true, turns: 1, hit: 'magic', region: 9, spdK: SPDK, dmgK: { k: 1.3, few: [0.97, 0.9, 1, 1, 1], bare: [0.8, 0.82], solo: 0.55 },
    drops: { bonus: ['c18b_cork', 'star_iron'], medal: C18B_MEDAL[C18B_KOE] }, resist: RES({}), c18: KOE,
    actions: [{ w: 3, id: 'm18k_ring' }, { w: 2, id: 'm18k_shard', cond: 'notRecent:m18k_shard' }],
    desc: 'びんの山に積もった声が、集まって形になった物。わるさをする気は無い。ただ、もう一人分、声を聞きたい。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる）。山の 魔物は 海みがきのガラス・船団は 第1幕と 同じ 帆布と 鉄
export const C18B_MAT_DROPS = {
  c18b_kagi: ['c18a_iron', 2], c18b_uwagi: ['c18a_cloth', 2], c18b_ita: ['c18a_cloth', 3],
  c18b_bin: ['c18b_glass', 3], c18b_yado: ['c18b_glass', 2], c18b_tegami: ['c18b_glass', 4],
};
