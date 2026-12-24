// 第4部 第3章 第4幕「わけあう日」（第148回 A役: 世界と 物語。第4部の 終わり）※ ネタバレ注意（物語の 中みを ためす）
// 招待状（c14d_start）→ 12人から 5人（c14d_g_*）→ 仕込み（c14d_invite → c14d_prep → c14d_dish）→ 谷の いちばん 下（c14d_deep）→ 大きな ほしがり（c14d_big）→ わけあう日（c14d_party → c14d_act4・c14_clear）
// 戦いの 中みは B班（test/c14d-b.test.js）。ここでは 決まった 戦いを テストの 中で すぐ 勝たせる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAPS, isBlocked, condOk, effectiveTile } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { PART4_C14D_OPEN, C14D, C14D_LINE, C14D_NEED, C14D_GUEST, C14D_GUEST_ON, C14D_GUEST_KEYS, C14D_BATTLE, C14D_GO_OBJ, C14D_END_OBJ, C14D_TRACKS, letterLevel } from '../public/js/shared/maps/c14d-flags.js';
import { PART5_C15A_OPEN, C15A_GO_OBJ } from '../public/js/shared/maps/c15a-flags.js';
import { C14D_MAP, C14D_NOW, C14D_FOOT, C14D_MARK, C14D_GUESTS, C14D_CHEST_IDS } from '../public/js/shared/maps/c14d-names.js';
import { DEEP_ROWS1, DEEP_ROWS2, DEEP_POS, YEARS14D, FOOT_POS14D, PARTY_POS } from '../public/js/shared/maps/c14d-rows.js';
import { C14A_LINE, C14A_GIFTS } from '../public/js/shared/maps/c14a-flags.js';
import { C14B_LINE, C14B_VERSES } from '../public/js/shared/maps/c14b-flags.js';
import { C14C_LINE, C14C_HOSHIS } from '../public/js/shared/maps/c14c-flags.js';
import { TOWN_POS14A } from '../public/js/shared/maps/c14a-rows.js';
import { PARTY_FOLK, PARTY_FILL } from '../public/js/shared/maps/c14d-folk.js';
import { DISH_SPOTS } from '../public/js/shared/maps/dish-table.js';
import { C13_KINGDOMS } from '../public/js/shared/maps/c13-flags.js';
import { C13D_LINE, C13D_NEED, C13D_ACT0 } from '../public/js/shared/maps/c13d-flags.js';
import { STORY_STEPS, SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { ch14Tables } from '../public/js/shared/data/story-c14.js';
import { applyCh14d, c14dScripts, objective14d, C14D_OBJ, C14D_OBJ_ALL, LAST_LINE14D, c14dStaleObjective, ARRIVE_KEYS, CH14D_STORY_SCRIPTS } from '../public/js/shared/data/story-c14d.js';
import { GUEST_PLAY, GUEST_TALK, GUEST_WRAP, INVITE_LEFT, INVITE_DONE } from '../public/js/shared/data/story-c14d-guests.js';
import { BOOKS14D } from '../public/js/shared/data/story-c14d-deep.js';
import { PARTY_TALK_14D } from '../public/js/shared/data/story-c14d-folk.js';
import { VEHICLES } from '../public/js/shared/data/vehicles.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { C9A_SPECIALS, C9A_NPC_LOOKS } from '../public/js/client/render/c9a-npc-art.js';
import { C9A_PAINTERS } from '../public/js/client/render/tiles-c9a.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { UPTO, flagsOf, said, addPlayer, place, stepOn, play, talkTo, touch, examine, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty } from './qb-helpers.js';
import { tickN } from './helpers.js';
import { playGuest, game14d } from './c14d-hands.js';

// 幕が 閉じて いる 間も、開いた 形の 台本で ためす
applyCh14d(SCRIPTS, STORY_SCRIPTS, { open: true });
assert.ok(FIXED_ENCOUNTERS[C14D_BATTLE.big]);

const hasOf = (l) => (f) => l.includes(f);
const PRE = [...UPTO(C13D_ACT0), ...C13_KINGDOMS.map((k) => k.start), ...C13D_NEED, ...C13D_LINE, ...C14A_LINE, ...C14A_GIFTS, ...C14B_LINE, ...C14B_VERSES, ...C14C_HOSHIS, ...C14C_LINE];
const G = (...k) => k.map((q) => C14D_GUEST[q]);
const FIVE = G('granny', 'donga', 'astel', 'mermaid', 'orca');
const upTo = (k) => C14D_LINE.slice(0, C14D_LINE.indexOf(C14D[k]) + 1);
const ctx = (flags, extra = {}) => ({ c: { name: 'ソラ', level: 155, quests: {}, items: [] }, name: 'ソラ', night: false, flag: (f) => !!flags[f], has: () => false, count: () => 0, partyChars: () => [{ name: 'ソラ', job: 'warrior' }], quest: () => 0, ...extra });
const flat = (q, out = []) => { for (const e of q || []) if (Array.isArray(e)) { if (typeof e[0] === 'string') out.push(e); if (e[0] === 'choice') for (const b of e[3]) flat(b, out); } return out; };
const FILES = ['maps/c14d-flags.js', 'maps/c14d-names.js', 'maps/c14d-rows.js', 'maps/c14d-folk.js', 'maps/c14d.js', 'data/story-c14d.js', 'data/story-c14d-guests.js', 'data/story-c14d-deep.js', 'data/story-c14d-folk.js', 'world/qv-scenes-c14d.js'].map((f) => `public/js/shared/${f}`).concat(['public/js/client/render/c14d-npc-x.js']);
async function player(world, name, extra = [], job = 'warrior') {
  const P = await addPlayer(world, name, C13D_ACT0, [...PRE, ...extra], job);
  P.c.objective = objective14d((f) => !!P.c.flags[f]);
  return P;
}
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const npcBlock = (m, x, y, has) => m.npcs.some((n) => n.solid && condOk(n.show, has) && (n.big ? Math.abs(x + 0.5 - n.x) < 1.5 && y <= Math.floor(n.y) && y >= Math.floor(n.y) - 1 : Math.floor(n.x) === x && Math.floor(n.y) === y));
function reach(m, starts, has) {
  const ok = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && !isBlocked(m, x, y, has) && !npcBlock(m, x, y, has) && !m.chestAt.has(y * m.w + x);
  const seen = new Set(starts.map((s) => s.y * m.w + s.x)), q = starts.map((s) => [s.x, s.y]);
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of D4) { const nx = x + dx, ny = y + dy, k = ny * m.w + nx; if (seen.has(k) || !ok(nx, ny)) continue; seen.add(k); q.push([nx, ny]); } }
  return { seen, ok };
}
const nextTo = (r, m, p) => D4.some(([dx, dy]) => r.seen.has((p.y + dy) * m.w + p.x + dx));
const seenAt = (r, m, p) => r.seen.has(p.y * m.w + p.x);
// 招待状の 遊びの 所へ
const goTo = async (bot, k, o = {}) => { const D = GUEST_PLAY[k], [x, y] = D.at || D.from; let p = [x, y]; const m = MAPS[D.map], has = (f) => !!bot.char.flags[f]; for (let r = 0; r < 4; r++) { const l = []; for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++) if (!isBlocked(m, xx, yy, has) && !m.warpAt.has(yy * m.w + xx)) l.push([xx, yy]); if (l.length) { p = l[0]; break; } } await place(bot, D.map, p[0], p[1], 'down', o); };

