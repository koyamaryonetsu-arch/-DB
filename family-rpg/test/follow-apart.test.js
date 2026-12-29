// 自動追跡（ついていく）の 家族が、リーダーと はなれた 段に 残った 時: 跳ぶ 草・下りる ふち・葉の 船を ふめば 自分で 跳べる（world/follow-on.js）。
//   リーダーと 同じ 段に いる 間は 1人で 跳ばない（いっしょに 動く）・わな（破れ目・落ちる 巣）には 当たらない。第6部 第1章 第3幕〜第2章 第1幕の ぜんぶの 跳ぶ 所で
import test from 'node:test';
import assert from 'node:assert/strict';
import { person } from './c18a-play.mjs';
import { fixedWorld } from './c9a-play.js';
import { step, joinParty } from './qb-helpers.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { PLAY19 } from '../public/js/shared/maps/c19a-rows.js';
import { C18A_LINE } from '../public/js/shared/maps/c18a-flags.js';
import { C18B_LINE } from '../public/js/shared/maps/c18b-flags.js';
import { C18C_LINE } from '../public/js/shared/maps/c18c-flags.js';
import { C18D_LINE } from '../public/js/shared/maps/c18d-flags.js';
import { C19A } from '../public/js/shared/maps/c19a-flags.js';
import { C19A_MARK as K } from '../public/js/shared/maps/c19a-names.js';
import { hopTo19 } from '../public/js/shared/c19a-rules.js';
import { withLead } from '../public/js/shared/world/follow-on.js';

const LINE = [...C18A_LINE, ...C18B_LINE, ...C18C_LINE, ...C18D_LINE, ...Object.values(K).filter((k) => /_m_/.test(k) && ![K.tmai, K.amai].includes(k))], // tmai・amai … ボスの 前
  spot = (q) => ({ x: q.x, y: q.y }), T1 = 'c19a_tane_1', GRASS = { seeds: { bag: '', at: { t1h: 't1a', t1f: 't1b' } } };
// [地図, ふむ マス, 着く マス, はじめの ようす]
const JUMPS = Object.entries(MAPS).filter(([k]) => /^c1[89]/.test(k)).flatMap(([k, m]) => [
  ...(PLAY19[k] ? [] : m.drops18 || []).map((q) => [k, spot(q), q.to]), ...[...(m.leaves18 || []), ...(m.roots18 || [])].map((q) => [k, { x: q.x, y: q.y }, q.to]),
  ...(m.panels18 || []).flatMap((p) => (p.hop || []).map((q) => [k, spot(q), q.to, (w, s) => w.play18c.setSail(w, s, p.id, true)])),
  ...(PLAY19[k]?.drops || []).map((q) => [k, spot(q), { x: q.to[0], y: q.to[1] }]),
]).concat([[T1, { x: 15, y: 15 }, hopTo19([15, 15], [15, 9]), (w, s) => w.play19.set(w, s, T1, GRASS)], [T1, { x: 15, y: 9 }, hopTo19([15, 9], [15, 15]), (w, s) => w.play19.set(w, s, T1, GRASS)]]);
const at = (b) => [Math.floor(b.s.x), Math.floor(b.s.y)], hops = (b) => b.msgs.filter((m) => m.t === 'sail18').length;
const put = (w, b, map, p) => { w.placeSession(b.s, map, p.x + 0.5, p.y + 0.5, 'up', true); b.s.repelUntil = b.s.invuln = 1e15; b.s.trapMap = map; b.s.trapSafe = 0; b.s.trapSpot = null; b.s.busy = null; };
const pair = async () => { const w = fixedWorld(19900), a = await person(w, 'ソラ', [...LINE, C19A.start]), b = await person(w, 'ママ'); await joinParty(w, a, b); b.s.follow = true; return [w, a, b]; };

test('はなれた 段に 残った「ついていく」の 家族は、草・ふち・葉で 自分で 跳べる。リーダーと 同じ 段なら 跳ばない', async () => {
  const [w, a, b] = await pair(); let far = 0, same = 0;
  for (const [map, on, to, set] of JUMPS) {
    const why = `${map} ${on.x},${on.y}`; set?.(w, a.s); put(w, a, map, to); put(w, b, map, on); b.s.trapSafe = 1e15;
    const tied = withLead(w, b.s), n = hops(b); b.s.trapSafe = 0; for (let i = 0; i < 160 && hops(b) === n && !tied; i++) await step(w, [a, b]);
    if (!tied) { assert.equal(hops(b), n + 1, `${why} 跳べない`); assert.ok(withLead(w, b.s), `${why} 着いた 所から リーダーへ 歩けない ${at(b)}`); far++; }
    // 同じ 段の となりに リーダー → 1人では 跳ばない
    const has = w.hasFlagFn(a.s), near = [[-1, 0], [1, 0], [0, 1], [0, -1], [-2, 0], [2, 0]].map(([dx, dy]) => ({ x: on.x + dx, y: on.y + dy })).find((p) => !isBlocked(MAPS[map], p.x, p.y, has) && !JUMPS.some(([k, q]) => k === map && Math.abs(q.x - p.x) < 3 && Math.abs(q.y - p.y) < 2 && !(p.x < q.x || p.y !== q.y)));
    if (!near) continue; put(w, a, map, near); a.s.trapSafe = 1e15; put(w, b, map, on); if (!withLead(w, b.s)) continue; const n2 = hops(b); await step(w, [a, b], 90); assert.equal(hops(b), n2, `${why} リーダーの となりで 1人で 跳んだ`); same++;
  }
  assert.ok(far >= 20 && same >= 15, `${far}/${JUMPS.length} ${same}`);
});

test('ふうせん草: リーダーが 先に 跳ぶ → 崖の 下の「ついていく」の 家族が 歩いて ふむと、上の 段へ。リーダーと 並んで いれば いっしょに 上がる', async () => {
  const [w, a, b] = await pair(), walk = (q, x, y) => q.send({ t: 'move', x, y, dir: 'up', moving: true, follow: q === b, seq: q.s.posSeq });
  w.play19.set(w, a.s, T1, GRASS); put(w, a, T1, { x: 15, y: 16 }); put(w, b, T1, { x: 15, y: 17 }); await step(w, [a, b], 2); walk(a, 15.5, 15.6); await step(w, [a, b], 2); assert.deepEqual(at(a), [15, 8]); assert.ok(at(b)[1] < 11, 'いっしょに'); assert.equal(hops(b), 0);
  put(w, b, T1, { x: 14, y: 15 }); await step(w, [a, b], 2); walk(b, 15.5, 15.5); await step(w, [a, b], 2); assert.deepEqual(at(b), [15, 8], '自分で'); await step(w, [a, b], 60); assert.deepEqual(at(b), [15, 8], 'また 跳ばない');
});

test('わな（帆の 破れ目・落ちる 巣）は、はなれて いても「ついていく」の 人に 当てない', async () => {
  const [w, a, b] = await pair(); let n = 0;
  for (const [k, m] of Object.entries(MAPS)) for (const t of [...(m.tears18 || []), ...(m.falls18 || [])]) { put(w, b, k, t); const q = (m.drops18 || [])[0].to; put(w, a, k, q); await step(w, [a, b], 160); n++; }
  assert.ok(n > 5); assert.ok(!b.msgs.some((m) => m.t === 'hurt'));
});
