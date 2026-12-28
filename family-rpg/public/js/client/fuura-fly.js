// 物語の 場面「フウラと飛ぶ」の 画面（表 shared/data/fuura-fly.js・計算 shared/fuura-path.js・サーバー shared/world/fuura-fly.js）
//   ・手綱の 人の 画面が、鳥の 動きと「当たったか」を すぐ 計算して 送る。ほかの 画面は、とどいた 所から 見つもって なめらかに つなぐ（レース・テニスと 同じ 考え）
//   ・流れて くる 物は、表と 道のり D だけで きまる。どの 画面でも 同じ 所に ある
//   かく 所: fuura-fly-draw.js（コマの 組み立て）・render/fuura-fly-sky.js（空・海・かべ）・-bird.js（フウラ）・-things.js（流れる 物・風の 筋）・fuura-fly-hud.js（息・説明・さわる 所）・fuura-fly-snd.js（音）
import { FLIGHTS, V0, SAFE_MS, SHOT_MS, SHOT_V } from '../shared/data/fuura-fly.js';
import { cl, flightOf, secAt, easeOf, touches, thingAt, fly, autoFly, windAt, diving, KINDS } from '../shared/fuura-path.js';
import { jobSign } from '../shared/data/job-signs.js';
import { warmSky } from './render/fuura-fly-sky.js';
import { warmBird, birdReady, CRY } from './render/fuura-fly-bird.js';
import { warmThings, warmGhost } from './render/fuura-fly-things.js';
import { TennisMen } from './render/tennis-men.js';
import { ease } from './render/tennis-kit.js';
import { FlyHud } from './fuura-fly-hud.js';
import { DRAW } from './fuura-fly-draw.js';
import { SND } from './fuura-fly-snd.js';
import { pic18, pic18On } from './ui/pic18.js';