test('下じき: 名前の 約束・閉じて いる 間は 何も 始まらない・目標の 文と 行き先・仲間の ひとこと', () => {
  assert.deepEqual(C14D_LINE, ['c14d_start', 'c14d_invite', 'c14d_prep', 'c14d_dish', 'c14d_deep', 'c14d_big', 'c14d_party', 'c14d_act4', 'c14_clear']);
  assert.equal(C14D_NEED, 'c14_act3'); assert.equal(C14D_GUEST_KEYS.length, 12);
  assert.deepEqual([C14D_BATTLE.big, C14D_TRACKS.party, C14D_TRACKS.roll], ['c14d_big', 'c14d_party', 'c14d_roll']);
  assert.deepEqual([0, 3, 5, 9].map(letterLevel), [0.4, 0.6, 0.8, 1]);
  for (const f of C14D_LINE) assert.ok(!STORY_STEPS.includes(f));
  // 閉じた 形
  const old = Object.fromEntries(['c14a_musa', 'c14a_koji', 'elder', 'c12c_king', 'c14a_table1', 'c14a_big'].map((k) => [k, () => [['say', null, `前の ことば ${k}`]]]));
  const closed = c14dScripts(false, old), x = ctx(flagsOf(...PRE, ...C14D_LINE.slice(0, 6), C14D_MARK.fest));
  for (const k of Object.keys(old)) assert.deepEqual(closed[k](x), old[k](), k);
  for (const k of CH14D_STORY_SCRIPTS.filter((q) => q !== 'c14d_last_book')) assert.deepEqual(closed[k](x), [], k);
  // つつんだ 台本は、もとの「だれと 進むか」の 決まりを そのまま 引きつぐ（第2幕の 大皿は、おくれた 家族も 1人で 渡れる）
  const mk = () => Object.assign(() => [], { split: true, splitIf: () => 'さき', storyIf: () => 'はなし', sameMap: true });
  const kept = c14dScripts(false, { c14a_big: mk(), elder: mk(), c12c_king: mk() });
  for (const k of ['c14a_big', 'elder', 'c12c_king']) assert.ok(kept[k].split && kept[k].splitIf(x) && kept[k].storyIf(x) && kept[k].sameMap, k);
  const now = MAPS[C14D_NOW], has = hasOf(PRE);
  assert.ok(now.npcs.filter((n) => n.id.startsWith('c14d_')).every((n) => !condOk(n.show, has)));
  for (const g of now.gates.filter((q) => q.levels?.[0]?.[0]?.startsWith('c14d_'))) assert.ok(TILE_INFO[effectiveTile(now, g.x, g.y, has)], '前の 姿の まま');
  assert.ok(!now.triggers.some((t) => t.id.startsWith('c14d_') && condOk(t.show, has)) && !MAPS[C14D_FOOT].warps.some((w) => w.to.map === C14D_MAP.deep1 && condOk(w.show, has)));
  // 目標の 文: 一つずつ すすむ・行き先・仲間の ひとこと（4人）
  assert.equal(objective14d(hasOf([])), C14D_GO_OBJ);
  assert.equal(objective14d(hasOf([C14D.start])), INVITE_LEFT[0]);
  assert.equal(objective14d(hasOf([C14D.start, ...FIVE.slice(0, 4)])), INVITE_LEFT[4]);
  assert.equal(objective14d(hasOf([C14D.start, ...FIVE])), INVITE_DONE);
  for (const [k, t] of [['invite', 'invite'], ['prep', 'prep'], ['dish', 'dish'], ['deep', 'deep'], ['big', 'big'], ['act4', 'act4']]) assert.equal(objective14d(hasOf([...FIVE, ...upTo(k)])), C14D_OBJ[t], k);
  assert.equal(C14D_OBJ.act4, PART5_C15A_OPEN ? C15A_GO_OBJ : C14D_END_OBJ);
  const tb = ch14Tables(true, true, true, true), last = (l) => { const c = { flags: flagsOf(...l) }; return tb.progress.filter(([f]) => f(c)).at(-1)?.[1]; };
  for (const o of C14D_OBJ_ALL) {
    assert.ok(tb.targets[o]?.length, `行き先: ${o}`); assert.ok(['self', 'bold', 'kind', 'kid'].every((k) => tb.talk[o]?.[k]), `ひとこと: ${o}`);
    for (const t of tb.targets[o]) if (t.npc) assert.ok(Object.values(MAPS).some((m) => m.npcById[t.npc]), t.npc); else assert.ok(MAPS[t.map], t.map);
  }
  assert.equal(last(PRE), C14D_OBJ.go); assert.equal(last([...PRE, C14D.start, ...FIVE.slice(0, 2)]), INVITE_LEFT[2]); assert.equal(last([...PRE, C14D.start, ...FIVE]), INVITE_DONE);
  assert.equal(last([...PRE, ...FIVE, ...C14D_LINE]), C14D_OBJ.act4);
  if (!PART4_C14D_OPEN) assert.ok(!ch14Tables().targets[C14D_OBJ.invite]);
});

