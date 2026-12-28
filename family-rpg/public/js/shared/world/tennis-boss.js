// テニスの サーバー: ボス（打って くる 球・当たった 分・目を 回す）
import { COURTS, BOSS_Y, HP_N, HEARTS, DMG, TENNIS_FORMS, DIZZY_MS, DIZZY_AT, ballsOf } from '../data/tennis.js';
import { cl } from '../tennis-ball.js';
import { DT, r2, rnd, pick, near, tier, serve } from './tennis-util.js';

export const refill = (G, t) => { const B = G.boss; B.q = []; for (let k = 0; k < ballsOf(G.star, G.n); k++) B.q.push(t + k * 700); };
export function land(world, st, b, now) { // ボスに 当たった
  const G = st.G, B = G.boss, was = B.hp / B.max; G.balls = G.balls.filter((q) => q !== b); const p = st.ps.get(b.by), open = Math.abs(b.to[0] - B.x) > 2.4 && !b.big && now > B.diz;
  const d = b.big ? DMG.big * b.big : (b.form ? TENNIS_FORMS[b.form].dmg * tier(p).pow : [DMG.weak, DMG.good, DMG.just][b.pow] || 1) * (open ? DMG.open : 1) * (now < B.diz ? DMG.dizzy : 1);
  B.hp = Math.max(0, B.hp - d); if (p) p.dmg = (p.dmg || 0) + d; if (!b.free) B.tx = cl(b.to[0], -3.4, 3.4); st.out.push(['d', r2(B.hp), r2(d), b.id, open ? 1 : 0, b.big ? 1 : 0]);
  if (B.hp <= 0) { G.endT = now; G.over = now + 3400; G.balls = []; B.wind = null; st.out.push(['O', 1]); return; }
  if (b.big) { B.big = null; B.bigAt = now + COURTS[G.star - 1].b.big; refill(G, now + 1200); }
  const line = DIZZY_AT[B.dizN]; if (line && was > line && B.hp / B.max <= line && !B.big) { B.dizN++; B.diz = Math.round(now + DIZZY_MS); B.wind = null; B.q = []; G.balls = []; B.feed = new Map(); st.out.push(['D', B.diz]); return; } // 目を 回した: 全員で 打ちこむ
  if (b.kind === 'serve') { refill(G, now + 500); return; }
  if (!b.free && !b.big) B.q.push(now + COURTS[G.star - 1].b.rest);
}
export function bossStep(world, st, now) {
  const G = st.G, B = G.boss, C = COURTS[G.star - 1].b, live = G.on[0].map((i) => st.ps.get(i)), slow = B.slow > now ? 1.5 : 1, mad = [1, 0.93, 0.86][B.dizN];
  if (B.diz) {
    if (now > B.diz) { B.diz = 0; G.balls = []; st.out.push(['D', 0]); serve(st, 0, B.dizN, now); return; }
    for (const p of live) if (!G.balls.some((b) => b.for === p.i) && now > (B.feed.get(p.i) || 0) && now < B.diz - 1300) { B.feed.set(p.i, now + 300); const t0 = Math.round(now + 120), b = { id: ++G.ids, by: 'B', side: 0, kind: 'high', free: 1, t0, t1: t0 + 1150, from: [r2(p.x * 0.5), 8, 5], to: near(world, G, p, 1), h: 1.6, curve: 0, pow: 0, for: p.i }; G.balls.push(b); st.out.push(['b', b, 0, 'feed']); }
    return;
  }
  if (G.sv || G.balls.some((b) => b.kind === 'serve')) { B.x += cl(-B.x, -DT * 3, DT * 3); return; } // こちらの サーブを 待つ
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
export function grow(G) { const n = cl(G.teams[0].length, 1, 5), b = G.boss, was = G.n; G.n = n; const max = Math.round(COURTS[G.star - 1].b.hp * HP_N[n - 1]), H = HEARTS[G.star - 1], add = Math.max(0, H[n - 1] - H[was - 1]); b.hp = (b.hp / b.max) * max; b.max = max; b.hmax += add; b.hearts = Math.max(1, b.hearts + add); for (let k = ballsOf(G.star, n) - ballsOf(G.star, was); k > 0; k--) b.q.push(0); }
