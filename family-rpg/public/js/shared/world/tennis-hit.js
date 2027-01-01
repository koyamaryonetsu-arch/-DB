// テニスの サーバー: 打ち返した（人の 画面から とどいた 物を たしかめる・球を 作る・看板技の 効き目）
import { GOLD, BEHIND, KMH, LONG, DIVE_MS, fastOf, GAUGE, BUFF_MS, STOP_MS, WALL_MS, PUSH_MS } from '../data/tennis.js';
import { touchOf, bound, shapeAt } from '../tennis-ball.js';
import { shotOf, boostOf } from '../tennis-shot.js';
import { tossBall, svKeep } from '../tennis-serve.js';
import { jobSign } from '../data/job-signs.js';
import { pushBig, incoming } from './tennis-boss.js';
import { STOP_BOSS } from '../data/tennis-boss.js';
import { num, rnd, room, fill, tier, r2, auto } from './tennis-util.js';

// サーブの トスを 上げた
export function toss(world, st, p, t) { const G = st.G; svKeep(G, p); const b = tossBall(++G.ids, p, t); G.balls = G.balls.filter((q) => q.kind !== 'toss'); G.balls.push(b); st.out.push(['b', b, 'V', 'toss']); return b; }
export function onToss(world, st, p, e, now) { const G = st.G, t = Number(e[1]); if (G.sv?.i !== p.i || G.balls.some((q) => q.kind === 'toss') || !(t > now - 1000 && t < now + 150) || t < G.sv.at - 80) return; toss(world, st, p, t); }
// 打ち返した: ありえる 物だけ（受ける 組・時こく・とどく 所・動ける 速さ・技は ゲージが 満タンの 時だけ）
export function onHit(world, st, p, e, now) {
  const G = st.G, b = G.balls.find((q) => q.id === e[1] || (e[1] === 'V' && q.kind === 'toss' && q.by === p.i)), no = () => { if (p.s && !st.out.some((q) => q[0] === 'b' && q[2] === e[1])) world.send(p.s, { t: 'tn', k: 's', n: now, no: st.no, p: [], e: [['n', e[1]]] }); };
  // 味方が 先に 打った 知らせ（'b'）が これから 出る 時は、取り消しを 送らない: 画面は その 知らせで 味方の 球へ うつる
  const t = Number(e[2]), x = Number(e[6]), y = Number(e[7]), kind = ['hit', 'high', 'skill', 'soft'].includes(e[3]) ? e[3] : 'hit', q0 = Number(e[8]), tp = q0 <= t && q0 > t - 700 ? q0 : t, mash = num(e[9], 0, 9); // tp … ボタンを おした 時こく・mash … むだに おした 数
  if (!b || b.fly || b.side !== p.team || !G.teams[p.team].includes(p.i) || (b.only && b.for !== p.i) || !(t > now - 1000 && t < now + 150) || !Number.isFinite(x + y) || t - (p.hitAt || 0) < 200 || t < (p.down || 0) - 80) return no();
  if ((b.kind !== 'toss' && Math.hypot(x - p.x, y - p.y) > room(p, now) + 0.8) || (kind === 'skill' && p.gauge < 0.99)) return no();
  const c = touchOf(b, t, x, y, { long: p.long > now - 300 ? LONG : 0, combo: p.combo, skill: kind === 'skill', tp, mash, sure: !G.boss && p.long > now - 300 }); if (!c) return no();
  [p.x, p.y] = c.to || [x, y]; bound(p, p.team); strike(world, st, p, b, { kind: c.how === 'serve' ? 'hit' : kind, ax: num(e[4], -1, 1), ay: num(e[5], -1, 1), t, ...c, q: guarded(st, p, c.q) });
}
// 金の 球を 返した: ボス戦は ハート（満タンなら 全員の ゲージ）・対戦は 取った 人の ゲージ
function gold(st, p) { const G = st.G, B = G.boss; if (B && B.hearts < B.hmax) { B.hearts++; st.out.push(['H', B.hearts, 1]); } else if (B) for (const i of G.teams[0]) fill(st.ps.get(i), GOLD.all); else fill(p, GOLD.gauge); st.out.push(['$', p.i, B ? 1 : 0]); }
// 結果の 画面に 出す 記録: いちばん 速い 球・スマッシュ・ファインプレー（飛びついて 返した）・いちばん 続いた 打ち合い
function note(G, p, b, h) { if (b.kind !== 'big') p.top = Math.max(p.top, Math.round((Math.hypot(b.to[0] - b.from[0], b.to[1] - b.from[1]) / (b.t1 - b.t0)) * 1000 * KMH)); if (b.kind === 'smash') p.smash++; if (h.far) p.fine++; p.long_ = Math.max(p.long_, G.rally); }
// 伝説・幻の 職業: 対戦で 技を 使った 後、弱い 返しを 1回だけ ふつうの 球に
export function guarded(st, p, q) { if (q !== 'weak' || !p.ward) return q; p.ward = 0; st.out.push(['g', p.i]); return 'good'; }
// 球を 打った（人も コンピューターも）
export function strike(world, st, p, b, h) {
  const G = st.G, now = world.now(), sk = h.kind === 'skill', S = jobSign(p.job), id = ++G.ids, T = tier(p), l = G.boss ? null : (G.soft ||= [0, 0]), boost = G.boss ? 1 : boostOf(p.combo, p.fast > h.t, p.slow > h.t);
  G.balls = G.balls.filter((q) => q !== b); p.hitAt = h.t; p.down = h.far ? h.t + DIVE_MS : 0; const sv = h.how === 'serve'; if (sv) { svKeep(G, p); G.sv = null; G.rally = 0; } else { p.hits++; if (h.q === 'just') p.justs++; G.rally++; } if (!G.boss) G.top = Math.max(G.top, G.rally);
  if (sk) p.gauge = T.keep; else if (!sv) { fill(p, GAUGE[h.q] * (G.boss ? 1 : GAUGE.vs * (G.score[1 - p.team] - G.score[p.team] > 1 ? BEHIND : 1))); if (p.combo) p.combo--; }
  const B = G.boss; if (B && !sv) B.run++; let nb;
  if (b.big) nb = pushBig(world, st, p, b, h, id); // 大玉
  else nb = shotOf({ i: p.i, team: p.team, x: h.at?.[0] ?? p.x, y: h.at?.[1] ?? p.y, z: h.z, how: h.how, t: h.t, kind: h.kind, back: h.back, ax: h.ax, ay: h.ay, q: h.q, form: S.form, up: T.up, boost, heavy: b.heavy }, { id, boss: !!B, ...(B ? { run: B.run } : { fast: fastOf(G), soft: l[p.team] }), n: B ? (sv ? 0 : (b.n || 0) + 1) : G.rally, wind: shapeAt(G.env, h.t).wind });
  if (B) { nb.hits = sv ? 0 : (b.hits || 0) + 1; G.rally = nb.hits; G.top = Math.max(G.top, G.rally); } // ボス戦: 打ち合いは 1つの 球ごとに、じっさいに 打った 数（hits）で 数える。n は 速さの ための 数（浮いた 返しで 大きく すすむ）
  if (l) { if (!sv) l[p.team] = r2(nb.kind === 'soft' ? Math.min(4, l[p.team] + 1) : Math.max(0, l[p.team] - 0.6)); nb.dn = l.slice(); } // 続けて 使った ドロップ（点を またいで 数える。だんだん 浮く: tennis-shot.js・コンピューターが 読む: tennis-cpu.js）
  if (b.heavy && !B && auto(p, now)) p.push = now + PUSH_MS; // 重い 球: 押し下げられる（人の 分は その 人の 画面が 動かす）
  if (b.gold) gold(st, p); if (!B && !sv && G.rally > 1 && !b.gold && rnd(world) < GOLD.vs) nb.gold = 1; note(G, p, nb, h);
  if (b.free) nb.free = 1;
  G.balls.push(nb); st.out.push(['b', nb, b.id, h.q, h.how || '', h.far ? 1 : 0, h.back ? 1 : 0]);
  if (sk) skill(st, p, S.form, now); if (B && nb.side) incoming(world, st, nb, now);
}
function skill(st, p, f, now) {
  const G = st.G, B = G.boss, mates = G.teams[p.team].map((i) => st.ps.get(i)), T = tier(p), up = T.up > 1, long = BUFF_MS * T.up, own = f === 'heal' && (!B || (p.cure = (p.cure || 0) + 1) < 3) ? 1 : 0, back = B ? Math.min(B.hmax - B.hearts, own + (B.gave ? 0 : T.heart)) : 0;
  // 回復の 技の ハートは 1人 1試合に 2回まで（毎回だと、回復の 職業が いるだけで ★の 強さが かわって しまう）
  if (back > own) B.gave = 1; // 段の おまけの ハートは 1試合に 1回（1人 1回だと、伝説 2人で 25％も 勝ちやすく なって しまった）
  if (back > 0) { B.hearts += back; st.out.push(['H', B.hearts, back]); } if (!B && T.ward) p.ward = 1;
  if (f === 'combo') p.combo = up ? 4 : 3; else if (f === 'guard') { G.wall[p.team] = up ? 2 : 1; if (!B) G.wallT[p.team] = now + WALL_MS * T.up; st.out.push(['w', p.team, G.wall[p.team], G.wallT[p.team]]); } else if (f === 'cheer') for (const q of mates) { q.fast = now + long; if (q !== p) fill(q, 0.2); } else if (f === 'heal') for (const q of mates) q.long = now + long; else if (f === 'stop') { if (B) B.slow = now + STOP_BOSS * T.up; else for (const i of G.teams[1 - p.team]) st.ps.get(i).slow = now + STOP_MS * T.up; }
}
