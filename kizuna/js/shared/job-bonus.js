// 第110回 P班: 職業レベルの ボーナス（docs/plan-r110-power.md の 2）
// 第112回 B班: 効き方を 2つ だけに した（docs/plan-r112-passive.md。ランク・系統の 効き方は やめた）
//
// ・職業の レベルアップで、その レベルで 技を 覚えない 時に、その 職業の「のびる 物」（GROWTH。3〜4つ）が ぜんぶ 1だんずつ。
//   ふつうの 強さ（HP・力 など）は 1だんで 倍率 +1%（stats.js の computeStats）。見えない 値は HIDDEN の step。
// ・効く 条件（第112回）:
//   まだ マスターして いない 職業（職業Lv が JOB_MAX_LEVEL より 下）… その 職業に ついて いる 時 だけ
//   マスターした 職業（職業Lv が JOB_MAX_LEVEL いじょう）… もらった 分 ぜんぶ（試練の Lv11〜 も）が、どの 職業の 時も いつも 効く
// ・1つの 値ごとの 上限（STAT_CAP・HIDDEN の cap）。
// ・セーブの 形は かえない（char.jobs の lv から 計算）
// 第133回 G2: マスターボーナスの 率と 職業突破（docs/plan-r133-growth.md の 2・3）
//   ・その 職業に ついて いる 時は 100%。ほかの 職業の 時（マスターした 分）は 職業の 格で 率（TIER_RATE）
//   ・ほかの 職業から 来る 分は 格ごとに 合わせて、1つの 値ごとに「全体の 上限 × 割合（TIER_CAP）」まで
//   ・職業突破（試練を こえた 数 tr）: 1回 ごとに 率 +10%（100% まで）。技の 強さは stats.js の jobPower（trialPower）
//   ・セーブの 形は かえない（char.jobs の lv・tr から 計算）
// ・見えない 値が 戦いで 効く 所: shared/battle.js（allyFromCharacter の jb・calcPhys・magicHit・heal・tryStatus・damage・
//   speedMult・行動の おわりの MP回復・revive）と stats.js の mpCost（呪文・特技の 消費MP）
import { JOBS, JOB_TOP_LEVEL, JOB_MAX_LEVEL, TIER_NAMES, jobAncestry } from './data/jobs.js?v=e46b1f818ade';
import { jobTopCap, trialsCleared } from './data/job-trials.js?v=e46b1f818ade';
import { ABILITIES } from './data/abilities.js?v=e46b1f818ade';

// ふつうの 強さ（1だん ＝ 倍率 +1%）
export const STAT_STEP = 0.01;
export const GROW_STATS = ['hp', 'mp', 'str', 'def', 'agi', 'mag', 'heal'];
// 1つの 強さの 上限（倍率 +X）。はかって 決めた（docs/plan-r110-power.md の P班の 実装メモ）
export const STAT_CAP = 0.3;
export const STAT_LABEL = { hp: '最大HP', mp: '最大MP', str: '力', def: '身の守り', agi: '素早さ', mag: '攻撃魔力', heal: '回復魔力' };

// 見えない 値（step … 1だん・cap … 上限。どちらも 0〜1 の わりあい）
//   name … 画面の 名前 / pt … 画面で「％」の 前に つける 数（1だんの 見せ方）
export const HIDDEN = {
  crit: { name: '会心の出やすさ', step: 0.005, cap: 0.15 },
  spellCrit: { name: '呪文の会心（魔力の暴走）', step: 0.005, cap: 0.15 },
  inflict: { name: '状態異常をかける率', step: 0.01, cap: 0.3 },
  ward: { name: '状態異常にかからない率', step: 0.01, cap: 0.4 },
  spellHeal: { name: '呪文の回復量', step: 0.01, cap: 0.3 },
  skillHeal: { name: '特技の回復量', step: 0.01, cap: 0.3 },
  spellMp: { name: '呪文の消費MPへり', step: 0.01, cap: 0.25 },
  skillMp: { name: '特技の消費MPへり', step: 0.01, cap: 0.25 },
  evade: { name: '攻撃をかわす率', step: 0.005, cap: 0.1 },
  guard: { name: '受けるダメージへり', step: 0.005, cap: 0.1 },
  speed: { name: '行動ゲージのはやさ', step: 0.005, cap: 0.1 },
  mpRegen: { name: '行動ごとのMP回復（最大MPの）', step: 0.002, cap: 0.03 },
  revive: { name: '生き返らせた時のHP', step: 0.02, cap: 0.5 },
  weak: { name: '弱点をついた時のダメージ', step: 0.01, cap: 0.2 },
};
export const HIDDEN_KEYS = Object.keys(HIDDEN);
// 呪文の 会心（魔力の暴走）の ダメージの 倍率
export const SPELL_CRIT_MULT = 1.5;

