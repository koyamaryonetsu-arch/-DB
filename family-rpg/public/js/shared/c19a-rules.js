// 第6部 第2章 第1幕の しかけ 2つの きまり（画面と サーバーで おなじ 計算。セーブしない）※ ネタバレ注意（docs/part6/serifu-c19a.txt の 案A・案B）。形は maps/c19a-rows.js
//   ・育つ道（種の 島）: 種は 地図に 決まった 数だけ。冒険の 持ち主（リーダー）ごとに、袋に 1つ。土（SOIL19 の 両はし a・b）で「植える」と 種の 形に 育つ。
//     合う 形（fit）なら 渡れる。合わない 物も 育つ（渡れない だけ）。「抜く」と 袋に もどる。どちらの はしからでも 植えられて、抜ける ＝ 渡った 後の 道を 抜いて 前へ 持って 行く
//   ・水路の 舟（雨の 島）: 葉の 舟に 乗ると trunk を 流れる。分かれ道（joint）に 着く までに 左右を えらべる（えらばなければ 板の 今の 向き）。水は 舟の 行った 方へ 行き、
//     もう 片方の 水路は 干上がって 歩ける 道に なる。板は そのまま のこる
//   ・止まらない ための 決まり: どの 置き方からでも 入口へ 帰れる（test/c19a-base.test.js が 全部 たどる）。サーバーを 入れ直して ようすが 消えた 時は、立って いる 所から 帰れる
//     置き方を stateFor19 で 作る（奥に 取りのこさない）
export const SEED19 = { h: { name: '橋つる', art: 'hashi' }, l: { name: 'はしご木', art: 'hashigo' }, f: { name: 'ふうせん草', art: 'fuusen' } };
export const BOAT19 = { speed: 4.2, lead: 0.35 }; // マス/びょう・分かれ道の これだけ 手前（びょう）までに えらぶ

// ───── 育つ道 ─────  st: { bag: 種の id か '', at: { 種の id: 土の id か ''（はじめの 所） } }
export const seeds0 = (seeds) => ({ bag: '', at: Object.fromEntries(seeds.map((s) => [s.id, ''])) });
export const grownAt = (st, soil) => Object.keys(st.at).find((id) => st.at[id] === soil && st.bag !== id) || '';
const kindOf = (seeds, id) => seeds.find((s) => s.id === id)?.kind || '';
export const passes19 = (st, seeds, soil) => { const id = grownAt(st, soil.id); return !!id && soil.fit === kindOf(seeds, id); };
// はじめの 所の 種を 取る（袋が からの 時）
export function takeSeed(st, id) { return st.bag || st.at[id] !== '' ? null : { bag: id, at: { ...st.at } }; }
// 袋の 種を はじめの 所へ もどす（その 所に 立って いる 時だけ。どこからでも だと、渡った 先で 抜いて もどした 人が 帰れなく なる）
export function backSeed(st) { return st.bag ? { bag: '', at: { ...st.at, [st.bag]: '' } } : null; }
export function plantSeed(st, soil) { return !st.bag || grownAt(st, soil) ? null : { bag: '', at: { ...st.at, [st.bag]: soil } }; }
export function pullSeed(st, soil) { const id = grownAt(st, soil); return st.bag || !id ? null : { bag: id, at: { ...st.at } }; }

// ───── 水路の 舟 ─────  boards: { 分かれ道の id: 'L' | 'R' }
export const boards0 = (runs) => Object.fromEntries(runs.flatMap((r) => r.joints.map((j) => [j.id, j.first])));
// その 水路（arm）に 水が あるか。from … その 前の 分かれ道と 向き（なければ いつも 水）
export function wet19(run, boards, armId) { const arm = run.arms[armId]; if (!arm) return true; const j = run.joints.find((q) => q.id === arm.joint); return boards[arm.joint] === arm.side && (!j.arm || wet19(run, boards, j.arm)); }
export const armOf19 = (run, joint, side) => Object.keys(run.arms).find((k) => run.arms[k].joint === joint && run.arms[k].side === side);
// 舟が 通る 道: picks … { 分かれ道の id: 'L'|'R' }（えらんだ 所だけ）。返す: { cells: [[x, y]…], arms, boards（後の 板）, land（着く 所） }
export function ride19(run, boards, picks = {}) {
  const out = { cells: [...run.trunk], arms: [], boards: { ...boards }, land: null }; let j = run.joints.find((q) => !q.arm);
  while (j) {
    const side = picks[j.id] || out.boards[j.id], id = armOf19(run, j.id, side), arm = run.arms[id];
    out.boards[j.id] = side; out.arms.push(id); out.cells.push(j.at, ...arm.path); out.land = arm.land || null; j = arm.land ? null : run.joints.find((q) => q.arm === id);
  }
  return out;
}
// 乗って から t びょう後の 居場所と、つぎの 分かれ道（まだ えらべる 物）
export function boatAt19(ride, run, t) {
  const c = ride.cells, d = Math.max(0, Math.min(c.length - 1, t * BOAT19.speed)), i = Math.floor(d), [ax, ay] = c[i], [bx, by] = c[Math.min(c.length - 1, i + 1)], u = d - i;
  const next = run.joints.map((j) => [j, c.findIndex((p) => p[0] === j.at[0] && p[1] === j.at[1])]).filter(([, n]) => n >= 0 && n / BOAT19.speed - t > BOAT19.lead).sort((p, q) => p[1] - q[1])[0];
  return { x: ax + (bx - ax) * u + 0.5, y: ay + (by - ay) * u + 0.5, end: d >= c.length - 1, joint: next?.[0].id || '' };
}

