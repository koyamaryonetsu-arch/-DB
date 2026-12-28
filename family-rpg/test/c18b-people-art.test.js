// 第6部 第1章 第2幕の 人の 絵: どの 形も 4方向 × 2コマで かけて、わくの はしで 切れない
import test from 'node:test';
import assert from 'node:assert/strict';
import { paintC18bSpecial, C18B_SPECIALS } from '../public/js/client/render/c18b-npc-art.js';

const MOOD = /_(warau|odoroku|tojiru|nayamu|kuchi)$/;
const cut = (p, bottom) => { const { w, h, px } = p, out = []; for (let x = 0; x < w; x++) { if (px[x]) out.push(`上${x}`); if (bottom && px[(h - 1) * w + x]) out.push(`下${x}`); } for (let y = 0; y < h; y++) { if (px[y * w]) out.push(`左${y}`); if (px[y * w + w - 1]) out.push(`右${y}`); } return out; };
test('立つ・場面の 形が ぜんぶ かけて、はしで 切れない', () => {
  const l = C18B_SPECIALS.filter((k) => !MOOD.test(k) && !k.endsWith('_face')); assert.ok(l.length >= 55, `形が ${l.length}`);
  for (const k of l) for (const d of ['down', 'left', 'up']) for (const f of [0, 1]) { const p = paintC18bSpecial(k, d, f)?.done; assert.ok(p?.px?.some(Boolean), `${k} ${d}`); const c = cut(p, true); assert.equal(c.length, 0, `${k} ${d} ${f} が 切れて いる: ${c.slice(0, 4)}`); }
});
test('大きい 顔は 40×40 の わくに 入る（上と 気もち）', () => {
  for (const k of C18B_SPECIALS.filter((q) => q.includes('_face'))) { const p = paintC18bSpecial(k, 'down', 0)?.done; assert.ok(p, k); assert.equal(p.px.slice(0, p.w).filter(Boolean).length, 0, `${k} の 上が 切れて いる`); }
});
test('気もちの ある 名前も かける・知らない 名前は かかない', () => {
  for (const k of ['c18b_kuga_tome_odoroku', 'c18b_seto_rei_warau', 'c18b_ko_sage_tojiru', 'c18b_homori_b_hi_nayamu']) assert.ok(paintC18bSpecial(k, 'left', 0)?.done, k);
  for (const k of ['c18b_kuga_nai', 'c18b_dareka', 'c18a_haruka', 'c18b_seto_hi_warau_x']) assert.equal(paintC18bSpecial(k, 'left', 0), null, k);
});
test('帳面: 61行・丸 44・丸なし 17。カメラの 通る 所は 頁の 順', async () => {
  const { BOOK_ROWS, BOOK_BLANK, BOOK_STOPS, bookRow, PG } = await import('../public/js/shared/data/c18b-book.js');
  const all = Array.from({ length: 61 }, (_, i) => bookRow(i + 1)); assert.equal(BOOK_ROWS.reduce((a, b) => a + b), 61); assert.equal(all.filter((r) => r.blank).length, 17); assert.equal(all.filter((r) => !r.blank).length, 44); assert.equal(new Set(BOOK_BLANK).size, 17);
  assert.ok(all.every((r) => r.page < 4 && r.y > PG.y0 && r.y < PG.y1)); assert.ok(BOOK_STOPS.some((s) => s.spread === 0) && BOOK_STOPS.some((s) => s.spread === 1)); assert.ok(BOOK_STOPS.every((s, i) => !i || s.spread >= BOOK_STOPS[i - 1].spread));
});
