// 第6部 第2章 第2幕の まわりの 物: 負け・リーダーが いない 時・調べる 所と 人・夜の 声・前からの 用事・古い 画面・もどる 道具（node --import ./test/c19b-open-hook.mjs test/c19b-side.mjs lose|sees|side|before|old|after。test/c19b-story.test.js から）※ ネタバレ注意
import assert from 'node:assert/strict';
import { UPTO, YES, order } from './c19b-story.mjs'; // いちばん 先に（NEXT を この 幕の 物に）
import { NEXT, whole, clean, steps, saw, stands, line, print, back } from './c18d-story.mjs';
import { person } from './c18a-play.mjs';
import { place, stepOn, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty, answers } from './qb-helpers.js';
import { FLAGS_BEFORE } from './c18d-old-flags.mjs';
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { backIndex } from '../public/js/shared/choice-back.js';
import { HILL17D } from '../public/js/shared/maps/c17d-names.js';
import { C18B_MAP as WB } from '../public/js/shared/maps/c18b-flags.js';
import { C18C_MAP as W3 } from '../public/js/shared/maps/c18c-flags.js';
import { C18D_MAP as W4 } from '../public/js/shared/maps/c18d-flags.js';
import { C18D_MARK as K4 } from '../public/js/shared/maps/c18d-names.js';
import { C19A_MAP as W1 } from '../public/js/shared/maps/c19a-flags.js';
import { C19B as C, C19B_MAP as W, C19B_BATTLE } from '../public/js/shared/maps/c19b-flags.js';
import { C19B_MARK as K, C19B_CHESTS } from '../public/js/shared/maps/c19b-names.js';
import { C19B_POS as P } from '../public/js/shared/maps/c19b-rows.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { CALLS19B, LATER19B, SEES19B } from '../public/js/shared/data/c19b-sees.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { isNightFor } from '../public/js/shared/world/clock.js';

order('oto');
const mode = process.argv[2] || 'side', LANDS = [...Object.values(W3), ...Object.values(W4), ...Object.values(W1), ...Object.values(W), 'overworld', 'sea', 'south', HILL17D.map, 'c15a_beach', 'c17a_iron', 'c12c_village', 'c13a_village', 'c9b_under', 'c17d_ship', WB.kuga];
const go = async (w, b, id, l = [b]) => { const n = b.msgs.length; runScript(w, b.s, id); assert.ok(await quiet(w, l, 12000), id); assert.ok(!b.s.busy, id); return n; };

