// テニスの サーバー: 打ち返した（人の 画面から とどいた 物を たしかめる・球を 作る・看板技の 効き目）
import { BOSS_Y, LONG, DIVE_MS, fastOf, GAUGE, BUFF_MS, STOP_MS } from '../data/tennis.js';
import { touchOf, bound, shapeAt } from '../tennis-ball.js';
import { shotOf } from '../tennis-shot.js';
import { tossBall } from '../tennis-serve.js';
import { jobSign } from '../data/job-signs.js';
import { num, r2, room, fill, tier, near } from './tennis-util.js';

// 打ち返した: ありえる 物だけ（受ける 組・時こく・とどく 所・動ける 速さ・技は ゲージが 満タンの 時だけ）
// サーブの トスを 上げた
export function toss(world, st, p, t) { const G = st.G, b = tossBall(++G.ids, p, t); G.balls = G.balls.filter((q) => q.kind !== 'toss'); G.balls.push(b); st.out.push(['b', b, 'V', 'toss']); return b; }
export function onToss(world, st, p, e, now) { const G = st.G, t = Number(e[1]); if (G.sv?.i !== p.i || G.balls.some((q) => q.kind === 'toss') || !(t > now - 1000 && t < now + 150) || t < G.sv.at - 80) return; toss(world, st, p, t); }
export function onHit(world, st, p, e, now) {
  const G = st.G, b = G.balls.find((q) => q.id === e[1] || (e[1] === 'V' && q.kind === 'toss' && q.by === p.i)), no = () => { if (p.s) world.send(p.s, { t: 'tn', k: 's', n: now, no: st.no, p: [], e: [['n', e[1]]] }); };
  const t = Number(e[2]), x = Number(e[6]), y = Number(e[7]), kind = ['hit', 'high', 'skill'].includes(e[3]) ? e[3] : 'hit';
  if (!b || b.fly || b.side !== p.team || !G.on[p.team].includes(p.i) || (b.only && b.for !== p.i) || !(t > now - 1000 && t < now + 150) || !Number.isFinite(x + y) || t - (p.hitAt || 0) < 200 || t < (p.down || 0) - 80) return no();
  if (Math.hypot(x - p.x, y - p.y) > room(p, now) + 0.8 || (kind === 'skill' && (p.gauge < 0.99 || (b.only && b.kind !== 'toss')))) return no();
  const c = touchOf(b, t, x, y, { long: p.long > now - 300 ? LONG : 0, combo: p.combo, skill: kind === 'skill' }); if (!c) return no();
  p.x = x; p.y = y; bound(p, p.team); strike(world, st, p, b, { kind: c.how === 'serve' ? 'hit' : kind, ax: num(e[4], -1, 1), ay: num(e[5], -1, 1), t, ...c, q: guarded(st, p, c.q) });
}
// 伝説・幻の 職業: 対戦で 技を 使った 後、弱い 返しを 1回だけ ふつうの 球に
export function guarded(st, p, q) { if (q !== 'weak' || !p.ward) return q; p.ward = 0; st.out.push(['g', p.i]); return 'good'; }
// 球を 打った（人も コンピューターも）
export function strike(world, st, p, b, h) {
  const G = st.G, now = world.now(), sk = h.kind === 'skill', S = jobSign(p.job), id = ++G.ids, T = tier(p);
  G.balls = G.balls.filter((q) => q !== b); p.hitAt = h.t; p.down = h.far ? h.t + DIVE_MS : 0; const sv = h.how === 'serve'; if (sv) { G.sv = null; G.rally = 0; } else { p.hits++; if (h.q === 'just') p.justs++; G.rally++; } G.top = Math.max(G.top, G.rally);
  if (sk) p.gauge = T.keep; else if (!sv) { fill(p, GAUGE[h.q] * (G.boss ? 1 : GAUGE.vs)); if (p.combo) p.combo--; }
  let nb;
  if (b.chain) { // 大技の 球: 順に 打ちつなぐ
    const next = b.chain[0], q = st.ps.get(next), base = { id, by: p.i, t0: Math.round(h.t), from: [r2(p.x), r2(p.y), 1], curve: 0, pow: 2, kind: 'big', big: b.big, n: 0 };
    nb = q ? { ...base, side: 0, t1: Math.round(h.t) + 1600, to: near(world, G, q, 1.6), h: 4.6, for: next, only: 1, chain: b.chain.slice(1) } : { ...base, side: 1, t1: Math.round(h.t) + 1000, to: [0, BOSS_Y], h: 1.2, fly: 1, chain: null };
  } else nb = shotOf({ i: p.i, team: p.team, x: p.x, y: p.y, z: h.z, how: h.how, t: h.t, kind: h.kind, ax: h.ax, ay: h.ay, q: h.q, form: S.form, up: T.up }, { id, boss: !!G.boss, fast: fastOf(G), n: G.boss ? 0 : G.rally, wind: shapeAt(G.env, h.t).wind });
  if (b.free) nb.free = 1;
  G.balls.push(nb); st.out.push(['b', nb, b.id, h.q, h.how || '', h.far ? 1 : 0]);
  if (sk) skill(st, p, S.form, now);
}
function skill(st, p, f, now) {
  const G = st.G, B = G.boss, mates = G.on[p.team].map((i) => st.ps.get(i)), T = tier(p), up = T.up > 1, long = BUFF_MS * T.up, own = f === 'heal' ? 1 : 0, back = B ? Math.min(B.hmax - B.hearts, own + (p.gave ? 0 : T.heart)) : 0;
  if (back > own) p.gave = 1; // 段の おまけの ハートは 1人 1試合に 1回（毎回だと、伝説 3人で ★5が 97％ 勝てて しまった）
  if (back > 0) { B.hearts += back; st.out.push(['H', B.hearts, back]); } if (!B && T.ward) p.ward = 1;
  if (f === 'combo') p.combo = up ? 4 : 3; else if (f === 'guard') { G.wall[p.team] = up ? 2 : 1; st.out.push(['w', p.team, G.wall[p.team]]); } else if (f === 'cheer') for (const q of mates) { q.fast = now + long; if (q !== p) fill(q, 0.2); } else if (f === 'heal') for (const q of mates) q.long = now + long; else if (f === 'stop') { if (B) B.slow = now + long; else for (const i of G.on[1 - p.team]) st.ps.get(i).slow = now + STOP_MS * T.up; }
}
