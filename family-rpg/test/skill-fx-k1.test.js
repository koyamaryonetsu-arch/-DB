// 第137回 K1: 超級・伝説の職業の「ふつうの 技」の 絵（render/skfx-k1*.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fakeCtx, kanjiProblems, ONE, THREE, FIVE, ALLY1, ALLY4, ALLY_FROM } from './ax-check.js';
import { Effects } from '../public/js/client/render/battlefx.js';
import { drawUnder } from '../public/js/client/render/axfx-o12-kit.js';
import { k1Def, k1Ids, k1Time, playK1, K1_TIME } from '../public/js/client/render/skfx-k1.js';
import { K1_LEGEND, K1_SUPER } from '../public/js/client/render/skfx-k1-table.js';
import { PARTY } from '../public/js/client/render/skfx-k1-party.js';
import { FOE } from '../public/js/client/render/skfx-k1-foe.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG, COL } from '../public/js/client/render/skfx-k1-kit.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { axSkill } from '../public/js/shared/ax-time.js';

const HIT_POP_GAP = Number(readFileSync(new URL('../public/js/shared/battle-hits.js', import.meta.url), 'utf8').match(/HIT_POP_GAP = (\d+)/)[1]);
const ALLY = /^(self|ally|allies|deadAlly|deadAllies)$/;

test('K1: 表の 技・動き・色・背景・小物が ぜんぶ ある。大技の しくみと かさならない', () => {
  const bad = [];
  assert.ok(k1Ids().length >= 220);
  assert.equal(k1Ids().length, Object.keys(K1_LEGEND).length + Object.keys(K1_SUPER).length);
  for (const id of k1Ids()) {
    const d = k1Def(id), r = d.row;
    if (!ABILITIES[id]) bad.push(`${id}: 技が ない`);
    if (axSkill(id)) bad.push(`${id}: 大技の しくみ（ax-time）に もう ある`);
    if (!PARTY[d.move] && !FOE[d.move]) bad.push(`${id}: 動き ${d.move}`);
    if (PARTY[d.move] && FOE[d.move]) bad.push(`${id}: 動き ${d.move} が 2つ`);
    if (!COL[d.col]) bad.push(`${id}: 色 ${d.col}`);
    for (const k of r.cols || []) if (!COL[k]) bad.push(`${id}: 色 ${k}`);
    if (r.bg && !BG[r.bg]) bad.push(`${id}: 背景 ${r.bg}`);
    for (const k of ['p', 'q', 'i', 'o', 'bits', 'tile', 'blade', 'rise', 'd']) for (const n of [].concat(r[k] ?? [])) if (!PROPS[n]) bad.push(`${id}: 小物 ${n}`);
    // 味方に かける 技は 味方の 動き（敵の 上に 味方の 光を 出さない）
    if (ALLY.test(ABILITIES[id]?.target) && !PARTY[d.move]) bad.push(`${id}: 味方の 技なのに 敵の 動き`);
  }
  assert.deepEqual(bad, []);
});

test('K1: 味方に かける 技の 動きは 8しゅ いじょう、おなじ 絵（動き・色・小物）の 技は ない', () => {
  const used = new Set(), sig = new Map(), bad = [];
  for (const id of k1Ids()) {
    const d = k1Def(id);
    if (PARTY[d.move]) used.add(d.move);
    const s = JSON.stringify([d.move, d.col, d.row]);
    if (sig.has(s)) bad.push(`${id} = ${sig.get(s)}`);
    sig.set(s, id);
  }
  assert.ok(used.size >= 12, `${used.size}`);
  assert.deepEqual(bad, []);
});

test('K1: 長さは 0.8〜1.4びょう、当たるのは 0.65びょう までに。待ち時間が みじかい 技は 早く おわる', () => {
  assert.ok(K1_TIME.super[1] < K1_TIME.legend[1]);
  for (const id of k1Ids()) {
    const T = k1Time(k1Def(id));
    assert.ok(T.len >= 800 && T.len <= 1400 && T.hit >= 300 && T.hit <= 650, `${id} ${T.hit} ${T.len}`);
    const L = k1Time(k1Def(id), { dur: 640, tempo: 1 });
    assert.ok(L.len / L.k <= 1000 && L.hitAt < 480, id);
    // 何回も 当たる 技: さいごの 数の あとまで 絵が つづく
    const M = k1Time(k1Def(id), { pops: 5, dur: 640 });
    assert.equal(M.k, 1);
    assert.ok(M.len >= M.hit + 4 * HIT_POP_GAP + 300, id);
  }
});

test('K1: ぜんぶの 技が、敵 1・3・5体、味方 1・4人、速い・おそい、大きな ボスで エラーなく かけて、おわる', () => {
  const bad = [];
  for (const id of k1Ids()) {
    const d = k1Def(id), party = ALLY.test(ABILITIES[id].target);
    for (const [pts, tempo, pops, big] of party ? [[ALLY1, 1, 1, false], [ALLY4, 2, 1, true]] : [[ONE, 1, 3, false], [THREE, 0.6, 1, false], [FIVE, 2, 5, true]]) {
      const fx = new Effects();
      fx.tempo = tempo;
      const { ctx, log } = fakeCtx();
      let t = 0;
      try {
        const T = playK1(fx, d, { foes: party ? [] : pts, allies: party ? pts : [], from: ALLY_FROM, pops, dmg: !party, dur: 1500 / tempo, tempo, big });
        assert.ok(fx.parts.some((p) => p.under), `${id}: 背景`);
        while (fx.parts.length && t < 6000) { fx.update(16); t += 16; if (t % 80 === 0) { drawUnder(fx, ctx); fx.draw(ctx); } }
        if (t > T.len / tempo + 500) bad.push(`${id}: ${t}ms まで 残る`);
      } catch (e) { bad.push(`${id}: ${String(e.stack || e).slice(0, 200)}`); }
      if (log.nan.length) bad.push(`${id}: NaN ${[...new Set(log.nan)]}`);
      if (log.neg.length) bad.push(`${id}: マイナスの 半径 ${[...new Set(log.neg)]}`);
    }
  }
  assert.deepEqual(bad.slice(0, 12), []);
});

test('K1: 絵の 中の 字は ひらがな・カタカナ・記号だけ。battle.js は 味方の 技の 時だけ 使う', () => {
  const read = (p) => readFileSync(new URL(`../public/js/client/${p}`, import.meta.url), 'utf8');
  for (const f of ['props', 'kit', 'party', 'foe', 'table']) assert.deepEqual(kanjiProblems(read(`render/skfx-k1-${f}.js`), f), []);
  assert.match(read('battle.js'), /const k1 = ev\.t === 'act' && \(fx\.type === 'ability' \? fromAlly : fx\.type === 'stance' && actor\?\.side === 'ally'\) && !ev\.axAnim \? skDef\(ALLY_FX_AS\.has\(ev\.fxAs\) \? ev\.fxAs : ev\.ability, ev\.sub\) : null;/);
});
