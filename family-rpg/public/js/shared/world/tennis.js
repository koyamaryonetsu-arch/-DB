// 家族ダンジョンの 4つ目「テニス」の サーバー（表 data/tennis.js・計算 tennis-ball.js・画面 client/tennis.js）
//   画面が 決める: 自分の 動き・打った 時こくと 場所（通信の おくれで 理不尽に ならない）。サーバーは、ありえる 打ち返しだけ 受ける（onHit）。同じ 球は 先に とどいた 人だけ
//   サーバーが 決める: 進み（えらぶ → したく → 説明 → 試合 → 結果）・落ちたか・点・ボス・コンピューター・記録
//   切れた 人・やめた 人の 分は、コンピューターの 動きが 続ける（だれも 待たせない）。えらぶ 人（host）が 切れたら、つぎの 人に かわる
//   場面の 名前（ph）は レースと 同じ: menu … えらぶ・ride … したく・load … 説明・race … 試合・result … 結果
//
//   画面 → サーバー { t: 'tn', k?: 'ping', c, n: サーバーの 時こく（見つもり）, no: 何回目の 試合, p: [x, y, vx, vy], e: [...] }
//     e: ['h', 球, 時こく, 'hit'|'high'|'skill', 横, 前, x, y] 打った ／ ['c', 番] 声援 ／ ['o', { mode, star }] ／ ['t', 番] 組を うつす ／ ['T'] くじ ／ ['go'] ／ ['back'] ／ ['k', 職業と 装備] ／ ['ok'] ／ ['L'] 絵の じゅんびが できた ／ ['M'] もう一度 ／ ['E'] 広間へ ／ ['in'] はじめから 送って ／ ['q'] 自分だけ やめる
//   サーバー → 画面 { k: 'in', … 全部 } ／ { k: 's', n, no, p: 人の 列, e: 出来事 }（0.1秒ごと。球が 動いた 時は すぐ）／ { k: 'pong' }
import { COURTS, TENNIS_MAPS, GOAL, LIMIT_MS, BOSS_Y, SPEED, FAST, TIMING, REACH, LONG, CPU, GAUGE, DMG, TENNIS_FORMS, BUFF_MS, STOP_MS, HP_N, HEARTS, ballsOf, ENV_MS, ENV_GAP, ENV_WARN, DIZZY_MS, DIZZY_AT, CHEERS } from '../data/tennis.js';
import { cl, sgn, qualityOf, reachOf, shotOf, moveOf, bound, shapeAt } from '../tennis-ball.js';
import { jobSign } from '../data/job-signs.js';
import { fdOf, openStar } from '../data/family-dungeon.js';
import { tierFx } from '../data/job-tier.js';
import { bestOf, markBest, markClear, clearedOf } from '../data/fd-record.js';
import { FD_GAMES, fdRunOf, fdInside, endFd, leaveFd } from './family-dungeon.js';
import { equipLook } from './world.js';
import { worn } from '../worn.js';
import { wearPick, kitKnows } from './fd-kit.js';
import { notePick, NO_PICK } from '../fd-kit.js';

export const READY_MS = 60000, LOAD_MS = 14000, READ_MS = 4500, LONG_MS = 9000, START_MS = 3200, SNAP = 100, GONE = 1500, LOST = 6000, GRACE = 450;
const DT = 1 / 30, r2 = (v) => Math.round(v * 100) / 100, D = () => fdOf('tennis');
const num = (v, a, b) => { const n = Number(v); return Number.isFinite(n) ? cl(n, a, b) : a; };
const rnd = (world) => world.rng?.next?.() ?? Math.random();
const pick = (world, l) => { let r = rnd(world) * l.reduce((n, q) => n + q[1], 0); for (const q of l) if ((r -= q[1]) < 0) return q[0]; return l[0][0]; };
const gauss = (world) => (rnd(world) + rnd(world) + rnd(world) + rnd(world) - 2) * 1.73; // だいたい 正規分布（ばらつき 1）

