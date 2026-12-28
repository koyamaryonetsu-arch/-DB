// 脱出ゲームが どの くじでも 解ける事の 確かめ（★×人数×くじ）。node tools/sim-escape.mjs [くじの 数=200]
//   1回ごとに: 段ごとに 手がかりが 手の とどく 部屋に ある・1つの 謎が 2人 いじょうに 分かれる・手がかりだけで 答えが 1つ・ひとりの 分だけでは 決まらない・
//   どの 扉の 先にも、次の 段の 手がかりが 1つは ある（とばせる 扉は ない）・とちゅうで 1人 抜けても 1人 入っても、残った 人だけで 全部 気づける
import { MY_PLACES } from '../public/js/shared/maps/mystery-maps.js';
import { makeEscape, share } from '../public/js/shared/world/mystery-escape.js';
import { TYPES } from '../public/js/shared/mystery-puzzles.js';

export const rngOf = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// 1回分。返す: { bad: [文], types, solo … ひとりの 分だけで 答えが 決まって しまった 謎の 数 }
export function tryOne(star, n, seed, past = new Set()) {
  const rng = rngOf(seed * 131 + star * 17 + n), P = MY_PLACES[`e${star}`], ids = Array.from({ length: n }, (_, i) => `p${i}`), G = makeEscape({ star, ids, rng, place: P, past }), bad = []; let solo = 0;
  const rooms = new Set(P.first), spot = (id) => P.spots.find((s) => s.id === id), used = G.clues.map((c) => c.spot);
  if (new Set(used).size !== used.length) bad.push('1つの 物に 手がかりが 2つ');
  if (new Set(Object.values(G.gates).map((q) => q.type)).size !== P.gates.length) bad.push('同じ 謎が 2つ');
  if (new Set(Object.values(G.gates).map((q) => q.mark)).size !== P.gates.length) bad.push('同じ 印が 2つ');
  const own = (l, who, tag) => { for (const c of l) if (!who.includes(c.own)) bad.push(`${tag} 気づく 人が いない`); if (who.length > 1 && new Set(l.map((c) => c.own)).size < 2) bad.push(`${tag} 1人だけが 気づく`); };
  let who = ids;
  P.flow.forEach((layer, L) => {
    for (const id of layer) {
      const q = G.gates[id], T = TYPES[q.type], l = G.clues.filter((c) => c.gate === id), tag = `★${star} ${n}人 くじ${seed} ${id}:${q.type}`;
      if (l.length !== q.p.clues.length || l.length < 2) bad.push(`${tag} 手がかりの 数`);
      for (const c of l) if (!rooms.has(spot(c.spot).room)) bad.push(`${tag} まだ 入れない 部屋に 手がかり`);
      own(l, who, tag);
      if (L) for (const f of P.flow[L - 1]) if (!G.clues.some((c) => layer.includes(c.gate) && spot(c.spot).room === P.gates.find((g) => g.id === f).to)) bad.push(`${tag} ${f}の 扉を 開けなくても 先へ 行ける`);
      const ds = l.map((c) => q.p.clues[c.i].d), v = T.solve(q.p.ui, ds, q.p.pub); if (v.length !== 1) bad.push(`${tag} 答えが ${v.length}こ`); else if (!T.floor && !T.check(q.p, v[0])) bad.push(`${tag} 答えが 合わない`);
      for (const p of who) { const my = l.filter((c) => c.own === p).map((c) => q.p.clues[c.i].d); if (who.length > 1 && my.length && T.solve(q.p.ui, my, q.p.pub).length === 1) solo++; }
    }
    // 1段目の あと: 1人 抜ける（3人からは、かわりに 1人 入る 時も）
    if (L === 0) { for (const c of G.clues) if (layer.includes(c.gate)) c.seen.push(c.own); for (const id of layer) G.gates[id].open = true; if (n > 1) { who = seed % 2 && n < 5 ? [...ids, 'new'] : ids.slice(1); share(G, who); } } else for (const id of layer) G.gates[id].open = true;
    for (const id of layer) { const to = P.gates.find((g) => g.id === id).to; if (to) rooms.add(to); }
  });
  return { bad, types: Object.values(G.gates).map((q) => q.type), solo, memo: G.memo };
}
if (process.argv[1]?.endsWith('sim-escape.mjs')) {
  const N = Number(process.argv[2]) || 200; let err = 0;
  for (const star of [1, 2, 3, 4, 5]) {
    const cnt = {}, t0 = performance.now(); let solo = 0, tot = 0;
    for (const n of [1, 2, 3, 4, 5]) { let past = new Set(); for (let i = 0; i < N; i++) { const r = tryOne(star, n, i, past); if (i % 2) past = new Set(r.memo); if (r.bad.length) { err++; if (err < 12) console.log(r.bad.join(' ／ ')); } solo += n > 1 ? r.solo : 0; if (n > 1) tot += r.types.length; for (const t of r.types) cnt[t] = (cnt[t] || 0) + 1; } }
    console.log(`★${star} ${MY_PLACES[`e${star}`].name}　${N * 5}回　ひとりの 手がかりだけで 解ける 謎 ${solo}/${tot}　${Math.round((performance.now() - t0) / (N * 5) * 10) / 10}ms／回　${Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${TYPES[k].name}${v}`).join(' ')}`);
  }
  console.log(err ? `× ${err}回` : '○ 全部 解ける'); process.exit(err ? 1 : 0);
}
