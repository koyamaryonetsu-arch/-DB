// 家族ダンジョンの 3つ目「レース」の 画面（表 shared/data/race*.js・計算 shared/race-phys.js・サーバー shared/world/race.js）
//   ・自分の 走りは、この 画面で すぐ 計算して すぐ 出す（通信を 待たない）。アクセルは 自動、ハンドルと ブレーキと 技だけ
//   ・ほかの 人・相手役・ボスは、とどいた 所から 今の 所を 見つもって、なめらかに つなぐ
//   ・技と ボスの 技は「いつ・どこから」だけで きまるので、どの 画面でも 同じ 所に ある。自分に 当たったかは、この 画面が 決める
//   かく 所: render/race-2d.js（道）・race-view.js（人・光・技）・race-boss.js（ボス）・race-hud.js（文字と ボタン）・race-ui.js（えらぶ・結果）
import { SEG, COURSES } from '../shared/data/race.js';
import { statOf } from '../shared/data/race-rides.js';
import { entsOf, entHits, selfSkill, HOLD_S, BOSS_BACK } from '../shared/data/race-skills.js';
import { BOSSES, MISSIONS, needOf, LEE, LEE_UP, FILL, HELP, aidR, aided, SPIRIT_S, tailHits } from '../shared/data/race-boss.js';
import { buildTrack, newRacer, stepRacer, hitRacer, slowRacer, bumpRacer, inLee, drive, cl } from '../shared/race-phys.js';
import { jobSign } from '../shared/data/job-signs.js';
import { tierFx } from '../shared/data/job-tier.js';
import { RaceView } from './render/race-view.js';
import { RaceHud } from './render/race-hud.js';
import { RaceUi } from './race-ui.js';

const SEND_MS = 80, H = 1 / 60;
const BGM = ['c10r_run', 'battle3', 'battle4', 'c11a_launch', 'battle_strong'];
export class RaceGame {
  constructor(game) { this.game = game; this.st = null; this.el = null; }
  get here() { return String(this.game.field?.mapId || '').startsWith('famdun_race'); }
  get live() { const p = this.el && this.st?.ph; return p === 'race' || p === 'load'; } // 走って いる 間は、さそいの 窓を 待たせる（party-invite.js・fd-invite.js）
  // 毎コマ（game.js の frame から）。true … この 画面を 出して いる
  frame(dt) {
    if (!this.here) { if (this.el) this.close(); return false; }
    if (!this.el) this.open();
    const now = performance.now(), d = Math.min(1200, now - (this.prevAt || now - dt)); this.prevAt = now; // 本当に たった 時間（コマの 少ない 機械でも、おそく ならない）
    if (!this.st) { if (now - (this.askAt || 0) > 900) { this.askAt = now; this.game.net.send({ t: 'rc', e: [['in']] }); } return true; }
    this.tick(d, now); this.view.pace(now, this.st.ph === 'race'); this.view.draw(this, d, now); this.hud.update(this, now); this.ui.update(this, now);
    // 絵が そろった 後は、走って いる 間 ほかの むきなどの さきがきを しない（コマを 使って しまい、カクカクする）
    if (this.st.ph !== 'race' || !this.drawn) { this.game.field.heroes.tick(); this.drawn = this.st.ph === 'race' && this.view.ready([...this.st.ps.values()].filter((o) => o === this.st.my || o.net), this.st.boss); }
    return true;
  }
  open() {
    const el = this.el = document.createElement('div'); el.id = 'race'; el.innerHTML = '<canvas></canvas>';
    document.getElementById('hud').before(el); document.body.classList.add('race-on');
    this.view = new RaceView(el.querySelector('canvas'), this.game.field); this.hud = new RaceHud(el, this); this.ui = new RaceUi(el, this); this.view.fit(); // 大きさは、CSSが 入ってから
    this.keys = new Set(); this.skillQ = false; this.prevAt = 0;
    this.on = [['keydown', (e) => this.keys.add(e.code)], ['keyup', (e) => this.keys.delete(e.code)], ['blur', () => { this.keys.clear(); this.hud.off(); }], ['resize', () => this.view.fit()]];
    for (const [k, f] of this.on) addEventListener(k, f);
    this.oldHot = this.game.input.hot; this.game.input.hot = (a) => this.key(a); this.game.input.hotDirs = () => !!this.ui?.navs(); this.askAt = performance.now();
  }
  close() {
    for (const [k, f] of this.on || []) removeEventListener(k, f);
    if (this.game.fdKit?.w?.race) this.game.fdKit.close();
    this.game.input.hot = this.oldHot || null; this.game.input.hotDirs = null; this.view.close(); this.hud.close(); this.ui.close(); this.el.remove(); this.el = this.st = null;
    document.body.classList.remove('race-on'); this.game.bgmTimer = 0; this.game.field.resize?.();
  }

