




export const FAV_AUTO_LABEL = 'お任せの並びにもどす';
export const FAV_AUTO_INFO = '呪文と技それぞれ、回復→強くする・弱くする→攻撃1体→攻撃全体→そのほかの順に並べる。同じ種類の中は消費MPの少ない順。';
export const FAV_SORT_LABEL = '並び替え';

const CSS = `
.menu.fav-grid .item.fav-auto { grid-column: 1 / -1; justify-content: center; border-style: dashed; border-color: rgba(255, 214, 107, 0.6); color: var(--accent); min-height: 2em; margin-top: 0.2em; }
.menu.fav-grid .item.fav-auto.dis { opacity: 0.45; }
.b-cmd .menu .item.fav-grab { background: rgba(255, 214, 107, 0.32); border-color: #fff; box-shadow: 0 0 0 3px var(--accent), 0 0 12px rgba(255, 214, 107, 0.8); }
.b-cmd .menu .item.fav-dim { opacity: 0.4; }
`;

export function addR120Css() {
if (typeof document === 'undefined' || document.getElementById('r120-css')) return;
const st = document.createElement('style');
st.id = 'r120-css';
st.textContent = CSS;
document.head.append(st);
}

addR120Css();
