// 謎解きの扉の 確かめ（1）: 謎の 1つ1つが、手がかりだけで 1つの 答えに 決まるか・むだな 手がかりが ないか
// つかいかた: node tools/sim-mystery.mjs [回数=200] [種類,…]　（2）の 通し（★×人数×くじ）は tools/sim-escape.mjs
import { TYPES } from '../public/js/shared/mystery-puzzles.js';
import { makeRng } from '../public/js/shared/rng.js';
const [N = 200, KS = Object.keys(TYPES).join()] = process.argv.slice(2);
let bad = 0;
for (const k of KS.split(',')) for (let star = 1; star <= 5; star++) {
  const T = TYPES[k], t0 = performance.now(), n = {}; let no = 0, loose = 0, clues = 0;
  for (let i = 0; i < +N; i++) {
    const rng = makeRng(star * 100003 + i * 7919), r = () => rng.next(), area = T.floor === 'path' ? (star > 2 ? { w: 5, h: 5 } : { w: 4, h: 4 }) : { n: star > 3 ? 7 : 6 }, p = T.make(r, star, area), ds = p.clues.map((c) => c.d);
    const s = T.solve(p.ui, ds, p.pub || {}), right = s.length === 1 && (T.floor ? JSON.stringify(s[0]) === JSON.stringify(p.ans) : T.check(p, s[0]));
    if (!right) { no++; if (no < 3) console.log(k, star, i, JSON.stringify(s).slice(0, 200), JSON.stringify(p.ans)); }
    if (ds.some((_, j) => T.solve(p.ui, ds.filter((__, q) => q !== j), p.pub || {}).length === 1)) loose++;
    clues += p.clues.length; n[p.clues.length] = (n[p.clues.length] || 0) + 1;
    if (p.clues.length < 2) no++;
  }
  bad += no + loose;
  console.log(`${k} ★${star}: 解けない ${no}　むだな手がかり ${loose}　手がかり ${JSON.stringify(n)}　${((performance.now() - t0) / N).toFixed(1)}ms`);
}
console.log(bad ? `× ${bad}` : '○ 全部解ける'); process.exit(bad ? 1 : 0);
