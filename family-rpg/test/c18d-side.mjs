// 第6部 第1章 第4幕の まわりの 物: 負け・リーダーが いない 時・調べる 所と 人・より道 3つ・手渡す 品・夜の 声・前からの 用事・古い 画面・もどる 道具（node --import ./test/c18d-open-hook.mjs test/c18d-side.mjs lose|sees|side|nest|tabi|ooiki|gifts|night|before|old|after。test/c18d-story.test.js から）※ ネタバレ注意
import { putBackScripts } from './c18d-real.mjs'; // いちばん 先に
import assert from 'node:assert/strict';
import { person } from './c18a-play.mjs';
import { place, stepOn, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty, answers } from './qb-helpers.js';
import { NEXT, UPTO, YES, whole, clean, steps, saw, until, cut, back, stands, all, on, talk, line, print } from './c18d-story.mjs';
import { Bot } from './helpers.js';
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { HILL17D } from '../public/js/shared/maps/c17d-names.js';
import { partyOf } from '../public/js/shared/world/party.js';
import { C18B_MAP as WB } from '../public/js/shared/maps/c18b-flags.js';
import { C18B_MARK as KB } from '../public/js/shared/maps/c18b-names.js';
import { C18C_MAP as W3, C18C as C3 } from '../public/js/shared/maps/c18c-flags.js';
import { C18C_MARK as K3 } from '../public/js/shared/maps/c18c-names.js';
import { C18D as C, C18D_MAP as W, C18D_BATTLE } from '../public/js/shared/maps/c18d-flags.js';
import { C18D_MARK as K, C18D_GIFT as G, C18D_ITEM as I, C18D_CHESTS } from '../public/js/shared/maps/c18d-names.js';
import { LOST18D, HOME18D, DECOY18D } from '../public/js/shared/maps/c18d-nests.js';
import { TN, ED, FN, TK, UR, OK } from '../public/js/shared/maps/c18d-spots.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { qvScreen } from '../public/js/shared/data/quests-v2.js';
import { CALLS18D, LATER18D, SEES18D } from '../public/js/shared/data/c18d-sees.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { lateFlag } from '../public/js/shared/world/owner-sees.js';
import { isNightFor } from '../public/js/shared/world/clock.js';
import { screenOld, knownActs } from '../public/js/shared/screen-maps.js';
putBackScripts();

const mode = process.argv[2] || 'side', DEEP = [W.n1, W.n2, W.n3], have = (b, id) => b.s.char.items.find((q) => q.id === id)?.n || 0, LANDS = [...Object.values(W3), ...Object.values(W), 'sea', 'overworld', HILL17D.map, 'c15a_beach', 'c17a_iron', 'hanono', WB.kuga];
const go = async (w, b, id, l = [b]) => { const n = b.msgs.length; runScript(w, b.s, id); assert.ok(await quiet(w, l, 12000), id); assert.ok(!b.s.busy, id); return n; };
const oldScreen = (b, o = {}) => Object.assign(b.s.conn, { web: true, maps: 18, c18b: true, c18c: true, c18d: false, ...o });

