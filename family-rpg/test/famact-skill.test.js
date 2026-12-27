// 横から見る 冒険の 技の 絵: 全部の 職業の 技を、始まりから 終わりまで かいても 止まらない（おかしな 数・ない 絵が ない）
import test from 'node:test';
import assert from 'node:assert/strict';
import { JOB_SIGNS, jobSign, HUES } from '../public/js/shared/data/job-signs.js';
import { moveOf, powerOf, DROP } from '../public/js/shared/data/famact-skills.js';
import { TIER_FX } from '../public/js/shared/data/job-tier.js';
import { skillTint, skillName, skillBack, skillFront, shieldDraw } from '../public/js/client/render/famact-skill.js';
import { wallOn, cheerOn } from '../public/js/client/render/famact-skill2.js';
import { THINGS, thing } from '../public/js/client/render/famact-things.js';
import { save } from '../public/js/client/render/famact-art.js';

// 本物の キャンバスと 同じ 所で おこる（まいなすの 半径・数で ない 数）
const R = { arc: [2], ellipse: [2, 3], createRadialGradient: [2, 5] };
function canvas() {
  const c = { n: 0, depth: 0, getTransform: () => ({ a: 40, b: 0 }), measureText: (s) => ({ width: s.length * 20 }), createRadialGradient: (...a) => { check('createRadialGradient', a); return { addColorStop: () => {} }; } };
  const check = (k, a) => { c.n++; for (const v of a) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${k} ${a}`); for (const i of R[k] || []) assert.ok(a[i] >= 0, `${k} ${a}`); };
  return new Proxy(c, { get: (o, k) => (k in o ? o[k] : k === 'save' ? () => { o.depth++; } : k === 'restore' ? () => { o.depth--; assert.ok(o.depth >= 0); } : (...a) => { if (k === 'drawImage') assert.ok(a[0]); check(k, a); }), set: (o, k, v) => { if (typeof v === 'number') assert.ok(Number.isFinite(v), `${String(k)} = ${v}`); assert.ok(v !== undefined, String(k)); if (k !== 'n' && k !== 'depth') o[k] = v; else o[k] = v; return true; } });
}
globalThis.document ||= { createElement: () => ({ width: 1, height: 1, getContext: () => canvas() }) };
const V = { x: 3, y: 0, w: 20, h: 9.6 }, cv = { cv: {}, w: 1, h: 2, ax: 0.5, ay: 2 };

test('全部の 職業の 技の 絵: 始まりから 終わりまで、どの 軽さの 段でも かける', () => {
  const kinds = new Map(); for (const j of Object.keys(JOB_SIGNS)) { const K = jobSign(j); kinds.set(`${K.form}.${K.skin}.${K.hue}`, K); }
  assert.ok(kinds.size > 100);
  for (const [id, K] of kinds) for (const [f, T] of [[1, TIER_FX[0]], [-1, TIER_FX[1]], [1, TIER_FX[2]], [-1, TIER_FX[4]], [1, undefined]]) {
    const M = moveOf(K), q = { K, T, z: T?.up, C: HUES[K.hue], own: f > 0, o: {}, x: 12, y: 11, f, t: 0, M, ms: M.ms, hit: new Set(), pts: Array.from({ length: DROP.n }, (_, i) => [10 + i, 11]), to: [{ i: 1, x: 20, y: 7 }] };
    for (const sq of [0, 3]) { save.q = sq; const x = canvas(); for (let u = 0; u <= M.ms + 60; u += sq ? 37 : 11) { skillTint(x, q, u, 400, 300); skillBack(x, q, u, 5000 + u, { x: 12, y: 11, floor: 11, cv }, V); skillFront(x, q, u, 5000 + u, V); skillName(x, q, u, 12, 8); } assert.equal(x.depth, 0, id); assert.ok(x.n > 50, id); }
    assert.ok(M.ms > 600 && (['heal', 'guard', 'cheer'].includes(K.form) || (powerOf(K, false) > 0 && powerOf(K, true) > 0)), id);
  }
  save.q = 0;
});
test('物の 絵・たて・守り・応援も かける。表に ない 見た目は 星に', () => {
  const x = canvas(); for (const id of [...THINGS, 'nai']) for (let t = 0; t < 2000; t += 90) thing(x, id, 1, 1, 0.5, HUES.gold, t, t / 100, t / 90, t % 180 ? 1 : -1);
  for (let u = 0; u < 600; u += 20) for (const k of [0, 0.3, 1]) shieldDraw(x, 1, 1, 1, k, u, u); for (let l = 0; l < 7000; l += 70) { wallOn(x, 1, 1, HUES.gold, l, l); cheerOn(x, 1, 1, HUES.gold, l, l, 2); }
  assert.equal(x.depth, 0);
});
