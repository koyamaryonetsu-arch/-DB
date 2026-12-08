// 第118回 M9: 星の神殿の 転職の 一覧を 段ごとに たたむ（docs/plan-r118-trim.md の M9・R3の 実装メモ）
//   段 … 基本職・上級職・超級職・伝説の職業・幻の職業・きずなの職業（きずなの職業は 幻の職業の 中から 分けて 出す）
//   ・見出しを 選ぶと ひらく／とじる（client/ui/services.js の jobUI）
//   ・はじめから ひらく 段: 今の 職業の 段と、まだ なった ことの ない「なれる」職業が ある 上級職より 上の 段
//     （基本職は はじめから ぜんぶ なれる ので、今の 職業が 基本職の 時だけ ひらく）
//   ・段の 中は「今 なれる 職業」が 上・🔒（まだ なれない）が 下。作品の 職業の まとまり（犬夜叉・YAIBA など）は 小さな 見出しで 分ける
// ここは 画面を 作らない（テストで 中みを たしかめる）。jobUnlocked・jobKnown は shared/stats.js
import { JOBS, JOB_ORDER, ADVANCED_ORDER, SUPER_ORDER, LEGEND_ORDER, PHANTOM_LIVE, TIER_NAMES, jobBodyOk } from './data/jobs.js?v=9a7e4bec71f9';
import { KIZUNA_IDS } from './data/kizuna.js?v=9a7e4bec71f9';
import { workName } from './data/works.js?v=9a7e4bec71f9';
import { BASE_R82A_ORDER, ADV_R82A_ORDER, SUPER_R82A_ORDER, LEGEND_R82A_ORDER } from './data/jobs-r82a.js?v=9a7e4bec71f9';
import { R82B_ORDERS } from './data/jobs-r82b.js?v=9a7e4bec71f9';
import { R83A_ORDERS } from './data/jobs-r83a.js?v=9a7e4bec71f9';
import { R83B_ORDERS } from './data/jobs-r83b.js?v=9a7e4bec71f9';
import { R84A_ORDERS } from './data/jobs-r84a.js?v=9a7e4bec71f9';
import { R84B_ORDERS } from './data/jobs-r84b.js?v=9a7e4bec71f9';
import { R85A_ORDERS } from './data/jobs-r85a.js?v=9a7e4bec71f9';
import { R85B_ORDERS } from './data/jobs-r85b.js?v=9a7e4bec71f9';
import { jobUnlocked, jobKnown } from './stats.js?v=9a7e4bec71f9';

// 段（key … 見出しの しるし・はじめから ひらく かの きおく）
const KIZUNA_SET = new Set(KIZUNA_IDS);
export const JOB_TIERS = [
  { key: 'base', name: TIER_NAMES[0], ids: JOB_ORDER, note: '初めからなれる職業。' },
  { key: 'adv', name: TIER_NAMES[1], ids: ADVANCED_ORDER, note: '基本職を2つマスターするとなれる。' },
  { key: 'super', name: TIER_NAMES[2], ids: SUPER_ORDER, note: '上級職をマスターするとなれる。ヒントが出るまでは、名前も秘密。' },
  { key: 'legend', name: TIER_NAMES[3], ids: LEGEND_ORDER, note: '超級職を極めた先の職業。' },
  { key: 'phantom', name: TIER_NAMES[4], ids: PHANTOM_LIVE.filter((id) => !KIZUNA_SET.has(id)), note: '2つの職業を極めて、やりこみの条件をみたすとなれる。' },
  { key: 'kizuna', name: 'きずなの職業', ids: PHANTOM_LIVE.filter((id) => KIZUNA_SET.has(id)), note: '2つの系統を合わせた、幻の職業の仲間。' },
];

// 作品の 職業の まとまり（どの 段にも あれば その 段の 中で 小さな 見出し。works.js の 作品）
//   段ごとの ならび（[基本, 上級, 超級, 伝説]）の 表から 作る。ここに ない 職業は「まとまり なし」
const WORK_ORDERS = [
  ['inuyasha', [BASE_R82A_ORDER, ADV_R82A_ORDER, SUPER_R82A_ORDER, LEGEND_R82A_ORDER]],
  ['yaiba', R82B_ORDERS],
  ['houshin', R83A_ORDERS],
  ['nube', R83B_ORDERS],
  ['yuhaku', R84A_ORDERS],
  ['ranma', R84B_ORDERS],
  ['slayers', R85A_ORDERS],
  ['rekka', R85B_ORDERS],
];
const WORK_OF = new Map();
for (const [w, lists] of WORK_ORDERS) for (const list of lists || []) for (const id of list || []) if (JOBS[id] && !WORK_OF.has(id)) WORK_OF.set(id, w);
export const WORK_ORDER = WORK_ORDERS.map(([w]) => w);
// その 職業の 作品（works.js の id。なければ ''）
export const jobWorkOf = (id) => WORK_OF.get(id) || '';

// 1つの 段の ようす（c … 転職する 人）
//   { key, name, note, total（体で なれる 職業の 数）, open（今 なれる 数）, fresh（なれるのに まだ なった ことが ない 数）,
//     cur（今の 職業が この 段）, secret（ひみつの 数）, sections: [{ work, name, jobs: [{ id, ok }] }] }
export function tierSummary(c, tier) {
  const all = tier.ids.filter((j) => JOBS[j] && jobBodyOk(j, c?.look));
  const known = all.filter((j) => jobKnown(c, j));
  const okOf = (j) => jobUnlocked(c, j);
  const open = all.filter(okOf);
  const fresh = open.filter((j) => !c?.jobs?.[j]?.lv);
  // まとまり なし → 作品の じゅん。中は なれる 職業が 上（同じ なら もとの じゅん）
  const sections = [];
  const groups = ['', ...WORK_ORDER];
  for (const w of groups) {
    const ids = known.filter((j) => jobWorkOf(j) === w);
    if (!ids.length) continue;
    const jobs = ids.map((id) => ({ id, ok: okOf(id) }));
    jobs.sort((a, b) => (b.ok ? 1 : 0) - (a.ok ? 1 : 0));
    sections.push({ work: w, name: w ? workName(w) : '', jobs });
  }
  return {
    key: tier.key, name: tier.name, note: tier.note, total: all.length, open: open.length, fresh: fresh.length,
    cur: all.includes(c?.job), secret: all.length - known.length, sections,
  };
}

// 段の 一覧（職業の ない 段〈幻の職業の データが ない 時 など〉は 出さない）
export function templeTiers(c) {
  return JOB_TIERS.map((t) => tierSummary(c, t)).filter((s) => s.total > 0);
}

// はじめから ひらく 段か: 今の 職業の 段・上級職より 上で まだ なった ことの ない「なれる」職業が ある 段
export function tierOpenByDefault(s) {
  return !!s && (s.cur || (s.key !== 'base' && s.fresh > 0));
}
