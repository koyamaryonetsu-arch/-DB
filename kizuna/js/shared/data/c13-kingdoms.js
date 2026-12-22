// 第4部 第2章「四つの王国」の 目標の しくみ（第124回 A班 … 第2章の 下じき。docs/plan-part4.md の 10）
// ※ ネタバレ注意
// すきな じゅんの 3つの 国（食べ物・明かり・風）。目標は「四つの王国をめぐろう（残り：食べ物の国・…）」の 形で、
//   幕が 開いて いて まだ クリアして いない 国だけを 出す（作って いない 国は 出さない）。
//   開いた 国を ぜんぶ クリアして、まだ 作って いない 国が ある 間は「…（ほかの国は、続きはアップデートで！）」
//   第126回 A班: 3つの 国が ぜんぶ 開いて ぜんぶ クリアすると「四つの王国を、めぐった！（続きはアップデートで！）」（C13_ALL_OBJ）
//   第127回 A班: 第4幕（話し合いの 場。maps/c13d-flags.js の PART4_C13D_OPEN）が 開くと、C13_ALL_OBJ の かわりに 第4幕の はじまりの 目標（C13D_GO_OBJ）を かえす（kingdomsAllText の 1か所）
// 国の 表は maps/c13-flags.js の C13_KINGDOMS（明かりの国・風の国は そこに 1行 足すだけ）
// maps の フラグだけを 読む（story-c12.js・story-c13.js・story-c13a.js の どこからでも 読める）
import { C13_KINGDOMS, C13_ACT0, C13_KINGDOM_COUNT } from '../maps/c13-flags.js?v=e46b1f818ade';
// 第127回 A班: 第4幕「四つの王の約束」（3つの 国を ぜんぶ クリアした 時の 目標が 第4幕の はじまりに かわる）
import { PART4_C13D_OPEN, C13D_GO_OBJ, C13D } from '../maps/c13d-flags.js?v=e46b1f818ade';

export const C13_GO_HEAD = '四つの王国をめぐろう';
// 開いた 国を ぜんぶ クリアした（ほかの 国は まだ 作って いない）時の 文
export const C13_WAIT_OBJ = `${C13_GO_HEAD}（ほかの国は、続きはアップデートで！）`;
// 3つの 国を ぜんぶ クリアした（第4幕は まだ ない）時の 文（第126回 A班）
export const C13_ALL_OBJ = '四つの王国を、めぐった！（続きはアップデートで！）';
// 第127回 A班: 3つの 国を ぜんぶ クリアした 時の 文（第4幕が 開いて いれば 第4幕の はじまりの 文。dOpen … 第4幕が 開いて いるか）
export const kingdomsAllText = (dOpen = PART4_C13D_OPEN) => (dOpen ? C13D_GO_OBJ : C13_ALL_OBJ);

export const openKingdoms = (list = C13_KINGDOMS) => list.filter((k) => k.open);
export const anyKingdomOpen = (list = C13_KINGDOMS) => list.some((k) => k.open);
// all … 第2章の 国が ぜんぶ 開いて いるか（のこりが ない 時に「めぐった！」に する）
export const allKingdomsOpen = (list = C13_KINGDOMS) => openKingdoms(list).length >= C13_KINGDOM_COUNT;
export const kingdomsLeftText = (names, all = false, dOpen = PART4_C13D_OPEN) => (names.length ? `${C13_GO_HEAD}（残り：${names.join('・')}）` : all ? kingdomsAllText(dOpen) : C13_WAIT_OBJ);
// has … フラグが あるか（(f) => 真偽）。のこりの 国（開いて いて、クリアして いない）の 目標の 文
export function kingdomsObjective(has, list = C13_KINGDOMS, dOpen = PART4_C13D_OPEN) {
  return kingdomsLeftText(openKingdoms(list).filter((k) => !has(k.clear)).map((k) => k.name), allKingdomsOpen(list), dOpen);
}
// クリアした 国の くみあわせ ぜんぶ（目標の 文の 表を 作る ため）
export function kingdomSubsets(list = C13_KINGDOMS) {
  const ks = openKingdoms(list);
  const out = [];
  for (let b = 0; b < 1 << ks.length; b++) out.push(ks.filter((_, i) => b & (1 << i)));
  return out;
}
// すすみぐあい（progress.js の 形）: 第1章 クリアの あと、クリアした 国の くみあわせごとに 1つの 文
export function kingdomsProgress(list = C13_KINGDOMS, dOpen = PART4_C13D_OPEN) {
  const ks = openKingdoms(list);
  if (!ks.length) return [];
  return kingdomSubsets(list).map((done) => [
    (c) => !!c.flags?.[C13_ACT0] && ks.every((k) => done.includes(k) === !!c.flags?.[k.clear]),
    kingdomsLeftText(ks.filter((k) => !done.includes(k)).map((k) => k.name), allKingdomsOpen(list), dOpen),
  ]);
}
// 出る かもしれない 目標の 文 ぜんぶ
export const kingdomsTexts = (list = C13_KINGDOMS, dOpen = PART4_C13D_OPEN) => [...new Set(kingdomsProgress(list, dOpen).map((p) => p[1]))];

// 第125回 A班: 前の 版の 国の 目標の 文（国が ふえた・クリアした のに 前の「残り：…」や「続きは…」の まま）を なおす しるし
//   目標が「四つの王国をめぐろう（…）」の 形で、今の フラグの 文と ちがう 時（progress.js の repairObjective が なおす）
//   第127回 A班: 3つ そろった 文（C13_ALL_OBJ・第4幕の はじまりの 文）も 見る。第4幕が 始まった 人の 国の 文は いつも なおす
export function kingdomsStaleObjective(c, list = C13_KINGDOMS, dOpen = PART4_C13D_OPEN) {
  const o = c?.objective;
  if (!o || !(o.startsWith(C13_GO_HEAD) || o === C13_ALL_OBJ || o === C13D_GO_OBJ) || !c.flags?.[C13_ACT0] || !anyKingdomOpen(list)) return false;
  if (dOpen && c.flags?.[C13D.start]) return true;
  return o !== kingdomsObjective((f) => !!c.flags?.[f], list, dOpen);
}
