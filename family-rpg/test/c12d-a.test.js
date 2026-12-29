// 第4部 第1章 第4幕「みなもとの約束」（第123回 A班: 世界と 物語）※ ネタバレ注意（物語の 中みを ためす）
// c12_act3 → 水の 都の 城（おこった 王・題の 画面。c12d_start）→ 城の 古い 部屋（c12d_secret）→ かれ川の 道の 山の 入口
//   → みなもとの 山 1〜4階（ハンドル 2つ・中ボス c12d_pocket）→ みなもと湖（ボス c12d_gabryu → わけあう c12d_share）→ 都の 広場（c12_act4）
// 戦いの 中みは B班。ここでは 決まった 戦いを テストの 中で すぐ 勝たせる（本当に 戦う 通しは test/c12d.test.js）
import { test } from 'node:test';
import { MONSTER_ART as MONSTER_ART_ALL } from '../public/js/client/render/monsters.js';
import { MONSTERS as MONSTERS_ALL } from '../public/js/shared/data/monsters.js';
const MONSTER_ART_JQ = (sp) => MONSTER_ART_ALL[sp] || MONSTER_ART_ALL[MONSTERS_ALL[sp]?.art];
import assert from 'node:assert/strict';
import { MAPS, isBlocked, effectiveTile, condOk, canStand } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { C12D, C12D_LINE, C12D_ACT0, C12D_BATTLE, C12D_TABLE, C12D_TRACKS, C12D_TRACK_IDS, C12D_NECKLACE, PART4_C12D_OPEN, C12_END_TITLE } from '../public/js/shared/maps/c12d-flags.js';
import { C12D_MAP, C12D_MAP_IDS, C12D_MT_MAPS, C12D_MARK, C12D_CHEST_IDS, C12D_CAPITAL, C12D_FIELD, C12D_VILLAGE, C12D_CONTROL, C12D_PROMISE_ITEM } from '../public/js/shared/maps/c12d-names.js';
import { C12D_CHESTS, lakeLowCells12d } from '../public/js/shared/maps/c12d.js';
import {
  OLDROOM_POS12D, CASTLE_STAIRS12D, CASTLE_BACK12D, PLAZA12D, PROMISE_STONE12D, FIELD_CAVE12D, FIELD_BACK12D, MT_POS12D, LAKE_POS12D,
} from '../public/js/shared/maps/c12d-rows.js';
import { CAPITAL_POS12C, VILLAGE_POS12C, FIELD_POS12C } from '../public/js/shared/maps/c12c-rows.js';
import { C12C_OBJ } from '../public/js/shared/data/story-c12c.js';
import { STORY_STEPS, SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { ch12Tables, c12cAct3Objective } from '../public/js/shared/data/story-c12.js';
import {
  C12D_OBJ, C12D_OBJ_ALL, CH12D_PROGRESS, CH12D_OBJECTIVE_TARGETS, CH12D_OBJECTIVE_TALK, c12dScripts, applyCh12d, objective12d, c12dTitleSteps,
} from '../public/js/shared/data/story-c12d.js';
import { WORK14_QUESTS } from '../public/js/shared/data/sidequests-work14.js';
import { WQ14, WQ14_OPEN, WORK14_NPC_IDS } from '../public/js/shared/maps/work-quests14.js';
import { FAMILY_QUESTS } from '../public/js/shared/data/sidequests-family.js';
import { BOSS_RETRY, BOSS_HINT_WHO, BOSS_HINTS } from '../public/js/shared/data/boss-hints.js';
import { retrySpot } from '../public/js/shared/world/boss-hints.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { MEDAL_SPOT_BY_ID } from '../public/js/shared/maps/casino.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { ruraPlaceIds, ruraCastOk } from '../public/js/shared/data/rura-places.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { companionJoin } from '../public/js/shared/world/party.js';
import { C9A_SPECIALS, C9A_NPC_LOOKS } from '../public/js/client/render/c9a-npc-art.js';
import { hasProp18 } from '../public/js/client/render/c18-props.js';
import { C12D_PAINTERS } from '../public/js/client/render/tiles-c12d.js';
import { C12D_TRACKS as AUDIO_C12D } from '../public/js/client/audio-c12d.js';
import { C12C_TRACKS as AUDIO_C12C } from '../public/js/client/audio-c12c.js';
import { C12A_TRACKS as AUDIO_C12A } from '../public/js/client/audio-c12a.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { Bot, tickN } from './helpers.js';
import { UPTO, flagsOf, said, addPlayer, play, place, stepOn, talkTo, walkTo, touch, fixedWorld } from './c9a-play.js';

const ctx = (flags, extra = {}) => ({ c: { name: 'ソラ' }, name: 'ソラ', night: false, flag: (f) => !!flags[f], has: () => true, count: () => 0, partyChars: () => [], ...extra });
const hasOf = (list) => (f) => list.includes(f);
const FILES = ['public/js/shared/maps/c12d-flags.js', 'public/js/shared/maps/c12d-names.js', 'public/js/shared/data/story-c12d.js', 'public/js/shared/maps/c12d.js',
  'public/js/shared/maps/c12d-rows.js', 'public/js/client/render/c12d-npc-art.js', 'public/js/client/render/tiles-c12d.js', 'public/js/shared/data/items-c12d-key.js',
  'public/js/shared/data/sidequests-work14.js', 'public/js/shared/maps/work-quests14.js'];
const HANDLES = [C12D_MARK.handle2, C12D_MARK.handle4];
// 幕を 開ける 前の 本体の 王（テストの 中で 開ける 前に 取って おく）
const BODY_KING = SCRIPTS.c12c_king;
let opened = false;
function openAct() {
  if (opened) return;
  opened = true;
  applyCh12d(SCRIPTS, STORY_SCRIPTS, { title: c12dTitleSteps, open: true });
}
async function act0Player(world, name, upto = C12D_ACT0, job) {
  openAct();
  const P = await addPlayer(world, name, upto, [], job);
  P.c.objective = objective12d((f) => !!P.c.flags[f]);
  return P;
}
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const npcBlock = (m, x, y, has) => m.npcs.some((n) => n.solid && condOk(n.show, has) && (n.big ? Math.abs(x + 0.5 - n.x) < 1.5 && y <= Math.floor(n.y) && y >= Math.floor(n.y) - 1 : Math.floor(n.x) === x && Math.floor(n.y) === y));
function reach(m, start, has) {
  const ok = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && !isBlocked(m, x, y, has) && !npcBlock(m, x, y, has) && !m.chestAt.has(y * m.w + x);
  const seen = new Set([start.y * m.w + start.x]);
  const q = [[start.x, start.y]];
  while (q.length) {
    const [x, y] = q.pop();
    for (const [dx, dy] of D4) {
      const nx = x + dx, ny = y + dy, k = ny * m.w + nx;
      if (seen.has(k) || !ok(nx, ny)) continue;
      seen.add(k);
      q.push([nx, ny]);
    }
  }
  return { seen, ok };
}
function corners(m, ok, id) {
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (!ok(x, y)) continue;
    const N = ok(x, y - 1), S = ok(x, y + 1), E = ok(x + 1, y), W = ok(x - 1, y);
    if (N + S + E + W === 2 && (N || S) && (E || W)) assert.ok(ok(x + (E ? 1 : -1), y + (S ? 1 : -1)), `${id} ${x},${y} は 1マス はばの 曲がりかど`);
  }
}
const seenAt = (r, m, p) => r.seen.has(p.y * m.w + p.x);
const nextTo = (r, m, p) => D4.some(([dx, dy]) => r.seen.has((p.y + dy) * m.w + p.x + dx));

