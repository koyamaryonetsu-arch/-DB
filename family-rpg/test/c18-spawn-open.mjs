// 第6部 第1章 第1〜4幕の 歩く 魔物（maps/c18-spawn.js）を、幕を 開けた 形で しらべる（c18-spawn.test.js から。第4幕は c18d-open-hook.mjs で 開けた 時だけ）※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { person } from './c18a-play.mjs';
import { place, fixedWorld } from './c9a-play.js';
import { step, joinParty } from './qb-helpers.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { SPAWN18 as ALL18, SLEEP_ONLY18 } from '../public/js/shared/maps/c18-spawn.js';
import { C18A_LINE, C18A_MAP } from '../public/js/shared/maps/c18a-flags.js';
import { C18B_LINE } from '../public/js/shared/maps/c18b-flags.js';
import { C18C_LINE, C18C_MAP } from '../public/js/shared/maps/c18c-flags.js';
import { C18D_LINE, C18D_MAP } from '../public/js/shared/maps/c18d-flags.js';
import { NEST_POS18D, TRUNK_POS18D } from '../public/js/shared/maps/c18d-rows.js';
import { C19A, C19A_MAP, C19A_TABLE } from '../public/js/shared/maps/c19a-flags.js';
import { C19A_POS } from '../public/js/shared/maps/c19a-rows.js';
import { C17A_MAP } from '../public/js/shared/maps/c17a-flags.js';
import { ENCOUNTER_TABLES } from '../public/js/shared/data/encounters.js';
import { MAT_DROPS } from '../public/js/shared/data/loot.js';
import { itemSources, monsterPlaces } from '../public/js/shared/item-sources.js';

const SPAWN18 = ALL18.filter(([id]) => MAPS[id]), ACT4 = !!MAPS[C18D_MAP.n1], ACT5 = !!MAPS[C19A_MAP.t1]; // 閉じて いる 幕の 地図は 無い
const DONE = [...C18A_LINE, ...C18B_LINE, ...C18C_LINE, ...(ACT4 ? C18D_LINE : []), ...(ACT5 ? Object.values(C19A) : [])], TWO = [...C18A_LINE, ...C18B_LINE];
const walk = (m) => { const l = []; for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) if (!isBlocked(m, x, y, () => false)) l.push([x, y]); return l; };
const syms = (w, id) => [...(w.mapStates.get(id)?.symbols.values() || [])].filter((s) => !s.sl18 && !s.own);
const inR = (q, x, y, r = 0) => x >= q.x - r && y >= q.y - r && x < q.x + (q.w || 1) + r && y < q.y + (q.h || 1) + r;

test('数: 歩ける マスあたりが c16・c17 の 地図の はばの 中', () => {
  for (const [id, table, count] of SPAWN18) { const m = MAPS[id], n = walk(m).length, k = count / n * 1000; assert.deepEqual(m.spawnCounts, { [table]: count }); assert.ok(k >= 1.5 && k <= 13.4, `${id} ${k}`); assert.ok(walk(m).filter(([x, y]) => m.zoneAt(x, y) === table).length >= 20 * count, id); }
  for (const [id, table] of SLEEP_ONLY18) { assert.deepEqual(MAPS[id].spawnCounts, { [table]: 0 }); assert.ok(MAPS[id].sleepers18.length >= 5, '眠って いる 魔物が 主役'); }
});