// ───── 入る ─────
const newSt = () => ({ ph: 'menu', opt: { mode: 'vs', star: 1, teams: [[], []] }, host: 0, ps: new Map(), no: 0, seq: 0, out: [], acc: 0, sub: 0, G: null, until: 0, res: null, won: null });
const humans = (st) => [...st.ps.values()].filter((p) => p.id);
const here = (st, now) => humans(st).filter((p) => p.s && now - p.last < LOST);
const tier = (p) => tierFx(p?.id ? p.job : ''); // 職業の 段の 追加の 効き目（コンピューターは 基本の まま）
const auto = (p, now) => !p.id || !p.s || now - p.last > GONE; // コンピューターが 動かす 人
function seat(world, run, s) {
  const st = run.st, now = world.now(); let p = [...st.ps.values()].find((q) => q.id === s.charId);
  if (!p) { const no = new Set(humans(st).map((q) => q.i)); let i = 0; while (no.has(i)) i++; p = { i, id: s.charId, ok: false, loaded: false, x: 0, y: -8, vx: 0, vy: 0, gauge: 0 }; st.ps.set(p.i, p); }
  if (p.s !== s) p.last = now;
  const c = s.char; Object.assign(p, { s, name: c.name, look: c.look, job: worn(c).job, eq: equipLook(c) });
  return p;
}
const who = (p) => ({ i: p.i, sid: p.s?.id || 0, name: p.name, look: p.look, job: p.job, eq: p.eq || null, ok: p.ok ? 1 : 0, cpu: p.id ? 0 : 1, away: p.id && !p.s ? 1 : 0 });
const row = (st, p, now) => [p.i, r2(p.x), r2(p.y), r2(p.vx), r2(p.vy), (p.fast > now ? 1 : 0) | (p.long > now ? 2 : 0) | (p.slow > now ? 4 : 0) | (p.id && auto(p, now) ? 8 : 0) | (p.ward ? 16 : 0), r2(p.gauge), p.combo || 0];
const wire = (G) => ({ mode: G.mode, star: G.star, t0: G.t0, teams: G.teams, on: G.on, score: G.score, balls: G.balls, env: G.env, wall: G.wall, boss: G.boss && { hp: r2(G.boss.hp), max: G.boss.max, hearts: G.boss.hearts, hmax: G.boss.hmax, x: r2(G.boss.x), diz: G.boss.diz, wind: G.boss.wind } });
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
const room = (p, now) => SPEED * FAST * 1.2 * Math.min(1.5, Math.max(0, now - (p.at || now)) / 1000) + 1.2;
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
    case 'c': if (same && st.ph === 'race' && st.G.on[p.team] && now - (p.cheerAt || 0) > 240 && !st.G.on.flat().includes(p.i)) { p.cheerAt = now; for (const i of st.G.on[p.team]) fill(st.ps.get(i), GAUGE.cheer); st.out.push(['c', p.i, num(e[1], 0, CHEERS.length - 1) | 0]); } break;
    case 'M': if (host && st.ph === 'result' && now > st.shown + 600) { st.ph = 'menu'; st.until = 0; st.res = null; st.G = null; for (const [i, q] of st.ps) if (!q.id || !q.s) st.ps.delete(i); teamsOf(world, st); all(world, run); } break;
    case 'E': if (host && st.ph === 'result' && now > st.shown + 600) finish(world, run); break;
    default:
  }
}
function pickHost(world, run, now) { const st = run.st, l = here(st, now), h = st.ps.get(st.host); if (l.length && !l.includes(h)) { st.host = l[0].i; all(world, run, true); } }
const fill = (p, v) => { if (p) p.gauge = Math.min(1, p.gauge + v); };
// 打ち返した: ありえる 物だけ（受ける 組・時こく・とどく 所・動ける 速さ・技は ゲージが 満タンの 時だけ）
function onHit(world, st, p, e, now) {
  const G = st.G, b = G.balls.find((q) => q.id === e[1]), no = () => { if (p.s) world.send(p.s, { t: 'tn', k: 's', n: now, no: st.no, p: [], e: [['n', e[1]]] }); };
  const t = Number(e[2]), x = Number(e[6]), y = Number(e[7]), kind = ['hit', 'high', 'skill'].includes(e[3]) ? e[3] : 'hit';
  if (!b || b.fly || b.side !== p.team || !G.on[p.team].includes(p.i) || (b.only && b.for !== p.i) || !(t > now - 1000 && t < now + 150) || !Number.isFinite(x + y) || t - (p.hitAt || 0) < 200) return no();
  if (Math.hypot(x - p.x, y - p.y) > room(p, now) + 0.8 || (kind === 'skill' && (p.gauge < 0.99 || b.only))) return no();
  const q = qualityOf(b, t, x, y, { long: p.long > now - 300 ? LONG : 0, combo: p.combo, skill: kind === 'skill' }); if (!q) return no();
  p.x = x; p.y = y; bound(p, p.team); strike(world, st, p, b, { kind, ax: num(e[4], -1, 1), ay: num(e[5], -1, 1), t, q: guarded(st, p, q) });
}
// 伝説・幻の 職業: 対戦で 技を 使った 後、弱い 返しを 1回だけ ふつうの 球に
function guarded(st, p, q) { if (q !== 'weak' || !p.ward) return q; p.ward = 0; st.out.push(['g', p.i]); return 'good'; }
// 球を 打った（人も コンピューターも）
function strike(world, st, p, b, h) {
  const G = st.G, now = world.now(), sk = h.kind === 'skill', S = jobSign(p.job), id = ++G.ids, T = tier(p);
  G.balls = G.balls.filter((q) => q !== b); p.hitAt = h.t; p.hits++; if (h.q === 'just') p.justs++; G.rally++; G.top = Math.max(G.top, G.rally);
  if (sk) p.gauge = T.keep; else { fill(p, GAUGE[h.q] * (G.boss ? 1 : GAUGE.vs)); if (p.combo) p.combo--; }
  let nb;
  if (b.chain) { // 大技の 球: 順に 打ちつなぐ
    const next = b.chain[0], q = st.ps.get(next), base = { id, by: p.i, t0: Math.round(h.t), from: [r2(p.x), r2(p.y), 1], curve: 0, pow: 2, kind: 'big', big: b.big, n: 0 };
    nb = q ? { ...base, side: 0, t1: Math.round(h.t) + 1600, to: near(world, G, q, 1.6), h: 4.6, for: next, only: 1, chain: b.chain.slice(1) } : { ...base, side: 1, t1: Math.round(h.t) + 1000, to: [0, BOSS_Y], h: 1.2, fly: 1, chain: null };
  } else nb = shotOf({ i: p.i, team: p.team, x: p.x, y: p.y, t: h.t, kind: h.kind, ax: h.ax, ay: h.ay, q: h.q, form: S.form, up: T.up }, { id, boss: !!G.boss, fast: COURTS[G.star - 1].vs.fast, n: G.boss ? 0 : G.rally, wind: shapeAt(G.env, h.t).wind });
  if (b.free) nb.free = 1;
  G.balls.push(nb); st.out.push(['b', nb, b.id, h.q]);
  if (sk) skill(st, p, S.form, now);
}
function skill(st, p, f, now) {
  const G = st.G, B = G.boss, mates = G.on[p.team].map((i) => st.ps.get(i)), T = tier(p), up = T.up > 1, long = BUFF_MS * T.up, own = f === 'heal' ? 1 : 0, back = B ? Math.min(B.hmax - B.hearts, own + (p.gave ? 0 : T.heart)) : 0;
  if (back > own) p.gave = 1; // 段の おまけの ハートは 1人 1試合に 1回（毎回だと、伝説 3人で ★5が 97％ 勝てて しまった）
  if (back > 0) { B.hearts += back; st.out.push(['H', B.hearts, back]); } if (!B && T.ward) p.ward = 1;
  if (f === 'combo') p.combo = up ? 4 : 3; else if (f === 'guard') { G.wall[p.team] = up ? 2 : 1; st.out.push(['w', p.team, G.wall[p.team]]); } else if (f === 'cheer') for (const q of mates) { q.fast = now + long; if (q !== p) fill(q, 0.2); } else if (f === 'heal') for (const q of mates) q.long = now + long; else if (f === 'stop') { if (B) B.slow = now + long; else for (const i of G.on[1 - p.team]) st.ps.get(i).slow = now + STOP_MS * T.up; }
}
const near = (world, G, p, r) => { const half = shapeAt(G.env, world.now() + 1500).half, a = rnd(world) * 6.28, S = sgn(p.team || 0), d = r * Math.sqrt(rnd(world)); return [r2(cl(p.x + Math.cos(a) * d, -half + 0.4, half - 0.4)), r2(cl((p.y + Math.sin(a) * d) * S, -9.8, -3) * S)]; };

