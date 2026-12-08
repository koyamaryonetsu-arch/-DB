// 第118回 R3 の CSS（docs/plan-r118-trim.md の M9）。css/style.css は ほかの 人も かえるので、ここで 入れる
//   （第119回 R6: M1 の メニューの「冒険」「設定」の 一覧・まんたんの 行の CSS は、メニューを 前の 19こに もどした ので けした）
//   ・星の神殿の 転職の 段の 見出し（.job-tier。client/ui/services.js の jobUI）・作品の 職業の 小さな 見出し（.job-work-h）
const CSS = `
.job-list .menu .item.job-tier { margin-top: 0.25em; border-bottom: 1px solid rgba(255, 214, 107, 0.35); }
.job-list .menu .item.job-tier .l { color: var(--accent); font-weight: bold; letter-spacing: 0.04em; }
.job-list .menu .item.job-tier .jt-mark { display: inline-block; width: 1.3em; color: var(--muted); }
.job-list .menu .item.job-tier .tag { font-weight: normal; letter-spacing: 0; }
.job-list .menu .item.job-tier .r { color: var(--muted); font-size: var(--fs-small); }
.job-list .menu .item.job-in .l { padding-left: 0.9em; }
.job-list .menu .hdr.job-work-h { color: var(--muted); font-size: var(--fs-small); padding: 0.2em 0 0 1.3em; border: 0; }
`;

export function addR118Css() {
  if (typeof document === 'undefined' || document.getElementById('r118r3-css')) return;
  const st = document.createElement('style');
  st.id = 'r118r3-css';
  st.textContent = CSS;
  document.head.append(st);
}

addR118Css();
