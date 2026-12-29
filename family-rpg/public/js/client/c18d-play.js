// 第6部 第1章 第4幕の しかけの 見え方・音（物語の 係。サーバーは shared/world/c18d-play.js・計算は shared/c18d-rules.js）※ ネタバレ注意
//   ・snap の sc18d { fw: [下がった 枝の 番号…], fu: [x, y, 向き, 形, 動いて いる] } → しるし '@fw<番号>'・'@fuu18d'（field.hasFlag）
//   ・前を 歩く フウラ: 地図の 人（fuura18: true）を、来た 場所へ なめらかに 動かす
//   ・落ちる 巣: 絵は 土地の 係の dfall0〜2（枝の 上・落ちて いる・こわれた）。時こくは サーバーと おなじ（game.sky.now）
//   ・木の 息: f.iki18 = 'up'／'stop'（曲。docs/part6/music-c18d.md）・もうすぐ 上がる 時に 葉が ふるえる（しるし '@ikiw18'）
import { FALL18D, fallAt, fallMs, ikiAt, span18 } from '../shared/c18d-rules.js';
import { TS } from './render/tiles.js';
import { condOk } from '../shared/maps/index.js';
import { piece2D, sceneOf } from './render/c15-scenery.js';

const clock = (f) => f.game.sky?.now?.() ?? Date.now(), HEAR = 6.5, UP = 4.4, HIT = 420, LIE = 1700;
export function notePlay18d(f, d) {
  f.ho18 = !!d?.ho; const was = f.fw18, fw = d?.fw ? d.fw.join() : null; f.fw18 = fw; f.fwSet18 = new Set(d?.fw || []); const o = d?.fu; f.su18 = d?.su || []; f.fu18 = o ? { x: o[0], y: o[1], dir: o[2], pose: o[3], mv: !!o[4], map: f.mapId } : null;
  if (fw !== null && typeof was === 'string' && was !== fw && f.fwMap18 === f.mapId) { f.game.audio?.sfx('c18d_eda'); f.shakeT = Math.max(f.shakeT || 0, 220); } f.fwMap18 = f.mapId;
}
export function play18dFieldFlag(f, k) {
  if (k === '@homo18d') return !!f.ho18; if (k === '@fuu18d') return f.fu18?.map === f.mapId; if (k === '@ikiw18') return !!f.ikiw18; if (k === '@never18') return false;
  const lo = /^@lo(\d)$/.exec(k); if (lo) return !!f.hasFlag('c18d_kari') && !f.hasFlag(`c18d_s_${lo[1]}`) && !(f.su18 || []).some((q) => q[1] === Number(lo[1]));
  const m = /^@fw(\d+)$/.exec(k); return m ? !!f.fwSet18?.has(Number(m[1])) : span18(k, (q) => f.hasFlag(q));
}
export const fuuraArt18 = (f, n) => { const p = f.fu18?.pose, s = f.npcState.get(n.id); return `c18a_fuura${p === 'aruku' && !s?.moving ? '' : p ? `_${p}` : ''}`; };
export function updatePlay18d(f, dt = 16) { // 毎コマ
  const m = f.map; if (!m) return; const fu = f.fu18; f.nightMap18 = !!m.night18 && condOk(m.night18, (k) => f.hasFlag(k)); // night18 … この 印の 間は、歩いて いても 夜（町・しおり場。台本の 'night' が 先）
  if (m.lead18) for (const n of m.npcs) {
    if (!n.fuura18 || !fu) continue; const s = f.npcState.get(n.id); if (!s) continue; const dx = fu.x - s.x, dy = fu.y - s.y, d = Math.hypot(dx, dy);
    if (d > 6 || s.map18 !== f.mapId) { s.x = fu.x; s.y = fu.y; s.map18 = f.mapId; } else { const k = Math.min(1, Math.min(60, dt) / 130); s.x += dx * k; s.y += dy * k; } s.moving = fu.mv; s.dir = fu.dir;
  }
  if (m.leaves18) { const v = ikiAt(clock(f)); f.iki18 = v.up ? 'up' : 'stop'; f.ikiw18 = v.up || v.warn; } else f.iki18 = null;
  if (!m.falls18) { f.fall18 = null; return; }
  const now = clock(f), st = m.falls18.map((t) => fallAt(t, now)), old = f.fall18?.map === f.mapId ? f.fall18.st : null; f.fall18 = { map: f.mapId, st }; if (!old || f.covered?.() || !f.me) return;
  const far = (q) => Math.hypot(q.x + q.w / 2 - f.me.x, q.y + q.h / 2 - f.me.y); m.falls18.forEach((t, i) => { if (st[i] !== old[i] && st[i] && far(t) < HEAR) f.game.audio?.sfx(st[i] === 1 ? 'c18d_eda' : 'c18d_su'); });
}
export function hurt18d(g, m) { if (m.trap !== 'fall18') return; const f = g.field; if (f) f.shakeT = Math.max(f.shakeT || 0, 260); }
// 落ちる 巣の 今の 絵 → { k, x, y, up（高さ・マス）, a（こさ）, dx }
function falls(f) {
  const now = clock(f); return f.map.falls18.map((t, i) => {
    const m = fallMs(t, now), W = FALL18D.calm, F = W + FALL18D.warn, x = t.x + t.w / 2, y = t.y + t.h / 2 + 0.4, id = i; if (m >= F) { const u = Math.min(1, (m - F) / HIT); return { id, k: u < 1 ? 'dfall1' : 'dfall2', x, y, up: UP * (1 - u * u), a: 1, dx: 0 }; }
    if (m < LIE) return { id, k: 'dfall2', x, y, up: 0, a: Math.min(1, (LIE - m) / 700), dx: 0 };
    return { id, k: 'dfall0', x, y, up: UP, a: Math.min(1, (m - LIE) / 600), dx: m > W ? Math.sin(m * 0.05) * 0.09 : 0 };
  });
}
// 背負って いる 巣（より道1）: 本人・家族の 頭の 上
const loads = (f) => (f.su18 || []).flatMap(([sid, n]) => { const p = sid === f.game.sid ? f.me : f.others.get(sid); return p ? [{ id: `su${sid}`, k: `dlost${n}`, x: p.x, y: p.y + 0.02, up: n > 6 ? 1.5 : 1.25, a: 1, dx: 0 }] : []; });
const art = (f, k) => { const A = sceneOf(f)?.set; if (!A?.has(k)) return null; const c = piece2D(A, k); c.res = A.k; return c; };
export function fallObjs2D(f, objs, ctx, camX, camY) {
  for (const o of [...falls(f), ...loads(f)]) { const c = art(f, o.k); if (!c || !f.inSight(o.x, o.y, 5)) continue; const w = c.width / c.res, h = c.height / c.res; objs.push({ y: o.up > 1 ? o.y + 0.9 : o.y - 0.4, draw: () => { ctx.save(); ctx.globalAlpha = o.a; ctx.drawImage(c, (o.x + o.dx) * TS - w / 2 - camX, (o.y - o.up) * TS - h + 4 - camY, w, h); ctx.restore(); } }); }
}
export function fallObjs3D(f, out) { for (const o of [...falls(f), ...loads(f)]) { const c = art(f, o.k); if (c && f.inSight(o.x, o.y, 5)) out.push({ key: `fall18:${o.id}`, canvas: c, x: o.x + o.dx, y: o.y, lift: o.up, alpha: o.a, shadow: true }); } }
