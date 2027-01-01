// テニスの 対戦を はかる（長い ので、テストには 入れない）。本物の サーバーと 画面の 計算を、人の まね（test/tennis-play.js の 'home'）か コンピューターで 通す
//   node tools/sim-tennis.mjs forms [段 0〜4] [home|cpu] [試合の 数] [形…]   … 技ごと: 速さと、使った 側の 得点の わりあい
//   node tools/sim-tennis.mjs drop [試合の 数] [人数]   … ドロップショットの 決まる わりあい（相手の 立つ 所ごと）
//   node tools/sim-tennis.mjs cpu [試合の 数] [強さ…]   … コンピューターの 強さと ★ごと: 人の 勝ち
//   node tools/sim-tennis.mjs teams [試合の 数] 形 形   … 1つの 形だけの 組どうし（2対2。どちらも 上級の 職業）の 勝ち
import { playTennis } from '../test/tennis-play.js';
import { JOB_SIGNS, jobSign } from '../public/js/shared/data/job-signs.js';
import { tierOf, tierFx } from '../public/js/shared/data/job-tier.js';
import { TENNIS_FORMS, BUFF_MS, STOP_MS } from '../public/js/shared/data/tennis.js';
import { shotOf } from '../public/js/shared/tennis-shot.js';

const FORMS = Object.keys(TENNIS_FORMS), pct = (w, l) => (w + l ? `${Math.round((100 * w) / (w + l))}%` : '—').padStart(4), LAG = { up: 40, down: 40, jit: 15 };
export const jobOf = (form, t = 0) => { for (let k = t; k < 5; k++) { const j = Object.keys(JOB_SIGNS).find((q) => jobSign(q).form === form && tierOf(q) === k); if (j) return j; } return Object.keys(JOB_SIGNS).filter((q) => jobSign(q).form === form).sort((a, b) => tierOf(b) - tierOf(a))[0]; };
export const flight = (form, up = 1, n = 3) => { const b = shotOf({ i: 0, team: 0, x: 1, y: -9, z: 1, t: 0, kind: form ? 'skill' : 'hit', how: 'ground', form, q: 'just', ax: 1, ay: 0, up }, { id: 1, fast: 1, n }); return b.t1 - b.t0; };
// 1試合を 見はって、技の 後の 点を 数える。1点ごとに 片方の 組だけ ゲージを 満タンに する（両方だと、返せた 方が つぎに 使うので、使った 側が よく 見えて しまう）
//   球の 技 … 使った 人の つぎの 2打までに 決まった 点・効き目の 技 … 効いて いる 間に 決まった 点・壁 … 使った 点。form 'none' … 技なしで、ちょうどの 球を 打った 後（くらべる 物）。sum: { uses, win, lose, all: [勝ち, 負け]（使った 点 ぜんぶ）}
export async function watchForm(form, job, { mode = 'home', seed = 1, star = 1, n = 2, sum }) {
  const T = tierFx(job), time = { heal: BUFF_MS * T.up, cheer: BUFF_MS * T.up, stop: STOP_MS * T.up }[form], none = form === 'none'; let use = null, seen = 0, sc = '', top = 0, turn = seed % 2;
  const fuel = (st, own) => { for (const p of st.ps.values()) p.gauge = own && !none && p.team === turn ? 1 : p.gauge < 1 ? Math.min(p.gauge, 0.5) : p.team === turn && !none ? p.gauge : 0; };
  await playTennis({ n, jobs: [job], skill: 'home', seed, star, stay: true, maxMin: 7, ...LAG, on: (k, q) => {
    const st = q.run.st, G = st.G; if (st.ph !== 'race' || !G) return; if (mode === 'cpu') for (const p of q.ps) p.off = true; const now = q.world.now(), key = G.score.join();
    if (key !== sc) {
      if (sc && use) { const [a] = sc.split(',').map(Number), w = G.score[0] > a ? 0 : 1, won = w === use.team; sum.all[won ? 0 : 1]++; if (form === 'guard' || (time ? now - use.t < time : top <= use.n + (form === 'combo' ? 8 : 4))) sum[won ? 'win' : 'lose']++; }
      sc = key; top = 0; use = null; turn ^= 1; G.wall = [0, 0]; for (const p of st.ps.values()) p.fast = p.long = p.slow = p.combo = 0; fuel(st, true);
    } else fuel(st, false);
    for (const b of G.balls) { if (b.kind === 'toss' || b.id <= seen) continue; seen = b.id; top = Math.max(top, b.n); if (!use && (none ? b.pow === 2 && b.kind === 'hit' : b.form)) { sum.uses++; use = { team: 1 - b.side, n: b.n, t: b.t0 }; } }
  } }); return sum;
}
// ドロップ: 打った しゅんかんに 相手を 立たせて（y）、返せたか。ボレーの ほかは、後ろ（6マスより）から 打った 物だけ
export async function watchDrop(y, { mode = 'home', seed = 1, n = 2, star = 1, drop = 'alt', fresh = true, sum }) {
  let seen = 0, last = null, sc = '', own = null; sum.pt ||= [0, 0]; await playTennis({ n, skill: 'home', seed, star, stay: true, maxMin: 7, drop, ...LAG, ...(mode === 'cpu' ? { cpu: sum.cpu } : {}), on: (k, q) => {
    const st = q.run.st, G = st.G; if (st.ph !== 'race' || !G) return; const key = G.score.join(); if (fresh) { G.soft = [0, 0]; for (const b of G.balls) if (b.dn) b.dn = [0, 0]; for (const p of q.ps) for (const b of p.g.st?.G?.balls || []) if (b.dn) b.dn = [0, 0]; } for (const p of st.ps.values()) p.gauge = 0;
    for (const b of G.balls) { if (b.kind === 'toss' || b.id <= seen) continue; seen = b.id; if (last !== null && 1 - b.side !== last) { sum.back++; last = null; } if (b.kind !== 'soft' || (mode === 'cpu' && b.by !== 0) || (drop !== 'volley' && Math.abs(b.from[1]) < 6)) continue; last = 1 - b.side; own ??= last;
      if (y) for (const i of G.teams[b.side]) { const p = st.ps.get(i), S = b.side ? -1 : 1; if (G.teams[b.side].length > 1 && Math.abs(p.y) < 5 && y > 5) continue; Object.assign(p, { y: -y * S, vx: 0, vy: 0, ...(G.teams[b.side].length < 2 ? { x: 0 } : {}) }); const c = q.ps[i]?.g.st?.my; if (c) Object.assign(c, { x: p.x, y: p.y, vx: 0, vy: 0 }); } }
    if (key !== sc) { if (sc) { const [a] = sc.split(',').map(Number), w = G.score[0] > a ? 0 : 1; if (w === last) sum.win++; if (own !== null) sum.pt[w === own ? 0 : 1]++; } last = own = null; sc = key; }
  } }); return sum;
}
export async function winRate(opt, N, seed0 = 1) { let w = 0, pts = [0, 0]; for (let s = 0; s < N; s++) { const r = await playTennis({ skill: 'home', stay: true, maxMin: 8, ...LAG, ...opt, seed: seed0 + s }), R = r.res[0]; if (!R) continue; const t = r.run.st.ps.get(0).team; if (R.win === t) w++; pts = [pts[0] + R.score[t], pts[1] + R.score[1 - t]]; } return [w / N, pts]; }

