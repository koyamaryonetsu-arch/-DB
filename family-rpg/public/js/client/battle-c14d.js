// 第4部 第3章 第4幕「わけあう日」の 大きなほしがりの がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c14d.js）
// ・四つの 言葉の しるし（目・はてな・光・指と 札）は 第3幕と 同じ（battle-c14c.js の c14cDraw。pub の 名前が 同じ）。技の 絵は render/skfx-m7.js・skfx-m6.js
// ・ここ: もやに かくれた ようす・力では だめの 札・わける 番の 札（あと 何人）と 大皿（わけるたびに いっぱいに なる）・命令「わける」（いちばん 上）
// ・姿「c14d_big~grow1」などは battle-mon-state.js・曲の だんは pub の shareStep（client/audio-scene.js）
import { SHARE } from '../shared/data/abilities-c14d.js';
import { mist } from './render/skfx-k1-kit.js';
import { shareNow } from './render/skfx-m7.js';
import { platterCanvas } from './render/dish-art.js';

// 命令の value（client/battle.js・battle-c8r.js・battle-c9a.js が 通す）
export const C14D_CMD = 'c14dshare';
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;
const bodyOf = (scene) => (scene.enemies?.() || []).find((e) => e.phase14d && e.alive) || null;

// いまの 札（{ text, col }。ない 時 null。言葉の 間・すきだらけの 間は 第3幕の 札）
export function c14dMark(c) {
  if (!c?.alive || !c.phase14d || c.small14d) return null;
  if (c.phase14d === 'share') {
    const n = Math.max(0, (c.need14d || 0) - (c.shared14d || []).length);
    return { text: n ? `わけてあげよう：あと${n}人` : 'わけてあげよう', col: ['#4a3208', '#fff0b8'] };
  }
  if (c.phase14d === 'grow') return c.grow14d ? { text: '力では、大きくなるだけ…', col: ['#2a1450', '#e8d8ff'] } : null;
  return c.ask14c || c.relax14c ? null : { text: `言葉を聞こう：あと${c.left14d}つ`, col: ['#2a1450', '#e8d8ff'] };
}

// ───────────── たたかいの え（battle-c9b.js の c9bDraw。第3幕の しるしの 前に）─────────────
export function c14dDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  if (!c?.phase14d) return;
  const now = (scene?.time ?? 0) / 1000, cx = px + w / 2;
  if (scene) refresh14d(scene, c);
  // もやに かくれて いる: 体の まわりに もやが 流れる（頭と 目は うすく 見える）
  if (c.alive && c.c14cKind === 'hide' && c.ask14c) for (let i = 0; i < 16; i++) { const v = (now / 5 + i / 16) % 1, b = i * 2.4 + now * 0.3; mist(x, cx + Math.cos(b) * w * (0.16 + 0.3 * ((i * 7) % 5) / 5) + Math.sin(now + i) * 4, py + h * (0.34 + 0.5 * ((i * 5) % 7) / 7), 20 + ((i * 3) % 4) * 6, i % 2 ? '#b8b0e8' : '#6a5ab0', base * (0.55 + 0.3 * Math.sin(v * Math.PI)), i); }
  // わける 番: 足もとの 大皿
  if (c.phase14d === 'share' && typeof document !== 'undefined' && !((scene?.time ?? 0) < (scene?.plate14d || 0))) {
    const small = !!c.small14d, im = platterCanvas(c.shareStep || 0, 120), pw = small ? 58 : Math.min(92, w * 0.9), ph = pw * im.height / im.width, ox = small ? 52 : 0;
    if (im.width) { x.save(); x.globalAlpha = base; x.drawImage(im, cx + ox - pw / 2, py + h - ph - 1 + Math.sin(now * 2) * 0.8, pw, ph); x.restore(); }
  }
  const k = c14dMark(c);
  if (k) scene.c14Tag = { m: x.getTransform?.(), x: cx, y: portrait() ? py + h * 0.62 : py + h + 4, text: k.text, base, col: k.col };
  x.globalAlpha = base;
}

// ───────────── コマンド（client/battle-c9b.js の c9bCmdItems・c9bCmdPick。いちばん 上）─────────────
// コマンドの まどを 開いて いる 間に わける 番に なったら、いちばん 上の まどを 開き直す（1回だけ）
//   下の まど（呪文・特技・道具・的えらび）を 開いて いる 時も 開き直す（もう 戦わない ので）
export function refresh14d(scene, c) {
  const now = c.phase14d === 'share' ? 'share' : '', was = scene.c14dNow || '';
  scene.c14dNow = now;
  if (!now || was === now || scene.ended || typeof scene.openCommand !== 'function' || !scene.cur || !scene.myActor?.alive) return false;
  scene.targeting = null;
  scene.openCommand();
  return true;
}
export function c14dCmdItems(scene, a) {
  const g = bodyOf(scene);
  if (!a) return { items: [], info: '' };
  if (!g || g.phase14d !== 'share' || !(a.abilities || []).includes(SHARE) || (g.shared14d || []).includes(a.id)) return { items: [], info: g?.phase14d === 'share' && !g.small14d ? 'もう、わけてあげた。みんなを待とう。（「防御」で番を送れる）' : '' };
  return { items: [{ html: '<span class="dual-cmd">わける</span><span class="tag">自分の一品</span>', value: C14D_CMD, cls: 'k-dual' }], info: '戦いは、おしまい。「わける」で、自分の一品をわけてあげよう！' };
}
export function c14dCmdPick(scene, a, value) {
  if (value !== C14D_CMD) return false;
  scene.send({ type: 'ability', id: SHARE });
  return true;
}

// ───────────── イベントを 見せる とき（battle-c9b.js の c9bPresent の さいご）─────────────
const WORD_SAY = { look: '「見て…」', hide: '「はずかしい…」', dark: '「たすけて…」', blame: '「ごめんね…」' };
export function c14dPresent(scene, ev) {
  // 技の 絵（わける・大皿を 見る）が 使う 物。絵の 間は、足もとの 大皿を かくす（2まいに 見えない ように）
  if (scene && (ev.c14dShare || ev.c14dQuiet)) scene.plate14d = (scene.time ?? 0) + 1300;
  if (ev.c14dShare) Object.assign(shareNow, { dish: ev.c14dShare.dish, at0: ev.c14dShare.at0, step: ev.c14dShare.step });
  else if (ev.c14dCalm) Object.assign(shareNow, { dish: null, at0: 0, step: 0 });
  else if (ev.c14dQuiet) shareNow.at0 = shareNow.step || 0;
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t, s = 'warn') => { g.audio?.sfx?.(s); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  if (ev.c14dSmall) good('みんなで、わけた！');
  else if (ev.c14dCalm) good('静かになった…「わける」だ！', 'buff');
  else if (ev.c14dGrow) { scene.shake?.(600, 6); warn(ev.c14dGrow.n > 1 ? 'もっと、大きくなった！' : '影が、大きくなった！'); }
  else if (ev.c14dOk) good('ちゃんと、届いた！', 'buff');
  else if (ev.c14dWord) warn(WORD_SAY[ev.c14dWord.kind] || '「…」');
  else if (ev.c14dStuck) warn('力では、もう、へらない');
  else if (ev.c14dCry) scene.shake?.(500, 6);
}
