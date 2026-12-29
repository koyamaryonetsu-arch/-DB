// 時間の わな（shared/world/traps.js）の 画面: 出る 0.6秒 前の 合図（ゆかの 絵・ふるえ・小さな 音）、当たった 時の 文、おそい 時間、毒の しるし
//   3D … render/field3d.js の timedProps（たてた 絵）を 上下に 動かす ＋ ゆかに 合図の 絵。2D … field.js の render から
import { TRAPS, TRAP_WARN, TRAP_SLOW } from '../shared/data/traps.js';
import { FIRE_HALF, firePhase, firePhaseMs } from '../shared/world/clock.js';
import { trapGate } from '../shared/maps/index.js';
import { makeCanvas, ctxOf } from './render/pixel.js';
import { TS } from './render/tiles.js';
import { toast } from './ui/dom.js';
import { hurt18 } from './c18b-play.js';
import { hurt18c } from './c18c-play.js';
import { hurt18d } from './c18d-play.js';

// 画面の 中の わなの マス（地図ごとに 1回 作る）
const cells = new WeakMap();
export function trapCells(map) {
  if (!cells.has(map)) cells.set(map, (map.gates || []).filter((g) => trapGate(map, g.x, g.y)).map((g) => ({ x: g.x, y: g.y, flag: g.levels[0][0], tile: g.levels[0][1], tr: TRAPS[g.levels[0][1]] })).filter((c) => c.tr));
  return cells.get(map);
}
// flag の わなの 今: on … 出て いる・e … 今の じゅんばんに なってから（ミリびょう）・cue … 合図の すすみ 0〜1（合図で ない 時は 0）
export function trapState(frac, flag) {
  const e = firePhaseMs(frac), on = firePhase(frac) === (flag === '@fireA' ? 0 : 1);
  return { on, e, cue: on ? 0 : Math.max(0, Math.min(1, (e - (FIRE_HALF - TRAP_WARN)) / TRAP_WARN)) };
}

