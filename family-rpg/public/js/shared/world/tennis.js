// 家族ダンジョンの 4つ目「テニス」の サーバー（試合の 中は tennis-play.js・hit・cpu・boss・util。表 data/tennis.js・計算 tennis-ball.js・画面 client/tennis.js）
//   画面が 決める: 自分の 動き・打った 時こくと 場所（通信の おくれで 理不尽に ならない）。サーバーは、ありえる 打ち返しだけ 受ける（onHit）。同じ 球は 先に とどいた 人だけ
//   サーバーが 決める: 進み（えらぶ → したく → 説明 → 試合 → 結果）・落ちたか・点・ボス・コンピューター・記録
//   切れた 人・やめた 人の 分は、コンピューターの 動きが 続ける（だれも 待たせない）。えらぶ 人（host）が 切れたら、つぎの 人に かわる
//   場面の 名前（ph）は レースと 同じ: menu … えらぶ・ride … したく・load … 説明・race … 試合・result … 結果
//
//   画面 → サーバー { t: 'tn', k?: 'ping', c, n: サーバーの 時こく（見つもり）, no: 何回目の 試合, p: [x, y, vx, vy], e: [...] }
//     e: ['h', 球, 時こく, 'hit'|'high'|'skill', 横, 前, x, y] 打った ／ ['V', 時こく] サーブの トス ／ ['c', 番] 声援 ／ ['o', { mode, star }] ／ ['t', 番] 組を うつす ／ ['T'] くじ ／ ['go'] ／ ['back'] ／ ['k', 職業と 装備] ／ ['ok'] ／ ['L'] 絵の じゅんびが できた ／ ['M'] もう一度 ／ ['E'] 広間へ ／ ['in'] はじめから 送って ／ ['q'] 自分だけ やめる
//   サーバー → 画面 { k: 'in', … 全部 } ／ { k: 's', n, no, p: 人の 列, e: 出来事 }（0.1秒ごと。球が 動いた 時は すぐ）／ { k: 'pong' }
import { COURTS, TENNIS_MAPS, CPU, GAUGE, HP_N, HEARTS, ENV_GAP, CHEERS } from '../data/tennis.js';
import { bound } from '../tennis-ball.js';
import { WALK_MS } from '../tennis-serve.js';
import { fdOf, openStar } from '../data/family-dungeon.js';
import { bestOf, markBest, markClear, clearedOf } from '../data/fd-record.js';
import { FD_GAMES, fdRunOf, fdInside, endFd, leaveFd } from './family-dungeon.js';
import { equipLook } from './world.js';
import { worn } from '../worn.js';
import { wearPick, kitKnows } from './fd-kit.js';
import { notePick, NO_PICK } from '../fd-kit.js';
import { DT, GONE, r2, num, rnd, auto, room, fill, onCourt, place, serve } from './tennis-util.js';
import { onHit, onToss } from './tennis-hit.js';
import { step } from './tennis-play.js';
import { grow } from './tennis-boss.js';

export const READY_MS = 60000, LOAD_MS = 14000, READ_MS = 4500, LONG_MS = 9000, START_MS = 3200, SNAP = 100, LOST = 6000;
const D = () => fdOf('tennis');

