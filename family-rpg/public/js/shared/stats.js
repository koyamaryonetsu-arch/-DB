// キャラクターの つよさ計算・レベルアップ・転職
import { gearFxStats } from './data/gear-fx.js';
import { clearTrapPoison } from './trap-poison.js';
import { fightLevel, uncapped, capOf } from './level-cap.js'; // 家族と 一緒の 時の レベルの 上限
import { worn } from './worn.js'; // 家族ダンジョンの「職業と装備」（その 冒険の 間だけ 重ねる）
import { noteGot } from './got-order.js'; // 第144回: 本当の 入手順
import { JOBS, ALL_JOBS, JOB_MAX_LEVEL, JOB_EASY_RATE, jobBattlesForLevel, jobBases, jobAncestry, jobReqSets, jobBodyOk, superMasteredCount } from './data/jobs.js';
import { ITEMS, SLOTS, baseItemId } from './data/items.js';
import { ABILITIES, isAttackSpell, isSwordSkill } from './data/abilities.js';
import { MONSTERS } from './data/monsters.js';
import { MONSTER_FRIENDS, monsterNatural, gearOf, monsterLevelCap } from './data/companions.js';
import { ougiLearn } from './data/abilities-ougi.js';
// 第43回 A: 魔物の 育ち・ランクの 強さ（data/companions.js の rankIdx）
import { rankIdx } from './data/companions.js';
// 第44回（ポケモン P1）: レベルで 進化
import { levelEvolveTo } from './data/companions.js';
// 第53回 D: 色ちがいの 仲間（char.color。data/variants.js・data/breed-mix.js）
import { VARIANT_KINDS, kindOk, colorResist } from './data/variants.js';
import { COLOR_STAT_RATE } from './data/breed-mix.js';
import { HIRAMEKI, hiraRatio } from './data/hirameki.js';
import { cleanLook } from './data/looks.js';
import { SKILL_UPS } from './data/skill-ups.js';
import { jobLabel } from './job-label.js';
// 第50回 N3: 大事な物の すぐ使う ボタン（はじめて 手に 入れた ときに 自動で えらぶ）
import { autoQuick } from './data/quick-item.js';
// 第50回 D4: 上の 職業の 技ほど 消費MPが へる（skill-tier.js）
import { tierMp } from './skill-tier.js';
// 第38回 B: 超級職からの 職業レベルの 上限（職業の試練）と Lv11〜 の 強さ
import { jobLevelCap } from './data/job-trials.js';
// 第110回 P班: 職業レベルの ボーナス（技を 覚えない レベルアップで のびる 物に +1%。第112回: マスター前は その 職業の 時だけ・マスター後は いつでも。job-bonus.js）
import { jobBonus, hiddenBonus, GROW_STATS, trialPower, breakCount } from './job-bonus.js';
// 第51回 F: 幻の職業の やりこみの 条件（data/phantom.js）
import { phantomCondsMet } from './data/phantom.js';
// 第133回 G1: Lv100 から 上は もらう 経験値が へる（gainExp で かける）
import { expGain } from './data/exp-slow.js';
// 第114回 A1班: お気に入りの 職業ごとの セット（転職で 切りかえ・上の 技で 入れかえ）
import { favSwitchJob, favLearned, favRecommend, favStatMod } from './favorites.js';
import { skillStdPower } from './skill-sort.js';

// 長い 物語に なるので レベルは 180まで（第40回で 99 → 150・第111回 L班で 150 → 180。レベルで ふえる つよさは ひかえめ）
//   魔物の 仲間の 上限（data/companions.js の monsterLevelCap の max）も この 数に 合わせる
export const MAX_LEVEL = 180;
export const STAT_KEYS = ['hp', 'mp', 'str', 'def', 'agi', 'mag', 'heal'];
export const STAT_NAMES = {
  hp: '最大HP', mp: '最大MP', str: '力', def: '身の守り', agi: '素早さ',
  mag: '攻撃魔力', heal: '回復魔力', atk: '攻撃力', dfn: '守備力',
};

// レベルに必要な 累計けいけんち（EXP_RATE: レベル上げの むずかしさ。2.25 = はじめの 版の 2.25倍 ひつよう）
export const EXP_RATE = 2.25;
// レベル99より 上は、1つ 上がるのに いる 経験値が 2.5倍（第50回。家族が 決めた。99までは 前の まま）
export const HIGH_LEVEL = 99;
export const HIGH_EXP_MULT = 2.5;
const baseExp = (lv) => (lv <= 1 ? 0 : Math.round((6 * Math.pow(lv - 1, 2.5) + 6 * (lv - 1)) * EXP_RATE));
export function expForLevel(lv) {
  if (lv <= HIGH_LEVEL) return baseExp(lv);
  const b = baseExp(HIGH_LEVEL);
  return b + Math.round((baseExp(lv) - b) * HIGH_EXP_MULT);
}

// レベルごとの 基本ステータス（職業の倍率を かける前）
// レベルで ふえる ぶんは ひかえめ。職業の 得意な つよさは computeStats で レベルと いっしょに のびる（職業レベルは 少しの 補正）
export function baseStats(level) {
  const L = level - 1;
  return {
    hp: 26 + 3.6 * L + 0.015 * L * L,
    mp: 12 + 1.5 * L,
    str: 13 + 1.0 * L,
    def: 8 + 0.7 * L,
    agi: 13 + 0.9 * L,
    mag: 13 + 1.0 * L,
    heal: 13 + 1.0 * L,
  };
}

// 得意な つよさ（職業の 倍率が 1いじょうの もの）の のび。メインは キャラの レベル、職業レベルは 少しの 補正（2026年10月 第23回）
// キャラの レベル 1つで ふえる わりあい。Lv21 で 上げ止まり（1.3倍）。そのあとは 基本の つよさと 装備で のびる
export const LEVEL_AFFINITY = 0.015;
export const LEVEL_AFFINITY_MAX = 0.3;
// 第110回 P班: 前の「職業レベル 1つで 得意な 強さ +2%（JOB_BOOST）」「全部の 職業の ずっと残る ボーナス（perLv × PER_LV_MULT）」
//   「職業の試練の Lv11〜 の 足し算（jobUpStats）」は やめた。かわりに job-bonus.js の 職業レベルの ボーナス
//   （技を 覚えない レベルアップで のびる 物に +1%。Lv2〜5 の 分は 同じ ランクの 職業・Lv6〜 の 分は 系統の 職業の 時に 効く）
// 職業レベル 1つで ふえる、その 職業の 技の 威力
export const JOB_POWER = 0.04;

