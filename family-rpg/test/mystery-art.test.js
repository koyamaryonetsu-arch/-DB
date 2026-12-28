// 謎解きの扉の 絵（render/mystery-*.js・mon-fine-mystery*.js・tiles-mystery.js）: どの 絵も エラーなく 描けて、名前が そろって いる
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FRAMES, paintMon } from '../public/js/client/render/mon-fine.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { MYS_GUARD } from '../public/js/client/render/mon-fine-mystery.js';
import { MYS_TRUE } from '../public/js/client/render/mon-fine-mystery2.js';
import { mysProp, mysNames, isMysProp, mysLays } from '../public/js/client/render/mystery-props.js';
import { drawFind, isFind } from '../public/js/client/render/mystery-find.js';
import { drawFace, mysMan, isMysMan, MYS_FACES } from '../public/js/client/render/mystery-face.js';
import { pickMys } from '../public/js/client/render/mystery-pick.js';
import { MYS_BG, drawMysBattle } from '../public/js/client/render/mystery-bg.js';
import { TILE_INFO, T } from '../public/js/shared/tiles.js';

// にせの キャンバス: 数に ならない 場所（NaN）や、まちがった 色が 来たら しかる
let bad = [];
const okCol = (c) => typeof c !== 'string' || /^(#[0-9a-fA-F]{3,8}|rgba?\([-\d., e]+\)|[a-z]+)$/.test(c);
function fake() {
  let draws = 0; const st = { globalAlpha: 1, lineWidth: 1 };
  const grad = { addColorStop: (o, c) => { if (!(o >= 0 && o <= 1) || !okCol(c)) bad.push(`色 ${o} ${c}`); } };
  return new Proxy(st, {
    get(o, k) {
      if (k === 'draws') return draws; if (k === 'canvas') return { width: 100, height: 100 };
      if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      if (k === 'measureText') return () => ({ width: 10 });
      if (k === 'getImageData' || k === 'createImageData') return (...a) => ({ data: new Uint8ClampedArray(4 * (a[2] || a[0]) * (a[3] || a[1])), width: a[2] || a[0], height: a[3] || a[1] });
      if (/^create.*Gradient$/.test(String(k))) return (...a) => { if (a.some((v) => !Number.isFinite(v))) bad.push(`${String(k)} ${a}`); return grad; };
      if (k in o) return o[k];
      return (...a) => { if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) bad.push(`${String(k)} ${a}`); if (/^(ellipse|arc)$/.test(String(k)) && a[2] < 0) bad.push(`${String(k)} 半径 ${a}`); draws++; };
    },
    set(o, k, v) { if (/Style$/.test(String(k)) && !okCol(v)) bad.push(`${String(k)} ${v}`); if (typeof v === 'number' && !Number.isFinite(v)) bad.push(`${String(k)} ${v}`); o[k] = v; return true; },
  });
}
const canvas = () => { const x = fake(); return { width: 0, height: 0, getContext: () => x, style: {} }; };
globalThis.document ||= { createElement: canvas };
const clean = (what) => { assert.deepEqual(bad, [], what); bad = []; };
const STATES = ['', 'open', 'done', 'on', 'off', 'half', 'crack', 'locked', '0', '1', '3on', 'empty'];

test('部屋の物: どの 名前・状態・コマも 描ける。地図の 名前と 調べる 窓の 名前が おなじ', () => {
  const l = mysNames(); assert.ok(l.length > 120, String(l.length));
  for (const n of l) for (const st of STATES) for (const ms of [0, 430, 900]) { const k = `mys_${n}${st ? `~${st}` : ''}`; assert.ok(isMysProp(k)); const c = mysProp(k, ms); assert.ok(c.width > 0 && c.height > 0 && c.getContext('2d').draws > 0, k); clean(k); }
  for (const n of l) { assert.ok(isFind(n)); for (const st of [{}, { open: true }, { done: true }]) for (const place of ['e1', 'e4', 'c2', 'c5', undefined]) { const x = fake(); drawFind(x, n, { ...st, place }, { x: 0, y: 0, w: 300, h: 200 }, 500); assert.ok(x.draws > 0, n); clean(`${n} ${place}`); } }
  assert.ok(!isMysProp('mys_そんな物はない') && mysProp('mys_そんな物はない') === null && !isMysProp(null)); drawFind(fake(), 'そんな物はない', null, { x: 0, y: 0, w: 90, h: 60 }); clean('ない 名前');
  assert.ok(mysLays('mys_l_panel') && !mysLays('mys_door'));
});

