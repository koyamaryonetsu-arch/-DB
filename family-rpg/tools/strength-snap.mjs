// 前から ある 装備・敵・技・職業の 強さの 写し（test/strength-same.test.js が 今の 数と くらべる）
//   node tools/strength-snap.mjs                      … この フォルダの 数を test/fixtures/strength.json へ 書く
//   node tools/strength-snap.mjs /よその/family-rpg    … その フォルダの 数を 書く（届いている 版を 取り出して 写す 時）
// ★ 届いた 物の 強さは、小山さんが 決めた 時だけ 変える。決めて 変えた 時・新しい 章を 届けた 後に、写し直す
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SNAP = path.join(APP, 'test/fixtures/strength.json');
const TEXT = new Set(['name', 'short', 'desc', 'kana', 'cast', 'anim', 'words', 'hint', 'msg', 'text', 'say', 'look', 'icon', 'color']); // 文・絵は 見ない
const hash = (v) => createHash('sha1').update(JSON.stringify(v, (k, x) => (TEXT.has(k) ? undefined : typeof x === 'function' ? String(x) : x instanceof Set ? [...x] : x))).digest('base64').slice(0, 8);

export async function strength(app = APP) {
  const imp = (f) => import(pathToFileURL(path.join(app, 'public/js/shared', f)).href);
  const [{ ITEMS }, { MONSTERS }, { ABILITIES }, { JOBS }, { ENCOUNTER_TABLES, FIXED_ENCOUNTERS }] = await Promise.all(['data/items.js', 'data/monsters.js', 'data/abilities.js', 'data/jobs.js', 'data/encounters.js'].map(imp));
  const out = { items: {}, monsters: {}, abilities: {}, jobs: {}, encounters: {}, fixed: {} };
  // きたえた 品（+1・★ など。base … もとの 品）は もとの 品と いっしょに 1つの 数に
  const forged = {};
  for (const [id, it] of Object.entries(ITEMS)) if (it.base) (forged[it.base] ||= []).push([id, it]);
  for (const [id, it] of Object.entries(ITEMS)) if (!it.base) out.items[id] = hash([it, (forged[id] || []).sort((a, b) => (a[0] < b[0] ? -1 : 1))]);
  for (const [k, table] of [['monsters', MONSTERS], ['abilities', ABILITIES], ['jobs', JOBS], ['encounters', ENCOUNTER_TABLES], ['fixed', FIXED_ENCOUNTERS]]) for (const [id, v] of Object.entries(table)) out[k][id] = hash(v);
  return out;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const s = await strength(process.argv[2] ? path.resolve(process.argv[2]) : APP);
  fs.writeFileSync(SNAP, `${JSON.stringify(s).replace(/","/g, '",\n"')}\n`);
  console.log(Object.entries(s).map(([k, v]) => `${k} ${Object.keys(v).length}`).join(' / '));
  process.exit(0);
}
