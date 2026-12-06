// 第111回 A班（技の オン／オフ）の CSS。css/style.css は ほかの 人も かえるので、ここで 入れる（よみこんだ ときに 1回だけ）
//   ・戦いの 技の 一覧の「オート×」の 印と、せつめいの「オート○使う／オート×使わない」の ボタン（client/battle.js の abilityMenu）
//   ・メニューの 作戦の「オートで使う技」「命令で出す技」の タブと「全部使う・全部使わない」（client/ui/menu.js の skillOffView）
const CSS = `
/* 戦いの せつめいの 右上: ☆お気に入り と オート の ボタンを よこに 2つ（下に ひとこと）。高さは 前と 同じ 2行 */
.b-info .favwrap { display: grid; grid-template-rows: auto auto; grid-auto-flow: column; column-gap: 0.35em; justify-items: center; }
.b-info .favwrap .autobtn { float: none; margin: 0; font-size: 0.85em; padding: 0.1em 0.5em; min-height: 0; border-radius: 4px; white-space: nowrap; }
.b-info .favwrap .autobtn.on { color: #9fe0a6; border-color: rgba(159, 224, 166, 0.7); }
.b-info .favwrap .autobtn.off { color: #ff9a8a; border-color: rgba(255, 154, 138, 0.8); background: rgba(255, 120, 100, 0.12); }
.b-info .favwrap .autokey { color: #cfd6ff; }
/* 技の 一覧の 印（オートで 使わない 技） */
.menu .tag.aoff { color: #ff9a8a; border-color: rgba(255, 154, 138, 0.7); }
.b-cmd .menu .item.aoff { box-shadow: inset 3px 0 0 rgba(255, 154, 138, 0.75); }
/* メニューの 作戦の 技の 画面: 見方の ボタン（種類で見る・職業で見る）と タブ、2つの 段（全部の技・種類ごと）と 1つずつ の 見出し */
.off-view .item-tabs { margin-bottom: 0.3em; }
.off-view .item-tabs .off-viewbtn { border-style: dashed; }
.off-view .item-tabs .off-viewbtn.on { border-style: solid; border-color: var(--accent); color: var(--accent); }
.off-view .menu .item.off-all { color: var(--accent); }
.off-view .menu .item.off-tab .r { color: #cfe6ff; }
.off-view .menu .hdr.off-hdr { font-size: 0.8em; color: var(--muted); border-bottom: 1px solid rgba(255, 255, 255, 0.18); margin-top: 0.25em; }
`;

export function addR111Css() {
  if (typeof document === 'undefined' || document.getElementById('r111-css')) return;
  const st = document.createElement('style');
  st.id = 'r111-css';
  st.textContent = CSS;
  document.head.append(st);
}

addR111Css();
