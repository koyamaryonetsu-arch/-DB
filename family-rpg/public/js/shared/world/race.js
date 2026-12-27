// 家族ダンジョンの 3つ目「レース」の サーバー（表 data/race*.js・計算 race-phys.js・画面 client/race.js）
//   画面が 決める: 自分の 走り・自分が 当たったか・技を 使った 時（通信の おくれで 理不尽に ならない）
//   サーバーが 決める: 進み（えらぶ → じゅんび → レース → 結果）・相手役・ボス・順位と 点・記録
//   切れた 人は、もどるまで サーバーが かわりに 走る（だれも 待たせない）。えらぶ 人（host）が 切れたら、つぎの 人に かわる
//   戦い・仲間・持ち物には さわらない（ようすは run.st だけ）
//
//   画面 → サーバー { t: 'rc', k?: 'ping', c, n: サーバーの 時こく（見つもり）, no: 何レース目, p: [s, x, y, v, vx, しるし, ゲージ], e: [...] }
//     e: ['s', 何回目, 時こく, s, x, v, 前の 相手] 技 ／ ['h', 物の id, 'spin'|'slow'|'block'] 当たった ／ ['B'] 突進が ボスに 当たった ／ ['F', ミリ秒] ゴール
//        ['o', { mode, star, races }] えらぶ ／ ['go'] 乗り物へ ／ ['r', 乗り物] ／ ['k', 職業と 装備] ／ ['ok'] ／ ['L'] 絵の じゅんびが できた ／ ['N'] つぎへ ／ ['M'] もう一度 ／ ['E'] 広間へ ／ ['in'] はじめから 送って ／ ['q'] 自分だけ やめる
//   サーバー → 画面 { t: 'rc', k: 'in', … 全部 }（はじめ・もどった 時・場面が かわった 時）／ { k: 's', n, p, b?, e? }（0.1秒ごと）／ { k: 'pong', c, n }
import { COURSES, SEG, planOf, POINTS, RACERS, RACE_MAPS, RIVALS } from '../data/race.js';
import { raceRides, statOf } from '../data/race-rides.js';
import { entsOf, entAt, entHits, selfSkill, HOLD_S } from '../data/race-skills.js';
import { BOSSES, bossEnts, WIND, STAGGER, ANGRY } from '../data/race-boss.js';
import { buildTrack, newRacer, stepRacer, hitRacer, slowRacer, bumpRacer, drive, topOf, cl } from '../race-phys.js';
import { jobSign } from '../data/job-signs.js';
import { tierFx } from '../data/job-tier.js';
import { fdOf, openStar } from '../data/family-dungeon.js';
import { bestOf, markBest, markClear, clearedOf } from '../data/fd-record.js';
import { FD_GAMES, fdRunOf, fdInside, endFd, leaveFd } from './family-dungeon.js';
import { equipLook } from './world.js';
import { worn } from '../worn.js'; // 出発の 前に 選んだ 職業と 装備
import { rideStage } from './c15a-steps.js';
import { wearPick, kitKnows } from './fd-kit.js';
import { notePick, NO_PICK } from '../fd-kit.js';

export const RIDE_MS = 60000, LOAD_MS = 12000, LONG_MS = 7000, START_MS = 4200, SNAP = 100, GONE = 1500, LOST = 6000, AFTER_MS = 40000, NEXT_MS = 25000;
const DT = 1 / 30, r2 = (v) => Math.round(v * 100) / 100, D = () => fdOf('race');
const num = (v, a, b) => { const n = Number(v); return Number.isFinite(n) ? cl(n, a, b) : a; };
const rnd = (world) => world.rng?.next?.() ?? Math.random();
const tracks = new Map();
export const trackOf = (star, flip) => { const k = `${star}${flip ? 'x' : ''}`; if (!tracks.has(k)) tracks.set(k, buildTrack(COURSES[star - 1], flip)); return tracks.get(k); };

