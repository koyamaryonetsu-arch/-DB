// 家族ダンジョンの 4つ目「テニス」の 画面（表 shared/data/tennis.js・計算 shared/tennis-ball.js・サーバー shared/world/tennis.js）
//   ・自分の 動きと 打ち返しは、この 画面で すぐ 計算して すぐ 出す（通信を 待たない）。サーバーの 球が とどいたら 入れかえる（同じ 計算なので、同じ 球）
//   ・球は「いつ・どこから どこへ」だけで きまるので、どの 画面でも 同じ 所に ある。ほかの 人は、とどいた 所から 見つもって なめらかに つなぐ
//   ・自分の 側は いつも 手前（組 1 の 人の 画面は、左右と 前後を さかさまに かく）
//   かく 所: tennis-draw.js（コマの 組み立て）・tennis-snd.js（音）・render/tennis-court.js（コート）・tennis-boss.js（ボス）・tennis-fx.js（球・人・技の 光）・tennis-hud.js（点・ボタン）・tennis-ui.js（えらぶ・結果）
import { BOSS_Y, LONG, CHEERS, DIVE_MS, REACH, LUNGE, TIMING, MASH, SPEED, FIRE_AT, fastOf } from '../shared/data/tennis.js';
import { cl, sgn, ballAt, bounceAt, touchOf, pathAt, airAt, moveOf, dashOf, onIce, shapeAt } from '../shared/tennis-ball.js';
import { shotOf } from '../shared/tennis-shot.js';
import { svSpot, svMove, tossBall } from '../shared/tennis-serve.js';
import { SCENES } from '../shared/data/tennis-boss.js';
import { jobSign } from '../shared/data/job-signs.js';
import { tierFx } from '../shared/data/job-tier.js';
import { makeView } from './render/tennis-court.js';
import { warmBoss, bossNeed } from './render/tennis-boss.js';
import { TennisMen } from './render/tennis-fx.js';
import { TennisHud } from './tennis-hud.js';
import { TennisUi, TEAMS } from './tennis-ui.js';
import { DRAW } from './tennis-draw.js';
import { SND } from './tennis-snd.js';

