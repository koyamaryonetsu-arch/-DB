// 第135回 F4班（はじめて 遊ぶ 子の 目で 見た 直し）の CSS。css/style.css は ほかの 係も かえるので、ここで 入れる。docs/plan-r135-review.md の「F4 実装メモ」
//   ・#toast … 画面の 半分の はばで 折れて いた（left: 50% の ため）→ 画面の はばまで 使う
//   ・.mainfit … メニューの コマンドの 名前は 1行で（menu.js の fitMain が 入らない 名前だけ 小さく する）
//   ・.choice-must … やめる ことの できない 問いで B を おした 時の 小さな 知らせ（script.js の choice）
//   ・.tavern-panel … スマホの たてむき: 酒場の 一覧と 説明が、下の あき（十字キーの すぐ 上）まで 使う
//   ・.st-mon … 預かり所で 選んだ 魔物の 強さと 技（ui/storage.js）
//   ・大きい 文字の 武器えらび … 一覧に 3行ぶんは のこし、くらべる まどが その ぶん 中で スクロール
const CSS = `
#toast { left: calc(10px + var(--safe-l)); right: calc(10px + var(--safe-r)); transform: none; }
#toast .t { max-width: 100%; }
.menu.mainfit .item > .l { white-space: nowrap; overflow: hidden; min-width: 0; flex: 1 1 auto; }
.menu.mainfit .item > .l.two { line-height: 1.15; overflow: visible; }
/* 預かり所で 選んだ 魔物: 強さは 3列（スマホでも 技まで 1画面に） */
.st-mon .tv-stats { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.st-mon .st-page { margin-left: auto; }
.choice .choice-must { font-size: var(--fs-small); color: var(--accent); margin-bottom: 0.2em; }
@media (max-width: 700px) and (orientation: portrait) {
  .tavern-panel { display: flex; flex-direction: column; height: calc(100% - var(--safe-t) - max(8px, 4vh) - 6px - var(--safe-b)); max-height: none; }
  .tavern-panel > .svc-head { flex: none; }
  .tavern-panel > .fmenu { flex: 1 1 auto; min-height: 0; grid-template-rows: fit-content(64%) minmax(0, 1fr); align-content: start; }
  .tavern-panel .tavern-list { max-height: none; min-height: 0; }
  .tavern-panel .main { max-height: 100%; align-self: start; }
}
@media (orientation: portrait) {
  body.big-text .st-mon .tv-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  body.big-text .eq-pick.big-pick { grid-template-rows: auto auto auto minmax(11.5em, 1fr) minmax(0, auto); }
  body.big-text .eq-pick.big-pick .menu .item.eq-opt { font-size: 0.94em; padding-top: 0.2em; padding-bottom: 0.25em; }
  body.big-text .eq-pick.big-pick .menu .item.eq-opt .eq-sc .sc { min-width: 0; margin-right: 0.8em; }
  /* くらべる まどは 強さの 表を 先に（今の装備・これにすると の 札は その 下） */
  body.big-text .eq-pick.big-pick > .eq-compare { display: flex; flex-direction: column; }
  body.big-text .eq-pick.big-pick > .eq-compare > * { flex: none; }
  body.big-text .eq-pick.big-pick > .eq-compare .eqc-head { order: 1; margin-top: 0.5em; }
  body.big-text .eq-pick.big-pick > .eq-compare .eqc-legend { order: 2; }
  body.big-text .eq-pick.big-pick > .eq-compare .eqc-tbl { margin-top: 0; }
}
`;

export function addR135F4Css() {
  if (typeof document === 'undefined' || document.getElementById('r135f4-css')) return;
  const st = document.createElement('style');
  st.id = 'r135f4-css';
  st.textContent = CSS;
  document.head.append(st);
}

addR135F4Css();
