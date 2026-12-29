// しるしの 道の 長さを はかる（第6部 第1章）: node tools/mark-routes.mjs
//   目標ごとに、いろいろな 所から しるしの とおりに 歩いた 長さと、いちばん 短い 道の 長さを くらべる（マス）。遠回りの 行に ★
//   しるしの 立つ じゅん番は 台本の じゅん（目標が 変わる 印を 1つずつ 足す）
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { OBJECTIVE_TARGETS, liveTargets, questMarks, npcSpots } from '../public/js/shared/data/quest-targets.js';
import { ruraPlaceTable, ruraShown } from '../public/js/shared/data/rura-places.js';
import { C18A } from '../public/js/shared/maps/c18a-flags.js';
import { C18A_MARK as KA } from '../public/js/shared/maps/c18a-names.js';
import { C18B } from '../public/js/shared/maps/c18b-flags.js';
import { C18B_MARK as KB } from '../public/js/shared/maps/c18b-names.js';
import { C18C } from '../public/js/shared/maps/c18c-flags.js';
import { C18C_MARK as KC } from '../public/js/shared/maps/c18c-names.js';
import { C18D } from '../public/js/shared/maps/c18d-flags.js';
import { C18D_MARK as KD } from '../public/js/shared/maps/c18d-names.js';
import { objective18a } from '../public/js/shared/data/c18a-objective.js';

const STEPS = [C18A.start, C18A.bird, KA.pier, C18A.port, C18A.wall, KA.cloth, C18A.off, C18A.through, KA.gust, C18A.wreck, C18A.eater, C18A.act1,
  C18B.start, C18B.rope, C18B.kuga, C18B.call, KB.flown, C18B.kite, C18B.eater, KB.shelf, C18B.act2,
  KC.came, C18C.start, KC.room, KC.talk, C18C.guest, KC.went, C18C.home, KC.foot, C18C.window, KC.up, C18C.moth, C18C.tear, C18C.act3,
  ...(process.env.ACT4 ? [C18D.start, KD.ha, KD.hb, KD.hc, C18D.doors, C18D.told, KD.mori, KD.seat, KD.raft, C18D.kari, C18D.nest, KD.tsugi, C18D.iki, C18D.act4, KD.oruka] : [])]; // 第4幕も: ACT4=1 node --import ./test/c18d-open-hook.mjs tools/mark-routes.mjs
const base = {}; for (const m of Object.values(MAPS)) if (!/^c18/.test(m.id)) for (const w of m.warps || []) for (const f of [].concat(w.show?.all || [])) if (typeof f === 'string' && !/^(c18|@)/.test(f)) base[f] = true;
const cache = new Map();
// 1つの 地図の 中の 長さ（from から 全マス）。しかけの 印（@）は 通れると みる
function field(id, x, y, has, key) {
  const k = `${key}|${id}|${x},${y}`; if (cache.has(k)) return cache.get(k);
  const m = MAPS[id], d = new Int32Array(m.w * m.h).fill(-1), q = [y * m.w + x]; d[q[0]] = 0;
  for (let h = 0; h < q.length; h++) { const c = q[h], cx = c % m.w, cy = Math.floor(c / m.w); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + a, ny = cy + b, n = ny * m.w + nx; if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || d[n] >= 0 || isBlocked(m, nx, ny, has)) continue; d[n] = d[c] + 1; q.push(n); } }
  const f = (tx, ty) => { let best = -1; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = tx + a, ny = ty + b; if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h) continue; const v = d[ny * m.w + nx]; if (v >= 0 && (best < 0 || v + (a || b ? 1 : 0) < best)) best = v + (a || b ? 1 : 0); } return best; };
  cache.set(k, f); return f;
}
const outs = (id, has) => [...(MAPS[id].warps || []).filter((w) => w.to?.map && /^c18|^c15a_beach|^sea$/.test(w.to.map) && condOk(w.show, has)).map((w) => ({ x: w.x, y: w.y, to: w.to.map, tx: Math.floor(w.to.x), ty: Math.floor(w.to.y) })),
  ...(MAPS[id].links || []).filter((l) => /^c18/.test(l.to) && condOk(l.show, has) && MAPS[l.to].warps.some((w) => w.to?.map === id)).map((l) => { const back = MAPS[l.to].warps.find((w) => w.to?.map === id); return { x: l.x, y: l.y, to: l.to, tx: back.x, ty: back.y + 2 }; })];
const spotOf = (s, has) => { if (!s.npc) return [{ map: s.map, x: Math.floor(s.x), y: Math.floor(s.y) }]; const l = npcSpots(s.npc).filter((p) => !s.map || p.map === s.map); return (l.filter((p) => condOk(p.n.show, has)).length ? l.filter((p) => condOk(p.n.show, has)) : l); };

