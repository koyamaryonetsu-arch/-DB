// 第6部 第1章 第4幕「からの巣」の しかけ（サーバー。物語の 係）※ ネタバレ注意（docs/part6/plan-c18d.md の 3章）。きまりは shared/c18d-rules.js
//   ・フウラの 重さ: フウラの いる 所は 冒険の 持ち主（リーダー）ごとに 1つ。セーブしない（サーバーを 入れ直すと、家族の 少し 先から）。黒い 枝だけは 印に のこる
//       前を 歩く（止まって 振り返る）→ 呼ばれたら 止まり木へ → 枝が 下がる → ほかの 枝へ 呼ばれるか、みんなが 先へ 行くと 降りる（白い 枝は もどる）
//       まだ 上がって いる 枝の 手前では 先へ 行かない。呼び直しは いつでも・だれでも。枝が もどる 時に 上に いた 人は 近くへ（unstickAll）
//   ・落ちる 巣・葉の 船・根の 橋: わなの 決まり（world/traps.js の stepTrap から。話の 間は そちらで はぶいて ある）
//   しるし（セーブしない）: '@fw<番号>' … 枝が 下がって いる・'@fuu18d' … フウラが この 地図に いる
import { MAPS } from '../maps/index.js';
import { TRAP_REST, trapDamage } from '../data/traps.js';
import { C18D as C, C18D_MAP as W, C18D_MAP_IDS } from '../maps/c18d-flags.js';
import { C18C_MAP } from '../maps/c18c-flags.js';
import { C18D_MARK as K } from '../maps/c18d-names.js';
import { T } from '../tiles.js';
import { FALL18D, dir18, fallAt, ikiAt, span18, track18 } from '../c18d-rules.js';
import { inRect18 } from '../c18c-rules.js';
import { hurtWalkers } from './party-hurt.js';
import { unstickAll } from './hazards.js';
import { throwTo } from './c18c-play.js';
import { runScript } from './scripts.js';

const WALK = 4.4, HURRY = 6.4, AHEAD = 4.5, NEAR = 7, SETTLE = 700; // 速さ（マス／秒）・家族の どれだけ 先か・止まる 近さ・とまってから 枝が 下がる まで
const store = (world) => (world.fuura18 ||= new Map()), ownerOf = (world, s) => world.hostOf?.(s) || s, keyOf = (world, s) => ownerOf(world, s)?.char?.id;
const MARK_OF = { 1: K.b1, 3: K.b3, 5: K.b5, 6: K.b6 }, IDS = new Set(C18D_MAP_IDS), WALKS = new Set([W.n1, W.n2, W.n3, W.t1, W.t2]);
const branches = () => [W.n1, W.n2, W.n3].flatMap((m) => MAPS[m]?.branch18 || []), branchOf = (id) => branches().find((b) => b.id === id) || null, mapOfBranch = (id) => [W.n1, W.n2, W.n3].find((m) => MAPS[m]?.branch18?.some((b) => b.id === id));
const flagsOf = (world, s) => ownerOf(world, s)?.char?.flags || {};
export const branchDown = (world, s, id) => { const b = branchOf(id); if (!b) return false; if (b.c === 'k' && flagsOf(world, s)[MARK_OF[id]]) return true; const st = store(world).get(keyOf(world, s)); return !!st && st.seat === id && st.down; };
// 前を 歩いて いる 間（5 の 後〜7 の 終わり・8 の 間〜ボスの 前）。ほかの 時は、呼ばれた 間だけ
const leads = (f, map) => (map === W.n1 || map === W.n2 || map === W.n3 ? !!f[C.told] && !f[C.nest] : map === W.t1 || map === W.t2 ? !!f[C.nest] && !f[C.iki] : false);