if (mode === 'lose') {
  const l = [[C18D_BATTLE.karisu, C.kari, K.raft], [C18D_BATTLE.ikizumari, C.iki, K.twig]].filter(([k]) => FIXED_ENCOUNTERS[k]);
  for (const [id, f, from] of l) { const w = fixedWorld(18720), b = await person(w, 'ソラ', UPTO(from)); let n = 0; const r = await whole([b], { lose: (k) => k === id && n++ === 0 }); assert.equal(r.stop, f); assert.ok(!b.s.busy && !w.runs.size && stands(b)); const r2 = await whole([b], { loose: true }); assert.ok(r2.c.flags[C.act4]); }
  // 「準備をしてから」: もどって、もう一度 線へ 行くと、また 聞く
  for (const [f, from, k, map, r] of [[C.kari, K.raft, K.try1, W.n3, FN[2].bossTrig], [C.iki, K.twig, K.try2, W.t2, TK[1].bossTrig]]) { const w = fixedWorld(18721), b = await person(w, 'ソラ', UPTO(from)); answers(b, [['準備', 1], ['戦', 1], ...YES()]); for (let i = 0; i < 2; i++) { await line([b], map, r); assert.ok(b.s.char.flags[k] && !b.s.char.flags[f], `${f} 準備`); assert.ok(!b.s.busy && stands(b), f); } answers(b, YES()); await line([b], map, r); assert.ok(b.s.char.flags[f], `${f} の つづき`); }
  print({ lose: l.length });
}
if (mode === 'sees') {
  // リーダーが いない 間に 大事な 場面は 始まらない（need）
  for (const [f, to] of [[null, C.start], [C.doors, C.told], [C.kari, C.nest], [C.iki, C.act4], [C.act4, K.oruka]]) {
    const w = fixedWorld(18740), a = await person(w, 'ソラ', UPTO(f)), b = await person(w, 'ママ'); await joinParty(w, a, b); answers(a, [['行く', 1], ['そばへ', 1]]); answers(b, [['後にする', 1], ...YES()]); await place(a, 'overworld', 50, 58); const nx = NEXT.find(([k]) => k === to)[1], l = [Object.assign(Object.create(b), { s: b.s })];
    try { await nx(l, {}); } catch (e) { if (!/終わらない|いない/.test(e.message)) throw e; } await quiet(w, [a, b]); assert.ok(!a.s.char.flags[to] && !b.s.char.flags[to], `${to} リーダーなしで 始まった`); assert.ok(!b.s.busy && !a.s.busy, to);
  }
  for (const [id, o] of Object.entries(CALLS18D)) { assert.ok(SCRIPTS[id], id); for (const m of [...Object.values(W3), ...Object.values(W)]) { const p = typeof o.at === 'function' ? o.at({ map: m }) : o.at; if (!p || ![...MAPS[m].triggers, ...(MAPS[m].actions || [])].some((t) => t.script === id)) continue; assert.ok(!isBlocked(MAPS[m], p[0], p[1], () => false), `${id} ${m} ${p}`); } }
  for (const id of [...Object.keys(LATER18D), ...Object.keys(SEES18D)]) assert.ok(SCRIPTS[id], id); for (const id of Object.keys(LATER18D)) assert.ok(SCRIPTS[id].late, `${id} の 後で 見る 版`);
  // 家族だけで 見た 場面 → リーダーが 後で 見る（戸・森の 入口・ツギ）
  for (const [f, k, id, run] of [[C.start, K.ha, 'c18d_da_event', (l) => NEXT.find(([q]) => q === K.ha)[1](l, {})], [C.told, K.mori, 'c18d_mori_event', (l) => on(l, W.n1, FN[0].start.x, FN[0].start.y)]]) {
    const w = fixedWorld(18741), a = await person(w, 'ソラ', UPTO(f)), b = await person(w, 'ママ'); await joinParty(w, a, b); answers(a, YES()); answers(b, YES()); await place(a, 'overworld', 50, 58); await run([b]); await quiet(w, [a, b]); const c = a.s.char; if (k === K.ha && !c.flags[k]) await run([b]); assert.ok(c.flags[k], k); assert.ok(c.flags[lateFlag(id)], `${id} の しるし`);
    const n = a.msgs.length; answers(a, [['話だけ、見る', 0], ...YES()]); await run([a]).catch((e) => { if (!/いない/.test(e.message)) throw e; }); await until(w, [a, b], () => !c.flags[lateFlag(id)], 6000); assert.ok(!c.flags[lateFlag(id)], id); assert.ok(steps(a, n).filter((q) => q[0] === 'say').length > 2, id); await quiet(w, [a, b]); assert.ok(!a.s.busy);
  }
  print({ sees: 1 });
}
if (mode === 'side') {
  let t = 0, i = 0; const w = fixedWorld(18761), pass = /^c18d_(lost_\d|home_\d+|yobu_\d|tsugi$|t_tsugihako|t_fuura$|t_fuura_e|ooiki|x_night|t_dote)/, seen = new Set();
  for (const f of [null, C.start, K.hc, C.doors, C.told, K.mori, C.kari, C.nest, C.iki, C.act4, K.oruka]) {
    const b = await person(w, `ソラ${i++}`, [...UPTO(f), ...(f === K.oruka ? [K.meshi, K.tcall, K.tport, K.tc0, K.t0, K.oo, K.yoru, K.oruka] : [K.meshi])]); answers(b, [['ご飯にする', 1], ['用を、聞く', 1], ['休む', 1]]); const has = w.hasFlagFn(b.s);
    for (const id of LANDS) { const map = MAPS[id]; if (!map) continue; b.s.map = id; for (const q of [...map.npcs, ...(map.actions || [])]) {
      if (!/^c18d_(x|t|eda)_|^c18d_yasumi/.test(q.script || '') || !condOk(q.show, has)) continue; const same = [...map.npcs, ...(map.actions || [])].filter((e) => e.script === q.script); assert.ok(same.some((e) => [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 2], [0, 0], [2, 0], [-2, 0]].some(([p, r]) => !isBlocked(map, Math.floor(e.x) + p, Math.floor(e.y) + r, has))), `${id} ${q.script} に 近づけない`);
      if (pass.test(q.script)) continue; const n = await go(w, b, q.script); assert.ok(steps(b, n).length, `${f} ${id} ${q.script} 何も 言わない`); clean(b, `${f} ${q.script}`, n); seen.add(q.script); t++;
    } }
    if (f === K.oruka) { let k = 0; for (const id of Object.values(W)) for (const q of MAPS[id].chests || []) { assert.ok(C18D_CHESTS[q.id] && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([p, r]) => !isBlocked(MAPS[id], q.x + p, q.y + r, has)), `${id} ${q.id}`); k++; } assert.equal(k, 12); }
  }
  { // 箱の 店は だれも いない 店（ツギの あいさつが 出ない）・ツギに 話した 時は 今までどおり
    const b = await person(w, 'ソラ箱', UPTO(C.act4)); answers(b, YES()); const open = async (id) => steps(b, await go(w, b, id)).find((q) => q[0] === 'ui' && q[1] === 'shop')?.[2];
    const p = await open('c18d_t_tsugihako'), q = await open('c18d_tsugi'); assert.ok(p?.box && p.items.length && !q?.box && /大きい声でも/.test(q?.hello), JSON.stringify([p?.box, q?.hello])); assert.deepEqual(p.items, q.items); }
  const all0 = new Set(LANDS.flatMap((id) => [...(MAPS[id]?.npcs || []), ...(MAPS[id]?.actions || [])].map((q) => q.script)).filter((q) => /^c18d_(x|t|eda)_/.test(q || '') && !pass.test(q))); assert.deepEqual([...all0].filter((q) => !seen.has(q)), [], 'どの 段でも 会えない');
  // 同じ 人が 2人 いない（同じ 名前の 人は、どの 印でも 地図 ぜんぶで 1人。トワは 森・幹で「先に 着いて いる」形なので、同じ 地図に 1人）
  for (const f of [null, ...NEXT.map(([k]) => k)]) for (const extra of [[], [K.oo], [K.t0, K.tport, K.tcall], [K.yoru]]) for (const night of [false, true]) {
    if (extra.length && f !== K.oruka) continue; const w1 = fixedWorld(18762), b = await person(w1, 'ソラ', [...UPTO(f), ...extra]), h = w1.hasFlagFn(b.s), has = (k) => (k === '@night' ? night : h(k)), names = new Map();
    for (const id of [...Object.values(W3), ...Object.values(W), WB.r3, WB.kuga, 'sea', HILL17D.map]) for (const q of MAPS[id].npcs) if (/^c18[abcd]_/.test(q.id) && !/^c18x_/.test(q.sprite || '') && condOk(q.show, has)) { const own = /トワ|ハルカ|フウラ/.test(q.name) ? `${q.name}@${id}` : q.name; if (names.has(own) && !(q.id === 'c18d_homori_u' && / c18c_homori$/.test(names.get(own))) /* うろに だれか いる 間だけ 入れかわる（night で 見る） */ && !/^帆守り$|^くつ|^いす|^カモメ/.test(q.name) && (/^c18d/.test(q.id) || / c18d/.test(names.get(own)))) assert.fail(`${f} ${extra} ${q.name}: ${names.get(own)}・${id} ${q.id}`); names.set(own, `${id} ${q.id}`); }
  }
  print({ side: t, kinds: seen.size });
}
if (mode === 'nest') {
  // より道1: 7つを 背負って もどす。違う 枝では すべる・ほかの 森の 外では 消えて 元の 所に・切れても なくならない・家族で 分けられる
  const w = fixedWorld(18762), a = await person(w, 'ソラ', UPTO(C.kari)), b = await person(w, 'ママ'); await joinParty(w, a, b); const l = [a, b], c = a.s.char, P = w.play18d; for (const q of l) answers(q, [['元の枝へ、もどす', 0], ['背負う', 0], ['ここに置く', 0], ...YES()]);
  const near = (e, m) => { const h = w.hasFlagFn(a.s); for (let i = 0; i < (e.w || 1); i++) for (const [p, r] of [[0, 1], [1, 0], [-1, 0], [0, -1], [0, 2]]) { const x = e.x - Math.floor(((e.w || 1) - 1) / 2) + i + p, y = e.y + r; if (!isBlocked(MAPS[m], x, y, h)) return [x, y]; } assert.fail(`${m} ${e.n} に 近づけない`); }, goto = (q, e) => { const m = DEEP[e.map]; return place(q, m, ...near(e, m), 'up', { bots: l.filter((z) => z !== q) }); };
  await goto(a, LOST18D[0]); await go(w, a, 'c18d_lost_1', l); assert.ok(c.flags[K.s0]);
  for (const [i, e] of LOST18D.entries()) {
    const q = l[i % 2]; assert.ok(w.hasFlagFn(a.s)(`@lo${e.n}`), `${e.n} が 地面に ある`); await goto(q, e); await go(w, q, `c18d_lost_${e.n}`, l); assert.equal(P.carry(w, q.s), e.n); assert.ok(!w.hasFlagFn(a.s)(`@lo${e.n}`));
    const d = DECOY18D[i]; await goto(q, d); let n = await go(w, q, `c18d_home_${d.n}`, l); assert.equal(P.carry(w, q.s), e.n, 'すべって もどる だけ'); assert.ok(steps(q, n).some((s) => s[0] === 'sfx' && s[1] === 'c18d_su'));
    if (i === 1) { await place(q, W3.edge, ED.watch.x, ED.watch.y); assert.equal(P.carry(w, q.s), 0); assert.ok(w.hasFlagFn(a.s)(`@lo${e.n}`), '森を 出ると 元の 所'); await goto(q, e); await go(w, q, `c18d_lost_${e.n}`, l); }
    if (i === 3) { cut(q); await step(w, [l[0]], 500); l[1] = await back(q); answers(l[1], [['背負う', 0], ['ここに置く', 0], ...YES()]); await quiet(w, l); if (!partyOf(w, l[1].s)?.members.includes(a.s.id)) { for (const z of l) z.send({ t: 'party', action: 'leave' }); await joinParty(w, a, l[1]); } assert.ok(w.hasFlagFn(a.s)(`@lo${e.n}`)); await goto(l[1], e); await go(w, l[1], `c18d_lost_${e.n}`, l); }
    const z = l[i % 2], hm = HOME18D[i]; await goto(z, hm); await go(w, z, `c18d_home_${e.n}`, l); assert.ok(c.flags[K[`s${e.n}`]], `${e.n} を もどした`); assert.equal(P.carry(w, z.s), 0); assert.ok(stands(z));
  }
  assert.ok(c.flags[K.sall]); if (ITEMS[I.su]) for (const q of l) assert.ok(have(q, I.su) <= 1); for (const q of l) { q.s.map = W.n2; await go(w, q, 'c18d_t_haruka', l); assert.equal(have(q, I.su), 1, `${q.name} 巣の 帽子`); await go(w, q, 'c18d_t_haruka', l); assert.equal(have(q, I.su), 1); }
  // 次の 日
  await place(a, W.n1, FN[0].start.x, FN[0].start.y); await go(w, a, 'c18d_snext', l); assert.ok(!c.flags[K.snext], 'すぐには 足されない'); const w2 = fixedWorld(18763), z = await person(w2, 'ソラ', Object.keys(c.flags).filter((k) => c.flags[k])); await place(z, W.n1, FN[0].start.x, FN[0].start.y + 1); await stepOn(z, FN[0].start.x, FN[0].start.y); await quiet(w2, [z]); assert.ok(z.s.char.flags[K.snext]); const n = await go(w2, z, 'c18d_home_3'); assert.ok(saw(z, '切り口が、新しい。', n)); print({ nest: 7 });
}
if (mode === 'tabi') {
  // より道2: 三軒。順番は 自由
  for (const order of ['abc', 'cba', 'bca']) {
    const w = fixedWorld(18764), b = await person(w, 'ソラ', UPTO(K.oruka)), c = b.s.char, H = [['用を、聞く', 0], ['夜を待つ', 0], ['いつもの、呼び方で', 0], ...YES()]; answers(b, H); let n = b.msgs.length; assert.ok(!saw(b, '何て花か', await go(w, b, 'c18c_t_hi'))); await talk([b], W3.edge, 'c18d_zenji'); assert.ok(c.flags[K.t0]); clean(b, 'はじまり', n);
    for (const k of order) {
      if (k === 'a') { b.s.map = 'sea'; n = await go(w, b, 'harbor_master'); assert.ok(saw(b, '三十年、な。', n), '港長'); await talk([b], 'sea', 'c18d_tomatta'); assert.ok(c.flags[K.tport]); n = b.msgs.length; await on([b], W3.edge, ED.chairs.x + 1, ED.row, {}, [0, 1]); assert.ok(c.flags[K.tcall]); assert.ok(saw(b, '……早かったな。', n)); clean(b, '夜', n); assert.ok(!condOk(MAPS[W3.edge].npcById.c18d_zenji.show, w.hasFlagFn(b.s)) && condOk(MAPS.sea.npcById.c18d_zenji_h.show, w.hasFlagFn(b.s))); }
      if (k === 'b') { await go(w, b, 'c18c_t_nuno'); assert.ok(c.flags[K.tb0]); b.s.map = 'sea'; await go(w, b, 'c18b_x_isaki'); assert.ok(c.flags[K.tao]); n = await go(w, b, 'c18c_t_nuno'); assert.ok(c.flags[K.tb] && saw(b, '来年にするよ。', n)); }
      if (k === 'c') { await go(w, b, 'c18c_t_hi'); assert.ok(c.flags[K.tc0]); for (let i = 0; i < 4 && !c.flags[K.tch]; i++) await go(w, b, 'c15a_chizu'); /* 前からの 印の つく 話が あれば、そちらが 先 */ assert.ok(c.flags[K.tch]); n = await go(w, b, 'c8rd_last_host'); assert.ok(saw(b, '土手の家じゃな。', n)); await talk([b], 'overworld', 'c18d_dote'); assert.ok(c.flags[K.tte]); n = await go(w, b, 'c18c_t_hi'); assert.ok(c.flags[K.tc] && saw(b, 'いや。残るよ。', n)); }
    }
    b.s.map = W3.town; for (let i = 0; i < 3; i++) await go(w, b, 'c18c_t_nuno'); assert.ok(c.flags[K.tdone]); assert.equal(have(b, I.maekake), 1, `${order} 前かけ`);
  }
  // 夜は リーダーが いる 時だけ・切れても つづきから
  { const w = fixedWorld(18765), a = await person(w, 'ソラ', [...UPTO(K.oruka), K.t0, K.tport]), b = await person(w, 'ママ'); await joinParty(w, a, b); answers(b, [['後にする', 1], ['夜を待つ', 0], ...YES()]); answers(a, [['行く', 1]]); await place(a, 'overworld', 50, 58); await place(b, W3.edge, ED.chairs.x + 1, ED.row + 1); try { await stepOn(b, ED.chairs.x + 1, ED.row); } catch { /* 待つ 形で 止まる */ } await quiet(w, [a, b]); assert.ok(!a.s.char.flags[K.tcall]); assert.ok(!b.s.busy && !a.s.busy); }
  { const w = fixedWorld(18766, { offline: false }), a = await person(w, 'ソラ', [...UPTO(K.oruka), K.t0, K.tport]); answers(a, [['夜を待つ', 0], ...YES()]); await place(a, W3.edge, ED.chairs.x + 1, ED.row + 1); runScript(w, a.s, 'c18d_tabi_event'); for (let i = 0; i < 40; i++) await step(w, [a]); cut(a); await step(w, [], 3000); const n = await back(a); await quiet(w, [n]); assert.ok(!n.s.busy && stands(n)); answers(n, [['夜を待つ', 0], ...YES()]); await on([n], W3.edge, ED.chairs.x + 1, ED.row, {}, [0, 1]); assert.ok(n.s.char.flags[K.tcall]); }
  print({ tabi: 3 });
}
if (mode === 'ooiki') {
  if (!FIXED_ENCOUNTERS[C18D_BATTLE.ooiki]) { print({ ooiki: 0 }); process.exit(0); } const w = fixedWorld(18767), b = await person(w, 'ソラ', UPTO(C.act4)), c = b.s.char; answers(b, [['行く', 0], ...YES()]); let k = 0, n = b.msgs.length;
  await place(b, W.t1, TK[0].ooiki.x, TK[0].ooiki.y); const fight = async () => { await go(w, b, 'c18d_ooiki'); }; void k;
  await fight(); assert.ok(c.flags[K.oo], '勝った'); assert.ok(saw(b, '寝言だろ。', n)); assert.equal(have(b, I.erimaki), 1); assert.ok(qvScreen(c).done.some((q) => q.title === '大息ぬき')); clean(b, '大息づまり', n); assert.ok(stands(b));
  n = b.msgs.length; await fight(); assert.ok(!saw(b, '寝言だろ。', n), '2回目は 戦うだけ'); assert.equal(have(b, I.erimaki), 1); print({ ooiki: 1 });
}
if (mode === 'gifts') {
  for (const id of [I.su, I.maekake, I.erimaki, I.tsue]) assert.ok(ITEMS[id], id);
  for (const [id, item, map, p, flags, before] of [['c18d_t_haruka', I.su, W.n2, [FN[1].towa.x, FN[1].towa.y + 1], [K.s0, K.sall], []], ['c18c_t_nuno', I.maekake, W3.town, [TN.nuno.x, TN.nuno.y + 1], [K.t0, K.tb0, K.tao, K.tb, K.tport, K.tcall, K.tc0, K.tch, K.tte, K.tc], [K.t0]], ['c18d_t_tsugi_u', I.erimaki, W.top, [UR.tsugi.x + 1, UR.tsugi.y], [K.oo], []], ['c18b_x_kuga', I.tsue, WB.kuga, [14, 17], [K.oruka, KB.pack, KB.lend, KB.l1, KB.l2, KB.l3, K3.ya, K3.y1, K3.y2, K3.y3, K3.yend, 'c18c_g_eri'], []]]) {
    const ask = async (q, g) => { for (let i = 0; i < 8; i++) { runScript(q.world, q.s, id); assert.ok(await quiet(q.world, g, 9000), id); } }, is = (g, ...n) => g.forEach((q, i) => assert.equal(have(q, item), n[i], `${id} ${q.name}`)), near = (q, g) => place(q, map, ...p, 'up', { bots: g.filter((e) => e !== q) });
    { const z = fixedWorld(18781), a = await person(z, 'ソラ', [...UPTO(C.told), ...before]); answers(a, YES()); await near(a, [a]); await ask(a, [a]); is([a], 0); }
    { const z = fixedWorld(18782), a = await person(z, 'ソラ', [...UPTO(C.act4), ...flags]), b = await person(z, 'ママ'), d = await person(z, 'パパ'), g = [a, b, d]; for (const q of g) answers(q, YES()); await joinParty(z, a, b); await joinParty(z, a, d); await near(a, g); await near(b, g); await place(d, 'overworld', 50, 58, 'up', { bots: [a, b] }); await ask(a, g); is(g, 1, 1, 0); await near(d, g); for (const q of g) await ask(q, g); is(g, 1, 1, 1); }
    { const z = fixedWorld(18783), a = await person(z, 'ソラ', [...UPTO(C.act4), ...flags]), b = await person(z, 'ママ'), g = [a, b]; for (const q of g) answers(q, YES()); await joinParty(z, a, b); for (const q of g) await near(q, g); oldScreen(b); await ask(a, g); assert.equal(have(a, item), 1); assert.equal(have(b, item), 0, `${id} 古い 画面`); b.s.conn.c18d = true; await ask(b, g); is(g, 1, 1); }
    for (const k of [0, 2, 5]) for (const who of [0, 1]) { const z = fixedWorld(18784), a = await person(z, 'ソラ', [...UPTO(C.act4), ...flags]), b = await person(z, 'ママ'), g = [a, b]; for (const q of g) answers(q, YES()); await joinParty(z, a, b); for (const q of g) await near(q, g); runScript(z, a.s, id); for (let i = 0; i < k; i++) await step(z, g); cut(g[who]); for (let i = 0; i < 40; i++) await step(z, [g[1 - who]]); g[who] = await back(g[who]); answers(g[who], YES()); assert.ok(await quiet(z, g)); if (!partyOf(z, b.s)?.members.includes(a.s.id) && !partyOf(z, g[1].s)?.members.includes(g[0].s.id)) await joinParty(z, ...g); for (const q of g) if (q.s.map !== map) await near(q, g); for (const q of g) await ask(q, g); is(g, 1, 1); }
  }
  // 宝箱: 表の とおり
  { const w = fixedWorld(18785), q = await person(w, 'ソラ', UPTO(C.act4)), c = q.s.char, seen = []; for (const map of Object.values(W)) for (const e of MAPS[map].chests || []) { assert.ok(!e.was, `${map} ${e.id}: ${e.was}`); const want = C18D_CHESTS[e.id], gold = c.gold, had = have(q, want.item); q.s.map = map; w.openChest(q.s, e); assert.ok(await quiet(w, [q])); if (want.gold) assert.equal(c.gold - gold, want.gold, e.id); else assert.equal(have(q, want.item) - had, want.n, e.id); seen.push(e.id); } assert.deepEqual(seen.sort(), Object.keys(C18D_CHESTS).sort()); }
  print({ gifts: 4 });
}
if (mode === 'night') {
  // 森: うすい 名前だけ。うろ（題の 後）: フウラ・お隣の方も（1回だけ）。外: 前と 同じ 声の 後に、ヨナガが 毎晩。初めての 夜の ハルカ（1回）
  const till = async (w, b) => { for (let i = 0; i < 60000 && !isNightFor(w, b.s); i++) await step(w, [b]); assert.ok(isNightFor(w, b.s)); };
  { const w = fixedWorld(18770), b = await person(w, 'ソラ', UPTO(K.seat)); await place(b, W.n1, FN[0].start.x, FN[0].start.y + 1); await till(w, b); await place(b, W.n1, FN[0].start.x, FN[0].start.y + 1); const n = b.msgs.length; await stepOn(b, FN[0].start.x, FN[0].start.y); await quiet(w, [b]); assert.ok(saw(b, '……ソラ。', n)); assert.ok(!saw(b, 'フウラ。', n)); }
  { const w = fixedWorld(18771), b = await person(w, 'ソラ', UPTO(K.oruka)), c = b.s.char; await place(b, W.top, UR.stop.x, UR.stop.y + 1); await till(w, b); let n = b.msgs.length; await place(b, W.top, UR.stop.x, UR.stop.y + 1); await stepOn(b, UR.stop.x, UR.stop.y); await quiet(w, [b]); assert.ok(saw(b, '……お隣の方も。', n)); assert.ok(c.flags[K.tonari]);
    n = b.msgs.length; await place(b, WB.r1, 22, 36); await stepOn(b, 22, 35); await quiet(w, [b]); assert.ok(!c.flags[K.yoru] || !saw(b, 'x', n)); await place(b, 'c18a_drift', ...(() => { const m = MAPS.c18a_drift, h = w.hasFlagFn(b.s); for (let y = m.h - 3; y > 3; y--) for (let x = 6; x < m.w - 6; x++) if (!isBlocked(m, x, y, h) && !isBlocked(m, x, y - 1, h) && !isBlocked(m, x + 1, y, h) && !isBlocked(m, x - 1, y, h)) return [x, y]; })()); n = b.msgs.length; await stepOn(b, Math.floor(b.s.x), Math.floor(b.s.y) - 1); await quiet(w, [b]); assert.ok(c.flags[K.yoru]); assert.ok(saw(b, '返事したら、行っちゃうでしょ。', n)); clean(b, '初めての 夜', n); assert.ok(condOk(MAPS[W3.s1].npcById.c18c_homori.show, w.hasFlagFn(b.s))); b.s.map = W.top; assert.ok(condOk(MAPS[W.top].npcById.c18d_homori_u.show, w.hasFlagFn(b.s)) && !condOk(MAPS[W3.s1].npcById.c18c_homori.show, w.hasFlagFn(b.s)), '帆守りは、だれかが うろに いる 間だけ うろに'); assert.ok(saw(b, '……知らずに、上で寝とった。', await go(w, b, 'c18d_t_homori_u'))); }
  { const w = fixedWorld(18772), b = await person(w, 'ソラ', [...UPTO(K.oruka), K.yoru]); await place(b, WB.r1, 22, 35); await till(w, b); await place(b, WB.r1, 22, 36); const n = b.msgs.length; await stepOn(b, 22, 35); await quiet(w, [b]); assert.ok(saw(b, 'フウラ。', n) && saw(b, 'ハルカさん。', n) && saw(b, 'ふきんも、ありますよ。', n)); }
  print({ night: 1 });
}
if (mode === 'before') {
  // 前からの たのまれごとの 手がかり・受ける 所・印・品が、この 幕の 一言で 消えない: この 幕の 前（第3幕の 後）と 後で、「一言 で ない」段が 同じ・印の つく 話は 1字も 同じ
  const say = new Set(['say', 'sfx', 'wait']), text = (l) => JSON.stringify(l, (k, v) => (typeof v === 'function' ? 'ƒ' : v)), WRAP = ['c18b_x_kuga', 'c18a_orca_h', 'c15a_chizu', 'c16a_doko', 'c17d_keeper', 'c18a_buddy_h', 'c18a_robo', 'c17d_ship', 'harbor_master', 'captain_port', 'c18b_x_hata', 'c18b_x_isaki', 'old_sailor', 'port_kid', 'c5_sorane', 'c5_pipi', 'c18a_kasa', 'c8rd_last_host', ...['seto', 'hatome', 'kassha', 'hi', 'arai', 'nuno', 'tokei', 'mohei', 'nabe', 'haha', 'ko', 'ko2', 'mado', 'narabi', 'homori', 'namari', 'hatsuse', 'ichi', 'hako', 'mohei_e', 'namari_e', 'mebaru_h', 'yonaga_h'].map((k) => `c18c_t_${k}`)].filter((id) => SCRIPTS[id]);
  const { FLAGS_BEFORE } = await import('./c18d-old-flags.mjs'); let n = 0; const bad = [];
  for (const id of WRAP) for (const extra of FLAGS_BEFORE[id] || [[]]) for (const f of [C.start, C.told, C.nest, C.act4]) for (const base of [[], [KB.pack, KB.lend, KB.l1, KB.l2, KB.l3], [KB.pack, KB.lend, KB.l1, KB.l2, KB.l3, K3.ya], [KB.pack, KB.lend, KB.l1, KB.l2, KB.l3, K3.ya, K3.y1, K3.y2, K3.y3, K3.yend]]) {
    const run = (fl) => { const flags = Object.fromEntries([...fl].map((k) => [k, true])); return SCRIPTS[id]({ flag: (k) => !!flags[k], c: { flags, name: 'ソラ', items: [], quests: {}, keyItems: [] }, p: null, char: null, name: 'ソラ', night: false, here: null, has: () => false, count: () => 0, quest: () => null, partyChars: () => [{ name: 'ソラ', job: 'warrior' }] }) || []; };
    let was, now; try { was = run([...UPTO(null), ...base, ...extra]); now = run([...UPTO(f), ...base, ...extra]); } catch (e) { bad.push(`${id} ${f} ${e.message}`); continue; }
    n++; if (was.some((q) => q[0] === 'flag')) { if (text(was) !== text(now)) bad.push(`${id} ${f} [${extra}] ${base.length}: 印の つく 話が かわった`); } else if (text(was.filter((q) => !say.has(q[0]))) !== text(now.filter((q) => !say.has(q[0])))) bad.push(`${id} ${f} [${extra}] ${base.length}: 用事が かわった ${text(was.filter((q) => !say.has(q[0]))).slice(0, 160)} → ${text(now.filter((q) => !say.has(q[0]))).slice(0, 160)}`);
  }
  assert.deepEqual(bad.slice(0, 20), [], `${bad.length}`); print({ before: n });
}
if (mode === 'old') {
  { const q = new Bot(fixedWorld(18783), 'ソラ'); q.conn.web = true; for (const [m, d] of [[{}, true], [{ c18b: 1, c18c: 1 }, true], [{ c18b: 1, c18c: 1, c18d: 0 }, true], [knownActs(), false]]) { q.send({ t: 'hello', pw: '', maps: 18, ...m }); for (const id of [...Object.values(W), 'c18d_start_event', 'c18d_side']) assert.equal(screenOld(q.s, id), d, id); assert.ok(!screenOld(q.s, 'c18a_top')); } }
  // 第3幕までの 画面の 人: この 幕の 場面・より道は 始まらない・前からの 人の 用事は 動く・止まらない
  const w = fixedWorld(18786), b = await person(w, 'ソラ', [...UPTO(C.act4), K.t0, K.tb0, K.tc0]); oldScreen(b); for (const id of ['c18b_x_kuga', 'c18a_orca_h', 'c17d_ship', 'harbor_master', 'c8rd_last_host', 'c18b_x_isaki', 'c15a_chizu', 'c18c_t_nuno', 'c18c_t_hi']) await go(w, b, id); for (const k of [K.tao, K.tch, K.tte]) assert.ok(!b.s.char.flags[k], k); assert.ok(b.msgs.some((m) => m.t === 'toast' && /開き直/.test(m.text)));
  for (const [f, id, map, x, y, to] of [[null, 'c18d_start_event', W3.town, TN.setoB.x, TN.setoB.y + 1, C.start], [C.doors, 'c18d_hiroba_event', W3.town, TN.stage.x + 8, TN.stage.y + 3, C.told]]) {
    { const w1 = fixedWorld(18787), p = await person(w1, 'ソラ', UPTO(f)); oldScreen(p); answers(p, YES()); await place(p, map, x, y); const n = p.msgs.length; runScript(w1, p.s, id); await quiet(w1, [p]); assert.equal(steps(p, n).length, 0, id); assert.ok(!p.s.busy && !p.s.char.flags[to]); }
    { const w2 = fixedWorld(18788), a = await person(w2, 'ソラ', UPTO(f)), c = await person(w2, 'ママ'); await joinParty(w2, a, c); oldScreen(c); answers(a, YES()); await place(c, map, x, y); await place(a, map, x, y, 'up', { bots: [c] }); const n = c.msgs.length; runScript(w2, a.s, id); assert.ok(await quiet(w2, [a, c], 12000)); assert.equal(steps(c, n).length, 0, `${id} 家族`); assert.ok(!c.s.busy); assert.ok(a.s.char.flags[to]); }
  }
  print({ old: 1 });
}
if (mode === 'after') {
  const { warpWorld, enterMap, useWarp } = await import('../tools/warp-table.mjs'), ctx = await warpWorld(), { c } = ctx, p = await person(fixedWorld(18790), 'ソラ', UPTO(C.act4)); Object.assign(c.flags, p.s.char.flags);
  for (const id of [...Object.values(W), ...Object.values(W3)]) { for (const how of ['ルーラ', '羽']) { enterMap(ctx, id); const r = useWarp(ctx, how); assert.ok(r.ok && r.to?.[3], `${id} ${how} ${r.text}`); } for (const rec of [true, false]) for (const how of ['リレミト', '糸']) { enterMap(ctx, id, rec); const r = useWarp(ctx, how); assert.ok(r.ok && r.to?.[3], `${id} ${how} ${r.text}`); } }
  for (const [id, q] of [[W.n1, FN[0].arrive], [W.n2, FN[1].rest], [W.n3, FN[2].nestStart], [W.t1, TK[0].start], [W.t2, TK[1].back], [W.top, UR.stop], [W3.town, TN.square], [W3.edge, ED.watch]]) { const w2 = fixedWorld(18791, { offline: false }), z = await person(w2, 'ソラ', UPTO(C.act4)); await place(z, id, q.x, q.y); await step(w2, [z], 200); w2.disconnect(z.s, z.conn); await step(w2, [], 6000); assert.ok(!w2.sessions.size); const n = await back(z); await quiet(w2, [n]); assert.equal(n.s.map, id); assert.ok(stands(n), id); }
  print({ after: 1 });
}
void all; void C3; void OK; void until;
process.exit(0);
