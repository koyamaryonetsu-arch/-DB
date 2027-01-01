// レース（家族ダンジョンの 3つ目）を、本物の サーバーの 世界と 本物の 画面の 計算（client/race.js。絵だけ なし）で 通す 道具
//   通信の おくれ（片道 up・down ミリ秒 ＋ ゆれ jit）を まねる。人の まね human は、おくれて 見て、画面の ボタンを 押す／はなす だけ（skill 0 … 初めて・0.5 … ふつう・1 … 上手）
import { crew, tick as worldTick } from './famdun-play.js';
import { Bot } from './helpers.js';
import { startFdRun } from '../public/js/shared/world/family-dungeon.js';
import { RaceGame } from '../public/js/client/race.js';
import { curveAt } from '../public/js/shared/race-phys.js';
import { entAt } from '../public/js/shared/data/race-skills.js';

let T = 5000; // 画面の 時計（サーバーの 時計とは ずれて いる）
export const clock = { get now() { return T; }, step(ms) { T += ms; } };
const noop = () => {};
export const mul = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// hint(r) … 家族と 力を 合わせる 人だけ: { x 走りたい 列, max これより 速ければ ブレーキ }
// danger(r) … さける 物 [{ x, w }]（目の前の 技・わな・ボスの 体）
export function human(rng, sk, danger = () => [], hint = () => null) {
  let q = { x: 0, brake: false }, next = 0; const hist = [];
  return (track, r, t) => {
    hist.push([t, { s: r.s, x: r.x, v: r.v, vx: r.vx }]); while (hist.length > 1 && hist[1][0] < t - (0.32 - 0.14 * sk)) hist.shift(); const o = hist[0][1];
    if (t < next) return q; next = t + 0.09 + rng() * (0.16 - 0.06 * sk);
    let sharp = 0, dist = 0; for (let d = 0; d < 95; d += 4) { const c = curveAt(track, o.s + o.v * 0.2 + d); if (Math.abs(c) > Math.abs(sharp) + 0.0008) { sharp = c; dist = d; } } const here = curveAt(track, o.s + o.v * 0.2);
    const want = Math.sqrt(19 / Math.max(1e-4, Math.abs(sharp))) * (1.06 + (1 - sk) * 0.1 + (rng() - 0.5) * 0.1), need = (o.v * o.v - want * want) / 48, pull = here * o.v * o.v;
    let goal = Math.abs(sharp) > 0.01 && dist > 20 ? -Math.sign(sharp) * track.w * 0.3 : 0; if (Math.abs(here) > 0.006) goal += Math.sign(here) * track.w * 0.25;
    const h = hint(r); if (h?.x !== undefined && Math.abs(here) < 0.008 && !(Math.abs(sharp) > 0.012 && dist < 40)) goal = h.x;
    for (let i = Math.floor(o.s / 4) + 2; i < o.s / 4 + 16; i++) for (const b of track.at.get(i) || []) if ((b.k === 'rock' || b.k === 'slow') && Math.abs(b.x - goal) < 2.6) goal = b.x + (b.x > 0 ? -3.8 : 3.8);
    const ds = danger(r, sk); if (ds.length) { let best = [1e9, goal]; for (let x = -track.w + 0.8; x < track.w - 0.7; x += 0.7) { const c = Math.abs(x - goal) + 0.6 * Math.abs(x - o.x) + ds.reduce((m, d) => m + 30 * Math.max(0, 1 - Math.max(0, Math.abs(x - d.x) - d.w) / 1.4), 0); if (c < best[0]) best = [c, x]; } goal = best[1]; } // あいて いる 所へ
    goal = Math.max(-track.w + 1, Math.min(track.w - 1, goal));
    const e = goal - (o.x + o.vx * (h ? 0.7 : 0.35)) /* 列を 保つ 人は、あてを おだやかに */, f = e * 2.2 + (pull / 19) * 3.4 + (rng() - 0.5) * (1.2 - sk), x = f > 1.1 ? 1 : f < -1.1 ? -1 : 0;
    let brake = need > dist - 3 && o.v > want; if (Math.abs(here) > 0.011 && o.v > 24 && sk > 0.5 && x === Math.sign(here)) brake = true;
    if (h?.max && o.v > h.max) brake = true;
    return (q = { x, brake });
  };
}

