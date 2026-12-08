// 第120回 R10（お気に入り 16＋16・お任せの 並び・戦いの 中の 並び替え）の 文と CSS。css/style.css は ほかの 人も かえるので、ここで 入れる
//   ・メニューの お気に入りの「お任せの並びにもどす」（client/ui/menu.js の skillsView）
//   ・戦いの ★お気に入りの「並び替え」（client/battle-fav.js）
// docs/plan-r114-skills-kanji.md の「R10の 実装メモ」

export const FAV_AUTO_LABEL = 'お任せの並びにもどす';
export const FAV_AUTO_INFO = '呪文と技それぞれ、回復→強くする・弱くする→攻撃1体→攻撃全体→そのほかの順に並べる。同じ種類の中は消費MPの少ない順。';
export const FAV_SORT_LABEL = '並び替え';

const CSS = `
.menu.fav-grid .item.fav-auto { grid-column: 1 / -1; justify-content: center; border-style: dashed; border-color: rgba(255, 214, 107, 0.6); color: var(--accent); min-height: 2em; margin-top: 0.2em; }
.menu.fav-grid .item.fav-auto.dis { opacity: 0.45; }
.b-tabs .bt.bt-sort { color: var(--accent); border-style: dashed; }
.b-tabs.fav-sorting { gap: 0.2em; }
.b-tabs.fav-sorting .bt { min-width: 2.2em; }
.b-tabs.fav-sorting .bt.bt-put { color: var(--accent); border-color: var(--accent); font-weight: bold; }
.b-tabs .bt-slabel { flex: none; align-self: center; color: var(--accent); font-size: calc(var(--fs-small) * 0.82); padding: 0 0.3em; white-space: nowrap; }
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