// ───── 入る ─────
const newSt = () => ({ ph: 'menu', opt: { mode: 'family', star: 1, races: 1 }, host: 0, ps: new Map(), no: 0, seq: 0, plan: [], ents: [], out: [], acc: 0, sub: 0, boss: null, until: 0, t0: 0, res: null, won: 0, wonMs: 0, part: 0, recs: new Set() });
const humans = (st) => [...st.ps.values()].filter((p) => p.id);
const here = (st, now) => humans(st).filter((p) => p.s && now - p.last < LOST);
function seat(world, run, s) {
  const st = run.st, now = world.now(); let p = [...st.ps.values()].find((q) => q.id === s.charId);
  if (!p) { const no = new Set(humans(st).map((q) => q.i)); let i = 0; while (no.has(i)) i++; p = { i, id: s.charId, pts: 0, ok: false, loaded: false, r: null, done: 0, uses: 0, late: st.ph !== 'menu' && st.ph !== 'ride' }; st.ps.set(p.i, p); }
  const c = s.char; p.rides = raceRides(c); if (!p.rides.some((q) => q.id === p.ride)) p.ride = p.rides[0].id;
  if (p.s !== s) p.last = now; // 返事の ない 人を、だれかへの 知らせの ついでに「いる」に しない
  Object.assign(p, { s, name: c.name, look: c.look, job: worn(c).job, eq: equipLook(c), stage: rideStage(c.flags) });
  return p;
}
const who = (p) => ({ i: p.i, sid: p.s?.id || 0, name: p.name, look: p.look, job: p.job, eq: p.eq || null, ride: p.ride, stage: p.stage || 0, ok: p.ok ? 1 : 0, cpu: p.id ? 0 : 1 });
const bits = (r) => (r.slide ? (r.side > 0 ? 1 : 2) : 0) | (r.boost ? 4 : 0) | (r.spin ? 8 : 0) | (r.gone ? 16 : 0) | (r.safe ? 32 : 0) | (r.ram ? 64 : 0) | (r.guard ? 128 : 0) | (r.slow ? 256 : 0) | (r.cheer ? 512 : 0) | (r.ward ? 1024 : 0);
const row = (p, now) => [p.i, r2(p.r.s), r2(p.r.x), r2(p.r.y), r2(p.r.v), r2(p.r.vx), bits(p.r), Math.round((p.stamp || now) - now), p.done];
const bossRow = (b, now) => b && [r2(b.r.s), r2(b.r.x), r2(b.r.v), r2(b.r.vx), Math.max(0, Math.round(b.hurt - now)), Math.max(0, Math.round(b.angry - now)), b.hits, b.over ? 1 : 0];
function hello(world, run, s, take = 1) { // take … 走りを サーバーの 続きから（0 … 画面の 走りは そのまま。だれかが 入った 時など）
  const st = run.st, now = world.now(), p = seat(world, run, s), cs = here(st, now).map((q) => q.s.char);
  world.send(s, {
    t: 'rc', k: 'in', n: now, take, run: run.id, ...(run.prac ? { prac: 1 } : {}), me: p.i, ph: st.ph, seq: st.seq, won: st.won, opt: st.opt, host: st.host, top: Math.max(1, openStar(cs, D())), clr: clearedOf(s.char, D()), best: COURSES.map((c) => bestOf(s.char, D(), c.star)), rides: p.rides, ...(st.ph === 'ride' && kitKnows(s) ? { kit: { job: s.char.job, equip: s.char.equip, lookEquip: s.char.lookEquip, pick: run.picks?.get(s.charId) || NO_PICK } } : {}), until: st.until ? st.until - now : 0,
    who: [...st.ps.values()].filter((q) => q.s || q.r).map(who), long: st.long ? 1 : 0, no: st.no, plan: st.plan, t0: st.t0, res: st.res,
    ...(st.ph === 'race' || st.ph === 'load' ? { p: [...st.ps.values()].filter((q) => q.r).map((q) => row(q, now)), g: r2(p.r?.gauge || 0), ents: st.ents.filter((e) => e.t1 > now), b: bossRow(st.boss, now) } : {}),
  });
}
const all = (world, run, keep) => { const st = run.st; if (!keep) st.seq++; for (const p of humans(st)) if (p.s?.inWorld) hello(world, run, p.s, keep ? 0 : 1); };
function enter(world, run, s) { world.placeSession(s, RACE_MAPS[run.slot], 4.5, 4.5, 'down', true); seat(world, run, s); }
export const RACE_GAME = FD_GAMES.race = {
  start(world, run, list) { run.st = newSt(); for (const s of list) enter(world, run, s); run.st.opt.star = Math.max(1, Math.min(run.star, openStar(list.map((s) => s.char), D()) || 1)); all(world, run); },
  join(world, run, s) { if (run.st) { enter(world, run, s); all(world, run, true); } },
  owed: (world, { st }) => (st.won ? { star: st.won, part: st.part, best: false, recs: st.recs } : null), // タイムは もう end が 書いた
  stop() { /* ようすは run と いっしょに きえる */ },
};
export const raceRun = (world, s) => { const run = fdRunOf(world, s); return run?.game === 'race' && run.st && RACE_MAPS.includes(s.map) ? run : null; };

