



import { ITEMS } from '../../shared/data/items.js?v=a8f9a6908581';
import { fxListOf, fxShort } from '../../shared/data/gear-fx.js?v=a8f9a6908581';
import { gearCompare, forgeLabel } from '../../shared/gear-base.js?v=a8f9a6908581';
import { esc } from './dom.js?v=a8f9a6908581';
import { rareNameHtml } from './rarity.js?v=a8f9a6908581';

import { r88Short, setLine } from '../../shared/gear-r88-view.js?v=a8f9a6908581';

const signed = (v) => (v > 0 ? `+${v}` : `${v}`);
const arrow = (d) => (d > 0 ? `<span class="eqc-d up">↑${d}</span>` : d < 0 ? `<span class="eqc-d down">↓${-d}</span>` : '<span class="eqc-d same">＝</span>');


function subLine(c, id) {
if (!id) return '';
const parts = [];
const f = forgeLabel(id);
parts.push(f ? `鍛え ${f}` : '鍛えていない');
const fx = fxShort(fxListOf(c, id));
if (fx) parts.push(`わく ${fx}`);
const w = r88Short(id);

if (w) parts.push(`${ITEMS[ITEMS[id]?.base || id]?.src === 'job5' ? '職業の力' : '作品の力'} ${w}`);
const st = setLine(id, c);
if (st) parts.push(`そろい ${st}`);
return parts.join('・');
}

function card(c, cap, id, cls, none = 'なし') {
const name = id && ITEMS[id] ? rareNameHtml(id) : esc(none);
return `<div class="eqc-card ${cls}"><div class="eqc-cap">${esc(cap)}</div><div class="eqc-name">${name}</div><div class="eqc-sub">${esc(subLine(c, id))}</div></div>`;
}


function sameLine(cmp) {
const s = cmp.cand?.same;
if (!s) return '';
if (s.none) return '<div class="eqc-same muted">この装備は店の品（★1）なので、鍛えられない。</div>';
const cap = s.capped ? `一番上の${esc(s.label)}まで` : `今の装備と同じだけ（${esc(cmp.cur.label)}）`;
const vals = cmp.rows.filter((r) => r.candSame || r.curNow).map((r) => `<span class="eqc-sv">${esc(r.n)}${signed(r.candSame)}${arrow(r.dSame)}</span>`).join('');
return `<div class="eqc-same"><div class="eqc-same-h">${cap}鍛えると</div><div class="eqc-same-v">${vals}</div></div>`;
}



export const EQC_VIEWS = [['all', '両方'], ['now', '今だけ'], ['base', 'もとだけ']];



export function equipCompareHtml(c, slot, cur, cand, view = 'all') {
const showNow = view !== 'base';
const showBase = view !== 'now';
const span = showNow && showBase ? 2 : 1;
const off = cand === null;
const pick = cand === undefined ? undefined : cand;
const cmp = gearCompare(c, slot, cur || null, pick || null);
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