// ───── 1 ─────
test('名前の 約束: 一本の 線・マップ 6まい・宝箱は お金・素材・メダル だけ・やり直しの 行き先（ノクト）・タイル・字の きまり', () => {
  assert.deepEqual(C12D_LINE, ['c12d_start', 'c12d_secret', 'c12d_pocket', 'c12d_gabryu', 'c12d_share', 'c12_act4']);
  const i = STORY_STEPS.indexOf(C12D_ACT0);
  assert.deepEqual(STORY_STEPS.slice(i, i + 7), [C12D_ACT0, ...C12D_LINE], '一本の 線は 第3幕 クリアの うしろ');
  assert.equal(STORY_STEPS.at(-1), C12D.act4, '第1章の さいご');
  for (const f of Object.values(C12D_MARK)) assert.ok(!STORY_STEPS.includes(f), `${f} は 線に 入れない`);
  assert.deepEqual(C12D_BATTLE, { pocket: 'c12d_pocket', gabryu: 'c12d_gabryu' }, 'B班と 合わせた id');
  assert.deepEqual(C12D_TABLE, { mt: 't12d_mt', lake: 't12d_lake' });
  assert.equal(C12D_NECKLACE, 'c12d_necklace');
  assert.equal(C12D_MAP_IDS.length, 6);
  for (const id of C12D_MAP_IDS) assert.ok(MAPS[id]?.noExplore, `${id}: ある・行った 所は 取らない（セーブを 小さく）`);
  for (const [k, id] of C12D_MT_MAPS.entries()) assert.ok(MAPS[id].kind === 'dungeon' && id.endsWith(`_${k + 1}`) && MAPS[id].bgm === C12D_TRACKS.mt, id);
  assert.equal(MAPS[C12D_MAP.lake].bgm, C12D_TRACKS.lake);
  // 曲は F班の 曲（都と 城は 第3幕の 水の 都の 曲・中ボスは 第1幕の ポケット団の 曲）
  for (const id of C12D_TRACK_IDS) assert.ok(AUDIO_C12D[id] || AUDIO_C12C[id] || AUDIO_C12A[id], `曲: ${id}`);
  // 宝箱（物語の 宝箱に 装備・たねは 入れない）
  const chests = C12D_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => ({ ...c, map: id })));
  assert.deepEqual(chests.map((c) => c.id).sort(), [...C12D_CHEST_IDS].sort());
  assert.deepEqual(Object.keys(C12D_CHESTS).sort(), [...C12D_CHEST_IDS].sort());
  let medals = 0;
  for (const c of chests) {
    if (c.gold) { assert.ok(c.gold >= 5000 && !c.item, c.id); continue; }
    const it = ITEMS[c.item];
    assert.ok(it, `${c.id}: ${c.item}`);
    assert.ok(!['weapon', 'armor', 'shield', 'head', 'acc'].includes(it.type), `${c.id}: 装備は 入れない`);
    if (c.item === 'small_medal') {
      medals++;
      assert.ok(MEDAL_SPOT_BY_ID[c.medal]?.how === 'chest' && MEDAL_SPOT_BY_ID[c.medal].map === c.map && c.map === C12D_MAP.mt4, `${c.id}: メダルの 場所`);
    } else assert.ok(/_shard$|star_sand/.test(c.item), `${c.id}: 素材（${c.item}）`);
  }
  assert.equal(medals, 1);
  // だいじな 物
  assert.equal(ITEMS[C12D_PROMISE_ITEM].type, 'key');
  assert.equal(ITEMS[C12D_PROMISE_ITEM].name, '約束のしるし（水）');
  // やり直しの 行き先（言う 人は ノクト）
  assert.equal(BOSS_RETRY[C12D_BATTLE.pocket], 'c12d_pocket_event');
  assert.equal(BOSS_RETRY[C12D_BATTLE.gabryu], 'c12d_gabryu_event');
  for (const id of Object.values(C12D_BATTLE)) assert.equal(BOSS_HINT_WHO[id], 'ノクト');
  const has = hasOf([...UPTO(C12D.secret), ...HANDLES]);
  for (const [id, map] of [[C12D_BATTLE.pocket, C12D_MAP.mt3], [C12D_BATTLE.gabryu, C12D_MAP.lake]]) {
    const sp = retrySpot(id, map, has);
    assert.ok(sp && canStand(MAPS[map], sp.x, sp.y, has), `${id} の やり直しの 場所`);
  }
  // タイルの 絵
  for (const [k, v] of Object.entries(T)) if (k.startsWith('C12D_')) assert.ok(C12D_PAINTERS[v] && TILE_INFO[v], `タイルの 絵: ${k}`);
  // 字の きまり（4項目 0件）
  for (const f of FILES) assert.ok(gameFiles().some((g) => g.endsWith(f)), `kanji-check が 見る: ${f}`);
  for (const f of FILES) {
    const r = checkFile(new URL(`../${f}`, import.meta.url).pathname);
    assert.deepEqual(r, [], `${f}: ${JSON.stringify(r.slice(0, 3))}`);
  }
});

