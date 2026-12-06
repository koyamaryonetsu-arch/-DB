// 第110回 P班: 強さの 表（前の しくみ と 新しい しくみ。docs/plan-r110-power.md の P班の 実装メモ）
// つかいかた: node tools/power-table.mjs [md]
//   Lv 60・100・126 で、職業の ランクの 代表 × マスターの 数（その 職業だけ／系統 ぜんぶ／基本職・上級職 ぜんぶ〈第112回〉／たくさん）の
//   HP・攻撃力・守備力・攻撃魔力・回復魔力・素早さ（前 → 後）と 見えない 値。
//   さいごに ボスの 物さし（設計の 3: 超級職4人・職業Lv10・系統マスター・その ころの 店の いちばん よい 装備・★なし）
//   装備: その レベルの 店の いちばん よい 品（tools/sim-jobs.mjs の jobChar。Lv100 は くぼ地の 武具屋・Lv126 は 第3章 第4幕までの 店）
//   前の しくみ: キャラLvの のび ＋ 職業Lv 1つで 得意な 強さ +2%（JOB_BOOST）＋ 全部の 職業の perLv × 2（基本の 60% まで）＋ 試練の Lv11〜 の 足し算
//   md … 表を Markdown で 出す
import { computeStats, baseStats, LEVEL_AFFINITY, LEVEL_AFFINITY_MAX, STAT_KEYS } from '../public/js/shared/stats.js';
import { JOBS, ALL_JOBS, JOB_MAX_LEVEL } from '../public/js/shared/data/jobs.js';
import { jobUpStats, jobTopCap } from '../public/js/shared/data/job-trials.js';
import { jobBonus, HIDDEN, HIDDEN_KEYS, bonusName } from '../public/js/shared/job-bonus.js';
import { PART3_LATE_ITEMS } from '../public/js/shared/data/items.js';
import { jobChar } from './sim-jobs.mjs';

const MD = process.argv[2] === 'md';
// 前の しくみ（第109回まで）の 数
const OLD_JOB_BOOST = 0.02, OLD_PER_LV_MULT = 2, OLD_PER_LV_CAP = 0.6;

// その レベルの 店の 品（第3部の 店。Lv100 … 第1章 第2幕の くぼ地・Lv126 … 第3章 第4幕まで）
const LATE = [...PART3_LATE_ITEMS];
export function shopFor(lv) {
  if (lv < 100) return [];
  if (lv < 126) return LATE.filter((id) => /^c9bs_/.test(id));
  return LATE.filter((id) => /^c(9|10|11)[a-d]s_/.test(id));
}
// その 幕 までの 店の 品（tools/sim-ch9.mjs の shopUpTo9 と 同じ。act … '11d' など）
const ACTS = ['9a', '9b', '9c', '9d', '10a', '10b', '10c', '10d', '11a', '11b', '11c', '11d'];
export function shopUpToAct(act) {
  const i = ACTS.indexOf(act);
  return LATE.filter((id) => {
    const m = /^c(\d+)([a-d])s_/.exec(id);
    return m && ACTS.indexOf(`${m[1]}${m[2]}`) >= 0 && ACTS.indexOf(`${m[1]}${m[2]}`) <= i;
  });
}
// ボスの 物さしを 出す 所（ボス・めやすの Lv・幕）
export const YARD_AT = [['デデドン大王', 100, '9b'], ['ムウ', 104, '9d'], ['第2章 第1幕', 108, '10a'], ['アルゴル', 116, '10c'], ['第3章 第1幕', 120, '11a'], ['第3章 第2幕', 122, '11b'], ['第3章 第3幕', 124, '11c'], ['女王', 126, '11d']];

// 前の しくみの 職業の 分（得意な 強さの のび・perLv・試練の 足し算）と 新しい しくみの 分 を それぞれ 出して、のこり（装備・たね）は 同じ
function jobPart(char, old) {
  const job = JOBS[char.job];
  const b = baseStats(char.level);
  const aff = Math.min(LEVEL_AFFINITY_MAX, LEVEL_AFFINITY * (char.level - 1));
  const out = {};
  if (old) {
    const jl = Math.min(JOB_MAX_LEVEL, char.jobs?.[char.job]?.lv || 1);
    const boost = 1 + aff + OLD_JOB_BOOST * (jl - 1);
    for (const k of STAT_KEYS) out[k] = b[k] * job.mods[k] * (job.mods[k] >= 1 ? boost : 1);
    const per = {};
    for (const [jid, info] of Object.entries(char.jobs || {})) for (const [k, v] of Object.entries(JOBS[jid]?.perLv || {})) per[k] = (per[k] || 0) + v * OLD_PER_LV_MULT * (Math.min(JOB_MAX_LEVEL, info.lv || 1) - 1);
    for (const [k, v] of Object.entries(per)) out[k] += Math.min(v, b[k] * OLD_PER_LV_CAP);
    for (const [k, v] of Object.entries(jobUpStats(char.job, char.jobs?.[char.job]?.lv || 1))) out[k] += v;
  } else {
    const jb = jobBonus(char).total;
    for (const k of STAT_KEYS) out[k] = b[k] * job.mods[k] * (1 + (job.mods[k] >= 1 ? aff : 0) + (jb[k] || 0));
  }
  return out;
}
// 前の しくみの 強さ（今の computeStats から 職業の 分を 入れかえる。まるめで ±1）
export function oldStats(char) {
  const r = computeStats(char);
  const nw = jobPart(char, false), od = jobPart(char, true);
  const o = { ...r };
  for (const k of STAT_KEYS) o[k] = Math.max(k === 'hp' || k === 'agi' ? 1 : 0, Math.round(r[k] - nw[k] + od[k]));
  o.maxHp = o.hp;
  o.maxMp = o.mp;
  o.atk = o.str + (r.atk - r.str);
  o.dfn = o.def + (r.dfn - r.def);
  return o;
}

