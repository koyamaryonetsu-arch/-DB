// 第117回 G2班: 宝の地図の 主の ごほうびに 出す、職業ごとの ★5 の 武器（data/items-r117-job5.js）を えらぶ
//
// T班（宝の地図 2.0）の 主の ごほうびの 表から よぶ。つなぎ方は docs/plan-r117-now.md の「G2班の 実装メモ」
//   const id = jobStar5For(theme, mapLv, rng, { gold, jobs, owned });
//   if (id) 宝箱に { item: id } を 入れる（null の 時は ほかの ごほうびに する）
//
// えらび方
//   1. 地図の テーマ（炎の 地図 → 炎の 技の 職業 など。JOB5_THEMES。今の 'lava' や 「炎」 でも よい）に 合う 武器から
//      謎の 地図（'mystery'）・知らない テーマ・テーマ なし は ぜんぶの 武器から
//   2. 地図の Lv で 出る 段が ふえる（JOB5_TIER_LV。基本職 Lv30 〜 幻の職業 Lv46。金の 地図は ＋5 として 見る）。
//      金の 地図は 上の 段が 出やすい
//   3. jobs（パーティーの 今の 職業など）が あれば、半分は その 職業の 武器を 先に（テーマに 合う 時だけ）
//   4. owned（もう 持って いる 武器。Set・配列・(id) => boolean）が あれば、まだ 持って いない 物を 先に
import { ITEMS_R117_JOB5, JOB5_THEMES, JOB5_BY_JOB } from './data/items-r117-job5.js?v=41d75ba4891a';

export { JOB5_THEMES, JOB5_BY_JOB };
// その 段の 武器が 出はじめる 地図の Lv（0 基本職・1 上級職・2 超級職・3 伝説・4 幻）
export const JOB5_TIER_LV = [30, 33, 36, 41, 46];
// 金の 地図は この Lv だけ 高い 地図と して 見る
export const JOB5_GOLD_LV = 5;
// 今の テーマの 名前・T班が 使いそうな 名前 → JOB5_THEMES
export const JOB5_THEME_ALIAS = {
  lava: 'fire', flame: 'fire', 炎: 'fire', 火: 'fire',
  snow: 'ice', 氷: 'ice', 雪: 'ice',
  rock: 'earth', ground: 'earth', 大地: 'earth', 土: 'earth', 岩: 'earth',
  bolt: 'thunder', lightning: 'thunder', 雷: 'thunder',
  sea: 'water', ocean: 'water', 水: 'water', 海: 'water',
  sky: 'wind', 風: 'wind', 空: 'wind',
  shadow: 'dark', 闇: 'dark',
  wood: 'forest', jungle: 'forest', poison: 'forest', 森: 'forest',
  holy: 'light', 光: 'light',
  mech: 'machine', gear: 'machine', 機械: 'machine',
};
export const JOB5_MYSTERY = new Set(['mystery', 'nazo', 'random', '謎', '']);

const ALL = Object.keys(ITEMS_R117_JOB5);
export const job5Ids = () => ALL.slice();
export const isJob5 = (id) => !!ITEMS_R117_JOB5[id];
// その 職業の ★5 の 武器の id（ない 時は null）
export const job5Of = (job) => JOB5_BY_JOB[job] || null;

// テーマの id（知らない・謎の 地図は null ＝ ぜんぶ）
export function job5Theme(theme) {
  if (theme == null) return null;
  const t = String(theme);
  if (JOB5_THEMES.includes(t)) return t;
  if (JOB5_THEME_ALIAS[t]) return JOB5_THEME_ALIAS[t];
  return null;
}
// そのテーマの 武器（テーマ null は ぜんぶ）
export function job5ByTheme(theme) {
  const t = job5Theme(theme);
  return t ? ALL.filter((id) => ITEMS_R117_JOB5[id].theme === t) : ALL.slice();
}
// 地図の Lv（と 金の 地図）で 出る 段の いちばん 上（-1 … まだ 出ない）
export function job5MaxTier(mapLv, gold = false) {
  const lv = (Number(mapLv) || 0) + (gold ? JOB5_GOLD_LV : 0);
  let top = -1;
  JOB5_TIER_LV.forEach((need, t) => { if (lv >= need) top = t; });
  return top;
}

