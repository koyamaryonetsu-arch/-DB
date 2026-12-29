// 第6部 第2章 第2幕「残った音」の 下じき: 旗・印・地図の 形・しかけ 2つ（残り足・ふいご）※ ネタバレ注意
//   いちばん 大事な 事: どの 置き方からでも 入口へ 帰れる・行きたい 所へ 行ける（なりうる ようすを 全部 たどる）。動かす テストは c19b-play.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkFile, checkText, gameFiles } from '../tools/kanji-check.mjs';
import { C19B, C19B_MAP as M, C19B_MAP_IDS, C19B_BATTLE, C19B_TRACKS } from '../public/js/shared/maps/c19b-flags.js';
import { C19B_CHEST_IDS, C19B_GIFT, C19B_MARK } from '../public/js/shared/maps/c19b-names.js';
import { C19B_CHEST_SPOTS, C19B_POS as P, C19B_ROWS, PLAY19B, SEA_POS19B } from '../public/js/shared/maps/c19b-rows.js';
import { C19A_ROWS } from '../public/js/shared/maps/c19a-rows.js';
import { ASHI19, blow19b, cellsOf19, flag19b, levels19b, reach19b, safe19b, spanRows, start19b, stateFor19b, stepStone, thinAt, walk19b } from '../public/js/shared/c19b-rules.js';

const xy = (p) => (Array.isArray(p) ? p : [p.x, p.y]), at = (p) => xy(p).join(','), books = Object.entries(PLAY19B), oto = books.filter(([, b]) => b.ashi), kemuri = books.filter(([, b]) => b.rooms);
const DROP = (id) => [...(PLAY19B[id].drops || []).flatMap(cellsOf19)];

test('印は どれも 1つずつ・id の 頭が そろって いる', () => {
  const all = [...Object.values(C19B), ...Object.values(C19B_MARK), ...Object.values(C19B_GIFT)]; assert.equal(new Set(all).size, all.length); for (const f of all) assert.match(f, /^c19b?_/);
  for (const id of [...C19B_MAP_IDS, ...Object.values(C19B_BATTLE)]) assert.match(id, /^c19b_/); for (const t of Object.values(C19B_TRACKS)) assert.match(t, /^c19_/); assert.equal(Object.values(C19B_CHEST_SPOTS).flat().length, C19B_CHEST_IDS.length);
});
test('字の きまり', () => { for (const f of ['shared/maps/c19b-flags.js', 'shared/maps/c19b-names.js', 'shared/maps/c19b-rows.js', 'shared/maps/c19b.js', 'shared/maps/c19b-people.js', 'shared/maps/c19b-looks.js', 'shared/c19b-rules.js', 'shared/world/c19b-play.js', 'client/c19b-play.js']) { assert.ok(gameFiles().some((q) => q.endsWith(f)), f); assert.deepEqual(checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname), [], f); } });
test('地図の 形: 四角・まわりは 入れない・出入り口は 2マス いじょう・高い 道と 地面は 石段だけで つながる', () => {
  for (const [id, R] of Object.entries(C19B_ROWS)) {
    const W = R[0].length, H = R.length, p = P[id]; for (const r of R) assert.equal(r.length, W, id); const free = (x, y) => R[y]?.[x] && !PLAY19B[id].solid.includes(R[y][x]), doors = new Set([...p.south, ...(p.north || [])].map(at));
    for (let x = 0; x < W; x++) for (const y of [0, H - 1]) if (free(x, y)) assert.ok(doors.has(`${x},${y}`), `${id} ふち ${x},${y}`); for (let y = 0; y < H; y++) for (const x of [0, W - 1]) assert.ok(!free(x, y), `${id} ふち ${x},${y}`);
    assert.ok(p.south.length >= 2 && (!p.north || p.north.length >= 2)); for (const q of [...p.south, ...(p.north || []), p.arrive, ...(p.back ? [p.back] : [])]) assert.ok(free(q.x, q.y), `${id} ${at(q)}`);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (R[y][x] === 'u') for (const c of [R[y][x + 1], R[y][x - 1], R[y + 1][x], R[y - 1][x]]) assert.ok('uHWrabc'.includes(c), `${id} 高い 道の となり ${x},${y} ${c}`);
  }
});
test('根の 海: 北の 二つの 島の 南の 岸に 舟着き。筋は 島の 下だけ', () => {
  const S = C19A_ROWS.c19a_sea; for (const [l, back] of [[SEA_POS19B.oto, SEA_POS19B.otoBack], [SEA_POS19B.kemuri, SEA_POS19B.kemuriBack]]) { for (const p of l) { assert.equal(S[p.y - 2][p.x], 'I', `島に つく ${at(p)}`); assert.equal(S[p.y + 1][p.x], 'm'); } assert.ok(SEA_POS19B.lanes.some((r) => cellsOf19(r).some((c) => at(c) === at(back)))); assert.equal(back.y, l[0].y + 2); }
});

