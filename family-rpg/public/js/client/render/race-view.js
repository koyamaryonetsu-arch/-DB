// レースの 絵: 乗り物に 乗った 人の 絵の じゅんび・カメラ・道（race-2d.js）の 上の 人・ボス・技・光
//   絵は 先に 6コマずつ 作って おく（走って いる 間は うつすだけ）。おそい 機械では、絵の 細かさ → 遠さと 飾り の じゅんに へらす（5段・pace()）
import { equipKey } from './chars.js';
import { heroLookKey } from './hero.js';
import { FINE } from './vehicle-fine.js';
import { grownRide } from './vehicle-fine-buddy.js';
import { Race2D, SEE0 } from './race-2d.js';
import { bossFrame, bossReady, BOSS_H } from './race-boss.js';
import { posAt, cl } from '../../shared/race-phys.js';
import { entAt, HOLD_S } from '../../shared/data/race-skills.js';
import { HUES } from '../../shared/data/job-signs.js';

export const COLORS = ['#ffd95a', '#6fd0ff', '#ff8a7a', '#9be86a', '#c8a0ff', '#ffb35a', '#7ff0d8', '#f0a0d0'], CPUC = ['#c9d2e6', '#e0b070', '#90a8ff', '#a0a0b8', '#e8c890', '#d89080'];
export const colorOf = (o) => (o.cpu ? CPUC[(o.i - 10) % 6] : COLORS[o.i % 8]);
// 物語の 乗り物は これまでの 絵が ない: できるまで、形の 近い 物で
const NEAR = { wagon: 'big_cart', ship: 'sky_galleon', sand_ship: 'sky_galleon', sky_bird: 'rei_bird', sky_dragon: 'thunder_dragon', star_dragon: 'thunder_dragon' };
const NONE = { l: [] }, MAXQ = 4, N = 6, SCALE = 1.5 / 128; // 絵の 1ドット（res 8）= 何m
const copy = (c, max) => { const k = Math.min(1, max / c.height), o = document.createElement('canvas'); o.width = Math.max(1, Math.round(c.width * k)); o.height = Math.max(1, Math.round(c.height * k)); const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height); o.m = c.height * SCALE * (8 / (c.res || 8)); return o; };

// 人と 乗り物の 絵（後ろ むき 6コマ・よこ むき 1まい）
export class RideArt {
  constructor(field) { this.field = field; this.heroes = field.heroes; this.mounts = field.mounts; this.m = new Map(); this.side = new Map(); }
  key(o) { return `${o.ride}|${o.stage || 0}|${heroLookKey(o.look)}|${o.job}|${o.eq}`; }
  rider(o) { const ek = o.cpu || !o.eq ? equipKey({}, o.job) : o.eq, H = this.heroes; if (![['up', 0], ['up', 1], ['down', 0]].map(([d, f]) => H.pose(o.look, o.job, ek, d, f)).every(Boolean)) return null; const of = (d, f) => H.pose(o.look, o.job, ek, d, f % 2); of.run = (d, i) => H.dash(o.look, o.job, ek, d, i); of.key = `${heroLookKey(o.look)}:${o.job}:${ek}`; return of; }
  // 1コマずつ 作る。そろったら 配列（まだの 所は 前の コマ）
  frames(o) {
    const k = this.key(o); let a = this.m.get(k); if (!a) { this.m.set(k, a = { l: [], n: 0 }); if (this.m.size > 24) this.m.delete(this.m.keys().next().value); }
    if (a.n < N) { const of = this.rider(o), id = grownRide(o.ride, o.stage || 0), F = FINE[id]; if (of && F) for (let f = 0; f < N; f++) if (!a.l[f]) { const c = this.mounts.ride(id, of.key, of, 'up', f * (F.ms || 72) + 1); if (c && !a.n && !a.tmp) a.tmp = copy(c, 300); const got = c && this.mounts.rides.get(`${id}|${of.key}|up|${f}`); if (got || (c && (a.try = (a.try || 0) + 1) > 240)) { a.l[f] = copy(c, 300); a.n++; } else break; } }
    return a;
  }
  // こまかい 絵が まだの 間の かわり（読みこみ直した すぐ後・じゅんびの とちゅうで 始まった 時）: その場で すぐ かける、これまでの 絵（乗り物に 乗った 本人）
  plain(o) {
    const k = `now|${this.key(o)}`; let c = this.side.get(k); if (c) return c; const id = grownRide(o.ride, o.stage || 0), eq = o.cpu ? {} : o.eq || {};
    try { const r = this.field.quickRide?.(NEAR[id] || id, o.look, o.job, eq, 'up'); if (r) c = copy(r, 300); } catch (e) { console.error('[kizuna] レースの かわりの 絵', id, e); }
    if (!c) { const col = colorOf(o), x = (c = document.createElement('canvas')).getContext('2d'); c.width = c.height = 64; c.m = 2.4; const q = x.createRadialGradient(32, 34, 2, 32, 34, 28); q.addColorStop(0, '#fff'); q.addColorStop(0.45, col); q.addColorStop(1, `${col}00`); x.fillStyle = q; x.fillRect(0, 0, 64, 64); }
    this.side.set(k, c); return c;
  }
  still(id, stage = 0) { const k = `${id}|${stage}`; let c = this.side.get(k); if (!c) { const g = grownRide(id, stage), r = FINE[g] && this.mounts.ride(g, '', null, 'left', 1); if (r) { this.side.set(k, c = copy(r, 260)); if (this.side.size > 60) this.side.delete(this.side.keys().next().value); } } return c || null; }
}

