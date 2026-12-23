// 第141回 A組: 回っている 間の 大きな 円ばん（立体）
//   ・まどの 小さい 円ばんと 同じ 絵を、カメラの 角度と 大きさだけ なめらかに かえて 大きく する（e: 0 = 小さい 円ばんと ぴったり 同じ・1 = 立体）
//     とちゅうで べつの 絵に 切りかえない。回る 向き・玉・数の 並びも ui/roulette.js の anim を そのまま 見る
//   ・WebGL は 使わない。円ばんを わ（リング）に 分けて、高さの ぶん ずらした だ円に はる（すりばち → 仕切り → 塔 → ふち）
//   ・重い きかいでは 尾・きらめき・ランプの にじみ だけ へらす（形は 同じ）
import { lin, rad, cv } from './room-casino-art.js';
import { WHEEL } from '../../shared/data/roulette.js';
import { W, STEP, WIDX, LAMP_R, POCKET, frame, plate, turret, gloss, litLamps, popNumber, circ } from './roulette-wheel.js';

const C = W / 2, TAU = Math.PI * 2;
// 高さ（ドット。ふちが いちばん 高く、ポケットが いちばん ひくい）
const H = { base: -34, pocket: -17, num0: -7, num1: -5, lip: 9, rim: 15, cone0: -8, cone1: 3, arm: 15, hub: 22 };
const CAP = 56; // 下の 文の ぶん（CSS ピクセル）

// ── 時間の きまり（はじめから おわりまで 3.8びょう）──
export const SPIN = { in: 500, land: 2950, out: 3400, end: 3800, skip: 320 };
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
// t（ミリびょう）→ { x: 玉と 円ばんの すすみ 0〜1, e: カメラ 0〜1, done }。skip: とばした ときの { t, x, e }
export function spinPlan(t, skip = null) {
  if (skip) {
    const u = Math.min(1, (t - skip.t) / SPIN.skip);
    return { x: skip.x + (1 - skip.x) * (1 - (1 - u) ** 2), e: skip.e * (1 - ease(u)), done: u >= 1 };
  }
  return { x: Math.min(1, t / SPIN.land), e: t < SPIN.in ? ease(t / SPIN.in) : t > SPIN.out ? 1 - ease((t - SPIN.out) / (SPIN.end - SPIN.out)) : 1, done: t >= SPIN.end };
}

let slowMs = 0; // 前に 回した ときの 1コマの 時間（重い きかいか どうか）

export class WheelStage {
  // small … まどの 小さい 円ばん（canvas）・nums … かけた 数 → 強さ（1: その数だけ・0.5: 赤など）
  constructor(small, k, nums, lines = '') {
    this.small = small; this.k = k; this.nums = nums;
    this.lite = slowMs > 26;
    this.el = document.createElement('div');
    this.el.className = 'rl-stage';
    this.veil = document.createElement('div'); this.veil.className = 'rl-stage-veil';
    this.cv = document.createElement('canvas'); this.cv.className = 'rl-stage-cv';
    this.cap = document.createElement('div'); this.cap.className = 'rl-stage-cap';
    this.msg = document.createElement('div'); this.bet = document.createElement('div'); this.bet.className = 'rl-stage-bet'; this.bet.textContent = lines;
    this.cap.append(this.msg, this.bet);
    this.el.append(this.veil, this.cv, this.cap);
    document.getElementById('ui').append(this.el);
    this.x = this.cv.getContext('2d');
    this.dts = [];
    this.pats = new Map();
    this.ox = this.oy = 0; // かきためる 絵の 左上
    this.up = null; // ふち（動かない ところ）を かきためた 絵
    this.resize();
  }

  say(t) { if (this.msg.textContent !== t) this.msg.textContent = t; }