// ───── 歩ける 所 ─────  book（maps/c19a-rows.js の PLAY19 の 1まい）: { rows, solid, soils?, seeds?, runs?, drops? }
const key = (x, y) => `${x},${y}`;
export const cellsOf = (r) => { const o = []; for (let y = r.y; y < r.y + (r.h || 1); y++) for (let x = r.x; x < r.x + (r.w || 1); x++) o.push([x, y]); return o; };
// 今の ようすで 渡れる マス（かべ・水の うち）
export function openCells19(book, st) {
  const o = new Set();
  for (const s of book.soils || []) if (s.fit !== 'f' && passes19(st.seeds, book.seeds, s)) for (const [x, y] of cellsOf(s.over)) o.add(key(x, y));
  for (const r of book.runs || []) for (const [id, a] of Object.entries(r.arms)) if (!wet19(r, st.boards, id)) { for (const c of a.cells) for (const [x, y] of cellsOf(c)) o.add(key(x, y)); }
  for (const r of book.runs || []) for (const j of r.joints) if (j.arm && !wet19(r, st.boards, j.arm)) for (const [x, y] of cellsOf(j.box)) o.add(key(x, y)); // 手前から 干上がった 分かれ道
  return o;
}
export const start19 = (book) => ({ seeds: seeds0(book.seeds || []), boards: boards0(book.runs || []) });
// (x, y) から 歩いて 行ける マス。跳ぶ 草・段から おりる 所も
export function reach19(book, st, x, y) {
  const open = openCells19(book, st), H = book.rows.length, W = book.rows[0].length, free = (a, b) => a >= 0 && b >= 0 && a < W && b < H && (!book.solid.includes(book.rows[b][a]) || open.has(key(a, b)));
  const jump = new Map((book.soils || []).filter((s) => s.fit === 'f' && passes19(st.seeds, book.seeds, s)).flatMap((s) => [[key(...s.a), s.b], [key(...s.b), s.a]]));
  for (const d of book.drops || []) for (const [a, b] of cellsOf(d)) jump.set(key(a, b), d.to);
  const seen = new Set([key(x, y)]), q = [[x, y]];
  while (q.length) { const [a, b] = q.pop(); for (const [c, d] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1], jump.get(key(a, b))].filter(Boolean)) if (free(c, d) && !seen.has(key(c, d))) { seen.add(key(c, d)); q.push([c, d]); } }
  return seen;
}
// その 立ち位置で できる 事の 後の ようす（全部）: [{ st, at: [x, y], how }]
export function moves19(book, st, x, y) {
  const R = reach19(book, st, x, y), out = [], has = (p) => R.has(key(...p)), S = (seeds, at, how) => { if (seeds) out.push({ st: { ...st, seeds }, at, how }); };
  for (const s of book.seeds || []) if (has(s.home)) S(takeSeed(st.seeds, s.id), s.home, `取る ${s.id}`);
  const bag = (book.seeds || []).find((s) => s.id === st.seeds.bag); if (bag && has(bag.home)) S(backSeed(st.seeds), bag.home, 'もどす');
  for (const s of book.soils || []) for (const p of [s.a, s.b]) if (has(p)) { S(plantSeed(st.seeds, s.id), p, `植える ${s.id}`); S(pullSeed(st.seeds, s.id), p, `抜く ${s.id}`); }
  for (const r of book.runs || []) if (has(r.dock)) for (const picks of picksOf(r)) { const v = ride19(r, st.boards, picks); out.push({ st: { ...st, boards: v.boards }, at: v.land, how: `舟 ${r.id} ${Object.values(picks).join('')}` }); }
  return out;
}
const picksOf = (r) => r.joints.reduce((l, j) => l.flatMap((p) => [{ ...p, [j.id]: 'L' }, { ...p, [j.id]: 'R' }]), [{}]);
const sig = (book, st, R) => JSON.stringify([st, [...R].sort()[0], R.size]);
// 入口から 始めて なりうる ようすを 全部: [{ st, at, R（歩ける 所） }]
const memo = new WeakMap(); // 地図 1まいに 1回だけ たどる
export function all19(book) {
  if (memo.has(book)) return memo.get(book);
  const st = start19(book), at = book.start, first = { st, at, R: reach19(book, st, ...at) }, seen = new Map([[sig(book, st, first.R), first]]), q = [first];
  while (q.length) { const c = q.shift(); for (const m of moves19(book, c.st, ...c.at)) { const R = reach19(book, m.st, ...m.at), k = sig(book, m.st, R); if (!seen.has(k)) { const n = { st: m.st, at: m.at, R }; seen.set(k, n); q.push(n); } } }
  const out = [...seen.values()]; memo.set(book, out); return out;
}
// ようすが 消えた 後に (x, y) に いる 人の ための 置き方（入口から 一番 近い 手で そこに 立てる 物。なければ はじめの 形）
export const stateFor19 = (book, x, y) => (all19(book).find((c) => c.R.has(key(x, y))) || { st: start19(book) }).st;