// ───── 入る ─────
const newSt = () => ({ ph: 'menu', opt: { mode: 'vs', star: 1, teams: [[], []] }, host: 0, ps: new Map(), no: 0, seq: 0, out: [], acc: 0, sub: 0, G: null, until: 0, res: null, won: null });
const humans = (st) => [...st.ps.values()].filter((p) => p.id);
const here = (st, now) => humans(st).filter((p) => p.s && now - p.last < LOST);
function seat(world, run, s) {
  const st = run.st, now = world.now(); let p = [...st.ps.values()].find((q) => q.id === s.charId);
  if (!p) { const no = new Set(humans(st).map((q) => q.i)); let i = 0; while (no.has(i)) i++; p = { i, id: s.charId, ok: false, loaded: false, x: 0, y: -8, vx: 0, vy: 0, gauge: 0 }; st.ps.set(p.i, p); }
  if (p.s !== s) p.last = now;
  const c = s.char; Object.assign(p, { s, name: c.name, look: c.look, job: worn(c).job, eq: equipLook(c) });
  return p;
}
const who = (p) => ({ i: p.i, sid: p.s?.id || 0, name: p.name, look: p.look, job: p.job, eq: p.eq || null, ok: p.ok ? 1 : 0, cpu: p.id ? 0 : 1, away: p.id && !p.s ? 1 : 0 });
const row = (st, p, now) => [p.i, r2(p.x), r2(p.y), r2(p.vx), r2(p.vy), (p.fast > now ? 1 : 0) | (p.long > now ? 2 : 0) | (p.slow > now ? 4 : 0) | (p.id && auto(p, now) ? 8 : 0) | (p.ward ? 16 : 0) | (p.down > now ? 32 : 0), r2(p.gauge), p.combo || 0];
const wire = (G) => ({ mode: G.mode, star: G.star, t0: G.t0, teams: G.teams, on: G.on, score: G.score, balls: G.balls, sv: G.sv, env: G.env, wall: G.wall, boss: G.boss && { hp: r2(G.boss.hp), max: G.boss.max, hearts: G.boss.hearts, hmax: G.boss.hmax, x: r2(G.boss.x), diz: G.boss.diz, wind: G.boss.wind } });
function hello(world, run, s, take = 1) { // take … 居場所を サーバーの 物に そろえる（0 … 画面の 自分は そのまま）
  const st = run.st, now = world.now(), p = seat(world, run, s), cs = here(st, now).map((q) => q.s.char);
  if (comeIn(world, st, p)) { all(world, run, true); take = 1; } // 試合の 席が まだ ない 人（とちゅうから 来た・切れて いた 間に 始まって いた）は、ここで かならず 席に つく
  world.send(s, {
    t: 'tn', k: 'in', n: now, take, run: run.id, ...(run.prac ? { prac: 1 } : {}), me: p.i, ph: st.ph, seq: st.seq, no: st.no, opt: st.opt, host: st.host, top: Math.max(1, openStar(cs, D())), won: st.won ? 1 : 0, best: COURTS.map((c) => bestOf(s.char, D(), c.star)),
    ...(st.ph === 'ride' && kitKnows(s) ? { kit: { job: s.char.job, equip: s.char.equip, lookEquip: s.char.lookEquip, pick: run.picks?.get(s.charId) || NO_PICK } } : {}), until: st.until ? st.until - now : 0, who: [...st.ps.values()].map(who), res: st.res,
    ...(st.G && (st.ph === 'race' || st.ph === 'load') ? { g: wire(st.G), p: [...st.ps.values()].map((q) => row(st, q, now)) } : {}),
  });
}
const all = (world, run, keep) => { const st = run.st; if (!keep) st.seq++; for (const p of humans(st)) if (p.s?.inWorld) hello(world, run, p.s, keep ? 0 : 1); };
function enter(world, run, s) { world.placeSession(s, TENNIS_MAPS[run.slot], 4.5, 4.5, 'down', true); seat(world, run, s); teamsOf(world, run.st); }
export const TENNIS_GAME = FD_GAMES.tennis = {
  start(world, run, list) { run.noMark = true; run.st = newSt(); for (const s of list) enter(world, run, s); run.st.opt.star = Math.max(1, Math.min(run.star, openStar(list.map((s) => s.char), D()) || 1)); lots(world, run.st); all(world, run); },
  join(world, run, s) { if (run.st) { enter(world, run, s); all(world, run, true); } },
  owed: (world, { st }) => (st.won ? { star: st.won.star, part: st.won.part, best: false, recs: st.won.recs, vs: st.won.vs } : null), // ★と タイムは もう end が 書いた
  stop() { /* ようすは run と いっしょに きえる */ },
};
export const tennisRun = (world, s) => { const run = fdRunOf(world, s); return run?.game === 'tennis' && run.st && TENNIS_MAPS.includes(s.map) ? run : null; };

