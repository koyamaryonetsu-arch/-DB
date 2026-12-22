// より道 2.0（攻めの クエスト。docs/plan-quests-v2.md）の 手配の 魔物 4体（B 追う クエスト）
// monsters.js（MONSTERS）が まぜる。ここは ほかの データを import しない（じゅんかんを さける。import の ない qv-tiers.js・qv-items.js だけ 読む）
//
// ・どれも 今 いる 魔物の 絵の 色がえ（art ＋ tint）。名前つきの 強い 魔物（boss。手配書で 受けると フィールドに 1体 だけ 出る）
// ・強さは その ころの 物語の ボスより 少し 下〜同じ くらい（tools/sim-quests-v2.mjs で はかった。完全オートでも 5わり いじょう）
// ・たおした あと、低い かくりつで もとの 魔物が「めずらしい 色」で 仲間に なる（world/quests-v2.js）。この 魔物 そのものは 仲間に ならない
// ・めずらしい 素材: はじめて たおした 時の ごほうびで 1つ。そのあとも たおす たびに 2回に 1回 落とす（QV_MAT_DROPS … loot.js の MAT_DROPS）
// ・水の 効きぐあいは きまりの まま（data/water.js。書かない）
// ・戦いの 人数で 強さを 合わせる（people … [1人, 2人, 3人, 4人, 5人] の HP・攻撃・速さの 倍率。4人・5人は 1。data/quests-v2.js の scaleByPeople）
//   人数 … 家族・家族の 仲間・酒場の 仲間・ゲスト（魔物の 仲間は 半人ぶん）。tools/sim-quests-v2.mjs で どの 人数も 5わり いじょうに した
// ・ふつうの 戦いには 出ない（出現表に 入れない）。図鑑の 数にも 入れない（Object.keys に 出さない … 下の さいご）

import { tierMon, tierName } from './qv-tiers.js';
import { QV_ITEM } from './qv-items.js';

// 第135回 F6: 前ぶれの ない 1回の 行動で 満タンの 人を 倒さない（最大HPに 対する わりあいの 頭打ち。battle.js の softHit・職業クエストの ボスと 同じ 数）
//   前は 青い火の鳥（基本）の 当たりの 5回に 1回が 満タンから 1発だった。前ぶれの ある 大技（mqv_gather）には かからない
export const QV_SOFT = { from: 0.6, k: 0.4, top: 0.9 };
const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0.1, blind: 0.3, silence: 0.2, paralyze: 0.1 };

export const QV_MON = {
  deer: 'qv_w_deer',
  bird: 'qv_w_bird',
  frog: 'qv_w_frog',
  crab: 'qv_w_crab',
};

