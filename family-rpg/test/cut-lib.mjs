// テスト用の 道具: 1つの 幕を「すべての 段で 切る → もどる」（使い方は test/cut-every.mjs・短い 版は test/cut-every.test.js）
//   切る 所 … 台本の 1束（flush）を 受けとった 所・戦いが 始まった／終わった 所・遊び（world/qv-scenes*.js）の ようすが かわった 所。ぜんぶ
//   もどり方 … quick: すぐ / late: 約3分（world.awayMs）より 長く たってから / boot: サーバーを 起動し直してから（セーブの 写しから 新しい 世界）
//             gone: もう1人が 切れた まま もどらない（2人の 時だけ。のこった 先頭が 1人で 進める か）
//   だれが … 1人の 時は その 人。2人の 時は 先頭（物語の 持ち主）と もう1人の それぞれ（物を 持って いる 人は どちらかなので、かならず 入る）
//   もどった あとは、セーブの ようす（旗）だけを 見て、まだの 段から 自分で 進める（幕の 表 test/cut-acts-*.mjs）
// 見る 物: 進めなく なる（stuck）・場面が とぶ（skip）・ごほうびの 数が ちがう（reward）・目標の 文が 古い（objective）・もう1人が 動けない（frozen）・台本の エラー（error）
import { MAPS, isBlocked, canStand, condOk } from '../public/js/shared/maps/index.js';
import { ScriptRun } from '../public/js/shared/world/scripts.js';
import { repairObjective } from '../public/js/shared/data/progress.js';
import { addPlayer, fixedWorld, play } from './c9a-play.js';
import { Bot, tickN } from './helpers.js';

export const MODES = ['quick', 'late', 'boot', 'gone'];
class Cut extends Error {}
class Stuck extends Error {}
const NAMES = {}; // 場所ごとに ちがう 名前（同じ 名前は 聞き直される）
const clone = (o) => JSON.parse(JSON.stringify(o));
const D4 = [[0, 1], [1, 0], [-1, 0], [0, -1]];

// ───── ごほうびの 段を 数える（台本の 'item'・'gold' が 本当に 動いた 回数）─────
const GIVES = new Set(['item', 'gold', 'recruit', 'wagon']);
let gives = null;
const runSteps0 = ScriptRun.prototype.runSteps;
ScriptRun.prototype.runSteps = async function (steps) {
  if (!gives) return runSteps0.call(this, steps);
  for (const st of steps) {
    if (this.aborted) return;
    await runSteps0.call(this, [st]);
    if (GIVES.has(st[0])) gives.push(st.slice(0, 3).join(' '));
  }
};

// ───── 今の ようすの 短い しるし ─────
const TIMER = /^(t|a|b|i|pair|cx|lt|ltAt|step|x|y|vx|vy|hx|hy|sec|ms|at|now|wait|roll|nt|beat|.*(T|At|Ms))$/;
function shape(st) {
  const out = [];
  for (const [k, v] of Object.entries(st || {})) {
    if (TIMER.test(k)) continue;
    if (v instanceof Set || v instanceof Map) out.push(`${k}#${v.size}`);
    else if (Array.isArray(v)) {
      let n = 0;
      for (const q of v) if (q && typeof q === 'object') for (const [a, b] of Object.entries(q)) if (typeof b === 'boolean' && b) n += a.length;
      out.push(`${k}[${v.length}.${n}]`);
    } else if (typeof v === 'string' || typeof v === 'boolean') out.push(`${k}=${v}`);
    else if (Number.isInteger(v) && Math.abs(v) < 50) out.push(`${k}=${v}`);
  }
  return out.join(' ');
}
const SPARE = new Set(['c15a_ck', 'c16d_m5']); // のこっても 何も おきない しるし。c16d_m5 … とびらの 場面を さいごまで 見た（なければ、もう 一度 とびらの 前で 見られる だけ）
const flagsOn = (c) => Object.keys(c.flags).filter((k) => c.flags[k] && !SPARE.has(k)).sort();
const bag = (c) => {
  const o = {};
  for (const e of c.items || []) o[e.id] = (o[e.id] || 0) + (e.n || 1);
  for (const [k, n] of Object.entries(c.bag || {})) if (typeof n === 'number') o[k] = (o[k] || 0) + n;
  for (const k of c.keyItems || []) o[`key:${k}`] = 1;
  for (const g of c.gear || []) { const id = typeof g === 'string' ? g : g.id; o[id] = (o[id] || 0) + 1; }
  for (const v of c.vehicles || []) o[`ride:${v}`] = 1;
  return o;
};
const diffBag = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => (a[k] || 0) !== (b[k] || 0)).map((k) => `${k} ${a[k] || 0}→${b[k] || 0}`);
const count = (l) => { const m = new Map(); for (const q of l) m.set(q, (m.get(q) || 0) + 1); return m; };

