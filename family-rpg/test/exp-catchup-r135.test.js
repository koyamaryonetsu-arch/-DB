// 第135回 F2: 経験値の 追いつきの 境目が なめらか（data/exp-slow.js の catchUpMult・docs/plan-r135-review.md の「F2 実装メモ」）
//   前は 追いついた とたんに 8〜12倍 かかった（第4部 第2章の 道で Lv139 → Lv140）
import { PART4_C14A_OPEN } from '../public/js/shared/maps/c14a-flags.js';
import { PART4_C14B_OPEN } from '../public/js/shared/maps/c14b-flags.js';
import { PART4_C14C_OPEN } from '../public/js/shared/maps/c14c-flags.js'; // 第147回: 第3幕（開くまで 一覧に 出ない）
import { PART4_C14D_OPEN } from '../public/js/shared/maps/c14d-flags.js'; // 第148回: 第4幕（開くまで 一覧に 出ない）
import { PART5_C15A_OPEN } from '../public/js/shared/maps/c15a-flags.js';
import { PART5_C15B_OPEN } from '../public/js/shared/maps/c15b-flags.js';
import { PART5_C15C_OPEN } from '../public/js/shared/maps/c15c-flags.js';
import { PART5_C15D_OPEN } from '../public/js/shared/maps/c15d-flags.js';
import { PART5_C16A_OPEN } from '../public/js/shared/maps/c16a-flags.js';
import { PART5_C16B_OPEN } from '../public/js/shared/maps/c16b-flags.js';
import { PART5_C16C_OPEN } from '../public/js/shared/maps/c16c-flags.js';
import { PART5_C16D_OPEN } from '../public/js/shared/maps/c16d-flags.js';
import { PART5_C17A_OPEN } from '../public/js/shared/maps/c17a-flags.js';
import { PART5_C17B_OPEN } from '../public/js/shared/maps/c17b-flags.js';
import { PART5_C17C_OPEN } from '../public/js/shared/maps/c17c-flags.js';
import { PART6_C18A_OPEN } from '../public/js/shared/maps/c18a-flags.js'; // 第173回
import { PART6_C18B_OPEN } from '../public/js/shared/maps/c18b-flags.js';
import { PART6_C18C_OPEN } from '../public/js/shared/maps/c18c-flags.js';
import { PART5_C17D_OPEN } from '../public/js/shared/maps/c17d-flags.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { levelExpMult, catchUpMult, expGain, storyTopLv, STORY_MARGIN, CATCH_FADE } from '../public/js/shared/data/exp-slow.js';
import { registerSdVariants, ensureSdTable } from '../public/js/shared/data/secret.js';
import { STORY_ACTS, tableFights, fightsFor, actFights } from '../tools/exp-catchup.mjs';

test('第135回 F2: 追いつきの 倍率 … 5つ 下までは 1・近づくほど 少しずつ へる・追いついたら 表の 倍率（はしは つながって いる）', () => {
  assert.equal(CATCH_FADE, 5);
  for (let lv = 100; lv <= storyTopLv() + STORY_MARGIN; lv++) {
    const m = levelExpMult(lv);
    const at = (gap) => catchUpMult(lv, lv + gap);
    if (lv + CATCH_FADE <= storyTopLv() + STORY_MARGIN) assert.equal(at(CATCH_FADE), 1, `Lv${lv}`);
    assert.equal(at(0), m);
    assert.equal(at(-20), m);
    // 第140回: 第4部 第3章で storyTopLv が 148 に なり、Lv150 の さいごの 1つが 2.43倍（表の 倍率が 小さい ほど 大きい）→ 2.5倍 まで。第147回: 第3幕を 開けると storyTopLv 152・Lv153 の さいごの 1つが 2.52倍 → 2.6倍 まで
    for (let gap = 1; gap <= CATCH_FADE; gap++) {
      assert.ok(at(gap) >= at(gap - 1), `Lv${lv} 差${gap}: 近いほど 少ない`);
      // 第148回: 第4幕を 開けると storyTopLv 154・Lv156 の さいごの 1つが 2.61倍 → 2.7倍 まで
      // 第156回: 第5部 第2章 第1幕を 開けると storyTopLv 165・Lv165 の さいごの 1つが 2.73倍 → 開けた 時だけ 2.8倍 まで（表の 倍率が 小さい ほど 大きい）
      // 第157回: 第2幕・第3幕を 開けると storyTopLv 167・Lv167 の さいごの 1つが 2.82倍 → 開けた 時だけ 2.9倍 まで
      // 第158回: 第4幕を 開けると storyTopLv 168・Lv169 の さいごの 1つが 2.91倍 → 開けた 時だけ 3倍 まで
      // 第5部 第3章を 開けると storyTopLv 179・Lv175 の さいごの 1つが 3.19倍 → 開けた 時だけ 3.2倍 まで
      //   （この 比は レベルの 表〈GROW_MULT〉と 曲がり方〈catchCurve〉だけで きまり、魔物の 経験値を ふやしても かわらない。Lv100 から 先の 表は さわらない 約束なので、ここを 広げた）
      assert.ok(at(gap) <= at(gap - 1) * (PART5_C17A_OPEN ? 3.2 : PART5_C16D_OPEN ? 3 : PART5_C16B_OPEN || PART5_C16C_OPEN ? 2.9 : PART5_C16A_OPEN ? 2.8 : 2.7), `Lv${lv} 差${gap}: 1つで 2.7（2.8・2.9・3・3.2）倍より 大きく かわらない（${at(gap - 1)} → ${at(gap)}）`);
    }
  }
  // Lv99 いか・戦い いがい（追いつき なし）は 今までと 同じ
  assert.equal(catchUpMult(99, 101), 1);
  assert.equal(catchUpMult(140), levelExpMult(140));
  assert.equal(expGain({ level: 140 }, 10000, 142), Math.round(10000 * catchUpMult(140, 142)));
});