  // ───── そうさ ─────
  key(a) {
    if (this.game.input.stack.length) return false;
    if (this.ui.key(a)) return true;
    if (a === 'a') this.skillQ = true; else if (a === 'menu' || a === 'start') this.ui.ask();
    return true;
  }
  pad() { return navigator.getGamepads ? [...navigator.getGamepads()].find((p) => p?.connected) : null; }
  read() {
    if (!this.ui.askBox.hidden) { const h = this.hud.on; this.skillQ = false; return { x: (h.R ? 1 : 0) - (h.L ? 1 : 0), brake: !!h.B, skill: !!h.S }; } // 「帰る？」を えらんで いる 間、キーと コントローラーでは 曲がらない
    const k = this.keys, d = this.game.input.dir?.x || 0, h = this.hud.on, g = this.pad(), b = (i) => !!g?.buttons[i]?.pressed; if (g && (g.buttons.some((q) => q?.pressed) || Math.abs(g.axes[0]) > 0.4)) this.padUse = true; // 画面の ボタンを しまう（さわると また 出る）
    const x = cl((k.has('ArrowRight') || k.has('KeyD') || h.R || b(15) ? 1 : 0) - (k.has('ArrowLeft') || k.has('KeyA') || h.L || b(14) ? 1 : 0) || (Math.abs(d) > 0.25 ? cl(d * 1.2, -1, 1) : 0), -1, 1);
    const i = { x, brake: k.has('KeyX') || k.has('ArrowDown') || k.has('KeyS') || k.has('ShiftLeft') || h.B || b(1) || b(6), skill: this.skillQ || h.S || k.has('KeyZ') || k.has('Space') || k.has('Enter') || b(0) || b(7) };
    this.skillQ = false; return i;
  }