// ───── 組分け（人数の ちがいは 1人まで）─────
const fits = ([a, b]) => Math.abs(a.length - b.length) <= 1;
function teamsOf(world, st) { const T = st.opt.teams, ids = new Set(humans(st).filter((p) => p.s || st.ph === 'race').map((p) => p.i)); for (const k of [0, 1]) T[k] = T[k].filter((i) => ids.has(i)); for (const i of ids) if (!T[0].includes(i) && !T[1].includes(i)) T[T[0].length > T[1].length ? 1 : 0].push(i); while (!fits(T)) { const k = T[0].length > T[1].length ? 0 : 1; T[1 - k].push(T[k].pop()); } }
function lots(world, st) { const l = humans(st).filter((p) => p.s).map((p) => p.i); for (let k = l.length - 1; k > 0; k--) { const j = Math.floor(rnd(world) * (k + 1)); [l[k], l[j]] = [l[j], l[k]]; } const n = Math.ceil(l.length / 2); st.opt.teams = [l.slice(0, n), l.slice(n)]; }
function swap(st, i) { const T = st.opt.teams, k = T[0].includes(i) ? 0 : T[1].includes(i) ? 1 : -1; if (k < 0) return; T[k] = T[k].filter((q) => q !== i); T[1 - k].push(i); if (!fits(T)) T[k].push(T[1 - k].shift()); }

