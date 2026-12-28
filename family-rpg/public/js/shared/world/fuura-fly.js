// 「フウラと飛ぶ」の サーバー（台本の 1行 ['fuuraFly', { id: 'c18a' }]。表 data/fuura-fly.js・計算 fuura-path.js・画面 client/fuura-fly.js）
//   手綱の 人の 画面が 決める: 鳥の 所・物に 当たったか（おくれで 理不尽に ならない）。サーバーが 決める: 息・打ち払い・区切り・落ちた・だれが 手綱か
//   止まらない 決まり: 手綱の 人が 切れたら つぎの 人へ。だれも いなければ フウラが 自分で 飛ぶ（autoFly）。見られる 画面が 1つも ない 時は すぐ 終わる。守りの 人が いない・動かない 分は 自動で 打つ
//
//   画面 → サーバー { t: 'ff', k?: 'ping', c, no 何回目の 始まり, p: [D, x, y, vx, vy, v, 自分で 飛んで いるか], e: [...] }
//     e: ['h', 物] 当たった ／ ['z', 物] 打った ／ ['R', 番] 手綱を わたす ／ ['L'] 絵の じゅんびが できた ／ ['in'] はじめから 送って
//   サーバー → 画面 { k: 'in', … 全部 } ／ { k: 's', n, no, p, b 息, e: 出来事 } ／ { k: 'pong' } ／ { k: 'end' }
import { BREATH, SAFE_MS, SHOT_MS, SHOT_V, V0, KINDS, FAR } from '../data/fuura-fly.js';
import { flightOf, secAt, easeOf, touches, inWind, fly, autoFly, cl } from '../fuura-path.js';
import { shownEquipKey as equipLook } from '../look-equip.js'; // world.js を 読みこむと、scripts.js との 輪で 先に 動く 台本が 落ちる
import { worn } from '../worn.js';

export const LOAD_MS = 8000, FALL_MS = 3000, OUT_MS = 2200, GONE_MS = 1800, SNAP = 100, SEATS = 5;
const r2 = (v) => Math.round(v * 100) / 100, num = (v, a, b) => { const n = Number(v); return Number.isFinite(n) ? cl(n, a, b) : a; };
const canSee = (s) => !!(s?.inWorld && !s.away && s.conn?.fly === 1);

// ───── 始める（台本から）─────
// true … 飛び終えた（台本は つづきへ）／ false … 台本が 止まった
export async function fuuraFly(run, o) {
  const r = await run.flush(); if (r.aborted) { run.abort(); return false; } // ここまでの 場面を 見せ終わってから
  const e = await startFuuraFly(run.world, run, o?.id); return !(e.aborted || run.aborted);
}
// 終わったら もどる。{ skip } … 見られる 画面が ない
export function startFuuraFly(world, run, id) {
  const F = flightOf(id); if (!F || !run.everyone.some(canSee)) return Promise.resolve({ skip: true });
  const now = world.now(), st = { id: `ff${(world.flySeq = (world.flySeq || 0) + 1)}`, run, F, ph: 'load', until: now + LOAD_MS, no: 1, ps: [], rein: -1, sec: 0, fails: 0, falls: 0, b: BREATH.start, p: newBird(0), gone: new Map(), dyn: [], did: new Set(), out: [], acc: 0, safe: 0, autos: helpers(run) };
  (world.flies ||= new Map()).set(st.id, st); seatAll(world, st); hello(world, st);
  return new Promise((resolve) => { st.resolve = resolve; });
}
const newBird = (D) => ({ D, x: 0, y: 0, vx: 0, vy: 0, v: V0 });
// 1人で 飛ぶ 時に 守りを する 仲間（いっしょに 歩いて いる 人。いちばん 多くて 4人）
function helpers(run) { const l = run.partyNow?.().helpers || []; return l.filter((c) => c?.look && !c.species).slice(0, 4).map((c, i) => ({ i: 10 + i, name: c.name, look: c.look, job: worn(c).job, eq: equipLook(c), shotAt: 0 })); }