export class RaceBot {
  constructor(world, bot, { up = 5, down = 5, jit = 0, skill = 0.5, rng = Math.random, plan = {}, coop = false } = {}) {
    Object.assign(this, { world, bot, up, down, jit, skill, rng, plan, coop, out: [], inn: [], bytes: 0, gotBytes: 0, off: false, says: [], jump: 0, hits: 0 });
    const game = { input: { dir: { x: 0 }, stack: [], hot: null }, net: { send: (m) => this.toServer(m) }, audio: { play: noop, sfx: noop, tone: noop, noise: noop }, field: { mapId: bot.s.map, heroes: { tick: noop }, resize: noop }, bgmTimer: 0 };
    const g = this.g = new RaceGame(game);
    g.open = () => { g.el = { remove: noop }; g.view = { ready: () => true, track: noop, shake: 0 }; g.hud = { say: (t) => this.says.push(t), off: noop, skill: noop }; g.ui = { show: noop }; };
    g.close = () => { g.el = g.st = null; };
    this.by = {}; const ev = g.ev.bind(g); g.ev = (e) => { if (e[0] === 'h') { const k = `${g.st.ents.find((q) => q.id === e[1])?.f || e[1][0]}${e[2] === 'spin' ? '' : e[2]}`; this.by[k] = (this.by[k] || 0) + 1; } ev(e); }; // 何に 当たったか
    const event = g.event.bind(g); g.event = (e, now) => { if (e[0] === 'b' && e[1] === g.st.me && e[3]) this.turn = T + 8000; event(e, now); }; // 「ほかの 人で」と 出たら ゆずる
    this.fresh(); g.read = () => this.think();
    const conn = bot.s.conn, send = conn.send;
    conn.send = (m) => { send(m); if (this.off) return; if (m.t === 'rc' || m.t === 'setPos') { const c = JSON.stringify(m); this.gotBytes += c.length; this.inn.push([Math.max(this.inn.at(-1)?.[0] || 0, T + down + rng() * jit), JSON.parse(c)]); } };
  }
  fresh() { this.mind = human(this.rng, this.skill, (r, sk) => this.danger(r, sk), (r) => (this.coop ? this.team(r) : null)); this.wait = this.turn = 0; }
  toServer(m) { if (this.off) return; const c = JSON.stringify(m); this.bytes += c.length; this.out.push([Math.max(this.out.at(-1)?.[0] || 0, T + this.up + this.rng() * this.jit), JSON.parse(c)]); }
  step(dt) {
    while (this.out.length && this.out[0][0] <= T) this.world.handle(this.bot.s, this.out.shift()[1], this.bot.conn);
    while (this.inn.length && this.inn[0][0] <= T) { const m = this.inn.shift()[1]; if (m.t === 'setPos') this.g.game.field.mapId = m.map; else this.g.onMsg(m); }
    const g = this.g; if (this.off) return; if (!g.here) { if (g.el) g.close(); return; } if (!g.el) g.open();
    if (!g.st) { if (T - (g.askAt || 0) > 900) { g.askAt = T; g.game.net.send({ t: 'rc', e: [['in']] }); } return; }
    const was = g.st.r?.s, old = new Map([...g.st.ps.values()].map((o) => [o, o.s])); g.tick(dt, T); const s = g.st;
    if (s.ph === 'race' && was && s.r && !s.done) this.jump = Math.max(this.jump, Math.abs(s.r.s - was));
    if (s.ph === 'race' && s.r && g.srv() > s.t0 + 3000) for (const [o, v] of old) if (o !== s.my && v && !o.done) this.other = Math.max(this.other || 0, Math.abs(o.s - v)); // ほかの 人が 1コマで 動いた いちばん 大きい きょり
    const key = `${s.seq}|${s.host}`; if (this.phs !== key) { this.phs = key; if (s.ph !== 'race') this.fresh(); this.act = T + 300 + this.rng() * 900; } if (this.act && T > this.act) { this.act = 0; this.press(s); }
  }
  press(s) { // えらぶ 画面の ボタン
    const g = this.g, P = this.plan, host = s.host === s.me;
    if (s.ph === 'menu' && host) { g.ev(['o', { mode: P.mode || 'family', star: P.star || 1, races: P.races || 1, mission: P.mission, ace: P.ace }]); g.ev(['go']); } else if (s.ph === 'ride') { if (P.ride) g.ev(['r', P.ride]); g.ev(['ok']); } else if (s.ph === 'result' && host) { if (s.res.more) this.act = T + 1500, g.ev(['N']); else if (P.stay) return; else g.ev(['E']), this.act = T + 1500; } g.send(true);
  }
  danger(r, sk) {
    const s = this.g.st, t = this.g.srv(), l = []; if (this.rng() > 0.45 + sk * 0.5) return l;
    for (const e of s.ents) { if (e.by === s.me || e.dead || e.t1 < t || e.k === 'ring' || e.k === 'slash' || e.k === 'hold' || (s.boss && e.by !== 'B')) continue; const p = entAt(e, t); if (e.k === 'tail') { l.push({ x: p.x + e.side * 4, w: 4 }); continue; } const d = p.s - r.s; if (d > -6 && d < (e.k === 'bolt' ? 45 : 75)) l.push({ x: e.tx ?? p.x, w: e.rx }); }
    const b = s.boss; if (b && !r.ram && b.s > r.s - 4 && b.s - r.s < 40 && r.v > b.v - 2) l.push({ x: b.x, w: b.bw * s.T.w });
    return l;
  }
  // 力を 合わせる（coop。ボスを抜く 時）: うまい 人は、助ける 人（全員 … いちばん 後ろ・エース … その 人）の 少し 前まで さがって 風よけに なる。止める … ボスの 少し 後ろで まつ
  mate() { const s = this.g.st, l = [...s.ps.values()].filter((o) => !o.cpu && (o === s.my || o.net) && !o.done && !(o.f & 4096)); return s.opt.mission === 'ace' ? l.find((o) => o.i === s.opt.ace) : l.sort((a, b) => a.s - b.s)[0]; }
  team(r) {
    const s = this.g.st, b = s.boss; if (!b) return null; const out = {}, to = s.opt.mission === 'stop' ? b : this.mate(), d = to && to !== s.my ? r.s - to.s : 0, near = s.opt.mission === 'stop' ? -10 : 30;
    if (d > near && r.s < s.T.len * 0.85 && (to === b || this.plan.arts[to.i] < this.skill)) out.max = Math.max(36, to.v - 2); // さがる のは ゆっくり。さいごは 全力
    if (r.ram && b.s > r.s && b.s - r.s < 40) { out.x = b.x; return out; }
    const f = [...s.ps.values()].filter((o) => o !== s.my && o.net && !o.done && o.s - r.s > 2 && o.s - r.s < 40).sort((a, c) => a.s - c.s)[0]; if (f) out.x = f.x; return out;
  }
  think() {
    const s = this.g.st, r = s.r, i = this.mind(s.T, r, T / 1000), F = s.my.form.form; let skill = false;
    if (s.boss) return { ...i, skill: this.useAt(s, r, F) };
    if (r.gauge >= 1) { this.wait ||= T + 300 + this.rng() * (3500 - 2500 * this.skill); const gap = Math.min(...[...s.ps.values()].filter((o) => o !== s.my && o.s > r.s).map((o) => o.s - r.s)), good = F === 'sweep' ? [...s.ps.values()].some((o) => o !== s.my && Math.abs(o.s - r.s) < 11) : F === 'combo' ? gap < 14 : F === 'shot' ? gap < 90 : true; if (T > this.wait && (good || T > this.wait + 14000)) { skill = true; this.wait = 0; } }
    return { ...i, skill };
  }
  // ボスを抜く 時の 技: とどく 所で 使う。力を 合わせる 人は、回った 家族を すぐ 助け、ボスに きかない 間（おこって いる 間）は まつ
  useAt(s, r, F) {
    const keep = this.coop && s.opt.mission === 'stop' && (s.boss.angry > T || this.turn > T) && F !== 'heal' && F !== 'cheer'; // 止める: 怒って いる 間に 当てると、怒りが はじめから
    if (this.coop && !keep && this.g.down(r)) { if (T < (this.sos ||= T + 250 + this.rng() * 400)) return false; this.sos = this.wait = 0; return true; } this.sos = 0;
    if (r.gauge < 1) return false; this.wait ||= T + 300 + this.rng() * (3500 - 2500 * this.skill); if (T < this.wait) return false;
    const b = s.boss, gap = b.s - r.s, stop = s.opt.mission === 'stop', aid = F === 'heal' || F === 'cheer', late = T > this.wait + 14000;
    const hit = F === 'sweep' ? Math.abs(gap) < 14 : F === 'combo' ? gap > 0 && gap < 14 : F === 'rush' || (aid && stop) ? gap > 4 && gap < 22 : F === 'guard' ? s.ents.some((e) => e.by === 'B' && e.t1 > this.g.srv() && Math.abs(e.s - r.s) < 90) : aid || (gap > -75 && gap < (F === 'shot' ? 90 : 160));
    if (keep && F !== 'guard') return false; if (!late && (!hit || (this.coop && !aid && F !== 'guard' && b.angry > T + 400))) return false; this.wait = 0; return true;
  }
}

