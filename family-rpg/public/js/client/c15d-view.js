// 第5部 第1章 第4幕（第154回 物語の 係）: 相棒の 背中・走る 風・足音の 道の 王（2D と 2.5D。field.js から よぶ）
//   ・乗る（map.ride15）: くらを えらんだ 人（quests.c15dSad）は、止まって いても 乗った まま。足は 速い（家族・竜と ならぶと もう 少し）
//   ・風: 画面の 上に かさねる 紙。速さに 合わせて 白い すじ・草の 切れはし・花びらが 後ろへ 流れる
//   ・王（snap の qs の kg = [x, y, 向き, 歩いた 長さ, しぐさ, 大きさ]）: 足あとが すべらない ように、場所と 長さを いっしょに なめらかに
import { white17 } from '../shared/maps/c17b-names.js';
import { CALL17 } from '../shared/maps/c17c-names.js';
import { wash17 } from './render/c17c-pale.js';
import { SADDLES, saddleOf, C15D_MARK } from '../shared/maps/c15d-names.js';
import { C15D } from '../shared/maps/c15d-flags.js';
import { RUN_POS15D as R } from '../shared/maps/c15d-rows.js';
import { SHADE15D } from '../shared/c15d-shade.js';
import { T } from '../shared/tiles.js';
import { makeCanvas } from './render/pixel.js';
import { peaks, drawC15dBg } from './render/c15d-bg.js';
import { zoom16 } from './c16side-view.js'; // 第158回

const GAIT = 1.2, WIND = 1.36; // 走る はやさ（歩く 速さの 何ばい。ふつうの 走りは 1.35）
export const riding15 = (f) => !!f.map?.ride15 && !!saddleOf(f.game.me) && !!f.qs?.wd;
// 自分の 乗り物（null … ふつうの 決まり）
// 丘に 着いた あと、夜の 場面までに 画面を 閉じた 人も、もどったら 背中の 上から
const atHill = (f) => !!f.hasFlag?.(C15D_MARK.goal) && !f.hasFlag(C15D.act4);
const onBack = (f) => !!f.map?.ride15 && !f.nightOverride && (riding15(f) || f.rode15 && f.game.busy || atHill(f)); // 走り終わって 丘で 話す 間も 背中の 上・カメラも そのまま
// 台本の 役者 'up15'（絵なし）が いる 間 … くらの ない 相棒の 背中（はじめて 乗った 朝）
export const mount15 = (f) => (f.map?.ride15 && !f.stageView && !f.hideMe ? (f.actors?.get('up15')?.sprite === 'c15dx_sky' ? 'c15_buddy_run' : onBack(f) ? saddleOf(f.game.me) : null) : null);
export const speed15 = (f) => (riding15(f) ? (f.qs.wd > 1 ? WIND : GAIT) * (f.me.running ? 1 : 1.35) : 1); // ボタンを おして いなくても 走る 速さに

