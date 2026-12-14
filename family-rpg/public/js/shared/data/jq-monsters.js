// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1）の クエストだけの ボス 6体
// monsters.js（MONSTERS）が まぜる。ここは ほかの データを import しない（じゅんかんを さける）
//
// ・どれも 今 いる 魔物の 絵の 色がえ（art ＋ tint）と 名前。図鑑・魔物の 数・配合には 出さない（数えない 形）。仲間にも ならない
// ・強さ: その 町の ころ（第1部 クリアの あと。めやす Lv58）。戦いの 人数で 合わせる（people … data/quests-v2.js の scaleByPeople）
//   tools/sim-job-quests.mjs で はかった（その ころの 4人・完全オートで 6〜8わり くらい。人数が へっても 同じ くらい）
// ・しかけは 1つずつ。その 職業の 人が 少し 有利（下の それぞれの 説明）
// ・水の 効きぐあいは data/water.js の きまりの まま（暴れ大将 0.75・炎おばけ 1.25。test/water-r47 の BOSS_CHANGED）
// ・負けても 全滅に しない（encounters の loseOk。その場で 立ち上がって、もう一度 いどめる。data/jq-encounters.js）

const BOSS_STATUS = { sleep: 0.15, poison: 0.3, confuse: 0.1, blind: 0.3, silence: 0.2, paralyze: 0.1 };
// people … 人数で 合わせる（[1人, 2人, 3人, 4人, 5人] の HP・攻撃の 倍率。4人が 1）。tools/sim-job-quests.mjs で どの 人数も 7わり くらいに 合わせた
//   （5人は 1より 少し 大きい … 5人だと 楽すぎたので。ひとりは その 系統の 人 1人で はかった）

export const JQ_MON = {
  war: 'jq_b_yeti',
  mag: 'jq_b_candle',
  pri: 'jq_b_bone',
  mon: 'jq_b_golem',
  per: 'jq_b_doll',
  biz: 'jq_b_karakuri',
};

