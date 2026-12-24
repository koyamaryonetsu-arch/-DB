// 第5部 第3章 第4幕の ボス「ゼロバン」の がめん（client/battle-c17.js から よぶ。サーバーがわは shared/battle-c17d.js）※ ネタバレ注意
// ・番号札の 人の まど: 名前の 所が「3番」の 札に なる（色だけで なく、字と 札の 形）。外れると 名前が もどる
// ・名前が もどる 時: その 人の 名前が、まん中に 大きく うかぶ（相棒の「…きゅ！」の 時は いちばん 大きく、ゆっくり）
// ・助けに 来た 友だち: 左の はしから 走って 来て、すぐ もどる（1回だけ）
// ・目に 安全に: 光は 1回 ふくらんで、ゆっくり うすく なるだけ
import { FRIENDS17 } from '../shared/data/c17d-friends.js';
import { P } from './render/skfx-k1-kit.js';
import { MONS } from './render/mon-fine-cache.js';

const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), ease = (v) => 1 - (1 - v) ** 3;
const alliesOf = (scene) => scene?.allies?.() || [];
export const NAME_WAIT = 740, NAME_MS = [1100, 1750], FRIEND_MS = 2400; // NAME_WAIT … 札が ぱりんと 外れるまで

// 札が 付いて いる、ほかの 人（me … 自分）
export const tagWho17 = (scene, c, me) => alliesOf(scene).filter((a) => a.alive && a.id !== me && (c.tags17 || []).includes(a.id));
// 命令「名前をよぶ」: 2人 いじょうなら だれを よぶか えらぶ
export function zeroPick17(scene, c, a, id) {
  const list = tagWho17(scene, c, a?.id), send = (target) => scene.send({ type: 'ability', id, target });
  if (list.length < 2) { if (list[0]) { send(list[0].id); return true; } return false; }
  scene.showMenu(list.map((x) => ({ label: `${x.name}（${c.nums17[c.tags17.indexOf(x.id)]}番）`, value: x.id })), (it) => send(it.value), () => scene.openCommand(), 'だれの名前をよぶ？');
  scene.targeting = { side: 'ally', done: send, dead: false };
  return true;
}

