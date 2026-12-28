// 家族ダンジョンの 4つ目「テニス」の 画面（表 shared/data/tennis.js・計算 shared/tennis-ball.js・サーバー shared/world/tennis.js）
//   ・自分の 動きと 打ち返しは、この 画面で すぐ 計算して すぐ 出す（通信を 待たない）。サーバーの 球が とどいたら 入れかえる（同じ 計算なので、同じ 球）
//   ・球は「いつ・どこから どこへ」だけで きまるので、どの 画面でも 同じ 所に ある。ほかの 人は、とどいた 所から 見つもって なめらかに つなぐ
//   ・自分の 側は いつも 手前（組 1 の 人の 画面は、左右と 前後を さかさまに かく）
//   かく 所: render/tennis-court.js（コート）・tennis-boss.js（ボス）・tennis-fx.js（球・人・技の 光）・tennis-hud.js（点・ボタン）・tennis-ui.js（えらぶ・結果）
import { COURTS, HALF, BOSS_Y, TIMING, LONG, REACH, CHEERS, LIMIT_MS } from '../shared/data/tennis.js';
import { cl, sgn, ballAt, bounceAt, qualityOf, reachOf, shotOf, moveOf, bound, onIce, shapeAt } from '../shared/tennis-ball.js';
import { jobSign } from '../shared/data/job-signs.js';
import { tierFx } from '../shared/data/job-tier.js';
import { colorOf } from './render/race-view.js';
import { makeView, drawCourt, drawNet, drawMark } from './render/tennis-court.js';
import { drawBoss, warmBoss, bossNeed } from './render/tennis-boss.js';
import { drawBall, drawFx, TennisMen, RACKETS } from './render/tennis-fx.js';
import { TennisHud } from './tennis-hud.js';
import { TennisUi, TEAMS } from './tennis-ui.js';

const SEND_MS = 90, SWING = 430, WHIFF = 420;
const BGM = ['c10r_run', 'battle3', 'battle4', 'c11a_launch', 'battle_strong'];
export class TennisGame {
  constructor(game) { this.game = game; this.st = null; this.el = null; }
  get here() { return String(this.game.field?.mapId || '').startsWith('famdun_tennis'); }
  get live() { const p = this.el && this.st?.ph; return p === 'race' || p === 'load'; } // 試合の 間は、さそいの 窓を 待たせる
  frame(dt) { // 毎コマ（game.js の frame から）。true … この 画面を 出して いる
    if (!this.here) { if (this.el) this.close(); return false; }
    if (!this.el) this.open();
    const now = performance.now(), d = Math.min(600, now - (this.prevAt || now - dt)); this.prevAt = now;
    if (!this.st) { if (now - (this.askAt || 0) > 900) { this.askAt = now; this.game.net.send({ t: 'tn', e: [['in']] }); } return true; }
    this.tick(d, now); this.pace(now); this.draw(now); this.hud.update(this, now); this.ui.update(this, now);
    if (this.st.ph !== 'race' || !this.drawn) { this.game.field.heroes.tick(); this.drawn = this.st.ph === 'race' && this.ready(); }
    return true;
  }
  open() {
    const el = this.el = document.createElement('div'); el.id = 'tennis'; el.innerHTML = '<canvas></canvas>'; document.getElementById('hud').before(el); document.body.classList.add('tennis-on');
    this.cv = el.querySelector('canvas'); this.x = this.cv.getContext('2d', { alpha: false }); this.men = new TennisMen(this.game.field.heroes); this.game.field.heroes.wake?.(); this.hud = new TennisHud(el, this); this.ui = new TennisUi(el, this); this.q ??= 0; this.fit();
    this.keys = new Set(); this.prevAt = 0; this.press = [];
    this.on = [['keydown', (e) => { if (e.repeat) return; const k = { KeyZ: 'hit', Space: 'hit', Enter: 'hit', KeyX: 'high', KeyC: 'skill', KeyV: 'skill' }[e.code]; if (k) this.push(k); }], ['blur', () => this.hud.off()], ['resize', () => this.fit()]]; for (const [k, f] of this.on) addEventListener(k, f);
    this.oldHot = this.game.input.hot; this.game.input.hot = (a) => this.key(a); this.game.input.hotDirs = () => !!this.ui?.navs(); this.askAt = performance.now();
  }
  close() {
    for (const [k, f] of this.on || []) removeEventListener(k, f); if (this.game.fdKit?.w?.race) this.game.fdKit.close();
    this.game.input.hot = this.oldHot || null; this.game.input.hotDirs = null; this.men.close(); this.hud.close(); this.ui.close(); this.el.remove(); this.el = this.st = null; document.body.classList.remove('tennis-on'); this.game.bgmTimer = 0; this.bgm = ''; this.game.field.resize?.();
  }
  fit() {
    const w = this.el.clientWidth || innerWidth, h = this.el.clientHeight || innerHeight, r = Math.max(0.7, Math.min([2, 1.5, 1.1, 0.8][this.q], globalThis.devicePixelRatio || 1, Math.sqrt(2.4e6 / (w * h)))), port = h > w, touch = this.hud.touchy(), sf = this.hud.safe();
    Object.assign(this, { W: w, H: h, r }); this.cv.width = Math.round(w * r); this.cv.height = Math.round(h * r);
    this.V = makeView(w, h, { portrait: port, safe: { top: (port ? 62 : 6) + sf.t, bottom: (port ? (touch ? 176 : 54) : touch ? 4 : 40) + sf.b, left: port ? 0 : (touch ? 118 : 10) + sf.l, right: port ? 0 : (touch ? 132 : 10) + sf.r }, boss: !!this.st?.G?.boss });
  }
  ready() { const s = this.st; return this.men.warm([...s.ps.values()], (p) => (p.team === s.my.team ? 'up' : 'down')); }
  artOk() { const G = this.st.G, a = this.ready(); return (!G.boss || this.bossOk || (this.bossOk = warmBoss(G.star, bossNeed(this.V, G.star, this.r)))) && a; } // 始まる 前に、絵の 部品を そろえる
  // 古い 機械: コマが おそい 時だけ、絵を 少し 粗く
  pace(now) { const P = this.pc ||= { n: 0, from: 0, prev: now }, gap = now - P.prev; P.prev = now; if (this.st.ph !== 'race' || gap > 250) { P.n = 0; return; } if (!P.n++) { P.from = now; return; } if (now - P.from < 2500) return; const ms = (now - P.from) / (P.n - 1); P.n = 0; if (ms > 21 && this.q < 3) { this.q++; this.fit(); } }

