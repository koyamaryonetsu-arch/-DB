// お仕事いらい板の たのまれごと 50〜52（第122回 A班。docs/plan-part4.md の 8-2）の 人・しらべる 所
//
// ・第4部 第1章 第3幕「水をためる国」の より道。大ダム・かれ川の 村・水の 都に 人を 足すだけ
// ・だいほんは data/sidequests-work13.js（人の 絵は 今の 絵）
// ・50. ダムの、ポンプ室の見回り（設備屋の 流れ。設備屋 → ryonetsu → 天才しせつ管理者 など）… 王の 話の あと（c12c_king）から
//   51. 少ない水の、村の料理（料理人の 流れ。料理人 → パティシエ → 三ツ星シェフ → 五つ星シェフ など）… 村に 着いた あと（c12c_village）から
//   52. かれ川の村の、具合の悪い人（人を 助ける 流れ。この ゲームに 医者・看護師は ない ので、回復の 呪文の 僧侶 → 賢者・パラディン など）… 村に 着いた あと から
//
// フラグは いらい 1つに 2こだけ（受けた・すんだ。引っこしコードを のばさない）
import { npc } from './npc.js?v=41d75ba4891a';
import { C12C } from './c12c-flags.js?v=41d75ba4891a';
import { C12C_MAP } from './c12c-names.js?v=41d75ba4891a';
import { VILLAGE_POS12C, CAPITAL_POS12C, DAM_POS12C } from './c12c-rows.js?v=41d75ba4891a';

// ───────────── フラグ（セーブに のこるので かえない）─────────────
export const WQ13_OPEN = { patrol: C12C.king, drycook: C12C.village, nurse: C12C.village };
export const WQ13 = {
  patrolStart: 'fq_patrol_start', patrolDone: 'fq_patrol_done', // 50. ダムの ポンプ室の 見回り
  drycookStart: 'fq_drycook_start', drycookDone: 'fq_drycook_done', // 51. 少ない 水の 料理
  nurseStart: 'fq_nurse_start', nurseDone: 'fq_nurse_done', // 52. 具合の わるい 人
};

const V = VILLAGE_POS12C, A = CAPITAL_POS12C, D = DAM_POS12C[0];
// [マップ, id, 名前, 絵, だいほん, x, y, opts, 出る フラグ]
const WORK13_NPCS = [
  // 50. ダム 1階の ポンプ室: 見回り番・都の 水道係（ヒント）
  [C12C_MAP.dam1, 'fq_patrol_host', 'ダムの見回り番ゲン', 'miner', 'fq_patrol_host', D.keeper.x, D.keeper.y, { dir: 'down' }, WQ13_OPEN.patrol],
  [C12C_MAP.capital, 'fq_patrol_v1', '都の水道係パイプ', 'smith', 'fq_patrol_v1', A.plumber.x, A.plumber.y, { dir: 'down' }, WQ13_OPEN.patrol],
  // 51. かれ川の 村: 料理番・古い 料理番（ヒント）
  [C12C_MAP.village, 'fq_drycook_host', '村の料理番ナベコ', 'cook', 'fq_drycook_host', V.cook.x, V.cook.y, { dir: 'down' }, WQ13_OPEN.drycook],
  [C12C_MAP.village, 'fq_drycook_v1', '昔の料理番トメじい', 'oldman', 'fq_drycook_v1', 17, 20, { dir: 'down' }, WQ13_OPEN.drycook],
  // 52. かれ川の 村: 看病する 人・旅の 薬売り（ヒント）
  [C12C_MAP.village, 'fq_nurse_host', '看病するハナ', 'priestess', 'fq_nurse_host', V.nurse.x, V.nurse.y, { dir: 'down' }, WQ13_OPEN.nurse],
  [C12C_MAP.village, 'fq_nurse_v1', '旅の薬売りヤクモ', 'peddler', 'fq_nurse_v1', 11, 14, { dir: 'down' }, WQ13_OPEN.nurse],
];
export const WORK13_NPC_IDS = WORK13_NPCS.map((r) => r[1]);
// 具合の わるい 人（ベッドの 上。52 が すむと 起きる）
export const WQ13_SICK = V.sick;

// maps/c12c.js の attachC12c の あと
export function attachWorkQuests13(maps) {
  for (const [mapId, id, name, sprite, script, x, y, opts, open] of WORK13_NPCS) {
    const m = maps[mapId];
    if (m) m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: { all: [open] } }));
  }
  const vil = maps[C12C_MAP.village];
  if (vil) {
    WQ13_SICK.forEach((p, i) => vil.npcs.push(npc(`fq_nurse_p${i + 1}`, ['ねこんだおじいさん', 'ねこんだ子ども'][i], [p.x, p.y], ['oldman', 'boy'][i], 'fq_nurse_p', { dir: 'down', show: { not: [WQ13.nurseDone] } })));
  }
  return maps;
}
