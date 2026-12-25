// 第5部 第2章 第2幕の ボス「ドロドン」・第3幕の ボス「モフ大王」の がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c16bc.js）
// ・技の 絵は ぜんぶ render/skfx-m13.js。ここは「今 どう すれば よいか」の しるしだけ
// ・★ 赤い 所・黒い 所は 色だけで 見分けさせない: ひびの 形（m13hibi）＋「やわらかい」／岩の 形（m13iwa）＋「かたい」
// ・ドロドン: 赤い 所が 出て いる 間、こうらに ひびの しるしと「あと○回分」。命令「赤い所をたたく」
// ・モフ大王: なだれの 前ぶれの 間、人の まどに しるし（まだ … .c16c-bare「まだ」／助かった … .c16c-safe「ぴたっ」）。命令「となりとくっつく」「毛の中にとびこむ」
// ・ようすの 絵（c16b_dorodon~crack1 など）は battle-mon-state.js
import { TAP, HUG, DIVE } from '../shared/data/abilities-c16bc.js';
import { P } from './render/skfx-k1-kit.js';
import './render/skfx-m13-props.js';
import { warmArt } from './render/skfx-m10.js';
import { buddyPic } from './render/skfx-m11.js';
import { MONS, fineOf } from './render/mon-fine-cache.js';

export const C16B_TAP = 'c16btap', C16C_HUG = 'c16chug', C16C_DIVE = 'c16cdive';
export const C16BC_CMDS = new Set([C16B_TAP, C16C_HUG, C16C_DIVE]); // ある 時は カーソルを はじめから ここ（battle.js の cmdAt）
export const C16BC_POSES = { dorodon: ['crack1', 'crack2', 'calm'], mofu: ['quake', 'calm'] };
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;
const kindOf = (c) => c?.c16bKind || c?.c16cKind || '';
const bodyOf = (scene) => (scene.enemies?.() || []).find((e) => kindOf(e) && e.alive) || null;

// いまの 札（{ text, col, art }。ない 時 null）。16字まで
export function c16bcMark(c) {
  if (!c?.alive || !kindOf(c) || c.down16b || c.down16c) return null;
  const NOW = ['#3a2a08', '#ffe9a0'];
  if (c.c16bKind) {
    if (c.red16b) return { text: `やわらかい！たたけ！あと${c.left16b}`, col: ['#7a1c10', '#fff0d0'], art: 'm13hibi', red: 1 };
    if (c.rest16b) return { text: 'のびのび：今だ！', col: NOW, art: 'bigstar' };
    return { text: ['黒いこうら：かたい', '黒いこうら：少しかたい', '軽くなって、速い！'][c.crack16b || 0], col: ['#23202c', '#e8e4f0'], art: c.crack16b > 1 ? null : 'm13iwa', quiet: 1 };
  }
  if (c.quake16c) return c.alone16c ? { text: `なだれが来る！まだの人${c.alone16c}`, col: ['#123c7c', '#e8faff'], art: 'bang', quake: 1 } : { text: 'みんな、だいじょうぶ！', col: ['#1c5a3c', '#eafff0'], art: 'm13pita', quake: 1 };
  if (c.rest16c) return { text: 'きょろきょろ：今だ！', col: NOW, art: 'bigstar' };
  return null;
}

