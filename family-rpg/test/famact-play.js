// 横から見る 冒険（家族ダンジョンの 2つ目）を、本物の サーバーの 世界と 本物の 画面の 計算（client/famact.js。絵だけ なし）で 通す 道具
//   通信の おくれ（片道 up・down ミリ秒 ＋ ゆれ jit）を まねる。人の 動きの まねは think（skill 0 … へた・1 … じょうず）
import { crew, tick as worldTick } from './famdun-play.js';
import { Bot } from './helpers.js';
import { fdOf } from '../public/js/shared/data/family-dungeon.js';
import { startFdRun } from '../public/js/shared/world/family-dungeon.js';
import { SideGame } from '../public/js/client/famact.js';
import { SIDE_H } from '../public/js/shared/data/famact.js';
import { jobSign } from '../public/js/shared/data/job-signs.js';
import { gustAt, windOf, boltsAt, ballsAt } from '../public/js/shared/famact-high.js';
import { BOLT } from '../public/js/shared/data/famact-high.js';
import { foePos, solidAt, cellAt, bossAt, vineP, moverAt, crumAt, bombsOf, bodyBox, foeBox, hit } from '../public/js/shared/famact-phys.js';

let T = 5000; // 画面の 時計（サーバーの 時計とは ずれて いる）
export const clock = { get now() { return T; }, set now(v) { T = v; } }; // set … 本物の 時計で 動かす 道具から
const noop = () => {};
// 絵の まね: 本物の キャンバスと 同じ 所で おこる（まいなすの 半径・数で ない 数・ない 絵）。draw: true の 時は、毎コマ かく
const RAD = { arc: [2], ellipse: [2, 3], createRadialGradient: [2, 5] };
export function canvas() {
  const bad = (k, a) => { throw new Error(`かけない: ${k} ${a.map((v) => String(v)).join(' ')}`); };
  const check = (k, a) => { c.n++; for (const v of a) if (typeof v === 'number' && !Number.isFinite(v)) bad(k, a); for (const i of RAD[k] || []) if (!(a[i] >= 0)) bad(k, a); };
  const grad = { addColorStop: noop }, c = { globalAlpha: 1, n: 0, depth: 0, getTransform: () => ({ a: 40, b: 0 }), measureText: (t) => ({ width: String(t).length * 20 }), createLinearGradient: (...a) => { check('createLinearGradient', a); return grad; }, createRadialGradient: (...a) => { check('createRadialGradient', a); return grad; }, createPattern: () => ({}), getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) };
  return new Proxy(c, { get: (o, k) => (k in o ? o[k] : k === 'save' ? () => { o.depth++; } : k === 'restore' ? () => { if (--o.depth < 0) bad(k, []); } : (...a) => { if (k === 'drawImage' && !a[0]) bad(k, a); check(k, a); }), set: (o, k, v) => { if (v === undefined || (typeof v === 'number' && !Number.isFinite(v))) bad(k, [v]); o[k] = v; return true; } });
}
const sheet = () => ({ width: 40, height: 40, getContext: () => canvas() }), pic = { cv: {}, w: 1, h: 2, ax: 0.5, ay: 2, foot: 2 };
const art = { mon: noop, hero: noop, atk: noop, boomerang: noop, warmHero: noop, white: noop, size: noop, close: noop };

