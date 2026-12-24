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
export const NAME_MS = [1300, 2300], FRIEND_MS = 2400;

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
export function drawName17(scene, x, cx, py, w, h, base) {
  const n = scene.c17Name, t = n ? (scene.time ?? 0) - n.at : 0, len = n ? NAME_MS[n.big ? 1 : 0] : 0;
  if (!n) return false;
  if (t >= len || t < 0) { scene.c17Name = null; return false; }
  const u = ease(seg(t, 0, n.big ? 520 : 260)), a = base * u * (1 - seg(t, len * 0.72, len)), y = py + h * (n.big ? 0.42 : 0.3) - u * 14;
  let s = (n.big ? 44 : 30) * (0.7 + 0.3 * u);
  x.save();
  x.globalAlpha = a;
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  // 長い 名前は、はばに 合わせて 小さく（文字は つぶさない）
  x.font = `900 ${s}px sans-serif`;
  const max = Math.max(150, w * 1.25), wide = x.measureText(n.name).width;
  if (wide > max) { s *= max / wide; x.font = `900 ${s}px sans-serif`; }
  const W = Math.min(wide, max) / 2 + 34, gl = x.createRadialGradient(cx, y, 4, cx, y, W);
  gl.addColorStop(0, n.big ? 'rgba(255, 226, 150, 0.75)' : 'rgba(255, 236, 180, 0.5)'); gl.addColorStop(1, 'rgba(255, 226, 150, 0)');
  x.fillStyle = gl; x.fillRect(cx - W, y - W, W * 2, W * 2);
  x.lineWidth = Math.max(4, s * 0.2); x.strokeStyle = '#6a3a10'; x.strokeText(n.name, cx, y);
  x.fillStyle = '#fff6d0'; x.fillText(n.name, cx, y);
  if (n.big) for (let i = 0; i < 6; i++) { const v = seg(t, 120 + i * 90, 1100 + i * 90), b = i / 6 * Math.PI * 2; if (v > 0 && v < 1) P(x, 'star', cx + Math.cos(b) * W * (0.6 + v * 0.5), y + Math.sin(b) * (20 + v * 26), 16, { a: a * Math.sin(v * Math.PI), c: '#ffe07a' }); }
  x.restore();
  return true;
}

// ───────────── 助けに 来た 友だち ─────────────
const ART = { neck: 'm15dkubi', doko: 'm15dtaiko' }; // 戦いの 姿の 絵が ない 2人（大きな しるしで 出す）
const leftEdge = (x) => { const m = x.getTransform?.(); return m?.a ? -m.e / m.a : 0; };
export function friendIn17(scene, f) { scene.c17Friend = { id: f.id, at: scene.time ?? 0 }; }
export function drawFriend17(scene, x, py, h, base) {
  const f = scene.c17Friend, t = f ? (scene.time ?? 0) - f.at : 0;
  if (!f) return false;
  if (t >= FRIEND_MS || t < 0) { scene.c17Friend = null; return false; }
  const d = FRIENDS17.find((q) => q.id === f.id), u = ease(seg(t, 0, 420)), out = seg(t, FRIEND_MS - 460, FRIEND_MS) ** 2, H = Math.max(80, Math.min(h * 0.72, 130)), L = leftEdge(x), hop = Math.abs(Math.sin(t / 190)) * 7 * (1 - out);
  const im = d?.sp ? MONS.battle?.(d.sp, 0) : null, src = im?.c || im?.im || im, w = src?.width ? H * src.width / src.height : H, cx = L + w * 0.52 - (w + 20) * (1 - u) - (w + 30) * out, by = py + h + 6 - hop;
  x.save();
  x.globalAlpha = base;
  if (src?.width) { x.translate(cx, by); x.scale(-1, 1); x.drawImage(src, -w / 2, -H, w, H); } else P(x, ART[f.id] || 'bigstar', cx, by - H / 2, H, { a: base });
  x.restore();
  return true;
}