test('字の きまり・せりふの 長さ・言わない 事（影・正体・約束の わけ）・さいごの 1行は 1回だけ・飛ばせない 間・絵', () => {
  const listed = gameFiles();
  for (const f of FILES) { assert.ok(listed.some((q) => q.endsWith(f)), `kanji-check の 一覧: ${f}`); assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f); }
  const src = Object.fromEntries(FILES.map((f) => [f, readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, '').replace(/ \/\/ .*$/gm, '')]));
  const all = Object.values(src).join('\n'), lines = [...all.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]).filter((s) => /[ぁ-ん]/.test(s));
  // 影の ことは 1回だけ（しらべた 人にだけ）。歌の さいごの 1行も 1回だけ
  assert.deepEqual(lines.filter((s) => s.includes('影')), ['…影だ。']);
  assert.equal(all.split(LAST_LINE14D).length - 1, 1);
  for (const w of ['カイ', 'ソリトゥス', '正体', '精霊', '待っていた 気もち', '悪者', 'おまえのせい']) assert.ok(!lines.some((s) => s.includes(w)), w);
  // せりふは 3行まで・1行 26字くらいまで
  const say = [];
  const xs = [ctx(flagsOf(...PRE)), ctx(flagsOf(...PRE, C14D.start)), ctx(flagsOf(...PRE, C14D.start, ...Object.values(C14D_GUEST_ON))), ctx(flagsOf(...PRE, C14D.start, ...FIVE)), ctx(flagsOf(...PRE, ...FIVE, ...upTo('dish'))), ctx(flagsOf(...PRE, ...Object.values(C14D_GUEST), ...upTo('deep'), C14D_MARK.fest)), ctx(flagsOf(...PRE, ...FIVE, ...C14D_LINE, C14D_MARK.fest))];
  const S = c14dScripts(true, {});
  for (const f of Object.values(S)) for (const x of xs) say.push(...flat(f(x)).filter((q) => q[0] === 'say'));
  assert.ok(say.length > 300);
  for (const [, , t] of say) { const l = t.split('\n'); assert.ok(l.length <= 3 && l.every((q) => [...q].length <= 28), t); }
  // 大事な 場面の 間は ['wait']（ボタンで 飛ばない）
  assert.match(src['public/js/shared/data/story-c14d.js'], /\['wait', 3000\],[\s\S]*LAST_LINE14D[\s\S]*\['wait', 2600\],[\s\S]*\['wait', 3200, true\],/);
  assert.match(readFileSync(new URL('../public/js/client/ui/script.js', import.meta.url), 'utf8'), /case 'wait': if \(a\[1\]\) this\.closeDialog\(\); return wait\(a\[0\]\)/);
  // 絵: 使って いる 名前が ある
  for (const s of new Set([...all.matchAll(/'(c14dx_[a-z_0-9]+)'/g)].map((m) => m[1]).filter((q) => q !== 'c14dx_shade' && !/_$/.test(q)))) assert.ok(C9A_SPECIALS.includes(s), s);
  for (const f of [...PARTY_FOLK, ...PARTY_FILL]) if (/^c(9a|1[1-4])/.test(f.sprite)) assert.ok(C9A_SPECIALS.includes(f.sprite) || C9A_NPC_LOOKS[f.sprite], f.sprite);
  for (const id of Object.values(T).filter((n) => n >= 1241 && n <= 1281)) assert.ok(C9A_PAINTERS[id] && TILE_INFO[id], String(id));
});