const rnd = (rng) => (rng && typeof rng.next === 'function' ? rng.next() : typeof rng === 'function' ? rng() : Math.random());
const pickOne = (rng, list) => list[Math.min(list.length - 1, Math.floor(rnd(rng) * list.length))];
function ownedFn(owned) {
  if (!owned) return () => false;
  if (typeof owned === 'function') return owned;
  const set = owned instanceof Set ? owned : new Set(owned);
  return (id) => set.has(id);
}

// 地図の 主の ごほうびの ★5 の 武器を 1本（出ない 時は null）
//   theme … 地図の テーマ / mapLv … 地図の Lv / rng … next() が 0〜1 の 乱数（data/../rng.js の makeRng）か 関数
//   opts.gold … 金の 地図 / opts.jobs … 先に 出したい 職業の id（パーティーの 今の 職業など）/ opts.owned … もう 持って いる 武器
export function jobStar5For(theme, mapLv, rng, { gold = false, jobs = null, owned = null } = {}) {
  const top = job5MaxTier(mapLv, gold);
  if (top < 0) return null;
  const has = ownedFn(owned);
  let list = job5ByTheme(theme).filter((id) => ITEMS_R117_JOB5[id].jobTier <= top);
  // その テーマに まだ 出る 段の 武器が ない 時は、その テーマの いちばん 下の 段から
  if (!list.length) {
    const all = job5ByTheme(theme);
    const low = Math.min(...all.map((id) => ITEMS_R117_JOB5[id].jobTier));
    list = all.filter((id) => ITEMS_R117_JOB5[id].jobTier === low);
  }
  if (!list.length) return null;
  // まだ 持って いない 物を 先に
  const fresh = list.filter((id) => !has(id));
  if (fresh.length) list = fresh;
  // パーティーの 職業の 武器を 半分の 確率で 先に
  const mine = Array.isArray(jobs) ? list.filter((id) => jobs.includes(ITEMS_R117_JOB5[id].job)) : [];
  if (mine.length && rnd(rng) < 0.5) return pickOne(rng, mine);
  // 段の 出やすさ（ふつうの 地図は どの 段も 同じ・金の 地図は 上の 段ほど 出やすい）
  const w = (id) => (gold ? 1 + ITEMS_R117_JOB5[id].jobTier : 1);
  const total = list.reduce((s, id) => s + w(id), 0);
  let r = rnd(rng) * total;
  for (const id of list) {
    r -= w(id);
    if (r < 0) return id;
  }
  return list[list.length - 1];
}

// ───── 宝の地図の 主の 宝箱（T班の data/treasure.js の chestLoot が ★5 の 口の 時に chest.job5 を つける）─────
// 宝箱の 中みは 洞窟の 形と いっしょに seed で 決まる（だれが 開けても 同じ）。★5 の 口だけは 開けた 時に 決める（world.js の openChest）:
//   1. 開けた 人（主を 倒した 人。宝箱は 1人ずつ）の 今の 職業の ★5 の 武器（まだ 持って いない 時）
//   2. もう 持って いれば、その 地図の テーマに 合う ほかの 職業の ★5（jobStar5For。持って いない 物を 先に）
//   3. それも 出ない（地図 Lv が 足りない）時は 宝箱の もとの 中み（chest.item。今 ある 宝の洞窟の ★5）
// 持って いる か … ふくろ・預かり所・装備（鍛えた +1〜 も もとの 武器で 数える）
export function job5OwnedBy(c) {
  const out = new Set();
  const add = (id) => { const b = String(id || '').replace(/\+.*$/, ''); if (ITEMS_R117_JOB5[b]) out.add(b); };
  for (const e of Array.isArray(c?.items) ? c.items : []) if (e && e.n > 0) add(e.id);
  for (const e of Array.isArray(c?.bank?.items) ? c.bank.items : []) if (e && e.n > 0) add(e.id);
  for (const id of Object.values(c?.equip || {})) add(id);
  return out;
}
export function job5ChestItem(c, chest, rng) {
  const info = chest?.job5;
  if (!info) return chest?.item || null;
  const owned = job5OwnedBy(c);
  const mine = job5Of(c?.job);
  if (mine && !owned.has(mine)) return mine;
  return jobStar5For(info.theme, info.lv, rng, { gold: !!info.gold, owned }) || chest.item || null;
}