// ───── 画面から とどいた ─────
export function onTennis(world, s, m) {
  const run = s.inWorld && s.char ? tennisRun(world, s) : null;
  if (!run) return;
  const st = run.st, now = world.now(), p = [...st.ps.values()].find((q) => q.id === s.charId);
  if (m.k === 'ping') world.send(s, { t: 'tn', k: 'pong', c: Number(m.c) || 0, n: now });
  if (!p || p.s !== s) { hello(world, run, s); return; }
  const gap = now - p.last; p.last = now;
  if (st.ph === 'race' && gap > GONE) { hello(world, run, s); return; } // 切れて いた 間は かわりに 動いて いた: その 続きから
  if (st.ph === 'race' && Array.isArray(m.p) && m.no === st.no) walk(st, p, num(m.p[0], -9, 9), num(m.p[1], -14, 14), num(m.p[2], -12, 12), num(m.p[3], -12, 12), now);
  if (Array.isArray(m.e)) for (const e of m.e.slice(0, 16)) if (Array.isArray(e)) { onEv(world, run, p, e, now, m.no === st.no); if (!world.fdRuns?.has(run.id) || p.s !== s) return; }
  if (st.out.length && st.ph === 'race') flush(world, run, now);
}
// 居場所: ありえる 速さの 分だけ
function walk(st, p, x, y, vx, vy, now) { const d = Math.hypot(x - p.x, y - p.y), k = Math.min(1, room(p, now) / Math.max(0.01, d)); p.x += (x - p.x) * k; p.y += (y - p.y) * k; p.vx = vx; p.vy = vy; p.at = now; bound(p, p.team || 0); }
function onEv(world, run, p, e, now, same) {
  const st = run.st, host = p.i === st.host, menu = host && st.ph === 'menu';
  switch (e[0]) {
    case 'in': hello(world, run, p.s); break;
    case 'q': if (st.won && p.s && fdInside(world, run).length < 2) { finish(world, run); break; } p.s && leaveFd(world, p.s); p.s = null; if (st.ph === 'menu' || st.ph === 'ride') teamsOf(world, st); pickHost(world, run, now); if (world.fdRuns?.has(run.id)) all(world, run, true); break;
    case 'o': if (menu) { const o = e[1] || {}, top = Math.max(1, openStar(here(st, now).map((q) => q.s.char), D())); Object.assign(st.opt, { mode: o.mode === 'boss' ? 'boss' : 'vs', star: num(o.star, 1, top) | 0 }); all(world, run, true); } break;
    case 't': if (host && (st.ph === 'menu' || st.ph === 'ride')) { swap(st, Number(e[1])); all(world, run, true); } break;
    case 'T': if (host && (st.ph === 'menu' || st.ph === 'ride')) { lots(world, st); all(world, run, true); } break;
    case 'go': if (menu) { teamsOf(world, st); st.ph = 'ride'; st.until = now + READY_MS; for (const q of humans(st)) q.ok = false; all(world, run); } break;
    case 'back': if (host && st.ph === 'ride') { st.ph = 'menu'; st.until = 0; all(world, run); } break;
    case 'k': if (st.ph === 'ride' && !p.ok && p.s && kitKnows(p.s)) { wearPick(world, run, p.s, e[1]); notePick(p.s.char, run.picks.get(p.id)); world.markDirty(); world.sendSelf(p.s); all(world, run, true); } break;
    case 'ok': if (st.ph === 'ride') { p.ok = true; all(world, run, true); } break;
    case 'L': p.loaded = same; break;
    case 'h': if (same && st.ph === 'race') onHit(world, st, p, e, now); break;
    case 'V': if (same && st.ph === 'race') onToss(world, st, p, e, now); break;
    case 'c': if (same && st.ph === 'race' && st.G.on[p.team] && now - (p.cheerAt || 0) > 240 && !st.G.on.flat().includes(p.i)) { p.cheerAt = now; for (const i of st.G.on[p.team]) fill(st.ps.get(i), GAUGE.cheer); st.out.push(['c', p.i, num(e[1], 0, CHEERS.length - 1) | 0]); } break;
    case 'M': if (host && st.ph === 'result' && now > st.shown + 600) { st.ph = 'menu'; st.until = 0; st.res = null; st.G = null; for (const [i, q] of st.ps) if (!q.id || !q.s) st.ps.delete(i); teamsOf(world, st); all(world, run); } break;
    case 'E': if (host && st.ph === 'result' && now > st.shown + 600) finish(world, run); break;
    default:
  }
}
function pickHost(world, run, now) { const st = run.st, l = here(st, now), h = st.ps.get(st.host); if (l.length && !l.includes(h)) { st.host = l[0].i; all(world, run, true); } }
// ───── 試合を 始める ─────
const FRESH = { gauge: 0, hits: 0, justs: 0, combo: 0, fast: 0, long: 0, slow: 0, ward: 0, gave: 0, hitAt: 0, down: 0, plan: null, vx: 0, vy: 0 };
function load(world, run, now) {
  const st = run.st, { mode, star } = st.opt; for (const [i, q] of st.ps) if (!q.id || !q.s) st.ps.delete(i);
  teamsOf(world, st); const hs = humans(st), teams = mode === 'boss' ? [hs.map((p) => p.i), []] : st.opt.teams.map((l) => l.slice());
  if (mode === 'vs' && teams[0].length !== teams[1].length && hs.length < 5) { const c = { ...CPU[0], i: 10, id: null }; st.ps.set(10, c); teams[teams[0].length < teams[1].length ? 0 : 1].push(10); }
  const G = st.G = { mode, star, t0: 0, teams, on: [[], []], rest: [0, 0], score: [0, 0], balls: [], ids: 0, env: null, envK: Math.floor(rnd(world) * 3), envAt: 0, wall: [0, 0], rally: 0, top: 0, srv: rnd(world) < 0.5 ? 0 : 1, serveAt: 0, sv: null, over: 0, boss: null };
  for (const p of st.ps.values()) Object.assign(p, { loaded: !p.id, ...FRESH, team: teams[1].includes(p.i) ? 1 : 0, vx: 0, vy: 0, at: now });
  onCourt(G); for (const k of [0, 1]) G.teams[k].forEach((i) => place(st, st.ps.get(i)));
  if (mode === 'boss') { const n = hs.length, max = Math.round(COURTS[star - 1].b.hp * HP_N[n - 1]); G.n = n; G.boss = { hp: max, max, hearts: HEARTS[star - 1][n - 1], hmax: HEARTS[star - 1][n - 1], x: 0, tx: 0, q: [], busy: 0, wind: null, diz: 0, dizN: 0, slow: 0, bigAt: 0, big: null, last: new Map() }; }
  const long = !run.prac && hs.some((p) => p.s.char && !clearedOf(p.s.char, D())) && !st.no; // はじめての 人が いる: 説明を 少し 長く
  Object.assign(st, { ph: 'load', no: st.no + 1, until: now + LOAD_MS, from: now + (long ? LONG_MS : READ_MS), out: [], res: null }); all(world, run);
}
// とちゅうから 来た 人（説明の 間も、試合の 間も。hello から。席が ある 人は そのまま）: 対戦は コンピューターの 席か、少ない 方の 組（3人目は 1点ごとの 交代に 入る）。ボス戦は 人数を ふやす
function comeIn(world, st, p) {
  const G = st.G; if (!G || (st.ph !== 'load' && st.ph !== 'race') || G.teams.flat().includes(p.i)) return false; const c = G.teams.flat().map((i) => st.ps.get(i)).find((q) => !q.id || !q.s);
  Object.assign(p, { ...FRESH, at: world.now(), team: 0, ...(c ? { team: c.team, x: c.x, y: c.y } : {}) });
  if (c) { for (const l of [...G.teams, ...G.on]) { const k = l.indexOf(c.i); if (k >= 0) l[k] = p.i; } if (G.sv) for (const k of ['i', 'r']) if (G.sv[k] === c.i) G.sv[k] = p.i; for (const b of G.balls) { if (b.for === c.i) b.for = p.i; if (b.kind === 'toss' && b.by === c.i) b.by = p.i; if (b.chain) b.chain = b.chain.map((i) => (i === c.i ? p.i : i)); } st.ps.delete(c.i); return true; }
  const k = G.mode === 'boss' || G.teams[0].length <= G.teams[1].length ? 0 : 1; p.team = k; G.teams[k].push(p.i); if (G.boss) { onCourt(G); grow(G); if (st.ph === 'load') G.boss.q = []; place(st, p); return true; }
  if (G.teams[k].length === 2 && G.teams[1 - k].length === 1 && !st.ps.has(10)) { const q = { ...CPU[0], i: 10, id: null, loaded: true, x: 0, y: 0, ...FRESH, at: world.now(), team: 1 - k }; st.ps.set(10, q); G.teams[1 - k].push(10); onCourt(G); place(st, q); } // 1対1に 3人目: 相手の 組に コンピューター
  if (G.on[k].length < 2) onCourt(G); place(st, p); return true;
}