test('谷の いちばん 下: 50年分の くぼみ・全部へ 行ける・さいごの 帳面を 読むまで 門は 開かない・場面の 線は よけられない・宝箱', () => {
  assert.equal(YEARS14D.flat().length, 50); assert.equal(Object.keys(BOOKS14D).length, 11);
  const ys = new Set();
  for (const [n, id] of [[1, C14D_MAP.deep1], [2, C14D_MAP.deep2]]) {
    const m = MAPS[id], P = DEEP_POS[n - 1], shut = hasOf([...PRE, C14D.dish]), open = hasOf([...PRE, C14D.dish, C14D.deep, C14D.big]);
    for (const a of m.actions) { const k = /^c14d_year(\d+)$/.exec(a.script); if (k) ys.add(+k[1]); assert.ok(SCRIPTS[a.script], a.script); }
    const r = reach(m, [P.arrive], open);
    for (const a of m.actions.filter((q) => condOk(q.show, open))) assert.ok(nextTo(r, m, a) || D4.some(([dx, dy]) => r.seen.has((a.y + dy * 2) * m.w + a.x + dx * 2)), `${id} ${a.script} ${a.x},${a.y}`);
    for (const c of m.chests) assert.ok(nextTo(r, m, c), c.id);
    for (const w of m.warps) assert.ok(r.seen.has(w.y * m.w + w.x), `${w.x},${w.y}`);
    if (n === 2) {
      const s = reach(m, [P.arrive], shut);
      assert.ok(nextTo(s, m, P.book) && !seenAt(s, m, { x: 12, y: P.scene.y }) && seenAt(r, m, { x: 12, y: P.scene.y }));
      const cut = reach({ ...m, chestAt: new Map([...m.chestAt, ...Array.from({ length: P.scene.w }, (_, i) => [P.scene.y * m.w + P.scene.x + i, 1])]) }, [P.arrive], open);
      assert.ok(!seenAt(cut, m, { x: 12, y: P.scene.y + 1 }), '場面の 線は よけられない');
      assert.ok(m.npcById.c14d_flask);
    }
  }
  assert.equal(ys.size, 50);
  assert.deepEqual([C14D_MAP.deep1, C14D_MAP.deep2].flatMap((id) => MAPS[id].chests.map((c) => c.id)), C14D_CHEST_IDS);
  assert.ok(DEEP_ROWS1.every((r) => r.length === 29) && DEEP_ROWS2.every((r) => r.length === 29));
  // 下り口: 一品を 決めるまでは 霧
  const f = MAPS[C14D_FOOT];
  for (const p of FOOT_POS14D.stair) { assert.ok(isBlocked(f, p.x, p.y, hasOf(PRE)) && !isBlocked(f, p.x, p.y, hasOf([...PRE, C14D.dish]))); }
  assert.ok(seenAt(reach(f, [{ x: 4, y: 2 }], hasOf([...PRE, C14D.dish])), f, FOOT_POS14D.stair[0]));
});

