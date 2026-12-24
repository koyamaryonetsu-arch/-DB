// 宝の地図（ドラクエ9の 宝の地図の ように、地図の 場所を ほると 毎回 ちがう 洞窟が あらわれる）
//
// キャラの セーブ: c.treasureMaps = [{ id, seed, lv, map, x, y, found, cleared, known, at }]（なくても よい）
//   seed … 洞窟の 形・宝・主・テーマ・金の 地図・謎の 地図が きまる 数 / lv … 地図の レベル（魔物の 強さ・階の 数・宝）
//   map, x, y … ほる 場所（地方の 表は data/treasure-regions.js）/ found … ほって 入り口を 見つけた / cleared … 主を たおした
//   known … 第117回: 謎の 地図の 洞窟に 入った（テーマが 分かった）
//   第142回 T: ask … 主を たおした 洞窟から 出た（「地図をどうする？」を まだ 聞いて いない）/ keep …「残す」を えらんだ（もう 聞かない）/ moved … 場所を ほかの 地方へ 移した
//   （第75回の「あずかり」c.tmPending は 第117回で なくした。前の セーブの あずかりの 地図は 持って いる 地図に 入れる〈repairTreasureMaps〉）
//
// 洞窟の マップ ID: tm_<seed36>_<lv>_<地方の1文字><x>x<y>_<階>（たとえば tm_k3f9a2_3_o120x45_2）
//   ID だけで 洞窟が つくれる（サーバーと 画面で おなじ 形。とちゅうで ログインしなおしても おなじ 洞窟）
//
// 第117回 T班（宝の地図 2.0。docs/plan-treasure-v2.md）:
//   ・テーマ 10（data/tm-themes.js）。名前 ＝ 中み（マップの 形と 色・魔物・主・ごほうび）
//   ・金の 地図（1わり）… 階が 1つ 深い・主が 強い（金の 地図だけの 主）・ごほうびが いちばん よい。謎の 地図（1わり）… 入るまで テーマが 分からない
//   ・拾う 率を 下げた（mapDropRate）。主を たおすと 5わりで 次の 地図（金の 地図の 主は いつも）。持てる 数 99まい（捨てる まど・あずかりは なし）
import { MONSTERS } from './monsters.js';
import { ITEMS, SLOTS } from './items.js';
import { ENCOUNTER_TABLES, ZONE_BG } from './encounters.js';
import { makeRng } from '../rng.js';
import { REWARD_GOLD_RATE } from './difficulty.js';
import { tmGearRank, pickTmGear, luckyShoesRate, LUCKY_SHOES, TM_RARE_LV_CAP } from './rare-loot.js';
import { curveK } from './tm-curve.js';
// 第88回 G4班: 作品の 名品が まれに（data/gacha-r88.js）
import { r88TmLoot } from './gacha-r88.js';
// 第117回 T班: テーマ（data/tm-themes.js）・めずらしい 魔物（色ちがいの ゴールド。data/variants.js）
import { TM_THEME_DEFS } from './tm-themes.js';
import { registerVariant } from './variants.js';
import { TM_REGIONS } from './treasure-regions.js';
import { C7I_MINIONS } from './monsters-c7i.js';
import { C8A_MINIONS } from './monsters-c8a.js';
import { C8B_MINIONS } from './monsters-c8b.js';
import { C8C_MINIONS } from './monsters-c8c.js';
import { C8R_MINIONS } from './monsters-c8r.js';

// 持てる 地図の 数（第117回: 20 → 99。いっぱいの 時は もう 持てない。捨てる まどは 出さない）
export const TM_MAX = 99;
// 第117回: 金の 地図・謎の 地図の 出やすさ（seed で きまる。拾う 地図・主の あとの 地図の 1わりずつ）
export const TM_GOLD_RATE = 0.1;
export const TM_MYSTERY_RATE = 0.1;
// 金の 地図の 主の 強さ（tmBossPow に かける 倍率・レベルに 足す 数。tools/sim-boss.mjs で 合わせた）
export const TM_GOLD_POW = 1.12;
export const TM_GOLD_LV = 2;
// 地図の レベルの 上限（第40回で 12 → 25。Lv25 の 洞窟の 魔物は Lv59〜62。第2部の ころの 家族に 合う）
// 第65回 C: 25 → 35（物語の 敵が Lv68〜76 に なった。Lv35 の 洞窟の 魔物は Lv79〜82）
// 第68回 C: 35 → 40（第7章クリア〈c7_clear〉の パーティーは Lv80 くらい。Lv40 の 洞窟の 魔物は Lv89〜92・主は Lv93.5）
// 第74回 C: 40 → 45（第8章 第2幕クリア〈c8_hades〉の パーティーは Lv86 くらい。Lv45 の 洞窟の 魔物は Lv99〜102・主は Lv103.5）
// 第80回 C: 45 → 50（第8章クリア〈c8_solitus〉の パーティーは Lv94 くらい。Lv50 の 洞窟の 魔物は Lv109〜112・主は Lv113.5）。
//   Lv46 から 上の 地図は 第8章クリアの あとだけ 手に入る（tmLvCap。それまでは 45 で 止まる。拾う 地図・主の あとの 地図 どちらも）
export const TM_LV_MAX = 50;
export const TM_LV_STORY_CAP = 45;
export const TM_LV_OPEN_FLAG = 'c8_solitus';
// その キャラが 今 手に入れられる 地図の いちばん 高い レベル（冒険のしおりの 分母も これ）
export const tmLvCap = (c) => (c?.flags?.[TM_LV_OPEN_FLAG] ? TM_LV_MAX : TM_LV_STORY_CAP);
// 第65回 C: 地図 Lv26 から、第5章〜第7章 第1幕の 魔物も 出る（TM_THEMES の deep。Lv25 までの 洞窟は 前と おなじ）
export const TM_DEEP_FROM = 26;
// 第68回 C: 地図 Lv36 から、洞窟の 魔物は 第7章（第1幕・第2幕）の 魔物だけ（TM_THEMES の c7）
export const TM_C7_FROM = 36;
// 第74回 C: 地図 Lv41 から、洞窟の 魔物は 第8章の 魔物（と 第7章 第3幕などの 魔物）だけ（TM_THEMES の c8）
export const TM_C8_FROM = 41;
// 第80回 C: 地図 Lv46 から、洞窟の 魔物は 第8章 第2幕・第3幕の 魔物（と 少しの 第8章 第1幕などの 魔物）だけ（TM_THEMES の end8）
export const TM_END8_FROM = 46;
export const TM_BOSS_LV = 10; // 主の データの レベル（monsters-tm.js）