// ───── 第133回 G2: 格ごとの 率・上限・職業突破 ─────
// 格（JOBS[id].tier。0 基本職 / 1 上級職 / 2 超級職 / 3 伝説の職業 / 4 幻の職業）
// ほかの 職業の 時に マスターした 分が 効く 率
export const TIER_RATE = [0.3, 0.5, 0.7, 0.85, 1];
// ほかの 職業から 来る 分の、格ごとの 上限（1つの 値ごと。全体の 上限 capOf × この 割合）
export const TIER_CAP = [0.2, 0.35, 0.6, 0.8, 1];
// 職業突破（試練を こえた 数）1回で ふえる 率・技の 強さ
export const TRIAL_RATE_UP = 0.1;
export const TRIAL_POWER_UP = 0.1;
export const TIER_COUNT = TIER_RATE.length;

// 職業の 格（0〜4）
export function tierOf(id) {
  return Math.max(0, Math.min(TIER_COUNT - 1, Math.floor(JOBS[id]?.tier || 0)));
}
// 職業突破の 数（info … char.jobs[職業]。試練の ない 職業は 0）
export function breakCount(id, info) {
  return trialsCleared(id, info);
}
// ほかの 職業の 時に 効く 率（tr … 職業突破の 数）
export function masterRate(id, tr = 0) {
  return round6(Math.min(1, TIER_RATE[tierOf(id)] + TRIAL_RATE_UP * Math.max(0, tr || 0)));
}
// 今の 職業 cur の 時に、マスターした 職業 id が 効く 率
//   その 職業 … 100% / cur に なる ために 極めた 職業（転職の 条件を さかのぼった 職業。jobs.js の jobAncestry）… 100%（格の 上限の 外）/
//   ほかは masterRate（格の 率 ＋ 職業突破）。バランスの ため（G2 実装メモ: 物語の ボスの 物さしが 弱く ならない ように）
//   道に「ほかの超級職を N つ」が 条件の 職業（reqSuper。ロトの勇者 など）が ある 時は、超級職 ぜんぶを 道の 職業に 数える
const superWay = new Map();
function wantsSupers(cur) {
  if (!superWay.has(cur)) superWay.set(cur, [...jobAncestry(cur)].some((j) => JOBS[j]?.reqSuper));
  return superWay.get(cur);
}
export function rateIn(id, cur, tr = 0) {
  if (id === cur || (JOBS[cur] && jobAncestry(cur).has(id))) return 1;
  if (JOBS[cur] && tierOf(id) === 2 && wantsSupers(cur)) return 1;
  return masterRate(id, tr);
}
// その 職業の 先の 職業（その 職業を 極めて なる 職業）が あるか
const nextCache = new Map();
export function hasNextJob(id) {
  if (!nextCache.has(id)) nextCache.set(id, Object.keys(JOBS).some((j) => j !== id && jobAncestry(j).has(id)));
  return nextCache.get(id);
}
// 格ごとの 上限（1つの 値）
export function tierCapOf(k, tier) {
  return round6(capOf(k) * TIER_CAP[Math.max(0, Math.min(TIER_COUNT - 1, tier))]);
}
// 職業突破の 技の 強さ（倍率。突破1 → 1.1）
export function trialPower(tr = 0) {
  return 1 + TRIAL_POWER_UP * Math.max(0, tr || 0);
}
const pct = (v) => Math.round(v * 1000) / 10;
// 職業突破の 文（「突破2：技の強さ+20%・いつも効く率90%」。0 回は ''）
export function breakText(id, tr) {
  if (!(tr > 0)) return '';
  return `突破${tr}：技の強さ+${pct(trialPower(tr) - 1)}%・いつも効く率${pct(masterRate(id, tr))}%`;
}
// 率の 文（「基本職は30%」。先の 職業が ある 時は「基本職は30%。戦士の先の職業の時は100%」。name … 職業の 名前）
export function rateNote(id, tr = 0, name = null) {
  const r = masterRate(id, tr);
  const next = name && r < 1 && hasNextJob(id) ? `。${name}の先の職業の時は100%` : '';
  return `${TIER_NAMES[tierOf(id)]}は${pct(r)}%${next}`;
}

