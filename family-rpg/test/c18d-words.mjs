// 第6部 第1章 第4幕: 字・線・ひとこと・選ぶ 所の 点検（幕を 開けた 形。test/c18d-story.test.js から）
import { putBackScripts } from './c18d-real.mjs'; // いちばん 先に
import assert from 'node:assert/strict';
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { backIndex } from '../public/js/shared/choice-back.js';
import { C18A_LINE } from '../public/js/shared/maps/c18a-flags.js';
import { C18B_LINE } from '../public/js/shared/maps/c18b-flags.js';
import { C18C_LINE } from '../public/js/shared/maps/c18c-flags.js';
import { C18C_MARK } from '../public/js/shared/maps/c18c-names.js';
import { C18D as B, C18D_LINE, C18D_MAP } from '../public/js/shared/maps/c18d-flags.js';
import { C18D_ITEM, C18D_MARK as K, C18D_GIFT, C18D_CHESTS } from '../public/js/shared/maps/c18d-names.js';
import { CH18D_STORY_SCRIPTS, CH18D_OBJECTIVE_TALK, CH18D_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c18d.js';
import { C18D_OBJ } from '../public/js/shared/data/c18d-objective.js';
import { NEXT, INNER } from './c18d-story.mjs';
putBackScripts();

const len = (l) => [...String(l).replace(/\{n:[^}]*\}/g, '□'.repeat(8)).replace(/\{buddy\}/g, '□'.repeat(4)).replace(/\{name\}/g, '□'.repeat(8))].length;
const WAIT = new Set(Object.values(C18D_ITEM).filter((k) => !ITEMS[k])); // 品の 係が まだ 入れて いない 物（入ったら 空に なる）
const NG = /さようなら|さよなら|もう会えない|死|永遠|わるもの|悪者|カイ|本当は。/, FREE = new Set(['いつもの、呼び方で', '真ん中の道へ', '丸窓の道へ', 'ここにいる', 'フウラを呼ぶ', '屋根をぬう']); // 「やめる 側」が ない 問い
let n = 0; const texts = new Set(), backs = new Set(), op = new Set();
const text = (at, t, max = 24) => { const ls = String(t).split('\n'); assert.ok(ls.length <= 3, `${at} 3行より 多い: ${t}`); for (const l of ls) assert.ok(len(l) <= max, `${at} ${len(l)}字: ${l}`); assert.ok(!NG.test(t), `${at} ことば: ${t}`); n++; };
const look = (steps, at) => { for (const st of steps || []) {
  op.add(st[0]); if (st[0] === 'say') { texts.add(`${at}|${st[1] || '―'}|${st[2]}`); text(at, st[2]); }
  if (st[0] === 'voice18') { texts.add(`${at}|声|${st[1]}`); text(at, st[1]); }
  if (st[0] === 'choice' || st[0] === 'choiceFree') { if (st[1]) text(at, st[1]); for (const o of st[2]) assert.ok(len(o) <= 16, o); assert.equal(st[3].length, st[2].length, `${at} ${st[2]}`); if (st[2].length > 1 && !FREE.has(st[2][0]) && backIndex(st[2]) < 0) backs.add(`${at}: ${st[2].join('／')}`); for (const s of st[3]) look(s, at); }
  if (st[0] === 'if') { look(st[2], at); look(st[3], at); } if (st[0] === 'item') assert.ok(ITEMS[st[1]], st[1]);
} };
// 印の ならび（場面の 前と 後）で ぜんぶの 台本を 読む
const all = [...new Set([...Object.values(B), ...Object.values(K), ...Object.values(C18D_GIFT)])], ORDER = NEXT.flatMap(([k]) => [...(INNER[k] || []), k]);
const states = [...Array.from({ length: ORDER.length + 1 }, (_, i) => ORDER.slice(0, i)), ...all.filter((k) => !ORDER.includes(k)).flatMap((k) => [[...ORDER, k], all.filter((q) => q !== k)]), all];
const DONE3 = Object.values(C18C_MARK).filter((q) => typeof q === 'string'), none = [], QUIET = /^c18d_(yobu_\d|lost_\d|home_\d+|snext|x_night|t_towa)$/; // 世界が いる 物（c18d-side.mjs）
for (const [id, f] of Object.entries(SCRIPTS)) if (/^c18d_/.test(id)) { let any = false; for (const fl of states) for (const night of [false, true]) for (let k = 0; k < 3; k++) { const c = { flags: Object.fromEntries([...C18A_LINE, ...C18B_LINE, ...C18C_LINE, ...DONE3, 'c15_hatch', ...fl].map((q) => [q, true])), name: 'ソラ' }; const l = f({ flag: (q) => !!c.flags[q], c, p: c, char: c, night, here: null }); if (l?.length) any = true; look(l, id); } if (!any && !QUIET.test(id)) none.push(id); }
assert.deepEqual(none, [], '何も しない');
for (const id of CH18D_STORY_SCRIPTS) assert.ok(STORY_SCRIPTS.has(id) && SCRIPTS[id].split, id);
for (const map of Object.values(MAPS)) for (const e of [...(map.npcs || []), ...(map.triggers || []), ...(map.actions || [])]) if (/^c18d_/.test(e.script)) assert.ok(SCRIPTS[e.script], e.script);
const used = new Set(Object.values(MAPS).flatMap((m) => [...(m.npcs || []), ...(m.triggers || []), ...(m.actions || [])].map((e) => e.script))); assert.deepEqual(Object.keys(SCRIPTS).filter((id) => /^c18d_/.test(id) && !used.has(id) && !['c18d_hit', 'c18d_shima_event'].includes(id)), [], 'よぶ 所が ない');
for (const m of Object.values(C18D_MAP)) { const l = MAPS[m].npcs.map((n) => n.id); assert.equal(new Set(l).size, l.length, m); }
for (const t of Object.values(C18D_OBJ)) { assert.ok(CH18D_OBJECTIVE_TALK[t], t); assert.equal(Object.keys(CH18D_OBJECTIVE_TALK[t]).length, 4, t); for (const q of Object.values(CH18D_OBJECTIVE_TALK[t])) text(t, q); assert.ok(CH18D_OBJECTIVE_TARGETS[t], t); }
for (const q of Object.values(C18D_CHESTS)) assert.ok(q.gold || ITEMS[q.item] || WAIT.has(q.item), q.item); assert.equal(C18D_LINE.at(-1), B.act4);
if (process.argv[2] === 'dump') for (const t of texts) console.log(t.replace('\n', '／'));
assert.deepEqual([...backs], []);
console.log(JSON.stringify({ ok: true, says: n, kinds: texts.size, op: [...op], itemsNotYet: [...WAIT] }));