export function noteKing(v, qs) {
  const k = qs?.kg; v.wd = qs?.wd || 0;
  if (!k) { v.kg = null; return; }
  const [x, y, dir, dist, act, s] = k, o = v.kg;
  if (!o || Math.abs(o.x - x) > 6 || o.dir !== dir) v.kg = { x, y, dir, dist, act, s, tx: x, td: dist };
  else Object.assign(o, { tx: x, ty: y, td: dist, act, s });
}
export function stepC15d(f, dt) {
  const q = f.qs?.kg;
  if (q) { const a = Math.min(1, dt / 110); q.go = Math.abs(q.tx - q.x) > 0.02; q.x += (q.tx - q.x) * a; q.dist += (q.td - q.dist) * a; }
  f.rode15 = f.map?.ride15 && (f.rode15 || riding15(f));
  if (riding15(f)) { const h = hop15(f, f.me) > 0; if (h && !f.hop15) f.game.audio?.sfx?.('jump'); if (!h && f.hop15) f.game.audio?.sfx?.('c15d_gallop'); f.hop15 = h; }
  if (riding15(f) && f.me.moving && !f.hop15 && !f.game.busy) { f.gallop = (f.gallop || 0) - dt; if (f.gallop <= 0) { f.gallop = f.qs.wd > 1 ? 210 : 240; f.game.audio?.sfx?.('c15d_gallop'); } }
  // カメラを 少し 引く（走る 時・王が 通る 道）。2.5D は なめらかに・2D は 1だん
  const z = onBack(f) ? 1.6 : f.qs?.id === 'c15d_hide' ? 1.75 : zoom16(f); f.zoom15 = (f.zoom15 || 1) + (z - (f.zoom15 || 1)) * Math.min(1, dt / 700);
  if (f.far15d !== z > 1) { f.far15d = z > 1; if (f.view !== '3d') f.resize?.(); }
  // くらを えらぶ 前から、乗った 絵を うらで 用意
  if (f.map?.ride15 && f.ride15Pre !== f.mapId && f.game.me && f.heroes.res === 8) { f.ride15Pre = f.mapId; for (const s of [{ id: 'c15_buddy_run' }, ...SADDLES]) if (s) f.mounts.ask(s.id, 'side', 0, true); }
  windFx(f, dt);
}
// 台本の 王: 役者 'king'（絵の 名前 c15dx_king・c15dx_king_roar …。動かす 長さで 足が すすむ）
const actorKing = (f) => {
  const a = f.actors?.get('king'); if (!a?.sprite?.startsWith('c15dx_king')) { f.kingAt = null; return null; }
  const o = f.kingAt || { x: a.x, dist: 0 }, d = Math.abs(a.x - o.x); f.kingAt = { x: a.x, dist: o.dist + (d < 3 ? d : 0) };
  return { x: a.x, y: a.y, dir: a.dir === 'right' ? 1 : -1, s: 0.8, dist: f.kingAt.dist, go: a.moving ? 1 : 0, act: a.sprite.slice(11), look: 0, up: a.lift || 0 }; // up … うかぶ 高さ（第3章 第3幕）
};
export const king17 = (f) => !!f.pale17s && f.map?.id === CALL17.hill1.map; // 第3章 第3幕: 色の ない 丘に いる 間に、王の 絵を 先に 作る（場面の 1つ目の 窓に まにあう ように）
export const kingHere = (f) => !!(f.map?.king || king17(f) || f.king15 || f.qs?.kg || f.actors?.get('king')?.sprite?.startsWith('c15dx_king'));
export const kingQs = (f) => { const A = actorKing(f); if (A) return A; const q = f.qs?.id && f.qs.kg; return q ? { x: q.x, y: q.y, dir: q.dir, s: q.s || 0.8, dist: q.dist, go: q.go && !q.act ? 1 : 0, act: q.act || '', look: 0 } : null; };

// カメラ: 走る 先と、北の 首長が 見える ように 少し ずらす
// 丘: 北がわに いる 家族の 頭が 空の 絵に かくれない ように、その 分 上を 見る
const famUp = (f) => { let up = 0; if (f.me.x > R.goal - 8) for (const o of f.others.values()) if (Math.abs(o.x - f.me.x) < 14) up = Math.max(up, f.me.y - o.y); return Math.min(2.4, up); };
export const look15 = (f) => { if (f.qs?.id === 'c15d_hide') { f.up15 = Math.min(4.6, (f.up15 || 0) + 0.05); return { x: f.me.x, y: f.me.y - f.up15 }; } f.up15 = 0; if (!onBack(f)) return null; const w = f.windAt || {}; f.look15 = (f.look15 || 0) + ((w.vx || 0) * 0.3 - (f.look15 || 0)) * 0.04; return { x: f.me.x + Math.max(-2.6, Math.min(2.6, f.look15)), y: f.me.y - 2.6 - (f.fam15 = (f.fam15 || 0) + (famUp(f) - (f.fam15 || 0)) * 0.05) }; };