// ───── 1つの 世界で 遊ぶ 人たち ─────
class Ctx {
  constructor(act, two) { this.act = act; this.two = two; this.n = 0; this.cutAt = 0; this.points = []; this.read = new Set(); this.names = []; this.stage = ''; this.fresh = false; this.err = []; this.budget = act.max || 6000; }

  static async fromStart(act, two, seed) {
    const x = new Ctx(act, two);
    x.world = fixedWorld(seed, { offline: false, storage: { save: (d) => { x.saved = clone(d); } } });
    const names = two ? ['ソラ', 'ハナ'] : ['ソラ'];
    x.ids = [];
    for (const n of names) { const P = await addPlayer(x.world, n, act.upto, act.flags, 'warrior'); x.ids.push(P.c.id); P.c.objective = act.objective ? act.objective((f) => !!P.c.flags[f]) : P.c.objective; act.setup?.(x.world, P.c); x.world.leaveWorld(P.bot.s); }
    return x.world.data;
  }

  static async load(act, two, seed, data, ids) {
    const x = new Ctx(act, two);
    x.ids = ids;
    x.boot(seed, data);
    for (let i = 0; i < ids.length; i++) await x.join(i);
    for (let i = 0; i < 4; i++) { for (const b of x.bots) b.flushQueue(); await tickN(x.world, 1); }
    await x.group();
    return x;
  }

  boot(seed, data) {
    this.seed = seed;
    this.world = fixedWorld(seed, { offline: false, data: clone(data), storage: { save: (d) => { this.saved = clone(d); } } });
    const tick0 = this.world.tick;
    let last = '';
    this.world.tick = (dt) => {
      const r = tick0(dt);
      if (++this.spent > this.budget) { this.spent = 0; throw new Stuck('時間が かかりすぎる'); }
      let now = '';
      for (const g of this.world.qvScenes?.values() || []) now += `${g.id}: ${shape(g.st)}; `;
      if (now !== last) { last = now; if (now) this.point(null, 'qs', now); }
      return r;
    };
    this.spent = 0;
    this.bots = [];
  }

  // つなぐ（新しい 通信・同じ 冒険）
  async join(i) {
    const b = new Bot(this.world, `b${i}`), x = this, on = b.onMsg.bind(b);
    b.onMsg = (m) => {
      const n = b.queue.length;
      if (m.t === 'script' && m.spectator && b === x.bots[0]) x.seen(m); // 見て いるだけの 人にも 場面は 出る
      if (m.t === 'script' && !m.spectator) { const last = m.steps.at(-1); if (last?.[0] === 'choice') b.choice = x.pick(last, b); if (last?.[0] === 'nameLand') b.landText = NAMES[last[1]] ||= `テスト${'あいうえおかきくけこさしすせそ'[Object.keys(NAMES).length]}`; if (last?.[0] === 'askText') b.text = 'テスト'; }
      on(m);
      for (let k = n; k < b.queue.length; k++) b.queue[k].tag = m;
    };
    b.flushQueue = () => {
      while (b.queue.length) {
        const f = b.queue.shift(), m = f.tag;
        if (m && !m.again) try { x.point(b, m.t, m); } catch (e) { b.queue.unshift(f); throw e; } // 切れた 人の 返事は とどかない・ほかの 人は この あと 返す
        f();
        if (m?.t === 'script' && b === x.bots[0]) x.seen(m);
      }
    };
    await b.login();
    b.send({ t: 'play', id: this.ids[i] });
    b.s.repelUntil = 1e15;
    this.bots[i] = b;
    return b;
  }