// ───── だれが いるか ─────
function seatAll(world, st) {
  const run = st.run, now = world.now(), init = run.init; let news = false;
  for (const s of init.partyId ? world.sessions.values() : []) if (s.partyId === init.partyId && !run.parts.includes(s) && s.map === init.map && !s.busy && !s.battleId && !s.flying && canSee(s)) { s.busy = 'script'; s.runId = run.id; run.parts.push(s); } // 後から 来た 家族
  for (const s of run.everyone) {
    let p = st.ps.find((q) => q.id === s.charId); if (!canSee(s)) { if (p) p.on = false; continue; }
    if (!p) { if (st.ps.length >= 9) continue; p = { i: st.ps.length, id: s.charId, shotAt: 0, last: now, loaded: false }; st.ps.push(p); news = true; }
    if (!p.on || p.conn !== s.conn) { p.last = now; p.on = true; news = true; }
    const c = s.char; Object.assign(p, { s, conn: s.conn, name: c.name, look: c.look, job: worn(c).job, eq: equipLook(c) });
  }
  for (const p of st.ps) if (p.on && !run.everyone.includes(p.s)) { p.on = false; news = true; }
  return news;
}
const live = (st, now) => st.ps.filter((p) => p.on && now - p.last < GONE_MS);
// 手綱: リーダー（台本を 始めた 人）から。切れたら つぎの 人
function holdRein(world, st, now) {
  const l = live(st, now); if (l.some((p) => p.i === st.rein)) return; if (!l.length) return; const lead = l.find((p) => p.s === st.run.init) || l[0], old = st.rein; st.rein = lead.i; if (old >= 0) st.out.push(['R', st.rein, 1]);
}

// ───── 送る ─────
const wireP = (p) => [r2(p.D), r2(p.x), r2(p.y), r2(p.vx), r2(p.vy), r2(p.v)];
function hello(world, st, only = null) {
  const now = world.now(), who = st.ps.map((p) => ({ i: p.i, name: p.name, look: p.look, job: p.job, eq: p.eq, on: p.on ? 1 : 0 }));
  for (const p of only ? [only] : st.ps) if (p.on) world.send(p.s, { t: 'ff', k: 'in', n: now, fly: st.F.id, run: st.id, no: st.no, ph: st.ph, me: p.i, rein: st.rein, who, autos: st.ps.filter((q) => q.on).length < 2 ? st.autos.map(({ shotAt, ...q }) => q) : [], p: wireP(st.p), b: r2(st.b), fails: st.fails, first: st.falls ? 0 : 1, gone: [...st.gone], dyn: st.dyn, left: Math.max(0, (st.until || now) - now) });
}
function flush(world, st, now) { const m = { t: 'ff', k: 's', n: now, no: st.no, p: wireP(st.p), b: r2(st.b), ...(st.out.length ? { e: st.out } : {}) }; st.out = []; st.acc = 0; for (const p of st.ps) if (p.on) world.send(p.s, m); }