  // ───── そうさ ─────
  key(a) { if (this.game.input.stack.length) return false; if (this.ui.key(a)) return true; if (a === 'menu' || a === 'start') this.ui.ask(); return true; }
  push(k) { if (this.st?.ph === 'race' && this.ui.askBox.hidden && !this.game.input.stack.length) this.press.push(k); }
  pad() { return navigator.getGamepads ? [...navigator.getGamepads()].find((p) => p?.connected) : null; }
  read() { // { x, y } 方向（右・前が プラス）
    const g = this.pad(), was = this.padWas ||= {}; for (const [i, k] of [[0, 'hit'], [1, 'high'], [2, 'skill'], [3, 'skill'], [7, 'skill']]) { const on = !!g?.buttons[i]?.pressed; if (on && !was[i]) { this.padUse = true; this.push(k); } was[i] = on; }
    if (!this.ui.askBox.hidden) return { x: 0, y: 0 }; const d = this.game.input.dir || { x: 0, y: 0 }, h = this.hud.dir; if (g && Math.hypot(g.axes[0], g.axes[1]) > 0.4) this.padUse = true; return Math.hypot(h.x, h.y) > 0.15 ? h : { x: d.x, y: -d.y };
  }

  // ───── 通信 ─────
  srv() { return performance.now() + (this.off || 0); }
  ev(e) { this.st?.evs.push(e); }
  send(force = false) {
    const s = this.st, now = performance.now(); if (!s || (!force && now - s.sentAt < SEND_MS)) return;
    const live = s.ph === 'race' && s.G && !s.rest, ping = now > s.pingAt; if (!live && !s.evs.length && !ping && now - s.sentAt < 1000) return;
    s.sentAt = now; const m = { t: 'tn', n: Math.round(this.srv()), no: s.no }, f = (v) => Math.round(v * 100) / 100, r = s.my; if (live) m.p = [f(r.x), f(r.y), f(r.vx), f(r.vy)];
    if (s.evs.length) { m.e = s.evs; s.evs = []; } if (ping) { s.pingAt = now + (this.pings++ < 6 ? 220 : 3000); m.k = 'ping'; m.c = Math.round(now); } this.game.net.send(m);
  }
  onMsg(m) {
    if (!this.here) return; if (!this.el) this.open(); const now = performance.now(), s = this.st;
    if (m.k === 'in') { this.begin(m, now); return; } if (!s) return;
    if (m.k === 'pong') { const rtt = now - m.c, l = this.rtts ||= []; l.push([rtt, m.n + rtt / 2 - now]); if (l.length > 10) l.shift(); this.want = l.slice().sort((a, b) => a[0] - b[0])[0][1]; if (l.length < 4 || Math.abs(this.want - this.off) > 400) this.off = this.want; return; }
    if (m.k !== 's' || m.no !== s.no || s.ph !== 'race') return;
    for (const q of m.p) this.row(q, m.n); if (m.x !== undefined && s.G.boss) s.G.boss.nx = m.x; for (const e of m.e || []) this.event(e, now);
  }
  begin(m, now) {
    const old = this.st, same = old && old.seq === m.seq; if (this.off === undefined) { this.off = this.want = m.n - now; this.pings = 0; } this.drawn = false;
    const s = this.st = { ...m, G: m.g || null, ps: same ? old.ps : new Map(), evs: same ? old.evs : [], sentAt: same ? old.sentAt : 0, pingAt: same ? old.pingAt : 0, fx: same ? old.fx : [], loaded: same ? old.loaded : false, sw: same ? old.sw : 0, untilAt: m.until ? now + m.until : 0 };
    for (const w of m.who) { const o = s.ps.get(w.i) || { i: w.i, x: 0, y: 0, vx: 0, vy: 0, f: 0, g: 0, fresh: 1 }; Object.assign(o, w, { form: jobSign(w.job), T: tierFx(w.cpu ? '' : w.job) }); s.ps.set(w.i, o); } for (const i of [...s.ps.keys()]) if (!m.who.some((w) => w.i === i)) s.ps.delete(i);
    s.my = s.ps.get(m.me);
    if (s.G) {
      this.sides(); s.star = s.G.star; s.f = sgn(s.my.team || 0); s.G.balls.forEach((b) => { b.at = 0; }); if (same && old.G?.boss && s.G.boss) Object.assign(s.G.boss, { act: old.G.boss.act, hurtAt: old.G.boss.hurtAt }); if (s.G.boss) s.G.boss.nx = s.G.boss.x;
      for (const q of m.p || []) { const o = s.ps.get(q[0]); if (!o) continue; if (o === s.my ? m.take || o.fresh : o.fresh || !same) Object.assign(o, { x: q[1], y: q[2], vx: 0, vy: 0 }); o.fresh = 0; this.row(q, m.n); }
    }
    if (!same) this.hud.off(); if (!same) { this.press = []; this.bossOk = false; this.fit(); } this.ui.show(this); this.music();
  }
  sides() { const s = this.st, G = s.G; for (const o of s.ps.values()) { o.team = G.teams[1].includes(o.i) ? 1 : 0; o.out = !G.on.some((l) => l.includes(o.i)); } s.rest = s.my.out; }
  row(q, n) { const s = this.st, o = s.ps.get(q[0]); if (!o) return; o.f = q[5]; o.combo = q[7]; if (o !== s.my) { o.net = { t: n, x: q[1], y: q[2], vx: q[3], vy: q[4] }; o.g = q[6]; } else if (this.srv() > (s.gHold || 0)) o.g = q[6]; }
  event(e, now) {
    const s = this.st, G = s.G, o = s.ps.get(e[1]), B = G.boss;
    switch (e[0]) {
      case 'b': { const b = e[1], by = s.ps.get(b.by), mine = by === s.my && !b.free0, old = G.balls.find((q) => q.id === e[2] || q.prev === e[2]), t = this.srv(); if (old && !mine) { const a = ballAt(old, t), c = ballAt(b, t); b.off = [a.x - c.x, a.y - c.y, a.z - c.z]; b.offAt = now; } const tmp = G.balls.some((q) => q.tmp && q.prev === e[2]); G.balls = G.balls.filter((q) => q !== old && q.prev !== e[2]); G.balls.push(b);
        if (by && !(mine && tmp)) { by.sw = { at: performance.now() - Math.min(180, Math.max(0, t - b.t0)), kind: b.kind === 'high' ? 'high' : 'swing' }; if (e[3] !== 'serve') this.hitFx(b, e[3], by); else { by.sw.at = performance.now() + (b.t0 - t) - 100; this.snd('serve'); } if (b.form) this.skillFx(by, b); } if (b.by === 'B' && e[3] === 'boss') { this.snd(b.kind === 'big' ? 'boom' : 'throw'); if (b.kind === 'big') this.say('大技！　順に打ち返せ', 'bad'); } if (b.by === 'W') { this.fx({ k: 'save', x: b.from[0], y: b.from[1], z: 1 }); this.snd('block'); this.say('光の壁が返した！', 'good'); } break; }
      case 'n': { const l = G.balls.filter((q) => q.tmp && q.prev === e[1]); if (l.length) { G.balls = G.balls.filter((q) => !l.includes(q)); for (const q of l) if (q.was) { q.was.miss = 1; G.balls.push(q.was); } } break; }
      case 'x': { const b = G.balls.find((q) => q.id === e[1]); G.balls = G.balls.filter((q) => q.id !== e[1] && q.prev !== e[1]); if (b && e[2]) { const a = ballAt(b, this.srv()); this.fx({ k: 'miss', x: a.x, y: a.y }); this.snd('miss'); } break; }
      case 'p': { const my = e[1] === s.my.team; G.score = e[2]; G.balls = []; this.fx({ k: 'point', x: 0, y: 0, text: '' }); this.say(my ? '得点！' : '失点', my ? 'gold' : 'bad', `${s.ps.get(e[3])?.name && e[3] !== 'W' ? `${s.ps.get(e[3]).name}の球が決まった` : ''}${e[4] > 7 ? `　打ち合い ${e[4]}回` : ''}`); if (e[5]) setTimeout(() => this.st === s && this.say('次の1点で決まり！', 'gold'), 1300); this.snd(my ? 'point' : 'lost'); for (const q of s.ps.values()) q.mood = [q.team === e[1] ? 'joy' : 'sad', now]; break; }
      case 'r': G.on = e[1]; { const out = s.rest; this.sides(); if (out && !s.rest) { const l = G.on[s.my.team], k = l.indexOf(s.me), S = s.f; Object.assign(s.my, { x: (k ? 2.5 : -2.5) * S, y: -8.4 * S, vx: 0, vy: 0 }); this.say('交代！　出番だ', 'gold'); } else if (!out && s.rest) this.say('交代！　応援しよう', 'good'); } break;
      case 'W': if (B) { B.wind = e[1]; this.snd(e[1].act === 'big' ? 'warn2' : 'warn'); } break;
      case 'd': if (B) { B.hp = e[1]; B.hurtAt = now; const b = G.balls.find((q) => q.id === e[3]), x = b ? b.to[0] : B.x; G.balls = G.balls.filter((q) => q.id !== e[3]); this.fx({ k: e[5] ? 'big' : 'boss', x, y: BOSS_Y, z: 2.4, big: !!b?.form || !!e[5] }); this.snd(e[5] || b?.form ? 'boom' : 'thud'); this.num(e[2], x, now); if (e[4]) this.say('すきをついた！', 'good'); } break;
      case 'H': if (B) { B.hearts = e[1]; if (e[2] < 0) { this.shake = now; this.fx({ k: 'heart', x: 0, y: -6 }); } else this.say('ハート回復！', 'good'); this.hud.beat = now; } break;
      case 'D': if (B) { B.diz = e[1]; G.balls = []; B.wind = null; if (e[1]) { this.say('ボスが目を回した！', 'gold', '全員で打ちこめ！　落としても平気'); this.fx({ k: 'chance', x: 0, y: 4 }); this.snd('chance'); } else this.say('ボスが立ち直った', ''); } break;
      case 'E': G.env = e[1]; this.say({ ice: '床がこおる！', wind: '風が来る！', half: 'コートがせまくなる！' }[e[1].k], ''); this.snd('warn'); break;
      case 'g': if (o) { this.fx({ k: 'save', x: o.x, y: o.y, z: 1 }); if (o === s.my) { this.hud.judge('弱い返しを防いだ！', 'good'); this.snd('block'); } } break;
      case 'w': G.wall[e[1]] = e[2]; break;
      case 'c': if (o) { this.hud.stamp(o, CHEERS[e[2]]); this.snd('cheer', 0.5); } break;
      case 'O': G.over = now; G.won = e[1]; if (B) { this.say(e[1] ? '勝利！' : 'ハートがなくなった…', e[1] ? 'gold' : 'bad'); G.balls = []; } else this.say(`${TEAMS[e[1]][0]}の勝ち！`, 'gold'); this.fx({ k: B && !e[1] ? 'lose' : 'win', x: 0, y: 0, text: '' }); this.game.audio.play?.(B && !e[1] ? 'lose' : 'victory'); this.bgm = ''; for (const q of s.ps.values()) q.mood = [B ? (e[1] ? 'joy' : 'sad') : q.team === e[1] ? 'joy' : 'sad', now + 2000]; break;
      default:
    }
  }
  fx(f) { const l = this.st.fx; l.push({ hue: 'gold', z: 0, ...f, t0: performance.now() }); if (l.length > 40) l.shift(); }
  num(d, x, now) { (this.st.nums ||= []).push({ d, x, at: now }); if (this.st.nums.length > 12) this.st.nums.shift(); }
  say(t, c = '', sub = '') { this.hud.say(t, c, sub); }
  hitFx(b, q, o) { this.fx({ k: q === 'just' ? 'just' : q === 'weak' ? 'weak' : 'hit', x: b.from[0], y: b.from[1], z: 1, hue: o?.form?.hue || 'gold' }); this.snd(q === 'just' ? 'just' : q === 'weak' ? 'weak' : 'hit'); }
  skillFx(o, b) { this.fx({ ...o.form, up: o.T?.up, glow: o.T?.glow, k: 'skill', x: b.from[0], y: b.from[1], z: 1, tx: b.to[0], ty: b.to[1] }); this.snd('skill'); this.hud.skill(o.form, o === this.st.my ? '' : o.name, o.T?.glow); }

