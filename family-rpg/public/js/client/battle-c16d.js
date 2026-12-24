// 第5部 第2章 第4幕の ボス「ヒエモエ」と、相棒が いっしょに 戦う 時の がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c16d.js・shared/battle-pal16.js）
// ・技の 絵は ぜんぶ render/skfx-m14.js。ここは「今 どう すれば よいか」の しるしと、左の はしに 立つ 相棒だけ
// ・★ 色だけで 見分けさせない: 赤 ＝ 炎の 形（m12hono）＋「赤い炎：冷たく！」／青 ＝ とげの 形（m14toge）＋「青いとげ：熱く！」／湯気 ＝ まるい くも（m14yuge）
// ・目に 安全に: 色は しるしを ゆっくり ゆらすだけ（点めつ しない）
// ・ようすの 絵（c16d_hiemoe~red など）は battle-mon-state.js
import { SNOW, STONE } from '../shared/data/abilities-c16d.js';
import { P } from './render/skfx-k1-kit.js';
import './render/skfx-m14-props.js';
import { warmArt } from './render/skfx-m10.js';
import { buddyPic } from './render/skfx-m11.js';
import { MONS, fineOf } from './render/mon-fine-cache.js';

export const C16D_SNOW = 'c16dsnow', C16D_STONE = 'c16dstone';
export const C16D_CMDS = new Set([C16D_SNOW, C16D_STONE]); // ある 時は カーソルを はじめから ここ（battle.js の cmdAt）
export const C16D_POSES = ['red', 'blue', 'steam', 'calm'];
export const PAL_STAGE = 5; // いっしょに 戦う 時の 相棒の 大きさ（world/c15a-steps.js の buddyStage）
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;
const bodyOf = (scene) => (scene.enemies?.() || []).find((e) => e.c16dKind && e.alive) || null;

// いまの 札（{ text, col, art }。ない 時 null）。16字まで
export function c16dMark(c) {
  if (!c?.alive || !c.c16dKind || c.down16d) return null;
  if (c.hue16d === 'red') return { text: `赤い炎：冷たく！あと${c.left16d}`, col: ['#7a1c10', '#fff0d0'], art: 'm12hono', hue: 1 };
  if (c.hue16d === 'blue') return { text: `青いとげ：熱く！あと${c.left16d}`, col: ['#123c7c', '#e8faff'], art: 'm14toge', hue: 1 };
  if (c.steam16d) return { text: 'ほわほわ湯気：今だ！', col: ['#3a2a08', '#ffe9a0'], art: 'm14yuge' };
  return null;
}

// ───────────── 相棒（左の はしに 立つ。助ける 時に 1歩 前へ）─────────────
const leftEdge = (x) => { const m = x.getTransform?.(); return m?.a ? -m.e / m.a : 0; };
const ease = (v) => 1 - (1 - Math.max(0, Math.min(1, v))) ** 3;
export const PAL_ACT = 1100; // 1つ 助ける 動き（ミリ秒）
// 手に 持つ 物・頭の 上に 出る しるし
export const PAL_ART = { snow: 'm13yukidama', stone: 'm14ishi', carry: 'leaf', guard: 'shield', shield: 'shield', roar: 'note' };
export function pal16(scene, x, py, h, base) {
  const now = scene.time ?? 0, act = scene.pal16Act, v = act ? (now - act.at) / PAL_ACT : 1, on = v >= 0 && v < 1, im = (on && act.kind === 'roar' && buddyPic('roar', PAL_STAGE)) || buddyPic('', PAL_STAGE);
  if (!im) return false;
  // 立つ 所は はじめに きめたまま（敵が へっても 動かない）。3びき いじょうの 時は、かさならない ように 少し 小さく
  const at = scene.pal16At ||= { t: now, by: py + h + 4, H: Math.max(64, Math.min(h * 0.62, 104)) * ((scene.enemies?.() || []).length > 2 ? 0.8 : 1) }, H = at.H, w = H * im.width / im.height, u = ease((now - at.t) / 700), hop = on ? Math.sin(v * Math.PI) : 0;
  const cx = leftEdge(x) + w * 0.36 - w * (1 - u) + hop * w * 0.3, by = at.by - hop * H * 0.1, sy = 1 + Math.sin((now - at.t) / 420) * 0.012;
  x.save(); x.globalAlpha = base; x.drawImage(im, cx - w / 2, by - H * sy, w, H * sy);
  const art = on && PAL_ART[act.kind];
  if (art) P(x, art, cx + w * 0.3 + (act.kind === 'snow' || act.kind === 'stone' ? ease(v * 1.3) * w * 0.9 : 0), by - H * 0.95 - hop * 12, H * 0.34, { a: base * Math.min(1, (1 - v) * 4), ...(art === 'note' ? { c: '#ffd84a' } : {}) });
  x.restore();
  return true;
}