// ※ 場面の 間、ガリガン（qv_a9_host）は 台本が かくす ので 数えない
test('祭りの 村: 食卓・大皿・かざりが かわる・人は 道と 家の 戸を ふさがない・一品の お皿の 前が 空く・空いた 席は 四つの 国の 人・ことば', () => {
  const M0 = MAPS[C14D_NOW], m = { ...M0, npcs: M0.npcs.filter((n) => n.id !== 'qv_a9_host') }, A = TOWN_POS14A, tile = (x, y, l) => effectiveTile(m, x, y, hasOf(l));
  const FEST = [...PRE, ...C14D_LINE.slice(0, 6), C14D_MARK.fest];
  assert.equal(tile(17, 13, FEST), T.C14D_TABLE); assert.equal(tile(17, 12, FEST), T.C14D_SEAT); assert.equal(tile(A.seat.x, A.seat.y, FEST), T.C14D_SEAT); assert.equal(tile(A.wet.x, A.wet.y, FEST), T.C14D_TABLE);
  assert.deepEqual([[], [C14D_MARK.half], [C14D_MARK.full], [C14D.party]].map((q) => tile(A.big.x, A.big.y, [...FEST, ...q])), [T.C14B_BARE_NW, T.C14B_HALF_NW, T.C14D_DISH_NW, T.C14D_DISH_NW]);
  for (const [x, y, k] of PARTY_POS.deco) assert.equal(tile(x, y, FEST), T[`C14D_${k}`]);
  for (const all of [false, true]) for (const end of [false, true]) {
    const fl = [...FEST, ...(all ? Object.values(C14D_GUEST) : FIVE), ...(end ? C14D_LINE : [])];
    const has = hasOf(fl), r = reach(m, [TOWN_POS14A.arrive], has);
    for (const w of m.warps.filter((q) => condOk(q.show, has))) assert.ok(r.seen.has(w.y * m.w + w.x), `出入り口 ${w.x},${w.y}`);
    for (const p of [A.feastSpot, A.storeBack, { x: 21, y: 18 }, { x: 21, y: 24 }]) assert.ok(seenAt(r, m, p), `${p.x},${p.y}`);
    for (const n of m.npcs.filter((q) => q.id.startsWith('c14d_f_') && !q.deco && condOk(q.show, has) && !q.show.not?.includes(C14D.act4))) { // 場面の 間だけの 人は 話さない
      if ((n.x === 21 || n.x === 22) && n.y === 14) continue; // 大皿の すぐ 後ろの 席（大皿ごしに 見える だけ）
      const p = { x: Math.floor(n.x), y: Math.floor(n.y) };
      assert.ok(nextTo(r, m, p) || D4.some(([dx, dy]) => r.seen.has((p.y + dy * 2) * m.w + p.x + dx * 2)), `話せる ${n.id}`);
    }
    // 同じ マスに 2人 いない
    const at = m.npcs.filter((q) => q.id.startsWith('c14d_f_') && !q.deco && condOk(q.show, has)).map((n) => `${n.x},${n.y}`); assert.equal(new Set(at).size, at.length);
    // 席: わけあう日は 食卓の 北がわが いっぱい（だれも いない 席は あの子の 席だけ）
    if (!end) for (let x = 17; x <= 26; x++) assert.ok(at.includes(`${x},12`), `北の 食卓 ${x}`);
  }
  // 一品の お皿（まん中から 1つおき）の 前の 席は、いつもは 空いて いる
  const spots = DISH_SPOTS[C14D_NOW].slice(0, 4).map(([x]) => x), day = hasOf([...FEST, ...C14D_LINE, ...Object.values(C14D_GUEST)]);
  for (const x of spots.slice(0, 2)) assert.ok(!PARTY_FOLK.some((f) => f.x === x && f.y === 14 && !f.once && condOk(M0.npcById[`c14d_f_${f.key}`].show, day)), `前が 空く ${x}`);
  for (const f of PARTY_FOLK) assert.ok(PARTY_TALK_14D[f.key]?.length && SCRIPTS[`c14d_f_${f.key}`](ctx({})).length, f.key);
  assert.equal(new Set([...PARTY_FOLK, ...PARTY_FILL].map((f) => f.key)).size, PARTY_FOLK.length + PARTY_FILL.length);
  assert.deepEqual(new Set(ARRIVE_KEYS), new Set(C14D_GUEST_KEYS));
});

test('招待状の 12人（ひとり・小さい子の 歩く 速さ）: 渡す → 遊び → 来て くれる。2分 まで。店や ほかの 話も できる', async () => {
  const world = fixedWorld(14810), secs = {};
  const { bot, c } = await player(world, 'ソラ', [C14D.start]);
  const NPC = Object.entries(GUEST_WRAP), seen = new Set();
  for (const [id, k] of NPC) {
    if (seen.has(k)) continue;
    seen.add(k);
    const at = Object.values(MAPS).flatMap((m) => m.npcs.filter((n) => n.script === id && condOk(n.show, world.hasFlagFn(bot.s))).map((n) => [m.id, n.id]))[0];
    assert.ok(at, `${k} が どこかに いる`);
    assert.ok(GUEST_TALK[k].during().length && C14D_GUESTS[k].who);
    await talkTo(bot, at[0], at[1], 0, {});
    assert.ok(c.flags[C14D_GUEST_ON[k]], `${k}: 引き受けた`);
    await goTo(bot, k); await step(world, [bot], 3);
    assert.ok(game14d(world, c, k), `${k}: 遊びが 始まる`);
    secs[k] = await playGuest(world, [bot], [bot], c, k, C14D_GUEST[k], {});
    assert.ok(c.flags[C14D_GUEST[k]] && !c.flags[C14D_GUEST_ON[k]], `${k}: 来て くれる（${secs[k]}びょう）`);
    assert.ok(secs[k] < 120, `${k}: ${secs[k]}びょう`);
    await quiet(world, [bot]);
  }
  assert.equal(seen.size, 12);
  // ほかの 話（もとの 台本）
  await talkTo(bot, 'overworld', 'elder', 1, {}); assert.ok(!c.flags[C14D_GUEST_ON.granny]);
});