test('名探偵の 証拠と 部屋の物が ぜんぶ ある', () => {
  for (const n of 'body watch notebook book meter orders plan pills shoes gembox vent masks cards trunk phonograph glasscase icebox stove snow herbs letter stones glass roses trophy lamp lift poster dovecage basket planks press boat pillar rope2 beam bell sewing clothes doll sandplate violin score gloves teaset bellpull rail wall soil grave album plates oil lens birdcage cave easel portrait paints dogdoll chainbook radio cups rug hidden flowers crystal arbor armory coach sweets telescope desk window door board fireplace barrel tools crate bed paper shelf rope candle box jar statue plant piano dresser chain mirror'.split(' ')) assert.ok(isFind(n), n);
});

test('容疑者 27人: 4つの 表情と、地図の 姿（4つの むき）', () => {
  assert.equal(MYS_FACES.length, 27); assert.deepEqual([1, 2, 3, 4, 5].map((i) => MYS_FACES.filter((k) => k.startsWith(`c${i}_`)).length), [4, 5, 5, 6, 7]);
  for (const id of MYS_FACES) {
    for (const m of ['norm', 'worry', 'angry', 'smile', undefined, 'へん']) for (const ms of [0, 100, 3900]) { const x = fake(); drawFace(x, id, m, { x: 0, y: 0, w: 200, h: 200 }, ms); assert.ok(x.draws > 0, id); clean(`${id} ${m}`); }
    for (const d of ['down', 'up', 'left', 'right']) { assert.ok(isMysMan(`mysman:${id}`)); assert.ok(mysMan(`mysman:${id}`, d, 700).getContext('2d').draws > 0); clean(`${id} ${d}`); }
  }
  assert.ok(!isMysMan('mysman:c9_9') && !isMysMan('mys_door'));
});

test('えらぶ 札・戦いの 背景 10まい・床と 壁 30まい', () => {
  for (const k of ['esc', 'case']) for (let s = 0; s <= 5; s++) { assert.ok(pickMys(k, s, 240, 170).width > 0); clean(`${k} ${s}`); }
  assert.deepEqual(Object.keys(MYS_BG), [1, 2, 3, 4, 5].flatMap((i) => [`mys_e${i}`]).concat([1, 2, 3, 4, 5].map((i) => `mys_c${i}`)));
  for (const k of Object.keys(MYS_BG)) { const x = fake(); drawMysBattle(x, MYS_BG[k].mys, 150); assert.ok(x.draws > 0); clean(k); }
  const my = Object.keys(T).filter((k) => /^MY_/.test(k)); assert.equal(my.length, 30);
  for (const k of my) { assert.ok(TILE_INFO[T[k]], k); assert.equal(!!TILE_INFO[T[k]].solid, k.endsWith('_WALL'), k); }
});

const BOSS = { ...MYS_GUARD, ...MYS_TRUE };
test('ボス 10体が 戦いと 地図に とうろくされて いる', () => {
  assert.deepEqual(Object.keys(BOSS), ['mys_g1', 'mys_g2', 'mys_g3', 'mys_g4', 'mys_g5', 'mys_c1', 'mys_c2', 'mys_c3', 'mys_c4', 'mys_c5']);
  for (const id of Object.keys(BOSS)) assert.equal(fineOf(id)?.art, id);
  assert.match(readFileSync(new URL('../public/js/client/render/fd-art.js', import.meta.url), 'utf8'), /MYS_TRUE/);
});
test('待って いる 姿が 並べる わくに 入る（軽い 絵で 切れない・上の 札に 頭が かくれない）', () => {
  for (const id of Object.keys(BOSS)) {
    const m = paintMon({ art: id, f: 0 }), [w, h] = BOSS[id].size, W = w + 2 + 2 * BOSS[id].pad[0], res = m.w / W; let half = 0, top = 0;
    for (let y = 0; y < m.h; y += 3) for (let x = 0; x < m.w; x += 3) if (m.rgba[(y * m.w + x) * 4 + 3] >= 250) { half = Math.max(half, Math.abs(x / res - W / 2)); top = Math.max(top, (m.h - y) / res); }
    assert.ok(half <= w / 2 + 1, `${id} はば ${half}`); assert.ok(top <= h + 2 && top <= 116, `${id} 高さ ${top}`);
  }
});
for (const id of Object.keys(BOSS)) test(`ボス ${id}: どの コマも わくの はしで 切れない`, () => {
  for (let f = 0; f < FRAMES; f++) {
    const m = paintMon({ art: id, f }), at = (x, y) => +(m.rgba[(y * m.w + x) * 4 + 3] >= 250); let cut = 0;
    for (let x = 0; x < m.w; x++) cut += at(x, 0) + at(x, m.h - 1); for (let y = 0; y < m.h; y++) cut += at(0, y) + at(m.w - 1, y);
    assert.equal(cut, 0, `${id} コマ ${f}`);
  }
});