export class SideBot {
  constructor(world, bot, { up = 5, down = 5, jit = 0, skill = 0.7, rng = Math.random, plain = false, hold = false, saw = null, draw = false, folk = false, bond = true, Game = SideGame } = {}) { // folk … ふつうの 家族（ボス戦で、気づくのが おそい・連打が ゆっくり・ときどき 手が 止まる）・bond … 絆技の ボタンを 押す ／ plain … 防御と 技を 使わない・hold … 防御を 押しっぱなし・saw(名前, 値) … 出来事を 見る
    Object.assign(this, { plain, folk, useBond: bond, late: [], bonds: 0, holdG: hold, casts: 0, parry: 0, block: 0, seen: new Map(), plan: null });
    Object.assign(this, { world, bot, up, down, jit, skill, rng, out: [], inn: [], sent: 0, bytes: 0, gotBytes: 0, hurts: 0, falls: 0, downs: 0, helps: 0, fix: 0, raised: 0, off: false, log: [], calm: 0 });
    const game = { input: { dir: { x: 0 }, stack: [], hot: null }, net: { send: (m) => this.toServer(m) }, audio: { play: noop, sfx: noop, tone: noop, noise: noop }, field: { mapId: bot.s.map, heroes: { tick: noop, extra: [], later: [] }, resize: noop }, bgmTimer: 0 };
    const g = this.g = new Game(game);
    g.open = () => { g.el = { remove: noop }; g.art = art; g.keys = new Set(); g.btnJoin = { hidden: true }; g.ask = { hidden: true }; };
    if (draw) { this.draw = true; game.input.touch = true; g.open = () => { g.el = { remove: noop }; g.art = { ...art, hero: () => pic, atk: () => pic, mon: () => pic, white: () => ({}), rim: () => pic }; g.keys = new Set(); g.btnJoin = { hidden: true }; g.ask = { hidden: true }; g.cv = { width: 800, height: 380 }; g.x = canvas(); Object.assign(g, { W: 800, H: 380, r: 1, u: 39, k: 39, layers: {}, chunks: new Map(), safeB: 0, safeT: 0 }); }; }
    g.close = () => { g.el = g.st = null; };
    g.read = () => { const i = this.think(); this.land(i); if (!plain) this.arts(i); if (this.holdG) i.guard = true; if (this.force) { i.skill = true; i.guard = false; this.force = false; } if (this.useBond && !plain) this.bond(i); return folk && g.st.ph === 'boss' ? this.slow(i) : i; };
    const conn = bot.s.conn, send = conn.send;
    conn.send = (m) => { send(m); if (this.off) return; if (m.t === 'fa' || m.t === 'setPos') { const c = JSON.parse(JSON.stringify(m)); this.gotBytes += JSON.stringify(m).length; this.inn.push([T + down + rng() * jit, c]); } };
    const ev = g.ev.bind(g); g.ev = (e) => { if (e[0] === 'o') { this.hurts++; this.log.push([Math.round(T), 'o', this.why(), g.st.b.x.toFixed(1)]); } if (e[0] === 'f') { this.falls++; this.log.push([Math.round(T), 'f', g.st.b.x.toFixed(1)]); } if (e[0] === 'r') this.helps++; if (e[0] === 'S') this.casts++; if (e[0] === 'Z') this.bonds++; if (e[0] === 'B') this[e[1] ? 'parry' : 'block']++; saw?.(e, this); ev(e); };
    const f0 = g.fall0.bind(g); g.fall0 = (n) => { this.downs++; f0(n); };
  }
  why() { const s = this.g.st, b = s.b, H = s.sky; if (H && ballsAt(H.z, H.h).some((o) => Math.abs(o.x - b.x) < 1.2 && Math.abs(o.y - b.y) < 1.6)) return 'ball'; if (s.boss) return s.boss.seg.m; const f = [...s.foes.values()].filter((q) => !q.dead).sort((p, q) => Math.abs(p.seg.x - b.x) - Math.abs(q.seg.x - b.x))[0]; return f?.kind || 'foe'; } // 何に 当たったか
  toServer(m) { if (this.off) return; this.sent++; this.bytes += JSON.stringify(m).length; this.out.push([Math.max(this.out.at(-1)?.[0] || 0, T + this.up + this.rng() * this.jit), JSON.parse(JSON.stringify(m))]); }
  step(dt) {
    while (this.out.length && this.out[0][0] <= T) this.world.handle(this.bot.s, this.out.shift()[1], this.bot.conn);
    this.inn.sort((a, b) => a[0] - b[0]);
    while (this.inn.length && this.inn[0][0] <= T) { const m = this.inn.shift()[1]; if (m.t === 'setPos') this.g.game.field.mapId = m.map; else this.g.onMsg(m); }
    const g = this.g;
    if (this.off || !g.here) { if (g.el && !g.here) g.close(); return; }
    if (!g.el) g.open();
    if (!g.st) { if (T - (g.askAt || 0) > 900) { g.askAt = T; g.game.net.send({ t: 'fa', e: [['s']] }); } return; }
    const dead = [...g.st.foes.values()].filter((f) => f.dead && !f.gone);
    g.tick(dt, T); if (this.draw) { g.draw(dt, T); if (g.x.depth) throw new Error('save と restore の 数が ちがう'); } else g.st.fx.l.length = 0;
    this.raised += dead.filter((f) => !f.dead).length; // たおしたのに 生きて いた（ずれ）
    for (const f of g.st.foes.values()) if (!f.dead && Math.abs(f.seg.x - g.st.b.x) < 9) this.fix = Math.max(this.fix, Math.abs(f.ox)); // 敵の 位置の 直しの いちばん 大きい 物
  }
  // 絆技: たまったら 少しして 押す・家族が さそったら、気づいた 人から 参加する
  bond(i) {
    const s = this.g.st, q = s.bond; if (!q || s.ph !== 'boss') return;
    const id = q.on ? (q.on.go ? 0 : q.on.t) : q.v >= 100 ? 'v' : 0; if (id !== this.bdId) { this.bdId = id; const sl = 1.3 - this.skill; this.bdAt = T + (id === 'v' ? 500 + this.rng() * 3500 * sl : 350 + this.rng() * 2200 * sl); this.bdOk = id === 'v' || this.rng() < 0.92; }
    if (id && this.bdOk && T >= this.bdAt) { i.bond = true; this.bdAt = T + 700; }
  }
  // ふつうの 家族の 手: 気づいてから 押すまで さらに 0.05〜0.15秒・攻撃は 0.3〜0.6秒に 1回で、続かない（2〜4回 ふると 様子を 見る）・技は 気づいてから・ときどき 0.3〜0.9秒 手が 止まる
  slow(i) {
    if (T >= (this.lagAt || 0)) { this.lagAt = T + 1500 + this.rng() * 2500; this.lagMs = 50 + this.rng() * 100; }
    if (T >= (this.idleAt || 0)) { this.idleAt = T + 7000 + this.rng() * 7000; this.idleTo = T + 300 + this.rng() * 600; }
    this.late.push([T + this.lagMs, i]); let o = null, tap = {};
    while (this.late.length && this.late[0][0] <= T) { o = this.late.shift()[1]; for (const k of ['jump', 'atk', 'skill', 'bond']) if (o[k]) tap[k] = true; }
    o = { ...(o || this.lastI || { dx: 0 }), jump: false, atk: false, skill: false, bond: false, ...tap }; this.lastI = o;
    if (T < this.idleTo) return { dx: 0, held: false, guard: o.guard, bond: tap.bond };
    if (o.atk) { if (T < (this.tapAt || 0)) o.atk = false; else { this.taps = (this.taps || 0) - 1; if (this.taps < 0) this.taps = 2 + Math.floor(this.rng() * 3); this.tapAt = T + (this.taps ? 300 + this.rng() * 300 : 900 + this.rng() * 900); } }
    if (o.skill && T < (this.gpAt || 0)) o.skill = false; if (this.g.st.gp < 100) this.gpAt = T + 400 + this.rng() * 1800;
    return o;
  }
  // 防御と 技の まね。うまい 人ほど、当たる 直前に 押す（へた … 早すぎ・おそすぎ・気づかない）
  arts(i) {
    const s = this.g.st, b = s.b, t = this.g.srv(), sk = this.skill, me = bodyBox(b);
    if (s.down || s.float || s.cling || s.ph === 'win') { this.plan = null; return; }
    // 突風: ふき流しが 真横に なったら 防御（うまい 人ほど 気づく・早すぎると たてが もたない）
    const w = s.L.winds && windOf(s.L, b.x), G = w && gustAt(w, t);
    if (G && (G.warn || G.on) && b.ground) {
      const id = `${w.x0}.${G.n}`; if (this.gustId !== id) { this.gustId = id; const see = this.rng() < 0.45 + sk * 0.6; this.gustAt = see ? 0.35 + this.rng() * 0.4 + (1 - sk) * this.rng() * 0.5 : 1.15 + this.rng() * 0.5 * (1.3 - sk); }
      const u = G.on ? 1 + G.on : G.warn; if (u > this.gustAt) { i.guard = true; i.atk = i.jump = false; i.dx = 0; return; }
    }
    // 0.36秒 先までに、前から 当たりそうな 物
    let th = null;
    for (let d = 0; d <= 360 && !th; d += 45) {
      if (s.boss && s.ph === 'boss') { const o = bossAt(s.boss.seg, t + d); for (const q of o.hurt) if (q.g && hit(me, q)) { th = { d, key: `${s.boss.seg.t}${q.g}`, x: q.from ?? (q.g[0] === 'w' ? (q.x0 + q.x1) / 2 - (o.waves.find((w) => Math.abs(w.x - (q.x0 + q.x1) / 2) < 0.01)?.d || 0) : o.x) }; break; } }
      if (!th) for (const f of s.foes.values()) { if (f.dead || f.seg.z || Math.abs(f.seg.x - b.x) > 9) continue; const p = foePos(f.kind, f.seg, t + d); if (!p.kb && hit(me, foeBox(f.kind, p))) { th = { d, key: `f${f.id}.${Math.floor(T / 900)}`, x: p.x }; break; } }
    }
    if (th && !this.seen.has(th.key)) { this.seen.set(th.key, 1); if (this.rng() < 0.12 + sk * 0.8) { const err = (this.rng() + this.rng() - 1) * (1 - sk) * 420; this.plan = { at: T + Math.max(0, th.d - 95 + err), end: T + th.d + 150 + (1 - sk) * 260, x: th.x }; } }
    const P = this.plan;
    if (P) { if (T > P.end) this.plan = null; else if (T >= P.at && !this.over) { i.guard = true; i.atk = false; i.jump = false; i.dx = (P.x - b.x) * b.face < 0 ? Math.sign(P.x - b.x) : 0; } }
    // 技: 満タンの 時、効く 所で
    if (s.gp >= 100 && T > (this.castAt || 0)) {
      const F = jobSign(s.my.job).form, B = s.ph === 'boss' && s.boss && bossAt(s.boss.seg, t), near = [...s.foes.values()].filter((f) => !f.dead && Math.abs(f.seg.x - b.x) < 6 && Math.abs(f.seg.y - b.y) < 3).length, out = [...s.ps.values()].some((o) => o !== s.my && o.down && !o.away);
      const ok = F === 'heal' ? out || (s.hp === 1 && this.rng() < 0.05) : F === 'guard' ? B && B.pose === 'wind' : F === 'cheer' || F === 'storm' || F === 'stop' || F === 'drop' ? (B && (!s.boss.seg.w || B.lay || (B.air > 0.5 && B.sky))) || near > 1 : (B && Math.abs(B.x - b.x) < (F === 'shot' ? 8 : 4.5) && Math.sign(B.x - b.x) === b.face && (s.boss.seg.m === 'rest' || !!B.lay || (B.air > 0.5 && !!B.sky))) || near > 1;
      if (ok && this.rng() < 0.03 + sk * 0.12) { i.skill = true; this.castAt = T + 1500; }
    }
  }
  // 人の まね: 右へ 走る・穴と 段を とぶ・近くの 敵を たたく・助ける・ボスの わざを よける
  think() {
    const s = this.g.st, b = s.b, L = s.L, t = this.g.srv(), A = s.my.A, i = { dx: 0, jump: false, held: this.hold > T, atk: false }, sk = this.skill;
    const jump = (ms = 330) => { if (b.ground && !i.jump) { i.jump = true; i.held = true; this.hold = T + ms; } };
    if (s.ph === 'win' && s.goal && t > s.goal.t + 300 * (s.me + 1)) { i.dx = Math.abs(s.goal.x - b.x) > 0.4 ? Math.sign(s.goal.x - b.x) : 0; if (Math.abs(s.goal.x - b.x) < 1.6) jump(300); return i; }
    if (s.down || s.float || s.cling || s.ph === 'win') return i;
    this.orbs ||= new Map(); for (const o of s.ps.values()) if (!o.down) this.orbs.delete(o.i); // 家族が 倒れたのに 気づくまで（1人ずつ。o.down は 知らせが 来る たびに 少し 動くので、番号で おぼえる）
    const saw = (o) => { if (!this.orbs.has(o.i)) this.orbs.set(o.i, { at: T + 250 + (1 - sk) * (600 + this.rng() * 1400), wait: this.rng() < sk * 0.9 }); return T >= this.orbs.get(o.i).at; };
    let orb = [...s.ps.values()].filter((o) => o !== s.my && o.down && saw(o) && Math.abs(o.x - b.x) < 9 && (s.ph !== 'boss' || !this.danger(s, t))).sort((p, q) => Math.abs(p.x - b.x) - Math.abs(q.x - b.x))[0];
    if (orb && s.ph !== 'boss' && this.orbs.get(orb.i).wait && this.gapTo(L, b, orb.x)) orb = null; // 光の玉は 向こうから 来る: うまい 人ほど、穴を こえて まで 追わない
    const boss = s.ph === 'boss' && s.boss && s.stage === L.stages.length - 1 && bossAt(s.boss.seg, t);
    if (boss && s.boss.seg.w === 'neb') return this.neb(s, boss, t, i, jump, A, orb);
    if (boss && s.boss.seg.w === 'gar') return this.gar(s, boss, t, i, jump, A, orb);
    if (boss) return this.fight(s, boss, t, i, jump, A, orb);
    let want = 1;
    const va = L.parts.find((p) => /Vault$/.test(p.id) && b.x > p.x0 && b.x < p.x1); if (!va || b.y > 7.5 || b.x < va.x0 + 2.4) this.back = false; else if (b.y > 4 && solidAt(L, b.x + 0.6, b.y - 0.5)) this.back = true; // 宝箱の 部屋の 行き止まり: 入口へ もどって、下を 通る
    if (this.back && !orb) { i.dx = -1; return i; }
    const vine = L.vines.find((v) => b.x > v.x0 - 2.5 && b.x < v.x1 + 0.5 && b.y > v.by + 1 && vineP(s.vines.get(v.id), t) < 1), lift = L.lifts.find((l) => b.on === l.id || (b.x > l.x0 - 6 && b.x < l.x1 + 0.6 && b.y > l.top + 0.5));
    if (orb) { want = Math.sign(orb.x - b.x) || 1; if (orb.y < b.y - 1 && Math.abs(orb.x - b.x) < 2) jump(); } else if (vine) { i.dx = b.x < vine.x0 + 0.3 ? 1 : b.x > vine.x1 - 0.3 ? -1 : 0; want = 0; } else if (lift) {
      const q = s.lifts.get(lift.id).yy ?? lift.low, x = (lift.x0 + lift.x1) / 2 + (s.me % 2 ? 0.6 : -0.6);
      if (b.on === lift.id) { if (q <= lift.top + 0.05) { want = 1; } else { i.dx = Math.abs(x - b.x) > 0.25 ? Math.sign(x - b.x) : 0; want = 0; } } else if (q < lift.low - 0.6) { if (b.x > lift.x0 - 1.2) want = -1; else want = 0; } else { want = Math.sign(x - b.x); if (b.x > lift.x0 - 1 && b.x < lift.x0) jump(120); }
    }
    // 動く 床: 来るのを 待って 乗り、向こうで おりる
    const mv = !orb && L.moves.find((m) => b.on === m.id || (b.x > m.x0 - 4.5 && b.x < m.x0 + 0.4 && b.y > Math.min(m.y0, m.y1) + (m.y0 === m.y1 ? -3 : 0.5)));
    if (mv) {
      const q = moverAt(mv, t), q2 = moverAt(mv, t + 60), side = mv.x1 !== mv.x0;
      if (b.on === mv.id) { const far = side ? mv.x1 - q.x < 0.5 : q.y - mv.y1 < 0.3, mid = q.x + 1.5 + (s.me % 2 ? 0.5 : -0.5); i.dx = far ? 1 : Math.abs(mid - b.x) > 0.3 ? Math.sign(mid - b.x) : 0; if (far && b.x > q.x + 2.3) jump(330); return i; }
      const here = (side ? q.x - mv.x0 < 1 : mv.y0 - q.y < 0.9 && q2.y >= q.y - 0.02), edge = mv.x0 - b.x;
      if (b.ground) { if (!here && edge < 1.5) { i.dx = edge < 0.9 ? -1 : 0; return i; } if (edge < 1.3) { i.dx = 1; return i; } } else if (edge > -1.4) { i.dx = 1; return i; }
    }
    const bm = [...s.foes.values()].filter((f) => f.seg.p && !f.dead && Math.abs(f.seg.x - b.x) < 12).flatMap((f) => bombsOf(L, f.seg, t)).find((o) => o.k > 0.3 + (1 - sk) * 0.4 && Math.abs(o.x1 - b.x) < 1.5 && Math.abs(o.y1 - b.y) < 2);
    if (want) i.dx = want;
    if (this.balls(s, jump)) return i;
    // 急降下で ういて いる 間: 穴の 手前で おりる
    if (s.sky?.h.k === 'dive' && s.sky.h.on && !b.ground && !orb && sk > 0.2) { const col = (x) => { for (let r = Math.floor(b.y); r < SIDE_H; r++) if (cellAt(L, Math.floor(x), r)) return true; return false; }; if (b.vy > -3 && col(b.x) && !col(b.x + 1.2 + b.vx * 0.12)) { i.dx = b.vx > 1 ? -1 : 0; return i; } }
    // 高い 壁: 板を のぼる・急降下なら 高く とぶ
    const H = s.sky?.h, wall = s.star > 3 && this.wallAt(L, b);
    if (this.stepX !== undefined && !orb) { if (!b.ground) { i.dx = Math.abs(this.stepX - b.x) > 0.2 ? Math.sign(this.stepX - b.x) : 0; return i; } this.stepX = undefined; }
    if (wall && !orb) {
      if (H?.k === 'dive' && H.on && H.on < 0.5) { if (wall - b.x < 3.5) jump(1100); i.dx = 1; return i; }
      if (!b.ground) { i.dx = 1; return i; }
      const top = this.wallTop(L, wall, b); if (b.y - top < 3.1 && wall - b.x < 5) { if (wall - b.x < 4.2) jump(600); i.dx = 1; return i; }
      const st = this.stepUp(L, b, wall); if (st) { i.dx = Math.abs(st.x - b.x) > 0.3 ? Math.sign(st.x - b.x) : 0; if (Math.abs(st.x - b.x) < 3) { this.stepX = st.x; jump(600); } return i; }
    }
    // 先に 行った 人の あとで、くずれる 板が まだ もどって いない: 手前で 待つ（うまい 人ほど）
    if (b.ground && !b.on && L.crums.length) {
      const c = L.crums.filter((q) => q.x0 > b.x - 0.4 && q.x0 < b.x + 5.5), bad = c.some((q) => crumAt(s.crums.get(q.id), t).st), edge = c.length && !this.floorUnder(L, b.x + 1.1, b.y);
      if (bad && !this.crumId) { this.crumId = 1; this.crumWait = this.rng() < 0.2 + sk * 0.7; } else if (!bad) this.crumId = 0;
      if (bad && edge && this.crumWait) { i.dx = 0; this.stuck = 0; if (![...s.foes.values()].some((f) => !f.dead && Math.abs(f.seg.x - b.x) < 3)) return i; }
    }
    // 突風の 前は、穴を とばない・雷の 輪には 入らない（うまい 人ほど）
    const wd = L.winds && windOf(L, b.x), gd = wd && gustAt(wd, t);
    if (b.ground && gd && !gd.on && gd.left < 900 && gd.up && sk > 0.2 && this.gustAt < 1.1 && this.holeNear(L, b)) { i.dx = 0; return i; }
    if (wd && gd && b.ground && b.on?.[0] !== 'c' && !b.on) { // くずれる 板・穴の 手前で、風が すぎるのを 待つ
      const soft = [0.9, 1.6].some((e) => !cellAt(L, Math.floor(b.x + e), Math.floor(b.y + 0.1))), id = `${wd.x0}.${gd.n}`; if (this.waitId !== id) { this.waitId = id; this.waits = this.rng() < sk * 1.05; }
      if (soft && this.waits && (gd.on || gd.warn || gd.left < 1700)) { i.dx = 0; if (![...s.foes.values()].some((f) => !f.dead && Math.abs(f.seg.x - b.x) < 5)) return i; }
    }
    for (const z of L.bolts || []) { // 雷の 輪: 先に ぬけられるなら ぬける・そうで なければ 手前で 止まる
      if (b.x < z.x0 - 4 || b.x > z.x1 + 4) continue;
      const R = BOLT.r + 0.45, l = boltsAt(z, t).filter((o) => { const id = `${o.x}.${o.n}`; if (this.boltId?.[o.x] !== o.n) { (this.boltId ||= {})[o.x] = o.n; (this.boltSee ||= {})[o.x] = this.rng() < 0.5 + sk * 0.5 ? 0.1 + (1 - sk) * 0.5 : 9; } return id && o.k > this.boltSee[o.x]; });
      for (const o of l) { const left = ((1 - o.k) * BOLT.mark) / 1000, e = o.x - b.x; if (Math.abs(e) < R) { const out = (R + e) / 6.4 < left - 0.05 ? 1 : (R - e) / 6.4 < left ? -1 : e > 0 ? -1 : 1, ok = this.floorUnder(L, b.x + out * 1.3, b.y); if (o.on) continue; i.dx = ok || !b.ground ? out : -out; return i; } if (e > 0 && e < R + 1.5 && (e + R) / 6.4 > left - 0.05 && (b.ground || this.floorUnder(L, b.x, b.y))) { i.dx = b.vx > 3 && e < R + 0.6 ? -1 : 0; this.stuck = 0; return i; } }
    }
    if (bm && b.ground) { const d = b.x < bm.x1 ? -1 : 1, safe = this.floorUnder(L, b.x + d * 1.2, b.y); i.dx = safe ? d : -d; return i; }
    const foe = [...s.foes.values()].filter((f) => !f.dead).map((f) => ({ f, p: foePos(f.kind, f.seg, t) })).filter((o) => Math.abs(o.p.x - b.x) < 8 && b.y - o.p.y < 3.5 && o.p.y - b.y < 2.2).sort((a, c) => Math.abs(a.p.x - b.x) - Math.abs(c.p.x - b.x))[0];
    if (foe && !orb) {
      const dx = foe.p.x - b.x, d = Math.abs(dx), reach = A.fly ? 6 : A.reach + 0.1, low = foe.p.y > b.y - 2;
      if (d < reach && low) { if (Math.sign(dx) !== b.face) i.dx = Math.sign(dx); else i.atk = this.rng() < 0.2 + sk * 0.5; if (b.ground && d < 1.6 && this.rng() < sk && Math.sign(dx) === b.face) i.dx = -Math.sign(dx) * (d < 1.15 ? 1 : 0); } else if (d < 1.5 && !low && this.rng() < 0.3) i.dx = i.dx || 1;
      if (this.rng() < 0.01 * (1 - sk)) jump(150);
    }
    const dir = Math.abs(b.vx) > 2 ? Math.sign(b.vx) : Math.sign(i.dx);
    if (dir && b.ground && !s.push && !(this.g.walls || []).some((w) => Math.abs(b.x + 0.32 - w.x0) < 0.2)) {
      if (s.star > 3 && dir > 0 && !cellAt(L, Math.floor(b.x + 0.7), Math.floor(b.y + 0.1))) for (let X = Math.floor(b.x + 1); X < b.x + 4.6; X++) if (cellAt(L, X, Math.floor(b.y - 0.5)) === 1 && b.y - this.wallTop(L, X, b) < 3.2) { jump(600); break; } // 板の はしから 高い 所へ
      const foot = Math.floor(b.y + 0.1), gapAt = [0.55, 0.9].some((e) => cellAt(L, Math.floor(b.x + dir * e), foot) === 0 && !this.floorUnder(L, b.x + dir * e, b.y));
      if (solidAt(L, b.x + dir * 0.9, b.y - 0.5) || solidAt(L, b.x + dir * 0.9, b.y - 1.2)) jump(400); else if (gapAt && (!b.on || b.on[0] === 'c')) jump(420);
    }
    if (b.ground && Math.abs(b.vx) < 0.1 && want && !s.push) { if ((this.stuck = (this.stuck || 0) + 1) > 40) { jump(400); this.stuck = 0; } } else this.stuck = 0;
    return i;
  }
  gapTo(L, b, x) { const d = Math.sign(x - b.x); for (let e = 0.7; e < Math.abs(x - b.x); e += 0.6) if (!this.floorUnder(L, b.x + d * e, b.y)) return true; return false; }
  // 穴の 上を とんで いる 間: 敵や 光の玉に 気を とられて、空中で 止まらない（うまい 人ほど）。おりられる 方へ 向きを 保つ
  land(i) {
    const s = this.g.st, b = s.b; this.over = false; if (b.ground) { this.fly = null; this.flyD = 0; this.gy = b.y; return; }
    if (s.down || s.float || s.cling || s.ph === 'win' || s.sky?.h.k === 'dive' && s.sky.h.on) return;
    if (this.fly === null || this.fly === undefined) this.fly = this.rng() < 0.3 + this.skill * 0.6;
    if (!this.fly) return;
    const under = (x) => this.floorUnder(s.L, x, Math.max(b.y, 0)), go = (d) => { for (let e = 0; e < 5; e += 0.25) if (under(b.x + d * e)) return Math.max(0, e - 0.35); return 9; };
    if (under(b.x - 0.25) && under(b.x + 0.25) && under(b.x + i.dx * 0.8)) return;
    this.over = true; // 防御で 止まらない
    const D = this.flyD ||= Math.sign(b.vx) || 1, f = go(D), k = go(-D); // D … とび出した 向き
    const h = Math.max(0, (this.gy ?? b.y) - b.y), sec = (-b.vy + Math.sqrt(b.vy * b.vy + 88 * h)) / 44 + 0.06; // 地面の 高さに もどる まで
    i.dx = f / 6.6 <= sec || k / 6.6 > sec || b.vx * D > 4 ? D : -D;
  }
  holeNear(L, b) { for (let e = 0.6; e < 4; e += 0.6) if (!this.floorUnder(L, b.x + e, b.y)) return true; return false; }
  // 鉄球: とびこえる（気づかない ことも ある）
  balls(s, jump) {
    const b = s.b, H = s.sky; if (H?.h.k !== 'tilt') return false;
    for (const o of ballsAt(H.z, H.h)) { const dx = b.x - o.x; if (dx * H.h.d < -0.3 || Math.abs(o.y - b.y) > 1.6) continue; const v = 6.9 - b.vx * H.h.d, time = Math.abs(dx) / Math.max(1, v), id = `${H.h.n}.${o.i}`; this.ballSee ||= new Map(); if (!this.ballSee.has(id)) this.ballSee.set(id, this.rng() < 0.3 + this.skill * 0.7 ? 0.25 + (this.rng() - 0.5) * (1 - this.skill) * 0.3 : 0); if (v > 1 && time < this.ballSee.get(id)) { jump(360); return b.ground; } }
    return false;
  }
  wallAt(L, b) { for (let X = Math.floor(b.x + 0.4); X < b.x + 11; X++) if (cellAt(L, X, Math.floor(b.y - 0.5)) === 1 && b.y - this.wallTop(L, X, b) > 3.2) return X; return 0; }
  wallTop(L, X, b) { let r = Math.floor(b.y - 0.5); while (r > 0 && cellAt(L, X, r - 1) === 1) r--; return cellAt(L, X, r) === 1 ? r : Math.floor(b.y - 0.5) + 1; }
  stepUp(L, b, wall) { let best = null; for (let X = wall - 12; X < wall; X++) for (let r = Math.floor(b.y - 3.2); r <= b.y - 0.9; r++) if (cellAt(L, X, r) === 2 && (!best || r < best.r || (r === best.r && Math.abs(X + 0.5 - b.x) < Math.abs(best.x - b.x)))) best = { x: X + 0.5, r }; return best; }
  // 黒翼の将 ガルザード: 槍は はじき返す（arts）・斧の 輪から はなれる・落ちたら たたく・急降下なら とび上がって たたく
  gar(s, o, t, i, jump, A, orb) {
    const b = s.b, seg = s.boss.seg, sk = this.skill, dx = o.x - b.x, d = Math.abs(dx), near = A.fly ? 5 : 0.9 + A.reach * 0.7, react = 0.2 + (1 - sk) * 0.55, H = s.sky?.h; let go = 0;
    if (this.balls(s, jump)) return i;
    if (o.air > 0.4) { if (Math.sign(dx) !== b.face && d > 0.5) go = Math.sign(dx); else if (d > 6) go = Math.sign(dx); if (H?.k === 'dive' && H.on && sk > 0.4) { go = d > 0.8 ? Math.sign(dx) : 0; if (d < 2.5 && H.on < 0.6) jump(900); i.atk = !b.ground && b.y < o.y + 1.5 && this.rng() < 0.3; } } else if (o.pose !== 'raise' && o.pose !== 'fall') { go = d > near ? Math.sign(dx) : 0; i.atk = d < near + 0.5 && Math.sign(dx) === b.face && this.rng() < 0.35 + sk * 0.35; if (!go && Math.sign(dx) !== b.face) go = Math.sign(dx); if (o.swing && !o.lay && !this.plan && this.rng() < 0.4) go = d < 5 ? -Math.sign(dx) : 0; }
    if (orb && !(o.mark && o.mark.k > react)) { go = Math.sign(orb.x - b.x); if (orb.y < b.y - 1 && Math.abs(orb.x - b.x) < 2) jump(); }
    if (o.mark && o.pose === 'raise' && this.markId !== seg.t) { this.markId = seg.t; this.sees = this.rng() < 0.55 + sk * 0.45; }
    if (o.mark && o.pose === 'raise' && o.mark.k > react && this.sees) { if (Math.abs(o.mark.x - b.x) < o.mark.r + 0.6) { if (this.away?.t !== seg.t) this.away = { t: seg.t, d: b.x < seg.a + 3 ? 1 : b.x > seg.b - 3 ? -1 : b.x < o.mark.x ? -1 : 1 }; go = this.away.d; i.atk = false; } else if (Math.abs(o.mark.x - b.x) < o.mark.r + 1.3) go = 0; }
    if (go) i.dx = go;
    if ((b.x < seg.a + 0.8 && i.dx < 0) || (b.x > seg.b - 0.8 && i.dx > 0)) i.dx = 0;
    return i;
  }
  // 海竜 ネブラス: 輪から はなれる → 頭が 乗ったら たたく・なぎはらいは 防御（arts）か ジャンプ
  neb(s, o, t, i, jump, A, orb) {
    const b = s.b, seg = s.boss.seg, sk = this.skill, dx = o.x - b.x, d = Math.abs(dx), near = A.fly ? 5 : 1.9 + A.reach * 0.6, react = 0.2 + (1 - sk) * 0.55; let go = 0;
    if (o.lay) { go = d > near ? Math.sign(dx) : 0; i.atk = d < near + 0.5 && Math.sign(dx) === b.face && this.rng() < 0.35 + sk * 0.35; if (!go && Math.sign(dx) !== b.face) go = Math.sign(dx); if (o.lay.left < 200) i.atk = false; } else if (o.band) { const at = (b.x - o.x) * o.d; if (o.pose === 'hit' && at > 0 && at < 2.6 && this.rng() < 0.1 * sk) jump(300); else if (Math.sign(o.x - b.x) !== b.face && o.band.k > react) go = Math.sign(o.x - b.x); } else if (o.shade && !o.mark && Math.abs(b.x - (seg.a + seg.b) / 2) > 5) go = Math.sign((seg.a + seg.b) / 2 - b.x);
    if (orb && !(o.mark && o.k > react)) { go = Math.sign(orb.x - b.x); if (orb.y < b.y - 1 && Math.abs(orb.x - b.x) < 2) jump(); }
    if (o.mark && o.pose === 'wind') { const id = `${seg.t}.${o.i}`; if (this.markId !== id) { this.markId = id; this.sees = this.rng() < 0.55 + sk * 0.45; } if (this.sees && o.k > react && Math.abs(o.mark.x - b.x) < o.mark.r + 0.55) { this.away ||= { t: seg.t, i: o.i, d: b.x < seg.a + 3 ? 1 : b.x > seg.b - 3 ? -1 : b.x < o.mark.x ? -1 : 1 }; if (this.away.t !== seg.t || this.away.i !== o.i) this.away = null; else go = this.away.d; } else if (Math.abs(o.mark.x - b.x) < o.mark.r + 1.2) go = 0; }
    if (go) i.dx = go;
    if ((b.x < seg.a + 0.8 && i.dx < 0) || (b.x > seg.b - 0.8 && i.dx > 0)) i.dx = 0;
    return i;
  }
  floorUnder(L, x, y) { for (let r = Math.floor(y + 0.1); r < Math.min(SIDE_H, y + 3.4); r++) if (cellAt(L, Math.floor(x), r)) return true; const s = this.g.st, t = this.g.srv(); return L.crums.some((c) => x > c.x0 && x < c.x1 && c.y >= y - 0.1 && c.y < y + 3 && crumAt(s.crums.get(c.id), t).st < 2) || L.rocks.some((q) => x > q.tx - 0.1 && x < q.tx + 3.1 && s.rocks.get(q.id)?.in >= 1); }
  danger(s, t) { const o = bossAt(s.boss.seg, t); return o.hurt.length || o.zone || (o.mark && o.k > 0.4); }
  fight(s, o, t, i, jump, A, orb) {
    const b = s.b, seg = s.boss.seg, dx = o.x - b.x, d = Math.abs(dx), near = A.fly ? 5 : A.reach + 1.2, react = 0.25 + (1 - this.skill) * 0.5;
    let go = d > near ? Math.sign(dx) : 0;
    if (orb) { go = Math.sign(orb.x - b.x); if (orb.y < b.y - 1 && Math.abs(orb.x - b.x) < 2) jump(); }
    i.atk = d < near + 0.4 && Math.sign(dx) === b.face && this.rng() < 0.55; if (!go && Math.sign(dx) !== b.face) go = Math.sign(dx);
    const pay = this.rng() < 0.05 + this.skill * 0.6; // 気づいて いるか（毎コマ）
    if (seg.m === 'stomp' && o.pose !== 'idle' && !o.waves.length) { const at = o.pose === 'wind' && o.k < react ? null : seg.to; if (at !== null && Math.abs(at - b.x) < 2.6) go = b.x < at ? -1 : 1; }
    for (const w of o.waves) { const e = (b.x - w.x) * w.d; if (e > 0 && e < 1.9 && pay) jump(260); }
    if (o.balls.length) for (const q of o.balls) if (Math.abs(q.to - b.x) < 1.6 && q.f > react && !q.burst && pay) go = b.x < q.to ? -1 : 1;
    if (o.zone && (o.zone.k > react || o.zone.on) && b.x > o.zone.x0 - 0.5 && b.x < o.zone.x1 + 0.5) go = seg.d > 0 ? -1 : 1;
    for (const r of o.rocks) if (r.q < 1 && r.k > react && Math.abs(r.x - b.x) < 1.2 && pay) go = b.x < r.x ? -1 : 1;
    if (go) i.dx = go;
    if ((b.x < seg.a + 0.8 && i.dx < 0) || (b.x > seg.b - 0.8 && i.dx > 0)) i.dx = 0;
    return i;
  }
}