// ───── ゆかの 合図の 絵（32×32・3コマ。まわりの 四すみの しるしは どの わなも 同じ → 「ここに 出る」）─────
const COLOR = { fire: ['#ff7a1a', '#ffe08a'], thud: ['#2a2430', '#e8dcc8'], blade: ['#3a4058', '#f4f8ff'], spout: ['#2a8ad8', '#c8f0ff'], wave: ['#3aa8d8', '#ffffff'], icicle: ['#3a6aa8', '#e0f8ff'], sand: ['#c89038', '#ffe8a8'], geyser: ['#1a9ae8', '#a8f4ff'], steam: ['#8a3ad0', '#c8f07a'] };
const S = 32;
const made = new Map();
export const CUE_FRAMES = 3;
export function cueCanvas(kind, f) {
  const key = `${kind}${f}`;
  if (made.has(key)) return made.get(key);
  const c = makeCanvas(S, S), x = ctxOf(c), [a, b] = COLOR[kind] || COLOR.fire;
  const oval = (cx, cy, rx, ry, col, al = 1) => { x.globalAlpha = al; x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1; };
  const ring = (rx, ry, col, w, al = 1) => { x.globalAlpha = al; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.ellipse(16, 16, rx, ry, 0, 0, Math.PI * 2); x.stroke(); x.globalAlpha = 1; };
  const dots = (n, col, r, fn) => { x.fillStyle = col; for (let i = 0; i < n; i++) { const [px, py] = fn(i); x.fillRect(Math.round(px), Math.round(py), r, r); } };
  if (kind === 'fire' || kind === 'geyser') {
    oval(16, 16, 13, 12, a, 0.35); oval(16, 16, 9, 8, a, 0.75); oval(16, 16, 5 + f, 4 + f, b, 0.95);
    dots(6, b, 2, (i) => [16 + Math.cos(i + f * 0.7) * 11, 14 + Math.sin(i * 2 + f) * 9 - f * 2]);
  } else if (kind === 'thud' || kind === 'icicle') {
    oval(16, 16, 9 + f * 2, 7 + f * 2, '#000000', 0.42); oval(16, 16, 6 + f, 5 + f, '#000000', 0.45);
    dots(7, b, 2, (i) => [16 + Math.cos(i * 0.9 + f) * 12, 16 + Math.sin(i * 0.9 + f) * 11]);
  } else if (kind === 'blade') {
    oval(16, 16, 13, 4 + f, '#000000', 0.4);
    x.strokeStyle = b; x.lineWidth = 2; x.beginPath(); x.moveTo(3, 21 - f * 2); x.quadraticCurveTo(16, 27 - f * 4, 29, 21 - f * 2); x.stroke();
    x.lineWidth = 1; x.globalAlpha = 0.7; x.beginPath(); x.moveTo(5, 13 + f); x.quadraticCurveTo(16, 18 + f, 27, 13 + f); x.stroke(); x.globalAlpha = 1;
  } else if (kind === 'spout') {
    oval(16, 16, 12, 10, a, 0.5); ring(5 + f * 2, 4 + f * 2, b, 2, 0.95); ring(10 + f, 8 + f, b, 1, 0.7);
    dots(5, '#ffffff', 2, (i) => [16 + Math.cos(i * 1.3 + f) * 6, 15 + Math.sin(i * 1.3 + f) * 5]);
  } else if (kind === 'wave') {
    x.globalAlpha = 0.45; x.fillStyle = a; x.fillRect(2, 2, 28, 28); x.globalAlpha = 1;
    x.strokeStyle = b; x.lineWidth = 2;
    for (let r = 0; r < 3; r++) { x.beginPath(); for (let i = 0; i <= 28; i += 2) { const yy = 7 + r * 9 + Math.sin(i * 0.5 + f * 2 + r) * 2; if (i) x.lineTo(2 + i, yy); else x.moveTo(2, yy); } x.stroke(); }
  } else if (kind === 'sand') {
    oval(16, 18, 7 + f * 2, 5 + f, a, 0.9); oval(16, 17, 4 + f, 3, b, 0.9);
    dots(10, b, 2, (i) => [11 + (i * 7) % 11, (i * 5 + f * 5) % 26]);
  } else {
    oval(16, 16, 12, 10, a, 0.45);
    for (let i = 0; i < 5; i++) oval(16 + Math.cos(i * 1.25 + f) * 7, 15 + Math.sin(i * 1.25 + f) * 6, 3.5 + (i + f) % 3, 3 + (i + f) % 2, i % 2 ? b : a, 0.7);
  }
  // 四すみの しるし（こい ふち → 明るい 線）
  for (const [col, w] of [['#1a1020', 4], [b, 2]]) {
    x.strokeStyle = col; x.lineWidth = w; x.beginPath();
    for (const [cx, cy, dx, dy] of [[2, 2, 1, 1], [30, 2, -1, 1], [2, 30, 1, -1], [30, 30, -1, -1]]) { x.moveTo(cx + dx * 7, cy); x.lineTo(cx, cy); x.lineTo(cx, cy + dy * 7); }
    x.stroke();
  }
  made.set(key, c);
  return c;
}
export const cueFrame = (t) => Math.floor(t / 110) % CUE_FRAMES;
// 合図の こさ（だんだん こく・またたく）
export const cueAlpha = (cue, t) => (cue <= 0 ? 0 : Math.min(1, 0.55 + cue * 0.45) * (0.82 + 0.18 * Math.sin(t / 45)));

// ───── 3D: たてた 絵の いち（up … 上へ・x … 横へ・show）。下から 出る 物は ゆかの 下から、上から 落ちる 物は 上から ─────
const HOVER = new Set(['thud', 'blade', 'icicle']);
export function trapPose(tr, st, t) {
  const { on, e, cue } = st, H = FIRE_HALF, tall = 1.7;
  const back = on ? Math.max(0, (e - (H - 160)) / 160) : 0; // 引っこむ
  const come = on ? Math.max(0, 1 - e / 130) : 0; // 出て くる
  const shake = cue > 0 ? Math.sin(t / 18) * 0.05 : 0;
  if (tr.from === 'down') {
    if (on) return { show: true, x: 0, up: Math.max(come * come * 0.8, back * 1.7) };
    return cue > 0 && HOVER.has(tr.kind) ? { show: true, x: shake, up: 0.8 } : { show: false, x: 0, up: 0 };
  }
  if (on) return { show: true, x: 0, up: -Math.max(come * tall * 0.8, back * tall) };
  return cue > 0 ? { show: true, x: shake, up: -tall * (0.92 - 0.12 * cue) + Math.sin(t / 40) * 0.04 } : { show: false, x: 0, up: 0 };
}