export function play18dFlag(world, s, f) {
  if (f === '@fuu18d') { const st = store(world).get(keyOf(world, s)); return !!st && st.map === s.map; }
  if (f === '@homo18d') return homoUp(world, s);
  const lo = /^@lo(\d)$/.exec(f); if (lo) return !!flagsOf(world, s)[C.kari] && !flagsOf(world, s)[K[`s${lo[1]}`]] && !carriersOf(world, s).some(([, n]) => n === Number(lo[1]));
  const m = /^@fw(\d+)$/.exec(f); return m ? branchDown(world, s, Number(m[1])) : span18(f, (k) => flagsOf(world, s)[k]);
}
// 年寄りの 帆守り: 初めての 夜の 後、家族の だれかが うろに いる 間は、うろに いる（帆の 上には いない）
const homoUp = (world, s) => { if (!flagsOf(world, s)[K.yoru]) return false; const o = ownerOf(world, s); for (const p of world.sessions.values()) if (p.map === W.top && p.inWorld && ownerOf(world, p) === o) return true; return false; };
export function play18dSnap(world, s) {
  if (s.map === C18C_MAP.s1) return homoUp(world, s) ? { ho: 1 } : null;
  if (!IDS.has(s.map)) return null; const st = store(world).get(keyOf(world, s)), here = st && st.map === s.map;
  const fw = (MAPS[s.map].branch18 || []).filter((b) => branchDown(world, s, b.id)).map((b) => b.id);
  const su = WALKS.has(s.map) ? carriersOf(world, s) : []; return { fw, ...(su.length ? { su } : {}), ...(here ? { fu: [Math.round(st.x * 100) / 100, Math.round(st.y * 100) / 100, st.dir, st.pose, st.mv ? 1 : 0] } : {}) };
}
// より道1: 落ちた 巣を 背負って いる 人（1人 1つ。セーブしない。森を 出る・切れると、元の 所へ もどって いる）→ [[人の id, 番号], …] 家族の 分
const NESTMAP = new Set([W.n1, W.n2, W.n3]);
export const carry18 = (world, s) => { const n = s && world.su18?.get(s.id); if (!n) return 0; if (NESTMAP.has(s.map) && s.inWorld && !s.away && !flagsOf(world, s)[K[`s${n}`]]) return n; world.su18.delete(s.id); return 0; };
export const setCarry18 = (world, s, n) => { (world.su18 ||= new Map()); if (n) world.su18.set(s.id, n); else world.su18.delete(s.id); };
function carriersOf(world, s) { if (!world.su18?.size) return []; const o = ownerOf(world, s), out = []; for (const id of [...world.su18.keys()]) { const p = world.sessions.get(id); if (!p) { world.su18.delete(id); continue; } if (ownerOf(world, p) === o) { const n = carry18(world, p); if (n) out.push([p.id, n]); } } return out; }
// 台本から: フウラを 止まり木へ 呼ぶ
export function callFuura18(world, s, id) {
  const b = branchOf(id), owner = ownerOf(world, s), key = keyOf(world, s), map = mapOfBranch(id); if (!b || !key || s.map !== map) return false;
  let st = store(world).get(key); if (st?.seat === id) return true;
  if (!st || st.map !== map) { const q = MAPS[map].lead18[0], far = Math.hypot(q[0] - b.perch.x, q[1] - b.perch.y) > 16; st = fresh(map, far ? b.perch.x + 7 : q[0] + 0.5, far ? b.perch.y + 1.5 : q[1] + 0.5); store(world).set(key, st); }
  drop(world, owner, st); Object.assign(st, { seat: id, down: false, at: 0, pose: 'aruku', by: world.now() }); return true;
}
const fresh = (map, x, y) => ({ map, x, y, dir: 'up', pose: 'furi', mv: false, seat: 0, down: false, at: 0, wait: 0 });
function drop(world, owner, st) { // 枝から 降りる（白い 枝は もどる）
  const was = st.down && branchOf(st.seat)?.c === 'w'; Object.assign(st, { seat: 0, down: false, at: 0 }); if (was) unstickAll(world, owner);
}
const tracks = new Map();
function trackOf(m, more) { const k = `${m.id}${more ? '+' : ''}`; let t = tracks.get(k); if (!t) tracks.set(k, (t = track18(more && m.lead18b ? [...m.lead18, ...m.lead18b] : m.lead18))); return t; }
// 道の とちゅうの、まだ 上がって いる 枝の 手前
//   家族の だれかが もう 上に いる 枝では 止まらない: くちばしと 足で 登って、また 前へ 出る（白い 枝は 降りると もどるので、前は 下に のこった まま だった）
function stopAt(world, m, t, l) {
  const s = l[0], up = l.filter((q) => !q.away).map((q) => ({ y: q.y, p: t.near(q.x, q.y).p }));
  let end = t.len; for (const b of m.branch18 || []) { if (branchDown(world, s, b.id)) continue; for (let p = 0; p <= t.len; p += 0.5) { const q = t.at(p); if (q.x >= b.x && q.x <= b.x + 2 && q.y >= b.y && q.y <= b.y + b.h) { if (!up.some((u) => u.p >= p + b.h && u.y < b.y)) end = Math.min(end, Math.max(0, p - 2)); break; } } } return end;
}
// 待つ 所: 枝の 橋の 上と、体（よこ 3マス・上へ 3マスの 絵）で はしご・出口・宝箱を かくす 所では 待たない。少し 手前か、上まで 登りきる
const BODY = { w: 1.4, up: 3 }, spots = new WeakMap();
export function spots18(m, t) { // 道の 0.25マスごとに: 待って よい 所か
  let l = spots.get(t); if (l) return l; l = [];
  for (let p = 0; p <= t.len; p += 0.25) {
    const q = t.at(p), hit = (x, y, w = 1, h = 1) => x < q.x + BODY.w && x + w > q.x - BODY.w && y < q.y + 0.2 && y + h > q.y - BODY.up; let ok = !m.warps.some((e) => hit(e.x, e.y, 1, 3)) && !(m.chests || []).some((e) => hit(e.x, e.y)) && !(m.branch18 || []).some((b) => q.x >= b.x && q.x < b.x + b.w && q.y >= b.y && q.y < b.y + b.h);
    for (let y = Math.floor(q.y - BODY.up); ok && y <= q.y + 0.2; y++) for (let x = Math.floor(q.x - BODY.w); x <= q.x + BODY.w; x++) if (m.tiles[y * m.w + x] === T.C18D_LADDER && hit(x, y)) ok = false;
    l.push(ok);
  }
  spots.set(t, l); return l;
}
function restAt(m, t, goal, best, end) { // 0.6 手前で 止まる ことも ある ので、そこまで 空いて いる 所
  const l = spots18(m, t), ok = (i) => l[i] && l[i - 1] !== false && l[i - 2] !== false && l[i - 3] !== false, g = Math.round(goal * 4), e = Math.floor(end * 4); if (ok(g)) return goal;
  let lo = g, hi = g; while (lo >= 0 && !ok(lo)) lo--; while (hi <= e && !ok(hi)) hi++;
  if (lo >= 0 && (lo / 4 - best >= 1.5 || (hi > e && end >= t.len))) return lo / 4; return hi > e ? goal : hi / 4;
}
function step(st, x, y, sp, dt) { // (x, y) へ 歩く。着いたら true
  const dx = x - st.x, dy = y - st.y, d = Math.hypot(dx, dy), n = sp * dt / 1000; if (d <= n || d < 0.05) { st.x = x; st.y = y; st.mv = false; return true; }
  st.x += dx / d * n; st.y += dy / d * n; st.dir = dir18(dx, dy, st.dir); st.mv = true; return false;
}
const climbing = (m, st) => (m.branch18 || []).some((b) => st.y > b.y - 0.5 && st.y < b.y + b.h + 0.5) || (!!m.leaves18 && st.mv && st.dir === 'up');
export function mapTick18d(world, ms, players, dt) {
  const id = players[0]?.map; if (!WALKS.has(id)) return; const m = MAPS[id]; if (!m) return;
  const groups = new Map(); for (const p of players) { const o = ownerOf(world, p), k = o?.char?.id; if (k && !p.flying) (groups.get(k) || groups.set(k, { o, l: [] }).get(k)).l.push(p); }
  for (const [key, { o, l }] of groups) {
    const f = o.char.flags || {}, lead = leads(f, id); let st = store(world).get(key); const t = trackOf(m, id === W.n3 ? f[C.kari] : f[K.twig]);
    if (st && st.map !== id) { // ほかの 地図に いる: 呼ばれて とまって いる 間は そのまま。家族が 分かれて いる 時は、リーダーの いる 地図へ
      if (!lead || (WALKS.has(o.map) && o.inWorld && o.map !== id) || (st.seat && [...world.sessions.values()].some((p) => p.inWorld && p.map === st.map && keyOf(world, p) === key))) continue; st = null;
    }
    if (!st) { if (!lead) continue; const fam = Math.max(...l.map((p) => t.near(p.x, p.y).p)), end = stopAt(world, m, t, l), q = t.at(restAt(m, t, Math.min(end, fam + AHEAD), fam, end)); st = fresh(id, q.x, q.y); store(world).set(key, st); }
    if (st.seat) seatStep(world, o, l, m, st, dt, lead); else if (lead) leadStep(world, l, m, t, st, dt); else { st.wait += dt; if (st.wait > 2600 && !l.some((p) => p.busy)) store(world).delete(key); }
  }
}
function seatStep(world, o, l, m, st, dt, lead) {
  const b = branchOf(st.seat), x = b.perch.x + 0.5, y = b.perch.y + 0.5;
  if (!st.at) { st.pose = climbing(m, st) ? 'nobori' : 'aruku'; if (step(st, x, y, HURRY, dt)) { st.at = world.now(); st.pose = 'eda'; st.dir = b.x + 1 > b.perch.x ? 'right' : 'left'; } return; }
  st.pose = 'eda'; st.mv = false;
  if (!st.down && world.now() - st.at >= SETTLE) { st.down = true; if (b.c === 'k') { o.char.flags[MARK_OF[b.id]] = true; world.markDirty?.(); } }
  if (!st.down) return;
  // みんなが 上の 段へ 行った・遠くへ はなれた: 降りて、また 前へ（黒い 枝は、下がったら すぐ）
  const past = l.every((p) => p.y < b.y - 2.5 || Math.hypot(p.x - x, p.y - y) > 15); if (past || (b.c === 'k' && world.now() - st.at > 2600)) { drop(world, o, st); st.wait = lead ? 0 : 1500; }
}
function leadStep(world, l, m, t, st, dt) {
  const free = l.filter((p) => !p.away), fam = (free.length ? free : l).map((p) => t.near(p.x, p.y)), best = fam.reduce((a, q) => (q.p > a.p ? q : a), fam[0]), end = stopAt(world, m, t, l), me = t.near(st.x, st.y), goal = restAt(m, t, Math.min(end, best.p + AHEAD), best.p, end);
  const close = Math.min(...l.map((p) => Math.hypot(p.x - st.x, p.y - st.y)));
  if (me.d > 0.6) { const q = t.at(Math.min(me.p, end)); st.pose = 'nobori'; st.wait = 0; step(st, q.x, q.y, HURRY, dt); return; } // 止まり木から、一番 近い 道へ（先へは、道を 歩いて）
  if (me.p < goal - 0.6 && (close < NEAR || st.wait > 400 || spots18(m, t)[Math.round(me.p * 4)] === false)) { // 待てない 所（はしごの 前など）では、離れて いても 進みきる
    const q = t.at(Math.min(goal, me.p + 0.9)); step(st, q.x, q.y, best.p > me.p ? HURRY : WALK, dt); st.pose = climbing(m, st) ? 'nobori' : 'aruku'; st.wait = 0; return; }
  if (me.p < goal - 0.6) st.wait += dt; else st.wait = 0;
  st.mv = false; const p = l.reduce((a, q) => (Math.hypot(q.x - st.x, q.y - st.y) < Math.hypot(a.x - st.x, a.y - st.y) ? q : a), l[0]); st.dir = dir18(p.x - st.x, p.y - st.y, st.dir); st.pose = me.p >= end - 0.7 && end < t.len ? '' : 'furi';
}
// 台本の 後: フウラの いる 所を 決め直す（n … 地図の 名前。null … 消す）
export function setFuura18(world, s, map, x, y, o = {}) { const key = keyOf(world, s); if (!key) return; if (!map) store(world).delete(key); else store(world).set(key, { ...fresh(map, x, y), ...o }); }
export const fuuraAt18 = (world, s, n) => { if (!n.fuura18) return null; const st = store(world).get(keyOf(world, s)); return st && st.map === s.map ? st : null; }; // world.js の onInteract（人の いる 所）

