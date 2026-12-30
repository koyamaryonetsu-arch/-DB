// 第6部 第2章 第2幕の しかけ（サーバー。物語の 係）※ ネタバレ注意（docs/part6/serifu-c19b.txt）。計算は shared/c19b-rules.js・形は maps/c19b-rows.js の PLAY19B
//   ・ようすは 冒険の 持ち主（リーダー）ごと・地図ごとに 1つ。セーブしない
//   ・残り足（音の 島）: 印の 石を ふむと、そこから 8秒の 足どりを 覚え、同じ 道を もう一度 歩いて、最後の 所に しばらく 立つ。1人 1つ。切れた 人・地図を 出た 人の 物は 消える
//       うすい 床で 下の 段へ 落ちても、足どり（どう 歩いたか）は 続く。下の 段は 上と 同じ 形なので、残り足は 上の 床を その 形で 歩く
//       戸・橋は、上に 人が いる 間は 閉じない。戸の 向こう・橋の 向こうの 板を ふめば、いつでも 帰れる。床が 切れたら 下の 段へ（そこから 入口へ 歩いて もどれる）
//       覚えて いる 間と 残り足が いる 間は、歩く 魔物は しかけて 来ない
//   ・ふいご（夕けむりの 島）: 囲いの 中に 人が いる 間は、その けむりは 動かない。切れて いる 人は、近くの 帰れる 所へ
//   ・ついて 来る 人が、リーダーの 所まで 歩いて 行けない まま に なったら、そばへ 連れて 行く
import { MAPS, isBlocked } from '../maps/index.js';
import { PLAY19B } from '../maps/c19b-rows.js';
import { ASHI19, blow19b, flag19b, guest19, inRoom19, safe19b, spanRows, start19b, stateFor19b, stepStone, thinAt, why19b } from '../c19b-rules.js';
import { askLetGo } from './ask-free.js';
import { throwTo } from './c18c-play.js';
import { withLead } from './follow-on.js';
import { C19B_MARK as K } from '../maps/c19b-names.js';
import { nearestFree } from './hazards.js';
import { partyOf } from './party.js';

const ownerOf = (world, s) => world.hostOf?.(s) || s, xy = (s) => [Math.floor(s.x), Math.floor(s.y)], same = (a, x, y) => a[0] === x && a[1] === y, hit = (l, x, y) => l.some((c) => same(c, x, y));
export const PLAY19B_MAPS = new Set(Object.keys(PLAY19B));
const store = (world) => (world.play19bs ||= new Map()), idOf = (world, s, map = s.map) => { const c = ownerOf(world, s)?.char?.id; return c && `${c}|${map}`; };
const fresh = (map) => ({ map, lv: start19b(PLAY19B[map]), tr: {}, thin: new Map(), door: {}, span: {}, blown: null, view: null });
function roomOf(world, s, map = s.map) { if (!PLAY19B_MAPS.has(map)) return null; const k = idOf(world, s, map); if (!k) return null; let r = store(world).get(k); if (!r) store(world).set(k, (r = fresh(map))); return r; }
const folk = (world, s, map = s.map) => { const o = ownerOf(world, s); return [...world.sessions.values()].filter((p) => p.inWorld && p.char && p.map === map && ownerOf(world, p) === o); };
const toast = (world, s, text) => world.send(s, { t: 'toast', text });
function put(world, s, x, y, text) { world.placeSession(s, s.map, x + 0.5, y + 0.5, s.dir, true); s.trapMap = s.map; s.trapSafe = world.now() + 600; if (text) toast(world, s, text); }

