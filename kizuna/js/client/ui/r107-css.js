

import { HIRA_CSS } from './hira-view.js?v=9507974a6014';

const CSS = `
.skills-view .sk-head > .tabs .btn { white-space: nowrap; }
${HIRA_CSS}`;

export function addR107Css() {
if (typeof document === 'undefined' || !document.head || document.getElementById?.('r107-css')) return;
const st = document.createElement('style');
st.id = 'r107-css';
st.textContent = CSS;
document.head.append(st);
}

addR107Css();