// その 技の 職業の レベルで 上がる 威力（マスターで +36%）
// 上位の 技（data/skill-ups.js。超かめはめ波 など）は、もとの 技の 職業レベルの 威力も うけつぐ（大きい ほう）
// 第133回 G2: 職業突破（試練を こえた 数）で その 職業の 技の 強さが 突破1 +10%・突破2 +20%・突破3 +30%（かけ算。どの 職業で 使っても）
export function jobPower(char, abilityId, depth = 0) {
  const a = ABILITIES[abilityId];
  // 第38回 B: Lv11〜（職業の試練）では 職業レベルの 威力は ふえない（Lv10 で 止まる）
  const own = !a?.job || !JOBS[a.job] || !char?.jobs ? 1
    : (1 + JOB_POWER * (Math.min(JOB_MAX_LEVEL, jobLevel(char, a.job)) - 1)) * trialPower(breakCount(a.job, char.jobs[a.job]));
  const base = SKILL_UPS[abilityId];
  return base && depth < 8 ? Math.max(own, jobPower(char, base, depth + 1)) : own;
}

export function jobLevel(char, jobId = char.job) {
  return char.jobs?.[jobId]?.lv || 1;
}

// そうびの ボーナス合計
function equipBonus(char) {
  const out = { atk: 0, dfn: 0, hp: 0, mp: 0, str: 0, def: 0, agi: 0, mag: 0, heal: 0 };
  const resist = {};
  let weaponCat = 'none';
  let onHit = null;
  let crit = 0, mpRegen = 0;
  for (const slot of SLOTS) {
    const id = char.equip?.[slot];
    if (!id) continue;
    const it = ITEMS[id];
    if (!it) continue;
    if (slot === 'weapon') {
      out.atk += it.atk || 0;
      weaponCat = it.cat;
      onHit = it.onHit || null;
    } else {
      out.dfn += it.def || 0;
    }
    if (it.bonus) for (const [k, v] of Object.entries(it.bonus)) out[k] = (out[k] || 0) + v;
    if (it.resist) for (const [k, v] of Object.entries(it.resist)) resist[k] = (resist[k] ?? 1) * v;
    // 第31回: 会心の 出やすさ・行動ごとの MP回復（レア装備。shared/battle.js）
    if (it.crit) crit += it.crit;
    if (it.mpRegen) mpRegen += it.mpRegen;
  }
  // 第65回: れん金で つけた 装備の 効果（攻撃力・守備力・HP・素早さ・会心・属性や 状態に 強い。data/gear-fx.js）
  const gx = gearFxStats(char);
  for (const [k, v] of Object.entries(gx.add)) if (v) out[k] = (out[k] || 0) + v;
  for (const [k, v] of Object.entries(gx.resist)) resist[k] = (resist[k] ?? 1) * v;
  crit += gx.crit;
  return { out, resist, weaponCat, onHit, crit, mpRegen };
}

// キャラクターの いまの つよさ
export function computeStats(char) {
  if (char.species) return monsterCompanionStats(char);
  char = worn(char);
  const job = JOBS[char.job];
  const lv = fightLevel(char); // 家族と 一緒の 時は リーダーの レベルの 1.2倍まで（level-cap.js）
  const b = baseStats(lv);
  // 得意な 強さ（職業の 倍率が 1いじょう）は キャラの レベルで のびる（Lv21 で 1.3倍）
  const aff = Math.min(LEVEL_AFFINITY_MAX, LEVEL_AFFINITY * (lv - 1));
  // 第110回 P班: 職業レベルの ボーナス（job-bonus.js。今の 職業で 効く 分。上限まで）。キャラの レベルの のびに 足す
  const jb = jobBonus(char).total;
  const s = {};
  for (const k of STAT_KEYS) {
    const m = job.mods[k];
    s[k] = b[k] * m * (1 + (m >= 1 ? aff : 0) + (jb[k] || 0));
  }
  // たねで ふえた ぶん
  for (const [k, v] of Object.entries(char.seeds || {})) s[k] = (s[k] || 0) + v;
  const eq = equipBonus(char);
  for (const k of STAT_KEYS) s[k] += eq.out[k] || 0;
  const r = {};
  for (const k of STAT_KEYS) r[k] = Math.max(k === 'hp' || k === 'agi' ? 1 : 0, Math.round(s[k]));
  r.maxHp = r.hp;
  r.maxMp = r.mp;
  r.atk = r.str + eq.out.atk;
  r.dfn = r.def + eq.out.dfn;
  r.weaponCat = eq.weaponCat;
  r.resist = eq.resist;
  // 職業の たいせい（ゴム人間・ニカは 雷が 効かない）
  for (const [k, v] of Object.entries(JOBS[char.job]?.passive?.resist || {})) r.resist[k] = (r.resist[k] ?? 1) * v;
  r.onHit = eq.onHit;
  r.crit = eq.crit;
  r.mpRegen = eq.mpRegen;
  // 第110回 P班: 見えない 値（会心・呪文の 会心・状態異常・回復量・消費MP・かわす・受ける ダメージ・ゲージ・MP回復・生き返り・弱点。
  //   戦いでは battle.js の allyFromCharacter の jb）
  r.jb = hiddenBonus(char);
  return r;
}

// 第43回 A: 魔物の 育ち（人の「レベルで 得意な 強さが のびる」＋「職業の ボーナス」の かわり。魔物は 転職しないので レベルだけで のびる）
//   レベル 1つで MON_GROW ずつ。Lv51 で 1＋MON_GROW_MAX（1.6倍）で 上げ止まり
export const MON_GROW = 0.012;
export const MON_GROW_MAX = 0.6;
// ランクの 強さ（F〜★。めずらしい 魔物ほど 少し 強い。ランクは data/monster-ranks.js の「めずらしさ」）
export const RANK_MULT = [1.00, 1.02, 1.04, 1.06, 1.08, 1.10, 1.12, 1.15, 1.15];
// その 魔物の 育ちの 倍率（レベル × ランク）
export function monsterGrowMult(char) {
  const L = Math.max(1, fightLevel(char) || 1);
  const r = RANK_MULT[rankIdx(char.species, MONSTERS)] ?? 1;
  return (1 + Math.min(MON_GROW_MAX, MON_GROW * (L - 1))) * r;
}

