








const CSS = `
.b-mem .sts .bm.oni { color: #ff8a7a; background: rgba(220, 30, 30, 0.25); font-weight: bold; }
.b-mem .sts .bm.oak { color: #ffe0a0; background: rgba(255, 60, 20, 0.35); }
`;
if (typeof document !== 'undefined' && !document.getElementById('r83b-css')) {
const s = document.createElement('style');
s.id = 'r83b-css';
s.textContent = CSS;
document.head.append(s);
}


export function r83bMarks(a) {
const out = [];
if (a?.side !== 'ally' || a.alive === false) return out;
if (a.oni > 0) out.push({ text: `鬼の手+${a.oni}%`, cls: 'oni' });
if (a.oniAwake > 0) out.push({ text: `覚醒${a.oniAwake}`, cls: 'oak' });
if (a.teShield) out.push({ text: '体をはる', cls: 'up' });
return out;
}


export function r83bPresent(view, ev) {
const g = view.game;
if (ev.oniOn) {
view.glowStatus(ev.oniOn, '#ff3a2a');
view.banner('鬼の手！', 'danger');
g.audio.sfx('warn');
} else if (ev.oniUp) view.glowStatus(ev.oniUp, '#ff6a4a');
if (ev.oniOff) view.glowStatus(ev.oniOff, '#ffffff');
if (ev.r83bCover) {
view.banner('先生が、かばった！', 'combo');
view.glowStatus(ev.r83bCover.by, '#9ad8ff');
view.glowStatus(ev.r83bCover.to, '#fff2a8');
}
}
