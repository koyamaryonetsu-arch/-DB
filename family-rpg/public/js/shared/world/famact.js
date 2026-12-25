// 家族ダンジョンの 2つ目「横から見る 冒険」の サーバー（表 data/famact.js・計算 famact-phys.js・画面 client/famact.js）
//   サーバーが 決める: 敵と ボスの 動き・体力、床・つた、だれが たおれて いるか、旗、勝ち
//   画面が 決める: 自分の 居場所・自分の 攻撃が 当たったか・自分が 当たったか（通信の おくれで 理不尽に ならない）
//   戦い・セーブ・仲間には さわらない（ようすは run.st だけ。サーバーが 入れ直しに なったら、入口の 係が 町へ もどす）
//
//   画面 → サーバー { t: 'fa', c: 画面の 時こく, n: サーバーの 時こく（見つもり）, p: [x, y, vx, vy, 向き, うごき, 乗って いる 物], e: [...] }
//     e: ['a', x, y, 向き] 攻撃した ／ ['h', 敵か 'B', 向き, 番号] 当てた ／ ['o'] 当たった ／ ['f'] 穴に 落ちた ／ ['r', 番] 助けた
//        ['g', 旗] ／ ['i', ハート] ／ ['s'] はじめから 送って ／ ['q'] 外へ 出る
//   サーバー → 画面 { t: 'fa', k: 'in', … }（はじめ・もどった 時）／ { t: 'fa', k: 's', n, p, f?, l?, v?, b?, e? }（0.1秒ごと）／ { t: 'fa', k: 'pong', c, n }
import { SIDE_MAPS, SIDE_BOSS_NAME, ARMS, armOf, foeHp, BOSS, HEARTS, DOWN_MS, SNAP_MS, levelOf } from '../data/famact.js';
import { patrolOf, foePos, bossDur, liftY, vineP } from '../famact-phys.js';
import { ITEMS } from '../data/items.js';
import { FD_GAMES, fdRunOf, fdInside, endFd, leaveFd } from './family-dungeon.js';
import { equipLook } from './world.js';

const GONE_MS = 4000; // これだけ 何も とどかない 人は 消える（もどると 先頭の 近くに 出る）
const WIPE_MS = 1700, GATHER_MS = 3000, WIN_MS = 5200, LEAD = 260; // LEAD … ボスの 動きは 少し 先の 時こくで 送る（とどいてから 始まる）
const num = (v, a, b) => { const n = Number(v); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : a; };
const r2 = (v) => Math.round(v * 100) / 100;

function newSt(world, run, n) {
  const L = levelOf(run.star), now = world.now();
  const st = { ph: 'play', L, t0: now, n, foes: new Map(), ps: new Map(), lifts: new Map(), vines: new Map(), items: new Set(), flag: -1, boss: null, wipe: 0, gate: 0, win: 0, acc: 0, out: fresh() };
  putFoes(st, now, -1);
  putMoves(st, now);
  return st;
}
const fresh = () => ({ f: new Set(), l: new Set(), v: new Set(), b: false, e: [] });
function putFoes(st, now, fromX) {
  for (const f of st.L.foes) {
    if (f.x < fromX || (f.more && st.n < 3)) continue;
    const [a, b] = patrolOf(st.L, f.x, f.y, f.kind), old = st.foes.get(f.id);
    if (old && old.hp > 0 && fromX >= 0) continue;
    st.foes.set(f.id, { id: f.id, kind: f.kind, hp: foeHp(f.kind, st.n), seg: { t: now, x: f.x, y: f.y, d: f.id % 2 ? 1 : -1, a, b, k: 0 }, seen: new Map() });
    st.out.f.add(f.id);
  }
}
function putMoves(st, now) {
  for (const l of st.L.lifts) { st.lifts.set(l.id, { t: now, y: l.low, v: 0, n: 0 }); st.out.l.add(l.id); }
  for (const v of st.L.vines) { st.vines.set(v.id, { t: now, p: 0, v: 0 }); st.out.v.add(v.id); }
}
const live = (st, now) => [...st.ps.values()].filter((p) => p.s && now - p.last < GONE_MS);
// 先頭の 人（たおれて いない 中で いちばん 右）
const leader = (st, now, not) => live(st, now).filter((p) => p !== not && p.hp > 0).sort((a, b) => b.x - a.x)[0] || null;

