// テニス（家族ダンジョンの 4つ目）を、本物の サーバーの 世界と 本物の 画面の 計算（client/tennis.js。絵だけ なし）で 通す 道具
//   通信の おくれ（片道 up・down ミリ秒 ＋ ゆれ jit）を まねる。人の まねは、おくれて 見て、印へ 走り、少し ずれて ボタンを 押す（skill 0 … 初めて・0.5 … ふつう・1 … 上手）
import { crew, tick as worldTick } from './famdun-play.js';
import { Bot } from './helpers.js';
import { startFdRun } from '../public/js/shared/world/family-dungeon.js';
import { TennisGame } from '../public/js/client/tennis.js';
import { sgn, airAt, showAt } from '../public/js/shared/tennis-ball.js';
import { REACH, SPEED } from '../public/js/shared/data/tennis.js';
import { FIGHTS } from '../public/js/shared/data/tennis-boss.js';
import { bossShot, bossAt, secs } from '../public/js/shared/tennis-boss-ball.js';
import { clock, withClock, mul } from './race-play.js';

const noop = () => {}, lerp = (a, b, k) => a + (b - a) * k;
export class TennisBot {
  constructor(world, bot, { up = 5, down = 5, jit = 0, skill = 0.5, rng = Math.random, plan = {} } = {}) {
    Object.assign(this, { world, bot, up, down, jit, skill, rng, plan, out: [], inn: [], bytes: 0, gotBytes: 0, off: false, says: [], jump: 0, no: 0, sent: 0, qs: {}, minds: new Map() });
    const game = { input: { dir: { x: 0, y: 0 }, stack: [], hot: null }, net: { send: (m) => this.toServer(m) }, audio: { play: noop, sfx: noop, tone: noop, noise: noop }, field: { mapId: bot.s.map, heroes: { tick: noop }, resize: noop }, bgmTimer: 0 }, g = this.g = new TennisGame(game);
    g.open = () => { g.el = { remove: noop }; g.press = []; g.men = { warm: () => true, draw() {} }; g.hud = { touchy: () => false, dir: { x: 0, y: 0 }, say: (t) => this.says.push(t), off: noop, skill: noop, judge: (w, q) => { if (q) this.qs[q] = (this.qs[q] || 0) + 1; }, stamp: noop }; g.ui = { show: noop, askBox: { hidden: true } }; g.bossOk = true; g.fit = noop; g.artOk = () => true; }; g.close = () => { g.el = g.st = null; }; g.fx = noop;
    g.read = () => this.think(); const ev = g.ev.bind(g); g.ev = (e) => { if (e[0] === 'h') { this.sent++; this.could?.has(e[1]) && this.hits.add(e[1]); if (e[3] === 'skill') this.uses = (this.uses || 0) + 1; } ev(e); }; const event = g.event.bind(g); g.event = (e, n) => { if (e[0] === 'n') { this.no++; this.hits?.delete(e[1]); } event(e, n); };
    const conn = bot.s.conn, send = conn.send; conn.send = (m) => { send(m); if (this.off) return; if (m.t === 'tn' || m.t === 'setPos') { const c = JSON.stringify(m); this.gotBytes += c.length; this.inn.push([Math.max(this.inn.at(-1)?.[0] || 0, clock.now + down + rng() * jit), JSON.parse(c)]); } };
  }
  toServer(m) { if (this.off) return; const c = JSON.stringify(m); this.bytes += c.length; this.out.push([Math.max(this.out.at(-1)?.[0] || 0, clock.now + this.up + this.rng() * this.jit), JSON.parse(c)]); }
  step(dt) {
    while (this.out.length && this.out[0][0] <= clock.now) this.world.handle(this.bot.s, this.out.shift()[1], this.bot.conn);
    while (this.inn.length && this.inn[0][0] <= clock.now) { const m = this.inn.shift()[1]; if (m.t === 'setPos') this.g.game.field.mapId = m.map; else this.g.onMsg(m); }
    const g = this.g; if (this.off) return; if (!g.here) { if (g.el) g.close(); return; } if (!g.el) g.open();
    if (!g.st) { if (clock.now - (g.askAt || 0) > 900) { g.askAt = clock.now; g.game.net.send({ t: 'tn', e: [['in']] }); } return; }
    const m = g.st.my, was = [m.x, m.y]; g.tick(dt, clock.now); const s = g.st; if (s.ph === 'race') this.jump = Math.max(this.jump, Math.hypot(s.my.x - was[0], s.my.y - was[1]));
    const key = `${s.seq}|${s.host}`; if (this.phs !== key) { this.phs = key; this.act = clock.now + 300 + this.rng() * 900; if (s.ph !== 'race') this.minds.clear(); } if (this.act && clock.now > this.act) { this.act = 0; this.tap(s); }
  }
  tap(s) { // えらぶ 画面の ボタン
    const g = this.g, P = this.plan, host = s.host === s.me; if (s.ph === 'menu' && host) { g.ev(['o', { mode: P.mode || 'vs', star: P.star || 1, ...(P.cpu === undefined ? {} : { cpu: P.cpu }) }]); g.ev(['go']); } else if (s.ph === 'ride') g.ev(['ok']); else if (s.ph === 'result' && host) { if (P.stay) return; g.ev(['E']); this.act = clock.now + 1500; } g.send(true);
  }
  // 人の まね: 印へ 走る・ずれて 押す・相手の いない 方を ねらう・組なら 前と 後ろに 分かれて（3人なら 前 1人・後ろ 2人）、前では はずむ 前に とる・サーブ（トス → よい 時に）
  think() {
    const g = this.g, s = g.st, G = s.G, me = s.my, t = g.srv(), K = this.kind, r = this.rng, S = sgn(me.team || 0), gs = () => (r() + r() + r() + r() - 2) * 1.73;
    if (G.sv) { if (G.sv.i !== s.me || t < G.sv.at) { this.sv = null; return { x: 0, y: 0 }; } const q = this.sv ||= { at: t + 250 + r() * 700, d: gs() * K.sd, ax: r() * 2 - 1 }, b = g.toss(); if (b ? t >= b.t1 + q.d && !q.hit : t > q.at && !q.up) { q[b ? 'hit' : 'up'] = 1; g.push('hit'); return { x: q.ax, y: 0 }; } return { x: 0, y: 0 }; }
    const mates = G.teams[me.team].map((i) => s.ps.get(i)), line = mates.slice().sort((a, b) => Math.abs(a.y) - Math.abs(b.y) || a.i - b.i), front = !G.boss && mates.length > 1 && line[0] === me, other = mates.length < 3 ? mates.find((o) => o !== me) : line.slice(1).find((o) => o !== me);
    const plan = (b) => { const a = airAt(b, me.y); return a && Math.abs(a.x - me.x) < REACH + Math.max(0.1, (a.t1 - Math.max(t, b.t0 + 380)) / 1000) * SPEED * 0.75 && a.how !== 'low' ? a : { t1: b.t1, x: b.to[0], y: b.to[1], how: 'ground' }; };
    const mind = (b) => { let m = this.minds.get(b.id); if (!m) { const odd = b.fakes || b.form === 'drop' || b.curve, lost = !!odd && r() < K.lost, D = b.t1 - b.t0; this.minds.set(b.id, m = { see: b.t0 + K.late * (0.8 + r() * 0.4) + (lost ? 300 : 0) + (r() < K.lapse ? 350 : 0) + showAt(b) * D, d: gs() * K.sd + K.bias, no: r() < K.no + (b.curve ? K.curve : 0) + (b.fakes ? K.fakes : 0) + (D < 760 ? K.fast : 0), ex: gs() * K.off, ey: gs() * K.off, r: r(), u: r(), w: G.boss ? r() : 0 }); } return m; };
    const mine = (b) => { if (b.only) return b.for === s.me; if (!G.boss && front && plan(b).how !== 'ground') return true; if (g.mineOf(b)) return true; if (!G.boss) return false; const o = s.ps.get(b.for); return K.help && o && Math.hypot(o.x - b.to[0], o.y - b.to[1]) > 5 && b.t1 - t < 500 && Math.hypot(me.x - b.to[0], me.y - b.to[1]) < 1.5; };
    const l = G.balls.filter((b) => !b.fly && !b.tmp && !b.miss && b.side === me.team && t < b.t1 + 430 && t > mind(b).see && mine(b)).sort((a, b) => a.t1 - b.t1), b = l[0];
    let gx = 0, gy = -8.8; if (!G.boss && other) { gx = other.x * S > 0 ? -2.4 : 2.4; if (front) { gy = -3.2; if (mates.length > 2) gx = 0; } } else if (G.boss) { gx = G.teams[0].length > 1 ? (G.teams[0].indexOf(s.me) / (G.teams[0].length - 1) - 0.5) * 6 : 0; gy = -7.6; }
    if (b && K.run) return this.dash(b, mind(b), t, S, me);
    if (K.mash && t > (this.mashAt || 0)) { this.mashAt = t + K.mash; g.push('hit'); } // ねらわずに 連打だけ
    if (b) {
      const m = mind(b), p = plan(b); if (K.mash) m.no = true; if (K.twice && !m.no && !m.one && t >= p.t1 + m.d - K.twice) { m.one = 1; g.push('hit'); } gx = (p.x + m.ex) * S; gy = p.how === 'ground' ? (G.boss && b.kind === 'weak' && m.w < K.aim ? -4.2 : (p.y + m.ey) * S) : me.y * S; // ボスの 浮いた 球は、前へ 出て 打ちこむ
      if (!m.done && !m.no && t >= p.t1 + m.d) { m.done = 1; this.idle = t + K.idle; let ax = 0, ay = 0, how = ''; if (G.boss) { if (K.aim >= 0) [how, ax] = m.u < K.aim ? this.open(G, me, p.how, t, gs) : ['hit', m.r * 2 - 1]; } else { const f = G.teams[1 - me.team].map((i) => s.ps.get(i)).filter(Boolean), sp = [-1, 0, 1].sort((p, q) => Math.min(...f.map((o) => Math.abs(o.x * S - q * 4))) - Math.min(...f.map((o) => Math.abs(o.x * S - p * 4)))); ax = m.u < K.aim ? sp[0] : sp[Math.floor(m.r * 3)]; if (m.r > 0.9) ay = -1; }
        this.aim = [ax, ay]; const big = b.only, sk = me.g >= 1 && !big && r() < K.skill, back = G.boss ? how === 'soft' : this.plan.drop === 'volley' ? p.how === 'volley' : p.how === 'ground' && (this.plan.drop === 'only' || (this.plan.drop === 'alt' ? (this.alt = !this.alt) : this.plan.drop === 'mix' ? m.u > 0.7 : this.plan.drop !== 'none' && m.u > 0.93)) && (['only', 'alt'].includes(this.plan.drop) || G.teams[1 - me.team].every((i) => Math.abs(s.ps.get(i)?.y || 0) > 6.5)); this.softs = (this.softs || 0) + (back ? 1 : 0); g.push(back ? 'soft' : sk ? 'skill' : how === 'high' || (m.r < 0.1 && !G.boss && p.how !== 'smash') ? 'high' : 'hit'); return { x: ax, y: ay }; }
    } else if (t < (this.idle || 0)) return { x: 0, y: 0 }; // 打った 後、少し 見とれる
    const dx = gx - me.x * S, dy = gy - me.y * S, d = Math.hypot(dx, dy); return d < (b ? 0.25 : K.lazy) ? { x: 0, y: 0 } : { x: dx / d, y: dy / d };
  }
  // ボス戦の ねらい: 左・右・高く・手前の うち、ボスが いちばん とどきにくそうな 所（人の 目なので、見つもりは ずれる。naive … ボスの 足の くせを 知らない）
  open(G, me, how, t, gs) {
    const B = G.boss, K = this.kind, C = K.naive ? { side: 4.6, fore: 4.6, rear: 4.6, reach: 1.8 } : FIGHTS[G.star - 1], l = [['hit', -0.95], ['hit', 0.95], ...(how === 'smash' ? [] : [['high', B.x > 0 ? -0.7 : 0.7], ['soft', B.x > 0 ? -0.7 : 0.7]])];
    return l.map(([kind, ax]) => { const b = bossShot({ i: 0, x: me.x, y: me.y, how, t, kind, ax, q: 'good' }, { n: 2 }), dx = b.to[0] - B.x, dy = (kind === 'soft' ? 2.2 : b.to[1]) - B.y, d = Math.hypot(dx, dy), W = bossAt(B.mv || [[0, 1, 0, 9, 0, 9]], t), need = secs(C, dx, dy) * Math.max(0, 1 - C.reach / (d || 1)) + (C.turn && W.dash && W.dx * dx < 0 && !K.naive ? C.turn / 1000 : 0) + (K.naive ? 0 : Math.max(0, ...(B.act || []).filter((q) => q.t < t).map((q) => q.t + q.rest - t - C.react)) / 1000); return [kind, ax, (b.t1 - b.t0) / 1000 - need + gs() * K.err]; }).sort((a, c) => a[2] - c[2])[0];
  }
  // 止まらずに 打つ 人の まね（skill 'run'）: 印へ 走り、行きすぎては もどって、止まらない。押す 時こくは 少し 早めで、±120ms ずれる。間に合う はずだった 球 could と、返った 球 hits を 数える
  dash(b, m, t, S, me) {
    const r = this.rng, dx = (b.to[0] + m.ex - me.x) * S, dy = (b.to[1] + m.ey - me.y) * S, d = Math.hypot(dx, dy); this.could ||= new Set(); this.hits ||= new Set(); if (!m.seen) { m.seen = 1; if (d - 0.6 < ((b.t1 - t) / 1000) * SPEED * 1.1) this.could.add(b.id); m.p = b.t1 - 60 + (r() * 2 - 1) * 120; m.way = [0, 0]; m.till = 0; }
    if (t > m.till) { m.till = t + 240 + r() * 200; const a = Math.atan2(dy, dx) + (r() * 2 - 1) * 0.6; m.way = [Math.cos(a), Math.sin(a)]; } // 向きを かえるのは 0.24〜0.44秒 ごと・向きも ずれる（行きすぎて、もどる）
    if (!m.done && t >= m.p) { m.done = 1; this.g.push('hit'); } return { x: m.way[0], y: m.way[1] };
  }
  // 腕前: 0〜1 の 数（1 … とても 上手）か、'home' … 家族の ふつうの 人（気づくのが おそい・立つ 所が ずれる・前ぶれを よく 見落とす・技を ためた まま 忘れる）
  get kind() { return this.kind_ ||= kindOf(this.skill); }
}
export const HOME = { late: 330, sd: 120, bias: 25, no: 0.07, curve: 0.05, fakes: 0.09, fast: 0.05, off: 0.45, lost: 0.35, lapse: 0.08, idle: 350, lazy: 1.2, aim: 0.3, skill: 0.22, err: 0.4, help: false };
// 'ret' … 返す だけの 人（打つ 時は 上手。ねらわない・技も つかわない）・'play' … 考えて 打つ ふつうの 人（打つ 時の ずれは home と 同じ）・'naive' … 考えるが、ボスの くせは 知らない
export const RET = { late: 226, sd: 75, bias: 0, no: 0.03, curve: 0.014, fakes: 0.03, fast: 0.024, off: 0.19, lost: 0, lapse: 0, idle: 0, lazy: 0.35, aim: -1, skill: -1, err: 0, help: false }, PLAY = { ...HOME, aim: 0.85, skill: 0.7, err: 0.25 };
//   'mash120' … 120ミリ秒ごとに 押しつづける だけ（ねらわない・見落とさない）・'twice200' … あわてて 200ミリ秒 早く 1回、ちょうどの 時に もう 1回
const kindOf = (k) => (k === 'home' ? HOME : /^mash/.test(k) ? { ...HOME, lapse: 0, mash: +k.slice(4) } : /^twice/.test(k) ? { ...HOME, twice: +k.slice(5) } : k === 'ret' ? RET : k === 'play' ? PLAY : k === 'naive' ? { ...PLAY, naive: true } : k === 'run' ? { ...HOME, run: true, late: 280, no: 0, curve: 0, fakes: 0, fast: 0, lost: 0, lapse: 0, off: 0.35 } : { late: lerp(330, 200, k), sd: lerp(140, 58, k), bias: lerp(25, 0, k), no: lerp(0.12, 0.012, k), curve: lerp(0.05, 0.004, k), fakes: lerp(0.1, 0.015, k), fast: lerp(0.08, 0.01, k), off: lerp(0.45, 0.12, k), lost: 0, lapse: 0, idle: 0, lazy: 0.35, aim: lerp(0.3, 0.88, k), skill: lerp(0.35, 0.8, k), err: lerp(0.4, 0.12, k), help: k > 0.7 });
// 通す。opt: { n, mode, star, up, down, jit, skill:[…], jobs:[…], seed, maxMin, stay, on(k, play) }
export const playTennis = (opt = {}) => withClock(async () => {
  const { n = 2, up = 5, down = 5, jit = 0, skill = 0.5, seed = 1, star = 1, maxMin = 12, on = null, mode = 'vs', stay = false } = opt, rng = mul(seed), { world, bots } = opt.crew || await crew(seed, n), t0 = world.now();
  for (const [i, b] of bots.entries()) { if (star > 1) b.s.char.quests = { ...(b.s.char.quests || {}), fdStar: { tennis: star - 1 } }; if (opt.jobs) b.s.char.job = opt.jobs[i % opt.jobs.length]; }
  const run = opt.run || startFdRun(world, bots.map((b) => b.s), 'tennis', star), ps = bots.map((b, i) => new TennisBot(world, b, { up, down, jit, skill: Array.isArray(skill) ? skill[i] : skill, rng, plan: { mode, star, stay, drop: opt.drop, cpu: opt.cpu } })); ps.forEach((p, i) => { p.g.game.field.mapId = bots[i].s.map; });
  const play = { world, bots, ps, run, rng, marks: [], res: [] }; let ph = '', end = 0;
  for (let k = 0; k < maxMin * 3600; k++) {
    clock.step(1000 / 60); if (k % 3 === 0) await worldTick(world, bots); for (const p of ps) p.step(1000 / 60);
    const st = run.st; if (st && `${st.ph}${st.seq}` !== ph) { ph = `${st.ph}${st.seq}`; play.marks.push([st.ph, Math.round((world.now() - t0) / 1000)]); if (st.ph === 'result') { play.res.push(structuredClone(st.res)); if (stay) break; } }
    if (on && await on(k, play) === false) break; if (run.hall || bots.every((b) => b.gone || !/^famdun_tennis/.test(b.s.map))) { if (!end) end = k; if (k - end > 60) break; }
  }
  return { ...play, ok: !!run.hall, sec: Math.round((world.now() - t0) / 1000), st: run.st };
});
// 本当に 回線を 切る → もう一度 入る（新しい つなぎ・新しい 画面）
export function cutLine(play, i) { const q = play.ps[i]; q.off = true; q.g.st = q.g.el = null; q.bot.gone = true; play.world.offline = false; play.world.disconnect(q.bot.s, q.bot.s.conn); }
export async function comeBack(play, i, opt) {
  const old = play.ps[i].bot, b = new Bot(play.world, old.name); await b.login(); b.send({ t: 'play', id: old.s.charId || old.char.id }); await b.settle(); b.s.repelUntil = 1e15; play.bots[i] = b; const q = play.ps[i] = new TennisBot(play.world, b, { rng: play.rng, plan: play.ps[i].plan, skill: play.ps[i].skill, ...opt }); q.g.game.field.mapId = b.s.map; return b;
}
