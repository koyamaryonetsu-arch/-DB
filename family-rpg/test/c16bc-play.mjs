// 第5部 第2章 第2幕・第3幕を 幕を 開けた 形で 通す（node --import ./test/c16-open-hook.mjs test/c16bc-play.mjs [fire|ice|split|order|cut]。test/c16bc-a.test.js から べつの node で）
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { place, stepOn, talkTo, examine, fixedWorld } from './c9a-play.js';
import { step, quiet, stride, pathTo, joinParty, answers } from './qb-helpers.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { C16B, C16B_LINE, C16B_MAP, C16B_BATTLE, C16B_NEED } from '../public/js/shared/maps/c16b-flags.js';
import { C16C, C16C_LINE, C16C_MAP, C16C_BATTLE } from '../public/js/shared/maps/c16c-flags.js';
import { C16B_MARK } from '../public/js/shared/maps/c16b-names.js';
import { C16C_MARK, C16C_LAMPS } from '../public/js/shared/maps/c16c-names.js';
import { FOOT_POS16B as F, RIVERS16B, HALL_POS16B as H, RIVER_POS16B as R } from '../public/js/shared/maps/c16b-rows.js';
import { FOOT_POS16C as G, LAMPS16C, CAVE_POS16C as V, HALL_POS16C as I } from '../public/js/shared/maps/c16c-rows.js';
import { C16B_OBJ, C16C_OBJ, objective16b, objective16c, objectiveSeen } from '../public/js/shared/data/c16bc-objective.js';
import { C16D_OBJ } from '../public/js/shared/data/c16d-objective.js'; // 両方 終わったら 第4幕（ここでは 開けて いる）
import { ITEMS } from '../public/js/shared/data/items.js';
import { itemCount } from '../public/js/shared/stats.js';
import { inHand16, onTable16 } from '../public/js/shared/world/pass16.js';

