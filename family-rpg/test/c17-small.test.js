// r174 の 小さな 直し: 朝の 草の 海は いつも 朝・板の 前の 相棒・ごほうびの 窓と お知らせ・使って いない 絵の 板
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../public/js/shared/maps/index.js';
import { Field } from '../public/js/client/field.js';
import { frontOf, buddyFront } from '../public/js/client/render/buddy-front.js';
import { staleSprites, SPRITE_KEEP, SPRITE_OFF_MS } from '../public/js/client/render/sprite-keep.js';
import { PITCH } from '../public/js/client/render/field-dot.js';

const S = Math.sin(PITCH), C = Math.cos(PITCH), PULL = 0.8;

test('朝の 草の 海: 夜の 時こくでも 暗く しない。台本の 夜（nightOverride）は 前と 同じ・ほかの 野外は 夜に 暗い', () => {
  const na = (map, o = null, dk = 1) => Field.prototype.nightAlpha.call({ map, nightOverride: o, hasFlag: () => false, game: { sky: { darkness: () => dk } } });
  assert.equal(MAPS.c15d_run.kind, 'field'); assert.ok(MAPS.c15d_run.ride15);
  assert.equal(na(MAPS.c15d_run), 0); assert.equal(na(MAPS.c15d_run, true), 0.5); assert.equal(na(MAPS.c15d_run, false), 0);
  assert.equal(na(MAPS.c15a_grass), 0.5); assert.equal(na(MAPS.overworld), 0.5); assert.equal(na(MAPS.overworld, null, 0), 0);
  assert.deepEqual(Object.values(MAPS).filter((m) => m?.ride15).map((m) => m.id), ['c15d_run']); // いつも 朝なのは ここだけ
});

test('壁・板の 前の 相棒: 板の 上の はしと、壁の 上の ふちより 手前に なる。壁も 板も ない 所・板より 後ろなら 何も しない', () => {
  const board = { x: 34.5, y: 6.02, hw: 1.3, h: 2.6 }, topH = (x, y) => (y <= 5 || x >= 38 ? 1.8 : 0), flat = () => 0, b = { x: 36.4, y: 7.05, hw: 2.8, h: 3.4 }, f = frontOf(b, [board], topH, PULL);
  assert.ok(f > 0 && f <= 2.2, `${f}`);
  assert.ok(b.y * C + f >= board.y * C + 0.4 * board.h, '板より 手前'); assert.ok(b.y * C + PULL + f >= 1.8 * S + 8 * C, '横の 壁の 角より 手前');
  for (const [q, l] of [[b, []], [{ ...b, x: 45 }, [board]], [{ ...b, y: 4.8 }, [board]], [{ ...b, y: 12 }, [board]]]) assert.equal(frontOf(q, l, flat, PULL), 0);
  // ふつうの 高い 壁（ゆりかごの 間。2.4）の すぐ 前
  const w = { ...b, x: 20, y: 5.38 }, g = frontOf(w, [], (x, y) => (y <= 4 ? 2.4 : 0), PULL); assert.ok(w.y * C + PULL + g >= 2.4 * S + 5 * C); assert.equal(frontOf({ ...w, y: 9 }, [], (x, y) => (y <= 4 ? 2.4 : 0), PULL), 0);
  // すみ: 横の 壁が 南へ つづく 時は、足もとの 高さに うつる 所まで
  const side = (x, y) => (y <= 4 || x <= 17 ? 2.4 : 0), c = frontOf(w, [], side, PULL); assert.ok(c > g && c <= 2.2); assert.ok(w.y * C + PULL + c >= 2.4 * S + 7 * C);
  // 南がわの 壁は 手前の まま（かくれる のが 正しい）
  assert.equal(frontOf(w, [], (x, y) => (y >= 6 ? 2.4 : 0), PULL), 0);
  // 手前の 木は こえない。とどかない ほど 低い・横に はなれた 物は 気に しない
  const tree = { x: 21, y: 6.4, hw: 1.8, h: 4.5 }, k = frontOf(w, [], (x, y) => (y <= 4 ? 2.4 : 0), PULL, [tree]); assert.ok(k < (tree.y - w.y) * C && k < g);
  assert.equal(frontOf(w, [], (x, y) => (y <= 4 ? 2.4 : 0), PULL, [{ ...tree, x: 40 }, { ...tree, h: 0.4 }]), g);
});

