// 第4部 第2章「四つの王国」の 目標の しくみ（第124回 A班 … 第2章の 下じき。docs/plan-part4.md の 10）
// ※ ネタバレ注意
// すきな じゅんの 3つの 国（食べ物・明かり・風）。目標は「四つの王国をめぐろう（残り：食べ物の国・…）」の 形で、
//   幕が 開いて いて まだ クリアして いない 国だけを 出す（作って いない 国は 出さない）。
//   開いた 国を ぜんぶ クリアして、まだ 作って いない 国が ある 間は「…（ほかの国は、続きはアップデートで！）」
// 国の 表は maps/c13-flags.js の C13_KINGDOMS（明かりの国・風の国は そこに 1行 足すだけ）
// maps の フラグだけを 読む（story-c12.js・story-c13.js・story-c13a.js の どこからでも 読める）
import { C13_KINGDOMS, C13_ACT0 } from '../maps/c13-flags.js?v=b33df0c5ef05';

export const C13_GO_HEAD = '四つの王国をめぐろう';
// 開いた 国を ぜんぶ クリアした（ほかの 国は まだ 作って いない）時の 文
export const C13_WAIT_OBJ = `${C13_GO_HEAD}（ほかの国は、続きはアップデートで！）`;

export const openKingdoms = (list = C13_KINGDOMS) => list.filter((k) => k.open);
export const anyKingdomOpen = (list = C13_KINGDOMS) => list.some((k) => k.open);
export const kingdomsLeftText = (names) => (names.length ? `${C13_GO_HEAD}（残り：${names.join('・')}）` : C13_WAIT_OBJ);
// has … フラグが あるか（(f) => 真偽）。のこりの 国（開いて いて、クリアして いない）の 目標の 文
export function kingdomsObjective(has, list = C13_KINGDOMS) {
  return kingdomsLeftText(openKingdoms(list).filter((k) => !has(k.clear)).map((k) => k.name));
}
// クリアした 国の くみあわせ ぜんぶ（目標の 文の 表を 作る ため）
export function kingdomSubsets(list = C13_KINGDOMS) {
  const ks = openKingdoms(list);
  const out = [];
  for (let b = 0; b < 1 << ks.length; b++) out.push(ks.filter((_, i) => b & (1 << i)));
  return out;
}
// すすみぐあい（progress.js の 形）: 第1章 クリアの あと、クリアした 国の くみあわせごとに 1つの 文
export function kingdomsProgress(list = C13_KINGDOMS) {
  const ks = openKingdoms(list);
  if (!ks.length) return [];
  return kingdomSubsets(list).map((done) => [
    (c) => !!c.flags?.[C13_ACT0] && ks.every((k) => done.includes(k) === !!c.flags?.[k.clear]),
    kingdomsLeftText(ks.filter((k) => !done.includes(k)).map((k) => k.name)),
  ]);
}
// 出る かもしれない 目標の 文 ぜんぶ
export const kingdomsTexts = (list = C13_KINGDOMS) => [...new Set(kingdomsProgress(list).map((p) => p[1]))];

// 第125回 A班: 前の 版の 国の 目標の 文（国が ふえた・クリアした のに 前の「残り：…」や「続きは…」の まま）を なおす しるし
//   目標が「四つの王国をめぐろう（…）」の 形で、今の フラグの 文と ちがう 時（progress.js の repairObjective が なおす）
export function kingdomsStaleObjective(c, list = C13_KINGDOMS) {
  const o = c?.objective;
  if (!o || !o.startsWith(C13_GO_HEAD) || !c.flags?.[C13_ACT0] || !anyKingdomOpen(list)) return false;
  return o !== kingdomsObjective((f) => !!c.flags?.[f], list);
}
