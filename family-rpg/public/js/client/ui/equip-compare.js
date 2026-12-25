// 第76回: 装備を えらぶ まどの「くらべる まど」（大きく。今の 装備と えらんでいる 物を、今の 強さ・もとの 強さで くらべる）
//   家族の ねがい: きたえると もともとの 武器の 強さが わからなくなる。きたえた 武具を 装備していても、
//   ほかの 武具を もとの 強さで くらべて「きたえたら どっちが 強いか」を 考えられるように。
//   数字は shared/gear-base.js の gearCompare（今＝きたえ・★・れん金を ふくむ・もと＝きたえる 前）
import { ITEMS } from '../../shared/data/items.js';
import { fxListOf, fxShort } from '../../shared/data/gear-fx.js';
import { gearCompare, forgeLabel } from '../../shared/gear-base.js';
import { esc } from './dom.js';
import { rareNameHtml } from './rarity.js';
// 第88回: 作品の 品（作品の力・使う・そろい。shared/gear-r88-view.js）
import { r88Short, setLine } from '../../shared/gear-r88-view.js';

const signed = (v) => (v > 0 ? `+${v}` : `${v}`);
const arrow = (d) => (d > 0 ? `<span class="eqc-d up">↑${d}</span>` : d < 0 ? `<span class="eqc-d down">↓${-d}</span>` : '<span class="eqc-d same">＝</span>');

// 装備の 下の ひとこと（きたえ・れん金）
function subLine(c, id) {
  if (!id) return '';
  const parts = [];
  const f = forgeLabel(id);
  parts.push(f ? `鍛え ${f}` : '鍛えていない');
  const fx = fxShort(fxListOf(c, id));
  if (fx) parts.push(`わく ${fx}`);
  const w = r88Short(id);
  // 第117回 G2班: 職業ごとの ★5 の 武器は「職業の力」
  if (w) parts.push(`${ITEMS[ITEMS[id]?.base || id]?.src === 'job5' ? '職業の力' : '作品の力'} ${w}`);
  const st = setLine(id, c);
  if (st) parts.push(`そろい ${st}`);
  return parts.join('・');
}

function card(c, cap, id, cls, none = 'なし') {
  const name = id && ITEMS[id] ? rareNameHtml(id) : esc(none);
  return `<div class="eqc-card ${cls}"><div class="eqc-cap">${esc(cap)}</div><div class="eqc-name">${name}</div><div class="eqc-sub">${esc(subLine(c, id))}</div></div>`;
}

// 同じだけ きたえると（今の 装備が きたえて あって、えらんでいる 物の ほうが 少ない 時）
function sameLine(cmp) {
  const s = cmp.cand?.same;
  if (!s) return '';
  if (s.none) return '<div class="eqc-same muted">この装備は店の品（★1）なので、鍛えられない。</div>';
  const cap = s.capped ? `一番上の${esc(s.label)}まで` : `今の装備と同じだけ（${esc(cmp.cur.label)}）`;
  const vals = cmp.rows.filter((r) => r.candSame || r.curNow).map((r) => `<span class="eqc-sv">${esc(r.n)}${signed(r.candSame)}${arrow(r.dSame)}</span>`).join('');
  return `<div class="eqc-same"><div class="eqc-same-h">${cap}鍛えると</div><div class="eqc-same-v">${vals}</div></div>`;
}

// 第106回: らんの 見え方（コントローラーの L2・R2 で 切りかえ。menu.js の pickGear）
//   all … 今・もと の 両方（今までどおり）・now … 今の 強さだけ・base … もとの 強さだけ（せまい 画面で 横に 入りきらない 時）
export const EQC_VIEWS = [['all', '両方'], ['now', '今だけ'], ['base', 'もとだけ']];

