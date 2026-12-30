// 第6部 第2章 第2幕「残った音」の マップを まとめる（maps/index.js の buildMaps で まぜる。第1幕の あと）※ ネタバレ注意（docs/part6/plan-c19b.md・serifu-c19b.txt）
//   根の 海 c19a_sea の 北西の 島 → 音の 島 c19b_oto_1〜3 ／ 北東の 島 → 夕けむりの 島 c19b_kemuri_1〜3（どちらからでも）
//   旗が 閉じて いる 間は、地図そのものを 足さない（根の 海の 舟着きも 無い）。形は c19b-rows.js、床・置き物の 絵は 絵の 係、しかけは world/c19b-play.js
import { base, add, warp, gate, after, tableOr } from './c16-kit.js';
import { T } from '../tiles.js';
import { C19A_MAP } from './c19a-flags.js';
import { C19B, C19B_MAP as M, C19B_TABLE, C19B_TRACKS, PART6_C19B_OPEN } from './c19b-flags.js';
import { C19B_NAME, C19B_MARK as K } from './c19b-names.js';
import { C19B_ROWS, C19B_POS as P, PLAY19B, SEA_POS19B } from './c19b-rows.js';
import { cellsOf19 } from '../c19b-rules.js';
import { decor19b } from './c19b-decor.js';
import { attachPeople19b } from './c19b-people.js';

const t = (k) => T[`C19B_${k}`], SAFE = 'safe:c19b', q = (x, y) => ({ x, y }), leg = (s) => Object.fromEntries(s.split(' ').map((e) => [e[0], t(e.slice(1))]));
const LEG_O = leg('WOCRYS .OSALT pOPATH ROCLIFF ~OWATER kODOCK fOFLOOR wOWALL lOLOW COBOWL oOPROP MOMARK POPLATE GOGATE tOTHIN sOSTEP gOGAP');
const LEG_K = leg('WKWALL .KSOIL pKPATH ~KSEA HKSTAIR uKUP kKDOCK CKASH oKPROP rKRING aKTHIN bKTHIN cKTHIN FKFUIGO fYFLOOR wYWALL qYPROP');
// 音が 帰った 後・けむりが 晴れた 後の 地面（通れる・通れないは 同じ。画面だけで 替える ＝ client/c19a-play.js の skin）
const SWAP = (l) => new Map(l.map((k) => [t(k), t(`${k}2`)])), SWAP_O = SWAP(['OSALT', 'OPATH', 'OCRYS', 'OCLIFF', 'OBOWL']), SWAP_K = SWAP(['KSOIL', 'KPATH', 'KWALL', 'KSEA']);

const look = { c15: false, c18: true, ruraHere: true, kind: 'dungeon', flip18: true, soft18: true, noFlyText: '笛の音は、水の上を、遠くへ行った。' };
const OTO = { leg: LEG_O, table: C19B_TABLE.oto, bgm: C19B_TRACKS.oto, ground: t('OSALT'), outside: 'c19boto', bg2d: '#d8c48c', sky3d: { bg: '#f2ead2', fog: 0xf2ead2 }, air18: { c19boto: 1 }, dayNight19: true, skin19: { flag: K.shizuka, swap: SWAP_O, outside: 'c19botob' } };
const KEMURI = { leg: LEG_K, table: C19B_TABLE.kemuri, bgm: C19B_TRACKS.kemuri, ground: t('KSOIL'), outside: 'c19bkem', bg2d: '#c07840', sky3d: { bg: '#e8a45c', fog: 0xe8a45c }, air18: { c19bkemuri: 1 }, skin19: { flag: K.hare, swap: SWAP_K, outside: 'c19bkemb', day: true } };
const build = (id, name, extra) => { const m = base(id, name, C19B_ROWS[id], extra.leg, SAFE, { ...look, ...extra }); delete m.leg; m.zoneAt = () => tableOr(extra.table, SAFE); delete m.table; return m; };

