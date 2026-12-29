// 第6部 第1章 第4幕の 旗を 閉じて いる 間、物語の 分が どこにも 出ない（C18D_SHUT=1 node --import ./test/c18d-open-hook.mjs test/c18d-shut.mjs。test/c18d-story.test.js から）
import assert from 'node:assert/strict';
import { PART6_C18D_OPEN, C18D, C18D_MAP, C18D_ACT_TITLE } from '../public/js/shared/maps/c18d-flags.js';
import { C18D_MARK as K } from '../public/js/shared/maps/c18d-names.js';
import { C18C } from '../public/js/shared/maps/c18c-flags.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { objective18c } from '../public/js/shared/data/c18c-objective.js';
import { CALLS18D, LATER18D, SEES18D } from '../public/js/shared/data/c18d-sees.js';
import { knownActs } from '../public/js/shared/screen-maps.js';
assert.equal(PART6_C18D_OPEN, false);
for (const id of Object.values(C18D_MAP)) assert.ok(!MAPS[id], id);
const re = /c18d|gshelfa|@tomosu|@\w+18d/; for (const m of Object.values(MAPS)) for (const k of ['npcs', 'triggers', 'actions', 'scenery', 'chests', 'exits', 'warps', 'portals']) for (const e of Array.isArray(m[k]) ? m[k] : []) assert.ok(!re.test(JSON.stringify(e)), `${m.id} ${k} ${JSON.stringify(e).slice(0, 160)}`);
const X = { flag: () => true, c: { flags: {}, name: 'ソラ', items: [], quests: {}, keyItems: [] }, name: 'ソラ', has: () => true, count: () => 1, quest: () => null, partyChars: () => [] };
const mine = Object.keys(SCRIPTS).filter((k) => /^c18d_/.test(k)); assert.ok(mine.length > 50); assert.deepEqual(mine.filter((k) => (typeof SCRIPTS[k] === 'function' ? SCRIPTS[k](X) || [] : SCRIPTS[k]).length), [], '名前だけ あって、中身は 空'); // もし 呼ばれても 何も 起きない（前の 幕と 同じ 形）
for (const o of [CALLS18D, LATER18D, SEES18D]) assert.deepEqual(Object.keys(o), []);
const goal = objective18c((f) => f === C18C.act3), marks = [...Object.values(C18D), ...Object.values(K)].filter((k) => typeof k === 'string'); assert.equal(objective18c((f) => f === C18C.act3 || marks.includes(f)), goal, '目標は 第3幕の 終わりの まま'); assert.ok(!knownActs().c18d);
const { shioriOf } = await import('../public/js/shared/world/shiori.js').then((m) => ({ shioriOf: JSON.stringify(Object.values(m).filter((v) => v && typeof v === 'object')) })); assert.ok(!shioriOf.includes(C18D_ACT_TITLE), 'しおり');
// 前からの 人: 第4幕の 印が 立って いても（立つ 事は 無いが）、一言は 同じ
const run = (id, fl) => { const flags = Object.fromEntries(fl.map((k) => [k, true])); try { return JSON.stringify(SCRIPTS[id]({ flag: (k) => !!flags[k], c: { flags, name: 'ソラ', items: [], quests: {}, keyItems: [] }, p: null, char: null, name: 'ソラ', night: false, here: null, has: () => false, count: () => 0, quest: () => null, partyChars: () => [{ name: 'ソラ', job: 'warrior' }] })); } catch { return 'x'; } };
let n = 0; for (const id of Object.keys(SCRIPTS)) if (/^(c18[abc]_|harbor_master|c8rd_last|c15a_chizu|c3_dragon|c5_)/.test(id) && typeof SCRIPTS[id] === 'function') { const a = run(id, [C18C.act3]); if (a === 'x') continue; assert.equal(run(id, [C18C.act3, ...marks]), a, id); n++; }
console.log(JSON.stringify({ ok: true, shut: n })); process.exit(0);
