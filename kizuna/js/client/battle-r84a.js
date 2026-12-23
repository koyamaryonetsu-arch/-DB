





import { reiOf, reiNeed } from '../shared/battle-r84a.js?v=fa5bfdad8296';

const CSS = `
.b-mem .sts .bm.rei { color: #8ad8ff; background: rgba(20, 40, 80, 0.6); font-weight: bold; }
.b-mem .sts .bm.rei.zero { color: #9aa0b8; background: rgba(20, 20, 40, 0.55); font-weight: normal; }
.menu .tag.rei { color: #8ad8ff; border-color: #5ab0f0; }
`;
if (typeof document !== 'undefined' && !document.getElementById('r84a-rei-css')) {
const s = document.createElement('style');
s.id = 'r84a-rei-css';
s.textContent = CSS;
document.head.append(s);
}


export const reiView = (a) => (a?.r84aRei && a.r84aRei.max > 0 ? a.r84aRei : null);


export function r84aMarks(a) {
const out = [];
if (!a?.alive) return out;
const r = reiView(a);

if (r && !(r.other && r.n >= r.max)) out.push({ text: `霊丸${r.n}`, cls: r.n > 0 ? 'rei' : 'rei zero' });
if (a.r84aNakama) out.push({ text: `仲間${a.r84aNakama}`, cls: 'up' });
if (a.r84aRise) out.push({ text: `本気${a.r84aRise}`, cls: 'up' });
return out;
}


export function reiTag(ab) {
const r = reiOf(ab);
if (!r) return '';
return `<span class="tag rei">${r.all ? '丸全部' : `丸${reiNeed(ab)}`}</span>`;
}


export function reiBlock(a, ab) {
const need = reiNeed(ab);
if (!need) return null;
const r = reiView(a);
if (!r) return '霊丸をうてない';
if (r.n >= need) return null;
return r.n <= 0 ? '霊丸がもうない（霊力をためると、もどる）' : `霊丸が${need}発いる（残り${r.n}発）`;
}
