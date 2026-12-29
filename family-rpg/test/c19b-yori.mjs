// 第6部 第2章 第2幕の より道（node --import ./test/c19b-open-hook.mjs test/c19b-yori.mjs te|yado|naru|cut。test/c19b-story.test.js から）※ ネタバレ注意
import assert from 'node:assert/strict';
import { UPTO, YES, order } from './c19b-story.mjs';
import { clean, steps, saw, stands, talk, print, back, cut } from './c18d-story.mjs';
import { bare, cast } from './c18c-story.mjs';
import { person } from './c18a-play.mjs';
import { fixedWorld, place } from './c9a-play.js';
import { step, quiet, joinParty, answers } from './qb-helpers.js';
import { MAPS, condOk, isBlocked } from '../public/js/shared/maps/index.js';
import { C18C_MAP as W3 } from '../public/js/shared/maps/c18c-flags.js';
import { C19A_MAP as W1 } from '../public/js/shared/maps/c19a-flags.js';
import { C19B as C, C19B_MAP as W, C19B_BATTLE } from '../public/js/shared/maps/c19b-flags.js';
import { C19B_MARK as K, C19B_GIFT as G, C19B_ITEM as I } from '../public/js/shared/maps/c19b-names.js';
import { C19B_POS as P } from '../public/js/shared/maps/c19b-rows.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { isNightFor } from '../public/js/shared/world/clock.js';
import { guest19 } from '../public/js/shared/c19b-rules.js';

order('oto'); const mode = process.argv[2] || 'te', count = (b, i) => (b.s.char.items || []).filter((q) => (q.id ?? q) === i).reduce((n, q) => n + (q.n ?? q.qty ?? q.count ?? 1), 0);
const crowd = async (n, flags, seed) => { const w = fixedWorld(seed), l = []; for (let i = 0; i < n; i++) { const b = await person(w, ['ソラ', 'ママ', 'パパ'][i], i ? [] : flags); if (i) await joinParty(w, l[0], b); l.push(b); } return [w, l]; };
const pick = (b, m) => answers(b, [...Object.entries(m).map(([k, v]) => [k, v]), ...YES()]);
const okAll = (l, at, n) => { for (const [i, b] of l.entries()) { assert.ok(!b.s.busy, `${at} ${b.name} 動けない`); assert.ok(stands(b), `${at} ${b.name} かべの 中 ${b.s.map} ${b.s.x},${b.s.y}`); clean(b, `${at} ${b.name}`, n[i]); cast(b, `${at} ${b.name}`, n[i]); bare(b, `${at} ${b.name}`, n[i]); } assert.ok(!l[0].world.runs.size, at); };
const say = async (l, map, id, at = id) => { const n = l.map((b) => b.msgs.length); await talk(l, map, id); okAll(l, at, n); return n[0]; };
const te = (order8) => (last) => { const o = last[2]; return o.length === 9 ? order8.shift() ?? 8 : 0; }; // 八つの 形から（番目）