  // ───── 1コマの 計算 ─────
  tick(dt, now) {
    const s = this.st, G = s.G; this.off += cl(this.want - this.off, -dt * 0.05, dt * 0.05); const t = this.srv();
    if (s.ph === 'load' && !s.loaded && this.artOk()) { s.loaded = true; this.ev(['L']); }
    if (s.ph === 'race' && G) {
      s.count = t < G.t0 ? Math.ceil((G.t0 - t) / 1000) : 0; const d = this.read(), P = this.press; this.press = [];
      const sh = s.sh = shapeAt(G.env, t); if (!s.rest) { const n = Math.max(1, Math.ceil(dt / 17)), w = { x: d.x * s.f, y: d.y * s.f }, busy = now - (s.swAt || 0) < 170; for (let k = 0; k < n; k++) moveOf(s.my, G.over ? { x: 0, y: 0 } : w, dt / 1000 / n, { team: s.my.team, fast: s.my.f & 1, slow: s.my.f & 4, ice: onIce(sh.ice, s.my.x, s.my.y), wind: sh.wind, half: sh.half, k: busy ? 0.45 : 1 }); }
      if (s.rest) { const k = P.length ? { hit: 0, high: 1, skill: 2 }[P[0]] : -1; if (k >= 0) this.cheer(k); } else if (!G.over && t >= G.t0) for (const k of P) this.swing(k, d, t, now);
      this.others(t, dt / 1000); for (const b of G.balls) if (!b.fly && !b.bo && t > bounceAt(b)) { b.bo = 1; const a = ballAt(b, bounceAt(b)); this.fx({ k: 'bounce', x: a.x, y: a.y }); this.snd('bounce', this.mineOf(b) ? 1 : 0.45); }
      if (G.boss) { const B = G.boss; B.x += (B.nx - B.x) * Math.min(1, dt / 90); }
      G.balls = G.balls.filter((b) => t < b.t1 + 2500);
    }
    this.send();
  }
  cheer(k) { const n = performance.now(); if (n - (this.cheerAt || 0) < 250) return; this.cheerAt = n; this.ev(['c', k]); this.send(true); }
  // 自分が 打つ 番の 球か（ボス戦は 名前つき。対戦は 近い 方）
  mineOf(b) { const s = this.st, G = s.G; if (s.rest || b.fly || b.side !== s.my.team) return false; if (b.for !== undefined) return b.for === s.me; const d = (o) => Math.hypot(b.to[0] - o.x, b.to[1] - o.y); return G.on[b.side].every((i) => i === s.me || !s.ps.get(i) || d(s.my) <= d(s.ps.get(i))); }
  swing(kind, d, t, now) {
    const s = this.st, G = s.G, r = s.my; if (now - (s.swAt || 0) < 230 || now < (s.stun || 0)) return; if (kind === 'skill' && r.g < 0.99) { this.snd('cancel'); return; }
    const o = { long: r.f & 2 ? LONG : 0, combo: r.combo, skill: kind === 'skill' }, c = G.balls.filter((b) => !b.fly && !b.tmp && !b.miss && b.side === r.team && (!b.only || b.for === s.me) && !(b.only && kind === 'skill')).map((b) => [b, qualityOf(b, t, r.x, r.y, o)]).filter((q) => q[1]).sort((a, b) => (this.mineOf(b[0]) ? 1 : 0) - (this.mineOf(a[0]) ? 1 : 0) || Math.abs(a[0].t1 - t) - Math.abs(b[0].t1 - t))[0];
    s.swAt = now; r.sw = { at: now - 60, kind: kind === 'high' ? 'high' : 'swing' };
    if (!c) { s.stun = now + WHIFF; this.fx({ k: 'whiff', x: r.x, y: r.y, z: 1 }); this.snd('whiff'); return; }
    const [b, q0] = c, q = q0 === 'weak' && r.f & 16 ? 'good' : q0, ax = Math.abs(d.x) < 0.25 ? 0 : d.x, ay = Math.abs(d.y) < 0.4 ? 0 : d.y, f2 = (v) => Math.round(v * 100) / 100, T = Math.round(t), h = { i: s.me, team: r.team, x: f2(r.x), y: f2(r.y), t: T, kind, ax: f2(ax), ay: f2(ay), q, form: r.form.form, up: r.T.up };
    if (reachOf(b, r.x, r.y, o.long) === 'far') { r.sw.kind = 'dive'; r.lean = [b.to[0], b.to[1], now]; }
    this.ev(['h', b.id, T, kind, h.ax, h.ay, h.x, h.y]); this.send(true); G.balls = G.balls.filter((x) => x !== b);
    const nb = b.chain ? { ...b, id: `t${b.id}`, from: [h.x, h.y, 1], to: b.chain.length ? [h.x * 0.6, h.y] : [0, BOSS_Y], t0: T, t1: T + 1500, h: 4.6, fly: 1, kind: 'big' } : shotOf(h, { id: `t${b.id}`, boss: !!G.boss, fast: COURTS[G.star - 1].vs.fast, n: G.boss ? 0 : (b.n || 0) + 1, wind: shapeAt(G.env, T).wind });
    G.balls.push({ ...nb, tmp: 1, prev: b.id, was: b }); this.hitFx(nb, q, r); if (kind === 'skill') { this.skillFx(r, nb); r.g = r.T.keep; s.gHold = t + 700; }
    this.hud.judge(q === 'just' ? 'ちょうど！' : q === 'weak' ? (b.heavy ? '重い球…' : t < b.t1 - TIMING.good ? '早い' : t > b.t1 + TIMING.good ? 'おそい' : 'とどいた！') : '', q);
  }
  others(t, dt) { const s = this.st; for (const o of s.ps.values()) { if (o === s.my || !o.net) continue; const n = o.net, a = cl((t - n.t) / 1000, 0, 0.35), ex = n.x + n.vx * a, ey = n.y + n.vy * a, k = Math.min(1, dt * 10); if (Math.hypot(ex - o.x, ey - o.y) > 5) { o.x = ex; o.y = ey; } const px = o.x, py = o.y; o.x += (ex - o.x) * k; o.y += (ey - o.y) * k; if (dt > 0) { o.vx = (o.x - px) / dt; o.vy = (o.y - py) / dt; } } if (s.rest) { const f = s.f; s.my.x = 6.1 * f; s.my.y = -9.5 * f; s.my.vx = s.my.vy = 0; } }

