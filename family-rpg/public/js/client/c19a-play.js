// 第6部 第2章 第1幕の しかけの 見え方・音（物語の 係。サーバーは shared/world/c19a-play.js・計算は shared/c19a-rules.js）※ ネタバレ注意
//   ・snap の sc19 … 育つ道・水路 { s 種, b 板, e 植えた はし, r 流れて いる 葉の 舟 }・根の 海 { o: { x, y, d 向き, mv, c こいで いる 人, m 乗って いる 人 } } → しるし '@s19:…' など（field.hasFlag。答えは サーバーと 同じ flag19）
//   ・葉の 舟: 乗って いる 間は 歩けない。左右の ボタンは 舟の 向きを えらぶ（画面で 見えて いる 方へ）。着く 所は サーバーが 決める
//   ・根の 海の 舟: 家族は みんな 同じ 舟。こいで いる 人の 画面が 動かし、ほかの 人の 画面は ついて 行く。こぐ 人が 止まって いれば、だれでも こげる
//   ・種が 舞った 後・雨が やんだ 後の 地面（map.skin19）: タイルを まとめて 替える（通れる 所は 同じ）
import { BOAT19, boatAt19, flag19, span19, ride19, seat19, sideOf19 } from '../shared/c19a-rules.js';
import { TS } from './render/tiles.js';

const near = (f, x, y) => Math.hypot(x - f.me.x, y - f.me.y) < 7, sfx = (f, id) => f.game.audio?.sfx(id);
export function notePlay19(f, d) { // snap の sc19 が 来た
  f.kug19 = !!d?.k; // クガは 船着き場に いる
  const was = f.sc19?.map === f.mapId ? f.sc19 : null, st = d?.s ? { seeds: d.s, boards: d.b, ends: d.e } : null; f.sc19 = d ? { map: f.mapId, st, o: d.o || null } : null;
  if (st && was?.st && f.me) { // 育った・抜けた・水が うつった
    for (const s of f.map.play19?.soils || []) { const on = (q) => flag19(f.map.play19, q, `@s19:${s.id}`) || ['h', 'l', 'f'].some((k) => flag19(f.map.play19, q, `@g19:${s.id}:${k}`)); if (on(st) !== on(was.st) && (near(f, ...s.a) || near(f, ...s.b))) sfx(f, on(st) ? 'c18d_eda' : 'c15b_rustle'); }
    if (JSON.stringify(st.boards) !== JSON.stringify(was.st.boards)) { sfx(f, 'c18a_haul'); f.shakeT = Math.max(f.shakeT || 0, 160); }
  }
  const r = d?.r, run = r && f.map.play19?.runs?.find((q) => q.id === r.id); if (!run) { f.ride19 = null; return; }
  const t0 = f.time - r.t, old = f.ride19; f.ride19 = old?.run === run && old.map === f.mapId && Math.abs(old.t0 - t0) < 1500 ? { ...old, t0: old.t0 + (t0 - old.t0) * 0.15, first: r.b, picks: { ...r.p, ...(f.time - old.sent < 400 ? old.picks : {}) }, m: r.m } : { run, map: f.mapId, t0, first: r.b, picks: r.p, m: r.m, sent: -1e9 };
}
export const play19FieldFlag = (f, k) => (k === '@kug19' ? !!f.kug19 : k === '@okum19' ? span19(k, (q) => f.hasFlag(q)) : k.startsWith('19:', 2) ? (f.sc19?.map === f.mapId && f.sc19.st ? flag19(f.map.play19, f.sc19.st, k) : flag19(f.map?.play19, null, k)) : undefined);

