// 第5部 第1章 第2幕「草の海」の 風切りのオオツバサ・草山のドスンの がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c15b.js）
// ・技の 絵は ぜんぶ render/skfx-m9.js。ここは「今 どう すれば よいか」の しるしだけ
// ・オオツバサ: 地面を 動く 大きな 影・影の 下の 人の まどに 影（.c15b-shade）・札「影が、○○の上！」・声の 数。命令「声を出す」（いちばん 上）
// ・ドスン: 札「丸まった：横へ飛べ」「転がってくる！横へ飛べ」・目を 回して いる 間は 星。命令「横へ飛ぶ」（いちばん 上。中みは「防御」と 同じ）
// ・ようすの 絵「c15b_wing~dive」・「~tired」・「c15b_dosun~ball」・「~dizzy」・「~sleep」は battle-mon-state.js（こまかい 絵が ある 時だけ）
import { SHOUT } from '../shared/data/abilities-c15b.js';
import { P } from './render/skfx-k1-kit.js';
import './render/skfx-m9-props.js';

export const C15B_VOICE = 'c15bvoice', C15B_HOP = 'c15bhop';
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;
const bodyOf = (scene) => (scene.enemies?.() || []).find((e) => e.c15bKind && e.alive) || null;
const nameIn = (scene, id) => scene?.c?.get?.(id)?.name || '';

// いまの 札（{ text, col, art, n, spin }。ない 時 null）
export function c15bMark(c, nameOf = () => '') {
  if (!c?.alive || !c.c15bKind || c.down15b) return null;
  if (c.up15b) { const n = nameOf(c.who15b) || '仲間'; return { text: c.voice15b ? `声を出そう！あと${Math.max(1, c.need15b - c.voice15b)}人` : `影が、${n.length > 7 ? '仲間' : n}の上！`, col: ['#0e2238', '#d8f0ff'], art: 'bang', n: 1 }; }
  if (c.ball15b) return { text: c.ball15b > 1 ? '丸まった：横へ飛ぶ用意' : c.again15b ? 'もどってくる！横へ飛べ' : '転がってくる！横へ飛べ', col: c.ball15b > 1 ? ['#24380e', '#ecffc8'] : ['#6a2408', '#ffe8b8'], art: c.ball15b > 1 ? null : 'bang', n: 1 };
  if (c.rest15b) return { text: c.c15bKind === 'wing' ? '息切れ中：今だ、攻撃！' : '目を回している：今だ、攻撃！', col: ['#3a2a08', '#ffe9a0'], art: c.c15bKind === 'wing' ? null : 'bigstar', n: 4, spin: 1 };
  return null;
}

// 影の 下の 人の まど（サーバーの ようすが かわった 時だけ）
const CSS = `.b-mem.c15b-shade { background: radial-gradient(ellipse 70% 85% at 50% 45%, rgba(4, 10, 24, 0.92), rgba(10, 24, 48, 0.55) 70%, rgba(10, 24, 48, 0.2)) !important; box-shadow: 0 0 0 2px #ffd84a inset, 0 0 12px rgba(255, 216, 74, 0.7); }`;
let css = false;
function shade(scene, id) {
  if (scene.c15bShade === id || typeof document === 'undefined') return;
  scene.c15bShade = id;
  if (!css && id) { css = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
  for (const [k, s] of scene.statusBoxes || []) s.box?.classList?.toggle('c15b-shade', k === id);
}

// ───────────── たたかいの え（battle-c9b.js の c9bDraw の さいご）─────────────
export function c15bDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  if (!c?.c15bKind) return;
  const now = (scene?.time ?? 0) / 1000, cx = px + w / 2;
  if (scene) {
    shade(scene, c.alive && c.up15b ? c.who15b : '');
    refresh15b(scene, c);
  }
  const k = c15bMark(c, (id) => nameIn(scene, id));
  if (!k) return;
  const top = Math.max(16, py - 4);
  x.save();
  // 地面の 影: ゆっくり 円を かいて 動く
  if (c.up15b) P(x, 'm9kage', cx + Math.sin(now * 1.3) * w * 0.3, py + h + 5 + Math.cos(now * 1.3) * 3, Math.max(110, w * 0.95), { a: 0.62 * base, sy: 0.3 });
  x.globalAlpha = base;
  if (k.spin && k.art) for (let i = 0; i < k.n; i++) { const b = i / k.n * Math.PI * 2 + now * 3; P(x, k.art, cx + Math.cos(b) * w * 0.26, top + 6 + Math.sin(b) * 5, 14, { a: base, c: i % 2 ? '#ffffff' : '#ffe04a', r: now * 3 }); }
  else if (k.art) P(x, k.art, cx + w * 0.38, top + 4 + Math.sin(now * 5) * 2, 26, { a: base, c: '#ffd84a' });
  // 声の 数
  if (c.up15b && c.need15b > 1) for (let i = 0; i < c.need15b; i++) P(x, 'm9goe', cx - w * 0.4 + i * 20, top + 6, 18, { a: base * (i < c.voice15b ? 1 : 0.32) });
  x.restore();
  scene.c14Tag = { m: x.getTransform?.(), x: cx, y: portrait() ? py + h * 0.84 : py + h + 4, text: k.text, base, col: k.col };
  x.globalAlpha = base;
}
// コマンドの まどを 開いて いる 間に、影・玉が 来たら（おわったら）いちばん 上の まどを 開き直す（ようすが かわった 時に 1回だけ）
export function refresh15b(scene, c) {
  const now = c.up15b ? 'up' : c.ball15b ? 'ball' : '', was = scene.c15bNow;
  scene.c15bNow = now;
  if (was === undefined || was === now || !scene.myActor || !scene.menu || typeof scene.openCommand !== 'function') return false;
  const title = scene.cmdEl?.querySelector?.('.who')?.textContent || '';
  if (!title.includes('はどうする？')) return false; // 技や 相手を えらんで いる とちゅうは そのまま
  scene.openCommand();
  return true;
}