let lastQ = 0; // 前の レースで 決まった 段（次は そこから）
export class RaceView {
  constructor(cv, field) { this.R = new Race2D(cv); this.cv = cv; this.art = new RideArt(field); this.q = lastQ; this.shake = 0; this.cam = { a: 0, x: 0, f: 0, on: 0 }; this.fit(); }
  close() { this.R.close(); }
  fit() { const w = this.cv.clientWidth || innerWidth, h = this.cv.clientHeight || innerHeight; this.w = w; this.h = h; this.k = Math.max(0.5, Math.min([1.6, 1.25, 1, 0.8, 0.62][this.q], globalThis.devicePixelRatio || 1, Math.sqrt([1.5e6, 9e5, 5e5, 3e5, 1.7e5][this.q] / (w * h)))); this.R.see = [SEE0, SEE0, 84, 70, 60][this.q]; this.R.lite = this.q > 1; this.R.size(w, h, this.k); }
  track(T) { this.T = T; this.R.setTrack(T); this.cam.on = 0; }
  // 絵の じゅんびが できたか（できて いない 分は 作りながら）
  ready(ps, boss) { let ok = true; for (const o of ps) if (this.art.frames(o).n < N) ok = false; return (!boss || bossReady(boss.id)) && ok; }
  // おそい 機械: 続けて おそい 時に 下げる。1秒に 20枚より 少ない 時は 早く・大きく 下げて、もどさない
  //   20枚〜45枚の 時は、下げても 速く ならなければ もどす（画面の ほうが 30枚の 機械など）
  pace(now, live) {
    const P = this.pc ||= { t: 0, n: 0, wait: 0, slow: 0, bad: 0 }, gap = now - P.t; P.t = now;
    if (!live || gap > 2500) { P.n = 0; P.wait = now + 1200; return; } if (now < P.wait) return; if (!P.n++) { P.from = now; return; }
    const span = now - P.from, ms = span / (P.n - 1); if (span < (ms > 50 ? 700 : 1500) || P.n < 5) return; P.n = 0;
    const set = (q) => { this.q = lastQ = q; this.fit(); P.wait = now + 400; };
    if (P.try) { if (ms > 50 || ms < P.try * 0.94) P.bad = 0; else if (++P.bad > 1) { P.stop = true; P.try = 0; set(P.base); return; } P.try = 0; }
    P.slow = ms > 22 ? P.slow + 1 : 0; const very = ms > 50;
    if (this.q < MAXQ && (very ? P.slow > 0 : P.slow > 1 && !P.stop)) { if (!P.bad) P.base = this.q; P.try = ms; P.fast = 0; set(Math.min(MAXQ, this.q + (ms > 80 ? 2 : 1))); if (P.up) P.floor = this.q; P.up = 0; return; }
    // ずっと なめらかなら 1段 もどして みる（一時の つまりで 下がった 分）。また おそく なったら、そこより 上へは もどさない
    P.fast = ms < 18.5 ? (P.fast || 0) + 1 : 0; if (P.fast > 3 && this.q > (P.floor || 0) && !P.stop) { P.fast = 0; P.up = 1; P.bad = 0; set(this.q - 1); }
  }

