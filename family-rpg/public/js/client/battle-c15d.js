// 第5部 第1章 第4幕「大あごの王」の カゲバシリの長・大あごの王の がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c15d.js）
// ・技の 絵は ぜんぶ render/skfx-m11.js。ここは「今 どう すれば よいか」の しるしだけ
// ・長: 群れが 走って いる 間、背中が あいて いる 人の まどに しるし（.c15d-bare）・合わせた 人は 青い わく（.c15d-back）。命令「背中を合わせる」
// ・王: 大口の 間、足もとに 持ち上がりかけの 骨と「あと○回」。命令「骨を立てる」（カーソルは はじめから ここ … battle.js の cmdAt）
// ・相棒が ほえた あとは、左の はしに 相棒が 立って いる（絵 c15_buddy_3）
// ・ようすの 絵（c15d_king~open など）は battle-mon-state.js
import { BACK, RAISE } from '../shared/data/abilities-c15d.js';
import { P } from './render/skfx-k1-kit.js';
import { buddyPic, setBudHome, KING_POSES } from './render/skfx-m11.js';
import { warmArt } from './render/skfx-m10.js';
import { F } from './render/mon-fine.js';
import { MONS, fineOf } from './render/mon-fine-cache.js';
import { SFX_C15AX } from './sfx-c15ax.js';

export const C15D_BACK = 'c15dback', C15D_RAISE = 'c15draise';
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;
const bodyOf = (scene) => (scene.enemies?.() || []).find((e) => e.c15dKind15 && e.alive) || null;
const nameIn = (scene, id) => scene?.c?.get?.(id)?.name || '';
const short = (n, k = 7) => (n && n.length <= k ? n : '仲間');
export const leftOf = (c) => Math.max(1, (c.need15d || 1) - (c.held15d || 0)); // 骨が 立つまで あと 何回

// いまの 札（{ text, col, art, n, spin }。ない 時 null）。16字まで
export function c15dMark(c) {
  if (!c?.alive || !c.c15dKind15 || c.down15d) return null;
  const NOW = ['#3a2a08', '#ffe9a0'], BAD = ['#6a2408', '#ffe8b8'];
  if (c.c15dKind15 === 'pack') {
    if (c.circle15d) return { text: `背中を合わせろ！あと${Math.max(1, c.bare15d)}人`, col: BAD, art: 'bang', n: 1 };
    if (c.rest15d) return { text: '長だけになった：今だ！', col: NOW, art: 'bigstar', n: 4, spin: 1 };
    return null;
  }
  if (c.roar15d) return { text: '体が、すくむ…！', col: ['#2a1840', '#e8dcff'], art: null, n: 0 };
  if (c.open15d) return { text: `骨を立てろ！あと${leftOf(c)}回`, col: BAD, art: 'bang', n: 1 };
  if (c.rest15d) return { text: '口に骨が立った：今だ！', col: NOW, art: 'bigstar', n: 4, spin: 1 };
  return null;
}