// 台本を ぜんぶ 集める（いろいろな すすみぐあいで）
function allText() {
  openAct();
  const S = c12dScripts(c12dTitleSteps, true, SCRIPTS);
  const out = [];
  const states = [UPTO(C12D_ACT0), ...C12D_LINE.map((f) => UPTO(f)), [...UPTO(C12D.secret), ...HANDLES, C12D_MARK.inside]];
  for (const fl of states) for (const fn of Object.values(S)) out.push(fn(ctx(flagsOf(...fl))));
  for (const fl of [[], Object.values(WQ14_OPEN), [...Object.values(WQ14_OPEN), ...Object.values(WQ14)]]) {
    for (const [id, fn] of Object.entries(SCRIPTS)) if (/^fq_(cycle|kfield|jar)_/.test(id)) out.push(fn(ctx(flagsOf(...fl))));
  }
  return out;
}

// ───── 2 ─────
test('台本の きまり: カイ・第1部と 第2部の ひみつを 書かない・もとの 作品と 人物の 名前を 使わない・せりふは 短く', () => {
  const out = allText();
  const text = JSON.stringify(out) + JSON.stringify(WORK14_QUESTS);
  for (const w of ['カイ', 'ソリトゥス', 'トキネ', 'ネフィ', 'カリム', 'ミナモ', 'リオン', '勇者', '紋章', '第1部', '第2部', '千年前', '正体', 'ひみつ', '秘密', '死ん',
    'ワイリー', 'ロックマン', 'ロック', 'ライト博士', 'Dr.', 'カプコン', 'ロケット団', 'ムサシ', 'コジロウ', 'ニャース', 'ポケモン', 'ピカチュウ', 'ガブリアス',
    'カイリュー', 'ギャラドス', 'ミロカロス', 'ドラクエ', 'ドラゴンクエスト', 'ゴジラ']) {
    assert.ok(!text.includes(w), `台本に「${w}」を 書かない`);
  }
  const says = [];
  const walk = (v) => { if (!Array.isArray(v)) return; if (v[0] === 'say') says.push(v); else v.forEach(walk); };
  walk(out);
  assert.ok(says.length > 150, `せりふ ${says.length}`);
  for (const s of says) {
    const ls = String(s[2]).split('\n');
    assert.ok(ls.length <= 2, `2行 まで: ${s[2]}`);
    for (const l of ls) assert.ok([...l].length <= 32, `長い 行: ${l}`);
  }
  // 9-1 の 中み（題・王・早馬・竜・村の 人・王の まちがい・約束・博士・ミオ・さいごの 題と 目標）
  const all = JSON.stringify(out);
  for (const w of ['第1章　海の向こうへ', '第4幕　みなもとの約束', C12_END_TITLE, '勝手に、水門を、開けおって', 'みなもと湖の、水が', '真っ青', '水のみ竜', 'ポケット団', 'みなもとの王冠',
    'のどが…かわいた', '村の井戸の、水じゃ', 'わしは、まちがって、おった', '分け合う', '長もちする', 'わしが、水門を、見る', 'ありがとう', C12D_OBJ.act4]) {
    assert.ok(all.includes(w), `台本に「${w}」`);
  }
  // 題の 画面は 城の 場面・さいごの 題は 広場の 場面
  const s0 = JSON.stringify(c12dScripts(c12dTitleSteps, true, {}).c12d_angry_event(ctx(flagsOf(...UPTO(C12D_ACT0)))));
  assert.ok(s0.includes('第1章　海の向こうへ') && s0.includes('第4幕　みなもとの約束'));
  const s5 = JSON.stringify(c12dScripts(c12dTitleSteps, true, {}).c12d_promise_event(ctx(flagsOf(...UPTO(C12D.share)))));
  assert.ok(s5.includes(C12_END_TITLE) && s5.includes(`"${C12D_PROMISE_ITEM}"`) && s5.includes(`"${C12D.act4}"`));
});

// ───── 3 ─────
test('閉じた 幕（PART4_C12D_OPEN）: 第3幕 クリアの あとも 都の 王は 今の まま・足した 物は フラグで だけ 出る', () => {
  const a = flagsOf(...UPTO(C12D_ACT0));
  const king0 = () => [['say', 'ミズハ王', '……。']];
  const closed = c12dScripts(c12dTitleSteps, false, { c12c_king: king0 });
  for (const k of ['c12d_angry_event', 'c12d_secret_event']) assert.deepEqual(closed[k](ctx(a)), [], k);
  assert.deepEqual(closed.c12c_king(ctx(a)), king0(), '都の 王は 今の まま');
  if (!PART4_C12D_OPEN) {
    assert.deepEqual(ch12Tables(true, true, true).progress.at(-1), [C12D_ACT0, C12C_OBJ.act3], '閉じて いる 間の さいごの 目標は 今の まま');
    assert.equal(c12cAct3Objective(), C12C_OBJ.act3);
    assert.ok(JSON.stringify(BODY_KING(ctx(a))).includes('（続きは、アップデートで！）'), '本体の 王も 今の まま');
  }
  // 水の 都に 足した 物は c12_act3 から（古い 部屋への 階段は 場面 0 の あとだけ）
  const cap = MAPS[C12D_CAPITAL];
  const tr = cap.triggers.find((t) => t.script === 'c12d_angry_event');
  assert.ok(tr && !condOk(tr.show, hasOf(UPTO('c12c_flow'))) && condOk(tr.show, (f) => !!a[f]));
  for (const p of CASTLE_STAIRS12D) {
    assert.equal(effectiveTile(cap, p.x, p.y, (f) => !!a[f]), T.FLOOR_STONE, `${p.x},${p.y} は ふだん ゆか`);
    assert.equal(effectiveTile(cap, p.x, p.y, (f) => !!a[f] || f === C12D.start), T.STAIRS_DOWN, `${p.x},${p.y} は 階段に`);
    const w = cap.warpAt.get(p.y * cap.w + p.x);
    assert.ok(w && !condOk(w.show, (f) => !!a[f]) && w.to.map === C12D_MAP.oldroom);
  }
  // かれ川の 道の 山の 入口は 場面 1 の あと
  const f = MAPS[C12D_FIELD];
  for (const p of FIELD_CAVE12D) {
    assert.ok(isBlocked(f, p.x, p.y, hasOf(UPTO(C12D.start))), '山の 入口は まだ 岩はだ');
    assert.ok(!isBlocked(f, p.x, p.y, hasOf(UPTO(C12D.secret))) && effectiveTile(f, p.x, p.y, hasOf(UPTO(C12D.secret))) === T.C12D_CAVE_MOUTH);
  }
  // 開けた 形: 王に 話しても 場面 0
  const open = c12dScripts(c12dTitleSteps, true, { c12c_king: king0 });
  assert.ok(JSON.stringify(open.c12c_king(ctx(a))).includes(`"${C12D.start}"`), '開くと 王からも 場面 0');
  assert.deepEqual(open.c12c_king(ctx(flagsOf(...UPTO('c12c_flow')))), king0(), '第3幕の 間は 今の まま');
  assert.deepEqual(open.c12d_angry_event(ctx({ ...a, [C12D.start]: true })), [], '1回だけ');
});

