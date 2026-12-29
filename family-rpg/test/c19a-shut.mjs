// 第6部 第2章 第1幕の 旗を 閉じて いる 間、物語の 分が どこにも 出ない（C19A_SHUT=1 node --import ./test/c19a-open-hook.mjs test/c19a-shut.mjs。test/c19a-story.test.js から）
import assert from 'node:assert/strict';
import { PART6_C19A_OPEN, C19A, C19A_MAP, C19A_ACT_TITLE, C19_CHAPTER_TITLE } from '../public/js/shared/maps/c19a-flags.js';
import { C19A_MARK as K } from '../public/js/shared/maps/c19a-names.js';
import { C18D } from '../public/js/shared/maps/c18d-flags.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { objective18d } from '../public/js/shared/data/c18d-objective.js';
import { NEWS } from '../public/js/shared/data/news.js';
import { ruraPlaceTable } from '../public/js/shared/data/rura-places.js';
import { CALLS19A, LATER19A, SEES19A } from '../public/js/shared/data/c19a-sees.js';
import { chapterShut } from '../public/js/shared/screen-maps.js';
assert.equal(PART6_C19A_OPEN, false);
for (const id of Object.values(C19A_MAP)) { assert.ok(!MAPS[id], id); assert.ok(chapterShut(id)); assert.ok(!ruraPlaceTable()[id]); } assert.ok(!NEWS.some((q) => /c19a/.test(q.id)));
const re = /c19|@\w+19/; for (const m of Object.values(MAPS)) for (const k of ['npcs', 'triggers', 'actions', 'scenery', 'chests', 'exits', 'warps', 'portals']) for (const e of Array.isArray(m[k]) ? m[k] : []) assert.ok(!re.test(JSON.stringify(e)), `${m.id} ${k} ${JSON.stringify(e).slice(0, 160)}`);
const X = { flag: () => true, c: { flags: {}, name: 'ソラ', items: [], quests: {}, keyItems: [] }, name: 'ソラ', has: () => true, count: () => 1, quest: () => null, partyChars: () => [] };
const mine = Object.keys(SCRIPTS).filter((k) => /^c19a_/.test(k)); assert.ok(mine.length > 50); assert.deepEqual(mine.filter((k) => (typeof SCRIPTS[k] === 'function' ? SCRIPTS[k](X) || [] : SCRIPTS[k]).length), [], '名前だけ あって、中身は 空'); // もし 呼ばれても 何も 起きない（前の 幕と 同じ 形）
for (const o of [CALLS19A, LATER19A, SEES19A]) assert.deepEqual(Object.keys(o), []);
const goal = objective18d((f) => f === C18D.act4), marks = [...Object.values(C19A), ...Object.values(K)].filter((k) => typeof k === 'string'); assert.equal(objective18d((f) => f === C18D.act4 || marks.includes(f)), goal, '目標は 第1章の 終わりの まま');
const { shioriOf } = await import('../public/js/shared/world/shiori.js').then((m) => ({ shioriOf: JSON.stringify(Object.values(m).filter((v) => v && typeof v === 'object')) })); for (const t of [C19A_ACT_TITLE, C19_CHAPTER_TITLE]) assert.ok(!shioriOf.includes(`"${t}"`), 'しおり');
// 前からの 人: この 幕の 印が 立って いても（立つ 事は 無いが）、一言は 同じ
const run = (id, fl) => { const flags = Object.fromEntries(fl.map((k) => [k, true])); try { return JSON.stringify(SCRIPTS[id]({ flag: (k) => !!flags[k], c: { flags, name: 'ソラ', items: [], quests: {}, keyItems: [] }, p: null, char: null, name: 'ソラ', night: false, here: null, has: () => false, count: () => 0, quest: () => null, partyChars: () => [{ name: 'ソラ', job: 'warrior' }] })); } catch { return 'x'; } };
let n = 0; for (const id of Object.keys(SCRIPTS)) if (/^(c18[abcd]_|harbor_master|c4_nadim|fq_|c17d_|c15a_chizu|c16a_doko)/.test(id) && typeof SCRIPTS[id] === 'function') { const a = run(id, [C18D.act4]); if (a === 'x') continue; assert.equal(run(id, [C18D.act4, ...marks]), a, id); n++; }
console.log(JSON.stringify({ ok: true, shut: n })); process.exit(0);
