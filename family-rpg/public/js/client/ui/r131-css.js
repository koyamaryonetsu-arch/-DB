// 第131回 R131U（家族の 声 2026-12-13「スマホの時、戦闘中技は8個出るように文字のサイズか、技の紹介文を調整して。今は6個しか出てない」）の CSS。
//   css/style.css は ほかの 人も かえるので、ここで 入れる。docs/plan-r118-trim.md の「R131U の 実装メモ」
//   ・スマホの たてむき（タッチ）で 技の 一覧（呪文・特技）を 開いて いる 間（#battle.b-skl。client/battle-r131.js）だけ:
//     - 上の 説明の まど（.b-info.hasfav）は 2行ぶんの 高さに きめる（カーソルを 動かしても 一覧の 高さが かわらない）。
//       文が 長い 時は 2行めの おわりで「…」（相手を えらぶ 所では 今までどおり 全部 出る）
//     - 技の 行は 少し うすく（文字は ほぼ 同じ 大きさ・行の 高さと すきまを 少し 小さく）・見出し（呪文・技）も うすく
//   ・★お気に入りの 並び替えの ボタン（やめる・▲▼◀▶・置く）は 説明の まどの 中（.fav-sortbar。札の ならびは かえない）
//   PC・よこむきの スマホは かわらない（たてむきの メディアの 中だけ）

const CSS = `
.b-info .fav-sortbar { display: flex; align-items: center; gap: 0.25em; flex-wrap: wrap; scrollbar-width: none; margin-bottom: 0.15em; }
.b-info .fav-sortbar::-webkit-scrollbar { display: none; }
.b-info .fav-sortbar .btn { flex: none; font-size: 0.95em; padding: 0.08em 0.55em; min-height: 0; min-width: 2.2em; border-width: 1px; line-height: 1.35; }
.b-info .fav-sortbar .btn.bt-put { color: var(--accent); border-color: var(--accent); font-weight: bold; }
.b-info .fav-sortbar .bt-slabel { flex: none; color: var(--accent); font-size: 0.9em; padding: 0 0.2em; white-space: nowrap; }
@media (max-aspect-ratio: 1/1) {
  body.touch #battle.b-skl .b-info.hasfav, body.touch #battle.b-skl .b-info.fav-sortinfo {
    height: calc(2.8em + 0.5em + 6px); max-height: none; overflow: hidden; line-height: 1.4;
  }
  body.touch #battle.b-skl .b-info.hasfav .ln:not(.hsoon-ln) {
    display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden;
  }
  body.touch #battle.b-skl .b-info.hasfav .hsoon-ln { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  body.touch #battle.b-skl .b-info.hasfav .hsoon-ln ~ .ln { -webkit-line-clamp: 1; line-clamp: 1; }
  body.touch #battle.b-skl .b-info.fav-sortinfo .fav-sortbar { flex-wrap: nowrap; overflow-x: auto; }
  body.touch #battle.b-skl .b-info.fav-sortinfo .ln { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  body.touch #battle.b-skl .b-cmd .menu { row-gap: 0.2em; }
  body.touch #battle.b-skl .b-cmd .menu .item { min-height: calc(var(--bcmd-h) * 0.94); font-size: var(--bcmd-fs); padding-top: 0.05em; padding-bottom: 0.05em; }
  body.touch #battle.b-skl .b-cmd .menu .hdr { line-height: 1.25; padding-top: 0; }
  body.touch #battle.b-skl .b-tabs { margin-bottom: 0.2em; }
}
`;

export function addR131Css() {
  if (typeof document === 'undefined' || document.getElementById('r131u-css')) return;
  const st = document.createElement('style');
  st.id = 'r131u-css';
  st.textContent = CSS;
  document.head.append(st);
}

addR131Css();