// なかまの モンスターの つよさ（しゅぞくの のびかた × レベル × 育ち ＋ からだの つよさ）
function monsterCompanionStats(char) {
  const f = MONSTER_FRIENDS[char.species] || {};
  const g = f.growth || {};
  const lv = fightLevel(char);
  const b = baseStats(lv);
  const s = {};
  // はいごうの「＋」と おやから うけついだ つよさ
  const plus = 1 + Math.min(99, char.plus || 0) * 0.01;
  // 第43回 A: 育ち（レベル × ランク）
  const grow = monsterGrowMult(char);
  // 第53回 D: 色ちがいの 仲間は 色ちがいの 倍率の 半分だけ 強い（1.3 → 1.15）
  const vk = kindOk(char.color) ? VARIANT_KINDS[char.color].k : {};
  const ck = (k) => 1 + ((vk[k] ?? 1) - 1) * COLOR_STAT_RATE;
  for (const k of STAT_KEYS) s[k] = b[k] * (g[k] ?? 1) * plus * grow * ck(k) + (char.bonus?.[k] || 0);
  for (const [k, v] of Object.entries(char.seeds || {})) s[k] = (s[k] || 0) + v;
  const eq = equipBonus(char);
  for (const k of STAT_KEYS) s[k] += eq.out[k] || 0;
  const r = {};
  for (const k of STAT_KEYS) r[k] = Math.max(k === 'hp' || k === 'agi' ? 1 : 0, Math.round(s[k]));
  // からだの つよさにも 同じ 育ちを かける（第43回 A）
  const nat = monsterNatural(lv, grow);
  r.mag += Math.round(nat.mag * (g.mag ?? 1));
  r.heal += Math.round(nat.heal * (g.heal ?? 1));
  r.maxHp = r.hp;
  r.maxMp = r.mp;
  // からだの つよさ ＋ 装備（武器の 攻撃力・よろい・たて・かぶとの 守備力）
  r.atk = Math.round(r.str + nat.atk + eq.out.atk);
  r.dfn = Math.round(r.def + nat.dfn + eq.out.dfn);
  // 武器を もっていれば その 種類（剣の 技などが つかえる）。もっていなければ 'none'（こぶしの 技は つかえる）
  r.weaponCat = eq.weaponCat;
  // しゅぞくの たいせい（つよすぎない ように ぞくせいは 0.3まで）
  // 第53回 D: 色ちがいの 仲間は 色ちがいの 属性（レッド … 火に 強く 氷に 弱い など）
  const base = colorResist(f.resist || MONSTERS[char.species]?.resist, char.color);
  const res = {};
  for (const [k, v] of Object.entries(base)) res[k] = ['fire', 'ice', 'water', 'wind', 'blast', 'bolt', 'light', 'dark', 'void'].includes(k) ? Math.max(0.3, v) : v;
  for (const [k, v] of Object.entries(eq.resist)) res[k] = (res[k] ?? 1) * v;
  r.resist = res;
  // 毒のナイフ など（武器の おまけ）
  r.onHit = eq.onHit;
  // 第45回: しゅぞくの 会心の 出やすさ（ひとくい箱。data/companions-dqm.js の crit）
  r.crit = eq.crit + (f.crit || 0);
  r.mpRegen = eq.mpRegen;
  return r;
}

// 第137回 T: 配合の さがし表の ための 近道（shared/breed-calc.js の breedTrend）。装備・種・色の ない 魔物の「強さの めやす」だけを、
//   入れ物を 作らずに 計算する。powerScore(computeStats({ species, level, plus, bonus })) と まったく 同じ 数
//   （式は 上の monsterCompanionStats と かならず そろえる。test/roster-100-r137.test.js が くらべて いる）
const growMemo = new Map(); // しゅぞく → { g: のびかた, r: ランクの 強さ }
const baseMemo = new Map(); // レベル → baseStats
export function monsterPower(species, level, plusN, bonus) {
  let f = growMemo.get(species);
  if (!f) growMemo.set(species, (f = { g: MONSTER_FRIENDS[species]?.growth || {}, r: RANK_MULT[rankIdx(species, MONSTERS)] ?? 1 }));
  let b = baseMemo.get(level);
  if (!b) baseMemo.set(level, (b = baseStats(level)));
  const { g } = f, plus = 1 + Math.min(99, plusN || 0) * 0.01;
  const grow = (1 + Math.min(MON_GROW_MAX, MON_GROW * (Math.max(1, level || 1) - 1))) * f.r;
  const at = (k, lo) => Math.max(lo, Math.round(b[k] * (g[k] ?? 1) * plus * grow + (bonus?.[k] || 0)));
  const nat = monsterNatural(level, grow);
  const hp = at('hp', 1), mp = at('mp', 0), str = at('str', 0), def = at('def', 0), agi = at('agi', 1);
  const mag = at('mag', 0) + Math.round(nat.mag * (g.mag ?? 1)), heal = at('heal', 0) + Math.round(nat.heal * (g.heal ?? 1));
  return hp / 3 + mp / 6 + str + def + agi + mag + heal;
}

// なかまの モンスターが おぼえている わざ
export function monsterAbilities(char) {
  const f = MONSTER_FRIENDS[char.species];
  const out = f ? f.learn.filter(([l, id]) => l <= char.level && ABILITIES[id]).map(([, id]) => id) : [];
  // はいごうで おやから うけついだ わざ
  for (const id of char.inherit || []) if (ABILITIES[id] && !out.includes(id)) out.push(id);
  // 第43回 B: 系統の 奥義（Lv30・45・60。data/abilities-ougi.js）
  for (const [l, id] of ougiLearn(MONSTERS[char.species]?.race)) if (l <= char.level && ABILITIES[id] && !out.includes(id)) out.push(id);
  return out;
}

// 職業ごとに おぼえている 技
export function jobAbilities(char, jobId) {
  const lv = jobLevel(char, jobId);
  return JOBS[jobId].learn.filter(([l]) => l <= lv).map(([, id]) => id);
}

// おぼえている 技 すべて（職業で 覚えた 技 ＋ ひらめいた 技）
export function learnedAbilities(char) {
  if (char.species) return monsterAbilities(char);
  const set = new Set();
  for (const jid of ALL_JOBS) {
    if (!char.jobs?.[jid]) continue;
    for (const id of jobAbilities(char, jid)) set.add(id);
  }
  for (const id of Array.isArray(char.hirameki) ? char.hirameki : []) if (ABILITIES[id]) set.add(id);
  return [...set];
}

// むかしの きまり（もとの 技を 両方 覚えたら 掛け合わせ技を 覚える）で 覚えていた 掛け合わせ技。
// セーブの ひきつぎで、今までの キャラの 技を なくさない ために 使う
export function comboUnlocked(char, id, learnedSet) {
  const a = ABILITIES[id];
  if (!a || a.kind !== 'combo') return false;
  const known = learnedSet || new Set(learnedAbilities(char));
  if (!a.requires.every((r) => known.has(r))) return false;
  if (a.reqJobLv) {
    for (const [jid, lv] of Object.entries(a.reqJobLv)) if (jobLevel(char, jid) < lv) return false;
  }
  return true;
}

