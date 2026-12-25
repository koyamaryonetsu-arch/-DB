// 第158回（まとめ役）: 第5部の 幕を 1つずつ 開けて いった 時の つなぎ（test/part5-steps.test.js から。STEP=開ける 幕〈15a,15b,…〉 node … make|read）
//   make … その 形で「開いて いる 幕を ぜんぶ 終えた 人」の 目標の 文を 出す / read … 前の 形の 文を もった まま 読んで、正しい 文と 印に なるか
import { register } from 'node:module';
const open = (process.env.STEP || '').split(',').filter(Boolean);
register('data:text/javascript,' + encodeURIComponent(`const OPEN = ${JSON.stringify(open)}; export async function load(url, ctx, next) {
  const r = await next(url, ctx), m = /\\/maps\\/c(1[567][abcd])-flags\\.js/.exec(url); if (!m) return r;
  const { readFile } = await import('node:fs/promises'), s = await readFile(new URL(url), 'utf8');
  return { ...r, format: 'module', source: s.replace(/export const (PART5_C1[567][ABCD]_OPEN) = (?:true|false);/, (_, n) => 'export const ' + n + ' = ' + OPEN.includes(m[1]) + ';'), shortCircuit: true };
}`));
const P = '../public/js/shared/', { objectiveFromFlags, repairObjective } = await import(`${P}data/progress.js`), { questMarks, questHop } = await import(`${P}data/quest-targets.js`), { PART4 } = await import('./c15a-play.js');
const lines = {}; for (const a of ['15a', '15b', '15c', '15d', '16a', '16b', '16c', '16d', '17a', '17b', '17c']) lines[a] = (await import(`${P}maps/c${a}-flags.js`))[`C${a.toUpperCase()}_LINE`];
const p4 = []; for (const a of ['c14b', 'c14c', 'c14d']) { const m = await import(`${P}maps/${a}-flags.js`); p4.push(...(m[`${a.toUpperCase()}_LINE`] || [])); }
const [mode, done, text] = process.argv.slice(2), flags = Object.fromEntries([...PART4, ...p4, 'c14_act1', 'c14_act2', 'c14_act3', 'c14_act4', ...done.split(',').filter(Boolean).flatMap((a) => lines[a])].map((f) => [f, true]));
const c = { flags, quests: {}, chests: {}, visited: [], objective: text || '' };
if (mode === 'make') console.log(JSON.stringify({ obj: objectiveFromFlags(c) }));
else { repairObjective(c); const { MAPS } = await import(`${P}maps/index.js`), last = done.split(',').at(-1) || '14d', ids = Object.keys(MAPS).filter((k) => k.startsWith(`c${last}`));
  console.log(JSON.stringify({ obj: c.objective, want: objectiveFromFlags(c), marks: ids.map((id) => [id, questMarks(c, id, c.objective, []).filter((m) => m.kind === 'main').length + (questHop(c, id) ? 1 : 0)]) })); }