// 背中の しるし（サーバーの ようすが かわった 時だけ）
const CSS = `.b-mem.c15d-bare { background: linear-gradient(90deg, rgba(120, 40, 20, 0.92), rgba(60, 20, 30, 0.94)) !important; box-shadow: 0 0 0 2px #ff9a4a inset, 0 0 12px rgba(255, 154, 74, 0.7); }
.b-mem.c15d-back { background: linear-gradient(90deg, rgba(24, 60, 120, 0.94), rgba(16, 40, 84, 0.94)) !important; box-shadow: 0 0 0 2px #7ac8ff inset, 0 0 12px rgba(122, 200, 255, 0.7); }`;
let css = false;
function boxes(scene, on, backs) {
  const key = on ? `1|${backs.join()}` : '';
  if ((scene.c15dBoxes ?? '') === key || typeof document === 'undefined') return;
  scene.c15dBoxes = key;
  if (!css) { css = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
  for (const [k, s] of scene.statusBoxes || []) { const ally = scene.c?.get?.(k), can = on && ally?.side !== 'enemy' && ally?.alive !== false; s.box?.classList?.toggle('c15d-back', can && backs.includes(k)); s.box?.classList?.toggle('c15d-bare', can && !backs.includes(k)); }
}

// 画面の 左の はし（いまの 座標で）
const leftEdge = (x) => { const m = x.getTransform?.(); return m?.a ? -m.e / m.a : 0; };
const ease = (v) => 1 - (1 - Math.max(0, Math.min(1, v))) ** 3;
// 前に 出て ほえて いる 大きい 相棒の 絵が、いま 出て いるか（技の 絵の ならびを 見る。速い 表示・オート・画面を 閉じて いた 間も 同じ 時計）
export const palRoars = (scene) => (scene?.fx?.parts || []).some((p) => p.tag === 'buddyroar');
// 相棒の 声の あと: 左の はしに 立つ（王と 向きあう 右むき）。いつも 1ぴき: ほえて いる 間は かかず、大きい 相棒が ここへ もどって きたら かわる。
// 技の 絵が ない 時（とちゅうで もどって きた 時など）は、左から 歩いて くる
export function pal(scene, x, py, h, base) {
  const now = scene.time ?? 0, im = buddyPic('');
  if (!im) return false;
  const H = Math.min(h * 0.56, 92), w = H * im.width / im.height, cx = leftEdge(x) + w * 0.34, by = py + h + 4;
  setBudHome(x, cx, by, H);
  if (palRoars(scene)) { scene.c15dPal = { at: now, home: 1 }; return false; }
  const on = scene.c15dPal ||= { at: now }, u = on.home ? 1 : ease((now - on.at) / 600), sy = 1 + Math.sin((now - on.at) / 420) * 0.012;
  if (!(u > 0)) return false;
  x.save(); x.globalAlpha = base; x.drawImage(im, cx - w / 2 - w * (1 - u), by - H * sy, w, H * sy); x.restore();
  return true;
}

// ───────────── たたかいの え（battle-c9b.js の c9bDraw の さいご）─────────────
export function c15dDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  if (!c?.c15dKind15) return;
  const now = (scene?.time ?? 0) / 1000, cx = px + w / 2, king = c.c15dKind15 === 'king';
  if (scene) {
    boxes(scene, !!(c.alive && c.circle15d), c.backs15d || []);
    refresh15d(scene, c);
    // 先に 絵を たのむ（技の とちゅうで 止まらない ように）
    if (!scene.c15dWarm && now > 1) { scene.c15dWarm = 1; if (king) { buddyPic(''); for (const sp of KING_POSES) warmArt(sp, [0]); } else warmArt('c15d_raptor', [0, F.hit]); } else if (king && scene.c15dWarm === 1 && now > 2) { scene.c15dWarm = 2; buddyPic('roar'); }
    if (now > 3 && !scene.c15dPose) { scene.c15dPose = 1; for (const k of (king ? ['open', 'bone', 'roar', 'kneel'] : ['call', 'bow'])) if (MONS.on() && fineOf(`${c.species}~${k}`)) MONS.battle(`${c.species}~${k}`, 0); } // 姿の 絵を 先に（かわった すぐ あとに ふつうの 姿の ままに ならない ように）
    if (king && c.calm15d) pal(scene, x, py, h, base);
  }
  // 持ち上がりかけの 骨（よこ → だんだん 立つ）
  if (king && c.alive && !c.down15d && (c.open15d || c.held15d) && !c.rest15d) { const k = (c.held15d || 0) / Math.max(1, c.need15d || 1), s = Math.min(h * 0.42, 64); P(x, 'm11hone', cx - w * 0.36, py + h - s * 0.3 - k * s * 0.2 - (c.open15d ? Math.abs(Math.sin(now * 5)) * 3 : 0), s, { a: base, r: Math.PI / 2 * (1 - k * 0.8) }); }
  const k = c15dMark(c);
  if (!k) return;
  const top = Math.max(16, py - 4);
  x.save();
  x.globalAlpha = base;
  if (k.spin && k.art) for (let i = 0; i < k.n; i++) { const b = i / k.n * Math.PI * 2 + now * 3; P(x, k.art, cx + Math.cos(b) * w * 0.26, top + 6 + Math.sin(b) * 5, 14, { a: base, c: i % 2 ? '#ffffff' : '#ffe04a', r: now * 3 }); }
  else if (k.art) P(x, k.art, cx + w * 0.38, top + 4 + Math.sin(now * 5) * 2, 26, { a: base, c: '#ffd84a' });
  x.restore();
  scene.c14Tag = { m: x.getTransform?.(), x: cx, y: portrait() ? py + h * 0.84 : py + h + 4, text: k.text, base, col: k.col };
  x.globalAlpha = base;
}
// コマンドの まどを 開いて いる 間に、群れが 走りだした・大口が 開いた（おわった）ら、いちばん 上の まどを 開き直す（ようすが かわった 時に 1回だけ）
export function refresh15d(scene, c) {
  const me = scene.myActor?.id ?? scene.myActor, now = c.circle15d ? ((c.backs15d || []).includes(me) ? 'safe' : 'bare') : c.open15d ? 'open' : '', was = scene.c15dNow;
  scene.c15dNow = now;
  if (was === undefined || was === now || !scene.myActor || !scene.menu || typeof scene.openCommand !== 'function') return false;
  const title = scene.cmdEl?.querySelector?.('.who')?.textContent || '';
  if (!title.includes('はどうする？')) return false; // 技や 相手を えらんで いる とちゅうは そのまま
  scene.openCommand();
  return true;
}

