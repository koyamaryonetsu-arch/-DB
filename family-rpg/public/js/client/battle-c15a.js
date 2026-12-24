// 第5部 第1章 第1幕「大きな足跡」の 大ガニの きょうだい・大ヤドカリの がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c15a.js）
// ・技の 絵は ぜんぶ render/skfx-m8.js（敵の 技も）。ここは「今 どう なって いるか」の しるしだけ
// ・しるし: カニ「あと3回 当てろ！」「○○は守れ！」（前ぶれの 間）・「目を回している：今だ、攻撃！」 ／ ヤドロック「石の貝：呪文が効く」「鏡の貝：武器が効く」（はだかは「攻撃したら、守れ！」）
// ・大きな 知らせ（14字 くらいまで）: 前ぶれ・当てた 数・ぶつかった・はさまれた・貝を ぬいだ・着がえた・勝った
// ・ようすごとの 絵「c15a_twin~up」「c15a_twin~dizzy」「c15a_hermit~mirror」などは battle-mon-state.js（こまかい 絵が ある 時だけ）
import { SHELLS } from '../shared/battle-c15a.js';
import { P } from './render/skfx-k1-kit.js';
import './render/skfx-m8-props.js';
import { tag } from './battle-c14a.js';

export const DIZZY_TAG = '目を回している：今だ！';
export const TIGHT_TAG = 'ぬいだら、貝が落ちてくる！';
export const NAKED_TAG = 'はだか：攻撃したら、守れ！';
const SHELL_COL = { stone: ['#3a2e22', '#fff0d0'], mirror: ['#1c2c6a', '#e0ecff'] };
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;

// いまの しるし（{ text, col, art, n }。ない 時 null）。side … カニ（2体 ならぶ ので 札を 小さく: 左の カニに 数・右の カニに 名前）
export function c15aMark(c, nameOf = () => '') {
  if (!c?.alive || !c.c15aKind) return null;
  if (c.c15aKind === 'twin') {
    if (c.dizzy15) return { text: DIZZY_TAG, col: ['#3a2a08', '#ffe9a0'], art: 'bigstar', n: 3, spin: 1 };
    if (!c.up15) return null;
    return { text: `あと${c.left15}回当てろ！`, col: ['#5a1410', '#ffe0c8'], art: null, n: 0, who: nameOf(c.who15) };
  }
  if (c.naked15) return { text: NAKED_TAG, col: ['#5a1a3a', '#ffe0ee'], art: c.next15 === 'mirror' ? 'm8kagamigai' : 'm8ishigai', n: 1 };
  if (c.tight15) return { text: TIGHT_TAG, col: ['#5a2a0a', '#ffe0b8'], art: null, n: 0 };
  return SHELLS[c.shell15] ? { text: SHELLS[c.shell15].tag, col: SHELL_COL[c.shell15], art: null, n: 0 } : null;
}

// ───────────── たたかいの え（battle-c9b.js の c9bDraw の さいご）─────────────
export function c15aDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  const k = c15aMark(c, (id) => scene?.c?.get?.(id)?.name || '');
  if (!k) return;
  const now = (scene?.time ?? 0) / 1000, cx = px + w / 2, top = Math.max(16, py - 4);
  x.save();
  x.globalAlpha = base;
  if (k.spin) for (let i = 0; i < k.n; i++) { const b = i / k.n * Math.PI * 2 + now * 3; P(x, k.art, cx + Math.cos(b) * w * 0.26, top + Math.sin(b) * 5, 14, { a: base, c: i % 2 ? '#ffffff' : '#ffe04a', r: now * 3 }); }
  else if (k.art) P(x, k.art, cx + w * 0.36, top + Math.sin(now * 4) * 2, 30, { a: base });
  // カニは 2体 いる ので、札は それぞれの 体の 下に 出す（2体 いる 時は 同じ 札を 1体に だけ）
  const first = !k.who || !scene?.c || ![...scene.c.values()].some((o) => o !== c && o.up15 && o.alive && String(o.id) < String(c.id));
  if (k.who && first) tag(x, cx, Math.max(9, py - 3), `${k.who}は、守れ！`, base, ['#4a0a2a', '#ffd8ec']);
  x.restore();
  if (c.c15aKind === 'hermit' || c.dizzy15) scene.c14Tag = { m: x.getTransform?.(), x: cx, y: c.naked15 ? py + h * 0.3 : portrait() ? py + h * 0.92 : py + h + 4, /* はだかは 体が 小さいので 頭の 上 */ text: k.text, base, col: k.col };
  else if (first) scene.c14Tag = { m: x.getTransform?.(), x: cx, y: portrait() ? py + h * 0.92 : py + h + 4, text: k.text, base, col: k.col };
  x.globalAlpha = base;
}

// ───────────── イベントを 見せる とき（battle-c9b.js の c9bPresent の さいご）─────────────
export function c15aPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t, s = 'warn') => { g.audio?.sfx?.(s); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  if (ev.c15aDown) { scene.shake?.(500, 4); good(ev.c15aDown.kind === 'twin' ? '2ひきとも、座りこんだ！' : 'ヤドロックが、座りこんだ！'); return; }
  // 1つの 行動で 出す 大きな 知らせは 1つ（大事な 順）
  if (ev.c15aSink) good(`${ev.c15aSink.who}が、砂にもぐった！`);
  else if (ev.c15aBump) { scene.shake?.(600, 7); good('ごっつーーん！今だ、攻撃！', 'blast'); }
  else if (ev.c15aCount) good(`効いてる！あと${ev.c15aCount.left}回！`, 'hit');
  else if (ev.c15aRaise) warn(`はさみうちだ！あと${ev.c15aRaise.left}回当てろ！`);
  else if (ev.c15aSnap) { scene.shake?.(500, 7); if (ev.c15aSnap.kept) good(`${scene.c?.get?.(ev.c15aSnap.who)?.name || '仲間'}は、ふんばった！`, 'buff'); }
  else if (ev.c15aTight) warn('貝が、きゅうくつになってきた！');
  else if (ev.c15aOff) warn('貝をぬいだ！攻撃したら、守れ！');
  else if (ev.c15aOn) { const n = ev.c15aOn.kept?.length || 0; scene.shake?.(700, 8); if (n) good(n >= ev.c15aOn.n ? 'みんなで、ふんばった！' : `${n}人が、ふんばった！`, 'buff'); else warn(`${SHELLS[ev.c15aOn.shell]?.name || '貝'}が、ふってきた！`, 'warn'); }
  else if (ev.c15aWeak) warn(ev.c15aWeak.shell === 'stone' ? '石の貝だ！呪文で攻めろ！' : '鏡の貝だ！武器で攻めろ！');
}