export function oldComboUnlocks(char) {
  if (!char || char.species) return [];
  const set = new Set(learnedAbilities(char));
  return Object.keys(ABILITIES).filter((id) => ABILITIES[id].kind === 'combo' && comboUnlocked(char, id, set));
}

// その 技を 今 ひらめける 職業か（char: { job, jobs }）
//   掛け合わせ技 … もとの 職業を 合わせ持つ 上級職から（＋職業レベルの じょうけん）
//   職業の ひらめき技 … その 職業か、その 職業から 進んだ 職業
export function hiraAllowed(char, id) {
  const a = ABILITIES[id];
  if (!a || !HIRAMEKI[id] || !char?.job || !JOBS[char.job]) return false;
  if (a.kind === 'combo') {
    if (!comboAllowed(char, id)) return false;
    for (const [jid, lv] of Object.entries(a.reqJobLv || {})) if (jobLevel(char, jid) < lv) return false;
    return true;
  }
  return a.job ? jobAncestry(char.job).has(a.job) : true;
}

// ───── 今の パーティーに 関係する ひらめき技 ─────
// ひらめき技の 一覧（メニューの「ひらめき」・ひらめきの賢者）には、まだ ひらめいていない 技は
// 今の パーティーの 職業に 関係する ものだけ 出す（ぜんぶ 出すと 多すぎて わからなく なる）。ひらめいた 技は いつも 出す。
// パーティーの 職業（partyJobSet）… いっしょに 戦う 人（自分・家族・仲間。馬車の 仲間は 入れない）の
//   今の 職業と、そこに いたるまでの 職業（jobAncestry）と、マスターした 職業
// 関係する（hiraRelated）… その 技を ひらめく 職業（job）か、元に なる 技（from）の 職業が パーティーの 職業に ある
// chars: [{ job, jobs?, mjobs? }]（mjobs … マスターした 職業の id の ならび。jobs が とどかない 家族の キャラ）
export function partyJobSet(chars) {
  const set = new Set();
  for (const c of chars || []) {
    if (!c || c.species || !JOBS[c.job]) continue;
    for (const j of jobAncestry(c.job)) set.add(j);
    for (const j of Object.keys(c.jobs || {})) if (JOBS[j] && jobLevel(c, j) >= JOB_MAX_LEVEL) set.add(j);
    for (const j of c.mjobs || []) if (JOBS[j]) set.add(j);
  }
  return set;
}

// マスターした 職業の id（家族の キャラの ぶんを パーティーの みんなへ おくる。world/party.js）
export function masteredJobs(char) {
  return Object.keys(char?.jobs || {}).filter((j) => JOBS[j] && jobLevel(char, j) >= JOB_MAX_LEVEL);
}

export function hiraRelated(id, jobSet) {
  const a = ABILITIES[id], h = HIRAMEKI[id];
  if (!a || !h) return false;
  if (a.job && jobSet.has(a.job)) return true;
  return Object.keys(h.from).some((k) => jobSet.has(ABILITIES[k]?.job));
}

// その 人の ひらめきの 一覧に 出す 技（ひらめいた 技 ＋ パーティーに 関係する 技）。ならびは HIRAMEKI の じゅん
export function hiraVisible(char, jobSet) {
  const known = new Set(learnedAbilities(char));
  return Object.keys(HIRAMEKI).filter((id) => ABILITIES[id] && (known.has(id) || hiraRelated(id, jobSet)));
}

// 第32回: メニューの「ひらめき」の 一覧は、その 人が 今 ついている 職業の ひらめき技だけ（ひらめいた 技も、ほかの 職業の ものは 出さない）
//   職業の ひらめき技 … 技の 職業（a.job）が 今の 職業 / 掛け合わせ技 … 今の 職業で ひらめける もの（comboAllowed）
//   魔物の 仲間・職業の ない 人は なし。ならびは HIRAMEKI の じゅん
export function hiraOfJob(char) {
  if (!char || char.species || !JOBS[char.job]) return [];
  return Object.keys(HIRAMEKI).filter((id) => {
    const a = ABILITIES[id];
    if (!a) return false;
    return a.kind === 'combo' ? comboAllowed(char, id) : a.job === char.job;
  });
}

// ひらめきの すすみぐあい（0〜1。1 で ひらめける）
export function hiraProgress(char, id) {
  const h = HIRAMEKI[id];
  return h ? Math.min(1, hiraRatio(char?.skillUse, h.from)) : 0;
}

// 掛け合わせ技の もとになる 職業
export function comboJobs(id) {
  const a = ABILITIES[id];
  if (!a?.requires) return [];
  return [...new Set(a.requires.map((r) => ABILITIES[r]?.job).filter(Boolean))];
}

// 掛け合わせ技の もとになる 基本職（例: 魔法剣 → 戦士・魔法使い）
export function comboBaseJobs(id) {
  const out = [];
  for (const j of comboJobs(id)) for (const b of jobBases(j)) if (!out.includes(b)) out.push(b);
  return out;
}

// 掛け合わせ技は、もとに なった 職業を ぜんぶ あわせもつ 上級職いじょうで ないと つかえない
// （例: 魔法剣は 魔法戦士・竜の騎士…、メドロは 賢者・魔法戦士・忍者・占い師…）
export function comboAllowed(char, id) {
  const a = ABILITIES[id];
  if (!a || a.kind !== 'combo') return true;
  const j = JOBS[char.job];
  if (!j || !j.tier) return false;
  const have = jobBases(char.job);
  return comboBaseJobs(id).every((b) => have.includes(b));
}

// その 掛け合わせ技が つかえる 上級職の なまえ
// who: 見ている キャラ（職業の 名前を その 人 むけに。job-label.js）
export function comboJobNames(id, who = null) {
  const need = comboBaseJobs(id);
  return ALL_JOBS.filter((j) => JOBS[j].tier === 1 && need.every((b) => jobBases(j).includes(b))).map((j) => jobLabel(j, who));
}

// ぶきの じょうけん
export function weaponOk(ability, weaponCat) {
  if (!ability.weapon) return true;
  if (ability.weapon === 'blade') return ['sword', 'dagger', 'axe'].includes(weaponCat);
  if (ability.weapon === 'fist') return weaponCat === 'claw' || weaponCat === 'none';
  return ability.weapon === weaponCat;
}

