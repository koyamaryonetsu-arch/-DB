// 低い 横長の 画面（スマホの 横持ち）の メニュー・店・酒場・HUD の 形。縦持ち・PC・タブレットは 変えない
//   直した こと: 窓の 下が 画面から はみ出して 最後の 行が 切れる・右の 窓が 細くて 字が 1〜3字ごとに 折れる・店の 一覧が 1行しか 見えない
//   ・メニュー … 画面の 上下 いっぱい。上の HP・MP は 低く（1〜3人は 横に、4人からは 縦持ちと おなじ 並び）
//   ・コマンドを 選んだ 後 … 縦持ちと おなじ ように、コマンドの 一覧を かくして「← もどる ＋ 名前」だけに。中の 画面は はば いっぱい
//   ・店・預かり所 … 一覧と 説明を 左右に（はばが 700 より せまくても）。いくつ 買うかの 窓は 低く
//   ・酒場・転職 … 画面の 下まで。うしろの HUD は かくす
//   ほかの CSS（style.css・ui/*-css.js・ui/wagon.js）より 強く する ため、どれも #ui から 書く。test/land-menu.test.js が 見張る
export const LOW = '(orientation: landscape) and (max-height: 520px)';
const CSS = `
@media ${LOW} {
  /* メニューの 窓: 上下 いっぱい。中の 窓は のこりの 高さに おさめて、あふれたら 中で 送る */
  #ui .fmenu-panel { top: calc(var(--safe-t) + 6px); height: calc(100% - 12px - var(--safe-t) - var(--safe-b)); max-height: none; }
  #ui .fmenu-panel .fmenu { grid-template-columns: fit-content(57%) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); gap: 6px; }
  #ui .fmenu-panel .fmenu > .side, #ui .fmenu-panel .fmenu > .main { height: auto; min-height: 0; max-height: none; }
  /* コマンドは 19こ（10だん）: 高さを 等分して、「終わる」まで 送らずに 見せる（入らない 時だけ 送る） */
  #ui .fmenu-panel .fmenu > .side { padding-top: 0.25em; padding-bottom: 0.25em; }
  #ui .fmenu-panel .fmenu > .side .menu { min-height: 100%; grid-auto-rows: minmax(min-content, 1fr); gap: 0 0.2em; }
  #ui .fmenu-panel .fmenu > .side .menu .item { min-height: 0; padding-top: 0; padding-bottom: 0; }
  #ui .fmenu-panel .fmenu > .side .menu .item > .l.two { font-size: 0.72em; line-height: 1.1; }
  /* 上の HP・MP: 1〜3人は「名前 Lv」「H と M」「バー」。所持金と 閉じるも 同じ 行に */
  #ui .fm-head { grid-template-columns: minmax(0, 1fr) auto auto; grid-template-areas: "party gold close"; align-items: center; gap: 0.1em 0.7em; min-height: 0; margin-bottom: 5px; padding: 0.2em 0.5em 0.25em; }
  #ui .fm-head .closebtn { min-height: 32px; }
  #ui .fm-head .fm-gold { align-self: center; }
  #ui .fm-head .fm-party { grid-template-columns: repeat(var(--n, 3), minmax(0, 9.5em)); line-height: 1.22; }
  #ui .fm-head .fm-mem .jb { display: none; }
  #ui .fm-head:not(.many) .fm-mem { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 0.5em; }
  #ui .fm-head:not(.many) .fm-mem > .lv { grid-area: 1 / 2; }
  #ui .fm-head:not(.many) .fm-mem > .n { grid-area: 1 / 1; }
  #ui .fm-head:not(.many) .fm-mem > .hpb { grid-area: 3 / 1; }
  #ui .fm-head:not(.many) .fm-mem > .mpb { grid-area: 3 / 2; }
  /* 4人から: 名前・H・バー・M・バー（縦持ちの 4人からと おなじ）。所持金は 閉じるの 下 */
  #ui .fm-head.many { grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: "party close" "party gold"; }
  #ui .fm-head.many .fm-party { grid-template-columns: repeat(var(--n, 5), minmax(0, 6.5em)); }
  #ui .fm-head.many .fm-mem { padding: 0 0.4em; }
  #ui .fm-head.many .fm-mem .lv { display: none; }

  /* コマンドを 選んだ 後 */
  #ui .fmenu-panel.sub-open .fmenu { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); gap: 5px; }
  #ui .fmenu-panel.sub-open .fmenu > .side { padding: 1px 0.4em; overflow: visible; }
  #ui .fmenu-panel.sub-open .fmenu > .side .menu { display: none; }
  #ui .fmenu-panel.sub-open .fm-title { display: flex; min-height: 0; }
  #ui .fmenu-panel.sub-open .fm-title .fm-back { position: relative; min-height: 30px; }
  #ui .fmenu-panel.sub-open .fm-title .fm-back::after { content: ''; position: absolute; inset: -5px -8px -5px -8px; }
  #ui .fmenu-panel.sub-open .fmenu > .main { padding-top: 0.35em; padding-bottom: 0.35em; }
  #ui .fmenu-panel.sub-open .fmenu > .main .menu .backchip { display: none; }

  /* 呪文・技: 上の タブを つめて、選んだ 技の 説明は 右に（一覧の 上に かぶさらない） */
  #ui .skills-view .sk-head.lv-head { display: flex; flex-wrap: wrap; gap: 0.15em 0.9em; }
  #ui .skills-view .sk-head.lv-head > * { margin: 0; }
  #ui .skills-view.sticky-info { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); column-gap: 0.7em; align-items: start; }
  #ui .skills-view.sticky-info > * { grid-column: 1; }
  #ui .skills-view.sticky-info > .sk-head { grid-column: 1 / -1; }
  #ui .skills-view.sticky-info > .lv-info { grid-column: 2; grid-row: 2 / span 30; position: sticky; top: var(--sk-head-h, 5em); bottom: auto !important; margin-top: 0.2em; box-shadow: none; }
  #ui .skills-view.sticky-info .lv-info .fi-d { display: block; }
  #ui .skills-view.sticky-info .menu.fav-grid .item { scroll-margin-bottom: 0.5em; }

  /* 見本の 数の 表: 2列で 入らない 時は 1列に（右が 切れない） */
  #ui .fmenu-panel:not(.sub-open) .fmenu > .main .twocol { grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.5em), 1fr)); }
  body.big-text #ui .fmenu-panel:not(.sub-open) .fmenu > .main { font-size: 0.88em; }
  /* 数の 表: 見出しと 数を 途中で 折らない */
  #ui .fmenu-panel .main .kv .k, #ui .ct-info .kv > :last-child, #ui .ct-info .bank-row > :last-child { white-space: nowrap; }
  #ui .ct-info .bank-row { flex-wrap: wrap; gap: 0 0.6em; font-size: 0.92em; }
  #ui .ct-info .bank-row > :last-child { margin-left: auto; }

  /* 「だれに使う？」: 2行に なった 名前が 下の 人と 重ならない（あふれたら 中で 送る） */
  #ui .center-panel .menu .item { flex-shrink: 0; }

  /* 酒場・転職・掲示板など（ui/services.js の shell） */
  body:has(#ui .svc-panel) #hud { visibility: hidden; }
  #ui .svc-panel:not(.counter-panel) { top: calc(var(--safe-t) + 6px); max-height: calc(100% - 12px - var(--safe-t) - var(--safe-b)); }
  #ui .svc-panel:not(.counter-panel) > .svc-head { flex: none; min-height: 2.4em; margin-bottom: 5px; padding-top: 0.2em; padding-bottom: 0.2em; }
  /* 閉じるが 見出しの 窓から はみ出さない ように 低く（押せる 広さは ::after で そのまま） */
  #ui .svc-panel .svc-head .closebtn, #ui .counter-panel .svc-head .closebtn { height: 28px; min-height: 0; }
  #ui .svc-panel .svc-head .closebtn::after, #ui .counter-panel .svc-head .closebtn::after { content: ''; position: absolute; inset: -6px -8px; }
  #ui .svc-panel .svc-head .svc-right { font-size: var(--fs-small); }
  #ui .svc-panel > .fmenu { flex: 1 1 auto; min-height: 0; grid-template-rows: minmax(0, 1fr); gap: 6px; }
  #ui .svc-panel > .fmenu > .side, #ui .svc-panel > .fmenu > .main { height: auto; min-height: 0; max-height: none; }
  #ui .job-panel .fmenu { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.4fr); }
  #ui .job-panel { height: calc(100% - 12px - var(--safe-t) - var(--safe-b)); }
  #ui .tavern-panel .tv-stats { grid-template-columns: repeat(auto-fit, minmax(min(100%, 8em), 1fr)); }
  #ui .tv-stats .kv > * { white-space: nowrap; }

  /* 店・預かり所・銀行・鍛冶など（ui/counter.js） */
  #ui .counter-panel:not(.salon-panel) .ct-body { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); }
  #ui .counter-panel .ct-list .menu .item .tag { white-space: nowrap; }
  #ui .counter-panel .ct-item .detail { display: block; }
  #ui .counter-panel .ct-msg { min-height: 2.9em; margin-top: 0.75em; padding: 0.75em 0.9em 0.35em; gap: 0.2em 0.8em; }
  #ui .counter-panel .ct-text { line-height: 1.35; }
  #ui .counter-panel .ct-qty { flex-flow: row wrap; align-items: center; justify-content: flex-end; gap: 0.2em 0.7em; }
  #ui .counter-panel .ct-qty .btn { min-height: 34px; }

  /* 地図: しるしの 説明は 1列で（右が 切れない） */
  #ui .worldmap { grid-template-columns: auto minmax(13em, 18em); }
  #ui .worldmap canvas { max-width: calc(94vw - 16em); }
  #ui .worldmap .wm-head { display: flex; flex-wrap: wrap; align-items: center; gap: 0.2em 0.6em; width: 100%; padding-right: 0; }
  #ui .worldmap .wm-head .closebtn { position: static; transform: none; margin: 0 0 0 auto; min-height: 34px; }
  #ui .worldmap .map-legend.marks { flex-direction: column; gap: 0.15em; }

  /* 装備の 画面の 下の 顔: 人数が 多い 時は ちぢめて、名前を となりと 重ねない */
  #ui .gs .menu .item.gs-face { justify-self: stretch; min-width: 0; padding-left: 0; padding-right: 0; }
  #ui .gs .menu .item.gs-face .l { width: 100%; min-width: 0; }
  #ui .gs-face .fn { width: calc(100% - 4px); min-width: 0; }
  #ui .gs-face img { max-width: 100%; object-fit: contain; }

  /* 遊んでいる 時の 上の ボタン: 数が 多い 時は 2だんに（パーティーの 札の はば〈style.css の .hud-party〉と 分ける） */
  /* 家族ダンジョンの 中: 上に ならぶ 答えの 札や 主を かくさない ように、仲間の 札は 2列・ボタンは 右上の すみに たてに（小さい 地図の 所。地図は メニューの「マップ」で 見られる） */
  body.fd-on .hud-map { display: none; }
  body.fd-on #hud > .hud-btns { flex-flow: column nowrap; align-items: flex-end; right: calc(8px + var(--safe-r)); }
  body.fd-on #hud > .hud-party { display: grid; grid-template-columns: auto auto; width: max-content; }
  body.fd-on #hud > .hud-party:has(> :nth-child(4)) { grid-template-columns: auto; } /* 4人からは 1列（長い 名前の 2列目が、左の 答えに かからない） */
  @media (max-width: 760px) { body.fd-on #hud > .hud-party { grid-template-columns: auto; } } /* 667 くらいの 小さい スマホ: 1列（左の 答えの 1文字目に かからない） */
  .hud-btns { flex-wrap: wrap; justify-content: flex-end; max-width: 20em; }
}
/* 小さい スマホの 横持ち: 右の 見本は 細いので 字を 小さく */
@media ${LOW} and (max-width: 740px) {
  #ui .fmenu-panel:not(.sub-open) .fmenu > .main, body.big-text #ui .fmenu-panel:not(.sub-open) .fmenu > .main { font-size: var(--fs-small); padding-left: 0.6em; padding-right: 0.6em; }
  #ui .counter-panel .ct-list .menu .item { font-size: 0.88em; }
  #ui .fmenu-panel.sub-open .main .kv { font-size: 0.92em; gap: 0.5em; }
  #ui .skills-view.sticky-info { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); }
  #ui .skills-view .menu.fav-grid .item { font-size: 0.84em; }
  #ui .skills-view.sticky-info .lv-info { font-size: 0.8em; }
}
`;

export function addLandCss() {
  if (typeof document === 'undefined' || document.getElementById('land-css')) return;
  const st = document.createElement('style');
  st.id = 'land-css';
  st.textContent = CSS;
  document.head.append(st);
}

addLandCss();