if (mode === 'lose') {
  // 「準備をしてから」: もどって、もう一度 線へ 行くと、また 聞く。負けても（戦いが 入って いれば）やり直せる
  for (const [f, from, k, map, r] of [[C.oto, K.yuka, K.o5, W.o3, P[W.o3].bossTrig], [C.kemuri, K.k4, K.k5, W.k3, P[W.k3].bossTrig]]) { const w = fixedWorld(19721), b = await person(w, 'ソラ', UPTO(from)); answers(b, [['行く', 1], ...YES()]); for (let i = 0; i < 2; i++) { const n = b.msgs.length; await line([b], map, r); assert.ok(b.s.char.flags[k] && !b.s.char.flags[f], `${f} 準備`); clean(b, `${f} 準備 ${i}`, n); assert.ok(!b.s.busy && stands(b), f); } }
  let n = 0; for (const [id, f, from] of [[C19B_BATTLE.nariyamazu, C.oto, K.yuka], [C19B_BATTLE.kusuburi, C.kemuri, K.k4]]) { if (!FIXED_ENCOUNTERS[id]) continue; n++; const w = fixedWorld(19720), b = await person(w, 'ソラ', UPTO(from)); let i = 0; const r = await whole([b], { lose: (k) => k === id && i++ === 0 }); assert.equal(r.stop, f); assert.ok(!b.s.busy && !w.runs.size && stands(b)); const r2 = await whole([b], { loose: true }); assert.ok(r2.c.flags[C.act2]); }
  print({ lose: n });
}
if (mode === 'retry') {
  // 負けた 後: 目を 覚ます 所・ヒントは 台本どおり 3人が 1つずつ・「もう一度いどむ」で ボスの 手前へ（家族も）・線へ 行くと 短く 始まる・勝った 印は 場面の 前（場面の 途中で 切れても、もう 戦わない）
  const out = []; for (const [id, f, from, map, r, boss, TX] of [[C19B_BATTLE.nariyamazu, C.oto, K.yuka, W.o3, P[W.o3].bossTrig, C.otoBoss, [['ノクト', '三つ、ためるな。'], ['ハルカ', '耳がこっち向いたら、'], ['スピカ', '一人でも鳴ってると、']]], [C19B_BATTLE.kusuburi, C.kemuri, K.k4, W.k3, P[W.k3].bossTrig, C.kemuriBoss, [['ノクト', '赤い時、だれを'], ['ハルカ', '両方、あっちへ'], ['宿の主人トウジ', '火は、かぶせると、']]]]) {
    const w = fixedWorld(19725), a = await person(w, 'ソラ', UPTO(from)), b = await person(w, 'ママ'); await joinParty(w, a, b); const l = [a, b], c = a.s.char, fought = []; for (const q of l) answers(q, [['もう一度いどむ', 0], ...YES()]);
    for (let i = 0; i < 3; i++) { const n = a.msgs.length, one = fought.length; await line(l, map, r, { fought, lose: () => fought.length <= one + 1 }); await quiet(w, l, 12000); assert.ok(!c.flags[boss] && !c.flags[f], `${id} ${i} 負けたのに 印`);
      const say = steps(a, n).filter((q) => q[0] === 'say'), [who, t] = TX[i]; assert.ok(say.some((q) => q[1] === who && q[2].startsWith(t)), `${id} ${i + 1}回目 ${who}: ${JSON.stringify(say.slice(-4))}`); assert.ok(steps(a, n).some((q) => q[0] === 'choice' && q[2].includes('もう一度いどむ')));
      for (const q of l) { assert.equal(q.s.map, map, `${id} ${q.name} もどった 所`); assert.ok(stands(q) && !q.s.busy); } if (!i) out.push([id, map, Math.floor(a.s.x), Math.floor(a.s.y), say.length]); else assert.ok(say.length < 12, `${id} 2回目からは 短い ${say.length}`);
    }
    // 勝って、場面の 途中で 2人とも 切れる → 印は もう ある・もどると つづきから（戦いは もう 無い）
    const om = a.onMsg; let hit = false; a.onMsg = (m) => { om(m); if (!hit && c.flags[boss] && m.t === 'script' && m.steps.some((q) => q[0] === 'say')) { hit = true; for (const q of l) { q.queue = []; w.disconnect(q.s, q.conn); } } }; const n0 = fought.length; try { await line(l, map, r, { fought }); } catch (e) { if (!hit) throw e; }
    assert.ok(hit && c.flags[boss] && !c.flags[f], `${id} 印が 場面の 前`); const n = await back(a); answers(n, YES()); const nf = []; await quiet(w, [n], 12000); const r2 = await whole([n], { loose: true, fought: nf }); assert.ok(r2.c.flags[f] && r2.c.flags[C.act2]); assert.ok(!r2.fought?.includes?.(id) && !nf.includes(id), `${id} もう一度 戦った`); assert.equal(n0, 3, '負けた 回数');
  }
  print({ retry: out });
}
if (mode === 'sees') {
  for (const [f, to] of [[null, K.asa], [K.asa, C.start], [K.o3, K.o4], [K.yuka, C.oto], [K.k2, K.k4], [K.k4, C.kemuri], [C.kemuri, C.act2]]) {
    const w = fixedWorld(19740), a = await person(w, 'ソラ', UPTO(f)), b = await person(w, 'ママ'); await joinParty(w, a, b); answers(a, [['行く', 1], ['そばへ', 1]]); answers(b, [['後にする', 1], ...YES()]); await place(a, 'overworld', 50, 58); const nx = NEXT.find(([k]) => k === to)[1], l = [Object.assign(Object.create(b), { s: b.s })];
    try { await nx(l, {}); } catch (e) { if (!/終わらない|いない/.test(e.message)) throw e; } await quiet(w, [a, b]); assert.ok(!a.s.char.flags[to] && !b.s.char.flags[to], `${to} リーダーなしで 始まった`); assert.ok(!b.s.busy && !a.s.busy, to);
  }
  for (const [id, o] of Object.entries(CALLS19B)) { assert.ok(SCRIPTS[id], id); if (!o.at) continue; const l = Object.values(W).filter((k) => MAPS[k].triggers.some((t) => t.script === id)), m = l.find((k) => MAPS[k].triggers.some((t) => t.script === id && t.w < MAPS[k].w)) || l[0]; assert.ok(m, id); assert.ok(!isBlocked(MAPS[m], o.at[0], o.at[1], () => false), `${id} ${m} ${o.at}`); }
  for (const id of [...Object.keys(LATER19B), ...Object.keys(SEES19B).filter((k) => !/_t_/.test(k))]) { assert.ok(SCRIPTS[id], id); assert.ok(SCRIPTS[id].late, `${id} の 後で 見る 版`); }
  print({ sees: 1 });
}
if (mode === 'side') {
  let t = 0, i = 0; const pass = /^c19b_(x_night|t_yoru_\w+)$/, seen = new Set(), FAR = [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 2], [0, 0], [2, 0], [-2, 0]];
  for (const f of [null, ...NEXT.map(([k]) => k), 'all']) {
    const w = fixedWorld(19761 + i++), b = await person(w, 'ソラ', [...UPTO(f === 'all' ? C.act2 : f), ...(f === 'all' ? [K4.oo, K.po, K.pk, K.qo, K.qk, K.mise, K.koe] : [])]); answers(b, [['行く', 1], ['引き受ける', 1], ['手伝う', 1], ['並べる', 1]]); const has = w.hasFlagFn(b.s);
    for (const id of LANDS) { const map = MAPS[id]; assert.ok(map, id); b.s.map = id; for (const q of [...map.npcs, ...(map.actions || [])]) {
      if (!/^c19b_(x|t|hashira)_/.test(q.script || '') || !condOk(q.show, has)) continue; const same = [...map.npcs, ...(map.actions || [])].filter((e) => e.script === q.script); assert.ok(same.some((e) => FAR.some(([p, r]) => !isBlocked(map, Math.floor(e.x) + p, Math.floor(e.y) + r, has))) || id === W1.sea, `${id} ${q.script} に 近づけない`);
      if (pass.test(q.script)) continue; const n = await go(w, b, q.script); assert.ok(steps(b, n).length, `${f} ${id} ${q.script} 何も 言わない`); clean(b, `${f} ${q.script}`, n); seen.add(q.script); t++; b.s.map = id;
    } }
    if (f === 'all') { let k = 0; for (const id of Object.values(W)) for (const q of MAPS[id].chests || []) { assert.ok(C19B_CHESTS[q.id] && FAR.slice(0, 4).some(([p, r]) => !isBlocked(MAPS[id], q.x + p, q.y + r, has)), `${id} ${q.id}`); k++; } assert.equal(k, 12); }
  }
  const all0 = new Set(LANDS.flatMap((id) => [...(MAPS[id]?.npcs || []), ...(MAPS[id]?.actions || [])].map((q) => q.script)).filter((q) => /^c19b_(x|t|hashira)_/.test(q || '') && !pass.test(q))); assert.deepEqual([...all0].filter((q) => !seen.has(q)), [], 'どの 段でも 会えない');
  // 同じ 人が 同じ 地図に 2人 いない・町の 人は どこかに 1人だけ
  const bad = new Set(); for (const first of ['oto', 'kemuri']) { order(first); for (const f of [null, ...NEXT.map(([k]) => k)]) for (const extra of [[], [K4.oo]]) for (const night of [false, true]) {
    const w1 = fixedWorld(19762), b = await person(w1, 'ソラ', [...UPTO(f), ...extra]), h = w1.hasFlagFn(b.s), has = (k) => (k === '@night' ? night : h(k)), names = new Map();
    for (const id of LANDS) for (const q of MAPS[id].npcs) if (/^c1[89][abcd]_/.test(q.id) && !/^c18x_/.test(q.sprite || '') && condOk(q.show, has)) { const own = /ハルカ|フウラ/.test(q.name) ? `${q.name}@${id}` : q.name; if (names.has(own)) bad.add(`${names.get(own)}／${id} ${q.id}`); names.set(own, `${id} ${q.id}`); }
  } }
  assert.deepEqual([...bad].filter((q) => /c19b_/.test(q) && !/c19a_dock c19a_kuga／c18b_kuga|c19b_(shio|h[abc])(_a)?／c19b_oto_\d c19b_h[abc]/.test(q)), [], '同じ 人が 2人'); // クガ: 船の 自分の 部屋との 出し分けは サーバーの @kug19。塩を ほる 人は 4人 いる
  print({ side: t, kinds: seen.size, twice: [...bad] });
}
if (mode === 'before') {
  // 前からの 用事が、この 幕の 一言で 消えない（c18d-side.mjs の before と 同じ 見方。より道の 包みを 持って いない 時）
  const say = new Set(['say', 'sfx', 'wait']), text = (l) => JSON.stringify(l, (k, v) => (typeof v === 'function' ? 'ƒ' : v)), WRAP = ['c18c_homori', 'c18d_t_dote', 'c18b_x_kuga', 'c18a_orca_h', 'c15a_chizu', 'c16a_doko', 'c17d_keeper', 'c17d_ship', 'harbor_master', 'c18b_x_hata', 'c4_nadim', 'fq_kinoko_host', 'fq_wfield_host', 'fq_kfield_host', 'c17d_x_robo', 'c17b_x_robo', 'c18a_x_tools', 'c18a_x_chart', 'c18c_x_hata', 'c18d_t_seto', ...['hatome', 'kassha', 'hi', 'arai', 'tokei', 'mohei', 'ko', 'mado', 'homori', 'yonaga_h'].map((k) => `c18c_t_${k}`)].filter((id) => { assert.ok(SCRIPTS[id], id); return true; }); let n = 0; const bad = [];
  const { WQ9 } = await import('../public/js/shared/data/sidequests-work9.js').catch(() => ({})), Q = ['c4_start', 'c4_hamil', 'c4_nadim', 'c4_well', 'c4_ami'], OLD = { c4_nadim: [[], Q.slice(0, 2), Q.slice(0, 3), Q.slice(0, 5)], fq_kinoko_host: [[], ...(WQ9 ? [[WQ9.kinokoStart], [WQ9.kinokoStart, WQ9.kinokoDone]] : [])] };
  for (const id of WRAP) for (const extra of OLD[id] || FLAGS_BEFORE[id] || [[]]) for (const f of [K.asa, C.start, C.oto, C.act2]) for (const base of [[], [K4.t0], [K4.t0, K4.tb0, K4.tc0], [K4.t0, K4.tb0, K4.tc0, K4.tao, K4.tch, K4.tport, K4.tcall, K4.tb, K4.tte, K4.tc, K4.tdone]]) {
    const run = (fl) => { const flags = Object.fromEntries([...fl].map((k) => [k, true])); return SCRIPTS[id]({ flag: (k) => !!flags[k], c: { flags, name: 'ソラ', items: [], quests: {}, keyItems: [] }, p: null, char: null, name: 'ソラ', night: false, here: null, has: () => false, count: () => 0, quest: () => null, partyChars: () => [{ name: 'ソラ', job: 'warrior' }] }) || []; };
    let was, now; try { was = run([...UPTO(null), ...base, ...extra]); now = run([...UPTO(f), ...base, ...extra]); } catch (e) { bad.push(`${id} ${f} ${e.message}`); continue; }
    n++; if (was.some((q) => q[0] === 'flag')) { if (text(was) !== text(now)) bad.push(`${id} ${f} [${extra}] ${base.length}: 印の つく 話が かわった`); } else if (text(was.filter((q) => !say.has(q[0]))) !== text(now.filter((q) => !say.has(q[0])))) bad.push(`${id} ${f} [${extra}] ${base.length}: 用事が かわった ${text(was.filter((q) => !say.has(q[0]))).slice(0, 160)} → ${text(now.filter((q) => !say.has(q[0]))).slice(0, 160)}`);
  }
  assert.deepEqual(bad.slice(0, 20), [], `${bad.length}`); print({ before: n });
}
if (mode === 'night') {
  const till = async (w, b) => { for (let i = 0; i < 60000 && !isNightFor(w, b.s); i++) await step(w, [b]); assert.ok(isNightFor(w, b.s)); };
  for (const [map, x, y, words] of [[W.o1, 22, 38, ['……ソラ。', 'ハルカさん。', '茶わんは、そろえておきます。']], [W.k1, 23, 38, ['……ソラ。', 'お迎えですか。', 'では、すんだ、と。']]]) { const w = fixedWorld(19770), b = await person(w, 'ソラ', UPTO(C.act2)); await place(b, map, x, y); await till(w, b); await place(b, map, x, y); const n = b.msgs.length; await stepOn(b, x, y - 1); await quiet(w, [b]); for (const t of words) assert.ok(saw(b, t, n), `${map} ${t}`); clean(b, map, n); }
  print({ night: 1 });
}
if (mode === 'old') {
  // 第1幕までの 画面の 人（c19b を 知らない）: この 幕は 始まらない・止まらない・前からの 人とは 話せる
  const w = fixedWorld(19786), b = await person(w, 'ソラ', UPTO(C.act2)); Object.assign(b.s.conn, { web: true, maps: 19, c18b: true, c18c: true, c18d: true }); for (const id of ['c18a_orca_h', 'c17d_ship', 'harbor_master', 'c15a_chizu', 'c4_nadim', 'c18c_t_mohei']) { await go(w, b, id); assert.ok(!b.s.busy); }
  for (const [f, id, map, x, y, to] of [[null, 'c19b_start0_event', W3.town, 40, 41, K.asa]]) { const w1 = fixedWorld(19787), p = await person(w1, 'ソラ', UPTO(f)); Object.assign(p.s.conn, { web: true, maps: 19, c18b: true, c18c: true, c18d: true }); answers(p, YES()); await place(p, map, x, y); const n = p.msgs.length; runScript(w1, p.s, id); await quiet(w1, [p]); assert.equal(steps(p, n).length, 0, id); assert.ok(!p.s.busy && !p.s.char.flags[to]); }
  print({ old: 1 });
}
if (mode === 'after') {
  const { warpWorld, enterMap, useWarp } = await import('../tools/warp-table.mjs'), ctx = await warpWorld(), { c } = ctx, p = await person(fixedWorld(19790), 'ソラ', UPTO(C.act2)); Object.assign(c.flags, p.s.char.flags); const out = new Set();
  for (const id of Object.values(W)) { for (const how of ['ルーラ', '羽']) { enterMap(ctx, id); const r = useWarp(ctx, how); assert.ok(r.ok && r.to?.[3], `${id} ${how} ${r.text}`); } for (const rec of [true, false]) for (const how of ['リレミト', '糸']) { enterMap(ctx, id, rec); const r = useWarp(ctx, how); assert.ok(r.ok && r.to?.[3], `${id} ${how} ${r.text}`); out.add(`${r.text.split('\n').at(-1)} → ${r.to[0]}`); } }
  for (const [id, q] of Object.values(W).map((id) => [id, P[id].arrive])) { const w2 = fixedWorld(19791, { offline: false }), z = await person(w2, 'ソラ', UPTO(C.act2)); await place(z, id, q.x, q.y); await step(w2, [z], 200); w2.disconnect(z.s, z.conn); await step(w2, [], 6000); assert.ok(!w2.sessions.size); const n = await back(z); await quiet(w2, [n]); assert.equal(n.s.map, id); assert.ok(stands(n), id); }
  print({ after: [...out] });
}
process.exit(0);