// ───── 入る ─────
function seat(world, run, s) {
  const st = run.st, now = world.now();
  let p = st.ps.get(s.charId);
  if (!p) {
    const w = s.char.equip?.weapon, arm = armOf(ITEMS[w]?.cat), start = st.L.starts[0], lead = now - st.t0 > 3000 ? leader(st, now) : null;
    p = { i: st.ps.size, id: s.charId, arm, x: lead ? lead.gx : start.x + st.ps.size * 0.9, y: lead ? lead.gy : start.y, vx: 0, vy: 0, d: 1, a: 0, on: '', hp: HEARTS, inv: 0, down: 0, seen: 0 };
    p.gx = p.x; p.gy = p.y;
    st.ps.set(s.charId, p);
  }
  p.s = s; p.last = now; p.stamp = now;
  return p;
}
const who = (st) => [...st.ps.values()].filter((p) => p.s?.char).map((p) => ({ i: p.i, sid: p.s.id, name: p.s.char.name, look: p.s.char.look, job: p.s.char.job, eq: equipLook(p.s.char), arm: p.arm }));
const pRow = (p, now) => [p.i, r2(p.x), r2(p.y), r2(p.vx), r2(p.vy), p.d, p.a, p.hp, p.stamp - now, p.on || 0, p.down ? now - p.down : 0];
const fRow = (f) => [f.id, f.kind, f.hp, f.seg];
function hello(world, run, s) {
  const st = run.st, now = world.now(), p = seat(world, run, s);
  // もどった 人は、先頭の 近くから
  const lead = leader(st, now, p);
  if (lead && Math.abs(lead.x - p.x) > 6) { p.x = p.gx = lead.gx; p.y = p.gy = lead.gy; }
  world.send(s, {
    t: 'fa', k: 'in', n: now, run: run.id, star: run.star, me: p.i, at: [p.gx, p.gy], who: who(st), ph: st.ph, flag: st.flag, items: [...st.items], gate: st.gate,
    p: live(st, now).map((q) => pRow(q, now)), f: [...st.foes.values()].filter((f) => f.hp > 0).map(fRow), l: [...st.lifts].map(([id, q]) => [id, q.t, q.y, q.v]), v: [...st.vines].map(([id, q]) => [id, q.t, q.p, q.v]), b: st.boss,
  });
  for (const q of st.ps.values()) if (q !== p && q.s?.inWorld) world.send(q.s, { t: 'fa', k: 'who', who: who(st) });
}
function enter(world, run, s) {
  world.placeSession(s, SIDE_MAPS[run.slot], 4.5, 4.5, 'down', true);
  hello(world, run, s);
}
export const SIDE_GAME = FD_GAMES.side = {
  start(world, run, list) { run.st = newSt(world, run, list.length); for (const s of list) enter(world, run, s); },
  join(world, run, s) { if (run.st) enter(world, run, s); },
  stop() { /* 地図も ようすも run と いっしょに きえる */ },
};
export const sideRun = (world, s) => { const run = fdRunOf(world, s); return run?.game === 'side' && run.st && SIDE_MAPS.includes(s.map) ? run : null; };