// 値の 名前・1だん・上限
export function bonusName(k) {
  return STAT_LABEL[k] || HIDDEN[k]?.name || k;
}
export function stepOf(k) {
  return HIDDEN[k]?.step ?? STAT_STEP;
}
export function capOf(k) {
  return HIDDEN[k]?.cap ?? STAT_CAP;
}
// 画面に 出す 数（+1% / +0.5% / +0.2%）
export function fmtBonus(k, v) {
  const p = Math.round(v * 1000) / 10;
  return `+${p}%`;
}
// {key: 値} を「力+1%・会心の出やすさ+0.5%」の 形に（ふつうの 強さ → 見えない 値 の じゅん。0 は 出さない）
export function fmtBonusList(o, sep = '・') {
  return [...GROW_STATS, ...HIDDEN_KEYS].filter((k) => (o?.[k] || 0) > 1e-9).map((k) => `${bonusName(k)}${fmtBonus(k, o[k])}`).join(sep);
}

// ───── のびる 物（職業ごと。3〜4つ）─────
// 目立つ 職業は 手で 決める（[得意な 強さ, 見えない 値, 得意な 強さ, 見えない 値] の じゅん。のこりは 自動）
export const GROWTH_HAND = {
  // 基本職
  warrior: ['str', 'crit', 'def', 'guard'],
  monk: ['agi', 'crit', 'str', 'speed'],
  priest: ['heal', 'spellHeal', 'mp', 'revive'],
  mage: ['mag', 'spellCrit', 'mp', 'spellMp'],
  performer: ['agi', 'skillHeal', 'mp', 'evade'],
  jester: ['agi', 'inflict', 'evade'],
  // 上級職
  battlemaster: ['str', 'crit', 'hp', 'skillMp'],
  paladin: ['def', 'ward', 'hp', 'guard'],
  magic_knight: ['str', 'weak', 'mag', 'skillMp'],
  pirate: ['str', 'crit', 'hp', 'inflict'],
  holyfist: ['str', 'skillHeal', 'heal', 'crit'],
  ninja: ['agi', 'evade', 'str', 'speed'],
  tamer: ['str', 'inflict', 'hp', 'crit'],
  sage: ['mag', 'spellMp', 'heal', 'mpRegen'],
  superstar: ['agi', 'skillHeal', 'heal', 'evade'],
  fortune: ['mag', 'inflict', 'mp', 'weak'],
  samurai: ['str', 'crit', 'agi', 'speed'],
  // 超級職（物さしの 4人 ほか）
  hero: ['str', 'crit', 'hp', 'ward'],
  high_priest: ['heal', 'spellHeal', 'mp', 'mpRegen'],
  daikenja: ['mag', 'spellMp', 'heal', 'weak'],
  god_hand: ['str', 'crit', 'agi', 'skillMp'],
  archmage: ['mag', 'spellCrit', 'mp', 'weak'],
  dragon_knight: ['str', 'crit', 'hp', 'guard'],
  guardian: ['def', 'guard', 'hp', 'ward'],
  summoner: ['mag', 'weak', 'heal', 'mpRegen'],
  magic_swordsman: ['str', 'weak', 'agi', 'crit'],
  monster_master: ['str', 'inflict', 'hp', 'ward'],
  star_diva: ['heal', 'skillHeal', 'agi', 'evade'],
  sword_master: ['str', 'crit', 'agi', 'evade'],
  shogun: ['str', 'crit', 'def', 'guard'],
};