// ───── 4 ─────
test('目標: すすみぐあいから なおせる・前の 文（続きはアップデートで）は 開くと 表から ぬける・行き先と ひとこと', () => {
  const o = (...fl) => objective12d(hasOf([C12D_ACT0, ...fl]));
  assert.equal(o(), C12D_OBJ.go);
  assert.equal(C12D_OBJ.go, '水の国の王に会いに行こう');
  assert.ok(C12C_OBJ.act3.startsWith(C12D_OBJ.go) && C12C_OBJ.act3 !== C12D_OBJ.go);
  assert.equal(C12D_OBJ.act4, '四つの王国をめぐろう（続きはアップデートで！）');
  for (const f of C12D_LINE) assert.equal(o(...UPTO(f)), C12D_OBJ[Object.keys(C12D).find((k) => C12D[k] === f)], f);
  // 第124回 A班: 第2章の 国の 幕が 開くと 第4幕の さいごの 文は 第2章の 表（story-c13.js）に うつる ので、ここは 第2章が 閉じた 形で 見る（開いた 形は test/part4-c13-base.test.js）
  const T0 = ch12Tables(true, true, true, true, false);
  const prog = (flags) => { const c = { flags: flagsOf(...flags) }; for (let i = T0.progress.length - 1; i >= 0; i--) { const [k, t] = T0.progress[i]; if (typeof k === 'function' ? k(c) : c.flags[k]) return t; } return null; };
  for (const f of [C12D_ACT0, ...C12D_LINE]) assert.equal(prog(UPTO(f)), objective12d(hasOf(UPTO(f))), f);
  for (const tb of ['progress', 'targets', 'talk']) {
    const list = tb === 'progress' ? T0.progress.map((p) => p[1]) : Object.keys(T0[tb]);
    assert.ok(!list.includes(C12C_OBJ.act3), `${tb}: 前の 文は ぬく`);
    assert.ok(list.includes(C12D_OBJ.go), `${tb}: 新しい 文`);
    const T1 = ch12Tables(true, true, true, false);
    const l1 = tb === 'progress' ? T1.progress.map((p) => p[1]) : Object.keys(T1[tb]);
    assert.ok(l1.includes(C12C_OBJ.act3) && !l1.includes(C12D_OBJ.go), `${tb}: 閉じて いる 間は 今の まま`);
  }
  assert.equal(c12cAct3Objective(true), C12D_OBJ.go);
  for (const t of C12D_OBJ_ALL) {
    assert.ok(CH12D_OBJECTIVE_TARGETS[t]?.length, `行き先: ${t}`);
    for (const p of CH12D_OBJECTIVE_TARGETS[t]) {
      if (p.npc) { assert.ok(Object.values(MAPS).some((m) => m.npcById?.[p.npc]), p.npc); continue; }
      const m = MAPS[p.map];
      assert.ok(m && (!isBlocked(m, p.x, p.y, () => true) || m.warpAt.has(p.y * m.w + p.x) || m.actionAt.has(p.y * m.w + p.x)), `${t} ${p.map} ${p.x},${p.y}`);
    }
    const talk = CH12D_OBJECTIVE_TALK[t];
    assert.ok(talk, `ひとこと: ${t}`);
    for (const k of ['self', 'bold', 'kind', 'kid']) assert.ok(talk[k] && [...talk[k]].length >= 9, `${t} ${k} は 9字 いじょう`);
  }
  assert.equal(CH12D_PROGRESS.length, 7);
});

