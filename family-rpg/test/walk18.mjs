// 第6部の 通し: 場面から 場面へ、地図ごと 移さず、出口の マスを ふんで 歩いて 行く（c18a-play・c18b/c/d-story の all から）
//   ・みんなで ならんで 歩く。出口は 家族が 先に、リーダーが 後に ふむ
//   ・上がって いる 枝は、呼べる 所まで 歩いて フウラを 呼ぶ。根の 橋は 風が 止まる 間に わたる
//   ・綱（第1幕）は 前まで 歩いて 引く。つり合いの かご（第2幕）は 前まで 歩いて 荷を かえて みる
//   ・歩いて 行けない 時は false（呼んだ 側が 移す。JUMPS に のこる ので、通しの 終わりに 理由の ある 所だけかを 見る）
import assert from 'node:assert/strict';
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { warpLanding } from '../public/js/shared/world/stairs.js';
import { branchDown, callFuura18 } from '../public/js/shared/world/c18d-play.js';
import { PLAY18 } from '../public/js/shared/world/c18b-play.js';
import { ikiAt } from '../public/js/shared/c18d-rules.js';
import { inRect18 } from '../public/js/shared/c18c-rules.js';
import { examine, place, stepOn } from './c9a-play.js';
import { step } from './qb-helpers.js';

