// 第5部 第2章 第4幕を 幕を 開けた 形で 通す（node --import ./test/c16-open-hook.mjs test/c16d-play.mjs [one|two|four|drum|cut|lose|name]。test/c16d-a.test.js から べつの node で）
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { place, stepOn, talkTo, examine, fixedWorld } from './c9a-play.js';
import { step, quiet, stride, joinParty } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { C16A_LINE, C16A_MAP } from '../public/js/shared/maps/c16a-flags.js';
import { C16B_LINE, C16B_MAP } from '../public/js/shared/maps/c16b-flags.js';
import { C16C_LINE, C16C_MAP } from '../public/js/shared/maps/c16c-flags.js';
import { C16B_MARK } from '../public/js/shared/maps/c16b-names.js';
import { C16C_MARK } from '../public/js/shared/maps/c16c-names.js';
import { HALL_POS16B } from '../public/js/shared/maps/c16b-rows.js';
import { HALL_POS16C } from '../public/js/shared/maps/c16c-rows.js';
import { C16D, C16D_LINE, C16D_MAP, C16D_BATTLE } from '../public/js/shared/maps/c16d-flags.js';
import { C16D_MARK } from '../public/js/shared/maps/c16d-names.js';
import { ROOT_POS16D as R, FOREST_POS16D as F, SWAMP16D as W, HEART_POS16D as H, DOOR_POS16D as O, VALLEY_POS16D as VP } from '../public/js/shared/maps/c16d-rows.js';
import { PART5_C17A_OPEN } from '../public/js/shared/maps/c17a-flags.js';
import { C16D_OBJ, objective16d } from '../public/js/shared/data/c16d-objective.js';
import { BEAT16, EV16 } from '../public/js/shared/world/qv-scenes-c16d.js';
import { sceneSnap } from '../public/js/shared/world/qv-scenes.js';
import { itemCount } from '../public/js/shared/stats.js';
import { runSteps } from '../public/js/shared/world/scripts.js';
import { buddyAt } from '../public/js/shared/world/c15a-steps.js';

const BOSS = C16D_BATTLE.hiemoe; FIXED_ENCOUNTERS[BOSS] ||= { group: [['pururin', 1]], canFlee: false }; // 戦いは 戦いの 係の 物
const { root: ROOT, forest: FOREST, heart: HEART, door: DOOR } = C16D_MAP;
export const BEFORE = [...C15D_LINE, ...C16A_LINE, ...C16B_LINE, C16B_MARK.root, C16B_MARK.calm, ...C16C_LINE, C16C_MARK.root, C16C_MARK.calm];
const say = (o) => console.log(JSON.stringify({ ok: true, ...o }));
const scene = (w, c, id) => w.qvScenes?.get(`${c.id}:${id}`), sec = (w, t0) => Math.round((w.now() - t0) / 1000);
const person = async (w, name, flags = []) => { const P = await player15(w, name, 'c15_act2', [...BEFORE, ...flags]); P.bot.s.repelUntil = w.now() + 1e9; return P.bot; };
const all = async (bots, map, x, y, dir = 'down') => { for (const [i, b] of bots.entries()) await place(b, map, x + (i % 3), y, dir, { bots: bots.filter((q) => q !== b) }); };
const go = async (bots, map, near, p, opts = {}) => { await all(bots, map, near.x, near.y); await stepOn(bots[0], p.x, p.y, { bots: bots.slice(1), ...opts }); await quiet(bots[0].world, bots); };
const obj = (c) => assert.equal(c.objective, objective16d((k) => !!c.flags[k]));
const texts = (b) => b.msgs.filter((m) => m.t === 'script').flatMap((m) => m.steps).filter((q) => q[0] === 'say').map((q) => String(q[2]));