  seen(m) { for (const st of m.steps) if (['say', 'choice', 'chapter', 'nameLand', 'landShown', 'showMon', 'roll', 'dish'].includes(st[0])) this.read.add(st[0] === 'say' ? `${st[1] || ''}「${st[2]}」` : `[${st[0]}] ${typeof st[1] === 'string' ? st[1] : ''}`.trim()); }

  // えらぶ: 幕の 表の picks（[文の 一部, 番号 か 関数]）、手が 決めた 番号（want）、なければ 0
  pick(last) {
    const h = (this.act.picks || []).find(([t]) => String(last[1]).includes(t));
    const v = h ? (typeof h[1] === 'function' ? h[1](last, this) : h[1]) : this.want ?? 0;
    return Math.min(v, last[2].length - 1);
  }

  async group() {
    if (this.bots.length < 2) return;
    const [a, b] = this.bots, w = this.world;
    if (a.s.partyId && a.s.partyId === b.s.partyId && w.parties.get(a.s.partyId)?.leader === a.s.id) return;
    for (const q of this.bots) if (q.s.partyId && (w.parties.get(q.s.partyId)?.members.length > 1 || q === b)) q.send({ t: 'party', action: 'leave' });
    a.send({ t: 'party', action: 'invite', sid: b.s.id });
    b.send({ t: 'party', action: 'accept' });
    if (!a.s.partyId || a.s.partyId !== b.s.partyId || w.parties.get(a.s.partyId)?.leader !== a.s.id) this.err.push('組に もどれない');
  }

  get bot() { return this.bots[0]; }
  get s() { return this.bots[0].s; }
  get c() { return this.world.data.characters[this.ids[0]]; }
  get data() { return this.world.data; }
  f = (k) => !!this.c.flags[k];
  get opts() { return { bots: this.bots.slice(1), max: this.budget, fought: this.fought ||= [] }; }
  scene(id) { return this.world.qvScenes?.get(`${this.ids[0]}:${id}`); }

  // 切る 所（ここを 通った 数を 数える）
  point(b, kind, m) {
    if (this.quiet_) return;
    this.n++;
    if (!this.cutAt) { this.points.push({ n: this.n, kind, label: this.label(kind, m), flags: flagsOn(this.c).length }); return; }
    if (this.n === this.cutAt) { this.cutLabel = this.label(kind, m); throw new Cut(); }
  }

  label(kind, m) {
    if (kind === 'qs') return `遊び ${m.slice(0, 110)}`;
    if (kind !== 'script') return kind === 'battleStart' ? '戦いの 始まり' : kind === 'battleEnd' ? '戦いの 終わり' : kind;
    const t = m.steps.filter((q) => q[0] === 'say' || q[0] === 'choice').map((q) => (q[0] === 'say' ? q[2] : `？${q[1]}`));
    return `台本 ${this.world.runs.get(m.runId)?.meta?.scriptId || ''} #${m.n} ${String(t[0] || m.steps.map((q) => q[0]).slice(0, 3).join(',')).replace(/\n/g, '／').slice(0, 34)}`;
  }