// 洞窟の しゅるい（第117回: 10テーマ。中みは data/tm-themes.js）
//   前の 3つ（earth・ice・lava）は キーを そのまま（lava が 炎）。新しい 7つ: bolt・water・wind・dark・forest・light・machine
export const TM_THEMES = TM_THEME_DEFS;
export const THEME_KEYS = Object.keys(TM_THEMES);

// 第117回: 魔物が 洞窟に 出はじめる 地図の レベル（物語の ネタバレを ふせぐ。地図 Lv46 から 上は 第8章クリアの あと〈tmLvCap〉）
//   第7章 第3幕・第8章 第1幕の 魔物は Lv41 から、第8章 第2幕〜第4幕の 魔物は Lv46 から。ほかは いつでも（レベルの 近さで えらぶ）
const MON_FROM = new Map([
  ...[...C7I_MINIONS, ...C8A_MINIONS].map((sp) => [sp, TM_C8_FROM]),
  ...[...C8B_MINIONS, ...C8C_MINIONS, ...C8R_MINIONS].map((sp) => [sp, TM_END8_FROM]),
]);
export const tmMonFrom = (sp) => MON_FROM.get(sp) ?? 1;

// ほる 場所の ある マップ（ID の 1文字）。第142回 T: 地方の 表は data/treasure-regions.js
export const SPOT_MAPS = Object.fromEntries(TM_REGIONS.map((r) => [r.code, r.map]));
const SPOT_CODE = Object.fromEntries(TM_REGIONS.map((r) => [r.map, r.code]));

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const seed36 = (seed) => (seed >>> 0).toString(36);

// ───────────── ID ─────────────
export function caveKey(tm) {
  return `tm_${seed36(tm.seed)}_${tm.lv}_${SPOT_CODE[tm.map] || 'o'}${tm.x}x${tm.y}`;
}
export function floorMapId(tm, floor) {
  return `${caveKey(tm)}_${floor}`;
}
const FLOOR_ID = /^tm_([0-9a-z]{1,7})_(\d{1,2})_([a-z])(\d{1,3})x(\d{1,3})_(\d{1,2})$/;
export function isTreasureMapId(id) {
  return typeof id === 'string' && id.startsWith('tm_');
}
// 'tm_…' → { seed, lv, spot: { map, x, y }, floor }（形が ちがえば null）
export function parseFloorId(id) {
  const m = typeof id === 'string' ? FLOOR_ID.exec(id) : null;
  if (!m) return null;
  const seed = parseInt(m[1], 36);
  const lv = Number(m[2]);
  const floor = Number(m[6]);
  if (!SPOT_MAPS[m[3]]) return null;
  if (!Number.isFinite(seed) || seed < 0 || seed > 0x7fffffff || lv < 1 || lv > TM_LV_MAX || floor < 1) return null;
  return { seed, lv, spot: { map: SPOT_MAPS[m[3]], x: Number(m[4]), y: Number(m[5]) }, floor };
}
// フラグ・宝箱の なまえ（地図を 捨てた ときに まとめて 消せる ように seed を 入れる）
export const clearedFlag = (seed) => `tmc_${seed36(seed)}`;
export const foundFlag = (seed) => `tmf_${seed36(seed)}`;
export const chestPrefix = (seed) => `tm_${seed36(seed)}_`;

// ───────────── 洞窟の なかみ（seed と レベルで きまる）─────────────
// 金の 地図・謎の 地図・階の 数の おまけ・かくし部屋（seed だけで きまる。レベルが かわっても おなじ）
export function tmFlagsOf(seed) {
  const r = makeRng(((seed | 0) ^ 0x3c6ef372) >>> 0);
  return { gold: r.chance(TM_GOLD_RATE), mystery: r.chance(TM_MYSTERY_RATE), extra: r.chance(0.3), hidden: r.chance(0.5), hiddenAt: r.next() };
}
// 階の 数（第117回: レベルで 2〜5階。金の 地図は ＋1階）
export function tmFloorsOf(lv, extra = false) {
  return clamp(2 + Math.floor((lv - 1) / 12) + (extra ? 1 : 0), 2, 5);
}
export function caveInfo(seed, lv) {
  const r = makeRng((seed ^ 0x5bd1e995) >>> 0);
  const theme = THEME_KEYS[Math.floor(r.next() * THEME_KEYS.length)];
  const th = TM_THEMES[theme];
  const name = r.pick(th.names);
  // 前の 名前の ことば（宝箱の レア装備の なかま。data/rare-loot.js の tmGroupOf）
  const word = th.words ? r.pick(th.words) : th.label;
  const f = tmFlagsOf(seed);
  const floors = tmFloorsOf(lv, f.extra) + (f.gold ? 1 : 0);
  const boss = f.gold ? th.gold : r.pick(th.bosses);
  // かくし部屋の 宝箱が ある 階（0 … ない。主の 階は のぞく）
  const hiddenFloor = f.hidden ? 1 + Math.floor(f.hiddenAt * (floors - 1)) : 0;
  const mapName = f.mystery ? (f.gold ? '謎の金の地図' : '謎の地図') : f.gold ? `${name}の金の地図` : `${name}の地図`;
  return { seed, lv, theme, word, name, floors, boss, gold: f.gold, mystery: f.mystery, hiddenFloor, caveName: name, mapName };
}