export async function withClock(fn) {
  const perf = globalThis.performance, doc = globalThis.document;
  Object.defineProperty(globalThis, 'performance', { value: { now: () => T }, configurable: true, writable: true }); globalThis.document ||= { getElementById: () => null };
  try { return await fn(); } finally { Object.defineProperty(globalThis, 'performance', { value: perf, configurable: true, writable: true }); globalThis.document = doc; }
}
// 通す。opt: { n, mode, star, races, up, down, jit, skill:[…], jobs:[…], seed, maxMin, on(k, play) }
export const playRace = (opt = {}) => withClock(async () => {
  const { n = 2, up = 5, down = 5, jit = 0, skill = 0.5, seed = 1, star = 1, maxMin = 9, on = null, mode = 'family', races = 1, stay = false, mission = 'ace', ace = 0, coop = false } = opt, rng = mul(seed);
  const { world, bots } = opt.crew || await crew(seed, n), t0 = world.now();
  for (const [i, b] of bots.entries()) { if (star > 1) b.s.char.quests = { ...(b.s.char.quests || {}), fdStar: { race: star - 1 } }; if (opt.jobs) b.s.char.job = opt.jobs[i % opt.jobs.length]; b.s.char.vehicles = ['horse', 'carpet']; }
  const run = opt.run || startFdRun(world, bots.map((b) => b.s), 'race', star), ps = bots.map((b, i) => new RaceBot(world, b, { up, down, jit, skill: Array.isArray(skill) ? skill[i] : skill, rng, coop, plan: { mode, star, races, stay, mission, ace, arts: bots.map((_, j) => (Array.isArray(skill) ? skill[j] : skill)), ride: opt.ride } }));
  ps.forEach((p, i) => { p.g.game.field.mapId = bots[i].s.map; });
  const play = { world, bots, ps, run, rng, marks: [], res: [] }; let ph = '', end = 0;
  for (let k = 0; k < maxMin * 3600; k++) {
    T += 1000 / 60; if (k % 3 === 0) await worldTick(world, bots); for (const p of ps) p.step(1000 / 60);
    const st = run.st; if (st && `${st.ph}${st.seq}` !== ph) { ph = `${st.ph}${st.seq}`; play.marks.push([st.ph, Math.round((world.now() - t0) / 1000)]); if (st.ph === 'result') { play.res.push(structuredClone(st.res)); if (stay && !st.res.more) break; } }
    if (on && await on(k, play) === false) break;
    if (run.hall || bots.every((b) => b.gone || b.s.map !== run_map(run))) { if (!end) end = k; if (k - end > 60) break; }
  }
  return { ...play, ok: !!run.hall, sec: Math.round((world.now() - t0) / 1000), st: run.st };
});
const run_map = (run) => (run.slot ? 'famdun_race2' : 'famdun_race');
// 本当に 回線を 切る（本物の サーバーと 同じ「3分は 待つ」）→ もう一度 入る（新しい つなぎ・新しい 画面）
export function cutLine(play, i) { const q = play.ps[i]; q.off = true; q.g.st = q.g.el = null; q.bot.gone = true; play.world.offline = false; play.world.disconnect(q.bot.s, q.bot.s.conn); }
export async function comeBack(play, i, opt) {
  const old = play.ps[i].bot, b = new Bot(play.world, old.name); await b.login(); b.send({ t: 'play', id: old.s.charId || old.char.id }); await b.settle();
  b.s.repelUntil = 1e15; play.bots[i] = b; const q = play.ps[i] = new RaceBot(play.world, b, { rng: play.rng, plan: play.ps[i].plan, skill: play.ps[i].skill, ...opt }); q.g.game.field.mapId = b.s.map; return b;
}
