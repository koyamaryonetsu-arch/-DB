// 第107回: 呪文・技の 上の タブと ひらめき技の 色分けの CSS（第119回 R6: 覚えた技の 見方 2つの タブは なくした）
//   （css/style.css は ほかの 人も かえるので、ここで 入れる。よみこんだ ときに 1回だけ。docs/plan-r107-grid.md）
import { HIRA_CSS } from './hira-view.js?v=a3984d5a74f6';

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