// ───── 5 ─────
test('どの 階も とける（ハンドルで 流れを 止めると 先へ）・1マス はばの 曲がりかどが ない・湖に 水が もどった あとも 行ける', () => {
  for (const [n, id] of C12D_MT_MAPS.entries()) {
    const m = MAPS[id];
    const P = MT_POS12D[n];
    for (const fl of [[], HANDLES]) {
      const has = hasOf([...UPTO(C12D.secret), ...fl]);
      const r = reach(m, P.arrive, has);
      corners(m, r.ok, `${id} ${fl.length}`);
      const all = fl.length > 0;
      for (const w of m.warps) if (all || !P.handle || w.to.map === (n === 0 ? C12D_FIELD : C12D_MT_MAPS[n - 1])) assert.ok(seenAt(r, m, w), `${id} ${fl.join('+') || '-'}: ${w.x},${w.y} → ${w.to.map}`);
      if (all) for (const c of m.chests) assert.ok(nextTo(r, m, c), `${id}: ${c.id} に 行ける`);
    }
    // ハンドルを 回さないと 上へ 行けない（2階・4階）。ハンドルの となりには 立てる
    if (P.handle) {
      const r = reach(m, P.arrive, hasOf(UPTO(C12D.secret)));
      assert.ok(!P.up.some((d) => seenAt(r, m, d)), `${id}: 水の 流れが 道を ふさぐ`);
      assert.ok(nextTo(r, m, P.handle), `${id}: ハンドルの となりに 立てる`);
      assert.equal(effectiveTile(m, P.handle.x, P.handle.y, hasOf([C12D_MARK[P.handle.mark]])), T.C12D_HANDLE_ON);
    }
    // 上の 階から 下りて 来ても 下へ もどれる
    const rb = reach(m, P.back, hasOf([...UPTO(C12D.pocket), ...HANDLES]));
    for (const d of P.down) assert.ok(seenAt(rb, m, d), `${id}: 上から 来て 下へ`);
  }
  // 3階: 部屋に 入ると かならず 場面の マスを ふむ（中ボスを よけて 階段へ 行けない）
  const m3 = MAPS[C12D_MAP.mt3];
  const ok3 = (x, y) => !isBlocked(m3, x, y, () => false) && !(x >= MT_POS12D[2].scene.x && x < MT_POS12D[2].scene.x + MT_POS12D[2].scene.w && y >= MT_POS12D[2].scene.y && y < MT_POS12D[2].scene.y + MT_POS12D[2].scene.h);
  const seen3 = new Set([MT_POS12D[2].arrive.y * m3.w + MT_POS12D[2].arrive.x]);
  const q3 = [MT_POS12D[2].arrive];
  while (q3.length) { const p = q3.pop(); for (const [dx, dy] of D4) { const x = p.x + dx, y = p.y + dy, k = y * m3.w + x; if (!seen3.has(k) && ok3(x, y)) { seen3.add(k); q3.push({ x, y }); } } }
  assert.ok(!MT_POS12D[2].up.some((p) => seen3.has(p.y * m3.w + p.x)), '場面の マスを ふまないと 階段へ 行けない');
  // みなもと湖: 水が もどる 前と あと
  const lake = MAPS[C12D_MAP.lake];
  for (const fl of [UPTO(C12D.secret), UPTO(C12D.act4)]) {
    const has = hasOf(fl);
    const r = reach(lake, LAKE_POS12D.arrive, has);
    corners(lake, r.ok, `${lake.id} ${fl.length}`);
    for (const w of lake.warps) assert.ok(seenAt(r, lake, w), `湖: ${w.x},${w.y}`);
    for (const c of lake.chests) assert.ok(nextTo(r, lake, c), `湖: ${c.id}`);
    for (const t of lake.triggers) assert.ok(r.seen.has(t.y * lake.w + t.x + 13), `湖: ${t.script}`);
  }
  for (const p of lakeLowCells12d()) {
    assert.equal(effectiveTile(lake, p.x, p.y, hasOf(UPTO(C12D.gabryu))), T.C12D_LAKE_LOW);
    assert.equal(effectiveTile(lake, p.x, p.y, hasOf(UPTO(C12D.share))), T.WATER, `湖の そこに 水 ${p.x},${p.y}`);
    assert.ok(lake.zoneAt(p.x, p.y).startsWith('safe'), `湖の そこに 魔物は 出ない ${p.x},${p.y}`);
  }
  // 湖: 山から 来る 道は かならず 岸の 場面の マスを ふむ
  const okL = (x, y) => !isBlocked(lake, x, y, () => false) && !(y >= LAKE_POS12D.scene.y && y < LAKE_POS12D.scene.y + LAKE_POS12D.scene.h);
  const seenL = new Set([LAKE_POS12D.arrive.y * lake.w + LAKE_POS12D.arrive.x]);
  const qL = [LAKE_POS12D.arrive];
  while (qL.length) { const p = qL.pop(); for (const [dx, dy] of D4) { const x = p.x + dx, y = p.y + dy, k = y * lake.w + x; if (!seenL.has(k) && okL(x, y)) { seenL.add(k); qL.push({ x, y }); } } }
  assert.ok(![...seenL].some((k) => Math.floor(k / lake.w) < LAKE_POS12D.scene.y), '岸の 場面を ふまないと 湖の そこへ 行けない');
  // 城の 古い 部屋・水の 都・かれ川の 村・かれ川の 道（第4幕の 間と クリアの あと）
  const Q = Object.values(WQ14_OPEN);
  for (const upto of [C12D.start, C12D.secret, C12D.act4]) {
    const has = hasOf([...UPTO(upto), ...Q]);
    for (const [id, start] of [[C12D_MAP.oldroom, OLDROOM_POS12D.arrive], [C12D_CAPITAL, CAPITAL_POS12C.arrive], [C12D_VILLAGE, VILLAGE_POS12C.arriveW]]) {
      const m = MAPS[id];
      const r = reach(m, start, has);
      corners(m, r.ok, `${id} ${upto}`);
      for (const w of m.warps.filter((q) => condOk(q.show, has))) assert.ok(seenAt(r, m, w), `${id} ${upto}: ${w.x},${w.y}`);
      for (const t of m.triggers.filter((q) => q.script.startsWith('c12d') && condOk(q.show, has))) assert.ok(r.seen.has(t.y * m.w + t.x), `${id}: ${t.script}`);
      for (const c of m.chests) assert.ok(nextTo(r, m, c), `${id}: ${c.id}`);
      const talkable = (n) => D4.some(([dx, dy]) => {
        const x = Math.floor(n.x) + dx, y = Math.floor(n.y) + dy;
        return r.seen.has(y * m.w + x) || (m.tiles[y * m.w + x] === T.COUNTER && r.seen.has((y + dy) * m.w + x + dx));
      });
      for (const n of m.npcs.filter((q) => condOk(q.show, has))) assert.ok(talkable(n) || n.big, `${id} ${upto}: ${n.id} と 話せる`);
    }
    const f = MAPS[C12D_FIELD];
    const rf = reach(f, FIELD_POS12C.arrive, has);
    corners(f, rf.ok, `${f.id} ${upto}`);
    if (upto !== C12D.start) for (const p of FIELD_CAVE12D) assert.ok(seenAt(rf, f, p), `山の 入口 ${p.x},${p.y}`);
  }
  // 古い 部屋の 階段は 王の 間へ・王の 間の 階段の 前に もどれる
  assert.ok(canStand(MAPS[C12D_CAPITAL], CASTLE_BACK12D.x + 0.5, CASTLE_BACK12D.y + 0.5, () => true));
  assert.ok(canStand(MAPS[C12D_FIELD], FIELD_BACK12D.x + 0.5, FIELD_BACK12D.y + 0.5, () => true));
  // 約束の 石（場面 5 の あと）
  const cap = MAPS[C12D_CAPITAL];
  for (const p of PROMISE_STONE12D) {
    assert.equal(effectiveTile(cap, p.x, p.y, hasOf(UPTO(C12D.act4))), T.C12D_PROMISE);
    assert.equal(effectiveTile(cap, p.x, p.y, hasOf(UPTO(C12D.share))), T.STATUE);
  }
  // 魔物: 入口の まわりは 出ない
  for (const [n, id] of C12D_MT_MAPS.entries()) assert.ok(MAPS[id].zoneAt(MT_POS12D[n].arrive.x, MT_POS12D[n].arrive.y).startsWith('safe'), id);
  assert.ok(lake.zoneAt(LAKE_POS12D.arrive.x, LAKE_POS12D.arrive.y).startsWith('safe'));
  assert.ok(PLAZA12D.w > 0);
});