// なだれの しるし（サーバーの ようすが かわった 時だけ）。色だけに しない（「まだ」「ぴたっ」の 字も 出す）
const CSS = `.b-mem.c16c-bare { background: linear-gradient(90deg, rgba(120, 40, 20, 0.92), rgba(60, 20, 30, 0.94)) !important; box-shadow: 0 0 0 2px #ff9a4a inset, 0 0 12px rgba(255, 154, 74, 0.7); }
.b-mem.c16c-safe { background: linear-gradient(90deg, rgba(20, 88, 64, 0.94), rgba(14, 52, 60, 0.94)) !important; box-shadow: 0 0 0 2px #7af0b8 inset, 0 0 12px rgba(122, 240, 184, 0.6); }
.b-mem.c16c-bare::after, .b-mem.c16c-safe::after { position: absolute; right: 46px; top: -5px; padding: 0 6px; border-radius: 8px; font-size: 11px; font-weight: 700; line-height: 17px; color: #fff; z-index: 3; pointer-events: none; }
.b-mem.c16c-bare::after { content: 'まだ'; background: #b0441c; }
.b-mem.c16c-safe::after { content: 'ぴたっ'; background: #1c7a54; }
.c16c-big { position: absolute; left: 50%; top: 21%; transform: translateX(-50%); z-index: 6; width: max-content; max-width: 94%; padding: 8px 14px; border: 3px solid #ffd84a; border-radius: 14px; background: rgba(12, 32, 72, 0.94); color: #fff; font-size: var(--fs-big); font-weight: 800; line-height: 1.45; text-align: center; pointer-events: none; box-shadow: 0 0 0 2px #0a1830, 0 6px 20px rgba(0, 0, 0, 0.5); }
.c16c-big b { display: block; color: #ffe060; }`;
let css = false;
const addCss = () => { if (css) return; css = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); };
// しかけの 言葉を 大きく（1回目の なだれの 前に 2回。小さい子も、何を えらべば よいか 分かる ように）
export const BIG16C = { soon: ['もうすぐ、なだれが来る！', 'ふるえたら「とびこむ」か', '「くっつく」をえらぼう！'], now: ['なだれが来る！', '「毛の中にとびこむ」か', '「となりとくっつく」をえらぼう！'] };
function big(scene, k, ms) {
  if (typeof document === 'undefined' || !scene.stage?.append) return;
  addCss(); scene.c16cBig?.remove?.();
  const d = document.createElement('div'); d.className = 'c16c-big'; d.setAttribute('role', 'status');
  BIG16C[k].forEach((t, i) => { const e = document.createElement(i ? 'span' : 'b'); e.textContent = t; if (i > 1) d.append(document.createElement('br')); d.append(e); });
  scene.stage.append(d); scene.c16cBig = d; setTimeout(() => d.remove(), ms);
}
function boxes(scene, on, safe) {
  const key = on ? `1|${safe.join()}` : '';
  if ((scene.c16cBoxes ?? '') === key || typeof document === 'undefined') return;
  scene.c16cBoxes = key;
  addCss();
  for (const [k, s] of scene.statusBoxes || []) { const ally = scene.c?.get?.(k), can = on && ally?.side !== 'enemy' && ally?.alive !== false; s.box?.classList?.toggle('c16c-safe', can && safe.includes(k)); s.box?.classList?.toggle('c16c-bare', can && !safe.includes(k)); }
}

// ───────────── たたかいの え（battle-c9b.js の c9bDraw の さいご）─────────────
export function c16bcDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  const kind = kindOf(c);
  if (!kind) return;
  const now = (scene?.time ?? 0) / 1000, cx = px + w / 2, doro = kind === 'dorodon';
  if (scene) {
    if (!doro) boxes(scene, !!(c.alive && c.quake16c), c.safe16c || []);
    refresh16bc(scene, c);
    // 先に 絵を たのむ（技の とちゅうで 止まらない・姿が おくれない ように）
    if (!scene.c16bcWarm && now > 1) { scene.c16bcWarm = 1; warmArt(c.species, [0]); if (!doro) buddyPic(''); // 相棒と くっつく 時の 絵
    }
    if (now > 3 && !scene.c16bcPose) { scene.c16bcPose = 1; for (const k of C16BC_POSES[kind]) if (MONS.on() && fineOf(`${c.species}~${k}`)) MONS.battle(`${c.species}~${k}`, 0); }
  }
  const k = c16bcMark(c);
  if (!k) return;
  const top = Math.max(18, py + 2);
  x.save();
  x.globalAlpha = base;
  if (k.red) {
    // こうらの 赤い 所（やわらかい）と、割れるまでの 数
    P(x, k.art, cx - w * 0.1, py + h * 0.34, Math.min(74, w * 0.36) * (1 + Math.sin(now * 3) * 0.04), { a: base });
    const n = c.need16b || 1, got = c.held16b || 0;
    for (let i = 0; i < n; i++) P(x, 'm13kake', cx + (i - (n - 1) / 2) * 17, top - 2, i < got ? 17 : 12, { a: base * (i < got ? 1 : 0.34) });
  } else if (k.quake) {
    for (const s of [-1, 1]) P(x, k.art, cx + s * w * 0.4, top + 6 + Math.sin(now * 4 + s) * 2, 26, { a: base, c: '#ffd84a' });
    const n = c.need16c || 1, got = c.held16c || 0;
    if (n > 1) for (let i = 0; i < n; i++) P(x, 'm13yukidama', cx + (i - (n - 1) / 2) * 18, top - 2, i < got ? 17 : 12, { a: base * (i < got ? 1 : 0.4) });
  } else if (k.quiet) { if (k.art) P(x, k.art, cx + w * 0.38, top + 8, 22, { a: base * 0.9 }); } else for (const s of [-1, 1]) P(x, k.art, cx + s * w * 0.36, top + 6 + Math.sin(now * 2.4 + s) * 2, 22, { a: base, c: '#ffe04a' });
  x.restore();
  scene.c14Tag = { m: x.getTransform?.(), x: cx, y: portrait() ? py + h * 0.84 : py + h + 4, text: k.text, base, col: k.col };
  x.globalAlpha = base;
}
// コマンドの まどを 開いて いる 間に、赤い 所・なだれの 前ぶれが 出た（おわった・自分が 助かった）ら、いちばん 上の まどを 開き直す（ようすが かわった 時に 1回だけ）
export function refresh16bc(scene, c) {
  const me = scene.myActor?.id ?? scene.myActor, now = c.red16b ? 'red' : c.quake16c ? ((c.safe16c || []).includes(me) ? (c.alone16c ? 'help' : 'safe') : 'bare') : '', was = scene.c16bcNow;
  scene.c16bcNow = now;
  if (was === undefined || was === now || !scene.myActor || !scene.menu || typeof scene.openCommand !== 'function') return false;
  const title = scene.cmdEl?.querySelector?.('.who')?.textContent || '';
  if (!title.includes('はどうする？')) return false; // 技や 相手を えらんで いる とちゅうは そのまま
  scene.openCommand();
  return true;
}

