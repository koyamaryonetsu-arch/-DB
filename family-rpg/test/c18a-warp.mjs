// c18a-warp.test.js から（旗を 開けた 形）: node --import ./test/c18a-open-hook.mjs test/c18a-warp.mjs [spots|rura|family|busy|bare]
import assert from 'node:assert/strict';
import { MAPS, canStand, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { person, NEXT, YES } from './c18a-play.mjs';
import { fixedWorld, addPlayer, place, pathTo } from './c9a-play.js';
import { Bot } from './helpers.js';
import { joinParty, quiet, answers, step } from './qb-helpers.js';
import { useWarp } from '../tools/warp-table.mjs';
import { warpPlaces, placeName } from '../public/js/shared/world/travel.js';
import { canLeaveAlone } from '../public/js/shared/world/warp-ask.js';
import { regionName } from '../public/js/shared/data/warp-kinds.js';
import { itemCount } from '../public/js/shared/stats.js';
import { HILL17D } from '../public/js/shared/maps/c17d-names.js';
import { C18A as A, C18A_MAP as M } from '../public/js/shared/maps/c18a-flags.js';
import { C18A_MARK as K } from '../public/js/shared/maps/c18a-names.js';
import { DP, WP, TP } from '../public/js/shared/maps/c18a-spots.js';

const mode = process.argv[2], IDS = Object.values(M), HILL = HILL17D.map, H = HILL17D.stand, SHIP = IDS.filter((id) => id !== M.drift);
const upto = (f) => NEXT.slice(0, NEXT.findIndex(([k]) => k === f) + 1).map(([k]) => k), ALL = NEXT.map(([f]) => f);
const START = { [M.drift]: DP.stand, [M.w1]: WP[0].arrive, [M.w2]: WP[1].arrive, [M.w3]: WP[2].arrive, [M.w4]: WP[3].arrive, [M.top]: TP.back };
// リレミト・ルーラを おぼえた 人（魔法使い）。持ち物を 決まった 数に
const mage = (b) => { const c = b.s.char; c.jobs = { ...c.jobs, mage: { lv: 10, b: 999 } }; c.job = 'mage'; return b; };
const only = (c, l = {}) => { c.items = Object.entries(l).map(([id, n]) => ({ id, n })); };
const ctxOf = (w, b) => ({ world: w, bot: b, c: b.s.char, s: b.s }), stands = (w, b) => canStand(MAPS[b.s.map], b.s.x, b.s.y, w.hasFlagFn(b.s));
// 前の 版の セーブと 同じく、入って きた 所の きろくが ない 形で 立つ
const at = (b, id, x, y) => { delete b.s.char.dungeonFrom; b.s.busy = null; b.s.invuln = 0; Object.assign(b.s, { map: id, x: x + 0.5, y: y + 0.5 }); };
// 立てる マス ぜんぶ（綱で 動く 帆・あなの ため、歩いて 着ける かは 問わない）
const cells = (id, has) => { const m = MAPS[id], out = []; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (!isBlocked(m, x, y, has) && canStand(m, x + 0.5, y + 0.5, has) && !m.warpAt?.has(y * m.w + x)) out.push([x, y]); return out; };
// 今の 所から フウラの となりまで 歩ける か → 話して、また 浜へ
const talkFuura = async (w, b, bots = []) => {
  const n = MAPS[HILL].npcById.c18a_fuura_h, has = w.hasFlagFn(b.s), m = MAPS[HILL]; assert.equal(b.s.map, HILL); assert.ok(condOk(n.show, has), 'フウラが 立って いる');
  const side = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([dx, dy]) => [Math.floor(n.x) + dx, Math.floor(n.y) + dy]).find(([x, y]) => canStand(m, x + 0.5, y + 0.5, has) && pathTo(m, Math.floor(b.s.x), Math.floor(b.s.y), x, y, has));
  assert.ok(side, '出た 所から フウラまで 歩ける'); await place(b, HILL, side[0], side[1], 'up', { bots }); b.send({ t: 'interact', kind: 'npc', id: n.id }); assert.ok(await quiet(w, [b, ...bots]));
};

