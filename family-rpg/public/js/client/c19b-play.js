// 第6部 第2章 第2幕の しかけの 見え方・音（物語の 係。サーバーは shared/world/c19b-play.js・計算は shared/c19b-rules.js）※ ネタバレ注意
//   ・snap の sc19b … 音の 島 { d 戸, p 板, m 印の 石, t うすい 床, n 石の 数, g 橋の 列, f { 人: { on 覚える のこり } か { at [x, y, 向き, 歩いて いる] } } }・夕けむりの 島 { k 囲い, u 今 吹いた ふいご }
//   ・板・印の 石・うすい 床・順に ふむ 石は、床の 上に タイルを 1まい 重ねるだけ（通れる・通れないは 変わらない。立体の 地面を 作り直さない）
//   ・残り足: その 人の 絵を、金色に うすく
import { T } from '../shared/tiles.js';
import { ASHI19, flag19b, guest19 } from '../shared/c19b-rules.js';
import { playerSprite } from './field.js';
import { shownEquip } from '../shared/look-equip.js';
import { ground19b } from './render/c19b-ground.js';
import { TS, frameOf, tileCanvas } from './render/tiles.js';
import { C19B_MARK as K } from '../shared/maps/c19b-names.js';

const near = (f, [x, y], r = 9) => Math.hypot(x - f.me.x, y - f.me.y) < r, sfx = (f, id) => f.game.audio?.sfx(id), viewOf = (f) => (f.sc19b?.map === f.mapId ? f.sc19b.v : null);
export const play19bFieldFlag = (f, k) => (k.startsWith('@yoru19:') ? guest19(k, (q) => f.hasFlag(q), Date.now()) : k.startsWith('@x19b:') ? flag19b(f.map?.play19b, viewOf(f), k) : undefined);
export function notePlay19b(f, v) { // snap の sc19b が 来た
  if (!v) { f.sc19b = null; f.foot19 = null; return; } const was = viewOf(f), A = f.map?.play19b?.ashi; f.sc19b = { map: f.mapId, v }; if (!f.me || !f.map?.play19b) return;
  if (v.f) { const m = (f.foot19 ||= new Map()); for (const id of m.keys()) if (!v.f[id]?.at) m.delete(id); for (const [id, q] of Object.entries(v.f)) if (q.at) { const [x, y, d, mv] = q.at, o = m.get(id); if (o && Math.hypot(o.x - x, o.y - y) < 3) Object.assign(o, { tx: x, ty: y, d, mv }); else m.set(id, { x, y, tx: x, ty: y, d, mv, born: f.time, step: 0 }); } } else f.foot19 = null;
  if (!was) return;
  if (A) {
    const at = (id) => (A.doors || []).find((q) => q.id === id)?.cells[0] || A.spans?.find((q) => q.id === id)?.cells[0]?.[0];
    for (const d of A.doors || []) if (v.d.includes(d.id) !== was.d.includes(d.id) && near(f, at(d.id), 14)) sfx(f, 'c19b_ita');
    for (const s of A.spans || []) if ((v.g[s.id] || 0) > (was.g[s.id] || 0) && near(f, at(s.id), 22)) sfx(f, 'c19b_hashi');
    if (Object.keys(v.t).some((k) => v.t[k] === 2 && was.t[k] !== 2 && near(f, k.split(',').map(Number)))) sfx(f, 'c19b_wareru');
    if (Object.keys(v.f).some((id) => (v.f[id].at && !was.f[id]?.at) || (v.f[id].on && !was.f[id]?.on))) sfx(f, 'c19b_rin'); // 覚え始めた・残り足が 歩き始めた
  }
  if (v.u && v.u.n !== was.u?.n) { const q = f.map.play19b.fuigo.find((z) => z.id === v.u.id); if (q && near(f, q.at, 16)) { sfx(f, 'c19b_fuigo'); if (near(f, q.at, 6)) f.shakeT = Math.max(f.shakeT || 0, 120); } f.blow19 = { id: v.u.id, t: f.time }; }
}
export function updatePlay19b(f, dt = 16) {
  if (!f.foot19) return; const k = Math.min(1, dt / 90); for (const o of f.foot19.values()) { o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; if (o.mv && (o.step -= dt) <= 0) { o.step = 300; if (near(f, [o.x, o.y], 7)) sfx(f, 'c19b_ashi'); } }
}