test('第135回 F2: 同じ 場所で レベルが 1つ 上がっても、次の レベルまでの 戦いは 急に ふえない（道・塔・ひみつのダンジョンの 階）', () => {
  for (const id of ['t13a_road', 't13d_tower']) {
    const f = tableFights(id);
    for (let L = 125; L < 155; L++) {
      const a = fightsFor(L, f), b = fightsFor(L + 1, f);
      assert.ok(b < a * 2.4, `${id} Lv${L}→${L + 1}: ${a.toFixed(1)}回 → ${b.toFixed(1)}回`);
    }
  }
  // 前（境目 なし）は 7倍より 大きかった
  const road = tableFights('t13a_road');
  assert.ok(fightsFor(140, road, 0) / fightsFor(139, road, 0) > 7);
  registerSdVariants();
  for (const L of [125, 137]) {
    for (let fl = L - 6; fl <= L + 6; fl++) {
      const a = fightsFor(L, tableFights(ensureSdTable(fl), fl)), b = fightsFor(L, tableFights(ensureSdTable(fl + 1), fl + 1));
      assert.ok(a < b * 2.4, `ひみつの${fl}階 → ${fl + 1}階 Lv${L}: ${a.toFixed(1)}回 → ${b.toFixed(1)}回`);
    }
  }
});

test('第135回 F2: 物語の ボスの レベルには、その 場所で 無理なく 届く（よけいに かかる 戦いは どの 章も 4割・30回 まで）', () => {
  let prev = 96;
  for (const [name, pre, boss] of STORY_ACTS) {
    // 第141回: 閉じて いる 幕（第4部 第3章）の 戦いは まだ 出ない（maps/c14a-flags.js の hideC14a）
    if (!PART4_C14A_OPEN && name.startsWith('第4部 第3章')) continue;
    if (!PART4_C14B_OPEN && name === '第4部 第3章 第2幕') continue; // 第146回
    if (!PART4_C14C_OPEN && name === '第4部 第3章 第3幕') continue; // 第147回
    if (!PART4_C14D_OPEN && name === '第4部 第3章 第4幕') continue; // 第148回
    if (!PART5_C15A_OPEN && name === '第5部 第1章 第1幕') continue; // 第150回
    if (!PART5_C15B_OPEN && name === '第5部 第1章 第2幕') continue; // 第151回
    if (!PART5_C15C_OPEN && name === '第5部 第1章 第3幕') continue; // 第153回
    if (!PART5_C15D_OPEN && name === '第5部 第1章 第4幕') continue; // 第154回
    if (!PART5_C16A_OPEN && name === '第5部 第2章 第1幕') continue; // 第156回
    if (!PART5_C16B_OPEN && name === '第5部 第2章 第2幕') continue; // 第157回
    if (!PART5_C16C_OPEN && name === '第5部 第2章 第3幕') continue; // 第157回
    if (!PART5_C16D_OPEN && name === '第5部 第2章 第4幕') continue; // 第158回
    if (!PART5_C17A_OPEN && name === '第5部 第3章 第1幕') continue; // 第159回
    if (!PART5_C17B_OPEN && name === '第5部 第3章 第2幕') continue; // 第159回
    if (!PART5_C17C_OPEN && name === '第5部 第3章 第3幕') continue; // 第159回
    if (!PART5_C17D_OPEN && name === '第5部 第3章 第4幕') continue; // 第159回
    if (!PART6_C18A_OPEN && name === '第6部 第1章 第1幕') continue; // 第173回
    if (!PART6_C18B_OPEN && name === '第6部 第1章 第2幕') continue;
    if (!PART6_C18C_OPEN && name === '第6部 第1章 第3幕') continue;
    const was = actFights(pre, prev, boss, 0), now = actFights(pre, prev, boss);
    // 第146回: 2レベルだけの 短い 幕（第4部 第3章 第2幕。25回 → 39回）は、ふえる 数が 15回 まで なら よい
    // 第5部 第3章は 1つの 幕で 3〜4レベル 上がる（第1幕 169→173・第3幕 175→178）ので、ふえる 数は 1レベル 7.5回（2レベルで 15回）と 数える。どの 幕も 30回 まで
    assert.ok((now <= was * 1.4 || now - was <= Math.max(15, 7.5 * (boss - prev))) && now - was <= 30, `${name} Lv${prev}→${boss}: ${was.toFixed(0)}回 → ${now.toFixed(0)}回`);
    prev = boss;
  }
});