// ───── 画面から とどいた ─────
export function onRace(world, s, m) {
  const run = s.inWorld && s.char ? raceRun(world, s) : null;
  if (!run) return;
  const st = run.st, now = world.now(), p = [...st.ps.values()].find((q) => q.id === s.charId);
  if (m.k === 'ping') world.send(s, { t: 'rc', k: 'pong', c: Number(m.c) || 0, n: now });
  if (!p || p.s !== s) { hello(world, run, s); return; }
  const gap = now - p.last; p.last = now;
  if (Array.isArray(m.e)) for (const e of m.e.slice(0, 16)) if (Array.isArray(e)) { onEv(world, run, p, e, now, m.no === st.no); if (!world.fdRuns?.has(run.id) || p.s !== s) return; }
  if (st.ph !== 'race' || !Array.isArray(m.p) || m.no !== st.no || !p.r || p.done) return;
  if (gap > GONE) { hello(world, run, s); return; } // 切れて いた 間は かわりに 走って いた: その 続きから
  const q = m.p, r = p.r, f = num(q[5], 0, 2047) | 0, s0 = num(q[0], 0, 1e5);
  r.s = Math.min(s0, r.s + 60 + (gap / 1000) * 90); r.x = num(q[1], -20, 20); r.y = num(q[2], -20, 20); r.v = num(q[3], 0, 80); r.vx = num(q[4], -40, 40); r.gauge = num(q[6], 0, 1);
  Object.assign(r, { slide: f & 3 ? 1 : 0, side: f & 1 ? 1 : -1, boost: f & 4 ? 0.3 : 0, spin: f & 8 ? 0.3 : 0, gone: f & 16 ? 0.3 : 0, safe: f & 32 ? 0.3 : 0, ram: f & 64 ? 0.3 : 0, guard: f & 128 ? 0.3 : 0, slow: f & 256 ? 0.3 : 0, cheer: f & 512 ? 0.3 : 0, ward: f & 1024 ? 0.3 : 0 });
  p.stamp = num(m.n, now - 3000, now + 200);
}
function onEv(world, run, p, e, now, same) {
  const st = run.st, host = p.i === st.host;
  switch (e[0]) {
    case 'in': hello(world, run, p.s); break;
    case 'q': if (st.won && p.s && fdInside(world, run).length < 2) { finish(world, run); break; } p.s && leaveFd(world, p.s); // さいごの 1人が 勝った 後に やめる: 宝箱の 部屋へ
      p.s = null; pickHost(world, run, now); break;
    case 'o': if (host && st.ph === 'menu') { const o = e[1] || {}, top = Math.max(1, openStar(here(st, now).map((q) => q.s.char), D())); st.opt = { mode: o.mode === 'boss' ? 'boss' : 'family', star: num(o.star, 1, top) | 0, races: Number(o.races) === 3 && o.mode !== 'boss' ? 3 : 1 }; all(world, run, true); } break;
    case 'go': if (host && st.ph === 'menu') { st.ph = 'ride'; st.until = now + RIDE_MS; for (const q of humans(st)) { q.ok = false; q.pts = 0; q.late = false; } st.no = 0; st.plan = planOf(st.opt.star, st.opt.races); all(world, run); } break;
    case 'back': if (host && st.ph === 'ride') { st.ph = 'menu'; st.until = 0; all(world, run); } break;
    case 'r': if (st.ph === 'ride' && !p.ok && p.rides.some((q) => q.id === e[1])) { p.ride = String(e[1]); all(world, run, true); } break;
    case 'k': if (st.ph === 'ride' && !p.ok && p.s && kitKnows(p.s)) { wearPick(world, run, p.s, e[1]); notePick(p.s.char, run.picks.get(p.id)); world.markDirty(); world.sendSelf(p.s); all(world, run, true); } break; // 職業と 装備（出発の 前の 窓と 同じ 物。乗り物の 画面から）
    case 'ok': if (st.ph === 'ride') { p.ok = true; all(world, run, true); } break;
    case 'L': p.loaded = same; break;
    case 's': if (same && st.ph === 'race' && p.r && !p.done && p.uses < 60) { p.uses++; cast(world, st, p, num(e[2], now - 1500, now + 200), e, now); } break;
    case 'h': if (same && st.ph === 'race') { const q = st.ents.find((o) => o.id === e[1]); if (q && ['bolt', 'trap', 'hold'].includes(q.k)) q.dead = true; st.out.push(['h', p.i, String(e[1]).slice(0, 16), e[2] === 'slow' ? 'slow' : e[2] === 'block' ? 'block' : 'spin']); if (e[2] === 'block' && q?.by === 'B' && st.boss) strike(st, p, now); } break; // 守りで はね返した 技は、ボスに 効く
    case 'B': if (same && st.boss && p.r?.ram) strike(st, p, now); break;
    case 'F': if (same && st.ph === 'race' && p.r && !p.done && p.r.s > st.T.len - 260) goal(world, run, p, num(e[1], now - st.t0 - 3000, now - st.t0 + 200), now); break;
    case 'N': if (host && st.ph === 'result' && now > st.shown + 1200) next(world, run, now); break;
    case 'M': if (host && st.ph === 'result' && !more(st)) { st.ph = 'menu'; st.until = 0; st.res = null; for (const [i, q] of st.ps) if (!q.id) st.ps.delete(i); all(world, run); } break;
    case 'E': if (host && st.ph === 'result' && !more(st)) finish(world, run); break;
    default:
  }
}
const more = (st) => st.no + 1 < st.plan.length;
function pickHost(world, run, now) { const st = run.st, l = here(st, now), h = st.ps.get(st.host); if (l.length && !l.includes(h)) { st.host = l[0].i; all(world, run, true); } }

