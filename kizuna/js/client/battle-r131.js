// 第131回 R131U: 戦いの 技の 一覧（呪文・特技）を スマホで 8こ 見えるように（docs/plan-r118-trim.md の「R131U の 実装メモ」）
//   ・技の 一覧を 開いて いる 間は #battle に b-skl の しるし（CSS は ui/r131-css.js。たてむきの スマホ だけ かわる）
//   ・一覧の 上の 札・説明の まどが 出た あとで、カーソルの 技が 見えて いなければ 見える 所まで スクロール
//     （前は 札・説明が 出る 前の 高さで スクロールして いたので、開いた 時に カーソルが 下に かくれる ことが あった）
import './ui/r131-css.js?v=3b6d6a8819f2';
import { markProgScroll } from './ui/dom.js?v=3b6d6a8819f2';

export const SKILL_LIST_CLASS = 'b-skl';

// abilityMenu の さいごに よぶ。view・start … showMenu に わたした 物（前の 見え方に もどす。行の 高さが かわった ので もう一度）
export function skillListShown(scene, view = null, start = -1) {
  scene.root?.classList?.add(SKILL_LIST_CLASS);
  const m = scene.menu;
  const li = m?.root?.children?.[m.idx];
  if (!li?.getBoundingClientRect || !m.root.getBoundingClientRect) return;
  watchSize(scene, m);
  const br = m.root.getBoundingClientRect();
  // 前の 見え方（えらんだ 行が 上から 何ピクセル）に もどす（battle.js の restoreScroll と 同じ。今の 高さで）
  if (start >= 0 && view && Number.isFinite(view.off)) {
    markProgScroll();
    m.root.scrollTop = Math.max(0, m.root.scrollTop + li.getBoundingClientRect().top - br.top - view.off);
  }
  const r = li.getBoundingClientRect();
  if (r.top >= br.top - 1 && r.bottom <= br.bottom + 1) {
    alignRows(m, li);
    return;
  }
  // 見えて いない 時: カーソルの 行を 上の ほうに（すぐ 上が 見出し〈呪文・技〉なら 見出しから）。下の 技も 見える
  const prev = li.previousElementSibling;
  const head = prev && String(prev.className || '').split(/\s+/).includes('hdr') ? prev : li;
  const top = head.getBoundingClientRect().top;
  markProgScroll();
  m.root.scrollTop = Math.max(0, m.root.scrollTop + top - br.top - 2);
  // 行が まどより 高い など で まだ 見えない 時は ふつうの スクロール
  const r2 = li.getBoundingClientRect();
  if (r2.top < br.top - 1 || r2.bottom > br.bottom + 1) m.scrollToSel();
  else alignRows(m, li);
}

// 一覧の 上の はしを 行（か 見出し）の 上に そろえる（半分 切れた 行を 上に 出さない。せまい 画面でも 4行 ＝ 8こ 見える）。
//   カーソルの 技が 見えた まま で、今の 場所に いちばん 近い そろえ方。そろえられない 時は 何も しない
function alignRows(m, li) {
  const box = m.root;
  const br = box.getBoundingClientRect();
  const r = li.getBoundingClientRect();
  const max = box.scrollHeight - box.clientHeight;
  if (!(max > 0)) return;
  let best = null;
  for (const k of box.children) {
    const cls = String(k.className || '');
    if (!/(^|\s)(item|hdr)(\s|$)/.test(cls)) continue;
    const d = k.getBoundingClientRect().top - br.top;
    const to = box.scrollTop + d;
    if (to < 0 || to > max + 1) continue;
    // そろえた 後も カーソルの 技が まどの 中
    if (r.top - d < br.top - 1 || r.bottom - d > br.bottom + 1) continue;
    if (!best || Math.abs(d) < Math.abs(best)) best = d;
  }
  if (best === null || Math.abs(best) < 1) return;
  markProgScroll();
  box.scrollTop += best;
}

// 一覧の 高さが あとから かわった（上の つよさの まどに「毒」の 行が 出た など）時も、カーソルの 技が 見える ように
function watchSize(scene, m) {
  scene.sklRo?.disconnect();
  scene.sklRo = null;
  if (typeof ResizeObserver !== 'function') return;
  const ro = new ResizeObserver(() => {
    if (scene.menu !== m || !m.root.isConnected) {
      ro.disconnect();
      return;
    }
    const li = m.root.children[m.idx];
    if (!li) return;
    const r = li.getBoundingClientRect();
    const br = m.root.getBoundingClientRect();
    if (r.top < br.top - 1 || r.bottom > br.bottom + 1) m.scrollToSel();
  });
  ro.observe(m.root);
  scene.sklRo = ro;
}

// closeMenus で よぶ（ほかの まど・相手を えらぶ 所では しるしを 外す）
export function skillListHidden(scene) {
  scene.root?.classList?.remove(SKILL_LIST_CLASS);
  scene.sklRo?.disconnect();
  scene.sklRo = null;
}