  // ───── 1コマ ─────
  draw(g, dt, now) {
    const s = g.st, w = this.w, h = this.h, tall = h > w; if (!s.T || !(s.ph === 'race' || s.ph === 'load')) { this.idle(g, now); return; }
    const T = s.T, me = g.eye(), C = this.cam, d = dt / 1000, t = g.srv(), back = tall ? 10.5 : 8.4, up = tall ? 6 : 4.3, cs = Math.max(0, me.s - back), p = posAt(T, cs), l = posAt(T, me.s + 14), at = posAt(T, me.s);
    const tg = l.a * 0.6 + p.a * 0.4 + (me.slide ? me.side * 0.05 : 0); if (!C.on || this.cut) { C.a = tg; C.x = me.x * 0.8; } C.a += (tg - C.a) * Math.min(1, d * 9); C.x += (me.x * 0.8 - C.x) * Math.min(1, d * 8);
    const f0 = (tall ? Math.min(h * 0.62, w * 1.16) : h * 0.84) * (me.boost ? 0.9 : 1); C.f = C.on ? C.f + (f0 - C.f) * Math.min(1, d * 5) : f0; C.on = 1; this.cut = false;
    this.shake = Math.max(0, this.shake - d * 26); const sh = this.shake ? Math.sin(now / 17) * this.shake * 0.03 : 0;
    const cam = this.now = { s: cs, X: p.X + Math.cos(p.a) * (C.x + sh), Z: p.Z - Math.sin(p.a) * (C.x + sh), Y: Math.max(p.Y + 2, at.Y * 0.6 + p.Y * 0.4 + up + Math.max(0, me.y) * 0.45 + Math.abs(sh)), a: C.a, hor: tall ? 0.36 : 0.37, f: C.f };
    if (T.got !== me.got && me.got) { T.got = me.got; } // 取った 結晶は、自分の 画面だけ 消える
    for (const e of g.st.fx) if (e.k === 'gem' && !e.did) { e.did = 1; for (const o of me.got) o.gone = true; }
    const things = [], mineA = s.my && s.r ? this.art.frames(s.my) : null, wait = mineA && !mineA.l[0] && !mineA.tmp; // 自分の 絵を 先に（できるまで、ほかの 人の 分は たのまない）
    for (const o of s.ps.values()) {
      if (!(o.net || (o === s.my && s.r))) continue; const mine = o === s.my, r = mine ? me : o, F = o.f || 0, spin = mine ? me.spin > 0 : F & 8, gone = mine ? me.gone > 0 : F & 16; if (gone || (!mine && Math.abs(o.s - me.s) > 420)) continue;
      const behind = me.s - o.s; if (!mine && behind > 1.4) continue; // 後ろの 人は、画面を ふさがないように 出さない（下の 印で 知らせる）
      const side = mine ? (me.slide ? me.side : 0) : F & 1 ? 1 : F & 2 ? -1 : 0; o.lean = (o.lean || 0) + (cl(side * 1.5 + (mine ? (me.hand || 0) * 0.55 : cl((o.net?.vx || 0) / 12, -0.6, 0.6)), -2, 2) - (o.lean || 0)) * Math.min(1, d * 7);
      const a = mine ? mineA : wait ? NONE : this.art.frames(o), c = a.l[(Math.floor(now / 72) + o.i * 2) % N] || a.l[0] || a.tmp || this.art.plain(o);
      things.push({ s: r.s, x: r.x, y: r.y, c, h: c ? c.m : 0, rot: spin ? Math.sin(now / 70) * 0.55 : o.lean * 0.17, sq: 1 + Math.sin(now / 70 + o.i) * 0.01, shadow: 1.35, foot: 0.03, al: !mine && behind > 0 ? cl(1 - behind / 1.4, 0, 1) : 1, under: this.q < 3 ? (x, u) => this.trail(x, u, { boost: mine ? me.boost > 0 : F & 4, slide: side, good: mine ? me.good : 0.6 }, now) : null, over: (x, u, ht) => this.aura(x, u, ht, o, mine ? { guard: me.guard, slow: me.slow, ram: me.ram, cheer: me.cheer, safe: me.safe, ward: me.ward, tow: s.boss && me.tow > 0.4 } : { guard: F & 128, slow: F & 256, ram: F & 64, cheer: F & 512, ward: F & 1024, tow: s.boss && F & 2048 }, now) });
    }
    // ボス: 近すぎて 顔が 画面の 上へ 切れる 時は、その分だけ 小さく（顔は いつも 見える）
    if (s.boss) { const b = s.boss, wind = b.wind && t < b.wind.t + 1300 ? cl((t - b.wind.t) / 700) : 0, m = BOSS_H[b.id], c = bossFrame(b.id, { now, wind, act: wind ? b.wind.act : '', hurt: b.hurt > now || b.down, angry: !b.down && b.angry > now, hit: b.hitAt && now - b.hitAt < 140 }), sink = b.s < me.s - 2; const P0 = this.proj(b.s, b.x, 0), hh = P0 ? Math.max(m * (b.id === 'ghost' ? 0.88 : 0.66), Math.min(m, (P0.y + P0.u * 0.3 - 26 * this.k) / P0.u)) : m; if (c && !sink) things.push({ s: b.s, x: b.x, y: 0, c, h: hh, shadow: b.bw * T.w, foot: c.foot || 0.02, sq: b.down ? 0.82 : 1, under: c && !b.down && b.angry > now ? (x, u) => rage(x, u, c, hh, now) : null, over: b.down ? (x, u) => smoke(x, u, now) : c && b.angry > now ? (x, u, ht) => steam(x, u, ht, now) : null, rot: b.down ? 0.16 : b.hurt > now ? Math.sin(now / 50) * 0.07 : cl((b.net?.vx || 0) / 60, -0.08, 0.08), al: b.s < me.s + 1 ? 0.45 : 1 }); }
    this.ground(g, t, now); things.push(...this.marks);
    this.R.draw(cam, things, now);
    this.top(g, t, now, things);
  }
  // えらぶ 間・結果: ゆっくり ながれる 景色
  idle(g, now) { const T = g.ui.scene(); if (!T) return; if (this.bg !== T) { this.bg = T; this.R.setTrack(T); this.cam.on = 0; } const at = 120 + ((now / 1000) * 14) % (T.len - 500), p = posAt(T, at), l = posAt(T, at + 22); this.R.draw({ s: at, X: p.X, Z: p.Z, Y: p.Y + 5, a: l.a * 0.6 + p.a * 0.4, hor: 0.4, f: Math.min(this.h * 0.9, this.w * 1.2) }, [], now); }

