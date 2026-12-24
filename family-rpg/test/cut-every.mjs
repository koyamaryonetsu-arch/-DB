// 「すべての 段で 切る → もどる」を 1つの 幕で 流す（手で 流す 全部版。短い 版は test/cut-every.test.js）
//   node test/cut-every.mjs c15b [--two] [--max=40] [--modes=quick,late,boot] [--only=段の 名前] [--json=書き出す 所] [--one=番号,もどり方,だれ]
import { writeFileSync } from 'node:fs';
import { sweep, golden, trial } from './cut-lib.mjs';

const arg = Object.fromEntries(process.argv.slice(3).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const load = async (p) => (await import(p).catch((e) => { if (!/Cannot find module/.test(e.message)) throw e; return {}; }));
const M = Object.assign({}, ...(await Promise.all(['c11d', 'c14', 'c15', 'c16'].map((k) => load(`./cut-acts-${k}.mjs`)))));
const acts = Object.values(M).filter((a) => Array.isArray(a)).flat().filter((a) => a?.stages);
const act = acts.find((a) => a.id === process.argv[2]);
if (!act) { console.log('幕:', acts.map((a) => a.id).join(' ')); process.exit(1); }
if (arg.one) {
  const [n, mode, who] = arg.one.split(','), G = await golden(act, !!arg.two), gi = G.stages.findIndex((g) => g.st.name === arg.only);
  console.log(JSON.stringify(G.stages[gi].points.slice(Math.max(0, n - 3), +n + 2), null, 1));
  console.log(JSON.stringify(await trial(act, G, gi, +n, mode, +(who || 0), !!arg.two, null), null, 1));
  process.exit(0);
}
if (arg.points) { const G = await golden(act, !!arg.two); for (const g of G.stages) { console.log(`■ ${g.st.name}（${g.ms}ms）`); for (const p of g.points) console.log(`  ${p.n} ${p.label}`); } process.exit(0); }
const r = await sweep(act, { two: !!arg.two, max: Number(arg.max) || Infinity, modes: arg.modes ? arg.modes.split(',') : undefined, only: arg.only ? arg.only.split(',') : null, log: console.log });
// 同じ しゅるい・同じ 段を まとめる（重い 順）
const ORDER = ['stuck', 'frozen', 'far', 'error', 'state', 'skip', 'reward', 'bag', 'objective'], by = new Map();
for (const q of r.rows) { const k = `${q.kind}｜${q.stage}｜${q.kind === 'skip' || q.kind === 'objective' ? '' : q.text.replace(/[\d.]+/g, '#').slice(0, 60)}`; if (!by.has(k)) by.set(k, []); by.get(k).push(q); }
console.log(`${r.act}${r.two ? '（2人）' : ''}: 切る 所 ${r.points}・試し ${r.trials}（切れなかった ${r.missed}）・${r.sec}秒・見つけた ${r.rows.length}（しゅるい ${by.size}）`);
for (const [, l] of [...by].sort((a, b) => ORDER.indexOf(a[1][0].kind) - ORDER.indexOf(b[1][0].kind))) {
  const q = l[0], at = new Map();
  console.log(`[${q.kind}] ${q.stage} ×${l.length}（${q.of}か所の うち）`);
  for (const e of l) { const k = `${e.n}｜${e.text}`; if (!at.has(k)) at.set(k, { e, how: [] }); at.get(k).how.push(e.mode + (r.two ? e.who : '')); }
  for (const { e, how } of [...at.values()].slice(0, arg.all ? 999 : 6)) console.log(`   ${e.n} ${how.join('/')}｜${e.label}\n       ${e.text}`);
}
if (arg.json) writeFileSync(arg.json, JSON.stringify({ ...r, G: undefined }));
process.exit(0);