const SEND_MS = 90, WHIFF = 110, PULL_MS = 130;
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
    this.on = [['keydown', (e) => { if (e.repeat) return; const k = { KeyZ: 'hit', Space: 'hit', Enter: 'hit', KeyX: 'high', KeyC: 'skill', KeyV: 'soft' }[e.code]; if (k) this.push(k); }], ['blur', () => this.hud.off()], ['resize', () => this.fit()]]; for (const [k, f] of this.on) addEventListener(k, f);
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
    const g = this.pad(), was = this.padWas ||= {}; for (const [i, k] of [[0, 'hit'], [1, 'high'], [2, 'skill'], [3, 'soft'], [7, 'skill']]) { const on = !!g?.buttons[i]?.pressed; if (on && !was[i]) { this.padUse = true; this.push(k); } was[i] = on; }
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
    if (!same) this.hud.off(); if (!same) { this.fin = null; this.press = []; this.bossOk = false; this.fit(); } this.ui.show(this); this.music();
  }
  sides() { const s = this.st, G = s.G; for (const o of s.ps.values()) { o.team = G.teams[1].includes(o.i) ? 1 : 0; o.out = !G.on.some((l) => l.includes(o.i)); } s.rest = s.my.out; }
  row(q, n) { const s = this.st, o = s.ps.get(q[0]); if (!o) return; o.f = q[5]; o.combo = q[7]; if (o !== s.my) { o.net = { t: n, x: q[1], y: q[2], vx: q[3], vy: q[4] }; o.g = q[6]; } else if (this.srv() > (s.gHold || 0)) o.g = q[6]; }
  event(e, now) {
    const s = this.st, G = s.G, o = s.ps.get(e[1]), B = G.boss;
    switch (e[0]) {
      case 'S': G.sv = e[1]; for (const q of s.ps.values()) q.mood = null; break; // サーブの 位置に つく
      case 'b': { const b = e[1], by = s.ps.get(b.by), mine = by === s.my; if (e[4] === 'serve') G.sv = null; else if (B && by && b.kind !== 'toss') s.run = (s.run || 0) + 1; if (b.kind === 'toss' && mine) { const hit = G.balls.find((q) => q.tmp && q.prev === 'V'); if (hit) { hit.prev = b.id; break; } } const old = G.balls.find((q) => q.id === e[2] || q.prev === e[2]), t = this.srv(); if (old && !mine) { const a = ballAt(old, t), c = ballAt(b, t); this.slide(b, a, c, old, now); } const tmp = G.balls.some((q) => q.tmp && q.prev === e[2]); G.balls = G.balls.filter((q) => q !== old && q.prev !== e[2]); G.balls.push(b);
        if (b.kind === 'toss') { if (!mine) this.snd('serve'); } else if (by && !(mine && tmp)) { by.sw = { at: performance.now() - Math.min(180, Math.max(0, t - b.t0)), kind: e[5] ? 'dive' : ['high', 'smash', 'serve'].includes(b.kind) ? 'high' : 'swing', back: !!e[6], how: b.kind === 'soft' ? 'soft' : e[4] }; if (e[5]) by.lean = [old ? ballAt(old, b.t0).x : b.from[0], b.from[1], now]; this.hitFx(b, e[3], by); if (b.form) this.skillFx(by, b); } if (b.by === 'B' && e[3] === 'boss') { this.snd(b.kind === 'big' ? 'boom' : 'throw'); } if (b.by === 'W') { this.fx({ k: 'save', x: b.from[0], y: b.from[1], z: 1 }); this.snd('block'); this.say('光の壁が返した！', 'good'); } break; }
      case 'n': { const l = G.balls.filter((q) => q.tmp && q.prev === e[1]); if (l.length) { G.balls = G.balls.filter((q) => !l.includes(q)); for (const q of l) if (q.was) { const t = this.srv(); q.was.miss = 1; this.slide(q.was, ballAt(q, t), ballAt(q.was, t), q, now); G.balls.push(q.was); } } break; }
      case 'x': { const b = G.balls.find((q) => q.id === e[1]); if (e[2]) { s.run = 0; if (b && !B) s.finB = b; } G.balls = G.balls.filter((q) => q.id !== e[1] && q.prev !== e[1]); if (b && e[2]) { const a = ballAt(b, this.srv()); this.fx({ k: 'miss', x: a.x, y: a.y }); this.snd('miss'); } break; }
      case 'p': { const my = e[1] === s.my.team; G.score = e[2]; const b = s.finB, t = this.srv(), hard = b && (b.kind === 'smash' || b.fire || b.form || !e[4]); G.balls = []; if (b) this.fin = { at: now, t, b, x: b.to[0], y: b.to[1], ms: hard ? 760 : 520, z: hard ? 0.2 : 0.1, hard }; this.fx({ k: 'point', x: 0, y: 0, text: '' }); this.say(my ? '得点！' : '失点', my ? 'gold' : 'bad', `${s.ps.get(e[3])?.name && e[3] !== 'W' ? `${s.ps.get(e[3]).name}の球が決まった` : ''}${e[4] > 7 ? `　${e[4]}回のラリー！` : !e[4] && b?.kind === 'serve' ? '　サービスエース！' : ''}`); s.finB = null; this.clap = now + (e[4] > 7 ? 2600 : 1100); if (e[4] > 7) this.snd('clap'); if (e[5]) setTimeout(() => this.st === s && this.say('次の1点で決まり！', 'gold'), 1300); this.snd(my ? 'point' : 'lost'); for (const q of s.ps.values()) q.mood = [q.team === e[1] ? 'joy' : 'sad', now]; break; }
      case 'r': G.on = e[1]; { const out = s.rest; this.sides(); if (out && !s.rest) { const l = G.on[s.my.team], k = l.indexOf(s.me), S = s.f; Object.assign(s.my, { x: (k ? 2.5 : -2.5) * S, y: -8.4 * S, vx: 0, vy: 0 }); this.say('交代！　出番だ', 'gold'); } else if (!out && s.rest) this.say('交代！　応援しよう', 'good'); } break;
      case 'W': if (B) { B.wind = e[1]; if (B.sc?.k !== 'many') this.snd(e[1].act === 'big' ? 'warn2' : 'warn'); } break;
      case 'Q': if (B) { G.sv = null; B.back = 0; B.sc = e[1]; const S = SCENES[e[1].k], seen = this.seen ||= new Set(); if (S) { this.say(S.name, 'scene', seen.has(e[1].k) ? '' : S.line); seen.add(e[1].k); } this.snd('scene'); } break; // 場面が かわる
      case 'K': if (B) B.weak = e[1]; break;
      case 'A': if (B) { B.step = 2; this.say('ボスが本気になった！', 'bad'); this.snd('warn2'); } break;
      case 'd': if (B) { B.hp = e[1]; B.hurtAt = now; const b = G.balls.find((q) => q.id === e[3]), x = b ? b.to[0] : B.x, how = e[4], hard = how === 'big' || how === 'one', trip = how === 'trip'; if (trip) B.trip = 0; G.balls = G.balls.filter((q) => q.id !== e[3]); this.fx({ k: hard || trip ? 'big' : 'boss', x, y: BOSS_Y, z: 2.4, big: !!b?.form || !!how }); this.snd(hard || trip || b?.form ? 'boom' : how ? 'crit' : 'thud'); this.num(e[2], x, now, how); if (hard) this.say(how === 'big' ? '大玉を返した！' : '決まった！', 'gold'); else if (trip) this.say('大きく効いた！', 'gold'); else if (how) this.hud.judge(how === 'weak' ? '弱点に命中！' : '空いた所へ！', 'just'); } break;
      case 'H': if (B) { B.hearts = e[1]; if (e[2] < 0) { this.shake = now; this.fx({ k: 'heart', x: 0, y: -6 }); } else this.say('ハート回復！', 'good'); this.hud.beat = now; } break;
      case 'T': if (B) { if (e[1] > 0) { B.back = 0; B.trip = e[1]; B.tripAt = now; this.say('ボスがくずれた！', 'gold', '次の1球がよく効く'); this.fx({ k: 'chance', x: 0, y: 4 }); this.snd('chance'); } else if (e[1] < 0) { this.say('ドロップを読まれた！', 'bad', '速い球が来る'); this.snd('warn2'); } else { B.back = e[2]; B.trip = 0; } } break;
      case 'D': if (B) { B.diz = e[1]; G.balls = []; B.wind = B.sc = null; if (e[1]) { B.step = 1; G.env = null; } if (e[1]) { this.say('ボスが目を回した！', 'gold', '今のうちに全員で打ちこむ'); this.fx({ k: 'chance', x: 0, y: 4 }); this.snd('chance'); } else this.say('ボスが立ち直った', '', 'ここから速くなる'); } break;
      case 'E': G.env = e[1]; if (!B) this.say({ ice: '床がこおる！', wind: '風が来る！', half: 'コートがせまくなる！' }[e[1].k], ''); this.snd('warn'); break;
      case '$': if (o) { this.fx({ k: 'gold', x: o.x, y: o.y, z: 1.6 }); this.snd('gold'); if (!e[2] && o === s.my) this.hud.judge('ゲージが増えた！', 'just'); else if (e[2]) this.hud.judge('金の球を返した！', 'just'); } break;
      case 'g': if (o) { this.fx({ k: 'save', x: o.x, y: o.y, z: 1 }); if (o === s.my) { this.hud.judge('弱い返しを防いだ！', 'good'); this.snd('block'); } } break;
      case 'w': G.wall[e[1]] = e[2]; break;
      case 'c': if (o) { this.hud.stamp(o, CHEERS[e[2]]); this.snd('cheer', 0.5); } break;
      case 'O': G.over = now; G.won = e[1]; if (B && e[1]) this.fin = { at: now, t: 0, b: null, x: B.x * s.f, y: BOSS_Y, z: 0.32, ms: 1500, hard: 1 }; else if (this.fin && !B) Object.assign(this.fin, { at: now, ms: 1500, z: 0.3, hard: 1 }); if (B) { this.say(e[1] ? '勝利！' : 'ハートがなくなった…', e[1] ? 'gold' : 'bad'); G.balls = []; } else this.say(`${TEAMS[e[1]][0]}の勝ち！`, 'gold'); this.fx({ k: B && !e[1] ? 'lose' : 'win', x: 0, y: 0, text: '' }); this.game.audio.play?.(B && !e[1] ? 'lose' : 'victory'); this.bgm = ''; for (const q of s.ps.values()) q.mood = [B ? (e[1] ? 'joy' : 'sad') : q.team === e[1] ? 'joy' : 'sad', now + 2000]; break;
      default:
    }
  }
  fx(f) { const l = this.st.fx; l.push({ hue: 'gold', z: 0, ...f, t0: performance.now() }); if (l.length > 40) l.shift(); }
  num(d, x, now, how) { (this.st.nums ||= []).push({ d, x, at: now, how }); if (this.st.nums.length > 12) this.st.nums.shift(); }
  say(t, c = '', sub = '') { this.hud.say(t, c, sub); }
  hitFx(b, q, o) { if (b.kind === 'smash') { this.fx({ k: 'smash', x: b.from[0], y: b.from[1], z: b.from[2], hue: o?.form?.hue || 'gold' }); this.snd('smash'); this.shake = performance.now(); return; } this.fx({ k: q === 'just' ? 'just' : q === 'weak' ? 'weak' : 'hit', x: b.from[0], y: b.from[1], z: b.from[2] || 1, hue: o?.form?.hue || 'gold' }); this.snd(q === 'just' ? 'just' : q === 'weak' ? 'weak' : 'hit'); }
  skillFx(o, b) { this.fx({ ...o.form, up: o.T?.up, glow: o.T?.glow, k: 'skill', x: b.from[0], y: b.from[1], z: 1, tx: b.to[0], ty: b.to[1] }); this.snd('skill'); this.hud.skill(o.form, o === this.st.my ? '' : o.name, o.T?.glow); }

  // ───── 1コマの 計算 ─────
  tick(dt, now) {
    const s = this.st, G = s.G; this.off += cl(this.want - this.off, -dt * 0.05, dt * 0.05); const t = this.srv();
    if (s.ph === 'load' && !s.loaded && this.artOk()) { s.loaded = true; this.ev(['L']); }
    if (s.ph === 'race' && G) {
      s.count = t < G.t0 ? Math.ceil((G.t0 - t) / 1000) : 0; const d = this.read(), P = this.press; this.press = [];
      if (G.sv && t > G.sv.auto + 3000) G.sv = null; // サーブの 番は、サーバーが 自動で 打つ 時こくを すぎたら かならず 外す（知らせを 受けそこねても 動けなく ならない）
      const sh = s.sh = shapeAt(G.env, t); if (!s.rest && G.sv && svSpot(G, s.me)) { const q = svSpot(G, s.me), r = s.my; if (t >= G.sv.at && !this.toss()) moveOf(r, { x: d.x * s.f, y: d.y * s.f }, Math.min(0.05, dt / 1000), { team: r.team, k: 0.5 }); svMove(r, q, t, G.sv.at, dt / 1000); } else if (!s.rest) { const n = Math.max(1, Math.ceil(dt / 17)), w = { x: d.x * s.f, y: d.y * s.f }, busy = now - (s.swAt || 0) < 150, r = s.my, dash = dashOf(r, w, G.balls); for (let k = 0; k < n; k++) moveOf(s.my, G.over ? { x: 0, y: 0 } : w, dt / 1000 / n, { team: s.my.team, fast: s.my.f & 1, slow: s.my.f & 4, ice: onIce(sh.ice, s.my.x, s.my.y), wind: sh.wind, half: sh.half, k: now < (r.down || 0) ? 0 : busy ? 0.45 : dash }); }
      if (s.rest) { const k = P.length ? { hit: 0, high: 1, skill: 2, soft: 3 }[P[0]] : -1; if (k >= 0) this.cheer(k); } else if (!G.over && t >= G.t0) for (const k of P) this.swing(k, d, t, now); this.meet(d, t, now); this.suck(dt);
      this.others(t, dt / 1000); for (const b of G.balls) if (!b.fly && b.kind !== 'toss' && !b.bo && t > bounceAt(b)) { b.bo = 1; const a = ballAt(b, bounceAt(b)); this.fx({ k: 'bounce', x: a.x, y: a.y }); this.snd('bounce', this.mineOf(b) ? 1 : 0.45); }
      if (G.boss) { const B = G.boss; B.x += (B.nx - B.x) * Math.min(1, dt / 90); }
      G.balls = G.balls.filter((b) => t < b.t1 + 2500);
    }
    this.send();
  }
  cheer(k) { const n = performance.now(); if (n - (this.cheerAt || 0) < 250) return; this.cheerAt = n; this.ev(['c', k]); this.send(true); }
  // 前に いる 人が、はずむ 前に とれる 所（走って 間に合う 球だけ）
  airFor(b, o) { const a = airAt(b, o.y); return a && a.how !== 'low' && Math.abs(a.x - o.x) < REACH + Math.max(0.1, (a.t1 - Math.max(b.t0 + 380, this.srv())) / 1000) * SPEED * 0.75 ? a : null; }
  toss() { return this.st.G.balls.find((b) => b.kind === 'toss' && b.by === this.st.me); }
  // 自分が 打つ 番の 球か（ボス戦は 名前つき。対戦は 近い 方）
  mineOf(b) { const s = this.st, G = s.G; if (s.rest || b.fly || b.side !== s.my.team) return false; if (b.for !== undefined) return b.for === s.me; if (G.on[b.side].length > 1) { const w = (o) => !!o && !!this.airFor(b, o), a = w(s.my), l = G.on[b.side].filter((i) => i !== s.me && w(s.ps.get(i))); if (a !== l.length > 0) return a; } const d = (o) => Math.hypot(b.to[0] - o.x, b.to[1] - o.y); return G.on[b.side].every((i) => i === s.me || !s.ps.get(i) || d(s.my) <= d(s.ps.get(i))); }
  swing(kind, d, t, now) {
    const s = this.st, G = s.G, r = s.my; if (now - Math.max(s.swAt || 0, s.prAt || 0) < 230 || now < (s.stun || 0) || now < (r.down || 0)) return;
    if (G.sv) { const b = this.toss(); if (G.sv.i !== s.me || t < (b ? b.t0 + 200 : G.sv.at)) return; if (!b) { this.ev(['V', Math.round(t)]); this.send(true); G.balls.push(tossBall('V', r, t)); this.snd('serve'); return; } kind = 'hit'; }
    if (kind === 'skill' && r.g < 0.99) { this.snd('cancel'); return; }
    // 先に おした: 引いて 待つ（meet が、球が いちばん 近くに 来た 時に ふる）。もう 来て いれば、すぐ
    s.prAt = now; const run = (T) => (Math.max(0, T - t) / 1000) * SPEED * 1.3, ok = (b) => { const g = pathAt(b, r.x, r.y), c = touchOf(b, t, r.x, r.y, this.how(kind, t)); return c ? c.t1 : t > g.t - TIMING.early && t < g.t + 60 && g.d < REACH + LUNGE + run(g.t) ? g.t : 0; }, P = s.pend;
    const l = G.balls.filter((b) => !b.fly && !b.tmp && !b.miss && b.side === r.team && (!b.only || b.for === s.me) && b.id !== P?.id).map((b) => [b, b.kind === 'toss' ? (touchOf(b, t, r.x, r.y) ? b.t1 : 0) : ok(b)]).filter((q) => q[1]).sort((a, b) => (this.mineOf(b[0]) ? 1 : 0) - (this.mineOf(a[0]) ? 1 : 0) || Math.abs(a[1] - t) - Math.abs(b[1] - t)), c = l[0];
    // 待って いる 間に もう 1回 おした: ほかの 自分の 球も 来て いたら、先に 当たる 方から 順に ふる（s.next … その つぎ）。なければ、むだな おし直し（強さは はじめに おした 時こくの まま）
    if (P) {
      const b = G.balls.find((q) => q.id === P.id); if (c && c[0].kind !== 'toss' && this.mineOf(c[0])) { const q = { id: c[0].id, kind, d, tp: t, T: c[1], far: 99 }; if (!b || c[1] < pathAt(b, r.x, r.y).t) { s.next = b ? P : null; s.pend = q; } else s.next = q; return; }
      this.waste(now); if (kind !== 'hit') P.kind = kind; return;
    }
    if (!c) { this.whiff(kind, now); return; } if (c[0].kind === 'toss') { this.strike(c[0], touchOf(c[0], t, r.x, r.y), kind, d, t, t, now); return; } s.pend = { id: c[0].id, kind, d, tp: t, T: c[1], far: 99 }; this.meet(d, t, now);
  }
  // 球が 入れかわる 時（味方と 同じ 球を 打った・ほかの 人の 返し）: 今 見えて いる 所から、なめらかに つなぐ。はなれて いる ほど ゆっくり。自分たちへ 来る 球は 短く（打つ 時に、見える 所と 本当の 所が ずれない）
  slide(b, a, c, old, now) { const o = this.offOf(old, now); b.off = [a.x + o[0] - c.x, a.y + o[1] - c.y, a.z + o[2] - c.z]; b.offAt = now; b.offMs = b.side === this.st.my.team && !b.fly && !b.miss ? cl((b.t1 - this.srv()) * 0.4, 60, 170) : cl(70 * Math.hypot(b.off[0], b.off[1]), 170, 420); }
  offOf(b, now) { if (!b.off) return [0, 0, 0]; const k = 1 - cl((now - b.offAt) / (b.offMs || 170)), q = k * k * (3 - 2 * k); return b.off.map((v) => v * q); }
  // 連打: むだに おした 数（空振り・同じ球への おし直し）。多いと、つぎの 1球は 弱い 球に
  waste(now) { const l = this.st.wasted = (this.st.wasted || []).filter((a) => now - a < MASH.ms); l.push(now); }
  get mash() { const n = performance.now(); return (this.st.wasted || []).filter((a) => n - a < MASH.ms).length; }
  how(kind, tp) { const r = this.st.my; return { mash: this.mash, long: r.f & 2 ? LONG : 0, combo: r.combo, skill: kind === 'skill', tp }; }
  whiff(kind, now) { const s = this.st, r = s.my; this.waste(now); r.sw = { at: now - 60, kind: kind === 'high' ? 'high' : 'swing', back: r.sw?.back, how: kind === 'soft' ? 'soft' : '' }; s.stun = now + WHIFF; this.fx({ k: 'whiff', x: r.x, y: r.y, z: 1 }); this.snd('whiff'); }
  // 引いて 待って いる 間（毎コマ）: いちばん 近くに 来たら ふる。まだ 走って 近づいて いる 時は 少し 待つ。とどかなかったら 空振り
  meet(d, t, now) {
    const s = this.st, P = s.pend, r = s.my; if (!P) return; const b = s.G.balls.find((q) => q.id === P.id && !q.tmp && !q.miss && !q.fly); if (!b || s.G.sv || s.rest || now < (r.down || 0)) { s.pend = b || s.G.sv || s.rest ? null : s.next; s.next = null; return; }
    const C = touchOf(b, t, r.x, r.y, this.how(P.kind, P.tp)), g = pathAt(b, r.x, r.y), near = g.d < P.far - 0.004; P.far = g.d; { const q = (g.x - r.x) * sgn(r.team); P.back = C ? C.back : P.back === undefined ? q < -0.2 : P.back ? q < 0.5 : q < -0.5; } r.sw = { at: now - 90, kind: P.kind === 'high' ? 'high' : 'swing', back: P.back, how: P.kind === 'soft' ? 'soft' : C?.how };
    if (C ? t < C.t1 - 8 || (C.far && near && t < C.t1 + 130) : t < g.t + 130) return; if (now - (s.swAt || 0) < 215) return; s.pend = s.next || null; s.next = null; if (!C) { this.whiff(P.kind, now); return; } this.strike(b, C, P.kind, Math.hypot(d.x, d.y) > 0.25 ? d : P.d, t, P.tp, now);
  }
  strike(b, C, kind, d, t, tp, now) {
    const s = this.st, G = s.G, r = s.my, f2 = (v) => Math.round(v * 100) / 100, T = Math.round(t), X = f2(r.x), Y = f2(r.y), sv = C.how === 'serve', TP = Math.round(tp); if (!sv) C = touchOf(b, T, X, Y, this.how(kind, TP)) || C;
    const q = C.q === 'weak' && r.f & 16 ? 'good' : C.q, ax = Math.abs(d.x) < 0.25 ? 0 : d.x, ay = Math.abs(d.y) < 0.4 ? 0 : d.y, h = { i: s.me, team: r.team, x: C.at?.[0] ?? X, y: C.at?.[1] ?? Y, z: C.z, how: C.how, t: T, kind, back: C.back, ax: f2(ax), ay: f2(ay), q, form: r.form.form, up: r.T.up };
    s.swAt = now; r.sw = { at: now - 60, kind: kind === 'high' || sv ? 'high' : 'swing', back: !!C.back, how: kind === 'soft' ? 'soft' : C.how }; if (C.to) s.pull = [C.to[0] - X, C.to[1] - Y, PULL_MS]; if (C.far) { r.sw.kind = 'dive'; r.down = now + DIVE_MS; r.lean = [C.at[0], C.at[1], now]; }
    this.ev(['h', b.id, T, kind, h.ax, h.ay, X, Y, TP, C.how === 'serve' ? 0 : this.mash]); this.send(true); G.balls = G.balls.filter((x) => x !== b); G.sv = null; if (C.how === 'smash' && q !== 'weak' && kind !== 'soft') r.sw.kind = 'high';
    const nb = b.big ? { ...b, big: 0, id: `t${b.id}`, from: [h.x, h.y, 1.2], to: [G.boss.x * 0.6, 2], t0: T, t1: T + 1100, h: 2.6, fly: 1, for: undefined } : shotOf(h, { id: `t${b.id}`, boss: !!G.boss, bx: G.boss?.x, wk: G.boss?.weak?.k ?? null, fast: fastOf(G), n: G.boss ? 0 : (b.n ?? 0) + 1, fire: !!G.boss && (s.run || 0) + 1 >= FIRE_AT.boss, wind: shapeAt(G.env, T).wind });
    { const o = ballAt(b, t), n = ballAt(nb, t); nb.off = [o.x - n.x, o.y - n.y, o.z - n.z]; nb.offAt = now; } G.balls.push({ ...nb, tmp: 1, prev: b.id, was: b }); this.hitFx(nb, q, r); if (kind === 'skill') { this.skillFx(r, nb); r.g = r.T.keep; s.gHold = t + 700; }
    this.hud.judge(nb.kind === 'smash' ? 'スマッシュ！' : nb.kind === 'soft' ? (q === 'just' ? 'ナイスドロップ！' : q === 'weak' ? '浮いた…' : 'ドロップ') : q !== 'weak' && C.how === 'volley' && !b.big ? (q === 'just' ? 'ナイスボレー！' : 'ボレー') : q === 'just' ? (C.back && kind === 'hit' ? 'バックハンド！' : 'ちょうど！') : q === 'weak' ? (this.mash >= MASH.n ? '押しすぎ…' : b.heavy ? '重い球…' : C.far ? '飛びついた！' : tp < C.t1 ? '早い' : 'おそい') : '', q);
  }
  suck(dt) { const s = this.st, P = s.pull, r = s.my; if (!P) return; const k = Math.min(1, dt / P[2]); r.x += P[0] * k; r.y += P[1] * k; P[0] -= P[0] * k; P[1] -= P[1] * k; P[2] -= dt; if (P[2] <= 0) s.pull = null; } // ふった 時、球の 方へ なめらかに 吸いつく
  others(t, dt) { const s = this.st; for (const o of s.ps.values()) { if (o === s.my || !o.net) continue; const n = o.net, a = cl((t - n.t) / 1000, 0, 0.35), ex = n.x + n.vx * a, ey = n.y + n.vy * a, k = Math.min(1, dt * 10); if (Math.hypot(ex - o.x, ey - o.y) > 5) { o.x = ex; o.y = ey; } const px = o.x, py = o.y; o.x += (ex - o.x) * k; o.y += (ey - o.y) * k; if (dt > 0) { o.vx = (o.x - px) / dt; o.vy = (o.y - py) / dt; } } if (s.rest) { const f = s.f; s.my.x = 6.1 * f; s.my.y = -9.5 * f; s.my.vx = s.my.vy = 0; } }
}
Object.assign(TennisGame.prototype, DRAW, SND);
