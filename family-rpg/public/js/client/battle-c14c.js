// 第4部 第3章 第3幕「四つのほしがり」の ほしがり 4たいの がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c14c.js）
// ・技の 絵は ぜんぶ render/skfx-m6.js（敵の 技も。「しずまる」の 国ごとの 絵は ev.fxAs）。ここは「今 どう すれば よいか」の しるしだけ
// ・しるし: 返し方を 待って いる 間は、頭の 上に 絵（目・はてな・光・指）と 札。荷車は わらに もぐって 目だけ 見える（あと 何回かも）。ランプは 画面が 暗く なる
//   返せたら「すきだらけ：今だ、攻撃！」（ガリガンと おなじ 札）
// ・弱った すがた「c14c_hw~weak」などは battle-mon-state.js
import { PLAYS } from '../shared/battle-c14c.js';
import { P, fill } from './render/skfx-k1-kit.js';
import './render/skfx-m6-props.js';
import { RELAX_TAG } from './battle-c14b.js';
import { c11aBannerOne } from './battle-c11a.js';

export const ASK_ART = { look: 'm6me', hide: 'quest', dark: 'm6hikari', blame: 'm6yubisashi' };
const ASK_COL = { look: ['#0e3a6a', '#d8f4ff'], hide: ['#4a2a0e', '#ffe8b8'], dark: ['#fff0b0', '#2a1c4a'], blame: ['#1a3a3a', '#d8fff0'] };
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;

// いまの しるし（{ text, col, art, n }。ない 時 null）
export function c14cMark(c, nameOf = () => '') {
  if (!c?.alive || !PLAYS[c.c14cKind] || c.down14c) return null;
  if (c.ask14c) {
    const who = nameOf(c.who14c) || '名前の人';
    return { text: c.knock14c && c.knock14c < 3 ? `かくれた：あと${c.knock14c}回なぐれ` : PLAYS[c.c14cKind].tag.replace('{w}', who), col: ASK_COL[c.c14cKind], art: ASK_ART[c.c14cKind], n: 1 };
  }
  if (c.relax14c) return { text: RELAX_TAG, col: ['#0a2a1a', '#c0ffd8'], art: 'note', n: 3 };
  return null;
}