  // 地面の 印と、立って いる 技の 絵を 作る（道と いっしょに 奥から かく）
  ground(g, t, now) {
    const s = g.st, l = this.marks = [], T = s.T; if (!s.ents) return;
    for (const e of s.ents) {
      if (e.k === 'hold' || e.dead) continue; const p = entAt(e, t), H = HUES[e.hue] || HUES.gold, mine = e.by === s.me, foe = s.boss ? e.by === 'B' : !mine, on = t >= e.t0;
      if (s.boss && !foe && !mine) { if (on) l.push({ s: p.s, x: p.x, shadow: 0, h: 0, c: null, over: (x, u) => allyDraw(x, u, e, cl((t - e.t0) / Math.max(1, e.t1 - e.t0)), this.q) }); continue; } // 家族の 技: 自分には 当たらない。うすい 緑で、あぶない 印は 出さない
      if (e.k === 'bolt' && !on) continue; if (e.k === 'slash' && !on) continue;
      if (e.k === 'sky') l.push({ s: p.s, x: p.x, shadow: 0, h: 0, under: null, c: null, over: (x, u) => skyMark(x, u, e, t, now, H, foe) });
      else if (e.k === 'trap') l.push({ s: p.s, x: p.x, shadow: 0, h: 0, c: null, over: (x, u) => trapDraw(x, u * (e.z || 1), now, H, foe, Math.min(1, (t - e.t0) / 250)) });
      else if (e.k === 'bolt') l.push({ s: p.s, x: p.x, shadow: 0.9, h: 0, c: null, over: (x, u) => boltDraw(x, u * (e.z || 1), now, H, e.v < 20 ? 1 : -1, e.by === 'B') });
      else if (e.k === 'slash') l.push({ s: p.s, x: p.x, shadow: 0, h: 0, c: null, over: (x, u) => slashDraw(x, u * (e.z || 1), (t - e.t0) / (e.t1 - e.t0), H, e.id.endsWith('1')) });
      else if (e.k === 'ring') l.push({ s: p.s + 0.1, x: p.x, shadow: 0, h: 0, c: null, over: (x, u) => ringDraw(x, u * (e.z || 1), cl((t - e.t) / 620), H) });
      else if (e.k === 'tail') l.push({ s: p.s - 3, x: 0, shadow: 0, h: 0, c: null, over: (x, u) => tailDraw(x, u, e, p, t, now, H, T.w) });
    }
    for (const q of l) if (!q.c) q.c = BLANK;
  }
  trail(x, u, o, now) {
    if (o.slide && u > 5) {
      const lv = o.good > 1.15 ? 2 : o.good > 0.45 ? 1 : 0, cc = [['#fff', '#cfd6e6'], ['#dff6ff', '#4fb4ff'], ['#fff0a8', '#ff8a2e']][lv], n = this.q > 1 ? 8 : 16, S = o.slide;
      for (let i = 0; i < n; i++) { const a = (now * 0.0021 + i * 0.137) % 1; x.globalAlpha = (1 - a) * 0.9; x.strokeStyle = cc[i % 2]; x.lineWidth = Math.max(1, u * 0.07 * (1 - a)); const X0 = -S * u * (0.7 + (i % 3) * 0.3), q = -S * (0.6 + (i % 5) * 0.35); x.beginPath(); x.moveTo(X0 + q * a * u * 1.8, -Math.sin(a * 2.6) * u * (0.3 + (i % 4) * 0.22)); x.lineTo(X0 + q * (a + 0.14) * u * 1.8, -Math.sin((a + 0.14) * 2.6) * u * (0.3 + (i % 4) * 0.22)); x.stroke(); }
      x.globalAlpha = 1; for (let i = 0; i < 5; i++) { const a = (now * 0.0012 + i / 5) % 1; x.fillStyle = `rgba(225,215,200,${0.35 * (1 - a)})`; x.beginPath(); x.arc(-S * u * (0.6 + a * 2), -a * u * 0.5, u * (0.25 + a * 0.6), 0, 7); x.fill(); }
    }
    if (o.boost && u > 5) { x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = (now / 150 + i / 9) % 1; x.globalAlpha = (1 - a) * 0.6; x.fillStyle = ['#ffd27a', '#ff8a2e', '#7fb8ff'][i % 3]; x.beginPath(); x.ellipse(((i % 3) - 1) * u * 0.45, u * (0.05 + a * 0.9), u * (0.26 - 0.14 * a), u * (0.5 - 0.2 * a), 0, 0, 7); x.fill(); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  }
  aura(x, u, h, o, a, now) {
    if (a.tow && u > 4) { x.strokeStyle = '#d4fff0'; x.lineWidth = Math.max(1, u * 0.06); for (let i = 0; i < 10; i++) { const q = (now / 330 + i * 0.37) % 1, S = i % 2 ? 1 : -1, X = S * u * (0.95 + (i % 5) * 0.16); x.globalAlpha = Math.sin(q * 3.14) * 0.75; x.beginPath(); x.moveTo(X * 0.72, -h * (1.05 - q * 0.9)); x.quadraticCurveTo(X, -h * (0.85 - q * 0.9), X * 1.12, -h * (0.5 - q * 0.9)); x.stroke(); } x.globalAlpha = 1; } // 風よけ: 両わきを ながれる 風
    if (a.guard) { x.strokeStyle = 'rgba(255,240,170,.9)'; x.lineWidth = Math.max(1, u * 0.1); x.fillStyle = 'rgba(255,236,150,.16)'; x.beginPath(); for (let i = 0; i < 6; i++) { const r = (i / 6) * 6.283 + 0.52; x.lineTo(Math.cos(r) * u * 1.8, -h * 0.5 + Math.sin(r) * Math.max(h * 0.62, u * 1.8)); } x.closePath(); x.fill(); x.stroke(); }
    if (a.ram && u > 4) { x.globalCompositeOperation = 'lighter'; x.strokeStyle = '#ffb04a'; x.lineWidth = u * 0.12; for (let i = 0; i < 4; i++) { const q = (now / 260 + i / 4) % 1; x.globalAlpha = 1 - q; x.beginPath(); x.ellipse(0, -h * 0.45, u * (0.5 + q * 1.4), h * (0.25 + q * 0.4), 0, 0, 7); x.stroke(); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    if (a.cheer && u > 4) { x.fillStyle = '#ffe07a'; for (let i = 0; i < 6; i++) { const q = (now / 900 + i / 6) % 1; x.globalAlpha = 1 - q; const X = Math.sin(i * 2.4) * u * 1.1, Y = -q * h * 1.15; x.beginPath(); x.moveTo(X, Y - u * 0.3); x.lineTo(X + u * 0.16, Y); x.lineTo(X, Y + u * 0.1); x.lineTo(X - u * 0.16, Y); x.fill(); } x.globalAlpha = 1; }
    if (a.ward && !a.guard && u > 4) { const q = now / 420, X = Math.cos(q) * u * 1.25, Y = -h * 0.55 + Math.sin(q) * u * 0.35, r = Math.max(4, u * 0.34); x.fillStyle = '#6a4a08'; crest(x, X, Y, r * 1.2); x.fillStyle = '#ffd84a'; crest(x, X, Y, r); x.fillStyle = '#fffbe0'; crest(x, X, Y, r * 0.5); } // 次の 妨害を 1回 防ぐ 小さい たて
    if (a.slow && u > 4) { x.strokeStyle = '#b678ff'; x.lineWidth = u * 0.13; for (let i = 0; i < 3; i++) { x.globalAlpha = 0.85; x.beginPath(); x.ellipse(0, -h * (0.2 + i * 0.24), u * 1.15, u * 0.3, Math.sin(now / 300 + i) * 0.12, 0, 7); x.stroke(); } x.globalAlpha = 1; }
  }
  // 道の 上の 点 → 画面（canvas の 画素）
  proj(s, x, y) { const c = this.now, k = this.k, p = posAt(this.T, s, x, y), dx = p.X - c.X, dz = p.Z - c.Z, ca = Math.cos(c.a), sa = Math.sin(c.a), z = dx * sa + dz * ca; if (z < 1 || Math.abs(p.a - c.a) > 1.35) return null; const u = (c.f * k) / z; return { x: (this.w * k) / 2 + (dx * ca - dz * sa) * u, y: this.h * k * c.hor + (c.Y - p.Y) * u, u, z }; }
  // いちばん 上に: 技の 光・名前（近い 人だけ。重なる 分は 出さない）・後ろに せまる 人・速さの 線
  top(g, t, now) {
    const x = this.R.x, s = g.st, me = g.eye(), k = this.k, W = this.w * k, H = this.h * k; if (!me) return; x.setTransform(1, 0, 0, 1, 0, 0);
    for (const f of s.fx) {
      const e = (now - f.t) / 1000, o = f.o; if (!['skill', 'hit', 'block', 'ram', 'bump', 'exit1', 'exit2'].includes(f.k) || !o || e > (f.k === 'skill' ? 0.9 : 0.5)) continue; const r = o === s.my ? me : o, p = this.proj(r.s, r.x, r.y); if (!p || o.s < me.s - 1.4) continue;
      const u = p.u, Q = f.k === 'skill' ? HUES[o.form.hue] : f.k === 'block' ? HUES.light : f.k === 'hit' || f.k === 'ram' ? HUES.red : HUES.gold, q = e / (f.k === 'skill' ? 0.9 : 0.5), n = f.k === 'skill' ? 12 : 8, Y = p.y - u * 1.1; x.globalCompositeOperation = 'lighter'; x.globalAlpha = 1 - q; x.lineWidth = Math.max(1, u * 0.13);
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + q * 1.4; x.strokeStyle = Q[(i % 2) + 1]; x.beginPath(); x.moveTo(p.x + Math.cos(a) * u * (0.8 + q * 2), Y + Math.sin(a) * u * (0.8 + q * 2)); x.lineTo(p.x + Math.cos(a) * u * (1.4 + q * 3.2), Y + Math.sin(a) * u * (1.4 + q * 3.2)); x.stroke(); }
      const G = f.k === 'skill' ? o.T?.glow || 0 : 0; for (let i = 0; i < G; i++) { x.strokeStyle = ['#ffffff', '#ffd84a', '#ffb43a'][i]; x.lineWidth = Math.max(1, u * 0.09); x.beginPath(); x.ellipse(p.x, p.y, u * (1.2 + i * 0.6 + q * 3), u * (0.4 + i * 0.2 + q), 0, 0, 7); x.stroke(); } // 段の 高い 職業: 足もとの 輪が ふえる
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    }
    for (const f of s.fx) { // 家族の 技の 風に のった: 緑の 風の 輪（小さく）
      const q = (now - f.t) / 900, o = f.o, r = o === s.my ? me : o; if (f.k !== 'aid' || q > 1 || o.s < me.s - 1.4) continue; const p = this.proj(r.s, r.x, r.y); if (!p) continue; x.lineCap = 'round'; x.strokeStyle = HUES.wind[1];
      for (let i = 0; i < 3; i++) { x.globalAlpha = (1 - q) * 0.8; x.lineWidth = Math.max(1, p.u * 0.09); x.beginPath(); x.ellipse(p.x, p.y - p.u * (0.2 + i * 0.75 + q * 0.9), p.u * (1.25 - i * 0.18), p.u * 0.32, 0, q * 9 + i * 2, q * 9 + i * 2 + 3.6); x.stroke(); } x.globalAlpha = 1;
    }
    const ace = s.boss && s.opt.mission === 'ace' && [...s.ps.values()].filter((o) => !o.cpu).length > 1 ? s.ps.get(s.opt.ace) : null; // エースの 印（名前の 上の 金の 冠）。遠くても 出す
    const fs = Math.max(11, Math.min(15, this.h / 32)) * k, used = []; x.font = `800 ${fs}px ${this.font ||= getComputedStyle(document.body).fontFamily}`; x.textAlign = 'center';
    for (const o of [...s.ps.values()].filter((o) => o !== s.my && o.net && o.s > me.s - 1 && o.s < me.s + 70).sort((a, b) => a.s - b.s)) {
      if (used.length > 2) break; const p = this.proj(o.s, o.x, o.y); if (!p) continue; const w = x.measureText(o.name).width + 12 * k, Y = p.y - p.u * 3.3; if (Y < H * 0.17 || used.some((q) => Math.abs(q.x - p.x) < (q.w + w) / 2 + 4 && Math.abs(q.y - Y) < fs * 1.6)) continue; used.push({ x: p.x, y: Y, w });
      x.fillStyle = 'rgba(10,7,24,.92)'; x.fillRect(p.x - w / 2, Y - fs * 1.08, w, fs * 1.5); x.fillStyle = colorOf(o); x.fillRect(p.x - w / 2, Y + fs * 0.42, w, 2.5 * k); x.fillRect(p.x - w / 2, Y - fs * 1.08, 3 * k, fs * 1.5); x.fillStyle = '#fff'; x.fillText(o.name, p.x + k, Y); // 白い 字に、その 人の 色の ふち
    }
    if (ace && (ace.net || ace === s.my) && ace.s > me.s - 1 && ace.s < me.s + 260) { const r = ace === s.my ? me : ace, p = this.proj(r.s, r.x, r.y); if (p) crown(x, p.x, Math.max(H * 0.2, p.y - p.u * (ace === s.my ? 2.7 : 3.3) - fs * 1.5), fs * 0.75); }
    if (!s.done) for (const o of s.ps.values()) { const b = me.s - o.s; if (o === s.my || !o.net || b < 1.4 || b > 16 || o.f & 16) continue; const p = this.proj(me.s, o.x, 0); if (!p) continue; const X = cl(p.x, 20 * k, W - 20 * k), z = (1 - b / 16) * 9 * k + 6 * k, Y = Math.min(H - 6 * k, p.y + 46 * k); x.globalAlpha = 0.9; x.fillStyle = colorOf(o); x.strokeStyle = '#120e24'; x.lineWidth = 2 * k; x.beginPath(); x.moveTo(X, Y - z); x.lineTo(X + z, Y + z * 0.4); x.lineTo(X - z, Y + z * 0.4); x.closePath(); x.stroke(); x.fill(); x.globalAlpha = 1; }
    if (me.boost && this.q < 2) { x.strokeStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283 + (Math.floor(now / 70) % 7) * 0.21, r0 = Math.hypot(W, H) * (0.36 + ((i * 37 + Math.floor(now / 55) * 13) % 17) / 60); x.lineWidth = (1 + (i % 3)) * k; x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * r0, H * 0.5 + Math.sin(a) * r0); x.lineTo(W / 2 + Math.cos(a) * (r0 + 90 * k), H * 0.5 + Math.sin(a) * (r0 + 90 * k)); x.stroke(); } }
  }
}
const crest = (x, X, Y, r) => { x.beginPath(); x.moveTo(X, Y - r); x.lineTo(X + r * 0.85, Y - r * 0.6); x.quadraticCurveTo(X + r * 0.8, Y + r * 0.5, X, Y + r); x.quadraticCurveTo(X - r * 0.8, Y + r * 0.5, X - r * 0.85, Y - r * 0.6); x.fill(); };
const crown = (x, X, Y, r) => { x.beginPath(); for (const [a, b] of [[-1, 0.55], [-1.15, -0.6], [-0.5, 0], [0, -0.95], [0.5, 0], [1.15, -0.6], [1, 0.55]]) x.lineTo(X + a * r, Y + b * r); x.closePath(); x.lineWidth = r * 0.4; x.lineJoin = 'round'; x.strokeStyle = '#3a2204'; x.stroke(); x.fillStyle = '#ffd84a'; x.fill(); x.fillStyle = '#fff4c0'; x.fillRect(X - r * 0.9, Y + r * 0.25, r * 1.8, r * 0.22); };
const BLANK = typeof document === 'undefined' ? null : Object.assign(document.createElement('canvas'), { width: 1, height: 1 });

