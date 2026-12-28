// 「フウラと飛ぶ」の 1コマを 組み立てる（奥 → 手前: 空・かべ・海・雲・流れる 物・風の 筋・フウラと 家族・手前の 葉・光）
import { cl, mix, ease, rnd, mk, lin, rad, glow, hexA, TAU } from './render/tennis-kit.js';
import { HUES } from '../shared/data/job-signs.js';
import { secAt, thingAt } from '../shared/fuura-path.js';
import { paletteAt, drawSky, drawSea, drawWall, drawPuffs, drawSwirl } from './render/fuura-fly-sky.js';
import { drawBird, drawDown } from './render/fuura-fly-bird.js';
import { drawThing, drawWind, drawStreaks } from './render/fuura-fly-things.js';

const SEAT = [[0, 0.6], [-0.19, 0.2], [0.19, 0.2], [-0.19, -0.18], [0.19, -0.18], [0, -0.46], [-0.33, 0.02], [0.33, 0.02], [0, 0.02]], DOT = 0.029; // 背の 上の 席 [横, 前]・主人公の 1ドットは 何マスか
export const DRAW = {
  draw(now) {
    const s = this.st, c = this.x, C = this.C, p = s.p, r = this.r, t = this.srv(), S = secAt(s.F, p.D); if (!s.loaded || s.ph === 'load') { this.blk.style.opacity = 1; return; }
    const P = paletteAt(S, p.D), hurt = s.pose.hurt || 0, u = 0.1, D = p.D; C.x += (p.x * (this.port ? 0.74 : 0.62) - C.x) * u; C.y += (p.y * 0.5 + (this.port ? 2.5 : 1.35) - C.y) * u; const jolt = hurt * C.U * 0.16 + (s.gust ? C.U * 0.03 : 0) + C.U * 0.012 * S.hum;
    c.setTransform(r, 0, 0, r, 0, 0); c.save(); c.translate(C.w / 2 + Math.sin(now / 23) * jolt, C.h / 2 + Math.cos(now / 29) * jolt); c.rotate(-s.pose.roll * 0.09); c.scale(1.04, 1.04); c.translate(-C.w / 2, -C.h / 2);
    const into = S.swirl ? 1 : S.wall ? ease((D - S.base - S.len * 0.84) / (S.len * 0.15)) : 0; if (into < 1) { drawSky(c, C, P, t); drawWall(c, C, P, D, S, t); if (S.sea) drawSea(c, C, P, D, S, t); } if (into > 0) drawSwirl(c, C, P, D, t, into); drawPuffs(c, C, P, D, 12, false); drawStreaks(c, C, P, D, t, 40, false, P.lit);
    const list = this.all().map((q) => [q, q.d - D]).filter(([q, z]) => z < 150 && z > -8 && (!(s.gone.get(q.id) >= 90) || (s.dead.get(q.id) || 0) > now)).sort((a, b) => b[1] - a[1]); let done = false;
    const mid = () => { if (done) return; done = true; for (const q of [S, s.F.secs[S.k + 1]]) for (const w of q?.winds || []) if (w.d0 < D + 92 && w.d1 > D - 7) drawWind(c, C, P, w, D, t, s.wind); this.shots(c, C, now, t); this.bird(c, C, P, now); };
    for (const [q, z] of list) { if (z < 0) mid(); drawThing(c, C, P, q, D, t); } mid(); drawPuffs(c, C, P, D, 12, true); drawStreaks(c, C, P, D, t, 40, true, P.lit); this.sparks(c, C, now, t); c.restore();
    // ふちの 暗さ・息が 少ない 時の 赤み
    const m = Math.max(C.w, C.h), low = cl((0.36 - s.bv) / 0.36), edge = (a, col) => { c.fillStyle = rad(c, C.w / 2, C.h / 2, m * 0.72, [0, hexA(col, 0)], [0.6, hexA(col, 0)], [1, hexA(col, a)]); c.fillRect(0, 0, C.w, C.h); }; edge(0.4 + low * 0.3, '#060818'); if (low > 0 && s.ph === 'fly') edge(low * (0.3 + 0.12 * Math.sin(now / 300)), '#aa182c');
    if (!this.mine && s.ph === 'fly' && (!this.hud.touchy() || now - (this.hud.aimUse || 0) < 2500)) this.aim(c, C, now);
    this.blk.style.opacity = (s.ph === 'fall' ? ease((now - s.fallAt - 1300) / 1000) : s.ph === 'out' ? ease((now - s.outAt - 700) / 1300) : 1 - ease((now - s.startAt - 100) / 1500)).toFixed(2);
  },
  // フウラと 背の 家族: 1まいの 絵に してから、空の 光を のせる
  bird(c, C, P, now) {
    const s = this.st, p = s.p, o = s.pose, U = C.U, r = this.r, W = Math.ceil(U * 7.8 * r), H = Math.ceil(U * 6.4 * r), X = C.hx + (p.x - C.x) * U, Y = C.hy - (p.y - C.y) * U + o.dive * o.dive * C.h * 0.55; if (!this.bc || this.bc.width !== W || this.bc.height !== H) { this.bc = mk(W, H); this.bx = this.bc.getContext('2d'); }
    const x = this.bx; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.setTransform(r, 0, 0, r, 0, 0); drawBird(x, { x: U * 3.9, y: U * 3, U, t: now, ph: o.ph, power: o.power, roll: o.roll, pitch: o.pitch, ruf: o.ruf, hurt: o.hurt || 0, dive: o.dive || 0, riders: (a, b, pj) => this.riders(a, b, pj, now) });
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; const g = P.gx < 0 ? [0, W] : [W, 0]; x.fillStyle = lin(x, g[0], H * 0.3, g[1], H * 0.6, [0, hexA(P.glow, 0.34 * P.ga)], [0.34, hexA(P.glow, 0.08 * P.ga)], [0.55, `rgba(16,20,56,${P.dim * 0.62})`], [1, `rgba(12,14,44,${P.dim * 1.15})`]); x.fillRect(0, 0, W, H); if (o.hurt > 0.05) { x.fillStyle = `rgba(255,240,240,${o.hurt * 0.25})`; x.fillRect(0, 0, W, H); }
    if (s.wind) glow(c, X, Y, U * 2.6, '#bff2ff', 0.16); c.drawImage(this.bc, X - U * 3.9, Y - U * 3, U * 7.8, U * 6.4);
  },
  riders(c, U, pj, now) {
    const s = this.st, l = [...s.ps.values()].filter((o) => o.on && o.look), rein = l.find((o) => o.i === s.rein), list = [rein, ...l.filter((o) => o !== rein)].map((o, k) => o && [o, ...(SEAT[k] || SEAT[8]), k]).filter(Boolean).sort((a, b) => b[2] - a[2]), d = U * DOT;
    for (const [o, x, z, k] of list) {
      const [X, Y] = pj([x, 0.34, z]), a = o.sw ? (now - o.sw) / 460 : 9, hit = a < 1, f = this.men.frame(o, 'up', hit ? 'swing' : 'idle', hit ? (a < 0.16 ? 1 : a < 0.3 ? 2 : a < 0.5 ? 3 : 4) : 0), bob = Math.sin(now / 260 + o.i * 2) * 0.2, oval = (y, w, h, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(X, Y + d * y, d * w, d * h, 0, 0, TAU); c.fill(); };
      oval(1.4, 7.6, 3.6, 'rgba(50,60,90,.36)'); oval(0.5, 6.6, 3, '#3b2a34'); oval(0.4, 6.1, 2.6, k ? '#9a3f58' : '#b8862e'); if (!f?.cv) continue; const h = f.ay - 5.6; // 腰から 下は くらに かくれる
      c.save(); c.translate(X, Y + bob * d); c.rotate(-s.pose.roll * 0.22); c.drawImage(f.cv, 0, 0, f.cv.width, (f.cv.height * h) / f.h, -f.ax * d, (1 - h) * d, f.w * d, h * d); c.restore();
      if (!k) { const [hx, hy] = pj([s.pose.roll * 0.1, 0.32, 1.02]); for (const [w, col] of [[1.3, '#2e1c1c'], [0.7, '#a8643a']]) { c.strokeStyle = col; c.lineWidth = Math.max(0.8, d * w); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(X + q * d * 5, Y - d * 4.6); c.quadraticCurveTo(X + q * d * 7.4, Y - d * 9, hx + q * U * 0.17, hy); c.stroke(); } } }
    }
  },
  seatXY(i) { const s = this.st, C = this.C, l = [...s.ps.values()].filter((o) => o.on && o.look && o.i !== s.rein), k = l.findIndex((o) => o.i === i), [x, z] = SEAT[k + 1] || SEAT[0]; return [C.hx + (s.p.x - C.x + x) * C.U, C.hy - (s.p.y - C.y) * C.U - (0.62 + z * 0.67) * C.U]; },
  // 打った 光: 色は 職業の しるし
  shots(c, C, now, t) {
    const s = this.st; c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (const f of s.shots) {
      const u = (now - f.at) / f.ms, H = HUES[f.hue] || HUES.wind, [x0, y0] = this.seatXY(f.i); let X = f.tx, Y = f.ty, k1 = 0.3; if (f.q) { const a = thingAt(f.q, s.p.D, t), q = C.f / (C.near + Math.max(-6, a.z)); X = C.hx + (a.x - C.x) * q; Y = C.hy - (a.y - C.y) * q; k1 = cl(q / C.U, 0.12, 1); } if (X === undefined || u > 1) continue;
      const e = 1 - (1 - u) ** 1.7, at = (v) => [mix(x0, X, v), mix(y0, Y, v) - Math.sin(Math.PI * v) * C.U * 0.35], sz = mix(1, k1, e) * C.U * 0.2; let last = null; for (let i = 0; i < 9; i++) { const q = at(Math.max(0, e - i * 0.045)); if (last) { c.globalAlpha = (1 - i / 9) * 0.85; c.strokeStyle = i < 3 ? H[0] : H[1]; c.lineWidth = sz * (1 - i / 10); c.beginPath(); c.moveTo(last[0], last[1]); c.lineTo(q[0], q[1]); c.stroke(); } last = q; } const [a, b] = at(e); c.globalAlpha = 1; glow(c, a, b, sz * 3.2, H[1], 0.9); glow(c, a, b, sz * 1.3, '#ffffff', 0.9);
    } c.restore();
  },
  // はじけた 物・当たって 散る 羽
  sparks(c, C, now, t) {
    const s = this.st; for (const [id, at] of s.dead) if (now >= at) { const q = this.find(id); s.dead.delete(id); if (q) { s.fx.push({ k: 'burst', q: { ...q }, at: now }); this.snd('burst'); } }
    for (const f of s.fx) {
      const u = (now - f.at) / (f.k === 'burst' ? 700 : f.k === 'hit' ? 1500 : 320); if (u < 0 || u > 1) continue; const e = 1 - (1 - u) ** 2;
      if (f.k === 'hit') { const X = C.hx + (f.x - C.x) * C.U, Y = C.hy - (f.y - C.y) * C.U; if (u < 0.12) glow(c, X, Y, C.U * 2.4, '#ffffff', 0.6 * (1 - u / 0.12)); for (let i = 0; i < 16; i++) { const a = rnd(i, 81) * TAU, d = C.U * (0.4 + 2.4 * rnd(i, 82)) * e; drawDown(c, X + Math.cos(a) * d + Math.sin(u * 7 + i) * C.U * 0.16, Y + Math.sin(a) * d * 0.7 + u * u * C.U * 1.3, C.U * (0.26 + 0.2 * rnd(i, 83)), a + u * 5 * (i % 2 ? 1 : -1), cl((1 - u) * 1.8)); } continue; }
      const p = thingAt(f.q, s.p.D, t), q = C.f / (C.near + Math.max(-5, p.z)), X = C.hx + (p.x - C.x) * q, Y = C.hy - (p.y - C.y) * q; if (f.k !== 'burst') { glow(c, X, Y, q * 0.9, f.k === 'ting' ? '#dfe8ff' : '#fff0c0', 0.8 * (1 - u)); continue; }
      glow(c, X, Y, q * (1 + u * 1.6), '#fff2cf', 0.9 * (1 - u) ** 2); const cols = f.q.k === 'kite' || f.q.k === 'kasa' ? ['#d8463e', '#f3e9d2', '#2f5f9e'] : f.q.k === 'leaf' ? ['#6d8f45', '#a9a04a', '#b8683a'] : f.q.k === 'tile' ? ['#a9b8d2', '#66779a', '#3c4a6c'] : ['#a37a58', '#76543f', '#cfa67c']; for (let i = 0; i < 13; i++) { const a = rnd(i, 91) * TAU, d = q * (0.3 + 2.1 * rnd(i, 92)) * e, w = Math.min(q, C.U * 1.4) * (0.07 + 0.11 * rnd(i, 93)); c.save(); c.globalAlpha = 1 - u * u; c.translate(X + Math.cos(a) * d, Y + Math.sin(a) * d + u * u * q * 0.8); c.rotate(a + u * 9 * (i % 2 ? 1 : -1)); c.fillStyle = cols[i % 3]; c.scale(1, 0.3 + 0.7 * Math.abs(Math.sin(u * 14 + i))); c.beginPath(); c.moveTo(-w, -w * 0.5); c.lineTo(w * 0.8, -w * 0.7); c.lineTo(w, w * 0.4); c.lineTo(-w * 0.3, w * 0.75); c.closePath(); c.fill(); c.restore(); }
    }
  },
  aim(c, C, now) {
    const s = this.st, X = ((s.aim.x + 1) / 2) * C.w, Y = ((1 - s.aim.y) / 2) * C.h, H = HUES[s.my?.form?.hue] || HUES.gold, R = Math.min(C.w, C.h) * 0.052 * (1 + 0.35 * cl(1 - (now - (s.shotAt || 0)) / 260));
    for (const [w, col] of [[4.4, 'rgba(10,10,30,.55)'], [2, H[0]]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * (TAU / 4) + 0.35; c.moveTo(X + Math.cos(a) * R, Y + Math.sin(a) * R); c.arc(X, Y, R, a, a + 0.87); } c.stroke(); } c.fillStyle = H[1]; c.beginPath(); c.arc(X, Y, 2.4, 0, TAU); c.fill();
  },
};