// ───── 6 ─────
test('人と 物の 絵が ある', () => {
  // 職業クエスト 2.0 の 物（ランプ・トロッコ・道を ふさぐ 魔物 など。jq_）は 'mon:' の 絵で よい（下で 絵が あるかを 見る）
  const sprites = new Set();
  for (const id of [...C12D_MAP_IDS, C12D_CAPITAL, C12D_VILLAGE, C12D_CONTROL]) for (const n of MAPS[id].npcs) if (!/^(jq|qv|c14a)_/.test(n.id)) sprites.add(n.sprite);
  for (const s of ['c12c_king', 'c12c_mio', 'c12c_capsule', 'c12a_musa', 'c12a_koji', 'c12a_nyanji', 'mayor', 'onsen_granny', 'boy', 'farmer', 'palace_guard']) sprites.add(s);
  const generic = new Set(['onsen_granny', 'mayor', 'farmer', 'boy', 'woman', 'girl', 'palace_guard', 'merchant', 'maid', 'sailor', 'guard', 'oldman', 'sage', 'carpenter',
    'miner', 'smith', 'cook', 'priestess', 'peddler']);
  for (const s of sprites) assert.ok(generic.has(s) || C9A_SPECIALS.includes(s) || C9A_NPC_LOOKS[s] || hasProp18(s), `絵: ${s}`); // hasProp18 … 第6部で、前の 村に 増えた 物
  for (const id of Object.keys(MAPS)) for (const n of MAPS[id].npcs) if (/^(jq|qv|c14a)_/.test(n.id) && n.sprite.startsWith('mon:')) assert.ok(MONSTER_ART_JQ(n.sprite.slice(4)), `絵: ${n.sprite}`);
});

// ───── 遊ぶ 手 ─────
async function scene0(bot, o) {
  const K = CAPITAL_POS12C.kingScene;
  await place(bot, C12D_CAPITAL, K.x + 2, K.y + 3, 'up', o);
  await stepOn(bot, K.x + 2, K.y + 1, o);
}
async function toOldroom(bot, o) {
  await place(bot, C12D_CAPITAL, CASTLE_BACK12D.x, CASTLE_BACK12D.y, 'up', o);
  await walkTo(bot, CASTLE_STAIRS12D[0].x, CASTLE_STAIRS12D[0].y, o);
  assert.equal(bot.s.map, C12D_MAP.oldroom, '古い 部屋へ');
  await stepOn(bot, OLDROOM_POS12D.arrive.x + 1, OLDROOM_POS12D.arrive.y - 1, o);
}
async function toMountain(bot, o) {
  await place(bot, C12D_FIELD, FIELD_BACK12D.x, FIELD_BACK12D.y + 1, 'up', o);
  await walkTo(bot, FIELD_CAVE12D[0].x, FIELD_CAVE12D[0].y, o);
  assert.equal(bot.s.map, C12D_MAP.mt1, '山の 中へ');
  await stepOn(bot, MT_POS12D[0].arrive.x, MT_POS12D[0].arrive.y - 1, o);
}
async function upMt(bot, n, o) {
  const P = MT_POS12D[n - 1];
  if (P.handle) {
    await touch(bot, P.handle, 0, o);
    assert.ok(bot.world.hasFlagFn(bot.s)(C12D_MARK[P.handle.mark]), `${n}階の ハンドルを 回した`);
  }
  if (P.pocket) {
    await place(bot, C12D_MAP.mt3, 11, 14, 'up', o);
    await walkTo(bot, P.scene.x + 6, P.scene.y + 1, o);
  }
  await walkTo(bot, P.up[0].x, P.up[0].y, o);
  assert.equal(bot.s.map, n === 4 ? C12D_MAP.lake : C12D_MT_MAPS[n], `${n + 1}階へ`);
}