// マスターの 数
const SCEN = {
  only: 'その職業だけLv10',
  line: '系統ぜんぶマスター',
  // 第112回 B班: マスターした 職業は どの 職業でも 効く ので、ふつうに あそんだ 人（基本職・上級職を ひととおり）の 行
  low: '系統＋はじめの基本職6・上級職11マスター',
  many: 'たくさん（全部Lv10・試練Lv25）',
};
// はじめから ある 基本職 6・上級職 11（ドラクエの 職業）
export const CLASSIC = ['warrior', 'monk', 'priest', 'mage', 'performer', 'jester', 'battlemaster', 'paladin', 'magic_knight', 'pirate', 'holyfist', 'ninja', 'tamer', 'sage', 'superstar', 'fortune', 'samurai'];
export function scenChar(job, lv, scen, extra = shopFor(lv)) {
  const c = jobChar(job, lv, 10, job, extra);
  if (scen === 'only') c.jobs = { [job]: { lv: JOB_MAX_LEVEL, b: 999 } };
  if (scen === 'low') for (const j of CLASSIC) if ((c.jobs[j]?.lv || 1) < JOB_MAX_LEVEL) c.jobs[j] = { lv: JOB_MAX_LEVEL, b: 999 };
  if (scen === 'many') {
    c.jobs = {};
    for (const j of ALL_JOBS) c.jobs[j] = { lv: jobTopCap(j), b: 999 };
  }
  return c;
}

// 見えない 値の みじかい 文
export function hidText(char) {
  const t = jobBonus(char).total;
  return HIDDEN_KEYS.filter((k) => t[k]).map((k) => `${bonusName(k).replace(/（.*）/, '')}${Math.round(t[k] * 1000) / 10}%`).join('・') || 'なし';
}
// ふつうの 強さの ボーナス（+%）
export function statBonusText(char) {
  const t = jobBonus(char).total;
  return STAT_KEYS.filter((k) => t[k]).map((k) => `${bonusName(k)}+${Math.round(t[k] * 100)}%`).join('・') || 'なし';
}

const COLS = [['HP', 'maxHp'], ['攻', 'atk'], ['守', 'dfn'], ['魔', 'mag'], ['回', 'heal'], ['速', 'agi']];
const cell = (o, n, k) => `${o[k]}→${n[k]}`;
export const REPS = [
  ['基本職', 'warrior'], ['基本職', 'mage'],
  ['上級職', 'battlemaster'], ['上級職', 'sage'],
  ['超級職', 'hero'], ['超級職', 'daikenja'],
  ['伝説', 'loto_hero'],
  ['幻', 'super_hero'],
];
export const YARD = ['hero', 'high_priest', 'daikenja', 'god_hand'];

function row(job, lv, scen) {
  const c = scenChar(job, lv, scen);
  const o = oldStats(c), n = computeStats(c);
  return { c, o, n };
}

if (process.argv[1]?.endsWith('power-table.mjs')) {
  const out = [];
  const head = `| ランク | 職業 | マスター | ${COLS.map(([h]) => h).join(' | ')} | のびた強さ | 見えない値 |`;
  const sep = `|${'---|'.repeat(COLS.length + 5)}`;
  for (const lv of [60, 100, 126]) {
    out.push(MD ? `\n#### Lv${lv}（前→後）\n\n${head}\n${sep}` : `\n■ Lv${lv}（前→後）`);
    for (const [tier, job] of REPS) {
      for (const scen of Object.keys(SCEN)) {
        const { c, o, n } = row(job, lv, scen);
        const cells = COLS.map(([, k]) => cell(o, n, k));
        out.push(MD ? `| ${tier} | ${JOBS[job].name} | ${SCEN[scen]} | ${cells.join(' | ')} | ${statBonusText(c)} | ${hidText(c)} |`
          : `  ${tier.padEnd(4, '　')}${JOBS[job].name.padEnd(8, '　')}${SCEN[scen].padEnd(16, '　')} ${cells.map((x) => x.padStart(11)).join(' ')}  ${statBonusText(c)}  ／ ${hidText(c)}`);
      }
    }
  }
  // ボスの 物さし（設計の 3）
  for (const [boss, lv, act] of YARD_AT) {
    out.push(MD ? `\n#### ボスの物さし ${boss} Lv${lv}（超級職・職業Lv10・系統マスター・第${act}幕までの店の装備。前→後）\n\n| 職業 | ${COLS.map(([h]) => h).join(' | ')} | のびた強さ | 見えない値 |\n|${'---|'.repeat(COLS.length + 3)}` : `\n■ ボスの 物さし ${boss} Lv${lv}（${act} までの 店。前→後）`);
    for (const job of YARD) {
      const c = scenChar(job, lv, 'line', shopUpToAct(act));
      const o = oldStats(c), n = computeStats(c);
      const cells = COLS.map(([, k]) => cell(o, n, k));
      out.push(MD ? `| ${JOBS[job].name} | ${cells.join(' | ')} | ${statBonusText(c)} | ${hidText(c)} |`
        : `  ${JOBS[job].name.padEnd(8, '　')} ${cells.map((x) => x.padStart(11)).join(' ')}  ${statBonusText(c)}  ／ ${hidText(c)}`);
    }
  }
  console.log(out.join('\n'));
}