// 地図の なまえ（「灼熱の溶岩洞の地図 Lv3」「謎の地図 Lv5」）。謎の 地図は 洞窟に 入ると（known）名前が 分かる
export function tmMapName(tm) {
  const cave = caveInfo(tm.seed, tm.lv);
  if (cave.mystery && tm.known) return cave.gold ? `${cave.name}の金の地図` : `${cave.name}の地図`;
  return cave.mapName;
}
export function tmTitle(tm) {
  return `${tmMapName(tm)} Lv${tm.lv}`;
}
// 一覧に 出す テーマ（謎の 地図で まだ 入って いない ときは「？」）
export function tmThemeLabel(tm) {
  const cave = caveInfo(tm.seed, tm.lv);
  return cave.mystery && !tm.known ? '？' : TM_THEMES[cave.theme].label;
}

// 第40回: 洞窟の ふつうの 魔物は、その レベルの ふつうの 魔物より 少し 手ごわく（もとの 魔物は 技が 少ないので。HP・攻撃・魔力に かける）
export const TM_CAVE_POW = 1.15;
// 第65回 C: 地図 Lv26 からの 魔物（deep）は もとから 技が 多いので、少しだけ ひかえめ（0.95。ほうしゅうは へらさない）
//   第68回 C: Lv36 からの 第7章の 魔物（c7）も おなじ 0.95（node tools/sim-tm.mjs 60 36,38,40 で 9わり 以上・HP残 7わり）
//   めやす（tools/sim-tm.mjs）: 魔物の レベル＋3 の 4人（店の 装備）で 勝率 9わり 以上・HP残 7わり くらい（Lv26 95%・30 94%・35 94%）
export const TM_DEEP_POW = 0.95;
// 第80回 C: Lv46 からの 第8章 第2幕・第3幕の 魔物（end8）は 技が もっと 多いので 0.9（node tools/sim-tm.mjs 100 46,…,50。0.95 では 84〜88%・HP残 6わり）
export const TM_END8_POW = 0.9;
export const tmCavePow = (lv) => (lv >= TM_END8_FROM ? TM_END8_POW : lv >= TM_DEEP_FROM ? TM_DEEP_POW : TM_CAVE_POW);
// 魔物の 強さ（レベル）。深い 階ほど すこし 強い
export function enemyLvOf(lv, floor = 1) {
  return 9 + lv * 2 + (floor - 1) * 0.6;
}
// 主の 強さ（いちばん 下の 階の 魔物より すこし 上）
// 第117回: 階の 数が 2〜5階に なったので、主の レベルは 前の いちばん 深い 洞窟（TM_BOSS_POW を 決めた 時の 階の 数。tmRefFloors）で きめる。
//   金の 地図の 主は ＋TM_GOLD_LV
export const tmRefFloors = (lv) => Math.min(6, 2 + Math.floor((lv - 1) / 2) + 1);
export function bossLvOf(seed, lv) {
  return enemyLvOf(lv, tmRefFloors(lv)) + 1.5 + (tmFlagsOf(seed).gold ? TM_GOLD_LV : 0);
}
// 主の 強さの 倍率（scaleEnemy の pow。HP・攻撃・魔力に かけ、守りは その 平方根）
// 第40回: 主も その レベルの 魔物の めやす（data/tm-curve.js）で 強くする ように した ので、倍率を 合わせ直した。
//   めやす（tools/sim-boss.mjs の tm）: 主の レベル＋3 の 主人公（その ころの 店の 装備・職業Lv10・完全オート）で 勝率 7〜9わり（地図Lv4 88%・8 81%・12 85%・16 72%・20 86%・25 86%。12回ずつ）。
//   地図 Lv の 間は まっすぐ つなぐ。TM_BOSS_ADJ … 主ごとの ちがいを ならす（ゴーレムは 手下を よぶので ひかえめ・へびと パンサーは 軽いので 多め）
//   （第32回の 「地図 Lv8 から +30〜105%」 と tmPow は、前の 強くしかた〈(L+6)/(L0+6)〉の ための もの。もう 使わない）
//   第65回 C: 地図 Lv26〜35（主は Lv65〜84）を 足した。おなじ めやすで 30回ずつ（node tools/sim-boss.mjs 30 tm 26,28,30,32,35）:
//     地図Lv26 88%・28 86%・30 87%・32 84%・35 82%（第65回の 今の しくみでは Lv25 の 0.66 は 97%。Lv25 までは かえない）。
//     倍率の 0.03 の ちがいで 勝率が 1わり 以上 かわる（0.70 で 9わり半・0.76 で 5〜7わり）ので、Lv26 から 少し 上げて 0.74（Lv35 は 0.73）に
//   第68回 C: 地図 Lv36〜40（主は Lv85.5〜93.5）を 足した。0.73 の ままだと Lv40 が 74%（竜ガルドラ 55%）なので Lv40 を 0.71 に
//     （node tools/sim-boss.mjs 30 tm 35,36,37,38,39,40。0.70 で 91%・0.71 で 85%）
//   第74回 C: 地図 Lv41〜45（主は Lv95.5〜103.5）を 足した。あわせて Lv33〜40 も 合わせ直した
//     （第7章 第3幕・第8章 第1幕の 強い 魔物が ふえて めやす〈tm-curve.js〉が 上がり、0.73・0.71 の ままでは Lv33 43%・Lv38 63%・Lv40 44% に なっていた。
//      これからは めやすを Lv83 まで〈CURVE_LV_MAX〉で 止めたので、新しい 幕の 魔物で ずれない）。
//     node tools/sim-boss.mjs 30 tm 33,35,38,40,42,45: 倍率 0.65 で 87〜98%・0.68 で 39〜98%・0.70 で 16〜92%（高い レベルほど きびしく かわる）→ 下の 数
//   第80回 C: 地図 Lv46〜50（主は Lv105.5〜113.5）を 足した。node tools/sim-boss.mjs 30 tm 45,…,50 で 86〜91%
//     （Lv50: 0.60 で 93%・0.61 で 86%・0.62 で 71%。1つ ちがうだけで 大きく かわる）
export const TM_BOSS_POW = [[1, 1.35], [4, 1.35], [8, 1.19], [12, 0.97], [16, 0.86], [20, 0.77], [25, 0.66], [26, 0.74], [30, 0.74], [33, 0.70], [35, 0.70], [38, 0.70], [40, 0.68], [42, 0.67], [45, 0.65], [46, 0.64], [48, 0.62], [50, 0.61]];
export const TM_BOSS_ADJ = { tm_golem: 0.85, tm_dragon: 0.9, tm_king: 0.97, tm_knight: 0.97, tm_serpent: 1.06, tm_panther: 1.06 };
// 第117回: 新しい 34しゅの 主（monsters-tm2.js）の ならし（node tools/sim-tm-adj.mjs 10。地図 Lv8・20・36・46 の 平均）
//   ふつうの 主 … 勝率 8わり半 くらい（前の 6しゅの 平均 89%）／金の 地図の 主 … 金の 地図の 強さ（TM_GOLD_POW・TM_GOLD_LV）で 7わり くらい
Object.assign(TM_BOSS_ADJ, {
  tm_lava_genie: 1.06, tm_hellhound: 1.07, tm_sun_bird: 0.89, tm_yeti_king: 1.07, tm_frost_drake: 1.11, tm_ice_queen: 1.04,
  tm_rock_titan: 0.96, tm_grand_worm: 1.01, tm_gold_statue: 0.86, tm_thunder_tiger: 0.96, tm_thunder_cloud: 1.2, tm_thunder_wyvern: 0.96,
  tm_thunder_knight: 0.89, tm_deep_dragon: 0.99, tm_crab_king: 0.99, tm_sea_queen: 0.93, tm_storm_roc: 0.99, tm_gale_weasel: 1.06,
  tm_sky_serpent: 1, tm_wind_king: 0.91, tm_lich: 1.13, tm_bone_lord: 0.87, tm_old_treant: 0.96, tm_poison_flower: 0.99,
  tm_moss_stag: 1.03, tm_forest_king: 0.89, tm_light_knight: 0.99, tm_star_ram: 1, tm_heaven_eye: 1.06, tm_holy_dragon: 0.82,
  tm_killer_x: 0.96, tm_gear_golem: 1, tm_clock_captain: 1.07, tm_gold_gear: 0.86,
});
export const TM_POW_FROM = 8;
export function tmBossPow(lv, species) {
  const t = TM_BOSS_POW;
  const L = clamp(lv, t[0][0], t[t.length - 1][0]);
  let base = t[t.length - 1][1];
  for (let i = 0; i + 1 < t.length; i++) {
    const [a, pa] = t[i], [b, pb] = t[i + 1];
    if (L >= a && L <= b) { base = pa + (pb - pa) * ((L - a) / (b - a)); break; }
  }
  return Math.round(base * (TM_BOSS_ADJ[species] ?? 1) * 100) / 100;
}
// 第117回: その 洞窟の 主の 倍率（金の 地図は TM_GOLD_POW を かける）
export function tmBossPowOf(seed, lv, species) {
  const p = tmBossPow(lv, species);
  return tmFlagsOf(seed).gold ? Math.round(p * TM_GOLD_POW * 100) / 100 : p;
}