// ───────────── コマンド（battle-c9b.js の c9bCmdItems・c9bCmdPick）─────────────
const item = (text, value, tag = '') => ({ html: `<span class="dual-cmd">${text}</span>${tag ? `<span class="tag">${tag}</span>` : ''}`, value, cls: 'k-dual' });
export function c16bcCmdItems(scene, a) {
  const g = a && bodyOf(scene);
  if (!g) return { items: [], info: '' };
  if (g.c16bKind) {
    if (g.red16b) return { items: [item('赤い所をたたく', C16B_TAP, `あと${g.left16b}回分`)], info: 'まだやわらかい！「赤い所をたたく」は、ふつうの攻撃の2回分、岩が割れるぞ！' };
    return { items: [], info: g.rest16b ? 'のびのびして、すきだらけだ！今のうちに、思い切り攻撃しよう！' : '' };
  }
  if (g.quake16c) {
    const safe = (g.safe16c || []).includes(a.id), left = g.left16c;
    if (safe && !g.alone16c) return { items: [], info: 'みんな、だいじょうぶ！今のうちに、攻撃や回復をしよう。' };
    const near = safe ? '仲間を助ける' : g.alone16c > 1 ? '2人助かる' : '自分が助かる', hug = item('となりとくっつく', C16C_HUG, near), dive = item('毛の中にとびこむ', C16C_DIVE, left ? `雪をはらう：あと${left}` : '自分が助かる');
    if (safe) return { items: [hug], info: `あなたは、だいじょうぶ！まだの人が、${g.alone16c}人いる。くっついてあげよう！` };
    return { items: left ? [dive, hug] : [hug, dive], info: left ? 'なだれが来る！「とびこむ」と、雪をはらえる。「くっつく」と、2人が助かるぞ！' : 'なだれが来る！雪は、もうはらえた。あとは、みんなでくっつこう！' };
  }
  return { items: [], info: g.rest16c ? '前が見えて、きょろきょろしている！今のうちに、思い切り攻撃しよう！' : '' };
}
export function c16bcCmdPick(scene, a, value) {
  void a;
  if (!C16BC_CMDS.has(value)) return false;
  scene.send({ type: 'ability', id: value === C16B_TAP ? TAP : value === C16C_HUG ? HUG : DIVE });
  return true;
}

// ───────────── イベントを 見せる とき（battle-c9b.js の c9bPresent の さいご）─────────────
export function c16bcPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t, s = 'warn') => { g.audio?.sfx?.(s); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  // 1つの 行動で 出す 大きな 知らせは 1つ（大事な 順）
  if (ev.c16bcDown) good(ev.c16bcDown.kind === 'dorodon' ? '最後の岩が、落ちた' : '最後の雪が、落ちた');
  else if (ev.c16bBreak) { scene.shake?.(500, 6); good('ぱきーん！岩が割れた！', 'blast'); }
  else if (ev.c16bTap) good(`ぴしっ！あと${ev.c16bTap.left}回分！`, 'hit');
  else if (ev.c16bRed) warn('赤い所が、見えた！');
  else if (ev.c16bThud) { scene.shake?.(700, 8); warn('固まって、どすーん！', 'blast'); }
  else if (ev.c16cClear) { scene.shake?.(500, 5); good('雪が落ちた！今だ！'); }
  else if (ev.c16cShake) { scene.shake?.(500, 3); if (ev.c16cShake.first && scene.stage?.append) { g.audio?.sfx?.('warn'); big(scene, 'now', 5200); } else warn('ぶるっ！なだれが来る！'); }
  else if (ev.c16cSoon) { g.audio?.sfx?.('warn'); big(scene, 'soon', 4600); }
  else if (ev.c16cHug) good(ev.c16cHug.left ? `ぴたっ！あと${ev.c16cHug.left}人！` : 'ぴたっ！みんな安心！', 'buff');
  else if (ev.c16cDive) good(ev.c16cDive.left ? `ぼふっ！雪は、あと${ev.c16cDive.left}！` : 'ぼふっ！雪をはらった！', 'buff');
  else if (ev.c16cSlide) { scene.shake?.(700, 7); if (ev.c16cSlide.n) warn('どどーっ！うもれた！', 'blast'); else good('なだれから、助かった！'); }
}