const LOAD = 2600, FROM = new Set(Object.values(FLIGHTS).flatMap((f) => f.from || [])); // 暗い 間の 長さの 目あて・先に 作り始める 地図
const SEND_MS = 85, REST_MS = 6000; // 送る 間・これだけ さわらないと、フウラが 自分で 飛ぶ
const bird = ([D, x, y, vx, vy, v]) => ({ D, x, y, vx, vy, v, wind: false });
export class FuuraFly {
  constructor(game) { this.game = game; this.st = null; this.el = null; }
  frame(dt) { // 毎コマ（game.js の frame から）。true … この 画面を 出して いる
    if (!this.st) { if (this.el) this.close(); this.early(performance.now()); return false; }
    if (!this.el) this.open();
    const now = performance.now(), d = Math.min(500, now - (this.prevAt || now - dt)); this.prevAt = now; this.tick(d, now); if (!this.st) { this.close(); return false; }
    this.pace(now); this.draw(now); this.hud.update(this, now); if (this.st.ph === 'load') this.game.field.heroes.tick(); return true;
  }
  // 先に 作る: 出発の 会話の 間（FLIGHTS の from の 地図で、台本が 動いて いる 時）に、1コマ 4ミリ秒ずつ。空の 絵は 1つが 重いので、1まい絵の 間だけ
  early(now) {
    if (this.ready) return; const wall = ['wall', 'white'].includes(pic18On()); if (!wall && !(this.game.busy && FROM.has(this.game.field?.mapId))) return;
    if (!warmBird(wall ? 6 : 4) || !warmThings() || !wall || now < (this.nextWarm || 0)) return; this.nextWarm = now + 350; if (warmSky() && warmGhost()) this.ready = true;
  }
  // 暗い 間: 飛べるだけの 部品が そろったら 始める（LOAD ミリ秒 たったら、家族の 絵は かんたんな 物で 先に 始める）。のこりは 飛びながら 作る
  loading(now) {
    const s = this.st, men = this.men.warm([...s.ps.values()]), end = now + 60; s.loadAt ||= now; while (!birdReady() && performance.now() < end) warmBird(12); while (!warmThings()); if (!birdReady() || !warmSky()) return false; return men || now - s.loadAt > LOAD;
  }
  open() {
    this.game.script?.skipForBattle?.(); // まだ 出発の 会話を 読んで いる 人（見て いる 側）: のこりを 飛ばして、みんなと 同時に 飛ぶ（飛んだ あとに 前の 会話が 出ない）
    const el = this.el = document.createElement('div'); el.id = 'ffly'; el.innerHTML = '<canvas></canvas><div class="blk"></div>'; document.getElementById('hud').before(el); document.body.classList.add('ffly-on');
    this.cv = el.querySelector('canvas'); this.x = this.cv.getContext('2d', { alpha: false }); this.blk = el.querySelector('.blk'); this.men = new TennisMen(this.game.field.heroes); this.game.field.heroes.wake?.(); this.hud = new FlyHud(el, this); this.q ??= 0; this.fit(); this.prevAt = 0; this.press = []; this.white = !!pic18On();
    this.on = [['keydown', (e) => { if (e.repeat) return; const k = { KeyZ: 'hit', Space: 'hit', Enter: 'hit', KeyC: 'pass' }[e.code]; if (k) this.press.push(k); }], ['blur', () => this.hud.off()], ['resize', () => this.fit()]]; for (const [k, f] of this.on) addEventListener(k, f);
    this.oldHot = this.game.input.hot; this.game.input.hot = () => !this.game.input.stack.length; this.game.input.hotDirs = () => false;
  }
  close() {
    for (const [k, f] of this.on || []) removeEventListener(k, f); this.game.input.hot = this.oldHot || null; this.game.input.hotDirs = null; this.men.close(); this.hud.close(); this.el.remove(); this.el = this.st = null; document.body.classList.remove('ffly-on'); this.game.bgmTimer = 0; this.bgm = ''; this.game.field.resize?.();
  }
  fit() {
    const w = this.el.clientWidth || innerWidth, h = this.el.clientHeight || innerHeight, port = h > w, r = Math.max(0.6, Math.min([2, 1.5, 1.1, 0.8][this.q], globalThis.devicePixelRatio || 1, Math.sqrt(2e6 / (w * h)))), U = port ? Math.min(w / 8.2, h / 11) : Math.min(w / 9, h / 6.8);
    Object.assign(this, { W: w, H: h, r, port }); this.cv.width = Math.round(w * r); this.cv.height = Math.round(h * r); this.C = { w, h, near: 9, U, f: U * 9, hx: w / 2, hy: h * (port ? 0.38 : 0.36), x: 0, y: 1 };
  }
  // 古い 機械: コマが おそい 時だけ、絵を 少し 粗く
  // 60コマに 届かない 機械では、画面の 細かさと 羽の 細かさを 1だんずつ 下げる（2.5秒の 半分より 多くの コマが おそい 時だけ。1回の ひっかかりでは 下げない）
  pace(now) { const P = this.pc ||= { n: 0, slow: 0, from: 0, prev: now }, gap = now - P.prev; P.prev = now; if (this.st.ph !== 'fly' || gap > 1500 || !P.n) { P.n = this.st.ph === 'fly' ? 1 : 0; P.slow = 0; P.from = now; return; } P.n++; if (gap > 21) P.slow++; if (now - P.from < 2500 || P.n < 8) return; const bad = P.slow > P.n / 2; P.n = 0; if (bad && this.q < 3) { this.q++; this.fit(); } }
  get mine() { return this.st?.rein === this.st?.me; } // 自分が 手綱か

  // ───── そうさ ─────
  pad() { return navigator.getGamepads ? [...navigator.getGamepads()].find((p) => p?.connected) : null; }
  read() { // { x, y } 右・上が プラス
    const g = this.pad(), was = this.padWas ||= {}; for (const [i, k] of [[0, 'hit'], [1, 'hit'], [7, 'hit'], [3, 'pass']]) { const on = !!g?.buttons[i]?.pressed; if (on && !was[i]) { this.padUse = true; this.press.push(k); } was[i] = on; } this.held = !!(g?.buttons[0]?.pressed || g?.buttons[7]?.pressed);
    if (this.game.input.stack.length) return { x: 0, y: 0 }; const d = this.game.input.dir || { x: 0, y: 0 }, h = this.hud.dir; if (g && Math.hypot(g.axes[0], g.axes[1]) > 0.35) { this.padUse = true; return { x: g.axes[0], y: -g.axes[1] }; } return Math.hypot(h.x, h.y) > 0.08 ? h : { x: d.x, y: -d.y };
  }

