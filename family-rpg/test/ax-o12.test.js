// 第137回 G（o12）: 伝説の職業 22 の いちばん 強い 技の えんしゅつの テスト
// ・共通の 調べ（予算・構え・敵1体/全体・敵→味方・時間が サーバーと おなじ・漢字なし・音）は groupReport('o12')（test/ax-check.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupReport, fakeCtx, ONE, THREE, FIVE, ALLY_FROM } from './ax-check.js';
import { AX_TIME_O12, AX_SKILLS_O12 } from '../public/js/shared/data/ax-time-o12.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { JOBS } from '../public/js/shared/data/jobs.js';
import { axPlan, AX_GROUP_IDS } from '../public/js/shared/ax-time.js';
import { Effects } from '../public/js/client/render/battlefx.js';
import { drawUnder } from '../public/js/client/render/axfx-o12-kit.js';

const LEGENDS = ['hiryu_master', 'doramata', 'saiki', 'gekka', 'souri', 'kaichou', 'game_god', 'bakuryuha', 'smap', 'guard_god', 'black_cardman', 'ano_kata', 'triple_face', 'new_kawaii', 'five_star_chef', 'nobu_dora', 'truth_gate', 'world_streamer', 'poke_master', 'rosetta', 'sennen_mage', 'rekka'];

test('o12: 表と え が そろう（共通の 調べ）', () => {
  assert.ok(AX_GROUP_IDS.includes('o12'));
  assert.deepEqual(groupReport('o12').problems, []);
});

test('o12: 伝説 22職業の 看板の 技が、ひとつずつ 自分の 絵を もつ。長さは 1.6〜2.2びょう', () => {
  assert.deepEqual(Object.keys(AX_SKILLS_O12).sort(), LEGENDS.map((j) => `${j}_sig`).sort());
  assert.equal(new Set(Object.values(AX_SKILLS_O12)).size, 22);
  for (const j of LEGENDS) {
    assert.equal(JOBS[j].tier, 3, j);
    assert.equal(ABILITIES[`${j}_sig`].job, j);
    const P = axPlan(AX_SKILLS_O12[`${j}_sig`], { key: `${j}_sig`, n: 1 });
    assert.ok(P.total >= 1600 && P.total <= 2200, `${j} ${P.total}`);
    assert.ok(P.charge <= 220 && P.kind !== 'ki', j);
  }
});

test('o12: 何回も 当たる 技は、数（200ms おき）と いっしょに 当たり、さいごの 当たりの あとまで 絵が つづく', () => {
  for (const [id, n] of [['triple_face_sig', 3], ['game_god_sig', 4], ['gekka_sig', 5]]) {
    const T = AX_TIME_O12[AX_SKILLS_O12[id]];
    assert.ok(T.hit + (n - 1) * 200 + 300 <= T.len, id);
  }
});

test('o12: 背景は 敵の うしろに かく（battle.js が drawUnder を よぶ。よばない 画面では 前に かく）', () => {
  for (const [key, anim] of Object.entries(AX_SKILLS_O12)) for (const pts of [ONE, THREE, FIVE]) {
    const fx = new Effects();
    fx.play(anim, pts, null, { fromAlly: true, from: ALLY_FROM, ability: key, n: pts.length });
    for (let t = 0; t < 600; t += 16) fx.update(16);
    const under = fx.parts.filter((p) => p.under);
    assert.ok(under.length >= 1, key);
    let n = 0;
    for (const p of under) { const d = p.draw; p.draw = (...a) => { n++; d(...a); }; }
    const { ctx, log } = fakeCtx();
    fx.draw(ctx);
    assert.equal(n, under.length, `${key}: 敵の うしろに かけない 画面`);
    drawUnder(fx, ctx); fx.draw(ctx);
    assert.equal(n, under.length * 2, `${key}: 2回 かかない`);
    assert.deepEqual(log.nan, [], key);
  }
});

test('o12: 早送り（とても速い）・おそい 速さ でも こわれずに おわる。続けて 使った 時は 大きな 光を ひかえる', () => {
  for (const [key, anim] of Object.entries(AX_SKILLS_O12)) for (const tempo of [0.5, 2]) {
    const fx = new Effects();
    fx.tempo = tempo;
    fx.play(anim, THREE, null, { fromAlly: true, from: ALLY_FROM, ability: key, n: 3 });
    let t = 0;
    for (; t < 6000 && fx.parts.length; t += 16) fx.update(16);
    assert.ok(t < 5200, `${key} ${tempo} ${t}`);
  }
  const fx = new Effects();
  const P = axPlan('ox_o12_saiki', { key: 'saiki_sig', n: 1 });
  fx.play('ox_o12_saiki', ONE, null, { fromAlly: true, from: ALLY_FROM, ability: 'saiki_sig' });
  for (let t = 0; t < P.hit - 60; t += 16) fx.update(16);
  const L = fx.parts.find((p) => p.light).light;
  assert.equal(L.k, 1);
  fx.guard.take(); // ほかの 光が いま 光った
  for (let t = 0; t < 120; t += 16) fx.update(16);
  assert.ok(L.k < 0.6);
});