// ───────────── 人の まど: 名前の 所の 番号札 ─────────────
const CSS = `.b-mem.c17-num { box-shadow: 0 0 0 2px #b8c0d4 inset; filter: saturate(0.45); }
.b-mem .n.c17-fuda { background: #fffaf0; color: #34406c; border: 1px solid #5c6478; border-radius: 4px; padding: 0 8px; font-weight: 800; text-shadow: none; }`;
let css = false;
export function numbers17(scene, c) {
  const ids = c.alive && !c.down17 ? c.tags17 || [] : [], key = ids.map((id, i) => `${id}:${c.nums17?.[i]}`).join();
  if ((scene.c17Nums ?? '') === key && !ids.length) return;
  scene.c17Nums = key;
  if (typeof document !== 'undefined' && !css) { css = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
  for (const a of alliesOf(scene)) {
    const s = scene.statusBoxes?.get?.(a.id), i = ids.indexOf(a.id), text = i < 0 ? a.name : `${c.nums17[i]}番`;
    if (!s?.name) continue;
    if (s.name.textContent !== text) s.name.textContent = text;
    s.name.classList?.toggle('c17-fuda', i >= 0); // まどを 書き直す たびに 名前の 形が もどるので、付いて いる 間は 毎回
    s.box?.classList?.toggle('c17-num', i >= 0);
  }
}

// ───────────── 名前が もどる ─────────────
export function nameBack17(scene, id, big = 0) {
  const a = alliesOf(scene).find((x) => x.id === id), g = scene?.game;
  if (!a) return;
  scene.c17Name = { name: a.name, at: scene.time ?? 0, big };
  if (big) g?.audio?.sfx?.(g.audio.has?.('c15_kyu') ? 'c15_kyu' : 'sparkle');
  else g?.audio?.sfx?.('sparkle');
}
// 技の 絵より 手前に かく（battle.js が さいごに よぶ）。大きさは 魔物の 絵と おなじ ものさし
export function drawName17(scene, x) {
  const n = scene?.c17Name, at = scene?.c17At, t = n ? (scene.time ?? 0) - n.at - NAME_WAIT : 0, len = n ? NAME_MS[n.big ? 1 : 0] : 0;
  if (!n || !at?.m?.d) return false;
  if (t >= len || t < -NAME_WAIT) { scene.c17Name = null; return false; }
  if (t <= 0) return false;
  const m = at.m, W0 = x.canvas.width, H0 = x.canvas.height, cx = (W0 / 2 - m.e) / m.a, wide0 = W0 / m.a;
  const u = ease(seg(t, 0, n.big ? 520 : 260)), a = at.base * u * (1 - seg(t, len * 0.74, len)), y = (H0 * (n.big ? 0.36 : 0.32) - m.f) / m.d - u * 8;
  let s = (n.big ? 40 : 28) * (0.7 + 0.3 * u);
  x.save();
  x.setTransform(m);
  x.globalAlpha = a;
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  // 長い 名前は、はばに 合わせて 小さく（文字は つぶさない）
  x.font = `900 ${s}px sans-serif`;
  const max = wide0 * 0.8, wide = x.measureText(n.name).width;
  if (wide > max) { s *= max / wide; x.font = `900 ${s}px sans-serif`; }
  const W = Math.min(wide, max) / 2 + 40, gl = x.createRadialGradient(cx, y, 4, cx, y, W);
  gl.addColorStop(0, n.big ? 'rgba(255, 226, 150, 0.8)' : 'rgba(255, 236, 180, 0.5)'); gl.addColorStop(1, 'rgba(255, 226, 150, 0)');
  x.fillStyle = gl; x.fillRect(cx - W, y - W, W * 2, W * 2);
  x.lineWidth = Math.max(4, s * 0.2); x.strokeStyle = '#6a3a10'; x.strokeText(n.name, cx, y);
  x.fillStyle = '#fff6d0'; x.fillText(n.name, cx, y);
  if (n.big) for (let i = 0; i < 6; i++) { const v = seg(t, 80 + i * 90, 1000 + i * 90), b = i / 6 * Math.PI * 2; if (v > 0 && v < 1) P(x, 'star', cx + Math.cos(b) * W * (0.6 + v * 0.5), y + Math.sin(b) * (20 + v * 26), 16, { a: a * Math.sin(v * Math.PI), c: '#ffe07a' }); }
  x.restore();
  return true;
}

// ───────────── 助けに 来た 友だち ─────────────
const ART = { neck: 'm15dkubi', doko: 'm15dtaiko' }; // 戦いの 姿の 絵が ない 2人（大きな しるしで 出す）
const leftEdge = (x) => { const m = x.getTransform?.(); return m?.a ? -m.e / m.a : 0; };
const picOf = (id) => { const sp = FRIENDS17.find((q) => q.id === id)?.sp; return sp ? MONS.battle?.(sp, 0) || null : null; };
// 次に 来る 友だちの 絵を 先に たのむ（来た 時に すぐ 出る ように。1人ずつ）
export function warmFriend17(scene, c) { if (c.next17 && scene.c17Next !== c.next17 && (scene.time ?? 0) > 3000) { scene.c17Next = c.next17; picOf(c.next17); } }
export function friendIn17(scene, f) { scene.c17Friend = { id: f.id, at: scene.time ?? 0 }; }
export function drawFriend17(scene, x, py, h, base) {
  const f = scene.c17Friend;
  if (!f) return false;
  const im = picOf(f.id);
  // 絵が まだ なら、できるまで 少し 待つ（1.5びょうまで。それでも なければ 星の しるし）
  if (!im && !ART[f.id] && !f.go && (scene.time ?? 0) - f.at < 1500) return false;
  if (!f.go) { f.go = 1; f.at = scene.time ?? 0; }
  const t = (scene.time ?? 0) - f.at;
  if (t >= FRIEND_MS || t < 0) { scene.c17Friend = null; return false; }
  const u = ease(seg(t, 0, 420)), out = seg(t, FRIEND_MS - 460, FRIEND_MS) ** 2, H = Math.max(80, Math.min(h * 0.72, 130)), L = leftEdge(x), hop = Math.abs(Math.sin(t / 190)) * 7 * (1 - out);
  const w = im?.width ? H * im.width / im.height : H, cx = L + w * 0.52 - (w + 20) * (1 - u) - (w + 30) * out, by = py + h + 6 - hop;
  x.save();
  x.globalAlpha = base;
  if (im?.width) { x.translate(cx, by); x.scale(-1, 1); x.drawImage(im, -w / 2, -H, w, H); } else P(x, ART[f.id] || 'bigstar', cx, by - H / 2, H, { a: base });
  x.restore();
  return true;
}
