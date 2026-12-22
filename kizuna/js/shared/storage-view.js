// 魔物預かり所の 一覧の ならびかえ・さがす・ページ（H 係。docs/plan-job-quests-v2.md の 3。預かりは 200ぴきまで）
//   画面は client/ui/storage.js。えらんだ ならびは この 機械に のこす（client/prefs.js の storageSortPref）
//   list … [{ key, name, species, level, … }]（world/storage.js の storageInfo の stored・roster。もとの じゅんが 預けた じゅん）
import { MONSTERS } from './data/monsters.js?v=e46b1f818ade';
import { RACE_NAMES, rankIdx } from './data/companions.js?v=e46b1f818ade';

export const STORAGE_PAGE = 20;
export const STORAGE_SORTS = [
  ['got', '預けた順'],
  ['race', '種族順'],
  ['rank', 'ランク順'],
  ['level', 'レベル順'],
];
const SORT_KEYS = STORAGE_SORTS.map(([k]) => k);
export const storageSortOk = (mode) => SORT_KEYS.includes(mode);
export const storageSortName = (mode) => (STORAGE_SORTS.find(([k]) => k === mode) || STORAGE_SORTS[0])[1];
export const nextStorageSort = (mode) => SORT_KEYS[(SORT_KEYS.indexOf(mode) + 1) % SORT_KEYS.length];

// 種族（系統）の じゅん（RACE_NAMES に 書いた じゅん）・図鑑の じゅん（MONSTERS に 書いた じゅん）
const RACE_ORDER = Object.keys(RACE_NAMES);
const raceIndex = (sp) => {
  const i = RACE_ORDER.indexOf(MONSTERS[sp]?.race);
  return i < 0 ? RACE_ORDER.length : i;
};
let dexOrder = null;
function dexIndex(sp) {
  if (!dexOrder) dexOrder = new Map(Object.keys(MONSTERS).map((k, i) => [k, i]));
  return dexOrder.has(sp) ? dexOrder.get(sp) : 1e6;
}
const rankCache = new Map();
export function rankOfSp(sp) {
  if (!MONSTERS[sp]) return -1;
  if (!rankCache.has(sp)) rankCache.set(sp, rankIdx(sp, MONSTERS));
  return rankCache.get(sp);
}

// ならびかえ（同じ 時は もとの じゅん）
//   race … 種族（スライム系 → けもの系 …）→ 図鑑の じゅん → レベルの 高い じゅん
//   rank … ランクの 高い じゅん → レベルの 高い じゅん
//   level … レベルの 高い じゅん
export function sortStored(list, mode = 'got') {
  const rows = (list || []).map((e, i) => ({ e, i }));
  const lv = (e) => Number(e.level) || 0;
  if (mode === 'race') rows.sort((a, b) => raceIndex(a.e.species) - raceIndex(b.e.species) || dexIndex(a.e.species) - dexIndex(b.e.species) || lv(b.e) - lv(a.e) || a.i - b.i);
  else if (mode === 'rank') rows.sort((a, b) => rankOfSp(b.e.species) - rankOfSp(a.e.species) || lv(b.e) - lv(a.e) || a.i - b.i);
  else if (mode === 'level') rows.sort((a, b) => lv(b.e) - lv(a.e) || a.i - b.i);
  return rows.map((r) => r.e);
}

// さがす（名前の 一部。ひらがなと カタカナ・大文字と 小文字は 同じと みる。魔物の 種類の 名前でも 見つかる）
const norm = (t) => String(t || '').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60)).replace(/\s+/g, '');
export function findStored(list, word) {
  const w = norm(word);
  if (!w) return (list || []).slice();
  return (list || []).filter((e) => norm(e.name).includes(w) || norm(MONSTERS[e.species]?.name).includes(w));
}

// ページ（0 から）。ページが はみ出す 時は いちばん 近い ページ
export function pageOf(list, page = 0, size = STORAGE_PAGE) {
  const n = (list || []).length;
  const pages = Math.max(1, Math.ceil(n / size));
  const p = Math.max(0, Math.min(pages - 1, Math.floor(Number(page) || 0)));
  return { rows: (list || []).slice(p * size, p * size + size), page: p, pages, total: n };
}

// まとめて（さがす → ならびかえ → ページ）
export function storageView(list, { sort = 'got', word = '', page = 0, size = STORAGE_PAGE } = {}) {
  return pageOf(sortStored(findStored(list, word), storageSortOk(sort) ? sort : 'got'), page, size);
}
