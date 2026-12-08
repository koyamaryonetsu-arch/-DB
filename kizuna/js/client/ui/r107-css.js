// 第107回: 呪文・技の 上の タブ（覚えた技の 見方 2つ）と ひらめき技の 色分けの CSS
//   （css/style.css は ほかの 人も かえるので、ここで 入れる。よみこんだ ときに 1回だけ。docs/plan-r107-grid.md）
import { HIRA_CSS } from './hira-view.js?v=71877288ec11';

const CSS = `
/* 覚えた技のタブ：「覚えた技」の中に見方の2つ（種類・職業）。L・Rでもこのじゅんに回る */
.skills-view .sk-head .tabs .sk-learn-tab { display: inline-flex; align-items: stretch; gap: 0; border: 1px solid var(--line); border-radius: 4px; background: #0e1030; flex: none; }
.skills-view .sk-head .tabs .sk-learn-tab.sel { border-color: var(--accent); }
.skills-view .sk-head .tabs .sk-learn-tab > .btn { border: 0; border-radius: 0; background: transparent; white-space: nowrap; }
.skills-view .sk-head .tabs .sk-learn-tab > .slt-l { padding-right: 0.45em; }
.skills-view .sk-head .tabs .sk-learn-tab > .slt-v { padding: 0.1em 0.55em; border-left: 1px dashed var(--line); color: var(--muted); }
.skills-view .sk-head .tabs .sk-learn-tab > .slt-v.sel { color: var(--accent); background: rgba(255, 214, 107, 0.16); }
.skills-view .sk-head .tabs .sk-learn-tab.sel > .slt-l { color: var(--accent); background: #22254f; }
.skills-view .sk-head > .tabs .btn { white-space: nowrap; }
.skills-view .sk-head .lv-bar .lv-now { font-size: 0.8em; color: var(--muted); }
${HIRA_CSS}`;

export function addR107Css() {
  if (typeof document === 'undefined' || !document.head || document.getElementById?.('r107-css')) return;
  const st = document.createElement('style');
  st.id = 'r107-css';
  st.textContent = CSS;
  document.head.append(st);
}

addR107Css();
