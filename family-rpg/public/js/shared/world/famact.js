// 家族ダンジョンの 2つ目「横から見る 冒険」の サーバー（表 data/famact.js・計算 famact-phys.js・画面 client/famact.js）
//   サーバーが 決める: 敵と ボスの 動き・体力、床・つた、だれが たおれて いるか、旗、勝ち
//   画面が 決める: 自分の 居場所・自分の 攻撃が 当たったか・自分が 当たったか（通信の おくれで 理不尽に ならない）
//   戦い・セーブ・仲間には さわらない（ようすは run.st だけ。サーバーが 入れ直しに なったら、入口の 係が 町へ もどす）
//
//   画面 → サーバー { t: 'fa', r: '冒険の 番号.何回目の 挑戦'（ちがう 回の 位置と 出来事は すてる）, c: 画面の 時こく, n: サーバーの 時こく（見つもり）, p: [x, y, vx, vy, 向き, うごき, 乗って いる 物], e: [...] }
//     e: ['a', x, y, 向き, 番号, 何回目, 画面の 時こく] 攻撃した ／ ['h', 敵か 'B', 向き, 番号] 当てた ／ ['o'] 当たった ／ ['f'] 穴に 落ちた ／ ['r', 番] 助けた
//        ['c', 敵, 向き, 番号] たてに はじかれた ／ ['p', くずれる 板] ふんだ ／ ['G'] ゴールの 旗に とびついた
//        ['S', x, y, 向き] 技 ／ ['H', 敵か 'B', 向き, 番号] 技が 当たった ／ ['B', はじき返したか] 防いだ ／ ['P', 敵か 'B', 向き, 番号] はじき返した ／ ['R'] もう一度（全員 たおれた 後）／ ['V', 4] 画面の 版（3から … 攻撃は 5回で ひと区切り・ハートの 数は 人数ごと ／ 4から … 絆技が ある）／ ['Z'] 絆技の ボタン（はじめる・参加する）
//        ['g', 旗] ／ ['i', ハート] ／ ['s'] はじめから 送って ／ ['q'] 外へ 出る
//   サーバー → 画面 { t: 'fa', k: 'in', … }（はじめ・もどった 時）／ { t: 'fa', k: 's', n, p, f?, l?, v?, b?, z?: 絆ゲージと 絆技, e? }（0.1秒ごと）／ { t: 'fa', k: 'pong', c, n }
import { SIDE_MAPS, SIDE_STARS, sideBoss, ARMS, armOf, COMBO5, comboOk, foeHp, BOSS, HEARTS, heartsOf, HELP_HP, BOSS_HP, BOSS_REST, BOSS_REST_N, BOSS_CHAIN, BOSS_CHAIN_N, RED, CROWD, DOWN, LAST_MS, WAIT_MS, WAIT_SUM, SNAP_MS, peopleV, FOES, BOMB, CRUM, ROCK, GOAL, levelOf } from '../data/famact.js';
import { PH, patrolOf, foePos, bossAt, bossDur, liftY, vineP, rockAt } from '../famact-phys.js';
import { powerOf, moveOf, PARRY, WALL, STOP, CHEER, cheerUp, HEAL, HEAL_AT, HEART, BOND, bondPower } from '../data/famact-skills.js';
import { jobSign } from '../data/job-signs.js';
import { tierFx } from '../data/job-tier.js';
import { ITEMS } from '../data/items.js';
import { FD_GAMES, fdRunOf, fdInside, endFd, leaveFd, takeAndLeave } from './family-dungeon.js';
import { equipLook } from './world.js';
import { worn } from '../worn.js'; // 出発の 前に 選んだ 職業と 装備
import { BOSS_HIGH, zap } from './famact-high.js'; // ★4から

const GONE_MS = 4000; // これだけ 何も とどかない 人は 消える（もどると 先頭の 近くに 出る）
const RETRY_MS = 1500; // 「もう一度」の 直後、番号の ない 前の 版の 画面から とどいた 物を うたがう 間
const GATHER_MS = 3000, LEAD = 260; // LEAD … ボスの 動きは 少し 先の 時こくで 送る（とどいてから 始まる）
const num = (v, a, b) => { const n = Number(v); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : a; };
const r2 = (v) => Math.round(v * 100) / 100;

