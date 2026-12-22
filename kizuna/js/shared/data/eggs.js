// 第117回 T班: 魔物の 卵（宝の洞窟の 主の 宝箱から 1人 1こ。歩くと かえる）
// 家族の 声:「報酬に 魔物の 卵。レア度は 確率。卵は 歩いた 歩数で かえる」
//
// キャラの セーブ
//   c.eggs   … あたためて いる 卵（3こ まで。EGG_WARM_MAX）。歩くと steps が ふえる
//   c.eggBox … 卵の あずかり所（あたためて いない 卵。EGG_BOX_MAX まで）
//   卵の 形: { id, theme, rar, lv, steps, need, at, gold? }
//     theme … テーマ（data/tm-themes.js。炎の卵 など）/ rar … レア度（n ノーマル・r レア・sr 超レア）/ lv … 地図の レベル（かえる 魔物を えらぶ）
//     steps … 歩いた 歩数 / need … かえる 歩数（ノーマル 1000・レア 3000・超レア 6000。第134回 B1 で 2倍）/ gold … 金の 地図の 卵
//     第134回 B1: 前から 持って いる 卵は 前の need（500・1500・3000）の まま（のこりも そのまま。fixEgg は 前の 数も みとめる）。
//     新しく 手に 入れた 卵から 2倍（家族の 声「卵の 孵化するまでの 歩数を 倍に して」）
//
// きまり
//   ・レア度は 確率（EGG_RATES）。ふつうの 地図 7わり・2.5わり・0.5わり、金の 地図 4わり・4.5わり・1.5わり（謎の 地図は 少し よい）
//   ・かえる 魔物（eggPool）: その テーマの 仲間に なれる 魔物（mons）から。ノーマルは ランクの 低い 半分、レアは 高い 半分。
//     超レアは 主の 子ども（主の 絵の もとの 魔物）と、ふだん 仲間に ならない 魔物（eggSr。配合だけの 魔物 など）
//     地図の レベルより ずっと 強い 魔物・物語で まだ 会わない 魔物は 出さない（ネタバレを ふせぐ。tmMonFrom）
//   ・まれに 色ちがい（EGG_SHINY ＝ 1/64。data/variants.js の 色。仲間の color）
//   ・どこを 歩いても 数える（world.js の onMove → world/eggs.js の eggSteps）
import { MONSTERS } from './monsters.js?v=e46b1f818ade';
import { MONSTER_FRIENDS, rankIdx } from './companions.js?v=e46b1f818ade';
import { TM_THEMES, tmMonFrom, enemyLvOf } from './treasure.js?v=e46b1f818ade';
import { variantFits } from './variants.js?v=e46b1f818ade';

// 第134回 B1: かえる 歩数を 2倍（old … 前の 歩数。前から 持って いる 卵は その まま）
export const EGG_STEP_MULT = 2;
export const EGG_RARITIES = {
  n: { label: 'ノーマル', steps: 500 * EGG_STEP_MULT, old: 500 },
  r: { label: 'レア', steps: 1500 * EGG_STEP_MULT, old: 1500 },
  sr: { label: '超レア', steps: 3000 * EGG_STEP_MULT, old: 3000 },
};
// セーブの need（前の 数・今の 数なら その まま。ほかは 今の 数）
export function eggNeed(rar, need) {
  const r = EGG_RARITIES[rar];
  const n = Math.floor(Number(need));
  return n === r.steps || n === r.old ? n : r.steps;
}
export const EGG_RAR_KEYS = Object.keys(EGG_RARITIES);
// レア度の 確率（地図の しゅるい ごと）
export const EGG_RATES = {
  normal: { n: 0.7, r: 0.25, sr: 0.05 },
  gold: { n: 0.4, r: 0.45, sr: 0.15 },
  mystery: { n: 0.6, r: 0.32, sr: 0.08 },
};
export const EGG_WARM_MAX = 3;
export const EGG_BOX_MAX = 60;
export const EGG_SHINY = 1 / 64;
// 色ちがいの 色（時計塔の「ぜんまい」は のぞく）
export const EGG_SHINY_KINDS = ['gold', 'red', 'dark', 'shadow'];

export const eggRateKind = (cave = {}) => (cave.gold ? 'gold' : cave.mystery ? 'mystery' : 'normal');
export function rollEggRarity(rng, cave = {}) {
  const R = EGG_RATES[eggRateKind(cave)];
  return rng.weighted(EGG_RAR_KEYS.map((k) => ({ k, w: R[k] }))).k;
}

// 卵の 名前（「炎の卵」）
export const eggName = (egg) => `${TM_THEMES[egg?.theme]?.label || '魔物'}の卵`;
export const eggRarLabel = (egg) => EGG_RARITIES[egg?.rar]?.label || '';

// 新しい 卵（cave … { theme, gold, mystery }・lv … 地図の レベル）
let eggSeq = 0;
export function makeEgg(rng, cave, lv, now = Date.now()) {
  const rar = rollEggRarity(rng, cave);
  const id = `e${Math.floor(now).toString(36)}${(++eggSeq % 1296).toString(36)}${Math.floor(rng.next() * 46656).toString(36)}`;
  const egg = { id, theme: TM_THEMES[cave.theme] ? cave.theme : 'earth', rar, lv: Math.max(1, Math.floor(lv) || 1), steps: 0, need: EGG_RARITIES[rar].steps, at: Math.floor(now) };
  if (cave.gold) egg.gold = true;
  return egg;
}