  // 画面の 大きさ・向きが かわったら 作りなおす（毎コマ 見る）
  resize() {
    const w = this.el.clientWidth || innerWidth, h = this.el.clientHeight || innerHeight;
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    const max = this.lite ? 0.7e6 : 2.6e6, dpr = Math.min(globalThis.devicePixelRatio || 1, 3, Math.sqrt(max / (w * h)));
    this.dpr = Math.max(1, dpr);
    this.cv.width = Math.round(w * this.dpr); this.cv.height = Math.round(h * this.dpr);
    this.tilt = (w > h ? 50 : 43) * Math.PI / 180; // たてなが の 画面は すこし 上から（大きく 見える）
    const c = Math.cos(this.tilt), s = Math.sin(this.tilt), up = 158 * c + H.rim * s, down = 158 * c - H.base * s;
    const room = h - CAP - 14;
    this.big = Math.min((w * 0.985) / (W + 2), room / (up + down));
    this.bigX = w / 2;
    this.bigY = Math.max(6 + up * this.big, (h - CAP) / 2 + ((up - down) / 2) * this.big);
    this.cap.style.top = `${Math.min(h - CAP, this.bigY + down * this.big + 12)}px`; // 文は 円ばんの すぐ 下
    this.makeRim();
  }

  pat(c) { let p = this.pats.get(c); if (!p) this.pats.set(c, (p = this.x.createPattern(c, 'no-repeat'))); return p; }

  // カメラ
  cam(e) {
    const b = this.small.getBoundingClientRect(), o = this.el.getBoundingClientRect();
    const q = o.width ? this.w / o.width : 1, s0 = (b.width * q) / W || this.big;
    const x0 = (b.left - o.left + b.width / 2) * q, y0 = (b.top - o.top + b.height / 2) * q;
    this.s = s0 * (this.big / s0) ** e; // 大きさは かけ算で（寄る はやさが 目に いちように 見える）
    const m = (this.s - s0) / (this.big - s0 || 1), f = Number.isFinite(m) && this.big > s0 ? m : e;
    this.cx = x0 + (this.bigX - x0) * f; this.cy = y0 + (this.bigY - y0) * f;
    this.c = Math.cos(this.tilt * e); this.sn = Math.sin(this.tilt * e); this.e = e;
  }
  at(r, a, h) { return [this.cx + this.s * r * Math.cos(a), this.cy + this.s * (r * Math.sin(a) * this.c - h * this.sn)]; }
  // 高さ h の めんに 座標を あわせる（rot だけ 回す）
  plane(h, rot = 0, x = this.x) {
    const d = this.dpr, s = this.s * d;
    x.setTransform(s, 0, 0, s * this.c, this.cx * d - this.ox, (this.cy - this.s * h * this.sn) * d - this.oy);
    if (rot) x.rotate(rot);
  }
  flat(x = this.x) { x.setTransform(this.dpr, 0, 0, this.dpr, -this.ox, -this.oy); }
  // わ（r0〜r1）を 高さ h に はる
  slice(img, r0, r1, h, rot, x = this.x) {
    this.plane(h, rot, x);
    x.scale(1 / this.k, 1 / this.k); x.translate(-C * this.k, -C * this.k);
    x.fillStyle = this.pat(img);
    x.beginPath(); x.arc(C * this.k, C * this.k, r1 * this.k, 0, TAU);
    if (r0 > 0) { x.moveTo((C + r0) * this.k, C * this.k); x.arc(C * this.k, C * this.k, r0 * this.k, TAU, 0, true); }
    x.fill();
  }
  // まるい かべ（r・高さ h0〜h1）。inner … うちがわの かべ（むこうの 半分が 見える）
  band(r, h0, h1, fill, inner, x = this.x) {
    if (this.sn < 0.01) return;
    this.flat(x);
    const R = r * this.s, y0 = this.cy - this.s * h0 * this.sn, y1 = this.cy - this.s * h1 * this.sn, a = inner ? Math.PI : 0;
    x.beginPath(); x.ellipse(this.cx, y1, R, R * this.c, 0, a, a + Math.PI); x.ellipse(this.cx, y0, R, R * this.c, 0, a + Math.PI, a, true); x.closePath();
    x.fillStyle = fill; x.fill();
  }