// ───────────── コマンド（battle-c9b.js の c9bCmdItems・c9bCmdPick）─────────────
const item = (text, value, tag = '') => ({ html: `<span class="dual-cmd">${text}</span>${tag ? `<span class="tag">${tag}</span>` : ''}`, value, cls: 'k-dual' });
export function c15dCmdItems(scene, a) {
  const g = a && bodyOf(scene);
  if (!g) return { items: [], info: '' };
  if (g.c15dKind15 === 'pack') {
    if (g.circle15d && !(g.backs15d || []).includes(a.id)) return { items: [item('背中を合わせる', C15D_BACK, '2人を守る')], info: '群れが、背中をねらっている！「背中を合わせる」と、となりの人も守れるぞ。' };
    if (g.circle15d) return { items: [], info: 'あなたの背中は、だいじょうぶ！今のうちに、攻撃や回復をしよう。' };
  } else {
    if (g.open15d) return { items: [item('骨を立てる', C15D_RAISE, `あと${leftOf(g)}回`)], info: '今だ！「骨を立てる」で、大あごを閉じられなくしよう！' };
    if (g.roar15d) return { items: [], info: '王の声で、体がすくんでいる…。' };
  }
  return { items: [], info: g.rest15d ? 'すきだらけだ！今のうちに、思い切り攻撃しよう！' : '' };
}
export function c15dCmdPick(scene, a, value) {
  void a;
  if (value !== C15D_BACK && value !== C15D_RAISE) return false;
  scene.send({ type: 'ability', id: value === C15D_BACK ? BACK : RAISE });
  return true;
}

// ───────────── イベントを 見せる とき（battle-c9b.js の c9bPresent の さいご）─────────────
export const buddySay = (n) => ([...n].length <= 10 ? `${n}が、ほえた！` : '相棒が、ほえた！'); // 16字まで（名前 10文字でも 入る）
export function c15dPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t, s = 'warn') => { g.audio?.sfx?.(s); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  const S = (s, or) => (Object.hasOwn(SFX_C15AX, s) ? s : or); // 物語の 係の 音（c15d_roar・c15d_kingroar）が あれば それ
  // 1つの 行動で 出す 大きな 知らせは 1つ（大事な 順）
  if (ev.c15dDown) good(ev.c15dDown.kind === 'pack' ? '群れが、道をあけた' : '王が、頭を下げた', 'sparkle');
  else if (ev.c15dBuddy) { scene.shake?.(900, 8); good(buddySay(ev.c15dBuddy.name || '相棒'), S('c15d_roar', 'blast')); }
  else if (ev.c15dRoar) { scene.shake?.(1100, 10); warn('王の声が、ひびく！', S('c15d_kingroar', 'blast')); }
  else if (ev.c15dBone) { scene.shake?.(700, 8); good('ガキーン！骨が立った！', 'blast'); }
  else if (ev.c15dRaise) good(`せえの！あと${ev.c15dRaise.left}回！`, 'hit');
  else if (ev.c15dOpen) { scene.shake?.(400, 4); warn('大口だ！骨を立てろ！'); }
  else if (ev.c15dBite) { scene.shake?.(700, 9); warn(`${short(nameIn(scene, ev.c15dBite.who))}が、がぶり！`, 'blast'); }
  else if (ev.c15dScatter) { scene.shake?.(500, 5); good('群れが、目を回した！', 'blast'); }
  else if (ev.c15dBack) good(ev.c15dBack.left ? `ぴたっ！あと${ev.c15dBack.left}人！` : 'ぴたっ！背中は守った！', 'buff');
  else if (ev.c15dCall) warn('群れに、囲まれた！');
  else if (ev.c15dPounce) { if (ev.c15dPounce.n) { scene.shake?.(600, 7); warn('背中をねらわれた！', 'blast'); } }
  else if (ev.c15dLook) scene.banner('…………。', 'combo');
}
