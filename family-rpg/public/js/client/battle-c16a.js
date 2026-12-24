// 第5部 第2章 第1幕の 中ボス「ノボセ」の がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c16a.js）
// ・技の 絵は ぜんぶ render/skfx-m12.js。ここは「今 どう すれば よいか」の しるしだけ
// ・★ 熱い・冷たいは 色だけで 見分けさせない: ほのおの 形（m12hono）＋「熱い」／雪の 結晶の 形（m12yuki）＋「冷たい」
// ・命令「湯おけ」（湯気が たまって いる 間だけ。カーソルは はじめから ここ … battle.js の cmdAt）
// ・ようすの 絵（c16a_nobose~hot など）は battle-mon-state.js
import { OKE } from '../shared/data/abilities-c16a.js';
import { P } from './render/skfx-k1-kit.js';
import './render/skfx-m12-props.js';
import { warmArt } from './render/skfx-m10.js';
import { MONS, fineOf } from './render/mon-fine-cache.js';

export const C16A_OKE = 'c16aoke';
export const NOBOSE_POSES = ['hot', 'cold', 'calm'];
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;
const bodyOf = (scene) => (scene.enemies?.() || []).find((e) => e.c16aKind && e.alive) || null;
const ICON = { hot: 'm12hono', cold: 'm12yuki' }, NAME = { hot: '熱い', cold: '冷たい' };

// いまの 札（{ text, col, art }。ない 時 null）。16字まで
export function c16aMark(c) {
  if (!c?.alive || !c.c16aKind || c.down16a) return null;
  if (c.heat16a) return { text: `${NAME[c.heat16a]}！${c.heat16a === 'hot' ? '冷まそう' : '温めよう'}！あと${Math.max(1, c.left16a)}回`, col: c.heat16a === 'hot' ? ['#7a1c10', '#fff0d0'] : ['#123c7c', '#e8faff'], art: ICON[c.heat16a], heat: c.heat16a };
  if (c.rest16a) return { text: 'いい湯かげん：今だ！', col: ['#3a2a08', '#ffe9a0'], art: 'm12yukage' };
  return null;
}

// ───────────── たたかいの え（battle-c9b.js の c9bDraw の さいご）─────────────
export function c16aDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  if (!c?.c16aKind) return;
  const now = (scene?.time ?? 0) / 1000, cx = px + w / 2;
  if (scene) {
    refresh16a(scene, c);
    // 先に 絵を たのむ（技の とちゅうで 止まらない・姿が おくれない ように）
    if (!scene.c16aWarm && now > 1) { scene.c16aWarm = 1; warmArt(c.species, [0]); }
    if (now > 3 && !scene.c16aPose) { scene.c16aPose = 1; for (const k of NOBOSE_POSES) if (MONS.on() && fineOf(`${c.species}~${k}`)) MONS.battle(`${c.species}~${k}`, 0); }
  }
  const k = c16aMark(c);
  if (!k) return;
  const top = Math.max(18, py + 2);
  x.save();
  x.globalAlpha = base;
  // 熱い・冷たいの 形の しるし（左右に 1つずつ）と、かけた 分の 小さい しずく
  if (k.heat) {
    for (const s of [-1, 1]) P(x, k.art, cx + s * w * 0.4, top + 8 + Math.sin(now * 3 + s) * 2, 30, { a: base, r: k.heat === 'cold' ? now * 0.6 * s : 0 });
    const n = c.need16a || 1, got = c.held16a || 0;
    if (n > 1) for (let i = 0; i < n; i++) P(x, 'm12shizuku', cx + (i - (n - 1) / 2) * 17, top - 2, i < got ? 16 : 12, { a: base * (i < got ? 1 : 0.32) });
  } else for (const s of [-1, 1]) P(x, k.art, cx + s * w * 0.36, top + 6 + Math.sin(now * 2.4 + s) * 2, 24, { a: base });
  x.restore();
  scene.c14Tag = { m: x.getTransform?.(), x: cx, y: portrait() ? py + h * 0.84 : py + h + 4, text: k.text, base, col: k.col };
  x.globalAlpha = base;
}
// コマンドの まどを 開いて いる 間に、湯気が たまった・なくなった ら、いちばん 上の まどを 開き直す（ようすが かわった 時に 1回だけ）
export function refresh16a(scene, c) {
  const now = c.heat16a || '', was = scene.c16aNow;
  scene.c16aNow = now;
  if (was === undefined || was === now || !scene.myActor || !scene.menu || typeof scene.openCommand !== 'function') return false;
  const title = scene.cmdEl?.querySelector?.('.who')?.textContent || '';
  if (!title.includes('はどうする？')) return false; // 技や 相手を えらんで いる とちゅうは そのまま
  scene.openCommand();
  return true;
}

// ───────────── コマンド（battle-c9b.js の c9bCmdItems・c9bCmdPick）─────────────
export function c16aCmdItems(scene, a) {
  const g = a && bodyOf(scene);
  if (!g) return { items: [], info: '' };
  if (g.heat16a) {
    const hot = g.heat16a === 'hot';
    return { items: [{ html: `<span class="dual-cmd">湯おけ</span><span class="tag">${hot ? '水で冷ます' : '湯で温める'}</span>`, value: C16A_OKE, cls: 'k-dual' }], info: hot ? '熱い湯気だ！「湯おけ」の水か、氷の技で、冷まそう！' : '冷たい湯気だ！「湯おけ」の湯か、炎の技で、温めよう！' };
  }
  return { items: [], info: g.rest16a ? 'いい湯かげんで、うっとりしている！今のうちに、思い切り攻撃しよう！' : '' };
}
export function c16aCmdPick(scene, a, value) {
  void a;
  if (value !== C16A_OKE) return false;
  scene.send({ type: 'ability', id: OKE });
  return true;
}

// ───────────── イベントを 見せる とき（battle-c9b.js の c9bPresent の さいご）─────────────
export function c16aPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t, s = 'warn') => { g.audio?.sfx?.(s); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  // 1つの 行動で 出す 大きな 知らせは 1つ（大事な 順）
  if (ev.c16aDown) good('すっきり、いい湯かげん');
  else if (ev.c16aFit) { scene.shake?.(400, 4); good('いい湯かげんになった！'); }
  else if (ev.c16aMix) good(`${ev.c16aMix.was === 'hot' ? '冷めてきた' : '温まってきた'}！あと${ev.c16aMix.left}回！`, 'hit');
  else if (ev.c16aHeat) warn(ev.c16aHeat.heat === 'hot' ? '熱い湯気が、たまった！' : '冷たい湯気が、たまった！');
  else if (ev.c16aBurst) { scene.shake?.(600, 7); warn('湯気が、あふれ出した！', 'blast'); }
}