// ───── ふいご ─────
test('ふいご: どの 置き方でも、立てる 所は 全部 1人で 入口へ 帰れる（宿の 中・高い 所の 箱・ボスの 前も）', () => {
  for (const [id, b] of kemuri) for (const lv of levels19b(b)) {
    const why = `${id} ${JSON.stringify(lv)}`; assert.equal(Object.values(lv).reduce((a, c) => a + c, 0), Object.values(start19b(b)).reduce((a, c) => a + c, 0), `けむりは ふえも へりも しない ${why}`); assert.ok(Object.values(lv).every((v) => v >= 0 && v <= 2), why);
    const boxed = new Set(b.rooms.filter((r) => lv[r.id] === 0 && !r.low.length).flatMap((r) => cellsOf19(r.box).map(at))); // 口の 無い 囲いの 中（人が いる 間は けむりが 動かないので、入れない）
    b.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (!boxed.has(`${x},${y}`) && reach19b(b, lv, x, y, false).size) assert.ok(safe19b(b, lv, x, y), `${why} ${x},${y}`); });
  }
});
test('ふいご: どの 置き方でも、入口に いる 1人が、出口・ボス・宿・宝箱の どれにも 行ける（家族が 途中で 帰った・切れた 時も つまらない）', () => {
  for (const [id, b] of kemuri) { const p = P[id], goals = [...(p.north ? [p.north[0]] : []), ...(p.boss ? [p.bossStart] : []), ...(p.inn ? [p.inn] : []), ...C19B_CHEST_SPOTS[id]]; for (const lv of levels19b(b)) for (const from of [b.start, ...(p.back ? [xy(p.back)] : [])]) { const l = walk19b(b, lv, ...from); for (const g of goals) assert.ok(l.some((c) => c.R.has(at(g))), `${id} ${JSON.stringify(lv)} ${from} → ${at(g)}`); } }
});
test('ふいご: 手の 数（はじめの 形から）。ただ 歩くだけでは 先へ 行けない・寄せないと 取れない 箱が 2つ', () => {
  const n = (id, g) => { const b = PLAY19B[id]; return Math.min(...walk19b(b, start19b(b), ...b.start).filter((c) => c.R.has(at(g))).map((c) => c.how.length)); };
  assert.deepEqual([n(M.k1, P[M.k1].north[0]), n(M.k2, P[M.k2].inn), n(M.k2, P[M.k2].north[0]), n(M.k2, C19B_CHEST_SPOTS[M.k2][0]), n(M.k3, P[M.k3].bossStart), n(M.k3, C19B_CHEST_SPOTS[M.k3][0])], [1, 1, 2, 2, 3, 5]);
});
test('ふいご: サーバーを 入れ直した 時は、立って いる 所から 帰れる 置き方・吹けない 時', () => {
  for (const [id, b] of kemuri) b.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (levels19b(b).some((l) => reach19b(b, l, x, y).size)) { const l = stateFor19b(b, x, y); assert.ok(levels19b(b).some((q) => JSON.stringify(q) === JSON.stringify(l))); if (levels19b(b).some((q) => safe19b(b, q, x, y))) assert.ok(safe19b(b, l, x, y), `${id} ${x},${y}`); } });
  const f = PLAY19B[M.k3].fuigo; assert.equal(blow19b({ a: 0, b: 2, c: 1 }, f[0]), null); assert.equal(blow19b({ a: 1, b: 2, c: 0 }, f[0]), null); assert.deepEqual(blow19b({ a: 1, b: 1, c: 1 }, f[0]), { a: 0, b: 2, c: 1 });
  assert.equal(flag19b(PLAY19B[M.k1], null, '@x19b:k:a:1'), true); assert.equal(flag19b(PLAY19B[M.k1], { k: { a: 0, b: 2 } }, '@x19b:k:b:2'), true); assert.equal(flag19b(null, null, '@x19b:k:a:1'), false); assert.equal(flag19b(null, null, '@w19:x'), undefined);
  for (const [id, b] of kemuri) for (const q of b.fuigo) { assert.equal(b.rows[q.at[1]][q.at[0]], 'F', id); assert.equal(Math.hypot(q.at[0] - q.stand[0], q.at[1] - q.stand[1]), 1, '後ろに 立つ'); const r = b.rooms.find((z) => z.id === q.from).box, [vx, vy] = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] }[q.dir]; assert.deepEqual([q.at[0] - q.stand[0], q.at[1] - q.stand[1]], [vx, vy], '立った 側から 向こうへ'); assert.ok(q.at[0] + vx * 2 >= r.x && q.at[0] + vx * 2 < r.x + r.w && q.at[1] + vy * 2 >= r.y && q.at[1] + vy * 2 < r.y + r.h, `${id} ${q.id} は 囲い ${q.from} を 向く`); }
});

