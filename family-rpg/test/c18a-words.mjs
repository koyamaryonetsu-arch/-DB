// 第6部 第1章 第1幕: 字・線・ひとこと・選ぶ 所の 点検（幕を 開けた 形。test/c18a-a.test.js から）
import assert from 'node:assert/strict';
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { backIndex } from '../public/js/shared/choice-back.js';
import { C18A as A, C18A_LINE, C18A_NEED } from '../public/js/shared/maps/c18a-flags.js';
import { C18A_MARK as K, C18A_GIFT, C18A_CHESTS } from '../public/js/shared/maps/c18a-names.js';
import { CH18A_STORY_SCRIPTS, CH18A_OBJECTIVE_TALK, CH18A_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c18a.js';
import { C18A_OBJ } from '../public/js/shared/data/c18a-objective.js';

const len = (l) => [...String(l).replace(/\{n:[^}]*\}/g, '□'.repeat(8)).replace(/\{buddy\}/g, '□'.repeat(4)).replace(/\{name\}/g, '□'.repeat(8))].length;
const NG = /さようなら|さよなら|もう会えない|消えた|死|永遠|わるもの|悪者|カイ|本当は。/, FREE = new Set(['フウラ！　と呼ぶ', 'ハギレ']); // 「やめる 側」が ない 問い
let n = 0; const texts = new Set(), backs = new Set(), op = new Set();
const text = (at, t, max = 28) => { const ls = String(t).split('\n'); assert.ok(ls.length <= 2, `${at} 3行: ${t}`); for (const l of ls) assert.ok(len(l) <= max, `${at} ${len(l)}字: ${l}`); assert.ok(!NG.test(t), `${at} ことば: ${t}`); n++; };
const look = (steps, at) => { for (const st of steps || []) {
  op.add(st[0]); if (st[0] === 'say') { texts.add(`${at}|${st[1] || '―'}|${st[2]}`); text(at, st[2]); }
  if (st[0] === 'voice18') { texts.add(`${at}|声|${st[1]}`); text(at, st[1]); }
  if (st[0] === 'choice' || st[0] === 'choiceFree') { assert.ok(len(st[1]) <= 28, st[1]); for (const o of st[2]) assert.ok(len(o) <= 16, o); assert.equal(st[3].length, st[2].length, `${at} ${st[2]}`); if (st[2].length > 1 && !FREE.has(st[2][0]) && backIndex(st[2]) < 0) backs.add(`${at}: ${st[2].join('／')}`); for (const s of st[3]) look(s, at); }
  if (st[0] === 'if') { look(st[2], at); look(st[3], at); } if (st[0] === 'item') assert.ok(ITEMS[st[1]], st[1]);
} };
// 印の ならび（場面の 前と 後）で ぜんぶの 台本を 読む
const all = [...new Set([...Object.values(A), ...Object.values(K), ...Object.values(C18A_GIFT)])], ORDER = [A.start, K.bird, A.bird, K.pier, A.port, A.wall, K.cloth, A.off, K.flown, A.through, K.voice, K.gust, K.dish, K.room, K.won1, A.wreck, K.sails, A.eater, A.act1];
const states = [...Array.from({ length: ORDER.length + 1 }, (_, i) => ORDER.slice(0, i)), ...all.filter((k) => !ORDER.includes(k)).flatMap((k) => [[...ORDER, k], all.filter((q) => q !== k)]), all];
for (const [id, f] of Object.entries(SCRIPTS)) if (/^c18a_/.test(id)) { let any = false; for (const fl of states) for (const night of [false, true]) for (let k = 0; k < 3; k++) { const c = { flags: Object.fromEntries([C18A_NEED, 'c15_hatch', ...fl].map((q) => [q, true])), name: 'ソラ' }; const l = f({ flag: (q) => !!c.flags[q], c, p: c, char: c, night, here: null }); if (l?.length) any = true; look(l, id); if (f.late) { const q = f.late({ flag: (e) => !!c.flags[e], c, night, here: null }); if (q.length) any = true; look(q, id); } } assert.ok(any, `${id} 何も しない`); }
for (const id of CH18A_STORY_SCRIPTS) assert.ok(STORY_SCRIPTS.has(id) && SCRIPTS[id].split, id);
for (const map of Object.values(MAPS)) for (const e of [...(map.npcs || []), ...(map.triggers || []), ...(map.actions || [])]) if (/^c18a_/.test(e.script)) assert.ok(SCRIPTS[e.script], e.script);
for (const t of Object.values(C18A_OBJ)) { assert.ok(CH18A_OBJECTIVE_TALK[t], t); assert.equal(Object.keys(CH18A_OBJECTIVE_TALK[t]).length, 4, t); for (const q of Object.values(CH18A_OBJECTIVE_TALK[t])) text(t, q); if (t !== C18A_OBJ.act1) assert.ok(CH18A_OBJECTIVE_TARGETS[t], t); }
for (const q of Object.values(C18A_CHESTS)) assert.ok(q.gold || ITEMS[q.item], q.item); assert.equal(C18A_LINE.at(-1), A.act1);
if (process.argv[2] === 'dump') for (const t of texts) console.log(t.replace('\n', '／'));
// 前からの 用事（選ぶ 所・店・場面・まだ もらって いない 品）は、第1幕の ひとことが 付いても のこる
for (const id of ['c15a_orca', 'c15a_chizu', 'c16a_doko', 'c17d_keeper', 'harbor_master', 'captain_port', 'old_sailor', 'port_kid', 'c5_sorane', 'c5_pipi', 'c12b_keeper', 'c17d_x_feather']) for (let i = 0; i <= C18A_LINE.length; i++) for (const night of [false, true]) {
  const at = (now) => SCRIPTS[id]({ flag: (q) => (/^c18/.test(q) ? now && C18A_LINE.slice(0, i).includes(q) : q !== 'c15d_missed'), quest: () => 0, c: { quests: {}, flags: {}, items: [] }, night }) || [], was = at(false), now = at(true), key = (q) => JSON.stringify(q) + (q[1] || '');
  if (now.some((q) => q[0] === 'flag')) continue; // 印の つく 場面は その 場面だけ。つぎに 話せば 前の 用事
  assert.ok(now.length, id); if (was.length > 1) for (const q of was) if (!['say', 'sfx', 'wait'].includes(q[0])) assert.ok(now.some((z) => key(z) === key(q)), `${id} ${i} 用事が 消えた: ${key(q).slice(0, 120)}`);
}
assert.deepEqual([...backs], []);
console.log(JSON.stringify({ ok: true, says: n, kinds: texts.size, op: [...op] }));