export const MONSTERS_QV = {
  // 1. 黄金の角の大ジカ（シロガネ地方の 静か雪の森。昼。第1部 クリアの あと）… こけむしツノジカの 金の すがた
  [QV_MON.deer]: {
    name: '黄金の角の大ジカ', short: '大ジカ', lv: 58, hp: 9800, mp: 200, str: 348, def: 196, agi: 132, mag: 195, exp: 9000, gold: 3000,
    race: 'beast', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'bash', art: 'moss_deer', artScale: 1.25, drops: {}, dmgK: 0.8, soft: QV_SOFT,
    people: { hp: [0.3, 0.5, 0.75, 1, 1], atk: [0.58, 0.8, 0.88, 1, 1], spd: [0.7, 0.84, 1, 1, 1] },
    tint: { hueTo: 46, sat: 1.4, light: 1.15 },
    resist: { ...BOSS_STATUS, fire: 1.3, wind: 0.8, ice: 0.8 },
    actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm6_md_horn' }, { w: 2, id: 'm6_md_stomp', cond: 'notRecent:m6_md_stomp' }, { w: 1, id: 'm6_md_call', cond: 'notRecent:m6_md_call' }],
    desc: '静か雪の森を歩く、金色の角の大きなシカ。角が光ると、突進がくる。炎がよく効く。',
  },
  // 2. 青い火の鳥（コガネ地方の 砂丘。夜だけ。第2部 第7章の あと）… ひばなドリの 青い すがた
  [QV_MON.bird]: {
    name: '青い火の鳥', short: '火の鳥', lv: 84, hp: 11000, mp: 400, str: 2400, def: 220, agi: 250, mag: 1000, exp: 18000, gold: 5000,
    race: 'beast', size: 'xl', flying: true, boss: true, turns: 1, speed: 2.3, hit: 'claw', art: 'ember_bird', artScale: 2.4, drops: {}, dmgK: 1.6, soft: QV_SOFT,
    people: { hp: [0.3, 0.5, 0.75, 1, 1], atk: [0.27, 0.43, 0.55, 1, 1], spd: [0.55, 0.69, 0.86, 1, 1] },
    tint: { hueTo: 205, sat: 1.3, light: 1.1 },
    resist: { ...BOSS_STATUS, fire: 0.6, ice: 1.3, wind: 1.1, light: 1, dark: 1 },
    actions: [{ w: 2, id: 'attack' }, { w: 3, id: 'm_spark_wing' }, { w: 2, id: 'm_dive' }, { w: 2, id: 'm8n_bs_flame' }],
    desc: '夜の砂丘にだけ現れる、青い火をまとった大きな鳥。昼は、どこにいるのか、だれも知らない。氷がよく効く。',
  },
  // 3. 雨よびの大ガエル（大陸の かれ川の道の 南東。第4部 第1章 第3幕の あと）… ひでりガエルの 緑の すがた
  [QV_MON.frog]: {
    name: '雨よびの大ガエル', short: '大ガエル', lv: 133, hp: 9000, mp: 400, str: 2060, def: 470, agi: 260, mag: 1100, exp: 60000, gold: 12000,
    race: 'beast', size: 'xl', boss: true, turns: 1, speed: 3.0, hit: 'bite', art: 'c12c_frog', artScale: 1.6, drops: {}, dmgK: 1, soft: QV_SOFT,
    people: { hp: [0.3, 0.5, 0.75, 1, 1], atk: [0.5, 0.72, 0.88, 1, 1], spd: [0.7, 0.81, 0.9, 1, 1] },
    tint: { hueTo: 150, sat: 1.2, light: 1.05 },
    resist: { ...BOSS_STATUS, fire: 1.2, ice: 1, wind: 1, bolt: 1.2, light: 1, dark: 1 },
    actions: [{ w: 3, id: 'm12c_fr_tongue' }, { w: 2, id: 'm12c_fr_dust', cond: 'notRecent:m12c_fr_dust' }, { w: 2, id: 'attack' }],
    desc: 'かれ川の道の岩場にすむ、大きなカエル。鳴くと、遠くの空に雲が集まるという。炎と雷がよく効く。',
  },
  // 4. 七色こうらの大ガニ（大陸の みなもと湖の 南の 岸。第4部 第1章 クリアの あと）… みずうみガニの 赤い すがた
  [QV_MON.crab]: {
    name: '七色こうらの大ガニ', short: '大ガニ', lv: 136, hp: 9500, mp: 300, str: 2100, def: 600, agi: 220, mag: 950, exp: 64000, gold: 13000,
    race: 'beast', size: 'xl', boss: true, turns: 1, speed: 3.0, hit: 'slash', art: 'c12d_crab', artScale: 1.6, drops: {}, dmgK: 1.02, soft: QV_SOFT,
    people: { hp: [0.3, 0.5, 0.75, 1, 1], atk: [0.52, 0.7, 0.86, 1, 1], spd: [0.69, 0.82, 0.9, 1, 1] },
    tint: { hueTo: 330, sat: 1.25, light: 1.1 },
    resist: { ...BOSS_STATUS, fire: 1, ice: 0.9, wind: 1, bolt: 1.3, light: 1, dark: 1 },
    actions: [{ w: 3, id: 'm12d_cr_pinch' }, { w: 1, id: 'm12d_cr_shell', cond: 'notRecent:m12d_cr_shell' }, { w: 2, id: 'attack' }],
    desc: 'みなもと湖の岸を、横にゆっくり歩く大きなカニ。こうらが、日の光で七色に光る。雷がよく効く。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。2回に 1回。上の 段の 魔物も 同じ 素材を 落とす … 下の makeTiers）
export const QV_MAT_DROPS = {
  [QV_MON.deer]: ['qv_gold_antler', 2],
  [QV_MON.bird]: ['qv_blue_plume', 2],
  [QV_MON.frog]: ['qv_rain_orb', 2],
  [QV_MON.crab]: ['qv_rainbow_shell', 2],
};

// ───────────── 強さの 段（H 係。docs/plan-job-quests-v2.md の 2。段の 名前と id の きまりは qv-tiers.js）─────────────
//   手配書で 受ける 時に 段を えらぶ。上の 段は もとの 魔物の 写し（絵・色・弱点・人数の 表は 同じ）に 下の 数を 上書きした 魔物（id は もとの id ＋ _1〜_4）
//   [上級, 超級, 伝説, 幻] の じゅん。
//     lv … レベル（手配書の「おすすめLv」にも 出す）/ hp・str・def・agi・mag … 数 / dmgK … 味方に 与える ダメージの 倍率（呪文も かかる）/
//     turns … 1回の 番で 動く 回数（超級から 2回）/ speed … こうどうゲージの 速さ / add … 足す 技（abilities-qv.js）/
//     phase … HPが へった 時の しかけ（battle.js の checkPhase。hpBelow・turns・buff・addActions）/ k … 経験値・お金の 倍率
//   めやす（第135回。tools/sim-quests-v2.mjs の 段の 物さし。超級職 4人・完全オート・スピカの 応援つき。物さしは tools/gear-kits.mjs）:
//     基本 … 店 5〜7わり・★ 7〜9わり / 上級 … ★ 6〜7わり半 / 超級 … ★ 4わり半〜6わり / 伝説 … 準備（★＋5・突破3）6わり半〜8わり /
//     幻 … Lv180 の 準備した 4人で 4わり半〜6わり。前ぶれの ある 大技（mqv_gather）で 身を 守る。1戦 8分 くらいまで
const T = (lv, hp, str, def, agi, mag, dmgK, turns, speed, add, phase, k) => ({ lv, hp, str, def, agi, mag, dmgK, turns, speed, add, phase, k });
const PH = (hpBelow, msg, o = {}) => ({ hpBelow, msg: [msg], ...o });
export const QV_TIER_STATS = {
  [QV_MON.deer]: [
    T(80, 17000, 462, 250, 170, 420, 5.16, 2, 1.05, ['mqv_sweep'], null, 2),
    T(105, 22000, 607, 300, 210, 700, 4.9, 2, 1.15, ['mqv_sweep', 'mqv_crush'], null, 3),
    T(140, 34000, 835, 400, 260, 1100, 2.69, 2, 1.25, ['mqv_sweep', 'mqv_crush', 'mqv_deer_light', 'mqv_dispel'],
      PH(0.5, '大ジカの角が、金色にもえ上がった！\n力が、どんどんわいてくる…！', { buff: { atk: 1.2 } }), 5),
    T(180, 46000, 1133, 480, 300, 1500, 2.18, 2, 1.3, ['mqv_sweep', 'mqv_crush', 'mqv_deer_light', 'mqv_dispel', 'mqv_roar', 'mqv_gather'],
      PH(0.5, '大ジカの角が、金色にもえ上がった！\n動きが、とても速くなった！', { turns: 3, buff: { atk: 1.15 } }), 8),
  ],
  [QV_MON.bird]: [
    T(100, 15000, 2520, 260, 280, 1200, 1.01, 1, 2.3, ['m8n_bs_flame', 'mqv_sweep'], null, 2),
    T(120, 19000, 2640, 300, 300, 1300, 0.96, 2, 1.3, ['mqv_sweep', 'mqv_crush'], null, 3),
    T(150, 28000, 2760, 400, 320, 1400, 1.03, 2, 1.35, ['mqv_sweep', 'mqv_crush', 'mqv_bird_storm', 'mqv_dispel'],
      PH(0.5, '青い火の鳥の火が、白くかがやいた！\n力が、どんどんわいてくる…！', { buff: { atk: 1.2 } }), 5),
    T(180, 37000, 2880, 480, 340, 1500, 0.82, 2, 1.4, ['mqv_sweep', 'mqv_crush', 'mqv_bird_storm', 'mqv_dispel', 'mqv_roar', 'mqv_gather'],
      PH(0.5, '青い火の鳥の火が、白くかがやいた！\n動きが、とても速くなった！', { turns: 3, buff: { atk: 1.15 } }), 8),
  ],
  [QV_MON.frog]: [
    T(145, 12000, 2163, 480, 280, 1200, 1.09, 1, 3.0, ['mqv_sweep'], null, 2),
    T(155, 15500, 2266, 500, 290, 1300, 0.93, 2, 1.65, ['mqv_sweep', 'mqv_crush'], null, 3),
    T(165, 22000, 2369, 520, 300, 1400, 0.87, 2, 1.75, ['mqv_sweep', 'mqv_crush', 'mqv_frog_rain', 'mqv_dispel'],
      PH(0.5, '大ガエルが鳴くと、空が真っ暗になった！\n力が、どんどんわいてくる…！', { buff: { atk: 1.2 } }), 5),
    T(180, 30000, 2472, 540, 320, 1500, 0.68, 2, 1.8, ['mqv_sweep', 'mqv_crush', 'mqv_frog_rain', 'mqv_dispel', 'mqv_roar', 'mqv_gather'],
      PH(0.5, '大ガエルが鳴くと、空が真っ暗になった！\n動きが、とても速くなった！', { turns: 3, buff: { atk: 1.15 } }), 8),
  ],
  [QV_MON.crab]: [
    T(148, 13000, 2205, 620, 240, 1100, 1.08, 1, 3.0, ['mqv_sweep'], null, 2),
    T(158, 17000, 2310, 640, 250, 1200, 0.95, 2, 1.65, ['mqv_sweep', 'mqv_crush'], null, 3),
    T(168, 23000, 2415, 660, 260, 1300, 0.89, 2, 1.75, ['mqv_sweep', 'mqv_crush', 'mqv_crab_wave', 'mqv_dispel'],
      PH(0.5, '大ガニのこうらが、七色にまぶしく光った！\n力が、どんどんわいてくる…！', { buff: { atk: 1.2 } }), 5),
    T(180, 31000, 2520, 680, 280, 1400, 0.67, 2, 1.8, ['mqv_sweep', 'mqv_crush', 'mqv_crab_wave', 'mqv_dispel', 'mqv_roar', 'mqv_gather'],
      PH(0.5, '大ガニのこうらが、七色にまぶしく光った！\n動きが、とても速くなった！', { turns: 3, buff: { atk: 1.15 } }), 8),
  ],
};
// 幻の 魔物が 落とす ★5の 素材（qv-items.js）
const STAR5_MAT = { [QV_MON.deer]: QV_ITEM.antler5, [QV_MON.bird]: QV_ITEM.plume5, [QV_MON.frog]: QV_ITEM.rainOrb5, [QV_MON.crab]: QV_ITEM.shell5 };
// 足す 技の 重み（もとの 技と まぜる。強い 技は つづけて 出さない）
const ADD_W = { mqv_sweep: [2, null], mqv_crush: [1, 'notRecent:mqv_crush'], mqv_dispel: [1, 'notRecent:mqv_dispel'], mqv_roar: [1, 'notRecent:mqv_roar'] };
const addAction = (id) => {
  const [w, cond] = ADD_W[id] || [2, `notRecent:${id}`];
  return cond ? { w, id, cond } : { w, id };
};
// 人数の 表を 1 に 近づける わりあい（幻の 時。上級は その 1/4・超級は 2/4・伝説は 3/4）。
//   少ない 人数の 時の やさしさは 魔物ごとに ちがう ので、tools/sim-quests-v2.mjs（solo・p2・p3）で 魔物ごとに 合わせた
// 攻撃の 人数の 表は 第135回に はかり直した（[超級の 1人, 2人, 3人]・[幻の 1人, 2人, 3人]。上級は 基本と 超級の・伝説は 超級と 幻の まん中。どの 人数も 4人と 同じ くらいの 勝ちやすさ）
const PEOPLE_ATK = {
  [QV_MON.deer]: [[0.67, 0.83, 0.88], [0.78, 0.86, 0.88]],
  [QV_MON.bird]: [[0.5, 0.76, 0.83], [0.62, 0.79, 0.87]],
  [QV_MON.frog]: [[0.55, 0.73, 0.88], [0.62, 0.79, 0.89]],
  [QV_MON.crab]: [[0.53, 0.71, 0.86], [0.64, 0.79, 0.89]],
};
const PEOPLE_PULL = { [QV_MON.deer]: 0.2, [QV_MON.bird]: 0.35, [QV_MON.frog]: 0.08, [QV_MON.crab]: 0.06 };
// 上の 段の 魔物を 作る（もとの 魔物の 写し ＋ 段の 数）
function makeTier(id, t, s) {
  const m = MONSTERS_QV[id];
  const have = new Set(m.actions.map((a) => a.id));
  const actions = [...m.actions, ...s.add.filter((a) => !have.has(a)).map(addAction)];
  const out = {
    ...m, name: `${m.name}（${tierName(t)}）`, short: `${m.short}（${tierName(t)}）`, lv: s.lv, hp: s.hp, str: s.str, def: s.def, agi: s.agi, mag: s.mag, mp: 9999,
    exp: Math.round(m.exp * s.k), gold: Math.round(m.gold * s.k),
    turns: s.turns, speed: s.speed, dmgK: s.dmgK, actions,
    // 人数の 表: もとの 表を 上の 段ほど 1（4人と 同じ）に 近づける（少ない 人数でも 上の 段は 手ごわい）
    people: Object.fromEntries(Object.entries(m.people).map(([k, a]) => [k, a.map((v) => Math.round((v + (1 - v) * PEOPLE_PULL[id] * (t / 4)) * 100) / 100)])),
    artScale: Math.round(m.artScale * (1 + 0.02 * t) * 100) / 100, // 上の 段ほど 少し 大きい（幻で 8%）
    qvTier: t, qvBase: id,
  };
  const [mid, top] = PEOPLE_ATK[id], base = m.people.atk;
  out.people.atk = base.map((v, i) => (i > 2 ? v : Math.round((t === 1 ? (v + mid[i]) / 2 : t === 2 ? mid[i] : t === 3 ? (mid[i] + top[i]) / 2 : top[i]) * 100) / 100));
  if (s.phase) out.phases = [{ ...s.phase, addActions: (s.phase.addActions || []).map(addAction) }];
  return out;
}
for (const [id, list] of Object.entries(QV_TIER_STATS)) {
  list.forEach((s, i) => {
    const t = i + 1;
    MONSTERS_QV[tierMon(id, t)] = makeTier(id, t, s);
    // 幻の 魔物は ★5の 素材を 4回に 1回 落とす（はじめての ごほうびの ほかに。もとの 素材は 上の 段も 同じ）
    QV_MAT_DROPS[tierMon(id, t)] = t === 4 ? [STAR5_MAT[id], 4] : QV_MAT_DROPS[id];
  });
}

// 数えない 形で MONSTERS に 入れる（図鑑の ならび・魔物の 数・配合の 一覧には 出ない。MONSTERS[id] は ふつうに 引ける）
export function addQvHidden(table) {
  for (const [id, v] of Object.entries(MONSTERS_QV)) {
    if (Object.prototype.hasOwnProperty.call(table, id)) continue;
    Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
  }
}
