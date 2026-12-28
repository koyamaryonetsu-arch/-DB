// 第6部 第1章 第3幕「帆の上」の わなと 面の きまり（しかけの 係。画面と サーバーで おなじ 計算）※ ネタバレ注意（docs/part6/plan-c18c.md の 3章）
//   ・破れ目: 静か → 布が はためく（音も）→ 風が 下へ 落ちる → … を くり返す。落ちて いる 間に 乗ると、痛くて 下の 階へ。ぬい目の 上は いつも 安全
//   ・面（PANELS18C）: 巻き上げ機で 張る ⇔ ゆるめる。しるし '@tn<番号>' が ある ＝ はじめと 反対。どちらでも 歩ける（来た 道へ もどれる）
//       張る … 速く 走れる・hop の マスで はずんで、一段 高い 所へ ／ ゆるむ … 底（pit）へ ゆっくり すべる・hole から 下へ
//   ・高い 所からは DROPS18C で、いつでも 下りられる（面の ようすに よらない）
export const TEAR18C = { calm: 3200, warn: 1200, fall: 700, rate: 0.08 };
const CYCLE = TEAR18C.calm + TEAR18C.warn + TEAR18C.fall;
const inR = (q, x, y) => x >= q.x && y >= q.y && x < q.x + (q.w || 1) && y < q.y + (q.h || 1);
export const inRect18 = inR;
const phase = (t, now) => (((now + t.x * 1130 + t.y * 1910) % CYCLE) + CYCLE) % CYCLE;
export function tearAt(t, now) { const m = phase(t, now); return m < TEAR18C.calm ? 0 : m < TEAR18C.calm + TEAR18C.warn ? 1 : 2; } // 0 静か・1 はためく・2 風が 落ちる
export const tightAt = (p, on) => !!p.tight !== !!on; // on … '@tn<番号>' が ある
export const panelAt = (map, x, y) => (map?.panels18 || []).find((p) => inR(p, Math.floor(x), Math.floor(y))) || null;
export const TIGHT_RUN = 1.3; // 張った 帆の 上で 走る 速さ
export const SLIP = 1.5; // ゆるんだ 帆の 上で、底へ すべる 速さ（マス／秒。歩けば 出られる）
// ゆるんだ 面で すべる 向きと 速さ（底の 近くでは 止まる）
export function slipAt(p, x, y) {
  const q = p.pit; if (!q) return null; const dx = q.x + 0.5 - x, dy = q.y + 0.5 - y, d = Math.hypot(dx, dy); if (d < 0.9) return null;
  const k = Math.min(1, (d - 0.9) / 2); return { x: dx / d * SLIP * k, y: dy / d * SLIP * k };
}