  // ───── 通信 ─────
  srv() { return performance.now() + (this.off || 0); }
  ev(e) { this.st?.evs.push(e); }
  send(force = false) {
    const s = this.st, now = performance.now(); if (!s || (!force && now - s.sentAt < SEND_MS)) return; const live = s.ph === 'fly' && this.mine, ping = now > s.pingAt;
    if (now - this.heard > 3000 && now - (this.askAt || 0) > 1000) { this.askAt = now; s.evs.push(['in']); } if (!live && !s.evs.length && !ping && now - s.sentAt < 700) return;
    s.sentAt = now; const m = { t: 'ff', no: s.no }, f = (v) => Math.round(v * 100) / 100, p = s.p; if (live) m.p = [f(p.D), f(p.x), f(p.y), f(p.vx), f(p.vy), f(p.v), s.self ? 1 : 0]; if (s.evs.length) { m.e = s.evs; s.evs = []; }
    if (ping) { s.pingAt = now + ((this.pings = (this.pings || 0) + 1) < 6 ? 220 : 3000); m.k = 'ping'; m.c = Math.round(now); } this.game.net.send(m);
  }
  onMsg(m) {
    const now = performance.now(), s = this.st; this.heard = now; if (m.k === 'end') { this.st = null; return; } if (m.k === 'in') { this.begin(m, now); return; } if (!s) return;
    if (m.k === 'pong') { const rtt = now - m.c, l = this.rtts ||= []; l.push([rtt, m.n + rtt / 2 - now]); if (l.length > 10) l.shift(); this.want = l.slice().sort((a, b) => a[0] - b[0])[0][1]; if (l.length < 4 || Math.abs(this.want - this.off) > 400) this.off = this.want; return; }
    if (m.k !== 's' || m.no !== s.no) return; if (!this.mine) s.net = { t: m.n, p: bird(m.p) }; if (!this.mine || now > (s.bHold || 0)) s.bt = m.b; for (const e of m.e || []) this.event(e, now);
  }
  begin(m, now) {
    const old = this.st, same = old && old.run === m.run, again = same && old.no === m.no; if (this.off === undefined || !same) { this.off = this.want = m.n - now; this.pings = 0; this.rtts = []; }
    const s = this.st = { ...m, F: flightOf(m.fly), ps: same ? old.ps : new Map(), evs: same ? old.evs : [], sentAt: 0, pingAt: 0, gone: new Map(m.gone), p: again && m.rein === m.me && old.rein === m.me ? old.p : bird(m.p), bt: m.b, loaded: same && old.loaded, loadAt: same ? old.loadAt : 0, aim: same ? old.aim : { x: 0, y: 0.6 }, tipAt: same ? old.tipAt : 0, touchAt: now };
    Object.assign(s, again ? { dead: old.dead, bv: old.bv, fx: old.fx, shots: old.shots, startAt: old.startAt, pose: old.pose, hits: old.hits } : { dead: new Map(), bv: m.b, fx: [], shots: [], startAt: now, pose: { ph: 0, power: 0.7, roll: 0, pitch: 0, ruf: 0, yaw: 0 }, hits: new Set() });
    s.net = { t: m.n, p: bird(m.p) }; for (const w of [...m.who, ...m.autos.map((a) => ({ ...a, on: 1, auto: 1 }))]) s.ps.set(w.i, Object.assign(s.ps.get(w.i) || {}, w, { form: jobSign(w.job) })); for (const [i, o] of s.ps) if (o.auto && !m.autos.some((a) => a.i === i)) s.ps.delete(i); s.my = s.ps.get(m.me); if (!same) this.hud?.off();
  }
  event(e, now) {
    const s = this.st, t = this.srv();
    switch (e[0]) {
      case 'h': { const q = this.find(e[1]); s.gone.set(e[1], 99); s.bt = e[2]; if (!s.hits.has(e[1])) this.hurt(q, now); break; } // 当たった
      case 'z': { const o = s.ps.get(e[1]), q = e[2] && this.find(e[2]); if (e[1] !== s.me) this.shot(o || { i: -1 }, q, now); if (!q) break; const at = now + Math.max(60, e[3] - t); if (e[4]) { s.gone.set(q.id, 99); s.dead.set(q.id, at); } else s.fx.push({ k: e[5] ? 'ting' : 'chip', q, at }); break; } // 打った
      case 'o': s.dyn.push(e[1]); if (s.dyn.length > 60) s.dyn.shift(); this.snd('warn', 0.7); break;
      case 'R': { const was = this.mine; s.rein = e[1]; s.touchAt = now; if (this.mine !== was) { this.hud.off(); if (this.mine) s.p = { ...s.p, ...s.net.p, D: Math.max(s.p.D, s.net.p.D) }; else s.net = { t, p: { ...s.p } }; } break; }
      case 'F': this.white = false; s.ph = 'fall'; s.fallAt = now; this.snd('fall'); break;
      case 'O': s.ph = 'out'; s.outAt = now; pic18(this.game, 'white'); break; // 次の 場面の 白い 絵を 先に 出す（間に 丘が 見えない）
      default:
    }
  }
  find(id) { return this.all().find((q) => q.id === id) || null; }
  all() { const s = this.st, S = secAt(s.F, s.p.D), key = `${S.k}${s.fails}`; if (s.allKey !== key) { s.allKey = key; s.stat = [...S.things.filter((q) => q.h >= easeOf(s.fails)), ...(s.F.secs[S.k + 1]?.things || [])]; } return [...s.stat, ...s.dyn]; } // 今の 区切りと、つぎの 区切りの 物
  hurt(q, now) { const s = this.st; s.hurtAt = now; s.safe = now + SAFE_MS; if (q) s.hits.add(q.id); s.fx.push({ k: 'hit', at: now, x: s.p.x, y: s.p.y, q }); this.snd('hurt'); }
  // 打った 光: 鳥の 背から 物へ
  shot(o, q, now, tx, ty) { const s = this.st, z = q ? Math.max(2, q.d - s.p.D) : 60; o.sw = now; s.shots.push({ i: o.i, hue: o.form?.hue || 'wind', form: o.form?.form, q, at: now, ms: (z / (SHOT_V + s.p.v)) * 1000 + 60, tx, ty }); if (s.shots.length > 30) s.shots.shift(); this.snd(o.i === s.me ? 'shot' : 'shot2'); }

