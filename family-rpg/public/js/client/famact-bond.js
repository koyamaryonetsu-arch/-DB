// 竜のとりでの 絆技（ボス戦だけ・家族 みんなで 1つの 大きな 技）の 画面: ゲージ・さそいの 帯・カットイン・一撃の 絵
//   数と 流れは shared/data/famact-skills.js の BOND・サーバーは shared/world/famact.js の bondTick。時間は サーバーの 時こくで 合わせる（どの 画面でも 同じ 時に 当たる）
//   s.bond = { v: ゲージ 0〜100, on: null か { t: 押した 時, by, who: 参加した 人の 番, go: はじまる 時（0 … まだ さそって いる） } }
import { BOND, BOND_NAMES, STORM, RUSH, DROP, moveOf } from '../shared/data/famact-skills.js';
import { jobSign, HUES } from '../shared/data/job-signs.js';
import { bossAt } from '../shared/famact-phys.js';
import { playDualCutin, cutMs } from './render/dualfx.js';
import { skillBack, skillFront } from './render/famact-skill.js';
import { star, words, save } from './render/famact-art.js';
import { PCOL } from './render/famact-props.js';

const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), out = (u) => 1 - (1 - cl(u)) ** 3, TAU = Math.PI * 2;
const HIT = BOND.cut + BOND.fly, END = HIT + BOND.after;
const people = (s) => [...s.ps.values()].filter((o) => !o.away);
const team = (s) => (s.bond.on?.who || []).map((i) => s.ps.get(i)).filter(Boolean);
export const bondU = (s, t) => (s.bond?.on?.go && t >= s.bond.on.go ? t - s.bond.on.go : -1); // 技が はじまって から 何ミリ秒（-1 … まだ）

// とどいた 札
export function bondIn(g, z, now) {
  const s = g.st, was = s.bond, on = z?.[1] || null; s.bond = { v: z?.[0] || 0, on };
  if (!z) return;
  if (on && !was.on) { g.snd('bond'); s.shake = Math.max(s.shake, 5); s.ban = null; } else if (on && on.who.length > (was.on?.who.length || 0)) { g.snd('full'); const o = s.ps.get(on.who.at(-1)); if (o) s.fx.pop(o.x, o.y - 1, HUES[jobSign(o.job).hue], 12, true); }
  if (z[0] >= BOND.max && was.v < BOND.max && !on) { g.snd('full'); g.banner('絆技が使える！', 2400, people(s).length > 1 ? '参加する人が多いほど、強くなる' : '家族の思いを、一撃にこめろ'); }
}
// 毎コマ。返す: 技の 間で、動けない
export function bondTick(g, inp, t) {
  const s = g.st, q = s.bond, U = bondU(s, t);
  if (s.ph !== 'boss') { if (q.v || q.on) s.bond = { v: 0, on: null }; g.btns?.bond?.(0); return false; }
  const mine = q.on?.who.includes(s.me), can = q.on ? !q.on.go && !mine : q.v >= BOND.max && !s.down;
  if (inp.bond && can && t > (s.bondAt || 0)) { s.bondAt = t + 400; g.ev(['Z']); g.send(true); g.snd('cast'); s.my && s.fx.pop(s.b.x, s.b.y - 1, HUES[jobSign(s.my.job).hue], 10, true); }
  g.btns?.bond?.(can ? (q.on ? 2 : 1) : mine && !q.on.go ? 3 : 0);
  if (U < 0 || U > END + 400) return false;
  if (s.bondCut !== q.on.go) { s.bondCut = q.on.go; s.ban = null; if (U < BOND.cut - 500) cutin(g); }
  if (U >= HIT && s.bondHit !== q.on.go) {
    s.bondHit = q.on.go; const o = s.boss && bossAt(s.boss.seg, t), l = team(s); g.snd('bondhit'); s.shake = 20; s.stop = 150;
    if (o) for (const p of l) s.fx.pop(o.x + (Math.random() - 0.5) * 3, s.boss.seg.y - 1 - Math.random() * 3, HUES[jobSign(p.job).hue], 12);
  } else if (U >= BOND.cut && s.bondFly !== q.on.go) { s.bondFly = q.on.go; for (const p of team(s)) g.snd(`sk_${jobSign(p.job).form}`, 0.6); }
  return U < END;
}
// カットイン（戦いの 合体技と 同じ 型。名前は 参加した 人数・顔の 下に 名前と 技の 名前）
function cutin(g) {
  const s = g.st, l = team(s), at = s.bond.on; g.snd('cast');
  if (!g.el?.append || typeof document.createElement('i').append !== 'function') return;
  const mk = (tag, o = {}, ...c) => { const e = document.createElement(tag); if (o.class) e.className = o.class; if (o.text) e.textContent = o.text; if (o.src) e.src = o.src; if ('alt' in o) e.alt = o.alt; e.append(...c); return e; };
  import('./field.js').then(({ faceURL }) => {
    if (!g.el || g.st !== s || s.bond.on?.go !== at.go) return;
    playDualCutin(g.el, { tempo: (cutMs(Math.max(2, Math.min(4, l.length))) + 450) / (BOND.cut + 100), id: 'dt_finale', name: BOND_NAMES[l.length - 1] || BOND_NAMES[4], people: l.map((o) => ({ name: o.name, face: faceURL({ look: o.look, job: o.job, eq: o.eq }) })), el: mk });
    const root = g.el.lastChild, C = l.map((o) => HUES[jobSign(o.job).hue]); root.classList.add('bond'); root.style.setProperty('--t', `${BOND.cut + 150}ms`);
    root.querySelector('.dfx-title small').textContent = l.length > 1 ? `${l.length}人の絆技！` : '絆技！';
    root.querySelectorAll('.dfx-p').forEach((e, i) => { e.style.setProperty('--c1', C[i][1]); e.append(mk('em', { text: jobSign(l[i].job).name })); });
    root.style.setProperty('--c0', '#8a2a6a'); root.style.setProperty('--c1', C[0][1]);
    root.querySelector('.dfx-word')?.remove();
  });
}
export const BOND_CSS = `
#famact .dfx.bond{z-index:6}#famact .dfx.bond .dfx-row{gap:1.5%;padding:0 3%}#famact .dfx.bond .dfx-p{flex:0 1 26%;min-width:0;max-width:9em}#famact .dfx.bond .dfx-p img{width:100%;height:62%;object-fit:contain;object-position:50% 100%}
@media (orientation:portrait){#famact .dfx.bond .dfx-band,#famact .dfx.bond .dfx-row{top:26%;height:27%}#famact .dfx.bond .dfx-title{bottom:22%}#famact .dfx.bond .dfx-band2{top:21%;height:2%}#famact .dfx.bond .dfx-band2.b{top:auto;bottom:41%}}
#famact .dfx.bond .dfx-p span{font-size:14px}#famact .dfx.bond .dfx-p em{font:bold 12px/1.25 inherit;font-style:normal;font-size:12px;font-weight:bold;color:var(--c1);text-shadow:1px 1px 0 #000,-1px -1px 0 #000,1px -1px 0 #000,-1px 1px 0 #000;transform:skewX(10deg) skewY(7deg);text-align:center;padding:0 0 5px;max-width:100%;overflow-wrap:anywhere}
#famact .dfx.bond .dfx-title small{font-size:18px}#famact .dfx.bond .dfx-title b{font-size:min(44px,11vw)}
`;

