// テニスの 画面を かく（client/tennis.js の TennisGame に つける 動き）: コート・球・印・人・ボス・一しゅんの 絵
import { HALF, TIMING, LONG, REACH, DIVE_MS } from '../shared/data/tennis.js';
import { cl, ballAt, lateOf, showAt, shapeAt } from '../shared/tennis-ball.js';
import { colorOf } from './render/race-view.js';
import { drawCourt, drawNet, drawMark } from './render/tennis-court.js';
import { drawBoss } from './render/tennis-boss.js';
import { drawBall, drawFx, RACKETS } from './render/tennis-fx.js';

const SWING = 430, BIG = { tall: 0.8, wide: 0.6 }; // BIG … コートを 走る ボスの 大きさ（横の 画面は 上が せまい。上げた ラケットまで 見える ように 小さめ）
export const DRAW = {
  hueOf(o) { return RACKETS[o.i % RACKETS.length] || 'gold'; },
  draw(now) {
    const s = this.st, G = s.G, c = this.x, V = this.V; if (!G || (s.ph !== 'race' && s.ph !== 'load')) { const st = s.ph === 'result' ? s.res.star : s.opt.star; c.setTransform(this.r, 0, 0, this.r, 0, 0); drawCourt(c, V, { star: st, t: now, mode: s.opt.mode, shape: {} }); drawNet(c, V, { star: st, t: now }); return; }
    const t = this.srv(), f = s.f, B = G.boss, sh = s.sh || shapeAt(G.env, t), jolt = this.shake && now - this.shake < 260 ? Math.sin(now / 22) * 5 * (1 - (now - this.shake) / 260) : 0;
    const F = this.fin, fu = F ? (now - F.at) / F.ms : 1, on = fu >= 0 && fu < 1, zm = on ? 1 + F.z * Math.sin(Math.PI * cl(fu)) ** 0.7 : 1, piv = on ? V.pt(F.x * f, F.y * f, 1.2) : [0, 0]; // 決め絵: 決まった 所へ 少し よる
    c.setTransform(this.r * zm, 0, 0, this.r * zm, this.r * piv[0] * (1 - zm), this.r * (piv[1] * (1 - zm) + jolt)); const big = B && G.balls.some((b) => b.kind === 'big') ? 1 : 0; this.bigU = (this.bigU || 0) + (big - (this.bigU || 0)) * 0.08;
    drawCourt(c, V, { star: G.star, t: now, mode: G.mode, shape: { half: sh.half, ice: f < 0 ? sh.ice.map(([x, y, r]) => [-x, -y, r]) : sh.ice, wind: [sh.wind[0] * f, sh.wind[1] * f] }, big: this.bigU, cheer: cl(((this.clap || 0) - now) / 500) });
    const L = [], P = new Map(); this.names = s.ps.size > 4 ? [] : null; // [奥ゆき, かく]
    if (on && F.b) { const q = F.t + (now - F.at) * 0.3, a = ballAt(F.b, q), T = []; for (let j = 7; j > 0; j--) { const p = ballAt(F.b, q - j * 30); T.push([p.x * f, p.y * f, p.z]); } L.push([a.y * f, () => drawBall(c, V, { x: a.x * f, y: a.y * f, z: a.z, kind: F.b.form ? 'skill' : F.b.kind, fire: F.b.fire, hue: 'gold', t: now, trail: T })]); } // 決まった 球は ゆっくり
    for (const b of G.balls) { const a = ballAt(b, t), at = (p, n) => { const o = this.offOf(b, n); p.x += o[0]; p.y += o[1]; p.z = Math.max(0, p.z + o[2]); return p; }; at(a, now); P.set(b, a); if (t < b.t0 - 30 && b.kind !== 'serve') continue;
      if (!b.fly && b.side === s.my.team && t < b.t1 + lateOf(b) && !b.tmp) { const show = showAt(b); if (a.u > show && a.u >= 0) { const mine = this.mineOf(b), me = s.my, air = mine && b.kind !== 'toss' && this.airFor(b, me); if (air && t < air.t1 + 160) drawMark(c, V, { x: air.x * f, y: me.y * f, u: (t - b.t0) / (air.t1 - b.t0), mine: true, just: Math.abs(t - air.t1) < TIMING.just, t: now, hot: air.how === 'smash' }); drawMark(c, V, { x: b.to[0] * f, y: b.to[1] * f, u: a.u, mine: mine && !air, just: mine && Math.abs(t - b.t1) < TIMING.just, t: now }); if (!mine && b.for !== undefined && s.ps.get(b.for)) this.tag(c, s.ps.get(b.for).name, b.to[0] * f, b.to[1] * f, colorOf(s.ps.get(b.for))); } }
      const fast = b.fly ? 0 : b.form === 'shot' || b.form === 'rush' ? 2 : b.quick || b.form ? 1 : 0, gap = fast > 1 ? 34 : 24, tr = []; for (let j = 7; j > 0; j--) { const q = t - j * gap; if (q > b.t0) { const p = at(ballAt(b, q), now - j * gap); tr.push([p.x * f, p.y * f, p.z]); } } const hue = b.form ? s.ps.get(b.by)?.form?.hue || 'gold' : s.ps.has(b.by) ? this.hueOf(s.ps.get(b.by)) : 'red', y = a.y * f, one = (dx, fake) => L.push([y, () => drawBall(c, V, { x: (a.x + dx) * f, y, z: a.z, kind: b.gold ? 'gold' : b.form ? 'skill' : b.kind, fire: b.fire, up: b.form ? s.ps.get(b.by)?.T?.up : 1, glow: b.form ? s.ps.get(b.by)?.T?.glow : 0, hue, t: now, n: b.n || 0, fast, trail: dx ? tr.map(([p, q, r]) => [p + dx * f, q, r]) : tr, fake })]);
      const sp = Math.sin(Math.PI * cl(a.u * 0.5)); for (const d of b.fakes || []) if (a.u < 0.97) one(d * sp, true); one(0, false); }
    if (B) { const pose = this.bossPose(t, now); L.push([B.y + 0.3, () => drawBoss(c, V, { star: G.star, x: B.x, y: B.y, t: now, face: 0, big: V.portrait ? BIG.tall : BIG.wide, hp: B.hp / B.max, ...pose })]); }
    for (const o of s.ps.values()) { const S = o.team === s.my.team ? 1 : -1; L.push([o.y * f, () => this.man(c, V, o, o.x * f, o.y * f, S, now)]); }
    L.sort((a, b) => b[0] - a[0]); let net = false; for (const [y, fn] of L) { if (!net && y < 0) { drawNet(c, V, { star: G.star, t: now }); net = true; } fn(); } if (!net) drawNet(c, V, { star: G.star, t: now }); if (this.names) this.tags(c, s.my);
    for (const k of [0, 1]) if (G.wall[k] && (B || G.wallT[k] - t > 1000 || now % 260 < 150)) this.wall(c, V, k === s.my.team ? -1 : 1, now); // 対戦: きえる 前に 点めつ
    s.fx = s.fx.filter((q) => drawFx(c, V, { ...q, x: q.x * f, y: q.y * f, tx: q.tx * f, ty: q.ty * f, t: now, ...(q.b ? { way: (g) => { const p = ballAt(q.b, q.b.t0 + q.dur * g); return [p.x * f, p.y * f]; } } : {}) }));
    if (on && F.hard) this.focus(c, V, piv, fu, now);
  },
  // 決まった 時の 集中線
  focus(c, V, [X, Y], u, now) { const R = Math.hypot(V.w, V.h), a = 0.5 * Math.sin(Math.PI * cl(u)), k = Math.floor(now / 90); c.save(); c.fillStyle = `rgba(255,255,255,${a})`; for (let i = 0; i < 26; i++) { const g = (i / 26) * 6.283 + Math.sin(i * 7.1 + k) * 0.06, w = 0.012 + 0.012 * Math.abs(Math.sin(i * 3.7 + k)), r0 = R * (0.24 + 0.1 * Math.abs(Math.sin(i * 5.3 + k))); c.beginPath(); c.moveTo(X + Math.cos(g) * r0, Y + Math.sin(g) * r0); c.lineTo(X + Math.cos(g - w) * R, Y + Math.sin(g - w) * R); c.lineTo(X + Math.cos(g + w) * R, Y + Math.sin(g + w) * R); c.fill(); } c.restore(); },
  text(c, t, X, Y, px, col, a = 1) { c.save(); c.globalAlpha = Math.max(0, a); c.font = `900 ${px.toFixed(1)}px sans-serif`; c.textAlign = 'center'; c.lineWidth = Math.max(3, px * 0.2); c.lineJoin = 'round'; c.strokeStyle = 'rgba(18,14,36,.92)'; c.strokeText(t, X, Y); c.fillStyle = col; c.fillText(t, X, Y); c.restore(); },
  // 5人: 名前は さいごに かく（ネットや 人に かくれない）。重なる 時は、奥の 人の 名前を 上へ なめらかに よける（自分の 名前は 動かさない）
  tags(c, my) {
    const done = []; for (const [o, t, X, Y, px, col, a] of this.names.sort((p, q) => (q[0] === my) - (p[0] === my) || q[3] - p[3])) {
      c.font = `900 ${px}px sans-serif`; const w = c.measureText(t).width / 2 + 3; let y = Y; for (const q of done) if (Math.abs(q[0] - X) < q[2] + w && Math.abs(q[1] - y) < 15) y = q[1] - 15;
      o.up = (o.up || 0) + (y - Y - (o.up || 0)) * 0.2; done.push([X, y, w]); this.text(c, t, X, Y + o.up, px, col, a);
    }
  },
  tag(c, t, x, y, col) { const [X, Y] = this.V.pt(x, y, 0); this.text(c, t, X, Y + 4, 12, col, 0.9); },
  wall(c, V, S, now) { const a = V.pt(-HALF, 10.4 * S, 0), b = V.pt(HALF, 10.4 * S, 0), d = V.pt(HALF, 10.4 * S, 2), e = V.pt(-HALF, 10.4 * S, 2); c.save(); c.globalAlpha = 0.3 + 0.1 * Math.sin(now / 400); c.fillStyle = '#fff3a6'; c.beginPath(); for (const p of [a, b, d, e]) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); c.globalAlpha = 0.9; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); c.restore(); },
  man(c, V, o, x, y, S, now) {
    const s = this.st, long = o.sw?.kind === 'dive' ? DIVE_MS : SWING, w = o.sw && now - o.sw.at < long && now >= o.sw.at ? cl((now - o.sw.at) / long) : null, sp = Math.hypot(o.vx, o.vy), vx = o.vx * s.f, mood = o.mood && now - o.mood[1] < 1500 && now > o.mood[1] - 2000 ? o.mood[0] : null, up = S > 0 ? 'up' : 'down';
    let lean; let act = w !== null ? o.sw.kind : mood || (sp > 0.9 ? 'run' : 'idle'), dir = act === 'run' && Math.abs(vx) > Math.abs(o.vy) * 1.1 ? (vx > 0 ? 'right' : 'left') : up; if (act === 'dive') { const l = o.lean, k = l && now - l[2] < long ? Math.sin(cl((now - l[2]) / long) * 3.14) * 0.6 : 0; if (l) lean = l[0] * s.f < o.x * s.f ? -1 : 1; if (k) { x += (l[0] * s.f - x) * k; y += (l[1] * s.f - y) * k; } }
    this.men.draw(c, V, o, { x, y, z: 0, dir, act, u: w || 0, t: now, hue: this.hueOf(o), lean, back: w !== null && !!o.sw.back, how: w !== null ? o.sw.how : '' }); const low = S < 0 && !V.portrait; let [X, Y, K] = V.pt(x, y, 0); Y += low ? 15 : -K * 2.05; const n = [o.cpu ? 'CPU' : o.name, X, Y, o === s.my ? 13.5 : 12.5, o === s.my ? '#ffe45c' : '#f4f6ff', o.f & 8 ? 0.55 : 1]; if (this.names) this.names.push([o, ...n]); else this.text(c, ...n);
    if (o === s.my) { const [a, b, k] = V.pt(x, y, 0); c.save(); c.globalAlpha = 0.34; c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(a, b, k * REACH, k * REACH * V.tilt, 0, 0, 7); c.stroke(); c.restore(); } // 手の とどく 所
    if (o.f & 7) { const [a, b, k] = V.pt(x, y, 0); c.save(); c.globalAlpha = 0.55; c.strokeStyle = o.f & 4 ? '#b678ff' : o.f & 1 ? '#ffcf3d' : '#8ff0b8'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(a, b, k * (o.f & 2 ? REACH + LONG : 0.8), k * (o.f & 2 ? REACH + LONG : 0.8) * V.tilt, 0, 0, 7); c.stroke(); c.restore(); }
  },
  // ボスの ポーズ: 走る → かまえる（w）→ 打つ／いっぱいに のばす（far）／とどかない（miss）
  bossPose(t, now) {
    const G = this.st.G, B = G.boss, A = (B.act || []).filter((a) => t < a.t + (a.k === 'ok' ? 340 : a.rest)).sort((a, b) => a.t - b.t)[0], near = A && t > A.t - 190; if (G.over) return { pose: G.won ? 'down' : 'win', u: cl((now - G.over) / 1800) }; if (B.diz && (B.diz > t || G.balls.some((b) => b.free))) return B.hurtAt && now - B.hurtAt < 240 ? { pose: 'hurt', u: (now - B.hurtAt) / 240 } : { pose: 'dizzy', u: 0 };
    if (A?.sh && t >= A.t - 200) return { pose: 'shell', u: (t - A.t + 200) / 444, face: -A.s }; // ★2: 甲羅で はね返す（.45 で 当たる）
    if (A?.k === 'ok') { if (t >= A.t) return { pose: 'hit', u: (t - A.t) / 340, from: A.w, face: -A.s }; if (t >= A.a - 60) return { pose: A.w, u: cl((t - A.a + 60) / (A.t - A.a + 60)), face: -A.s }; }
    if (A?.k === 'far' && near) return { pose: 'stretch', u: (t - A.t + 190) / (A.rest + 190), face: -A.s }; if (A?.k === 'miss' && near) return { pose: 'miss', u: (t - A.t + 190) / (A.rest + 190), face: -A.s };
    return B.go ? { pose: 'move', u: 0, face: B.go } : { pose: 'idle', u: 0 };
  },
};
