// テニスの ボス戦の 強さを はかる: node tools/sim-tennis-boss.mjs [回数=40] [人数=1,2,3,4,5] [★=1,2,3,4,5] [腕前=ret,play] [職業,…]
//   腕前は test/tennis-play.js（ret 返す だけ・play 考えて 打つ・naive ボスの くせを 知らない・home・0〜1）。職業を 書かなければ、基本の 職業を まぜて。めやす: ret ★1 10％まで・★2から 0％ ／ play ★1〜5 95・85・70・55・40％（±7）、1.5〜4分
import { playTennis } from '../test/tennis-play.js';
const [, , N = 40, NN = '1,2,3,4,5', ST = '1,2,3,4,5', SK = 'ret,play', JOBS = ''] = process.argv, MIX = ['warrior', 'mage', 'monk', 'priest', 'railman', 'kishou', 'alchemist', 'magician', 'salaryman'], n0 = +N, mid = (l) => l.sort((a, b) => a - b)[l.length >> 1];
for (const sk of SK.split(',')) for (const n of NN.split(',').map(Number)) for (const star of ST.split(',').map(Number)) {
  const ms = [], fast = [], hp = [], won = {}; let w = 0, pts = 0, lost = 0, hits = 0, uses = 0; for (let i = 0; i < n0; i++) {
    const r = await playTennis({ n, mode: 'boss', star, skill: Number.isNaN(+sk) ? sk : +sk, seed: 100 + i * 13 + star, up: 60, down: 60, jit: 30, stay: true, jobs: JOBS ? JOBS.split(',') : MIX.map((_, j) => MIX[(i + j * 4) % MIX.length]), on: (k, q) => { const g = q.ps[0].g; if (!g.st || g.seen) return; g.seen = 1; const e = g.event.bind(g); g.event = (x, t) => { if (x[0] === 'd' && x[4] !== 'dizzy') { pts++; won[x[4] || 'hit'] = (won[x[4] || 'hit'] || 0) + 1; } if (x[0] === 'H' && x[2] < 0) lost++; e(x, t); }; } }), q = r.res[0];
    if (!q) { ms.push(720); continue; } ms.push(q.ms / 1000); hits += q.l.reduce((a, o) => a + o[1], 0); uses += r.ps.reduce((a, o) => a + (o.uses || 0), 0); if (q.win) { w++; fast.push(q.ms / 1000); } else hp.push(q.left);
  }
  const all = ms.reduce((a, b) => a + b, 0) / n0; console.log(`${sk} ${n}人 ★${star} 勝${String(Math.round((100 * w) / n0)).padStart(3)}% 平均${(all / 60).toFixed(1)}分 勝ち最短${Math.round(Math.min(...fast))}秒 長い${Math.round(ms.sort((a, b) => a - b)[Math.floor(n0 * 0.95)])}秒 | 決めた${(pts / n0).toFixed(1)} 落とした${(lost / n0).toFixed(1)} 打${(hits / Math.max(1, pts + lost)).toFixed(1)}/点 負け残り${hp.length ? mid(hp) : '-'}% 技${(uses / n0).toFixed(1)} ${JSON.stringify(won)}`);
}
process.exit(0);