  // ───── 通信 ─────
  srv() { return performance.now() + (this.off || 0); }
  ev(e) { this.st?.evs.push(e); }
  send(force = false) {
    const s = this.st, now = performance.now(); if (!s || (!force && now - s.sentAt < SEND_MS)) return;
    const live = s.ph === 'race' && s.r && this.srv() > s.t0 - 500 && !s.done, ping = now > s.pingAt; if (!live && !s.evs.length && !ping && now - s.sentAt < 1000) return;
    s.sentAt = now; const m = { t: 'rc', n: Math.round(this.srv()), no: s.no }, f = (v) => Math.round(v * 100) / 100, r = s.r;
    if (live) m.p = [f(r.s), f(r.x), f(r.y), f(r.v), f(r.vx), (r.slide ? (r.side > 0 ? 1 : 2) : 0) | (r.boost ? 4 : 0) | (r.spin ? 8 : 0) | (r.gone ? 16 : 0) | (r.safe ? 32 : 0) | (r.ram ? 64 : 0) | (r.guard ? 128 : 0) | (r.slow ? 256 : 0) | (r.cheer ? 512 : 0) | (r.ward ? 1024 : 0) | (r.tow > 0.4 ? 2048 : 0), f(r.gauge)];
    if (s.evs.length) { m.e = s.evs; s.evs = []; }
    if (ping) { s.pingAt = now + (this.pings++ < 6 ? 220 : 3000); m.k = 'ping'; m.c = Math.round(now); }
    this.game.net.send(m);
  }
  onMsg(m) {
    if (!this.here) return; if (!this.el) this.open();
    const now = performance.now(), s = this.st;
    if (m.k === 'in') { this.begin(m, now); return; }
    if (!s) return;
    if (m.k === 'pong') { const rtt = now - m.c, l = this.rtts ||= []; l.push([rtt, m.n + rtt / 2 - now]); if (l.length > 10) l.shift(); this.want = l.slice().sort((a, b) => a[0] - b[0])[0][1]; if (l.length < 4 || Math.abs(this.want - this.off) > 400) this.off = this.want; return; }
    if (m.k !== 's' || m.no !== s.no || s.ph !== 'race') return;
    for (const q of m.p) this.row(q, m.n);
    if (m.b) this.bossRow(m.b, m.n);
    for (const e of m.e || []) this.event(e, now);
  }
  begin(m, now) {
    const old = this.st, same = old && old.seq === m.seq;
    if (this.off === undefined) { this.off = this.want = m.n - now; this.pings = 0; }
    this.drawn = false;
    const s = this.st = { ...m, ps: same ? old.ps : new Map(), evs: same ? old.evs : [], sentAt: same ? old.sentAt : 0, pingAt: same ? old.pingAt : 0, uses: old?.uses || 0, r: same ? old.r : null, done: same ? old.done : 0, T: same ? old.T : null, boss: same ? old.boss : null, fx: same ? old.fx : [], loaded: same ? old.loaded : false, untilAt: m.until ? now + m.until : 0 };
    for (const w of m.who) { const o = s.ps.get(w.i) || { i: w.i, s: 0, x: 0, y: 0, v: 0, vx: 0, f: 0, st: statOf(w.ride) }; Object.assign(o, w, { st: statOf(w.ride), form: jobSign(w.job), T: tierFx(w.cpu ? '' : w.job) }); s.ps.set(w.i, o); }
    for (const i of [...s.ps.keys()]) if (!m.who.some((w) => w.i === i)) s.ps.delete(i);
    s.my = s.ps.get(m.me);
    if ((s.ph === 'load' || s.ph === 'race') && m.p) {
      const [star, flip] = m.plan[m.no]; if (!s.T) { s.T = buildTrack(COURSES[star - 1], flip); this.view.track(s.T); }
      s.star = star; const mine = m.p.find((q) => q[0] === m.me);
      if (mine && (!s.r || m.take)) { s.r = newRacer({ st: s.my.st, s: mine[1], x: mine[2], v: mine[4], gauge: m.g || 0, safe: s.ph === 'race' && now + this.off > m.t0 ? 1 : 0 }); s.done = mine[8]; if (s.r.v > 5) this.view.cut = true; }
      for (const q of m.p) this.row(q, m.n, true);
      if (m.b) { s.boss ||= { ...BOSSES[star - 1], r: {}, x: 0 }; this.bossRow(m.b, m.n, true); }
      s.ents = (m.ents || []).map((e) => ({ ...e }));
    }
    if (same && s.boss && !s.vd && s.opt.ace !== old.opt.ace) this.say(s.opt.ace === s.me ? 'エースを引きついだ！' : '新しいエース', 'gold', s.ps.get(s.opt.ace)?.name);
    if (!same && s.ph !== 'race') { this.hud.off(); }
    this.ui.show(this); this.music();
  }
  // [番, s, x, y, v, vx, しるし, その 時こく - n, ゴール]
  row(q, n, snap = false) {
    const o = this.st.ps.get(q[0]); if (!o) return;
    o.done = q[8]; if (o === this.st.my) return;
    o.net = { t: n + q[7], s: q[1], x: q[2], y: q[3], v: q[4], vx: q[5] }; o.f = q[6];
    if (snap || o.s === 0) Object.assign(o, { s: q[1], x: q[2], y: q[3], v: q[4] });
  }
  bossRow(q, n, snap = false) { const b = this.st.boss, now = performance.now(); if (!b) return; b.net = { t: n, s: q[0], x: q[1], y: 0, v: q[2], vx: q[3] }; b.hurt = q[4] ? now + q[4] : 0; b.angry = q[5] ? now + q[5] : 0; b.hits = q[6]; b.over = q[7]; b.down = q[7] > 1; if (snap) Object.assign(b, { s: q[0], x: q[1], v: q[2], y: 0 }); }
  event(e, now) {
    const s = this.st, o = s.ps.get(e[1]), mine = o === s.my;
    switch (e[0]) {
      case 's': if (mine) s.ents = s.ents.filter((q) => !q.tmp); s.ents.push(...e[4].map((q) => ({ ...q }))); if (!mine) { this.fx('skill', o); this.snd('skill', 0.4); } this.aid(o, e[6] || [], now); if (s.boss && (e[5] === 'cheer' || e[5] === 'heal') && s.r && !mine) { s.r.cheer = 5; if (e[5] === 'heal') s.r.spin = s.r.slow = 0; } break;
      case 'h': { const q = s.ents.find((t) => t.id === e[2]); if (q && ['bolt', 'trap', 'hold'].includes(q.k)) q.dead = true; if (!mine) { this.fx(e[3] === 'block' ? 'block' : 'hit', o); const id = String(e[2]), by = id[0] === 'r' && id !== 'rock' ? Number(id.slice(1)) : id[0] === 'B' ? -1 : Number(id.split('_')[0]); if (o && s.r && by === s.my.i) { this.struck(o, e[3] === 'block' ? 'はね返された…' : e[3] === 'slow' ? '足止め成功！' : '命中！', now, e[3] === 'block' ? 'bad' : 'good'); this.snd('hit', 0.8); } } break; }
      case 'A': s.ents.push(...e[3].map((q) => ({ ...q }))); if (s.boss) { s.boss.wind = { act: e[1], t: e[2] }; this.snd('warn'); } break;
      case 'b': if (s.boss) { s.boss.hitAt = now; this.snd('boom'); if (o) this.say(e[3] ? (e[1] === s.me || s.done ? '最後はほかの人が当てる' : 'あなたが当てる番') : '効いた！', 'good', e[3] ? 'あと1回！' : `${o.name}の「${o.form.name}」が`); this.view.shake = 8; } break;
      case 'F': if (o && !mine) { o.done = e[2]; if (!s.boss) this.say('ゴール', '', `${o.name}が`); } break;
      case 'V': s.vd = e[1]; if (s.vd.win) { const M = s.opt.mission; this.say(M === 'stop' ? 'ボスを止めた！' : 'ボスを抜いた！', 'gold', M === 'all' ? (s.vd.of > 1 ? `${s.vd.of}人全員で` : '') : M === 'ace' ? `${s.ps.get(s.opt.ace)?.name || ''}が` : ''); if (M === 'stop') { s.ents = s.ents.filter((q) => q.by !== 'B'); this.snd('boom'); this.view.shake = 12; } this.game.audio.play?.('victory'); } else this.say(s.vd.why === 'out' ? '止められなかった…' : '逃げ切られた…', 'bad'); break;
      default:
    }
  }
  // 家族の 技の 風に のった 人（l … 番）: 自分なら、ここで 加速する
  aid(o, l, now) {
    const s = this.st; for (const i of l) { const q = s.ps.get(i); if (q) this.fx('aid', q, now); } if (l.length && o) this.fx('aid', o, now);
    if (s.r && !s.done && l.includes(s.me)) { aided(s.r); s.aid = { name: o?.name || '', until: now + 1600 }; this.snd('dash', 0.5); }
  }
  fx(k, o, t = performance.now()) { this.st.fx.push({ k, o, t }); if (this.st.fx.length > 40) this.st.fx.shift(); }
  say(t, c = '', sub = '') { this.hud.say(t, c, sub); }