// ───────────── たたかいの え（battle-c9b.js の c9bDraw の さいご）─────────────
export function c16dDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  if (c?.pal16 && scene) {
    const first = (scene.enemies?.() || []).find((e) => e.alive) || c;
    if (first.id === c.id) pal16(scene, x, py, h, base);
  }
  if (!c?.c16dKind) return;
  const now = (scene?.time ?? 0) / 1000, cx = px + w / 2;
  if (scene) {
    refresh16d(scene, c);
    // 先に 絵を たのむ（技の とちゅうで 止まらない・姿が おくれない ように）
    if (!scene.c16dWarm && now > 1) { scene.c16dWarm = 1; warmArt(c.species, [0]); }
    if (now > 3 && !scene.c16dPose) { scene.c16dPose = 1; for (const k of C16D_POSES) if (MONS.on() && fineOf(`${c.species}~${k}`)) MONS.battle(`${c.species}~${k}`, 0); }
  }
  const k = c16dMark(c);
  if (!k) return;
  const top = Math.max(18, py + 2);
  x.save();
  x.globalAlpha = base;
  for (const s of [-1, 1]) P(x, k.art, cx + s * w * 0.4, top + 8 + Math.sin(now * 2 + s) * 2, k.hue ? 30 : 34, { a: base });
  if (k.hue) { // 1つの 色を 落ち着かせる 数（丸く うまって いく）
    const n = c.need16d || 1, got = c.held16d || 0, red = c.hue16d === 'red';
    if (n > 1) for (let i = 0; i < n; i++) P(x, red ? 'm13yukidama' : 'm14ishi', cx + (i - (n - 1) / 2) * 20, top - 2, i < got ? 19 : 13, { a: base * (i < got ? 1 : 0.4) });
  }
  x.restore();
  scene.c14Tag = { m: x.getTransform?.(), x: cx, y: portrait() ? py + h * 0.84 : py + h + 4, text: k.text, base, col: k.col };
  x.globalAlpha = base;
}
// コマンドの まどを 開いて いる 間に 色が 出た・かわった・おわったら、いちばん 上の まどを 開き直す（ようすが かわった 時に 1回だけ）
export function refresh16d(scene, c) {
  const now = c.hue16d || '', was = scene.c16dNow;
  scene.c16dNow = now;
  if (was === undefined || was === now || !scene.myActor || !scene.menu || typeof scene.openCommand !== 'function') return false;
  const title = scene.cmdEl?.querySelector?.('.who')?.textContent || '';
  if (!title.includes('はどうする？')) return false; // 技や 相手を えらんで いる とちゅうは そのまま
  scene.openCommand();
  return true;
}

// ───────────── コマンド（battle-c9b.js の c9bCmdItems・c9bCmdPick）─────────────
const item = (text, value, tag) => ({ html: `<span class="dual-cmd">${text}</span><span class="tag">${tag}</span>`, value, cls: 'k-dual' });
export function c16dCmdItems(scene, a) {
  const g = a && bodyOf(scene);
  if (!g) return { items: [], info: '' };
  if (g.hue16d) {
    const red = g.hue16d === 'red';
    return { items: [item('雪玉を投げる', C16D_SNOW, '冷たい'), item('焼き石を投げる', C16D_STONE, '熱い')], info: red ? '体が赤い！赤い時は、冷たく！「雪玉」か、氷の技で、落ち着かせよう！' : '体が青い！青い時は、熱く！「焼き石」か、炎の技で、落ち着かせよう！' };
  }
  return { items: [], info: g.steam16d ? '湯気になって、うとうとしている！今のうちに、思い切り攻撃しよう！' : '' };
}
export function c16dCmdPick(scene, a, value) {
  void a;
  if (!C16D_CMDS.has(value)) return false;
  scene.send({ type: 'ability', id: value === C16D_SNOW ? SNOW : STONE });
  return true;
}

// ───────────── イベントを 見せる とき（battle-c9b.js の c9bPresent の さいご）─────────────
// 相棒の 知らせ（名前は 10文字まで。長い 時は「相棒」）。16字まで
const PAL_SAY = { guard: ['が、前に立った！', 'が前に立った！'], shield: ['が、かばった！'], carry: ['が、草を運んだ！', 'が草を運んだ！'], roar: ['が、ほえた！'], snow: ['の雪玉！'], stone: ['の焼き石！'] };
export function palSay(p) { const n = p.name || '相棒', l = PAL_SAY[p.kind] || ['が、助けた！']; return l.map((s) => n + s).find((s) => [...s].length <= 16) || `相棒${l[0]}`; }
export function c16dPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t, s = 'warn') => { g.audio?.sfx?.(s); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  if (ev.pal16) scene.pal16Act = { at: scene.time ?? 0, kind: ev.pal16.kind };
  // 1つの 行動で 出す 大きな 知らせは 1つ（大事な 順）
  if (ev.c16dDown) good('ぽふん。湯気になった');
  else if (ev.c16dSteam) good('湯気になった！今だ！');
  else if (ev.c16dFlip) warn(ev.c16dFlip.hue === 'red' ? '今度は、赤！冷たく！' : '今度は、青！熱く！', 'buff');
  else if (ev.c16dCalm) good(ev.c16dCalm.was === 'red' ? `冷えてきた！あと${ev.c16dCalm.left}回！` : `温まってきた！あと${ev.c16dCalm.left}回！`, 'buff');
  else if (ev.c16dHue) warn(ev.c16dHue.hue === 'red' ? '赤くなった！冷たく！' : '青くなった！熱く！');
  else if (ev.c16dBurst) { scene.shake?.(600, 6); warn('色が、あふれ出した！', 'blast'); }
  else if (ev.c16dWrong) good(ev.c16dWrong.hue === 'red' ? '赤い時は、冷たく！' : '青い時は、熱く！', 'buff');
  else if (ev.pal16) good(palSay(ev.pal16), ev.pal16.kind === 'roar' ? (g.audio?.has?.('c15d_roar') ? 'c15d_roar' : 'blast') : 'buff');
}