// ───── 7 ─────
test('通し（ひとり）: 王（題の 画面）→ 古い 部屋 → 山の 入口 → 山 1〜4階（ハンドル 2つ・中ボス）→ 湖（ボス・わけあう）→ 都の 広場（約束・第1章 完）', async () => {
  const world = fixedWorld(12301);
  const { bot, c } = await act0Player(world, 'ソラ');
  const fought = [];
  const o = { fought };
  assert.equal(c.objective, C12D_OBJ.go);
  await scene0(bot, o);
  assert.ok(c.flags[C12D.start] && said(bot, '第4幕　みなもとの約束') && said(bot, 'みなもと湖の、水が'), '場面 0・題の 画面');
  assert.equal(c.objective, C12D_OBJ.start);
  // 王に 話すと 古い 部屋の 話
  await talkTo(bot, C12D_CAPITAL, 'c12c_king', 0, o);
  assert.ok(said(bot, '王の間の、北西の、階段じゃ'));
  await toOldroom(bot, o);
  assert.ok(c.flags[C12D.secret] && said(bot, '水のみ竜'), '場面 1');
  assert.equal(c.objective, C12D_OBJ.secret);
  // 古い 部屋の 宝箱・かべ絵
  await touch(bot, OLDROOM_POS12D.mural[1], 0, o);
  assert.ok(said(bot, '古い、かべ絵だ'));
  await walkTo(bot, OLDROOM_POS12D.up[0].x, OLDROOM_POS12D.up[0].y, o);
  assert.equal(bot.s.map, C12D_CAPITAL, '古い 部屋から 王の 間へ');
  // 山
  await toMountain(bot, o);
  assert.ok(c.flags[C12D_MARK.inside], 'はじめて 入った');
  for (const n of [1, 2, 3, 4]) await upMt(bot, n, o);
  assert.ok(fought.includes(C12D_BATTLE.pocket) && c.flags[C12D.pocket] && said(bot, 'ポケットロボ'));
  assert.equal(c.objective, C12D_OBJ.pocket);
  // 湖（ボス → わけあう → 都の 広場）
  await stepOn(bot, LAKE_POS12D.arrive.x, LAKE_POS12D.arrive.y - 1, o);
  await walkTo(bot, LAKE_POS12D.scene.x + 13, LAKE_POS12D.scene.y + 1, o);
  assert.ok(fought.includes(C12D_BATTLE.gabryu) && c.flags[C12D.gabryu] && c.flags[C12D.share], 'ボス・わけあう');
  assert.ok(said(bot, 'わしは、まちがって、おった') && said(bot, '村の井戸の、水じゃ'));
  assert.ok(c.flags[C12D.act4] && said(bot, C12_END_TITLE) && said(bot, 'わしが、水門を、見る'), '場面 5');
  assert.equal(bot.s.map, C12D_CAPITAL, '都の 広場');
  assert.equal(c.objective, C12D_OBJ.act4);
  assert.ok(c.keyItems.includes(C12D_PROMISE_ITEM), '約束のしるし（水）');
  // しおり: 第1章 クリア
  const st = storyPlace(c);
  assert.ok(st.cleared && st.chapterClear && st.label === '第4部 第1章', `しおり ${st.label}`);
  // クリアの あと: 湖に 水・ねむる 竜・約束の 石・ルーラ・王
  const has = bot.world.hasFlagFn(bot.s);
  assert.ok(condOk(MAPS[C12D_MAP.lake].npcById.c12d_dragon_sleep.show, has) && !condOk(MAPS[C12D_MAP.lake].npcById.c12d_dragon.show, has));
  assert.ok(ruraPlaceIds(c.visited, c.flags).includes(C12D_MAP.lake), 'ルーラに 湖');
  assert.ok(ruraCastOk(C12D_MAP.lake, LAKE_POS12D.arrive.x, LAKE_POS12D.arrive.y, c.flags));
  await touch(bot, PROMISE_STONE12D[0], 0, o);
  assert.ok(said(bot, '約束の石だ'));
  await talkTo(bot, C12D_CAPITAL, 'c12c_king', 0, o);
  assert.ok(said(bot, '分け合えば、なくならんのじゃな'));
  await talkTo(bot, C12D_CONTROL, 'c12d_doctor', 0, o);
  assert.ok(said(bot, '半分が、一番、長もちするのじゃ'));
  assert.ok(!condOk(MAPS[C12D_VILLAGE].npcById.c12c_mio_v.show, has) && condOk(MAPS[C12D_CAPITAL].npcById.c12d_mio.show, has), 'ミオは 都へ');
  assert.ok(FIXED_ENCOUNTERS[C12D_BATTLE.pocket] && FIXED_ENCOUNTERS[C12D_BATTLE.gabryu]);
});

// ───── 8 ─────
test('負けて やり直し: 中ボスと ボスは もう一度 いどめる（2回めは 話が 短い）・山から 出て 入りなおせる', async () => {
  const world = fixedWorld(12302);
  const { bot, c } = await act0Player(world, 'ソラ', C12D.secret);
  c.flags[C12D_MARK.inside] = true;
  for (const h of HANDLES) c.flags[h] = true;
  const fought = [];
  let lose = 1;
  const o = { fought, lose: (id) => (id === C12D_BATTLE.gabryu && lose ? (lose--, true) : false) };
  await place(bot, C12D_MAP.mt3, 11, 14, 'up', o);
  await walkTo(bot, MT_POS12D[2].scene.x + 6, MT_POS12D[2].scene.y + 1, o);
  assert.ok(c.flags[C12D.pocket]);
  await place(bot, C12D_MAP.lake, LAKE_POS12D.arrive.x, LAKE_POS12D.arrive.y - 1, 'up', o);
  await walkTo(bot, LAKE_POS12D.scene.x + 13, LAKE_POS12D.scene.y + 1, o);
  let m0;
  if (BOSS_HINTS[C12D_BATTLE.gabryu]) {
    // B班の ヒントが ある: 負けると ノクトの ヒント →「もう一度いどむ」で 岸へ もどる。
    //   walkTo の さいごの マスが 台本の マスなので、岸から もう一度 マスまで 歩いて 2回め（第4幕 B班が 足した。第3幕と 同じ 形）
    assert.equal(fought.filter((id) => id === C12D_BATTLE.gabryu).length, 1, 'はじめは 負けた');
    assert.ok(!c.flags[C12D.gabryu]);
    await walkTo(bot, LAKE_POS12D.scene.x + 13, LAKE_POS12D.scene.y + 1, o);
    assert.equal(fought.filter((id) => id === C12D_BATTLE.gabryu).length, 2, 'はじめは 負けた → もう一度');
    m0 = bot.msgs.findIndex((m) => m.t === 'script' && JSON.stringify(m.steps).includes('もう一度いどむ'));
    assert.ok(m0 > 0, 'ノクトの ヒントと もう一度いどむ');
  } else {
    // B班が 入る 前（1だんめ）: 自分で 岸へ もどって もう一度
    assert.ok(!c.flags[C12D.gabryu], 'はじめは 負けた');
    m0 = bot.msgs.length;
    await place(bot, C12D_MAP.lake, LAKE_POS12D.scene.x + 13, LAKE_POS12D.scene.y + 4, 'up', o);
    await stepOn(bot, LAKE_POS12D.scene.x + 13, LAKE_POS12D.scene.y + 1, o);
  }
  assert.ok(c.flags[C12D.gabryu] && c.flags[C12D.act4], '2回めで 勝った');
  assert.ok(!said(bot, '湖の真ん中が、ぶくぶくと', m0), '2回めは 短い');
  // 山の 1階から 外へ もどり、また 入る
  await place(bot, C12D_MAP.mt1, MT_POS12D[0].arrive.x, MT_POS12D[0].arrive.y - 1, 'up', o);
  await walkTo(bot, MT_POS12D[0].down[0].x, MT_POS12D[0].down[0].y, o);
  assert.equal(bot.s.map, C12D_FIELD);
  await walkTo(bot, FIELD_CAVE12D[1].x, FIELD_CAVE12D[1].y, o);
  assert.equal(bot.s.map, C12D_MAP.mt1);
});

