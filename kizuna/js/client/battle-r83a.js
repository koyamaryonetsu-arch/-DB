





import { SAKUSEN, sakusenSet, sakusenPct } from '../shared/battle-r83a.js?v=d0c8a3112ff6';

const CSS = `
.b-mem .sts .bm.sk { color: var(--sk, #ff8a5a); background: rgba(20, 20, 40, 0.55); font-weight: bold; }
.menu .sk-dot { display: inline-block; width: 0.8em; height: 0.8em; border-radius: 2px; margin-right: 0.35em; vertical-align: -0.05em; border: 1px solid rgba(255,255,255,0.7); }
`;
if (typeof document !== 'undefined' && !document.getElementById('r83a-plan-css')) {
const s = document.createElement('style');
s.id = 'r83a-plan-css';
s.textContent = CSS;
document.head.append(s);
}


export function r83aMarks(a) {
const out = [];
if (!a?.alive) return out;
const p = a.r83aPlan;
if (p && SAKUSEN[p.kind]) out.push({ text: `${SAKUSEN[p.kind].mark}${p.pct}%`, cls: 'sk', color: SAKUSEN[p.kind].color });
if (a.r83aSaki) out.push({ text: '先読み', cls: 'up' });
if (a.r83aHata) out.push({ text: '旗', cls: 'up' });
if (a.r83aSeal) out.push({ text: `ふうじ${a.r83aSeal}`, cls: 'dn' });
return out;
}


export function paintPlanMarks(box, a) {
const m = r83aMarks(a).find((x) => x.cls === 'sk');
if (!m) return;
for (const sp of box.querySelectorAll('.bm.sk')) sp.style.setProperty('--sk', m.color);
}


export function sakusenMenu(view, a, id, back) {
const set = sakusenSet(a);
const cur = a.r83aPlan?.kind;
const pct = Math.round(sakusenPct(a) * 100);
const items = set.map((k) => ({
html: `<span class="sk-dot" style="background:${SAKUSEN[k].color}"></span>${SAKUSEN[k].name}${k === cur ? '<span class="tag slv">今</span>' : ''}`,
right: `${pct}%`,
value: k,
}));
if (!items.length) return view.send({ type: 'ability', id });
const start = Math.max(0, set.indexOf(cur));
view.showMenu(items, (it) => view.send({ type: 'ability', id, sakusen: it.value }), back, 'どの作戦にする？', (it) => {
if (!it) return;
view.info(`${SAKUSEN[it.value].name}：${SAKUSEN[it.value].desc}（${pct}%）。自分が倒れるか、作戦を変えるまで、ずっと効く。`);
}, start);
}
