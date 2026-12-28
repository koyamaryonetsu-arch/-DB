// テニスの 画面を かく（client/tennis.js の TennisGame に つける 動き）: コート・球・印・人・ボス・一しゅんの 絵
import { HALF, BOSS_Y, TIMING, LONG, REACH, DIVE_MS } from '../shared/data/tennis.js';
import { cl, sgn, ballAt, shapeAt } from '../shared/tennis-ball.js';
import { colorOf } from './render/race-view.js';
import { drawCourt, drawNet, drawMark } from './render/tennis-court.js';
import { drawBoss } from './render/tennis-boss.js';
import { drawBall, drawFx, RACKETS } from './render/tennis-fx.js';

const SWING = 430;
export const DRAW = {
  hueOf(o) { return RACKETS[o.i % RACKETS.length] || 'gold'; },
  draw(now) {
    const s = this.st, G = s.G, c = this.x, V = this.V; if (!G || (s.ph !== 'race' && s.ph !== 'load')) { const st = s.ph === 'result' ? s.res.star : s.opt.star; c.setTransform(this.r, 0, 0, this.r, 0, 0); drawCourt(c, V, { star: st, t: now, mode: s.opt.mode, shape: {} }); drawNet(c, V, { star: st, t: now }); return; }
    const t = this.srv(), f = s.f, B = G.boss, sh = s.sh || shapeAt(G.env, t), jolt = this.shake && now - this.shake < 260 ? Math.sin(now / 22) * 5 * (1 - (now - this.shake) / 260) : 0;
    c.setTransform(this.r, 0, 0, this.r, 0, jolt * this.r); const big = B && G.balls.some((b) => b.kind === 'big') ? 1 : 0; this.bigU = (this.bigU || 0) + (big - (this.bigU || 0)) * 0.08;
    drawCourt(c, V, { star: G.star, t: now, mode: G.mode, shape: { half: sh.half, ice: f < 0 ? sh.ice.map(([x, y, r]) => [-x, -y, r]) : sh.ice, wind: [sh.wind[0] * f, sh.wind[1] * f] }, big: this.bigU });
    const L = [], P = new Map(); // [奥ゆき, かく]
    for (const b of G.balls) { const a = ballAt(b, t), k = b.off ? 1 - cl((now - b.offAt) / 170) : 0; if (k > 0) { a.x += b.off[0] * k; a.y += b.off[1] * k; a.z = Math.max(0, a.z + b.off[2] * k); } P.set(b, a); if (t < b.t0 - 30 && b.kind !== 'serve') continue;
      if (!b.fly && b.side === s.my.team && t < b.t1 + TIMING.late && !b.tmp) { const show = b.fakes ? 0.42 : b.form === 'drop' ? 0.6 : 0; if (a.u > show && a.u >= 0) { const mine = this.mineOf(b), me = s.my, air = mine && b.kind !== 'toss' && this.airFor(b, me); if (air && t < air.t1 + 160) drawMark(c, V, { x: air.x * f, y: me.y * f, u: (t - b.t0) / (air.t1 - b.t0), mine: true, just: Math.abs(t - air.t1) < TIMING.just, t: now, hot: air.how === 'smash' }); drawMark(c, V, { x: b.to[0] * f, y: b.to[1] * f, u: a.u, mine: mine && !air, just: mine && Math.abs(t - b.t1) < TIMING.just, t: now }); if (!mine && b.for !== undefined && s.ps.get(b.for)) this.tag(c, s.ps.get(b.for).name, b.to[0] * f, b.to[1] * f, colorOf(s.ps.get(b.for))); } }
      const tr = []; for (let j = 7; j > 0; j--) { const q = t - j * 24; if (q > b.t0) { const p = ballAt(b, q); tr.push([p.x * f, p.y * f, p.z]); } } const hue = b.form ? s.ps.get(b.by)?.form?.hue || 'gold' : s.ps.has(b.by) ? this.hueOf(s.ps.get(b.by)) : 'red', y = a.y * f, one = (dx, fake) => L.push([y, () => drawBall(c, V, { x: (a.x + dx) * f, y, z: a.z, kind: b.form ? 'skill' : b.kind, up: b.form ? s.ps.get(b.by)?.T?.up : 1, glow: b.form ? s.ps.get(b.by)?.T?.glow : 0, hue, t: now, trail: dx ? tr.map(([p, q, r]) => [p + dx * f, q, r]) : tr, fake })]);
      const sp = Math.sin(Math.PI * cl(a.u * 0.5)); for (const d of b.fakes || []) if (a.u < 0.97) one(d * sp, true); one(0, false); }
    if (B) { const pose = this.bossPose(t, now); L.push([BOSS_Y + 0.5, () => drawBoss(c, V, { star: G.star, x: B.x, y: BOSS_Y, t: now, face: 0, hp: B.hp / B.max, ...pose })]); }
    for (const o of s.ps.values()) { if (B && o.out) continue; const S = o.team === s.my.team ? 1 : -1, [ox, oy] = o.out ? [6.1 * S * sgn(0), -9.5 * S] : [o.x * f, o.y * f]; L.push([oy, () => this.man(c, V, o, ox, oy, S, now)]); }
    L.sort((a, b) => b[0] - a[0]); let net = false; for (const [y, fn] of L) { if (!net && y < 0) { drawNet(c, V, { star: G.star, t: now }); net = true; } fn(); } if (!net) drawNet(c, V, { star: G.star, t: now });
    for (const k of [0, 1]) if (G.wall[k]) this.wall(c, V, k === s.my.team ? -1 : 1, now);
    s.fx = s.fx.filter((q) => drawFx(c, V, { ...q, x: q.x * f, y: q.y * f, tx: q.tx * f, ty: q.ty * f, t: now }));
    for (const n of s.nums || []) { const u = (now - n.at) / 900; if (u > 1) continue; const [X, Y, k] = V.pt(n.x, BOSS_Y, 3 + u * 2); this.text(c, String(Math.round(n.d * 10)), X, Y, Math.max(15, k * (n.d > 3 ? 1.7 : 1.05)), n.d > 3 ? '#ffe45c' : '#fff', 1 - Math.max(0, u - 0.6) * 2.5); }
  },
  text(c, t, X, Y, px, col, a = 1) { c.save(); c.globalAlpha = Math.max(0, a); c.font = `900 ${px.toFixed(1)}px sans-serif`; c.textAlign = 'center'; c.lineWidth = Math.max(3, px * 0.2); c.lineJoin = 'round'; c.strokeStyle = 'rgba(18,14,36,.92)'; c.strokeText(t, X, Y); c.fillStyle = col; c.fillText(t, X, Y); c.restore(); },
  tag(c, t, x, y, col) { const [X, Y] = this.V.pt(x, y, 0); this.text(c, t, X, Y + 4, 12, col, 0.9); },
  wall(c, V, S, now) { const a = V.pt(-HALF, 10.4 * S, 0), b = V.pt(HALF, 10.4 * S, 0), d = V.pt(HALF, 10.4 * S, 2), e = V.pt(-HALF, 10.4 * S, 2); c.save(); c.globalAlpha = 0.3 + 0.1 * Math.sin(now / 400); c.fillStyle = '#fff3a6'; c.beginPath(); for (const p of [a, b, d, e]) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); c.globalAlpha = 0.9; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); c.restore(); },
  man(c, V, o, x, y, S, now) {
    const s = this.st, long = o.sw?.kind === 'dive' ? DIVE_MS : SWING, w = o.sw && now - o.sw.at < long && now >= o.sw.at ? cl((now - o.sw.at) / long) : null, sp = Math.hypot(o.vx, o.vy), vx = o.vx * s.f, mood = o.mood && now - o.mood[1] < 1500 && now > o.mood[1] - 2000 ? o.mood[0] : null, up = S > 0 ? 'up' : 'down';
    let lean; let act = w !== null ? o.sw.kind : mood || (sp > 0.9 && !o.out ? 'run' : 'idle'), dir = act === 'run' && Math.abs(vx) > Math.abs(o.vy) * 1.1 ? (vx > 0 ? 'right' : 'left') : up; if (act === 'dive') { const l = o.lean, k = l && now - l[2] < long ? Math.sin(cl((now - l[2]) / long) * 3.14) * 0.6 : 0; if (l) lean = l[0] * s.f < o.x * s.f ? -1 : 1; if (k) { x += (l[0] * s.f - x) * k; y += (l[1] * s.f - y) * k; } }
    this.men.draw(c, V, o, { x, y, z: 0, dir, act, u: w || 0, t: now, hue: this.hueOf(o), lean }); const low = S < 0 && !V.portrait; let [X, Y] = V.pt(x, y, low ? 0 : 3.05); if (low) Y += 17; this.text(c, o.cpu ? 'CPU' : o.name, X, Y, o === s.my ? 13.5 : 12.5, o === s.my ? '#ffe45c' : '#f4f6ff', o.f & 8 ? 0.55 : 1);
    if (o === s.my && !o.out) { const [a, b, k] = V.pt(x, y, 0); c.save(); c.globalAlpha = 0.34; c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(a, b, k * REACH, k * REACH * V.tilt, 0, 0, 7); c.stroke(); c.restore(); } // 手の とどく 所
    if (o.f & 7) { const [a, b, k] = V.pt(x, y, 0); c.save(); c.globalAlpha = 0.55; c.strokeStyle = o.f & 4 ? '#b678ff' : o.f & 1 ? '#ffcf3d' : '#8ff0b8'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(a, b, k * (o.f & 2 ? REACH + LONG : 0.8), k * (o.f & 2 ? REACH + LONG : 0.8) * V.tilt, 0, 0, 7); c.stroke(); c.restore(); }
  },
  bossPose(t, now) {
    const G = this.st.G, B = G.boss, W = B.wind, map = { hit: 'wind', drop: 'wind', high: 'high', curve: 'curve', split: 'split', big: 'big' };
    if (G.over) return { pose: G.won ? 'down' : 'win', u: cl((now - G.over) / 1800) }; if (B.diz > t) return { pose: 'dizzy', u: 0 };
    if (W && t < W.t1) return { pose: map[W.act], u: cl((t - W.t0) / (W.t1 - W.t0)) }; if (W && t < W.t1 + 350) return { pose: 'hit', u: (t - W.t1) / 350, from: map[W.act] };
    if (B.hurtAt && now - B.hurtAt < 380) return { pose: 'hurt', u: (now - B.hurtAt) / 380 }; return { pose: Math.abs(B.nx - B.x) > 0.15 ? 'move' : 'idle', u: 0 };
  },
};