// ───── 画面から とどいた ─────
export function onFa(world, s, m) {
  const run = s.inWorld && s.char ? sideRun(world, s) : null;
  if (!run) return;
  const st = run.st, now = world.now(), p = st.ps.get(s.charId);
  if (m.k === 'ping') world.send(s, { t: 'fa', k: 'pong', c: Number(m.c) || 0, n: now });
  if (!p || p.s !== s || now - p.last > GONE_MS) { hello(world, run, s); return; }
  p.last = now;
  if (Array.isArray(m.p)) {
    const q = m.p;
    p.x = num(q[0], 0, st.L.w); p.y = num(q[1], -10, 30); p.vx = num(q[2], -30, 30); p.vy = num(q[3], -40, 40); p.d = q[4] < 0 ? -1 : 1; p.a = num(q[5], 0, 9) | 0; p.on = String(q[6] || '').slice(0, 6);
    p.stamp = num(m.n, now - 3000, now + 200);
    if (p.a < 2 && p.hp > 0 && !p.on) { p.gx = p.x; p.gy = p.y; }
  }
  if (Array.isArray(m.e)) for (const e of m.e.slice(0, 12)) if (Array.isArray(e)) onEv(world, run, p, e, now);
}
function onEv(world, run, p, e, now) {
  const st = run.st, out = st.out.e, up = p.hp > 0;
  switch (e[0]) {
    case 'a': if (up) out.push(['a', p.i, r2(num(e[1], 0, st.L.w)), r2(num(e[2], -10, 30)), e[3] < 0 ? -1 : 1]); break;
    case 'h': if (up) strike(world, run, p, e[1], e[2] < 0 ? -1 : 1, Number(e[3]) || 0, now); break;
    case 'o': if (up && now >= p.inv && st.ph !== 'win') lose(st, p, now); break;
    case 'f': if (up) lose(st, p, now); break;
    case 'r': { const q = [...st.ps.values()].find((o) => o.i === e[1]); if (up && q && q !== p && q.down) back(st, q, now, p); break; }
    case 'g': {
      const i = Number(e[1]);
      if (st.L.flags[i] && i > st.flag) { st.flag = i; for (const q of st.ps.values()) if (q.hp > 0) q.hp = HEARTS; out.push(['g', i, p.i]); }
      break;
    }
    case 'i': { const i = Number(e[1]); if (up && st.L.items[i] && !st.items.has(i)) { st.items.add(i); p.hp = Math.min(HEARTS, p.hp + 1); out.push(['i', i, p.i]); } break; }
    case 's': hello(world, run, p.s); break;
    case 'q': leaveFd(world, p.s); break;
    default:
  }
}
// 当てた（1ふり 1回。力は 武器の 形で きまる）
function strike(world, run, p, id, d, no, now) {
  const st = run.st, A = ARMS[p.arm];
  if (id === 'B') {
    const B = st.boss;
    if (!B || st.ph !== 'boss' || no <= (B.seen.get(p.i) || 0)) return;
    B.seen.set(p.i, no);
    B.hp = Math.max(0, B.hp - A.dmg);
    st.out.e.push(['h', 'B', p.i, d, B.hp]);
    if (!B.hp) win(world, run, now);
    return;
  }
  const f = st.foes.get(Number(id));
  if (!f || f.hp <= 0 || no <= (f.seen.get(p.i) || 0)) return;
  f.seen.set(p.i, no);
  f.hp -= A.dmg;
  if (f.hp <= 0) { f.hp = 0; st.out.e.push(['k', f.id, p.i, d]); return; }
  const at = foePos(f.kind, f.seg, now);
  f.seg = { t: now, x: r2(at.x), y: f.seg.y, d: -d, a: f.seg.a, b: f.seg.b, k: d };
  st.out.f.add(f.id);
  st.out.e.push(['h', f.id, p.i, d, f.hp]);
}
function lose(st, p, now) {
  p.hp--;
  p.inv = now + 900;
  if (p.hp > 0) { st.out.e.push(['o', p.i, p.hp]); return; }
  p.hp = 0; p.down = now;
  st.out.e.push(['d', p.i]);
}
function back(st, p, now, by) {
  p.down = 0; p.hp = HEARTS; p.inv = now + 1500;
  st.out.e.push(['u', p.i, by ? by.i : -1]);
}