// ───── 絵 ─────
const id = (k) => T[`C19B_${k}`];
function overs(f) { // 床に 重ねる タイル [[x, y, タイル], …]
  const v = viewOf(f), A = f.map?.play19b?.ashi, l = []; if (!A || !v) return l;
  for (const m of A.marks) if (v.m.includes(m.id)) l.push([...m.at, id('OMARKON')]);
  for (const d of A.doors || []) { if (v.p.includes(`${d.id}:o`)) for (const c of d.out) l.push([...c, id('OPLATEON')]); if (v.p.includes(`${d.id}:i`)) for (const c of d.in) l.push([...c, id('OPLATEON')]); }
  for (const s of A.spans || []) { s.stones.forEach((c, i) => { if ((v.n[s.id] || 0) > i) l.push([...c, id('OSTEPON')]); }); if (v.p.includes(`${s.id}:i`)) for (const c of s.in) l.push([...c, id('OPLATEON')]); }
  for (const [k, n] of Object.entries(v.t)) l.push([...k.split(',').map(Number), id(n === 1 ? 'OTHINON' : 'OTHINOUT')]); return l;
}
const tile = (f, t) => tileCanvas(t, 0, frameOf(t, f.time), 0); // TILE の 絵は 絵の 係（tiles-c19b.js）
export function ground19b2D(f, ctx, camX, camY) { for (const [x, y, t] of overs(f)) if (f.inSight(x, y, 2)) ctx.drawImage(tile(f, t), x * TS - camX, y * TS - camY); }
const gold = new WeakMap();
export function golden(c) { // 人の 絵を 金色に。塩の 床の 上でも 見える ように、まわりに こい 金の ふち
  let g = gold.get(c); if (g) return g; const cv = (f) => { const e = document.createElement('canvas'); e.width = c.width; e.height = c.height; f(e.getContext('2d'), e); return e; };
  const dye = (col, a) => cv((x, e) => { x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, e.width, e.height); }), rim = dye('#9a5a00', 1), body = dye('#ffc43a', 0.7), r = Math.max(1, Math.round((c.res || 1) * 0.6));
  g = cv((x) => { for (let k = 0; k < 8; k++) x.drawImage(rim, Math.round(Math.cos(k * Math.PI / 4) * r), Math.round(Math.sin(k * Math.PI / 4) * r)); x.drawImage(body, 0, 0); });
  for (const k of ['res', 'sw']) if (c[k] !== undefined) g[k] = c[k]; gold.set(c, g); return g;
}
const rings = new Map(), ringArt = (n, w = 3, h = 2.4, after = false) => { const k = `${n}|${w}|${+after}`; let c = rings.get(k); if (!c) { c = ground19b({ art: 'rin19b', w, h, n, after })[0]; c.res = c.pr / 16; rings.set(k, c); } return c; }, arcs = (ms) => Math.max(0, Math.min(8, Math.ceil((ms / ASHI19.rec) * 8))); // 金色の 輪（絵の 係）。1つの 弧が 1びょう
function things(f) {
  const v = viewOf(f), l = [], A = f.map?.play19b?.ashi; if (!v || !A) return l;
  for (const [sid, o] of f.foot19 || []) { const p = sid === f.game.sid ? f.game.me : f.others.get(sid); if (!p?.look) continue; const c = playerSprite(p.look, p.job, o.d || 'down', f.walkFrame(o.mv), sid === f.game.sid ? shownEquip(p) : p.eq); if (c) l.push({ id: `foot${sid}`, c: golden(c), x: o.x, y: o.y, a: Math.min(0.86, (f.time - o.born) / 400) }); }
  const white = !!f.hasFlag(K.shizuka); // 音が 帰った 後は、輪も 白く。今 覚えて いる 石だけ 金色（残りの 数が、白い 地面でも 読める）
  const left = v.f[f.game.sid]?.on ?? Math.max(0, ...Object.values(v.f).map((q) => q.on || 0)); // 自分の 残り。自分が 覚えて いない 時は、いちばん 後から ふんだ 人の
  for (const m of A.marks) l.push({ id: `ring${m.id}`, c: v.m.includes(m.id) ? ringArt(arcs(left)) : ringArt(8, 3, 2.4, white), x: m.at[0] + 0.5, y: m.at[1] + 0.5, a: 1, w: 3, h: 2.4, flat: true });
  for (const [sid, q] of Object.entries(v.f)) if (q.on) { const p = sid === f.game.sid ? f.me : f.others.get(sid); if (p) l.push({ id: `mine${sid}`, c: ringArt(arcs(q.on), 1.7, 1.3), x: p.x, y: p.y, a: 1, w: 1.7, h: 1.3, flat: true }); } // 覚えて いる 人の 足元にも（石から 遠くても、あと 何びょうか わかる）
  return l;
}
export function objs19b2D(f, objs, camX, camY) { for (const o of things(f)) if (o.c && f.inSight(o.x, o.y, 4)) objs.push(o.flat ? { y: -1, draw: () => f.ctx.drawImage(o.c, (o.x - o.w / 2) * TS - camX, (o.y - o.h / 2) * TS - camY, o.w * TS, o.h * TS) } : { y: o.y - 0.01, draw: () => { f.ctx.save(); f.ctx.globalAlpha = o.a; f.drawAt(o.c, o.x, o.y, camX, camY, false); f.ctx.restore(); } }); }
export function objs19b3D(f, out) {
  for (const [x, y, t] of overs(f)) if (f.inSight(x, y, 3)) out.push({ key: `c19bt:${x},${y}`, lay: 1, canvas: tile(f, t), x: x + 0.5, y: y + 0.5 });
  for (const o of things(f)) if (o.c && f.inSight(o.x, o.y, 4)) out.push({ key: `c19b:${o.id}`, canvas: o.c, x: o.x, y: o.y, shadow: false, ...(o.flat ? { lay: 1, lift: 0.02 } : { alpha: Math.max(0.05, o.a), faint: true }) });
}

// 音の 島: 言葉の 終わりが、近くの 結晶の 上（マス x, y）に 2びょう うすく 浮いて、小さく 鳴る（台本の ['voice18', '……らだ', { at: [x, y] }]）。本文の 窓と 重ならない ように、はしで おさえる
export function owari19(g, text, [x, y]) {
  const f = g.field, box = document.getElementById('fx'); if (!f?.map || !box) return; const p = f.r3d ? f.r3d.project(x, y, 1.7) : { x: (x * TS - f.cam.x) * f.scale, y: ((y - 1.7) * TS - f.cam.y) * f.scale };
  const v = document.createElement('div'); v.className = 'owari19'; v.textContent = text; box.append(v); const w = v.offsetWidth / 2 + 8, W = innerWidth, H = innerHeight; v.style.left = `${Math.max(w, Math.min(W - w, p.x))}px`; v.style.top = `${Math.max(H * 0.1, Math.min(H * 0.56, p.y))}px`; g.audio?.sfx?.('c19b_owari'); setTimeout(() => v.remove(), 2200);
}