// ───── おわり ─────
export const VS_LEAST = 25000; // 対戦は、これより 早く 終わると 宝箱なし（点を わざと あげる くり返しを ふせぐ だけ。1本も 返さない 7対0でも 30秒）
export const LEAST_MS = 40000; // これより 早い 勝ちは、記録に しない（ふつうは 3分より 長い）
function end(world, run, now) {
  const st = run.st, G = st.G, boss = G.mode === 'boss', win = boss ? (G.boss.hp <= 0 ? 1 : 0) : G.score[0] > G.score[1] ? 0 : 1, ms = Math.max(1, Math.round((G.endT || now) - G.t0)), rec = {}, news = [], recs = new Set();
  if (!run.prac && boss && win && ms >= LEAST_MS) for (const p of humans(st)) if (p.s?.char && G.teams[0].includes(p.i)) { // ★と タイムは ボスに 勝った 時だけ。練習は 何も 書かない
    const c = p.s.char, was = openStar([c], D());
    if (markBest(c, D(), G.star, ms)) { rec[p.i] = 1; recs.add(p.id); }
    if (clearedOf(c, D()) < G.star) (run.first ||= new Set()).add(p.id);
    markClear(c, D(), G.star); if (openStar([c], D()) > was && was < COURTS.length) news.push(p.i);
  }
  const part = boss ? 0.8 : 0.5; // 宝箱は さいごに 1つ: いちばん よい 分（対戦は 少なめ。勝った 組も 負けた 組も 同じ）
  if (!run.prac && (boss ? win : ms >= VS_LEAST) && (!st.won || G.star * part >= st.won.star * st.won.part)) st.won = { star: G.star, part, vs: !boss, ms: boss ? ms : 0, recs: st.won?.star === G.star ? new Set([...st.won.recs, ...recs]) : recs };
  world.markDirty();
  Object.assign(st, { ph: 'result', shown: now, until: 0, res: { mode: G.mode, win, star: G.star, ms, score: G.score, top: G.top, teams: G.teams, l: [...st.ps.values()].filter((p) => p.hits !== undefined).map((p) => [p.i, p.hits, p.justs, p.team]), rec, news, short: !run.prac && !boss && !st.won ? 1 : 0, left: boss ? Math.ceil((100 * Math.max(0, G.boss.hp)) / G.boss.max) : 0 } });
  all(world, run);
}
function finish(world, run) { const w = run.st.won; if (w) { run.star = w.star; run.part = w.part; endFd(world, run, { ms: w.ms, own: w.recs, vs: w.vs }); } else for (const s of fdInside(world, run)) leaveFd(world, s, run.prac ? '' : 'また挑戦しよう！'); }