// ───── 画面から ─────
export function onFuuraFly(world, s, m) {
  const st = [...(world.flies?.values() || [])].find((q) => q.ps.some((p) => p.s === s && p.on)); if (!st) { if (m.e?.some?.((e) => e?.[0] === 'in')) world.send(s, { t: 'ff', k: 'end' }); return; }
  const now = world.now(), p = st.ps.find((q) => q.s === s), was = now - p.last; p.last = now;
  if (m.k === 'ping') world.send(s, { t: 'ff', k: 'pong', c: Number(m.c) || 0, n: now }); if (was > GONE_MS && st.ph === 'fly') hello(world, st, p);
  const same = m.no === st.no;
  if (same && p.i === st.rein && st.ph === 'fly' && Array.isArray(m.p)) { // 手綱: ありえる 分だけ 進める
    const b = st.p, dt = Math.min(1.5, (now - (st.pAt || now)) / 1000), D = num(m.p[0], b.D, b.D + V0 * 1.5 * dt + 3); Object.assign(b, { D, x: num(m.p[1], -6, 6), y: num(m.p[2], -3.2, 3.2), vx: num(m.p[3], -9, 9), vy: num(m.p[4], -9, 9), v: num(m.p[5], 5, V0 * 1.5) }); st.pAt = now; st.self = !!m.p[6];
  }
  if (Array.isArray(m.e)) for (const e of m.e.slice(0, 12)) if (Array.isArray(e)) onEv(world, st, p, e, now, same);
  if (st.out.length) flush(world, st, now);
}
export const listOf = (st) => [...secAt(st.F, st.p.D).things.filter((q) => q.h >= easeOf(st.fails)), ...st.dyn].filter((q) => !(st.gone.get(q.id) >= (KINDS[q.k].hp || 99)));
function onEv(world, st, p, e, now, same) {
  switch (e[0]) {
    case 'in': hello(world, st, p); break;
    case 'L': p.loaded = true; break;
    case 'h': if (same && p.i === st.rein) hurt(st, listOf(st).find((q) => q.id === e[1]), now); break;
    case 'z': if (same && p.i !== st.rein && st.ph === 'fly' && now - p.shotAt > SHOT_MS - 60) shoot(st, p, listOf(st).find((q) => q.id === e[1]), now); break;
    case 'R': { const q = st.ps.find((o) => o.i === Number(e[1])); if (p.i === st.rein && q?.on && q !== p && canSwap(st)) { st.rein = q.i; st.pAt = now; st.out.push(['R', q.i, 0]); } break; }
    default:
  }
}
export const canSwap = (st) => { const S = secAt(st.F, st.p.D); return st.ph === 'fall' || st.ph === 'load' || (st.ph === 'fly' && (st.p.D > S.end - S.calm || st.p.D < S.base + 55)); };
function hurt(st, q, now) {
  if (!q || st.ph !== 'fly' || now < st.safe || Math.abs(q.d - st.p.D) > 9) return; st.safe = now + SAFE_MS; st.b -= KINDS[q.k].hurt; st.gone.set(q.id, 99); st.out.push(['h', q.id, r2(Math.max(0, st.b))]);
}
function shoot(st, p, q, now) {
  p.shotAt = now; const z = q && q.d - st.p.D; if (!q || z < 1 || z > FAR) { st.out.push(['z', p.i, null]); return; }
  const hp = KINDS[q.k].hp, n = (st.gone.get(q.id) || 0) + 1; if (hp) st.gone.set(q.id, Math.min(n, 98)); st.out.push(['z', p.i, q.id, Math.round(now + (z / (SHOT_V + st.p.v)) * 1000), hp && n >= hp ? 1 : 0, hp ? 0 : 1]);
}