export const play19bFlag = (world, s, f, has) => (f.startsWith('@yoru19:') ? guest19(f, has || world.hasFlagFn(s), world.now()) : f.startsWith('@x19b:') ? flag19b(PLAY19B[s.map], PLAY19B_MAPS.has(s.map) ? viewOf(world, s) : null, f) : undefined); // わからない しるしは undefined
// ───────────── 画面へ（snap の sc19b）・しるしの 元 ─────────────
function viewOf(world, s) { const r = roomOf(world, s); return r && (r.view ||= makeView(PLAY19B[r.map], r, world.now())); }
function makeView(b, r, now) {
  if (b.rooms) return { k: { ...r.lv }, ...(r.blown ? { u: r.blown } : {}) };
  const A = b.ashi, v = { d: [], p: [], m: [], t: {}, n: {}, g: {}, f: {} };
  for (const [sid, e] of Object.entries(r.tr)) { if (e.rec) v.m.push(e.mark); v.f[sid] = e.rec ? { on: Math.max(0, Math.round(ASHI19.rec - (now - e.t0))) } : { at: e.at }; }
  for (const d of A.doors || []) { const q = r.door[d.id]; if (q?.open) v.d.push(d.id); for (const k of ['o', 'i']) if (q?.[k]) v.p.push(`${d.id}:${k}`); }
  for (const [k, c] of r.thin) v.t[k] = c.k;
  for (const p of A.spans || []) { const q = r.span[p.id]; if (!q) continue; if (q.n) v.n[p.id] = q.n; if (q.rows) v.g[p.id] = q.rows; if (q.i) v.p.push(`${p.id}:i`); }
  return v;
}
export function play19bSnap(world, s) { return PLAY19B_MAPS.has(s.map) ? viewOf(world, s) : null; }

