// 前から ある 物の 強さが、章を 足しても 変わらない（小山さんの きまり: 届いた 物の 強さは、聞かずに 変えない。第154回）
//   写し … test/fixtures/strength.json（第5部を 届ける 前の 本線 eb7e2b2c7a。tools/strength-snap.mjs で 作る）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { strength, SNAP } from '../tools/strength-snap.mjs';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { catchUpMult, enemyCatchLv, levelExpMult, storyTopLv, STORY_MARGIN, CATCH_FADE } from '../public/js/shared/data/exp-slow.js';

const WAS = JSON.parse(fs.readFileSync(SNAP, 'utf8'));

test('前から ある 装備（きたえた 品も）・敵・技・職業・出る 魔物の 数が、届いて いる 版と 全部 同じ', async () => {
  const now = await strength();
  for (const [k, was] of Object.entries(WAS)) {
    assert.ok(Object.keys(was).length > 20, `${k} の 写しが ある`);
    assert.deepEqual(Object.keys(was).filter((id) => now[k][id] !== was[id]), [], `${k}: 強さが 変わった（わざとなら tools/strength-snap.mjs で 写し直す）`);
  }
});

test('経験値: 前から ある 敵・場所では、Lv1〜200 の どの レベルでも、届いて いる 版より へらない', () => {
  // 届いて いる 版の 式（物語の 魔物の いちばん 高い レベルは 154。曲がり方は 2）
  const TOP = 154, old = (lv, c) => { if (lv < 100) return 1; const gap = Math.min(c, TOP + 3) - lv; return gap <= 0 ? levelExpMult(lv) : gap >= 5 ? 1 : levelExpMult(lv) ** ((1 - gap / 5) ** 2); };
  assert.equal(Math.max(...Object.keys(WAS.monsters).filter((id) => MONSTERS[id] && !MONSTERS[id].boss && !/^(tm|nushi)_/.test(id)).map((id) => MONSTERS[id].lv || 0)), TOP);
  assert.equal(STORY_MARGIN, 3); assert.equal(CATCH_FADE, 5); assert.ok(storyTopLv() >= TOP);
  const pairs = new Map(); // 追いつきの レベル（前 → 今）
  for (const id of Object.keys(WAS.monsters)) { const lv = MONSTERS[id].lv; if (lv > 0) pairs.set(`${/^(tm|nushi)_/.test(id) ? Math.min(lv, TOP) : lv + 3}|${enemyCatchLv({ species: id, lv })}`, id); }
  for (let lv = 1; lv <= 200; lv++) pairs.set(`${Math.min(lv, TOP)}|${enemyCatchLv({ species: 'slime', lv: lv + 0.5 })}`, `レベルを 変えた 魔物 ${lv}`); // ひみつのダンジョン・宝の洞窟・強敵
  assert.ok(pairs.size > 100, `${pairs.size}`);
  for (const [p, id] of pairs) { const [a, b] = p.split('|').map(Number); for (let lv = 1; lv <= 200; lv++) assert.ok(catchUpMult(lv, b) >= old(lv, a) - 1e-12, `Lv${lv} × ${id}: ${old(lv, a)} → ${catchUpMult(lv, b)}`); }
});