const flags = { ...base }, rows = [];
for (const f of [null, ...STEPS]) {
  if (f) flags[f] = true;
  const c = { flags: { ...flags }, visited: {} }, has = (k) => (typeof k === 'string' && k[0] === '@' ? !!process.env.GATE : !!c.flags[k]), key = f, obj = objective18a(has), specs = liveTargets(c, OBJECTIVE_TARGETS[obj] || []), goals = specs.flatMap((s) => spotOf(s, has));
  if (!goals.length) { console.log(`${f || 'はじめ'}「${obj}」 行き先の 無い 目標`); continue; }
  // 出る 所: ルーラで おりられる 嵐の 内側の 所と、もう 入れる 地図の 入口
  const starts = Object.entries(ruraPlaceTable()).filter(([id, p]) => /^c18/.test(p.map) && ruraShown(id, {}, c.flags)).map(([, p]) => ({ n: `ルーラ:${p.name}`, map: p.map, x: Math.floor(p.x), y: Math.floor(p.y) }));
  const seen = new Set(starts.map((s) => s.map)), q = [...starts]; for (let h = 0; h < q.length; h++) for (const o of outs(q[h].map, has)) if (/^c18/.test(o.to) && !seen.has(o.to)) { seen.add(o.to); const s = { n: MAPS[o.to].id, map: o.to, x: o.tx, y: o.ty }; q.push(s); }
  if (!goals.some((g) => /^c18/.test(g.map))) { console.log(`${f || 'はじめ'}「${obj}」 → ${goals.map((g) => g.map)}（嵐の 外。ルーラで 飛べる 所）`); continue; }
  for (const s of q) {
    // しるしの とおり
    let at = { ...s }, sum = 0, path = [s.map], bad = '';
    for (let i = 0; i < 20; i++) {
      const here = goals.filter((g) => g.map === at.map), D = field(at.map, at.x, at.y, has, key);
      if (here.length) { const v = Math.min(...here.map((g) => D(g.x, g.y)).filter((n) => n >= 0)); if (Number.isFinite(v)) sum += v; else bad = '歩いて 着かない（しかけの 先か、台本で 開く）'; break; }
      const m = questMarks(c, at.map, obj, [], { x: at.x, y: at.y }).find((k) => k.kind === 'main'); if (!m) { bad = 'しるしが 無い'; break; }
      const o = outs(at.map, has).find((k) => k.x === m.x && k.y === m.y); if (!o) { bad = `出口が 違う ${m.x},${m.y}`; break; }
      const v = D(o.x, o.y); if (v < 0) { bad += `[${at.map} 出口まで しかけ]`; } else sum += v; at = { map: o.to, x: o.tx, y: o.ty }; path.push(o.to);
    }
    // いちばん 短い 道（ダイクストラ）
    const dist = new Map(), pq = [{ ...s, d: 0, p: [s.map] }]; let best = null;
    while (pq.length) { pq.sort((a, b) => a.d - b.d); const u = pq.shift(), k = `${u.map}|${u.x},${u.y}`; if (best && u.d >= best.d) break; if (dist.has(k)) continue; dist.set(k, u.d); const D = field(u.map, u.x, u.y, has, key);
      for (const g of goals) if (g.map === u.map) { const v = D(g.x, g.y); if (v >= 0 && (!best || u.d + v < best.d)) best = { d: u.d + v, p: u.p }; }
      for (const o of outs(u.map, has)) { const v = D(o.x, o.y); if (v >= 0) pq.push({ map: o.to, x: o.tx, y: o.ty, d: u.d + v, p: [...u.p, o.to] }); } }
    const far = best && !bad && sum > best.d * 1.25 + 15; rows.push({ f, obj, n: s.n, sum, best: best?.d, bad, far, path, bp: best?.p });
  }
}
const all = process.argv.includes('all'); let last = '';
for (const r of rows) { const h = `${r.f}「${r.obj}」`; if (h !== last && (last = h)) console.log(h); if (all || r.far || r.bad || r.n.startsWith('ルーラ')) console.log(`  ${r.far ? '★' : ' '} ${r.n}: しるし ${r.sum}・最短 ${r.best ?? '−'} ${r.bad} ${r.path.map((p) => p.replace(/^c18/, '')).join('>')}${r.far ? `  ／最短 ${r.bp.map((p) => p.replace(/^c18/, '')).join('>')}` : ''}`); }
console.log(`★ ${rows.filter((r) => r.far).length}／${rows.length}`); process.exit(0);
