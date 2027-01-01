// テニスの サーバーの 小さな 道具（world/tennis*.js が つかう。ようす st・G の 形は tennis.js の newSt・load）
import { SPEED, FAST } from '../data/tennis.js';
import { cl, sgn, shapeAt } from '../tennis-ball.js';
import { WALK_MS } from '../tennis-serve.js';
import { tierFx } from '../data/job-tier.js';

export const DT = 1 / 30, GONE = 1500, r2 = (v) => Math.round(v * 100) / 100;
export const num = (v, a, b) => { const n = Number(v); return Number.isFinite(n) ? cl(n, a, b) : a; };
export const rnd = (world) => world.rng?.next?.() ?? Math.random();
export const pick = (world, l) => { let r = rnd(world) * l.reduce((n, q) => n + q[1], 0); for (const q of l) if ((r -= q[1]) < 0) return q[0]; return l[0][0]; };
export const gauss = (world) => (rnd(world) + rnd(world) + rnd(world) + rnd(world) - 2) * 1.73; // だいたい 正規分布（ばらつき 1）
export const tier = (p) => tierFx(p?.id ? p.job : ''); // 職業の 段の 追加の 効き目（コンピューターは 基本の まま）
export const auto = (p, now) => !p.id || !p.s || now - p.last > GONE; // コンピューターが 動かす 人
export const room = (p, now) => SPEED * FAST * 1.2 * Math.min(1.5, Math.max(0, now - (p.at || now)) / 1000) + 1.2;
export const fill = (p, v) => { if (p) p.gauge = Math.min(1, p.gauge + v); };
export const near = (world, G, p, r) => { const half = shapeAt(G.env, world.now() + 1500).half, a = rnd(world) * 6.28, S = sgn(p.team || 0), d = r * Math.sqrt(rnd(world)); return [r2(cl(p.x + Math.cos(a) * d, -half + 0.4, half - 0.4)), r2(cl((p.y + Math.sin(a) * d) * S, -9.8, -3) * S)]; };
// 組 team の 人たちから いちばん 遠い 横（-1・0・1。S … ねらう 人から 見た 向き）
export const openX = (st, team, S) => { const far = (k) => Math.min(...st.G.teams[team].map((i) => Math.abs(st.ps.get(i).x * S - k * 4))); return [-1, 1, 0].reduce((m, k) => (far(k) > far(m) ? k : m)); };
// 立つ 所（はじめと、とちゅうから 入った 時）
export const spot = (G, team, i) => { const l = G.teams[team], k = l.indexOf(i), S = sgn(team); return [(l.length < 2 ? 0 : (k / (l.length - 1) - 0.5) * (l.length > 2 ? 7.6 : 5)) * S, ((G.mode === 'boss' || l.length > 2) && k % 2 ? -6.2 : -8.4) * S]; };
export function place(st, p) { const [x, y] = spot(st.G, p.team, p.i); Object.assign(p, { x, y, vx: 0, vy: 0 }); }
// サーブの 位置に つく: 打つ 人と 右・左は、順番に かわる（k … その 組の 何回目の サーブか）。対戦の 3人の 組は、1回ごとに 左右を かえるだけで、1周ごとに 自分の 左右も かわる
export function serve(st, team, k, now) { const G = st.G, l = G.teams[team], o = G.teams[1 - team], t = Math.round(now); G.rally = 0; G.sv = { i: l[k % l.length], team, s: (k + (l.length > 1 && !(G.mode === 'vs' && l.length > 2) ? k >> 1 : 0)) % 2 ? -1 : 1, r: o.length ? o[k % o.length] : -1, at: t + WALK_MS, auto: t + WALK_MS + 3600 }; st.out.push(['S', G.sv]); }