  // ───── 1コマの 計算 ─────
  tick(dt, now) {
    const s = this.st; this.off += cl(this.want - this.off, -dt * 0.05, dt * 0.05); const t = this.srv();
    if (s.ph === 'load' && !s.loaded && this.view.ready(s.ps.values(), s.boss)) { s.loaded = true; this.ev(['L']); }
    if (s.ph === 'race' && s.r) {
      s.inp = s.done || t < s.t0 ? { x: 0 } : this.read();
      if (t < s.t0) s.count = Math.ceil((s.t0 - t) / 1000); else { if (s.count) { s.count = 0; this.snd('go'); this.say('出発！', 'gold'); } this.acc = Math.min(1.25, (this.acc || 0) + dt / 1000); let n = 0; while (this.acc >= H) { this.acc -= H; this.sub(t - this.acc * 1000, now); if (++n === 4 && this.acc >= H) { n = 0; this.near(t - this.acc * 1000, now, 4 * H); } } this.near(t, now, Math.min(dt / 1000, 4 * H)); }
      this.others(t, dt / 1000);
    } else if (s.ph === 'race' && s.T) { s.count = t < s.t0 ? Math.ceil((s.t0 - t) / 1000) : 0; this.others(t, dt / 1000); }
    if (s.ph === 'race' && s.T) {
      s.ents = s.ents.filter((e) => !e.dead && e.t1 > t - 300); s.fx = s.fx.filter((f) => now - f.t < 1100);
    }
    this.send();
  }
  // カメラが 見る 人: 自分。とちゅうから 来て まだ 走って いない 人は、家族の 走りを 見る
  eye() {
    const s = this.st; if (s.r) return s.r; const l = [...s.ps.values()].filter((o) => o.net && o !== s.my); let w = s.watch; if (!w || w.cpu || w.done || !l.includes(w)) w = s.watch = l.find((o) => !o.cpu && !o.done) || (l.includes(w) && !w.done && w) || l.find((o) => !o.done) || l[0];
    const e = s.eyeR ||= newRacer(); if (w) Object.assign(e, { s: w.s, x: w.x, y: w.y, v: w.v, slide: w.f & 3 ? 1 : 0, side: w.f & 1 ? 1 : -1, boost: w.f & 4 ? 0.3 : 0 }); return e;
  }
  // 自分の 走り（1/60秒ずつ）
  sub(t, now) {
    const s = this.st, r = s.r, T = s.T;
    if (s.done) { const i = drive(T, r, 0.7); r.pace = 0.62; stepRacer(T, r, i, H); r.s = Math.min(r.s, T.len + 480); return; }
    let lead = r.s, tow = 0; for (const o of s.ps.values()) if (o !== s.my) { lead = Math.max(lead, o.s); if (o.s - r.s > 4 && o.s - r.s < 20 && Math.abs(o.x - r.x) < 1.8) tow = 1; }
    if (s.boss) { lead = r.s; tow = [...s.ps.values()].some((o) => o !== s.my && o.net && !(o.f & 16) && inLee(r, o, ...LEE)) ? LEE_UP : !s.boss.over && inLee(r, s.boss, 6, 26, s.boss.bw * T.w) ? 1 : 0; } // ボスを抜く: 風よけは 家族の 後ろと、ボスの 後ろ
    for (const e of stepRacer(T, r, s.inp, H, { tail: cl((lead - r.s - 40) / 160), tow, fill: s.boss ? FILL : 1 })) this.mine(e, now, e === 'hit' ? '岩に' : '');
    if (s.inp.skill && (r.gauge >= 1 || this.down(r)) && !r.spin && !r.gone) this.skill(t);
    if (r.s >= T.len) { s.done = Math.max(1, Math.round(t - s.t0)); s.my.done = s.done; this.ev(['F', s.done]); this.send(true); this.snd('goal'); this.say('ゴール！', 'gold'); }
  }
  name(i) { return i === 'B' ? this.bossName() : this.st.ps.get(Number(i))?.name || ''; }
  // だれの 何の 技か（id … '番_何回目_…'。ボスは 'B…'・突進は 'r番'）
  from(id) { const t = String(id); if (t[0] === 'B') return this.bossName(); const o = this.st.ps.get(Number(t[0] === 'r' ? t.slice(1) : t.split('_')[0])); return o ? `${o.name}の「${o.form.name}」` : ''; }
  // 自分の 技が 当たった: だれに。続けて 当たった 分は 1つに まとめる
  struck(o, t, now, c = 'good') { const h = this.hitL && now - this.hitL.at < 700 && this.hitL.t === t ? this.hitL : (this.hitL = { l: new Set(), t }); h.at = now; h.l.add(o.name); const l = [...h.l]; this.say(t, c, `${l.length > 2 ? `${l.length}人` : l.join('と')}に`); }
  mine(e, now, sub = '') {
    this.fx(e, this.st.my, now);
    const m = { hit: ['直撃！', 'bad', 'hit'], fall: ['落下！', 'bad', 'fall'], wall: ['激突！', 'bad', 'hit'], dash: ['加速！', 'gold', 'dash'], exit1: ['ドリフト', 'gold', 'dash'], exit2: ['ドリフト ＋＋', 'gold', 'dash'], ramp: ['', '', 'jump'], gem: ['', '', 'gem'], slide: ['', '', 'slide'], block: ['はね返した！', 'good', 'block'], held: ['足止め！', 'bad', 'hit'], ram: ['はじかれた！', 'bad', 'hit'] }[e];
    if (!m) return; if (m[0]) this.say(m[0], m[1], sub); this.snd(m[2]); if (e === 'hit' || e === 'wall' || e === 'ram') this.view.shake = 7;
  }
  // 今、半分の ゲージで 助けられる 家族（回って いる 8・足止め 256・落ちた 16）
  down(r) { const s = this.st; return s.boss && r.gauge >= HELP ? [...s.ps.values()].find((o) => o !== s.my && o.net && !o.cpu && !o.done && o.f & 280 && Math.abs(o.s - r.s) < aidR(s.opt, o.i)) : null; }
  skill(t) {
    const s = this.st, r = s.r, left = this.down(r) ? r.gauge - HELP : 0, S = s.my.form, foes = s.boss ? (s.boss.s > r.s - BOSS_BACK && !s.boss.over ? [['B', s.boss.s, s.boss.x]] : []) : [...s.ps.values()].filter((o) => o !== s.my && !o.done && o.s > r.s && o.s - r.s < 320).sort((a, b) => a.s - b.s).map((o) => [o.i, o.s, o.x]);
    const n = ++s.uses, f = (v) => Math.round(v * 100) / 100, F = foes.map((q) => [q[0], f(q[1]), f(q[2])]);
    this.ev(['s', n, Math.round(t), f(r.s), f(r.x), f(r.v), F]); this.send(true);
    // すぐ 見える ように、とどくまでは 自分の 画面の 物を 出す（サーバーの 物が 来たら 入れかえる）
    s.ents = s.ents.filter((e) => !e.tmp); s.ents.push(...entsOf({ i: s.me, n: `t${n}`, form: S.form, t, s: r.s, x: r.x, v: r.v, foes: F }, s.T.w, S.hue, s.my.T).map((e) => ({ ...e, tmp: 1, t1: Math.min(e.t1, t + 700) })));
    selfSkill(r, S.form, foes[0] ? Math.max(0, foes[0][1] - r.s) : 0, s.my.T); r.gauge = Math.max(r.gauge, left); if (s.boss && s.opt.mission === 'stop' && (S.form === 'heal' || S.form === 'cheer')) r.ram = SPIRIT_S; this.fx('skill', s.my); this.snd('skill'); this.hud.skill(S);
  }
  // 当たったか・ぶつかったか（自分だけ）
  near(t, now, dt) {
    const s = this.st, r = s.r; if (s.done || r.gone) return;
    for (const e of s.ents) if (e.by !== s.me && !e.seen && !(s.boss && e.by !== 'B') && (e.k === 'tail' ? tailHits(e, t, r) : entHits(e, t, s.me, r))) {
      const h = e.kind === 'slow' ? slowRacer(r, e.hold || HOLD_S) : hitRacer(r); if (!h) continue;
      e.seen = 1; if (['bolt', 'trap', 'hold'].includes(e.k)) e.dead = true; this.ev(['h', e.id, h === 'block' ? 'block' : e.kind]); this.mine(h === 'block' ? 'block' : e.kind === 'slow' ? 'held' : 'hit', now, this.from(e.id) + (h === 'block' ? 'を' : 'が'));
    }
    if (!s.boss) for (const o of s.ps.values()) if (o !== s.my && o.net && !o.done && !(o.f & 16)) { const b = bumpRacer(r, { ...o, ram: o.f & 64 }, dt); if (b === 'ram') { this.mine('ram', now, this.from(`r${o.i}`).replace(/$/, 'に')); this.ev(['h', `r${o.i}`, 'spin']); } else if (b && now - (this.bumpAt || 0) > 350) { this.bumpAt = now; this.snd('bump'); this.fx('bump', s.my, now); } }
    const b = s.boss; // ボスの 体: おし返される。突進の 技なら 効く
    if (b && !b.down && !r.y && Math.abs(b.s - r.s) < 4.5 && Math.abs(b.x - r.x) < b.bw * s.T.w) { if (r.ram) { r.ram = 0; this.ev(['B']); } else if (now - (this.bossAt || 0) > 500) { this.bossAt = now; this.mine('wall', now); } r.v = Math.min(r.v, b.v * 0.8); r.vx += (r.x >= b.x ? 1 : -1) * dt * 60; }
  }
  others(t, dt) {
    const s = this.st, go = (o) => { const n = o.net; if (!n) return; const age = cl((t - n.t) / 1000, 0, 0.6), es = n.s + n.v * age, ex = n.x + n.vx * age * 0.7, k = Math.min(1, dt * 7); o.v = n.v; o.s += n.v * dt; if (Math.abs(es - o.s) > 30) { o.s = es; o.x = ex; } o.s += (es - o.s) * k; o.x += (ex - o.x) * k; o.y += (n.y - o.y) * Math.min(1, dt * 14); if (o.done) o.s = Math.min(o.s + 20 * dt, s.T.len + 300); };
    for (const o of s.ps.values()) if (o !== s.my) go(o); else if (s.r) Object.assign(o, { s: s.r.s, x: s.r.x, y: s.r.y, v: s.r.v });
    if (s.boss) go(s.boss);
  }
  // ミッションの 中身を 1行で
  aim() { const s = this.st, [star] = s.plan?.[s.no] || [s.opt.star], b = COURSES[star - 1].boss, a = s.ps.get(s.opt.ace), n = [...s.ps.values()].filter((o) => !o.cpu).length; return s.opt.mission === 'stop' ? `${b}がゴールする前に、技を${s.need || needOf(star, n)}回当てる` : s.opt.mission === 'ace' && n > 1 ? `${s.opt.ace === s.me ? 'あなた' : a?.name || 'エース'}が、${b}より先にゴール` : `${n > 1 ? '全員が、' : ''}${b}より先にゴール`; }
  mission() { const o = this.st.opt; return [...this.st.ps.values()].filter((p) => !p.cpu).length > 1 ? MISSIONS[o.mission].name : o.mission === 'stop' ? 'ボスを止める' : 'ボスを抜く'; } // 1人の 時、全員と エースは 同じ
  bossName() { return COURSES[this.st.star - 1].boss; }
  place() { const s = this.st, me = s.my, l = [...s.ps.values()].filter((o) => o === me || o.net); return 1 + l.filter((o) => o !== me && (me.done ? o.done && o.done < me.done : o.done || o.s > me.s)).length; }

