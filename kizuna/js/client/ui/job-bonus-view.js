// 第110回 P班: 職業レベルの ボーナスの 見せ方（転職の 画面の プレビュー・メニューの「強さ」。shared/job-bonus.js）
//   ・のびる 物（その 職業の 3〜4つ）
//   ・その 職業の 時に 今 効いて いる ボーナス（ランク分・系統分。上限）
//   ・次の 職業Lv で ふえる 物（技を 覚える レベルは「技を覚える」）
//   スマホの たてでも 切れない ように 1つずつ 行を 分けて、行の 中は おり返す
import { el } from './dom.js?v=256cd431df5e';
import { JOBS, TIER_NAMES } from '../../shared/data/jobs.js?v=256cd431df5e';
import { jobLevelCap, jobTopCap } from '../../shared/data/job-trials.js?v=256cd431df5e';
import { growthOf, jobBonus, nextGrant, bonusName, fmtBonus, capOf, HIDDEN, GROW_STATS, HIDDEN_KEYS } from '../../shared/job-bonus.js?v=256cd431df5e';

const CSS = `
.jbv { margin: 0.5em 0; padding: 0.35em 0.5em; border: 1px dashed var(--muted, #888); border-radius: 6px; }
.jbv .jbv-h { color: var(--accent, #f2c14e); }
.jbv .jbv-row { display: flex; flex-wrap: wrap; gap: 0 0.6em; justify-content: space-between; }
.jbv .jbv-row .v { color: var(--good, #7fd07f); white-space: nowrap; }
.jbv .jbv-row .w { color: var(--muted, #888); font-size: 0.9em; }
.jbv .jbv-tags { display: flex; flex-wrap: wrap; gap: 0.25em 0.4em; margin: 0.15em 0; }
.jbv .jbv-tag { border: 1px solid var(--muted, #888); border-radius: 4px; padding: 0 0.35em; white-space: nowrap; }
.jbv .jbv-tag.hid { border-style: dotted; }
.jbv .jbv-next { margin-top: 0.2em; }
`;
function addCss() {
  if (typeof document === 'undefined' || !document.head || document.getElementById?.('jbv-css')) return;
  const st = document.createElement('style');
  st.id = 'jbv-css';
  st.textContent = CSS;
  document.head.append(st);
}

const ORDER = [...GROW_STATS, ...HIDDEN_KEYS];

// c … { job, jobs }（転職する 人）/ j … 見る 職業（その 職業に ついた 時の ボーナス）/ who … 名前（男の子の 職業の 名前 など）
export function bonusBox(c, j, { title = '職業レベルのボーナス', name = (id) => JOBS[id]?.name || id } = {}) {
  addCss();
  if (!JOBS[j]) return null;
  const box = el('div', { class: 'jbv small' });
  box.append(el('div', { class: 'jbv-h', text: title }));
  // のびる 物
  const tags = el('div', { class: 'jbv-tags' }, el('span', { class: 'muted', text: `${name(j)}でのびる物:` }));
  for (const k of growthOf(j)) tags.append(el('span', { class: `jbv-tag${HIDDEN[k] ? ' hid' : ''}`, text: bonusName(k) }));
  box.append(tags);
  // 今 効いて いる ボーナス
  const b = jobBonus(c, j);
  const keys = ORDER.filter((k) => b.raw[k]);
  box.append(el('div', { class: 'muted', text: keys.length ? `${name(j)}の時に効くボーナス（${TIER_NAMES[JOBS[j].tier || 0]}の分・系統の分）` : `${name(j)}の時に効くボーナスは、まだない` }));
  for (const k of keys) {
    const parts = [];
    if (b.rank[k]) parts.push(`ランク${fmtBonus(k, b.rank[k])}`);
    if (b.line[k]) parts.push(`系統${fmtBonus(k, b.line[k])}`);
    const capped = b.raw[k] > capOf(k) + 1e-9;
    box.append(el('div', { class: 'jbv-row' },
      el('span', { text: bonusName(k) }),
      el('span', {}, el('span', { class: 'v', text: fmtBonus(k, b.total[k]) }), el('span', { class: 'w', text: `（${parts.join('・')}${capped ? `・上限${fmtBonus(k, capOf(k)).slice(1)}` : ''}）` }))));
  }
  // 次の 職業Lv
  // 試練の ある 職業で 今の 上限に いる 時は、試練の あとの 次の レベル
  let ng = nextGrant(c, j, jobLevelCap(c, j));
  let after = '';
  if (!ng && jobTopCap(j) > jobLevelCap(c, j)) {
    ng = nextGrant(c, j, jobTopCap(j));
    after = '（職業の試練をこえたら）';
  }
  const nt = !ng ? '次の職業レベル: これ以上は上がらない（上限）'
    : ng.skill ? `次の職業Lv${ng.lv}${after}: 技を覚える（ボーナスはふえない）`
      : `次の職業Lv${ng.lv}${after}: ${ng.keys.map((k) => `${bonusName(k)}${fmtBonus(k, ng.steps[k])}${ng.capped.includes(k) ? '（もう上限）' : ''}`).join('・')}（${ng.scope === 'rank' ? `${TIER_NAMES[JOBS[j].tier || 0]}の時に効く` : '系統の職業の時に効く'}）`;
  box.append(el('div', { class: 'jbv-next good', text: nt }));
  box.append(el('div', { class: 'muted', text: '技を覚えない職業レベルアップで、のびる物が全部+1%（見えない力は少しずつ）。Lv2〜5の分は同じランクの職業の時、Lv6からの分はその職業と、その職業の先の職業の時に効く。' }));
  return box;
}