// 小川を とびこえる 高さ（場所だけで きまる ＝ 家族の 画面でも おなじ）
const streamX = (sx, y) => Math.round(sx + Math.sin(y / 5 + sx) * 1.6) + 0.5;
export function hop15(f, o, moving = o.moving) {
  if (!f.map?.ride15 || !moving) return 0;
  for (const sx of R.streams) { const d = Math.abs(o.x - streamX(sx, Math.floor(o.y))); if (d < 3) return (1 - (d / 3) ** 2) * 1.25; }
  return 0;
}
// 朝の 色（走った 分だけ、夜明け前の むらさき → だいだい → 金色）。画面 ぜんたいに かける
const SKY = [[0, [122, 120, 196]], [0.1, [170, 134, 196]], [0.24, [255, 164, 124]], [0.46, [255, 190, 116]], [0.72, [255, 214, 138]], [1, [255, 240, 204]]];
const prog = (f) => Math.max(0, Math.min(1, (f.me.x - R.line) / (R.goal - R.line)));
export function dawn15(f) {
  if (!f.map?.ride15 || white17(f.map, (q) => f.hasFlag(q))) return null;
  const u = prog(f), i = Math.max(1, SKY.findIndex(([t]) => u <= t)), [a, A] = SKY[i - 1], [b, B] = SKY[i], k = Math.max(0, Math.min(1, (u - a) / (b - a))), s = f.sun15 || 0; return A.map((v, j) => { const c = v + (B[j] - v) * k; return c + ([255, 248, 226][j] - c) * s * 0.6; });
}
// ───── 骨の かげに いっしょに かくれる 相棒（足音の 道）─────
export function hideWith(f, o) {
  if (f.qs?.id !== 'c15d_hide') return null;
  const q = SHADE15D.find((p) => Math.abs(o.x - p.x) < 2.7 && o.y - p.y > -0.8 && o.y - p.y < 0.95);
  return q ? { x: q.x + (o.x > q.x ? -1.15 : 1.15), y: q.y - 0.45, dir: o.x > q.x ? 'right' : 'left' } : null;
}
// ───── 風 ─────
const N = 46, rnd = Math.random, ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// 遠くの 山の かげ（左 … 火の 山・右 … 氷の 山）。1まいずつ
let hills = null;
function hillCanvas() {
  if (hills) return hills;
  const C = { smoke: () => 'rgba(255,226,206,0.55)', fire: ['#b87c86', '#a06a7c'], lava: ['#f07c50', '#ffd08a'], ice: ['#a4b4dc', '#8c9ccc', '#fff4ec'] }, Z = 4;
  return (hills = [0, 1].map((i) => { const c = makeCanvas(96 * Z, 84 * Z), g = c.getContext('2d'), no = 'rgba(0,0,0,0)'; g.scale(Z, Z); peaks(g, 82, i ? { ...C, smoke: () => no, fire: [no, no], lava: [no, no] } : { ...C, ice: [no, no, no] }, 1, i ? 48 - 25 : 48 + 24, false); return c; }));
}
function farStrip(f, g, W, H, dt) {
  const u = f.me.x, H1 = R.herdX.x1, fire = ss(226, 258, u) * (1 - ss(300, 314, u)) + ss(H1 - 4, H1 + 14, u), ice = ss(H1 + 8, H1 + 32, u), sp = f.windAt ? Math.hypot(f.windAt.vx, f.windAt.vy) : 0;
  const up = u >= R.goal - 2 && sp < 2.5 ? 1 : 0; f.sun15 = Math.max(0, Math.min(1, (f.sun15 || 0) + (up ? dt / 5200 : u < R.goal - 12 ? -dt / 800 : 0))); // 丘で 止まると 朝日
  const white = white17(f.map, (q) => f.hasFlag(q)), day = white ? 0 : ss(0.06, 0.5, prog(f)), sun = white ? 0 : f.sun15, hs = H * ((W < 640 ? 0.3 : 0.34) + 0.14 * ss(0, 0.5, sun)), k = Math.max(fire, sun);
  // 金色の 空気（右上 ＝ 日の のぼる 方から）。第159回: 白い 空の 間は 無し・遠くの 山も 紙の 色
  const q = g.createRadialGradient(W * 0.86, -H * 0.1, 0, W * 0.86, -H * 0.1, Math.max(W, H) * 1.15); if (!white) { q.addColorStop(0, `rgba(255,196,96,${(0.5 * day + 0.2 * sun).toFixed(3)})`); q.addColorStop(0.45, `rgba(255,160,84,${(0.2 * day).toFixed(3)})`); q.addColorStop(1, 'rgba(255,150,90,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); }
  if (day > 0.05) { g.save(); g.globalAlpha = 0.1 * day; g.fillStyle = '#fff0c0'; for (let i = 0; i < 5; i++) { const a = 1.9 + i * 0.24 + Math.sin(f.time / 4000 + i) * 0.04, L = Math.max(W, H) * 1.6, x = W * 0.9, y = -H * 0.06; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.lineTo(x + Math.cos(a + 0.08) * L, y + Math.sin(a + 0.08) * L); g.fill(); } g.restore(); }
  if (k <= 0.01 || f.actors?.has('near17')) return; // near17 … 第3章: 大きな 王が 手前に いる 間は、遠くの 空を 出さない（王の 頭が かくれる）
  if (!f.farC || f.farC.width !== W || f.farC.height !== Math.ceil(H / 2)) { f.farC = document.createElement('canvas'); f.farC.width = W; f.farC.height = Math.ceil(H / 2); }
  const c = f.farC, x = c.getContext('2d'), [A, B] = hillCanvas(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, W, H);
  const s = x.createLinearGradient(0, 0, 0, hs); s.addColorStop(0, sun > 0.4 ? '#8ec4ec' : '#c8a0c8'); s.addColorStop(0.5, '#ffc890'); s.addColorStop(1, '#fff0b8'); x.fillStyle = s; x.fillRect(0, 0, W, hs);
  const X = W * (0.62 - 0.16 * ss(226, R.goal, u)), h = hs * 0.86, w = h * 96 / 84, by = hs * 0.88;
  if (sun > 0) { const sy = by + h * 0.16 - sun * h * 0.6, v = x.createRadialGradient(X, sy, 0, X, sy, h * 1.7); v.addColorStop(0, 'rgba(255,255,236,1)'); v.addColorStop(0.1, 'rgba(255,250,206,0.98)'); v.addColorStop(0.13, 'rgba(255,226,140,0.75)'); v.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = v; x.fillRect(0, 0, W, hs); }
  x.globalAlpha = fire; x.drawImage(A, X - w * 1.03, by - h * (0.86 + 0.14 * fire) + h * 0.02, w, h); x.globalAlpha = ice; x.drawImage(B, X + w * 0.03, by - h * (0.86 + 0.14 * ice) + h * 0.02, w, h); x.globalAlpha = 1;
  x.fillStyle = '#c8b06c'; x.beginPath(); x.moveTo(0, hs); for (let i = 0; i <= W; i += 12) x.lineTo(i, by + Math.sin(i * 0.012 + u * 0.02) * hs * 0.03); x.lineTo(W, hs); x.fill(); if (white) { wash17(x, () => x.fillRect(0, 0, W, hs)); }
  x.globalCompositeOperation = 'destination-out'; const m = x.createLinearGradient(0, by - 2, 0, hs); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = m; x.fillRect(0, by - 2, W, H);
  g.drawImage(c, 0, Math.round((k - 1) * hs)); // すかさない（うしろの 草や 岩が 空に 出ない）。出入りは 上から すべらせる
}
// 章の おわりの 夜空（役者 'sky15'）: 画面の 上 6わりに、火の 山と 氷の 山。役者 'star15' が 出ると、星が 1つ、山と 山の 間へ
let nightC = null;
function nightSky(f, g, W, H) {
  if (!nightC) { nightC = makeCanvas(256 * 5, 112 * 5); const x = nightC.getContext('2d'); x.scale(5, 5); drawC15dBg(x, { deco: 'c15d_last', nostar: true }, 104); x.globalCompositeOperation = 'destination-out'; const m = x.createLinearGradient(0, 98, 0, 112); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = m; x.fillRect(0, 98, 256, 14); }
  const h = H * 0.62, k = Math.max(W / 256, h / 112), w = 256 * k, ox = (W - w) / 2, oy = h - 112 * k, P = (x, y) => [ox + x * k, oy + y * k];
  g.fillStyle = '#080c2c'; g.fillRect(0, 0, W, Math.max(0, oy) + 1); g.drawImage(nightC, ox, oy, w, 112 * k);
  const glow = (x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  if (!f.actors.has('star15')) { f.starT = null; return; }
  if (f.starT === null || f.starT === undefined) f.starT = f.time;
  const t = (f.time - f.starT) / 1000, u = Math.min(1, t / 2.4), e = u * u * (3 - 2 * u), A = [212, 14], B = [128.5, 92], at = (q) => P(A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q ** 1.25);
  if (u < 1) { g.save(); g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = Math.max(0, e - i * 0.012), [x1, y1] = at(a), [x2, y2] = at(Math.max(0, a - 0.012)); g.strokeStyle = `rgba(255,240,190,${(0.9 * (1 - i / 26) * Math.min(1, u * 6)).toFixed(3)})`; g.lineWidth = Math.max(0.6, (1 - i / 26) * 1.5 * k); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); } g.restore(); const [x, y] = at(e); glow(x, y, 14 * k, '255,226,150', 0.8); glow(x, y, 4 * k, '255,255,240', 1); } else { const s = t - 2.4, [x, y] = P(...B), fl = Math.max(0, 1 - s / 1.1); glow(x, y, (26 + 50 * (1 - fl)) * k, '255,232,170', 0.9 * fl); glow(x, y, (9 + Math.sin(s * 2) * 1.6) * k, '255,214,140', Math.max(0.3, 0.6 - s * 0.03)); }
}
function windFx(f, dt) {
  const on = f.map?.ride15 && !f.game.battle, last = f.windAt || (f.windAt = { x: f.me.x, y: f.me.y, vx: 0, vy: 0 });
  const vx = dt > 0 ? (f.me.x - last.x) / dt * 1000 : 0, vy = dt > 0 ? (f.me.y - last.y) / dt * 1000 : 0; last.x = f.me.x; last.y = f.me.y;
  if (!on) { if (f.windEl) { f.windEl.remove(); f.windEl = null; } return; }
  const a = Math.min(1, dt / 260); if (Math.abs(vx) < 40) { last.vx += (vx - last.vx) * a; last.vy += (vy - last.vy) * a; }
  const sp = Math.hypot(last.vx, last.vy), k = Math.max(0, Math.min(1, (sp - 3.5) / 5)), ui = document.getElementById('ui');
  if (!f.windEl) { f.windEl = document.createElement('canvas'); f.windEl.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0'; const lb = document.getElementById('labels'); lb.parentNode.insertBefore(f.windEl, lb); f.windP = Array.from({ length: N }, (_, i) => ({ x: rnd(), y: rnd(), z: 0.5 + rnd(), t: i % 6 === 0 ? 1 : i % 5 === 0 ? 2 : 0, r: rnd() * 6 })); }
  const c = f.windEl, W = ui.clientWidth, H = ui.clientHeight; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const g = c.getContext('2d'); g.clearRect(0, 0, W, H); if (f.nightOverride && f.actors.has('sky15')) { nightSky(f, g, W, H); return; } if (!f.nightOverride) farStrip(f, g, W, H, dt); if (k <= 0.02) return;
  const flower = f.map.tiles[Math.floor(f.me.y - 0.1) * f.map.w + Math.floor(f.me.x)] === T.C15A_FLOWER; f.petalK = Math.max(0, Math.min(1, (f.petalK || 0) + (flower ? dt / 180 : -dt / 1200)));
  const ux = last.vx / (sp || 1), uy = last.vy / (sp || 1), fast = f.qs?.wd > 1 ? 1.5 : 1, s = dt / 1000;
  for (const p of f.windP) {
    const v = (0.55 + p.z * 0.75) * k * fast * s;
    p.x -= ux * v; p.y -= uy * v * 1.4 + (p.t ? Math.sin(f.time / 260 + p.r) * 0.0012 : 0);
    if (p.x < -0.1 || p.x > 1.1 || p.y < -0.1 || p.y > 1.1) { if (Math.abs(ux) > Math.abs(uy)) { p.x = ux > 0 ? 1.08 : -0.08; p.y = rnd(); } else { p.y = uy > 0 ? 1.08 : -0.08; p.x = rnd(); } }
    const x = p.x * W, y = p.y * H;
    if (!p.t) { const L = (26 + 60 * p.z) * k * fast; g.strokeStyle = `rgba(255,255,255,${(0.1 + 0.2 * k * fast * p.z).toFixed(3)})`; g.lineWidth = 1 + p.z; g.beginPath(); g.moveTo(x, y); g.lineTo(x + ux * L, y + uy * L); g.stroke(); continue; }
    const petal = p.t === 1 || f.petalK > 0.3, al = p.t === 1 ? 0.35 + 0.6 * f.petalK : 0.65; g.save(); g.translate(x, y); g.rotate(p.r + f.time / 190); g.globalAlpha = al * k;
    g.fillStyle = petal ? ['#ffd0e4', '#fff4b8', '#ffffff'][Math.floor(p.r) % 3] : '#c8e878'; g.beginPath(); g.ellipse(0, 0, petal ? 5.4 : 6, petal ? 3.4 : 1.7, 0, 0, 7); g.fill(); g.restore();
  }
}
// こまかい 乗り物の 絵が まだの 間・こまかさ 4 の 画面: 台本の 相棒と おなじ 絵に 人を のせる（顔が 急に かわらない ように）
//   わくと 人の いちは render/vehicle-r154.js と おなじ（よこ 104×89・じめん 85）
const coarse = new Map(), PAD = { c15_buddy_ride: ['#d8323e', '#ffd05a'], c15_buddy_ride_ao: ['#2f6fd0', '#ffe28a'], c15_buddy_ride_mi: ['#2f9a58', '#fff0c0'] };
export function coarseBuddy(id, key, dir, frame, body, person) {
  const g5 = /_[56]$/.test(id), b = body?.(g5 ? `c15_buddy_${id.slice(-1)}` : 'c15_buddy_4', dir, frame); if (!b?.width) return null;
  const k = `${id}|${key}|${dir}|${frame}`, hit = coarse.get(k); if (hit?.b === b) return hit.c;
  const Z = 8, W = 104, TOP = 26, H = TOP + 85, c = makeCanvas(W * Z, H * Z), g = c.getContext('2d'), r = b.res || 1, w = b.width / r, h = b.height / r, side = dir === 'left' || dir === 'right', bob = frame % 2 ? 1.4 : 0;
  c.res = Z; g.scale(Z, Z); g.imageSmoothingEnabled = true;
  const p = person(dir, 0), pr = p?.res || 4, px = side ? (dir === 'right' ? W - 55 : 55) : W / 2, seat = TOP + (side ? 47 : dir === 'up' ? 52 : 45) - bob;
  const rider = () => { if (!p?.width) return; const cut = 0.76, ph = p.height / pr; g.drawImage(p, 0, 0, p.width, p.height * cut, px - p.width / pr / 2, seat - ph * cut, p.width / pr, ph * cut); };
  const pad = () => { const q = PAD[g5 ? id.slice(0, -2) : id]; if (!q) return; g.fillStyle = q[0]; g.strokeStyle = '#4a2430'; g.lineWidth = 1; g.beginPath(); g.moveTo(px - 8, seat - 3); g.quadraticCurveTo(px, seat - 1, px + 8, seat - 3); g.lineTo(px + 7, seat + 9); g.quadraticCurveTo(px, seat + 12, px - 7, seat + 9); g.closePath(); g.fill(); g.stroke(); g.fillStyle = q[1]; g.fillRect(px - 6.4, seat + 7.4, 12.8, 1.4); };
  if (dir === 'down') { rider(); g.drawImage(b, W / 2 - w / 2, H - h, w, h); } else { g.drawImage(b, W / 2 - w / 2, H - h, w, h); pad(); rider(); }
  if (coarse.size > 60) coarse.clear(); coarse.set(k, { b, c }); return c;
}