// 装備の 画面（ui/gear-screen.js）: 1つの 強さを 1行で（「攻撃力 20 → 24 ↑4」）。もとの 強さは、鍛えて いて 今と ちがう 時だけ 小さく そえる
function compareLines(cmp, picked) {
  const base = cmp.rows.some((r) => r.curBase !== r.curNow || (picked && r.candBase !== r.candNow));
  const nums = (a, b, d) => (picked ? `<span class="eql-a">${a}</span><span class="eql-to">→</span><span class="eql-v">${b}</span>${arrow(d)}` : `<span class="eql-v">${a}</span>`);
  const rows = cmp.rows.map((r) => `<div class="eql"><span class="eql-n">${esc(r.n)}</span><span class="eql-now">${nums(r.curNow, r.candNow, r.dNow)}</span>${base ? `<span class="eql-base">もと ${nums(r.curBase, r.candBase, r.dBase)}</span>` : ''}</div>`).join('');
  return `${rows ? `<div class="eql-list">${rows}</div>` : '<div class="eqc-none muted">強さは変わらない</div>'}${sameLine(cmp)}${base ? '<div class="eqc-legend">もと＝鍛える前の強さ</div>' : ''}`;
}

// c … 装備する 人・slot … 部位・cur … 今の 装備・cand … えらんでいる 物（null: 外す・undefined: やめる など）
// view … らんの 見え方（EQC_VIEWS。はじめは all）。'line' … 1つの 強さを 1行で（表に しない）
export function equipCompareHtml(c, slot, cur, cand, view = 'all') {
  const showNow = view !== 'base';
  const showBase = view !== 'now';
  const span = showNow && showBase ? 2 : 1;
  const off = cand === null;
  const pick = cand === undefined ? undefined : cand;
  const cmp = gearCompare(c, slot, cur || null, pick || null);
  if (view === 'line') return compareLines(cmp, pick !== undefined);
  const head = `<div class="eqc-head">${card(c, '今の装備', cur, 'cur')}<div class="eqc-to">→</div>${pick === undefined ? '<div class="eqc-card new empty"><div class="eqc-cap">選んだ物</div><div class="eqc-name muted">－</div></div>' : card(c, off ? '外すと' : 'これにすると', pick, 'new', '外す')}</div>`;
  if (pick === undefined) {
    const rows = cmp.rows.map((r) => `<tr><th>${esc(r.n)}</th>${showNow ? `<td>${signed(r.curNow)}</td>` : ''}${showBase ? `<td class="eqc-b">${signed(r.curBase)}</td>` : ''}</tr>`).join('');
    return `${head}${rows ? `<table class="eqc-tbl one"><thead><tr><th></th>${showNow ? '<th>今</th>' : ''}${showBase ? '<th class="eqc-b">もと</th>' : ''}</tr></thead><tbody>${rows}</tbody></table>` : ''}${legend()}`;
  }
  if (!cmp.rows.length) return `${head}<div class="eqc-none muted">強さは変わらない</div>${legend()}`;
  const rows = cmp.rows.map((r) => `<tr><th>${esc(r.n)}</th>${showNow ? `<td>${signed(r.curNow)}</td>` : ''}${showBase ? `<td class="eqc-b">${signed(r.curBase)}</td>` : ''}`
    + `${showNow ? `<td class="eqc-new">${signed(r.candNow)}${arrow(r.dNow)}</td>` : ''}${showBase ? `<td class="eqc-b eqc-new">${signed(r.candBase)}${arrow(r.dBase)}</td>` : ''}</tr>`).join('');
  const sub = (cls) => `${showNow ? `<th${cls ? ` class="${cls}"` : ''}>今</th>` : ''}${showBase ? `<th class="eqc-b${cls ? ` ${cls}` : ''}">もと</th>` : ''}`;
  const cs = span > 1 ? ' colspan="2"' : '';
  const table = `<table class="eqc-tbl"><thead><tr><th></th><th${cs}>今の装備</th><th${cs} class="eqc-new">${off ? '外すと' : 'これ'}</th></tr>`
    + `<tr class="eqc-sub-h"><th></th>${sub('')}${sub('eqc-new')}</tr></thead>`
    + `<tbody>${rows}</tbody></table>`;
  return `${head}${table}${sameLine(cmp)}${legend()}`;
}

function legend() {
  return '<div class="eqc-legend">今＝鍛え・★・わくの効果をふくむ強さ　もと＝鍛える前の強さ</div>';
}