  // ───── 1コマの 計算 ─────
  tick(dt, now) {
    const s = this.st, h = dt / 1000; this.off += cl(this.want - this.off, -dt * 0.05, dt * 0.05); const t = this.srv();
    if (!s.loaded) { if (this.loading(now)) { s.loaded = true; this.ev(['L']); } } else if (!this.ready && s.ph !== 'load') this.ready = warmBird(cl(dt * 0.18, 2, 60)) && warmGhost(); if (now - this.heard > 20000) { this.st = null; return; } // つながらない まま: 物語の 画面へ もどる
    const i = this.read(), P = this.press; this.press = []; const p = s.p;
    if (s.ph === 'fly' && s.loaded) {
      if (this.mine) this.steer(i, P, dt, now, t);
      else {
        const a = cl((t - s.net.t) / 1000, 0, 0.6), o = s.net.p, k = 1 - Math.exp(-h * 9), D = o.D + o.v * a; p.v += (o.v - p.v) * k; p.vx += (o.vx - p.vx) * k; p.vy += (o.vy - p.vy) * k; p.x += (o.x + o.vx * a * 0.7 - p.x) * k; p.y += (o.y + o.vy * a * 0.7 - p.y) * k;
        const next = p.D + p.v * h; p.D = Math.abs(D - p.D) > 30 ? D : next + (D - next) * (1 - Math.exp(-h * 4)); this.guard(i, P, h, now, t);
      }
    }
    s.bv += (s.bt - s.bv) * Math.min(1, dt / 160); s.fx = s.fx.filter((f) => now - f.at < 1600); s.shots = s.shots.filter((f) => now - f.at < f.ms + 260); s.dyn = s.dyn.filter((q) => q.d > p.D - 30); this.pose(h, now); this.send(); this.wind(now);
  }
  steer(i, P, dt, now, t) {
    const s = this.st, p = s.p; if (Math.hypot(i.x, i.y) > 0.12 || P.length) s.touchAt = now; s.self = now - s.touchAt > REST_MS;
    const list = this.all().filter((q) => !(s.gone.get(q.id) >= (KINDS[q.k].hp || 99)) && !s.hits.has(q.id)), w = s.self ? autoFly(s.F, p, list, t) : i, n = Math.max(1, Math.ceil(dt / 17));
    for (let k = 0; k < n; k++) {
      const D0 = p.D; fly(p, w, dt / 1000 / n, s.F, { slow: now < (s.safe || 0) }); if (now < (s.safe || 0) || now - s.startAt < 1500) continue;
      const q = list.find((o) => o.d > D0 - 0.5 && o.d <= p.D + 0.5 && touches(o, p, p.D, t)); if (!q) continue; this.ev(['h', q.id]); s.bHold = now + 400; s.bt = Math.max(0, s.bt - KINDS[q.k].hurt); this.hurt(q, now); this.send(true);
    }
    if (P.includes('pass')) this.pass();
  }
  // 守り: ねらいを 動かして 打つ。さわる 画面と マウスは、その 所を そのまま 打つ
  guard(i, P, h, now, t) {
    const s = this.st, A = s.aim, C = this.C, k = Math.min(C.w, C.h) * 1.15; if (Math.hypot(i.x, i.y) > 0.12) { A.x = cl(A.x + (i.x * h * k) / (C.w / 2), -0.96, 0.96); A.y = cl(A.y + (i.y * h * k) / (C.h / 2), -0.9, 0.94); this.hud.aimUse = now; }
    const tap = this.hud.taps[0]; if (!tap && !P.includes('hit') && !this.held && !this.hud.down) return; if (now - (s.shotAt || 0) < SHOT_MS) return; if (tap) { this.hud.taps.shift(); A.x = (tap[0] / C.w) * 2 - 1; A.y = 1 - (tap[1] / C.h) * 2; } s.shotAt = now; const X = ((A.x + 1) / 2) * C.w, Y = ((1 - A.y) / 2) * C.h, lim = Math.min(C.w, C.h) * 0.085; let best = null;
    for (const q of this.all()) { if (s.gone.get(q.id) >= (KINDS[q.k].hp || 99)) continue; const c = thingAt(q, s.p.D, t); if (c.z < 2 || c.z > 125) continue; const u = C.f / (C.near + c.z), d = Math.hypot(C.hx + (c.x - C.x) * u - X, C.hy - (c.y - C.y) * u - Y) - u * 0.8, r = d + (KINDS[q.k].hp ? 0 : 30); if (d < lim && (!best || r < best[0])) best = [r, q]; }
    this.shot(s.my, best?.[1], now, X, Y); this.ev(['z', best?.[1].id || null]); this.send(true);
  }
  // 手綱を わたせる 時か・わたす
  get swap() { const s = this.st, S = secAt(s.F, s.p.D); return this.mine && [...s.ps.values()].some((o) => o.on && !o.auto && o.i !== s.me) && (s.ph === 'fall' || (s.ph === 'fly' && S.k < s.F.secs.length - 1 && s.p.D > S.end - S.calm)); }
  pass(to) { const s = this.st; if (!this.swap) return; const l = [...s.ps.values()].filter((o) => o.on && !o.auto && o.i !== s.me), q = to ?? (l.find((o) => o.i > s.me) || l[0])?.i; if (q !== undefined) { this.ev(['R', q]); this.send(true); } }
  // 首の むき: つぎの 風の 筋の 方（まだ 乗って いない 時ほど 大きく 向く。3秒 先から）。筋が ない 時は 行く 方
  look(S) { const s = this.st, p = s.p, F = s.F; const c = S.events.find((q) => q[1] === 'cry'); if (c && p.D >= c[0] - 26) return p.D < c[0] + 66 ? CRY : 0; for (const q of [S, F.secs[S.k + 1]]) for (const w of q?.winds || []) if (w.d1 > p.D + 8 && w.d0 < p.D + 70) { const m = windAt(w, Math.max(w.d0 + 0.1, Math.min(w.d1 - 0.1, p.D + 15))), dx = m[0] - p.x; return cl(dx * 0.5 + Math.sign(dx) * Math.min(0.35, Math.abs(dx) * 0.4), -1.15, 1.15); } return s.pose.roll * 0.7; }
  // はばたき・かたむき
  pose(h, now) {
    const s = this.st, o = s.pose, p = s.p, S = secAt(s.F, p.D), k = 1 - Math.exp(-h * 5), hurt = cl(1 - (now - (s.hurtAt || -9999)) / 900), up = cl(p.vy / 4.9, -1, 1), fall = s.ph === 'fall'; s.wind = this.mine ? !!p.wind : p.v > V0 * 1.12;
    const cry = S.events.some(([d, q]) => q === 'cry' && p.D >= d && p.D < d + 84), dv = diving(S, p.D), pw = fall ? 0.2 : cry || dv ? 0.12 : s.wind ? 0.22 : cl(0.62 + up * 0.42 + (p.v < V0 * 0.9 ? 0.3 : 0), 0.2, 1.05), gust = S.gusts.some(([a, b]) => p.D > a - 6 && p.D < b); o.power += (pw - o.power) * k * 0.6; o.ph += h * (s.wind ? 3 : 5.4 + 2.4 * cl(up) + hurt * 5); o.roll += (cl(p.vx / 6.4, -1, 1) * 0.52 + hurt * 0.3 * Math.sin(now / 45) - o.roll) * k; o.pitch += (up - o.pitch) * k; o.ruf += (cl(S.hum * 0.75 + (gust ? 0.6 : 0) + hurt) - o.ruf) * k; s.gust = gust; o.hurt = hurt; o.yaw += (this.look(S) - o.yaw) * (1 - Math.exp(-h * 3.4)); if (dv) s.diveAt ||= now; o.cry = cl((o.cry || 0) + (S.events.some(([d, q]) => q === 'cry' && p.D >= d - 3 && p.D < d + 62) ? h : -h) * 4.5); o.dive = fall ? cl((now - s.fallAt) / 900) : 0; o.tuck = dv ? ease((now - s.diveAt) / 1000) : 0;
  }
}
Object.assign(FuuraFly.prototype, DRAW, SND);