  // ───── 音 ─────
  snd(id, v = 1) {
    const A = this.game.audio, T = (f, d, o) => A.tone?.(f, d, { ...o, vol: (o.vol || 0.1) * v }), N = (d, o) => A.noise?.(d, { ...o, vol: (o.vol || 0.2) * v });
    if (id === 'dash') { N(0.45, { vol: 0.26, type: 'bandpass', from: 500, to: 4200, q: 1 }); T(180, 0.4, { type: 'sawtooth', vol: 0.07, slide: 620 }); } else if (id === 'slide') N(0.3, { vol: 0.14, type: 'bandpass', from: 2600, to: 1500, q: 3 });
    else if (id === 'gem') { T(1320, 0.07, { type: 'triangle', vol: 0.09 }); T(1980, 0.1, { type: 'triangle', vol: 0.07, delay: 0.05 }); } else if (id === 'hit') { N(0.3, { vol: 0.5, from: 3000, to: 120 }); T(120, 0.28, { type: 'square', vol: 0.16, slide: 45 }); } else if (id === 'bump') N(0.08, { vol: 0.24, from: 900, to: 200 });
    else if (id === 'fall') T(700, 0.7, { type: 'triangle', vol: 0.16, slide: 90 }); else if (id === 'jump') T(300, 0.22, { type: 'triangle', vol: 0.12, slide: 760 }); else if (id === 'block') { T(1700, 0.12, { type: 'square', vol: 0.08, slide: 2400 }); T(2600, 0.2, { type: 'triangle', vol: 0.09 }); }
    else if (id === 'skill') { N(0.35, { vol: 0.3, type: 'bandpass', from: 900, to: 5200, q: 1.5 }); T(420, 0.3, { type: 'sawtooth', vol: 0.09, slide: 1300 }); } else if (id === 'warn') { T(220, 0.22, { type: 'sawtooth', vol: 0.13, slide: 150 }); T(233, 0.22, { type: 'sawtooth', vol: 0.1, slide: 160 }); } else if (id === 'boom') { N(0.6, { vol: 0.6, from: 1400, to: 50 }); T(80, 0.42, { type: 'triangle', vol: 0.3, slide: 32 }); }
    else if (id === 'tick') T(660, 0.13, { type: 'square', vol: 0.09 }); else if (id === 'go') T(1320, 0.5, { type: 'square', vol: 0.1 }); else if (id === 'goal') [784, 988, 1319, 1568].forEach((f, i) => T(f, 0.18, { type: 'triangle', vol: 0.13, delay: i * 0.08 })); else A.sfx?.(id);
  }
  music() { const s = this.st, id = s.ph === 'race' || s.ph === 'load' ? (s.boss ? (s.star > 4 ? 'boss6' : 'boss') : BGM[s.star - 1]) : s.ph === 'result' ? null : 'c11a_launch'; if (id && id !== this.bgm) { this.bgm = id; this.game.audio.play?.(id); } if (s.ph === 'result') { this.bgm = ''; this.game.audio.play?.(s.res?.win ? 'victory' : 'lose'); } }
}
export { SEG };