// ───── 試合を 始める ─────
const FRESH = { gauge: 0, hits: 0, justs: 0, combo: 0, fast: 0, long: 0, slow: 0, ward: 0, gave: 0, hitAt: 0, plan: null, vx: 0, vy: 0 };
function load(world, run, now) {
  const st = run.st, { mode, star } = st.opt; for (const [i, q] of st.ps) if (!q.id || !q.s) st.ps.delete(i);
  teamsOf(world, st); const hs = humans(st), teams = mode === 'boss' ? [hs.map((p) => p.i), []] : st.opt.teams.map((l) => l.slice());
  if (mode === 'vs' && teams[0].length !== teams[1].length && hs.length < 5) { const c = { ...CPU[0], i: 10, id: null }; st.ps.set(10, c); teams[teams[0].length < teams[1].length ? 0 : 1].push(10); }
  const G = st.G = { mode, star, t0: 0, teams, on: [[], []], rest: [0, 0], score: [0, 0], balls: [], ids: 0, env: null, envK: Math.floor(rnd(world) * 3), envAt: 0, wall: [0, 0], rally: 0, top: 0, srv: rnd(world) < 0.5 ? 0 : 1, serveAt: 0, over: 0, boss: null };
  for (const p of st.ps.values()) Object.assign(p, { loaded: !p.id, ...FRESH, team: teams[1].includes(p.i) ? 1 : 0, vx: 0, vy: 0, at: now });
  onCourt(G); for (const k of [0, 1]) G.teams[k].forEach((i) => place(st, st.ps.get(i)));
  if (mode === 'boss') { const n = hs.length, max = Math.round(COURTS[star - 1].b.hp * HP_N[n - 1]); G.n = n; G.boss = { hp: max, max, hearts: HEARTS[star - 1][n - 1], hmax: HEARTS[star - 1][n - 1], x: 0, tx: 0, q: [], busy: 0, wind: null, diz: 0, dizN: 0, slow: 0, bigAt: 0, big: null, last: new Map() }; }
  const long = !run.prac && hs.some((p) => p.s.char && !clearedOf(p.s.char, D())) && !st.no; // はじめての 人が いる: 説明を 少し 長く
  Object.assign(st, { ph: 'load', no: st.no + 1, until: now + LOAD_MS, from: now + (long ? LONG_MS : READ_MS), out: [], res: null }); all(world, run);
}
const onCourt = (G) => { G.on = G.teams.map((l, k) => (G.mode === 'vs' && l.length > 2 ? l.filter((_, j) => j !== G.rest[k] % l.length) : l.slice())); };
// 立つ 所（はじめと、交代で 入った 時）
export const spot = (G, team, i) => { const l = G.on[team], k = l.indexOf(i), S = sgn(team); return k < 0 ? [6.1 * S, -9.5 * S] : [(l.length < 2 ? 0 : (k / (l.length - 1) - 0.5) * (l.length > 2 ? 7.6 : 5)) * S, (G.mode === 'boss' && k % 2 ? -6.2 : -8.4) * S]; };
function place(st, p) { const [x, y] = spot(st.G, p.team, p.i); Object.assign(p, { x, y, vx: 0, vy: 0 }); }
// とちゅうから 来た 人（説明の 間も、試合の 間も。hello から。席が ある 人は そのまま）: 対戦は コンピューターの 席か、少ない 方の 組（3人目は 1点ごとの 交代に 入る）。ボス戦は 人数を ふやす
function comeIn(world, st, p) {
  const G = st.G; if (!G || (st.ph !== 'load' && st.ph !== 'race') || G.teams.flat().includes(p.i)) return false; const c = G.teams.flat().map((i) => st.ps.get(i)).find((q) => !q.id || !q.s);
  Object.assign(p, { ...FRESH, at: world.now(), team: 0, ...(c ? { team: c.team, x: c.x, y: c.y } : {}) });
  if (c) { for (const l of [...G.teams, ...G.on]) { const k = l.indexOf(c.i); if (k >= 0) l[k] = p.i; } for (const b of G.balls) { if (b.for === c.i) b.for = p.i; if (b.chain) b.chain = b.chain.map((i) => (i === c.i ? p.i : i)); } st.ps.delete(c.i); return true; }
  const k = G.mode === 'boss' || G.teams[0].length <= G.teams[1].length ? 0 : 1; p.team = k; G.teams[k].push(p.i); if (G.boss) { onCourt(G); grow(G); if (st.ph === 'load') G.boss.q = []; place(st, p); return true; }
  if (G.teams[k].length === 2 && G.teams[1 - k].length === 1 && !st.ps.has(10)) { const q = { ...CPU[0], i: 10, id: null, loaded: true, x: 0, y: 0, ...FRESH, at: world.now(), team: 1 - k }; st.ps.set(10, q); G.teams[1 - k].push(10); onCourt(G); place(st, q); } // 1対1に 3人目: 相手の 組に コンピューター
  if (G.on[k].length < 2) onCourt(G); place(st, p); return true;
}
function grow(G) { const n = cl(G.teams[0].length, 1, 5), b = G.boss, was = G.n; G.n = n; const max = Math.round(COURTS[G.star - 1].b.hp * HP_N[n - 1]), H = HEARTS[G.star - 1], add = Math.max(0, H[n - 1] - H[was - 1]); b.hp = (b.hp / b.max) * max; b.max = max; b.hmax += add; b.hearts = Math.max(1, b.hearts + add); for (let k = ballsOf(G.star, n) - ballsOf(G.star, was); k > 0; k--) b.q.push(0); }