export const MONSTERS_JQ = {
  // 戦士の 系統: 竜守りの村の 雪山の 暴れ大将（イエティの 赤茶色の すがた）
  //   しかけ … 大きく 息を 吸いこむと、次に 岩なだれ（みんなに）。呪文が 効きにくい（剣や おのの 力で たおす）
  [JQ_MON.war]: {
    name: '雪山の暴れ大将', short: '暴れ大将', lv: 58, hp: 8950, mp: 200, str: 320, def: 180, agi: 120, mag: 140, exp: 9000, gold: 3000,
    race: 'beast', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'bash', art: 'yeti', artScale: 1.3, drops: {},
    people: { hp: [0.36, 0.54, 0.78, 1, 1.26], atk: [0.6, 0.73, 0.88, 1, 1.12], spd: [1, 1, 1, 1, 1] },
    tint: { hueTo: 18, sat: 1.5, light: 0.9 },
    resist: { ...BOSS_STATUS, fire: 0.6, ice: 0.3, wind: 0.6, bolt: 0.6, blast: 0.6, light: 0.7, dark: 0.7 },
    actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_yeti_punch' }, { w: 1, id: 'm_snow_quake' }, { w: 2, id: 'm_inhale', cond: 'notRecent:m_inhale' }],
    desc: '雪山から下りてきた、大きなイエティの大将。呪文がききにくい。大きく息を吸ったら、岩なだれがくる。',
  },
  // 魔法使いの 系統: 星読みの里の 古い 魔導書から とび出した ろうそくおばけ（青白い すがた）
  //   しかけ … 炎を ためて 炎の竜巻（みんなに）。ろうの 体は 剣が ききにくい（守りが かたい）・氷に とても 弱い
  [JQ_MON.mag]: {
    name: '魔導書の炎おばけ', short: '炎おばけ', lv: 58, hp: 9750, mp: 400, str: 280, def: 330, agi: 125, mag: 260, exp: 9000, gold: 3000,
    race: 'undead', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'bash', art: 'candle_ghost', artScale: 1.6, drops: {},
    people: { hp: [0.07, 0.26, 0.75, 1, 1.12], atk: [0.2, 0.51, 0.87, 1, 1.06], spd: [1, 1, 1, 1, 1] },
    tint: { hueTo: 210, sat: 1.3, light: 1.15 },
    resist: { ...BOSS_STATUS, fire: 0.2, ice: 1.6, wind: 1, bolt: 1.2, blast: 1.2, light: 1, dark: 0.8 },
    actions: [{ w: 3, id: 'm_cg_flame' }, { w: 2, id: 'attack' }, { w: 1, id: 'm_cg_wax', cond: 'notRecent:m_cg_wax' }, { w: 2, id: 'm_blaze_charge', cond: 'notRecent:m_blaze_charge' }],
    desc: '古い魔導書のページから出てきた、青白いろうそくのおばけ。ろうの体はかたいが、氷に、とても弱い。',
  },
  // 僧侶の 系統: ルミナの町の 地下の 古い お墓で 目を さました がいこつの 王（むらさきの すがた）
  //   しかけ … 呪いの 前ぶれの あと、毒と マヌーサ（みんなに）。光に とても 弱い・闇は ききにくい
  [JQ_MON.pri]: {
    name: 'ねむれぬ墓のがいこつ王', short: 'がいこつ王', lv: 58, hp: 11800, mp: 300, str: 360, def: 190, agi: 120, mag: 220, exp: 9000, gold: 3000,
    race: 'undead', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'slash', art: 'skeleton_king', artScale: 1.4, drops: {},
    people: { hp: [0.24, 0.44, 0.82, 1, 1.19], atk: [0.49, 0.66, 0.91, 1, 1.09], spd: [1, 1, 1, 1, 1] },
    tint: { hueTo: 280, sat: 1.4, light: 1.05 },
    resist: { ...BOSS_STATUS, poison: 0, fire: 1, ice: 1, wind: 1.2, bolt: 1, blast: 1, light: 1.7, dark: 0.2 },
    actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'm_darkslash' }, { w: 1, id: 'm_bone_breath' }, { w: 2, id: 'm_anku_curse_charge', cond: 'notRecent:m_anku_curse_charge' }],
    desc: '古いお墓の下で目をさました、がいこつの王。呪いで毒とマヌーサをまく。聖なる光に、とても弱い。',
  },
  // 武闘家の 系統: カナトコの 古い 坑道の 岩くい大ゴーレム（灰色の すがた）
  //   しかけ … 体を かたく する（守りが 上がる）・ふりかぶって 大ぶり。とても かたいが、会心の 一撃は 守りを 通る
  [JQ_MON.mon]: {
    name: '岩くい大ゴーレム', short: '大ゴーレム', lv: 58, hp: 11550, mp: 200, str: 390, def: 330, agi: 100, mag: 140, exp: 9000, gold: 3000,
    race: 'material', size: 'xl', boss: true, turns: 2, speed: 1, hit: 'bash', art: 'sand_golem', artScale: 1.3, drops: {},
    people: { hp: [0.13, 0.27, 0.64, 1, 1.12], atk: [0.36, 0.52, 0.8, 1, 1.06], spd: [1, 1, 1, 1, 1] },
    tint: { hueTo: 30, sat: 0.35, light: 0.9 },
    resist: { ...BOSS_STATUS, poison: 0, fire: 0.8, ice: 0.8, wind: 1.4, bolt: 1, blast: 0.8, light: 1, dark: 1 },
    actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'm6_sgl_fist' }, { w: 2, id: 'm_golem_windup', cond: 'notRecent:m_golem_windup' }, { w: 1, id: 'm_golem_harden', cond: 'notRecent:m_golem_harden' }],
    desc: '坑道の岩を食べて、大きくなったゴーレム。とてもかたいが、会心の一撃と、風には弱い。',
  },
  // 旅芸人の 系統: ハミルの キャラバンの 人形を ぬすんだ あやつり人形（あざやかな 赤い すがた）
  //   しかけ … HPが へると つぎあてで 回復する・ボタンの 目で マヒ。ねむりや 混乱・マヌーサが よく 効き、炎に 弱い
  [JQ_MON.per]: {
    name: '操り人形ピエロット', short: 'ピエロット', lv: 58, hp: 9210, mp: 300, str: 320, def: 120, agi: 140, mag: 160, exp: 9000, gold: 3000,
    race: 'material', size: 'xl', boss: true, turns: 2, speed: 1.1, hit: 'bash', art: 'lonely_doll', artScale: 1.5, drops: {},
    people: { hp: [0.08, 0.32, 0.65, 1, 1.12], atk: [0.29, 0.57, 0.81, 1, 1.06], spd: [1, 1, 1, 1, 1] },
    tint: { hueTo: 350, sat: 1.5, light: 1.05 },
    resist: { ...BOSS_STATUS, sleep: 0.7, confuse: 0.7, blind: 0.8, fire: 1.4, ice: 1, wind: 1, bolt: 1, blast: 1, light: 1, dark: 1 },
    actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_doll_spin' }, { w: 1, id: 'm_doll_stare', cond: 'notRecent:m_doll_stare' }, { w: 2, id: 'm_doll_mend', cond: 'hpBelow:0.4,notRecent:m_doll_mend' }],
    desc: 'キャラバンの人形劇の人形たちを、操っていた人形。傷を、つぎあてで直す。ねむりや混乱が、よくきく。',
  },
  // 会社員の 系統: ドゥナの 運び屋の 倉庫の 仕分けからくり（金色の すがた）
  //   しかけ … 大歯車を かかげて ギアプレス（みんなに）。説明を 聞くと ねむくなる（ねむりが よく 効く）・守りが 下がりやすい
  [JQ_MON.biz]: {
    name: '暴走仕分けからくり', short: '仕分けからくり', lv: 58, hp: 8460, mp: 200, str: 320, def: 200, agi: 130, mag: 120, exp: 9000, gold: 3000,
    race: 'material', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'slash', art: 'killer_karakuri', artScale: 1.5, drops: {},
    people: { hp: [0.17, 0.39, 0.67, 1, 1.15], atk: [0.41, 0.63, 0.82, 1, 1.07], spd: [1, 1, 1, 1, 1] },
    tint: { hueTo: 45, sat: 1.4, light: 1.15 },
    resist: { ...BOSS_STATUS, poison: 0, sleep: 0.8, debuff: 1.3, fire: 1, ice: 1, wind: 1, bolt: 1.2, blast: 1, light: 1, dark: 1 },
    actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'dq_killer_slash' }, { w: 1, id: 'dq_killer_arrow' }, { w: 2, id: 'm6_gd_press_charge', cond: 'notRecent:m6_gd_press_charge' }],
    desc: '荷物を仕分ける、大きなからくり。止まらなくなって、暴れている。難しい説明を聞くと、ねむくなる。',
  },
};

