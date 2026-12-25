// 第5部 第1章 第4幕を 幕を 開けた 形で 通す（node --import ./test/c15a-open-hook.mjs test/c15d-play.mjs [story|cut|wait|lost]。test/c15d-a.test.js から べつの node で）
import assert from 'node:assert/strict';
import { MAPS } from '../public/js/shared/maps/index.js';
import { addItem } from '../public/js/shared/stats.js';
import { upgradeSave } from '../public/js/shared/world/save.js';
import { Bot } from './helpers.js';
import { player15 } from './c15a-play.js';
import { place, stepOn, talkTo, examine, fixedWorld, play } from './c9a-play.js';
import { step, quiet, stride, pathTo, joinParty } from './qb-helpers.js';
import { C15C_LINE, C15C_MAP } from '../public/js/shared/maps/c15c-flags.js';
import { C15D, C15D_LINE, C15D_MAP, C15D_BATTLE, C15D_SHOP } from '../public/js/shared/maps/c15d-flags.js';
import { C15D_MARK, C15D_MISSED } from '../public/js/shared/maps/c15d-names.js';
import { BONE_POS15D as B, DEEP_POS15D as E, RUN_POS15D as R } from '../public/js/shared/maps/c15d-rows.js';
import { SHADE15D, inShade15d } from '../public/js/shared/c15d-shade.js';
import { RIDE_WAIT } from '../public/js/shared/world/qv-scenes-c15d.js';
import { sceneUse, sceneSnap } from '../public/js/shared/world/qv-scenes.js';
import { objective15d } from '../public/js/shared/data/story-c15d.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { C15D_MEMORY, C15D_FUN, C15D_SHOP_ADD } from '../public/js/shared/data/items-c15d.js';