test('出ない 所: 出入り口・人・場面の 線・ボスの 前・しかけの 上', () => {
  for (const [id, table] of SPAWN18) {
    const m = MAPS[id], l = walk(m).filter(([x, y]) => m.zoneAt(x, y) === table), no = (list, r, what) => { for (const q of list || []) assert.ok(!l.some(([x, y]) => inR(q, x, y, r)), `${id} ${what} ${q.id || q.script || ''}@${q.x},${q.y}`); };
    no(m.warps, 4, '出入り口'); no(m.npcs, 3, '人'); no(m.triggers.filter((q) => (q.w || 1) * (q.h || 1) < 60), 1, '場面の線'); no(m.triggers.filter((q) => (q.w || 1) * (q.h || 1) < 60 && /ikari|tsuna|moth|c18d_kari|c18d_iki|c19a_neko|c19a_naga/.test(q.id || q.script)), 4, 'ボスの線');
    for (const k of ['wind18', 'loads18', 'scales18', 'tears18', 'drops18', 'panels18']) no(m[k], 1, k);
    const back = Object.values(MAPS).flatMap((o) => (o.warps || []).filter((q) => q.to?.map === id).map((q) => ({ x: Math.floor(q.to.x), y: Math.floor(q.to.y) }))); assert.ok(back.length, id); no(back, 4, '着く所');
  }
  for (const id of [C18A_MAP.top, C18C_MAP.top, C18C_MAP.town]) assert.deepEqual(MAPS[id].spawnCounts, {}, `${id} は 出ない`);
});

test('第4幕: ボスの 前・大きな 巣・字の 壁・ツギの 休み所・うろには 出ない', { skip: !ACT4 }, () => {
  const D = C18D_MAP, [N, R] = [NEST_POS18D, TRUNK_POS18D], safe = (id, x, y) => String(MAPS[id].zoneAt(x, y)).startsWith('safe');
  for (const [id, p, r] of [[D.n3, N[2].boss, 8], [D.n3, N[2].nest, 8], [D.t1, R[0].wall, 5], [D.t2, R[1].boss, 8], [D.t2, R[1].tsugi, 6], [D.t2, R[1].twig, 5]]) for (const [x, y] of walk(MAPS[id])) if (inR(p, x, y, r)) assert.ok(safe(id, x, y), `${id} ${x},${y}`);
  assert.ok(walk(MAPS[D.top]).every(([x, y]) => safe(D.top, x, y))); assert.deepEqual(MAPS[D.top].spawnCounts, {});
});

test('第2章 第1幕: ボスの 前・根の 海・船着き場には 出ない。2つの 島に 4ひきずつ', { skip: !ACT5 }, () => {
  const S = C19A_MAP, near = (id, p, r) => walk(MAPS[id]).filter(([x, y]) => inR(p, x, y, r));
  for (const id of [S.t3, S.a3]) { const p = C19A_POS[id].boss; assert.ok(p, id); for (const [x, y] of near(id, p, 6)) assert.ok(String(MAPS[id].zoneAt(x, y)).startsWith('safe'), `${id} ${x},${y}`); }
  for (const id of [S.sea, S.dock]) assert.deepEqual(MAPS[id].spawnCounts || {}, {}, id);
  for (const [l, t] of [[[S.t1, S.t2, S.t3], C19A_TABLE.tane], [[S.a1, S.a2, S.a3], C19A_TABLE.ame]]) for (const id of l) assert.ok(MAPS[id].spawnCounts[t] >= 2, id);
});

test('本物の しくみで: どの 地図にも、数だけ 出る（1〜2幕を 終えた 人・3幕まで 終えた 人）。出る 所から 出ない', async () => {
  for (const [flags, seed] of [[TWO, 18401], [DONE, 18402], ...(ACT5 ? [[[...C18A_LINE, ...C18B_LINE, ...C18C_LINE, ...C18D_LINE, C19A.start], 18405]] : [])]) {
    const w = fixedWorld(seed), a = await person(w, 'ソラ', flags);
    for (const [id, table, count] of SPAWN18) {
      const m = MAPS[id], q = m.warps[0]; await place(a, id, q.x, q.y > m.h / 2 ? q.y - 2 : q.y + 2); a.s.invuln = 1e9;
      for (let i = 0; i < 1500 && syms(w, id).length < count; i++) await step(w, [a]);
      const l = syms(w, id); assert.ok(l.length >= count && l.length <= count + 2, `${id} ${l.length}`); /* 初めは 3匹ずつ 出る ので、2匹 多い 事が ある */ await step(w, [a], 200);
      for (const s of syms(w, id)) { assert.equal(s.table, table); assert.equal(m.zoneAt(Math.floor(s.x), Math.floor(s.y)), table, id); }
      assert.ok(a.msgs.filter((x) => x.t === 'snap').at(-1).syms?.length >= 1, `${id} 画面にも 届く`);
    }
    for (const [id] of SLEEP_ONLY18) { await place(a, id, 22, 38); a.s.invuln = 1e9; await step(w, [a], 100); assert.equal(syms(w, id).length, 0); assert.ok([...w.mapStates.get(id).symbols.values()].every((s) => s.sl18)); }
  }
});