// ───────────── 出てくる 魔物 ─────────────
// 第117回: 出現表の 名前は 地図の レベルと テーマ（tm<レベル>_<テーマ>。前は テーマの 1文字だったが lava と light が かさなる）
export function encounterZone(lv, theme) {
  return `tm${lv}_${theme}`;
}

// 第117回: 出てくる 魔物（テーマの mons から、地図の レベルに 近い 物を 6しゅまで）
//   ・その 洞窟の 魔物の レベル L（enemyLvOf の 1階）より 12 下〜2 上の 魔物。近い じゅん
//   ・3しゅに たりない 時は となりの テーマ（mates）から 足す。それでも 4しゅに たりない 時は レベルが いちばん 近い 魔物
//   ・物語の ネタバレを ふせぐ（tmMonFrom。第7章 第3幕から 後の 魔物は 地図 Lv41・Lv46 から）
//   ・前の しくみ（Lv26・36・41・46 で かわる 魔物の 表）の かわり。洞窟の 強さ（tmCavePow・curve）は 前と おなじ
export const TM_NEAR_BELOW = 12;
export const TM_NEAR_ABOVE = 2;
export function tmPoolOf(lv, theme) {
  const th = TM_THEMES[theme];
  if (!th) return [];
  const L = enemyLvOf(lv, 1);
  const ok = (sp) => !!MONSTERS[sp] && lv >= tmMonFrom(sp);
  const near = (sp) => MONSTERS[sp].lv <= L + TM_NEAR_ABOVE && MONSTERS[sp].lv >= L - TM_NEAR_BELOW;
  const dist = (sp) => Math.abs(MONSTERS[sp].lv - L);
  const own = th.mons.filter(ok);
  const pick = own.filter(near);
  if (pick.length < 3) {
    for (const k of th.mates || []) for (const sp of (TM_THEMES[k]?.mons || []).filter(ok).filter(near)) if (!pick.includes(sp)) pick.push(sp);
  }
  if (pick.length < 4) {
    // テーマの 魔物 ＋ となりの テーマの 魔物から、レベルが 近い じゅん（となりの テーマの 魔物は レベル 8 ぶん 遠い と みる）
    const mates = (th.mates || []).flatMap((k) => (TM_THEMES[k]?.mons || []).filter(ok));
    const score = (sp) => dist(sp) + (own.includes(sp) ? 0 : 8);
    const rest = [...new Set([...own, ...mates])].filter((sp) => !pick.includes(sp))
      .sort((a, b) => score(a) - score(b) || MONSTERS[a].lv - MONSTERS[b].lv);
    pick.push(...rest.slice(0, 4 - pick.length));
  }
  return pick.sort((a, b) => dist(a) - dist(b) || MONSTERS[b].lv - MONSTERS[a].lv).slice(0, 6).sort((a, b) => MONSTERS[a].lv - MONSTERS[b].lv || (a < b ? -1 : 1));
}