  // ── 手 ──
  async quiet() { await play(this.bot, this.opts); }
  async steps(n = 1) { for (let i = 0; i < n; i++) { for (const b of this.bots) b.flushQueue(); await tickN(this.world, 1); for (const b of this.bots) b.flushQueue(); if (this.world.battles.size) await this.quiet(); } }
  // 行ける 所か（もどって はじめての 移動だけ しらべる）
  reach(map, x, y, from = this.s) { return canReach(this.world.hasFlagFn(this.s), from, { map, x, y }); }
  async place(map, x, y, dir = 'up') {
    if (this.fresh) { this.fresh = false; this.firstGo = { from: { map: this.s.map, x: this.s.x, y: this.s.y }, to: { map, x, y }, ok: this.reach(map, x, y) }; }
    const has = this.world.hasFlagFn(this.s), M = MAPS[map];
    for (const [i, b] of this.bots.entries()) {
      if (b.s.busy) await this.quiet();
      const q = i ? [[x + 1, y], [x - 1, y], [x, y + 1], [x, y]].find(([a, d]) => canStand(M, a + 0.5, d + 0.5, has)) || [x, y] : [x, y];
      this.world.placeSession(b.s, map, q[0] + 0.5, q[1] + 0.5, dir, true);
    }
    await this.quiet();
  }
  async stepOn(x, y, dir = 'up', b = this.bot) {
    b.x = x + 0.5; b.y = y + 0.5;
    b.send({ t: 'move', x: b.x, y: b.y, dir, moving: true, seq: b.s.posSeq });
    await tickN(this.world, 1);
    await this.quiet();
  }
  // となりに 置いて から ふむ
  async enter(map, near, p) { await this.place(map, near.x, near.y); if (this.s.map === map) await this.stepOn(p.x, p.y); }
  side(map, x, y) { const has = this.world.hasFlagFn(this.s), l = D4.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => canStand(MAPS[map], a + 0.5, b + 0.5, has)); if (!l.length) throw new Stuck(`${map} ${x},${y} の となりに 立てない`); return l[0]; }
  async talk(map, id, choice = 0) {
    const n = MAPS[map].npcById[id];
    if (!condOk(n.show, this.world.hasFlagFn(this.s))) throw new Stuck(`${id} が いない`);
    const [x, y] = this.side(map, Math.floor(n.x), Math.floor(n.y));
    await this.place(map, x, y);
    if (this.s.map !== map) return;
    this.want = choice;
    this.bot.send({ t: 'interact', kind: 'npc', id });
    await this.quiet();
    this.want = 0;
  }
  async touch(map, p, choice = 0) {
    const [x, y] = this.side(map, p.x, p.y);
    await this.place(map, x, y);
    if (this.s.map !== map) return;
    this.want = choice;
    this.bot.send({ t: 'interact', kind: 'tile', x: p.x, y: p.y });
    await this.quiet();
    this.want = 0;
  }
  // しるしが 立つまで 毎回 fn
  async until(done, fn, max = 6000) { for (let i = 0; i < max && !done(); i++) { await fn?.(i); await this.steps(); if (this.bots.some((b) => b.s.busy) || this.world.battles.size) await this.quiet(); } }

  // ── 切って もどる ──
  async cut(mode, who) {
    const w = this.world, v = this.bots[who], other = this.bots.filter((b) => b !== v);
    this.quiet_ = true;
    this.at = { map: v.s.map, x: v.s.x, y: v.s.y };
    if (mode === 'boot') {
      w.dirty = true;
      w.saveNow();
      this.boot(this.seed, this.saved);
      this.quiet_ = true;
      for (let i = 0; i < this.ids.length; i++) await this.join(i);
    } else {
      v.queue = [];
      w.disconnect(v.s, v.conn);
      const flush = () => { for (const b of other) b.flushQueue(); };
      if (mode === 'quick') for (let i = 0; i < 4; i++) { flush(); await tickN(w, 1); }
      else {
        for (let i = 0; i < w.awayMs / 1000 + 20; i++) { this.spent = 0; flush(); await tickN(w, 1, 1000); }
        for (const b of other) if (b.s.busy || b.s.runId) this.err.push(`もう1人が 動けない（${b.s.busy}）`);
      }
      if (mode === 'gone') { this.bots = other; this.fresh = false; } else await this.join(who);
    }
    this.spent = 0;
    await this.settle();
    await this.group();
    await this.settle();
    this.quiet_ = false;
    this.fresh = mode !== 'gone';
  }
  async settle() { for (let i = 0; i < 40; i++) { for (const b of this.bots) b.flushQueue(); await tickN(this.world, 1); } await this.quiet(); }

  // 1つの 段（できるまで 3回 まで。1回 できない だけの 時は、しらべ直す・もう一度 行く で 進める か を 見る）
  async runStage(st) {
    this.stage = st.name;
    for (let i = 0; i < 4; i++) {
      if (st.done(this.f, this)) return true;
      this.spent = 0;
      try { await st.run(this, i); await this.quiet(); } catch (e) {
        if (e instanceof Cut) throw e;
        this.lastErr = e instanceof Stuck ? e.message : `${e.message}`.split('\n')[0];
        this.spent = 0;
        await this.quiet().catch((e2) => { if (e2 instanceof Cut) throw e2; });
      }
    }
    return !!st.done(this.f, this);
  }
}