// ───────────── 残り足 ─────────────
const SAMPLE = 90;
function begin(world, r, s, mark) { r.tr[s.id] = { who: s.id, mark: mark.id, rec: true, t0: world.now(), path: [], off: [0, 0], cut: false, last: -1e9, at: null }; }
function note(b, e, s, now) { // 今の 足どりを 1つ 覚える（落ちた 分は off で 上の 段へ なおす）
  const p = e.path.at(-1); if (e.cut) return; const x = s.x + e.off[0], y = s.y + e.off[1], X = Math.floor(x), Y = Math.floor(y), c = b.rows[Y]?.[X];
  if ((e.off[0] || e.off[1]) && (c === undefined || (b.solid.includes(c) && !thinAt(b, X, Y)))) { e.cut = true; return; } // 上には 立てない 所: 残り足は そこで 止まる
  if (p && Math.hypot(p.x - x, p.y - y) > 3) { e.cut = true; return; } e.path.push({ t: now - e.t0, x, y, d: s.dir }); // 跳んだ・運ばれた: そこまで
}
function placeOf(e, now) { // 残り足の 今の 所
  const t = now - e.t0; let a = e.path[0], n = null; for (const p of e.path) { if (p.t <= t) a = p; else { n = p; break; } } if (!a) return null;
  const u = n ? Math.min(1, (t - a.t) / Math.max(1, n.t - a.t)) : 0, go = !!n && Math.hypot(n.x - a.x, n.y - a.y) > 0.02; return [a.x + (n ? (n.x - a.x) * u : 0), a.y + (n ? (n.y - a.y) * u : 0), a.d, go ? 1 : 0].map((v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
}
function ashiTick(world, b, r, all) {
  const now = world.now(), A = b.ashi, live = all.filter((p) => !p.away && !p.flying), was = r.thin.size;
  for (const id of Object.keys(r.tr)) if (!live.some((p) => p.id === id)) delete r.tr[id]; // 切れた 人・出て 行った 人
  for (const s of live) {
    const [x, y] = xy(s), m = A.marks.find((q) => same(q.at, x, y)); if (m && s.mark19b !== m.id) begin(world, r, s, m); s.mark19b = m ? m.id : null; const e = r.tr[s.id]; if (!e?.rec) continue;
    if (now - e.t0 < ASHI19.rec) { const c = `${x},${y}`; if (now - e.last >= SAMPLE || c !== e.cell) { e.last = now; e.cell = c; /* マスが 変わった 時も（折り返した 先の マスを ぬかさない） */ note(b, e, s, now); } } else { note(b, e, s, now); e.rec = false; e.t0 = now; }
  }
  const ghosts = [], G = []; for (const [id, e] of Object.entries(r.tr)) { if (e.rec) continue; e.at = placeOf(e, now); if (!e.at || now - e.t0 > ASHI19.rec + ASHI19.stand) { delete r.tr[id]; continue; } ghosts.push([Math.floor(e.at[0]), Math.floor(e.at[1])]); G.push(`g${id}`); }
  const men = all.map(xy), feet = [...live.map(xy), ...ghosts], who = [...live.map((p) => p.id), ...G], on = (l) => feet.some(([x, y]) => hit(l, x, y));
  // 戸: 外の 板は、ふんで いる 間だけ。中の 板は、離れてから 少しの 間も。下に 人が いる 間は 閉じない
  for (const d of A.doors || []) { const q = (r.door[d.id] ||= { till: 0 }); q.o = on(d.out); q.i = on(d.in); if (q.i) q.till = now + ASHI19.hold; q.open = q.o || now < q.till || (q.open && men.some(([x, y]) => hit(d.cells, x, y))); }
  // うすい 床: 残り足が 通った マスは 少しの 間 固い。人が 乗った マスは 割れて、下の 段へ
  if (A.thin) {
    for (const [k, c] of r.thin) if (now >= c.till) r.thin.delete(k); for (const [x, y] of ghosts) if (thinAt(b, x, y)) r.thin.set(`${x},${y}`, { k: 1, till: now + ASHI19.hard });
    if (was !== r.thin.size) r.view = null; for (const s of all) breakUnder(world, b, r, s);
  }
  // 橋: 石を 順に ふむと のびる。順は 歩いた 人（残り足）ごとに 数える（後ろを ついて 来る 人が、前の 石を ふんでも くずれない）。ほかの 人が ふんだ 続きから でも よい
  //   最後に ふんだ 石に いる 間と、つぎの 石へ 行く 間だけ 残る。上に 人が いる 間は 引っこまない
  for (const p of A.spans || []) {
    const q = (r.span[p.id] ||= { n: 0, rows: 0, w: {} }); for (const k of Object.keys(q.w)) if (!who.includes(k) || now >= q.w[k].till) { if (q.w[k].on < 0) delete q.w[k]; else q.w[k].n = 0; }
    feet.forEach(([x, y], k) => {
      const i = p.stones.findIndex((c) => same(c, x, y)), top = Math.max(0, ...Object.values(q.w).map((e) => e.n)), e = q.w[who[k]]; if (i < 0) { if (e) e.on = -1; return; }
      const w = e || (q.w[who[k]] = { n: 0, on: -1, till: 0 }); if (w.on !== i) w.n = i === top && w.n <= top ? top + 1 : stepStone(p, w.n, i); w.on = i; if (!w.n || i === w.n - 1) w.till = now + (w.n === p.stones.length ? ASHI19.last : ASHI19.step);
    });
    q.n = Math.max(0, ...Object.values(q.w).map((e) => e.n)); q.i = on(p.in); if (q.i) q.far = now + ASHI19.hold; const want = now < (q.far || 0) ? p.cells.length : spanRows(p, q.n); q.rows = men.some(([x, y]) => p.cells.some((l) => hit(l, x, y))) ? Math.max(want, q.rows) : want;
  }
  // 足どりを 覚えて いる 間と、残り足が いる 間（板から 戸へ 行く 間も）: この 地図の、いっしょの 冒険の 人には、歩く 魔物が しかけない（world/monsters.js・world.js の onTouch）。戦いに なると 足どりが 切れる
  if (Object.keys(r.tr).length) for (const s of all) s.calm19 = now + ASHI19.calm;
  r.view = null;
}
// 残り足を 覚えて いる 間に、初めて 落ちた 時だけ（冒険ごとに 1度。いっしょに いる みんなの 画面に）: 上の 床の 残り足に 気づける ように
export const FALL19 = '落ちても、残り足は、\n同じ形で、上を歩く。';
function tellFall(world, s) { const o = ownerOf(world, s); if (!o.char || o.char.flags[K.ochi]) return; o.char.flags[K.ochi] = true; world.markDirty?.(); for (const p of folk(world, s)) if (!p.away) world.send(p, { t: 'toast', text: FALL19, ms: 9000 }); }
// うすい 床に 乗った 人を、下の 段へ（ついて 来る 人は、リーダーと いっしょの 段に いる 間は 落ちない）
function breakUnder(world, b, r, s) {
  const [x, y] = xy(s), k = `${x},${y}`; if (!thinAt(b, x, y) || r.thin.get(k)?.k === 1 || s.flying || s.busy) return false; const [dx, dy] = b.ashi.thin.off, old = new Map(folk(world, s).map((p) => [p, [p.x, p.y]]));
  if (s.away) { put(world, s, x + dx, y + dy); return true; } if (!throwTo(world, s, 'drop', { x: x + dx, y: y + dy })) return false; r.thin.set(k, { k: 2, till: world.now() + ASHI19.out }); r.view = null;
  if (r.tr[s.id]?.rec) tellFall(world, s);
  for (const [p, [a, c]] of old) { const q = r.tr[p.id], far = Math.hypot(p.x - a, p.y - c) > 3; if (q?.rec && far) q.off = [q.off[0] - dx, q.off[1] - dy]; } return true; // いっしょに 落ちた 人の 足どりも 続く。ずれは 段の 差 ちょうど（下で ふんだ マス ＝ 上で ふむ マス）
}

// ───────────── ふいご ─────────────
export function blow19(world, s, id) {
  const b = PLAY19B[s.map], r = roomOf(world, s), f = b?.fuigo?.find((q) => q.id === id); if (!f) return false; const now = world.now(); if (r.blown && now - r.blown.at < 700) return false; const why = why19b(r.lv, f);
  if (why) { r.blown = { id, at: now, n: (r.blown?.n || 0) + 1 }; r.view = null; toast(world, s, why === 'none' ? 'ごう。\n……けむりは、無い。' : 'ごう。\n……向こうは、もう、いっぱい。'); return false; }
  const rooms = b.rooms.filter((q) => q.id === f.from || q.id === f.to), l = folk(world, s).filter((p) => !p.away && !p.flying), up = l.find((p) => rooms.some((q) => inRoom19(q, ...xy(p)))); if (up) { const q = rooms.find((z) => inRoom19(z, ...xy(up))); toast(world, s, r.lv[q.id] === 2 ? '上に、だれかいる。' : '中に、だれかいる。'); return false; }
  r.lv = blow19b(r.lv, f); r.blown = { id, at: now, n: (r.blown?.n || 0) + 1 }; r.view = null; for (const p of folk(world, s)) settle(world, p, s); return true;
}

// ───────────── 取り残さない ─────────────
const okAt = (world, b, r, s) => { const [x, y] = xy(s); return !isBlocked(MAPS[s.map], x, y, world.hasFlagFn(s)) && (!b.rooms || safe19b(b, r.lv, x, y)); };
function settle(world, s, by = null) { // 帰れない 所・かべの 中に いる 人（切れて いた 人・サーバーを 入れ直した 後）を、帰れる 所へ
  const b = PLAY19B[s.map], r = roomOf(world, s); if (!r || s.flying || s.busy || okAt(world, b, r, s)) return false; const [x, y] = xy(s), has = world.hasFlagFn(s), map = MAPS[s.map];
  if (b.rooms && !isBlocked(map, x, y, has) && !folk(world, s).some((p) => p !== s && !p.away)) { const l = stateFor19b(b, x, y); if (safe19b(b, l, x, y)) { r.lv = l; r.view = null; return true; } } // だれも いない: ここから 帰れる 置き方に
  const f = near(b, r, map, has, x, y); if (f) { put(world, s, ...f); return true; }
  const m = by && by !== s && okAt(world, b, r, by) ? by : folk(world, s).find((p) => p !== s && !p.away && okAt(world, b, r, p)), q = m ? world.besideSpot({ map: s.map, x: m.x, y: m.y }, 0, m, s) : { x: b.start[0], y: b.start[1] }; put(world, s, Math.floor(q.x), Math.floor(q.y)); return true;
}
function near(b, r, map, has, x, y) { // 一番 近い、帰れる マス（6マス まで）
  let best = null, d = 6.5; for (let j = y - 6; j <= y + 6; j++) for (let i = x - 6; i <= x + 6; i++) { const e = Math.hypot(i - x, j - y); if (e >= d || i < 0 || j < 0 || i >= map.w || j >= map.h || map.warpAt?.has(j * map.w + i) || isBlocked(map, i, j, has) || thinAt(b, i, j) || (b.rooms && (!safe19b(b, r.lv, i, j) || b.rooms.some((q) => inRoom19(q, i, j))))) continue; d = e; best = [i, j]; }
  if (best) return best; const f = nearestFree(map, x, y, has); return f && Math.hypot(f.x - x, f.y - y) < 8 ? [f.x, f.y] : null;
}
function bring(world, s) { // ついて 来る 人: リーダーの 所まで 歩いて 行けない まま なら、そばへ
  const p = s.follow && !s.away && !s.busy && !s.flying && partyOf(world, s), lead = p && p.leader !== s.id && world.sessions.get(p.leader); if (!lead || lead.away || lead.map !== s.map || lead.flying || withLead(world, s)) { s.lost19b = 0; return; }
  const now = world.now(); s.lost19b ||= now; if (now - s.lost19b < ASHI19.lead || !askLetGo(world, s)) return; s.lost19b = 0; const [x, y] = xy(lead); if (thinAt(PLAY19B[s.map], x, y)) return; const q = world.besideSpot({ map: lead.map, x: lead.x, y: lead.y }, 0, lead, s); put(world, s, Math.floor(q.x), Math.floor(q.y));
}

// ───────────── world.js・traps.js から ─────────────
export function play19bTick(world) {
  const by = new Map(); for (const s of world.sessions.values()) { if (!s.inWorld || !s.char || !PLAY19B_MAPS.has(s.map)) { if (s.mark19b) s.mark19b = null; continue; } const r = roomOf(world, s); if (r) (by.get(r) || by.set(r, []).get(r)).push(s); }
  for (const [r, l] of by) { const b = PLAY19B[r.map]; if (b.ashi) ashiTick(world, b, r, l); if (r.blown && world.now() - r.blown.at > 1500) { r.blown = null; r.view = null; } for (const s of l) if (!settle(world, s)) bring(world, s); }
  if (world.play19bs) for (const r of world.play19bs.values()) if (!by.has(r) && PLAY19B[r.map].ashi && Object.keys(r.tr).length + r.thin.size) Object.assign(r, fresh(r.map)); // だれも いない 音の 島は、はじめの 形に もどる（けむりは そのまま）
}
export function play19bInteract(world, s, tx, ty) { // ふいご: 後ろに 立って いれば、どちらを 向いて いても 押せる
  const b = PLAY19B[s.map], [x, y] = xy(s), f = b?.fuigo?.find((q) => same(q.stand, x, y) || (same(q.at, tx, ty) && Math.hypot(q.stand[0] - x, q.stand[1] - y) <= 1.5)); if (!f) return false; blow19(world, s, f.id); return true;
}
export function play19bStep(world, s, map) { // わなの 決まり（world/traps.js）: うすい 床・段から 下りる
  const b = PLAY19B[map.id], r = roomOf(world, s), [x, y] = xy(s); if (!r) return false; if (b.ashi?.thin) return breakUnder(world, b, r, s);
  for (const d of b.drops || []) if (x >= d.x && y >= d.y && x < d.x + d.w && y < d.y + d.h) return throwTo(world, s, 'drop', { x: d.to[0], y: d.to[1] }); return false;
}
// 場面の 中だけ、一つ目の 戸を しばらく 開けて おく（2-3 で ノクトが やって 見せる 時）
function demo19(world, s, ms) { const r = roomOf(world, s), d = PLAY19B[s.map]?.ashi?.doors?.[0]; if (!r || !d) return; (r.door[d.id] ||= {}).till = world.now() + ms; r.view = null; }
export const PLAY19B_API = { room: roomOf, blow: blow19, folk, demo: demo19 }; // 台本・テストから（world.play19b）