// ───── 時間 ─────
export function tickFuuraFly(world, dt) { for (const st of [...(world.flies?.values() || [])]) tickOne(world, st, Math.min(400, dt)); }
function done(world, st, res = {}) { world.flies.delete(st.id); for (const p of st.ps) if (p.s?.inWorld) world.send(p.s, { t: 'ff', k: 'end' }); st.resolve?.(res); }
function begin(world, st, now, D) { st.no++; st.ph = 'fly'; st.until = 0; st.p = newBird(D); st.pAt = now; st.gone = new Map(); st.dyn = []; st.did = new Set(st.F.secs.flatMap((s) => s.aimed).filter(([d]) => d < D).map((a) => a[3])); st.safe = now + 1500; hello(world, st); }
function tickOne(world, st, dt) {
  const now = world.now(), F = st.F, run = st.run; if (run.aborted || !world.runs.has(run.id)) { done(world, st, { aborted: true }); return; }
  if (seatAll(world, st)) hello(world, st); holdRein(world, st, now); const l = live(st, now);
  if (st.ph === 'load') { if (now > st.until || (l.length && l.every((p) => p.loaded))) begin(world, st, now, 0); return; }
  if (st.ph === 'fall') { if (now > st.until) { st.b = BREATH.start; begin(world, st, now, F.secs[st.sec].base); } return; }
  if (st.ph === 'out') { if (now > st.until) done(world, st, {}); return; }
  const p = st.p, S = secAt(F, p.D), rein = l.find((q) => q.i === st.rein), list = listOf(st);
  if (!rein) { // だれも いない: 自分で 飛ぶ
    const h = dt / 1000; fly(p, autoFly(F, p, list, now), h, F, { slow: now < st.safe }); st.pAt = now; for (const q of list) if (Math.abs(q.d - p.D) < 1.4 && touches(q, p, p.D, now)) { hurt(st, q, now); break; }
  }
  // 今 いる 所へ 飛んで 来る 物
  for (const [d, k, n, id] of S.aimed) if (!st.did.has(id) && p.D > d - 95) { st.did.add(id); for (let i = 0; i < n; i++) { if (easeOf(st.fails) > (i + 1) / (n + 1)) continue; const g = (i / Math.max(1, n)) * 6.28 + st.dyn.length, off = i ? 1.6 : 0; st.dyn.push({ id: `${id}_${i}`, k, d: r2(d + i * 9), x: r2(cl(p.x + Math.cos(g) * off, -5.5, 5.5)), y: r2(cl(p.y + Math.sin(g) * off, -3, 3)), dx: r2(Math.cos(g * 2.3) * 2.4), dy: r2(Math.sin(g * 1.7) * 1.6), sp: i % 2 ? 0.6 : -0.6, h: 1 }); st.out.push(['o', st.dyn.at(-1)]); } }
  st.dyn = st.dyn.filter((q) => q.d > p.D - 30);
  // 自動の 守り: 1人の 時の 仲間（いなければ フウラの 羽風）と、切れた・動かない 人の 分
  const guards = l.filter((q) => q.i !== st.rein), autos = guards.length ? guards.filter((q) => now - q.shotAt > 9000 && now - (q.autoAt || 0) > 1500) : st.autos.length ? st.autos : [st.lone ||= { i: -1, shotAt: 0 }];
  for (const a of autos) { const rest = 1150 + 380 * (autos.length - 1); if (now - Math.max(a.shotAt * (guards.length ? 0 : 1), a.autoAt || 0) < rest) continue; const q = list.find((o) => KINDS[o.k].hp && !(st.gone.get(o.id) >= KINDS[o.k].hp) && o.d - p.D > 14 && o.d - p.D < 46 && Math.hypot(o.x - p.x, o.y - p.y) < 1.7 && !(o.miss ||= {})[a.i]); if (!q) continue; if ((world.rng?.next?.() ?? Math.random()) < 0.22) { q.miss[a.i] = 1; continue; } const was = a.shotAt; shoot(st, a, q, now); a.autoAt = now; if (guards.length) a.shotAt = was; }
  // 息
  const wind = inWind(S, p, p.D); st.b = Math.min(1, st.b + (wind ? BREATH.wind : p.D > S.end - S.calm ? 0.04 : -BREATH.drain) * (dt / 1000));
  if (st.b <= 0) { st.ph = 'fall'; st.until = now + FALL_MS; st.fails++; st.falls++; st.b = 0; st.out.push(['F']); flush(world, st, now); return; }
  if (S.k > st.sec) { st.sec = S.k; st.fails = 0; st.b = Math.min(1, st.b + BREATH.next); st.gone = new Map([...st.gone].filter(([id]) => String(id).startsWith(`${S.k}`))); st.out.push(['N', S.k]); }
  if (p.D >= F.len - 2) { st.ph = 'out'; st.until = now + OUT_MS; st.out.push(['O']); flush(world, st, now); return; }
  st.acc += dt; if (st.acc >= SNAP || st.out.length) flush(world, st, now);
}
