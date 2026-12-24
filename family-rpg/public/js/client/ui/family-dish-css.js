// 第147回: わが家の一品の 画面の CSS（ui/family-dish.js）
import { el } from './dom.js';

const CSS = `
.fd { position: absolute; inset: calc(6px + var(--safe-t)) calc(6px + var(--safe-r)) calc(6px + var(--safe-b)) calc(6px + var(--safe-l)); max-width: 1080px; max-height: 840px; margin: auto; padding: 8px; overflow: hidden; display: grid; gap: 6px; background: #1c0f0a;
  grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto minmax(150px, 34%) auto minmax(0, 1fr) auto; }
.fd-top { color: var(--accent); font-weight: bold; text-align: center; }
.fd-tabs { display: flex; gap: 4px; } .fd-tab { flex: 1; min-width: 0; min-height: 34px; padding: 0 0.1em; font: inherit; font-size: 0.8em; color: #d8c4a8; background: #3a2216; border: 1px solid #7a5638; border-radius: 6px; white-space: nowrap; }
.fd-tab b { color: #ffd66b; margin-right: 0.25em; } .fd-tab.on { background: #b8621e; color: #fff; border-color: #ffe0a0; font-weight: bold; }
.fd-stage { position: relative; min-height: 0; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 42%, #8a4a22, #3a1c10 72%); border: 1px solid #a8784a; }
.fd-light { position: absolute; inset: 0; background: radial-gradient(ellipse 42% 34% at 50% 56%, rgba(255, 232, 170, 0.55), transparent); }
.fd-big { position: relative; flex: 1 1 auto; min-height: 0; max-width: 92%; object-fit: contain; } .fd-big.pop { animation: fd-pop 0.28s ease-out; } @keyframes fd-pop { 0% { transform: scale(0.86); } 60% { transform: scale(1.06); } }
.fd-label { position: relative; flex: none; font-size: 0.86em; color: #ffe8c0; line-height: 1.4; } .fd-name { position: relative; flex: none; font-weight: bold; color: #fff; line-height: 1.3; min-height: 1.3em; margin-bottom: 2px; }
.fd-ask { text-align: center; font-weight: bold; color: #ffe8c0; } .fd-ask.no { animation: fd-no 0.3s; color: #ffb070; } @keyframes fd-no { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
.fd-body { min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 4px; }
.fd .menu.fd-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(max(76px, 21.5%), 1fr)); gap: 8px; max-height: none; overflow: visible; }
.fd .fd-grid .item { padding: 0; margin: 0; min-height: 0; border: 0; background: none; display: block; border-radius: 9px; transition: transform 0.1s; } .fd .fd-grid .item::before { display: none; } .fd .fd-grid .item > .l { display: block; width: 100%; padding: 0; }
.fd .fd-grid .item.sel { box-shadow: 0 0 0 3px #fff, 0 0 14px 4px rgba(255, 220, 140, 0.8); transform: scale(1.05); z-index: 1; position: relative; }
.fd-t { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 96px; padding: 4px 2px; border-radius: 9px; background: linear-gradient(#6a3c20, #3a2014); border: 2px solid #8a6040; } .fd-t.on { background: linear-gradient(#c8782a, #7a4018); border-color: #ffe0a0; }
.fd-t img { flex: 1 1 auto; min-height: 0; max-width: 100%; object-fit: contain; } .fd-t .n { flex: none; font-size: 0.7em; line-height: 1.2; text-align: center; color: #fff; } .fd-q { flex: 1; font-size: 2.2em; line-height: 1.6; color: #ffd66b; font-weight: bold; }
.fd-ck { display: none; position: absolute; right: 4px; top: 2px; color: #fff; font-weight: bold; text-shadow: 0 0 3px #000; } .fd-t.on .fd-ck { display: block; }
.fd .menu.fd-names { max-height: none; overflow: visible; gap: 8px; } .fd .fd-names .item { min-height: 48px; justify-content: center; text-align: center; border: 1px solid #8a6040; border-radius: 8px; background: #4a2a18; padding: 0.2em 0.4em; } .fd .fd-names .item::before { display: none; }
.fd .fd-names .item.sel { box-shadow: 0 0 0 3px #fff; } .fd .fd-names .item.on { background: #b8621e; } .fd .fd-names .item.fd-act { background: #20304a; border-color: #6a8ab8; }
.fd-foot { display: flex; gap: 8px; } .fd-foot .btn { min-height: 46px; min-width: 6em; } .fd-foot .fd-next { flex: 1; font-size: 1.08em; font-weight: bold; color: #1a1000; background: linear-gradient(#ffe08a, #e8a92a); border-color: #fff; }
.fd-end { position: absolute; inset: 0; z-index: 3; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 14px; background: radial-gradient(circle at 50% 44%, #a85a1e, #2a120a 78%); overflow: hidden; }
.fd-rays { position: absolute; left: 50%; top: 44%; width: 190vmax; height: 190vmax; margin: -95vmax; background: repeating-conic-gradient(rgba(255, 224, 140, 0.16) 0 9deg, transparent 9deg 18deg); animation: fd-turn 40s linear infinite; pointer-events: none; } @keyframes fd-turn { to { transform: rotate(1turn); } }
.fd-end > * { position: relative; } .fd-end > .fd-rays { position: absolute; } .fd-h { font-size: 1.35em; font-weight: bold; color: #ffe27a; text-shadow: 0 2px 4px #000; } .fd-end .fd-big { flex: 0 1 auto; max-height: 46%; } .fd-nm2 { font-size: 1.5em; font-weight: bold; color: #fff; text-shadow: 0 2px 4px #000; text-align: center; } .fd-by { font-size: 0.84em; color: #ffe8c0; text-align: center; }
.fd-end .menu { width: min(100%, 420px); margin-top: 6px; } .fd-end .menu .item { min-height: 48px; justify-content: center; text-align: center; border: 1px solid #ffe0a0; border-radius: 8px; background: #4a2a18; } .fd-end .menu .item::before { display: none; } .fd-end .menu .item.main { background: linear-gradient(#ffe08a, #e8a92a); color: #1a1000; font-weight: bold; } .fd-end .menu .item.sel { box-shadow: 0 0 0 3px #fff; } .fd-end .menu .item.wait { opacity: 0.6; }
.fd-prof { margin-top: 0.6em; } .fd-prof .me { display: flex; align-items: center; gap: 0.6em; } .fd-prof .me img { width: 84px; height: 84px; object-fit: contain; } .fd-prof .nm { font-weight: bold; } .fd-prof .fam { display: flex; flex-wrap: wrap; gap: 6px 10px; margin-top: 4px; } .fd-prof .one { width: 7.6em; text-align: center; line-height: 1.25; } .fd-prof .one img { width: 56px; height: 56px; object-fit: contain; }
@media (orientation: portrait) { .fd .menu.fd-grid.few { grid-template-columns: repeat(3, minmax(0, 1fr)); } .few .fd-t { height: min(12.8vh, 130px); } .few .fd-t .n { font-size: 0.82em; } }
@media (orientation: landscape) {
  .fd { grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); grid-template-rows: auto auto minmax(0, 1fr) auto; }
  .fd-top { grid-area: 1 / 1 / 2 / 2; } .fd-tabs { grid-area: 1 / 2 / 2 / 3; } .fd-stage { grid-area: 2 / 1 / 5 / 2; } .fd-ask { grid-area: 2 / 2 / 3 / 3; } .fd-body { grid-area: 3 / 2 / 4 / 3; } .fd-foot { grid-area: 4 / 2 / 5 / 3; } .fd-foot .btn { min-height: 40px; }
  .fd-end { gap: 4px; padding: 8px; } .fd-end .fd-big { max-height: 44%; }
}
@media (min-width: 900px) and (min-height: 600px) { .fd-t { height: 122px; } .fd .menu.fd-grid { grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); } .fd-t .n { font-size: 0.8em; } .fd-name { font-size: 1.2em; } }
`;
export function dishCss() {
  if (document.getElementById('fd-css')) return;
  document.head.append(el('style', { id: 'fd-css', text: CSS }));
}