// ───── おわり ─────
export const VS_LEAST = 30000; // 対戦は、これより 早く 終わると 宝箱なし（点を わざと あげる くり返しを ふせぐ だけ。1本も 返さない 7対0でも 36秒）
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
  if (st.ph === 'load' && (now > st.until || (now > st.from && on.length && on.every((p) => p.loaded)))) { const G = st.G; Object.assign(st, { ph: 'race', until: 0, sub: 0, acc: 0 }); G.t0 = now + START_MS; G.serveAt = G.t0; G.envAt = G.t0 + ENV_GAP + 4000; if (G.boss) { G.boss.bigAt = G.t0 + 30000; for (let k = 0; k < ballsOf(G.star, G.n); k++) G.boss.q.push(G.t0 + k * 1300); } all(world, run); return; }
  if (st.ph !== 'race') return;
  st.sub += Math.min(400, dt); while (st.sub >= 1000 * DT) { st.sub -= 1000 * DT; step(world, run, now - st.sub); if (st.ph !== 'race') return; }
  st.acc += dt; if (st.acc < SNAP && !st.out.length) return; st.acc = 0; flush(world, run, now);
}
function step(world, run, now) {
  const st = run.st, G = st.G; if (now < G.t0) return;
  if (G.over) { if (now > G.over) end(world, run, now); return; }
  if (COURTS[G.star - 1][G.boss ? 'b' : 'vs'].env.length) envStep(world, st, now);
  for (const k of [0, 1]) for (const i of G.on[k]) { const p = st.ps.get(i); if (p && auto(p, now)) brain(world, st, p, now); }
  for (const b of [...G.balls]) { if (!G.balls.includes(b)) continue; if (b.fly) { if (now >= b.t1) land(world, st, b, now); } else if (now > b.t1 + TIMING.late + (G.on[b.side].some((i) => !auto(st.ps.get(i), now)) ? GRACE : 0)) lost(world, st, b, now); if (G.over) return; }
  if (G.boss) bossStep(world, st, now); else if (G.serveAt && now >= G.serveAt) serve(world, st, now);
}
// しかけ（★4・5）: 前ぶれ → 出て いる → 間
function envStep(world, st, now) {
  const G = st.G, l = COURTS[G.star - 1][G.boss ? 'b' : 'vs'].env; if (now < G.envAt || (G.boss && (G.boss.big || G.boss.diz > now))) return; const k = l[G.envK++ % l.length], t1 = Math.round(now + ENV_WARN), S = () => (rnd(world) < 0.5 ? -1 : 1); let d = 0;
  if (k === 'ice') { d = []; for (let j = 0; j < 40 && d.length < 3; j++) { const q = [r2((rnd(world) * 2 - 1) * 3.6), r2(-3.4 - rnd(world) * 6), r2(1.5 + rnd(world) * 0.6)]; if (d.every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) > 3.2)) d.push(q); } if (!G.boss) d.push(...d.map(([x, y, r]) => [-x, -y, r])); } else if (k === 'wind') d = [S() * (0.9 + rnd(world) * 0.5), G.boss ? S() * 0.4 : 0].map(r2);
  G.env = { k, t1, t2: t1 + ENV_MS, d }; G.envAt = G.env.t2 + ENV_GAP; st.out.push(['E', G.env]);
}
function lost(world, st, b, now) { // 落とした
  const G = st.G, k = b.side; G.balls = G.balls.filter((q) => q !== b);
  if (b.free) { st.out.push(['x', b.id, 0]); return; }
  if (G.wall[k] && !b.chain) { const q = G.wall[k] > 1 ? 'just' : 'good'; G.wall[k] = 0; const nb = shotOf({ i: 'W', team: k, x: b.to[0], y: b.to[1], t: now, kind: 'hit', ax: (rnd(world) * 2 - 1), ay: 0, q }, { id: ++G.ids, boss: !!G.boss, n: G.rally }); G.balls.push(nb); st.out.push(['w', k, 0], ['b', nb, b.id, 'wall']); return; }
  if (!G.boss) { point(world, st, 1 - k, now, b); return; }
  const B = G.boss, n = b.chain ? 2 : 1; B.hearts = Math.max(0, B.hearts - n); st.out.push(['x', b.id, 1, b.for ?? -1], ['H', B.hearts, -n]); if (b.chain) { B.big = null; B.bigAt = now + COURTS[G.star - 1].b.big; refill(G, now + 1200); } else B.q.push(now + 900);
  if (!B.hearts) { G.endT = now; G.over = now + 2600; G.balls = []; st.out.push(['O', 0]); }
}

