// テニスの 絵: 全部の ★・ポーズ・形で、エラーなく 描ける・見え方の 計算が 正しい
import test from 'node:test';
import assert from 'node:assert/strict';

// canvas の かわり: 何を 呼んでも よく、数が こわれて いないかだけ 見る
const bad = (a) => a.some((v) => typeof v === 'number' && !Number.isFinite(v));
const calls = { n: 0 };
class P2 { constructor() { return new Proxy(this, { get: (o, k) => (k in o ? o[k] : (...a) => { if (bad(a)) throw new Error(`Path2D.${String(k)}(${a})`); }) }); } }
function fakeCtx(cv) {
  const grad = (a) => { if (bad(a)) throw new Error(`gradient(${a})`); return { addColorStop(p, c) { if (!(p >= 0 && p <= 1) || !c || /undefined|NaN/.test(c)) throw new Error(`addColorStop(${p}, ${c})`); } }; };
  const px = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });
  const own = { canvas: cv, globalAlpha: 1, getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), measureText: (s) => ({ width: s.length * 10 }), createLinearGradient: (...a) => grad(a), createRadialGradient: (...a) => { if (a[2] < 0 || a[5] < 0) throw new Error('radius'); return grad(a); }, createPattern: () => ({ setTransform() {} }), getImageData: (x, y, w, h) => px(w, h), createImageData: px };
  return new Proxy(own, {
    get: (o, k) => (k in o ? o[k] : (...a) => { calls.n++; if (bad(a)) throw new Error(`${String(k)}(${a})`); if ((k === 'arc' && a[2] < 0) || (k === 'ellipse' && (a[2] < 0 || a[3] < 0))) throw new Error(`${k} の 半径 ${a}`); if (k === 'drawImage' && !a[0]) throw new Error('drawImage に 絵が ない'); }),
    set: (o, k, v) => { if (v === undefined || (typeof v === 'number' && !Number.isFinite(v)) || (typeof v === 'string' && /undefined|NaN/.test(v))) throw new Error(`${String(k)} = ${v}`); o[k] = v; return true; },
  });
}
class Cv { constructor() { this.width = 300; this.height = 150; } getContext() { return (this.x ||= fakeCtx(this)); } }
globalThis.Path2D = P2;
globalThis.document = { createElement: () => new Cv() };

const { makeView, drawCourt, drawNet, drawMark, pickArt, COURTS } = await import('../public/js/client/render/tennis-court.js');
const { drawBoss, BOSSES, warmBoss, bossStill } = await import('../public/js/client/render/tennis-boss.js');
const { drawBall, drawRacket, drawFx, FX_MS, BALLS, RACKETS, TennisMen } = await import('../public/js/client/render/tennis-fx.js');
const { FORMS, JOB_SIGNS } = await import('../public/js/shared/data/job-signs.js');

const SCREENS = [[390, 844, { top: 60, bottom: 190 }], [844, 390, { top: 40, bottom: 10, left: 130, right: 150 }], [320, 568, { top: 50, bottom: 170 }], [1280, 800, { top: 60, bottom: 40 }]];
const views = SCREENS.map(([w, h, safe]) => makeView(w, h, { portrait: h > w, safe })), pen = () => new Cv().getContext();