// 第117回: めずらしい 魔物（まれに 出る。経験値が 多い ゴールドの 色ちがい〈data/variants.js〉。出現表の 重み）
export const TM_RARE_W = 0.6;
export const tmRareOf = (pick) => (pick.length ? registerVariant(pick[pick.length - 1], 'gold') : null);

// 地図の レベルと 洞窟の しゅるいで きまる 魔物の くみあわせ（ENCOUNTER_TABLES に 入れる）
export function ensureEncounterTable(lv, theme) {
  const zone = encounterZone(lv, theme);
  if (ENCOUNTER_TABLES[zone]) return zone;
  const pick = tmPoolOf(lv, theme);
  const max = (sp) => (MONSTERS[sp].size === 'l' ? 2 : 3);
  const table = pick.map((sp) => ({ w: 3, group: [[sp, 1, max(sp)]] }));
  for (let i = 0; i + 1 < pick.length; i += 2) table.push({ w: 2, group: [[pick[i + 1], 1, 2], [pick[i], 1, 1]] });
  const rare = tmRareOf(pick);
  if (rare) table.push({ w: TM_RARE_W, group: [[rare, 1, 1]], rare: true });
  ENCOUNTER_TABLES[zone] = table;
  ZONE_BG[zone] = TM_THEMES[theme].bg;
  return zone;
}

// 魔物を 地図の レベルに あわせて 強くする（たたかいの はじめに 1体ずつ）
// pow … さらに かける 倍率（ひみつのダンジョンの 深い 階。data/secret.js の sdPower）。HP・攻撃・守り・魔力に かける
//   1より 小さい 時は 弱く する（ひみつのダンジョンの 番人の 一部。data/secret-guard.js）。ほうしゅうは へらさない
// curve … 第40回: 宝の洞窟。その レベルの ふつうの 魔物と おなじ くらいの 強さに する（data/tm-curve.js）。
//   HP・攻撃・守り・魔力・素早さを、それぞれ めやすの わりあいで 上げる（もとの 魔物の 得意・苦手は のこる）。
//   ほうしゅうも その レベルの ふつうの 魔物と おなじ くらい（rewardExpK・rewardGoldK）
export function scaleEnemy(m, L, pow = 1, { curve = false } = {}) {
  const L0 = m.lv || 1;
  if (Number.isFinite(pow) && pow > 0 && pow !== 1) powerUp(m, pow);
  if (!Number.isFinite(L) || Math.abs(L - L0) < 0.01) {
    if (m.powK) m.rewardK = m.powK;
    return m;
  }
  if (curve) return curveScale(m, L0, L);
  const k = (L + 6) / (L0 + 6);
  const hk = Math.pow(k, m.boss ? 1.3 : 1.15);
  m.maxHp = m.hp = Math.max(1, Math.round(m.maxHp * hk));
  m.maxMp = m.mp = Math.round(m.maxMp * k);
  m.atk = Math.round(m.atk * k);
  m.dfn = Math.round(m.dfn * k);
  m.mag = Math.round(m.mag * k);
  m.healPow = Math.round(m.healPow * k);
  m.agi = Math.round(m.agi * Math.sqrt(k));
  m.lv = Math.round(L);
  m.rewardK = k * (m.powK || 1);
  return m;
}

function curveScale(m, L0, L) {
  const K = (key) => curveK(key, L0, L);
  const kHp = K('hp'), kStr = K('str'), kMag = K('mag');
  m.maxHp = m.hp = Math.max(1, Math.round(m.maxHp * kHp));
  m.maxMp = m.mp = Math.round(m.maxMp * Math.max(kStr, kMag));
  m.atk = Math.round(m.atk * kStr);
  m.dfn = Math.round(m.dfn * K('def'));
  m.mag = Math.round(m.mag * kMag);
  m.healPow = Math.round(m.healPow * kMag);
  m.agi = Math.round(m.agi * K('agi'));
  m.lv = Math.round(L);
  const pk = m.powK || 1;
  m.rewardK = kStr * pk;
  m.rewardExpK = K('exp') * pk;
  m.rewardGoldK = K('gold') * pk;
  return m;
}

function powerUp(m, pow) {
  const up = (v) => Math.round((v || 0) * pow);
  m.maxHp = m.hp = Math.max(1, up(m.maxHp));
  m.atk = up(m.atk);
  m.dfn = Math.round((m.dfn || 0) * Math.sqrt(pow));
  m.mag = up(m.mag);
  m.healPow = up(m.healPow);
  m.powK = Math.sqrt(Math.max(1, pow));
}