// 出入り口も 通って、歩いて 行けるか（人は よけられる 物と みる）
export function canReach(has, from, to) {
  const seen = new Set(), q = [[from.map, Math.floor(from.x), Math.floor(from.y)]], key = (m, x, y) => `${m}:${x}:${y}`;
  seen.add(key(...q[0]));
  for (let i = 0; i < q.length && i < 120000; i++) {
    const [id, x, y] = q[i], m = MAPS[id];
    if (id === to.map && Math.abs(x - to.x) + Math.abs(y - to.y) <= 1) return true;
    for (const [dx, dy] of D4) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || seen.has(key(id, nx, ny))) continue;
      seen.add(key(id, nx, ny));
      const w = m.warpAt.get(ny * m.w + nx);
      if (w && condOk(w.show, has) && MAPS[w.to?.map]) { const t = [w.to.map, Math.floor(w.to.x), Math.floor(w.to.y)]; if (!seen.has(key(...t))) { seen.add(key(...t)); q.push(t); } continue; }
      if (isBlocked(m, nx, ny, has)) continue;
      q.push([id, nx, ny]);
    }
  }
  return false;
}

// ───── 切らない 通し（くらべる もと）─────
const solo = (t) => { const [f, q, m] = JSON.parse(t); return JSON.stringify([f[0], q[0], m]); }; // 先頭の 人だけ
const sig = (x) => JSON.stringify([x.ids.map((id) => flagsOn(x.data.characters[id])), x.ids.map((id) => questsOf(x.data.characters[id])), x.s.map]);
const questsOf = (c) => Object.entries(c.quests || {}).filter(([, v]) => v).sort();
export async function golden(act, two, seed = 9100) {
  let data = clone(await Ctx.fromStart(act, two, seed));
  const ids = Object.keys(data.characters), out = [];
  for (const [i, st] of act.stages.entries()) {
    const x = await Ctx.load(act, two, seed + i, data, ids);
    await x.settle();
    x.n = 0; x.points = []; x.read.clear(); gives = [];
    const t0 = Date.now(), before = data;
    const from = { map: x.s.map, x: x.s.x, y: x.s.y };
    let ok; try { ok = await x.runStage(st); } catch (e) { ok = false; x.lastErr = e.message; }
    if (!ok) throw new Error(`切らない 通しが 止まる: ${act.id} ${st.name}: ${x.lastErr || ''} 旗 ${flagsOn(x.c).filter((f) => f.startsWith(act.id.slice(0, 3))).join(' ')} 所 ${x.s.map} ${x.s.x},${x.s.y}`);
    await x.settle();
    x.world.dirty = true; x.world.saveNow();
    data = x.saved;
    out.push({ st, i, before, from, after: { sig: sig(x), at: { map: x.s.map, x: Math.floor(x.s.x), y: Math.floor(x.s.y) }, obj: x.c.objective, bags: ids.map((id) => bag(data.characters[id])), gold: ids.map((id) => data.characters[id].gold), gives: gives.slice(), flags: flagsOn(x.c) }, points: x.points, read: new Set(x.read), ms: Date.now() - t0, seed: seed + i });
    gives = null;
  }
  return { ids, stages: out };
}