const riding = (f) => { const r = f.ride19; return r && r.map === f.mapId && r.m.includes(f.game.sid) ? r : null; }, boatNow = (f, r) => { const v = ride19(r.run, r.first, r.picks); return { v, b: boatAt19(v, r.run, Math.max(0, (f.time - r.t0) / 1000 - BOAT19.wait)) }; };
const seaOf = (f) => (f.map?.boat19 && f.sc19?.map === f.mapId ? f.sc19.o : null);
export const inBoat19 = (f) => !!f.map?.boat19 || !!riding(f);
// 歩く 向きの 入力（field.update から）→ 使って よい 分
export function input19(f, ix, iy, canMove) {
  const r = riding(f), hold = Math.hypot(ix, iy) > 0.35;
  if (r) { const j = hold && canMove && !f.followAuto ? boatNow(f, r).b.joint : '', d = j && sideOf19(r.run, j, ix, iy); if (d && r.picks[j] !== d) { r.picks = { ...r.picks, [j]: d }; r.sent = f.time; f.game.net.send({ t: 'c19', k: 'side', j, d }); sfx(f, 'c18a_creak'); } return [0, 0]; }
  if (!f.map?.boat19) return [ix, iy]; const o = seaOf(f), me = f.game.sid; if (!o || f.followAuto) { f.steer19 = false; return [0, 0]; }
  if (o.c && o.c !== me && !(f.steer19 && f.time - f.steerAt19 < 700)) { f.steer19 = false; return [0, 0]; } // ほかの 人が こいで いる
  if (!hold) { if (!o.c) f.steer19 = false; return [0, 0]; } if (!f.steer19) { f.steer19 = true; f.steerAt19 = f.time; if (o.c !== me) { f.me.x = o.x; f.me.y = o.y; } } return [ix, iy];
}
export const quiet19 = (f) => !!riding(f) || (!!f.map?.boat19 && !f.steer19 && !f.lastSent.moving && !f.lastSent.follow === !f.game.follow); // 今は 居場所を 送らない（舟が 運んで いる）

export function updatePlay19(f, dt = 16) { // 毎コマ（ほかの 人の 場所を 決めた 後）
  const m = f.map; f.seat19 = null; if (!m || !f.me) return; skin(f, m); const r = f.ride19?.map === f.mapId ? f.ride19 : null, o = seaOf(f), k = Math.min(1, Math.min(60, dt) / 130); f.boats19 = [];
  const seat = (sid, i, x, y, d) => { const q = seat19(i, d), at = { x: x + q.x, y: y + q.y }; if (sid === f.game.sid) { f.seat19 = at; f.me.dir = d; f.me.moving = f.me.running = false; } else { const p = f.others.get(sid); if (p) { p.x = at.x; p.y = at.y; p.dir = d; p.moving = false; } } };
  if (r) {
    const { v, b } = boatNow(f, r), i = Math.min(v.cells.length - 2, Math.floor(Math.max(0, (f.time - r.t0) / 1000 - BOAT19.wait) * BOAT19.speed)), a = v.cells[i], c = v.cells[i + 1], dx = c[0] - a[0], dy = c[1] - a[1], d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy < 0 ? 'up' : 'down';
    f.boats19.push({ k: 'happa', x: b.x, y: b.y, d }); if (r.m.includes(f.game.sid)) { f.me.x = b.x; f.me.y = b.y; } r.m.forEach((sid, n) => seat(sid, n, b.x, b.y, d)); r.joint = b.joint;
  }
  if (o) {
    if (!f.steer19) { const far = Math.hypot(o.x - f.me.x, o.y - f.me.y) > 5; f.me.x = far ? o.x : f.me.x + (o.x - f.me.x) * k; f.me.y = far ? o.y : f.me.y + (o.y - f.me.y) * k; }
    const d = f.steer19 ? f.me.dir : o.d; f.boats19.push({ k: 'boat', x: f.me.x, y: f.me.y, d }); o.m.forEach((sid, n) => seat(sid, n, f.me.x, f.me.y, d));
    if (o.mv || f.steer19) { f.oar19 = (f.oar19 || 0) - dt; if (f.oar19 <= 0) { f.oar19 = 1150; sfx(f, 'c18a_creak'); } } else f.oar19 = 200;
    for (const p of f.others.values()) if (!o.m.includes(p.sid)) f.boats19.push({ k: 'boat', x: p.x, y: p.y, d: p.dir || 'down' }); // ほかの 冒険の 舟
  }
}
function skin(f, m) {
  const s = m.skin19, on = !!s && !!f.hasFlag(s.flag), dirty = !!s && !!m.skinOn19 !== on, r = m.room19, into = !!r && f.me.x >= r.x && f.me.y >= r.y && f.me.x < r.x + r.w && f.me.y < r.y + r.h;
  if (!dirty && !!m.roomOn19 === into) return; if (m.roomOn19) { Object.assign(m, m.roomOn19); m.roomOn19 = null; }
  if (dirty) {
    const to = on ? s.swap : new Map([...s.swap].map(([a, b]) => [b, a])), t = (v) => to.get(v) ?? v;
    m.skinOn19 = on; m.tiles = m.tiles.map(t); for (const g of m.gates) { g.open = t(g.open); g.closed = t(g.closed); } if ('weather' in s) { s.was ??= m.weather; m.weather = on ? s.weather : s.was; } if (s.outside) { s.out0 ??= m.outside; m.outside = on ? s.outside : s.out0; } if (s.day) m.dayNight19 = on;
  }
  if (into) roomSkin(m, r); m.gateAt = undefined; m._render = null; f.sceneMem = null;
}
// 同じ 地図の 中の 部屋（map.room19 … { x, y, w, h, tile, look }。夕けむりの 島の 宿）: 中に いる 間は、部屋の 外の 地面・物・空を 出さない（家の 中だけの 地図と 同じ 見え方に）。通れる・通れないは、部屋の 中では 変わらない
export const outRoom19 = (m, x, y) => !!m?.roomOn19 && !(x >= m.room19.x && y >= m.room19.y && x < m.room19.x + m.room19.w && y < m.room19.y + m.room19.h); // 中に いる 間、外の 人・魔物も 出さない（field.js の inSight・offStage）
function roomSkin(m, r) {
  const inn = (x, y) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h, keep = {}; for (const k of ['tiles', 'gates', 'scenery', 'prints', ...Object.keys(r.look)]) keep[k] = m[k];
  Object.assign(m, r.look, { tiles: m.tiles.map((v, i) => (inn(i % m.w, Math.floor(i / m.w)) ? v : r.tile)), gates: m.gates.filter((g) => inn(g.x, g.y)), scenery: (m.scenery || []).filter((q) => inn(q.x, q.y)), prints: (m.prints || []).filter((q) => inn(q.x, q.y)) }); m.roomOn19 = keep;
}
export const rides19 = (f, sid) => !!f.ride19 && f.ride19.map === f.mapId && f.ride19.m.includes(sid); // 舟の 上: 後ろに 続く 仲間は 描かない

