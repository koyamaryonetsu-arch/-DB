// 第5部 第3章 第4幕: 字・線・ひとことの 点検（幕を 開けた 形。c15a-play は 15章の 台本を 入れ直すので、つかわない）
import assert from 'node:assert/strict';
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { C17D, C17D_LINE } from '../public/js/shared/maps/c17d-flags.js';
import { C17D_AFTER, CH17D_STORY_SCRIPTS, CH17D_OBJECTIVE_TALK, CH17D_OBJECTIVE_TARGETS, C17D_TITLE, arrive, deckSteps } from '../public/js/shared/data/story-c17d.js';
import { C17D_OBJ } from '../public/js/shared/data/c17d-objective.js';

const LINE = [...C17D_LINE], run = (f, night = false) => { const c = { flags: Object.fromEntries(f.map((k) => [k, true])), name: 'ソラ' }; return { flag: (k) => !!c.flags[k], c, p: c, night }; };
const len = (l) => [...l.replace(/\{n:[^}]*\}/g, '□'.repeat(8)).replace(/\{buddy\}/g, '□'.repeat(4)).replace(/\{name\}/g, '□'.repeat(8))].length;
const NG = /さようなら|さよなら|もう会えない|消え|死|永遠|わるもの|悪者|カイ|歯車|けむり|煙/;
const m = { charId: 'p1', char: { name: 'ナマエナマエナマ', flags: {} }, x: 15.5, y: 25 }, fake = { owner: m, init: m, everyone: [m], ideas: [] };
let n = 0, texts = [];
const look = async (steps, at) => { for (const st of steps || []) {
  if (st[0] === 'say') { texts.push([at, st[1], st[2]]); const ls = String(st[2]).split('\n'); assert.ok(ls.length <= 2, `${at} 3行: ${st[2]}`); for (const l of ls) assert.ok(len(l) <= 28, `${at} ${len(l)}字: ${l}`); assert.ok(!NG.test(st[2]), `${at} ことば: ${st[2]}`); n++; }
  if (st[0] === 'choice') { assert.ok(len(st[1]) <= 28, st[1]); for (const o of st[2]) assert.ok(len(o) <= 16, o); for (const s of st[3]) await look(s, at); }
  if (st[0] === 'item') assert.ok(ITEMS[st[1]], st[1]);
  if (st[0] === 'call') { const got = []; try { await st[1]({ ...fake, runSteps: async (l) => { got.push(...l); return []; }, step: async () => [] }); } catch { /* 世界が 要る ものは 通しで */ } await look(got, at); }
} };
await look(arrive(), 'arrive'); for (let i = 0; i < LINE.length; i++) await look(deckSteps(run([...'c17_act3'.split(), ...LINE.slice(0, i)]).flag), `${i}`);
const x = run([...LINE, 'c17_act3', 'c15_hatch', 'c15_act1', 'c15_act2']);
for (const [id, f] of Object.entries(SCRIPTS)) if (id.startsWith('c17d_')) for (const fl of [[], ['c17_act3'], LINE]) for (let k = 0; k < 4; k++) await look(typeof f === 'function' ? f(run(fl)) : f, id);
for (const id of Object.keys(C17D_AFTER)) for (const night of [false, true]) { assert.ok(SCRIPTS[id], id); const l = SCRIPTS[id]({ ...x, night }); assert.ok(l.length, id); await look(l.slice(0, 3), id); }
for (const id of CH17D_STORY_SCRIPTS) assert.ok(STORY_SCRIPTS.has(id) && SCRIPTS[id].split, id);
const where = (id) => Object.values(MAPS).filter((m) => (m.npcs || []).some((n) => n.id === id)).map((m) => m.id).join(); for (const [id, m] of [['c17d_neck', 'c15a_beach'], ['c17d_keeper', 'c15a_beach'], ['c17d_ship', 'c16a_valley'], ['c17d_feather', 'c16a_valley'], ['c17d_nobose', 'c16a_cave_2'], ['c17d_tags', 'c17a_iron'], ['c17d_tsuma', 'c15a_beach']]) assert.equal(where(id), m, id);
for (const map of Object.values(MAPS)) for (const e of [...(map.npcs || []), ...(map.triggers || []), ...(map.actions || [])]) if (String(e.script).startsWith('c17d_')) assert.ok(SCRIPTS[e.script], e.script);
for (const t of Object.values(C17D_OBJ)) { assert.ok(CH17D_OBJECTIVE_TALK[t], t); for (const q of Object.values(CH17D_OBJECTIVE_TALK[t])) assert.ok(len(q) <= 28, q); if (t !== C17D_OBJ.walk) assert.ok(CH17D_OBJECTIVE_TARGETS[t], t); }
assert.ok(C17D_TITLE.act.includes('名前をよぶ')); assert.ok(C17D.morning === LINE.at(-1));
if (process.argv[2] === 'dump') for (const [a, w, t] of texts) console.log(a, w || '―', t.replace('\n', '／'));
console.log(JSON.stringify({ ok: true, says: n }));
