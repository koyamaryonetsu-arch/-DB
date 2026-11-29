// 第106回: コントローラーの 操作を そろえた 時の CSS（css/style.css は ほかの 人も かえるので、ここで 入れる。よみこんだ ときに 1回だけ）
//   ・道具の 場所の タブ（.item-tabs .slot。装備品の うしろ。2行に なっても 字が 切れない）
//   ・転職の「だれが転職する？ ◀ 名前 ▶」の 帯（.job-band）
//   ・装備の くらべる まどの らんの 切りかえ（.eqc-view。L2・R2）
const CSS = `
/* 道具の タブ: 場所の タブは 少し 小さく、点線の わく（装備品の 中の 分け方 と わかる ように） */
.items-view > .item-tabs { row-gap: 0.25em; }
.items-view > .item-tabs .btn { white-space: nowrap; flex: none; }
.items-view > .item-tabs .btn.slot { border-style: dashed; padding: 0.1em 0.5em; color: var(--muted); }
.items-view > .item-tabs .btn.slot.sel { color: #fff; border-style: solid; }
.items-view > .pad-hint { flex: none; margin: 0 0 0.2em; }

/* 転職の 帯（画面の 上。タップで 前・次の 人） */
.job-band { display: flex; align-items: center; justify-content: center; gap: 0.5em; flex-wrap: wrap; flex: none; margin: 0 0 0.35em; padding: 0.3em 0.6em; }
.job-band .jb-q { color: var(--muted); font-size: var(--fs-small); white-space: nowrap; }
.job-band .jb-name { color: var(--accent); font-weight: bold; white-space: nowrap; min-width: 4em; text-align: center; }
.job-band .jb-btn { min-height: 0; padding: 0.15em 0.7em; font-size: 1em; }
.job-band .jb-n { color: var(--muted); font-size: var(--fs-small); white-space: nowrap; }
.job-band .jb-note { flex-basis: 100%; text-align: center; color: var(--muted); font-size: var(--fs-small); }
.job-band .jb-key { flex-basis: 100%; text-align: center; color: var(--muted); font-size: 0.72em; }

/* 装備の くらべる まど: らんの 切りかえ（L2・R2。コントローラーの 時だけ 出る） */
.eq-compare .eqc-view { font-size: 0.72em; color: var(--muted); margin: 0.2em 0 0; text-align: right; }
.eq-compare .eqc-view b { color: var(--accent); font-weight: normal; }
`;

export function addR106Css() {
  if (typeof document === 'undefined' || !document.head || document.getElementById?.('r106-css')) return;
  const st = document.createElement('style');
  st.id = 'r106-css';
  st.textContent = CSS;
  document.head.append(st);
}

addR106Css();