// たたかいで 今の 職業・ぶきの まま つかえる 技か（MP・ふういん など その ときの ぐあいは みない）
//   フィールドだけの 呪文・きずな技・かくれた 技・今の 職業で だせない 掛け合わせ技・ぶきが あわない 技は つかえない。
//   たたかいの コマンドには つかえる 技だけ 出す（client/battle.js）。サーバーの たしかめ（battle.js の validate）も おなじ
export function battleAbilityOk(char, id, weaponCat) {
  const a = ABILITIES[id];
  if (!a || a.fieldOnly || a.hidden || a.kind === 'bond') return false;
  if (a.kind === 'combo' && !comboAllowed(char || {}, id)) return false;
  return weaponOk(a, weaponCat);
}

// 第118回 R1（K5）: 転職の ペナルティは なくした。覚えた 技は どの 職業でも 同じ 威力・同じ MP（DQ6・7 と 同じ）。
//   のこる のは 職業レベルの 威力（jobPower）・技の ランクの MP（tierMp）・職業レベルの ボーナスの MP へり（jobBonus）だけ

export function mpCost(char, abilityId) {
  const a = ABILITIES[abilityId];
  if (!a) return 0;
  // 第110回 P班: 職業レベルの ボーナスの 消費MPへり（呪文 … spellMp・特技 … skillMp。job-bonus.js）
  const cut = char?.jobs && JOBS[char.job] ? jobBonus(char).total[a.kind === 'spell' || a.spellLike ? 'spellMp' : 'skillMp'] || 0 : 0;
  return Math.max(0, Math.ceil(tierMp(char, abilityId) * (1 - cut) - 1e-9));
}

// 魔法剣の くみあわせ（こうげき呪文 × 剣技）
export function mahoukenOptions(char, learned = learnedAbilities(char)) {
  if (!learned.includes('mahouken')) return [];
  // 1体を ねらう こうげき呪文 × 戦士の けんわざ
  const spells = learned.filter((id) => isAttackSpell(id) && ABILITIES[id].target === 'enemy');
  const skills = learned.filter((id) => isSwordSkill(id) && ABILITIES[id].job === 'warrior' && ABILITIES[id].target === 'enemy');
  const out = [];
  for (const sp of spells) {
    for (const sk of skills) {
      out.push({
        spell: sp, skill: sk,
        name: ABILITIES[sp].name + ABILITIES[sk].name,
        mp: mpCost(char, sp) + mpCost(char, sk),
      });
    }
  }
  return out;
}

// そうびできるか
export function canEquip(jobId, itemId) {
  // きたえた 装備（+1〜+3）は もとの 装備と おなじ 職業が 装備できる
  const it = ITEMS[baseItemId(itemId)];
  const job = JOBS[jobId];
  if (!it || !job) return false;
  switch (it.type) {
    // 第53回: 第6章クリアの 幻の職業むけの 武器（phantomOk）は、幻の職業（tier 4）なら しゅるいに かかわらず 装備できる
    case 'weapon': return job.weapons.includes(it.cat) || (!!it.phantomOk && (job.tier || 0) >= 4);
    case 'armor': return job.armor.includes(it.armorType);
    case 'shield': return !!job.shield;
    case 'head': return !it.helm || !!job.helm;
    // 第44回: かわらずのいし（魔物だけ。monsterOnly）
    case 'acc': return !it.monsterOnly;
    default: return false;
  }
}

// モンスターの なかまが 装備できる 物（しゅぞくの けいの きまり ＋ しゅぞくごとの うわがき。companions.js の RACE_GEAR）
//   { weapons: [武器の 種類], armor: [よろいの 種類], shield: true/false, head: false/'hat'/'helm' }
export function monsterGear(species) {
  return gearOf(species, MONSTERS[species]?.race);
}

// その まものが そうびできるか（アクセサリーは だれでも）
export function canEquipMonster(species, itemId) {
  // きたえた 装備（+1〜+3）は もとの 装備で きめる（canEquip と おなじ）
  const it = ITEMS[baseItemId(itemId)];
  if (!it) return false;
  if (it.type === 'acc') return true;
  const g = monsterGear(species);
  switch (it.type) {
    case 'weapon': return g.weapons.includes(it.cat);
    case 'armor': return g.armor.includes(it.armorType);
    case 'shield': return !!g.shield;
    // ぼうし（helm でない 物）は 'hat' でも 'helm' でも。かぶとは 'helm' だけ
    case 'head': return g.head === 'helm' || (g.head === 'hat' && !it.helm);
    default: return false;
  }
}

// その まものが つかえる 装備の 部位（そうびできない 部位は メニューに 出さない）
export function monsterSlots(species) {
  const g = monsterGear(species);
  const ok = { weapon: g.weapons.length > 0, armor: g.armor.length > 0, shield: !!g.shield, head: !!g.head, acc: true };
  return SLOTS.filter((s) => ok[s]);
}

// その キャラクターが そうびできるか（モンスターの なかまは しゅぞくで きまる）
export function canEquipChar(char, itemId) {
  if (char.species) return canEquipMonster(char.species, itemId);
  return canEquip(char.job, itemId);
}