// 根の 口から 下りる（red の 人・blue の 人）→ 合わせ目
async function down(red, blue) {
  const bots = [...red, ...blue], w = bots[0].world, c = bots[0].s.char;
  for (const [l, map, q, inn] of [[red, C16B_MAP.hall, HALL_POS16B.root, R.redIn], [blue, C16C_MAP.hall, HALL_POS16C.root, R.blueIn]]) for (const b of l) { await place(b, map, q.x, q.y + 1, 'up', { bots: bots.filter((x) => x !== b) }); await stepOn(b, q.x, q.y, { bots: bots.filter((x) => x !== b) }); assert.equal(b.s.map, ROOT, '根の 口から 下りる'); assert.ok(Math.abs(b.s.x - inn.x) < 2, '自分の 山の 側'); }
  const z = red.length ? R.redScene : R.blueScene; await stepOn(bots[0], z.x + 5, z.y, { bots: bots.slice(1) }); await quiet(w, bots); assert.ok(c.flags[C16D.start], '題'); obj(c);
  for (const [i, b] of red.entries()) await place(b, ROOT, 17 + i, 34, 'down', { bots }); for (const [i, b] of blue.entries()) await place(b, ROOT, 27 + i, 34, 'down', { bots });
  await stepOn(bots[0], red.length ? 18 : 28, 37, { bots: bots.slice(1) }); await quiet(w, bots); assert.ok(c.flags[C16D.meet], '合わせ目');
  const t = texts(bots[0]).join(); assert.equal(t.includes('向こうから、人影が来る'), !!(red.length && blue.length)); assert.equal(t.includes('もう一本、別の根が'), !(red.length && blue.length)); obj(c);
}
// 暗い 沢。mode 'blind' … まっすぐ 下へ 行くだけ（落ちる → ねずみの 足跡を 行く）・'know' … 道を 知って いる
async function swamp(bots, walker, mode) {
  const w = bots[0].world, c = bots[0].s.char, hp = walker.s.char.hp;
  await go(bots, FOREST, { x: 20, y: 30 }, { x: 21, y: 32 }); assert.ok(c.flags[C16D_MARK.swamp], '沢'); obj(c);
  await all(bots, FOREST, 20, 34); await step(w, bots, 4); const g = () => scene(w, c, 'c16d_dark'), t0 = w.now(), idle = bots.filter((b) => b !== walker).map((b) => [b, b.s.x, b.s.y]); assert.ok(g(), '沢の 場面');
  let miss = 0, mouse = false; const way = W.cells.map(([x, y]) => ({ x: x + 0.5, y: y + 0.5 }));
  for (let k = 0; k < 6000 && !c.flags[C16D.dark]; k++) {
    const G = g(); if (G) { miss = G.st.miss; mouse ||= !!G.st.mouse; }
    if (!walker.s.busy && G) {
      const s = walker.s; let path;
      if (s.y > W.y1 + 0.9) path = [{ x: 23.5, y: 48.5 }];
      else if (mode === 'know' || G.st.mouse) { // 光って いる 所だけを とおって、いちばん 先へ（ねずみの 足跡）
        const lit = mode === 'know' ? new Set(way.keys()) : new Set(G.st.lit.keys()), at = way.findIndex((q) => Math.floor(q.x) === Math.floor(s.x) && Math.floor(q.y) === Math.floor(s.y));
        if (at < 0) path = s.y < W.y0 ? (Math.abs(s.x - way[0].x) > 0.1 ? [{ x: way[0].x, y: s.y }] : lit.has(0) ? [way[0]] : []) : [];
        else if (at >= way.length - 2) path = [{ x: way[at].x, y: 48.5 }];
        else { const from = new Map([[at, -1]]), q = [at]; for (const i of q) for (const j of lit) if (!from.has(j) && Math.abs(way[i].x - way[j].x) + Math.abs(way[i].y - way[j].y) === 1) { from.set(j, i); q.push(j); } let t = [...from.keys()].sort((x, y) => y - x)[0]; path = []; while (t >= 0) { path.unshift(way[t]); t = from.get(t); } if (path.length > 1) path.shift(); }
      } else path = [{ x: s.x, y: s.y + 2 }];
      if (path.length) stride(w, walker, path, 3);
    }
    await step(w, bots);
  }
  assert.ok(c.flags[C16D.dark], 'わたった'); await quiet(w, bots); assert.equal(walker.s.char.hp, hp, 'HPは へらない'); obj(c);
  for (const [b, x, y] of idle) assert.ok(Math.hypot(b.s.x - x, b.s.y - y) < 0.1, '動かない 人は 岸に いた まま');
  await step(w, bots, 50); assert.ok(!g()); const m = MAPS[FOREST], has = w.hasFlagFn(bots[0].s); assert.ok(W.cells.every(([x, y]) => !isBlocked(m, x, y, has)), '道が のこる');
  return { sec: sec(w, t0), miss, mouse };
}
// 太鼓。hit(b, g, t) … この コマで 打つか
export async function drum(bots, hit, max = 20000) {
  const w = bots[0].world, c = bots[0].s.char; for (const [i, b] of bots.entries()) { const q = H.drums[i % 4]; await place(b, HEART, q.x, q.y + 1, 'up', { bots: bots.filter((x) => x !== b) }); } await step(w, bots, 3);
  const g = scene(w, c, 'c16d_beat'); assert.ok(g, '太鼓の 場面'); const t0 = w.now(); let last = g.st.pw, k = 0;
  for (; k < max && g.st.pw < BEAT16.need; k++) { for (const [i, b] of bots.entries()) if (hit(i, g)) { const q = H.drums[i % 4]; b.send({ t: 'interact', kind: 'tile', x: q.x, y: q.y }); } await step(w, bots); assert.ok(g.st.pw >= last, 'へらない'); last = g.st.pw; assert.ok(!bots.some((b) => b.s.busy) || g.st.pw >= BEAT16.need, '打つ 間は 止まらない'); }
  assert.ok(g.st.pw >= BEAT16.need, '満ちた'); return sec(w, t0);
}
const LONG = BEAT16.u * 4;
export const onBeat = (late = 0) => { const was = new Map(); return (i, g) => { const p = g.t - late, n = Math.floor(p / LONG) * 4 + EV16.filter((e) => ((p % LONG) + LONG) % LONG >= e.t).length; const hit = p > 0 && was.has(i) && was.get(i) !== n; was.set(i, n); return hit; }; };
const mash = () => { let k = 0; return () => ++k % 3 === 0; };
async function end(bots, { name, first = null } = {}) {
  const w = bots[0].world, c = bots[0].s.char; for (const b of bots) if (name !== undefined) b.landText = name;
  await quiet(w, bots); for (const f of [C16D.beat, C16D.side, C16D_MARK.calm, C16D.boss, C16D.name]) assert.ok(c.flags[f], f); assert.ok(bots.every((b) => b.s.map === HEART), '広間へ もどる'); obj(c); assert.equal(buddyAt(w, bots[0].s) || Math.max(...bots.map((b) => buddyAt(w, b.s))), 5, '相棒 5段め');
  if (first) first();
  await go(bots, HEART, { x: 21, y: 7 }, { x: 22, y: 5 }); assert.equal(bots[0].s.map, HEART);
  await stepOn(bots[0], 22, 0, { bots: bots.slice(1) }); assert.equal(bots[0].s.map, DOOR); await go(bots, DOOR, { x: 14, y: 26 }, { x: 15, y: 24 }); assert.ok(c.flags[C16D.act4], '第2章 完'); obj(c); if (!PART5_C17A_OPEN) assert.equal(c.objective, C16D_OBJ.act4);
  const t = texts(bots[0]); assert.ok(t.at(-1).includes('中からだった') || !/ノクト|スピカ/.test(t.slice(t.findIndex((q) => q.includes('中からだった'))).join()), 'とびらの あとは だれも 話さない');
}
export async function whole(red, blue, { mode = 'blind', walker = 0, hit = onBeat(), name } = {}) {
  const bots = [...red, ...blue], w = bots[0].world, c = bots[0].s.char, t0 = w.now();
  await down(red, blue);
  await go(bots, FOREST, { x: 28, y: 6 }, { x: 28, y: 9 }); assert.ok(c.flags[C16D.forest], '光る 森'); obj(c);
  const s = await swamp(bots, bots[walker], mode);
  await go(bots, HEART, { x: 6, y: 28 }, { x: 9, y: 29 }); assert.ok(c.flags[C16D.heart], '心ぞう'); obj(c);
  for (const b of bots) if (name !== undefined) b.landText = name;
  const beat = await drum(bots, hit); await end(bots, { name });
  for (const f of C16D_LINE) assert.ok(c.flags[f], f);
  return { swamp: s, beat, sec: sec(w, t0), names: [w.data.names.mt_red.n, w.data.names.mt_blue.n] };
}
const cut = (b) => { b.queue = []; b.world.disconnect(b.s, b.conn); };
const back = async (b) => { const n = new Bot(b.world, b.name); await n.login(); n.send({ t: 'play', id: b.s.char.id }); n.landText = b.landText; n.s.repelUntil = 1e15; return n; };
// 話が txt の 所まで 進んだら 止まる
async function until(w, bots, ok, max = 6000) { for (let k = 0; k < max; k++) { if (ok()) return true; await step(w, bots); } return false; }
const sawStep = (b, f) => b.msgs.some((m) => m.t === 'script' && m.steps.some(f)), saw = (b, txt) => sawStep(b, (q) => q[0] === 'say' && String(q[2]).includes(txt));