test('走って こぼしても 終わる。家族 3人が 分かれて 同時に（しるしは リーダー）・とちゅうで 切れても つづく・5人で 仕込みへ・大なべを 2人で', async () => {
  const world = fixedWorld(14811);
  { const { bot, c } = await player(world, 'ハヤ', [C14D.start, C14D_GUEST_ON.mermaid]); await goTo(bot, 'mermaid'); await playGuest(world, [bot], [bot], c, 'mermaid', C14D_GUEST.mermaid, { speed: 6.2 }); assert.ok(c.flags[C14D_GUEST.mermaid]); }
  const A = await player(world, 'パパ', [C14D.start, ...G('granny', 'orca')]), B = await player(world, 'ママ', []), D = await player(world, 'ソラ', []);
  joinParty(world, A.bot, B.bot); joinParty(world, A.bot, D.bot);
  const bots = [A.bot, B.bot, D.bot], c = A.c;
  // 招待状を 渡す のも、リーダーが べつの 所に いて よい（12人とも。家で 話す 人の となりに 立つ）
  await place(A.bot, C14D_NOW, 21, 18, 'down', { bots });
  const seenK = new Set();
  for (const [id, k] of Object.entries(GUEST_WRAP)) {
    if (seenK.has(k) || c.flags[C14D_GUEST[k]]) continue;
    seenK.add(k);
    const at = Object.values(MAPS).flatMap((m) => m.npcs.filter((n) => n.script === id && condOk(n.show, world.hasFlagFn(B.bot.s))).map((n) => [m.id, n.id]))[0];
    assert.ok(at, `${k} が どこかに いる`);
    await talkTo(B.bot, at[0], at[1], 0, { bots });
    assert.ok(c.flags[C14D_GUEST_ON[k]], `${k}: 手分けして 渡せる`);
    delete c.flags[C14D_GUEST_ON[k]];
  }
  for (const k of ['pipi', 'queen', 'sui']) c.flags[C14D_GUEST_ON[k]] = true;
  await goTo(A.bot, 'pipi', { bots }); await goTo(B.bot, 'queen', { bots }); await goTo(D.bot, 'sui', { bots });
  await step(world, bots, 3);
  assert.ok(['pipi', 'queen', 'sui'].every((k) => game14d(world, c, k)), '3つの 遊びが 同時に');
  // スイカを 持ったまま 切れる → もとの 所へ もどるだけ
  await playGuest(world, bots, [D.bot], c, 'sui', C14D_GUEST.sui, { max: 60 });
  await place(D.bot, C14D_NOW, 21, 18, 'down', { bots }); await step(world, bots, 60);
  assert.ok(!c.flags[C14D_GUEST.sui]);
  await goTo(D.bot, 'sui', { bots }); await step(world, bots, 3);
  await playGuest(world, bots, [A.bot], c, 'pipi', C14D_GUEST.pipi); await playGuest(world, bots, [B.bot], c, 'queen', C14D_GUEST.queen); await playGuest(world, bots, [D.bot], c, 'sui', C14D_GUEST.sui);
  await quiet(world, bots);
  assert.ok(G('pipi', 'queen', 'sui').every((f) => c.flags[f] && !B.c.flags[f] && !D.c.flags[f]));
  assert.equal(c.objective, INVITE_DONE);
  // 仕込み: 話すのは 家族の だれでも
  await place(A.bot, C14D_NOW, 21, 23, 'down', { bots }); await place(D.bot, C14D_NOW, 22, 23, 'down', { bots });
  await talkTo(B.bot, C14D_NOW, 'c14a_koji', 0, { bots });
  assert.ok(c.flags[C14D.invite] && c.objective === C14D_OBJ.invite);
  await step(world, bots, 3);
  await playGuest(world, bots, [A.bot, D.bot], c, 'pot', C14D.dish);
  await quiet(world, bots);
  assert.ok(c.flags[C14D.prep] && c.flags[C14D.dish] && !c.flags[C14D_MARK.pot], '歌の 練習 → 一品まで つづく');
  assert.equal(c.objective, C14D_OBJ.dish);
});