// 強くした 魔物の ぶん ふえる 経験値・ゴールド
export function scaledRewardBonus(battle) {
  let exp = 0, gold = 0;
  for (const c of battle.combatants) {
    if (c.side !== 'enemy' || c.alive || c.fled || !(c.rewardK || c.rewardExpK)) continue;
    const m = MONSTERS[c.species];
    if (!m) continue;
    exp += Math.round((m.exp || 0) * ((c.rewardExpK ?? Math.pow(c.rewardK, 1.2)) - 1));
    gold += Math.round((m.gold || 0) * ((c.rewardGoldK ?? c.rewardK) - 1));
  }
  return { exp, gold };
}

// ───────────── 宝箱の なかみ ─────────────
// 第31回: 地図の 名前（大地・氷・炎 …）に ちなんだ レア装備（data/rare-loot.js）。地図の レベルが 高いほど ランクと レア度が 上がる
//   ふつうの 宝箱 … レア装備 6〜13%（★2〜★4）・店の 装備 15% ほか / 主の 宝箱（bossA）… 75% レア装備（★3・★4 が 出やすい）、こうふくの靴が まれに
// 店の 装備の ランク（地図 Lv1〜3 は 3・Lv12〜25 で 7・第65回: Lv26 から 9）
export function equipRankOf(lv) {
  return clamp(tmGearRank(lv) - 1, 3, 9);
}
let equipCache = null;
function equipPools() {
  if (equipCache) return equipCache;
  const all = Object.entries(ITEMS).filter(([, it]) => SLOTS.includes(it.type) && !it.unique && it.rank && !it.base);
  equipCache = {
    shop: (rank) => all.filter(([, it]) => !it.star && !it.rarity && it.price > 0 && it.rank >= rank - 1 && it.rank <= rank).map(([id]) => id),
  };
  return equipCache;
}

const CONSUMABLES = [
  ['herb', 4, 1, 3], ['moonherb', 3, 1, 99], ['antidote', 1, 1, 2], ['magic_water', 3, 1, 99], ['holy_water', 1, 1, 99],
  ['return_wing', 2, 1, 99], ['revive_flower', 1, 1, 99], ['smoke_ball', 1, 1, 99],
];
// 第50回: 種（強さを 上げる 道具）は 宝の洞窟から 出ない。かわりに めずらしい 回復の 道具（店に ない）
const TM_GOODIES = ['elf_drink', 'revive_flower'];
// （かわらずのいしは 装備なので 宝箱には 入れない。カジノ・メダル王）
// 第53回 D: 色の石（配合で 色ちがいの 子）も まれに
const TM_STONES = ['fire_stone', 'water_stone', 'thunder_stone', 'moon_stone', 'color_stone'];

// rng … 宝箱ごとに きまった 乱数（洞窟の seed から）/ kind: 'normal' | 'bossA' | 'bossB'
// cave … { theme, word }（caveInfo。宝箱の レア装備を 地図の 名前に ちなませる）
// 第65回: 主の 宝箱に 限界の石が 入る 地図の レベル
export const TM_LIMIT_LV = 30;
// 第88回 G4班: 地図 Lv26 から、レア装備で ない 中みが まれに 作品の 名品（★4）に かわる（data/gacha-r88.js の r88TmLoot）
// 第117回 T班: 主の 宝箱（bossA）の ごほうびの 表（tmBossRewards）・かくし部屋の 宝箱（hidden）
//   cave … caveInfo の 形（theme・gold・mystery）。前の 形（{ theme, word }）でも よい
export function chestLoot(rng, lv, kind = 'normal', cave = null) {
  if (kind === 'hidden') return hiddenLoot(rng, lv, cave);
  if (kind === 'bossA' && cave && TM_THEMES[cave.theme]?.mat) {
    const k = rng.weighted(tmBossRewards(lv, cave)).k;
    if (k === 'mat') return { item: TM_THEMES[cave.theme].mat, n: tmMatCount(lv, cave) };
    if (k === 'star5') {
      const id = pickTmStar5(rng, lv, cave);
      // 第117回 G2班: ★5 の 口は 開けた 時に 開けた 人の 職業の ★5 の 武器に かえる（job5。world.js の openChest・shared/job5-loot.js の job5ChestItem）。
      //   item は 前の まま（職業の ★5 が 出ない 時の 中み）
      if (id) return { item: id, job5: { theme: cave.theme, lv, gold: !!cave.gold } };
    }
  }
  return r88TmLoot(rng, lv, kind, chestLootBase(rng, lv, kind, gearCave(cave)));
}

