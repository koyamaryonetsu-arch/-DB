// より道 2.0（攻めの クエスト。docs/plan-quests-v2.md）の 手配の 魔物 4体（B 追う クエスト）
// monsters.js（MONSTERS）が まぜる。ここは ほかの データを import しない（じゅんかんを さける）
//
// ・どれも 今 いる 魔物の 絵の 色がえ（art ＋ tint）。名前つきの 強い 魔物（boss。手配書で 受けると フィールドに 1体 だけ 出る）
// ・強さは その ころの 物語の ボスより 少し 下〜同じ くらい（tools/sim-quests-v2.mjs で はかった。完全オートでも 5わり いじょう）
// ・たおした あと、低い かくりつで もとの 魔物が「めずらしい 色」で 仲間に なる（world/quests-v2.js）。この 魔物 そのものは 仲間に ならない
// ・めずらしい 素材: はじめて たおした 時の ごほうびで 1つ。そのあとも たおす たびに 2回に 1回 落とす（QV_MAT_DROPS … loot.js の MAT_DROPS）
// ・水の 効きぐあいは きまりの まま（data/water.js。書かない）
// ・戦いの 人数で 強さを 合わせる（people … [1人, 2人, 3人, 4人, 5人] の HP・攻撃・速さの 倍率。4人・5人は 1。data/quests-v2.js の scaleByPeople）
//   人数 … 家族・家族の 仲間・酒場の 仲間・ゲスト（魔物の 仲間は 半人ぶん）。tools/sim-quests-v2.mjs で どの 人数も 5わり いじょうに した
// ・ふつうの 戦いには 出ない（出現表に 入れない）。図鑑の 数にも 入れない（Object.keys に 出さない … 下の さいご）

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
    race: 'beast', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'bash', art: 'moss_deer', artScale: 1.25, drops: {},
    people: { hp: [0.3, 0.5, 0.75, 1, 1], atk: [0.5, 0.7, 0.95, 1, 1], spd: [0.7, 0.84, 1, 1, 1] },
    tint: { hueTo: 46, sat: 1.4, light: 1.15 },
    resist: { ...BOSS_STATUS, fire: 1.3, wind: 0.8, ice: 0.8 },
    actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm6_md_horn' }, { w: 2, id: 'm6_md_stomp', cond: 'notRecent:m6_md_stomp' }, { w: 1, id: 'm6_md_call', cond: 'notRecent:m6_md_call' }],
    desc: '静か雪の森を歩く、金色の角の大きなシカ。角が光ると、突進がくる。炎がよく効く。',
  },
  // 2. 青い火の鳥（コガネ地方の 砂丘。夜だけ。第2部 第7章の あと）… ひばなドリの 青い すがた
  [QV_MON.bird]: {
    name: '青い火の鳥', short: '火の鳥', lv: 84, hp: 13000, mp: 400, str: 2400, def: 220, agi: 250, mag: 1000, exp: 18000, gold: 5000,
    race: 'beast', size: 'xl', flying: true, boss: true, turns: 1, speed: 2.3, hit: 'claw', art: 'ember_bird', artScale: 2.4, drops: {},
    people: { hp: [0.3, 0.5, 0.75, 1, 1], atk: [0.23, 0.46, 0.72, 1, 1], spd: [0.55, 0.69, 0.86, 1, 1] },
    tint: { hueTo: 205, sat: 1.3, light: 1.1 },
    resist: { ...BOSS_STATUS, fire: 0.6, ice: 1.3, wind: 1.1, light: 1, dark: 1 },
    actions: [{ w: 2, id: 'attack' }, { w: 3, id: 'm_spark_wing' }, { w: 2, id: 'm_dive' }, { w: 2, id: 'm8n_bs_flame' }],
    desc: '夜の砂丘にだけ現れる、青い火をまとった大きな鳥。昼は、どこにいるのか、だれも知らない。氷がよく効く。',
  },
  // 3. 雨よびの大ガエル（大陸の かれ川の道の 南東。第4部 第1章 第3幕の あと）… ひでりガエルの 緑の すがた
  [QV_MON.frog]: {
    name: '雨よびの大ガエル', short: '大ガエル', lv: 133, hp: 12000, mp: 400, str: 2060, def: 470, agi: 260, mag: 1100, exp: 60000, gold: 12000,
    race: 'beast', size: 'xl', boss: true, turns: 1, speed: 3.0, hit: 'bite', art: 'c12c_frog', artScale: 1.6, drops: {},
    people: { hp: [0.3, 0.5, 0.75, 1, 1], atk: [0.48, 0.66, 0.8, 1, 1], spd: [0.7, 0.81, 0.9, 1, 1] },
    tint: { hueTo: 150, sat: 1.2, light: 1.05 },
    resist: { ...BOSS_STATUS, fire: 1.2, ice: 1, wind: 1, bolt: 1.2, light: 1, dark: 1 },
    actions: [{ w: 3, id: 'm12c_fr_tongue' }, { w: 2, id: 'm12c_fr_dust', cond: 'notRecent:m12c_fr_dust' }, { w: 2, id: 'attack' }],
    desc: 'かれ川の道の岩場にすむ、大きなカエル。鳴くと、遠くの空に雲が集まるという。炎と雷がよく効く。',
  },
  // 4. 七色こうらの大ガニ（大陸の みなもと湖の 南の 岸。第4部 第1章 クリアの あと）… みずうみガニの 赤い すがた
  [QV_MON.crab]: {
    name: '七色こうらの大ガニ', short: '大ガニ', lv: 136, hp: 13000, mp: 300, str: 2100, def: 600, agi: 220, mag: 950, exp: 64000, gold: 13000,
    race: 'beast', size: 'xl', boss: true, turns: 1, speed: 3.0, hit: 'slash', art: 'c12d_crab', artScale: 1.6, drops: {},
    people: { hp: [0.3, 0.5, 0.75, 1, 1], atk: [0.46, 0.68, 0.8, 1, 1], spd: [0.69, 0.82, 0.9, 1, 1] },
    tint: { hueTo: 330, sat: 1.25, light: 1.1 },
    resist: { ...BOSS_STATUS, fire: 1, ice: 0.9, wind: 1, bolt: 1.3, light: 1, dark: 1 },
    actions: [{ w: 3, id: 'm12d_cr_pinch' }, { w: 1, id: 'm12d_cr_shell', cond: 'notRecent:m12d_cr_shell' }, { w: 2, id: 'attack' }],
    desc: 'みなもと湖の岸を、横にゆっくり歩く大きなカニ。こうらが、日の光で七色に光る。雷がよく効く。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。2回に 1回）
export const QV_MAT_DROPS = {
  [QV_MON.deer]: ['qv_gold_antler', 2],
  [QV_MON.bird]: ['qv_blue_plume', 2],
  [QV_MON.frog]: ['qv_rain_orb', 2],
  [QV_MON.crab]: ['qv_rainbow_shell', 2],
};

// 数えない 形で MONSTERS に 入れる（図鑑の ならび・魔物の 数・配合の 一覧には 出ない。MONSTERS[id] は ふつうに 引ける）
export function addQvHidden(table) {
  for (const [id, v] of Object.entries(MONSTERS_QV)) {
    if (Object.prototype.hasOwnProperty.call(table, id)) continue;
    Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
  }
}