// ───── 9 ─────
test('家族 2人＋家族の 仲間: 城の 場面で 2人とも 題の 画面・広場で みなもとの首飾りを 1人 1つずつ（家族の 仲間にも）', async () => {
  // B班の 品（第1章の 大事な 装備。1人 1つ）
  assert.equal(ITEMS[C12D_NECKLACE]?.name, 'みなもとの首飾り');
  const world = fixedWorld(12303);
  const famBot = new Bot(world, 'ハナ');
  await famBot.login();
  await famBot.createAndPlay('priest');
  await famBot.settle();
  const famId = famBot.char.id;
  famBot.send({ t: 'quit' });
  const A = await act0Player(world, 'ソラ');
  const B = await act0Player(world, 'ミナ', C12D_ACT0, 'mage');
  assert.ok(companionJoin(world, A.bot.s, `fam:${famId}`).ok);
  A.bot.send({ t: 'party', action: 'invite', sid: B.bot.s.id });
  await tickN(world, 2);
  B.bot.send({ t: 'party', action: 'accept', from: A.bot.s.id });
  await tickN(world, 2);
  await play(A.bot, { bots: [B.bot] });
  const o = { bots: [B.bot] };
  const K = CAPITAL_POS12C.kingScene;
  await place(B.bot, C12D_CAPITAL, K.x + 3, K.y + 3, 'up', { bots: [A.bot] });
  await scene0(A.bot, o);
  await play(A.bot, o);
  assert.ok(A.c.flags[C12D.start]);
  assert.ok(B.bot.msgs.some((m) => m.t === 'script' && m.spectator && JSON.stringify(m.steps).includes('みなもとの約束')), 'B も 題の 画面を 見る');
  // 広場の 場面（わけあった あと）
  for (const f of UPTO(C12D.share)) A.c.flags[f] = true;
  await place(A.bot, C12D_CAPITAL, PLAZA12D.x + 4, PLAZA12D.y + 9, 'up', o);
  await place(B.bot, C12D_CAPITAL, PLAZA12D.x + 5, PLAZA12D.y + 9, 'up', { bots: [A.bot] });
  await walkTo(A.bot, PLAZA12D.x + 4, PLAZA12D.y + 7, o);
  await play(A.bot, o);
  assert.ok(A.c.flags[C12D.act4], '場面 5');
  const fam = world.data.characters[famId];
  for (const [who, ch] of [['A', A.c], ['B', B.c], ['家族の 仲間', fam]]) {
    const n = (ch.items || []).filter((e) => e?.id === C12D_NECKLACE).reduce((s, e) => s + e.n, 0);
    assert.equal(n, 1, `${who} に 1つ`);
  }
  assert.ok(A.c.keyItems.includes(C12D_PROMISE_ITEM), 'だいじな 物は リーダー');
});

// ───── 10 ─────
test('お仕事いらい 53〜55: 先生・カッパ・戦士（酒場の 仲間でも）の 流れ・その 流れの 人が いると 解決・ごほうびは 1回', async () => {
  assert.equal(WORK14_QUESTS.length, 3);
  for (const q of WORK14_QUESTS) assert.ok(FAMILY_QUESTS.includes(q), q.id);
  assert.deepEqual(WORK14_QUESTS.map((q) => q.roots[0]), ['elem_teacher', 'kappa', 'warrior']);
  for (const q of WORK14_QUESTS) {
    assert.ok(!q.reward.item && q.reward.gold > 0 && q.reward.medals > 0, '装備は ない');
    for (const [id] of q.reward.goods) assert.ok(ITEMS[id], id);
  }
  for (const id of WORK14_NPC_IDS) assert.ok([C12D_CAPITAL, C12D_VILLAGE].some((m) => MAPS[m].npcById[id]), id);
  const plays = {
    cycle: { job: 'elem_teacher', host: [C12D_CAPITAL, 'fq_cycle_host'], ans: [1, 0, 1] },
    kfield: { job: 'kappa', host: [C12D_VILLAGE, 'fq_kfield_host'], ans: [1, 0, 1] },
    jar: { job: 'warrior', host: [C12D_VILLAGE, 'fq_jar_host'], ans: [1, 1, 0] },
  };
  for (const q of WORK14_QUESTS) {
    const P = plays[q.id];
    const world = fixedWorld(12340);
    assert.ok(!condOk(MAPS[P.host[0]].npcById[P.host[1]].show, hasOf(UPTO(C12D_ACT0))), `${q.id}: まだ いない`);
    const X = await act0Player(world, 'ミナ', C12D.start, 'mage');
    // 職業クエスト 2.0: 前の お仕事いらいは いらい板で 受けて いた とちゅうの セーブで 始める（新しくは 受けられない）
    X.c.flags[`fq_take_${q.id}`] = true;
    await talkTo(X.bot, ...P.host, 0, {});
    assert.ok(X.c.flags[q.start], `${q.id}: 受けた`);
    await talkTo(X.bot, ...P.host, 0, {});
    assert.ok(!X.c.flags[q.done], `${q.id}: その 流れの 人が いないと とけない`);
    const { bot, c } = await act0Player(world, 'ソラ', C12D.start);
    c.flags[`fq_take_${q.id}`] = true;
    c.job = P.job;
    c.jobs[P.job] = { lv: 1, b: 0 };
    await talkTo(bot, ...P.host, 0, {});
    assert.ok(c.flags[q.start]);
    const g0 = c.gold;
    let k = 0;
    const orig = bot.onMsg.bind(bot);
    bot.onMsg = (m) => {
      if (m.t === 'script' && !m.spectator) {
        const last = m.steps[m.steps.length - 1];
        bot.choice = last?.[0] === 'choice' && last[2].length === 3 ? P.ans[k++] : 0;
      }
      orig(m);
    };
    await talkTo(bot, ...P.host, 0, {});
    assert.ok(c.flags[q.done], `${q.id}: とけた`);
    assert.equal(c.gold, g0 + q.reward.gold, `${q.id}: ごほうび`);
    k = 0;
    await talkTo(bot, ...P.host, 0, {});
    assert.equal(c.gold, g0 + q.reward.gold, `${q.id}: ごほうびは 1回`);
  }
});