for (const id of [C16B_BATTLE.dorodon, C16C_BATTLE.mofu]) FIXED_ENCOUNTERS[id] ||= { group: [['pururin', 1]], canFlee: false };
for (const id of ['c16bf_hanabi', 'c16bf_match', 'c16bf_koura', 'c16cf_kasa', 'c16cf_sori', 'c16cf_kigurumi']) ITEMS[id] ||= { ...ITEMS.star_shard, id, name: 'ためしの品' }; // 品は 戦いの 係の 物
const ALONE = [['来ていない家族', 1]]; // 別の 地図の 家族を 呼ばずに「先に見る」（呼ぶ 方は family-call.mjs）
const gifts = (c, ...ids) => assert.deepEqual(ids.map((id) => itemCount(c, id)), ids.map(() => 1));
const scene = (w, c, id) => w.qvScenes?.get(`${c.id}:${id}`), sec = (w, t0) => Math.round((w.now() - t0) / 1000);
export async function person(world, name, flags = []) { const P = await player15(world, name, 'c15_act2', [...C15D_LINE, C16B_NEED, ...flags]); P.bot.s.repelUntil = world.now() + 1e9; return P.bot; }
const all = async (bots, map, x, y) => { for (const [i, b] of bots.entries()) await place(b, map, x + (i % 2), y, 'up', { bots: bots.filter((q) => q !== b) }); };
const go = async (bots, map, near, p) => { await all(bots, map, near.x, near.y); await stepOn(bots[0], p.x, p.y, { bots: bots.slice(1) }); await quiet(bots[0].world, bots); };
const use = async (b, map, at, bots) => { await place(b, map, at.x, at.y + 1, 'up', { bots: bots.filter((q) => q !== b) }); await step(b.world, bots, 3); b.send({ t: 'interact', kind: 'tile', x: at.x, y: at.y }); await quiet(b.world, bots); };
const obj = (c, f) => assert.equal(c.objective, f((k) => !!c.flags[k]));
// 台の 前で 相棒を 待つ → 受けとる
async function waitTable(b, map, at, side, bots) {
  const w = b.world, t0 = w.now(); await place(b, map, at.x, at.y + 1, 'up', { bots: bots.filter((q) => q !== b) });
  for (let k = 0; k < 1400 && !onTable16(w, side).length; k++) await step(w, bots); const t = sec(w, t0);
  await use(b, map, at, bots); assert.ok(inHand16(w, b.s), '受けとった'); return t;
}
export async function fireTop(bots, { wait = true } = {}) {
  const b = bots[0], w = b.world, c = b.s.char;
  await go(bots, C16B_MAP.foot, { x: 27, y: 55 }, { x: 27, y: 53 }); assert.ok(c.flags[C16B.start], '題'); obj(c, objective16b);
  await go(bots, C16B_MAP.foot, { x: 27, y: 9 }, { x: 27, y: 4 }); assert.equal(Math.floor(b.s.y), 8, '林に よらずに 北へは 行けない');
  await go(bots, C16B_MAP.foot, { x: 27, y: 42 }, { x: 27, y: 40 }); assert.ok(c.flags[C16B.lamp], '竜'); assert.equal(inHand16(w, b.s)?.k, 'ember'); obj(c, objective16b);
  await go(bots, C16B_MAP.river, { x: 21, y: 65 }, { x: 21, y: 63 }); assert.ok(c.flags[C16B_MARK.river], '川'); await place(b, C16B_MAP.river, 23, 59, 'right'); await step(w, bots, 3); b.send({ t: 'interact', kind: 'tile', x: 24, y: 59 }); await quiet(w, bots); assert.ok(!c.flags[C16B.ice], '氷が ないと 道は 出ない');
  await use(b, C16B_MAP.foot, F.table, bots); assert.ok(c.flags[C16B_MARK.sent], '送った'); assert.equal(onTable16(w, 'ice').length >= 1, true); obj(c, objective16b);
  return wait ? waitTable(b, C16B_MAP.foot, F.table, 'fire', bots) : 0;
}
// 石の 道を わたる。speed … 1びょうに 何マス / late … 道が 出てから おくれる ミリ秒
async function cross(bots, i, speed, late = 0) {
  const b = bots[0], w = b.world, r = RIVERS16B[i], t0 = w.now(); let tries = 0; if (!i) await all(bots, C16B_MAP.river, 21, 65);
  for (; tries < 9; tries++) {
    if (bots.every((q) => q.s.y < r.y0)) break;
    await all(bots.filter((q) => q.s.y >= r.y0), C16B_MAP.river, Math.floor(r.near.x) - 1, Math.floor(r.near.y)); await step(w, bots, 3);
    const s = bots.find((q) => q.s.y >= r.y0); await place(s, C16B_MAP.river, r.a.x - 1, r.a.y, 'right', { bots: bots.filter((q) => q !== s) }); s.send({ t: 'interact', kind: 'tile', x: r.a.x, y: r.a.y }); await quiet(w, bots);
    for (let t = 0; t < late; t += 50) await step(w, bots);
    const G2 = scene(w, bots[0].s.char, 'c16b_river'), way = bots.map((q) => { if (q.s.y < r.y0) return []; const out = [{ x: r.near.x, y: r.near.y }]; r.cells.forEach(([x, y], j) => { if (j % 2 === 0) out.push({ x: x + 0.5, y: y + 0.5 }); }); out.push({ x: r.far.x, y: r.far.y }); return out; });
    assert.ok(G2, '川の 場面');
    for (let k = 0; k < 900; k++) {
      for (const [n, q] of bots.entries()) { if (q.s.busy || !way[n].length) continue; if (Math.hypot(way[n][0].x - q.s.x, way[n][0].y - q.s.y) > 3) { way[n] = []; continue; } const nx = way[n][0]; if (Math.floor(nx.y) <= r.y1 && Math.floor(nx.y) >= r.y0 && !G2.d.open(G2).some(([x, y]) => x === Math.floor(nx.x) && y === Math.floor(nx.y))) continue; stride(w, q, way[n], speed); }
      await step(w, bots); if (!G2.st.r[i] && !G2.st.ride.length) break; if (bots.every((q) => q.s.y < r.y0) && !G2.st.ride.length) break;
    }
  }
  assert.ok(bots.every((q) => q.s.y < r.y0), `川 ${i} を わたれない`);
  return { tries, sec: sec(w, t0) };
}
export async function fireRest(bots, { speed = 4.6, late = 0 } = {}) {
  const b = bots[0], w = b.world, c = b.s.char, out = [];
  for (let i = 0; i < 3; i++) out.push(await cross(bots, i, speed, late));
  assert.ok(c.flags[C16B.ice]); assert.ok(!inHand16(w, b.s), '氷は 台の 上に');
  await go(bots, C16B_MAP.river, { x: 21, y: 9 }, { x: 21, y: 7 }); assert.ok(c.flags[C16B.cross], 'わたった'); obj(c, objective16b);
  await go(bots, C16B_MAP.hall, { x: 21, y: 35 }, { x: 21, y: 32 }); assert.ok(c.flags[C16B.act2], '第2幕'); obj(c, objective16b);
  for (const f of C16B_LINE) assert.ok(c.flags[f], f);
  return out;
}
export async function iceTop(bots, { wait = true } = {}) {
  const b = bots[0], w = b.world, c = (w.hostOf(b.s) || b.s).char, own = () => { if (c === b.s.char) obj(c, objective16c); }; // 進みは リーダーの 冒険に つく（目標は リーダーの いる 山の まま）
  await go(bots, C16C_MAP.foot, { x: 4, y: 14 }, { x: 6, y: 14 }); assert.ok(c.flags[C16C.start], '題'); own();
  await go(bots, C16C_MAP.foot, { x: 22, y: 14 }, { x: 24, y: 14 }); assert.ok(c.flags[C16C.wool], '毛の 竜'); assert.equal(inHand16(w, b.s)?.k, 'ice'); own();
  await use(b, C16C_MAP.foot, G.lamp0, bots); assert.ok(!c.flags[C16C.door], '火種が ないと 開かない');
  await use(b, C16C_MAP.foot, G.table, bots); assert.ok(c.flags[C16C_MARK.sent], '送った'); own();
  return wait ? waitTable(b, C16C_MAP.foot, G.table, 'ice', bots) : 0;
}
// 坂: 灯りから 灯りへ（たての 道は まっすぐ すべる 速さ）
async function slope(bots, { speed = 4.6 } = {}) {
  const b = bots[0], w = b.world, c = b.s.char, t0 = w.now(); await all(bots, C16C_MAP.foot, 31, 29); await step(w, bots, 4);
  const g = () => scene(w, c, 'c16c_slope'); let lost = 0;
  for (let n = 0; n < 5; n++) {
    for (let tries = 0; tries < 8 && !c.flags[C16C_LAMPS[n]]; tries++) {
      const from = n ? LAMPS16C[n - 1] : G.lamp0; await place(b, C16C_MAP.foot, from.x, from.y + 1, 'down', { bots: bots.slice(1) }); await step(w, bots, 3); assert.ok(g(), '坂の 場面'); assert.ok(g().st.fire.get(b.s.id) > 0, '火を もらう');
      const q = LAMPS16C[n], path = pathTo(w, b.s, q.x, q.y + 1); assert.ok(path, `灯り ${n}`); for (let k = 0; k < 900 && path.length && !c.flags[C16C_LAMPS[n]]; k++) { stride(w, b, path, speed); await step(w, bots); } await step(w, bots, 3);
    }
    lost = Math.max(lost, g()?.st.lost || 0); assert.ok(c.flags[C16C_LAMPS[n]], `灯り ${n}`);
  }
  await quiet(w, bots); assert.ok(c.flags[C16C.slope], '坂'); return { sec: sec(w, t0), lost };
}
export async function iceRest(bots, o = {}) {
  const b = bots[0], w = b.world, c = b.s.char; await use(b, C16C_MAP.foot, G.lamp0, bots); assert.ok(c.flags[C16C.door], '戸'); assert.ok(!inHand16(w, b.s)); obj(c, objective16c);
  const out = await slope(bots, o); obj(c, objective16c);
  for (const i of [0, 1, 2]) await use(b, C16C_MAP.cave, V.walls[i], bots);
  await go(bots, C16C_MAP.cave, { x: 21, y: 34 }, { x: 24, y: 34 }); assert.ok(c.flags[C16C.cave], 'ひび'); obj(c, objective16c);
  await go(bots, C16C_MAP.hall, { x: 22, y: 36 }, { x: 22, y: 33 }); assert.ok(c.flags[C16C.act3], '第3幕'); obj(c, objective16c);
  for (const f of C16C_LINE) assert.ok(c.flags[f], f);
  return out;
}
const LAMP0 = G.lamp0;
const say = (o) => console.log(JSON.stringify({ ok: true, ...o }));
async function main(mode) {
  if (mode === 'fire') { const world = fixedWorld(15710), b = await person(world, 'ソラ'), wait = await fireTop([b]), rivers = await fireRest([b]); assert.equal(b.s.char.objective, C16B_OBJ_NEXT()); for (const id of ['c16b_lamper_w', 'c16b_kid_w']) await talkTo(b, C16B_MAP.foot, id, 0); assert.equal(inHand16(world, b.s)?.k, 'ember', 'あとからも もらえる'); for (let i = 0; i < 2; i++) await talkTo(b, C16B_MAP.hall, 'c16b_doro', 0); await talkTo(b, C16B_MAP.foot, 'c16b_kid', 0); gifts(b.s.char, 'c16bf_hanabi', 'c16bf_match', 'c16bf_koura'); say({ wait, rivers }); }
  if (mode === 'ice') { const world = fixedWorld(15711), b = await person(world, 'ソラ'), wait = await iceTop([b]), r = await iceRest([b]); await talkTo(b, C16C_MAP.foot, 'c16c_kid', 0); await examine(b, G.kiln.x, G.kiln.y); await quiet(world, [b]); for (const i of [0, 1, 2]) await use(b, C16C_MAP.cave, V.walls[i], [b]); for (let i = 0; i < 2; i++) await talkTo(b, C16C_MAP.hall, 'c16c_mofu_npc', 0); await talkTo(b, C16C_MAP.foot, 'c16c_wool0', 0); gifts(b.s.char, 'c16cf_kasa', 'c16cf_sori', 'c16cf_kigurumi'); say({ wait, r }); }
  if (mode === 'split') {
    // 家族が 2つの 山に 分かれる（べつべつの パーティー）: 片方が 置いた 物が、もう片方に 出る。待たない
    const world = fixedWorld(15712), a = await person(world, 'ソラ'), b = await person(world, 'ママ'), bots = [a, b];
    await fireTop([a], { wait: false }); assert.equal(onTable16(world, 'ice').length, 1);
    await iceTop([b], { wait: false }); assert.equal(onTable16(world, 'fire').length, 1); assert.equal(onTable16(world, 'fire')[0].by, 'ママ');
    await use(b, C16C_MAP.foot, G.table, bots); assert.equal(inHand16(world, b.s)?.by, 'ソラ', 'ソラの 火種'); await use(a, C16B_MAP.foot, F.table, bots); assert.equal(inHand16(world, a.s)?.by, 'ママ', 'ママの 氷');
    assert.equal(world.data.pass16.l.length, 2); await fireRest([a]); await iceRest([b]); assert.equal(world.data.pass16.l.length, 0, 'のこりなし'); say({ split: 1 });
    // 同じ パーティーで 分かれても（リーダーの 物語が 2つの 山で すすむ）
    const w2 = fixedWorld(15713), p = await person(w2, 'ソラ'), q = await person(w2, 'ママ'); await joinParty(w2, p, q); for (const z of [p, q]) answers(z, ALONE);
    await fireTop([p], { wait: false }); await iceTop([q], { wait: false }); assert.equal(p.s.map, C16B_MAP.foot, 'リーダーは 自分の 山の まま'); assert.ok(!p.s.busy && !q.s.busy); assert.equal(onTable16(w2, 'fire').length, 1);
    await use(p, C16B_MAP.foot, F.table, [p, q]); assert.equal(inHand16(w2, p.s)?.by, 'ママ'); await fireRest([p]); say({ party: 1, obj: p.s.char.objective });
  }
  if (mode === 'order') {
    // 1人で 順番に: 先に 送った 物が、つぎの 山で 待って いる。2つめの 山の おわりで 目標が 第4幕へ
    const world = fixedWorld(15714), b = await person(world, 'ソラ'); await fireTop([b]); await fireRest([b]); assert.equal(b.s.char.objective, C16C_OBJ.go);
    const w = await iceTop([b]); assert.equal(w, 0, '待たない'); await iceRest([b], { speed: 2.2 }); assert.equal(b.s.char.objective, C16D_OBJ.go); say({ order: 1 });
    // 3人・のんびり（道が 出てから 9びょう 立ち止まる・ゆっくり 歩く）でも 必ず わたれる
    const w3 = fixedWorld(15715), L = []; for (const n of ['ソラ', 'ハナ', 'リク']) L.push(await person(w3, n)); for (const q of L.slice(1)) await joinParty(w3, L[0], q); await fireTop(L); const slow = await fireRest(L, { speed: 2, late: 9000 }); say({ slow });
  }
  if (mode === 'cut') {
    const ON = [...C16B_LINE.slice(0, 4), C16B_MARK.river];
    for (const [fl, map, near, p, want] of [[[...ON, C16B_MARK.calm], C16B_MAP.hall, { x: 21, y: 35 }, { x: 21, y: 32 }, C16B.act2], [[...C16C_LINE.slice(0, 5), C16C_MARK.calm], C16C_MAP.hall, { x: 22, y: 36 }, { x: 22, y: 33 }, C16C.act3]]) {
      const world = fixedWorld(15720), b = await person(world, 'ソラ', fl), fought = []; await place(b, map, near.x, near.y); await stepOn(b, p.x, p.y, { fought }); await quiet(world, [b]); assert.ok(b.s.char.flags[want], want); assert.deepEqual(fought, []);
    }
    // 負けても、また いどめる
    for (const [fl, map, x, y, id, want] of [[ON, C16B_MAP.hall, 21, 32, C16B_BATTLE.dorodon, C16B.act2], [C16C_LINE.slice(0, 5), C16C_MAP.hall, 22, 33, C16C_BATTLE.mofu, C16C.act3]]) {
      const world = fixedWorld(15721), b = await person(world, 'ソラ', fl); await place(b, map, x, y + 3); await stepOn(b, x, y, { lose: (k) => k === id }); await quiet(world, [b]); assert.ok(!b.s.char.flags[want]); await place(b, map, x, y + 3); await stepOn(b, x, y); await quiet(world, [b]); assert.ok(b.s.char.flags[want], '2回めで 勝つ');
    }
    // 坂の とちゅうで 切れても、ともした 灯りは のこる
    const world = fixedWorld(15722), b = await person(world, 'ソラ', [...C16C_LINE.slice(0, 3), ...C16C_LAMPS.slice(0, 3)]); const r = await slope([b]); say({ cut: 1, r });
  }
  if (mode === 'apart') {
    // 同じ パーティーで 分かれて いる 時: 主の ごほうびは みんなに 1回ずつ（切れて いる 人にも。2回には ならない）
    const FB = [...C16B_LINE.slice(0, 4), C16B_MARK.river, C16B_MARK.sent, C16B_MARK.got], FC = C16C_LINE.slice(0, 5);
    const world = fixedWorld(15730), p = await person(world, 'ソラ', [...FB, ...FC]), q = await person(world, 'ママ'), r = await person(world, 'ハナ'), bots = [p, q, r]; await joinParty(world, p, q); await joinParty(world, p, r); for (const z of bots) answers(z, ALONE);
    const bag = (b) => ['star_shard', 'silver_shard'].map((id) => itemCount(b.s.char, id)), at0 = bots.map(bag), got = () => bots.map((b, i) => bag(b).map((n, k) => n - at0[i][k]));
    await place(q, C16C_MAP.foot, 6, 14); await place(r, C16C_MAP.foot, 8, 14); await place(p, C16B_MAP.hall, 21, 35); r.s.away = true;
    const seen = (b) => objectiveSeen(p.s.char.objective, b.s.map, (f) => !!p.s.char.flags[f]);
    await stepOn(p, 21, 32); await quiet(world, [p, q]); assert.ok(p.s.char.flags[C16B.act2]); r.s.away = false; assert.deepEqual(got(), [[16, 16], [16, 16], [16, 16]]);
    assert.equal(seen(q), objective16c((f) => !!p.s.char.flags[f])); assert.equal(objectiveSeen(C16B_OBJ.cross, C16C_MAP.foot, (f) => f === C16C.start), C16C_OBJ.start); assert.equal(objectiveSeen(C16B_OBJ.cross, C16B_MAP.foot, (f) => f === C16B.cross), C16B_OBJ.cross); assert.equal(objectiveSeen('ほかの文', C16C_MAP.foot, () => false), 'ほかの文');
    await place(p, C16B_MAP.hall, 21, 35); await stepOn(p, 21, 32); await quiet(world, bots); assert.deepEqual(got(), [[16, 16], [16, 16], [16, 16]], 'もう一度 通っても ふえない');
    // 手伝いの 人が もう一方の 主を 助けた: リーダーにも
    await place(r, C16C_MAP.hall, 23, 35); await place(q, C16C_MAP.hall, 22, 36, 'up', { bots: [r] }); await stepOn(q, 22, 33, { bots: [r] }); await quiet(world, bots); assert.ok(p.s.char.flags[C16C.act3]); assert.deepEqual(got(), [[32, 32], [32, 32], [32, 32]]);
    // 渡し台: となりの 山に 家族が いる 間は 長めに 待つ・1人なら 早い・受けとった 人が 動かなければ 代わりを
    const w2 = fixedWorld(15731), a = await person(w2, 'ソラ', [C16B.start, C16B.lamp]), b = await person(w2, 'ママ', [C16B.start, C16B.lamp]), secs = async (max) => { const t0 = w2.now(); for (let k = 0; k < max * 20 && !onTable16(w2, 'fire').length; k++) await step(w2, [a, b]); return sec(w2, t0); };
    await place(b, C16C_MAP.foot, 4, 20); await place(a, C16B_MAP.foot, F.table.x, F.table.y + 1); const far = await secs(140); assert.ok(far >= 118 && far < 128, `${far}`);
    w2.data.pass16.l.length = 0; await place(b, C16B_MAP.foot, 27, 30); const near = await secs(140); assert.ok(near >= 43 && near < 53, `${near}`);
    await use(b, C16B_MAP.foot, F.table, [a, b]); assert.equal(inHand16(w2, b.s)?.k, 'ice'); await place(b, C16B_MAP.foot, 27, 30); await place(a, C16B_MAP.foot, F.table.x, F.table.y + 1); await step(w2, [a, b], 3);
    const G = scene(w2, a.s.char, 'c16b_table'); assert.match(G.d.hud(G, G.k, a.s).t, /とけない氷は、ママが持っている/);
    for (let k = 0; k < 60 * 20; k++) await step(w2, [a, b]); assert.equal(onTable16(w2, 'fire').length, 0); b.s.x += 1; // 動いて いる 間は 待つ
    const stuck = await secs(200); assert.ok(stuck >= 118 && stuck < 150, `${stuck}`); assert.equal(w2.data.pass16.l.length, 2); for (let k = 0; k < 150 * 20; k++) await step(w2, [a, b]); assert.equal(w2.data.pass16.l.length, 2, '代わりは 1つ だけ');
    // 灯りの 火: ともった 灯りの そば・帯の 文を 読む 間は へらない
    const G2 = LAMP0, w3 = fixedWorld(15732), c = await person(w3, 'ソラ', [...C16C_LINE.slice(0, 3)]); await place(c, C16C_MAP.foot, 31, 29); await step(w3, [c], 4);
    const L = () => scene(w3, c.s.char, 'c16c_slope'); await place(c, C16C_MAP.foot, G2.x, G2.y + 1); await step(w3, [c], 4); const top = L().st.fire.get(c.s.id); assert.ok(top > 0); for (let k = 0; k < 400; k++) await step(w3, [c]); assert.equal(L().st.fire.get(c.s.id), top, 'そばでは へらない'); await place(c, C16C_MAP.foot, 33, 32); for (let k = 0; k < 200; k++) await step(w3, [c]); assert.ok(L().st.fire.get(c.s.id) < top);
    // 坂の おわりに パーティーに もどる 前だった 人: つぎの 場面で 坂の 分を 1回だけ
    const w4 = fixedWorld(15733), d = await person(w4, 'ソラ', [...C16C_LINE.slice(0, 4), ...C16C_LAMPS]), e = await person(w4, 'ママ', [C16C_MARK.on]), h = await person(w4, 'ハナ'); for (const q of [e, h]) await joinParty(w4, d, q); const st = () => [d, e, h].map((b) => itemCount(b.s.char, 'star_shard')), was = st();
    await go([d, e, h], C16C_MAP.cave, { x: 21, y: 34 }, { x: 24, y: 34 }); assert.ok(d.s.char.flags[C16C.cave]); assert.deepEqual(st().map((n, i) => n - was[i]), [0, 14, 0]); assert.ok(!e.s.char.flags[C16C_MARK.on]);
    await go([d, e, h], C16C_MAP.hall, { x: 22, y: 36 }, { x: 22, y: 33 }); assert.deepEqual(st().map((n, i) => n - was[i]), [16, 30, 16]);
    const w5 = fixedWorld(15734), z = await person(w5, 'ソラ', C16C_LINE.slice(0, 3)), n5 = itemCount(z.s.char, 'star_shard'); await slope([z]); assert.equal(itemCount(z.s.char, 'star_shard') - n5, 14); assert.ok(!z.s.char.flags[C16C_MARK.on]);
    say({ apart: 1, far, near, stuck });
  }
}
const C16B_OBJ_NEXT = () => C16C_OBJ.go;
void H; void R; void I;
if (process.argv[2]) await main(process.argv[2]);
