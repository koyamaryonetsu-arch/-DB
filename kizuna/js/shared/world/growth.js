// 戦いの あとの レベルアップの まとめ（第31回）
//   1レベルずつ 出さない。1回の 戦いで 上がった ぶんを 1人 1〜2行に まとめる（client/ui/result.js が 1画面に 出す）
//     「ユウ　Lv12→15　戦士Lv3→4！　HP+20　力+9　守り+6」
//     「覚えた：ホイミ、ベホイミ」
//   マスター・新しい 職業・ヒントは べつの 行（notes。めったに 出ない 大事な 知らせ）
// 第112回 B班: 職業Lv が 上がって ふえた ボーナスを 出す（shared/job-bonus.js。docs/plan-r112-passive.md）
//     「ボーナス：力+1%・会心の出やすさ+0.5%（戦士の時）」
//     マスターした 時は ★の 知らせに「これからは、どの職業でも 力+5%・…」
import { JOB_MAX_LEVEL } from '../data/jobs.js?v=b5ffe0e7bff6';
import { grantSum, masterShare, masterRate, rateNote, breakCount, fmtBonusList } from '../job-bonus.js?v=b5ffe0e7bff6';
// 第38回 B: Lv15・Lv20（第65回: Lv25 も）の しょうごう・上限に なった ときの 試練の 知らせ（data/job-trials.js）
import { titleFor, jobTopCap, jobLevelCap, TITLE_LEVELS } from '../data/job-trials.js?v=b5ffe0e7bff6';
import { ABILITIES } from '../data/abilities.js?v=b5ffe0e7bff6';
import { abilityFor } from '../ability-label.js?v=b5ffe0e7bff6';
import { jobLabel } from '../job-label.js?v=b5ffe0e7bff6';

export const GROW_STATS = ['maxHp', 'maxMp', 'str', 'def', 'agi', 'mag', 'heal'];
const SHORT = { maxHp: 'HP', maxMp: 'MP', str: '力', def: '守り', agi: '素早さ', mag: '魔力', heal: '回復' };
export const statShort = (k) => SHORT[k] || k;

// 覚えた 技の 名前（掛け合わせ技は そう わかるように）。who: 覚えた 人（男の子の 美少女戦士などは 名前が かわる。ability-label.js）
export function learnName(id, who = null) {
  const a = abilityFor(id, who);
  if (!a) return '';
  return a.kind === 'combo' ? `掛け合わせ技「${a.name}」` : a.name;
}

// 職業Lv from → to で ふえた ボーナスの 文（jn … 職業の 名前 / tr … 職業突破の 数）
//   { line: 'ボーナス：…（戦士の時）' か null, master: 'これからは、どの職業でも…' か null }
//   マスター前の 分は その 職業の 時 だけ・マスター（Lv10）した 時は いつでも 効く 合計・マスターの 後（試練の Lv11〜）は どの 職業でも
//   第133回 G2: ほかの 職業の 時は 格の 率（基本職 30% …）。マスターの 知らせは 率を かけた 数と「（基本職は30%。戦士の先の職業の時は100%）」
//     Lv11〜 の 行は 100% の 数と「（勇者の時。ほかの職業の時は70%）」（率が 100% なら「（どの職業でも）」）
export function jobUpBonus(job, from, to, jn = job, tr = 0) {
  if (to <= from) return { line: null, master: null };
  if (from < JOB_MAX_LEVEL && to >= JOB_MAX_LEVEL) {
    const t = fmtBonusList(masterShare(job, to, tr));
    return { line: null, master: t ? `これからは、どの職業でも\n${t}（${rateNote(job, tr, jn)}）` : null };
  }
  const t = fmtBonusList(grantSum(job, from, to));
  if (!t) return { line: null, master: null };
  const r = masterRate(job, tr);
  const where = to <= JOB_MAX_LEVEL ? `${jn}の時` : r >= 1 ? 'どの職業でも' : `${jn}の時。ほかの職業の時は${Math.round(r * 100)}%`;
  return { line: `ボーナス：${t}（${where}）`, master: null };
}

// name … 名前、ups … gainExp の 結果（1レベルごと）、jups … gainJobBattles の 結果（1職業レベルごと）、who … その キャラ（技・職業の 名前に 使う。job-label.js）
// かえす もの: { lines: [まとめの 行（0〜2行）], notes: [★の 知らせ] }
// opt.self … 自分の キャラ（職業の試練を 受けられる。第38回 B）
export function growthSummary(name, ups = [], jups = [], who = null, opt = {}) {
  const lines = [], notes = [];
  if (!ups.length && !jups.length) return { lines, notes };
  const gains = {}, learned = [];
  for (const u of [...ups, ...jups]) {
    for (const [k, v] of Object.entries(u.gains || {})) if (v > 0) gains[k] = (gains[k] || 0) + v;
    for (const id of u.learned || []) if (ABILITIES[id] && !learned.includes(id)) learned.push(id);
  }
  const head = [];
  if (ups.length) head.push(`Lv${ups[0].level - 1}→${ups[ups.length - 1].level}`);
  // 職業レベル（戦いの とちゅうで 転職は しないので ふつうは 1つの 職業）
  const byJob = new Map();
  for (const u of jups) {
    const r = byJob.get(u.job) || { from: u.lv - 1, to: u.lv };
    r.to = u.lv;
    byJob.set(u.job, r);
  }
  const jn = (j) => jobLabel(j, who) || j;
  for (const [job, r] of byJob) head.push(`${jn(job)}Lv${r.from}→${r.to}`);
  const st = GROW_STATS.filter((k) => gains[k] > 0).map((k) => `${statShort(k)}+${gains[k]}`).join('　');
  lines.push(`${name}　${head.join('　')}！${st ? `　${st}` : ''}`);
  // 第112回 B班: ふえた ボーナス（職業ごと）
  const masterText = {};
  for (const [job, r] of byJob) {
    const bb = jobUpBonus(job, r.from, r.to, jn(job), breakCount(job, who?.jobs?.[job]));
    if (bb.line) lines.push(bb.line);
    if (bb.master) masterText[job] = bb.master;
  }
  if (learned.length) lines.push(`覚えた：${learned.map((id) => learnName(id, who)).join('、')}`);
  for (const u of jups) {
    // マスターは Lv10 に なった 時だけ（第38回 B: Lv11〜 は しょうごう・上限の 知らせ）
    if (u.lv === JOB_MAX_LEVEL) notes.push(`★ ${name}は${jn(u.job)}をマスターした！${masterText[u.job] ? `\n${masterText[u.job]}` : ''}`);
    if (TITLE_LEVELS.includes(u.lv)) {
      const t = titleFor(u.job, u.lv, who);
      if (t) notes.push(`★ ${name}は、称号「${t}」を手に入れた！`);
    }
    // 上限に なった（まだ 試練で 上げられる）: 試練の番人の 知らせ
    if (opt.self && who && u.lv >= JOB_MAX_LEVEL && u.lv < jobTopCap(u.job) && u.lv >= jobLevelCap(who, u.job)) {
      notes.push(`☆ ${jn(u.job)}の職業レベルが、今の上限になった。\n（ルミナの町の神殿の「試練の番人」の試練で、上限を上げられる）`);
    }
    for (const id of u.unlocked || []) notes.push(`★ ${name}は${jn(id)}になれるようになった！（ルミナの町の神殿で転職できる）`);
    for (const id of u.hinted || []) notes.push(`☆ 新しい職業「${jn(id)}」のヒントを見つけた！（神殿で見られる）`);
  }
  return { lines, notes };
}
