





const CSS = `
.b-mem .sts .bm.bs { color: #b8f0ff; background: rgba(40, 140, 200, 0.22); }
.b-mem .sts .bm.cn { color: #ffb070; background: rgba(160, 70, 0, 0.3); }
`;
if (typeof document !== 'undefined' && !document.getElementById('r134-state-css')) {
const s = document.createElement('style');
s.id = 'r134-state-css';
s.textContent = CSS;
document.head.append(s);
}


export const R134_COLORS = { bs: ['#08283a', '#b8f0ff'], cn: ['#3a1a04', '#ffb070'], tg: ['#3a0606', '#ff8a8a'], chg: ['#3a1a04', '#ffb070'] };


export const hidesEva = (a) => !!a?.bunshin;


export function stateMarks(a) {
const out = [];
if (!a?.alive) return out;
if (a.bunshin) out.push({ text: `分身${a.bunshin < 9 ? a.bunshin : ''}`, cls: 'bs' });
if (a.clones?.n > 0) out.push({ text: `分身×${a.clones.n}`, cls: 'bs' });

if (a.stance === 'counter') out.push({ text: '反撃', cls: 'cn' });
if (a.side === 'enemy' && a.telegraph) out.push({ text: a.chantSpell && a.chant !== null && a.chant !== undefined ? '呪文' : '前触れ', cls: 'tg' });
if (a.barrierN > 0) out.push({ text: `バリア${a.barrierN}`, cls: 'cv' });
if (a.kenkiN > 0) out.push({ text: `剣気${a.kenkiN}`, cls: 'up' });
if (a.twinN > 0) out.push({ text: `二重${a.twinN}`, cls: 'up' });
if (a.yomiOn) out.push({ text: '先読み', cls: 'dn' });
return out;
}