// 職業の 型で 決める 見えない 値（得意な 強さ → [1つめ, 2つめ]）
const TYPE_HIDDEN = {
  str: ['crit', 'skillMp'],
  def: ['guard', 'ward'],
  agi: ['evade', 'speed'],
  mag: ['spellCrit', 'weak'],
  heal: ['spellHeal', 'mpRegen'],
  hp: ['guard', 'crit'],
  mp: ['spellMp', 'mpRegen'],
};
const TYPE_KEYS = ['str', 'def', 'agi', 'mag', 'heal'];

// 技の 中みを ならべる（いくつかの こうかの 技は parts も）
function effParts(e) {
  if (!e) return [];
  return [e, ...(e.parts || []).flatMap(effParts)];
}
// その 職業の 技の かたむき（状態異常・特技の 回復・生き返り・呪文の 数）
function skillShape(j) {
  const out = { n: 0, status: 0, skillHeal: 0, revive: 0, spells: 0, atkSpells: 0 };
  for (const [, id] of j.learn || []) {
    const a = ABILITIES[id];
    if (!a) continue;
    out.n++;
    const spell = a.kind === 'spell' || a.spellLike;
    if (spell) out.spells++;
    for (const e of effParts(a.effect)) {
      if (e.type === 'status' || e.status) out.status++;
      if ((e.type === 'heal' || e.type === 'regen') && !spell) out.skillHeal++;
      if (e.type === 'revive') out.revive++;
      if (e.type === 'magic' && spell) out.atkSpells++;
    }
  }
  return out;
}

// 得意な 強さ（1〜2つ）: perLv（前の ずっと残る ボーナス。職業ごとに 手で 決めた 得意な 物）の 大きい じゅん。ない 時は mods
function favStats(j) {
  const per = Object.entries(j.perLv || {}).filter(([k, v]) => GROW_STATS.includes(k) && v > 0).sort((a, b) => b[1] - a[1] || GROW_STATS.indexOf(a[0]) - GROW_STATS.indexOf(b[0]));
  if (per.length) {
    const out = [per[0][0]];
    if (per[1] && per[1][1] >= per[0][1] * 0.5) out.push(per[1][0]);
    return out;
  }
  const m = j.mods || {};
  const s = [...GROW_STATS].sort((a, b) => (m[b] || 0) - (m[a] || 0) || GROW_STATS.indexOf(a) - GROW_STATS.indexOf(b));
  return (m[s[1]] || 0) >= 1.15 ? s.slice(0, 2) : s.slice(0, 1);
}

// 自動で 決める（職業の 型 ＝ mods の いちばん 高い 強さ・技の かたむき）
export function autoGrowth(id) {
  const j = JOBS[id];
  if (!j) return [];
  const m = j.mods || {};
  const fav = favStats(j);
  const types = [...TYPE_KEYS].sort((a, b) => (m[b] || 0) - (m[a] || 0) || TYPE_KEYS.indexOf(a) - TYPE_KEYS.indexOf(b));
  const top = types[0], second = types[1];
  const h1 = TYPE_HIDDEN[top][0];
  // 2つめ: 2ばんめに 高い 強さが 近ければ その 型の 1つめ。そう で なければ 同じ 型の 2つめ
  let h2 = (m[second] || 0) >= (m[top] || 0) - 0.1 && (m[second] || 0) >= 1.1 ? TYPE_HIDDEN[second][0] : TYPE_HIDDEN[top][1];
  // 技の かたむきで かえる
  const sh = skillShape(j);
  if (sh.revive && top === 'heal') h2 = 'revive';
  else if (sh.status >= 3 || (sh.n && sh.status / sh.n >= 0.3)) h2 = 'inflict';
  else if (sh.skillHeal >= 3 || (sh.skillHeal >= 2 && top !== 'agi' && top !== 'str')) h2 = 'skillHeal';
  else if (top === 'mag' && sh.n && sh.spells / sh.n >= 0.6 && (m.mp || 0) >= 1.2) h2 = 'spellMp';
  if (h2 === h1) h2 = TYPE_HIDDEN[top][1] === h1 ? TYPE_HIDDEN[top][0] : TYPE_HIDDEN[top][1];
  const out = [fav[0], h1];
  if (fav[1]) out.push(fav[1]);
  out.push(h2);
  return [...new Set(out)];
}