test('ふれると 戦い: 家族 2人で 始まり、勝てて、図鑑に のり、地図に もどる', async () => {
  const w = fixedWorld(18403), a = await person(w, 'ソラ', TWO), b = await person(w, 'ママ', TWO); await joinParty(w, a, b); const l = [a, b];
  for (const [id, table] of SPAWN18.filter((q, i, all) => all.findIndex((p) => p[1] === q[1]) === i)) {
    const m = MAPS[id], [x, y] = walk(m).filter(([p, q]) => m.zoneAt(p, q) === table).at(-1); for (const p of l) await place(p, id, x, y);
    for (let i = 0; i < 1500 && !syms(w, id).length; i++) { for (const p of l) p.s.invuln = 1e9; await step(w, l); }
    const s = syms(w, id)[0]; Object.assign(s, { x: a.s.x, y: a.s.y, stun: 0 }); for (const p of l) p.s.invuln = 0; a.send({ t: 'touch', id: s.id }); assert.ok(a.s.battleId, id); const ctx = w.battles.get(a.s.battleId), sps = [...new Set(ctx.battle.enemies.map((e) => e.species))];
    assert.ok(b.s.battleId === a.s.battleId, '家族も いっしょ'); for (const e of [...ctx.battle.enemies]) ctx.battle.kill(e); ctx.battle.checkEnd(); for (let i = 0; i < 400 && a.s.battleId; i++) await step(w, l);
    assert.ok(!a.s.battleId && a.s.map === id, id); for (const sp of sps) assert.ok(JSON.stringify(a.s.char.bestiary || a.s.char.zukan || a.s.char.book || {}).includes(sp), `${sp} 図鑑`);
  }
});

test('図鑑と 素材の「出る 所」に、魔物が ぜんぶ のる', () => {
  const all = [...SPAWN18, ...SLEEP_ONLY18], kinds = new Set(all.flatMap(([, t]) => ENCOUNTER_TABLES[t].flatMap((e) => e.group.map(([k]) => k)))); assert.equal(kinds.size, ACT5 ? 32 : ACT4 ? 24 : 18);
  for (const sp of kinds) { const p = monsterPlaces(sp); assert.ok(p?.length, `${sp} 出る 所`); const mat = MAT_DROPS[sp]?.[0]; assert.ok(mat && JSON.stringify(itemSources(mat)).includes(sp), `${sp} ${mat}`); }
});

test('場面・ボスの 線の 上や、場面の 間は、魔物に ふれても 戦いに ならない', async () => {
  const w = fixedWorld(18404), a = await person(w, 'ソラ', DONE);
  for (const [id, table] of SPAWN18.filter(([k]) => MAPS[k].triggers.some((q) => (q.w || 1) * (q.h || 1) < 60))) {
    const m = MAPS[id], q = m.triggers.find((t) => (t.w || 1) * (t.h || 1) < 60), at = walk(m).find(([x, y]) => inR(q, x, y)); await place(a, id, ...at); a.s.invuln = 1e9; for (let i = 0; i < 1500 && !syms(w, id).length; i++) await step(w, [a]);
    const s = syms(w, id)[0]; a.s.invuln = 0; Object.assign(s, { x: a.s.x, y: a.s.y, stun: 0 }); a.send({ t: 'touch', id: s.id }); assert.ok(!a.s.battleId, `${id} 線の 上`);
    const [x, y] = walk(m).find(([p, r]) => m.zoneAt(p, r) === table); await place(a, id, x, y); a.s.busy = 'script'; a.s.invuln = 0; Object.assign(s, { x: a.s.x, y: a.s.y }); a.send({ t: 'touch', id: s.id }); assert.ok(!a.s.battleId, `${id} 場面の 間`); a.s.busy = null;
  }
  assert.ok(MAPS[C17A_MAP.iron]);
});