// 主の 宝箱の ごほうびの 表（重み）。mat … テーマの 素材 / star5 … ★5 の 武器 / gear … 前の 中み（レア装備・限界の石・素材）
//   ・ふつうの 地図: 素材 45・★5 5（地図 Lv26 から）・前の 中み 50
//   ・金の 地図: 素材 40・★5 30（Lv26 から）・前の 中み 30 … いちばん よい
//   ・謎の 地図: 素材 45・★5 10（Lv26 から）・前の 中み 45 … 少し よい
//   ★5 は 今 ある 宝の洞窟の ★5（data/tm-themes.js の star5）。G班が あとで 職業の ★5 の 武器に かえる（この 表の 口は そのまま）
export const TM_STAR5_FROM = 26;
export function tmBossRewards(lv, cave = {}) {
  const s5 = lv >= TM_STAR5_FROM;
  if (cave.gold) return [{ k: 'mat', w: 40 }, { k: 'star5', w: s5 ? 30 : 0 }, { k: 'gear', w: 30 }].filter((x) => x.w > 0);
  if (cave.mystery) return [{ k: 'mat', w: 45 }, { k: 'star5', w: s5 ? 10 : 0 }, { k: 'gear', w: 45 }].filter((x) => x.w > 0);
  return [{ k: 'mat', w: 45 }, { k: 'star5', w: s5 ? 5 : 0 }, { k: 'gear', w: 50 }].filter((x) => x.w > 0);
}
// 素材の 数（Lv26 から ＋1・金の 地図 ＋2・謎の 地図 ＋1）
export const tmMatCount = (lv, cave = {}) => 1 + (lv >= TM_STAR5_FROM ? 1 : 0) + (cave.gold ? 2 : cave.mystery ? 1 : 0);
// テーマに 合う ★5 の 武器（地図の だんより 上の 物は 出さない。なければ いちばん 下の だんの 物）
export function pickTmStar5(rng, lv, cave) {
  const list = (TM_THEMES[cave?.theme]?.star5 || []).filter((id) => ITEMS[id]);
  if (!list.length) return null;
  const step = tmGearStepOf(lv) + (cave.gold ? 1 : 0);
  const ok = list.filter((id) => (ITEMS[id].tmStep ?? ITEMS[id].rank ?? 0) <= step);
  if (ok.length) return rng.pick(ok);
  const low = Math.min(...list.map((id) => ITEMS[id].tmStep ?? ITEMS[id].rank ?? 0));
  return rng.pick(list.filter((id) => (ITEMS[id].tmStep ?? ITEMS[id].rank ?? 0) === low));
}
const tmGearStepOf = (lv) => (lv >= 46 ? 15 : lv >= 41 ? 14 : lv >= 36 ? 13 : lv >= 33 ? 12 : lv >= 30 ? 11 : lv >= 26 ? 10 : 9);
// 前の 宝箱の レア装備の なかま（新しい テーマは 近い 前の テーマ。data/rare-loot.js の pickTmGear）
function gearCave(cave) {
  if (!cave) return null;
  const th = TM_THEMES[cave.theme];
  return th?.gearTheme ? { theme: th.gearTheme, word: th.gearTheme === cave.theme ? cave.word : undefined } : cave;
}
// かくし部屋の 宝箱（ときどき。めずらしい 回復の 道具・テーマの 素材・色の石・たくさんの ゴールド）
function hiddenLoot(rng, lv, cave) {
  const r = rng.next();
  const mat = TM_THEMES[cave?.theme]?.mat;
  if (r < 0.3 && mat) return { item: mat, n: 1 };
  if (r < 0.55) return { item: 'elf_drink', n: 1 };
  if (r < 0.7 && lv >= 3) return { item: rng.pick(TM_STONES) };
  return { gold: Math.round((300 + lv * 160) * rng.float(0.9, 1.3) * REWARD_GOLD_RATE / 10) * 10 };
}
function chestLootBase(rng, lv, kind = 'normal', cave = null) {
  const pools = equipPools();
  const rank = equipRankOf(lv);
  const rare = () => {
    const shoes = luckyShoesRate(lv, kind);
    if (shoes > 0 && rng.chance(shoes)) return { item: LUCKY_SHOES };
    const id = pickTmGear(rng, lv, cave, kind);
    return id ? { item: id } : { item: 'revive_flower' };
  };
  const equip = () => {
    const list = pools.shop(rank);
    return list.length ? { item: rng.pick(list) } : { gold: 100 };
  };
  // 第64回 ⑥d: 装備が 手に入りすぎるので へらして、そのぶん きたえる 素材（data/forge.js・data/salvage.js で 使う）
  const mat = () => {
    const pool = lv >= 5 ? [['star_shard', 1], ['silver_shard', 2]] : lv >= 3 ? [['silver_shard', 1], ['star_shard', 1], ['iron_shard', 3]] : [['iron_shard', 2], ['beast_fang', 2], ['magic_powder', 2]];
    const [item, n] = rng.pick(pool);
    return { item, n };
  };
  // 第65回: 地図 Lv30 から、主の 宝箱の 素材の かわりに 限界の石が 出る ことが ある（data/forge.js の 限界とっぱ）
  const stone = () => (lv >= TM_LIMIT_LV && rng.chance(0.6) ? { item: 'limit_stone', n: 1 } : mat());
  if (kind === 'bossA') return rng.chance(0.5) ? rare() : stone();
  if (kind === 'bossB') {
    const r = rng.next();
    if (r < 0.45) return { gold: Math.round((400 + lv * 220) * rng.float(0.9, 1.2) * REWARD_GOLD_RATE / 10) * 10 };
    if (r < 0.75) return lv >= 3 && rng.chance(0.5) ? { item: rng.pick(TM_STONES) } : { item: rng.pick(TM_GOODIES), n: 2 };
    return { item: rng.pick(['revive_flower', 'magic_water']), n: 2 };
  }
  const r = rng.next();
  // 第64回 ⑥d: レア装備 0.06+0.006×Lv → 0.04+0.004×Lv・店の 装備 15% → 5%（のこりの 10% は 素材）
  // 第65回 C: Lv25 より 上は Lv25 の 14% の まま（TM_RARE_LV_CAP）
  const rareP = 0.04 + Math.min(lv, TM_RARE_LV_CAP) * 0.004;
  if (r < rareP) return rare();
  if (r < rareP + 0.05) return equip();
  if (r < rareP + 0.15) return mat();
  // 第44回（ポケモン P1）: ときどき 進化の 石（地図 Lv3 から。data/items-pokemon.js）/ 第50回: 種の かわりに めずらしい 回復の 道具
  if (r < rareP + 0.28) return lv >= 3 && rng.chance(0.15) ? { item: rng.pick(TM_STONES) } : { item: rng.pick(TM_GOODIES) };
  if (r < rareP + 0.57) return { gold: Math.round((50 + lv * 40) * rng.float(0.7, 1.4) * REWARD_GOLD_RATE / 10) * 10 };
  const list = CONSUMABLES.filter(([, , a, b]) => lv >= a && lv <= b).map(([id, w]) => ({ id, w }));
  const id = rng.weighted(list).id;
  return { item: id, n: id === 'herb' ? 3 : 1 };
}

