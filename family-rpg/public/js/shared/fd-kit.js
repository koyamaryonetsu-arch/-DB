// 家族ダンジョンの「職業と装備」の 組合せ: 選べる 物・確かめ・覚え方（サーバーと 画面で 同じ 物を 使う）
//   選んだ 物（pick）… { j: 職業の id か '', e: { 部位: 品物の id か 'none' } }。'' と ない 部位は「今のまま」
//   ・職業 … 今の 職業と、マスターして いる 職業（転職は しない）
//   ・装備 … 自分が 持って いる 物（身に 着けて いる・ふくろ・預かり所）。職業では しぼらない（自由に 組み合わせる）
//   ・覚える 所 … c.quests.fdKit に 短い 文字で 1つ（'職業/武器/よろい/盾/頭/アクセサリー'）。どの 扉でも 同じ。
//     読む 時に いつも 確かめ直す: なくなった 品・職業の 所だけ「今のまま」に なる
import { ITEMS, SLOTS } from './data/items.js';
import { JOBS, jobBodyOk } from './data/jobs.js';
import { masteredJobs, itemCount, computeStats, learnedAbilities, battleAbilityOk, jobPower } from './stats.js';
import { favSetOf, favRecommend, favStatMod, favCap } from './favorites.js';
import { skillStdPower } from './skill-sort.js';
import { unworn, bareLook } from './worn.js';

export const KIT_NONE = 'none', KIT_KEY = 'fdKit';
export const NO_PICK = { j: '', e: {} };
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
// 選べる 職業（今の 職業が 先）
export const kitJobs = (c) => [c.job, ...masteredJobs(c).filter((j) => j !== c.job && jobBodyOk(j, c.look))];
// その 部位に 使える 品物か・持って いるか（仲間が 身に 着けて いる 物は 入らない）
const fits = (slot, id) => typeof id === 'string' && has(ITEMS, id) && ITEMS[id].type === slot && !ITEMS[id].monsterOnly;
const inBank = (c, id) => (Array.isArray(c.bank?.items) ? c.bank.items : []).find((e) => e?.id === id && e.n > 0)?.n || 0;
export const kitHas = (c, slot, id) => fits(slot, id) && (c.equip?.[slot] === id || itemCount(c, id) > 0 || inBank(c, id) > 0);
// その 部位で 選べる 物: 今の 装備 → ふくろ → 預かり所（同じ 品は 1つに）
export function kitItems(c, slot) {
  const out = new Map(), put = (id, n) => { if (fits(slot, id) && n > 0) out.set(id, (out.get(id) || 0) + n); };
  put(c.equip?.[slot], 1);
  for (const e of c.items || []) put(e?.id, e?.n);
  for (const e of Array.isArray(c.bank?.items) ? c.bank.items : []) put(e?.id, e?.n);
  return [...out].map(([id, n]) => ({ id, n }));
}

// 送られた・覚えて いた 物を 正しい 形に（だめな 所は「今のまま」。知らない 物・持って いない 物・マスターして いない 職業は 入らない）
export function kitClean(c, raw) {
  const out = { j: '', e: {} };
  if (!c || !raw || typeof raw !== 'object') return out;
  if (typeof raw.j === 'string' && raw.j !== c.job && has(JOBS, raw.j) && kitJobs(c).includes(raw.j)) out.j = raw.j;
  for (const s of SLOTS) {
    const v = raw.e && typeof raw.e === 'object' && has(raw.e, s) ? raw.e[s] : undefined;
    if (v === KIT_NONE ? c.equip?.[s] : v !== c.equip?.[s] && kitHas(c, s, v)) out.e[s] = v;
  }
  return out;
}
export const isPlain = (p) => !p?.j && !Object.keys(p?.e || {}).length; // ぜんぶ「今のまま」
// 覚える 短い 文字
export const packPick = (p) => [p.j, ...SLOTS.map((s) => p.e[s] || '')].join('/');
export function readPick(c) {
  const v = c?.quests?.[KIT_KEY];
  if (typeof v !== 'string' || v.length > 400) return { j: '', e: {} };
  const [j, ...l] = v.split('/');
  return kitClean(c, { j, e: Object.fromEntries(SLOTS.map((s, i) => [s, l[i]]).filter(([, id]) => id)) });
}
export function notePick(c, p) {
  const v = isPlain(p) ? '' : packPick(p), old = c.quests?.[KIT_KEY] || '';
  if (v === old) return false;
  c.quests = { ...(c.quests || {}) };
  if (v) c.quests[KIT_KEY] = v; else delete c.quests[KIT_KEY];
  return true;
}

// 選んだ 物を 着た キャラの 写し（画面の 絵・強さの 見こみ。サーバーが 重ねる 物も ここから）
export function kitLook(c, p) {
  const b = unworn(c), equip = { ...(b.equip || {}) };
  for (const [s, id] of Object.entries(p.e)) equip[s] = id === KIT_NONE ? null : id;
  return bareLook({ ...b, job: p.j || b.job, equip }, Object.keys(p.e)); // ふだんと ちがう 品を 選んだ 場所は、見た目装備より 選んだ 品
}
// サーバー: 重ねる 物（char[KIT] に 入れる）。ぜんぶ「今のまま」なら null
//   職業が ちがう 時は、お気に入りの 技も その 職業の セットで（まだ ない 時は、転職した 時と 同じ おすすめ。覚えない）
export function kitOf(c, raw) {
  const p = kitClean(c, raw);
  if (isPlain(p)) return null;
  c = unworn(c);
  const { job, equip } = kitLook(c, p), out = { job, equip, bare: Object.keys(p.e) };
  if (job !== c.job) {
    const set = favSetOf(c, job);
    if (set) out.favorites = favCap(set);
    else {
      const ch = { ...c, job, equip }, cat = computeStats(ch).weaponCat || 'none';
      out.favorites = favCap(favRecommend(job, learnedAbilities(ch), { usable: (id) => battleAbilityOk(ch, id, cat), score: (id) => skillStdPower(id) * favStatMod(job, id) * jobPower(ch, id) }));
    }
  }
  return out;
}
export const itemLabel = (id) => (id === KIT_NONE ? 'なし' : ITEMS[id]?.name || '');