// 通す。opt: { n, up, down, jit, skill:[…], jobs, seed, maxMin, on(k, play) }
export async function playSide(opt = {}) {
  const { n = 2, up = 5, down = 5, jit = 0, skill = 0.7, seed = 1, star = 1, maxMin = 25, on = null, plain = false, hold = false, saw = null, again = true, draw = false, jobs = null, games = null, folk = false, bond = true } = opt; // games … 人ごとの 画面（前の 版を まぜる 時） // again … ゲームオーバーの 後、1人が「もう一度」を 選ぶ
  const perf = globalThis.performance, doc = globalThis.document; let r = (seed * 2654435761) >>> 0;
  const rng = () => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; return r / 4294967296; };
  Object.defineProperty(globalThis, 'performance', { value: { now: () => T }, configurable: true, writable: true });
  globalThis.document = { getElementById: () => null, createElement: sheet, documentElement: {} };
  try {
    for (const l = fdOf('side').lv; l.length < star;) l.push(1); // まだ 閉じて いる ★も ためせる
    const { world, bots } = opt.crew || await crew(seed, n), t0 = (jobs?.slice(0, bots.length).forEach((j, i) => { bots[i].s.char.job = j; }), world.now()), run = opt.run || startFdRun(world, bots.map((b) => b.s), 'side', star); // crew・run … もう 広間の 扉から 始まって いる 時
    const ps = bots.map((b, i) => new SideBot(world, b, { up, down, jit, skill: Array.isArray(skill) ? skill[i] : skill, rng, plain, hold, saw, draw, folk, bond, Game: games?.[i] || SideGame }));
    ps.forEach((p, i) => { p.g.game.field.mapId = bots[i].s.map; });
    const play = { world, bots, ps, run, rng, marks: [] }; let ph = '', end = 0;
    for (let k = 0; k < maxMin * 3600; k++) {
      T += 1000 / 60;
      if (k % 3 === 0) await worldTick(world, bots);
      for (const p of ps) p.step(1000 / 60);
      if (again && run.st?.over && world.now() - run.st.over.t > 1500 && k % 60 === 0) { const p = ps.find((q) => !q.off && q.g.st); if (p) { p.g.ev(['R']); p.g.send(true); } }
      if (run.st && run.st.ph !== ph) { ph = run.st.ph; play.marks.push([ph, Math.round((world.now() - t0) / 1000)]); }
      if (on && await on(k, play) === false) break;
      if (run.hall) { if (!end) end = k; if (k - end > 60) break; }
    }
    return { ...play, ok: !!run.hall, sec: Math.round((world.now() - t0) / 1000), st: run.st };
  } finally { Object.defineProperty(globalThis, 'performance', { value: perf, configurable: true, writable: true }); globalThis.document = doc; }
}
// 本当に 回線を 切る → もう一度 入る（新しい つなぎ・新しい 画面）
export function cutLine(play, i) { const q = play.ps[i]; q.off = true; q.g.st = q.g.el = null; q.bot.gone = true; play.world.offline = false; play.world.disconnect(q.bot.s, q.bot.s.conn); } // offline=false … 本物の サーバーと 同じ（3分は パーティーに のこる）
export async function comeBack(play, i, opt) {
  const old = play.ps[i].bot, b = new Bot(play.world, old.name);
  await b.login(); b.send({ t: 'play', id: old.s.charId || old.char.id }); await b.settle();
  b.s.repelUntil = 1e15; play.bots[i] = b;
  const q = play.ps[i] = new SideBot(play.world, b, { rng: play.rng, ...opt }); q.g.game.field.mapId = b.s.map;
  return b;
}