export function buildC19b() {
  const list = [...[M.o1, M.o2, M.o3].map((id) => build(id, C19B_NAME.o, OTO)), ...[M.k1, M.k2, M.k3].map((id) => build(id, C19B_NAME.k, KEMURI))], by = Object.fromEntries(list.map((m) => [m.id, m]));
  const go = (a, l, b, to, dir, show) => { for (const p of [l].flat()) warp(by[a], p, b, to, dir, show); };
  for (const [id, b] of Object.entries(PLAY19B)) {
    const m = by[id]; m.play19b = b; m.drops18 = b.drops; const many = (x, y, closed, levels) => m.gates.push({ x, y, closed, levels }), g = ([x, y], open, flag) => gate(m, q(x, y), m.tiles[y * m.w + x], open, `@x19b:${flag}`);
    const A = b.ashi; if (A) { // 残り足
      // 戸と 橋だけ。印の 石・板・うすい 床・順に ふむ 石は 通れる・通れないが 変わらないので、絵だけを 画面が 上に 重ねる（client/c19b-play.js の overs。床が 光る たびに 立体の 地面を 作り直さない）
      for (const d of A.doors || []) for (const c of d.cells) g(c, t('OGATEON'), `d:${d.id}`);
      for (const s of A.spans || []) s.cells.forEach((l, i) => l.forEach((c) => g(c, t('OBRIDGE'), `g:${s.id}:${i}`)));
    }
    for (const r of b.rooms || []) { // 囲い
      for (const [x, y] of cellsOf19(r.box)) many(x, y, t('KTHIN'), [[`@x19b:k:${r.id}:0`, t('KCOURT')], [`@x19b:k:${r.id}:2`, t('KTHICK')]]);
      for (const c of r.low) g(c, t('KCOURT'), `k:${r.id}:0`); for (const c of r.high) g(c, t('KTHICK'), `k:${r.id}:2`);
    }
  }
  // ───── 出入り口（海の 上は 舟。着いたら 全員 いっしょ）─────
  for (const [a, b, c] of [[M.o1, M.o2, M.o3], [M.k1, M.k2, M.k3]]) { go(a, P[a].north, b, P[b].arrive, 'up'); go(b, P[b].south, a, P[a].back, 'down'); go(b, P[b].north, c, P[c].arrive, 'up'); go(c, P[c].south, b, P[b].back, 'down'); }
  go(M.o1, P[M.o1].south, C19A_MAP.sea, SEA_POS19B.otoBack, 'down'); go(M.k1, P[M.k1].south, C19A_MAP.sea, SEA_POS19B.kemuriBack, 'down');
  go(M.k2, P[M.k2].door, M.k2, P[M.k2].inn, 'up'); go(M.k2, P[M.k2].exit, M.k2, P[M.k2].out, 'down'); // 宿の 戸（同じ 地図の 中）
  return list;
}
export function attachC19b(maps, open = PART6_C19B_OPEN) {
  const sea = maps[C19A_MAP.sea]; if (!open || !sea) return; // 第1幕が 無ければ 足さない
  add(maps, buildC19b()); decor19b(maps); // 置き物と 地面の 絵（絵の 係）
  for (const id of [M.o1, M.o2, M.o3]) maps[id].prints = maps[id].prints.filter((p) => p.art !== 'rin19b'); // 印の 石の 輪は、残りの 数で 変わるので 画面が 毎回 描く（client/c19b-play.js の RIN）
  maps[M.k2].air18 = { ...maps[M.k2].air18, c19byado: [[41, 41.4]] }; // 宿の 中の なべの 湯気
  maps[M.k2].room19 = { x: 30, y: 40, w: 16, h: 10, tile: T.VOID, look: { outside: 'c19byado', bg2d: '#1a130d', sky3d: { bg: '#1a130d', fog: 0x1a130d } } }; // 宿の 中に いる 間は、外の えんとつと けむりを 出さない（client/c19a-play.js の roomSkin）
  // 根の 海: 北の 二つの 島の 舟着きと、もやを 抜けられる 筋（1 の 場面の 後）
  for (const [l, id] of [[SEA_POS19B.oto, M.o1], [SEA_POS19B.kemuri, M.k1]]) for (const p of l) { for (const y of [p.y - 1, p.y]) sea.tiles[y * sea.w + p.x] = T.C19A_TDOCK; warp(sea, p, id, P[id].arrive, 'up', after(C19B.start)); }
  sea.lane19 = { flag: C19B.start, at: new Set(SEA_POS19B.lanes.flatMap((r) => cellsOf19(r).map(([x, y]) => y * sea.w + x))) };
  attachPeople19b(maps); // 人・場面の 線・調べる 物・宝箱（物語の 係）
}
