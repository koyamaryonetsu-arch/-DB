// 第5部 第1章を 届ける 版の 見はり: 開いた 旗・第4部の 終わりの 印・途中の 人の 世界は 変わらない・第2章へは「続きはアップデートで！」
import { test } from 'node:test';
import { SKY_OBJECTIVE } from '../public/js/shared/data/sky.js';
import { PART5_C16A_OPEN } from '../public/js/shared/maps/c16a-flags.js';
import { C16A_OBJ } from '../public/js/shared/data/story-c16a.js';
import assert from 'node:assert/strict';
import { PART5_C15A_OPEN, C14_CLEAR, C15A, C15A_NEED, C15A_GO_OBJ } from '../public/js/shared/maps/c15a-flags.js';
import { PART5_C15B_OPEN } from '../public/js/shared/maps/c15b-flags.js';
import { PART5_C15C_OPEN } from '../public/js/shared/maps/c15c-flags.js';
import { PART5_C15D_OPEN, C15D, C15D_END_OBJ } from '../public/js/shared/maps/c15d-flags.js';
import { C14D, C14D_END_OBJ } from '../public/js/shared/maps/c14d-flags.js';
import { C15A_VILLAGE } from '../public/js/shared/maps/c15a-names.js';
import { MAPS, condOk } from '../public/js/shared/maps/index.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import { objectiveFromFlags, repairObjective } from '../public/js/shared/data/progress.js';
import { CH15_PROGRESS } from '../public/js/shared/data/story-c15.js';
import { storyShopRank } from '../public/js/shared/data/shop-rank.js';
import { PART4, UP15 } from './c15a-play.js';

const flags = (l) => Object.fromEntries(l.map((f) => [f, true]));

test('旗: 第1章の 4つの 幕が 開いて いる・第2章と 第3章は、4つの 幕が そろって 開くか そろって 閉じて いる・前の 章より 先には 開かない', async () => {
  assert.deepEqual([PART5_C15A_OPEN, PART5_C15B_OPEN, PART5_C15C_OPEN, PART5_C15D_OPEN], [true, true, true, true]);
  const open = {};
  for (const ch of ['c16', 'c17']) {
    const v = [];
    for (const n of ['a', 'b', 'c', 'd']) for (const [k, x] of Object.entries(await import(`../public/js/shared/maps/${ch}${n}-flags.js`))) if (/_OPEN$/.test(k) && typeof x === 'boolean') v.push(x);
    assert.ok(v.length >= 4 && new Set(v).size === 1, `${ch}: ${v}`);
    open[ch] = v[0];
  }
  assert.ok(open.c16 || !open.c17, '第2章が 先');
  // 閉じて いる 章へは、今の 地図から 1つも 入れない
  for (const ch of ['c16', 'c17']) if (!open[ch]) for (const m of Object.values(MAPS)) if (!m.id.startsWith(ch)) assert.ok(!(m.warps || []).some((w) => String(w.to?.map).startsWith(ch)), `${m.id} → ${ch}`);
});

test('始まる 印は、第4部 第4幕の 本当の 終わりの 印と 同じ。第4部を 終えた 人だけ 目標が かわり、第1章の 後は 第2章へ（閉じて いる 間は「続きはアップデートで！」）', () => {
  assert.ok(C14_CLEAR === C14D.clear && C15A_NEED === C14D.clear);
  const all = [...STORY_STEPS, ...PART4], c = { flags: flags(all), objective: C14D_END_OBJ };
  assert.ok(repairObjective(c) && c.objective === C15A_GO_OBJ, '前の 版で 終えた 人');
  const near = { flags: flags(all.filter((f) => f !== C14_CLEAR)), objective: null }; repairObjective(near);
  assert.notEqual(near.objective, C15A_GO_OBJ, '夜明けの 前');
  const end = { flags: flags([...all, ...UP15(C15A.act1), 'c15_act2', 'c15_act3', C15D.act4, C15D.clear]) };
  assert.equal(objectiveFromFlags(end), PART5_C16A_OPEN ? C16A_OBJ.go : C15D_END_OBJ);
  assert.ok(C15D_END_OBJ.includes('続きはアップデートで！'));
  // 前の 版で 第1章を 終えて「続きは…」の まま 待って いた 人も、開いたら 第2章の 目標に かわる
  const wait = { ...end, objective: C15D_END_OBJ }; repairObjective(wait);
  assert.equal(wait.objective, PART5_C16A_OPEN ? C16A_OBJ.go : C15D_END_OBJ);
});