// ───── レースを 始める ─────
function load(world, run, now) {
  const st = run.st, [star, flip] = st.plan[st.no], T = st.T = trackOf(star, flip), C = COURSES[star - 1], boss = st.opt.mode === 'boss', hs = humans(st).filter((p) => p.s); // やめた 人は 出ない（切れた だけの 人は、かわりに 走る）
  for (const p of humans(st)) if (!p.s) { if (st.no) p.r = null; else st.ps.delete(p.i); }
  st.long = !st.no && hs.some((p) => p.s.char && !COURSES.some((c) => bestOf(p.s.char, D(), c.star))); // はじめての 人が いる: スタート前の 説明を 少し 長く

  Object.assign(st, { ph: 'load', until: now + LOAD_MS, ents: [], out: [], boss: null, t0: 0, res: null, from: now + (st.long ? LONG_MS : 0) });
  for (const [i, q] of st.ps) if (!q.id) { if (st.no && !boss) continue; st.ps.delete(i); }
  if (!boss && !st.no) RIVALS.slice(0, RACERS - hs.length).forEach((v, j) => st.ps.set(10 + j, { ...v, i: 10 + j, id: null, pts: 0, lane: ((j * 2) % 5 - 2) / 2, uses: 0 }));
  const l = [...st.ps.values()].filter((p) => !p.id || p.s).sort((a, b) => a.pts - b.pts || b.i - a.i); // ならび: 相手役が 前。2レース目からは 点の 少ない 人が 前
  l.forEach((p, k) => {
    const j = p.id ? 0 : p.i - 10;
    Object.assign(p, { loaded: !p.id, done: 0, rank: 0, stamp: 0, n: p.n || 0, uses: 0, think: 0 });
    p.r = newRacer({ st: statOf(p.ride), s: 14 + (l.length - 1 - k) * 3.2, x: (k % 2 ? 1 : -1) * T.w * 0.4, ...(p.id ? {} : { pace: C.pace * (1 - 0.011 * j), gauge: 0.15 * j }) });
  });
  if (boss) { const B = BOSSES[star - 1]; st.boss = { ...B, pace: B.pace * (1 + 0.012 * (hs.length - 2)), r: newRacer({ s: 82, st: { v: 3, a: 3, t: 5, w: 5 }, pace: B.pace }), next: 0, k: 0, n: 0, hits: 0, hurt: 0, angry: 0, w: B.bw * T.w }; }
  all(world, run);
}
function goal(world, run, p, ms, now) {
  const st = run.st; p.done = Math.max(1, Math.round(ms));
  st.out.push(['F', p.i, p.done]);
  if (!st.first && p.id) st.first = now;
  if (st.boss && !st.boss.over && p.id && st.beat === undefined) { st.beat = p.i; st.endAt = Math.min(st.endAt || 1e15, now + 3500); st.out.push(['V', p.i]); }
}
// ありえない 速さ（はじめから おわりまで 加速し続けても 出ない 時間）は、記録に しない。★も 開かない
export const leastMs = (T) => (T.len / 55) * 1000;
// 順位: ゴールした 人は 時間、まだの 人は 進んだ 所
export const ranking = (l) => l.filter((p) => p.r).sort((a, b) => (a.done || 1e12) - (b.done || 1e12) || b.r.s - a.r.s);
function end(world, run, now) {
  const st = run.st, [star] = st.plan[st.no], l = ranking([...st.ps.values()]), boss = st.opt.mode === 'boss', rec = {}, news = [], newRec = new Set();
  l.forEach((p, k) => { p.rank = k + 1; if (!boss) p.pts += POINTS[k] || 0; });
  const win = boss ? st.beat !== undefined && (st.ps.get(st.beat)?.done || 0) >= leastMs(st.T) : !!l[0]?.id && l[0].done >= leastMs(st.T);
  if (!run.prac) for (const p of humans(st)) if (p.s?.char) { // 練習は 何も 書かない（★・タイム・宝箱）
    const c = p.s.char, was = openStar([c], D());
    if (p.done >= leastMs(st.T) && markBest(c, D(), star, p.done)) { rec[p.i] = 1; newRec.add(p.id); }
    if (win && clearedOf(c, D()) < star) (run.first ||= new Set()).add(p.id); // 「初めてのクリア」の 印
    if (win) markClear(c, D(), star);
    if (openStar([c], D()) > was && was < COURSES.length) news.push(p.i);
  }
  if (win && !run.prac) st.part = Math.max(st.part, st.plan.length > 1 ? 1 : 0.6); // もう一度 遊んで 負けても、勝った 分の 宝箱は なくならない（宝箱は さいごに 1つ）
  if (win && !run.prac && star >= st.won) { st.recs = star === st.won ? new Set([...st.recs, ...newRec]) : newRec; st.won = star; st.wonMs = l.find((p) => p.id && p.done)?.done || 0; }
  world.markDirty();
  Object.assign(st, { ph: 'result', shown: now, until: more(st) ? now + NEXT_MS : 0, res: { win: win ? 1 : 0, star, l: l.map((p) => [p.i, p.done, p.pts, boss ? 0 : POINTS[p.rank - 1] || 0]), rec, news, more: more(st) ? 1 : 0, by: st.beat ?? -1, hits: st.boss?.hits || 0 } });
  all(world, run);
}
function next(world, run, now) { const st = run.st; if (!more(st)) return; st.no++; load(world, run, now); }
// 広間へ: 勝って いれば 終わりの 部屋（宝箱）。負けた だけの 時は そのまま 広間へ
function finish(world, run) {
  const st = run.st;
  if (st.won) { run.star = st.won; run.part = st.part; endFd(world, run, { ms: st.wonMs, own: st.recs }); } else for (const s of fdInside(world, run)) leaveFd(world, s, run.prac ? '' : 'また挑戦しよう！');
}

