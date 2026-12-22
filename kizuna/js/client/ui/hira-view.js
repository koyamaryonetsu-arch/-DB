







import { HIRAMEKI } from '../../shared/data/hirameki.js?v=a8f9a6908581';
import { hiraProgress } from '../../shared/stats.js?v=a8f9a6908581';
import { abilityFor } from '../../shared/ability-label.js?v=a8f9a6908581';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));


export function hiraTier(c, id, known) {
if (known.has(id)) return 'got';
return hiraProgress(c, id) >= 1 ? 'near' : 'grow';
}


export function hiraReqState(have, need) {
if (have >= need) return 'ok';
return have * 2 >= need ? 'half' : 'low';
}



export function hiraReqs(c, id, known) {
const use = c?.skillUse || {};
return Object.entries(HIRAMEKI[id]?.from || {}).map(([k, n]) => {
const seen = k === '@atk' || known.has(k) || use[k] > 0;
const name = k === '@atk' ? '普通の攻撃' : seen ? abilityFor(k, c)?.name || '？？？' : '？？？';
const have = Math.min(use[k] || 0, n);
return { k, name, seen, have, need: n, st: hiraReqState(have, n), left: Math.max(0, n - have) };
});
}


export function hiraReqText(r, tier) {
const cnt = `${r.name} ${r.seen ? r.have : '?'}/${r.need}回`;
return tier === 'grow' && r.seen && r.left > 0 ? `${cnt}（あと${r.left}回）` : cnt;
}



export function hiraRow(c, id, known, { whoText = '', brief = '' } = {}) {
const a = abilityFor(id, c);
const tier = hiraTier(c, id, known);
const reqs = hiraReqs(c, id, known);
const tag = tier === 'got' ? '<span class="tag good">ひらめいた</span>' : tier === 'near' ? '<span class="tag gold">もうすぐ！</span>' : '';

const q = reqs.map((r) => `<span class="hq${tier === 'grow' ? ` hq-${r.st}` : ''}">${esc(hiraReqText(r, tier))}</span>`).join('　');
return {
tier,
reqs,
cls: `hira-${tier}${tier === 'got' ? '' : ' locked'}`,
html: `<span class="nm">${tier === 'got' ? esc(a.name) : '？？？？'}</span>${tag}<span class="ln hira-q">${q}</span>${whoText ? `<span class="ln gold">${esc(whoText)}</span>` : ''}${tier === 'got' && brief ? `<span class="ln muted">${esc(brief)}</span>` : ''}`,
};
}


export const HIRA_LEGEND_HTML = '<span>色の見方：<span class="hl-near">金色</span>…もうすぐひらめく</span>　<span><span class="hl-grow">うすい色</span>…もっと使う</span>　<span>（回数の<span class="hq-ok">緑</span>…たりた・<span class="hq-half">金色</span>…半分こえた）</span>';


export const HIRA_CSS = `
.menu .item.sk-row.locked.hira-near .nm, .combo-row.hira-near .nm { color: var(--accent); }
.menu .item.sk-row.locked.hira-near .hq, .combo-row.hira-near .hq { color: var(--accent); }
.menu .item.sk-row.locked.hira-grow .nm, .combo-row.hira-grow .nm { color: var(--muted); }
.menu .item.sk-row .hira-q .hq, .combo-row .hira-q .hq { white-space: nowrap; }
.hq-ok { color: var(--good); }
.hq-half { color: var(--accent); }
.hq-low { color: rgba(255, 255, 255, 0.58); }
.hira-legend { font-size: 0.74em; color: #d8d6ee; margin: 0.1em 0 0.3em; line-height: 1.4; }
.hira-legend span { white-space: nowrap; }
.hira-legend .hl-near { color: var(--accent); }
.hira-legend .hl-grow { color: var(--muted); text-decoration: underline dotted; }
`;