// ───── 技の 絵（足もとが 原点・u … 1m の 画素）─────
const glow = (x, X, Y, r, H, a = 1) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, H[0]); g.addColorStop(0.4, `${H[1]}cc`); g.addColorStop(1, `${H[2]}00`); x.globalAlpha = a; x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); x.globalAlpha = 1; };
export function boltDraw(x, u, now, H, dir, boss) { const y = -u * (boss ? 1.1 : 0.9), R = u * (boss ? 1.9 : 1.35); x.globalCompositeOperation = 'lighter'; for (let i = 3; i > 0; i--) glow(x, Math.sin(now / 60 + i) * u * 0.12, y - dir * i * u * 0.32, R * (1 - i * 0.2), H, 0.5 - i * 0.1); glow(x, 0, y, R, H); x.fillStyle = H[0]; x.beginPath(); for (let i = 0; i < 8; i++) { const a = now / 110 + (i * Math.PI) / 4, r = i % 2 ? R * 0.2 : R * 0.62; x.lineTo(Math.cos(a) * r, y + Math.sin(a) * r); } x.fill(); x.globalCompositeOperation = 'source-over'; }
// 落ちて くる 所の 輪（あぶない 物は 赤い ふち）→ 光の 柱
export function skyMark(x, u, e, t, now, H, foe) {
  const r = e.rx * u, a = cl((t - e.t) / Math.max(1, e.t0 - e.t)), c = foe ? '#ff3b30' : H[1];
  if (t < e.t0) { x.save(); x.scale(1, 0.3); x.fillStyle = foe ? 'rgba(255,40,30,.24)' : `${H[1]}44`; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.strokeStyle = c; x.lineWidth = Math.max(2, u * 0.16); x.stroke(); x.beginPath(); x.arc(0, 0, r * a, 0, 7); x.stroke(); x.restore(); return; }
  const q = cl((t - e.t0) / Math.max(1, e.t1 - e.t0)); x.globalCompositeOperation = 'lighter'; const g = x.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, `${H[2]}00`); g.addColorStop(0.3, H[1]); g.addColorStop(0.5, H[0]); g.addColorStop(0.7, H[1]); g.addColorStop(1, `${H[2]}00`); x.fillStyle = g; x.globalAlpha = 1 - q * 0.8; x.fillRect(-r, -u * 26, r * 2, u * 26); x.globalAlpha = 1; x.save(); x.scale(1, 0.4); glow(x, 0, 0, r * (1 + q), H, 1 - q * 0.6); x.restore(); x.globalCompositeOperation = 'source-over';
}
export function trapDraw(x, u, now, H, foe, a) { x.save(); x.globalAlpha = a; x.scale(1, 0.36); x.fillStyle = 'rgba(16,8,30,.6)'; x.beginPath(); x.arc(0, 0, u * 1.6, 0, 7); x.fill(); x.strokeStyle = foe ? '#ff5a4a' : H[1]; x.lineWidth = u * 0.16; x.stroke(); x.rotate(now / 500); x.beginPath(); for (let i = 0; i < 8; i++) { const an = (i * 3 * Math.PI * 2) / 8; x.lineTo(Math.cos(an) * u * 1.45, Math.sin(an) * u * 1.45); } x.closePath(); x.lineWidth = u * 0.1; x.stroke(); x.restore(); x.globalCompositeOperation = 'lighter'; glow(x, 0, -u * 0.3, u * (0.9 + 0.15 * Math.sin(now / 90)), foe ? ['#ffe0d0', '#ff5a4a', '#a31531'] : H, 0.7 * a); x.globalCompositeOperation = 'source-over'; }
export function slashDraw(x, u, q, H, flip) { x.save(); x.translate(0, -u * 1.2); if (flip) x.scale(-1, 1); x.globalAlpha = 1 - cl(q) * 0.7; x.globalCompositeOperation = 'lighter'; for (const [r, w, c] of [[2.6, 0.9, H[2]], [2.5, 0.5, H[1]], [2.45, 0.2, H[0]]]) { x.strokeStyle = c; x.lineWidth = u * w * (1 - q * 0.6); x.beginPath(); x.arc(0, 0, u * r, -2.7 + q * 1.2, -0.5 + q * 1.6); x.stroke(); } x.restore(); }
export function ringDraw(x, u, q, H) { x.save(); x.scale(1, 0.34); x.globalCompositeOperation = 'lighter'; for (const [w, c] of [[1.5, H[2]], [0.8, H[1]], [0.3, H[0]]]) { x.globalAlpha = 1 - q; x.strokeStyle = c; x.lineWidth = u * w; x.beginPath(); x.arc(0, 0, u * (1.5 + q * 11), 0, 7); x.stroke(); } x.restore(); }
// 家族の 技（ボスを抜く）: 飛ぶ 光の 玉／当たる 所の 細い 輪と 柱。q … 0〜1
export function allyDraw(x, u, e, q, low) {
  const H = HUES.wind, a = e.k === 'trap' ? 0.4 : 0.5 * (1 - q); if (e.k === 'bolt') { x.globalCompositeOperation = 'lighter'; glow(x, 0, -u * 0.9, u * 0.95, H, 0.5); x.globalCompositeOperation = 'source-over'; return; }
  const r = Math.min(e.rx, 4) * u * (e.k === 'trap' ? 0.9 : 0.6 + q * 0.6); x.save(); x.scale(1, 0.32); x.globalAlpha = a; x.strokeStyle = H[1]; x.lineWidth = Math.max(1, u * 0.14); x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); x.restore();
  if (e.k === 'sky' && low < 3) { const g = x.createLinearGradient(0, -u * 9, 0, 0); g.addColorStop(0, `${H[1]}00`); g.addColorStop(1, H[1]); x.globalAlpha = a * 0.7; x.fillStyle = g; x.fillRect(-r * 0.35, -u * 9, r * 0.7, u * 9); x.globalAlpha = 1; }
}
// 怒って いる ボス（5体 同じ 印）: 赤い ふちどりと、頭から ふき出す 赤い 湯気
const reds = new WeakMap(), redOf = (c) => { let q = reds.get(c); if (!q) { q = document.createElement('canvas'); q.width = c.width; q.height = c.height; const x = q.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ff2a2a'; x.fillRect(0, 0, q.width, q.height); reds.set(c, q); } return q; };
function rage(x, u, c, hh, now) { const q = redOf(c), h = hh * u, w = (h * c.width) / c.height, d = Math.max(2, u * (0.2 + 0.08 * Math.sin(now / 90))), y = -h + (c.foot || 0.02) * h; for (let i = 0; i < 8; i++) x.drawImage(q, -w / 2 + Math.cos(i * 0.785) * d, y + Math.sin(i * 0.785) * d, w, h); }
const steam = (x, u, h, now) => { for (let i = 0; i < 10; i++) { const q = (now / 700 + i / 10) % 1, S = i % 2 ? 1 : -1; x.fillStyle = `rgba(255,${70 + 50 * q | 0},60,${0.62 * (1 - q)})`; x.beginPath(); x.arc(S * u * (0.9 + q * 2.6 + (i % 3) * 0.3), -h * 0.78 - u * q * 2.4, u * (0.35 + q * 0.9), 0, 7); x.fill(); } };
// 止まった ボスの けむり
const smoke = (x, u, now) => { for (let i = 0; i < 9; i++) { const q = (now / 1500 + i / 9) % 1; x.fillStyle = `rgba(${i % 3 ? '70,66,84' : '200,190,180'},${0.55 * (1 - q)})`; x.beginPath(); x.arc(Math.sin(i * 2.7) * u * (1.6 + q), -u * (0.5 + q * 5), u * (0.5 + q * 1.3), 0, 7); x.fill(); } };
// ボスの 横なぎ: はじめに 赤い 帯で 知らせ、つぎに 光の つめ
export function tailDraw(x, u, e, p, t, now, H, w) { const a = -w * u, X0 = Math.max(a, (p.x - 0.6) * u), X1 = Math.min(-a, (p.x + 0.6) * u), L = e.side > 0 ? X0 : a, R = e.side > 0 ? -a : X1; if (t < e.t0) { x.fillStyle = `rgba(255,50,30,${0.16 + 0.16 * Math.sin(now / 80)})`; x.fillRect(L, -u * 0.6, R - L, u * 2.2); return; } const q = cl((t - e.t0) / 420); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { x.strokeStyle = H[i ? 1 : 0]; x.globalAlpha = 1 - q; x.lineWidth = u * (0.7 - i * 0.18); x.beginPath(); x.moveTo(L, -u * (0.6 + i * 1)); x.quadraticCurveTo((L + R) / 2, -u * (2.6 + i), R, -u * (0.4 + i * 1)); x.stroke(); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
export { HOLD_S };
