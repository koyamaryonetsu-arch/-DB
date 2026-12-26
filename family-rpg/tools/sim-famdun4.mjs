// おいかけっこの森 ★4・★5を ロボットの 家族で 通して はかる（勝つ 割合・時間・ハートの へり方）
// つかいかた: node tools/sim-famdun4.mjs [回数] [人数 2,3,5] [腕 0.5,0.9]　LV=165 … 人の レベル　ROOMS=yoru,tomare … 部屋を きめる　SEED=100　STAR=5
import { playRun } from '../test/famdun-play.js';
const [N = 4, PS = '2,3,5', SK = '0.5,0.9'] = process.argv.slice(2);
for (const skill of SK.split(',').map(Number)) for (const n of PS.split(',').map(Number)) {
  const rs = []; for (let i = 0; i < +N; i++) { const r = await playRun((Number(process.env.SEED) || 100) + i * 77 + n, n, { star: Number(process.env.STAR) || 4, skill, speed: 4.6, lv: Number(process.env.LV) || undefined, rooms: process.env.ROOMS?.split(',') || null }); rs.push(r); if (process.env.V) console.log(' ', r.ok ? '勝' : r.over ? '負' : '終わらない', r.sec, JSON.stringify(r.log), r.lost.join()); }
  const w = rs.filter((r) => r.ok), t = (l) => (l.length ? `${Math.round(l.reduce((a, r) => a + r.sec, 0) / l.length)}秒` : '-'), by = {}; for (const r of rs) for (const x of r.lost) by[x] = (by[x] || 0) + 1;
  console.log(`${skill > 0.6 ? '上手' : 'ふつう'} ${n}人: 勝ち ${w.length}/${rs.length}・勝った時 ${t(w)}・負けた時 ${t(rs.filter((r) => r.over))}・終わらない ${rs.filter((r) => !r.ok && !r.over).length}・へった所 ${JSON.stringify(by)}`);
}
process.exit(0);
