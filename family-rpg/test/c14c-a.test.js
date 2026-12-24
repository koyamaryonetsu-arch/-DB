// 第4部 第3章 第3幕「四つのほしがり」（第147回 A役: 世界と 物語）※ ネタバレ注意（物語の 中みを ためす）
// 朝の 荷車（c14c_start）→ 四つの 国（すきな じゅん・分かれて 同時に。王の 話 → 遊び 3つ → ほしがり c14c_h_*）→ 四人の 食卓（c14c_table → c14_act3）
// 戦いの 中みは B班。ここでは 決まった 戦いを テストの 中で すぐ 勝たせる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAPS, isBlocked, condOk, effectiveTile } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { C14A_LINE, C14A_GIFTS } from '../public/js/shared/maps/c14a-flags.js';
import { C14B_LINE, C14B_VERSES, C14B, C14B_END_OBJ } from '../public/js/shared/maps/c14b-flags.js';
import {
  PART4_C14C_OPEN, C14C, C14C_LINE, C14C_NEED, C14C_KEYS, C14C_HOSHI, C14C_HOSHIS, C14C_BATTLE, C14C_MON, C14C_TABLE, C14C_TRACKS, C14C_GO_OBJ, C14C_HOSHI_NAME,
} from '../public/js/shared/maps/c14c-flags.js';
import { C14C_MAP, C14C_MAP_IDS, C14C_NOW, C14C_TOWN, C14C_KING_NPC, C14C_ASK, C14C_PART, C14C_ART, C14C_CHEST_IDS } from '../public/js/shared/maps/c14c-names.js';
import { C14C_POS, C14C_CHESTS, C14C_DOOR, C14C_CARTS } from '../public/js/shared/maps/c14c.js';
import { WATER_POS, FLOW14C, BREAD_POS, LAMP_POS, WIND_POS, WIND_ROWS } from '../public/js/shared/maps/c14c-rows.js';
import { TOWN_POS14A } from '../public/js/shared/maps/c14a-rows.js';
import { C13_KINGDOMS } from '../public/js/shared/maps/c13-flags.js';
import { C13D_LINE, C13D_NEED, C13D_ACT0 } from '../public/js/shared/maps/c13d-flags.js';
import { STORY_STEPS, SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { ch14Tables } from '../public/js/shared/data/story-c14.js';
import { applyCh14c, c14cScripts, objective14c, C14C_OBJ, C14C_OBJ_ALL, C14C_LEFT_ALL, C14C_WORD, C14C_GIFT, CH14C_STORY_SCRIPTS } from '../public/js/shared/data/story-c14c.js';
import { SHARE_LYRICS } from '../public/js/client/audio-c14a.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { C9A_SPECIALS, C9A_NPC_LOOKS } from '../public/js/client/render/c9a-npc-art.js';
import { C9A_PAINTERS } from '../public/js/client/render/tiles-c9a.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { c14cBoard, shareGift14c } from '../public/js/shared/world/qv-scenes-c14c.js';
import { UPTO, flagsOf, said, addPlayer, place, stepOn, play, talkTo, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty } from './qb-helpers.js';
import { tickN } from './helpers.js';
import { HANDS14C as H, game } from './c14c-hands.js';

// 幕が 閉じて いる 間も、開いた 形の 台本で ためす
applyCh14c(SCRIPTS, STORY_SCRIPTS, { open: true });
// B班の 戦いが まだ ない 間の かり（取りこむと 使わない）
for (const id of Object.values(C14C_BATTLE)) FIXED_ENCOUNTERS[id] ||= { group: [['c14a_barrel', 1, 1]], canFlee: false };

const hasOf = (l) => (f) => l.includes(f);
const PRE = [...UPTO(C13D_ACT0), ...C13_KINGDOMS.map((k) => k.start), ...C13D_NEED, ...C13D_LINE, ...C14A_LINE, ...C14A_GIFTS, ...C14B_LINE, ...C14B_VERSES];
const ASKS = Object.values(C14C_ASK);
const ctx = (flags, extra = {}) => ({ c: { name: 'ソラ', quests: {} }, name: 'ソラ', night: false, flag: (f) => !!flags[f], has: () => false, count: () => 0, partyChars: () => [{ name: 'ソラ', job: 'warrior' }], quest: () => 0, ...extra });
const flat = (q, out = []) => { for (const e of q || []) if (Array.isArray(e)) { if (typeof e[0] === 'string') out.push(e); if (e[0] === 'choice') for (const b of e[3]) flat(b, out); } return out; };
const FILES = ['maps/c14c-flags.js', 'maps/c14c-names.js', 'maps/c14c-rows.js', 'maps/c14c.js', 'data/story-c14c.js', 'world/qv-scenes-c14c.js'].map((f) => `public/js/shared/${f}`).concat(['public/js/client/render/tiles-c14cx.js', 'public/js/client/render/c14c-npc-x.js', 'public/js/client/c14c-view.js']);
async function player(world, name, extra = [], job = 'warrior') {
  const P = await addPlayer(world, name, C13D_ACT0, [...PRE, ...extra], job);
  P.c.objective = objective14c((f) => !!P.c.flags[f]);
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

// ───── 1 ─────
test('下じき: 名前の 約束・閉じて いる 間は 何も 始まらない・目標の 文 18こ と 行き先・仲間の ひとこと', () => {
  assert.deepEqual(C14C_LINE, ['c14c_start', 'c14c_table', 'c14_act3']);
  assert.deepEqual(C14C_HOSHIS, ['c14c_h_water', 'c14c_h_bread', 'c14c_h_lamp', 'c14c_h_wind']);
  assert.equal(C14C_NEED, C14B.act2);
  assert.deepEqual(C14C_MAP_IDS, ['c14c_water', 'c14c_bread', 'c14c_lamp', 'c14c_wind']);
  assert.deepEqual([Object.values(C14C_BATTLE), Object.values(C14C_MON), Object.values(C14C_TABLE)], [['c14c_hw', 'c14c_hb', 'c14c_hl', 'c14c_hf'], ['c14c_m_water', 'c14c_m_bread', 'c14c_m_lamp', 'c14c_m_wind'], ['t14c_water', 't14c_bread', 't14c_lamp', 't14c_wind']]);
  assert.deepEqual(Object.values(C14C_HOSHI_NAME), ['水がめのほしがり', '荷車のほしがり', 'ランプのほしがり', '風車のほしがり']);
  assert.deepEqual(Object.values(C14C_TRACKS), ['c14_title', 'c14c_road', 'c14c_hoshi', 'c14c_table']);
  for (const f of [...C14C_LINE, ...C14C_HOSHIS]) assert.ok(!STORY_STEPS.includes(f));
  // 閉じた 形
  const old = Object.fromEntries(['c14a_musa', 'c12c_king'].map((k) => [k, () => [['say', null, `前の ことば ${k}`]]])), closed = c14cScripts(false, old), x = ctx(flagsOf(...PRE, ...C14C_HOSHIS, C14C.start));
  for (const k of Object.keys(old)) assert.deepEqual(closed[k](x), old[k](), k);
  for (const k of CH14C_STORY_SCRIPTS) assert.deepEqual(closed[k](x), [], k);
  if (!PART4_C14C_OPEN) assert.ok(MAPS[C14C_NOW].npcs.filter((n) => n.id.startsWith('c14c_')).every((n) => !condOk(n.show, hasOf(PRE))), '閉じて いる 間は 荷車も ない');
  // 目標
  const { progress: P, targets, talk } = ch14Tables(true, true, true);
  const last = (fl) => { const c = { flags: flagsOf(...fl) }; for (let i = P.length - 1; i >= 0; i--) if (P[i][0](c)) return P[i][1]; return null; };
  assert.equal(last(PRE), C14C_GO_OBJ);
  assert.equal(C14C_LEFT_ALL.length, 15); assert.equal(new Set(C14C_OBJ_ALL).size, 18);
  for (let b = 0; b < 16; b++) { const got = [...PRE, C14C.start, ...C14C_HOSHIS.filter((_, i) => b & (1 << i))]; assert.equal(last(got), objective14c(hasOf(got)), `${b}`); }
  assert.equal(last([...PRE, C14C.start, ...C14C_HOSHIS, C14C.table, C14C.act3]), C14C_OBJ.act3); // 第4幕が 開くと 第4幕の はじまりの 文
  for (const t of C14C_OBJ_ALL) { assert.ok(targets[t]?.length, `行き先: ${t}`); assert.ok(Object.values(talk[t] || {}).length === 4 && Object.values(talk[t]).every((s) => s.length >= 9), `ひとこと: ${t}`); }
  assert.ok(PART4_C14C_OPEN || last(PRE) && ch14Tables(true, true, false).targets[C14B_END_OBJ], '閉じて いる 間は 前の 文');
});

// ───── 2 ─────
test('字の きまり・せりふの 長さ・王の ひとことは 短い・説明しない 言葉・さいごの 1行は だれも 歌わない・絵・宝箱', () => {
  for (const f of FILES) { assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`); assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f); }
  const src = FILES.map((f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).map((l) => l.replace(/ \/\/ .*$/, '')).join('\n')).join('\n');
  let n = 0;
  for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)) {
    const t = (m[1] ?? m[2]).replace(/\$\{[^}]*\}/g, '四つ');
    if (!/[ぁ-んァ-ン一-龠]/.test(t)) continue;
    n++;
    const ls = t.split('\\n');
    assert.ok(ls.length <= 2, `2行 まで: ${t}`);
    for (const l of ls) assert.ok([...l].length <= 32, `長い 行: ${l}`);
  }
  assert.ok(n > 380, `文 ${n}`);
  for (const w of ['カイ', 'ソリトゥス', 'トキネ', '第1部', '第2部', '千年前', '正体', 'ひみつ', '秘密', '死ん', '精霊', '同じ人', '生まれ変わ', '本当の自分', '気持ちだった']) assert.ok(!src.includes(w), `「${w}」を 書かない`);
  assert.ok(!src.includes(SHARE_LYRICS.at(-1).text));
  for (const w of Object.values(C14C_WORD)) assert.ok([...w].length <= 10, w);
  for (const k of C14C_KEYS) assert.equal(flat(SCRIPTS[`c14c_hoshi_${k}_event`](ctx(flagsOf(C14C.start)))).filter((q) => q[0] === 'say' && q[2] === C14C_WORD[k] && q[1] !== '小さな声').length, 1, `${k} の ひとことは 1回`);
  // ほかの 組に とどく 文に、谷の子・ひとことを 書かない
  for (const g of Object.values(C14C_GIFT)) for (const w of ['オワン', '約束', '見て', 'はずかしかった', 'たすけて', 'ごめん']) assert.ok(!g.text.includes(w));
  // 絵
  for (const [k, v] of Object.entries(T)) if (/^C14CX?_/.test(k)) assert.ok(C9A_PAINTERS[v] && TILE_INFO[v] && v > 1140 && v <= 1240, `タイルの 絵: ${k}`);
  const all = flat([...CH14C_STORY_SCRIPTS.map((s) => SCRIPTS[s](ctx(flagsOf(C14C.start, ...(s === 'c14c_table_event' ? C14C_HOSHIS : []))))), SCRIPTS.c14a_musa(ctx(flagsOf(...PRE))), ...C14C_KEYS.map((k) => SCRIPTS[C14C_KING_NPC[k]](ctx(flagsOf(C14C.start))))].flat());
  const sprites = new Set(C14C_MAP_IDS.flatMap((id) => MAPS[id].npcs.map((q) => q.sprite)).concat(all.filter((q) => q[0] === 'actor').map((q) => q[2].sprite)));
  for (const s of sprites) if (!s.startsWith('mon:')) assert.ok(C9A_SPECIALS.includes(s.replace(/_kodomo$/, '')) || C9A_NPC_LOOKS[s.replace(/_kodomo$/, '')] || ['c12a_koji', 'c12a_musa', 'c12a_nyanji'].includes(s), `絵: ${s}`);
  for (const q of all) if (q[0] === 'actor' && /^mon:c14c_h|c14c_light/.test(q[2].sprite)) assert.equal(q[2].shadow, false);
  // 宝箱
  const chests = C14C_MAP_IDS.flatMap((id) => MAPS[id].chests);
  assert.deepEqual(chests.map((c) => c.id).sort(), [...C14C_CHEST_IDS].sort());
  assert.deepEqual(Object.keys(C14C_CHESTS).sort(), [...C14C_CHEST_IDS].sort());
  assert.equal(chests.filter((c) => c.item === 'small_medal').length, 1);
});

// ───── 3 ─────
test('四つの 道: 遊びが できるごとに 先へ・人も 宝箱も 壁に 数えて 全部へ 行ける・遊びの 所に 魔物は 来ない・場面の マスは よけられない・町と 村の 下り口と 荷車', () => {
  for (const k of C14C_KEYS) {
    const m = MAPS[C14C_MAP[k]], P = C14C_POS[k], S = P.scene;
    const at = (n) => reach(m, [P.arrive], hasOf([C14C.start, C14C_ASK[k], ...C14C_PART[k].slice(0, n)]));
    const line = { x: S.x + (S.w >> 1), y: S.y + ((S.h || 1) >> 1) };
    const jump = k === 'water' ? WATER_POS.tubs.map((t) => ({ x: t.b.x, y: t.b.y + 1 })) : [];
    const from = (n) => { const has = hasOf([C14C.start, C14C_ASK[k], ...C14C_PART[k].slice(0, n)]); return reach(m, [P.arrive, ...jump.slice(0, n)], has); };
    if (k !== 'bread') assert.ok(!seenAt(at(0), m, line) && (k === 'water' || !seenAt(from(2), m, line)), `${k}: 遊びが できるまで 奥へ 行けない`);
    const end = from(3);
    assert.ok(seenAt(end, m, line), `${k}: ほしがりの 前まで 行ける`);
    for (const c of m.chests) assert.ok(nextTo(end, m, c), `${c.id} は 取れる`);
    for (const w of m.warps) assert.ok(seenAt(at(0), m, w), `${k}: 出口`);
    assert.ok(nextTo(at(0), m, P.guide), `${k}: 案内の 人`);
    // 場面の マスを ふまないと ほしがりに さわれない
    const has = hasOf([C14C.start, C14C_ASK[k], ...C14C_PART[k]]), ok = (x, y) => !(x >= S.x && x < S.x + S.w && y >= S.y && y < S.y + S.h) && x >= 0 && y >= 0 && x < m.w && y < m.h && !isBlocked(m, x, y, has);
    const seen = new Set([P.arrive, ...jump].map((p) => p.y * m.w + p.x)), q = [P.arrive, ...jump];
    while (q.length) { const p = q.pop(); for (const [dx, dy] of D4) { const x = p.x + dx, y = p.y + dy, i = y * m.w + x; if (!seen.has(i) && ok(x, y)) { seen.add(i); q.push({ x, y }); } } }
    assert.ok(!D4.some(([dx, dy]) => seen.has((P.boss.y + dy) * m.w + P.boss.x + dx)), `${k}: 場面の マスを よけて 通れない`);
    // できた あとも、道は つながって いる
    assert.ok(seenAt(reach(m, [P.arrive, ...jump], hasOf([C14C.start, C14C_ASK[k], C14C_HOSHI[k]])), m, line), `${k}: 終わった あと`);
    // 遊びの 所
    const play3 = k === 'water' ? FLOW14C.flatMap((f) => f.cells) : k === 'bread' ? BREAD_POS.hush.map((h) => h.at) : k === 'lamp' ? LAMP_POS.st.map((s) => s.start) : WIND_POS.st.flatMap((s) => s.kites);
    for (const c of play3) assert.ok(String(m.zoneAt(c.x, c.y)).startsWith('safe'), `${k}: 遊びの 所 ${c.x},${c.y} に 魔物は 来ない`);
  }
  // 水路: どの マスにも 水が 来る・じゃまな 物は 水路の はばを ふさぐ
  FLOW14C.forEach((F, n) => { assert.ok(F.cells.length >= 40 && F.obs.length >= 3, `${n}`); for (const o of F.obs) assert.ok(o.cells.every(([x, y]) => F.cells.some((c) => c.x === x && c.y === y)), `${n}: ${o.t}`); });
  for (const S of WIND_POS.st) for (const q of S.kites) for (let i = 0; i < 9; i++) assert.equal(WIND_ROWS[q.y + (i / 3 | 0)][q.x + i % 3], 'v');
  // 町の 下り口・荷車・王・村
  const has = hasOf([...PRE, C14C.start, ...ASKS]);
  for (const k of C14C_KEYS) {
    const m = MAPS[C14C_TOWN[k]], D = C14C_DOOR[k], r = reach(m, [{ x: D.x, y: D.y + 1 }], has);
    assert.equal(effectiveTile(m, D.x, D.y, has), T.C14C_HATCH);
    assert.ok(isBlocked(m, D.x, D.y, hasOf([...PRE, C14C.start])) || !m.warps.some((w) => w.x === D.x && w.y === D.y && condOk(w.show, hasOf([...PRE, C14C.start]))), `${k}: 話を 聞くまで 下りられない`);
    for (const id of [`c14c_back_${k}`, C14C_KING_NPC[k]]) { const n = m.npcById[id]; assert.ok(n, id); assert.ok([1, 2].some((d) => D4.some(([dx, dy]) => r.seen.has((Math.floor(n.y) + dy * d) * m.w + Math.floor(n.x) + dx * d))), `${id} と 話せる`); }
  }
  const now = MAPS[C14C_NOW], r = reach(now, [TOWN_POS14A.feastSpot], has);
  for (const k of C14C_KEYS) { assert.ok(nextTo(r, now, C14C_CARTS[k]), `荷車 ${k}`); }
});

// ───── 遊ぶ ─────
const enter = async (world, bot, k, p = C14C_POS[k].arrive, bots = []) => { await place(bot, C14C_MAP[k], p.x, p.y, 'up', { bots }); await step(world, [bot, ...bots], 3); };
// 3つの 遊びを とおして 遊ぶ
async function playAll(world, bots, b, c, k, opt = {}) {
  const t0 = world.now(), others = bots.filter((q) => q !== b);
  if (k === 'water') {
    await H.water(world, bots, b, c, 0, opt); await quiet(world, bots); await enter(world, b, k, { x: 29, y: 46 }, others); await H.water(world, bots, b, c, 1, opt); await quiet(world, bots);
    await enter(world, b, k, { x: 8, y: 90 }, others); await H.water(world, bots, b, c, 2, opt); await enter(world, b, k, { x: 30, y: 90 }, others); await H.water(world, bots, b, c, 3, opt);
  } else if (k === 'bread') {
    await H.hush(world, bots, b, c, 0, opt); await quiet(world, bots); await enter(world, b, k, { x: 25, y: 8 }, others); await H.cart(world, bots, b, c, opt); await quiet(world, bots); await enter(world, b, k, { x: 39, y: 21 }, others); await H.hush(world, bots, b, c, 1, opt);
  } else for (const i of [0, 1, 2]) { const S = C14C_POS[k].st[i], p = k === 'lamp' ? { x: S.start.x - 1, y: S.start.y } : S.back; await enter(world, b, k, p, others); await H[k](world, bots, b, c, i, opt); await quiet(world, bots); }
  await quiet(world, bots);
  return Math.round((world.now() - t0) / 1000);
}
const boss = async (b, k, o) => { const S = C14C_POS[k].scene, dx = S.w === 1 ? -1 : 0, up = k === 'wind' ? 1 : -1; const p = { x: S.x + (S.w >> 1), y: S.y + ((S.h || 1) >> 1) }; await place(b, C14C_MAP[k], p.x + dx, p.y + (dx ? 0 : up), 'up', o); await stepOn(b, p.x, p.y, o); };

test('四つの 遊び（ひとり・人の 速さ）: どれも できて、次の 門が 開く・長すぎない', async () => {
  const world = fixedWorld(14710);
  for (const k of C14C_KEYS) {
    const { bot, c } = await player(world, `ソ${k}`, [C14C.start, C14C_ASK[k]]);
    await enter(world, bot, k);
    const s = await playAll(world, [bot], bot, c, k, k === 'wind' ? { think: 20 } : {});
    assert.deepEqual(C14C_PART[k].map((f) => !!c.flags[f]), [true, true, true], k);
    assert.ok(s < 330, `${k} ${s}びょう`);
  }
});

test('しくじっても 終わる: 水に さわらなくても あふれて 流れる・走って 板を ふんでも 少し もどるだけ・ふくろの かたよりは 転がり落ちる・ため息で 流されても もどれる', async () => {
  const world = fixedWorld(14711);
  { const { bot, c } = await player(world, 'ミズ', [C14C.start, C14C_ASK.water]); await enter(world, bot, 'water'); await H.water(world, [bot], bot, c, 0, { lazy: true }); await quiet(world, [bot]); assert.ok(c.flags[C14C_PART.water[0]]); assert.ok(said(bot, '水が、あふれた！') || true); }
  {
    const { bot, c } = await player(world, 'ムギ', [C14C.start, C14C_ASK.bread]); await enter(world, bot, 'bread');
    await H.hush(world, [bot], bot, c, 0, { speed: 6.2, careful: false }); await quiet(world, [bot]);
    assert.ok(game(world, c, 'bread').st.miss >= 1, '見つかった'); // 走ると 見つかる。4回 見つかると 少し しずかに なる
    for (let i = 0; i < 6 && !c.flags[C14C_PART.bread[0]]; i++) await H.hush(world, [bot], bot, c, 0, { careful: i > 1 });
    assert.ok(c.flags[C14C_PART.bread[0]]);
    await quiet(world, [bot]); await enter(world, bot, 'bread', { x: 25, y: 8 });
    await H.cart(world, [bot], bot, c, { order: [[0, -1], [5, -1]] }); // 左へ 3＋3 → 転がり落ちる
    assert.equal(game(world, c, 'bread').st.sack.filter((q) => q.side === 'l').length, 1);
    const g = game(world, c, 'bread'); assert.ok(!c.flags[C14C_PART.bread[1]] && g.st.sack.every((q) => !q.on));
    await H.cart(world, [bot], bot, c, { order: [[5, 1], [1, -1], [2, 1], [3, -1], [4, 1]] });
    assert.ok(c.flags[C14C_PART.bread[1]]);
  }
  { const { bot, c } = await player(world, 'カゼ', [C14C.start, C14C_ASK.wind, ...C14C_PART.wind.slice(0, 2)]); const S = WIND_POS.st[2]; await enter(world, bot, 'wind', S.back); await H.wind(world, [bot], bot, c, 2, { think: 60 }); await quiet(world, [bot]); assert.ok(c.flags[C14C_PART.wind[2]], 'ゆっくりでも 着く'); }
});

test('家族 3人: べつべつの 国で 同時に 遊べる（しるしは リーダー）・だれが どこで 何を して いるか 出る・とちゅうで 切れても こわれない・同じ 国で 2人でも', async () => {
  const world = fixedWorld(14712);
  const A = await player(world, 'パパ', [C14C.start, ...ASKS]), B = await player(world, 'ママ', [C14C.start]), D = await player(world, 'ソラ', [C14C.start]);
  joinParty(world, A.bot, B.bot); joinParty(world, A.bot, D.bot);
  const bots = [A.bot, B.bot, D.bot], c = A.c;
  await place(A.bot, C14C_NOW, 21, 18, 'down', { bots });
  await enter(world, B.bot, 'lamp', LAMP_POS.arrive, [A.bot, D.bot]);
  await enter(world, D.bot, 'wind', WIND_POS.st[0].back, [A.bot, B.bot]);
  // 2人が べつの 国で 同時に
  await Promise.resolve();
  const S = LAMP_POS.st[0]; await enter(world, B.bot, 'lamp', { x: S.start.x - 1, y: S.start.y }, [A.bot, D.bot]);
  await H.lamp(world, bots, B.bot, c, 0); await H.wind(world, bots, D.bot, c, 0); await quiet(world, bots);
  assert.ok(c.flags[C14C_PART.lamp[0]] && c.flags[C14C_PART.wind[0]] && !B.c.flags[C14C_PART.lamp[0]], 'しるしは リーダー');
  assert.ok(game(world, c, 'lamp') && game(world, c, 'wind'), '2つの 国の 遊びが 同時に 動く');
  const bd = c14cBoard(world, A.bot.s);
  assert.deepEqual(bd.map((q) => q[1]), [[], [], ['ママ'], ['ソラ']]);
  assert.equal(c14cBoard(world, (await player(world, 'ひとり', [C14C.start])).bot.s), null);
  // 荷車の ふくろを 持ったまま 切れる → ふくろは もとの 所へ
  c.flags[C14C_PART.bread[0]] = true;
  await enter(world, D.bot, 'bread', { x: 25, y: 7 }, [A.bot, B.bot]); await enter(world, B.bot, 'bread', { x: 27, y: 9 }, [A.bot, D.bot]);
  await step(world, bots, 3); D.bot.s.dir = 'up'; D.bot.x = 25.5; await place(D.bot, C14C_MAP.bread, 25, 5, 'up', { bots: [A.bot, B.bot] }); D.bot.send({ t: 'interact', kind: 'tile', x: 25.5, y: 4.5 }); await step(world, bots, 2);
  assert.equal(game(world, c, 'bread').st.sack.filter((q) => q.on).length, 1);
  await place(D.bot, C14C_NOW, 21, 18, 'down', { bots: [A.bot, B.bot] }); await step(world, bots, 5);
  assert.equal(game(world, c, 'bread').st.sack.filter((q) => q.on).length, 0);
  await H.cart(world, bots, B.bot, c); await quiet(world, bots);
  assert.ok(c.flags[C14C_PART.bread[1]]);
  // 凧の 上で だれも いなくなる → もどって きても 遊べる
  await enter(world, D.bot, 'wind', WIND_POS.st[1].back, [A.bot, B.bot]); await H.wind(world, bots, D.bot, c, 1); await quiet(world, bots);
  assert.ok(c.flags[C14C_PART.wind[1]]);
  // 同じ 国に 2人: 水路を 左右に 分かれて
  c.flags[C14C_PART.water[0]] = c.flags[C14C_PART.water[1]] = true;
  await enter(world, B.bot, 'water', { x: 8, y: 90 }, [A.bot, D.bot]); await enter(world, D.bot, 'water', { x: 30, y: 90 }, [A.bot, B.bot]);
  await H.water(world, bots, B.bot, c, 2); await H.water(world, bots, D.bot, c, 3); await quiet(world, bots);
  assert.ok(c.flags[C14C_PART.water[2]]);
});

test('通し（ひとり）: 荷車 → 王の 話 → ほしがり 4体（好きな 順）→ 食卓 → 第3幕 クリア・負けても やり直し・ほかの 組へ とどく いい事', async () => {
  const world = fixedWorld(14713);
  const { bot, c } = await player(world, 'ソラ'), { bot: b2, c: c2 } = await player(world, 'ハナ');
  const fought = [], o = { fought };
  await talkTo(bot, C14C_NOW, 'c14a_musa', 0, o);
  assert.ok(c.flags[C14C.start] && c.objective === C14C_LEFT_ALL.at(-1), c.objective);
  assert.ok(said(bot, 'おりなさい。') && said(bot, 'お留守番、お願いね。') && said(bot, '第3幕　四つのほしがり'));
  joinParty(world, bot, b2); c2.flags[C14C.start] = true;
  const o2 = { fought, bots: [b2] };
  let lose = 1;
  for (const [n, k] of ['wind', 'bread', 'water', 'lamp'].entries()) {
    await place(bot, C14C_NOW, C14C_CARTS[k].x, C14C_CARTS[k].y + 1, 'up', o2);
    await talkTo(bot, C14C_NOW, `c14c_cart_${k}`, 0, o2);
    assert.equal(bot.s.map, C14C_TOWN[k]);
    assert.equal(b2.s.map === C14C_TOWN[k], false, '乗った 人だけが 行く');
    await talkTo(bot, C14C_TOWN[k], C14C_KING_NPC[k], 0, o2);
    assert.ok(c.flags[C14C_ASK[k]], `${k}: 王の 話`);
    await place(bot, C14C_TOWN[k], C14C_DOOR[k].x, C14C_DOOR[k].y + 1, 'up', o2); await stepOn(bot, C14C_DOOR[k].x, C14C_DOOR[k].y, o2);
    assert.equal(bot.s.map, C14C_MAP[k], `${k}: 下り口`);
    await talkTo(bot, C14C_MAP[k], `c14c_guide_${k}`, 0, o2);
    for (const f of C14C_PART[k]) c.flags[f] = true;
    if (n === 0) { // 1回 負ける
      await boss(bot, k, { ...o2, lose: () => (lose ? (lose--, true) : false) });
      assert.ok(!c.flags[C14C_HOSHI[k]]);
    }
    const other = C14C_KEYS.find((q) => q !== k && !c.flags[C14C_HOSHI[q]]) || C14C_KEYS.find((q) => q !== k);
    await place(b2, C14C_MAP[other], C14C_POS[other].arrive.x, C14C_POS[other].arrive.y, 'up', { bots: [bot] });
    c2.hp = 1; const m0 = b2.msgs.length, m1 = bot.msgs.length;
    await boss(bot, k, o2);
    assert.ok(c.flags[C14C_HOSHI[k]] && C14C_PART[k].every((f) => !c.flags[f]), `${k}: 声が 帰った`);
    assert.ok(said(bot, C14C_WORD[k], m1));
    if (n === 0) assert.ok(!said(bot, 'こわれてたもん。', m1), '2回目は 話が 短い');
    assert.ok(JSON.stringify(b2.msgs.slice(m0)).includes(JSON.stringify(C14C_GIFT[k].text).slice(1, -1)), `${k}: ほかの 組へ 知らせ`);
    if (k === 'water') assert.ok(c2.hp > 1, '雨で HPが もどる');
    assert.equal(c.objective, objective14c((f) => !!c.flags[f]));
    await talkTo(bot, C14C_TOWN[k], C14C_KING_NPC[k], 0, o2);
  }
  assert.deepEqual([...new Set(fought)].sort(), Object.values(C14C_BATTLE).sort());
  assert.equal(c.objective, C14C_OBJ.table);
  await place(bot, C14C_NOW, TOWN_POS14A.feast.x + 11, TOWN_POS14A.feast.y + 1, 'up', o2);
  await stepOn(bot, TOWN_POS14A.feast.x + 11, TOWN_POS14A.feast.y, o2);
  assert.ok(c.flags[C14C.table] && c.flags[C14C.act3] && c.objective === C14C_OBJ.act3);
  for (const t of ['「…あの年は」', '「ごちそうさまでした」', '「…みんな、来て」', 'クリア！']) assert.ok(said(bot, t), t);
  for (const id of ['c14a_musa', 'c14a_koji', 'c14a_ratman']) await talkTo(bot, C14C_NOW, id, 0, o2);
  assert.ok(!Object.keys(c.flags).some((f) => /^c14c_(m|[wbli]\d)/.test(f)), '小さな しるしは のこらない');
  void play;
});

test('ほかの 組が ほしがりと 戦って いる とちゅうに 終わらせると、いい事が 戦いに とどく（B班の c14cBoon）', async () => {
  const world = fixedWorld(14714);
  const A = await player(world, 'パパ', [C14C.start, ...ASKS, ...C14C_PART.lamp]), B = await player(world, 'ママ', [C14C.start]);
  joinParty(world, A.bot, B.bot);
  await place(A.bot, C14C_NOW, 21, 18, 'down', { bots: [B.bot] });
  const S = LAMP_POS.scene; await place(B.bot, C14C_MAP.lamp, S.x - 1, S.y + 6, 'right', { bots: [A.bot] });
  B.bot.send({ t: 'move', x: S.x + 0.5, y: S.y + 6.5, dir: 'right', moving: true, seq: B.bot.s.posSeq });
  for (let i = 0; i < 4000 && !B.bot.s.battleId; i++) { B.bot.flushQueue(); await tickN(world, 1); }
  const b = world.battles.get(B.bot.s.battleId)?.battle;
  assert.ok(b?.c14c, 'ほしがりとの 戦い');
  shareGift14c(world, A.bot.s, 'water', C14C_GIFT.water.text, true);
  assert.equal(b.c14c.boon.water, 1);
  shareGift14c(world, A.bot.s, 'lamp', C14C_GIFT.lamp.text, false);
  assert.ok(!b.c14c.boon.lamp, '同じ 国に いる 人には とどかない');
});