const scene = (w, c, id) => w.qvScenes?.get(`${c.id}:${id}`);
const FL = [...C15C_LINE, 'c15b_start', 'c15b_boss', 'c15_act2', 'c15c_w9', ...[1, 2, 3, 4, 5].map((n) => `c15c_sig${n}`), 'c15c_j1', 'c15c_j5'];
const inv = (c) => JSON.stringify([c.bag, c.items, c.gear, c.equip]);
export const count = (c, id) => inv(c).split(`"${id}"`).length - 1;
export async function family(seed, n, flags = []) {
  const world = fixedWorld(seed), L = [];
  for (let i = 0; i < n; i++) L.push(await player15(world, ['ソラ', 'ハナ', 'リク', 'ユメ'][i], 'c15_act2', [...FL, ...flags]));
  for (const l of L) l.bot.s.repelUntil = world.now() + 1e9;
  for (const l of L.slice(1)) await joinParty(world, L[0].bot, l.bot);
  return { world, bots: L.map((l) => l.bot), c: L[0].bot.s.char };
}
const all = async (bots, map, x, y) => { for (const [i, b] of bots.entries()) await place(b, map, x, y + (i % 2), 'up', { bots: bots.filter((q) => q !== b) }); };
const go = async (bots, map, near, p) => { await all(bots, map, near.x, near.y); await stepOn(bots[0], p.x, p.y, { bots: bots.slice(1) }); await quiet(bots[0].world, bots); };
// 足音の 道: rush … かくれない / hide … かげで 待つ
export async function road(world, bots, c, how = 'hide') {
  await all(bots, C15D_MAP.bone, B.roadIn.x, B.roadIn.y); await step(world, bots, 3);
  const path = bots.map(() => null), t0 = world.now(); let found = 0, k = 0;
  for (; k < 9000 && !c.flags[C15D.hide]; k++) {
    const g = scene(world, c, 'c15d_hide'); if (g) found = g.st.found;
    for (const [i, b] of bots.entries()) {
      const s = b.s; if (s.busy || !g) continue;
      const st = g.st; let to = B.goal;
      if (how === 'hide' && st.ph !== 'rest') { if (inShade15d(s)) { path[i] = null; continue; } const q = SHADE15D.slice().sort((p, r) => Math.abs(p.x - s.x) - Math.abs(r.x - s.x))[0]; to = { x: Math.floor(q.x), y: Math.floor(q.y) }; }
      const key = `${to.x},${to.y}`; if (path[i]?.key !== key || Math.hypot(path[i].at.x - s.x, path[i].at.y - s.y) > 2) path[i] = { key, p: pathTo(world, s, to.x, to.y) || [] };
      path[i].at = { x: s.x, y: s.y }; stride(world, b, path[i].p, 5.6);
    }
    await step(world, bots);
  }
  await quiet(world, bots);
  return { how, n: bots.length, ok: !!c.flags[C15D.hide], sec: Math.round((world.now() - t0) / 1000), found };
}
export async function ride(world, bots, c) {
  const t0 = world.now(), path = bots.map(() => null);
  for (let k = 0; k < 6000 && !c.flags[C15D.clear]; k++) {
    for (const [i, b] of bots.entries()) { if (b.s.busy || !scene(world, c, 'c15d_ride')) continue; path[i] ||= pathTo(world, b.s, R.goal + 1, R.hill.y); if (Math.hypot((path[i][0]?.x ?? b.s.x) - b.s.x, (path[i][0]?.y ?? b.s.y) - b.s.y) > 3) path[i] = pathTo(world, b.s, R.goal + 1, R.hill.y); stride(world, b, path[i], 7.45); }
    await step(world, bots);
  }
  await quiet(world, bots);
  return Math.round((world.now() - t0) / 1000);
}
const V = C15C_MAP.village, seenObj = [];
export async function story(seed, n, { how = 'hide' } = {}) {
  const { world, bots, c } = await family(seed, n), b = bots[0], out = { n }, obj = () => { seenObj.push(c.objective); assert.equal(c.objective, objective15d((f) => !!c.flags[f])); };
  await go(bots, V, { x: 25, y: 42 }, { x: 27, y: 41 }); assert.ok(c.flags[C15D.start], '村の 朝'); obj();
  await go(bots, C15D_MAP.bone, { x: 20, y: 61 }, { x: 20, y: 59 }); assert.ok(c.flags[C15D_MARK.gate], '門'); obj();
  await go(bots, C15D_MAP.bone, { x: 20, y: 32 }, { x: 20, y: 30 }); assert.ok(c.flags[C15D_MARK.road], '足音'); obj();
  out.road = await road(world, bots, c, how); assert.ok(out.road.ok, '足音の 道'); obj();
  await go(bots, C15D_MAP.deep, { x: 23, y: 37 }, { x: 23, y: 34 }); assert.ok(c.flags[C15D.nest], '巣'); obj();
  await go(bots, C15D_MAP.bone, { x: 88, y: 31 }, { x: 88, y: 34 }); assert.ok(c.flags[C15D.egg], '卵'); obj();
  await go(bots, C15D_MAP.bone, { x: 110, y: 13 }, { x: 110, y: 10 }); assert.ok(c.flags[C15D_MARK.pack], '群れ'); obj();
  await go(bots, C15D_MAP.deep, { x: 23, y: 37 }, { x: 23, y: 34 }); assert.ok(c.flags[C15D.king], '王'); obj();
  await go(bots, C15D_MAP.deep, { x: 23, y: 34 }, { x: 23, y: 37 }); assert.ok(c.flags[C15D_MARK.up], '朝'); assert.ok(bots.every((q) => q.s.map === C15D_MAP.run)); obj();
  out.ride = await ride(world, bots, c);
  for (const f of C15D_LINE) assert.ok(c.flags[f], f); obj();
  for (const q of bots) { assert.equal(q.s.map, V, '村へ 帰る'); assert.equal(count(q.s.char, C15D_MEMORY), 1, 'お守りは 1人 1つ'); assert.ok(q.s.char.vehicles?.some((v) => v.startsWith('c15_buddy_ride')), '乗り物'); }
  out.sad = bots.map((q) => q.s.char.quests.c15dSad); out.name = world.data.names?.hill1?.n;
  return { world, bots, c, out };
}
async function main(mode) {
  if (mode === 'story') {
    for (const [n, how] of [[1, 'hide'], [3, 'rush']]) {
      const { world, bots, c, out } = await story(15600 + n, n, { how }), b = bots[0];
      if (n === 1) {
        // クリアの あと: 見た目の 品 6こ・もう一度 走る・村へ もどる
        for (const id of ['cook', 'rope', 'keeper']) await talkTo(b, V, `c15c_x_${id}`, 1);
        await place(b, C15D_MAP.bone, B.shell.x, B.shell.y + 1); await examine(b, B.shell.x, B.shell.y); await place(b, C15D_MAP.bone, B.skull.x, B.skull.y + 1); await examine(b, B.skull.x, B.skull.y);
        await talkTo(b, V, 'c15c_x_doko', 0); await quiet(world, bots); assert.equal(b.s.map, C15D_MAP.run); await step(world, bots, 4); assert.ok(scene(world, c, 'c15d_ride'), 'もう一度');
        const g = scene(world, c, 'c15d_ride'); let p = pathTo(world, b.s, R.goal + 1, R.hill.y); for (let k = 0; k < 3000 && !g.dead; k++) { if (!b.s.busy) stride(world, b, p, 7.45); await step(world, bots); } await quiet(world, bots);
        await talkTo(b, C15D_MAP.run, 'c15d_doko1', 1); await quiet(world, bots); assert.equal(b.s.map, V, '丘の ドコから 村へ');
        for (const id of C15D_FUN) assert.equal(count(c, id), 1, id);
        // 店・村と 谷の 行き来・お守りを 受け取れなかった 人（2回 もらえない）
        await talkTo(b, V, 'c15c_x_master', 0); assert.equal(b.s.openShop, C15D_SHOP, '店'); assert.ok(C15D_SHOP_ADD.every((id) => SHOPS[C15D_SHOP].items.includes(id))); b.send({ t: 'shopClose' }); await quiet(world, bots); b.s.openShop = null;
        c.quests.c15dFun &= ~(1 << C15D_FUN.length); c.items = c.items.filter((e) => e.id !== C15D_MEMORY); assert.equal(count(c, C15D_MEMORY), 0);
        for (let k = 0; k < 2; k++) { await talkTo(b, V, 'c15c_x_oodon', 0); await quiet(world, bots); assert.equal(b.s.map, C15D_MAP.bone, '谷の 入口へ'); assert.equal(count(c, C15D_MEMORY), 1, 'あとからでも 1つ'); await place(b, C15D_MAP.bone, 24, 70); await examine(b, 24, 69, 0); await quiet(world, bots); assert.equal(b.s.map, V, '村へ'); }
        for (const id of Object.keys((await import('../public/js/shared/maps/c15c-names.js')).C15C_FOLK)) await talkTo(b, V, `c15c_x_${id}`, 9);
        for (const k of ['c15d_king_npc', 'c15d_nestegg']) { await place(b, C15D_MAP.deep, 24, 22); b.send({ t: 'interact', kind: 'npc', id: k }); await play(b); }
      }
      console.log(JSON.stringify({ ok: true, ...out }));
    }
  }
  if (mode === 'cut') {
    // とちゅうで 切れても つづきから: 王の 戦いの あと・丘に 着いた あと・名前の あと
    for (const [fl, map, p, want] of [[[...C15D_LINE.slice(0, 4), C15D_MARK.pack, C15D_MARK.roar], C15D_MAP.deep, { x: 23, y: 34 }, C15D.king], [[...C15D_LINE.slice(0, 5), C15D_MARK.up, C15D_MARK.goal], C15D_MAP.run, { x: 200, y: 22 }, C15D.clear], [[...C15D_LINE.slice(0, 6), C15D_MARK.up, C15D_MARK.goal], C15D_MAP.run, { x: 12, y: 24 }, C15D.clear]]) {
      const { world, bots, c } = await family(15650, 1, fl), fought = []; await place(bots[0], map, p.x, p.y + 1); await stepOn(bots[0], p.x, p.y, { fought }); await quiet(world, bots);
      assert.ok(c.flags[want], want); assert.deepEqual(fought, []); if (want === C15D.clear) assert.equal(count(c, C15D_MEMORY), 1);
      console.log(JSON.stringify({ ok: true, want }));
    }
    // 負けても、道の 手前から また いどめる
    const { world, bots, c } = await family(15660, 1, [...C15D_LINE.slice(0, 4), C15D_MARK.pack]); await place(bots[0], C15D_MAP.deep, 23, 36); await stepOn(bots[0], 23, 34, { lose: (id) => id === C15D_BATTLE.king }); await quiet(world, bots);
    assert.ok(!c.flags[C15D.king]); await place(bots[0], C15D_MAP.deep, 23, 36); await stepOn(bots[0], 23, 34); await quiet(world, bots); assert.ok(c.flags[C15D.king], '2回めで 勝つ');
    console.log(JSON.stringify({ ok: true, want: 'retry' }));
  }
  if (mode === 'wait') {
    // 丘での 待ち: all … みんな 着いたら すぐ / solo … 1人も すぐ / idle … 動かない 人が いても 25びょうで、同じ 場面へ / gone … 切れた 人は 待たない（いっしょに 着いた 人は すぐ）
    for (const [i, how] of ['solo', 'all', 'idle', 'gone'].entries()) {
      const { world, bots, c } = await family(15670 + i, how === 'solo' ? 1 : 2, [...C15D_LINE.slice(0, 5), C15D_MARK.up]), [a, b] = bots;
      await all(bots, C15D_MAP.run, R.arrive.x, R.arrive.y); await step(world, bots, 4);
      const g = scene(world, c, 'c15d_ride'); assert.ok(g, '走る 場面');
      world.placeSession(a.s, C15D_MAP.run, R.goal + 1.5, R.hill.y + 0.5, 'right', true);
      if (how === 'all') { world.placeSession(b.s, C15D_MAP.run, R.goal - 40, R.hill.y + 0.5, 'right', true); await step(world, bots, 40); assert.ok(!a.s.busy, 'まだ 走って いる 人を 待つ'); }
      if (how === 'idle') {
        world.placeSession(b.s, C15D_MAP.run, R.line + 30, R.hill.y + 0.5, 'right', true);
        await step(world, bots, 5); const h = sceneSnap(world, a.s).h; assert.ok(h.s.includes(b.s.char.name) && /応援/.test(h.s) && h.n === 'あと1人', JSON.stringify(h));
        assert.ok(sceneUse(world, a.s)); assert.ok(g.pops.some((p) => p.text === 'もうちょっとだ！' && Math.abs(p.x - b.s.x) < 1)); assert.ok(sceneSnap(world, b.s).h.s.startsWith(`${a.s.char.name}「もうちょっとだ！`));
      }
      if (how === 'gone') { await step(world, bots, 20); assert.ok(!a.s.busy); world.goAway(b.s); assert.ok(b.s.away, '切れた'); }
      if (how === 'all') world.placeSession(b.s, C15D_MAP.run, R.goal + 1.5, R.hill.y + 1.5, 'right', true);
      const t0 = world.now(); while (!a.s.busy && world.now() - t0 < 60000) await step(world, bots);
      const ms = world.now() - t0; assert.ok(a.s.busy, `${how} 始まる`);
      if (how === 'idle') assert.ok(ms > RIDE_WAIT - 3000 && ms < RIDE_WAIT + 1500, `25びょう ${ms}`); else assert.ok(ms < 1500, `${how} すぐ ${ms}`);
      if (how === 'all' || how === 'idle') assert.ok(b.s.busy && b.s.runId === a.s.runId && b.s.x > R.goal - 8, '同じ 場面へ');
      await quiet(world, how === 'gone' ? [a] : bots); assert.ok(c.flags[C15D.clear], `${how} 最後まで`);
      console.log(JSON.stringify({ ok: true, how, ms }));
    }
  }
  if (mode === 'lost') {
    // 前の 版で、走る 朝の とちゅうに 羽・ルーラで 外へ 出て しまった 人: セーブ → 新しい 版で 入る → ルーラで 太鼓の村 → ドコ → 章の おわりまで
    const old = MAPS[C15D_MAP.run].noRura;
    const wing = (b) => { for (const s of b.world.sessions.values()) if (s.char) s.char.visited = { ...s.char.visited, town: true }; if (!count(b.s.char, 'return_wing')) addItem(b.s.char, 'return_wing', 1); MAPS[C15D_MAP.run].noRura = undefined; b.send({ t: 'menu', action: 'useItem', id: 'return_wing', place: 'town' }); MAPS[C15D_MAP.run].noRura = old; assert.equal(b.s.map, 'overworld', '前の 版では 出られた'); };
    // 自分で 村へ もどって、ドコに 話す（置く のでは なく、本当に ルーラと 歩き）
    const back = async (b, others = []) => {
      addItem(b.s.char, 'return_wing', 1);
      b.send({ t: 'menu', action: 'useItem', id: 'return_wing', place: V }); assert.equal(b.s.map, V, b.msgs.filter((m) => m.t === 'menuRes').pop()?.text);
      const n = MAPS[V].npcById.c15c_x_doko, p = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([x, y]) => pathTo(b.world, b.s, Math.floor(n.x) + x, Math.floor(n.y) + y)).find((q) => q); assert.ok(p, 'ドコの 所まで 歩ける');
      for (let k = 0; k < 900 && p.length; k++) { if (!b.s.busy) stride(b.world, b, p, 5.6); await step(b.world, [b, ...others]); }
      b.choice = 0; b.send({ t: 'interact', kind: 'npc', id: 'c15c_x_doko' }); await quiet(b.world, [b, ...others]); assert.equal(b.s.map, C15D_MAP.run, 'ドコが もどして くれる');
    };
    const end = (bots, c, why) => { for (const f of C15D_LINE) assert.ok(c.flags[f], `${why} ${f}`); for (const b of bots) { assert.equal(b.s.map, V, `${why} 村へ`); assert.equal(count(b.s.char, C15D_MEMORY), 1, `${why} お守り`); assert.ok(b.s.char.vehicles?.some((v) => v.startsWith('c15_buddy_ride')), `${why} 乗り物`); } console.log(JSON.stringify({ ok: true, why })); };
    const base = [...C15D_LINE.slice(0, 5), C15D_MARK.up];
    for (const [why, extra] of [['走る 前', []], ['丘に 着いた あと', [C15D_MARK.goal]], ['名前の あと', [C15D_MARK.goal, C15D.ride]], ['夜の あと', [C15D_MARK.goal, C15D.ride, C15D.act4]]]) {
      const { world, bots } = await family(15700, 1, [...base, ...extra]); await place(bots[0], C15D_MAP.run, R.arrive.x + 20, R.arrive.y); wing(bots[0]);
      const id = bots[0].s.char.id; bots[0].send({ t: 'quit' });
      const data = JSON.parse(JSON.stringify(world.data)); upgradeSave(data);
      const w2 = fixedWorld(15701, { data }), b = new Bot(w2, 'ソラ'); await b.login(); b.send({ t: 'play', id }); await quiet(w2, [b]); b.s.repelUntil = 1e15;
      const c = w2.data.characters[id]; assert.equal(b.s.map, 'overworld'); assert.ok(c.flags[C15D_MARK.up] && !c.flags[C15D.clear]);
      await back(b);
      if (extra.length) { await stepOn(b, Math.floor(b.s.x) + 1, Math.floor(b.s.y)); await quiet(w2, [b]); if (!c.flags[C15D.clear]) await ride(w2, [b], c); } else await ride(w2, [b], c);
      if (extra.includes(C15D.ride)) b.s.char.vehicles = [...(b.s.char.vehicles || []), 'c15_buddy_ride_red']; // くらは 名前の 時に もらって いる（しるしだけ 立てた ので）
      if (extra.includes(C15D.act4)) addItem(b.s.char, C15D_MEMORY, 1);
      end([b], c, why);
    }
    // 家族 2人（はなれて いる）: 手伝いの 人だけ・リーダーだけ・2人とも
    for (const [i, who] of ['手伝いだけ', 'リーダーだけ', '2人とも'].entries()) {
      const { world, bots, c } = await family(15710 + i, 2, base), [a, b] = bots; b.s.follow = false;
      await all(bots, C15D_MAP.run, R.arrive.x, R.arrive.y); await step(world, bots, 4); assert.ok(scene(world, c, 'c15d_ride'));
      const out = i === 0 ? [b] : i === 1 ? [a] : [a, b]; for (const q of out) wing(q); await step(world, bots, 20);
      for (const q of out) await back(q, bots.filter((o) => o !== q)); await step(world, bots, 4);
      assert.ok(bots.every((q) => q.s.map === C15D_MAP.run), who); await ride(world, bots, c); end(bots, c, who);
    }
    // リーダーが 外に いる 間に、手伝いの 人が 丘に 着いて しまった → リーダーは あとから 続きを 見て、おわりまで
    {
      const { world, bots, c } = await family(15720, 2, base), [a, b] = bots; b.s.follow = false;
      await all(bots, C15D_MAP.run, R.arrive.x, R.arrive.y); await step(world, bots, 4); wing(a); await step(world, bots, 4);
      world.placeSession(b.s, C15D_MAP.run, R.goal + 1.5, R.hill.y + 0.5, 'right', true); await step(world, bots, 400); await quiet(world, bots);
      out: if (c.flags[C15D.clear]) { await place(a, V, 23, 36); await talkTo(a, V, 'c15c_x_oodon', 0); await quiet(world, bots); } else { await back(a, [b]); if (!c.flags[C15D_MARK.goal]) { await ride(world, bots, c); break out; } if (!a.s.busy && !c.flags[C15D.clear]) await stepOn(a, Math.floor(a.s.x) + 1, Math.floor(a.s.y), { bots: [b] }); await quiet(world, bots); }
      assert.ok(!c.flags[C15D_MISSED], '見のがした 所は のこらない'); end([a], c, 'リーダーの いない 間に 丘');
    }
  }
}
await main(process.argv[2] || 'story');