if (mode === 'spots') {
  const w = fixedWorld(18301), b = mage(await person(w, 'ソラ', ALL)), x = ctxOf(w, b), n = {}, bad = [];
  for (const id of IDS) {
    const list = cells(id, w.hasFlagFn(b.s)); n[id] = list.length; assert.ok(list.length > 100, id);
    for (const [i, [cx, cy]] of list.entries()) for (const how of i % 7 ? ['リレミト'] : ['リレミト', '糸', 'ルーラ', '羽']) {
      at(b, id, cx, cy); const r = useWarp(x, how), want = how === 'ルーラ' || how === '羽' ? 'overworld' : id === M.drift ? HILL : M.drift;
      if (!r.ok || !r.text || r.to?.[0] !== want || !r.to[3]) bad.push(`${id} ${cx},${cy} ${how} ${r.text} ${r.to}`);
    }
  }
  assert.deepEqual(bad.slice(0, 20), []);
  // 船の 山から 出た 所（浜の 船の 口の 前）: もう一度 歩いて 入れる・浜の 着く 所まで 歩ける
  for (const id of SHIP) { at(b, id, START[id].x, START[id].y); useWarp(x, 'リレミト'); const m = MAPS[M.drift], has = w.hasFlagFn(b.s), [px, py] = [Math.floor(b.s.x), Math.floor(b.s.y)], door = m.warps.find((q) => q.to.map === M.w1); assert.ok(pathTo(m, px, py, door.x, door.y, has), `${id} → 船の 口`); assert.ok(pathTo(m, px, py, DP.stand.x, DP.stand.y, has)); }
  // 物語の どこまで 進んで いても: 浜から 出る → 丘を 歩いて フウラに 話す → また 浜
  for (const f of [A.through, K.voice, K.gust, A.wreck, A.eater, A.act1]) for (const how of ['リレミト', '糸']) {
    const w2 = fixedWorld(18302), p = mage(await person(w2, 'ソラ', upto(f))); answers(p, YES); await place(p, M.drift, DP.stand.x, DP.stand.y); const r = useWarp(ctxOf(w2, p), how); assert.ok(r.ok && r.to?.[0] === HILL && r.to[3], `${f} ${r.text}`); assert.ok(await quiet(w2, [p]));
    await talkFuura(w2, p); assert.equal(p.s.map, M.drift, `${f} ${how}: また 浜へ`); assert.ok(stands(w2, p) && !p.s.busy);
  }
  console.log(JSON.stringify({ ok: true, cells: n }));
}
if (mode === 'rura') {
  // 着く 前は 出ない・名前を 直に 送っても だめ（MPも 羽も へらない）
  for (const f of [K.cloth, A.off]) { const w = fixedWorld(18310), b = mage(await person(w, 'ソラ', upto(f))); assert.ok(!warpPlaces(b.s.char).includes(M.drift), f); for (const how of ['ルーラ', '羽']) { await place(b, HILL, H.x, H.y + 5); only(b.s.char); const r = useWarp(ctxOf(w, b), how, M.drift); assert.ok(!r.ok && !r.to && r.text && b.s.char.mp === 999 && itemCount(b.s.char, 'return_wing') === 1, `${f} ${how} ${r.text}`); } }
  for (const f of [A.through, A.act1]) {
    const w = fixedWorld(18311), b = mage(await person(w, 'ソラ', upto(f))), x = ctxOf(w, b), c = b.s.char; answers(b, YES); c.visited = { ...c.visited, port: true, town: true, village: true }; assert.ok(warpPlaces(c).includes(M.drift)); assert.equal(placeName(M.drift), MAPS[M.drift].name); assert.equal(regionName(M.drift), '嵐の内');
    for (const how of ['ルーラ', '羽']) for (const [home, map] of [['port', 'sea'], ['town', 'overworld'], [HILL, HILL], ['c15a_beach', 'c15a_beach'], ['c15c_village', 'c15c_village']]) {
      if (!warpPlaces(c).includes(home)) { assert.ok(!['port', 'town', HILL].includes(home), home); continue; }
      for (const id of [M.drift, M.w3, M.top]) { await place(b, id, START[id].x, START[id].y); assert.ok(await quiet(w, [b])); if (b.s.map !== id) continue; const r = useWarp(x, how, home); assert.ok(r.ok && r.to?.[0] === map && r.to[3], `${id} → ${home} ${how} ${r.text}`); assert.ok(await quiet(w, [b])); }
      const r = useWarp(x, how, M.drift); assert.ok(r.ok && r.to?.[0] === M.drift && r.to[3], `${home} → 浜 ${how} ${r.text}`); assert.deepEqual([Math.floor(b.s.x), Math.floor(b.s.y)], [DP.stand.x, DP.stand.y]); assert.ok(await quiet(w, [b])); assert.equal(b.s.map, M.drift);
    }
  }
  console.log(JSON.stringify({ ok: true }));
}
if (mode === 'family') {
  const make = async (seed, f = A.act1) => { const w = fixedWorld(seed, { offline: false }), a = mage(await person(w, 'ソラ', upto(f))), b = mage(await person(w, 'ママ')); for (const p of [a, b]) p.conn.warpAsk = true; await joinParty(w, a, b); answers(a, YES); answers(b, YES); a.s.char.visited = { ...a.s.char.visited, port: true }; return { w, a, b, l: [a, b] }; };
  const both = async ({ w, a, b, l }, id) => { const p = START[id], m = MAPS[id], has = w.hasFlagFn(a.s), q = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [p.x + dx, p.y + dy]).find(([x, y]) => canStand(m, x + 0.5, y + 0.5, has) && !m.warpAt?.has(y * m.w + x)); await place(b, id, q[0], q[1], 'up', { bots: [a] }); await place(a, id, p.x, p.y, 'up', { bots: [b] }); assert.ok(await quiet(w, l)); b.s.follow = true; b.msgs.length = 0; b.s.busy = a.s.busy = null; }, ask = (b) => b.msgs.filter((m) => m.t === 'warpAsk').pop();
  const say = (b, yes) => { const q = ask(b); assert.ok(q, '窓'); b.send({ t: 'warpAns', id: q.id, yes }); };
  for (const id of [M.drift, M.w1, M.w3, M.top]) for (const how of ['リレミト', '糸', 'ルーラ', '羽']) for (const yes of [true, false]) {
    const g = await make(18320), { w, a, b, l } = g, where = `${id} ${how} ${yes ? '行く' : '残る'}`; await both(g, id); 
    const r = useWarp(ctxOf(w, a), how, 'port'); assert.ok(r.ok && r.to?.[3], where); assert.equal(b.s.map, id, where); say(b, yes); await step(w, l, 4);
    if (yes) { assert.equal(b.s.map, a.s.map, where); assert.ok(Math.hypot(a.s.x - b.s.x, a.s.y - b.s.y) < 4 && stands(w, b), where); }
    else { assert.equal(b.s.map, id, where); assert.ok(!b.s.follow); const r2 = useWarp(ctxOf(w, b), 'リレミト'); const r3 = r2.ok ? r2 : useWarp(ctxOf(w, b), '糸'); assert.ok(r3.ok && r3.to?.[3], `${where}: 残った 人も 出られる ${r3.text}`); }
    assert.ok(await quiet(w, l)); assert.ok(!a.s.busy && !b.s.busy);
  }
  // 町から 浜へ: 家族は まだ 着いて いなくても、リーダーと いっしょに 行ける・残れる
  for (const yes of [true, false]) { const { w, a, b, l } = await make(18321); await place(b, 'sea', 23, 33, 'up', { bots: [a] }); await place(a, 'sea', 22, 33, 'up', { bots: [b] }); await quiet(w, l); b.msgs.length = 0; const r = useWarp(ctxOf(w, a), 'ルーラ', M.drift); assert.ok(r.ok, r.text); say(b, yes); await step(w, l, 4); assert.ok(await quiet(w, l)); assert.equal(a.s.map, M.drift); assert.equal(b.s.map, yes ? M.drift : 'sea'); assert.ok(stands(w, b)); if (yes) { b.send({ t: 'party', action: 'leave' }); await step(w, l, 6); assert.ok(!IDS.includes(b.s.map), `ぬけた 人は 自分の 冒険へ（${b.s.map}）`); assert.ok(stands(w, b)); } }
  // 道具も 呪文も ない 家族: 浜に 1人で 残さない（窓を 出さずに いっしょに）。船の 山に 残っても、浜へ 歩けて、フウラから 丘へ 帰れる
  for (const id of [M.drift, M.w1]) { const g = await make(18322), { w, a, b, l } = g, c = b.s.char; await both(g, id); only(c); c.jobs = { warrior: { lv: 1, b: 0 } }; c.job = 'warrior'; const alone = canLeaveAlone(w, b); useWarp(ctxOf(w, a), 'リレミト'); if (!alone) { assert.equal(b.s.map, a.s.map); continue; } assert.equal(id, M.w1); say(b, false); await step(w, l, 4); assert.equal(b.s.map, id); await place(b, M.drift, DP.perch.x, DP.perch.y + 1, 'up', { bots: [a] }); answers(b, [['声の方へ帰る', 0]]); b.send({ t: 'interact', kind: 'npc', id: 'c18a_fuura_m' }); assert.ok(await quiet(w, l)); assert.equal(b.s.map, HILL); assert.ok(stands(w, b)); }
  // 前の 版の 画面の 家族: 浜へは 動かない。止まらない。1人の 時も 行かない・へらない
  { const { w, a, b, l } = await make(18323); b.conn.web = true; b.conn.maps = 17; b.conn.warpAsk = false; await place(b, 'sea', 23, 33, 'up', { bots: [a] }); await place(a, 'sea', 22, 33, 'up', { bots: [b] }); b.s.follow = true; useWarp(ctxOf(w, a), 'ルーラ', M.drift); await step(w, l, 4); assert.ok(await quiet(w, l)); assert.equal(a.s.map, M.drift); assert.equal(b.s.map, 'sea'); assert.ok(!b.s.busy && stands(w, b)); }
  { const w = fixedWorld(18324), b = mage(await person(w, 'ソラ', ALL)); b.conn.web = true; b.conn.maps = 17; await place(b, 'sea', 23, 33); const r = useWarp(ctxOf(w, b), 'ルーラ', M.drift); assert.equal(b.s.map, 'sea', r.text); assert.ok(b.msgs.some((m) => m.t === 'toast' && /画面を開き直して/.test(m.text)) || /画面/.test(r.text)); assert.ok(!b.s.busy && stands(w, b)); }
  console.log(JSON.stringify({ ok: true }));
}
if (mode === 'busy') {
  // 浜に 落ちる 場面・遠くの 声・頂上の 場面の とちゅう: 使えない（へらない・動かない）。終わったら 使える
  for (const [f, id, x, y] of [[K.flown, M.drift, DP.stand.x, DP.stand.y + 1], [A.through, M.drift, DP.call.x + 8, DP.call.y], [K.voice, M.w1, WP[0].arrive.x, WP[0].first.y], [K.sails, M.top, TP.stand.x, TP.line.y]]) {
    const w = fixedWorld(18330), b = mage(await person(w, 'ソラ', f === K.flown ? [...upto(A.off), K.flown] : upto(f))), c = b.s.char; answers(b, YES); at(b, id, x, y + (id === M.top ? 2 : 1)); b.x = x + 0.5; b.y = y + 0.5; b.send({ t: 'move', x: b.x, y: b.y, dir: 'up', moving: true, seq: b.s.posSeq }); await step(w, []); assert.ok(b.s.busy, `${id} 場面が 始まる`);
    for (const how of ['リレミト', '糸', 'ルーラ', '羽']) { only(c); const r = useWarp(ctxOf(w, b), how); assert.ok(!r.ok && !r.to && c.mp === 999 && itemCount(c, 'return_wing') === 1 && itemCount(c, 'guide_thread') === 1 && b.s.busy, `${id} ${how} ${r.text}`); }
  }
  console.log(JSON.stringify({ ok: true }));
}
if (mode === 'bare') {
  // 呪文も 道具も ない 人（印は ある）: 浜・船の 山から、歩いて フウラの 所へ → 丘
  { const w = fixedWorld(18340), b = await person(w, 'ソラ', ALL), c = b.s.char; only(c); for (const id of SHIP) { const m = MAPS[id]; assert.ok(m.warps.some((q) => q.to.map === (id === M.w1 ? M.drift : null) || IDS.includes(q.to.map)), id); }
    const has = w.hasFlagFn(b.s), d = MAPS[M.drift]; assert.ok(pathTo(d, DP.back.x, DP.back.y, DP.perch.x, DP.perch.y + 1, has), '船の 口から フウラの 帆柱まで'); await place(b, M.drift, DP.perch.x, DP.perch.y + 1);
    for (const [pick, map] of [[1, M.drift], [0, HILL]]) { answers(b, [['声の方へ帰る', pick]]); b.send({ t: 'interact', kind: 'npc', id: 'c18a_fuura_m' }); assert.ok(await quiet(w, [b])); assert.equal(b.s.map, map); } assert.ok(stands(w, b)); answers(b, YES); await talkFuura(w, b); assert.equal(b.s.map, M.drift); }
  // 遠くの 声を まだ 聞いて いない 人（横を 通りぬけた）: 船の 口からも 着いた 所からも 声の 所まで 歩ける。そこで 聞いたら、フウラから 帰れる
  { const d = MAPS[M.drift], w = fixedWorld(18341), b = await person(w, 'ソラ', upto(A.through)), has = w.hasFlagFn(b.s), z = [DP.call.x + 8, DP.call.y]; only(b.s.char); for (const p of [DP.stand, DP.back]) assert.ok(pathTo(d, p.x, p.y, ...z, has)); answers(b, []); await place(b, M.drift, z[0], z[1] + 2); b.x = z[0] + 0.5; b.y = z[1] + 0.5; b.send({ t: 'move', x: b.x, y: b.y, dir: 'up', moving: true, seq: b.s.posSeq }); assert.ok(await quiet(w, [b])); assert.ok(b.s.char.flags[K.voice]); await place(b, M.drift, DP.perch.x, DP.perch.y + 1); answers(b, [['声の方へ帰る', 0]]); b.send({ t: 'interact', kind: 'npc', id: 'c18a_fuura_m' }); assert.ok(await quiet(w, [b])); assert.equal(b.s.map, HILL); }
  // 印が 何も ない 保存で 中に いる（ふつうは 起きない）: 1歩で 丘へ もどる。船の 山からは 浜へ 出て、同じ
  for (const id of IDS) {
    const w = fixedWorld(18342), { bot: b, c } = await addPlayer(w, 'ソラ', 'c15_act2', [], 'warrior'); for (const f of Object.keys(c.flags)) if (/^c1[5678]/.test(f)) delete c.flags[f]; only(c); answers(b, []); const p = START[id], has = w.hasFlagFn(b.s);
    at(b, id, p.x, p.y); w.disconnect(b.s, b.conn); 
    const n = new Bot(w, b.name); await n.login(); n.send({ t: 'play', id: c.id }); n.s.repelUntil = 1e15; assert.ok(await quiet(w, [n])); if (n.s.map === id) assert.ok(stands(w, n), `${id} つなぎ直して 立てる`);
    const down = { [M.w1]: M.drift, [M.w2]: M.w1, [M.w3]: M.w2, [M.w4]: M.w3, [M.top]: M.w4 };
    for (let k = n.s.map; down[k]; k = down[k]) { const e = MAPS[k].warps.find((q) => q.to.map === down[k]); assert.ok(e, k); assert.ok(pathTo(MAPS[k], START[k].x, START[k].y, e.x, e.y, has), `${k} の 着く 所から 下りる 口`); }
    if (n.s.map !== HILL) { await place(n, M.drift, DP.back.x, DP.back.y + 1); n.x = DP.back.x + 0.5; n.y = DP.back.y + 2.5; n.send({ t: 'move', x: n.x, y: n.y, dir: 'down', moving: true, seq: n.s.posSeq }); assert.ok(await quiet(w, [n])); }
    assert.equal(n.s.map, HILL, id); assert.ok(stands(w, n) && !n.s.busy); const v = MAPS[HILL], road = v.warps.find((e) => e.to.map === 'c16a_road'); assert.ok(pathTo(v, Math.floor(n.s.x), Math.floor(n.s.y), road.x, road.y, w.hasFlagFn(n.s)), `${id}: 丘から 谷の 外へ 歩ける`);
    mage(n); for (const how of ['リレミト', '糸', 'ルーラ', '羽']) { at(n, id, p.x, p.y); const r = useWarp(ctxOf(w, n), how); assert.ok(r.ok && r.to?.[3] && r.to[0] === (how === 'ルーラ' || how === '羽' ? 'overworld' : id === M.drift ? HILL : M.drift), `${id} ${how}（印なし） ${r.text} ${r.to}`); }
  }
  console.log(JSON.stringify({ ok: true }));
}
process.exit(0);
