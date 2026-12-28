// 第5部 第3章 第4幕「名前をよぶ」（第159回 物語の 係）: 下じき・字・みんなの 1歩・題の 札・通し（通しは test/c17d-play.mjs を 幕を 開けた 形で べつの node で）
import { test } from 'node:test';
import { shutForm } from './shut-form.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { MAPS } from '../public/js/shared/maps/index.js';
import { SCRIPTS, STORY_STEPS } from '../public/js/shared/data/story.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { PART5_C17D_OPEN, C17D, C17D_LINE, C17D_NEED, C17D_MAP } from '../public/js/shared/maps/c17d-flags.js';
import { C17D_GIFT, C17D_MARK } from '../public/js/shared/maps/c17d-names.js';
import { c17dScripts, CH17D_OBJECTIVE_TALK, CH17D_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c17d.js';
import { C17D_OBJ, objective17d } from '../public/js/shared/data/c17d-objective.js';
import { PART6_C18A_OPEN } from '../public/js/shared/maps/c18a-flags.js';
import { C18A_OBJ } from '../public/js/shared/data/c18a-objective.js'; // 第6部が 開いて いれば、朝の あとの 目標は 第6部への 案内
import { size17 } from '../public/js/client/ui/title17.js';
import { LAND } from '../public/js/shared/land-names.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const FILES = ['shared/maps/c17d-flags', 'shared/maps/c17d-names', 'shared/maps/c17d', 'shared/data/c17d-objective', 'shared/data/story-c17d', 'shared/world/together', 'client/ui/together', 'client/ui/title17'].map((f) => `public/js/${f}.js`);
shutForm(import.meta.url, PART5_C17D_OPEN, '下じき: 幕は 閉じて いる・今の ゲームから 入る 道も 人も 線も ない', () => {
  assert.equal(PART5_C17D_OPEN, false); assert.equal(C17D_NEED, 'c17_act3'); assert.equal(C17D_LINE.at(-1), C17D.morning); assert.equal(new Set([...C17D_LINE, ...Object.values(C17D_GIFT), C17D_MARK.won]).size, C17D_LINE.length + 13);
  const shut = c17dScripts(false); for (const k of Object.keys(shut)) { assert.deepEqual(shut[k]({ flag: () => true, c: {} }), [], k); assert.ok(SCRIPTS[k], k); }
  for (const id of Object.values(C17D_MAP)) assert.ok(!MAPS[id], id); for (const m of Object.values(MAPS)) for (const e of [...m.npcs, ...m.triggers, ...(m.actions || [])]) assert.ok(!String(e.script).startsWith('c17d_'), `${m.id} ${e.script}`);
  assert.ok(!C17D_LINE.some((f) => STORY_STEPS.includes(f)));
});
test('目標・ひとこと・品・名前の 案', () => {
  for (const t of Object.values(C17D_OBJ)) { assert.equal(Object.keys(CH17D_OBJECTIVE_TALK[t]).length, 4, t); if (t !== C17D_OBJ.walk) assert.ok(CH17D_OBJECTIVE_TARGETS[t], t); }
  const on = new Set([C17D_NEED]), has = (f) => on.has(f); assert.equal(objective17d(has), C17D_OBJ.wake); for (const f of C17D_LINE) on.add(f); assert.equal(objective17d(has), PART6_C18A_OPEN ? C18A_OBJ.go : C17D_OBJ.walk);
  const src = readFileSync(new URL('../public/js/shared/data/story-c17d.js', import.meta.url), 'utf8'), gifts = [...src.matchAll(/gift16\(C17D_GIFT\.(\w+), '(c17[a-d]f_\w+)'/g)]; assert.equal(gifts.length, 12); assert.equal(new Set(gifts.map((g) => g[1])).size, 12); for (const g of gifts) assert.ok(ITEMS[g[2]]?.name, g[2]);
  assert.equal(LAND.land.ideas.length, 14); for (const n of LAND.land.ideas) assert.ok([...n].length <= 8, n);
});
test('字の きまり', () => { for (const f of FILES) { assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`); assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f); } });
test('題の 札: 1〜8字の どの 名前も はばに おさまる', () => { for (let n = 1; n <= 8; n++) { const [, vw, vh] = /min\(([\d.]+)vw, ([\d.]+)vh\)/.exec(size17(n)); assert.ok(vw * n <= 90, `${n}字 ${vw * n}vw`); assert.ok(vh <= 17); } });
const run = (args) => { const r = spawnSync(process.execPath, ['--import', './test/c17d-open-hook.mjs', ...args], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 500000 }); assert.equal(r.status, 0, r.stderr.slice(-1500)); return r.stdout; };
test('幕を 開けた 形: せりふの 長さ・ことば・ひとこと・線', () => { assert.match(run(['test/c17d-words.mjs']), /"ok":true/); });
for (const [mode, name] of [['one', '1人で 甲板から 野営地の 朝まで'], ['two', '2人: 案を 出し合う・声・足もとの 相手'], ['three', '3人'], ['wait', '切れた 人・答えない 人を 待ち続けない'], ['cuts', 'どの 印の あとで 切れても 進める'], ['cut', '2人: 場面の とちゅうで 切れる'], ['lose', '負けて もう 一度'], ['goal', '目標の 文は いつも 正しい'], ['after', '物語の あと: 船・みんな・品は 1回']]) test(`通し: ${name}`, () => { assert.match(run(['test/c17d-play.mjs', mode]), /"ok":true/); });