export const JUMPS = new Set(), DOORS = new Set(); // 移した 所・歩いて ふんだ 出口
const D4 = [[0, -1], [1, 0], [-1, 0], [0, 1]], tile = (s) => [Math.floor(s.x), Math.floor(s.y)];
const solidAt = (m, has) => { const S = new Set(); for (const c of m.chests || []) if (condOk(c.show, has)) S.add(c.y * m.w + c.x); return S; };
// 今の 印で 歩ける 道（地図を またぐ）: [{ map, x, y, warp }]。ない 時は null
//   fresh … (地図) → 目的地に もっと 近い 地図か。その 着く 所まで（先の 階の 枝や 板が まだ 上がって いる 時）
export function route18(world, s, map, x, y, near = false, fresh = null) {
  const has = world.hasFlagFn(s), key = (m, a, b) => `${m} ${a},${b}`, [x0, y0] = tile(s), prev = new Map([[key(s.map, x0, y0), null]]), q = [{ map: s.map, x: x0, y: y0 }], chests = new Map();
  for (let i = 0; i < q.length && i < 400000; i++) {
    const c = q[i], m = MAPS[c.map]; if (fresh ? fresh(c.map) : c.map === map && ((c.x === x && c.y === y) || (near && Math.abs(c.x - x) + Math.abs(c.y - y) === 1))) { const out = []; let p = c; while (p) { out.unshift(p); p = prev.get(key(p.map, p.x, p.y)); } return out.slice(1); }
    if (!chests.has(m.id)) chests.set(m.id, solidAt(m, has));
    for (const [a, b] of D4) {
      const nx = c.x + a, ny = c.y + b, k = ny * m.w + nx; if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || isBlocked(m, nx, ny, has) || chests.get(m.id).has(k) || m.drops18?.some((r) => inRect18(r, nx, ny)) || m.leaves18?.some((r) => inRect18(r, nx, ny))) continue;
      const w = m.warpAt.get(k), n = { map: m.id, x: nx, y: ny }; if (w && condOk(w.show, has)) { if (!MAPS[w.to.map] || !/^c18|^sea$/.test(w.to.map)) continue; const l = warpLanding(m.id, w, has); Object.assign(n, { map: l.map, x: Math.floor(l.x), y: Math.floor(l.y), warp: [m.id, nx, ny] }); }
      const id = key(n.map, n.x, n.y); if (prev.has(id)) continue; prev.set(id, c); q.push(n);
    }
  }
  return null;
}
// 目的地まで、口を いくつ くぐるか（地図ごと）
const far = new Map(), hops = (to) => { let d = far.get(to); if (d) return d; d = new Map([[to, 0]]); const q = [to]; for (const t of q) for (const m of Object.values(MAPS)) if (/^c18/.test(m.id) && !d.has(m.id) && m.warps?.some((w) => w.to.map === t)) { d.set(m.id, d.get(t) + 1); q.push(m.id); } far.set(to, d); return d; };
const onRoot = (q) => MAPS[q.map].roots18?.some((r) => inRect18(r, q.x, q.y));
// つり合いの かごを、どの 順で どう すれば 道が できるか（頭の 中だけで ためして、元に もどす）
function plan(w, s, m, goal) {
  const was = [s.x, s.y, PLAY18.scales(w, s)], id = s.char.id, put = (x, y, sc) => { s.x = x; s.y = y; w.scales18.set(id, sc); }, seen = new Set(), q = [[...was, []]]; w.scales18 ||= new Map(); let out = null;
  const front = (p) => { const r = route18(w, s, m.id, p.x, p.y, true); return r && r.every((e) => e.map === m.id) ? r.at(-1) || { x: Math.floor(s.x), y: Math.floor(s.y) } : null; };
  while (q.length && !out) {
    const [x, y, sc, moves] = q.shift(); put(x, y, sc); if (goal(s)) { out = moves; break; } const can = m.scales18.map((p) => [p, front(p)]).filter(([, e]) => e), key = `${can.map(([p]) => `${p.x},${p.y}`)} ${sc}`; if (seen.has(key)) continue; seen.add(key);
    for (const [p, e] of can) for (const load of [0, 1, 2, 3]) { put(e.x + 0.5, e.y + 0.5, sc); if (PLAY18.setScale(w, s, p.pair, load, true)) q.push([s.x, s.y, PLAY18.scales(w, s), [...moves, [p, load]]]); }
  }
  put(...was); return out;
}
// 上がって いる 枝: 呼べる 所まで 歩いて、呼んで、下がるのを 待つ
async function lower(l, tried, o, goal) {
  let done = false; const [a] = l, w = a.world, m = MAPS[a.s.map];
  for (const b of m.branch18 || []) {
    if (tried.has(b.id) || branchDown(w, a.s, b.id)) continue; const c = b.call.find((e) => (e.x === tile(a.s)[0] && e.y === tile(a.s)[1]) || route18(w, a.s, m.id, e.x, e.y, true)?.every((q) => q.map === m.id)); if (!c) continue;
    tried.add(b.id); if (!(await walk18(l, m.id, c.x, c.y, o, 'here'))) continue; assert.ok(callFuura18(w, a.s, b.id), `枝 ${b.id} を 呼べる`); for (let i = 0; i < 200 && !branchDown(w, a.s, b.id); i++) await step(w, l); assert.ok(branchDown(w, a.s, b.id), `枝 ${b.id} が 下がる`); return true;
  }
  const front = (p) => { const r = route18(w, a.s, m.id, p.x, p.y, true); return r && r.every((q) => q.map === m.id); };
  for (const p of m.actions || []) { // 綱: 引くと 上の 帆が 下りて 道に なる
    const n = /^c18a_x_r(\d)$/.exec(p.script)?.[1], f = `c18a_rope${n}`; if (!n || a.s.char.flags[f] || tried.has(f) || !front(p)) continue;
    tried.add(f); await walk18(l, m.id, p.x, p.y, o, 'here'); a.choice = 0; await examine(a, p.x, p.y, { bots: l.slice(1), ...o }); assert.ok(a.s.char.flags[f], `綱 ${n} を 引ける`); return true;
  }
  if (m.scales18 && !tried.has(m.id)) for (const [p, load] of plan(w, a.s, m, goal) || []) { // かご: 解き方を さがしてから、前まで 歩いて 荷を かえる
    tried.add(m.id); assert.ok(await walk18(l, m.id, p.x, p.y, o, 'here'), `かご ${p.x},${p.y} の 前`); assert.ok(PLAY18.setScale(w, a.s, p.pair, load)); await step(w, l, 2); done = true;
  }
  if (done) return true;
  return false;
}
export async function walk18(l, map, x, y, o = {}, near = false) {
  const [lead, ...rest] = l, w = lead.world, tried = new Set(), closer = (from) => { const d = hops(map), n = d.get(from) ?? -1; return (id) => id !== from && (d.get(id) ?? 1e9) < n; };
  for (let guard = 0; guard < 500; guard++) {
    const [a, b] = tile(lead.s); if (lead.s.map === map && ((a === x && b === y) || (near && Math.abs(a - x) + Math.abs(b - y) === 1))) return true;
    let path = route18(w, lead.s, map, x, y, near); if (!path) { if (near !== 'here' && await lower(l, tried, o, (s) => route18(w, s, map, x, y, near) || (map !== s.map && route18(w, s, map, x, y, near, closer(s.map))))) continue; path = map !== lead.s.map && route18(w, lead.s, map, x, y, near, closer(lead.s.map)); if (!path) return false; }
    for (const q of path) {
      const from = lead.s.map, [tx, ty] = q.warp ? q.warp.slice(1) : [q.x, q.y]; if (onRoot({ map: from, x: tx, y: ty })) for (let i = 0; i < 200 && (ikiAt(w.now()).up || ikiAt(w.now() + 1500).up); i++) await step(w, l);
      for (const e of [...rest, lead]) { if (e.s.map !== from || e.s.busy) { if (e !== lead) continue; break; } await stepOn(e, tx, ty, { bots: l.filter((f) => f !== e), ...o }); }
      if (q.warp && lead.s.map === q.map) DOORS.add(`${q.warp[0]} → ${q.map}`); const [nx, ny] = tile(lead.s); if (lead.s.map !== q.map || nx !== q.x || ny !== q.y) break; // 場面で 動いた: 道を 引き直す
    }
    for (const e of rest) if (e.s.map !== lead.s.map) await place(e, lead.s.map, ...tile(lead.s), 'up', { bots: l.filter((f) => f !== e), ...o }); // おくれた 家族は 追いつく
  }
  assert.fail(`${lead.s.map} ${tile(lead.s)} から ${map} ${x},${y} へ 着かない`);
}
// 通しの 終わりに: 移したのは この 所だけ（ルーラ・フウラ・船で 行く 所）で、口は ぜんぶ 歩いて ふんだ
export function walked18(jumps, doors) {
  if (process.env.DOORS) console.log([...DOORS].join('\n'), '\nJUMPS', [...JUMPS].join('\n'));
  assert.deepEqual([...JUMPS], jumps, '歩かないで 移した 所'); for (let i = 1; i < doors.length; i++) if (doors[i - 1] && doors[i]) assert.ok(DOORS.has(`${doors[i - 1]} → ${doors[i]}`), `${doors[i - 1]} → ${doors[i]} を 歩いて いない`);
}
// all の かわり: 歩く。歩けない 時は 移して、のこす
export async function go18(l, map, x, y, o = {}) {
  if (await walk18(l, map, x, y, o)) return true; const from = l[0].s.map; JUMPS.add(from !== map ? `${from} → ${map}` : `${map} の 中`); return false;
}