// ───── 絵（世界の 中）─────
// 1人分の 技を、ボスへ 向けて 出す（参加した 人の 技の 形と 色を、そのまま 使う）
function mixOf(o, i, n, B, floor) {
  const K = jobSign(o.job), F = K.form, M = moveOf(K), side = i % 2 ? -1 : 1, f = -side, far = { rush: 9, shot: 6.5, sweep: 1.6, combo: 2.4 }[F] ?? 0, x = B.x + side * far + (F === 'heal' || F === 'guard' || F === 'cheer' ? (i - (n - 1) / 2) * 1.6 : 0);
  const q = { K, C: HUES[K.hue], o, own: false, x, y: floor, f, M, hit: new Set(), n: 0, ms: M.ms, at: x, to: [] };
  if (F === 'drop') q.pts = Array.from({ length: DROP.n }, (_, k) => [B.x + (((k * 3) % DROP.n) - (DROP.n - 1) / 2) * 0.95, floor]);
  return q;
}
export function bondBack(x, g, V, now, t) {
  const s = g.st, U = bondU(s, t), on = s.bond.on; if (!on || s.ph === 'win') return;
  const l = team(s);
  for (const o of l) { // 参加した 人の 足もとから 光が のぼる
    const C = HUES[jobSign(o.job).hue], k = U < 0 ? 1 : cl((END - U) / 300); if (k <= 0) continue;
    for (const [r, a] of [[1.15, 0.25], [0.75, 0.4]]) { x.globalAlpha = a * k; x.fillStyle = C[1]; x.beginPath(); x.ellipse(o.x, o.y - 0.03, r, r * 0.28, 0, 0, TAU); x.fill(); }
    for (let i = 0; i < 6 >> Math.min(1, save.q); i++) { const u = (now / 620 + i / 6 + o.i * 0.13) % 1; star(x, o.x + Math.sin(i * 2.4 + o.i) * 0.7, o.y - u * 2.6, 0.2 * (1 - u) * k + 0.02, now / 200 + i, i % 2 ? C[0] : C[1]); }
    x.globalAlpha = 1;
  }
  if (U < BOND.cut - 200) return;
  const k = cl((U - BOND.cut + 200) / 200) * cl((END - U) / 350); x.globalAlpha = 0.62 * k; x.fillStyle = '#140a2a'; x.fillRect(V.x - 2, V.y - 2, V.w + 4, V.h + 4); x.globalAlpha = 1; // まわりが 暗く なる
}
export function bondFront(x, g, V, now, t) {
  const s = g.st, U = bondU(s, t), on = s.bond.on, B = s.boss; if (!on || !B || U < BOND.cut || U > END) return;
  const l = team(s), n = l.length, o = bossAt(B.seg, t), floor = B.seg.y, P = { x: o.x, y: floor }, X = o.x, Y = floor - 2.2;
  if (s.bondMix?.go !== on.go) s.bondMix = { go: on.go, l: l.map((p, i) => mixOf(p, i, n, P, floor)) };
  for (const [i, q] of s.bondMix.l.entries()) { // みんなの 技が じゅん番に
    const u = (U - BOND.cut - i * 90) * 1.12; if (u < 0 || u > q.ms) continue;
    const at = { x: q.K.form === 'rush' ? q.x + q.f * RUSH.v * cl(u - RUSH.wind, 0, RUSH.go) / 1000 : q.x, y: floor, floor, cv: null };
    skillBack(x, q, u, now, at, V); skillFront(x, q, q.K.form === 'storm' ? Math.min(u, STORM.ms) : u, now, V); x.globalAlpha = 1;
  }
  const C = l.map((p) => HUES[jobSign(p.job).hue]), u = U - HIT, top = V.y - 2;
  if (u < 0) { // 光が ボスの 上に 集まって、大きく なる
    const k = cl((u + BOND.fly) / BOND.fly), cy = Y - 4.4, r = (0.35 + 1.15 * out(k)) * (0.85 + 0.09 * n) * (1 + Math.sin(now / 45) * 0.05);
    l.forEach((p, i) => { for (let j = 0; j < 7; j++) { const e = cl(k * 1.5 - j * 0.06 - i * 0.05), z = e * e, a = Math.sin(e * Math.PI); if (e <= 0 || e >= 1) continue; const px = p.x + (X - p.x) * z, py = p.y - 1 + (cy - p.y + 1) * z - a * 2.2; x.globalAlpha = 0.9 - j * 0.11; x.fillStyle = C[i][j ? 1 : 0]; x.beginPath(); x.arc(px, py, 0.34 - j * 0.035, 0, TAU); x.fill(); } });
    x.globalAlpha = 1; C.forEach((c, i) => { const a = now / 160 + (i * TAU) / n; x.globalAlpha = 0.85; x.fillStyle = c[1]; x.beginPath(); x.arc(X + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, r * 0.95, 0, TAU); x.fill(); }); x.globalAlpha = 1;
    x.fillStyle = '#fff'; x.beginPath(); x.arc(X, cy, r * 0.8, 0, TAU); x.fill(); star(x, X, cy, r * 2.4, now / 300, '#fff', 4, 0.12); return;
  }
  // 大きな 一撃: みんなの 色の 光の 柱 → 色の 輪と すじが 広がる
  const w = (1.5 + 0.42 * n) * (u < 90 ? 0.4 + (u / 90) * 0.9 : 1.3 * (1 - out((u - 90) / (BOND.after - 90)) * 0.95)), a = cl((BOND.after - u) / 300), h = floor + 0.1 - top;
  for (let i = 0; i < 6 + n * 4; i++) { const c = C[i % n], A = (i / (6 + n * 4)) * TAU + 0.2, L = 3 + 12 * out(u / 420) * (0.7 + ((i * 37) % 10) / 22), e = 0.05 + 0.03 * ((i * 13) % 3); x.globalAlpha = 0.75 * a * cl(1.15 - u / 620); if (x.globalAlpha <= 0) break; x.fillStyle = i % 4 ? c[1] : '#fff'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(A - e) * L, Y + Math.sin(A - e) * L); x.lineTo(X + Math.cos(A + e) * L, Y + Math.sin(A + e) * L); x.fill(); }
  C.forEach((c, i) => { const v = cl((u - i * 70) / 620); if (v <= 0 || v >= 1) return; x.globalAlpha = 1 - v; x.strokeStyle = c[1]; x.lineWidth = 0.75 * (1 - v) + 0.08; x.beginPath(); x.arc(X, Y, 0.6 + 9 * out(v), 0, TAU); x.stroke(); });
  x.globalAlpha = 0.38 * a; x.fillStyle = C[0][1]; x.fillRect(X - w * 1.5, top, w * 3, h);
  x.globalAlpha = 0.95 * a; C.forEach((c, i) => { const e = (w * 2) / n; x.fillStyle = c[1]; x.fillRect(X - w + e * i, top, e + 0.02, h); });
  x.globalAlpha = a; x.fillStyle = '#fff'; x.fillRect(X - w * 0.52, top, w * 1.04, h);
  C.forEach((c, i) => { x.globalAlpha = 0.9 * a; x.fillStyle = c[1]; x.beginPath(); x.ellipse(X, floor - 0.05, (w * 1.9 + 1.4 * out(u / 300)) * (1 - i * 0.13), 0.75 * (1 - i * 0.13), 0, 0, TAU); x.fill(); }); x.globalAlpha = a; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(X, floor - 0.05, w * 1.05, 0.34, 0, 0, TAU); x.fill();
  x.globalAlpha = 1; for (let i = 0; i < 14 >> Math.min(1, save.q); i++) { const v = (u / 700 + ((i * 7) % 10) / 10) % 1; star(x, X + Math.sin(i * 2.1) * (w + 0.6 + v), floor - v * 7.5, 0.5 * (1 - v) * a, now / 120 + i, i % 2 ? '#fff' : C[i % n][0]); }
  if (u < 240) { x.globalAlpha = 0.6 * (1 - u / 240); x.fillStyle = '#fff'; x.fillRect(V.x - 2, V.y - 2, V.w + 4, V.h + 4); }
  x.globalAlpha = 1;
}
// ───── 絵（上の 字）─────
// 絆ゲージ（ボスの 体力の すぐ下・左右は まん中 X0 から はば w）
export function bondBar(x, g, now, X0, y, w, up = false) { // up … 字を 上に（体力が 画面の 下に ある 時）
  const s = g.st, q = s.bond, full = q.v >= BOND.max; if (q.on) return;
  s.bondShow = (s.bondShow ?? q.v) + (q.v - (s.bondShow ?? q.v)) * 0.15; const X = X0 - w / 2 + 14, W = w - 14, p = Math.floor(now / 180) % 2;
  x.fillStyle = '#241a2e'; x.fillRect(X - 2, y - 2, W + 4, 11); x.fillStyle = '#4b2f4e'; x.fillRect(X, y, W, 7); x.fillStyle = full ? (p ? '#fff' : '#ffe45c') : '#ff8ac0'; x.fillRect(X, y, W * cl(s.bondShow / BOND.max), 7); x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(X, y, W * cl(s.bondShow / BOND.max), 2);
  words(x, '絆', X - 13, y + 3.5, 15, full ? '#ffe45c' : '#ffc4de');
  if (full && !s.down) words(x, g.game.input.touch ? '絆技が使える！' : g.game.input.pad?.on ? 'L：絆技が使える！' : 'B：絆技が使える！', X0, y + (up ? -12 : 19), 14, p ? '#ffe45c' : '#fff');
}
// さそいの 帯: 3秒の 間、「絆技！」と 参加した 人
export function bondCall(x, g, now, t, W, H) {
  const s = g.st, on = s.bond.on; if (!on || on.go || s.ph !== 'boss') return;
  const u = t - on.t, left = cl(1 - u / BOND.join), y = H * (H > W ? 0.36 : 0.4), z = Math.min(60, W / 6.2, H / 6.5), in_ = out(u / 180), mine = on.who.includes(s.me), l = team(s), n = people(s).length;
  x.globalAlpha = 0.72 * in_; x.fillStyle = '#5a1648'; x.fillRect(0, y - z * 0.95, W, z * 2.65); x.fillStyle = '#ffd66b'; x.fillRect(0, y - z * 0.95 - 3, W, 3); x.fillRect(0, y + z * 1.7, W * left, 4); x.globalAlpha = 1;
  words(x, '絆技！', W / 2 + (1 - in_) * 120, y - z * 0.18, z * (1 + 0.05 * Math.sin(now / 70)), '#ffe45c');
  const sub = mine ? (l.length < n ? '家族の参加を待っている…' : '全員そろった！') : g.game.input.touch ? '「絆技」のボタンで参加！' : g.game.input.pad?.on ? 'Lボタンで参加！' : 'Bキーで参加！';
  words(x, sub, W / 2, y + z * 0.72, Math.min(20, W / 17), mine ? '#fff' : Math.floor(now / 160) % 2 ? '#fff' : '#ffe45c');
  const e = Math.min(84, (W - 20) / Math.max(1, l.length)); l.forEach((o, i) => words(x, o.name, W / 2 + (i - (l.length - 1) / 2) * e, y + z * 1.28, Math.min(16, e / 4), PCOL[o.i % 5]));
}