const growCache = new Map();
// その 職業の のびる 物（3〜4つ。手で 決めた 物が あれば そちら）
export function growthOf(id) {
  if (growCache.has(id)) return growCache.get(id);
  const g = (GROWTH_HAND[id] || autoGrowth(id)).filter((k) => GROW_STATS.includes(k) || HIDDEN[k]);
  growCache.set(id, g);
  return g;
}

// ───── もらえる レベル ─────
const grantCache = new Map();
// その 職業の ボーナスの 表: [{ lv, keys: [のびる 物 ぜんぶ] }]（Lv2〜その 職業の 上限（jobTopCap）の、技を 覚えない レベル）
export function jobGrants(id) {
  if (grantCache.has(id)) return grantCache.get(id);
  const j = JOBS[id];
  const out = [];
  if (j) {
    const learnLv = new Set((j.learn || []).map(([l]) => l));
    const g = growthOf(id);
    // その 職業の いちばん 上の レベルまで（超級職から 上は 職業の試練で Lv25。ほかは Lv10）
    for (let lv = 2; lv <= jobTopCap(id); lv++) {
      if (learnLv.has(lv) || !g.length) continue;
      out.push({ lv, keys: g });
    }
  }
  grantCache.set(id, out);
  return out;
}
// その 職業レベルで もらう 物（技を 覚える レベルは null）
export function grantAt(id, lv) {
  return jobGrants(id).find((g) => g.lv === lv) || null;
}
// その 職業の Lv from より 上 〜 to までで もらう 物の 合計（{key: 値}。上限の 前）
export function grantSum(id, from, to) {
  const out = {};
  for (const g of jobGrants(id)) {
    if (g.lv <= from || g.lv > to) continue;
    for (const k of g.keys) out[k] = round6((out[k] || 0) + stepOf(k));
  }
  return out;
}
// マスターした 職業が どの 職業でも いつも くれる 分（その 職業の Lv lv までの 合計。上限の 前）
export function masterBonus(id, lv = JOB_MAX_LEVEL) {
  return grantSum(id, 1, Math.min(JOB_TOP_LEVEL, Math.max(JOB_MAX_LEVEL, Math.floor(lv))));
}

// 第133回 G2: マスターした 職業が ほかの 職業の 時に くれる 分（masterBonus × 率。格ごとの 上限の 前）
export function masterShare(id, lv = JOB_MAX_LEVEL, tr = 0) {
  const r = masterRate(id, tr);
  return Object.fromEntries(Object.entries(masterBonus(id, lv)).map(([k, v]) => [k, round6(v * r)]));
}

// ボーナスが 効くか（src … もらった 職業 / srcLv … その 職業の 今の レベル / cur … 今の 職業）
//   マスター（JOB_MAX_LEVEL いじょう）なら いつも。まだ なら その 職業に ついて いる 時 だけ
export function bonusActive(src, srcLv, cur) {
  if (!JOBS[src]) return false;
  return (srcLv || 1) >= JOB_MAX_LEVEL || src === cur;
}