test('通し（ひとり）: 招待状 → 5人 → 大なべ → 谷の いちばん 下 → ボス（1回 負ける）→ 夜明け → 第4部 完 → つづきから・家族を 待つ・おすそわけ・あとから よぶ', async () => {
  const world = fixedWorld(14812, { offline: false });
  const { bot, c } = await player(world, 'ソラ'), { bot: b2, c: c2 } = await player(world, 'ハナ');
  const fought = [], o = { fought, bots: [b2] };
  await talkTo(bot, C14D_NOW, 'c14a_musa', 0, o);
  assert.ok(c.flags[C14D.start] && c.objective === INVITE_LEFT[0]);
  assert.ok(said(bot, '「手ぶらで来ても、いいんだよ」') && said(bot, '第4幕　わけあう日'));
  await talkTo(bot, C14D_NOW, 'c14a_musa', 0, o); assert.ok(said(bot, '・星竜山の頂上の、星の竜アステル'));
  for (const f of FIVE) c.flags[f] = true;
  await talkTo(bot, C14D_NOW, 'c14a_koji', 0, o);
  await playGuest(world, [bot, b2], [bot], c, 'pot', C14D.dish); await quiet(world, [bot, b2]);
  assert.ok(c.flags[C14D.dish], '仕込み'); assert.ok(bot.msgs.some((m) => m.t === 'script' && m.steps.some((s) => s[0] === 'dish')), '一品の 画面');
  c.dish = { k: 'rice', f: 'onigiri', t: 'shio', d: [], n: 'わが家にぎり' };
  // 谷の いちばん 下
  await place(bot, C14D_FOOT, FOOT_POS14D.stair[0].x, 13, 'up', o); await stepOn(bot, FOOT_POS14D.stair[0].x, 12, o);
  assert.equal(bot.s.map, C14D_MAP.deep1);
  const P2 = DEEP_POS[1];
  c.hp = 1; await talkTo(bot, C14D_MAP.deep2, 'c14d_flask', 0, o); assert.ok(c.hp > 1);
  await place(bot, C14D_MAP.deep2, P2.book.x, P2.book.y + 1, 'up', o); await examine(bot, P2.book.x, P2.book.y, o);
  assert.ok(c.flags[C14D.deep] && c.objective === C14D_OBJ.deep && said(bot, '「今日、来た。」'));
  // ボス: 1回 負ける → もう一度
  let n = 0;
  await place(bot, C14D_MAP.deep2, 12, P2.scene.y - 1, 'down', o); await stepOn(bot, 12, P2.scene.y, { ...o, lose: () => n++ === 0 });
  if (!c.flags[C14D.big]) { await place(bot, C14D_MAP.deep2, 12, P2.scene.y - 1, 'down', o); await stepOn(bot, 12, P2.scene.y, o); }
  assert.ok(fought.filter((f) => String(f).includes(C14D_BATTLE.big)).length >= 1 || n > 0, 'ボスと 戦った');
  assert.ok(c.flags[C14D.big] && c.flags[C14D.act4] && c.flags[C14D.clear], '夜明け → 第4部 完');
  assert.ok(said(bot, `♪　${LAST_LINE14D}`) && said(bot, 'わが家にぎり') && said(bot, '第4部　完') && said(bot, '次の日。'));
  assert.ok(!c.flags[C14D_MARK.won] && !c.flags[C14D_MARK.half] && !c.flags[C14D_MARK.full] && c.flags[C14D_MARK.fest] && c.objective === C14D_OBJ.act4);
  assert.equal(bot.s.map, C14D_NOW);
  assert.ok(!VEHICLES.c14d_plate_ship || c.vehicles.includes('c14d_plate_ship'));
  // つづきから: 歌の あと（c14d_party）で 切れた 人は、食卓の 前の 線で おわりの 場面から（歌は もう 聞かない）
  { const P = await player(world, 'ウタ', [...upTo('party'), ...FIVE, C14D_MARK.fest]); const q = { bots: [bot, b2] }, F = TOWN_POS14A.feast; await place(P.bot, C14D_NOW, F.x + 11, F.y + 1, 'up', q); await stepOn(P.bot, F.x + 11, F.y, q); assert.ok(P.c.flags[C14D.clear] && !said(P.bot, `♪　${LAST_LINE14D}`) && said(P.bot, '第4部　完')); }
  // 祭りの 村の 人・影・おすそわけ（1日 1回）
  for (const f of PARTY_FOLK) if (condOk(MAPS[C14D_NOW].npcById[`c14d_f_${f.key}`].show, (q) => !!c.flags[q])) { bot.send({ t: 'interact', kind: 'npc', id: `c14d_f_${f.key}` }); await play(bot, o); }
  // 家族が べつの 所に いる 時は、夜明けの 前に 聞く
  {
    const R = await player(world, 'リク', [...upTo('big'), ...FIVE]), M = await player(world, 'ミミ', []);
    const q = { bots: [bot, b2, R.bot, M.bot] }, F = TOWN_POS14A.feast;
    joinParty(world, R.bot, M.bot); await place(M.bot, 'overworld', 36, 108, 'up', q);
    await place(R.bot, C14D_NOW, F.x + 11, F.y + 1, 'up', q); const from = R.bot.msgs.length; await stepOn(R.bot, F.x + 11, F.y, q);
    assert.ok(said(R.bot, '夜明けの祭りを、始める？', from) && said(R.bot, 'ミミは、まだほかの所にいる。', from));
    assert.ok(R.c.flags[C14D.clear] && !M.bot.s.busy);
  }
  c.items.push({ id: 'herb', n: 3 }); const sand = c.items.find((e) => e.id === 'star_sand')?.n || 0;
  await talkTo(bot, C14D_NOW, 'c14d_owan', 0, o);
  assert.ok(said(bot, 'おすそわけした！')); assert.equal(c.items.find((e) => e.id === 'star_sand')?.n || 0, sand + 2);
  const at = bot.msgs.length; await talkTo(bot, C14D_NOW, 'c14d_owan', 0, o); assert.ok(said(bot, '今日のおすそわけは、もう', at));
  await examine(bot, PARTY_POS.owan.x - 1, PARTY_POS.owan.y, o); assert.deepEqual(SCRIPTS.c14d_shade(ctx(c.flags)), [['say', null, '…影だ。']]);
  // あとから よぶ
  await talkTo(bot, 'hanono', 'pipi_sky', 0, o); assert.ok(c.flags[C14D_GUEST_ON.pipi]);
  await goTo(bot, 'pipi', o); await step(world, [bot, b2], 3); await playGuest(world, [bot, b2], [bot], c, 'pipi', C14D_GUEST.pipi); await quiet(world, [bot, b2]);
  assert.ok(c.flags[C14D_GUEST.pipi] && c.objective === C14D_OBJ.act4 && condOk(MAPS[C14D_NOW].npcById.c14d_f_pipi.show, (q) => !!c.flags[q]));
  assert.ok(c2 && touch);
});