test('見え方: どの 画面でも コートが 全部 入り、ふちに かくれない', () => {
  for (const V of views) {
    const S = V.safe;
    for (const [x, y] of [[-5, -11], [5, -11], [-5, 11], [5, 11]]) { const [X, Y, k] = V.pt(x, y); assert.ok(X >= S.left && X <= V.w - S.right && Y >= S.top && Y <= V.h - S.bottom, `${V.w}x${V.h} (${x},${y}) → ${X},${Y}`); assert.ok(k > 5); }
    assert.ok(V.pt(0, 11)[2] < V.pt(0, -11)[2] * 0.8, '遠くが 小さい');
    assert.ok(V.pt(0, 0, 1)[1] < V.pt(0, 0, 0)[1], '高い ほど 上');
    for (const p of [[2, -7], [-4, 0], [3, 10]]) { const [X, Y] = V.pt(...p), g = V.ground(X, Y); assert.ok(Math.hypot(g[0] - p[0], g[1] - p[1]) < 1e-6); }
  }
});
test('コート 5つ・ネット・印', () => {
  for (const V of views) for (let star = 1; star <= 5; star++) {
    assert.ok(COURTS[star].name);
    for (const mode of ['vs', 'boss']) for (const t of [0, 1234, 987654]) for (const big of [0, 0.5, 1]) { drawCourt(pen(), V, { star, t, mode, big, shape: { half: t ? 3.6 : 5, ice: [[1, -4, 1.4], [-2, 5, 1]], wind: [0.6, -0.2] } }); drawNet(pen(), V, { star, t }); }
    drawCourt(pen(), V, { star, t: 5, mode: 'vs', shape: {} });
    for (const u of [0, 0.5, 1, 1.3]) for (const mine of [true, false]) for (const just of [true, false]) drawMark(pen(), V, { x: 2, y: -8, u, mine, just, t: 100, star });
  }
});
test('ボス 5体の 全部の ポーズ', () => {
  for (let star = 1; star <= 5; star++) {
    assert.ok(BOSSES[star].name); for (let i = 0; i < 60 && !warmBoss(star); i++);
    for (const V of views) for (const pose of ['idle', 'move', 'wind', 'hit', 'high', 'curve', 'split', 'big', 'fast', 'drop', 'call', 'stretch', 'miss', 'hurt', 'dizzy', 'down', 'win']) for (const u of [0, 0.35, 0.7, 1]) for (const face of [-1, 0, 1]) drawBoss(pen(), V, { star, x: face * 2, y: 12, t: 4321 + u * 900, pose, u, face, hp: 1 - u, from: face > 0 ? 'big' : face < 0 ? 'high' : undefined });
  }
});
test('ボスの 1枚（終わりの 部屋・家族の 絵）: 5体。おなじ 絵は 作り直さない', () => {
  for (let star = 1; star <= 5; star++) for (const h of [60, 90]) { const c = bossStill(star, h); assert.equal(c.height, h * 8); assert.equal(c.res, 8); assert.equal(bossStill(star, h), c); }
});
test('球・ラケット・当たり・10の 技の 形', () => {
  for (const V of views) {
    for (const kind of BALLS) for (const fake of [true, false]) drawBall(pen(), V, { x: 1, y: -3, z: 2, kind, hue: 'fire', t: 777, trail: [[1, -1, 2], [1, -2, 2.2]], fake });
    drawBall(pen(), V, { x: 1, y: -3 });
    for (const hue of RACKETS) for (const back of [true, false]) for (const face of [-1, 0, 1]) for (const swing of [null, 0, 0.5, 1]) drawRacket(pen(), V, { x: 0, y: -8, face, swing, high: back, hue, back });
    for (const k of Object.keys(FX_MS)) for (const u of [-0.1, 0, 0.3, 0.8, 0.999]) assert.equal(drawFx(pen(), V, { k, x: 1, y: 3, z: 1, t0: 1000, t: 1000 + FX_MS[k] * u, hue: 'blue', form: 'shot', text: '7 - 5', big: u > 0.5 }), true);
    for (const k of [...Object.keys(FX_MS), 'しらない']) assert.equal(drawFx(pen(), V, { k, t0: 0, t: (FX_MS[k] || 0) + 1 }), false);
  }
  assert.equal(Object.keys(FORMS).length, 10);
  const seen = new Set(); for (const q of Object.values(JOB_SIGNS)) { const id = `${q.form}|${q.skin}|${q.hue}`; if (seen.has(id)) continue; seen.add(id); for (const u of [0, 0.2, 0.5, 0.9]) drawFx(pen(), views[0], { k: 'skill', ...q, x: -2, y: -8, tx: 1, ty: 9, t0: 0, t: FX_MS.skill * u }); }
});
test('人: 全部の 動きと 向き（絵が まだ 無い 間も・できた 後も）', () => {
  globalThis.ImageData ||= class { constructor(d, w, h) { this.data = d; this.width = w; this.height = h; } };
  const heroes = { extra: [], later: [] }, men = new TennisMen(heroes), O = [{ i: 0, look: { body: 0, style: 'spiky', hcol: 'brown', tone: 'light', face: 'brave', color: 0 }, job: 'warrior' }, { i: 1, look: { body: 1, style: 'long', hcol: 'blonde', tone: 'deep', face: 'smile', color: 2 }, job: 'archmage' }];
  const all = () => { for (const V of views) for (const o of O) for (const dir of ['up', 'down', 'left', 'right']) for (const act of ['idle', 'run', 'swing', 'high', 'dive', 'joy', 'sad']) for (const u of [0, 0.13, 0.25, 0.5, 0.9, 1]) men.draw(pen(), V, o, { x: 1, y: dir === 'down' ? 8 : -8, dir, act, u, t: 333 * u, hue: 'red' }); };
  assert.equal(men.warm(O), false); for (const j of heroes.extra) assert.match(j.hero.ek, /^chalk,[^,]*,,/, 'ラケットの ために、武器と 盾は 持たない'); all();
  const paint = (l) => { while (l.length) l.shift().done({ w: 80, h: 100, res: 4, ax: 10, ay: 22, rgba: new Uint8ClampedArray(80 * 100 * 4).fill(200) }); }; paint(heroes.extra); assert.equal(men.warm(O), true); assert.ok(heroes.later.length, '残りは 後まわし'); paint(heroes.later); all(); men.close();
});
test('人: 足した うでの そでは、髪型を かえても 同じ 色（髪の 色を とらない）', () => {
  const men = new TennisMen({ extra: [], later: [] }), S = (style, hcol, job) => men.sleeve({ look: { body: 1, style, hcol, tone: 'light', face: 'brave', color: 2 }, job });
  for (const job of ['hero', 'mage', 'priest', 'shacho']) { const want = S('short', 'green', job); assert.match(want, /^rgb/); for (const style of ['long', 'twin', 'bob', 'wavy', 'hime', 'wild', 'pony', 'braid']) for (const hcol of ['green', 'pink']) assert.equal(S(style, hcol, job), want, `${job} ${style}`); }
});
test('選ぶ札・広間の 4つ目の 扉', async () => {
  for (let star = 1; star <= 5; star++) for (const mode of ['vs', 'boss']) for (const [w, h] of [[300, 210], [110, 150]]) assert.equal(pickArt(star, w, h, mode, 1).width, w);
  const { fdProp } = await import('../public/js/client/render/fd-props.js'); for (const k of ['fd_d_3_o_2_テニス', 'fd_d_3_q']) assert.ok(fdProp(k).width > 0);
});