function newSt(world, run, n) {
  const L = levelOf(run.star, (run.seed ??= SIDE_STARS[run.star - 1].make ? Math.floor((world.rng?.next?.() ?? Math.random()) * 1e6) : 0)), now = world.now(); // 種は「もう一度」でも 同じ（同じ 道）
  const st = { ph: 'play', L, t0: now, n, foes: new Map(), ps: new Map(), lifts: new Map(), vines: new Map(), rocks: new Map(), crums: new Map(), goal: null, items: new Set(), chest: new Set(), high: BOSS_HIGH[SIDE_STARS[run.star - 1].boss] || null, flag: -1, boss: null, fall: 0, over: null, todo: [], cheer: 0, cup: 0, wall: 0, bond: { v: 0, on: null }, far: 0, best: 0, tries: 1, gate: 0, win: 0, acc: 0, out: fresh() };
  putFoes(st, now, -1);
  putMoves(st, now);
  return st;
}
const fresh = () => ({ f: new Set(), l: new Set(), v: new Set(), r: new Set(), b: false, z: false, e: [] });
const foeSeg = (st, f, now) => { const [a, b] = patrolOf(st.L, f.x, f.y, f.kind, FOES[f.kind].move === 'stand' ? 1 : 4); return { t: now, x: f.x, y: f.y, d: FOES[f.kind].move === 'stand' ? -1 : (f.id % 2 ? 1 : -1), a, b, k: 0, q: r2(st.L.v * peopleV(st.L.star, st.n)) }; };
function putFoe(st, f, now) {
  st.foes.set(f.id, { id: f.id, kind: f.kind, hp: foeHp(f.kind, st.n, st.L.star), sh: FOES[f.kind].guard || 0, seg: foeSeg(st, f, now), seen: new Map() });
  st.out.f.add(f.id);
}
function putFoes(st, now, fromX) {
  for (const f of st.L.foes) {
    if (f.x < fromX || (f.more && st.n < 3 && st.L.star < 2) || st.n < (f.from || 1)) continue;
    if (st.foes.get(f.id)?.hp > 0 && fromX >= 0) continue;
    putFoe(st, f, now);
  }
}
function putMoves(st, now) {
  for (const l of st.L.lifts) { st.lifts.set(l.id, { t: now, y: l.low, v: 0, n: 0 }); st.out.l.add(l.id); }
  for (const v of st.L.vines) { st.vines.set(v.id, { t: now, p: 0, v: 0 }); st.out.v.add(v.id); }
  for (const r of st.L.rocks) if (!st.rocks.get(r.id)?.done) { st.rocks.set(r.id, { t: now, x: r.x, v: 0 }); st.out.r.add(r.id); }
}
const live = (st, now) => [...st.ps.values()].filter((p) => p.s && now - p.last < GONE_MS);
// 先頭の 人（たおれて いない 中で いちばん 右）
const leader = (st, now, not) => live(st, now).filter((p) => p !== not && p.hp > 0).sort((a, b) => b.x - a.x)[0] || null;

