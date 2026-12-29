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
console.log(JSON.stringify({ ok: true })); process.exit(0);
