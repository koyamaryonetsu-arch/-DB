// 第6部 第2章 第2幕: 字・線・ひとこと・選ぶ 所の 点検（幕を 開けた 形。test/c19b-story.test.js から）
import assert from 'node:assert/strict';
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { backIndex } from '../public/js/shared/choice-back.js';
import { C18A_LINE } from '../public/js/shared/maps/c18a-flags.js';
import { C18B_LINE } from '../public/js/shared/maps/c18b-flags.js';
import { C18C_LINE } from '../public/js/shared/maps/c18c-flags.js';
import { C18C_MARK } from '../public/js/shared/maps/c18c-names.js';
import { C19B as B, C19B_MAP } from '../public/js/shared/maps/c19b-flags.js';
import { C19B_MARK as K, C19B_GIFT, C19B_CHESTS } from '../public/js/shared/maps/c19b-names.js';
import { CH19B_STORY_SCRIPTS, CH19B_OBJECTIVE_TALK, CH19B_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c19b.js';
import { C19B_OBJ } from '../public/js/shared/data/c19b-objective.js';
import { UPTO, order } from './c19b-story.mjs';
import { NEXT, INNER } from './c18d-story.mjs';

order('oto');
const len = (l) => [...String(l).replace(/\{n:[^}]*\}/g, '□'.repeat(8)).replace(/\{buddy\}/g, '□'.repeat(4)).replace(/\{name\}/g, '□'.repeat(8)).replace(/\{t8\}/g, '《きのう》').replace(/\{t\d\}/g, '〔一〕')].length;
const WAIT = new Set(); // 品の 係が まだ 入れて いない 物
const NG = /さようなら|さよなら|もう会えない|死|永遠|わるもの|悪者|カイ|本当は。/, FREE = new Set(['皿を、ふく', '前かけを、洗う', '豆を、選り分ける', '抜く', '一番先に、', '並べる', 'いつもの、呼び方で', '真ん中の道へ', '丸窓の道へ', 'ここにいる', 'フウラを呼ぶ', '屋根をぬう']); // 「やめる 側」が ない 問い
let n = 0; const texts = new Set(), backs = new Set(), op = new Set();
const text = (at, t, max = 24) => { const ls = String(t).split('\n'); assert.ok(ls.length <= 3, `${at} 3行より 多い: ${t}`); for (const l of ls) assert.ok(len(l) <= max, `${at} ${len(l)}字: ${l}`); assert.ok(!NG.test(t), `${at} ことば: ${t}`); n++; };
const look = (steps, at) => { for (const [i, st] of (steps || []).entries()) {
  if (st[0] === 'guestHide') assert.deepEqual(steps[i + 1], st[1] ? ['followSeats', []] : ['followSeats'], `${at} 場面の 間は、ついて 来る 仲間も かくす`);
  op.add(st[0]); if (st[0] === 'say') { texts.add(`${at}|${st[1] || '―'}|${st[2]}`); text(at, st[2]); }
  if (st[0] === 'voice18') { texts.add(`${at}|声|${st[1]}`); text(at, st[1]); assert.ok(!st[2]?.at || /^……[^…]/.test(st[1]), `${at} 言葉の 終わりの 点: ${st[1]}`); }
  if (st[0] === 'choice' || st[0] === 'choiceFree') { if (st[1]) text(at, st[1]); for (const o of st[2]) assert.ok(len(o) <= 16, o); assert.equal(st[3].length, st[2].length, `${at} ${st[2]}`); if (st[2].length > 1 && !FREE.has(st[2][0]) && st[2][1] !== 'もう少し、いる' && backIndex(st[2]) < 0) backs.add(`${at}: ${st[2].join('／')}`); for (const s of st[3]) look(s, at); }
  if (st[0] === 'if') { look(st[2], at); look(st[3], at); } if (st[0] === 'item') assert.ok(ITEMS[st[1]], st[1]);
} };
// 印の ならび（場面の 前と 後）で ぜんぶの 台本を 読む
const all = [...new Set([...Object.values(B), ...Object.values(K), ...Object.values(C19B_GIFT)])], ORDER = NEXT.flatMap(([k]) => [...(INNER[k] || []), k]);
const states = [...Array.from({ length: ORDER.length + 1 }, (_, i) => ORDER.slice(0, i)), ...all.filter((k) => !ORDER.includes(k)).flatMap((k) => [[...ORDER, k], all.filter((q) => q !== k)]), all];
const DONE3 = Object.values(C18C_MARK).filter((q) => typeof q === 'string'), none = [], QUIET = /^c19b_x_night$/; // 世界が いる 物（c19b-side.mjs）
for (const [id, f] of Object.entries(SCRIPTS)) if (/^c19b_/.test(id)) { let any = false; for (const fl of states) for (const night of [false, true]) for (let k = 0; k < 3; k++) { const c = { flags: Object.fromEntries([...UPTO(null), 'c15_hatch', ...fl].map((q) => [q, true])), name: 'ソラ' }; const l = f({ flag: (q) => !!c.flags[q], c, p: c, char: c, night, here: null }); if (l?.length) any = true; look(l, id); } if (!any && !QUIET.test(id)) none.push(id); }
assert.deepEqual(none, [], '何も しない');
for (const id of CH19B_STORY_SCRIPTS) assert.ok(STORY_SCRIPTS.has(id) && SCRIPTS[id].split, id);
for (const map of Object.values(MAPS)) for (const e of [...(map.npcs || []), ...(map.triggers || []), ...(map.actions || [])]) if (/^c19b_/.test(e.script)) assert.ok(SCRIPTS[e.script], e.script);
const used = new Set(Object.values(MAPS).flatMap((m) => [...(m.npcs || []), ...(m.triggers || []), ...(m.actions || [])].map((e) => e.script))); assert.deepEqual(Object.keys(SCRIPTS).filter((id) => /^c19b_/.test(id) && !used.has(id) && ![].includes(id)), [], 'よぶ 所が ない');
for (const m of Object.values(C19B_MAP)) { const l = MAPS[m].npcs.map((n) => n.id); assert.equal(new Set(l).size, l.length, m); }
for (const t of Object.values(C19B_OBJ)) { assert.ok(CH19B_OBJECTIVE_TALK[t], t); assert.equal(Object.keys(CH19B_OBJECTIVE_TALK[t]).length, 4, t); for (const q of Object.values(CH19B_OBJECTIVE_TALK[t])) { text(t, q); assert.ok(q.length > 8, `${t}: ${q}（短すぎる。test/fieldmenu.test.js と おなじ）`); } assert.ok(CH19B_OBJECTIVE_TARGETS[t], t); }
for (const q of Object.values(C19B_CHESTS)) assert.ok(q.gold || ITEMS[q.item] || WAIT.has(q.item), q.item);
if (process.argv[2] === 'dump') for (const t of texts) console.log(t.replace('\n', '／'));
assert.deepEqual([...backs], []);
console.log(JSON.stringify({ ok: true, says: n, kinds: texts.size, op: [...op], itemsNotYet: [...WAIT] }));