// ───────────── コマンド（battle-c9b.js の c9bCmdItems・c9bCmdPick）─────────────
const item = (text, value, tag = '') => ({ html: `<span class="dual-cmd">${text}</span>${tag ? `<span class="tag">${tag}</span>` : ''}`, value, cls: 'k-dual' });
export function c15bCmdItems(scene, a) {
  const g = a && bodyOf(scene);
  if (g?.up15b && (a.abilities || []).includes(SHOUT)) {
    const left = Math.max(1, (g.need15b || 1) - (g.voice15b || 0)), n = nameIn(scene, g.who15b) || '仲間';
    return { items: [item('声を出す', C15B_VOICE, `あと${left}人`)], info: g.who15b === a.id ? `影が、あなたの上！「声を出す」か「防御」！（あと${left}人の声で、びっくりする）` : `影が、${n}の上！「声を出す」で、びっくりさせよう。（あと${left}人）` };
  }
  if (g?.ball15b) {
    const ok = (g.guard15b || []).includes(a.id);
    return ok ? { items: [], info: 'よける用意は、できている。今のうちに、回復や準備をしよう。' } : { items: [item('横へ飛ぶ', C15B_HOP, 'よける')], info: '転がってくるぞ！「横へ飛ぶ」で、よけよう！' };
  }
  return { items: [], info: g?.rest15b ? 'すきだらけだ！今のうちに、思い切り攻撃しよう！' : '' };
}
export function c15bCmdPick(scene, a, value) {
  if (value === C15B_VOICE) { scene.send({ type: 'ability', id: SHOUT }); return true; }
  if (value === C15B_HOP) { scene.send({ type: 'defend' }); return true; }
  return false;
}

// ───────────── イベントを 見せる とき（battle-c9b.js の c9bPresent の さいご）─────────────
export function c15bPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t, s = 'warn') => { g.audio?.sfx?.(s); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  const who = (id) => { const n = nameIn(scene, id); return n && n.length <= 7 ? n : '仲間'; };
  // 1つの 行動で 出す 大きな 知らせは 1つ（大事な 順）
  if (ev.c15bDown) { scene.shake?.(400, 3); good(ev.c15bDown.kind === 'wing' ? 'オオツバサが、下りてきた！' : 'ドスンが、ねむった…'); }
  else if (ev.c15bScare) { scene.shake?.(600, 7); good('びっくり！今だ、攻撃！', 'blast'); }
  else if (ev.c15bShout?.left) good(`わーっ！あと${ev.c15bShout.left}人！`, 'buff');
  else if (ev.c15bMove) warn(`影が、${who(ev.c15bMove.who)}の上へ！`);
  else if (ev.c15bRise) warn(`影が、${who(ev.c15bRise.who)}の上に！`);
  else if (ev.c15bDive) { scene.shake?.(600, 8); if (ev.c15bDive.kept) good('くちばしが、ささった！', 'blast'); }
  else if (ev.c15bBack) { scene.shake?.(500, 6); warn('跳ね返った！もう1回来る！'); }
  else if (ev.c15bCrash) { scene.shake?.(700, 8); good(ev.c15bCrash.all ? 'みんなよけた！大チャンス！' : '目を回した！今だ、攻撃！', 'blast'); }
  else if (ev.c15bBall) warn(ev.c15bBall.left > 1 ? 'ころん！丸まった！' : '来るぞ！横へ飛べ！');
  else if (ev.c15bHard) warn('かたい！攻撃はあとで！', 'hit');
}