// ───── 入る ─────
// いま いっしょに 冒険して いる 人数（回線が 切れて いる 人も、待って いる 間は 数える）
const heads = (run, st, now) => [...st.ps.values()].filter((p) => run.ids.has(p.id) && now - p.last < WAIT_MS).length;
function seat(world, run, s) {
  const st = run.st, now = world.now();
  let p = st.ps.get(s.charId);
  if (!p) {
    const w = worn(s.char).equip?.weapon, arm = armOf(ITEMS[w]?.cat), start = st.L.starts[0], lead = now - st.t0 > 3000 ? leader(st, now) : null;
    p = { i: st.ps.size, id: s.charId, arm, x: lead ? lead.gx : start.x + st.ps.size * 0.9, y: lead ? lead.gy : start.y, vx: 0, vy: 0, d: 1, a: 0, on: '', hp: 0, inv: 0, down: 0, seen: 0 };
    p.hp = p.max = heartsOf(now - st.t0 < 500 ? st.n : heads(run, st, now) + 1); // とちゅうで 入った 人は、その 時の 人数の 数
    p.gx = p.x; p.gy = p.y;
    st.ps.set(s.charId, p);
  }
  p.wp = worn(s.char).equip?.weapon || null; p.arm = armOf(ITEMS[p.wp]?.cat); // 出て、ちがう 装備で 入り直した 人も
  p.s = s; p.last = now; p.stamp = now;
  return p;
}
// wp … 本当の 武器の 名前（null は 素手）。着せ替えで 型の ちがう 武器を 見せて いても、家族の 画面で 同じ 攻撃に 見える ように
const who = (st) => [...st.ps.values()].filter((p) => p.s?.char).map((p) => ({ i: p.i, sid: p.s.id, name: p.s.char.name, look: p.s.char.look, job: worn(p.s.char).job, eq: equipLook(p.s.char), arm: p.arm, wp: p.wp }));
const pRow = (p, now) => [p.i, r2(p.x), r2(p.y), r2(p.vx), r2(p.vy), p.d, p.a, p.hp, p.stamp - now, p.on || 0, p.down ? now - p.down : 0, p.max];
const fRow = (f) => [f.id, f.kind, f.hp, f.seg, f.sh];
const rRow = (st, id) => { const q = st.rocks.get(id); return [id, q.t, r2(q.x), q.v]; };
function hello(world, run, s) {
  const st = run.st, now = world.now(), p = seat(world, run, s);
  // もどった 人は、先頭の 近くから
  const lead = leader(st, now, p);
  if (lead && Math.abs(lead.x - p.x) > 6) { p.x = p.gx = lead.gx; p.y = p.gy = lead.gy; }
  world.send(s, {
    t: 'fa', k: 'in', n: now, run: run.id, tries: st.tries, star: run.star, seed: run.seed, chest: [...st.chest], over: st.over, cheer: st.cheer, cup: st.cup, wall: st.wall, me: p.i, at: [p.gx, p.gy], who: who(st), ph: st.ph, flag: st.flag, items: [...st.items], gate: st.gate,
    p: live(st, now).map((q) => pRow(q, now)), f: [...st.foes.values()].filter((f) => f.hp > 0).map(fRow), l: [...st.lifts].map(([id, q]) => [id, q.t, q.y, q.v]), v: [...st.vines].map(([id, q]) => [id, q.t, q.p, q.v]), r: [...st.rocks.keys()].map((id) => rRow(st, id)), c: [...st.crums].filter(([, t]) => now - t < CRUM.gone), goal: st.goal && { t: st.goal.t, x: st.goal.x, y: st.goal.y, got: [...st.goal.got] }, b: bossRow(st), z: bondRow(st),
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
  owed: (world, { st }) => (st.win ? wonOf(st) : null),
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
  // 前の 回の 位置・出来事が、「もう一度」の 後に とどいた（送り直しの 頼みと、外へ 出るだけは 聞く）
  if (stale(run, st, p, m, now)) { if (Array.isArray(m.e)) for (const e of m.e.slice(0, 12)) if (e?.[0] === 's' || e?.[0] === 'q' || e?.[0] === 'V') onEv(world, run, p, e, now); return; }
  if (Array.isArray(m.p)) {
    const q = m.p;
    p.x = num(q[0], 0, st.L.w); p.y = num(q[1], -10, 30); p.vx = num(q[2], -30, 30); p.vy = num(q[3], -40, 40); p.d = q[4] < 0 ? -1 : 1; p.a = num(q[5], 0, 9) | 0; p.on = String(q[6] || '').slice(0, 6);
    p.stamp = num(m.n, now - 3000, now + 200);
    if (p.a < 2 && p.hp > 0 && !p.on) { p.gx = p.x; p.gy = p.y; }
  }
  if (Array.isArray(m.e)) for (const e of m.e.slice(0, 12)) if (Array.isArray(e)) onEv(world, run, p, e, now);
}
function stale(run, st, p, m, now) {
  if (m.r !== undefined) return m.r !== `${run.id}.${st.tries}`;
  return st.tries > 1 && now - st.t0 < RETRY_MS && !(Array.isArray(m.p) && Math.hypot(num(m.p[0], 0, st.L.w) - p.x, num(m.p[1], -10, 30) - p.y) < 6);
}
function onEv(world, run, p, e, now) {
  const st = run.st, out = st.out.e, up = p.hp > 0;
  switch (e[0]) {
    case 'a': { const k = up ? swing(p, e) : 0; if (k) out.push(['a', p.i, r2(num(e[1], 0, st.L.w)), r2(num(e[2], -10, 30)), e[3] < 0 ? -1 : 1, k]); break; }
    case 'h': if (up || late(p, now)) strike(world, run, p, e[1], e[2] < 0 ? -1 : 1, Number(e[3]) || 0, now); break;
    case 'o': if (up && now >= p.inv && now >= st.wall && !st.win) lose(st, p, now, Math.min(RED[run.star - 1] + CROWD(run.star, st.n), Number(e[1]) || 1)); break;
    case 'S': if (up && !st.win && !st.over && now - (p.cast || -1e9) > 4000) cast(world, run, p, e, now); break;
    case 'H': if (up || late(p, now)) skillHit(world, run, p, e[1], e[2] < 0 ? -1 : 1, Number(e[3]) || 0, now); break;
    case 'B': if (up) { out.push(['B', p.i, e[1] ? 1 : 0]); if (!e[1] && now - (p.blk || 0) > 250) { p.blk = now; bondUp(st, BOND.block / st.n); } } break;
    case 'Z': bondPress(st, p, now); break;
    case 'P': if (up) parry(world, run, p, e[1], e[2] < 0 ? -1 : 1, Number(e[3]) || 0, now); break;
    case 'R': if (st.over) retry(world, run, p); break;
    case 'V': p.ver = Number(e[1]) || 0; p.cb = null; p.sw = new Map(); break; // 画面を 開き直した: 時計も 番号も 変わる
    case 'f': if (up) lose(st, p, now); break;
    case 'r': { const q = [...st.ps.values()].find((o) => o.i === e[1]); if ((up || late(p, now)) && !st.over && q && q !== p && q.down) { back(st, q, now, p); bondUp(st, BOND.help / st.n); } break; }
    case 'g': {
      const i = Number(e[1]);
      if (st.L.flags[i] && i > st.flag) { st.flag = i; for (const q of st.ps.values()) if (q.hp > 0) q.hp = q.max; out.push(['g', i, p.i]); }
      break;
    }
    case 'i': { const i = Number(e[1]); if (up && st.L.items[i] && !st.items.has(i)) { st.items.add(i); p.hp = Math.min(p.max, p.hp + 1); out.push(['i', i, p.i]); } break; }
    case 'x': { const i = Number(e[1]); if (up && st.L.chests[i] && !st.chest.has(i)) { st.chest.add(i); for (const q of st.ps.values()) if (q.hp > 0) q.hp = q.max; out.push(['x', i, p.i]); } break; } // 宝箱: 全員 元気に・ゲージ（画面が 足す）
    case 'c': if (up) guard(st, p, e[1], e[2] < 0 ? -1 : 1, Number(e[3]) || 0, now); break;
    case 'p': { const id = String(e[1]); if (st.L.crums.some((c) => c.id === id) && now - (st.crums.get(id) || 0) > CRUM.gone) { st.crums.set(id, now); out.push(['p', id, now]); } break; }
    case 'G': if (st.goal && !st.goal.got.has(p.i) && now >= st.goal.t) { st.goal.got.add(p.i); out.push(['G', p.i, st.goal.got.size]); } break;
    case 's': hello(world, run, p.s); break;
    case 'q': if (st.win) takeAndLeave(world, run, p.s, wonOf(st)); else leaveFd(world, p.s); break;
    default:
  }
}
// ほとんど 同時に たおれた 人の、最後の 一打・助けた は 数える（自分の 画面では まだ 元気だった）
const late = (p, now) => p.down && now - p.down < LAST_MS;
// 攻撃した: 何回目か（0 … 決まりより 多い ＝ なかった 事に する）。前の 版の 画面からは 番号が 来ないので、今までどおり
function swing(p, e) {
  const no = Number(e[4]), k = Math.floor(num(e[5], 1, COMBO5.n)), t = Number(e[6]);
  if (!(p.ver > 2) || !Number.isFinite(no) || !Number.isFinite(t)) return 1;
  const ok = comboOk(p.cb, k, t, ARMS[p.arm]);
  (p.sw ||= new Map()).set(no, ok ? k : 0); if (p.sw.size > 12) p.sw.delete(p.sw.keys().next().value);
  if (ok) p.cb = { k, t };
  return ok ? k : 0;
}
// 当てた（1ふり 1回。力は 武器の 形で きまる）
function strike(world, run, p, id, d, no, now) {
  const st = run.st, A = ARMS[p.arm];
  if (id === 'B') {
    const B = st.boss;
    if (!B || st.ph !== 'boss' || no <= (B.seen.get(p.i) || 0) || p.sw?.get(no) === 0) return;
    B.seen.set(p.i, no);
    hurtBoss(world, run, p, d, power(st, A, now, p.sw?.get(no)), now);
    return;
  }
  const f = st.foes.get(Number(id));
  if (!f || f.hp <= 0 || no <= (f.seen.get(p.i) || 0) || p.sw?.get(no) === 0) return;
  f.seen.set(p.i, no);
  hurtFoe(st, p, f, d, power(st, A, now, p.sw?.get(no)), now);
}
export const power = (st, A, now, k = 1) => { const n = k >= COMBO5.n ? A.fin : A.dmg; return now < st.cheer ? Math.round(n * (st.cup || CHEER.up)) : n; }; // 応援を もらって いる 間は 強い
function hurtBoss(world, run, p, d, dmg, now) {
  const st = run.st, B = st.boss;
  B.hp = Math.max(0, B.hp - dmg);
  if (!st.bond.on) { st.high?.hurt?.(st, now); bondUp(st, (BOND.hit * dmg) / B.max); }
  st.out.e.push(['h', 'B', p.i, d, B.hp, dmg]);
  if (!B.hp) win(world, run, now);
}
function hurtFoe(st, p, f, d, dmg, now, z = 0) {
  f.hp -= dmg;
  if (f.hp <= 0) { f.hp = 0; st.out.e.push(['k', f.id, p.i, d]); return; }
  const at = foePos(f.kind, f.seg, now);
  if (z || !FOES[f.kind].heavy) f.seg = { ...f.seg, t: now, x: r2(at.x), d: FOES[f.kind].guard ? d : -d, k: d, p: undefined, ...(z ? { z: 1 } : null) };
  if (z) { f.free = now + z; f.sh = 0; }
  st.out.f.add(f.id);
  st.out.e.push(['h', f.id, p.i, d, f.hp]);
}
// ───── 技・はじき返す ─────
function cast(world, run, p, e, now) {
  const st = run.st, job = worn(p.s.char).job, K = jobSign(job), F = tierFx(job), x = r2(num(e[1], 0, st.L.w)), y = r2(num(e[2], -10, 30));
  p.cast = now; p.K = K; p.up = F.up; p.pow = F.pow; p.done = new Map();
  st.out.e.push(['S', p.i, x, y, e[3] < 0 ? -1 : 1]);
  bondUp(st, BOND.skill / st.n);
  if (K.form === 'heal') st.todo.push({ t: now + HEAL_AT, by: p, heal: 1 });
  if (K.form === 'heal' && F.up > 1) { st.wall = Math.max(st.wall, now + HEAL_AT + HEAL.safe); st.out.e.push(['W', st.wall]); }
  if (K.form === 'guard') { st.wall = Math.round(now + WALL.wind + WALL.last * F.up); st.out.e.push(['W', st.wall]); }
  if (K.form === 'cheer') { st.cup = Math.max(now < st.cheer ? st.cup : 0, cheerUp(F.pow)); st.cheer = Math.round(now + CHEER.wind + CHEER.last * F.up); st.out.e.push(['C', st.cheer, p.i, st.cup]); }
  if (F.heart && K.form === 'heal') st.todo.push({ t: now + HEART.late, by: p, one: F.heart }); else if (F.heart) for (const q of st.ps.values()) if (q.s && Math.abs(q.x - p.x) < HEART.r) heart(st, q, F.heart, now);
}
function heart(st, p, n, now) { if (p.hp > 0 && p.hp < p.max && !(now < p.heartAt)) { p.heartAt = now + HEART.gap; p.hp = Math.min(p.max, p.hp + n); st.out.e.push(['+', p.i, p.hp]); } }
// 技が 当たった（使ってから 少しの 間だけ・1つの 相手に 決まった 回数まで）
function skillHit(world, run, p, id, d, no, now) {
  const st = run.st, K = p.K, boss = id === 'B';
  if (!K || now - p.cast > 3500) return;
  const M = moveOf(K), dmg = powerOf(K, boss, p.pow), n = p.done.get(id) || 0;
  if (!dmg || n >= (M.n || 1)) return;
  if (boss) {
    const B = st.boss;
    if (!B || st.ph !== 'boss') return;
    p.done.set(id, n + 1);
    if (K.form === 'stop' && !st.bond.on) { if (st.high) st.high.longer(st, now, STOP.boss * 0.6 * p.up); else hold(st, now, p.up); }
    hurtBoss(world, run, p, d, dmg * (st.high?.soft(st, now) || 1), now);
    return;
  }
  const f = st.foes.get(Number(id));
  if (!f || f.hp <= 0) return;
  p.done.set(id, n + 1);
  hurtFoe(st, p, f, d, dmg, now, K.form === 'stop' ? STOP.last * p.up : 0);
}
// ボスの 足止め: 地面に いれば、技を やめて 目を 回す。空の 上なら、次の ひと休みが のびる
function hold(st, now, up = 1) {
  const B = st.boss, s = B.seg, ms = Math.round(STOP.boss * up);
  if (s.m === 'stomp') { B.rest = ms; return; }
  B.seg = { m: 'rest', t: now, x: s.x, y: s.y, d: s.d, a: s.a, b: s.b, z: 1, dur: ms + (s.m === 'rest' ? Math.max(0, s.t + s.dur - now) : 500) };
  st.out.b = true;
}
function parry(world, run, p, id, d, no, now) {
  const st = run.st;
  if (now - (p.par || 0) < 200) return;
  if (id === 'B') { if (st.boss && st.ph === 'boss') { p.par = now; if (!st.bond.on) { st.high?.parry(st, now); bondUp(st, BOND.parry / st.n); } hurtBoss(world, run, p, d, PARRY.boss, now); } return; }
  const f = st.foes.get(Number(id));
  if (!f || f.hp <= 0) return;
  p.par = now; f.seen.set(p.i, Math.max(no, f.seen.get(p.i) || 0));
  hurtFoe(st, p, f, d, PARRY.foe, now, 1800);
}
// たてに はじかれた（何回か つづけると たてが こわれて、目を 回す）
function guard(st, p, id, d, no, now) {
  const f = st.foes.get(Number(id));
  if (!f || f.hp <= 0 || !(f.sh > 0) || no <= (f.seen.get(p.i) || 0) || p.sw?.get(no) === 0) return;
  f.seen.set(p.i, no);
  f.sh--;
  if (!f.sh) { f.seg = { ...f.seg, t: now, x: r2(foePos(f.kind, f.seg, now).x), d: -d, k: d, z: 1 }; st.out.f.add(f.id); }
  st.out.e.push(['c', f.id, p.i, d, f.sh]);
}
// ───── 絆技（数と 流れは data/famact-skills.js の BOND）─────
//   st.bond = { v: たまった 量, on: { t: 押した 時, by, who: 参加した 人, go: 技が はじまる 時, done: 当てた } }
const bondRow = ({ bond: q, ph }) => (ph === 'boss' ? [Math.floor(q.v), q.on ? { t: q.on.t, by: q.on.by, who: q.on.who, go: q.on.go } : 0] : null);
function bondUp(st, v) {
  const q = st.bond; if (st.ph !== 'boss' || q.on || !(v > 0) || q.v >= BOND.max) return;
  const was = Math.floor(q.v); q.v = Math.min(BOND.max, q.v + v); if (Math.floor(q.v) !== was) st.out.z = true;
}
function bondPress(st, p, now) {
  const q = st.bond, B = st.boss; if (st.ph !== 'boss' || !B?.hp || st.over) return;
  if (q.on) { if (!q.on.go && !q.on.who.includes(p.i)) { q.on.who.push(p.i); st.out.z = true; } return; } // たおれて いる 人も 参加できる
  if (q.v < BOND.max || p.hp <= 0) return;
  q.v = 0; q.on = { t: now, by: p.i, who: [p.i], go: 0, done: false }; st.out.z = true;
  bondStill(st, now, BOND.join + BOND.cut + BOND.fly + BOND.after + BOND.daze);
}
// 家族は 当たらない・ボスは 止まる（ms の 間）
function bondStill(st, now, ms) {
  const B = st.boss, s = B.seg;
  st.wall = Math.max(st.wall, now + ms - 500); st.out.e.push(['W', st.wall]);
  B.rest = 0; if (st.high) st.high.still(st, now, ms); else { const x = bossAt(s, now).x; B.seg = { m: 'rest', t: now, x: r2(Math.max(s.a + 2, Math.min(s.b - 2, x))), y: s.y, d: s.d, a: s.a, b: s.b, z: 1, dur: ms }; }
  st.out.b = true;
}
function bondTick(world, run, now, ps) {
  const st = run.st, q = st.bond.on; if (!q) return;
  if (st.ph !== 'boss') { st.bond.on = null; return; }
  if (!q.go) { // 全員 押したら すぐ・3秒 たったら、押した 人だけで（前の 版の 画面の 人は 待たない）
    if (now < q.t + BOND.join && ps.some((p) => p.ver > 3 && !q.who.includes(p.i))) return;
    q.go = now + 120; st.out.z = true; bondStill(st, now, 120 + BOND.cut + BOND.fly + BOND.after + BOND.daze); return;
  }
  if (!q.done && now >= q.go + BOND.cut + BOND.fly) {
    q.done = true; const B = st.boss, l = [...st.ps.values()].filter((p) => q.who.includes(p.i)), signs = l.map((p) => jobSign(p.s?.char ? worn(p.s.char).job : ''));
    hurtBoss(world, run, { i: -1 }, 1, Math.ceil(B.max * bondPower(signs, Math.max(l.length, ps.length))), now);
    if (!st.win) for (const p of ps) if (p.down) back(st, p, now, l[0] || p); else if (p.hp < p.max) { p.hp = Math.min(p.max, p.hp + Math.max(1, Math.round(p.max * BOND.heal))); st.out.e.push(['+', p.i, p.hp]); }
  }
  if (st.bond.on && now >= q.go + BOND.cut + BOND.fly + BOND.after) { st.bond.on = null; st.out.z = true; }
}
function lose(st, p, now, n = 1) {
  p.hp = Math.max(0, p.hp - n);
  p.inv = now + 900;
  if (p.hp > 0) { st.out.e.push(['o', p.i, p.hp]); return; }
  p.hp = 0; p.down = now;
  st.out.e.push(['d', p.i]);
}
function back(st, p, now, by, full = false) { // 助けて もらうと ハートが もどる（★ごと。回復の 技なら いつも 元気いっぱい）・自分で もどると ハート1つ
  p.down = 0; p.hp = full || st.win ? p.max : by ? Math.round(Math.max(1, HELP_HP[st.L.star - 1] - (st.n > 2 ? 1 : 0)) * p.max / HEARTS) : 1; p.inv = now + 1500;
  st.out.e.push(['u', p.i, by ? by.i : -1, p.hp]);
}

// ───── 時間 ─────
export function tickFa(world, dt) {
  for (const run of world.fdRuns?.values() || []) if (run.game === 'side' && run.st && !run.hall) tickRun(world, run, dt);
}
function tickRun(world, run, dt) {
  const st = run.st, now = world.now(), inn = new Set(fdInside(world, run));
  for (const p of st.ps.values()) if (p.s && (!inn.has(p.s) || !SIDE_MAPS.includes(p.s.map))) p.s = null; // 外へ 出た・切れた
  const ps = live(st, now), most = heartsOf(heads(run, st, now)); let up;
  for (const p of ps) if (most > p.max) p.max = most; // 家族が へった: のこりの 人の ハートの 上限が ふえる（回復は しない。人が ふえても へらさない）
  for (const q of st.todo.filter((k) => now >= k.t)) { st.todo.splice(st.todo.indexOf(q), 1); if (q.one) { if (!st.over) for (const p of ps) heart(st, p, q.one, now); } else if (!st.over) for (const p of ps) if (p.down) back(st, p, now, q.by, true); else if (p.hp < p.max) { p.hp = p.max; st.out.e.push(['+', p.i]); } }
  up = ps.filter((p) => p.hp > 0);
  const off = !st.win && !st.over && [...st.ps.values()].some((p) => p.hp > 0 && !ps.includes(p) && run.ids.has(p.id) && now - p.last < WAIT_MS); if (off) st.off = (st.off || 0) + dt; // 元気な まま 回線が 切れて いる 人が いる 時間の 合計（出て 行った 人・1分 もどらない 人は 数えない）
  if (st.win) {
    if (goal(world, run, now, ps)) return;
  } else if (st.over) {
    if (ps.length && !ps.some((p) => p.ver > 1) && now - st.over.t > 3500) { retry(world, run, null); return; } // 前の 画面の 人だけ: 選ぶ まどが 出ないので、そのまま もう一度
  } else if (ps.length && !up.length && !st.bond.on && !(st.wait = off && st.off < WAIT_SUM)) { // wait … 元気な 家族の 回線が 切れて いる
    st.fall ||= now;
    if (now - st.fall >= LAST_MS && !st.todo.some((q) => q.heal)) end(st, ps, now); // 回復の 技が とどく 前なら、待つ
  } else { st.fall = 0; for (const p of ps) if (p.down && now - p.down > DOWN[run.star - 1]) back(st, p, now, null); }
  st.far = Math.max(st.far, ...up.map((p) => p.x));
  for (const f of st.foes.values()) if (f.free && now >= f.free && f.hp > 0) { f.free = 0; if (f.seg.z) { const at = foePos(f.kind, f.seg, now); f.seg = { ...f.seg, t: now, x: r2(at.x), k: 0, z: undefined }; st.out.f.add(f.id); } } // 足止めが とけた
  moves(st, now, up);
  if (st.L.bolts.length && !st.over && !st.win) zap(st, now, up, (f, d, n) => hurtFoe(st, { i: -1 }, f, d, n, now));
  bombers(st, now, up);
  if (st.ph === 'play' || st.ph === 'gather') gather(st, now, ps);
  if (st.ph === 'boss') bondTick(world, run, now, ps);
  if (st.ph === 'boss') { if (st.high) st.high.think(st, now, up, () => world.rng?.next?.() ?? Math.random()); else bossThink(world, st, now, up); }
  st.acc += dt;
  if (st.acc < SNAP_MS || !ps.length) return;
  st.acc = Math.min(SNAP_MS, st.acc - SNAP_MS);
  const o = st.out, m = { t: 'fa', k: 's', n: now, p: ps.map((p) => pRow(p, now)) };
  if (o.f.size) m.f = [...o.f].map((id) => st.foes.get(id)).filter((f) => f?.hp > 0).map(fRow);
  if (o.l.size) m.l = [...o.l].map((id) => { const q = st.lifts.get(id); return [id, q.t, r2(q.y), q.v]; });
  if (o.v.size) m.v = [...o.v].map((id) => { const q = st.vines.get(id); return [id, q.t, r2(q.p), q.v]; });
  if (o.r.size) m.r = [...o.r].map((id) => rRow(st, id));
  if (o.z) m.z = bondRow(st);
  if (o.b) m.b = bossRow(st);
  if (o.e.length) m.e = o.e;
  st.out = fresh();
  for (const p of ps) world.send(p.s, m);
}
const bossRow = ({ boss: b, L }) => b && { hp: b.hp, max: b.max, seg: b.seg, ...(b.hz ? { hz: b.hz } : null), name: sideBoss(L.star) };
// 全員 たおれた: そこで 終わり。どこまで 進んだか … p 道の わりあい（0〜100）・b ボスの のこり（0〜100。会って いない … なし）・up 前より のびた
function end(st, ps, now) {
  const last = ps.slice().sort((a, b) => b.down - a.down)[0], Z = st.L.stages[st.L.stages.length - 1], B = st.boss;
  const p = B ? 100 : Math.max(0, Math.min(99, Math.floor((walked(st.L, st.far) / walked(st.L, Z.x0)) * 100))), b = B ? Math.max(1, Math.ceil((B.hp / B.max) * 100)) : undefined, score = p + (B ? 100 - b : 0);
  st.over = { t: now, i: last.i, p, b, n: st.tries, up: st.tries > 1 ? score - st.best : 0 };
  st.best = Math.max(st.best, score);
  st.out.e.push(['E', st.over]);
}
// どんなに 速くても、走る だけで かかる 時間の 7割より 短い … 道を とばした。いちばん 速い タイムに 残さない
const wonOf = (st) => ({ ms: st.win - st.t0, best: !tooFast(st) });
const tooFast = (st) => st.win - st.t0 < (walked(st.L, st.L.stages[st.L.stages.length - 1].x0) / PH.run) * 700;
// 場面の 間（見えない 所）を のぞいた 道のり
const walked = (L, x) => L.stages.reduce((n, z) => n + Math.max(0, Math.min(x, z.x1) - z.x0), 0);
// もう一度: 同じ ★の 始めから、すぐ（だれか 1人が 選べば、みんなで）
function retry(world, run, p) {
  const old = run.st, list = fdInside(world, run), st = run.st = newSt(world, run, Math.max(1, list.filter((s) => !s.away).length)); // 回線が 切れて いる 人は 数えない
  st.tries = old.tries + 1; st.best = old.best;
  for (const s of list) { const q = seat(world, run, s); q.ver = old.ps.get(s.charId)?.ver || 0; q.job = 0; }
  for (const s of list) { world.send(s, { t: 'fa', k: 's', n: world.now(), p: [], e: [['M', p?.s?.char?.name || '']] }); hello(world, run, s); }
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
  for (const r of st.L.rocks) {
    const q = st.rocks.get(r.id);
    if (q.done) continue;
    const at = rockAt(r, q, now), n = up.filter((p) => p.on === r.id).length;
    if (at.in) { q.done = true; q.x = r.tx; q.t = now - 60; q.v = 0; st.out.r.add(r.id); st.out.e.push(['R', r.id]); continue; }
    if (n) q.off = now;
    const v = n ? ROCK.v[Math.min(5, n)] : now - (q.off || 0) > 260 ? 0 : q.v;
    if (v !== q.v) { q.x = at.x; q.t = now; q.v = v; st.out.r.add(r.id); }
    if (v) for (const f of st.foes.values()) if (f.hp > 0 && f.seg.x > r.x && f.seg.x < r.tx + 6 && Math.abs(f.seg.y - r.y) < 1) { const x = foePos(f.kind, f.seg, now).x; if (x > at.x && x < at.x + ROCK.w + 0.4) { f.hp = 0; st.out.e.push(['k', f.id, -1, 1]); } } // 岩に おされて ころり
  }
}
// ばくだんを 持つ 敵: 近くに 人が いる 間、1人（★3は 2人分）を ねらって なげる
function bombers(st, now, up) {
  for (const f of st.foes.values()) {
    if (f.hp <= 0 || FOES[f.kind].move !== 'stand' || now - f.seg.t < (f.seg.p ? BOMB.every / f.seg.q : 900)) continue;
    const l = up.filter((p) => Math.abs(p.x - f.seg.x) < BOMB.see && Math.abs(p.y - f.seg.y) < 8).sort((a, b) => Math.abs(a.x - f.seg.x) - Math.abs(b.x - f.seg.x));
    if (!l.length) { if (f.seg.p) { f.seg = { ...f.seg, t: now, k: 0, p: undefined }; st.out.f.add(f.id); } continue; }
    const q = l[(f.turn = (f.turn || 0) + 1) % l.length], x = foePos(f.kind, f.seg, now).x, d = q.x < x ? -1 : 1;
    const aim = (v) => r2(Math.max(1, Math.min(st.L.w - 1, Math.abs(v - x) < 1.6 ? x + d * 1.6 : v)));
    f.seg = { ...f.seg, t: now, x: r2(x), d, k: 0, p: st.L.star > 2 ? [aim(q.x), aim(q.x + d * 2.6)] : [aim(q.x + q.vx * 0.12)] };
    st.out.f.add(f.id);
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
  if (now < st.gate || st.over) return;
  const n = Math.max(1, Math.min(5, ps.length)), hp = st.high ? st.high.hp(n) : BOSS_HP[st.L.star - 1][n - 1], floor = st.L.starts[st.L.starts.length - 1].y;
  st.ph = 'boss';
  for (const p of ps) { p.hp = p.max; p.down = 0; } // 元気に して 始める
  st.out.e.push(['H']);
  st.boss = { hp, max: hp, seen: new Map(), order: 0, seg: st.high ? st.high.first(Z, floor, now) : { m: 'rest', t: now, x: Z.x1 - 6, y: floor, d: -1, a: Z.x0 + 0.5, b: Z.x1 - 0.5, dur: 1800 } };
  st.out.b = true;
}
const ORDER = ['stomp', 'fire', 'tail', 'breath'], LATE = ['rocks', 'tail', 'stomp', 'fire', 'breath'], ORDER2 = ['rocks', 'tail', 'stomp', 'breath', 'fire', 'tail', 'stomp'], ORDER3 = ['rocks', 'tail', 'stomp', 'stomp', 'breath', 'fire', 'tail', 'rocks', 'stomp', 'fire'];
// ★2から・3人から: 半分に なると、手下を よぶ（★2からは、のこり 4分の1でも もう 一度）
function friends(st, now, s) {
  const n = Math.max(2, Math.min(5, st.n));
  for (let i = 0; i < n; i++) { const kind = i % 2 ? 'pururin' : 'koumorin', x = s.a + 3 + ((s.b - s.a - 6) * i) / Math.max(1, n - 1); putFoe(st, { id: 900 + i, kind, x, y: kind === 'pururin' ? s.y : s.y - 2.6 }, now); }
  st.out.e.push(['F']);
}
function bossThink(world, st, now, up) {
  const B = st.boss, s = B.seg;
  if (st.over || now < s.t + s.dur - LEAD) return;
  const t = Math.max(now, s.t + s.dur);
  const late = B.hp <= B.max / 2, chain = s.m !== 'rest' && !B.rest && up.length && !B.chain && (world.rng?.next?.() ?? Math.random()) < BOSS_CHAIN[late ? 1 : 0][st.L.star - 1] + Math.max(0, st.n - 2) * BOSS_CHAIN_N; // つづけて もう 1つ（ひと休み なし）
  B.chain = chain;
  if ((s.m !== 'rest' && !chain) || !up.length) { bossGo(st, t, 'rest'); return; }
  if (late && !B.late) { B.late = true; B.order = 0; if (st.L.star > 1 || st.n > 2) friends(st, now, s); }
  if (B.hp <= B.max / 4 && !B.last && st.L.star > 1) { B.last = true; friends(st, now, s); }
  const l = B.late ? (st.L.star > 2 ? ORDER3 : st.L.star > 1 ? ORDER2 : LATE) : st.L.star > 1 ? ORDER2 : ORDER;
  bossGo(st, t, l[B.order++ % l.length], up, world);
}
function bossGo(st, t, m, up = [], world = null) {
  const B = st.boss, o = B.seg, x = o.m === 'stomp' && t >= o.t + o.dur - 1 ? o.to : o.x, rnd = () => world.rng?.next?.() ?? Math.random();
  const seg = { m, t, x: r2(x), y: o.y, d: o.d, a: o.a, b: o.b };
  const near = up.slice().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
  if (near) seg.d = near.x < x ? -1 : 1;
  const inside = (v, e = 2.4) => r2(Math.max(o.a + e, Math.min(o.b - e, v)));
  if (m === 'stomp') { const q = up[Math.floor(rnd() * up.length)]; seg.to = inside(q.x + (rnd() - 0.5) * 2); if (Math.abs(seg.to - x) > 9) seg.to = inside(x + Math.sign(seg.to - x) * 9); }
  if (m === 'fire') { const n = Math.max(BOSS.fire.n, Math.min(5, st.n)) + (st.L.star > 2 ? 1 : 0); seg.pts = Array.from({ length: n }, (_, i) => inside(up[i % up.length].x + (i ? (rnd() - 0.5) * 5 : 0), 1)); }
  if (m === 'breath') seg.d = up.filter((p) => p.x < x).length >= up.length / 2 ? -1 : 1;
  if (m === 'rocks') { const n = BOSS.rocks.n + (st.n > 2 ? 1 : 0) + (st.L.star > 2 ? 1 : 0), w = (o.b - o.a) / n; seg.pts = Array.from({ length: n }, (_, i) => r2(o.a + w * (i + 0.25 + rnd() * 0.5))); }
  seg.dur = bossDur(m, B.late, seg.pts?.length) * (m === 'rest' ? BOSS_REST[st.L.star - 1] * BOSS_REST_N[Math.min(5, Math.max(1, st.n)) - 1] : 1);
  if (m === 'rest' && B.rest) { seg.dur += B.rest; seg.z = 1; B.rest = 0; }
  B.seg = seg;
  st.out.b = true;
}
function win(world, run, now) {
  const st = run.st;
  st.ph = 'win'; st.win = now; st.boss.hz = null; st.bond.on = null;
  if (st.high) st.boss.seg = { ...st.boss.seg, ...st.high.at(st.boss.seg, now), m: 'down', t: now, dur: 1e9 }; else st.boss.seg = { ...st.boss.seg, m: 'down', t: now, x: r2(st.boss.seg.m === 'stomp' && now > st.boss.seg.t + 1700 ? st.boss.seg.to : st.boss.seg.x), dur: 1e9 };
  st.out.b = true;
  for (const f of st.foes.values()) if (f.hp > 0 && f.id >= 900) { f.hp = 0; st.out.e.push(['k', f.id, -1, 1]); }
  st.out.e.push(['win', now - st.t0]);
}
// 勝った あと: 部屋の まん中に 旗が 立つ → みんなで とびつく（とびつけなくても、少し たつと 終わる）
function goal(world, run, now, ps) {
  const st = run.st, B = st.boss.seg;
  for (const p of ps) if (p.down && now - p.down > 1200) back(st, p, now, null);
  if (!st.goal) { st.goal = { t: st.win + GOAL.wait, x: r2((B.a + B.b) / 2), y: B.y, got: new Set(), all: 0 }; st.out.e.push(['T', st.goal.t, st.goal.x, st.goal.y]); }
  const G = st.goal;
  if (!G.all && (now > G.t + GOAL.max || (ps.length && ps.every((p) => G.got.has(p.i))))) { G.all = now; st.out.e.push(['A', G.got.size]); }
  if (!G.all || now - G.all < GOAL.after) return false;
  for (const p of st.ps.values()) if (p.down) back(st, p, now, null);
  endFd(world, run, { ms: st.win - st.t0, own: tooFast(st) ? new Set() : null }); // own … だれも 書かない
  return true;
}