// 職業に あわせた はじめの そうび
export const STARTER_EQUIP = {
  warrior: { weapon: 'wood_sword', armor: 'cloth', shield: null, head: null, acc: null },
  monk: { weapon: null, armor: 'cloth', shield: null, head: null, acc: null },
  priest: { weapon: 'oak_staff', armor: 'cloth', shield: null, head: null, acc: null },
  mage: { weapon: 'oak_staff', armor: 'cloth', shield: null, head: null, acc: null },
  performer: { weapon: 'feather_fan', armor: 'cloth', shield: null, head: null, acc: null },
  jester: { weapon: 'harisen', armor: 'cloth', shield: null, head: null, acc: null },
  salaryman: { weapon: 'ballpen', armor: 'cloth', shield: 'briefcase', head: null, acc: null },
  idol: { weapon: 'feather_fan', armor: 'cloth', shield: null, head: null, acc: null },
  railman: { weapon: 'signal_flag', armor: 'cloth', shield: null, head: null, acc: null },
  ballplayer: { weapon: 'wood_bat', armor: 'cloth', shield: null, head: null, acc: null },
  schoolkid: { weapon: 'wood_sword', armor: 'cloth', shield: null, head: null, acc: null },
  civil_local: { weapon: 'ballpen', armor: 'cloth', shield: null, head: null, acc: null },
  cook: { weapon: 'kitchen_knife', armor: 'cloth', shield: null, head: null, acc: null },
  parttimer: { weapon: 'mop', armor: 'cloth', shield: null, head: null, acc: null },
  neet: { weapon: 'pillow', armor: 'cloth', shield: null, head: null, acc: null },
  saiyan: { weapon: null, armor: 'battle_suit', shield: null, head: null, acc: null },
  youtuber: { weapon: 'selfie_stick', armor: 'cloth', shield: null, head: null, acc: null },
  gamer: { weapon: 'game_controller', armor: 'cloth', shield: null, head: null, acc: null },
  okan: { weapon: 'ladle', armor: 'cloth', shield: null, head: null, acc: null },
  // 第26回: スパイは サングラス、少年探てい団は 虫めがね、ネコ型ロボットは すず、カッパは お皿
  spy: { weapon: 'bronze_knife', armor: 'cloth', shield: null, head: 'spy_glasses', acc: null },
  shonen_tantei: { weapon: 'mushimegane', armor: 'cloth', shield: null, head: null, acc: null },
  neko_robot: { weapon: null, armor: 'cloth', shield: null, head: null, acc: 'neko_suzu' },
  kappa: { weapon: null, armor: 'cloth', shield: null, head: 'kappa_sara', acc: null },
  // 第29回: るろうに剣士は 逆ば刀
  rurouni: { weapon: 'sakabatou', armor: 'cloth', shield: null, head: null, acc: null },
  // 第33回: 手品師は マジックステッキ、れん金術師は チョーク（data/items-r33.js）
  magician: { weapon: 'magic_wand', armor: 'cloth', shield: null, head: null, acc: null },
  alchemist: { weapon: 'chalk', armor: 'cloth', shield: null, head: null, acc: null },
  // 第43回: 配管工（ももの姫）は すで（ジャンプと ふみつけ）
  plumber: { weapon: null, armor: 'cloth', shield: null, head: null, acc: null },
  // 第51回 W: 気象予報士は 天気図を さす かしの杖
  kishou: { weapon: 'oak_staff', armor: 'cloth', shield: null, head: null, acc: null },
  // 第82回 A: 半ようの少年は 素手（つめ）で 戦う
  hanyo_boy: { weapon: null, armor: 'cloth', shield: null, head: null, acc: null },
  // 第82回 B班: サムライ小ぞうは 木の剣（木刀）
  samurai_kid: { weapon: 'wood_sword', armor: 'cloth', shield: null, head: null, acc: null },
  // 第83回 A班: つりをする道士は 素手（つりざおを 手に もつ。見た目は hero-r83a.js）
  fishing_doshi: { weapon: null, armor: 'cloth', shield: null, head: null, acc: null },
  // 第84回 A班: ふりょうは 素手（こぶしで けんか。見た目は hero-r84a.js の みどりの 学生服）
  furyo: { weapon: null, armor: 'cloth', shield: null, head: null, acc: null },
};

// みため（むかしの 項目は いつも のこす。かみがた・色・目もとの あたらしい 項目は data/looks.js）
export function sanitizeLook(look = {}) {
  return cleanLook(look);
}

export function newCharacter({ id, name, look, job }) {
  const jobId = JOBS[job] && !JOBS[job].tier ? job : 'warrior';
  const c = {
    id,
    name: String(name || '勇者').slice(0, 8),
    look: sanitizeLook(look),
    level: 1, exp: 0, gold: 50,
    job: jobId,
    jobs: { [jobId]: { lv: 1, b: 0 } },
    jobSys: 2,
    skillUse: {},
    hirameki: [],
    equip: { ...STARTER_EQUIP[jobId] },
    items: [{ id: 'herb', n: 3 }],
    keyItems: [],
    flags: {},
    chests: {},
    sparkles: {},
    seeds: {},
    quests: {},
    kills: {},
    visited: { village: true },
    tactics: 'balanced',
    battleSettings: { auto: false },
    pos: null,
    spawn: null,
    explored: {},
    objective: '',
    supportLog: [],
    createdAt: Date.now(),
    lastPlayed: Date.now(),
  };
  const st = computeStats(c);
  c.hp = st.maxHp;
  c.mp = st.maxMp;
  return c;
}

// なかまに なった モンスター
export function newMonsterCompanion({ id, name, species, level }) {
  const lv = Math.max(1, Math.min(MAX_LEVEL, level || 1));
  const c = {
    id, name: String(name || MONSTERS[species]?.name || '魔物').slice(0, 8), species,
    look: null, job: null, jobs: {},
    level: lv, exp: expForLevel(lv),
    equip: { weapon: null, armor: null, shield: null, head: null, acc: null },
    items: [], seeds: {}, status: {}, flags: {},
    tactics: 'balanced',
    joinedAt: Date.now(),
    // 第35回からの 仲間（レベルの 上限が ランクと ＋で きまる。data/companions.js の monsterLevelCap）
    ranked: 1,
  };
  fullHeal(c);
  return c;
}

// 第43回 A: 配合の あとの 追いつき。生まれた 子は 強いほうの 親の レベルの CATCH_UP_RATE（3/4）に なるまで 経験値が CATCH_UP_MULT 倍
export const CATCH_UP_RATE = 0.75;
export const CATCH_UP_MULT = 3;
export function catchUpLevel(a, b) {
  return Math.floor(CATCH_UP_RATE * Math.max(a?.level || 1, b?.level || 1));
}
// 追いつきの 経験値（魔物で level < catchUp なら 3倍）
export function catchUpExp(char, exp) {
  return char?.species && char.catchUp > (char.level || 1) ? exp * CATCH_UP_MULT : exp;
}