test('スタッフロールの とちゅうで 閉じても、ごほうび（お金・品・乗り物・目標）は もう 受けとって いる・もう一度は もらえない', async () => {
  const world = fixedWorld(14815);
  const { bot, c } = await player(world, 'ソラ', [...upTo('party')]);
  const gold = c.gold, line = { x: TOWN_POS14A.feast.x + 11, y: TOWN_POS14A.feast.y };
  await place(bot, C14D_NOW, line.x, line.y + 2, 'up', {});
  bot.x = line.x + 0.5; bot.y = line.y + 0.5; bot.send({ t: 'move', x: bot.x, y: bot.y, dir: 'up', moving: true, seq: bot.s.posSeq });
  const rolled = () => bot.msgs.some((m) => m.t === 'script' && m.steps.some((q) => q[0] === 'roll'));
  for (let i = 0; i < 9000 && !rolled(); i++) { bot.flushQueue(); await tickN(world, 1); }
  assert.ok(rolled() && c.flags[C14D.act4] && c.flags[C14D.clear], 'スタッフロール');
  assert.equal(c.gold, gold + 40000); assert.ok(c.vehicles.includes('c14d_plate_ship'));
  assert.equal(c.objective, C14D_OBJ.act4);
  assert.deepEqual(SCRIPTS.c14d_party_event(ctx(c.flags)), []);
});

test('場面の とちゅうで 切れて 目標だけ 古い 人は、なおす と 分かる。幕が 閉じて いる 間・まだ 始めて いない 人・ほかの 目標は さわらない', () => {
  const c = (objective, ...l) => ({ objective, flags: Object.fromEntries(l.map((f) => [f, true])) });
  const upTo = [C14D.start, C14D.invite, C14D.prep, C14D.dish, C14D.deep];
  assert.equal(c14dStaleObjective(c(C14D_OBJ.deep, ...upTo, C14D.big), true), true, 'しるしだけ 進んだ');
  assert.equal(c14dStaleObjective(c(C14D_OBJ.big, ...upTo, C14D.big), true), false, '合って いる');
  assert.equal(c14dStaleObjective(c(C14D_OBJ.deep, ...upTo, C14D.big), false), false, '幕が 閉じて いる');
  assert.equal(c14dStaleObjective(c(C14D_OBJ.go), true), false, 'まだ 始めて いない');
  assert.equal(c14dStaleObjective(c('ほかの 目標', ...upTo), true), false, 'ほかの 話の 目標');
  assert.equal(c14dStaleObjective({}, true), false);
});

test('ボスに 勝ってから 第4部の 終わりまで、谷の 村の よりみちの 声かけは 来ない。終わった あとは、つぎに 入った 時に 今までどおり 来る', async () => {
  const { qvMove, dawnHush } = await import('../public/js/shared/world/quests-v2.js');
  const { qvFlag } = await import('../public/js/shared/data/quests-v2.js');
  // 村に 入りなおして、少し 待つ → 声を かけられたか（だれでも よい）
  const enter = async (flags) => {
    const w = fixedWorld(14870), { bot, c } = await player(w, 'ソラ', flags);
    const go = async () => {
      w.placeSession(bot.s, C14D_NOW, 25.5, 20.5, 'up', true);
      Object.assign(bot.s, { qvAt: null, qvPend: null, invuln: 0 });
      qvMove(w, bot.s);
      for (let i = 0; i < 12; i++) { await step(w, [bot], 10); await quiet(w, [bot]); qvMove(w, bot.s); }
      return ['a6', 'a9', 'a11'].some((id) => c.flags[qvFlag.met(id)] || c.flags[qvFlag.on(id)]);
    };
    return { c, go };
  };
  assert.ok(await (await enter([...upTo('deep'), ...FIVE])).go(), 'ボスの 前は 今までどおり');
  for (const l of [[...upTo('deep'), C14D_MARK.won], [...upTo('big'), C14D_MARK.fest], upTo('party')]) {
    const { c, go } = await enter([...l, ...FIVE]);
    assert.equal(await go(), !PART4_C14D_OPEN, l.at(-1));
    if (!PART4_C14D_OPEN) continue;
    for (const f of [C14D.big, C14D.party, C14D.act4, C14D.clear]) c.flags[f] = true;
    assert.ok(await go(), '終わった あとは 来る（消えて なくならない）');
  }
  // 幕が 閉じて いる 間・ほかの 町は かわらない
  const c = { flags: { [C14D.big]: true } };
  assert.deepEqual([dawnHush(c, C14D_NOW, true), dawnHush(c, C14D_NOW, false), dawnHush(c, 'c13a_town', true), dawnHush({ flags: {} }, C14D_NOW, true)], [true, false, false, false]);
});