// ───── 絵 ─────  舟（人の 手前に 重ねる。中に すわって 見える）・えらぶ 向きの 矢じるし
const BACK = 1.2, VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
function things(f) {
  const l = (f.boats19 || []).flatMap((b, i) => { const o = { k: `c18x_c19${b.k}_${b.d}`, x: b.x, y: b.y + (b.d === 'left' || b.d === 'right' ? 0.42 : 0.62), up: 0 }; return [{ ...o, id: `boatb${i}`, k: `${o.k}_b`, back: true }, { ...o, id: `boat${i}` }]; }); // back … 中と 向こうの ふち（同じ 場所で、乗って いる 人の 後ろ）
  for (const q of f.map?.play19?.runs || []) if (!(f.ride19?.map === f.mapId && f.ride19.run.id === q.id) && !f.actors?.has('hs')) { const [[x, y], [a, b]] = q.trunk, d = a > x ? 'right' : a < x ? 'left' : b < y ? 'up' : 'down'; l.push({ id: `moor${q.id}`, k: `c18x_c19happa_${d}_all`, x: x + 1, y: y + 1.5, up: 0 }); } // 乗り場で まって いる 葉の 舟（場面 4-2 の 間は 役者の 'hs'）
  const r = riding(f); if (r?.joint) {
    const j = r.run.joints.find((q) => q.id === r.joint), side = r.picks[j.id] || r.first[j.id], n = 1 + Math.sin(f.time / 170) * 0.12;
    for (const a of Object.values(r.run.arms)) { if (a.joint !== j.id) continue; const [x, y] = a.path[0], dx = Math.sign(x - j.at[0]), dy = Math.sign(y - j.at[1]), d = Object.keys(VEC).find((q) => VEC[q][0] === dx && VEC[q][1] === dy) || 'down'; l.push({ id: `ya${a.side}`, k: `c18x_c19ya_${d}${a.side === side ? 1 : 0}`, x: j.at[0] + 1 + dx * 2.1 * n, y: j.at[1] + 1.2 + dy * 2 * n, up: 0.2, top: true }); }
  } return l;
}
export function objs19_2D(f, objs, camX, camY, art) { for (const o of things(f)) if (f.inSight(o.x, o.y, 4)) objs.push({ y: o.top ? 1e6 : o.y - (o.back ? BACK : 0), draw: () => f.drawAt(art(o.k), o.x, o.y - o.up, camX, camY, false) }); }
export function objs19_3D(f, out, art) { for (const o of things(f)) if (f.inSight(o.x, o.y, 4)) out.push({ key: `c19:${o.id}`, canvas: art(o.k), x: o.x, y: o.y, lift: o.up - (o.top ? 0 : 0.12), shadow: false, ...(o.top ? { front: 1 } : o.back ? { front: -BACK } : {}) }); }
export function on19(g, m) { if (m.k !== 'moya') return; const f = g.field; if (f) { f.steer19 = false; if (f.sc19) f.sc19.o = null; } g.audio?.sfx('c18c_kaze'); } // もやの 中で 向きが もどった
