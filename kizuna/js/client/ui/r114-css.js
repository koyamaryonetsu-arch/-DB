



const CSS = `
.b-tabs .bt.bt-fav { font-weight: bold; }
.b-tabs .bt.bt-other { color: var(--text, #fff); border-style: dashed; }
.b-tabs .bt-olabel { flex: none; align-self: center; color: var(--muted); font-size: calc(var(--fs-small) * 0.82); padding: 0 0.1em 0 0.35em; border-left: 1px dotted rgba(255, 255, 255, 0.35); white-space: nowrap; }
.b-cmd .menu .item .favmk { color: var(--accent); margin-right: 0.15em; font-size: 0.85em; }
.fav-count { color: var(--accent); font-size: var(--fs-small); margin: 0 0 0.3em; }
.fav-count .fc-job { color: var(--text, #fff); }
`;

export function addR114Css() {
if (typeof document === 'undefined' || document.getElementById('r114a1-css')) return;
const st = document.createElement('style');
st.id = 'r114a1-css';
st.textContent = CSS;
document.head.append(st);
}

addR114Css();
