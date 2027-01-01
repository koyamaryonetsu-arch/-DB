// レース「ボスを抜く」を 人の まね（test/race-play.js）の 家族で くり返し 走らせて、勝つ 割合を はかる（腕前は まぜて いる）
// つかいかた: node tools/sim-race.mjs [回数] [ミッション all,ace,stop] [人数 2,3,4,5] [★ 1,2,3,4,5]
//   FIT=0.06 … ボスの 速さを ±6％の 中で ばらばらに して、めあての 割合（GOAL）に なる 倍率を 見つもる（data/race-boss.js の MISSIONS の pace に かける）
import { playRace } from '../test/race-play.js';
const [N = 40, MS = 'all,ace,stop', NS = '2,3,4,5', SS = '1,2,3,4,5'] = process.argv.slice(2), FIT = Number(process.env.FIT) || 0, GOAL = [0.95, 0.85, 0.7, 0.55, 0.4], WAYS = (process.env.WAY || 'coop,alone').split(',');
const TEAM = { 1: [0.5], 2: [0.7, 0.3], 3: [0.8, 0.5, 0.2], 4: [0.8, 0.6, 0.4, 0.2], 5: [0.9, 0.7, 0.5, 0.3, 0.1] }, JOBS = (process.env.JOBS || 'warrior,priest,mage,monk,ninja,samurai,idol,alchemist,youtuber,guardian').split(',');
const one = async (n, star, mission, coop, k, up = 1) => {
  const jobs = TEAM[n].map((_, i) => JOBS[(k * 3 + i * (1 + (k % 4))) % JOBS.length]); let set = false;
  const p = await playRace({ n, mode: 'boss', mission, star, coop, seed: k * 7 + 1, skill: TEAM[n], jobs, up: 40, down: 40, jit: 20, stay: true, on: (_, play) => { const b = play.run.st?.boss; if (b && !set) { set = true; b.pace *= up; } } });
  return p.res[0];
};
// 速さ x（倍率 - 1）と 勝ち負けから、勝つ 割合の 曲線（ロジスティック）を あてる
function fit(l) { let a = 0, b = -40; for (let i = 0; i < 400; i++) { let ga = 0, gb = 0, haa = 1e-3, hab = 0, hbb = 1e-6; for (const [x, y] of l) { const p = 1 / (1 + Math.exp(-a - b * x)), w = p * (1 - p); ga += y - p; gb += (y - p) * x; haa += w; hab += w * x; hbb += w * x * x; } const d = haa * hbb - hab * hab; a += Math.max(-1, Math.min(1, (hbb * ga - hab * gb) / d)) * 0.5; b += Math.max(-20, Math.min(20, (haa * gb - hab * ga) / d)) * 0.5; } return [a, b]; }
for (const mission of MS.split(',')) for (const n of NS.split(',').map(Number)) for (const star of SS.split(',').map(Number)) {
  const out = [`${mission} ${n}人 ★${star}`]; let at = null;
  for (const way of WAYS) { const l = []; let hits = 0, part = 0; for (let k = 0; k < +N; k++) { const x = FIT ? ((k % 20) / 9.5 - 1) * FIT : 0, r = await one(n, star, mission, way === 'coop', k, 1 + x); l.push([x, r.win]); hits += r.hits; part = r.need; }
    out.push(`${way === 'coop' ? '協力' : 'ばらばら'} ${Math.round((l.reduce((s, q) => s + q[1], 0) / N) * 100)}％（当てた ${(hits / N).toFixed(1)}/${part}）`); if (FIT) { const [a, b] = fit(l), g = GOAL[star - 1]; at ??= (Math.log(g / (1 - g)) - a) / b; out.push(`→ 倍率 ${(1 + at).toFixed(3)}で ${Math.round(100 / (1 + Math.exp(-a - b * at)))}％`); } }
  console.log(out.join('　'));
}
process.exit(0);