// ───── 時間 ─────
export function tickTennis(world, dt) { for (const run of [...(world.fdRuns?.values() || [])]) if (run.game === 'tennis' && run.st && !run.hall) tickRun(world, run, dt); }
function flush(world, run, now) { const st = run.st, m = { t: 'tn', k: 's', n: now, no: st.no, p: [...st.ps.values()].map((p) => row(st, p, now)), ...(st.G.boss ? { x: r2(st.G.boss.x) } : {}), ...(st.out.length ? { e: st.out } : {}) }; st.out = []; for (const p of here(st, now)) world.send(p.s, m); }
function tickRun(world, run, dt) {
  const st = run.st, now = world.now(), inn = new Set(fdInside(world, run));
  for (const p of humans(st)) if (p.s && (!inn.has(p.s) || !TENNIS_MAPS.includes(p.s.map))) p.s = null; // 外へ 出た・切れた
  pickHost(world, run, now); const on = here(st, now);
  if (st.ph === 'ride' && !on.length) st.until = now + READY_MS; // だれも いない 間は 始めない
  if (st.ph === 'ride' && on.length && (now > st.until || on.every((p) => p.ok))) { load(world, run, now); return; }
  if (st.ph === 'load' && (now > st.until || (now > st.from && on.length && on.every((p) => p.loaded)))) { const G = st.G; Object.assign(st, { ph: 'race', until: 0, sub: 0, acc: 0 }); G.t0 = now + START_MS; G.envAt = G.t0 + ENV_GAP + 4000; if (G.boss) G.boss.bigAt = G.t0 + 30000; serve(st, G.boss ? 0 : G.srv, 0, G.t0 - WALK_MS); all(world, run); return; }
  if (st.ph !== 'race') return;
  st.sub += Math.min(400, dt); while (st.sub >= 1000 * DT) { st.sub -= 1000 * DT; if (step(world, st, now - st.sub)) { end(world, run, now - st.sub); return; } }
  st.acc += dt; if (st.acc < SNAP && !st.out.length) return; st.acc = 0; flush(world, run, now);
}