// 段が 多い 所: しるしが かわる 前後・受け渡し（遊びの ようすが かわる 所）・話の はじめと おわり を 先に。のこりは 間を あけて
export function choose(points, max = Infinity) {
  if (points.length <= max) return points.map((p) => p.n);
  const pr = new Map(), up = (n, v) => { if (n >= 1 && n <= points.length) pr.set(n, Math.max(pr.get(n) || 0, v)); };
  const shapes = new Set();
  points.forEach((p, i) => {
    up(p.n, 0);
    if (i && p.flags !== points[i - 1].flags) { up(p.n, 5); up(p.n - 1, 5); up(p.n + 1, 3); }
    if (/^戦い/.test(p.label)) up(p.n, 4);
    if (p.kind === 'qs') { const s = p.label.replace(/\d+/g, '0'); if (!shapes.has(s)) { shapes.add(s); up(p.n, 4); up(p.n + 1, 2); } }
  });
  up(1, 4); up(points.length, 4);
  const l = [...pr].sort((a, b) => b[1] - a[1] || ((a[0] * 7919) % 101) - ((b[0] * 7919) % 101)).slice(0, max).map((e) => e[0]);
  return l.sort((a, b) => a - b);
}

// ───── 1つの 試し ─────
export async function trial(act, G, gi, n, mode, who, two, memo) {
  const g = G.stages[gi], x = await Ctx.load(act, two, g.seed, g.before, G.ids), found = [];
  const add = (kind, text) => found.push({ kind, text });
  const err0 = console.error, warn = [];
  console.error = (...a) => warn.push(a.map((q) => (q instanceof Error ? q.stack.split('\n').slice(0, 2).join(' ') : String(q))).join(' ').slice(0, 260));
  try {
    await x.settle();
    x.n = 0; x.read.clear(); gives = []; x.cutAt = n;
    let cut = false;
    try { await x.runStage(g.st); } catch (e) { if (!(e instanceof Cut)) throw e; cut = true; }
    if (!cut) return { miss: true, found };
    await x.cut(mode, who);
    // もどって すぐ の 目標（入り直しの なおしの あと）
    if (act.objective && !act.objOff?.(x)) { const want = act.objective(x.f); if (x.c.objective !== want) add('objective', `もどった 時の 目標「${x.c.objective}」／旗は「${want}」`); }
    let st = null, same = false;
    for (let i = gi; i < G.stages.length; i++) {
      const q = G.stages[i], ok = await x.runStage(q.st);
      if (!ok) { add('stuck', `「${q.st.name}」から 進めない: ${x.lastErr || ''} 所 ${x.s.map} ${x.s.x.toFixed(1)},${x.s.y.toFixed(1)}${x.s.busy ? ` busy=${x.s.busy}` : ''}`); break; }
      await x.settle();
      const now = sig(x), key = `${i}|${mode === 'gone' ? 'gone' : ''}${now}`;
      if (i === gi || !same) {
        if (mode === 'gone' ? solo(now) === solo(q.after.sig) : now === q.after.sig) { same = true; st = i; }
      }
      if (same) break;
      if (memo?.has(key)) { if (memo.get(key)) add('stuck', memo.get(key)); break; }
      (x.keys ||= []).push(key);
      if (i === G.stages.length - 1) { const a = new Set(q.after.flags), b = new Set(flagsOn(x.c)); if (a.size !== b.size || [...a].some((f) => !b.has(f)) || (canReach(x.f, q.from, q.after.at) && !canReach(x.f, x.s, q.after.at))) add('state', `おわりの 旗が ちがう: ない ${[...a].filter((f) => !b.has(f)).join(' ') || 'なし'}／よけい ${[...b].filter((f) => !a.has(f)).join(' ') || 'なし'}${x.s.map !== JSON.parse(q.after.sig)[2] ? `／所 ${x.s.map}` : ''}`); st = i; }
    }
    // 戦いの とちゅうで 長く 切れると、ひとりでに 負けて、最後の 休み所へ もどる・お金が 半分に なる（ゲームの 決まり）
    const lostFight = mode === 'late' && x.cutLabel === '戦いの 始まり';
    const stuck = found.find((q) => q.kind === 'stuck');
    for (const k of x.keys || []) memo?.set(k, stuck ? stuck.text : '');
    // もどった 所から 歩いて 行けるか（切らない 時は 行ける のに）
    if (x.firstGo && !x.firstGo.ok && !lostFight && !g.st.wet && (canReach(x.f, g.from, x.firstGo.to))) add('far', `もどった 所（${x.firstGo.from.map} ${Math.floor(x.firstGo.from.x)},${Math.floor(x.firstGo.from.y)}）から ${x.firstGo.to.map} ${x.firstGo.to.x},${x.firstGo.to.y} へ 歩いて 行けない`);
    if (!stuck && st !== null) {
      const gs = G.stages.slice(gi, st + 1), last = gs.at(-1).after;
      const lines = new Set(gs.flatMap((q) => [...q.read])), lost = [...lines].filter((t) => !x.read.has(t));
      if (lost.length) add('skip', `${lost.length}行 見られない: ${lost.slice(0, 2).join(' ').replace(/\n/g, '／').slice(0, 90)}`);
      const a = count(gs.flatMap((q) => q.after.gives)), b = count(gives);
      for (const k of new Set([...a.keys(), ...b.keys()])) if ((a.get(k) || 0) !== (b.get(k) || 0)) add('reward', `${k}: ${a.get(k) || 0}回 → ${b.get(k) || 0}回`);
      G.ids.slice(0, mode === 'gone' ? 1 : 2).forEach((id, k) => { const d = diffBag(last.bags[k], bag(x.data.characters[id])); if (d.length) add('bag', `${k ? 'もう1人の ' : ''}持ち物 ${d.slice(0, 5).join('・')}`); const gold = x.data.characters[id].gold - last.gold[k]; if (gold && !lostFight) add('bag', `${k ? 'もう1人の ' : ''}お金 ${gold > 0 ? '+' : ''}${gold}`); });
      if (x.c.objective !== last.obj) add('objective', `進めた あとの 目標「${x.c.objective}」／切らない 時「${last.obj}」`);
    }
    for (const e of x.err) add(/動けない/.test(e) ? 'frozen' : 'error', e);
    for (const e of new Set(warn)) add('error', e);
    return { label: x.cutLabel, found };
  } catch (e) {
    add('error', `道具が 止まった: ${e.stack.split('\n').slice(0, 3).join(' ')}`);
    return { label: x.cutLabel, found };
  } finally { console.error = err0; gives = null; }
}

