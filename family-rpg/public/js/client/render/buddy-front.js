// 2.5D: 壁や、壁に はって ある 板（庭の 低い 月・戸 など。c15-scenery.js の WALLY）の すぐ 前に 立つ 相棒を、壁より 手前に 出す
//   ・人や 相棒の 絵は カメラの 方を 向いて いる ＝ 背の 高い 相棒は、上へ いくほど 奥へ たおれて いて、角や せなかが 後ろの 壁と 板に 切られて いた（2D では 相棒が 手前）
//   ・足もとを かえずに、カメラの 方へ よせるだけ（front。field3d.js が、よせた 分だけ 小さく して 同じ 大きさに 見せる）。相棒より 手前の 人も 同じ だけ よせる ＝ 人と 相棒の 前後は かわらない
//   ・相棒より 手前に ある 木や 岩は こえない（limit）。壁も 板も ない 所では 何も しない
import { PITCH } from './field-dot.js';
import { WALLY } from './c15-scenery.js';
const S = Math.sin(PITCH), C = Math.cos(PITCH), LEAN = 0.4, MAX = 2.2, GAP = 0.06;
const boardOf = (e) => ({ x: e.x, y: e.y, hw: (e.P?.w || 32) / 32, h: (e.P?.h || 32) / 16 });
// どれだけ よせるか。b … { x, y（足もと）, hw（絵の はんぶんの はば）, h（絵の 高さ） }（マス）、boards … 板 [{ x, y, hw, h }]、stand … 立って いる 物（木・岩）、topH(x, y) … マスの 高さ
export function frontOf(b, boards, topH, pull, stand = []) {
  const me = b.y * C, side = (w) => Math.abs(w.x - b.x) < w.hw + b.hw; // me … 手前の ぐあい（カメラの 方へ どれだけ 近いか）。絵の 上から 下まで おなじ
  let need = 0, limit = MAX;
  for (const w of boards) if (side(w) && w.y <= b.y + 0.5 && w.y > b.y - 3) need = Math.max(need, w.y * C + LEAN * Math.min(w.h, b.h) - me);
  const row = Math.floor(b.y);
  for (let x = Math.floor(b.x - b.hw); x <= Math.floor(b.x + b.hw); x++) for (let y = row - 2; y <= row + 2; y++) {
    const h = topH?.(x, y); if (!(h > 0.5)) { if (y >= row) break; continue; } // 足もとの れつより 南は、横の 壁が そのまま つづく 時だけ（手前に ある 壁には かくれて よい）
    const z = Math.min(y + 1, b.y + (h * C) / S); need = Math.max(need, h * S + z * C - me - pull); // 足もとより 下に うつる 所は 気に しない
  }
  if (need <= 0) return 0;
  for (const w of stand) if (side(w) && w.y > b.y && w.y * S - w.h < b.y * S) limit = Math.min(limit, (w.y - b.y) * C - GAP);
  return Math.max(0, Math.min(limit, need + GAP));
}
// 画面に 出す 物の ならび（field.js の entities3d）に front を つける
export function buddyFront(ents, scene, topH, pull) {
  let boards = null;
  for (const e of ents) {
    if (!e.pal || !e.canvas) continue;
    boards ||= scene?.list ? (scene.wally ||= scene.list.filter((q) => WALLY.test(q.k)).map(boardOf)) : [];
    const r = (e.canvas.res || 1) * 16, hw = e.canvas.width / r / 2, stand = [], y0 = Math.floor(e.y);
    for (let y = y0; y <= y0 + 3; y++) for (const q of scene?.rows?.[y] || []) if (!q.hay && q.P?.h > 30 && !WALLY.test(q.k)) stand.push(boardOf(q));
    const front = frontOf({ x: e.x, y: e.y, hw, h: e.canvas.height / r }, boards, topH, pull, stand);
    if (!front) continue;
    e.front = Math.max(e.front || 0, front);
    for (const o of ents) if (o !== e && !o.lay && !o.air && o.y >= e.y && o.y < e.y + front / C + 0.1 && Math.abs(o.x - e.x) < hw + 1.5) o.front = Math.max(o.front || 0, front);
  }
}
