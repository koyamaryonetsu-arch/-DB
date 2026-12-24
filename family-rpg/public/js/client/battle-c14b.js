// 第4部 第3章 第2幕「五つめの国」の 大ガチョウ・ガリガンの がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c14b.js）
// ・技の 絵は ぜんぶ render/skfx-m5.js（敵の 技も。手に取る 物ごとの 前ぶれと、しかられた 時は ev.fxAs）。ここは「今 どう なって いるか」の しるしだけ
// ・しるし: 大ガチョウ「卵を産むぞ！」・卵「あと4」（0 に なると ひな）・ひな「ピヨピヨ」 ／ ガリガン … 手に 持って いる 物の 絵と そなえ方・大皿「今は、なぐるな！」・「今だ！攻撃！」
// ・大きな 知らせ（14字 くらいまで）: 前ぶれ・卵・ひな・大皿・しかられた・うまく 守った・勝った
// ・ようすごとの 絵「c14b_goose~shake」「c14b_giant~nabe」などは battle-mon-state.js（こまかい 絵が ある 時だけ）
import { GOOSE_SHORT, GIANT_SHORT } from '../shared/data/monsters-c14b.js';
import { TOOLS } from '../shared/battle-c14b.js';
import { P } from './render/skfx-k1-kit.js';
import './render/skfx-m5-props.js';
import { tag } from './battle-c14a.js';

export const SHAKE_TAG = 'もうすぐ卵を産むぞ！';
export const COVER_TAG = '大皿：今は、なぐるな！';
export const COVER_TAG2 = '大皿：もう少し待て！';
export const RELAX_TAG = 'すきだらけ：今だ、攻撃！';
export const CHICK_TAG = 'ピヨピヨ';
export const TOOL_ART = { nabe: 'm4nabe', saji: 'm4ohsaji', mame: 'm5bigmame' };
const TOOL_COL = { nabe: ['#4a1410', '#ffd8a8'], saji: ['#141c4a', '#d0e0ff'], mame: ['#143a18', '#d8ffc8'] };
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;

// いまの しるし（{ text, col, art, n }。ない 時 null）。egg … 卵と ひな（体の すぐ 上に 小さく 出す）
export function c14bMark(c, nameOf = () => '') {
  if (!c?.alive) return null;
  if (c.egg14) return { egg: 1, text: `あと${c.egg14}`, col: c.egg14 > 1 ? ['#3a2a08', '#ffe9a0'] : ['#5a1410', '#ffd0a0'], art: null, n: 0 };
  if (c.chick14) return { egg: 1, text: CHICK_TAG, col: ['#5a1410', '#ffe9a0'], art: 'note', n: 1 };
  if (c.shake14) return { text: SHAKE_TAG, col: ['#3a2a08', '#ffe9a0'], art: 'm5tamago', n: 1 };
  if (c.cover14) return { text: c.cover14 > 1 ? COVER_TAG2 : COVER_TAG, col: ['#5a0a14', '#ffffff'], art: 'm5sara', n: 1 };
  if (c.relax14) return { text: RELAX_TAG, col: ['#0a2a1a', '#c0ffd8'], art: 'note', n: 3 };
  if (!TOOLS[c.tool14]) return null;
  const who = c.tool14 === 'saji' ? nameOf(c.who14b) : '';
  return { text: who ? `さじ：${who}だけ守れ！` : TOOLS[c.tool14].tag, col: TOOL_COL[c.tool14], art: TOOL_ART[c.tool14], n: c.tool14 === 'mame' ? 3 : 1 };
}

// ───────────── たたかいの え（battle-c9b.js の c9bDraw の さいご）─────────────
export function c14bDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  const k = c14bMark(c, (id) => scene?.c?.get?.(id)?.name || '');
  if (!k) return;
  const now = (scene?.time ?? 0) / 1000, cx = px + w / 2;
  if (k.egg) {
    x.save();
    if (k.art) P(x, k.art, cx + w * 0.4, py - 4 - Math.abs(Math.sin(now * 6)) * 4, 11, { a: base, c: '#ffc04a' });
    tag(x, cx, Math.max(8, py - 5), k.text, base, k.col);
    x.restore();
    x.globalAlpha = base;
    return;
  }
  const top = Math.max(14, py - 6), big = k.n === 1 ? 26 : 16;
  x.save();
  x.globalAlpha = base;
  for (let i = 0; i < k.n; i++) {
    const o = i - (k.n - 1) / 2;
    P(x, k.art, cx + o * 19, top + Math.sin(now * 5 + i * 1.3) * 2.2 - (o ? 0 : 2), big, { a: base, c: k.art === 'note' ? '#8af0b0' : undefined, r: Math.sin(now * 4 + i) * 0.12 + (k.art === 'm4ohsaji' ? -0.5 : 0) });
  }
  x.restore();
  // 札は 技の 絵より 手前（battle.js が さいごに battle-c14a.js の c14aFront で かく）
  scene.c14Tag = { m: x.getTransform?.(), x: cx, y: portrait() ? py + h * 0.62 : py + h + 4, text: k.text, base, col: k.col };
  x.globalAlpha = base;
}

// ───────────── イベントを 見せる とき（battle-c9b.js の c9bPresent の さいご）─────────────
export function c14bPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t, s = 'warn') => { g.audio?.sfx?.(s); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  if (ev.c14bDown) {
    const n = ev.c14bDown.n || 0;
    scene.shake?.(500, 4);
    good(ev.c14bDown.kind === 'goose' ? (n ? `金の卵を、${n}つもらった！` : `${GOOSE_SHORT}が、座りこんだ！`) : `${GIANT_SHORT}が、座りこんだ！`);
    return;
  }
  // 大男の 足音（1歩目。2歩目は いつもの 地ひびき。F班の sfx-c14b.js）
  if (ev.ability === 'm14d_stomp') { const step = () => { if (!scene.destroyed) g.audio?.sfx?.('c14b_stomp'); }; if (scene.fx?.at) scene.fx.at(360, step); else step(); }
  // 1つの 行動で 出す 大きな 知らせは 1つ（大事な 順）
  if (ev.c14bScold) { scene.shake?.(500, 6); warn('しかられた！大皿の間は待て！', 'blast'); }
  else if (ev.c14bStop) warn('待った！大皿をかばっている！');
  else if (ev.c14bHatch) warn('ひながかえった！追い払え！', 'c14b_hatch');
  else if (ev.c14bBreak) good('卵をわった！', 'hit');
  else if (ev.c14bShoo) good('ひなが、にげていった！');
  else if (ev.c14bShake) warn('おしりを、ふりはじめた！');
  else if (ev.c14bLay) warn('金の卵だ！わる？とっておく？', 'sparkle');
  else if (ev.c14bTake) warn(`${TOOLS[ev.c14bTake.tool].name}を、手に取った！`);
  else if (ev.c14bCover) warn('大皿をかばった！なぐるな！');
  else if (ev.c14bPolish) warn('まだだ！もう少し待て！');
  else if (ev.c14bPut) { if (ev.c14bPut.relax) good('すきだらけだ！今だ、攻撃！', 'buff'); }
  else if (ev.c14bDo) {
    const d = ev.c14bDo, n = d.kept?.length || 0;
    if (d.tool === 'nabe' && n) good(n >= d.n ? 'みんなで、ふんばった！' : `${n}人が、ふんばった！`, 'buff');
    if (d.tool === 'saji' && n) good(`${scene.c?.get?.(d.who)?.name || '仲間'}は、ふんばった！`, 'buff');
    if (d.tool !== 'mame') scene.shake?.(500, 6);
  }
}