// ───────────── 落ちる 巣・葉の 船・根の 橋・下りる ─────────────
export const FALL_TEXT18 = '古い巣が、落ちて来た！\n羽だらけで、足がおそい。', PLAY18D_MAPS = WALKS;
const HIT_AT = 420; // 落ち始めてから 当たる まで（画面の 絵と そろえる）
export function stepPlay18d(world, s, map, tail = false) { // tail … 「ついていく」の 人（落ちる 巣には 当てない）
  const now = world.now(), x = Math.floor(s.x), y = Math.floor(s.y), d = map.drops18?.find((q) => inRect18(q, x, y)); if (d) return throwTo(world, s, 'drop', d.to);
  if (map.leaves18) {
    const up = ikiAt(now).up; if (!up || !ikiAt(now - 300).up) return false; // 上がり始めの すぐは 待つ（絵と そろえる）
    const v = map.leaves18.find((q) => inRect18(q, x, y)); if (v) return throwTo(world, s, 'leaf', v.to); const r = map.roots18?.find((q) => inRect18(q, x, y)); return r ? throwTo(world, s, 'lift', r.to) : false;
  }
  if (tail) return false; const t = map.falls18?.find((q) => inRect18(q, x, y)); if (!t || !(fallAt(t, now) === 2 && fallAt(t, now - HIT_AT) === 2) || (s.slowUntil || 0) > now) return false;
  s.slowUntil = now + FALL18D.slow; s.trapSafe = now + Math.max(TRAP_REST, FALL18D.slow);
  world.send(s, { t: 'hurt', kind: 'trap', trap: 'fall18', text: FALL_TEXT18, dmg: hurtWalkers(world, s, (max) => trapDamage(max, FALL18D.rate)), slow: FALL18D.slow });
  const c = ownerOf(world, s).char; if (!c.flags[K.hit]) s.feather18 = now; return true;
}
export function tick18d(world) { // 初めて 当たった 後の ひとこと（1回だけ）
  for (const s of world.sessions.values()) if (s.feather18 && !s.busy && s.inWorld && world.now() - s.feather18 > 700) { s.feather18 = 0; const c = ownerOf(world, s)?.char; if (c && !c.flags[K.hit] && MAPS[s.map]?.falls18) runScript(world, s, 'c18d_hit'); }
}
export const PLAY18D = { call: callFuura18, down: branchDown, set: setFuura18, carry: carry18, setCarry: setCarry18 };