async function main(mode) {
  if (mode === 'one') {
    const w = fixedWorld(15801), b = await person(w, 'ソラ'), r = await whole([b], []); assert.ok(r.swamp.mouse, 'ねずみが 先に 立つ'); assert.deepEqual(r.names, ['ほかほか山', 'ひえひえ山'], '何も 書かなければ 案の 1組'); assert.equal(b.asked.at(-1)[1].pair, 'mt_blue');
    for (const [m, id] of [[FOREST, 'c16d_nap'], [HEART, 'c16d_sleeper'], [C16A_MAP.valley, 'c16a_doko']]) await talkTo(b, m, id, 0); assert.ok(saw(b, '三人で合奏'));
    await place(b, DOOR, O.door.x, O.door.y + 1); await examine(b, O.door.x, O.door.y); await place(b, HEART, H.heart.x, H.heart.y + 1); await examine(b, H.heart.x, H.heart.y); assert.ok(saw(b, 'こっちの胸の音')); say(r);
    const w2 = fixedWorld(15802), q = await person(w2, 'ソラ'); say(await whole([], [q], { mode: 'know' })); // 青い 山から
  }
  if (mode === 'two') { const w = fixedWorld(15803), a = await person(w, 'ソラ'), b = await person(w, 'ママ'); await joinParty(w, a, b); const r = await whole([a], [b], { walker: 1, name: 'ドンガラ山|ドコドコ山' }); assert.deepEqual(r.names, ['ドンガラ山', 'ドコドコ山']); assert.equal(Object.keys(w.data.names.mt_red).sort().join(), 'by,ch,n,t', '名前の 形は 今までと 同じ'); assert.ok(!a.s.busy && !b.s.busy); say(r); }
  if (mode === 'four') { const w = fixedWorld(15804), L = []; for (const n of ['ソラ', 'ママ', 'ハナ', 'リク']) L.push(await person(w, n)); for (const b of L.slice(1)) await joinParty(w, L[0], b); say(await whole(L.slice(0, 2), L.slice(2), { walker: 3 })); }
  if (mode === 'drum') {
    // 打ち方で くらべる: ぴったり・ずっと ずれて いる・れんだ・何も しない（ずれても やり直しは なし・必ず 進む）
    const out = {}; for (const [k, hit] of [['ぴったり', () => onBeat()], ['ずれ', () => onBeat(310)], ['れんだ', mash], ['見てるだけ', () => () => false]]) { const w = fixedWorld(15805), b = await person(w, 'ソラ', C16D_LINE.slice(0, 5)); out[k] = await drum([b], hit()); await end([b]); }
    const w = fixedWorld(15806), L = []; for (const n of ['ソラ', 'ママ', 'ハナ', 'リク']) L.push(await person(w, n, C16D_LINE.slice(0, 5))); for (const b of L.slice(1)) await joinParty(w, L[0], b); out['4人'] = await drum(L, onBeat());
    say({ out });
  }
  if (mode === 'cut') {
    const five = C16D_LINE.slice(0, 5);
    // ア 太鼓の とちゅうで 切れて、組の 場面が 消えても、3分の1の 印から
    { const w = fixedWorld(15810), b = await person(w, 'ソラ', [...five, C16D_MARK.b1]); await place(b, HEART, H.drums[2].x, H.drums[2].y + 1); await step(w, [b], 2); const g = scene(w, b.s.char, 'c16d_beat'); assert.ok(g.st.pw >= BEAT16.need / 3 - 0.01); }
    // イ 印の どこからでも つづきに なる（そろった あと・となりに 立った あと・勝った あと・名前の 前）
    for (const [fl, no] of [[[C16D.beat], []], [[C16D.beat, C16D.side], []], [[C16D.beat, C16D.side, C16D_MARK.calm], [BOSS]], [[C16D.beat, C16D.side, C16D_MARK.calm, C16D.boss], [BOSS]]]) { const w = fixedWorld(15811), b = await person(w, 'ソラ', [...five, ...fl]), fought = []; await place(b, HEART, 22, 34); await stepOn(b, 22, 31, { fought }); await quiet(w, [b]); assert.ok(b.s.char.flags[C16D.name], fl.at(-1)); for (const id of no) assert.ok(!fought.includes(id), 'もう 戦わない'); }
    // ウ 谷で 名前の 前に 切れて、谷に いる 人も
    { const w = fixedWorld(15812), b = await person(w, 'ソラ', C16D_LINE.slice(0, 8)); await place(b, C16A_MAP.valley, 36, 33); await stepOn(b, 36, 30, {}); await quiet(w, [b]); assert.ok(b.s.char.flags[C16D.name]); assert.equal(b.s.map, HEART); }
    // エ 2人: 場面の いろいろな 所で リーダーが 切れる → 家族は 25びょうで 自由に → もどったら つづき
    for (const txt of ['目が開いた', 'いつもの、後ろじゃなくて', '長い長い息', '上、見て', '並べて書いた']) {
      const w = fixedWorld(15813, { offline: false }); let a = await person(w, 'ソラ', [...five, C16D.beat]); const b = await person(w, 'ママ'); await joinParty(w, a, b);
      await place(a, HEART, 22, 33, 'up', { bots: [b] }); await place(b, HEART, 23, 33, 'up', { bots: [a] }); a.send({ t: 'move', x: 22.5, y: 31.5, dir: 'up', moving: true, seq: a.s.posSeq });
      assert.ok(await until(w, [a, b], () => saw(a, txt)), txt); cut(a); await until(w, [b], () => !b.s.busy, 700); assert.ok(!b.s.busy, `${txt}: 家族は 自由に`); a = await back(a);
      await quiet(w, [a, b]); if (!a.s.char.flags[C16D.name]) { const m = a.s.map === C16A_MAP.valley ? [36, 33, 30] : [22, 34, 31]; await place(a, a.s.map === C16A_MAP.valley ? a.s.map : HEART, m[0], m[1], 'up', { bots: [b] }); await stepOn(a, m[0], m[2], { bots: [b] }); await quiet(w, [a, b]); }
      assert.ok(a.s.char.flags[C16D.name], `${txt}: つづき`); assert.ok(w.data.names.mt_red && w.data.names.mt_blue); assert.ok(!a.s.busy && !b.s.busy && !w.runs.size);
    }
    // オ 名前を えらばれた 人が 切れる → 片方だけに ならない・始めた 人が 代わりに
    { const w = fixedWorld(15814, { offline: false }), a = await person(w, 'ソラ', C16D_LINE.slice(0, 8)), b = await person(w, 'ママ'); await joinParty(w, a, b); a.choice = 1; b.landText = () => { throw new Error('答える 前に 切れる'); }; a.landText = 'アア山|イイ山';
      await place(a, HEART, 22, 33, 'up', { bots: [b] }); await place(b, HEART, 23, 33, 'up', { bots: [a] }); const orig = b.onMsg.bind(b); let gone = false; b.onMsg = (m) => { if (m.t === 'script' && m.steps.some((q) => q[0] === 'nameLand') && !m.spectator) { gone = true; return; } orig(m); };
      a.send({ t: 'move', x: 22.5, y: 31.5, dir: 'up', moving: true, seq: a.s.posSeq }); assert.ok(await until(w, [a, b], () => gone), 'ママの 番'); assert.ok(!w.data.names?.mt_red && !w.data.names?.mt_blue); cut(b); assert.ok(await until(w, [a], () => a.s.char.flags[C16D.name] && !a.s.busy)); assert.deepEqual([w.data.names.mt_red.n, w.data.names.mt_blue.n, w.data.names.mt_red.by], ['アア山', 'イイ山', 'ソラ']); }
    // カ 沢の 中で 切れても、岸から
    { const w = fixedWorld(15815), b = await person(w, 'ソラ', [...C16D_LINE.slice(0, 3), C16D_MARK.swamp]); w.placeSession(b.s, FOREST, 40.5, 41.5, 'down', true); await step(w, [b], 6); assert.ok(b.s.y < W.y0 || W.cells.some(([x, y]) => x === Math.floor(b.s.x) && y === Math.floor(b.s.y)) || b.s.y > W.y1 + 1, '沢の 中に とり残されない'); }
    say({ cut: 1 });
  }
  if (mode === 'door') {
    const two = async (seed, fl) => { const w = fixedWorld(seed), a = await person(w, 'ソラ', fl), b = await person(w, 'ママ'); await joinParty(w, a, b); return [w, a, b]; }, eight = [...C16D_LINE.slice(0, 9)], SEEN = C16D_MARK.seen;
    const bag = (b) => ['star_shard', 'land_shard'].map((id) => itemCount(b.s.char, id)), saw = (b) => texts(b).filter((q) => q.includes('中からだった')).length, up = async (w, a, bots) => { await place(a, DOOR, 14, 26, 'up', { bots: bots.filter((q) => q !== a) }); await stepOn(a, 15, 24, { bots: bots.filter((q) => q !== a) }); await quiet(w, bots); };
    { // 呼ぶ → 来る → いっしょに 見る
      const [w, a, b] = await two(15840, eight); a.choice = 0; b.choice = 0; await place(b, C16A_MAP.valley, 36, 33); await up(w, a, [a, b]); assert.ok(!a.s.char.flags[C16D.act4]); assert.equal(b.s.map, DOOR, '呼ばれて 来た'); assert.ok(a.s.y > 25);
      const n = [bag(a), bag(b)]; await up(w, a, [a, b]); assert.ok(a.s.char.flags[C16D.act4]); assert.deepEqual([saw(a), saw(b)], [1, 1]); assert.ok(a.s.char.flags[SEEN] && b.s.char.flags[SEEN]); assert.deepEqual([bag(a), bag(b)], n.map((l) => l.map((q) => q + 20)));
      await up(w, a, [a, b]); await up(w, b, [a, b]); assert.deepEqual([saw(a), saw(b)], [1, 1], '2回は 出ない');
    }
    { // 先に 見る → 来なかった 人は 後で 自分で 見られる（品は 1回だけ）
      const [w, a, b] = await two(15841, eight); a.choice = 1; await place(b, C16A_MAP.valley, 36, 33); const n = [bag(a), bag(b)]; await up(w, a, [a, b]); assert.ok(a.s.char.flags[C16D.act4]); assert.deepEqual([saw(a), saw(b)], [1, 0]); assert.equal(b.s.map, C16A_MAP.valley);
      const m = [bag(a), bag(b)]; assert.deepEqual(m, n.map((l) => l.map((q) => q + 20))); assert.ok(!b.s.char.flags[SEEN]);
      await up(w, b, [a, b]); assert.deepEqual([saw(a), saw(b)], [1, 1]); assert.ok(b.msgs.some((q) => q.t === 'script' && q.steps.some((z) => z[0] === 'chapter' && z[2] === '完'))); assert.ok(b.s.char.flags[SEEN]); await up(w, b, [a, b]); assert.deepEqual([saw(a), saw(b)], [1, 1]); assert.deepEqual([bag(a), bag(b)], m); assert.ok(!b.s.char.flags[C16D.act4], '自分の 物語は そのまま');
    }
    { // 太鼓: 家族が 話を 読んで いる 間は 始まらない・読んで いる 人の 画面には 何も 重ねない・2分で 始まる
      const hold = new Map(), read = (w, b) => { hold.set(b, b.onMsg); const o = b.onMsg.bind(b); b.onMsg = (m) => { if (m.t !== 'script') o(m); }; runSteps(w, b.s, [['say', null, '長い話']]); assert.equal(b.s.busy, 'script'); }, done = (w, b) => { b.onMsg = hold.get(b); const r = w.runs.get(b.s.runId); b.send({ t: 'ack', runId: r.id, n: r.n }); };
      const [w, a, b] = await two(15842, C16D_LINE.slice(0, 5)), g = () => scene(w, a.s.char, 'c16d_beat'); assert.ok(a.s.char.flags[C16D.heart]); read(w, b); w.placeSession(b.s, HEART, H.drums[1].x + 0.5, H.drums[1].y + 1.5, 'up', true); await place(a, HEART, H.drums[0].x, H.drums[0].y + 1); 
      await step(w, [a, b], 20 * 30); assert.ok(g() && !g().st.go); assert.equal(g().st.pw, 0); a.send({ t: 'interact', kind: 'tile', x: H.drums[0].x, y: H.drums[0].y }); assert.equal(g().st.pw, 0); assert.match(sceneSnap(w, a.s).h.s, /待とう/); const q = sceneSnap(w, b.s); assert.ok(!q.o.length && !q.h && !q.p);
      done(w, b); await step(w, [a, b], 8); assert.ok(g().st.go); assert.ok(sceneSnap(w, a.s).o.length); read(w, b); await step(w, [a, b], 200); assert.ok(g().st.pw > 0); const z = sceneSnap(w, b.s); assert.ok(!z.o.length && !z.h && z.x.length === 1 && sceneSnap(w, a.s).o.length === 1); done(w, b);
      const [w2, c, d] = await two(15843, C16D_LINE.slice(0, 5)); read(w2, d); w2.placeSession(d.s, HEART, H.drums[1].x + 0.5, H.drums[1].y + 1.5, 'up', true); await place(c, HEART, H.drums[0].x, H.drums[0].y + 1);  await step(w2, [c, d], 20 * 125); assert.ok(scene(w2, c.s.char, 'c16d_beat').st.go, '2分で 始まる'); done(w2, d);
      const [w3, e, f] = await two(15844, [...C16D_LINE.slice(0, 3), C16D_MARK.swamp]); read(w3, f); w3.placeSession(f.s, FOREST, 21.5, 34.5, 'up', true); await place(e, FOREST, 20, 34);  await step(w3, [e, f], 20 * 60); const G = scene(w3, e.s.char, 'c16d_dark'); assert.ok(!G.st.mouse && G.st.t < 1000, '暗い 沢も'); done(w3, f); await step(w3, [e, f], 20 * 47); assert.ok(G.st.mouse);
    }
    say({ door: 1 });
  }
  if (mode === 'lose') { const w = fixedWorld(15820), b = await person(w, 'ソラ', C16D_LINE.slice(0, 6)); await place(b, HEART, 22, 34); await stepOn(b, 22, 31, { lose: (k) => k === BOSS }); await quiet(w, [b]); assert.ok(b.s.char.flags[C16D.side] && !b.s.char.flags[C16D_MARK.calm]); await place(b, HEART, 22, 34); const n = b.msgs.length; await stepOn(b, 22, 31); await quiet(w, [b]); assert.ok(b.s.char.flags[C16D.name], '2回めで'); const t = JSON.stringify(b.msgs.slice(n)); assert.ok(t.includes('まだ、自分のしっぽ') && !t.includes('いつの間に'), '短い 始まり'); say({ lose: 1 }); }
  if (mode === 'name') {
    const run = async (text, before = {}) => { const w = fixedWorld(15830), b = await person(w, 'ソラ', C16D_LINE.slice(0, 8)); w.data.names = { ...(w.data.names || {}), ...before }; let n = 0; b.landText = () => (Array.isArray(text) ? text[Math.min(n++, text.length - 1)] : text); await place(b, HEART, 22, 34); await stepOn(b, 22, 31); await quiet(w, [b]); assert.ok(b.s.char.flags[C16D.name]); return [w.data.names.mt_red.n, w.data.names.mt_blue.n, b]; };
    assert.deepEqual((await run('ドン山|ドコ山')).slice(0, 2), ['ドン山', 'ドコ山']); assert.deepEqual((await run('ポカ山|')).slice(0, 2), ['ポカ山', 'ひえひえ山']); assert.deepEqual((await run(['同じ山|同じ山', 'アア山|イイ山'])).slice(0, 2), ['アア山', 'イイ山']);
    const e = (n) => ({ n, by: 'パパ', t: 1, ch: 0 }); assert.deepEqual((await run(['谷の名|イイ山', 'アア山|イイ山'], { valley1: e('谷の名') })).slice(0, 2), ['アア山', 'イイ山'], 'ほかの 場所と 同じ 名前');
    assert.deepEqual((await run('アア山|イイ山', { mt_red: e('先の山') })).slice(0, 2), ['先の山', 'イイ山'], '片方だけ ある 時は、ない 方だけ'); const [p, q, b] = await run('アア山|イイ山', { mt_red: e('先の山'), mt_blue: e('先の青山') }); assert.deepEqual([p, q], ['先の山', '先の青山']); assert.ok(!b.asked?.some(([k]) => k === 'mt_red')); say({ name: 1 });
  }
}
void VP;
if (process.argv[2]) await main(process.argv[2]);