// ───── 対戦 ─────
function serve(world, st, now) { const G = st.G, l = G.on[G.srv], p = st.ps.get(l[(G.score[0] + G.score[1] >> 1) % l.length]), S = sgn(G.srv); G.serveAt = 0; G.rally = 0; const t0 = Math.round(now + 700), b = { id: ++G.ids, by: p.i, side: 1 - G.srv, kind: 'serve', t0, t1: t0 + 1500, from: [r2(p.x), r2(p.y), 1.2], to: [r2((rnd(world) * 2 - 1) * 2.8), 7.8 * S], h: 1.4, curve: 0, pow: 1, n: 0 }; G.balls.push(b); st.out.push(['b', b, 0, 'serve']); }
function point(world, st, k, now, b) {
  const G = st.G; G.score[k]++; G.balls = []; G.srv ^= 1; const [a, c] = G.score, late = now - G.t0 > LIMIT_MS, win = Math.max(a, c) >= GOAL || (late && a !== c); // 5分を こえたら: 点の 多い 方。同じなら 次の 1点
  for (const i of G.on[1 - k]) fill(st.ps.get(i), 0.06);
  st.out.push(['x', b.id, 1, -1], ['p', k, [a, c], b.by, G.rally, late && a === c ? 1 : 0]);
  if (win) { G.endT = now; G.over = now + 2800; st.out.push(['O', k]); return; }
  G.serveAt = now + 1900; if (G.teams.some((l) => l.length > 2)) { for (const j of [0, 1]) if (G.teams[j].length > 2) { G.rest[j]++; } const was = G.on.flat(); onCourt(G); for (const i of G.teams.flat()) if (was.includes(i) !== G.on.flat().includes(i)) place(st, st.ps.get(i)); st.out.push(['r', G.on]); }
}

