// 第137回 K2: 幻・伝説の職業の「ふつうの 技」の 絵（render/skfx-k2*.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fakeCtx, kanjiProblems, ONE, THREE, FIVE, ALLY1, ALLY4, ALLY_FROM } from './ax-check.js';
import { Effects } from '../public/js/client/render/battlefx.js';
import { drawUnder } from '../public/js/client/render/axfx-o12-kit.js';
import { k1Def, k1Time, playK1 } from '../public/js/client/render/skfx-k1.js';
import { k2Def, k2Ids, skDef } from '../public/js/client/render/skfx-k2.js';
import { K2_LEGEND, K2_PHANTOM } from '../public/js/client/render/skfx-k2-table.js';
import { FOE2, PARTY2 } from '../public/js/client/render/skfx-k2-moves.js';
import { PARTY } from '../public/js/client/render/skfx-k1-party.js';
import { FOE } from '../public/js/client/render/skfx-k1-foe.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG, COL } from '../public/js/client/render/skfx-k1-kit.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { axSkill } from '../public/js/shared/ax-time.js';

const ALLY = /^(self|ally|allies|deadAlly|deadAllies)$/;
const isParty = (d) => !!(PARTY[d.move] || PARTY2[d.move]) || !!d.row.stance;

test('K2: 表の 技・動き・色・背景・小物が ぜんぶ ある。大技・K1 と かさならない', () => {
  const bad = [];
  assert.equal(k2Ids().length, Object.keys(K2_LEGEND).length + Object.keys(K2_PHANTOM).length);
  assert.equal(k2Ids().length, 151);
  const sig = new Map();
  for (const id of k2Ids()) {
    const d = k2Def(id), r = d.row;
    if (!ABILITIES[id]) bad.push(`${id}: 技が ない`);
    if (axSkill(id)) bad.push(`${id}: 大技の しくみに もう ある`);
    if (k1Def(id)) bad.push(`${id}: K1 にも ある`);
    if ([PARTY, FOE, PARTY2, FOE2].filter((m) => m[d.move]).length !== 1) bad.push(`${id}: 動き ${d.move}`);
    for (const k of [d.col, ...(r.cols || []), ...(r.col2 ? [r.col2] : [])]) if (!COL[k]) bad.push(`${id}: 色 ${k}`);
    if (!BG[r.bg]) bad.push(`${id}: 背景 ${r.bg}`);
    for (const k of ['p', 'q', 'i', 'o', 'bits', 'tile', 'blade', 'rise', 'd', 'hb']) for (const n of [].concat(r[k] ?? [])) if (!PROPS[n]) bad.push(`${id}: 小物 ${n}`);
    if (ALLY.test(ABILITIES[id]?.target) && !isParty(d)) bad.push(`${id}: 味方の 技なのに 敵の 動き`);
    const s = JSON.stringify([d.move, d.col, r]);
    if (sig.has(s)) bad.push(`${id} = ${sig.get(s)}`);
    sig.set(s, id);
  }
  assert.deepEqual(bad, []);
});

test('K2: 長さは 0.8〜1.4びょう。幻は 伝説より すこし 長い。百きをよぶ は 出た 妖怪で 絵が かわる', () => {
  for (const id of k2Ids()) {
    const T = k1Time(k2Def(id));
    assert.ok(T.len >= 800 && T.len <= 1400 && T.hit >= 300 && T.hit <= 650, `${id} ${T.hit} ${T.len}`);
  }
  assert.ok(k1Time(k2Def('kb_kaze')).len > k1Time(k2Def('ks_hikari')).len);
  assert.equal(skDef('hyk_yobu', ABILITIES.hyk_y_inu.name).id, 'hyk_y_inu');
  assert.equal(skDef('hyk_yobu').id, 'hyk_yobu');
  assert.ok(skDef('nk_heart'));
});

test('K2: ぜんぶの 技が、敵 1・3・5体、味方 1・4人、速い・おそい、大きな ボスで エラーなく かけて、おわる', () => {
  const bad = [];
  for (const id of k2Ids()) {
    const d = k2Def(id), party = isParty(d);
    for (const [pts, tempo, pops, big] of party ? [[ALLY1, 1, 1, false], [ALLY4, 2, 1, true]] : [[ONE, 1, 9, false], [THREE, 0.6, 1, false], [FIVE, 2, 5, true]]) {
      const fx = new Effects();
      fx.tempo = tempo;
      const { ctx, log } = fakeCtx();
      let t = 0;
      try {
        const T = playK1(fx, d, { foes: party ? [] : pts, allies: party ? pts : [], from: ALLY_FROM, pops, dmg: !party, dur: 1500 / tempo, tempo, big });
        assert.ok(fx.parts.some((p) => p.under), `${id}: 背景`);
        while (fx.parts.length && t < 6000) { fx.update(16); t += 16; if (t % 80 === 0) { drawUnder(fx, ctx); fx.draw(ctx); } }
        if (t > T.len / tempo + 500) bad.push(`${id}: ${t}ms まで 残る`);
      } catch (e) { bad.push(`${id}: ${String(e.stack || e).slice(0, 300)}`); }
      if (log.nan.length) bad.push(`${id}: NaN ${[...new Set(log.nan)]}`);
      if (log.neg.length) bad.push(`${id}: マイナスの 半径 ${[...new Set(log.neg)]}`);
    }
  }
  assert.deepEqual(bad.slice(0, 12), []);
});

test('K2: 絵の 中の 字は ひらがな・カタカナ・記号だけ', () => {
  for (const f of ['props', 'moves', 'table']) assert.deepEqual(kanjiProblems(readFileSync(new URL(`../public/js/client/render/skfx-k2-${f}.js`, import.meta.url), 'utf8'), f), []);
});
