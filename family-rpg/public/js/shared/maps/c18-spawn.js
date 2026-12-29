// 第6部 第1章 第1〜4幕: 歩く ふだんの 魔物の 数と、出ない 所（maps/index.js から、4つの 幕の 地図が ぜんぶ できた 後に よぶ）※ ネタバレ注意
//   ・ここに 無い 地図（町・部屋・ボスの 階）には 出ない。数は、歩ける 1000マスあたりが c16・c17 の 同じ くらいの 広さの 地図と 同じ（広い 地図 3〜5・中 6・せまい 所 9〜11。船の 山 3階は、休み所と ボスの 甲板なので 2）
//   ・出ない 所（'safe:…'）: 出入り口・着く 所・場面の 立ち位置（POS の 点ぜんぶ）・人の まわり、場面の 線の 上、ボスの 前、しかけの 上（突風・落ちる 荷・かご・破れ目・帆の 面・飛び下りる 所）
//     魔物は 自分の 区画から 出ない（world/monsters.js の canStand）ので、追いかけて 来ても ここへは 入らない
import { ENCOUNTER_TABLES } from '../data/encounters.js';
import { isSolid } from '../tiles.js';
import { C18A_MAP as A, C18A_TABLE } from './c18a-flags.js';
import { C18B_MAP as B, C18B_TABLE } from './c18b-flags.js';
import { C18C_MAP as C, C18C_TABLE } from './c18c-flags.js';
import { DRIFT_POS18A, WRECK_POS18A } from './c18a-rows.js';
import { ROPE_POS18B } from './c18b-rows.js';
import { SAIL_POS18C } from './c18c-rows.js';
import { C18D_MAP as D, C18D_TABLE } from './c18d-flags.js';
import { C19A_MAP as S, C19A_TABLE } from './c19a-flags.js';
import { C19A_POS, C19A_ROWS, PLAY19 } from './c19a-rows.js';
import { C19B_MAP as U, C19B_TABLE } from './c19b-flags.js';
import { C19B_POS, C19B_ROWS } from './c19b-rows.js';
import { NEST_POS18D, NEST_ROWS18D, TRUNK_POS18D, TRUNK_ROWS18D } from './c18d-rows.js';

// [地図, 出現表, 数, 点の 表]
export const SPAWN18 = [
  [A.drift, C18A_TABLE.drift, 10, DRIFT_POS18A], ...[A.w1, A.w2, A.w3, A.w4].map((id, i) => [id, C18A_TABLE.wreck, [6, 6, 2, 6][i], WRECK_POS18A[i]]),
  ...[B.r1, B.r2, B.r3].map((id, i) => [id, C18B_TABLE.rope, [4, 4, 3][i], ROPE_POS18B[i]]),
  ...[C.s1, C.s2, C.s3].map((id, i) => [id, C18C_TABLE.sail, [6, 6, 6][i], SAIL_POS18C[i]]), [C.hold, C18C_TABLE.hold, 5, {}],
  ...[D.n1, D.n2, D.n3].map((id, i) => [id, C18D_TABLE.nest, [5, 6, 4][i], NEST_POS18D[i]]), ...[D.t1, D.t2].map((id, i) => [id, C18D_TABLE.trunk, [5, 3][i], TRUNK_POS18D[i]]),
  ...[S.t1, S.t2, S.t3].map((id, i) => [id, C19A_TABLE.tane, [4, 2, 5][i], C19A_POS[id]]), ...[S.a1, S.a2, S.a3].map((id, i) => [id, C19A_TABLE.ame, [4, 4, 4][i], C19A_POS[id]]), // 第2章 第1幕。根の 海と 船着き場は 出ない。種の 島2 は ほとんどが 花壇の 里なので 2
  ...[U.o1, U.o2, U.o3].map((id, i) => [id, C19B_TABLE.oto, [5, 5, 4][i], C19B_POS[id]]), ...[U.k1, U.k2, U.k3].map((id, i) => [id, C19B_TABLE.kemuri, [4, 3, 4][i], C19B_POS[id]]), // 第2幕
  // うろ（c18d_top）には わざと 出さない: 大鳥の いた 所。人が くらして いて、静かな 場面だけ
];
// びんの 山（c18b_bottle_1〜3）は 歩く 魔物が いない 設計: 眠って いる 魔物（sleepers18）だけで、走って 坂を くずすと 起きる（docs/part6/plan-c18b.md の 2章）。
// 数 0 … 歩く 魔物は 0匹。名前だけ 書いて おくと、図鑑・素材の「出る 所」（item-sources.js）に のる
export const SLEEP_ONLY18 = [B.b1, B.b2, B.b3].map((id) => [id, C18B_TABLE.bottle]);

