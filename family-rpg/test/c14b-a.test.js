// 第4部 第3章 第2幕「五つめの国」（第146回 A班: 世界と 物語）※ ネタバレ注意（物語の 中みを ためす）
// 今の 村の 空の 台（c14b_start）→ 50年前の 祭り（c14b_fair）→ 四つの 遊び（歌。c14b_song）→ 空の 荷車・豆（c14b_empty）→ 豆の木（中ボス c14b_goose）
//   → 屋敷（ボス c14b_giant）→ 約束（c14b_vow）→ 今（c14_act2）
// 戦いの 中みは B班。ここでは 決まった 戦いを テストの 中で すぐ 勝たせる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAPS, isBlocked, effectiveTile, condOk, canStand } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { C14A, C14A_LINE, C14A_GIFTS, C14A_END_OBJ } from '../public/js/shared/maps/c14a-flags.js';
import {
  PART4_C14B_OPEN, C14B, C14B_LINE, C14B_NEED, C14B_VERSE, C14B_VERSES, C14B_VERSE_KEYS, C14B_BATTLE, C14B_FAIR_BATTLE, C14B_TABLE, C14B_TRACKS, C14B_GO_OBJ,
} from '../public/js/shared/maps/c14b-flags.js';
import { C14B_MAP, C14B_MAP_IDS, C14B_NOW, C14B_MARK, C14B_KEY, C14B_PLAY, C14B_SAY, C14B_CHEST_IDS } from '../public/js/shared/maps/c14b-names.js';
import { C14B_CHESTS } from '../public/js/shared/maps/c14b.js';
import { TOWN_POS14A, TABLES14A } from '../public/js/shared/maps/c14a-rows.js';
import { TOWN_POS14B, FOOT_POS14B, STALK_POS14B, HOUSE_POS14B } from '../public/js/shared/maps/c14b-rows.js';
import { FOLK, FOLK_SEATS, FOLK_KIDS } from '../public/js/shared/maps/c14b-folk.js';
import { C13_KINGDOMS } from '../public/js/shared/maps/c13-flags.js';
import { C13D_LINE, C13D_NEED, C13D_ACT0 } from '../public/js/shared/maps/c13d-flags.js';
import { STORY_STEPS, SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { ch14Tables, applyCh14 } from '../public/js/shared/data/story-c14.js';
import { applyCh14b, c14bScripts, objective14b, C14B_OBJ, C14B_OBJ_ALL, VOW_SAY, CH14B_STORY_SCRIPTS } from '../public/js/shared/data/story-c14b.js';
import { wrapA9 } from '../public/js/shared/data/quests-v2-scripts.js';
import { SONG_OBJ_ALL, songObjective, FOLK_TALK_14B, THINGS_14B, VERSE_14B, STALL_PRIZES } from '../public/js/shared/data/story-c14b-fair.js';
import { SHARE_LYRICS } from '../public/js/client/audio-c14a.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { OBJECTIVE_TARGETS, liveTargets } from '../public/js/shared/data/quest-targets.js';
import { W_WELL, W_JUG, B_BASKET, B_FOLK, B_GOAL, B_HOT, bHot, L_TORCH, L_LAMPS, M_MILLS, FAIR_GAMES, STALLS } from '../public/js/shared/world/qv-scenes-c14b.js';
import { C9A_SPECIALS, C9A_NPC_LOOKS } from '../public/js/client/render/c9a-npc-art.js';
import { C9A_PAINTERS } from '../public/js/client/render/tiles-c9a.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { UPTO, flagsOf, said, addPlayer, place, stepOn, touch, play, talkTo, walkTo, fixedWorld } from './c9a-play.js';
import { step, quiet, pathTo, stride, goTo, press, joinParty } from './qb-helpers.js';
import { tickN } from './helpers.js';

// 幕が 閉じて いる 間も、開いた 形の 台本で ためす
applyCh14b(SCRIPTS, STORY_SCRIPTS, { open: true });
wrapA9(SCRIPTS);
// B班の 戦いが まだ ない 間の かり（取りこむと 使わない）
for (const id of Object.values(C14B_BATTLE)) FIXED_ENCOUNTERS[id] ||= { group: [['c14a_barrel', 1, 1]], canFlee: false };
const TOWN = C14B_MAP.town, FOOT = C14B_MAP.foot;
const hasOf = (list) => (f) => list.includes(f);
const CH2 = [...C13_KINGDOMS.map((k) => k.start), ...C13D_NEED, ...C13D_LINE, ...C14A_LINE, ...C14A_GIFTS];
const GROW = C14B_KEY.flatMap((k) => [k.has, k.on]);
const UP = (f) => {
  const i = C14B_LINE.indexOf(f), at = (g) => i >= C14B_LINE.indexOf(g);
  return [...UPTO(C13D_ACT0), ...CH2, ...C14B_LINE.slice(0, i + 1), ...(at(C14B.song) ? C14B_VERSES : []), ...(at(C14B.empty) && !at(C14B.vow) ? [C14B_MARK.dusk] : []), ...(at(C14B.giant) ? GROW : [])];
};
const FILES = ['maps/c14b-flags.js', 'maps/c14b-names.js', 'maps/c14b-rows.js', 'maps/c14b-folk.js', 'maps/c14b.js', 'data/story-c14b.js', 'data/story-c14b-fair.js', 'data/encounters-c14b-fair.js', 'world/qv-scenes-c14b.js'].map((f) => `public/js/shared/${f}`)
  .concat(['public/js/client/render/tiles-c14bx.js', 'public/js/client/render/c14b-npc-x.js']);
const ctx = (flags, extra = {}) => ({ c: { name: 'ソラ', quests: {} }, name: 'ソラ', night: false, flag: (f) => !!flags[f], has: () => false, count: () => 0, partyChars: () => [{ name: 'ソラ', job: 'warrior' }], quest: () => 0, ...extra });
async function player(world, name, upto = null, extra = [], job = 'warrior') {
  const P = await addPlayer(world, name, C13D_ACT0, [...CH2, ...(upto ? UP(upto) : []), ...extra], job);
  P.c.objective = objective14b((f) => !!P.c.flags[f]);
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
const flat = (q, out = []) => { for (const e of q || []) if (Array.isArray(e)) { if (typeof e[0] === 'string') out.push(e); if (e[0] === 'choice') for (const b of e[3]) flat(b, out); } return out; };

// ───── 1 ─────
test('下じき: 名前の 約束・線・閉じて いる 間は 始まらない・目標の 文と つながり', () => {
  assert.deepEqual(C14B_LINE, ['c14b_start', 'c14b_fair', 'c14b_song', 'c14b_empty', 'c14b_goose', 'c14b_giant', 'c14b_vow', 'c14_act2']);
  assert.deepEqual(C14B_VERSES, ['c14b_v_water', 'c14b_v_bread', 'c14b_v_lamp', 'c14b_v_wind']);
  assert.equal(C14B_NEED, C14A.act1);
  assert.deepEqual([C14B_MAP.town, C14B_MAP.stalk1, C14B_MAP.stalk2, C14B_MAP.house1, C14B_MAP.house2], ['c14b_town', 'c14b_stalk_1', 'c14b_stalk_2', 'c14b_house_1', 'c14b_house_2']);
  assert.deepEqual([C14B_BATTLE, C14B_TABLE], [{ goose: 'c14b_goose', giant: 'c14b_giant' }, { stalk: 't14b_stalk', house: 't14b_house' }]);
  assert.deepEqual(Object.values(C14B_TRACKS).filter((t) => t.startsWith('c14')), ['c14_title', 'c14b_fair', 'c14b_empty', 'c14b_stalk', 'c14b_house', 'c14b_giant', 'c14b_vow']);
  for (const f of [...C14B_LINE, ...C14B_VERSES]) assert.ok(!STORY_STEPS.includes(f));
  // 閉じた 形
  const closed = c14bScripts(false, { c14a_big: () => [['say', null, '前の ことば']] });
  const x = ctx(flagsOf(...UP(C14B.act2)));
  assert.deepEqual(closed.c14a_big(x), [['say', null, '前の ことば']]);
  for (const k of ['c14b_fair_event', 'c14b_vow_event', 'c14b_now_event', 'c14b_goose_event', 'c14b_giant_event']) assert.deepEqual(closed[k](x), [], k);
  // 目標: 線の どこでも、表と 台本の 文が 同じ
  const { progress: P, targets, talk } = ch14Tables(true, true);
  const last = (fl) => { const c = { flags: flagsOf(...fl) }; for (let i = P.length - 1; i >= 0; i--) if (P[i][0](c)) return P[i][1]; return null; };
  assert.equal(last([...UPTO(C13D_ACT0), ...CH2]), C14B_GO_OBJ);
  for (const f of C14B_LINE) assert.equal(last(UP(f)), objective14b(hasOf(UP(f))), f);
  assert.equal(last(UP(C14B.act2)), C14B_OBJ.act2); // 第147回: 第3幕が 開くと 第3幕の はじまりの 文
  for (const t of C14B_OBJ_ALL) { assert.ok(targets[t]?.length, `行き先: ${t}`); assert.ok(Object.values(talk[t] || {}).length === 4 && Object.values(talk[t]).every((s) => s.length >= 9), `ひとこと: ${t}`); }
  assert.equal(new Set(SONG_OBJ_ALL).size, 15);
  for (let b = 0; b < 15; b++) { const got = C14B_VERSES.filter((_, i) => b & (1 << i)); assert.equal(last([...UP(C14B.fair), ...got]), songObjective(hasOf(got))); }
  if (!PART4_C14B_OPEN) assert.ok(!OBJECTIVE_TARGETS[C14B_GO_OBJ] && last && ch14Tables().targets[C14A_END_OBJ], '閉じて いる 間は 前の 文の まま');
  void liveTargets; void applyCh14;
});

// ───── 2 ─────
test('字の きまり・せりふの 長さ・絵・宝箱・ひみつの ことばを 書かない・歌の さいごの 1行は だれも 歌わない', () => {
  for (const f of FILES) { assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`); assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f); }
  let n = 0;
  const src = FILES.map((f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).map((l) => l.replace(/ \/\/ .*$/, '')).join('\n')).join('\n');
  for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)) {
    const t = (m[1] ?? m[2]).replace(/\$\{[^}]*\}/g, '四つ');
    if (!/[ぁ-んァ-ン一-龠]/.test(t)) continue;
    n++;
    const ls = t.split('\\n');
    assert.ok(ls.length <= 2, `2行 まで: ${t}`);
    for (const l of ls) assert.ok([...l].length <= 32, `長い 行: ${l}`);
  }
  assert.ok(n > 500, `せりふ ${n}`);
  for (const w of ['カイ', 'ソリトゥス', 'トキネ', '第1部', '第2部', '千年前', '正体', 'ひみつ', '秘密', '死ん', 'ジャック', '精霊']) assert.ok(!src.includes(w), `「${w}」を 書かない`);
  assert.ok(!src.includes(SHARE_LYRICS.at(-1).text) && SHARE_LYRICS.length === 8, '最後の 1行');
  C14B_VERSE_KEYS.forEach((k, i) => assert.equal(VERSE_14B[k], `♪　${SHARE_LYRICS[i].text}`));
  assert.equal([...src.matchAll(/四百と、十一枚/g)].length, 1, 'お皿の 数は 1回だけ');
  assert.ok(!/影が、|影は|影も/.test(src.replace(/大きな影が/g, '')), '子の 足もとに ふれない');
  // 絵
  for (const [k, v] of Object.entries(T)) if (/^C14BX?_/.test(k)) assert.ok(C9A_PAINTERS[v] && TILE_INFO[v] && v >= 1061 && v <= 1140, `タイルの 絵: ${k}`);
  const all = flat(C14B_LINE.flatMap((f) => ['c14a_big', 'c14b_owan', 'c14b_fair_event', 'c14b_vow_event', 'c14b_now_event', 'c14b_goose_event', 'c14b_giant_event'].flatMap((s) => SCRIPTS[s](ctx(flagsOf(...UP(f).slice(0, -1)))))).concat(SCRIPTS.c14a_big(ctx(flagsOf(...UPTO(C13D_ACT0), ...CH2)))));
  const sprites = new Set(C14B_MAP_IDS.flatMap((id) => MAPS[id].npcs.map((q) => q.sprite)).concat(all.filter((q) => q[0] === 'actor').map((q) => q[2].sprite)));
  const generic = new Set(['onsen_granny', 'boy', 'girl', 'oldman', 'carpenter', 'c12a_koji', 'c12a_musa', 'c12a_nyanji']);
  for (const s of sprites) if (!s.startsWith('mon:')) assert.ok(generic.has(s) || C9A_SPECIALS.includes(s) || C9A_NPC_LOOKS[s], `絵: ${s}`);
  // 子の 足もとの 影は かかない
  for (const q of all) if (q[0] === 'actor' && String(q[2].sprite).startsWith('c14a_owan')) assert.equal(q[2].shadow, false);
  for (const q of MAPS[TOWN].npcs) if (q.sprite === 'c14a_owan') assert.ok(q.noShadow && !q.deco);
  // 宝箱
  const chests = C14B_MAP_IDS.flatMap((id) => MAPS[id].chests);
  assert.deepEqual(chests.map((c) => c.id).sort(), [...C14B_CHEST_IDS].sort());
  assert.deepEqual(Object.keys(C14B_CHESTS).sort(), [...C14B_CHEST_IDS].sort());
  assert.equal(chests.filter((c) => c.item === 'small_medal').length, 1);
  // 戦い
  const g = FIXED_ENCOUNTERS[C14B_FAIR_BATTLE];
  assert.ok(g.loseOk && !g.canFlee && g.group.every(([s]) => MONSTERS[s]));
  void STALL_PRIZES; void ITEMS;
});

// ───── 3 ─────
test('祭りの 村: 第1幕の 空の 席に みんな 人が いる・人の ことばは 60いじょうで どれも ちがう・夕方からは だれも いない・人も 壁に 数えた 道', () => {
  const m = MAPS[TOWN], now = MAPS[C14B_NOW];
  assert.ok(m.w === now.w && m.h === now.h);
  const day = hasOf(UP(C14B.fair)), eve = hasOf(UP(C14B.empty));
  const seat = new Set(FOLK_SEATS.map((f) => `${f[3]},${f[4]}`));
  for (const tb of TABLES14A) for (let x = tb.x0; x <= tb.x1; x++) for (const y of [tb.y - 1, tb.y + 1]) if (now.tiles[y * now.w + x] === T.C14A_BENCH) assert.ok(seat.has(`${x},${y}`), `席 ${x},${y} に 人が いる`);
  // となりに 同じ 姿（色ちがいも）が 来ない
  const shape = (f) => String(f[2]).replace(/[bc]$/, ''), at = new Map(FOLK.map((f) => [`${f[3]},${f[4]}`, f]));
  for (const f of FOLK) for (const [dx, dy] of [[1, 0], [0, 1], [0, 2]]) { const g = at.get(`${f[3] + dx},${f[4] + dy}`); assert.ok(!g || shape(g) !== shape(f), `${f[1]} と ${g?.[1]}`); }
  const talk = Object.values(FOLK_TALK_14B).map((l) => l.join('/'));
  assert.ok(new Set(talk).size === talk.length && FOLK.filter((f) => !f[6]).length === talk.length && talk.length >= 45, `${talk.length}`);
  assert.ok(THINGS_14B.length >= 30);
  const used = new Set([...m.actions.map((a) => a.script), ...m.npcs.filter((q) => !q.deco).map((q) => q.script)]);
  for (const s of used) { assert.ok(SCRIPTS[s], s); for (const has of [day, eve]) assert.ok(Array.isArray(SCRIPTS[s](ctx(Object.fromEntries([...(has === day ? UP(C14B.fair) : UP(C14B.empty))].map((f) => [f, true]))))), s); }
  assert.deepEqual(m.npcs.filter((q) => condOk(q.show, eve)).map((q) => q.id), ['c14b_owan_eve', 'c14b_shoe']);
  assert.equal(m.npcs.filter((q) => condOk(q.show, hasOf(UP(C14B.act2)))).length, m.npcs.filter((q) => condOk(q.show, day)).length, 'クリアの あとは、また 祭りの 日');
  for (const has of [day, eve, hasOf(UP(C14B.act2))]) {
    const r = reach(m, [TOWN_POS14B.land], has);
    for (const q of m.npcs.filter((v) => !v.deco && condOk(v.show, has))) {
      const x = Math.floor(q.x), y = Math.floor(q.y);
      assert.ok(nextTo(r, m, { x, y }), `${q.id} と 話せる`);
    }
    const ok = new Map();
    for (const a of m.actions.filter((v) => condOk(v.show, has))) ok.set(a.script, ok.get(a.script) || nextTo(r, m, a));
    for (const [s, v] of ok) if (!['c14b_x_window'].includes(s)) assert.ok(v, `${s} は しらべられる`);
  }
  // 遊びの 場所
  const r = reach(m, [TOWN_POS14B.land], day);
  for (const p of [W_WELL, W_JUG, B_BASKET, L_TORCH, ...L_LAMPS, ...M_MILLS, ...Object.values(STALLS).map((s) => s.at)]) assert.ok(nextTo(r, m, { x: Math.floor(p.x), y: Math.floor(p.y) }) || seenAt(r, m, { x: Math.floor(p.x), y: Math.floor(p.y) }), `${p.x},${p.y}`);
  for (const p of B_FOLK) assert.ok(seenAt(r, m, { x: Math.floor(p.x), y: Math.floor(p.y) }), `パンを ほしい 人 ${p.x},${p.y}`);
  void FOLK_KIDS;
});

// ───── 4 ─────
test('豆の木・屋敷: どの 階も とける・1マス はばの 曲がりかどが ない・豆を 植えると 渡れる・宝箱は 全部 取れる・場面の マスは よけて 通れない', () => {
  const FL = [[C14B_MAP.stalk1, STALK_POS14B[0], 0], [C14B_MAP.stalk2, STALK_POS14B[1], 1], [C14B_MAP.house1, HOUSE_POS14B[0], 2], [C14B_MAP.house2, HOUSE_POS14B[1], -1]];
  for (const [id, P, n] of FL) {
    const m = MAPS[id], K = C14B_KEY[n];
    for (const upto of [C14B.empty, C14B.goose, C14B.act2]) for (const grown of [false, true]) {
      const has = hasOf([...UP(upto).filter((f) => !GROW.includes(f)), ...(grown ? GROW : [])]);
      const { ok } = reach(m, [P.arrive], has);
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
        if (!ok(x, y)) continue;
        const N = ok(x, y - 1), S = ok(x, y + 1), E = ok(x + 1, y), W = ok(x - 1, y);
        if (N + S + E + W === 2 && (N || S) && (E || W)) assert.ok(ok(x + (E ? 1 : -1), y + (S ? 1 : -1)), `${id} ${x},${y} は 1マス はばの 曲がりかど`);
      }
    }
    const end = reach(m, [P.arrive], hasOf([...UP(C14B.act2)]));
    for (const c of m.chests) assert.ok(nextTo(end, m, c), `${c.id} は 取れる`);
    for (const w of m.warps) assert.ok(seenAt(end, m, w), `${id} 出入り口 ${w.x},${w.y}`);
    if (!K) continue;
    const pre = reach(m, [P.arrive], hasOf(UP(C14B.goose).filter((f) => !GROW.includes(f))));
    assert.ok(seenAt(pre, m, P.item) && nextTo(pre, m, P.soil), `${id}: 豆と 土は 手前`);
    const goal = P.up[0];
    assert.ok(!seenAt(pre, m, goal) && seenAt(reach(m, [P.arrive], hasOf([...UP(C14B.goose), K.has, K.on])), m, goal), `${id}: 植えると 上へ`);
  }
  for (const [id, P] of [FL[1], FL[3]]) {
    const m = MAPS[id], has = hasOf([...UP(C14B.act2)]), S = P.scene;
    const ok = (x, y) => !isBlocked(m, x, y, has) && !(x >= S.x && x < S.x + S.w && y >= S.y && y < S.y + S.h);
    const seen = new Set([P.arrive.y * m.w + P.arrive.x]), q = [P.arrive];
    while (q.length) { const p = q.pop(); for (const [dx, dy] of D4) { const x = p.x + dx, y = p.y + dy, k = y * m.w + x; if (!seen.has(k) && ok(x, y)) { seen.add(k); q.push({ x, y }); } } }
    assert.ok(!seen.has(P.boss.y * m.w + P.boss.x), `${id}: 場面の マスを ふまないと ボスへ 行けない`);
  }
  // 谷の おく: 夕方は 昔の 村へ・いつもは 今の 村へ もどる
  const f = MAPS[FOOT];
  for (const w of f.warps.filter((q) => q.y === 0)) assert.ok(w.to.map === C14B_NOW && w.alt.flag === C14B_MARK.dusk && w.alt.to.map === TOWN);
  for (const [fl, tile] of [[C14B.song, T.C14B_SOIL], [C14B.empty, T.C14B_LADDER], [C14B.vow, T.C14B_LADDER]]) assert.equal(effectiveTile(f, FOOT_POS14B.root[0].x, FOOT_POS14B.root[0].y, hasOf(UP(fl))), tile, fl);
});

// ───── 遊ぶ 手（四つの 遊び）─────
const game = (world, c) => world.qvScenes?.get(`${c.id}:c14b_fair`);
async function startGame(world, bots, b, k) { await talkTo(b, TOWN, `c14b_kid_${k}`, 0, { bots: bots.filter((q) => q !== b) }); await step(world, bots, 3); }
const faceTo = (b, p) => { const dx = p.x - b.s.x, dy = p.y - b.s.y; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; };
async function near(world, bots, b, p, speed = 4.6) { // となりの マスへ 歩く
  const m = MAPS[TOWN], has = world.hasFlagFn(b.s), x = Math.floor(p.x), y = Math.floor(p.y);
  const cand = [[0, 0], ...D4].map(([dx, dy]) => [x + dx, y + dy]).filter(([a, c]) => !isBlocked(m, a, c, has)).map(([a, c]) => ({ a, c, path: pathTo(world, b.s, a, c) })).filter((q) => q.path).sort((q, w) => q.path.length - w.path.length)[0];
  assert.ok(cand, `${p.x},${p.y} の となりへ 行ける`);
  await goTo(world, bots, b, cand.a, cand.c, speed);
}
const HANDS = {
  async water(world, bots, b, c, speed = 4.6) { for (let i = 0; i < 12 && !c.flags[C14B_VERSE.water]; i++) { await near(world, bots, b, W_WELL); await press(world, bots, b, faceTo(b, W_WELL)); await near(world, bots, b, W_JUG, speed); await step(world, bots, 30); await quiet(world, bots); } },
  async bread(world, bots, b, c) {
    for (let i = 0; i < 40 && !c.flags[C14B_VERSE.bread]; i++) {
      await near(world, bots, b, B_BASKET, 6); await press(world, bots, b, faceTo(b, B_BASKET));
      const st = game(world, c)?.st.bread; if (!st) { await step(world, bots, 5); await quiet(world, bots); continue; }
      const a = st.ask.map((q) => B_FOLK[q.i]).sort((p, q) => Math.hypot(p.x - b.s.x, p.y - b.s.y) - Math.hypot(q.x - b.s.x, q.y - b.s.y))[0];
      if (a) { const path = pathTo(world, b.s, Math.floor(a.x), Math.floor(a.y)); for (let t = 0; t < 400 && Math.hypot(b.s.x - a.x, b.s.y - a.y) > 3; t++) { stride(world, b, path, 6); await step(world, bots); } await press(world, bots, b); }
      await step(world, bots, 14); await quiet(world, bots);
    }
  },
  async lamp(world, bots, b, c) {
    for (let i = 0; i < 60 && !c.flags[C14B_VERSE.lamp]; i++) {
      const g = game(world, c), st = g?.st.lamp; if (!st) { await step(world, bots, 5); await quiet(world, bots); continue; }
      const has = st.fire.has(b.s.id), d = (p) => Math.hypot(p.x - b.s.x, p.y - b.s.y);
      const to = (has ? L_LAMPS.filter((_, j) => !st.lit[j]) : [L_TORCH, ...L_LAMPS.filter((_, j) => st.lit[j])]).sort((p, q) => d(p) - d(q))[0];
      if (!to) { await step(world, bots, 20); await quiet(world, bots); continue; }
      const m = MAPS[TOWN], hf = world.hasFlagFn(b.s), cell = D4.map(([x, y]) => [Math.floor(to.x) + x, Math.floor(to.y) + y]).filter(([x, y]) => !isBlocked(m, x, y, hf)).map(([x, y]) => pathTo(world, b.s, x, y)).filter(Boolean).sort((p, q) => p.length - q.length)[0];
      for (let t = 0; t < 600 && cell.length; t++) { if (st.wind > 1000) stride(world, b, cell, 4.6); await step(world, bots); if (has && !st.fire.has(b.s.id)) break; }
      await step(world, bots, 2);
    }
  },
  async wind(world, bots, b, c) { for (let i = 0; i < 40 && !c.flags[C14B_VERSE.wind]; i++) { const m = M_MILLS[[0, 1, 2, 3][i % 4]]; if (!game(world, c)?.st.wind) { await step(world, bots, 5); await quiet(world, bots); if (c.flags[C14B_VERSE.wind]) break; } await near(world, bots, b, m, 6); await press(world, bots, b, faceTo(b, m)); await step(world, bots, 2); if (game(world, c)?.st.ends.length) { await step(world, bots, 30); await quiet(world, bots); } } },
};

// ───── 5 ─────
test('四つの 遊び（ひとり・人の 速さ）: どれも 遊べて 歌を 1行ずつ もらえる・歌が そろうと 次の 目標・風の 樽に 負けても やり直せる', async () => {
  const world = fixedWorld(14620);
  const { bot, c } = await player(world, 'ソラ', C14B.fair);
  const t0 = {};
  for (const k of FAIR_GAMES) {
    await startGame(world, [bot], bot, k);
    assert.ok(c.flags[C14B_PLAY[k]] && game(world, c)?.st[k], `${k} が 始まる`);
    const at = game(world, c).t;
    await HANDS[k](world, [bot], bot, c);
    await quiet(world, [bot]);
    assert.ok(c.flags[C14B_VERSE[k]] && !c.flags[C14B_PLAY[k]], `${k} が できた`);
    assert.ok(said(bot, VERSE_14B[k]), VERSE_14B[k]);
    t0[k] = Math.round(((game(world, c)?.t || at) - at) / 1000);
  }
  assert.ok(c.flags[C14B.song] && c.objective === C14B_OBJ.song);
  for (const [k, s] of Object.entries(t0)) assert.ok(s < 150, `${k} ${s}びょう`);
  assert.ok(!c.flags.c14b_w1);
});

// ───── 6 ─────
test('四つの 遊び: 走って 水を こぼしても・パンを 落としても 終わる／家族 2人で 分かれて 同時に できる（フラグは リーダー）・屋台は 何度でも', async () => {
  const world = fixedWorld(14621);
  const { bot, c } = await player(world, 'ソラ', C14B.fair);
  const { bot: b2, c: c2 } = await player(world, 'ハナ', C14B.fair);
  joinParty(world, bot, b2);
  const bots = [bot, b2];
  await place(bot, TOWN, 21, 18, 'down', { bots: [b2] }); await place(b2, TOWN, 22, 18, 'down', { bots: [bot] });
  await startGame(world, bots, bot, 'water');
  await startGame(world, bots, b2, 'wind');
  assert.ok(game(world, c).st.water && game(world, c).st.wind, '2つの 遊びが 同時に 動く');
  await HANDS.wind(world, bots, b2, c);
  await HANDS.water(world, bots, bot, c, 6.2); // ずっと 走る（こぼれる）
  assert.ok(c.flags[C14B_VERSE.water] && c.flags[C14B_VERSE.wind] && !c2.flags[C14B_VERSE.water], 'しるしは リーダー');
  // パンを 持ったまま 立って いる → はねて 落ちる
  await startGame(world, bots, bot, 'bread');
  await near(world, bots, bot, B_BASKET); await press(world, bots, bot, faceTo(bot, B_BASKET));
  assert.equal(game(world, c).st.bread.hold.size, 1);
  await step(world, bots, 150);
  assert.ok(game(world, c).st.bread.hold.size === 0 && game(world, c).st.bread.n === 0);
  assert.ok(bHot({}) === B_HOT && bHot(game(world, c).st.bread) > B_HOT && bHot({ drop: 99 }) === B_HOT + 7500, '落とすと、次の パンは 少し 長く 持てる');
  await HANDS.bread(world, bots, b2, c);
  assert.ok(c.flags[C14B_VERSE.bread]);
  // 屋台（連打）
  await talkTo(bot, TOWN, 'c14b_f_drum', 0, { bots: [b2] });
  await place(bot, TOWN, 32, 28, 'down', { bots: [b2] });
  bot.choice = 0; bot.send({ t: 'interact', kind: 'tile', x: 32, y: 29 }); await step(world, bots, 6);
  for (let i = 0; i < 400 && (bot.s.busy || !game(world, c).st.stalls?.size); i++) await step(world, bots);
  assert.equal(game(world, c).st.stalls?.size, 1, '早食いが 始まる');
  for (let i = 0; i < 100 && game(world, c).st.stalls.size; i++) { bot.send({ t: 'interact', kind: 'tile', x: 32, y: 29 }); await step(world, bots, 2); }
  await step(world, bots, 60); await quiet(world, bots);
  assert.ok(said(bot, '口、食べた！'));
  assert.equal((c.quests.c14bs || 0) & 12, 12, '2つの 段');
});

// ───── 7 ─────
test('通し（ひとり）: 空の 台 → 祭り → 歌 → 空の 荷車 → 豆の木 → 屋敷 → わけ → 約束 → 今 → クリア・行き来・そのあと', async () => {
  const world = fixedWorld(14630);
  const { bot, c } = await player(world, 'ソラ');
  const o = { fought: [] };
  await touch(bot, { x: TOWN_POS14A.big.x, y: TOWN_POS14A.big.y + 1 }, 0, o).catch(() => {});
  await place(bot, C14B_NOW, 21, 18, 'up', o);
  await touch(bot, { x: TOWN_POS14A.big.x, y: TOWN_POS14A.big.y + 1 }, 0, o);
  assert.ok(c.flags[C14B.start] && c.flags[C14B.fair] && bot.s.map === TOWN, '場面 0・1');
  assert.ok(said(bot, 'はじめまして！') && said(bot, 'いるよー！') && said(bot, '第2幕　五つめの国'));
  assert.equal(c.objective, songObjective(() => false));
  await talkTo(bot, TOWN, 'c14b_owan', 0, o);
  assert.ok(!c.flags[C14B.empty]);
  for (const f of [...C14B_VERSES, C14B.song]) c.flags[f] = true;
  await talkTo(bot, TOWN, 'c14b_owan', 0, o);
  assert.ok(c.flags[C14B.empty] && c.flags[C14B_MARK.dusk] && bot.s.map === FOOT, '場面 3');
  for (const t of ['…もう、ないや。', '荷車、軽いね。', '悪い人は、一人もいなかった。', '…植えたら、増えるかな。', '…ふえすぎ。']) assert.ok(said(bot, t), t);
  for (const f of [C14B_MARK.half, C14B_MARK.bare, C14B_MARK.gone]) assert.ok(!c.flags[f], '場面の 間だけの しるしは 消える');
  assert.equal(c.objective, C14B_OBJ.empty);
  // 夕方の 村へ もどって、子と 話せる
  await walkTo(bot, FOOT_POS14B.north[0].x, FOOT_POS14B.north[0].y, o);
  assert.equal(bot.s.map, TOWN);
  await talkTo(bot, TOWN, 'c14b_owan_eve', 0, o);
  assert.ok(said(bot, 'ここで、待ってるね。'));
  await place(bot, TOWN, TOWN_POS14B.footBack.x, TOWN_POS14B.footBack.y, 'down', o);
  await walkTo(bot, TOWN_POS14B.soil[0].x, TOWN_POS14B.soil[0].y, o);
  assert.equal(bot.s.map, FOOT);
  await walkTo(bot, FOOT_POS14B.root[0].x, FOOT_POS14B.root[0].y, o);
  // 豆の木
  for (const [i, id, P, next] of [[0, C14B_MAP.stalk1, STALK_POS14B[0], C14B_MAP.stalk2], [1, C14B_MAP.stalk2, STALK_POS14B[1], C14B_MAP.house1], [2, C14B_MAP.house1, HOUSE_POS14B[0], C14B_MAP.house2]]) {
    assert.equal(bot.s.map, id);
    await touch(bot, P.soil, 0, o);
    assert.ok(!c.flags[C14B_KEY[i].on], '豆が ない うちは のびない');
    await talkTo(bot, id, `c14b_glint${i + 1}`, 0, o);
    assert.ok(c.flags[C14B_KEY[i].has]);
    await touch(bot, P.soil, 0, o);
    assert.ok(c.flags[C14B_KEY[i].on]);
    await place(bot, id, P.arrive.x, P.arrive.y, 'up', o);
    if (i === 1) { await walkTo(bot, P.boss.x, P.scene.y, o); assert.ok(o.fought.includes(C14B_BATTLE.goose) && c.flags[C14B.goose] && c.objective === C14B_OBJ.goose); }
    await walkTo(bot, P.up[0].x, P.up[0].y, o);
    assert.equal(bot.s.map, next);
  }
  bot.choice = 2; // 「約束する」
  const P = HOUSE_POS14B[1], path = MAPS[C14B_MAP.house2];
  await place(bot, C14B_MAP.house2, P.boss.x, P.scene.y + 2, 'up', {}); bot.choice = 2;
  await stepOn(bot, P.boss.x, P.scene.y + 1, o); bot.choice = 2;
  await stepOn(bot, P.boss.x, P.scene.y, o);
  void path;
  assert.ok(o.fought.includes(C14B_BATTLE.giant) && said(bot, '…静かに、なりすぎた。') && said(bot, '「おかわりした」。'), '場面 6');
  assert.ok(said(bot, 'あしたも、来る？') && said(bot, 'きみの分。') && said(bot, 'いってらっしゃい。'), '場面 7');
  assert.equal(c.quests[C14B_SAY], 3);
  assert.ok(said(bot, VOW_SAY[2].back) && !said(bot, VOW_SAY[0].back) && said(bot, '…あした、だったのに。') && said(bot, '…やっと、取りに来たか。'), '場面 8');
  assert.ok(bot.s.qvAt === C14B_NOW && !bot.s.qvPend, '終わって すぐに 出会いクエストは 始まらない');
  assert.ok(c.flags[C14B.act2] && !c.flags[C14B_MARK.dusk] && !c.flags[C14B_MARK.back] && c.objective === C14B_OBJ.act2);
  assert.equal(bot.s.map, C14B_NOW);
  // そのあと: 大皿・大木・行き来
  const has = bot.world.hasFlagFn(bot.s);
  assert.equal(effectiveTile(MAPS[C14B_NOW], TOWN_POS14A.big.x, TOWN_POS14A.big.y, has), T.C14B_BARE_NW);
  bot.choice = 0;
  await place(bot, C14B_NOW, 21, 37, 'down', o);
  await walkTo(bot, TOWN_POS14A.mist[0].x, TOWN_POS14A.mist[0].y, o);
  assert.equal(bot.s.map, FOOT);
  await walkTo(bot, FOOT_POS14B.north[0].x, FOOT_POS14B.north[0].y, o);
  assert.equal(bot.s.map, C14B_NOW, '今の 村へ もどる');
  await touch(bot, { x: TOWN_POS14A.big.x, y: TOWN_POS14A.big.y + 1 }, 0, o);
  assert.equal(bot.s.map, TOWN);
  await talkTo(bot, TOWN, 'c14b_owan', 0, o);
  assert.ok(said(bot, 'はじめまして、だよね？'));
  await touch(bot, { x: TOWN_POS14A.big.x, y: TOWN_POS14A.big.y + 1 }, 0, o);
  assert.equal(bot.s.map, C14B_NOW);
  const mine = Object.keys(c.flags).filter((f) => f.startsWith('c14b'));
  assert.ok(mine.length <= 20, `フラグ ${mine.length}: ${mine}`);
});

// ───── 7の つづき ─────
test('家族 2人: リーダーが もう 50年前に いても、後から 来た 人は 自分で 行ける・残った 人は 今へ もどれる（はじまりの 場面だけは リーダーと いっしょ）', async () => {
  const world = fixedWorld(14635);
  const A = await player(world, 'パパ', C14B.fair), B = await player(world, 'ママ');
  joinParty(world, A.bot, B.bot);
  const big = { x: TOWN_POS14A.big.x, y: TOWN_POS14A.big.y + 1 };
  await place(A.bot, TOWN, 10, 21, 'up', { bots: [B.bot] }); await place(B.bot, C14B_NOW, 21, 18, 'up', { bots: [A.bot] });
  await touch(B.bot, big, 0, { bots: [A.bot] });
  assert.ok(B.bot.s.map === TOWN && !B.c.flags[C14B.start], '後から 行ける（しるしは つかない）');
  await place(A.bot, C14B_NOW, 21, 26, 'up', { bots: [B.bot] });
  await touch(B.bot, big, 0, { bots: [A.bot] });
  assert.equal(B.bot.s.map, C14B_NOW, '1人でも もどれる');
  // まだ はじまって いない 時は、リーダーと いっしょに
  delete A.c.flags[C14B.start]; delete A.c.flags[C14B.fair];
  await place(A.bot, TOWN, 10, 21, 'up', { bots: [B.bot] });
  await touch(B.bot, big, 0, { bots: [A.bot] });
  assert.ok(B.bot.s.map === C14B_NOW && !A.c.flags[C14B.start] && B.bot.msgs.some((m) => m.t === 'toast' && m.text.includes('リーダーのパパと一緒に')));
});

test('場面の とちゅうで 切れても、もどった 時の 目標の 文が しるしと 合う・大皿の とちゅうの しるしは つぎに 始める 時に 消える', async () => {
  const cut = async (upto, extra, go, n) => { // n回めの「つぎへ」で 切れる
    const world = fixedWorld(14640 + n);
    const { bot, c } = await player(world, 'ソラ', upto, extra);
    const h0 = world.handle.bind(world), o = { max: 600 };
    let k = 0, on = false, dead = false;
    world.handle = (s, m, conn) => { if (dead) return; if (on && m.t === 'ack' && ++k === n) { dead = true; world.leaveWorld(bot.s); return; } h0(s, m, conn); };
    await go(bot, o, () => { on = true; });
    return dead ? c : null;
  };
  const P = HOUSE_POS14B[1];
  let cuts = 0;
  for (const [upto, extra, go] of [
    [null, [], async (b, o, arm) => { await place(b, C14B_NOW, 21, 17, 'up', o); arm(); b.send({ t: 'interact', kind: 'tile', x: TOWN_POS14A.big.x, y: TOWN_POS14A.big.y + 1 }); await play(b, o); }],
    [C14B.song, [], async (b, o, arm) => { await place(b, TOWN, 21, 17, 'up', o); arm(); await talkTo(b, TOWN, 'c14b_owan', 0, o); }],
    [C14B.goose, GROW, async (b, o, arm) => { await place(b, C14B_MAP.house2, 13, P.scene.y + 1, 'up', o); arm(); await stepOn(b, 13, P.scene.y, o); }],
  ]) for (let n = 1; n < 12; n++) {
    const c = await cut(upto, extra, go, n);
    if (!c) break;
    cuts++;
    if (!c.flags[C14B.act2]) assert.equal(c.objective, objective14b((f) => !!c.flags[f]), `${upto} ${n}`);
  }
  assert.ok(cuts >= 12, `${cuts}`);
  const flags = Object.fromEntries([...UP(C14B.song), C14B_MARK.gone, C14B_MARK.eve].map((f) => [f, true]));
  const first = flat(c14bScripts(true, {}).c14b_owan(ctx(flags))).findIndex((e) => e[0] === 'sync');
  assert.ok(first >= 0 && first < 6, 'はじめに 消す');
  // 約束の あとで 切れて、昼の 祭りの 子に 話しても おかしな 文に ならない
  for (const f of C14B_LINE) assert.ok(!JSON.stringify(c14bScripts(true, {}).c14b_owan(ctx(Object.fromEntries(UP(f).map((q) => [q, true]))))).includes('undefined'), f);
});

// ───── 8 ─────
test('とちゅうで 切れても つづく（祭り・約束・今）・負けて やり直し・約束の 言葉: 4つ とも 今の お皿の うらに・家族にも のこる', async () => {
  const world = fixedWorld(14640);
  for (const [i, v] of VOW_SAY.entries()) {
    const { bot, c } = await player(world, `ソ${i}`, C14B.giant);
    bot.choice = i;
    await place(bot, TOWN, 21, 26, 'up', {}); bot.choice = i;
    await walkTo(bot, 21, 24, {});
    assert.ok(c.flags[C14B.act2] && c.quests[C14B_SAY] === i + 1 && said(bot, v.kid) && said(bot, v.back), v.pick);
  }
  // 約束の あとで 切れた → 今の 村の 食卓の 前で つづき（言葉も 同じ）
  const { bot, c } = await player(world, 'ハナ', C14B.vow);
  c.quests = { ...(c.quests || {}), [C14B_SAY]: 2 };
  await place(bot, C14B_NOW, 21, 26, 'up', {});
  await walkTo(bot, 21, 24, {});
  assert.ok(c.flags[C14B.act2] && said(bot, VOW_SAY[1].back));
  // 祭りに 着いた ところで 切れた
  const { bot: b2, c: c2 } = await player(world, 'ミオ', C14B.start);
  await place(b2, TOWN, 21, 23, 'up', {});
  await place(b2, TOWN, 13, 18, 'up', {}); await stepOn(b2, 13, 17, {});
  assert.ok(c2.flags[C14B.fair]);
  // 家族 2人: えらぶのは 1人・言葉は 2人に のこる
  const A = await player(world, 'パパ', C14B.giant), B = await player(world, 'ママ', C14B.giant);
  joinParty(world, A.bot, B.bot);
  await place(A.bot, TOWN, 21, 26, 'up', { bots: [B.bot] }); await place(B.bot, TOWN, 22, 26, 'up', { bots: [A.bot] });
  A.bot.choice = 1; B.bot.choice = 1;
  await walkTo(A.bot, 21, 24, { bots: [B.bot] });
  assert.ok(A.c.flags[C14B.act2] && A.c.quests[C14B_SAY] === 2 && B.c.quests[C14B_SAY] === 2);
  assert.ok(said(B.bot, VOW_SAY[1].back), '2人とも 同じ 言葉を 見る');
  // 負けて やり直し
  let lose = 1;
  const { bot: b3, c: c3 } = await player(world, 'リク', C14B.goose, GROW);
  const o = { fought: [], lose: (id) => (id === C14B_BATTLE.giant && lose ? (lose--, true) : false) };
  const P = HOUSE_POS14B[1];
  await place(b3, C14B_MAP.house2, 13, P.scene.y + 1, 'up', o); await stepOn(b3, 13, P.scene.y, o);
  assert.ok(!c3.flags[C14B.giant], 'はじめは 負けた');
  const m0 = b3.msgs.length;
  await place(b3, C14B_MAP.house2, 13, P.scene.y + 1, 'up', o); await stepOn(b3, 13, P.scene.y, o);
  assert.ok(c3.flags[C14B.act2] && !said(b3, 'だきしめた', m0), '2回めは 話が 短い');
  void tickN; void play; void canStand; void CH14B_STORY_SCRIPTS;
});

// ───── 9 ─────（幕が 開いて いる 時だけ。閉じて いる 間は 表に 入れない）
test('出会いクエスト: 閉じて いる 間は 表に ない／a9 忘れ物（50年前で 持ち主を 見つけて、今の 人に 届ける）・a10 暴れなべ（料理人。走って かき混ぜる）', async () => {
  const { QV_MEET_BY_ID, qvFlag } = await import('../public/js/shared/data/quests-v2.js');
  if (!PART4_C14B_OPEN) { assert.ok(!QV_MEET_BY_ID.a9 && !QV_MEET_BY_ID.a10 && !MAPS[C14B_NOW].npcById.qv_a9_host); return; }
  const world = fixedWorld(14650);
  const { bot, c } = await player(world, 'ソラ', C14B.act2, [], 'cook');
  await talkTo(bot, C14B_NOW, 'qv_a9_host', 0, {});
  assert.ok(c.flags[qvFlag.on('a9')]);
  for (const id of ['c14b_f_u2', 'c14b_f_o0', 'c14b_kid_water']) await talkTo(bot, TOWN, id, 0, {});
  for (const [map, id] of [['c12c_capital', 'qv_a9_nami'], ['c13a_town', 'qv_a9_mugi'], ['c12c_capital', 'c12c_king']]) await talkTo(bot, map, id, 0, {});
  assert.ok(said(bot, '一足に、なった。') && said(bot, '追いこしとったわい') && said(bot, 'はなさなかったのじゃ。'));
  await talkTo(bot, C14B_NOW, 'qv_a9_host', 0, {});
  assert.ok(c.flags[qvFlag.done('a9')] && (c.vehicles || []).includes('qv_big_spoon'));
  const { A10_POTS } = await import('../public/js/shared/world/qv-scenes-c14b.js');
  await talkTo(bot, 'c13a_town', 'qv_a10_host', 0, {});
  assert.ok(c.flags[qvFlag.on('a10')]);
  await talkTo(bot, 'c13a_town', 'qv_a10_host', 0, {});
  for (let i = 0; i < 400 && !c.flags[qvFlag.done('a10')]; i++) {
    const st = world.qvScenes?.get(`${c.id}:a10`)?.st;
    if (st?.ph === 'go') {
      const p = A10_POTS[st.h.indexOf(Math.max(...st.h))], m = MAPS.c13a_town, has = world.hasFlagFn(bot.s);
      const to = D4.map(([x, y]) => [Math.floor(p.x) + x, Math.floor(p.y) + y]).filter(([x, y]) => !isBlocked(m, x, y, has)).map(([x, y]) => [x, y, pathTo(world, bot.s, x, y)]).filter((q) => q[2]).sort((a, b) => a[2].length - b[2].length)[0];
      await goTo(world, [bot], bot, to[0], to[1], 6); await press(world, [bot], bot, faceTo(bot, p)); await press(world, [bot], bot);
    } else { await step(world, [bot], 10); await quiet(world, [bot]); }
  }
  assert.ok(c.flags[qvFlag.done('a10')]);
  // 1つの 町に 出会いが 2つ: 前の 出会い（a6・a5）が すんで いても・「あとで」に して いても、新しい 方が 向こうから 来る
  const { qvMove } = await import('../public/js/shared/world/quests-v2.js');
  for (const [k, old, neu, map, job] of [[0, 'a6', 'a9', C14B_NOW, 'warrior'], [1, 'a5', 'a10', 'c13a_town', 'cook']]) for (const how of ['done', 'later']) {
    const w = fixedWorld(14660 + k), { bot: b2, c: q } = await player(w, 'ツキ', C14B.act2, [], job);
    if (how === 'done') q.flags[qvFlag.done(old)] = true;
    else { q.flags[qvFlag.met(old)] = true; (q.quests ||= {})[`q${old}z`] = 2; }
    const P = MAPS[map].npcById[`qv_${neu}_host`];
    w.placeSession(b2.s, map, Math.floor(P.x) + 0.5, Math.floor(P.y) + 3.5, 'up', true);
    Object.assign(b2.s, { qvAt: null, qvPend: null, invuln: 0 });
    qvMove(w, b2.s);
    for (let i = 0; i < 40 && !q.flags[qvFlag.met(neu)] && !q.flags[qvFlag.on(neu)]; i++) { await step(w, [b2], 10); await quiet(w, [b2]); }
    assert.ok(q.flags[qvFlag.met(neu)] || q.flags[qvFlag.on(neu)], `${old} ${how} → ${neu}`);
  }
});