if (mode === 'te') {
  const out = {};
  for (const [name, upto, oto] of [['前', K.o4, false], ['後', C.act2, true]]) for (const n of [1, 2]) {
    const [w, l] = await crowd(n, UPTO(upto), 19800 + n + (oto ? 10 : 0)), [a, b] = l, c = a.s.char, id = (k) => `c19b_${k}${oto ? '_a' : ''}`; assert.ok(!c.flags[K.t0]);
    pick(a, { '手を、よく見る': 1 }); await say(l, W.o2, id('hada')); assert.ok(!c.flags[K.t0], 'やめておける'); let k = await say(l, W.o1, id('shio')); assert.ok(!saw(a, 'ぬるい', k), 'まだ 始まらない');
    pick(a, {}); k = await say(l, W.o2, id('hada')); assert.ok(c.flags[K.t0] && steps(a, k).some((q) => q[0] === 'te19')); if (b) assert.ok(typeof b.s.char.te19 === 'string', '家族も 覚え書きを 持つ');
    // まちがい → もう一度（だれも とがめない）・やめる
    pick(a, { '手': te([0, 6, 8]) }); answers(a, [['', te([0, 6, 8])]]); k = await say(l, W.o1, id('shio')); assert.ok(!c.flags[K.t1]); assert.equal(steps(a, k).filter((q) => q[0] === 'choice').length, 3, '2回 まちがえて、やめた');
    const ch = steps(a, k).find((q) => q[0] === 'choice'); assert.equal(ch[2].length, 9); assert.deepEqual(ch[2].slice(0, 8).map((o) => o.te), [1, 2, 3, 4, 5, 6, 7, 8]); assert.match(ch[2][0].label, /^〔/);
    a.send({ t: 'c19', k: 'te', v: '12345678' }); await step(w, l, 2); assert.equal(c.te19, '12345678'); answers(a, [['', te([2])]]); k = await say(l, W.o1, id('shio')); assert.ok(c.flags[K.t1] && !c.flags[K.t2]); assert.ok(saw(a, '《水》が、ぬるいね', k)); assert.ok(!saw(a, 'はだしの子が、こっち', k)); if (b) assert.ok(steps(b, 0).some((q) => q[0] === 'say' && /〔一〕が、ぬるいね/.test(q[2])), '家族は 自分の 当て読み');
    k = await say(l, W.o2, id('hada')); assert.ok(!c.flags[K.t3], 'かごの 人が まだ'); answers(a, [['', te([1])]]); k = await say(l, W.o1, id('kago')); assert.ok(c.flags[K.t2] && saw(a, 'はだしの子が、こっち', k)); assert.ok(saw(a, oto ? 'もどって来た' : '足りない', k));
    answers(a, [['', te([0, 5])]]); k = await say(l, W.o2, id('hada')); assert.ok(c.flags[K.t3] && c.flags[K.tend]); assert.ok(saw(a, 'わたしは、《石》です', k) && saw(a, oto ? '今日は、口でも' : '母さんが、入れた', k)); for (const q of l) assert.ok(q.s.char.flags[G.mimi], q.name);
    k = await say(l, W.o2, id('hada')); assert.ok(saw(a, oto ? 'おはよう、石。' : 'おはよう、《石》。', k)); assert.equal(count(a, I.mimi), 1); assert.ok(!saw(a, '手に入れた', k));
    // 後から 来た 人は 自分で 話せば もらえる
    const z = await person(w, 'レン'); await joinParty(w, a, z); z.s.char.flags = { ...z.s.char.flags, [C.start]: true }; await place(z, W.o2, P[W.o2].hadashi.x, P[W.o2].hadashi.y + 1); const n0 = z.msgs.length; runScript(w, z.s, 'c19b_t_hadashi'); await quiet(w, [...l, z]); assert.ok(z.s.char.flags[G.mimi], '後から'); clean(z, '後から', n0); assert.equal(count(z, I.mimi), 1);
    out[name + n] = 1;
  }
  print(out);
}
if (mode === 'yado') {
  const KS = [K.y1, K.y2, K.y3, K.y4], TXT = [['終わっちまった', 'ここに、来ますね', '煮てませんね', '明日の分だ'], ['煮しめたね', '腹から！', 'わんより、早い', '一人用だよ'], ['これは、負ける', 'そこは……', '……うちの', '帰る。']], Q = ['皿を、ふく', '前かけを、洗う', '豆を、選り分ける'], out = [];
  for (let v = 0; v < 4; v++) { const [w, l] = await crowd(v % 2 ? 1 : 2, UPTO(C.act2), 19820 + v), a = l[0], c = a.s.char; pick(a, { '今夜、泊まる': 1 }); let k = await say(l, W.k2, 'c19b_touji_a'); assert.ok(!c.flags[K.y0]); assert.ok(saw(a, 'ふつうは、寝る', k));
    pick(a, Object.fromEntries(Q.map((q) => [q, v]))); for (const [i, y] of KS.entries()) { c.hp = 1; k = await say(l, W.k2, 'c19b_touji_a', `${i + 1}晩目 ${v}`); assert.ok(c.flags[y] && !c.flags[KS[i + 1]], y); if (i < 3) assert.ok(saw(a, TXT[i][v], k), `${i} ${v}`); else assert.ok(saw(a, 'こういう物です', k)); assert.ok(c.hp > 1, '元気に なる'); assert.ok(!isNightFor(w, a.s), '朝'); for (const q of l) assert.equal(q.s.map, W.k2); if (v === 0) out.push(Math.round(steps(a, k).filter((q) => q[0] === 'wait').reduce((s, q) => s + q[1], 0) / 1000)); }
    assert.ok(c.flags[K.yend]); for (const q of l) assert.ok(q.s.char.flags[G.maekake]); k = await say(l, W.k2, 'c19b_touji_a'); assert.ok(!steps(a, k).some((q) => q[0] === 'choice' && q[2].includes('今夜、泊まる'))); assert.equal(count(a, I.maekake), 1);
    // 夜の 宿: 日替わりで 1人か 2人。元の 所には いない。どの 日も 立てる・話せる
    if (v) continue; for (let i = 0; i < 60000 && !isNightFor(w, a.s); i++) await step(w, l); const seen = new Set(), real = w.now; const HOME = { mohei: [W3.inhall, 'c18c_mohei_n'], arai: [W3.town, 'c18c_arai_n'], hakobe: [W1.t2, 'c19a_hakobe_a'], toyo: [W1.a1, 'c19a_toyo_a'] };
    for (let d = 0; d < 3; d++) { const t0 = real.call(w); w.now = () => real.call(w) + d * 86400000; const has = w.hasFlagFn(a.s); if (!has('@night')) { w.now = real; assert.fail('日を ずらしても 夜'); } let n = 0; for (const [id, [m, home]] of Object.entries(HOME)) { const here = condOk(MAPS[W.k2].npcById[`c19b_yoru_${id}`].show, has), there = MAPS[m].npcById[home]; assert.ok(there, `${m} ${home}`); assert.ok(!(here && condOk(there.show, has)), `${id} が 2人`); if (!here) continue; n++; seen.add(id); k = await say(l, W.k2, `c19b_yoru_${id}`); assert.ok(steps(a, k).some((q) => q[0] === 'say')); } assert.ok(n >= 1 && n <= 2, `${d} ${n}`); w.now = real; void t0; }
    assert.equal(seen.size, 4); }
  const has = (l) => (k) => l.includes(k); assert.equal(guest19('@yoru19:hakobe', has(['@night', K.y3, 'c19a_f_0']), 0), false, '頼まれ事の 途中'); assert.equal(guest19('@yoru19:hakobe', has(['@night', K.y3]), 0), true); assert.equal(guest19('@yoru19:hakobe', has([K.y3]), 0), false, '昼');
  print({ 秒: out });
}
if (mode === 'naru') {
  const [w, l] = await crowd(2, UPTO(C.oto), 19840), [a, b] = l, c = a.s.char, NW = P[W.o3].naru, go = async (o) => { const n = l.map((q) => q.msgs.length); await talk(l, W.o3, 'c19b_naru', o); okAll(l, 'naru', n); return n[0]; };
  assert.ok(!isBlocked(MAPS[W.o3], NW.x, NW.y + 1, w.hasFlagFn(a.s))); assert.ok(condOk(MAPS[W.o3].npcById.c19b_naru.show, w.hasFlagFn(a.s)));
  pick(a, { 'いどむ': 1 }); let k = await go(); assert.ok(saw(a, '帰る所が', k)); k = await go(); assert.ok(!saw(a, '帰る所が', k), '2回目は 短い'); const fought = []; pick(a, { 'いどむ': 0 });
  k = await go({ fought, lose: () => true }); assert.ok(!c.flags[K.zwon], '負けた'); assert.equal(fought.length >= 1, true);
  k = await go({ fought }); assert.ok(c.flags[K.zwon] && saw(a, '鳴ってて', k)); for (const q of l) assert.ok(q.s.char.flags[G.gaitou], q.name); k = await go({ fought }); assert.ok(!saw(a, '鳴ってて', k)); assert.equal(count(a, I.gaitou), 1); assert.ok(fought.every((q) => q === C19B_BATTLE.naru || q?.id === C19B_BATTLE.naru), JSON.stringify(fought)); print({ naru: fought.length });
}
if (mode === 'cut') {
  // 場面の とちゅうで 切れる（リーダー・家族）: だれも 止まらない・もどって 話せば、また できる・ほうびは 1つ
  const JOBS = [[W.o2, 'c19b_hada_a', [K.t0, K.t1, K.t2], K.tend, G.mimi, I.mimi, 5], [W.o1, 'c19b_shio_a', [K.t0], K.t1, null, null, 2], [W.o1, 'c19b_kago_a', [K.t0], K.t2, null, null, 1], ...[K.y1, K.y2, K.y3, K.y4].map((y, i, q) => [W.k2, 'c19b_touji_a', [K.y0, ...q.slice(0, i)], y, i === 3 ? G.maekake : null, I.maekake, 0])]; let n = 0;
  for (const [map, id, fl, end, gift, item, ans] of JOBS) for (const who of [0, 1]) for (const at of [3, 12, 30]) {
    const [w, l] = await crowd(2, [...UPTO(C.act2), ...fl], 19860 + n), v = l[who], other = l[1 - who], go = (q) => answers(q, [['今夜、泊まる', 0], ['', (last) => (last[2].length === 9 ? ans : 0)]]); for (const q of l) go(q); let hits = 0, off = false; const om = v.onMsg; v.onMsg = (m) => { om(m); if (!off && m.t === 'script' && (hits += m.steps.length) >= at) { off = true; cut(v); } };
    try { await talk(l, map, id); } catch (e) { if (!off) throw e; } await quiet(w, [other], 12000); if (!off) continue; n++; assert.ok(!other.s.busy && stands(other), `${id} ${end} ${who} ${at} 残った 人`); await step(w, [other], 40); const r = await back(v); go(r); await quiet(w, [other, r], 12000); assert.ok(!r.s.busy && stands(r), `${id} ${end} もどった 人 ${r.s.map}`);
    const lead = who ? other : r, l2 = [lead, who ? r : other]; go(lead); await step(w, l2, 20); if (!lead.s.char.flags[end]) await talk(l2, map, id); assert.ok(lead.s.char.flags[end], `${id} ${end} ${who} ${at} できない`); if (gift) { if (!lead.s.char.flags[gift]) await talk(l2, map, id); assert.ok(lead.s.char.flags[gift] && count(lead, item) === 1, `${id} ほうび ${count(lead, item)}`); }
  }
  print({ cut: n });
}
process.exit(0);