// けいけんちを えて レベルアップ。 もどりち: レベルアップ情報の 配列
// 第133回 G1: opt.catchLv … その 戦いの 追いつきの レベル（data/exp-slow.js の battleCatchLv。戦い いがいは なし）
//   Lv100 から 上は 倍率が かかる（expGain。画面の 数も expGain で 出す）。opt.raw … 倍率を かけない（テスト・sim で レベルを そろえる 時だけ）
export function gainExp(char, exp, opt = {}) {
  const ups = [];
  if (!(exp > 0)) return ups;
  if (!opt.raw) exp = expGain(char, exp, opt.catchLv);
  // 第43回 A: 追いつき（追いついたら catchUp を 消す）
  exp = catchUpExp(char, exp);
  char.exp += exp;
  // 魔物の 仲間は ランクと ＋で きまる 上限まで（data/companions.js の monsterLevelCap。第35回）
  while (char.level < (char.species ? monsterLevelCap(char, MONSTERS, MAX_LEVEL) : MAX_LEVEL) && char.exp >= expForLevel(char.level + 1)) {
    // のびた 数は 本当の レベルで（上限が 効いて いる 間は 今の 強さ・HP は かわらない。level-cap.js）
    const before = computeStats(uncapped(char));
    const learnedBefore = new Set(learnedAbilities(char));
    const held = capOf(char);
    char.level++;
    const after = computeStats(uncapped(char));
    const gains = {};
    for (const k of ['maxHp', 'maxMp', 'str', 'def', 'agi', 'mag', 'heal']) {
      const d = after[k] - before[k];
      if (d > 0) gains[k] = d;
    }
    if (!held) {
      char.hp = Math.min(after.maxHp, char.hp + (gains.maxHp || 0));
      char.mp = Math.min(after.maxMp, char.mp + (gains.maxMp || 0));
    }
    const learned = learnedAbilities(char).filter((a) => !learnedBefore.has(a));
    ups.push({ level: char.level, gains, learned });
  }
  if (char.catchUp !== undefined && (!(char.catchUp > char.level) || char.level >= monsterLevelCap(char, MONSTERS, MAX_LEVEL))) delete char.catchUp;
  // 第44回: レベルで 進化する 魔物（data/companions-pokemon.js の evolve）。レベルが 上がったら 進化の 用意（world/evolve.js が たずねる）
  //   「とめる」と evolveTo を 消す → 次に レベルが 上がった ときに また たずねる。かわらずのいしを 装備していると 用意しない
  if (ups.length && char.species) {
    const to = levelEvolveTo(char);
    if (to) char.evolveTo = to;
  }
  return ups;
}

// ───── 職業レベル（たたかいに かった かずで あがる） ─────
// なれる 職業か（上級職・超級職は じょうけんの 職業を ぜんぶ マスター）
export function jobMastered(char, jobId) {
  return (char.jobs?.[jobId]?.lv || 0) >= JOB_MAX_LEVEL;
}

export function jobUnlocked(char, jobId) {
  const j = JOBS[jobId];
  if (!j) return false;
  // フルーツジッパーは 女性、アラシは 男性だけ（体が ちがうと、じょうけんを みたしても なれない）
  if (!jobBodyOk(jobId, char?.look)) return false;
  if (!j.req) return true;
  // ロトの勇者: 勇者の ほかに 超級職を reqSuper こ マスター
  if (j.reqSuper && superMasteredCount(char.jobs, jobId) < j.reqSuper) return false;
  // 幻の職業（tier 4）: req の 2つを きわめて、やりこみの 条件も ぜんぶ（一度 なった 人は そのまま なれる）
  if (j.tier === 4 && !char.jobs?.[jobId] && !phantomCondsMet(char, jobId)) return false;
  return jobReqSets(jobId).some((set) => set.every((r) => jobMastered(char, r)));
}

// 神殿で 見える 職業か。超級職は、じょうけんの 職業を 1つでも マスターすると 出てくる（ほかの じょうけんは ？？？？）
// 体で なれない 職業は 見えない（ひみつの かずにも 入らない）
export function jobKnown(char, jobId) {
  const j = JOBS[jobId];
  if (!j || !jobBodyOk(jobId, char?.look)) return false;
  if ((j.tier || 0) < 2 || char.jobs?.[jobId]) return true;
  return jobReqSets(jobId).some((set) => set.some((r) => jobMastered(char, r)));
}

// 勝った たたかい 1回が 何回ぶんの 修行に なるか（学校の 職業は のびざかり）
export function jobTrainRate(jobId) {
  return JOBS[jobId]?.passive?.train || 1;
}

// もどりち: { lv, next（つぎの レベルまで 勝つ 回数）, done（今の 上限まで 上がった）, cap（今の 上限）, master（Lv10 いじょう） }
// 第38回 B: 超級職・伝説の職業は 職業の試練で 上限が 15・20 に 上がる（data/job-trials.js）
export function jobProgress(char, jobId = char.job) {
  const j = JOBS[jobId];
  const info = char.jobs?.[jobId] || { lv: 1, b: 0 };
  if (!j) return { lv: 1, next: 0, done: false, cap: JOB_MAX_LEVEL, master: false };
  const cap = jobLevelCap(char, jobId);
  const master = info.lv >= JOB_MAX_LEVEL;
  if (info.lv >= cap) return { lv: info.lv, next: 0, done: true, cap, master };
  const rest = jobBattlesForLevel(info.lv + 1, j.tier || 0) - (info.b || 0);
  return { lv: info.lv, next: Math.max(1, Math.ceil(rest / jobTrainRate(jobId) - 1e-9)), done: false, cap, master };
}

// 勝った たたかい 1回が 何回ぶんの 修行に なるか
// oneBlow … なかまの 1回めの こうどうで おわった（ワンパンチの）たたかい → 半分（JOB_EASY_RATE）。ほかは 1回ぶん
// （てきとの レベルの ちがいは 見ない。今 すすんでいる 場所の たたかいで ちゃんと 職業レベルが 上がる ように）
export function jobTrainMult(oneBlow) {
  return oneBlow ? JOB_EASY_RATE : 1;
}

// かった たたかいの かずを たす。もどりち: [{ job, lv, learned, unlocked }]（jobId … 修行する 職業。ふつうは 今の 職業）
export function gainJobBattles(char, n = 1, jobId = char.job) {
  const ups = [];
  const j = JOBS[jobId];
  if (n <= 0 || char.species || !j) return ups;
  const info = char.jobs[jobId] || (char.jobs[jobId] = { lv: 1, b: 0 });
  // 上限（ふつうは Lv10。超級職からは 職業の試練で 15・20。data/job-trials.js）
  const cap = jobLevelCap(char, jobId);
  if (info.lv >= cap) return ups;
  // のびざかり（小学生など）は 1回の 勝ちが 1.25回ぶん
  info.b = (info.b || 0) + n * jobTrainRate(jobId);
  while (info.lv < cap && info.b >= jobBattlesForLevel(info.lv + 1, j.tier || 0)) {
    const learnedBefore = new Set(learnedAbilities(char));
    // 幻の職業（tier 4）の 知らせは world/phantom.js の phantomAfterBattle（2回 出さない）
    const lockedBefore = ALL_JOBS.filter((id) => JOBS[id].tier !== 4 && !jobUnlocked(char, id));
    const hiddenBefore = ALL_JOBS.filter((id) => JOBS[id].tier !== 4 && !jobKnown(char, id));
    const before = computeStats(char);
    info.lv++;
    const after = computeStats(char);
    char.hp = Math.min(after.maxHp, char.hp + Math.max(0, after.maxHp - before.maxHp));
    char.mp = Math.min(after.maxMp, char.mp + Math.max(0, after.maxMp - before.maxMp));
    const learned = learnedAbilities(char).filter((a) => !learnedBefore.has(a));
    // 第114回 A1班: 上の 技を 覚えたら、お気に入りの 同じ 系れつの 下の 技を 入れかえ（favorites.js）
    if (learned.length) favLearned(char, learned);
    const unlocked = lockedBefore.filter((id) => jobUnlocked(char, id));
    // 新しく ヒントが 出た 超級職（まだ なれない もの）
    const hinted = hiddenBefore.filter((id) => jobKnown(char, id) && !jobUnlocked(char, id));
    // ふえた つよさ（職業の 得意な つよさ・ずっと残る ボーナス）
    const gains = {};
    for (const k of ['maxHp', 'maxMp', 'str', 'def', 'agi', 'mag', 'heal']) if (after[k] > before[k]) gains[k] = after[k] - before[k];
    ups.push({ job: jobId, lv: info.lv, learned, unlocked, hinted, gains });
  }
  return ups;
}

