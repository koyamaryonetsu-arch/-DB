// 第5部 第3章: 「どの 返事待ちで 切れても 進める」の 点検（c17a-play・c17b-play から つかう。形は test/c15-cut.test.js と 同じ 考え）
//   ふつうに 1回 通す 間、返事を 返す 前・時計が 進んだ あとの セーブ（しるし・場所・つけた 名前）を ぜんぶ うつし取る → ちがう しるしの 物を 1つずつ、べつの 世界で やり直す
import assert from 'node:assert/strict';
export function record(b) {
  const out = [], seen = new Set(), snap = () => { const c = b.s.char, flags = Object.keys(c.flags).filter((f) => c.flags[f]), k = [...flags].sort().join(); if (seen.has(k)) return; seen.add(k); out.push({ flags, map: b.s.map, x: b.s.x, y: b.s.y, names: structuredClone(b.world.data.names || {}) }); };
  const send = b.send.bind(b), tick = b.world.tick.bind(b.world); b.send = (m) => { snap(); return send(m); }; b.world.tick = (...a) => { const r = tick(...a); snap(); return r; }; snap(); return out;
}
// 線の しるし NEXT = [[しるし, その 時に する こと（1回だけ）], …]。どの セーブからも、1つずつ 1回で 立つ こと
export async function resume(list, make, NEXT) {
  let tries = 0; for (const q of list) {
    const b = await make(q), c = b.s.char, at = `しるし ${q.flags.slice(-3)} の あとで 切れた`;
    for (const [f, act] of NEXT) { if (c.flags[f]) continue; await act(b, c); tries++; assert.ok(c.flags[f], `${at} → ${f} まで 行けない`); assert.ok(!b.s.busy && !b.world.runs.size, `${at} → ${f} 動けない`); }
  }
  return tries;
}