// ───────────── かえる 魔物 ─────────────
// 主の 子ども（その テーマの 主の 絵の もとの 魔物が 仲間に なれる とき。ちびドラゴン・ストーンゴーレム など）
function bossKids(th) {
  return [...th.bosses, th.gold].map((b) => MONSTERS[b]?.art).filter((sp) => sp && MONSTERS[sp] && MONSTER_FRIENDS[sp]);
}
const poolCache = new Map();
// その 卵から かえる かもしれない 魔物（theme・rar・lv で きまる）
export function eggPool(theme, rar, lv = 1) {
  const th = TM_THEMES[theme] || TM_THEMES.earth;
  const key = `${theme}:${rar}:${lv}`;
  if (poolCache.has(key)) return poolCache.get(key);
  let out;
  if (rar === 'sr') {
    out = [...new Set([...bossKids(th), ...(th.eggSr || [])])].filter((sp) => MONSTERS[sp] && MONSTER_FRIENDS[sp]);
  } else {
    // 仲間に なれる テーマの 魔物（地図の 魔物の レベル ＋ 8 まで・物語で もう 会える 魔物）
    const L = enemyLvOf(lv, 1) + 8;
    const all = [...new Set(th.mons)].filter((sp) => MONSTERS[sp] && MONSTER_FRIENDS[sp]?.rate > 0 && !MONSTERS[sp].boss && lv >= tmMonFrom(sp));
    let list = all.filter((sp) => MONSTERS[sp].lv <= L);
    if (list.length < 4) list = all.slice().sort((a, b) => MONSTERS[a].lv - MONSTERS[b].lv).slice(0, Math.max(4, list.length));
    list.sort((a, b) => rankIdx(a, MONSTERS) - rankIdx(b, MONSTERS) || MONSTERS[a].lv - MONSTERS[b].lv || (a < b ? -1 : 1));
    const half = Math.ceil(list.length / 2);
    out = rar === 'r' ? list.slice(Math.min(half, list.length - 1)) : list.slice(0, half);
  }
  if (!out.length) out = ['pururin'];
  poolCache.set(key, out);
  return out;
}

// かえる 魔物を きめる（{ species, color }。color … 色ちがい〈まれ〉）
export function rollHatch(rng, egg) {
  const species = rng.pick(eggPool(egg.theme, egg.rar, egg.lv));
  let color = null;
  if (rng.chance(EGG_SHINY)) {
    const kinds = EGG_SHINY_KINDS.filter((k) => variantFits(species, k));
    if (kinds.length) color = rng.pick(kinds);
  }
  return { species, color };
}

// ───────────── ようす（絵の ひび・ことば）─────────────
// ひびの 段（0 … まだ・1〜3 … ひびが ふえる・4 … かえる）
export function eggStage(egg) {
  const k = (Number(egg?.steps) || 0) / Math.max(1, Number(egg?.need) || 1);
  return k >= 1 ? 4 : k >= 0.75 ? 3 : k >= 0.5 ? 2 : k >= 0.25 ? 1 : 0;
}
// あと 何歩 くらいかを ことばで（数は 出さない）
export const EGG_WORDS = [
  'まだまだ、かえりそうにない。',
  '時々、中で動いているようだ。',
  '中から、コツコツと音がする。',
  'ひびが入っている。もうすぐかえりそうだ！',
  '今にもかえりそうだ！',
];
export const eggWords = (egg) => EGG_WORDS[eggStage(egg)];

// ───────────── セーブ ─────────────
const okEgg = (e) => e && typeof e === 'object' && typeof e.id === 'string' && e.id.length <= 24 && TM_THEMES[e.theme] && EGG_RARITIES[e.rar];
function fixEgg(e) {
  const need = eggNeed(e.rar, e.need);
  const out = { id: e.id, theme: e.theme, rar: e.rar, lv: Math.max(1, Math.min(99, Math.floor(Number(e.lv) || 1))), steps: Math.max(0, Math.min(need, Math.floor(Number(e.steps) || 0))), need, at: Number.isFinite(e.at) ? e.at : 0 };
  if (e.gold) out.gold = true;
  return out;
}
// こわれた 卵は すてる。あたためる 卵は 3こまで（あふれた 卵は あずかり所へ）
export function repairEggs(c) {
  if (!c || (c.eggs === undefined && c.eggBox === undefined)) return;
  const seen = new Set();
  const fix = (list) => (Array.isArray(list) ? list : []).filter((e) => okEgg(e) && !seen.has(e.id) && seen.add(e.id)).map(fixEgg);
  const warm = fix(c.eggs);
  const box = [...warm.slice(EGG_WARM_MAX), ...fix(c.eggBox)].slice(0, EGG_BOX_MAX);
  if (warm.length) c.eggs = warm.slice(0, EGG_WARM_MAX);
  else delete c.eggs;
  if (box.length) c.eggBox = box;
  else delete c.eggBox;
}

// 家族サーバーと スマホで 卵を 合わせる（world/merge.js）。両方で ふえた 卵は 両方、どちらかで かえった（なくなった）卵は 消す。歩数は 多い ほう
export function mergeEggs(b, a, t, max = EGG_BOX_MAX) {
  const list = (x) => (Array.isArray(x) ? x.filter((e) => e && e.id) : []);
  const B = new Map(list(b).map((e) => [e.id, e]));
  const A = new Map(list(a).map((e) => [e.id, e]));
  const T = new Map(list(t).map((e) => [e.id, e]));
  if (!A.size && !T.size && !B.size) return undefined;
  const out = [];
  for (const [id, e] of [...A, ...T]) {
    if (out.some((x) => x.id === id)) continue;
    if (B.has(id) && (!A.has(id) || !T.has(id))) continue;
    const m = JSON.parse(JSON.stringify(e));
    m.steps = Math.max(Number(A.get(id)?.steps) || 0, Number(T.get(id)?.steps) || 0);
    out.push(m);
  }
  return out.length ? out.slice(0, max) : undefined;
}