// ───────────── たたかいの え（battle-c9b.js の c9bDraw の さいご）─────────────
export function c14cDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  if (!c?.c14cKind) return;
  const now = (scene?.time ?? 0) / 1000, cx = px + w / 2;
  // ランプ: まわりが 暗い 間（ゆっくり 暗く なり、ゆっくり もどる。ほしがりの まわりだけ うすい）
  const want = c.alive && c.c14cKind === 'dark' && c.ask14c ? 1 : 0;
  if (scene && (want || scene.c14cDark > 0)) {
    scene.c14cDark = Math.max(0, Math.min(1, (scene.c14cDark || 0) + (want ? 0.04 : -0.05)));
    const g = x.createRadialGradient?.(cx, py + h * 0.4, 12, cx, py + h * 0.4, 150);
    if (g?.addColorStop) { g.addColorStop(0, 'rgba(6,4,26,0.12)'); g.addColorStop(0.4, 'rgba(6,4,26,0.62)'); g.addColorStop(1, 'rgba(6,4,26,0.84)'); }
    x.save();
    x.globalAlpha = scene.c14cDark;
    x.fillStyle = g?.addColorStop ? g : 'rgba(6,4,26,0.6)';
    x.fillRect(-40, -40, 360, 260);
    x.restore();
  }
  // 荷車: わらの 山に もぐって、目だけ のぞいて いる
  if (c.alive && c.c14cKind === 'hide' && c.ask14c && !c.phase14d) { // 第4幕の 大きなほしがりは もや（battle-c14d.js）
    const cy = py + h * 0.36, jig = Math.sin(now * 9) * (Math.sin(now * 1.7) > 0.6 ? 1.4 : 0), up = Math.max(0, Math.sin(now * 1.1)) ** 6 * 7;
    x.save();
    x.globalAlpha = base;
    fill(x, `M${cx - 33} ${py + h * 0.66}Q${cx - 34 + jig} ${cy - 20} ${cx - 12} ${cy - 27}Q${cx + jig} ${cy - 36} ${cx + 13} ${cy - 27}Q${cx + 34 + jig} ${cy - 20} ${cx + 33} ${py + h * 0.66}Z`, '#c88a2c', base);
    for (let i = 0; i < 26; i++) { const u = ((i * 37) % 26) / 25, v = ((i * 17) % 26) / 25; P(x, 'm6wara', cx + (u - 0.5) * 60 * (0.55 + v * 0.45) + jig, cy - 24 + v * 44, 17, { r: (i * 1.9) % 3.1, a: base }); }
    if (Math.sin(now * 0.9) > -0.5) for (const e of [-1, 1]) { fill(x, `E${cx + e * 9 + jig} ${cy + 3 - up} 5.4 ${Math.sin(now * 2.3) > 0.96 ? 0.8 : 5}`, '#1c1030', base); fill(x, `E${cx + e * 9 + jig} ${cy + 3 - up} 3.6 ${Math.sin(now * 2.3) > 0.96 ? 0.4 : 3.8}`, '#ffc83a', base); fill(x, `E${cx + e * 9 + jig} ${cy + 3.4 - up} 1.5 ${Math.sin(now * 2.3) > 0.96 ? 0.2 : 2.4}`, '#1c1030', base); }
    x.restore();
  }
  const k = c14cMark(c, (id) => scene?.c?.get?.(id)?.name || '');
  if (!k) return;
  const top = Math.max(14, py - 6), big = k.n === 1 ? 30 : 16;
  x.save();
  x.globalAlpha = base;
  for (let i = 0; i < k.n; i++) {
    const o = i - (k.n - 1) / 2;
    P(x, k.art, cx + o * 19, top + Math.sin(now * 5 + i * 1.3) * 2.2 - (o ? 0 : 2), big, { a: base, c: k.art === 'note' ? '#8af0b0' : k.art === 'quest' ? '#ffd84a' : undefined, r: k.art === 'm6me' ? 0 : Math.sin(now * 4 + i) * 0.12 });
  }
  x.restore();
  // 札は 技の 絵より 手前（battle.js が さいごに battle-c14a.js の c14aFront で かく）
  scene.c14Tag = { m: x.getTransform?.(), x: cx, y: portrait() ? py + h * 0.62 : py + h + 4, text: k.text, base, col: k.col };
  x.globalAlpha = base;
}

// ───────────── イベントを 見せる とき（battle-c9b.js の c9bPresent の さいご）─────────────
const TELL_SAY = { look: () => '見て！…1人が防御しよう！', hide: () => '荷車に、かくれた！', dark: () => '真っ暗だ！明るくしよう！', blame: (w) => `${w}が、指さされた！` };
const OK_SAY = { look: '見てあげた！喜んでいる！', hide: '見つけた！', dark: '明るくなった！', blame: '受け止めた！' };
export function c14cPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  if ([...(scene.c?.values?.() || [])].some((c) => c.c14cKind)) c11aBannerOne(scene); // 大きな 知らせは 1つずつ・技の 名前の 札の 下に
  const warn = (t, s = 'warn') => { g.audio?.sfx?.(s); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  if (ev.c14cDown) { scene.shake?.(400, 3); good('影が、ゆるんでいく…'); return; }
  // 1つの 行動で 出す 大きな 知らせは 1つ
  if (ev.c14cOk) good(OK_SAY[ev.c14cOk.kind], 'buff');
  else if (ev.c14cTell) {
    const n = scene.c?.get?.(ev.c14cTell.who)?.name || '';
    warn(TELL_SAY[ev.c14cTell.kind](n.length > 7 ? '仲間' : n));
  } else if (ev.c14cKnock) good(`ゴトン！あと${ev.c14cKnock.left}回！`, 'hit');
  else if (ev.c14cGift) good(ev.c14cGift.land === 'water' ? '優しい雨が、ふってきた！' : '焼きたてのパンが届いた！');
  else if (ev.c14cBoon) good('ほかの国から、いい風！');
  else if (ev.c14cBad) scene.shake?.(500, 6);
}