// ───── まいフレーム（field.js の update）: おそい 時間・近くの わなの 合図の 音 ─────
const NEAR = 4.5;
export function updateTraps(f, dt) {
  if (f.trapSlowT > 0) f.trapSlowT = Math.max(0, f.trapSlowT - dt);
  const list = f.map && f.game.sky ? trapCells(f.map) : [];
  if (!list.length) return;
  const frac = f.game.sky.frac(), next = firePhase(frac) ? '@fireA' : '@fireB', { cue } = trapState(frac, next);
  if (!cue) { f.trapCued = false; return; }
  if (f.trapCued) return;
  f.trapCued = true;
  const c = f.me && list.find((k) => k.flag === next && Math.hypot(k.x + 0.5 - f.me.x, k.y + 0.5 - f.me.y) < NEAR);
  if (c && !f.covered?.()) f.game.audio?.sfx(`trap_${c.tr.kind}`);
}
export const trapSlowRate = (f) => (f.trapSlowT > 0 ? TRAP_SLOW : 1);
// サーバーの snap（tr … [おそい のこり, 毒]）
export function noteTraps(f, tr) {
  f.trapSlowT = tr?.[0] || 0;
  const po = !!tr?.[1];
  if (po !== !!f.trapPo) { f.trapPo = po; f.game.hud?.renderParty?.(); }
}
// 当たった（game.js の onHurt）。文は わなごとに 間を あける
const TEXT_GAP = 15000;
export function onTrapHurt(g, m) {
  const f = g.field;
  if (m.kind === 'trapPoison') { g.audio.sfx('trap_poison'); if (f) f.trapPoT = 500; return false; }
  if (f && m.slow) f.trapSlowT = m.slow;
  if (f && (m.trap === 'thud' || m.trap === 'icicle')) f.shakeT = Math.max(f.shakeT || 0, 220);
  hurt18(g, m); // 第6部: 落ちる 荷・くずれる 坂
  hurt18c(g, m); hurt18d(g, m); // 第3幕: 帆の 破れ目・第4幕: 落ちる 巣
  const at = (g.trapTextAt ||= {}), now = performance.now();
  if (!(at[m.trap] > now - TEXT_GAP)) { at[m.trap] = now; toast(m.text, 3200); }
  return true;
}

// ───── 2D ─────
export function drawTraps2D(f, ctx, camX, camY, x0, y0, x1, y1, tileAtNow) {
  const list = f.game.sky ? trapCells(f.map) : [];
  if (!list.length) return;
  const frac = f.game.sky.frac(), t = f.time, ms = Date.now();
  for (const c of list) {
    if (c.x < x0 || c.x > x1 || c.y < y0 || c.y > y1) continue;
    const { cue } = trapState(frac, c.flag);
    if (!cue) continue;
    const px = c.x * TS - camX, py = c.y * TS - camY, j = Math.floor(ms / 40) % 2 ? 1 : -1;
    ctx.drawImage(tileAtNow(c.x, c.y), px + j, py); // ゆかが ふるえる
    ctx.globalAlpha = cueAlpha(cue, t);
    ctx.drawImage(cueCanvas(c.tr.kind, cueFrame(t)), px, py, TS, TS);
    ctx.globalAlpha = 1;
  }
}

// ───── 頭の 上の しるし（毒 … むらさきの あわ・おそい … 青い 下向きの 2本の 山）─────
const POISON_ART = ['..###..', '.#ooo#.', '#o#o#o#', '#ooooo#', '.#o#o#.', '..###..'];
const SLOW_ART = ['.#####.', '#o###o#', '##o#o##', '#o#o#o#', '##o#o##', '###o###', '.#####.'];
const art = (ctx, rows, x, y, k, dark, col) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '.') return; ctx.fillStyle = ch === '#' ? dark : col; ctx.fillRect(Math.round(x + i * k), Math.round(y + j * k), Math.ceil(k), Math.ceil(k)); }));
export function drawTrapMark(ctx, x, y, k, t, { po, slow }) {
  const bob = (Math.floor(t / 300) % 2) * k, n = (po ? 1 : 0) + (slow ? 1 : 0);
  let cx = x - (n * 8 - 1) * k / 2;
  if (po) { art(ctx, POISON_ART, cx, y - 7 * k - bob, k, '#2a0a3a', '#c86af0'); cx += 8 * k; }
  if (slow) art(ctx, SLOW_ART, cx, y - 7 * k + bob, k, '#0a1a3a', '#6ac8ff');
}
// toXY(x, y) … 頭の 上の 画面の いち {x, y, k}
export function drawTrapMarks(f, ctx, toXY) {
  if (f.game.sky?.flying) return;
  const one = (o, m) => { if (!m.po && !m.slow) return; const p = toXY(o.x, o.y); drawTrapMark(ctx, p.x, p.y, p.k, f.time, m); };
  if (f.me) one(f.me, { po: f.trapPo, slow: f.trapSlowT > 0 });
  for (const o of f.others.values()) if (o.po && !o.battle && !o.away) one(o, { po: true });
}