// ───── コンピューター（強さは 真ん中 くらい）─────
const LV = { sd: 105, flub: 0.05, vs: [0.2, 0.18, 0.18, 0.16, 0.15], k: 0.9, react: 300 }; // vs … 対戦で、もっと 落とす 分（★ごと。家族の ふつうの 人が ★1で 6〜7わり、★5で 4わり 勝つ くらい）
function brain(world, st, p, now) {
  const G = st.G, team = p.team, S = sgn(team), mates = G.on[team].map((i) => st.ps.get(i)), sh = shapeAt(G.env, now), cost = (q, b) => Math.max(0, Math.hypot(b.to[0] - q.x, b.to[1] - q.y) - REACH) / SPEED - (q !== p && !auto(q, now) ? 0.15 : 0);
  const mine = (b) => (b.only || (G.boss && b.for !== undefined) ? b.for === p.i || (!b.only && !auto(st.ps.get(b.for) || {}, now) && cost(st.ps.get(b.for), b) > (b.t1 + 200 - now) / 1000 && mates.every((q) => q === p || cost(q, b) >= cost(p, b))) : mates.every((q) => q === p || cost(p, b) < cost(q, b) || (cost(p, b) === cost(q, b) && p.i < q.i)));
  const b = G.balls.filter((q) => !q.fly && q.side === team && now > q.t0 + LV.react && mine(q)).sort((a, c) => a.t1 - c.t1)[0]; let [gx, gy] = spot(G, team, p.i);
  if (!G.boss && mates.length > 1 && !b) { const o = mates.find((q) => q !== p); gx = o.x * S > 0 ? -2.5 * S : 2.5 * S; }
  if (b) { gx = b.to[0]; gy = b.to[1] - 0.2 * S; if (p.plan?.id !== b.id) { const bad = LV.flub + (G.boss ? 0 : LV.vs[G.star - 1]) + (b.pow > 1 ? 0.05 : 0) + (b.pow > 2 ? 0.14 : 0) + (b.t1 - b.t0 < 1000 ? 0.06 : 0) + Math.min(0.08, G.rally * 0.004); p.plan = { id: b.id, at: b.t1 + gauss(world) * LV.sd + 15, no: rnd(world) < bad, ax: cl((rnd(world) * 2 - 1) * 1.3, -1, 1), r: rnd(world), u: rnd(world) }; } }
  const dx = gx - p.x, dy = gy - p.y, d = Math.hypot(dx, dy), v = Math.min(1, d / 0.5); moveOf(p, d > 0.15 ? { x: (dx / d) * v, y: (dy / d) * v } : { x: 0, y: 0 }, DT, { team, fast: p.fast > now, slow: p.slow > now, k: LV.k, wind: sh.wind, half: sh.half }); p.at = now;
  const P = p.plan; if (!b || P?.id !== b.id || P.no || now < P.at) return;
  const q = qualityOf(b, now, p.x, p.y, { long: p.long > now ? LONG : 0, combo: p.combo }); if (!q) { if (now > b.t1 + 300) P.no = true; return; }
  const far = reachOf(b, p.x, p.y) !== 'ok', sk = p.gauge >= 1 && !b.only && P.u < 0.45, kind = sk ? 'skill' : far || P.r < 0.14 ? 'high' : 'hit';
  strike(world, st, p, b, { kind, ax: Math.abs(P.ax) < 0.25 ? 0 : P.ax, ay: P.r > 0.92 ? -1 : 0, t: now, q: sk ? 'just' : guarded(st, p, q) });
}