const FAR = { warp: 5, pos: 4, npc: 4, boss: 7, bossLine: 4, line: 1, trap: 1 }, SMALL = 12; // SMALL … これより せまい 切れはしには 出さない
// 登り口・葉・根の 橋・落ちる 枝の 橋（1つしか 無い 道）の マス。rows の 字で さがす
const cells = (rows, on) => rows.flatMap((r, y) => [...r].flatMap((c, x) => (on.includes(c) ? [{ x, y }] : [])));
const band = (y0, y1) => ({ x: 0, y: y0, w: 64, h: y1 - y0 + 1 });
const REST = {
  [A.w3]: [{ x: 13, y: 21, w: 18, h: 18 }], // 休み所（逆さの 船長室と、そこへ 下りる 道）
  [D.n1]: [band(34, 45), ...cells(NEST_ROWS18D[0], 'wkP')], // 森へ 入った 時の 場面の 部屋
  [D.n2]: cells(NEST_ROWS18D[1], 'wkPn'),
  [D.n3]: [band(0, 32), ...cells(NEST_ROWS18D[2], 'wkP')], // 借り巣の 前と、その 奥の 大きな 巣（静かな 所）
  [D.t1]: [band(0, 9), ...cells(TRUNK_ROWS18D[0], 'lLbK')], // 字の 壁（静かな 所）
  // 第2章: 育つ道・跳ぶ 所・水路の 底（干上がった 道は 1つしか 無い）・ハコベの 花壇の 奥・船の 腹の 下
  ...Object.fromEntries([S.t1, S.t2, S.t3, S.a1, S.a2, S.a3].map((id) => [id, [...cells(C19A_ROWS[id], 'Sabcd+ko'), ...(PLAY19[id].soils || []).flatMap((s) => [s.a, s.b].filter(Boolean).map(([x, y]) => ({ x: x - 1, y: y - 1, w: 3, h: 3 }))), ...(id === S.a2 ? [{ x: 7, y: 34, w: 33, h: 13 }] : [])]])),
  // 第2幕: 印の 石・板・戸・うすい 床と 下の 段・順に ふむ 石・橋の 上（残り足の じゃまを しない）・囲いの 中と 口・ふいごの まわり・高い 道・石段・宿の 中
  ...Object.fromEntries(Object.values(U).map((id) => [id, [...cells(C19B_ROWS[id], 'tlgGabcHuf'), ...cells(C19B_ROWS[id], 'MPGsFr').map(({ x, y }) => ({ x: x - 1, y: y - 1, w: 3, h: 3 })), ...({ [U.o3]: [band(0, 13)], [U.k2]: [{ x: 28, y: 6, w: 16, h: 33 }], [U.k3]: [{ x: 0, y: 0, w: 31, h: 15 }] }[id] || [])]])), // ボスの くぼ地・宿の ある 東の 原（場面の 後ろを 歩かない）
  [D.t2]: [band(0, 19), band(38, 49), ...cells(TRUNK_ROWS18D[1], 'lLbKt')], // 小枝の 場面と 息づまりの 前・ツギの 休み所
};
const points = (v) => (Array.isArray(v) ? v.flatMap(points) : v && typeof v === 'object' ? (typeof v.x === 'number' && typeof v.y === 'number' ? [v] : Object.values(v).flatMap(points)) : []);

// つながって いる マスが SMALL より 少ない 切れはしを、出ない 所に する（1匹だけ はさまって、人の 道を ふさがない ように）
function prune(m, quiet) {
  const seen = new Uint8Array(m.w * m.h), open = (x, y) => x > 0 && y > 0 && x < m.w - 1 && y < m.h - 1 && !quiet[y * m.w + x] && !isSolid(m.tiles[y * m.w + x]);
  for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) {
    if (seen[y * m.w + x] || !open(x, y)) continue; const l = [[x, y]]; seen[y * m.w + x] = 1;
    for (let i = 0; i < l.length; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = l[i][0] + a, q = l[i][1] + b; if (open(p, q) && !seen[q * m.w + p]) { seen[q * m.w + p] = 1; l.push([p, q]); } }
    if (l.length < SMALL) for (const [p, q] of l) quiet[q * m.w + p] = 1;
  }
}
export function attachSpawn18(maps) {
  for (const [id, table] of SLEEP_ONLY18) if (maps[id] && ENCOUNTER_TABLES[table]) maps[id].spawnCounts = { [table]: 0 };
  for (const [id, table, count, P] of SPAWN18) {
    const m = maps[id]; if (!m || !ENCOUNTER_TABLES[table]) continue;
    const quiet = new Uint8Array(m.w * m.h), safe = `safe:${id.slice(0, 4)}`;
    const shut = (q, r) => { for (let y = Math.max(0, q.y - r); y < Math.min(m.h, q.y + (q.h || 1) + r); y++) for (let x = Math.max(0, q.x - r); x < Math.min(m.w, q.x + (q.w || 1) + r); x++) quiet[Math.floor(y) * m.w + Math.floor(x)] = 1; };
    for (const q of m.warps) shut(q, FAR.warp);
    for (const o of Object.values(maps)) for (const q of o.warps || []) if ((q.to?.map ?? q.map) === id) shut({ x: Math.floor(q.to?.x ?? q.tx), y: Math.floor(q.to?.y ?? q.ty) }, FAR.warp);
    for (const [k, v] of Object.entries(P)) for (const q of points(v)) if (!q.w) shut(q, /^boss/.test(k) ? FAR.boss : FAR.pos); else if (k === 'bossTrig') shut(q, FAR.bossLine); // ほかの 広い 四角は 下の 線・しかけで 見る
    for (const q of m.npcs) shut({ x: q.x, y: q.y }, FAR.npc);
    for (const q of m.triggers) if ((q.w || 1) * (q.h || 1) < 60) shut(q, FAR.line); // 広い 面の 台本（はじめて 入った 時の 字・夜）は、線では ない
    for (const k of ['wind18', 'loads18', 'scales18', 'tears18', 'drops18', 'panels18']) for (const q of m[k] || []) shut(q, FAR.trap);
    for (const q of m.panels18 || []) for (const h of q.hop || []) shut(h.to, FAR.pos); // はずんで 着く 高い 所
    for (const q of REST[id] || []) shut(q, 0);
    prune(m, quiet);
    m.zoneAt = (x, y) => (quiet[y * m.w + x] ? safe : table); m.spawnCounts = { [table]: count };
  }
}