  // a: ui/roulette.js の anim・e: カメラ 0〜1
  draw(a, e, now, dt) {
    this.resize();
    if (dt < 200) this.dts.push(dt);
    this.cam(e);
    const { x } = this, still = e === 1;
    // 消すのは 前の コマで かいた 所だけ
    const box = still ? this.up.box : [0, 0, this.cv.width, this.cv.height];
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(...(this.wasStill ? box : [0, 0, this.cv.width, this.cv.height]));
    this.wasStill = still;
    this.veil.style.opacity = e; this.cap.style.opacity = Math.max(0, e * 1.6 - 0.6);
    if (still) { x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(this.up.low, box[0], box[1]); } else this.under(x);
    this.inside(a, now);
    if (still) { x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(this.up.track, box[0], box[1]); } else this.track(x);
    const out = this.ball(a);
    if (out.r > 107) this.drawBall(a, out);
    if (still) { x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(this.up.rim, box[0], box[1]); } else this.rim(x);
    this.lamps(a, now);
    this.number(a, now);
    return this.x;
  }

  // 動かない ところは、立体に なりきった 形を 1回だけ かいて はりつける。
  // 動き出す まえに かいて おく（とちゅうで 引っかからない ように）
  makeRim() {
    this.cam(1);
    // 円ばんの まわりだけの 大きさ（画面 ぜんぶの 大きさには しない → 軽い）
    const d = this.dpr, s = this.big, x0 = Math.max(0, Math.floor((this.cx - 186 * s) * d)), x1 = Math.min(this.cv.width, Math.ceil((this.cx + 186 * s) * d));
    const y0 = Math.max(0, Math.floor((this.cy - (164 * this.c + 30 * this.sn) * s) * d)), y1 = Math.min(this.cv.height, Math.ceil((this.cy + (190 * this.c + 44 * this.sn) * s) * d));
    this.ox = x0; this.oy = y0;
    const layer = (f) => { const [c, x] = cv(x1 - x0, y1 - y0); f(x); return c; };
    const old = this.pats; this.pats = new Map();
    this.up = { box: [x0, y0, x1 - x0, y1 - y0], low: layer((x) => this.under(x)), track: layer((x) => this.track(x)), rim: layer((x) => this.rim(x)), gloss: layer((x) => this.light(x)) };
    this.pats = old;
    this.ox = this.oy = 0;
  }