// ───── 残り足 ─────  ほうって おけば、戸は 閉じ・橋は 引っこみ・床は うすい 形に もどる。その 形で、切れはし（歩いて つながった 所）ごとに 見る
const parts = (b) => { const seen = new Set(), l = []; b.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { if (seen.has(`${x},${y}`)) continue; const R = reach19b(b, {}, x, y, false); if (!R.size) continue; for (const c of R) seen.add(c); l.push(R); } }); return l; };
const beside = (R, l) => l.some(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => R.has(`${x + a},${y + b}`))), has = (R, l) => l.some((c) => R.has(at(c)));
function exits(b, R) { // その 切れはしから、1人で 行ける 所
  const A = b.ashi, out = []; for (const d of A.doors || []) if (beside(R, d.cells)) { if (has(R, d.in)) out.push(...d.cells); if (has(R, d.out) && A.marks.some((m) => R.has(at(m.at)))) out.push(...d.cells); }
  for (const s of A.spans || []) { const all = s.cells.flat(); if (beside(R, all) && (has(R, s.in) || (s.stones.every((c) => R.has(at(c))) && A.marks.some((m) => R.has(at(m.at)))))) out.push(...all); }
  if (A.thin && beside(R, A.thin.cells)) { out.push(...A.thin.cells.map(([x, y]) => [x + A.thin.off[0], y + A.thin.off[1]])); if (A.marks.some((m) => R.has(at(m.at)))) out.push(...A.thin.cells); } return out;
}
test('残り足: どの 切れはしからも、1人で 入口へ 帰れる・入口からは どこへでも 行ける', () => {
  for (const [id, b] of oto) {
    const L = parts(b), go = (R) => { const seen = new Set([R]), q = [R]; while (q.length) { const c = q.pop(), e = exits(b, c); for (const n of L) if (!seen.has(n) && (has(n, e) || beside(n, e))) { seen.add(n); q.push(n); } } return seen; }, home = L.find((R) => R.has(at(b.start)));
    for (const R of L) { assert.ok(go(R).has(home), `${id} 帰れない ${[...R][0]} (${R.size})`); assert.ok(go(home).has(R), `${id} 行けない ${[...R][0]} (${R.size})`); }
    for (const g of [...(P[id].north || []), ...(P[id].boss ? [P[id].bossStart] : []), ...C19B_CHEST_SPOTS[id]]) assert.ok(L.some((R) => R.has(at(g))), `${id} ${at(g)}`); assert.ok(!home.has(at(P[id].north?.[0] || P[id].bossStart)), `${id} しかけを 使わずに 行けない`);
  }
});
test('残り足: 下の 段は、うすい 床と 同じ 形（岩も）。落ちる 先は どれも 立てる。中の 板は 戸・橋の すぐ となり', () => {
  const b = PLAY19B[M.o2], t = b.ashi.thin; for (const [x, y] of t.cells) assert.equal(b.rows[y + t.off[1]][x + t.off[0]], 'l'); for (let y = 27; y <= 34; y++) for (let x = 20; x <= 27; x++) assert.equal(b.rows[y][x] === 't', b.rows[y + t.off[1]][x + t.off[0]] === 'l', `${x},${y}`); assert.ok(thinAt(b, 20, 27) && !thinAt(b, 19, 29));
  for (const [id, q] of oto) for (const d of [...(q.ashi.doors || []), ...(q.ashi.spans || [])]) { const c = d.cells.flat(1).length && Array.isArray(d.cells[0][0]) ? d.cells.at(-1) : d.cells; for (const p of d.in) assert.ok(c.some((z) => Math.abs(z[0] - p[0]) + Math.abs(z[1] - p[1]) <= 3), `${id} ${d.id}`); }
});
test('残り足: 8秒で 足りる（歩く はやさ 1びょう 4.6マス）・ふつうに 走っても 間に合わない', () => {
  const V = 4.6, RUN = V * 1.35, man = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]), o1 = PLAY19B[M.o1].ashi, d = o1.doors[0], s = PLAY19B[M.o3].ashi.spans[0], line = [PLAY19B[M.o3].ashi.marks[0].at, ...s.stones];
  assert.ok(man(o1.marks[0].at, d.out[0]) / V < 6); assert.ok(man(d.out[0], d.cells[0]) / V < (ASHI19.rec + ASHI19.stand) / 1000 - 6);
  assert.ok(line.slice(1).reduce((n, c, i) => n + man(line[i], c), 0) / V < 7, '一筆'); assert.ok(man(s.stones.at(-1), s.cells[0][0]) / RUN > ASHI19.last / 1000 + 0.5, '1人で ふんで 走っても、橋は 引っこむ'); for (let i = 1; i < s.stones.length; i++) assert.ok(man(s.stones[i - 1], s.stones[i]) / V < ASHI19.step / 1000 - 0.5);
  assert.deepEqual([0, 1, 2, 3, 4].map((n) => spanRows(s, n)), [0, 2, 4, 6, 8]); assert.deepEqual([stepStone(s, 2, 2), stepStone(s, 2, 1), stepStone(s, 2, 0), stepStone(s, 2, 3)], [3, 2, 1, 0]);
});
test('段から 下りる 所・石・板に、宝箱や 着く 所が 重ならない', () => { for (const [id, b] of books) { const A = b.ashi || {}, on = new Set([...DROP(id), ...(A.marks || []).map((m) => m.at), ...(A.doors || []).flatMap((d) => [...d.cells, ...d.out, ...d.in]), ...(A.spans || []).flatMap((s) => [...s.stones, ...s.in]), ...(A.thin?.cells || []), ...(b.fuigo || []).flatMap((f) => [f.at, f.stand])].map(at)); for (const p of [...C19B_CHEST_SPOTS[id], P[id].arrive, P[id].back, P[id].hashira, P[id].okumi, P[id].sae, P[id].touji].filter(Boolean)) assert.ok(!on.has(at(p)), `${id} ${at(p)}`); } });
test('案内の 文の 字', () => { for (const t of ['ごう。\n……けむりは、無い。', 'ごう。\n……向こうは、もう、いっぱい。', '上に、だれかいる。', '中に、だれかいる。']) assert.deepEqual(checkText(t), [], t); });
test('ふいごは、手前の 高い かべに かくれない。絵の 係の 置き物・島の 外は、後の 形まで そろって いる・人の 立つ 石や 板の 上に 根もとが 無い', async () => {
  for (const [id, b] of kemuri) for (const f of b.fuigo) for (const d of [1, 2]) { const c = b.rows[f.at[1] + d][f.at[0]]; if (d === 1 || 'LR'.includes(f.dir)) assert.notEqual(c, 'W', `${id} ${f.id} の 手前`); }
  const { decor19b } = await import('../public/js/shared/maps/c19b-decor.js'), { C15A_OUTSIDE } = await import('../public/js/client/render/c15-scenery.js'), { buildC19b } = await import('../public/js/shared/maps/c19b.js');
  const maps = Object.fromEntries(buildC19b().map((m) => [m.id, m])); decor19b(maps);
  for (const [id, b] of books) { const m = maps[id], A = b.ashi || {}, on = [...(A.marks || []).map((q) => q.at), ...(A.doors || []).flatMap((d) => [...d.cells, ...d.out, ...d.in]), ...(A.spans || []).flatMap((s) => [...s.stones, ...s.in]), ...(b.fuigo || []).flatMap((f) => [f.at, f.stand])];
    assert.ok(C15A_OUTSIDE[m.outside] && C15A_OUTSIDE[m.skin19.outside], id); assert.ok(m.scenery.length > 5, id); for (const q of m.scenery) for (const p of on) assert.ok(Math.floor(q.x) !== p[0] || Math.floor(q.y - 0.01) !== p[1], `${id} ${q.k} ${p}`); }
});
