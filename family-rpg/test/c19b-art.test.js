// 第6部 第2章 第2幕の 人・小道具・大写しの 絵（絵の 係）: 名前が そろって いる・どれも かけて 切れない・まちがった 数や 色を 出さない ※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paintC19bPeople, C19B_PEOPLE } from '../public/js/client/render/c19b-people.js';
import { paintCut19b, CUTS19B } from '../public/js/client/render/c19b-cut-art.js';
import { props19bart } from '../public/js/client/render/c19b-props-art.js';
import { hasProp18, prop18 } from '../public/js/client/render/c18-props.js';
import { P19B } from '../public/js/shared/maps/c19b-looks.js';

// にせの キャンバス: 数に ならない 場所・まちがった 色・まいなすの 半径を しかる
let bad = [];
const okCol = (c) => typeof c !== 'string' || /^(#[0-9a-fA-F]{3,8}|rgba?\([-\d., e]+\)|[a-z]+)$/.test(c);
function fake(cv) {
  let draws = 0; const st = { globalAlpha: 1, lineWidth: 1, font: '10px x' }, grad = { addColorStop: (o, c) => { if (!(o >= 0 && o <= 1) || !okCol(c)) bad.push(`色 ${o} ${c}`); } };
  return new Proxy(st, {
    get(o, k) {
      if (k === 'draws') return draws; if (k === 'canvas') return cv; if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }); if (k === 'measureText') return (t) => ({ width: String(t).length * 10 });
      if (k === 'getImageData' || k === 'createImageData') return (...a) => { const w = a.at(-2), h = a.at(-1); return { data: new Uint8ClampedArray(4 * w * h), width: w, height: h }; };
      if (/^create.*(Gradient|Pattern)$/.test(String(k))) return (...a) => { if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) bad.push(`${String(k)} ${a}`); return grad; };
      if (k in o) return o[k];
      return (...a) => { if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) bad.push(`${String(k)} ${a}`); if (/^(ellipse|arc)$/.test(String(k)) && a[2] < 0) bad.push(`${String(k)} 半径 ${a}`); draws++; };
    },
    set(o, k, v) { if (/Style$/.test(String(k)) && !okCol(v)) bad.push(`${String(k)} ${v}`); if (typeof v === 'number' && !Number.isFinite(v)) bad.push(`${String(k)} ${v}`); o[k] = v; return true; },
  });
}
const canvas = () => { const c = { width: 1, height: 1, style: {} }, x = fake(c); c.getContext = () => x; return c; };
globalThis.document ||= { createElement: canvas }; globalThis.ImageData ||= class { constructor(a, w, h) { Object.assign(this, { data: a, width: w, height: h }); } }; globalThis.Path2D ||= class { constructor() { return fake(null); } };
const clean = (what) => { const l = bad.slice(0, 4); bad = []; assert.deepEqual(l, [], what); };

const edge = ({ w, h, px }) => { const out = []; for (let x = 0; x < w; x++) if (px[x]) out.push(`上${x}`); for (let y = 0; y < h; y++) { if (px[y * w]) out.push(`左${y}`); if (px[y * w + w - 1]) out.push(`右${y}`); } return out; };
test('人の 形: ぜんぶ 4つの 向き × 2コマで かけて、上と 左右で 切れない。知らない 名前は かかない', () => {
  assert.ok(C19B_PEOPLE.length >= 50, `形が ${C19B_PEOPLE.length}`);
  for (const k of C19B_PEOPLE) for (const d of ['down', 'left', 'right', 'up']) for (const f of [0, 1]) { const p = paintC19bPeople(k, d, f)?.done; assert.ok(p?.px?.some(Boolean), `${k} ${d}`); assert.deepEqual(edge(p).slice(0, 4), [], `${k} ${d} ${f} が 切れて いる`); }
  for (const k of ['c19b_sae_nai', 'c19b_dareka', 'c19b_sae_mimi_x', 'c19b_sae_mimi_warau_x']) assert.equal(paintC19bPeople(k, 'left', 0), null, k);
});

test('小道具: 台本の 名前が ぜんぶ、絵の 係の 絵に なって いる・かける', () => {
  const names = ['R', 'L', 'U', 'D'].map((d) => P19B.fui(d)); for (let i = 1; i <= 8; i++) { names.push(P19B.te(i)); if (i < 5) names.push(P19B.ten(i)); } for (const v of Object.values(P19B)) if (typeof v === 'string') names.push(v);
  for (const k of names) { assert.ok(hasProp18(k), k); assert.ok(props19bart[k.slice(5)], `${k} は 仮の 絵の まま`); }
  for (const [k, [w, h]] of Object.entries(props19bart)) { const c = prop18(`c18x_${k}`); assert.equal(c.width / c.res, w, k); assert.equal(c.height / c.res, h, k); assert.ok(c.getContext('2d').draws > 0, k); clean(k); }
  for (let i = 1; i <= 8; i++) assert.deepEqual(props19bart[`b19_te${i}`].slice(0, 2), [32, 32]);
});

const look = (body, style, hcol, tone) => ({ body, style, hcol, tone, face: 'calm', color: 1 }), FOLK = [{ look: look(0, 'spiky', 'brown', 'tan'), job: 'hero' }, { look: look(1, 'long', 'black', 'light'), job: 'priest' }, { look: look(0, 'side', 'black', 'tan'), job: 'paladin' }, { look: look(1, 'bun', 'brown', 'fair'), job: 'mage' }, { look: look(0, 'buzz', 'black', 'light'), job: 'thief' }];
const OPT = { f_musubu: [{ who: 'towa' }, { who: 'haruka' }], f_mimi: [{}, { far: 1 }], f_tama: [{ n: 1 }, { n: 2 }, { n: 2, susu: 1 }], f_taku: [{ n: 2 }, { n: 9 }], f_isu: [{}, { asa: 1 }], f_kizami: [{ n: 3 }, { n: 198 }], f_soto: [{ at: 'dote' }, { at: 'minato' }, { at: 'hamil' }], f_chizu: [{ name: 'なあに' }, { name: 'おそまつさま' }] };
test('大写し 24: 縦と 横・渡す 値 ごとに、初めから 終わりまで かける', { timeout: 600000 }, () => {
  assert.equal(CUTS19B.length, 24); assert.equal(paintCut19b('f_nai', 390, 760, {}, {}), null);
  for (const id of CUTS19B) for (const [w, h] of [[390, 760], [640, 330]]) for (const o of OPT[id] || [{}]) {
    const p = paintCut19b(id, w, h, o, { folk: FOLK.slice(0, 1) }), c = canvas(), g = c.getContext('2d'); c.width = w; c.height = h; assert.ok(p?.tick || p?.base, id);
    for (const s of p.tick ? [0, 0.4, 1, 2.6, 5, 9, 16, 30, 48, 66, 82] : []) { const n = g.draws; if (p.tick) p.tick(g, s, o); assert.ok(g.draws > n, `${id} ${s}秒`); clean(`${id} ${w} ${JSON.stringify(o)} ${s}秒`); }
  }
});
test('家族を かく 大写し: 1〜5人の どの 人数でも かける', { timeout: 600000 }, () => {
  for (const id of ['f_nihon', 'f_yonhon', 'f_yadorigi', 'f_hikie', 'f_kaeru']) for (const [w, h] of [[390, 760], [640, 330]]) for (let n = 1; n <= 5; n++) { const p = paintCut19b(id, w, h, {}, { folk: FOLK.slice(0, n) }), g = canvas().getContext('2d'); for (const s of [0, 1, 4, 8, 11]) p.tick(g, s, {}); clean(`${id} ${w} ${n}人`); }
});