  // 下の かげ・外がわの かべ（木の 胴）
  under(x) {
    const { e, s } = this;
    if (e <= 0) return;
    this.flat(x);
    const y = this.cy - s * H.base * this.sn;
    x.globalAlpha = e; x.save(); x.translate(this.cx, y + 8 * s); x.scale(1, this.c);
    const g = x.createRadialGradient(0, 0, 120 * s, 0, 0, 182 * s); g.addColorStop(0, 'rgba(0, 0, 0, 0.75)'); g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, 182 * s, 0, TAU); x.fill(); x.restore(); x.globalAlpha = 1;
    const l = this.cx - 158 * s, r = this.cx + 158 * s;
    this.band(150, H.base, H.rim - 6, lin(x, l, 0, r, 0, '#2a1006', '#6a3216', '#a86430', '#7a3e1c', '#3a180a'), false, x);
    this.band(156, H.base + 22, H.rim - 3, lin(x, l, 0, r, 0, '#3a180a', '#8a4a20', '#d0904c', '#9a5828', '#4a200c'), false, x);
    this.band(157, H.base + 18, H.base + 23, lin(x, l, 0, r, 0, '#6a4010', '#e8b848', '#fff4bc', '#d8a038', '#6a4010'), false, x);
    this.band(159.5, H.rim - 7, H.rim, lin(x, l, 0, r, 0, '#6a4010', '#e8b848', '#fff4bc', '#d8a038', '#6a4010'), false, x);
    this.band(151, H.base, H.base + 5, lin(x, l, 0, r, 0, '#6a4010', '#d8a038', '#fff0b0', '#c88c2c', '#5a3408'), false, x);
  }

  // すりばちの 中（ポケット・仕切り・塔・数字の わ）
  inside(a, now) {
    const { x, k, e, s } = this, w = a.wheel, P = plate(k), B = this.ball(a);
    this.plane(H.pocket); circ(x, 124, '#120806', 0, 0);
    this.slice(P, 86, 107.5, H.pocket, w);
    this.shade(107, H.pocket, 0.5);
    // 当たった ポケット
    if (a.pop) this.glow(w + WIDX[a.pop.n] * STEP - Math.PI / 2, 90, 107, H.pocket, now);
    // 数字の わの うちがわの かべ
    this.band(107, H.pocket, H.num0, lin(x, this.cx - 107 * s, 0, this.cx + 107 * s, 0, '#5a3408', '#c88c2c', '#fff0b0', '#c88c2c', '#5a3408'), true);
    this.frets(w, -1);
    if (B.r <= 107 && Math.sin(B.a) < 0) this.drawBall(a, B);
    // まん中の 木の 山（外から 中へ すこしずつ 高く）
    const N = this.lite ? 7 : 13;
    for (let i = 0; i < N; i++) { const u = i / (N - 1), r = 90 - u * 62; this.slice(P, 0, r, H.cone0 + (H.cone1 - H.cone0) * Math.sin(u * Math.PI / 2), w); }
    this.shine(now);
    this.tower(w);
    this.frets(w, 1);
    if (B.r <= 107 && Math.sin(B.a) >= 0) this.drawBall(a, B);
    // 数字の わ（数字が ずれない ように 1まい。手前の がわが ポケットを すこし かくす）
    this.slice(P, 106.6, 125.4, (H.num0 + H.num1) / 2, w);
    this.band(125, (H.num0 + H.num1) / 2, H.num1 + 1, '#c88c2c', true);
    // 自分が かけた 数
    if (e > 0.02) {
      const B2 = this.bets || (this.bets = this.makeBets()), h = (H.num0 + H.num1) / 2;
      x.globalAlpha = e * 0.46; this.slice(B2.dim, 106, 126, h, w);
      x.globalAlpha = e * (0.72 + 0.28 * Math.sin(now / 260)); this.slice(B2.lit, 102, 130, h, w);
      x.globalAlpha = 1;
    }
    if (a.pop) this.glow(w + WIDX[a.pop.n] * STEP - Math.PI / 2, 107, 124, (H.num0 + H.num1) / 2, now);
    // 上からの 光（小さい 円ばんと 同じ）と、立体の かげ
    if (this.up?.gloss && e === 1) { x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(this.up.gloss, this.up.box[0], this.up.box[1]); } else this.light(x);
  }

  // かけた 数の しるし（1回だけ かく）。dim: かけて いない 数を 暗く / lit: かけた 数の 光る ふち
  makeBets() {
    const make = (f) => { const [c, x] = cv(W * this.k, W * this.k); x.scale(this.k, this.k); x.translate(C, C); f(x); return c; };
    const box = (x, n) => { const m = WIDX[n] * STEP - Math.PI / 2; x.beginPath(); x.arc(0, 0, 124, m - STEP / 2 + 0.012, m + STEP / 2 - 0.012); x.arc(0, 0, 107.6, m + STEP / 2 - 0.012, m - STEP / 2 + 0.012, true); x.closePath(); };
    return {
      dim: make((x) => { x.fillStyle = '#06020c'; for (const n of WHEEL) if (!this.nums.has(n)) { box(x, n); x.fill(); } }),
      lit: make((x) => {
        for (const [n, v] of this.nums) {
          box(x, n);
          if (v >= 1) { x.lineWidth = 7; x.strokeStyle = 'rgba(255, 210, 70, 0.45)'; x.stroke(); }
          x.lineWidth = v >= 1 ? 3 : 2; x.strokeStyle = v >= 1 ? '#fff6b0' : '#ffd84a'; x.stroke();
        }
      }),
    };
  }

  light(x) { this.plane(H.num1, 0, x); x.drawImage(gloss(this.k), -C, -C, W, W); this.shade(125, H.num1, 0.34, x); }

  // 手前を すこし 暗く・むこうを 明るく
  shade(r, h, v, x = this.x) {
    const { e } = this;
    if (e <= 0) return;
    this.plane(h, 0, x);
    x.fillStyle = lin(x, 0, -r, 0, r, `rgba(255, 236, 190, ${0.16 * e})`, 'rgba(0, 0, 0, 0)', `rgba(10, 2, 0, ${v * e})`);
    x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill();
  }

  glow(m, r0, r1, h, now) {
    const { x } = this, p = 0.6 + 0.4 * Math.sin(now / 170);
    this.plane(h);
    x.beginPath(); x.arc(0, 0, r1, m - STEP / 2, m + STEP / 2); x.arc(0, 0, r0, m + STEP / 2, m - STEP / 2, true); x.closePath();
    x.lineWidth = 8; x.strokeStyle = `rgba(255, 216, 74, ${0.4 * p})`; x.stroke(); x.lineWidth = 3; x.strokeStyle = `rgba(255, 246, 170, ${0.55 + 0.45 * p})`; x.stroke();
  }

  // ポケットの 仕切り（金の 板が 立つ）。side: -1 むこう・1 手前
  frets(w, side) {
    if (this.sn < 0.01) return;
    const { x, s } = this, h0 = H.pocket, h1 = H.num0 + 1.5;
    this.flat();
    for (let i = 0; i < WHEEL.length; i++) {
      const g = w + (i - 0.5) * STEP - Math.PI / 2;
      if (Math.sin(g) * side <= 0) continue;
      const p = this.at(90, g, h0), q = this.at(107, g, h0), r = this.at(107, g, h1), t = this.at(91, g, h1 - 2);
      x.fillStyle = Math.cos(g) * side > 0 ? '#c8902e' : '#8a5a18';
      x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.lineTo(...r); x.lineTo(...t); x.closePath(); x.fill();
      x.strokeStyle = '#fff0b0'; x.lineWidth = Math.max(0.8, 1.5 * s); x.beginPath(); x.moveTo(...t); x.lineTo(...r); x.stroke();
    }
  }

  // 山の つや（回らない 光）
  shine() {
    const { x, e } = this;
    if (e <= 0) return;
    this.plane((H.cone0 + H.cone1) / 2);
    x.globalAlpha = e;
    x.fillStyle = lin(x, 0, -88, 0, 88, 'rgba(255, 226, 170, 0.3)', 'rgba(255, 220, 160, 0)', 'rgba(20, 4, 0, 0.42)'); x.beginPath(); x.arc(0, 0, 88, 0, TAU); x.fill();
    if (!this.lite) for (const [m, v] of [[-2.3, 0.3], [-0.7, 0.16]]) { x.strokeStyle = `rgba(255, 246, 220, ${v})`; x.lineCap = 'round'; for (const [r, l] of [[76, 7], [60, 5]]) { x.lineWidth = l; x.beginPath(); x.arc(0, 0, r, m - 0.26, m + 0.26); x.stroke(); } }
    x.globalAlpha = 1;
  }

  // まん中の 塔（とってと 金の 玉。すこしずつ 重ねて 厚みを 出す）
  tower(w) {
    const { x, k, e, s } = this, T = turret(k);
    if (e > 0.02) {
      const g = this.dark || (this.dark = this.makeDark(T));
      this.plane(H.cone1); x.globalAlpha = 0.5 * e; this.mid(g.shadow, 3, 5); x.globalAlpha = 1;
      const N = this.lite ? 3 : 6;
      this.band(21, H.cone1 - 4, H.arm, lin(x, this.cx - 21 * s, 0, this.cx + 21 * s, 0, '#6a4010', '#e8b848', '#fff4bc', '#c88c2c', '#5a3408'), false);
      for (let i = 0; i < N; i++) { this.plane(H.arm - 5 + (5 * i) / N, w); this.mid(g.side); }
    }
    this.plane(H.arm, w); this.mid(T);
    if (e > 0.02) {
      // 塔の てっぺん（金の 玉）
      this.band(12, H.arm, H.hub, lin(x, this.cx - 12 * s, 0, this.cx + 12 * s, 0, '#6a4010', '#e8b848', '#fff4bc', '#c88c2c', '#5a3408'), false);
      this.slice(T, 0, 12, H.hub, w);
      this.flat(); const [px, py] = this.at(0, 0, H.hub), r = 8.6 * s * Math.min(1, e * 1.4);
      x.globalAlpha = e; circ(x, r + 1.2 * s, '#6a4010', px, py - r * 0.7); x.fillStyle = rad(x, px, py - r * 0.7, 0.5, r, '#fffdf0', '#ffd860', '#b0741c'); x.beginPath(); x.arc(px, py - r * 0.7, r, 0, TAU); x.fill(); circ(x, r * 0.24, '#ffffff', px - r * 0.34, py - r * 1.1); x.globalAlpha = 1;
    }
  }
  // まん中（半径 52）だけ はる
  mid(c, dx = 0, dy = 0) { const k = this.k, r = 52; this.x.drawImage(c, (C - r) * k, (C - r) * k, r * 2 * k, r * 2 * k, dx - r, dy - r, r * 2, r * 2); }
  makeDark(T) {
    const tint = (col) => { const [c, x] = cv(W * this.k, W * this.k); x.drawImage(T, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; };
    return { side: tint('#8a5a18'), shadow: tint('#000000') };
  }

  // 玉の 通る 道（ゆるい 坂）
  track(x) {
    const F = frame(this.k), N = 20;
    for (let i = 0; i < N; i++) { const r0 = 125 + (16.2 * i) / N, r1 = 125 + (16.2 * (i + 1)) / N; this.slice(F, r0, r1 + 0.9, H.num1 + ((H.lip - H.num1) * (i + 0.5)) / N, 0, x); }
    if (this.e > 0) {
      this.plane((H.num1 + H.lip) / 2, 0, x);
      x.fillStyle = lin(x, 0, -141, 0, 141, `rgba(255, 220, 160, ${0.22 * this.e})`, 'rgba(0, 0, 0, 0)', `rgba(10, 2, 0, ${0.45 * this.e})`);
      x.beginPath(); x.arc(0, 0, 141, 0, TAU); x.moveTo(125, 0); x.arc(0, 0, 125, TAU, 0, true); x.fill();
    }
  }
  // ふち（いちばん 上）
  rim(x) {
    this.band(141.4, H.lip, H.rim, lin(x, this.cx - 141 * this.s, 0, this.cx + 141 * this.s, 0, '#5a3408', '#b87c28', '#ffe9a0', '#b87c28', '#5a3408'), true, x);
    this.slice(frame(this.k), 141, 160, H.rim, 0, x);
    if (this.e > 0) {
      this.plane(H.rim, 0, x);
      for (const [r, v] of [[156, 0.55], [143.6, 0.4]]) { x.strokeStyle = `rgba(255, 252, 230, ${v * this.e})`; x.lineWidth = 1.6; x.beginPath(); x.arc(0, 0, r, -2.5, -1.75); x.stroke(); x.beginPath(); x.arc(0, 0, r, 0.9, 1.35); x.stroke(); }
    }
  }

  lamps(a, now) {
    const { x, s } = this;
    this.flat();
    for (const [g, col] of litLamps(a, now)) {
      const [px, py] = this.at(LAMP_R, g, H.rim);
      if (!this.lite || this.e < 1) { x.globalAlpha = 0.38; circ(x, 6.8 * s, col, px, py); x.globalAlpha = 1; }
      circ(x, 3.2 * s, col, px, py); circ(x, 1.8 * s, '#fffbe6', px - 0.3 * s, py - 0.4 * s);
    }
    // 上の しるし（金の 矢）。ふちの むこうがわに 立つ
    this.plane(H.rim); x.translate(-C, -C);
    x.fillStyle = '#3a1408'; x.beginPath(); x.moveTo(C - 14, 0); x.lineTo(C + 14, 0); x.lineTo(C, 27); x.closePath(); x.fill();
    x.fillStyle = lin(x, C - 10, 0, C + 10, 0, '#fff6c4', '#ffd24a', '#c0801e'); x.beginPath(); x.moveTo(C - 10.4, 2); x.lineTo(C + 10.4, 2); x.lineTo(C, 22.6); x.closePath(); x.fill();
    circ(x, 3, '#e8304a', C, 7.4); circ(x, 1, '#ffc0c0', C - 0.8, 6.6);
  }

  // 玉の 場所（高さは 道の 坂・落ちる ときは はずむ）
  ball(a) {
    const r = a.r ?? POCKET - 1.5, g = a.r === undefined ? a.wheel + a.landed * STEP - Math.PI / 2 : a.ball;
    const h = r > 125 ? H.num1 + ((r - 125) / 16) * (H.lip - H.num1) : r > 107 ? H.num0 + ((r - 107) / 18) * (H.num1 - H.num0) : H.pocket + Math.max(0, (r - 99) / 8) * (H.num0 - H.pocket);
    return { r, a: g, h, hop: a.hop || 0 };
  }
  drawBall(a, b) {
    const { x, s, e } = this;
    if (!this.lite && a.trail?.length) {
      this.flat(); x.globalCompositeOperation = 'lighter';
      a.trail.forEach(([tx, ty], i) => { const q = 1 - i / 9, px = this.cx + tx * s, py = this.cy + s * (ty * this.c - (b.h + 5 * e) * this.sn); circ(x, (6 * q + 1) * s, `rgba(255, 224, 160, ${0.24 * q})`, px, py); });
      x.globalCompositeOperation = 'source-over';
    }
    // かげ（道の 上に だ円で）
    this.plane(b.h); const cx = Math.cos(b.a) * b.r, cy = Math.sin(b.a) * b.r;
    circ(x, 6.4, 'rgba(0, 0, 0, 0.5)', cx + 2, cy + 3);
    this.flat();
    const [px, py] = this.at(b.r, b.a, b.h + (6 + b.hop) * e), r = 6 * s;
    circ(x, r * 1.13, '#4a4460', px, py); x.fillStyle = rad(x, px, py, 0.5, r, '#ffffff', '#eceaf6', '#9a96b8'); x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill();
    circ(x, r * 0.28, '#ffffff', px - r * 0.32, py - r * 0.37);
  }

  // 出た 数（いつも こちらむき。まん中の すこし 上に うかぶ）
  number(a, now) {
    const { x, s, e } = this;
    if (!a.pop && !a.bye) return;
    this.flat(); x.translate(this.cx, this.cy - 4 * s * e); x.scale(s * (1 - 0.22 * e), s * (1 - 0.22 * e)); x.translate(-C, -C);
    if (a.pop) popNumber(x, a.pop.n, now - a.pop.t0);
    else popNumber(x, a.bye.n, 1e6, Math.min(0.999, (now - a.bye.t0) / 220));
  }

  remove() {
    if (this.dts.length > 20) { const d = this.dts.slice(5).sort((p, q) => p - q); slowMs = d[Math.floor(d.length / 2)]; }
    this.el.remove();
    this.up = null; this.cv.width = this.cv.height = 1;
  }
}
