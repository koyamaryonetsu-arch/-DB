// 第6部 第2章 第2幕の 旗を 閉じて いる 間（第1幕は 開いて いる）、この 幕の 分が どこにも 出ない（C19B_SHUT=1 node --import ./test/c19b-open-hook.mjs test/c19b-shut.mjs。test/c19b-play.test.js から）
import assert from 'node:assert/strict';
import { PART6_C19B_OPEN, C19B, C19B_ACT_TITLE, C19B_MAP } from '../public/js/shared/maps/c19b-flags.js';
import { PART6_C19A_OPEN, C19A_MAP } from '../public/js/shared/maps/c19a-flags.js';
import { SEA_POS19B } from '../public/js/shared/maps/c19b-rows.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { T } from '../public/js/shared/tiles.js';
import { ruraPlaceTable } from '../public/js/shared/data/rura-places.js';
import { knownActs } from '../public/js/shared/screen-maps.js';
import { NEWS } from '../public/js/shared/data/news.js';
import * as SHIORI from '../public/js/shared/world/shiori.js';
assert.equal(PART6_C19B_OPEN, false); assert.equal(PART6_C19A_OPEN, true); assert.equal(knownActs().c19b, 0);
for (const id of Object.values(C19B_MAP)) { assert.ok(!MAPS[id], id); assert.ok(!ruraPlaceTable()[id], id); }
const sea = MAPS[C19A_MAP.sea]; assert.ok(sea && !sea.lane19); for (const p of [...SEA_POS19B.oto, ...SEA_POS19B.kemuri]) { assert.ok(!sea.warpAt.has(p.y * sea.w + p.x), '舟着きも 無い'); assert.notEqual(sea.tiles[p.y * sea.w + p.x], T.C19A_TDOCK); }
const re = /c19b_|c18x_b19_|@x19b/; for (const m of Object.values(MAPS)) for (const k of ['npcs', 'triggers', 'actions', 'scenery', 'chests', 'exits', 'warps', 'gates']) for (const e of Array.isArray(m[k]) ? m[k] : []) assert.ok(!re.test(JSON.stringify(e)), `${m.id} ${k}`);
assert.ok(!NEWS.some((q) => /c19b/.test(q.id))); assert.ok(!JSON.stringify(Object.values(SHIORI).filter((v) => v && typeof v === 'object')).includes(`"${C19B_ACT_TITLE}"`), 'しおり'); assert.ok(C19B.start);
// 台本は 名前だけ（中身は 空）・前からの 人は この 幕の 印が 立って いても 同じ 一言・目標は 第1幕の 終わりの まま
const { SCRIPTS } = await import('../public/js/shared/data/story.js'), { C19B_MARK } = await import('../public/js/shared/maps/c19b-names.js'), { C19A } = await import('../public/js/shared/maps/c19a-flags.js'), { objective19a } = await import('../public/js/shared/data/c19a-objective.js'), SEES = await import('../public/js/shared/data/c19b-sees.js');
const mk = (fl) => { const flags = Object.fromEntries(fl.map((k) => [k, true])); return { flag: (k) => !!flags[k], c: { flags, name: 'ソラ', items: [], quests: {}, keyItems: [] }, p: null, char: null, name: 'ソラ', night: false, here: null, has: () => false, count: () => 0, quest: () => null, partyChars: () => [{ name: 'ソラ', job: 'warrior' }] }; };
const marks = [...Object.values(C19B), ...Object.values(C19B_MARK)].filter((k) => typeof k === 'string'), mine = Object.keys(SCRIPTS).filter((k) => /^c19b_/.test(k)); assert.ok(mine.length > 50, `${mine.length}`); for (const k of mine) assert.deepEqual(SCRIPTS[k](mk(marks)), [], k);
for (const k of ['CALLS19B', 'SEES19B', 'LATER19B']) assert.deepEqual(Object.keys(SEES[k]), [], k); assert.equal(objective19a((f) => f === C19A.act1 || marks.includes(f)), objective19a((f) => f === C19A.act1));
let n = 0; for (const id of Object.keys(SCRIPTS)) if (/^(c18[abcd]_|c19a_|harbor_master|c17d_|c15a_chizu|c16a_doko)/.test(id) && typeof SCRIPTS[id] === 'function') { const run = (fl) => { try { return JSON.stringify(SCRIPTS[id](mk(fl))); } catch { return 'x'; } }, a = run([C19A.act1]); if (a === 'x') continue; assert.equal(run([C19A.act1, ...marks]), a, id); n++; }
console.log(JSON.stringify({ ok: true, shut: n })); process.exit(0);
