// 第110回 P班: 職業レベルの ボーナスの 見せ方（転職の 画面の プレビュー・メニューの「強さ」。shared/job-bonus.js）
// 第112回 B班: 新しい きまり（docs/plan-r112-passive.md）に 合わせて 作りなおした
//   ・転職の 画面（bonusBox）: のびる 物・「この 職業に なったら」の 合計・次の 職業Lv・マスターしたら どの 職業でも 効く 分
//   ・メニューの「強さ」（nowBonusBox）: 今 ついて いる ボーナスの 合計 だけを 1つの 一覧で（わけの 言葉は 出さない）
//   スマホの たてでも 切れない ように 1つずつ 行を 分けて、行の 中は おり返す
import { el } from './dom.js?v=0be2d07988a7';
import { JOBS, JOB_MAX_LEVEL } from '../../shared/data/jobs.js?v=0be2d07988a7';
import { jobLevelCap, jobTopCap } from '../../shared/data/job-trials.js?v=0be2d07988a7';
import { growthOf, jobBonus, nextGrant, masterBonus, bonusName, fmtBonus, fmtBonusList, capOf, HIDDEN, GROW_STATS, HIDDEN_KEYS } from '../../shared/job-bonus.js?v=0be2d07988a7';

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

// ボーナスの 合計の 行（上限に とどいた 物は「（上限）」）
function totalRows(box, b) {
  const keys = ORDER.filter((k) => b.total[k]);
  for (const k of keys) {
    const capped = b.raw[k] >= capOf(k) - 1e-9;
    box.append(el('div', { class: 'jbv-row' },
      el('span', { text: bonusName(k) }),
      el('span', {}, el('span', { class: 'v', text: fmtBonus(k, b.total[k]) }), capped ? el('span', { class: 'w', text: '（上限）' }) : null)));
  }
  return keys.length;
}

// 転職の 画面: c … { job, jobs }（転職する 人）/ j … 見る 職業（その 職業に なったら の 合計）/ name … 職業の 名前
export function bonusBox(c, j, { title = '職業のボーナス', name = (id) => JOBS[id]?.name || id } = {}) {
  addCss();
  if (!JOBS[j]) return null;
  const box = el('div', { class: 'jbv small' });
  box.append(el('div', { class: 'jbv-h', text: title }));
  // のびる 物
  const tags = el('div', { class: 'jbv-tags' }, el('span', { class: 'muted', text: `${name(j)}で伸びる物:` }));
  for (const k of growthOf(j)) tags.append(el('span', { class: `jbv-tag${HIDDEN[k] ? ' hid' : ''}`, text: bonusName(k) }));
  box.append(tags);
  // この 職業に なったら の 合計（今の 職業なら 今の 合計と 同じ）
  const b = jobBonus(c, j);
  const n0 = ORDER.filter((k) => b.total[k]).length;
  box.append(el('div', { class: 'muted', text: n0 ? `${name(j)}になったら、ボーナスの合計` : `${name(j)}になったら、ボーナスの合計：まだない` }));
  totalRows(box, b);
  // 次の 職業Lv（試練の ある 職業で 今の 上限に いる 時は、試練の あとの 次の レベル）
  const lv = c?.jobs?.[j]?.lv || 1;
  let ng = nextGrant(c, j, jobLevelCap(c, j));
  let after = '';
  if (!ng && jobTopCap(j) > jobLevelCap(c, j)) {
    ng = nextGrant(c, j, jobTopCap(j));
    after = '（職業の試練を越えたら）';
  }
  const where = ng && ng.lv > JOB_MAX_LEVEL ? 'どの職業でも' : `${name(j)}の時`;
  const nt = !ng ? '次の職業レベル: これ以上は上がらない'
    : ng.skill ? `次の職業Lv${ng.lv}${after}: 技を覚える`
      : `次の職業Lv${ng.lv}${after}: ${ng.keys.map((k) => `${bonusName(k)}${fmtBonus(k, ng.steps[k])}${ng.capped.includes(k) ? '（もう上限）' : ''}`).join('・')}（${where}）`;
  box.append(el('div', { class: 'jbv-next good', text: nt }));
  // マスターしたら どの 職業でも 効く 分
  if (lv < JOB_MAX_LEVEL) {
    const m = fmtBonusList(masterBonus(j));
    box.append(el('div', { class: 'muted', text: m ? `マスターしたら、どの職業でも：${m}` : 'マスターしても、どの職業でも効くボーナスはない' }));
  } else {
    const m = fmtBonusList(masterBonus(j, lv));
    if (m) box.append(el('div', { class: 'good', text: `マスターしたので、どの職業でも：${m}` }));
  }
  box.append(el('div', { class: 'muted', text: '技を覚えない職業レベルアップで、伸びる物が+1%（見えない力は少しずつ）。マスターするまでは、その職業の時だけ効く。マスターすると、どの職業でも効く。' }));
  return box;
}

// メニューの「強さ」: 今 ついて いる ボーナスの 合計（1つの 一覧。わけの 言葉は 出さない）
export function nowBonusBox(c, { title = '職業のボーナス（今）' } = {}) {
  addCss();
  if (!c || !JOBS[c.job]) return null;
  const box = el('div', { class: 'jbv small' });
  box.append(el('div', { class: 'jbv-h', text: title }));
  if (!totalRows(box, jobBonus(c))) box.append(el('div', { class: 'muted', text: 'まだない' }));
  return box;
}