test('壁・板の 前の 相棒: 手前の 人も 同じ だけ よせる ＝ 前後は かわらない。後ろの 人・遠い 人は そのまま。ひらけた 所では 何も つけない', () => {
  const cv = { width: 90 * 8, height: 54 * 8, res: 8 }, mk = () => [{ key: 'bd:me', pal: true, canvas: cv, x: 36.4, y: 7.05 }, { key: 'me', canvas: cv, x: 35, y: 7.4 }, { key: 'back', canvas: cv, x: 35, y: 6.4 }, { key: 'far', canvas: cv, x: 20, y: 7.4 }], moon = { k: 'jmoon', x: 34.5, y: 6.02, P: { w: 50, h: 54 } };
  const l = mk(); buddyFront(l, { list: [moon, { k: 'jvtree0', x: 36, y: 6, P: { w: 60, h: 72 } }], rows: [] }, () => 0, PULL);
  assert.ok(l[0].front > 0); assert.equal(l[1].front, l[0].front); assert.equal(l[2].front, undefined); assert.equal(l[3].front, undefined);
  for (const sc of [{ list: [{ k: 'jvtree0', x: 36, y: 6, P: { w: 60, h: 72 } }], rows: [] }, null]) { const n = mk(); buddyFront(n, sc, () => 0, PULL); assert.ok(n.every((e) => e.front === undefined)); }
});

test('絵の 板: 魔物が 何回 入れかわっても ふえつづけない。出て いる 物・さっきまで 出て いた 物は のこす', () => {
  const m = new Map([['me', { off: 0 }]]); let now = 1000;
  for (let i = 0; i < 3000; i++) { now += 500; m.set(`s:m${i}`, { off: 0 }); if (i >= 8) m.get(`s:m${i - 8}`).off ||= now; for (const [k] of staleSprites(m, now)) m.delete(k); assert.ok(m.size <= SPRITE_KEEP + 1 + SPRITE_OFF_MS / 500, `${m.size}`); }
  assert.ok(m.has('me') && m.has('s:m2999') && m.has('s:m2992') && !m.has('s:m0'));
  assert.equal(staleSprites(new Map(Array.from({ length: SPRITE_KEEP }, (_, i) => [i, { off: 1 }])), 1e9).length, 0); // 少ない うちは すてない
  assert.equal(staleSprites(new Map(Array.from({ length: SPRITE_KEEP + 50 }, (_, i) => [i, { off: 0 }])), 1e9).length, 0); // ぜんぶ 出て いる なら すてない
});

// ごほうびの 窓と お知らせ: 小さな にせの 画面で
function fakeDoc() {
  const kids = []; const box = { append: (t) => { kids.push(t); t.up = kids; }, getBoundingClientRect: () => ({ top: 0, bottom: 0 }), style: {} };
  const make = () => { const t = { dataset: {}, style: {}, childNodes: [], className: '', textContent: '', append() {}, setAttribute() {}, addEventListener() {}, remove() { const i = kids.indexOf(t); if (i >= 0) kids.splice(i, 1); } }; return t; };
  return { kids, doc: { getElementById: (id) => (id === 'toast' ? box : null), querySelector: () => null, querySelectorAll: (q) => (q.startsWith('#toast') ? kids.filter((t) => t.dataset.ms) : []), createElement: make, createTextNode: (t) => t, body: { classList: { contains: () => false } } } };
}
test('ごほうびの 窓: 出て いる 間の お知らせは しまい、閉じた 後に 出す（すぐ 前に 出た 物も）。つづきの 窓が ある 間は まだ しまって おく', async () => {
  const { toast } = await import('../public/js/client/ui/dom.js'), dom = await import('../public/js/client/ui/dom.js'), { fdPrizeMsg } = await import('../public/js/client/fd-prize.js'), was = globalThis.document, { kids, doc } = fakeDoc(); globalThis.document = doc;
  const texts = () => kids.map((t) => t.textContent), g = { state: 'field', input: { busy: false }, net: { send() {} }, lastCharId: 'a' }, seen = [];
  try {
    toast('先の お知らせ', 5000);
    const open = async (_, o) => { dom.holdToasts(true); toast('「横から見る冒険」の★★が開いた！', 5000); toast('「横から見る冒険」の★★が開いた！', 5000); seen.push([o.k, texts().length]); if (o.k === 'me') fdPrizeMsg(g, { k: 'all', all: { id: 'r', rows: [] } }, async () => {}, open); return true; };
    await fdPrizeMsg(g, { k: 'me', id: 'r:1', row: {} }, async () => {}, open);
    assert.deepEqual(seen, [['me', 0], ['all', 0]]); // 2つの 窓の 間も 出ない
    assert.deepEqual(texts(), ['先の お知らせ', '「横から見る冒険」の★★が開いた！']); // 閉じた 後に、1回ずつ
    // 窓が ほかの 事で しまわれた 時（ok = false）は、待たせずに 出す
    kids.length = 0; let n = 0; const cut = async () => { dom.holdToasts(true); if (n++) return true; toast('とちゅう'); return false; }, during = [];
    await fdPrizeMsg(g, { k: 'me', id: 'r:2', row: {} }, async () => { during.push(texts().join()); }, cut); assert.deepEqual(during, ['とちゅう']);
    kids.length = 0; toast('ふつう'); assert.deepEqual(texts(), ['ふつう']); // ふだんは すぐ
  } finally { dom.holdToasts(false); globalThis.document = was; }
});
