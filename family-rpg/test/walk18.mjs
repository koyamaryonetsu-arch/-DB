// 第6部の 通し: 場面から 場面へ、地図ごと 移さず、出口の マスを ふんで 歩いて 行く（c18a-play・c18b/c/d-story の all から）
//   ・みんなで ならんで 歩く。出口は 家族が 先に、リーダーが 後に ふむ
//   ・上がって いる 枝は、呼べる 所まで 歩いて フウラを 呼ぶ。根の 橋は 風が 止まる 間に わたる
//   ・歩いて 行けない 時は false（呼んだ 側が 移す。JUMPS に のこる ので、通しの 終わりに 理由の ある 所だけかを 見る）
import assert from 'node:assert/strict';
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { warpLanding } from '../public/js/shared/world/stairs.js';
import { branchDown, callFuura18 } from '../public/js/shared/world/c18d-play.js';
import { ikiAt } from '../public/js/shared/c18d-rules.js';
import { inRect18 } from '../public/js/shared/c18c-rules.js';
import { place, stepOn } from './c9a-play.js';
import { step } from './qb-helpers.js';

export const JUMPS = new Set(), DOORS = new Set(); // 移した 所・歩いて ふんだ 出口
const D4 = [[0, -1], [1, 0], [-1, 0], [0, 1]], tile = (s) => [Math.floor(s.x), Math.floor(s.y)];
const solidAt = (m, has) => { const S = new Set(); for (const c of m.chests || []) if (condOk(c.show, has)) S.add(c.y * m.w + c.x); return S; };
// 今の 印で 歩ける 道（地図を またぐ）: [{ map, x, y, warp }]。ない 時は null
//   fresh … まだ 行って いない 地図の 集まり。いちばん 近い、行って いない 地図の 着く 所まで（先の 階の 枝が 上がって いる 時）
export function route18(world, s, map, x, y, near = false, fresh = null) {
  const has = world.hasFlagFn(s), key = (m, a, b) => `${m} ${a},${b}`, [x0, y0] = tile(s), prev = new Map([[key(s.map, x0, y0), null]]), q = [{ map: s.map, x: x0, y: y0 }], chests = new Map();
  for (let i = 0; i < q.length && i < 400000; i++) {
    const c = q[i], m = MAPS[c.map]; if (fresh ? !fresh.has(c.map) : c.map === map && ((c.x === x && c.y === y) || (near && Math.abs(c.x - x) + Math.abs(c.y - y) === 1))) { const out = []; let p = c; while (p) { out.unshift(p); p = prev.get(key(p.map, p.x, p.y)); } return out.slice(1); }
    if (!chests.has(m.id)) chests.set(m.id, solidAt(m, has));
    for (const [a, b] of D4) {
      const nx = c.x + a, ny = c.y + b, k = ny * m.w + nx; if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || isBlocked(m, nx, ny, has) || chests.get(m.id).has(k) || m.drops18?.some((r) => inRect18(r, nx, ny)) || m.leaves18?.some((r) => inRect18(r, nx, ny))) continue;
      const w = m.warpAt.get(k), n = { map: m.id, x: nx, y: ny }; if (w && condOk(w.show, has)) { if (!MAPS[w.to.map] || !/^c18|^sea$/.test(w.to.map)) continue; const l = warpLanding(m.id, w, has); Object.assign(n, { map: l.map, x: Math.floor(l.x), y: Math.floor(l.y), warp: [m.id, nx, ny] }); }
      const id = key(n.map, n.x, n.y); if (prev.has(id)) continue; prev.set(id, c); q.push(n);
    }
  }
  return null;
}
const onRoot = (q) => MAPS[q.map].roots18?.some((r) => inRect18(r, q.x, q.y));
// 上がって いる 枝: 呼べる 所まで 歩いて、呼んで、下がるのを 待つ
async function lower(l, tried, o) {
  const [a] = l, w = a.world, m = MAPS[a.s.map];
  for (const b of m.branch18 || []) {
    if (tried.has(b.id) || branchDown(w, a.s, b.id)) continue; const c = b.call.find((e) => (e.x === tile(a.s)[0] && e.y === tile(a.s)[1]) || route18(w, a.s, m.id, e.x, e.y, true)?.every((q) => q.map === m.id)); if (!c) continue;
    tried.add(b.id); if (!(await walk18(l, m.id, c.x, c.y, o, true))) continue; assert.ok(callFuura18(w, a.s, b.id), `枝 ${b.id} を 呼べる`); for (let i = 0; i < 200 && !branchDown(w, a.s, b.id); i++) await step(w, l); assert.ok(branchDown(w, a.s, b.id), `枝 ${b.id} が 下がる`); return true;
  }
  return false;
}
export async function walk18(l, map, x, y, o = {}, near = false) {
  const [lead, ...rest] = l, w = lead.world, tried = new Set(), been = new Set();
  for (let guard = 0; guard < 80; guard++) {
    const [a, b] = tile(lead.s); if (lead.s.map === map && ((a === x && b === y) || (near && Math.abs(a - x) + Math.abs(b - y) === 1))) return true;
    been.add(lead.s.map); let path = route18(w, lead.s, map, x, y, near); if (!path) { if (await lower(l, tried, o)) continue; path = map !== lead.s.map && /^c18/.test(map) && route18(w, lead.s, map, x, y, near, been); if (!path) return false; }
    for (const q of path) {
      const from = lead.s.map, [tx, ty] = q.warp ? q.warp.slice(1) : [q.x, q.y]; if (onRoot({ map: from, x: tx, y: ty })) for (let i = 0; i < 200 && (ikiAt(w.now()).up || ikiAt(w.now() + 1500).up); i++) await step(w, l);
      for (const e of [...rest, lead]) { if (e.s.map !== from || e.s.busy) { if (e !== lead) continue; break; } await stepOn(e, tx, ty, { bots: l.filter((f) => f !== e), ...o }); }
      if (q.warp && lead.s.map === q.map) DOORS.add(`${q.warp[0]} → ${q.map}`); const [nx, ny] = tile(lead.s); if (lead.s.map !== q.map || nx !== q.x || ny !== q.y) break; // 場面で 動いた: 道を 引き直す
    }
    for (const e of rest) if (e.s.map !== lead.s.map) await place(e, lead.s.map, ...tile(lead.s), 'up', { bots: l.filter((f) => f !== e), ...o }); // おくれた 家族は 追いつく
  }
  assert.fail(`${lead.s.map} ${tile(lead.s)} から ${map} ${x},${y} へ 着かない`);
}
// all の かわり: 歩く。歩けない 時は 移して、のこす
export async function go18(l, map, x, y, o = {}) {
  if (await walk18(l, map, x, y, o)) return true; const from = l[0].s.map; JUMPS.add(from !== map ? `${from} → ${map}` : `${map} の 中`); return false;
}