// まえの バージョンの 職業レベル（1〜20・けいけんち）を あたらしい しくみ（1〜10・たたかいの かず）へ
export function migrateJobs(char) {
  if (!char || char.species || char.jobSys === 2) return char;
  const jobs = {};
  for (const [jid, info] of Object.entries(char.jobs || {})) {
    const j = JOBS[jid];
    if (!j) continue;
    const lv = Math.max(1, Math.min(JOB_MAX_LEVEL, Math.ceil((info?.lv || 1) / 2)));
    jobs[jid] = { lv, b: jobBattlesForLevel(lv, j.tier || 0) };
  }
  if (JOBS[char.job] && !jobs[char.job]) jobs[char.job] = { lv: 1, b: 0 };
  char.jobs = jobs;
  char.jobSys = 2;
  return char;
}

// 体で なれない 職業に なっていたら（ふつうは おきない。データを かえた ときなど）、もとの 職業に もどす
// もどりち: もどした ときは true
export function fixBodyJob(char) {
  if (!char || char.species || !JOBS[char.job] || jobBodyOk(char.job, char.look)) return false;
  const back = (JOBS[char.job].req || []).find((r) => JOBS[r] && jobBodyOk(r, char.look)) || 'warrior';
  char.job = back;
  if (!char.jobs) char.jobs = {};
  if (!char.jobs[back]) char.jobs[back] = { lv: 1, b: 0 };
  // そうびできない ものは はずして ふくろへ
  for (const slot of SLOTS) {
    const id = char.equip?.[slot];
    if (id && !canEquip(back, id)) {
      char.equip[slot] = null;
      if (Array.isArray(char.items)) returnItem(char, id, 1);
    }
  }
  return true;
}

// 転職
export function changeJob(char, jobId) {
  if (!JOBS[jobId] || char.job === jobId) return { ok: false };
  // 体で なれない 職業（サーバーでも ことわる）
  if (!jobBodyOk(jobId, char.look)) return { ok: false, locked: true, body: JOBS[jobId].body };
  if (!jobUnlocked(char, jobId)) return { ok: false, locked: true };
  const fromJob = char.job;
  char.job = jobId;
  if (!char.jobs[jobId]) char.jobs[jobId] = { lv: 1, b: 0 };
  // そうびできない ものは はずして ふくろへ
  const removed = [];
  for (const slot of SLOTS) {
    const id = char.equip[slot];
    if (id && !canEquip(jobId, id)) {
      char.equip[slot] = null;
      returnItem(char, id, 1);
      removed.push(id);
    }
  }
  const st = computeStats(char);
  char.hp = Math.min(char.hp, st.maxHp);
  char.mp = Math.min(char.mp, st.maxMp);
  if (char.hp <= 0) char.hp = 1;
  // 第114回 A1班: お気に入りを なる 職業の セットに（まだ ない 時は おすすめ。favorites.js）
  //   武器の いる 技は 今の 武器で 使える 物。武器を 持って いない 時は、すで か、その 職業が 持てる 武器の どれかで 使える 物
  const cats = st.weaponCat && st.weaponCat !== 'none' ? [st.weaponCat] : ['none', ...(JOBS[jobId].weapons || [])];
  favSwitchJob(char, fromJob, jobId, () => favRecommend(jobId, learnedAbilities(char), {
    usable: (id) => cats.some((w) => battleAbilityOk(char, id, w)),
    score: (id) => skillStdPower(id) * favStatMod(jobId, id) * jobPower(char, id),
  }));
  return { ok: true, removed };
}

// ───── ふくろ ─────
export function itemCount(char, id) {
  return char.items.find((e) => e.id === id)?.n || 0;
}

// もっているか（ふくろ・装備・仲間の 装備）
export function ownsItem(char, id) {
  if (itemCount(char, id) > 0) return true;
  if (Object.values(char.equip || {}).includes(id)) return true;
  // 預かり所に 預けている 物も（ボスの 品が ふえない ように）
  if ((Array.isArray(char.bank?.items) ? char.bank.items : []).some((e) => e?.id === id && e.n > 0)) return true;
  return (char.companions || []).some((e) => Object.values(e?.char?.equip || {}).includes(id));
}

// 手に 入れる（入手順〈shared/got-order.js の c.got〉も いちばん 新しく なる）
export function addItem(char, id, n = 1) {
  if (!returnItem(char, id, n)) return false;
  if (ITEMS[id].type !== 'key') noteGot(char, id);
  return true;
}
// ふくろへ もどす（外した・入れかえた・預かり所から 出した など。もとから 持って いた 物なので 入手順は かわらない）
export function returnItem(char, id, n = 1) {
  const it = ITEMS[id];
  if (!it) return false;
  if (it.type === 'key') {
    if (!char.keyItems.includes(id)) {
      char.keyItems.push(id);
      autoQuick(char, id);
    }
    return true;
  }
  const e = char.items.find((x) => x.id === id);
  if (e) e.n = Math.min(99, e.n + n);
  else char.items.push({ id, n: Math.min(99, n) });
  return true;
}

export function removeItem(char, id, n = 1) {
  const e = char.items.find((x) => x.id === id);
  if (!e || e.n < n) return false;
  e.n -= n;
  if (e.n <= 0) char.items = char.items.filter((x) => x !== e);
  return true;
}

export function hasKeyItem(char, id) {
  return char.keyItems.includes(id);
}

export function fullHeal(char) {
  const st = computeStats(char);
  char.hp = st.maxHp;
  char.mp = st.maxMp;
  char.status = {};
  clearTrapPoison(char); // わなの 毒も（shared/trap-poison.js）
}
