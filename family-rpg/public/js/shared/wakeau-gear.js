// 第4部 第3章 第4幕: 大事な 装備「わけあう日の…」（data/items-c14d.js の ITEMS_C14D_WAKEAU）を えらぶ・もう 持って いるかを 見る（台本 data/story-c14d.js の prizeSteps が 使う）
import { JOBS } from './data/jobs.js';
import { ITEMS, baseItemId } from './data/items.js';
import { JOB5_BY_JOB } from './data/items-r117-job5.js';
import { C14D_TREASURE_ID } from './maps/c14d-flags.js';

const IDS = new Set(Object.values(C14D_TREASURE_ID));
// その 職業に わたす 物の id: その 職業らしい 武器の 種類（職業の ★5 と 同じ 種類。ない 時は 1つめに 持てる 種類）。武器を 持たない 人は エプロン
export function wakeauOf(job) {
  const w = JOBS[job]?.weapons || [], cat = ITEMS[JOB5_BY_JOB[job]]?.cat;
  return C14D_TREASURE_ID[w.includes(cat) ? cat : w.find((k) => C14D_TREASURE_ID[k])] || C14D_TREASURE_ID.apron;
}
// もう 1つ 持って いるか（持ち物・着て いる・預かり所に 預けた 物・仲間が 着て いる 物。鍛えた 物も。職業を かえた あとも 2つめは わたさない）
export function hasWakeau(c) {
  const hit = (id) => typeof id === 'string' && IDS.has(baseItemId(id));
  const list = (l) => Array.isArray(l) && l.some((e) => hit(e?.id) && e.n > 0);
  const worn = (q) => Object.values(q?.equip || {}).some(hit);
  return !!c && (worn(c) || list(c.inventory) || list(c.bank?.items) || [...(c.companions || []), ...(c.storage || [])].some((e) => worn(e?.char)));
}