// ───── 時間 ─────
export function tickFa(world, dt) {
  for (const run of world.fdRuns?.values() || []) if (run.game === 'side' && run.st && !run.hall) tickRun(world, run, dt);
}
function tickRun(world, run, dt) {
  const st = run.st, now = world.now(), inn = new Set(fdInside(world, run));
  for (const p of st.ps.values()) if (p.s && (!inn.has(p.s) || !SIDE_MAPS.includes(p.s.map))) p.s = null; // 外へ 出た・切れた
  const ps = live(st, now), up = ps.filter((p) => p.hp > 0);
  if (st.ph === 'win') {
    if (now - st.win > WIN_MS && !run.hall) { for (const p of st.ps.values()) if (p.down) back(st, p, now, null); endFd(world, run, { ms: st.win - st.t0 }); return; }
  } else if (st.wipe) {
    if (now >= st.wipe) again(st, now, ps);
  } else if (ps.length && !up.length) { st.wipe = now + WIPE_MS; st.out.e.push(['w']); } else for (const p of ps) if (p.down && now - p.down > DOWN_MS) back(st, p, now, null);
  moves(st, now, up);
  if (st.ph === 'play' || st.ph === 'gather') gather(st, now, ps);
  if (st.ph === 'boss') bossThink(world, st, now, up);
  st.acc += dt;
  if (st.acc < SNAP_MS || !ps.length) return;
  st.acc = Math.min(SNAP_MS, st.acc - SNAP_MS);
  const o = st.out, m = { t: 'fa', k: 's', n: now, p: ps.map((p) => pRow(p, now)) };
  if (o.f.size) m.f = [...o.f].map((id) => st.foes.get(id)).filter((f) => f?.hp > 0).map(fRow);
  if (o.l.size) m.l = [...o.l].map((id) => { const q = st.lifts.get(id); return [id, q.t, r2(q.y), q.v]; });
  if (o.v.size) m.v = [...o.v].map((id) => { const q = st.vines.get(id); return [id, q.t, r2(q.p), q.v]; });
  if (o.b) m.b = bossRow(st.boss);
  if (o.e.length) m.e = o.e;
  st.out = fresh();
  for (const p of ps) world.send(p.s, m);
}
const bossRow = (b) => b && { hp: b.hp, max: b.max, seg: b.seg, name: SIDE_BOSS_NAME };
// 全員 たおれた: 近くの 旗から もう一度（ボスの へった 体力は そのまま）
function again(st, now, ps) {
  const boss = st.ph === 'boss' || st.ph === 'gather', at = boss ? st.L.starts[st.L.starts.length - 1] : st.L.flags[st.flag] || st.L.starts[0];
  st.wipe = 0;
  ps.forEach((p, i) => { p.hp = HEARTS; p.down = 0; p.inv = now + 1500; p.x = p.gx = at.x + i * 0.8; p.y = p.gy = at.y; });
  if (boss) { if (st.boss) bossGo(st, now + 1200, 'rest'); } else { putFoes(st, now, at.x + 2); putMoves(st, now); }
  st.out.e.push(['z', at.x, at.y]);
}
// 乗る 床（2人で 速く・1人は ゆっくり）と、つた（近くに いると のびる・上の ふむ 所で すぐ）
function moves(st, now, up) {
  for (const l of st.L.lifts) {
    const q = st.lifts.get(l.id), n = up.filter((p) => p.on === l.id).length;
    if (n) q.off = now;
    const v = n >= 2 ? -3.4 : n === 1 ? -0.95 : now - (q.off || 0) > 1500 ? 2.6 : 0, y = liftY(l, q, now);
    if (v !== q.v && !(v > 0 && y >= l.low) && !(v < 0 && y <= l.top)) { q.y = y; q.t = now; q.v = v; st.out.l.add(l.id); }
    if (n >= 2 && q.n < 2) st.out.e.push(['l', l.id]);
    q.n = n;
  }
  for (const v of st.L.vines) {
    const q = st.vines.get(v.id), p = vineP(q, now);
    if (p >= 1) continue;
    const press = up.some((o) => o.a < 2 && Math.abs(o.x - v.bx) < 0.9 && Math.abs(o.y - v.by) < 0.3), near = up.some((o) => o.x > v.x0 - 5 && o.x < v.x1 + 2 && o.y > v.y - 1), r = press ? 2.5 : near ? 0.11 : 0;
    if (r !== q.v && !(q.v > 1)) { q.p = p; q.t = now; q.v = r; st.out.v.add(v.id); if (press) st.out.e.push(['v', v.id]); }
  }
}
// 最後の 部屋: だれか 1人が 入ったら、みんなを 集めて 始める
function gather(st, now, ps) {
  const Z = st.L.stages[st.L.stages.length - 1];
  if (st.ph === 'play') {
    if (!ps.some((p) => p.hp > 0 && p.x >= Z.x0)) return;
    st.ph = 'gather'; st.gate = now + GATHER_MS;
    st.out.e.push(['b', st.gate]);
    return;
  }
  if (now < st.gate) return;
  const n = Math.max(1, Math.min(5, ps.length)), hp = BOSS.hp[n - 1], floor = st.L.starts[st.L.starts.length - 1].y;
  st.ph = 'boss';
  st.boss = { hp, max: hp, seen: new Map(), order: 0, seg: { m: 'rest', t: now, x: Z.x1 - 6, y: floor, d: -1, a: Z.x0 + 0.5, b: Z.x1 - 0.5, dur: 1800 } };
  st.out.b = true;
}
const ORDER = ['stomp', 'fire', 'stomp', 'breath'], ORDER2 = ['rocks', 'stomp', 'breath', 'fire', 'stomp'];
function bossThink(world, st, now, up) {
  const B = st.boss, s = B.seg;
  if (now < s.t + s.dur - LEAD) return;
  const t = Math.max(now, s.t + s.dur);
  if (s.m !== 'rest' || !up.length) { bossGo(st, t, 'rest'); return; }
  const late = B.hp <= B.max / 2;
  if (late && !B.late) { B.late = true; B.order = 0; }
  const l = B.late ? ORDER2 : ORDER;
  bossGo(st, t, l[B.order++ % l.length], up, world);
}
function bossGo(st, t, m, up = [], world = null) {
  const B = st.boss, o = B.seg, x = o.m === 'stomp' && t >= o.t + o.dur - 1 ? o.to : o.x, rnd = () => world.rng?.next?.() ?? Math.random();
  const seg = { m, t, x: r2(x), y: o.y, d: o.d, a: o.a, b: o.b };
  const near = up.slice().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
  if (near) seg.d = near.x < x ? -1 : 1;
  const inside = (v, e = 2.4) => r2(Math.max(o.a + e, Math.min(o.b - e, v)));
  if (m === 'stomp') { const q = up[Math.floor(rnd() * up.length)]; seg.to = inside(q.x + (rnd() - 0.5) * 2); if (Math.abs(seg.to - x) > 9) seg.to = inside(x + Math.sign(seg.to - x) * 9); }
  if (m === 'fire') { const n = BOSS.fire.n + (st.n > 3 ? 1 : 0); seg.pts = Array.from({ length: n }, (_, i) => inside(up[i % up.length].x + (i ? (rnd() - 0.5) * 5 : 0), 1)); }
  if (m === 'breath') seg.d = up.filter((p) => p.x < x).length >= up.length / 2 ? -1 : 1;
  if (m === 'rocks') { const n = BOSS.rocks.n + (st.n > 3 ? 1 : 0), w = (o.b - o.a) / n; seg.pts = Array.from({ length: n }, (_, i) => r2(o.a + w * (i + 0.25 + rnd() * 0.5))); }
  seg.dur = bossDur(m, B.late, seg.pts?.length);
  B.seg = seg;
  st.out.b = true;
}
function win(world, run, now) {
  const st = run.st;
  st.ph = 'win'; st.win = now;
  st.boss.seg = { ...st.boss.seg, m: 'down', t: now, x: r2(st.boss.seg.m === 'stomp' && now > st.boss.seg.t + 1700 ? st.boss.seg.to : st.boss.seg.x), dur: 1e9 };
  st.out.b = true;
  st.out.e.push(['win', now - st.t0]);
}
