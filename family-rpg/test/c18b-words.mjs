// 第6部 第1章 第2幕: 字・線・ひとこと・選ぶ 所の 点検（幕を 開けた 形。test/c18b-story.test.js から）
import assert from 'node:assert/strict';
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { backIndex } from '../public/js/shared/choice-back.js';
import { C18A_LINE } from '../public/js/shared/maps/c18a-flags.js';
import { C18B as B, C18B_LINE, C18B_MAP } from '../public/js/shared/maps/c18b-flags.js';
import { C18B_MARK as K, C18B_GIFT, C18B_CHESTS } from '../public/js/shared/maps/c18b-names.js';
import { CH18B_STORY_SCRIPTS, CH18B_OBJECTIVE_TALK, CH18B_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c18b.js';
import { C18B_OBJ } from '../public/js/shared/data/c18b-objective.js';
import { TALK18B } from '../public/js/shared/data/story-c18b-side.js';

const len = (l) => [...String(l).replace(/\{n:[^}]*\}/g, '□'.repeat(8)).replace(/\{buddy\}/g, '□'.repeat(4)).replace(/\{name\}/g, '□'.repeat(8))].length;
const NG = /さようなら|さよなら|もう会えない|消えた|死|永遠|わるもの|悪者|カイ|本当は。/, FREE = new Set(['広い', '話す', '読んでいない']); // 「やめる 側」が ない 問い
let n = 0; const texts = new Set(), backs = new Set(), op = new Set();
const text = (at, t, max = 24) => { const ls = String(t).split('\n'); assert.ok(ls.length <= 3, `${at} 3行より 多い: ${t}`); for (const l of ls) assert.ok(len(l) <= max, `${at} ${len(l)}字: ${l}`); assert.ok(!NG.test(t), `${at} ことば: ${t}`); n++; };
const look = (steps, at) => { for (const st of steps || []) {
  op.add(st[0]); if (st[0] === 'say') { texts.add(`${at}|${st[1] || '―'}|${st[2]}`); text(at, st[2]); }
  if (st[0] === 'voice18') { texts.add(`${at}|声|${st[1]}`); text(at, st[1]); }
  if (st[0] === 'choice' || st[0] === 'choiceFree') { if (st[1]) text(at, st[1]); for (const o of st[2]) assert.ok(len(o) <= 16, o); assert.equal(st[3].length, st[2].length, `${at} ${st[2]}`); if (st[2].length > 1 && !FREE.has(st[2][0]) && backIndex(st[2]) < 0) backs.add(`${at}: ${st[2].join('／')}`); for (const s of st[3]) look(s, at); }
  if (st[0] === 'if') { look(st[2], at); look(st[3], at); } if (st[0] === 'item') assert.ok(ITEMS[st[1]], st[1]);
} };
// 印の ならび（場面の 前と 後）で ぜんぶの 台本を 読む
const all = [...new Set([...Object.values(B), ...Object.values(K), ...Object.values(C18B_GIFT)])], ORDER = [B.start, K.ship, K.basket, K.drop, K.wash, K.won1, B.rope, K.met, B.kuga, K.dusk, K.sent, B.call, K.flown, K.window, B.kite, K.moon, K.norun, K.won2, B.eater, K.book, K.shelf, B.act2];
const states = [...Array.from({ length: ORDER.length + 1 }, (_, i) => ORDER.slice(0, i)), ...all.filter((k) => !ORDER.includes(k)).flatMap((k) => [[...ORDER, k], all.filter((q) => q !== k)]), all];
const QUIET = new Set(['c18b_x_night', 'c18b_yama_kuga']); // 世界が いる 物（c18b-story.mjs の night・c18b-play-run.mjs の yama）
for (const [id, f] of Object.entries(SCRIPTS)) if (/^c18b_/.test(id)) { let any = false; for (const fl of states) for (const night of [false, true]) for (let k = 0; k < 3; k++) { const c = { flags: Object.fromEntries([...C18A_LINE, 'c15_hatch', ...fl].map((q) => [q, true])), name: 'ソラ' }; const l = f({ flag: (q) => !!c.flags[q], c, p: c, char: c, night, here: null }); if (l?.length) any = true; look(l, id); } assert.ok(any || QUIET.has(id), `${id} 何も しない`); }
for (const id of CH18B_STORY_SCRIPTS) assert.ok(STORY_SCRIPTS.has(id) && SCRIPTS[id].split, id);
for (const map of Object.values(MAPS)) for (const e of [...(map.npcs || []), ...(map.triggers || []), ...(map.actions || [])]) if (/^c18b_/.test(e.script)) assert.ok(SCRIPTS[e.script], e.script);
const used = new Set(Object.values(MAPS).flatMap((m) => [...(m.npcs || []), ...(m.triggers || []), ...(m.actions || [])].map((e) => e.script))); for (const id of Object.keys(SCRIPTS)) if (/^c18b_/.test(id)) assert.ok(used.has(id), `${id} を よぶ 所が ない`);
for (const m of Object.values(C18B_MAP)) { const l = MAPS[m].npcs.map((n) => n.id); assert.equal(new Set(l).size, l.length, m); }
for (const t of Object.values(C18B_OBJ)) { assert.ok(CH18B_OBJECTIVE_TALK[t], t); assert.equal(Object.keys(CH18B_OBJECTIVE_TALK[t]).length, 4, t); for (const q of Object.values(CH18B_OBJECTIVE_TALK[t])) text(t, q); assert.ok(CH18B_OBJECTIVE_TARGETS[t], t); }
for (const q of Object.values(C18B_CHESTS)) assert.ok(q.gold || ITEMS[q.item], q.item); assert.equal(C18B_LINE.at(-1), B.act2);
// 前からの 用事（選ぶ 所・店・場面・まだ もらって いない 品）は、第2幕の ひとことが 付いても のこる（c18a-words.mjs と 同じ。浜の 七つ目の ドアは 別の 所へ つながる）
let kept = 0;
for (const id of Object.keys(TALK18B)) if (id !== 'c18a_x_door7') { assert.ok(SCRIPTS[id], id); for (const gifts of [false, true]) for (const fl of states.slice(0, ORDER.length + 1)) for (const night of [false, true]) {
  const at = (now) => SCRIPTS[id]({ flag: (q) => (/^c18b/.test(q) ? now && fl.includes(q) : q !== 'c15d_missed'), quest: () => 0, c: { quests: {}, flags: gifts ? { c18a_g_coat: true } : {}, items: [] }, night }) || [], was = at(false), now = at(true), key = (q) => JSON.stringify(q) + (q[1] || '');
  if (now.some((q) => q[0] === 'flag')) continue;
  if (was.length > 1) for (const q of was) if (!['say', 'sfx', 'wait'].includes(q[0])) { assert.ok(now.some((z) => key(z) === key(q)), `${id} 用事が 消えた: ${key(q).slice(0, 160)}`); kept++; }
} }
assert.ok(kept > 0);
if (process.argv[2] === 'dump') for (const t of texts) console.log(t.replace('\n', '／'));
assert.deepEqual([...backs], []);
console.log(JSON.stringify({ ok: true, says: n, kinds: texts.size, op: [...op] }));