test('場面の とちゅうで 切れて しるしだけ 進んだ 人: 入り直した 時に 目標が 今の しるしに 合う（済んだ 所を 指した ままに ならない）', () => {
  const all = [...STORY_STEPS, ...PART4], P = CH15_PROGRESS, texts = [...new Set(P.map(([, t]) => t))];
  const steps = [[C15A.start], UP15(C15A.grass), UP15(C15A.act1), [...UP15(C15A.act1), 'c15b_start', 'c15b_view'], [...UP15(C15A.act1), 'c15_act2', 'c15c_start', 'c15_act3', C15D.start, C15D.hide]];
  for (const l of steps) {
    const f = flags([...all, ...l]), want = objectiveFromFlags({ flags: f });
    assert.ok(texts.includes(want));
    for (const t of texts) { const c = { flags: { ...f }, objective: t }; assert.deepEqual([repairObjective(c), c.objective], [t !== want, want], `${l.at(-1)} ${t}`); }
    const other = { flags: { ...f }, objective: SKY_OBJECTIVE }; // 物語の 表に ない 目標（寄り道の 案内）は さわらない
    assert.equal(repairObjective(other), false); assert.equal(other.objective, SKY_OBJECTIVE);
    // ずっと 前の 章の 物語の 文は、とちゅうで 切れて 残った 物（progress.js の behindObjective）→ 今の 文に
    const past = { flags: { ...f }, objective: 'さんばしの先の、しおかぜ号に話しかけて出航しよう。\nカモメ港は南西の「風の島」' };
    assert.deepEqual([repairObjective(past), past.objective], [true, want]);
  }
  const before = { flags: flags(all), objective: C15A_GO_OBJ };
  assert.ok(!repairObjective(before) && before.objective === C15A_GO_OBJ, 'まだ 始めて いない 人');
});

test('第4部を まだ 終えて いない 人の 世界: 今までの 地図に 第5部の 物が 1つも 出ない・目標にも 店の ランクにも 出ない', () => {
  const line = [...STORY_STEPS, ...PART4.filter((f) => f !== C14_CLEAR)];
  const objs = Object.values(MAPS).filter((m) => !/^c1[5-7]/.test(m.id)).flatMap((m) => [m.npcs, m.triggers, m.actions, m.warps, m.gates, m.chests].flatMap((l) => l || []).filter((o) => /c15[a-d]/.test(JSON.stringify(o))).map((o) => [m.id, o])); // 第2章・第3章の 地図は 閉じて いる 間 入れない（c16-int・hidden の テストが 見る）
  assert.ok(objs.length >= 2 && objs.every(([id]) => id === C15A_VILLAGE), '始まる 所は 谷の 村だけ');
  for (let i = 0; i <= line.length; i++) {
    const f = flags(line.slice(0, i)), has = (k) => !!f[k];
    for (const [id, o] of objs) assert.ok(o.show && !condOk(o.show, has), `${id} ${o.id || o.script} ${line[i - 1]}`);
    assert.ok(!/c15|大きな葉っぱ/.test(objectiveFromFlags({ flags: f })) && storyShopRank({ flags: f }) < 20, line[i - 1]);
  }
  for (const [, o] of objs) assert.ok(condOk(o.show, (k) => [...line, C14_CLEAR].includes(k)), '終えた 人には 出る');
});