// 数えない 形で MONSTERS に 入れる（図鑑の ならび・魔物の 数・配合の 一覧には 出ない。MONSTERS[id] は ふつうに 引ける）
export function addJqHidden(table) {
  for (const [id, v] of Object.entries(MONSTERS_JQ)) {
    if (Object.prototype.hasOwnProperty.call(table, id)) continue;
    Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
  }
}

// ───────────── パーティーの 平均Lv に 合わせる（J2。docs/plan-job-quests-v2.md の J2 実装メモ）─────────────
// ・ボスの 表の 数は Lv58（第1部 クリアの ころ）の 強さ。戦いの 時、いっしょに 戦う 人（家族・家族の 仲間・酒場の 仲間。魔物の 仲間と ゲストは 数えない）の
//   平均Lv（最低 58。その クエストの 町の ころの めやす Lv）まで 上げる（world/battles.js の startFixedBattle … 戦いの partyLv）
// ・JQ_LV_K … [Lv, HP, 守り, 攻撃に 足す 数, 素早さ, ダメージ] の 倍率。あいだの Lv は まっすぐ つなぐ
//   （その Lv の ころの 人〈tools/sim-job-quests.mjs の 物さし〉の 強さから: 守りと 素早さは 人の 攻撃と 素早さの のび、
//    攻撃に 足す 数は 人の 守りの のびの 半分〈物理の ダメージの もとが Lv58 と 同じ くらいに なる〉、ダメージは 人の HP の のびの 2倍〈Lv80 から は 超級職。回復も 守りも ずっと 強い〉。
//    呪文の 強さは 魔力で 頭打ちに なるので、ダメージは 戦いの ダメージの 倍率〈battle.js の dmgK〉で 上げる）
// ・魔物ごとの lvAdj … { hp, dmg, k }（HP と ダメージの 倍率の 何乗に するか・ダメージに さらに かける 数〈Lv80 までに だんだん〉。なければ 表の まま）。
//   しかけで 強さの のび方が ちがうので
//   tools/sim-job-quests.mjs（LVS=58,80,100,120,150,180）で どの Lv も 4人・完全オートで 6〜8わり くらいに 合わせた
export const JQ_BASE_LV = 58;
export const JQ_LV_K = [
  [58, 1, 1, 0, 1, 1],
  [80, 1.5, 1.29, 39, 1.46, 3.56],
  [100, 1.8, 1.47, 50, 1.75, 4.66],
  [120, 2, 1.64, 60, 2.04, 5.2],
  [150, 3.3, 2.8, 312, 2.48, 8.06],
  [180, 3.8, 3.05, 328, 2.91, 10.32],
];
export function jqLvK(L) {
  const t = JQ_LV_K;
  const x = Math.max(t[0][0], Math.min(t[t.length - 1][0], Number(L) || t[0][0]));
  let i = 1;
  while (i < t.length - 1 && x > t[i][0]) i++;
  const [a, b] = [t[i - 1], t[i]];
  const f = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0])));
  const at = (k) => a[k] + (b[k] - a[k]) * f;
  return { hp: at(1), def: at(2), atkAdd: at(3), agi: at(4), dmg: at(5) };
}
// 戦いの 中の 魔物（battle.js の enemyFromSpecies の 形）を Lv L に（もとの Lv が 58 で ない 時は その Lv からの 割合）
//   adj … 魔物の 表の lvAdj（なければ MONSTERS_JQ から 引く）
export function jqLvScale(m, L, adj = MONSTERS_JQ[m.species]?.lvAdj) {
  const from = m.lv || JQ_BASE_LV;
  if (!(L > from)) return m;
  const a = jqLvK(from), b = jqLvK(L);
  const hk = Math.pow(b.hp / a.hp, adj?.hp ?? 1);
  const ramp = (x) => 1 + ((adj?.k ?? 1) - 1) * Math.max(0, Math.min(1, (x - JQ_BASE_LV) / 22));
  const dk = Math.pow(b.dmg / a.dmg, adj?.dmg ?? 1) * ramp(L) / ramp(from);
  m.maxHp = m.hp = Math.max(1, Math.round(m.maxHp * hk));
  m.dfn = Math.round(m.dfn * b.def / a.def);
  m.atk = Math.round(m.atk + b.atkAdd - a.atkAdd);
  m.agi = Math.round(m.agi * b.agi / a.agi);
  m.dmgK = (m.dmgK > 0 ? m.dmgK : 1) * dk;
  m.lv = Math.round(L);
  m.rewardK = Math.sqrt(b.def / a.def);
  return m;
}
// いっしょに 戦う 人の 平均Lv（魔物の 仲間〈species〉は 数えない。だれも いない 時は min）
export function jqPartyLv(chars, min = JQ_BASE_LV) {
  const lv = (chars || []).filter((c) => c && !c.species && c.level > 0).map((c) => c.level);
  if (!lv.length) return min;
  return Math.max(min, Math.round(lv.reduce((s, x) => s + x, 0) / lv.length));
}
