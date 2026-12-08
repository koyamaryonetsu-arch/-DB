// 第118回 R3 の CSS（docs/plan-r118-trim.md の M1・M9）。css/style.css は ほかの 人も かえるので、ここで 入れる
//   ・メニューの「冒険」「設定」の 中の 一覧（.grp-view。client/ui/menu.js の groupView）と 下の 見本（.grp-detail）
//   ・呪文と技の「回復」の いちばん 上の まんたん（.sk-fullheal）
//   ・星の神殿の 転職の 段の 見出し（.job-tier。client/ui/services.js の jobUI）・作品の 職業の 小さな 見出し（.job-work-h）
const CSS = `
.grp-view { display: flex; flex-direction: column; gap: 0.4em; min-height: 100%; }
.grp-view > .menu { flex: none; }
.grp-view .grp-detail { flex: 1 1 auto; min-height: 6em; max-height: min(46vh, 420px); overflow-y: auto; margin-top: 0.2em; border-top: 1px dotted rgba(255, 255, 255, 0.25); padding-top: 0.4em; }
.grp-view .grp-detail .pv-box h3:first-child { margin-top: 0; }
.grp-mini { padding: 0.12em 0; line-height: 1.5; }
.grp-mini .gn { color: var(--accent); font-weight: bold; }
.grp-mini.has-new .gn::after { content: '●'; color: #ff6b6b; font-size: 0.7em; margin-left: 0.25em; vertical-align: 0.2em; }
.menu .item.sk-fullheal .l { font-weight: bold; }
.menu .item.sk-fullheal .tag.full { color: var(--accent); border-color: var(--accent); }
.quest-full > .menu { margin-bottom: 0.4em; }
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