  // ───── かく ─────
  hueOf(o) { return RACKETS[o.i % RACKETS.length] || 'gold'; }
  draw(now) {
    const s = this.st, G = s.G, c = this.x, V = this.V; if (!G || (s.ph !== 'race' && s.ph !== 'load')) { const st = s.ph === 'result' ? s.res.star : s.opt.star; c.setTransform(this.r, 0, 0, this.r, 0, 0); drawCourt(c, V, { star: st, t: now, mode: s.opt.mode, shape: {} }); drawNet(c, V, { star: st, t: now }); return; }
    const t = this.srv(), f = s.f, B = G.boss, sh = s.sh || shapeAt(G.env, t), jolt = this.shake && now - this.shake < 260 ? Math.sin(now / 22) * 5 * (1 - (now - this.shake) / 260) : 0;
    c.setTransform(this.r, 0, 0, this.r, 0, jolt * this.r); const big = B && G.balls.some((b) => b.kind === 'big') ? 1 : 0; this.bigU = (this.bigU || 0) + (big - (this.bigU || 0)) * 0.08;
    drawCourt(c, V, { star: G.star, t: now, mode: G.mode, shape: { half: sh.half, ice: f < 0 ? sh.ice.map(([x, y, r]) => [-x, -y, r]) : sh.ice, wind: [sh.wind[0] * f, sh.wind[1] * f] }, big: this.bigU });
    const L = [], P = new Map(); // [奥ゆき, かく]
    for (const b of G.balls) { const a = ballAt(b, t), k = b.off ? 1 - cl((now - b.offAt) / 170) : 0; if (k > 0) { a.x += b.off[0] * k; a.y += b.off[1] * k; a.z = Math.max(0, a.z + b.off[2] * k); } P.set(b, a); if (t < b.t0 - 30 && b.kind !== 'serve') continue;
      if (!b.fly && b.side === s.my.team && t < b.t1 + TIMING.late && !b.tmp) { const show = b.fakes ? 0.42 : b.form === 'drop' ? 0.6 : 0; if (a.u > show && a.u >= 0) { const mine = this.mineOf(b); drawMark(c, V, { x: b.to[0] * f, y: b.to[1] * f, u: a.u, mine, just: Math.abs(t - b.t1) < TIMING.just, t: now }); if (!mine && b.for !== undefined && s.ps.get(b.for)) this.tag(c, s.ps.get(b.for).name, b.to[0] * f, b.to[1] * f, colorOf(s.ps.get(b.for))); } }
      const tr = []; for (let j = 5; j > 0; j--) { const q = t - j * 28; if (q > b.t0) { const p = ballAt(b, q); tr.push([p.x * f, p.y * f, p.z]); } } const hue = b.form ? s.ps.get(b.by)?.form?.hue || 'gold' : s.ps.has(b.by) ? this.hueOf(s.ps.get(b.by)) : 'red', y = a.y * f, one = (dx, fake) => L.push([y, () => drawBall(c, V, { x: (a.x + dx) * f, y, z: a.z, kind: b.form ? 'skill' : b.kind, up: b.form ? s.ps.get(b.by)?.T?.up : 1, glow: b.form ? s.ps.get(b.by)?.T?.glow : 0, hue, t: now, trail: dx ? tr.map(([p, q, r]) => [p + dx * f, q, r]) : tr, fake })]);
      const sp = Math.sin(Math.PI * cl(a.u * 0.5)); for (const d of b.fakes || []) if (a.u < 0.97) one(d * sp, true); one(0, false); }
    if (B) { const pose = this.bossPose(t, now); L.push([BOSS_Y + 0.5, () => drawBoss(c, V, { star: G.star, x: B.x, y: BOSS_Y, t: now, face: 0, hp: B.hp / B.max, ...pose })]); }
    for (const o of s.ps.values()) { if (B && o.out) continue; const S = o.team === s.my.team ? 1 : -1, [ox, oy] = o.out ? [6.1 * S * sgn(0), -9.5 * S] : [o.x * f, o.y * f]; L.push([oy, () => this.man(c, V, o, ox, oy, S, now)]); }
    L.sort((a, b) => b[0] - a[0]); let net = false; for (const [y, fn] of L) { if (!net && y < 0) { drawNet(c, V, { star: G.star, t: now }); net = true; } fn(); } if (!net) drawNet(c, V, { star: G.star, t: now });
    for (const k of [0, 1]) if (G.wall[k]) this.wall(c, V, k === s.my.team ? -1 : 1, now);
    s.fx = s.fx.filter((q) => drawFx(c, V, { ...q, x: q.x * f, y: q.y * f, tx: q.tx * f, ty: q.ty * f, t: now }));
    for (const n of s.nums || []) { const u = (now - n.at) / 900; if (u > 1) continue; const [X, Y, k] = V.pt(n.x, BOSS_Y, 3 + u * 2); this.text(c, String(Math.round(n.d * 10)), X, Y, Math.max(15, k * (n.d > 3 ? 1.7 : 1.05)), n.d > 3 ? '#ffe45c' : '#fff', 1 - Math.max(0, u - 0.6) * 2.5); }
  }
  text(c, t, X, Y, px, col, a = 1) { c.save(); c.globalAlpha = Math.max(0, a); c.font = `900 ${px.toFixed(1)}px sans-serif`; c.textAlign = 'center'; c.lineWidth = Math.max(3, px * 0.2); c.lineJoin = 'round'; c.strokeStyle = 'rgba(18,14,36,.92)'; c.strokeText(t, X, Y); c.fillStyle = col; c.fillText(t, X, Y); c.restore(); }
  tag(c, t, x, y, col) { const [X, Y] = this.V.pt(x, y, 0); this.text(c, t, X, Y + 4, 12, col, 0.9); }
  wall(c, V, S, now) { const a = V.pt(-HALF, 10.4 * S, 0), b = V.pt(HALF, 10.4 * S, 0), d = V.pt(HALF, 10.4 * S, 2), e = V.pt(-HALF, 10.4 * S, 2); c.save(); c.globalAlpha = 0.3 + 0.1 * Math.sin(now / 400); c.fillStyle = '#fff3a6'; c.beginPath(); for (const p of [a, b, d, e]) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); c.globalAlpha = 0.9; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); c.restore(); }
  man(c, V, o, x, y, S, now) {
    const s = this.st, w = o.sw && now - o.sw.at < SWING && now >= o.sw.at ? cl((now - o.sw.at) / SWING) : null, sp = Math.hypot(o.vx, o.vy), vx = o.vx * s.f, mood = o.mood && now - o.mood[1] < 1500 && now > o.mood[1] - 2000 ? o.mood[0] : null, up = S > 0 ? 'up' : 'down';
    let lean; let act = w !== null ? o.sw.kind : mood || (sp > 0.9 && !o.out ? 'run' : 'idle'), dir = act === 'run' && Math.abs(vx) > Math.abs(o.vy) * 1.1 ? (vx > 0 ? 'right' : 'left') : up; if (act === 'dive') { const l = o.lean, k = l && now - l[2] < 300 ? Math.sin(cl((now - l[2]) / 300) * 3.14) * 0.5 : 0; if (l) lean = l[0] * s.f < o.x * s.f ? -1 : 1; if (k) { x += (l[0] * s.f - x) * k; y += (l[1] * s.f - y) * k; } }
    this.men.draw(c, V, o, { x, y, z: 0, dir, act, u: w || 0, t: now, hue: this.hueOf(o), lean }); const low = S < 0 && !V.portrait; let [X, Y] = V.pt(x, y, low ? 0 : 3.05); if (low) Y += 17; this.text(c, o.cpu ? 'CPU' : o.name, X, Y, o === s.my ? 13.5 : 12.5, o === s.my ? '#ffe45c' : '#f4f6ff', o.f & 8 ? 0.55 : 1);
    if (o.f & 7) { const [a, b, k] = V.pt(x, y, 0); c.save(); c.globalAlpha = 0.55; c.strokeStyle = o.f & 4 ? '#b678ff' : o.f & 1 ? '#ffcf3d' : '#8ff0b8'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(a, b, k * (o.f & 2 ? REACH + LONG : 0.8), k * (o.f & 2 ? REACH + LONG : 0.8) * V.tilt, 0, 0, 7); c.stroke(); c.restore(); }
  }
  bossPose(t, now) {
    const G = this.st.G, B = G.boss, W = B.wind, map = { hit: 'wind', drop: 'wind', high: 'high', curve: 'curve', split: 'split', big: 'big' };
    if (G.over) return { pose: G.won ? 'down' : 'win', u: cl((now - G.over) / 1800) }; if (B.diz > t) return { pose: 'dizzy', u: 0 };
    if (W && t < W.t1) return { pose: map[W.act], u: cl((t - W.t0) / (W.t1 - W.t0)) }; if (W && t < W.t1 + 350) return { pose: 'hit', u: (t - W.t1) / 350, from: map[W.act] };
    if (B.hurtAt && now - B.hurtAt < 380) return { pose: 'hurt', u: (now - B.hurtAt) / 380 }; return { pose: Math.abs(B.nx - B.x) > 0.15 ? 'move' : 'idle', u: 0 };
  }

  // ───── 音 ─────
  snd(id, v = 1) {
    const A = this.game.audio, T = (f, d, o = {}) => A.tone?.(f, d, { ...o, vol: (o.vol || 0.1) * v }), N = (d, o = {}) => A.noise?.(d, { ...o, vol: (o.vol || 0.2) * v });
    if (id === 'hit') { N(0.06, { vol: 0.32, from: 2600, to: 500 }); T(420, 0.09, { type: 'triangle', vol: 0.2, slide: 250 }); } else if (id === 'just') { N(0.08, { vol: 0.46, from: 4200, to: 600 }); T(620, 0.12, { type: 'square', vol: 0.12, slide: 330 }); T(1560, 0.18, { type: 'triangle', vol: 0.1, delay: 0.02 }); } else if (id === 'weak') T(260, 0.1, { type: 'triangle', vol: 0.16, slide: 170 }); else if (id === 'serve') T(520, 0.08, { type: 'triangle', vol: 0.1 });
    else if (id === 'bounce') T(190, 0.06, { type: 'triangle', vol: 0.12, slide: 120 }); else if (id === 'whiff') N(0.16, { vol: 0.14, type: 'bandpass', from: 1800, to: 500, q: 1 }); else if (id === 'miss') T(300, 0.3, { type: 'triangle', vol: 0.15, slide: 90 }); else if (id === 'throw') { N(0.12, { vol: 0.34, from: 1500, to: 200 }); T(150, 0.16, { type: 'square', vol: 0.12, slide: 80 }); }
    else if (id === 'warn') T(330, 0.12, { type: 'sawtooth', vol: 0.05, slide: 420 }); else if (id === 'warn2') { T(160, 0.9, { type: 'sawtooth', vol: 0.13, slide: 420 }); T(163, 0.9, { type: 'sawtooth', vol: 0.1, slide: 428 }); } else if (id === 'thud') { N(0.12, { vol: 0.4, from: 1200, to: 90 }); T(110, 0.16, { type: 'triangle', vol: 0.24, slide: 60 }); } else if (id === 'boom') { N(0.6, { vol: 0.6, from: 1400, to: 50 }); T(80, 0.42, { type: 'triangle', vol: 0.3, slide: 32 }); }
    else if (id === 'skill') { N(0.35, { vol: 0.3, type: 'bandpass', from: 900, to: 5200, q: 1.5 }); T(420, 0.3, { type: 'sawtooth', vol: 0.09, slide: 1300 }); } else if (id === 'block') { T(1700, 0.12, { type: 'square', vol: 0.08, slide: 2400 }); T(2600, 0.2, { type: 'triangle', vol: 0.09 }); } else if (id === 'point' || id === 'chance') [784, 988, 1319].forEach((f, i) => T(f, 0.16, { type: 'triangle', vol: 0.13, delay: i * 0.07 })); else if (id === 'lost') [440, 349].forEach((f, i) => T(f, 0.2, { type: 'triangle', vol: 0.12, delay: i * 0.12 }));
    else if (id === 'cheer') T(990, 0.09, { type: 'triangle', vol: 0.1, slide: 1320 }); else if (id === 'tick') T(660, 0.13, { type: 'square', vol: 0.09 }); else if (id === 'go') T(1320, 0.4, { type: 'square', vol: 0.1 }); else if (id === 'full') T(1180, 0.2, { type: 'triangle', vol: 0.1, slide: 1760 }); else A.sfx?.(id);
  }
  music() { const s = this.st, id = s.ph === 'race' || s.ph === 'load' ? (s.G.boss ? (s.G.star > 4 ? 'boss6' : 'boss') : BGM[s.G.star - 1]) : s.ph === 'result' ? null : 'c11a_launch'; if (id && id !== this.bgm) { this.bgm = id; this.game.audio.play?.(id); } }
}
export { LIMIT_MS, bound };