const zero = () => ({});
// 今 効いて いる ボーナス（char … { job, jobs }。cur … 今の 職業 ＝ ちがう 職業の プレビューにも 使う）
//   { total: {key: 値（全体の 上限まで）}, raw: {key: 全体の 上限の 前（格ごとの 上限は かけた 後）},
//     own: {key: 今の 職業と 道の 職業（そこに なるまでに 極めた 職業）の 分（100%）}, tiers: [格ごと { sum: {key: 率を かけた 合計}, cap: {key: 格の 上限}, used: {key: 上限まで}, jobs: [職業] }] }
//   第133回 G2: ほかの 職業（マスターした 物）は 率（rateIn）を かけて、格ごとに 上限（tierCapOf）
const bonusCache = new Map();
export function jobBonus(char, cur = char?.job) {
  const jobs = char?.jobs || {};
  const tiers = () => Array.from({ length: TIER_COUNT }, () => ({ sum: {}, cap: {}, used: {}, jobs: [] }));
  if (!JOBS[cur]) return { total: zero(), raw: zero(), own: zero(), tiers: tiers() };
  let sig = cur;
  for (const [jid, info] of Object.entries(jobs)) if ((info?.lv || 1) > 1) sig += `|${jid}:${info.lv}:${info.tr || 0}`;
  const hit = bonusCache.get(sig);
  if (hit) return hit;
  const own = {}, tb = tiers();
  for (const [jid, info] of Object.entries(jobs)) {
    const lv = Math.min(JOB_TOP_LEVEL, Math.floor(info?.lv || 1));
    if (lv < 2 || !bonusActive(jid, lv, cur)) continue;
    // 今の 職業と、そこに なるまでに 極めた 職業（道の 職業）は own（100%・格の 上限の 外）
    const mine = jid === cur || jobAncestry(cur).has(jid);
    const rate = rateIn(jid, cur, breakCount(jid, info));
    const dst = mine ? own : tb[tierOf(jid)].sum;
    if (!mine) tb[tierOf(jid)].jobs.push(jid);
    for (const g of jobGrants(jid)) {
      if (g.lv > lv) break;
      for (const k of g.keys) dst[k] = (dst[k] || 0) + stepOf(k) * rate;
    }
  }
  const raw = {};
  for (const k of Object.keys(own)) raw[k] = own[k] = round6(own[k]);
  tb.forEach((t, tier) => {
    for (const k of Object.keys(t.sum)) {
      t.sum[k] = round6(t.sum[k]);
      t.cap[k] = tierCapOf(k, tier);
      t.used[k] = Math.min(t.sum[k], t.cap[k]);
      raw[k] = round6((raw[k] || 0) + t.used[k]);
    }
  });
  const total = {};
  for (const k of Object.keys(raw)) total[k] = Math.min(capOf(k), raw[k]);
  const out = { total, raw, own, tiers: tb };
  if (bonusCache.size > 4000) bonusCache.clear();
  bonusCache.set(sig, out);
  return out;
}
const round6 = (v) => Math.round(v * 1e6) / 1e6;

// 見えない 値だけ（戦いの jb。0 の 物も 入れる）
export function hiddenBonus(char, cur = char?.job) {
  const t = jobBonus(char, cur).total;
  const out = {};
  for (const k of HIDDEN_KEYS) out[k] = t[k] || 0;
  return out;
}

// 次の 職業Lv で ふえる 物（{ lv, keys, steps: {key: 1だん}, capped: [上限の key], master } / 技を 覚える 時は { lv, skill: true, master } / 上限の 時は null）
//   master … その レベルで マスター（JOB_MAX_LEVEL）に なる
export function nextGrant(char, id = char?.job, topLv = JOB_TOP_LEVEL) {
  const lv = Math.max(1, Math.floor(char?.jobs?.[id]?.lv || 1));
  const nl = lv + 1;
  if (!JOBS[id] || nl > topLv) return null;
  const master = nl === JOB_MAX_LEVEL;
  const g = grantAt(id, nl);
  if (!g) return { lv: nl, skill: true, master };
  const t = jobBonus(char, id).raw;
  return { ...g, steps: Object.fromEntries(g.keys.map((k) => [k, stepOf(k)])), capped: g.keys.filter((k) => (t[k] || 0) >= capOf(k) - 1e-9), master };
}
