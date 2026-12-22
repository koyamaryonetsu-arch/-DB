// 第38回 B: 職業の試練の がめん（メニューの「強さ」の 職業レベル・しょうごう、「クエスト」の 受けられる 試練）
// 第118回 K6: 修行の 段（技を 使った 回数）は なくした ので、回数を 数える 行も なくした
// きまりは shared/data/job-trials.js。試練の番人の 話は shared/world/job-trials.js
import { el } from './dom.js?v=02dbed481f9d';
import { JOBS, JOB_MAX_LEVEL } from '../../shared/data/jobs.js?v=02dbed481f9d';
import { jobProgress } from '../../shared/stats.js?v=02dbed481f9d';
import { trialState, trialName, jobTitle, jobTopCap, PHANTOM_NAME } from '../../shared/data/job-trials.js?v=02dbed481f9d';
import { breakCount, breakText } from '../../shared/job-bonus.js?v=02dbed481f9d';
import { jobLabel } from '../../shared/job-label.js?v=02dbed481f9d';

// 職業レベルの 右の 字（「Lv7（あと12回）」「Lv10 ★マスター」「Lv12/15（あと40回）」「Lv15 ★上限」「Lv25 ★きわめた」）
export function jobLevelText(c, j) {
  const pg = jobProgress(c, j);
  const lv = c.jobs?.[j]?.lv || 1;
  if (!pg.done) return { text: pg.cap > JOB_MAX_LEVEL ? `Lv${lv}/${pg.cap}（あと${pg.next}回）` : `Lv${lv}（あと${pg.next}回）`, cls: lv >= JOB_MAX_LEVEL ? 'gold' : '' };
  if (lv <= JOB_MAX_LEVEL) return { text: `Lv${lv} ★マスター`, cls: 'gold' };
  return { text: lv >= jobTopCap(j) ? `Lv${lv} ★極めた` : `Lv${lv} ★上限`, cls: 'gold' };
}

// 試練の 1行（今の 職業で 受けられる。ない ときは null）
// 第118回 K6: 受けられる ＝ すぐ 師匠のまぼろしと 戦える（前の「修行 12/30回」の 行は なくした）
export function trialRow(c, j) {
  const st = trialState(c, j);
  if (j === c.job && st.canTake) return { name: trialName(j, st.next.n, c), text: `${PHANTOM_NAME}と戦える！（星の神殿の試練の番人へ）`, ready: true };
  return null;
}

// 試練の 行（今の 職業で 受けられる もの）
export function trialRows(c) {
  if (!c || c.species || !c.job) return [];
  return [trialRow(c, c.job)].filter(Boolean);
}

// 職業突破の 行（試練を 越えた 職業 ぜんぶ。今の 職業が 先）: [{ job, name, text }]
export function breakRowsOf(c) {
  const out = [];
  for (const [j, info] of Object.entries(c?.jobs || {})) {
    const tr = breakCount(j, info);
    if (tr) out.push({ job: j, name: jobLabel(j, c), text: breakText(j, tr) });
  }
  return out.sort((a, b) => (b.job === c.job) - (a.job === c.job));
}

// メニューの「強さ」: しょうごう（Lv15・20・25）と 受けられる 試練
// self … 自分の キャラ（仲間は 試練を 受けられない ので しょうごうだけ）
export function trialStatusBox(c, self = true) {
  if (!c || c.species || !JOBS[c.job]) return null;
  const box = el('div', { class: 'job-trial-box', style: { marginTop: '0.4em' } });
  const t = jobTitle(c);
  if (t) box.append(el('div', { class: 'kv small' }, el('span', { class: 'k', text: '称号' }), el('span', { class: 'gold', text: t })));
  // 第133回 G2: 職業突破（試練を 越えた 職業。今の 職業が 先）「勇者　突破2：技の強さ+20%・いつも効く率90%」
  for (const r of breakRowsOf(c)) box.append(el('div', { class: 'small job-break' }, el('span', { class: 'k', text: `${r.name}　` }), el('span', { class: 'good', text: r.text })));
  for (const r of self ? trialRows(c) : []) box.append(el('div', { class: 'kv small' }, el('span', { text: r.name }), el('span', { class: r.ready ? 'good' : 'muted', text: r.text })));
  return box.childNodes.length ? box : null;
}

// メニューの「クエスト」: 職業の試練
export function trialQuestBox(c) {
  const rows = trialRows(c);
  if (!rows.length) return null;
  const box = el('div');
  box.append(el('h3', { style: { marginTop: '0.6em' }, text: '職業の試練' }));
  for (const r of rows) box.append(el('div', { class: 'kv' }, el('span', {}, el('i', { class: `qdot ${r.ready ? 'ready' : 'sub'}` }), r.name), el('span', { class: r.ready ? 'good' : 'muted', text: r.text })));
  return box;
}
