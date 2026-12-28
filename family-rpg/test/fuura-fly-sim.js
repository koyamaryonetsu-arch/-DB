// 「フウラと飛ぶ」を 画面なしで 流す（test/fuura-fly.test.js と、むずかしさの 測り）。鳥・当たり・息・打ち払いは ほんものの 計算
import { flightOf, secAt, fly, autoFly, touches, easeOf } from '../public/js/shared/fuura-path.js';
import { KINDS, SAFE_MS, SHOT_MS } from '../public/js/shared/data/fuura-fly.js';
import { startFuuraFly, onFuuraFly, tickFuuraFly } from '../public/js/shared/world/fuura-fly.js';

export const seeded = (n) => { let v = n >>> 0; return () => { v = (v + 0x6d2b79f5) >>> 0; let t = Math.imul(v ^ (v >>> 15), 1 | v); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const look = { body: 0, style: 'short', hcol: 'brown', tone: 'light', face: 'brave', color: 0 }, cl1 = (v) => Math.max(-1, Math.min(1, v)), birdOf = (b) => ({ D: b[0], x: b[1], y: b[2], vx: b[3], vy: b[4], v: b[5] });

const calms = new Map(), calm = (F) => { if (!calms.has(F)) calms.set(F, { ...F, secs: F.secs.map((s) => ({ ...s, winds: [] })) }); return calms.get(F); }; // 風の 筋に 気づかない 人の 見え方
// n … 画面の 数・lag … 片道の おくれ（ミリ秒）・skill 手綱の 上手さ 0〜1・guard 守りの 上手さ 0〜1・helpers … いっしょに 歩く 仲間
export function makeSky({ n = 1, seed = 1, lag = 40, skill = 0.7, guard = 0.6, helpers = 0 } = {}) {
  const rnd = seeded(seed), T = { t: 1e6 }, mail = [], people = [];
  const world = { now: () => T.t, runs: new Map(), sessions: new Map(), rng: { next: rnd }, send: (s, m) => { if (s.conn) { const c = s.cl, d = JSON.parse(JSON.stringify(m)); mail.push([T.t + c.lag, () => c.get(d)]); } } };
  const run = { id: 'r1', world, aborted: false, parts: [], init: null, get everyone() { return people.map((c) => c.s).filter((s) => s.runId === 'r1'); }, partyNow: () => ({ helpers: Array.from({ length: helpers }, (_, i) => ({ name: `仲間${i}`, look, job: 'warrior', equip: {} })) }) }; world.runs.set('r1', run);
  const join = (o = {}) => {
    const i = people.length, s = { charId: `c${i}`, id: `s${i}`, inWorld: true, away: false, conn: { fly: 1 }, char: { name: `人${i}`, look, job: 'warrior', equip: {}, flags: {} }, map: 'm', partyId: 'p', runId: 'r1', busy: 'script' };
    const c = { s, lag, skill, guard, st: null, ended: false, idle: false, freeze: false, slow: false, sentAt: 0, noise: [0, 0], think: 0, wrong: new Map(), hits: 0, in: { x: 0, y: 0 }, falls: 0, ...o }; s.cl = c; people.push(c); world.sessions.set(s.id, s); run.init ||= s;
    c.send = (m) => { if (s.conn && !c.freeze) mail.push([T.t + c.lag, () => s.conn && onFuuraFly(world, s, { t: 'ff', ...m })]); };
    c.get = (m) => {
      if (c.freeze) return; if (m.k === 'end') { c.ended = true; c.st = null; return; }
      if (m.k === 'in') { const mine = c.st?.no === m.no && c.st.rein === m.me && m.rein === m.me; c.st = { ...m, F: flightOf(m.fly), gone: new Map(m.gone), hits: new Set(), safe: 0, at: T.t, p: mine ? c.st.p : birdOf(m.p) }; if (m.ph === 'load' && !c.slow) c.send({ no: m.no, e: [['L']] }); return; }
      const q = c.st; if (!q || m.k !== 's' || m.no !== q.no) return; q.b = m.b; if (q.rein !== q.me) q.p = birdOf(m.p);
      for (const e of m.e || []) { if (e[0] === 'R') q.rein = e[1]; if (e[0] === 'F') { q.ph = 'fall'; c.falls++; } if (e[0] === 'O') q.ph = 'out'; if (e[0] === 'o') q.dyn.push(e[1]); if (e[0] === 'h' || (e[0] === 'z' && e[2] && e[4])) q.gone.set(e[0] === 'h' ? e[1] : e[2], 99); }
    };
    c.step = (dt) => {
      const q = c.st; if (!q || c.freeze || !s.conn) return; const S = secAt(q.F, q.p.D), ev = [], all = [...S.things.filter((o) => o.h >= easeOf(q.fails)), ...(q.F.secs[S.k + 1]?.things || []), ...q.dyn].filter((o) => !(q.gone.get(o.id) >= (KINDS[o.k].hp || 99)) && !q.hits.has(o.id));
      if (q.ph === 'fly' && q.rein === q.me) { // 手綱: 上手さで、見える 遠さ・考える 間・手の ぶれ・物の 所の 見まちがい・風の 筋に 気づくかが かわる。idle … さわらない（フウラが 自分で 飛ぶ）
        const k = c.idle ? 1 : c.skill; c.think -= dt; if (c.think <= 0) { c.think = c.idle ? 0 : 90 + 420 * (1 - k); c.noise = [(rnd() - 0.5) * 1.7 * (1 - k), (rnd() - 0.5) * 1.5 * (1 - k)]; const e = 1 - k, w = autoFly(c.idle || rnd() < k ? q.F : calm(q.F), q.p, all.filter((o) => o.d - q.p.D < 14 + 34 * k).map((o) => { const g = c.wrong.get(o.id) || [(rnd() + rnd() - 1) * 4.5 * e, (rnd() + rnd() - 1) * 3.5 * e]; c.wrong.set(o.id, g); return c.idle ? o : { ...o, x: o.x + g[0], y: o.y + g[1] }; }), T.t); c.in = { x: cl1(w.x + c.noise[0]), y: cl1(w.y + c.noise[1]) }; }
        for (let j = 0; j < 3; j++) { const D0 = q.p.D; fly(q.p, c.in, dt / 3000, q.F, { slow: T.t < q.safe }); if (T.t < q.safe || T.t - q.at < 1500) continue; const o = all.find((z) => z.d > D0 - 0.5 && z.d <= q.p.D + 0.5 && !q.hits.has(z.id) && touches(z, q.p, q.p.D, T.t)); if (o) { c.hits++; ev.push(['h', o.id]); q.hits.add(o.id); q.safe = T.t + SAFE_MS; } }
      } else if (q.ph === 'fly' && !c.idle && T.t - (c.shotAt || 0) > SHOT_MS + 700 * (1 - c.guard) && rnd() < 0.1 + c.guard * 0.5) { // 守り: 近くて 当たりそうな 物から
        c.shotAt = T.t; const l = all.filter((o) => KINDS[o.k].hp && o.d - q.p.D > 6 && o.d - q.p.D < 90).map((o) => [o.d - q.p.D + 8 * Math.hypot(o.x - q.p.x, o.y - q.p.y), o]).sort((a, b) => a[0] - b[0]); ev.push(['z', rnd() < 0.35 + 0.6 * c.guard ? l[0]?.[1].id || null : null]);
      }
      if (T.t - c.sentAt > 85 || ev.length) { c.sentAt = T.t; const p = q.p; c.send({ no: q.no, ...(q.rein === q.me ? { p: [p.D, p.x, p.y, p.vx, p.vy, p.v, c.idle ? 1 : 0] } : {}), ...(ev.length ? { e: ev } : {}) }); }
    };
    return c;
  };
  for (let i = 0; i < n; i++) join();
  const sky = { world, run, people, T, join, res: undefined, state: () => [...(world.flies?.values() || [])][0] };
  sky.start = () => { startFuuraFly(world, run, 'c18a').then((r) => { sky.res = r; }); };
  sky.go = async (ms, till = () => false) => { // ms ミリ秒 進める（終わるか、till が true に なるまで）→ 終わりの 答え
    for (const e = T.t + ms; T.t < e && sky.res === undefined && !till(); ) { T.t += 50; for (let i = 0; i < mail.length; ) if (mail[i][0] <= T.t) mail.splice(i, 1)[0][1](); else i++; for (const c of people) c.step(50); tickFuuraFly(world, 50); if (!sky.state()) await null; } await null; if (sky.res !== undefined) while (mail.length) mail.shift()[1](); return sky.res;
  };
  return sky;
}