// ───── ボス ─────
const refill = (G, t) => { const B = G.boss; B.q = []; for (let k = 0; k < ballsOf(G.star, G.n); k++) B.q.push(t + k * 700); };
function land(world, st, b, now) { // ボスに 当たった
  const G = st.G, B = G.boss, was = B.hp / B.max; G.balls = G.balls.filter((q) => q !== b); const p = st.ps.get(b.by), open = Math.abs(b.to[0] - B.x) > 2.4 && !b.big && now > B.diz;
  const d = b.big ? DMG.big * b.big : (b.form ? TENNIS_FORMS[b.form].dmg * tier(p).pow : [DMG.weak, DMG.good, DMG.just][b.pow] || 1) * (open ? DMG.open : 1) * (now < B.diz ? DMG.dizzy : 1);
  B.hp = Math.max(0, B.hp - d); if (p) p.dmg = (p.dmg || 0) + d; if (!b.free) B.tx = cl(b.to[0], -3.4, 3.4); st.out.push(['d', r2(B.hp), r2(d), b.id, open ? 1 : 0, b.big ? 1 : 0]);
  if (B.hp <= 0) { G.endT = now; G.over = now + 3400; G.balls = []; B.wind = null; st.out.push(['O', 1]); return; }
  if (b.big) { B.big = null; B.bigAt = now + COURTS[G.star - 1].b.big; refill(G, now + 1200); }
  const line = DIZZY_AT[B.dizN]; if (line && was > line && B.hp / B.max <= line && !B.big) { B.dizN++; B.diz = Math.round(now + DIZZY_MS); B.wind = null; B.q = []; G.balls = []; B.feed = new Map(); st.out.push(['D', B.diz]); return; } // 目を 回した: 全員で 打ちこむ
  if (!b.free && !b.big) B.q.push(now + COURTS[G.star - 1].b.rest);
}
function bossStep(world, st, now) {
  const G = st.G, B = G.boss, C = COURTS[G.star - 1].b, live = G.on[0].map((i) => st.ps.get(i)), slow = B.slow > now ? 1.5 : 1, mad = [1, 0.93, 0.86][B.dizN];
  if (B.diz) {
    if (now > B.diz) { B.diz = 0; G.balls = []; st.out.push(['D', 0]); refill(G, now + 1000); return; }
    for (const p of live) if (!G.balls.some((b) => b.for === p.i) && now > (B.feed.get(p.i) || 0) && now < B.diz - 1300) { B.feed.set(p.i, now + 300); const t0 = Math.round(now + 120), b = { id: ++G.ids, by: 'B', side: 0, kind: 'high', free: 1, t0, t1: t0 + 1150, from: [r2(p.x * 0.5), 8, 5], to: near(world, G, p, 1), h: 1.6, curve: 0, pow: 0, for: p.i }; G.balls.push(b); st.out.push(['b', b, 0, 'feed']); }
    return;
  }
  B.x += cl((B.wind ? B.wind.x : B.tx * 0.7) - B.x, -DT * 5, DT * 5);
  if (B.wind) { if (now >= B.wind.t1) { const w = B.wind; B.wind = null; throwBall(world, st, w, now, live, mad); } return; }
  if (C.big && now > B.bigAt && !B.big) { B.big = 1; B.q = []; } // 大技: ほかの 球が なくなってから
  if (B.big === 1) { if (G.balls.length) return; B.big = 2; B.wind = { act: 'big', t0: Math.round(now), t1: Math.round(now + 1700), x: 0 }; st.out.push(['W', B.wind]); return; }
  const k = B.q.findIndex((t) => t <= now); if (k < 0 || B.big) return; B.q.splice(k, 1);
  const act = pick(world, C.acts), w = C.wind * mad * slow * (act === 'high' ? 1.15 : 1) * (1 - 0.13 * Math.max(0, ballsOf(G.star, G.n) - 2)); B.wind = { act, t0: Math.round(now), t1: Math.round(now + w), x: r2(cl(B.tx * 0.8 + (rnd(world) * 2 - 1) * 1.6, -3.6, 3.6)) }; st.out.push(['W', B.wind]);
}
function throwBall(world, st, w, now, live, mad) {
  const G = st.G, B = G.boss, C = COURTS[G.star - 1].b, slow = B.slow > now ? 1.35 : 1, late = cl((now - G.t0 - 300000) / 600000, 0, 0.3), t0 = Math.round(now), from = [r2(B.x), BOSS_Y - 0.6, 4.2];
  if (w.act === 'big') { const l = live.slice(); for (let k = l.length - 1; k > 0; k--) { const j = Math.floor(rnd(world) * (k + 1)); [l[k], l[j]] = [l[j], l[k]]; } const p = l[0], b = { id: ++G.ids, by: 'B', side: 0, kind: 'big', t0, t1: t0 + 1900, from, to: near(world, G, p, 1.6), h: 2.6, curve: 0, pow: 2, for: p.i, only: 1, chain: l.slice(1).map((q) => q.i), big: l.length }; G.balls.push(b); st.out.push(['b', b, 0, 'boss']); return; }
  const load_ = (p) => G.balls.filter((b) => b.for === p.i && !b.fly).length * 1e9 + (B.last.get(p.i) || 0) + rnd(world) * 900, p = live.slice().sort((a, b) => load_(a) - load_(b))[0]; if (!p) return; B.last.set(p.i, now); // 全員に 順に
  const to = near(world, G, p, C.run); if (w.act === 'drop') to[1] = r2(-3.4 - rnd(world) * 0.8); const side = rnd(world) < 0.5 ? -1 : 1, d = C.dur * mad * slow * (1 - late) + (w.act === 'high' ? 450 : w.act === 'drop' ? 150 : 0);
  const b = { id: ++G.ids, by: 'B', side: 0, kind: w.act === 'split' ? 'hit' : w.act, t0, t1: Math.round(t0 + d), from, to, h: w.act === 'high' ? 5 : w.act === 'drop' ? 2.4 : 0.6, curve: w.act === 'curve' ? r2(side * (1.8 + rnd(world) * 1.4)) : 0, pow: 1, for: p.i, ...(w.act === 'split' ? { fakes: [side * 2.4, side * -2.4].slice(0, G.star > 4 ? 2 : 1 + (rnd(world) < 0.5 ? 1 : 0)) } : {}) };
  G.balls.push(b); st.out.push(['b', b, 0, 'boss']);
}