// ───── 時間 ─────
export function tickRace(world, dt) { for (const run of [...(world.fdRuns?.values() || [])]) if (run.game === 'race' && run.st && !run.hall) tickRun(world, run, dt); }
function tickRun(world, run, dt) {
  const st = run.st, now = world.now(), inn = new Set(fdInside(world, run));
  for (const p of humans(st)) if (p.s && (!inn.has(p.s) || !RACE_MAPS.includes(p.s.map))) p.s = null; // 外へ 出た・切れた
  pickHost(world, run, now);
  const on = here(st, now);
  if (st.ph === 'ride' && (now > st.until || (on.length && on.every((p) => p.ok)))) { for (const p of humans(st)) p.ok = true; load(world, run, now); return; }
  if (st.ph === 'load' && (now > st.until || (now > st.from && on.length && on.every((p) => p.loaded)))) { Object.assign(st, { ph: 'race', t0: now + START_MS, until: 0, first: 0, endAt: 0, beat: undefined, sub: 0, acc: 0 }); if (st.boss) st.boss.next = st.t0 + 5000; for (const p of st.ps.values()) p.stamp = now; all(world, run); return; }
  if (st.ph === 'result' && st.until && now > st.until) { next(world, run, now); return; }
  if (st.ph !== 'race') return;
  st.sub += Math.min(400, dt);
  while (st.sub >= 1000 * DT) { st.sub -= 1000 * DT; const t = now - st.sub; if (t >= st.t0) step(world, run, t); if (st.ph !== 'race') return; }
  st.acc += dt; if (st.acc < SNAP) return; st.acc = Math.min(SNAP, st.acc - SNAP);
  const m = { t: 'rc', k: 's', n: now, no: st.no, p: [...st.ps.values()].filter((p) => p.r).map((p) => row(p, now)), ...(st.boss ? { b: bossRow(st.boss, now) } : {}), ...(st.out.length ? { e: st.out } : {}) };
  st.out = [];
  for (const p of on) world.send(p.s, m);
}
const foesOf = (st, p) => (st.boss ? (st.boss.r.s > p.r.s ? [['B', st.boss.r.s, st.boss.r.x]] : []) : [...st.ps.values()].filter((q) => q !== p && q.r && !q.done && q.r.s > p.r.s && q.r.s - p.r.s < 320).sort((a, b) => a.r.s - b.r.s).map((q) => [q.i, r2(q.r.s), r2(q.r.x)]));
function step(world, run, now) {
  const st = run.st, T = st.T, l = [...st.ps.values()].filter((p) => p.r), run0 = l.filter((p) => !p.done), lead = Math.max(...l.map((p) => p.r.s));
  for (const p of run0) {
    const r = p.r, own = p.id && p.s && now - p.last < GONE;
    if (own) { r.s += r.v * DT; if (r.s > T.len + 80) goal(world, run, p, now - st.t0, now); continue; } // 画面の 人: とどくまでの 間は そのまま 進める。ゴールの 知らせが 来ない まま 行きすぎた 時は、こちらで ゴールに する
    p.stamp = now; r.auto = !!p.id;
    const g = stepRacer(T, r, drive(T, r, p.id ? 0.6 : 0.9, p.lane || 0), DT, { tail: cl((lead - r.s - 40) / 160) });
    for (const e of g) if (e === 'hit') st.out.push(['h', p.i, 'rock', 'spin']);
    for (const q of run0) if (q !== p && bumpRacer(r, q.r, DT) === 'ram') st.out.push(['h', p.i, `r${q.i}`, 'spin']);
    for (const e of st.ents) if (e.by !== p.i && !(st.boss && e.by !== 'B') && entHits(e, now, p.i, r)) { const h = e.kind === 'slow' ? slowRacer(r, e.hold || HOLD_S) : hitRacer(r); if (h) { if (e.k !== 'sky' && e.k !== 'ring' && e.k !== 'slash') e.dead = true; st.out.push(['h', p.i, e.id, h === 'block' ? 'block' : e.kind]); } }
    if (r.gauge >= 1 && !p.id) { p.think ||= now + 600 + rnd(world) * 3500; const f = foesOf(st, p), form = jobSign(p.job).form, use = form === 'sweep' ? run0.some((q) => q !== p && Math.abs(q.r.s - r.s) < 11) : form === 'shot' || form === 'combo' ? f[0] && f[0][1] - r.s < (form === 'shot' ? 70 : 12) : true; if (now > p.think && (use || now > p.think + 9000) && !r.spin && !r.gone) { p.think = 0; cast(world, st, p, now, null, now); } }
    if (r.s >= T.len) goal(world, run, p, now - st.t0, now);
  }
  if (st.boss) bossStep(world, run, now, run0);
  if (st.ents.length) st.ents = st.ents.filter((e) => !e.dead && e.t1 > now - 400);
  const hs = humans(st).filter((p) => p.r), left = hs.filter((p) => !p.done);
  if (st.boss) { if ((st.endAt && now > st.endAt) || (!left.length && !st.endAt)) end(world, run, now); return; }
  if (!left.length && !st.endAt) st.endAt = now + 2200;
  if ((st.endAt && now > st.endAt) || (st.first && now > st.first + AFTER_MS)) end(world, run, now);
}
// 相手役の 技は、どの 職業でも 段の 効き目なし（前と 同じ 強さ）
// 技を 使った（画面の 人は、自分に かかる 分は もう 画面で すんで いる）
function cast(world, st, p, t, e, now) {
  const { form, hue } = jobSign(p.job), F = tierFx(p.id ? p.job : ''), r = p.r, foes = e && Array.isArray(e[6]) ? e[6].slice(0, 7).filter(Array.isArray).map((q) => [q[0] === 'B' ? 'B' : Number(q[0]), num(q[1], 0, 1e5), num(q[2], -20, 20)]) : foesOf(st, p);
  const m = { i: p.i, n: ++p.n, form, t, s: e ? num(e[3], r.s - 120, r.s + 120) : r.s, x: e ? num(e[4], -20, 20) : r.x, v: e ? num(e[5], 0, 80) : r.v, foes }, l = entsOf(m, st.T.w, hue, F);
  if (!e || !p.s) selfSkill(r, form, foes[0] ? foes[0][1] - r.s : 0, F);
  if (st.boss && (form === 'cheer' || form === 'heal')) for (const q of st.ps.values()) if (q.r && !q.s) q.r.cheer = 5;
  st.ents.push(...l.map((o) => ({ ...o })));
  st.out.push(['s', p.i, e ? Number(e[1]) || 0 : -1, Math.round(t), l, form]);
}
// ───── ボス ─────
function strike(st, p, now) { const b = st.boss; if (now < b.angry || b.over) return false; b.hits++; b.hurt = now + STAGGER; b.angry = now + STAGGER + ANGRY; b.r.v *= 0.45; b.r.boost = 0; st.out.push(['b', p ? p.i : -1, b.hits]); return true; }
function bossStep(world, run, now, ps) {
  const st = run.st, T = st.T, b = st.boss, r = b.r;
  for (const e of st.ents) if (e.by !== 'B' && !e.dead && (e.k === 'hold' ? e.to === 'B' && now > e.t0 : entHits({ ...e, rx: e.rx + b.w, rs: e.rs + 2 }, now, 'B', r))) { if (strike(st, st.ps.get(e.by), now)) { for (const q of st.ents) if (q.by === e.by) q.dead = true; } else if (e.k === 'bolt') e.dead = true; }
  const best = Math.max(0, ...ps.map((p) => p.r.s)), gap = r.s - best;
  r.pace = b.pace * (gap < 0 ? 1.03 : 1 - 0.17 * cl((gap - 45) / 190)) * (now < b.hurt ? 0.4 : 1); // 離れるほど ゆるめる（さいごまで 追いつける 望みが ある）。ぬかれたら 本気で 追う
  r.safe = 9; // 岩では 止まらない
  const near = ps.filter((p) => Math.abs(p.r.s - r.s) < 60 && !p.r.gone).sort((a, c) => Math.abs(a.r.s - r.s) - Math.abs(c.r.s - r.s))[0], lane = near && gap < 40 && gap > -4 ? cl(near.r.x / (T.w * 0.6), -0.75, 0.75) : Math.sin(now / 1900) * 0.6; // 後ろに せまる 人の 前を ふさぐ
  const i = drive(T, r, 0.95, lane); stepRacer(T, r, i, DT); r.x = cl(r.x, -T.w * 0.62, T.w * 0.62); if (r.gone) { r.gone = 0; r.y = 0; }
  if (r.v > topOf(r) * 1.02) r.v += (topOf(r) - r.v) * DT * 3;
  if (!b.over && r.s >= T.len) { b.over = true; st.out.push(['L']); if (st.beat === undefined) st.endAt = now + 3000; }
  if (now < b.next || now < b.hurt || b.over) return;
  const l = ps.filter((p) => !p.r.gone && Math.abs(p.r.s - r.s) < 230).sort((a, c) => Math.abs(a.r.s - r.s) - Math.abs(c.r.s - r.s)).map((p) => [r2(p.r.s), r2(p.r.x), r2(p.r.v)]);
  if (!l.length) { b.next = now + 600; return; }
  const close = Math.abs(l[0][0] - r.s) < 13, act = close && rnd(world) < 0.6 ? 'tail' : b.acts[b.k++ % b.acts.length], [star] = st.plan[st.no], es = bossEnts(star, act, ++b.n, now, { s: r.s, x: r.x, v: r.v }, T.w, l, rnd(world));
  b.next = now + WIND[act] + b.every * (0.85 + rnd(world) * 0.3) * (gap > 80 ? 1.7 : 1);
  st.ents.push(...es.map((e) => ({ ...e }))); st.out.push(['A', act, Math.round(now), es]);
}
export { entAt, SEG };