const [what, ...A] = process.argv[1]?.endsWith('sim-tennis.mjs') ? process.argv.slice(2) : [];
if (what === 'forms') {
  const t = Number(A[0] || 0), mode = A[1] || 'home', N = Number(A[2] || 40), l = A.slice(3); console.log(`段${t} ${mode} ${N}試合　ふつうの 強い球 ${flight('')}ms`);
  for (const f of l.length ? l : FORMS) { const job = f === 'none' ? 'warrior' : jobOf(f, t), sum = { uses: 0, win: 0, lose: 0, all: [0, 0] }; for (let s = 1; s <= N; s++) await watchForm(f, job, { mode, seed: s, sum }); console.log(`${f.padEnd(6)} ${job.padEnd(14)} 段${tierOf(job)} ${String(flight(f, tierFx(job).up)).padStart(5)}ms　使った ${sum.uses}　決まる所 ${pct(sum.win, sum.lose)} (${sum.win + sum.lose})　その点 ${pct(...sum.all)}`); }
} else if (what === 'drop') {
  const N = Number(A[0] || 20), n = Number(A[1] || 2); for (const [name, y] of [['ふつうの 所', 8.8], ['線の 後ろ', 11.2], ['ネットの 近く', 3], ['そのまま', 0]]) { const sum = { back: 0, win: 0 }; for (let s = 1; s <= N; s++) await watchDrop(y, { seed: s, n, sum }); console.log(`${n}人 ${name}: 決まる ${pct(sum.win, sum.back)} (${sum.win + sum.back})　その点 ${pct(...sum.pt)}`); }
  if (n > 3) { const sum = { back: 0, win: 0 }; for (let s = 1; s <= N; s++) await watchDrop(0, { seed: s, n, drop: 'volley', sum }); console.log(`${n}人 ボレーの ドロップ: 決まる ${pct(sum.win, sum.back)} (${sum.win + sum.back})`); }
  if (n < 3) for (const cpu of A[2] === "x" ? [] : [0, 1, 2, 3]) for (const y of [8.8, 11.2]) { const sum = { back: 0, win: 0, cpu }; for (let s = 1; s <= N; s++) await watchDrop(y, { mode: 'cpu', n: 1, seed: s, sum }); console.log(`コンピューター 強さ${cpu} ${y}: 決まる ${pct(sum.win, sum.back)} (${sum.win + sum.back})　その点 ${pct(...sum.pt)}`); }
} else if (what === 'cpu') {
  const N = Number(A[0] || 40), l = A.length > 1 ? A.slice(1).map(Number) : [0, 1, 2, 3]; for (const cpu of l) { const o = []; for (const star of [1, 2, 3, 4, 5]) o.push(Math.round(100 * (await winRate({ n: 1, star, cpu }, N))[0])); console.log(`強さ${cpu}: 人の 勝ち ★1〜5 ${o.join(' ')}`); }
} else if (what === 'teams') {
  const N = Number(A[0] || 40), [a, b] = A.slice(1); let win = 0; for (let s = 1; s <= N; s++) { const r = await playTennis({ n: 4, skill: 'home', stay: true, maxMin: 8, ...LAG, seed: s, on: (k, q) => { const st = q.run.st; if (st.ph !== 'ride' || st.set) return; st.set = 1; st.opt.teams.forEach((T, k) => T.forEach((i) => { const p = st.ps.get(i); q.bots[i].s.char.job = p.job = jobOf(k ? b : a, 1); })); } }); if (r.res[0]?.win === 0) win++; } console.log(`${a} 対 ${b}: ${a} の 勝ち ${Math.round((100 * win) / N)}% (${N})`);
}