// ───── 幕 まるごと ─────
export async function sweep(act, { two = false, max = Infinity, modes = MODES, only = null, whos = null, seed = 9100, log = () => {} } = {}) {
  const t0 = Date.now(), G = await golden(act, two, seed), memo = new Map(), rows = [];
  log(`${act.id}${two ? '（2人）' : ''} 切らない 通し ${Date.now() - t0}ms: ${G.stages.map((g) => `${g.st.name} ${g.points.length}`).join('・')}`);
  let trials = 0, missed = 0;
  for (const [gi, g] of G.stages.entries()) {
    if (only && !only.includes(g.st.name)) continue;
    for (const n of choose(g.points, max)) for (const who of whos || (two ? [0, 1] : [0])) for (const mode of modes) {
      if ((mode === 'boot' && who) || (mode === 'gone' && !who)) continue; // 起動し直しは みんな 切れる・もどらないのは もう1人だけ
      const r = await trial(act, G, gi, n, mode, who, two, memo);
      trials++;
      if (r.miss) { missed++; continue; }
      for (const q of r.found) rows.push({ act: act.id, stage: g.st.name, n, of: g.points.length, mode, who, label: r.label, ...q });
    }
    log(`  ${g.st.name}: ${choose(g.points, max).length}/${g.points.length}か所 すんだ（${Math.round((Date.now() - t0) / 1000)}秒）見つけた ${rows.filter((r) => r.stage === g.st.name).length}`);
  }
  return { act: act.id, two, trials, missed, rows, sec: Math.round((Date.now() - t0) / 1000), points: G.stages.reduce((a, g) => a + g.points.length, 0), G };
}
export { repairObjective };
