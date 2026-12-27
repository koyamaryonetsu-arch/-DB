// 謎解きの扉の 地図の 確かめ: 段ごとに、開いた 扉までで どの 物・台・板・出口にも 歩いて 行けて、前に 立てるか。物が 近すぎないか
//   node tools/check-mystery-map.mjs [e1,e2,…] [--show]
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { MY_PLACES, MY_OFF, inRoom } from '../public/js/shared/maps/mystery-maps.js';
import { myMap } from '../public/js/shared/data/mystery.js';

export function checkPlace(key) {
  const P = MY_PLACES[key], m = MAPS[myMap(key)], bad = [], O = MY_OFF, no = () => false, wall = (x, y) => isBlocked(m, x, y, no);
  const flood = (shut) => { const seen = new Set(), q = [[Math.floor(P.start[0]), Math.floor(P.start[1])]]; const ok = (x, y) => !wall(x + O, y + O) && !shut.has(`${x},${y}`); if (!ok(...q[0])) bad.push('はじめの 所が ふさがって いる'); seen.add(q[0].join()); while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + a},${y + b}`; if (!seen.has(k) && ok(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } } } return seen; };
  // 前に 立てる マス: 物の 下・左右（向いて 0.8 先が 物に とどく）
  const front = (at, w = 1, up = 0) => { const y = Math.floor(at[1] - 0.05), l = Math.floor(at[0] - w / 2 + 0.01), r = Math.floor(at[0] + w / 2 - 0.01), out = []; for (let x = l; x <= r; x++) out.push([x, y + 1], ...(up ? [] : [[x, y - 1]])); return up ? out : [...out, [l - 1, y], [r + 1, y]]; };
  const flow = P.flow || [P.gates.map((g) => g.id)]; let rooms = [...(P.first || Object.keys(P.rooms))]; const open = new Set();
  for (let L = 0; L <= flow.length; L++) {
    const see = flood(new Set(P.gates.filter((g) => !open.has(g.id)).flatMap((g) => g.cells.map((c) => c.join())))), can = (l) => l.some((c) => see.has(c.join()));
    for (const s of P.spots) if (rooms.includes(s.room)) { if (!can(front(s.at, s.w, s.wall))) bad.push(`${s.id}（${s.name}）の 前に 立てない`); if (!inRoom(P, s.room, s.at[0], s.at[1] - (s.wall ? -0.2 : 0.4))) bad.push(`${s.id} が 部屋の 外`); }
    for (const id of flow[L] || []) { const g = P.gates.find((x) => x.id === id); if (!can(front(g.at, 1, 1))) bad.push(`${id} の 扉の 前に 行けない`); if (g.dev && !can(front(g.dev))) bad.push(`${id} の 台の 前に 行けない`); }
    for (const id of flow[L] || []) { open.add(id); const g = P.gates.find((x) => x.id === id); if (g.to) rooms.push(g.to); }
    if (L === flow.length) { for (const q of P.plates?.at || []) if (!see.has(q.map(Math.floor).join())) bad.push(`板 ${q} に 行けない`); if (!see.has(P.boss.map(Math.floor).join())) bad.push('ボスの 所に 行けない'); for (const d of [-2, -1, 1, 2]) for (const q of [P.start, P.boss]) if (!see.has([Math.floor(q[0] + d), Math.floor(q[1])].join())) bad.push(`5人で 並べない ${q} ${d}`); }
  }
  if (P.path) { const A = P.path, see = flood(new Set()); for (const [n, c] of [['レバー', A.lever], ['案内板', A.board]]) if (!can2(see, front([c[0] + 0.5, c[1] + 0.9]))) bad.push(`${n} の 前に 行けない`); for (let x = 0; x < A.w * 2; x++) for (let y = 0; y < A.h * 2; y++) if (!see.has(`${A.at[0] + x},${A.at[1] + y}`)) bad.push(`床板 ${x},${y} が ふさがって いる`); if (!inRoom(P, A.room, A.at[0], A.at[1]) || !inRoom(P, A.room, A.at[0] + A.w * 2 - 1, A.at[1] + A.h * 2)) bad.push('床板が 部屋から はみ出す'); }
  // 物と 物・台・扉の 間
  const all = [...P.spots.map((s) => [s.id, s.at, s.w]), ...P.gates.flatMap((g) => [...(g.dev ? [[`台 ${g.id}`, g.dev, 1.6]] : []), [`扉 ${g.id}`, [g.at[0], g.at[1] + 0.9], g.w]])];
  all.forEach(([a, p, w], i) => all.slice(i + 1).forEach(([b, q, v]) => { if (Math.abs(p[1] - q[1]) < 0.9 && Math.abs(p[0] - q[0]) < (w + v) / 2 - 0.05) bad.push(`${a} と ${b} が 重なる`); }));
  if (new Set(P.spots.map((s) => s.id)).size !== P.spots.length) bad.push('同じ id の 物');
  return bad;
}
const can2 = (see, l) => l.some((c) => see.has(c.join()));
export function draw(key) { const P = MY_PLACES[key], m = MAPS[myMap(key)], no = () => false, at = new Map(); P.spots.forEach((s) => at.set(`${Math.floor(s.at[0])},${Math.floor(s.at[1] + (s.wall ? 0.1 : -0.1))}`, s.wall ? 'w' : 'o')); P.gates.forEach((g) => { at.set(`${Math.floor(g.at[0])},${Math.floor(g.at[1])}`, 'D'); if (g.dev) at.set(`${Math.floor(g.dev[0])},${Math.floor(g.dev[1] - 0.1)}`, 'd'); }); (P.plates?.at || []).forEach((q) => at.set(q.map(Math.floor).join(), '+')); let s = ''; for (let y = 0; y < m.h - 12; y++) { for (let x = 0; x < m.w - 12; x++) s += at.get(`${x},${y}`) || (isBlocked(m, x + 6, y + 6, no) ? '#' : '.'); s += '\n'; } return s; }
if (process.argv[1]?.endsWith('check-mystery-map.mjs')) {
  let n = 0; for (const k of (process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : Object.keys(MY_PLACES))) { const b = checkPlace(k); n += b.length; console.log(`${k} ${MY_PLACES[k].name}　物 ${MY_PLACES[k].spots.length}　${b.length ? b.join(' ／ ') : '○'}`); if (process.argv.includes('--show')) console.log(draw(k)); }
  process.exit(n ? 1 : 0);
}