// ───────────── 地図が 手に入る ─────────────
// 戦いの あとで 宝の地図を 拾う 確率（第1章を クリアした あとだけ。world/treasure.js）
// 第117回（家族の 声:「宝の地図の 貴重さを 高めたい。かんたんに 手に 入りすぎる」）:
//   ふつうの 戦い 1/180〜1/100 → 1/500（強い 敵〈自分の レベル − 2 より 上〉は 1/300）・洞窟の 中 1/60 → 1/250。物語の ボスは 前の まま
export const TM_DROP_NORMAL = 1 / 500;
export const TM_DROP_STRONG = 1 / 300;
export const TM_DROP_CAVE = 1 / 250;
export function mapDropRate({ inCave = false, boss = false, fixed = false, maxEnemyLv = 1, playerLv = 1 } = {}) {
  if (fixed) return boss ? 0.5 : 0;
  if (inCave) return TM_DROP_CAVE;
  if (maxEnemyLv >= playerLv - 2) return TM_DROP_STRONG;
  return TM_DROP_NORMAL;
}
// 第117回: 洞窟の 主を たおした 時に 次の 地図を もらえる 確率（金の 地図の 主は いつも）
export const TM_BOSS_NEXT = 0.5;
export const tmBossNextRate = (seed) => (tmFlagsOf(seed).gold ? 1 : TM_BOSS_NEXT);
// 拾った 地図の レベル（戦った 魔物の 強さから）
export function dropMapLevel(rng, enemyLv) {
  const base = Math.round((enemyLv - 8) / 2);
  return clamp(base + (rng.chance(0.3) ? 1 : 0) - (rng.chance(0.2) ? 1 : 0), 1, TM_LV_MAX);
}
// 主を たおした ときに もらえる 地図の レベル（おなじ か 上）
export function nextMapLevel(rng, lv) {
  const r = rng.next();
  return clamp(lv + (r < 0.45 ? 0 : r < 0.9 ? 1 : 2), 1, TM_LV_MAX);
}

// ───────────── セーブ ─────────────
// こわれた・知らない 形の 地図は すてる（何回 よんでも おなじ けっか）
// 第117回: あずかり（c.tmPending）は なくした。前の セーブの あずかりの 地図は 持って いる 地図の うしろに 入れる（なくさない）
export function repairTreasureMaps(c) {
  if (!c || (c.treasureMaps === undefined && c.tmPending === undefined)) return;
  const seen = new Set();
  const fix = (list) => {
    const out = [];
    for (const tm of Array.isArray(list) ? list : []) {
      if (!tm || typeof tm !== 'object') continue;
      const seed = Number(tm.seed);
      if (!Number.isInteger(seed) || seed < 0 || seed > 0x7fffffff || seen.has(seed)) continue;
      if (!SPOT_CODE[tm.map] || !Number.isInteger(tm.x) || !Number.isInteger(tm.y) || tm.x < 0 || tm.y < 0 || tm.x > 999 || tm.y > 999) continue;
      seen.add(seed);
      const rec = { id: seed36(seed), seed, lv: clamp(Math.floor(Number(tm.lv) || 1), 1, TM_LV_MAX), map: tm.map, x: tm.x, y: tm.y, found: !!tm.found, cleared: !!tm.cleared };
      if (tm.known) rec.known = true;
      if (tm.keep) rec.keep = true;
      else if (tm.ask && tm.cleared) rec.ask = true;
      if (tm.moved) rec.moved = true;
      if (Number.isFinite(tm.at)) rec.at = tm.at;
      out.push(rec);
    }
    return out;
  };
  if (c.treasureMaps !== undefined && !Array.isArray(c.treasureMaps)) delete c.treasureMaps;
  const held = c.treasureMaps === undefined ? undefined : fix(c.treasureMaps);
  // 前の あずかりの 地図（まだ ほって いない 新しい 地図として 入れる）
  const pend = fix(c.tmPending).map((t) => ({ ...t, found: false, cleared: false }));
  delete c.tmPending;
  if (held || pend.length) c.treasureMaps = [...(held || []), ...pend].slice(0, TM_MAX);
}

// 家族サーバーと スマホで 地図を 合わせる（merge.js）。両方で ふえた 地図は 両方、どちらかで 捨てた 地図は 捨てる
export function mergeTreasureMaps(b, a, t) {
  const list = (x) => (Array.isArray(x) ? x.filter((e) => e && e.id) : []);
  const B = new Map(list(b).map((e) => [e.id, e]));
  const A = new Map(list(a).map((e) => [e.id, e]));
  const T = new Map(list(t).map((e) => [e.id, e]));
  if (!A.size && !T.size && !B.size) return undefined;
  const out = [];
  for (const [id, e] of [...A, ...T]) {
    if (out.some((x) => x.id === id)) continue;
    if (B.has(id) && (!A.has(id) || !T.has(id))) continue;
    const ea = A.get(id), et = T.get(id);
    const m = { ...(ea || et) };
    // 第142回 T: 場所が ちがう 時（片方だけ 別の 地方へ 移した）は、もう ほった ほう → 移した ほう の 場所に そろえる
    const at = (k) => (ea?.[k] && !et?.[k] ? ea : et?.[k] && !ea?.[k] ? et : null);
    const place = ea && et ? at('found') || at('moved') || ea : m;
    Object.assign(m, { map: place.map, x: place.x, y: place.y });
    if (ea?.moved || et?.moved) m.moved = true;
    delete m.ask;
    if (ea?.keep || et?.keep) m.keep = true;
    else if (ea?.ask || et?.ask) m.ask = true;
    m.found = !!(ea?.found || et?.found);
    m.cleared = !!(ea?.cleared || et?.cleared);
    if (ea?.known || et?.known) m.known = true;
    out.push(JSON.parse(JSON.stringify(m)));
  }
  return out.slice(0, TM_MAX);
}
