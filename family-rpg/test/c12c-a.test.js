// 第4部 第1章 第3幕「水をためる国」（第122回 A班: 世界と 物語）※ ネタバレ注意（物語の 中みを ためす）
// c12_act2 → しおさいの 港の 東の さく（c12c_start）→ かれ川の 道 → かれ川の 村（c12c_village）→ 水の 都（c12c_mio）→ 都の 城（c12c_king）
//   → 大ダム（レバー 2つ・中ボス c12c_bubble）→ 制御室（ボス c12c_waidam）→ 水門を 半分（c12c_flow）→ かれ川の 村の 井戸（c12_act3）
// 戦いの 中みは B班。ここでは 決まった 戦いを テストの 中で すぐ 勝たせる（本当に 戦う 通しは test/c12c.test.js）
import { test } from 'node:test';
import { MONSTER_ART as MONSTER_ART_ALL } from '../public/js/client/render/monsters.js';
import { MONSTERS as MONSTERS_ALL } from '../public/js/shared/data/monsters.js';
const MONSTER_ART_JQ = (sp) => MONSTER_ART_ALL[sp] || MONSTER_ART_ALL[MONSTERS_ALL[sp]?.art];
import assert from 'node:assert/strict';
import { MAPS, isBlocked, effectiveTile, condOk, canStand } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { C12C, C12C_LINE, C12C_ACT0, C12C_BATTLE, C12C_TABLE, C12C_SHOP, C12C_TRACKS, C12C_TRACK_IDS, PART4_C12C_OPEN } from '../public/js/shared/maps/c12c-flags.js';
import { C12C_MAP, C12C_MAP_IDS, C12C_DAM_MAPS, C12C_MARK, C12C_CHEST_IDS, C12C_PORT } from '../public/js/shared/maps/c12c-names.js';
import { C12C_CHESTS, PORT_SCENE12C, PORT_GATE12C, riverCells12c } from '../public/js/shared/maps/c12c.js';
import { FIELD_POS12C, VILLAGE_POS12C, CAPITAL_POS12C, DAM_POS12C, SPILL12C } from '../public/js/shared/maps/c12c-rows.js';
import { TOWN_POS12B } from '../public/js/shared/maps/c12b-rows.js';
import { C12B_OBJ } from '../public/js/shared/data/story-c12b.js';
import { STORY_STEPS, SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { ch12Tables, c12bAct2Objective } from '../public/js/shared/data/story-c12.js';
import {
  C12C_OBJ, C12C_OBJ_ALL, CH12C_PROGRESS, CH12C_OBJECTIVE_TARGETS, CH12C_OBJECTIVE_TALK, c12cScripts, applyCh12c, objective12c, c12cTitleSteps,
} from '../public/js/shared/data/story-c12c.js';
import { WORK13_QUESTS } from '../public/js/shared/data/sidequests-work13.js';
import { WQ13, WQ13_OPEN, WORK13_NPC_IDS } from '../public/js/shared/maps/work-quests13.js';
import { FAMILY_QUESTS } from '../public/js/shared/data/sidequests-family.js';
import { BOSS_RETRY, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { retrySpot } from '../public/js/shared/world/boss-hints.js';
import { MEDAL_SPOT_BY_ID } from '../public/js/shared/maps/casino.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { ruraPlaceIds, ruraCastOk } from '../public/js/shared/data/rura-places.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { C9A_SPECIALS, C9A_NPC_LOOKS } from '../public/js/client/render/c9a-npc-art.js';
import { hasProp18 } from '../public/js/client/render/c18-props.js';
import { C12C_PAINTERS } from '../public/js/client/render/tiles-c12c.js';
import { C12C_TRACKS as AUDIO_C12C } from '../public/js/client/audio-c12c.js';
import { C12B_TRACKS as AUDIO_C12B } from '../public/js/client/audio-c12b.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { tickN } from './helpers.js';
import { UPTO, flagsOf, said, addPlayer, play, place, stepOn, talkTo, walkTo, touch, fixedWorld } from './c9a-play.js';

const ctx = (flags, extra = {}) => ({ c: { name: 'ソラ' }, name: 'ソラ', night: false, flag: (f) => !!flags[f], has: () => true, count: () => 0, partyChars: () => [], ...extra });
const hasOf = (list) => (f) => list.includes(f);
const FILES = ['public/js/shared/maps/c12c-flags.js', 'public/js/shared/maps/c12c-names.js', 'public/js/shared/data/story-c12c.js', 'public/js/shared/maps/c12c.js',
  'public/js/shared/maps/c12c-rows.js', 'public/js/client/render/c12c-npc-art.js', 'public/js/client/render/tiles-c12c.js',
  'public/js/shared/data/sidequests-work13.js', 'public/js/shared/maps/work-quests13.js'];
const LEVERS = [C12C_MARK.lever2, C12C_MARK.lever4];
// 幕を 開ける 前の 本体の かんばん（テストの 中で 開ける 前に 取って おく）
const BODY_SIGN = SCRIPTS.c12b_gate_sign;
let opened = false;
function openAct() {
  if (opened) return;
  opened = true;
  applyCh12c(SCRIPTS, STORY_SCRIPTS, { title: c12cTitleSteps, open: true });
}
async function act0Player(world, name, upto = C12C_ACT0, job) {
  openAct();
  const P = await addPlayer(world, name, upto, [], job);
  P.c.objective = objective12c((f) => !!P.c.flags[f]);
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
test('名前の 約束: 一本の 線・マップ 8まい・宝箱は お金・素材・たね・メダル だけ・やり直しの 行き先（ノクト）・曲・字の きまり', () => {
  assert.deepEqual(C12C_LINE, ['c12c_start', 'c12c_village', 'c12c_mio', 'c12c_king', 'c12c_bubble', 'c12c_waidam', 'c12c_flow', 'c12_act3']);
  const i = STORY_STEPS.indexOf(C12C_ACT0);
  assert.deepEqual(STORY_STEPS.slice(i, i + 9), [C12C_ACT0, ...C12C_LINE], '一本の 線は 第2幕 クリアの うしろ');
  for (const f of Object.values(C12C_MARK)) assert.ok(!STORY_STEPS.includes(f), `${f} は 線に 入れない`);
  assert.deepEqual(C12C_BATTLE, { bubble: 'c12c_bubble', waidam: 'c12c_waidam' }, 'B班と 合わせた id');
  assert.deepEqual(C12C_TABLE, { field: 't12c_field', dam: 't12c_dam' });
  assert.equal(C12C_MAP_IDS.length, 8);
  for (const id of C12C_MAP_IDS) assert.ok(MAPS[id]?.noExplore, `${id}: ある・行った 所は 取らない（セーブを 小さく）`);
  // ダムは ダンジョン（名前の さいごが 階の 数 … 曲の 深さ）
  for (const [k, id] of C12C_DAM_MAPS.entries()) assert.ok(MAPS[id].kind === 'dungeon' && id.endsWith(`b${k + 1}`) && MAPS[id].bgm === C12C_TRACKS.dam, id);
  assert.equal(MAPS[C12C_MAP.field].kind, 'field');
  // 曲は F班の 曲（村は 第2幕の しおさいの 港の 曲）
  for (const id of C12C_TRACK_IDS) assert.ok(AUDIO_C12C[id] || AUDIO_C12B[id], `曲: ${id}`);
  assert.deepEqual([MAPS[C12C_MAP.field].bgm, MAPS[C12C_MAP.village].bgm, MAPS[C12C_MAP.capital].bgm], [C12C_TRACKS.field, C12C_TRACKS.village, C12C_TRACKS.capital]);
  // 宝箱（物語の 宝箱に 装備は 入れない）
  const chests = C12C_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => ({ ...c, map: id })));
  assert.deepEqual(chests.map((c) => c.id).sort(), [...C12C_CHEST_IDS].sort());
  assert.deepEqual(Object.keys(C12C_CHESTS).sort(), [...C12C_CHEST_IDS].sort());
  let medals = 0;
  for (const c of chests) {
    if (c.gold) { assert.ok(c.gold >= 5000 && !c.item, c.id); continue; }
    const it = ITEMS[c.item];
    assert.ok(it, `${c.id}: ${c.item}`);
    assert.ok(!['weapon', 'armor', 'shield', 'head', 'acc'].includes(it.type), `${c.id}: 装備は 入れない`);
    if (c.item === 'small_medal') {
      medals++;
      assert.ok(MEDAL_SPOT_BY_ID[c.medal]?.how === 'chest' && MEDAL_SPOT_BY_ID[c.medal].map === c.map, `${c.id}: メダルの 場所`);
    } else assert.ok(/^seed_|_shard$|star_sand/.test(c.item), `${c.id}: 素材か たね（${c.item}）`);
  }
  assert.equal(medals, 1);
  // やり直しの 行き先（言う 人は ノクト）
  assert.equal(BOSS_RETRY[C12C_BATTLE.bubble], 'c12c_bubble_event');
  assert.equal(BOSS_RETRY[C12C_BATTLE.waidam], 'c12c_waidam_event');
  for (const id of Object.values(C12C_BATTLE)) assert.equal(BOSS_HINT_WHO[id], 'ノクト');
  const has = hasOf([...UPTO(C12C.king), ...LEVERS]);
  for (const [id, map] of [[C12C_BATTLE.bubble, C12C_MAP.dam3], [C12C_BATTLE.waidam, C12C_MAP.control]]) {
    const sp = retrySpot(id, map, has);
    assert.ok(sp && canStand(MAPS[map], sp.x, sp.y, has), `${id} の やり直しの 場所`);
  }
  // 店（水の 都。品ぞろえは B班 … 今は ランク 17 の 品）
  for (const k of Object.values(C12C_SHOP)) assert.ok(SHOPS[k]?.items?.length && SHOPS[k].items.every((id) => ITEMS[id]), k);
  // タイルの 絵
  for (const [k, v] of Object.entries(T)) if (k.startsWith('C12C_')) assert.ok(C12C_PAINTERS[v] && TILE_INFO[v], `タイルの 絵: ${k}`);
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
  const S = c12cScripts(c12cTitleSteps, true, SCRIPTS);
  const out = [];
  const states = [UPTO(C12C_ACT0), ...C12C_LINE.map((f) => UPTO(f)), [...UPTO(C12C.king), ...LEVERS, C12C_MARK.inside]];
  for (const fl of states) for (const fn of Object.values(S)) out.push(fn(ctx(flagsOf(...fl))));
  for (const fl of [[], Object.values(WQ13_OPEN), [...Object.values(WQ13_OPEN), ...Object.values(WQ13)]]) {
    for (const [id, fn] of Object.entries(SCRIPTS)) if (/^fq_(patrol|drycook|nurse)_/.test(id)) out.push(fn(ctx(flagsOf(...fl))));
  }
  return out;
}

// ───── 2 ─────
test('台本の きまり: カイ・第1部と 第2部の ひみつを 書かない・もとの 作品と 人物の 名前を 使わない・せりふは 短く', () => {
  const out = allText();
  const text = JSON.stringify(out) + JSON.stringify(WORK13_QUESTS);
  for (const w of ['カイ', 'ソリトゥス', 'トキネ', 'ネフィ', 'カリム', 'ミナモ', 'リオン', '勇者', '紋章', '第1部', '第2部', '千年前', '正体', 'ひみつ', '秘密', '死ん',
    'ワイリー', 'ロックマン', 'ロック', 'ライト博士', 'ロール', 'バブルマン', 'Dr.', 'カプコン', 'エアーマン', 'メタル']) {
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
  // 8-1 の 中み（題・手紙の 子・王・博士・あわの ロボ・マシン・半分・井戸・王は おこって いる・さいごの 目標）
  const all = JSON.stringify(out);
  for (const w of ['第1章　海の向こうへ', '第3幕　水をためる国', 'ミオ', 'ミズハ', 'ドクター・ワイダム', 'バブルボーイ', 'ワイダムマシン', 'アクアリア', '大ひでり', 'こわいのじゃ',
    '1てきも、のがさん', '天才だからな', '半分だけ', '半分の方が、ダムに、優しい…だと？', '井戸から、水が、あふれている', 'おこっておられる', 'カプセル', C12C_OBJ.act3]) assert.ok(all.includes(w), `台本に「${w}」`);
  // 題の 画面は 港の 場面
  const s0 = JSON.stringify(c12cScripts(c12cTitleSteps, true, {}).c12c_start_event(ctx(flagsOf(...UPTO(C12C_ACT0)))));
  assert.ok(s0.includes('第1章　海の向こうへ') && s0.includes('第3幕　水をためる国'));
});

// ───── 3 ─────
test('閉じた 幕（PART4_C12C_OPEN）: 第2幕 クリアの あとも 港の かんばんは 今の まま・足した 物は フラグで だけ 出る', () => {
  const a = flagsOf(...UPTO(C12C_ACT0));
  const sign0 = (x) => [['say', null, 'この先、水の国の都。\n（続きは、アップデートで！）']];
  const closed = c12cScripts(c12cTitleSteps, false, { c12b_gate_sign: sign0 });
  for (const k of ['c12c_start_event', 'c12c_village_event', 'c12c_mio_event', 'c12c_king_event']) assert.deepEqual(closed[k](ctx(a)), [], k);
  assert.deepEqual(closed.c12b_gate_sign(ctx(a)), sign0(), '港の かんばんは 今の まま');
  if (!PART4_C12C_OPEN) {
    assert.deepEqual(ch12Tables(true, true).progress.at(-1), [C12C_ACT0, C12B_OBJ.act2], '閉じて いる 間の さいごの 目標は 今の まま');
    assert.equal(c12bAct2Objective(), C12B_OBJ.act2);
    assert.deepEqual(BODY_SIGN(ctx(a)), [['say', null, 'この先、水の国の都。\n（続きは、アップデートで！）']], '本体の かんばんも 今の まま');
  }
  // しおさいの 港に 足した 物は c12_act2 から（さくは 場面 0 の あとだけ 開く）
  const town = MAPS[C12C_PORT];
  const tr = town.triggers.find((t) => t.script === 'c12c_start_event');
  assert.ok(tr && !condOk(tr.show, hasOf(UPTO('c12b_voice'))) && condOk(tr.show, (f) => !!a[f]));
  for (const p of PORT_GATE12C) {
    assert.ok(isBlocked(town, p.x, p.y, (f) => !!a[f]), `さく ${p.x},${p.y} は しまって いる`);
    assert.ok(!isBlocked(town, p.x, p.y, (f) => !!a[f] || f === C12C.start), `さく ${p.x},${p.y} は 開く`);
  }
  // 開けた 形: かんばんでも 場面 0
  const open = c12cScripts(c12cTitleSteps, true, { c12b_gate_sign: sign0 });
  assert.ok(JSON.stringify(open.c12b_gate_sign(ctx(a))).includes(`"${C12C.start}"`), '開くと かんばんからも 場面 0');
  assert.deepEqual(open.c12c_start_event(ctx(flagsOf(...UPTO('c12b_voice')))), [], '第2幕の 間は 始まらない');
  assert.deepEqual(open.c12c_start_event(ctx({ ...a, [C12C.start]: true })), [], '1回だけ');
});

// ───── 4 ─────
test('目標: すすみぐあいから なおせる・前の 文（続きはアップデートで）は 開くと 表から ぬける・行き先と ひとこと', () => {
  const o = (...fl) => objective12c(hasOf([C12C_ACT0, ...fl]));
  assert.equal(o(), C12C_OBJ.go);
  assert.equal(C12C_OBJ.go, '水の国の都へ行こう');
  assert.ok(C12B_OBJ.act2.startsWith(C12C_OBJ.go) && C12B_OBJ.act2 !== C12C_OBJ.go);
  assert.equal(C12C_OBJ.act3, '水の国の王に会いに行こう（続きはアップデートで！）');
  for (const f of C12C_LINE) assert.equal(o(...UPTO(f)), C12C_OBJ[Object.keys(C12C).find((k) => C12C[k] === f)], f);
  // 進みぐあいの 表（うしろの 方が かつ）と 同じ
  // 第123回 A班: 第4幕が 開いた ので、第3幕の 表は 第4幕を 閉じた 形で ためす（開くと さいごの 文は 第4幕の 文に かわる … test/c12d-a）
  const T0 = ch12Tables(true, true, true, false);
  const prog = (flags) => { const c = { flags: flagsOf(...flags) }; for (let i = T0.progress.length - 1; i >= 0; i--) { const [k, t] = T0.progress[i]; if (typeof k === 'function' ? k(c) : c.flags[k]) return t; } return null; };
  for (const f of [C12C_ACT0, ...C12C_LINE]) assert.equal(prog(UPTO(f)), objective12c(hasOf(UPTO(f))), f);
  // 開くと 前の 文は 表に ない（ログインで repairObjective が なおす）・閉じて いる 間は ある
  for (const tb of ['progress', 'targets', 'talk']) {
    const list = tb === 'progress' ? T0.progress.map((p) => p[1]) : Object.keys(T0[tb]);
    assert.ok(!list.includes(C12B_OBJ.act2), `${tb}: 前の 文は ぬく`);
    assert.ok(list.includes(C12C_OBJ.go), `${tb}: 新しい 文`);
    const T1 = ch12Tables(true, true, false, false);
    const l1 = tb === 'progress' ? T1.progress.map((p) => p[1]) : Object.keys(T1[tb]);
    assert.ok(l1.includes(C12B_OBJ.act2) && !l1.includes(C12C_OBJ.go), `${tb}: 閉じて いる 間は 今の まま`);
  }
  assert.equal(c12bAct2Objective(true), C12C_OBJ.go);
  for (const t of C12C_OBJ_ALL) {
    assert.ok(CH12C_OBJECTIVE_TARGETS[t]?.length, `行き先: ${t}`);
    for (const p of CH12C_OBJECTIVE_TARGETS[t]) {
      if (p.npc) { assert.ok(Object.values(MAPS).some((m) => m.npcById?.[p.npc]), p.npc); continue; }
      const m = MAPS[p.map];
      assert.ok(m && (!isBlocked(m, p.x, p.y, () => true) || m.warpAt.has(p.y * m.w + p.x) || m.actionAt.has(p.y * m.w + p.x)), `${t} ${p.map} ${p.x},${p.y}`);
    }
    const talk = CH12C_OBJECTIVE_TALK[t];
    assert.ok(talk, `ひとこと: ${t}`);
    for (const k of ['self', 'bold', 'kind', 'kid']) assert.ok(talk[k] && [...talk[k]].length >= 9, `${t} ${k} は 9字 いじょう`);
  }
  assert.equal(CH12C_PROGRESS.length, 9);
});

// ───── 5 ─────
test('どの 階も とける（レバーで シャッターを 開けると 先へ）・1マス はばの 曲がりかどが ない・水が もどった あとも 行ける', () => {
  for (const [n, id] of C12C_DAM_MAPS.entries()) {
    const m = MAPS[id];
    for (const fl of [[], LEVERS]) {
      const has = hasOf([...UPTO(C12C.king), ...fl]);
      const r = reach(m, DAM_POS12C[n].arrive, has);
      corners(m, r.ok, `${id} ${fl.length}`);
      const all = fl.length > 0;
      for (const w of m.warps) if (all || !DAM_POS12C[n].lever || w.to.map !== C12C_DAM_MAPS[n + 1]) assert.ok(seenAt(r, m, w), `${id} ${fl.join('+') || '-'}: ${w.x},${w.y} → ${w.to.map}`);
      if (all) for (const c of m.chests) assert.ok(nextTo(r, m, c), `${id}: ${c.id} に 行ける`);
    }
    // レバーを 引かないと 下へ 行けない（2階・4階）。レバーの となりには 立てる
    const L = DAM_POS12C[n].lever;
    if (L) {
      const r = reach(m, DAM_POS12C[n].arrive, hasOf(UPTO(C12C.king)));
      assert.ok(!DAM_POS12C[n].down.some((d) => seenAt(r, m, d)), `${id}: シャッターが 道を ふさぐ`);
      assert.ok(nextTo(r, m, L), `${id}: レバーの となりに 立てる`);
      assert.equal(effectiveTile(m, L.x, L.y, hasOf([C12C_MARK[L.mark]])), T.C12C_LEVER_ON);
    }
  }
  // 制御室: ボスの あと 制御盤の 前に 立てる
  const ctl = MAPS[C12C_MAP.control];
  const rc = reach(ctl, DAM_POS12C[4].arrive, hasOf(UPTO(C12C.waidam)));
  for (const p of DAM_POS12C[4].panel) assert.ok(nextTo(rc, ctl, p) && ctl.actionAt.get(p.y * ctl.w + p.x)?.script === 'c12c_panel', '制御盤');
  // かれ川の 村・水の 都・しおさいの 港（さくが 開いた あと）: 水が もどる 前と あと
  const Q = Object.values(WQ13_OPEN);
  for (const after of [false, true]) {
    const has = hasOf([...UPTO(after ? C12C.act3 : C12C.king), ...Q]);
    for (const [id, start] of [[C12C_MAP.village, VILLAGE_POS12C.arriveW], [C12C_MAP.capital, CAPITAL_POS12C.arrive], [C12C_PORT, TOWN_POS12B.arrive]]) {
      const m = MAPS[id];
      const r = reach(m, start, has);
      corners(m, r.ok, `${id} ${after}`);
      for (const w of m.warps.filter((q) => condOk(q.show, has))) assert.ok(seenAt(r, m, w), `${id}: ${w.x},${w.y}`);
      for (const t of m.triggers.filter((q) => q.script.startsWith('c12c'))) assert.ok(r.seen.has(t.y * m.w + t.x), `${id}: ${t.script}`);
      for (const c of m.chests) assert.ok(nextTo(r, m, c), `${id}: ${c.id}`);
      const talkable = (n) => D4.some(([dx, dy]) => {
        const x = Math.floor(n.x) + dx, y = Math.floor(n.y) + dy;
        return r.seen.has(y * m.w + x) || (m.tiles[y * m.w + x] === T.COUNTER && r.seen.has((y + dy) * m.w + x + dx));
      });
      if (id !== C12C_PORT) for (const n of m.npcs.filter((q) => condOk(q.show, has))) assert.ok(talkable(n) || n.big, `${id}: ${n.id} と 話せる`);
    }
    // 井戸・川
    const vil = MAPS[C12C_MAP.village];
    assert.equal(effectiveTile(vil, VILLAGE_POS12C.well.x, VILLAGE_POS12C.well.y, has), after ? T.C12C_WELL_FULL : T.C12C_WELL_DRY);
    assert.equal(effectiveTile(vil, 3, 17, has), after ? T.WATER : T.C12B_DRY_RIVER);
    assert.equal(effectiveTile(MAPS[C12C_PORT], 15, 3, has), after ? T.WATER : T.C12B_DRY_RIVER, '港の 川にも 水');
  }
  // かれ川の 道: 王の 話の 前は ダムの 戸が しまって いる・あとは 入れる・水が もどっても 全部 行ける
  const f = MAPS[C12C_MAP.field];
  const before = hasOf(UPTO(C12C.mio)), king = hasOf(UPTO(C12C.king)), after = hasOf(UPTO(C12C.flow));
  const r0 = reach(f, FIELD_POS12C.arrive, before);
  assert.ok(!FIELD_POS12C.door.some((p) => seenAt(r0, f, p)), '王の 話の 前は ダムに 入れない');
  for (const [has, nm] of [[king, 'king'], [after, 'flow']]) {
    const r = reach(f, FIELD_POS12C.arrive, has);
    corners(f, r.ok, `${f.id} ${nm}`);
    for (const p of [...FIELD_POS12C.west, ...FIELD_POS12C.villageW]) assert.ok(seenAt(r, f, p), `${nm}: ${p.x},${p.y}`);
    // 村の 東から 出た 所から 都と ダムへ
    const r2 = reach(f, FIELD_POS12C.backE, has);
    for (const p of [...FIELD_POS12C.villageE, ...FIELD_POS12C.capital, ...FIELD_POS12C.door, FIELD_POS12C.look]) assert.ok(seenAt(r2, f, p), `${nm} 東: ${p.x},${p.y}`);
    for (const c of f.chests) assert.ok(nextTo(r, f, c) || nextTo(r2, f, c), `${nm}: ${c.id}`);
  }
  // 村は 谷の くびれの 道の 北（道は 西の はしから 都まで ひとつながり … 地図の 矢印が どこからでも たどれる）
  const rW = reach(f, FIELD_POS12C.arrive, king);
  for (const p of [FIELD_POS12C.backE, ...FIELD_POS12C.capital, ...FIELD_POS12C.villageE]) assert.ok(seenAt(rW, f, p), `西から ${p.x},${p.y}`);
  // 川: 水が もどる 前は かれた 川・あとは 川（通れない）。ダムから 流れ落ちる 水
  for (const p of riverCells12c()) {
    assert.equal(effectiveTile(f, p.x, p.y, king), T.C12B_DRY_RIVER);
    assert.ok(isBlocked(f, p.x, p.y, after) && effectiveTile(f, p.x, p.y, after) === T.WATER, `川 ${p.x},${p.y}`);
  }
  assert.equal(effectiveTile(f, SPILL12C.x, SPILL12C.y1, after), T.C12C_SPILLWAY);
  assert.equal(effectiveTile(f, SPILL12C.x, SPILL12C.y1, king), T.C12C_DAM_FACE);
  // 魔物: 入口の まわりは 出ない
  assert.ok(f.zoneAt(FIELD_POS12C.arrive.x, FIELD_POS12C.arrive.y).startsWith('safe'));
  assert.ok(f.zoneAt(FIELD_POS12C.capital[0].x - 1, FIELD_POS12C.capital[0].y).startsWith('safe'));
  for (const p of riverCells12c()) assert.ok(f.zoneAt(p.x, p.y).startsWith('safe'), `川に 魔物は 出ない ${p.x},${p.y}`);
});

// ───── 6 ─────
test('人と 物の 絵が ある', () => {
  // 職業クエスト 2.0 の 物（ランプ・トロッコ・道を ふさぐ 魔物 など。jq_）は 'mon:' の 絵で よい（下で 絵が あるかを 見る）
  const sprites = new Set();
  for (const id of C12C_MAP_IDS) for (const n of MAPS[id].npcs) if (!n.id.startsWith('jq_')) sprites.add(n.sprite);
  for (const s of ['c12c_capsule', 'c12c_mio', 'onsen_granny', 'palace_guard']) sprites.add(s);
  const generic = new Set(['onsen_granny', 'mayor', 'farmer', 'boy', 'woman', 'girl', 'palace_guard', 'merchant', 'maid', 'sailor', 'guard', 'oldman', 'sage', 'carpenter',
    'miner', 'smith', 'cook', 'priestess', 'peddler']);
  for (const s of sprites) assert.ok(generic.has(s) || C9A_SPECIALS.includes(s) || C9A_NPC_LOOKS[s] || hasProp18(s), `絵: ${s}`); // hasProp18 … 第6部で、前の 村に 増えた 物
  for (const id of Object.keys(MAPS)) for (const n of MAPS[id].npcs) if (n.id.startsWith('jq_') && n.sprite.startsWith('mon:')) assert.ok(MONSTER_ART_JQ(n.sprite.slice(4)), `絵: ${n.sprite}`);
});

// ───── 遊ぶ 手 ─────
async function scene0(bot, o) {
  await place(bot, C12C_PORT, PORT_SCENE12C.x - 1, PORT_SCENE12C.y + 1, 'right', o);
  await stepOn(bot, PORT_SCENE12C.x, PORT_SCENE12C.y + 1, o);
}
async function toVillage(bot, o) {
  await place(bot, C12C_MAP.field, FIELD_POS12C.front.x, FIELD_POS12C.front.y, 'up', o);
  await stepOn(bot, FIELD_POS12C.villageW[0].x, FIELD_POS12C.villageW[0].y, o);
  assert.equal(bot.s.map, C12C_MAP.village);
  await stepOn(bot, VILLAGE_POS12C.arriveW.x + 1, VILLAGE_POS12C.arriveW.y, o);
}
async function throughVillage(bot, o) {
  await walkTo(bot, VILLAGE_POS12C.east[0].x, VILLAGE_POS12C.east[0].y, o);
  assert.equal(bot.s.map, C12C_MAP.field);
}
async function toCapital(bot, o) {
  await walkTo(bot, FIELD_POS12C.capital[0].x, FIELD_POS12C.capital[0].y, o);
  assert.equal(bot.s.map, C12C_MAP.capital);
  await stepOn(bot, CAPITAL_POS12C.arrive.x + 1, CAPITAL_POS12C.arrive.y, o);
}
async function toDam(bot, o) {
  await place(bot, C12C_MAP.field, FIELD_POS12C.doorBack.x, FIELD_POS12C.doorBack.y, 'up', o);
  await walkTo(bot, FIELD_POS12C.door[0].x, FIELD_POS12C.door[0].y, o);
  assert.equal(bot.s.map, C12C_MAP.dam1, 'ダムの 中へ');
  await stepOn(bot, DAM_POS12C[0].arrive.x, DAM_POS12C[0].arrive.y + 1, o);
}
async function downDam(bot, n, o) {
  const P = DAM_POS12C[n - 1];
  if (P.lever) {
    await touch(bot, P.lever, 0, o);
    assert.ok(bot.world.hasFlagFn(bot.s)(C12C_MARK[P.lever.mark]), `${n}階の レバーを 引いた`);
  }
  if (P.bubble) await walkTo(bot, P.scene.x + 5, P.scene.y, o);
  await walkTo(bot, P.down[0].x, P.down[0].y, o);
  assert.equal(bot.s.map, C12C_DAM_MAPS[n], `${n + 1}階へ`);
}

// ───── 7 ─────
test('通し（ひとり）: 港の さく（題の 画面）→ かれ川の 村 → 都（ミオ）→ 王 → 大ダム（レバー 2つ・中ボス・ボス）→ 水門を 半分 → 村の 井戸', async () => {
  const world = fixedWorld(12201);
  const { bot, c } = await act0Player(world, 'ソラ');
  const fought = [];
  const o = { fought };
  assert.equal(c.objective, C12C_OBJ.go);
  await scene0(bot, o);
  assert.ok(c.flags[C12C.start] && said(bot, '第3幕　水をためる国'), '場面 0・題の 画面');
  assert.equal(bot.s.map, C12C_MAP.field, 'かれ川の 道へ');
  assert.equal(c.objective, C12C_OBJ.start);
  // 西の はしから 港へ もどれる・港の 東の はしから また 道へ
  await place(bot, C12C_MAP.field, 1, 19, 'left', o);
  await stepOn(bot, 0, 19, o);
  assert.equal(bot.s.map, C12C_PORT, '西の はしで 港へ');
  await walkTo(bot, 29, 9, o);
  assert.equal(bot.s.map, C12C_MAP.field, '港の 東の はしから 道へ');
  // 村
  await toVillage(bot, o);
  assert.ok(c.flags[C12C.village] && said(bot, 'からっぽだった') || said(bot, '空っぽだった'), '村の 井戸は からっぽ');
  assert.equal(c.objective, C12C_OBJ.village);
  await throughVillage(bot, o);
  // 都
  await toCapital(bot, o);
  assert.ok(c.flags[C12C.mio] && said(bot, 'あの手紙を、書いたの'));
  assert.equal(c.objective, C12C_OBJ.mio);
  // 王
  await walkTo(bot, CAPITAL_POS12C.kingScene.x + 2, CAPITAL_POS12C.kingScene.y + 1, o);
  assert.ok(c.flags[C12C.king] && said(bot, '大ひでり'));
  assert.equal(c.objective, C12C_OBJ.king);
  // ダム
  await toDam(bot, o);
  assert.ok(c.flags[C12C_MARK.inside], 'はじめて 入った');
  for (const n of [1, 2, 3, 4]) await downDam(bot, n, o);
  assert.ok(fought.includes(C12C_BATTLE.bubble) && c.flags[C12C.bubble]);
  const H = DAM_POS12C[4];
  await walkTo(bot, H.scene.x + 6, H.scene.y, o);
  assert.ok(fought.includes(C12C_BATTLE.waidam) && c.flags[C12C.waidam] && said(bot, 'カプセル'));
  assert.equal(c.objective, C12C_OBJ.waidam);
  // 水門を 半分
  await touch(bot, H.panel[0], 0, o);
  assert.ok(c.flags[C12C.flow] && said(bot, '半分の方が、ダムに、優しい…だと？'));
  assert.equal(bot.s.map, C12C_MAP.field, '水門の あと ダムの 外へ');
  assert.equal(c.objective, C12C_OBJ.flow);
  // 村へ もどる（東から）
  await walkTo(bot, FIELD_POS12C.villageE[0].x, FIELD_POS12C.villageE[0].y, o);
  assert.equal(bot.s.map, C12C_MAP.village);
  await stepOn(bot, VILLAGE_POS12C.arriveE.x - 1, VILLAGE_POS12C.arriveE.y, o);
  assert.ok(c.flags[C12C.act3] && said(bot, 'おこっておられる'));
  assert.equal(c.objective, C12C_OBJ.act3);
  // ルーラ（村・都）
  for (const id of [C12C_MAP.village, C12C_MAP.capital]) assert.ok(ruraPlaceIds(c.visited, c.flags).includes(id), `ルーラに ${id}`);
  assert.ok(ruraCastOk(C12C_MAP.capital, CAPITAL_POS12C.arrive.x + 1, CAPITAL_POS12C.arrive.y, c.flags));
  assert.ok(ruraCastOk(C12C_MAP.field, 30, 30, c.flags));
  // クリアの あとの 王
  await talkTo(bot, C12C_MAP.capital, 'c12c_king', 0, o);
  assert.ok(said(bot, '（続きは、アップデートで！）'));
  // 宝箱 11こ は 開けられる 所に ある
  for (const id of C12C_MAP_IDS) for (const ch of MAPS[id].chests) assert.ok(MAPS[id].chestAt.has(ch.y * MAPS[id].w + ch.x));
  assert.ok(FIXED_ENCOUNTERS[C12C_BATTLE.bubble] && FIXED_ENCOUNTERS[C12C_BATTLE.waidam]);
});

// ───── 8 ─────
test('負けて やり直し: 中ボスと ボスは もう一度 いどめる（2回めは 話が 短い）・ダムから 出て 入りなおせる', async () => {
  const world = fixedWorld(12202);
  const { bot, c } = await act0Player(world, 'ソラ', C12C.king);
  c.flags[C12C_MARK.inside] = true;
  const fought = [];
  let lose = 1;
  const o = { fought, lose: (id) => (id === C12C_BATTLE.waidam && lose ? (lose--, true) : false) };
  await place(bot, C12C_MAP.dam3, DAM_POS12C[2].arrive.x, DAM_POS12C[2].arrive.y, 'up', o);
  await walkTo(bot, DAM_POS12C[2].scene.x + 5, DAM_POS12C[2].scene.y, o);
  assert.ok(c.flags[C12C.bubble]);
  await place(bot, C12C_MAP.control, DAM_POS12C[4].arrive.x, DAM_POS12C[4].arrive.y, 'up', o);
  const S5 = DAM_POS12C[4].scene;
  // 第3幕 B班を 取りこんだ あと: 負けると ノクトの ヒント（data/boss-hints-c12c.js）→「もう一度いどむ」で ボスの 手前へ もどり、
  //   同じ walkTo の 中で 2回め に いどむ（はかる 道具の 手は いつも 1つめを えらぶ）
  await walkTo(bot, S5.x + 6, S5.y, o);
  assert.equal(fought.filter((id) => id === C12C_BATTLE.waidam).length, 2, 'はじめは 負けた → もう一度');
  const m0 = bot.msgs.findIndex((m) => m.t === 'script' && JSON.stringify(m.steps).includes('もう一度いどむ'));
  assert.ok(m0 > 0, 'ノクトの ヒントと もう一度いどむ');
  assert.ok(c.flags[C12C.waidam], '2回めで 勝った');
  assert.ok(said(bot, 'もう一度じゃ', m0) && !said(bot, '天才だからな', m0), '2回めは 短い');
  // ダムの 1階から 外へ もどり、また 入る
  await place(bot, C12C_MAP.dam1, DAM_POS12C[0].arrive.x, DAM_POS12C[0].arrive.y, 'up', o);
  await stepOn(bot, DAM_POS12C[0].up[0].x, DAM_POS12C[0].up[0].y, o);
  assert.equal(bot.s.map, C12C_MAP.field);
  await walkTo(bot, FIELD_POS12C.door[1].x, FIELD_POS12C.door[1].y, o);
  assert.equal(bot.s.map, C12C_MAP.dam1);
});

// ───── 9 ─────
test('家族 2人: 港の さくの 場面で 2人とも かれ川の 道へ', async () => {
  const world = fixedWorld(12203);
  const A = await act0Player(world, 'ソラ');
  const B = await act0Player(world, 'ミナ', C12C_ACT0, 'mage');
  A.bot.send({ t: 'party', action: 'invite', sid: B.bot.s.id });
  await tickN(world, 2);
  B.bot.send({ t: 'party', action: 'accept', from: A.bot.s.id });
  await tickN(world, 2);
  await play(A.bot, { bots: [B.bot] });
  const o = { bots: [B.bot] };
  await place(B.bot, C12C_PORT, PORT_SCENE12C.x, PORT_SCENE12C.y + 2, 'right', { bots: [A.bot] });
  await scene0(A.bot, o);
  await play(A.bot, o);
  assert.ok(A.c.flags[C12C.start]);
  assert.equal(A.bot.s.map, C12C_MAP.field);
  assert.equal(B.bot.s.map, C12C_MAP.field, 'B も 道へ');
  assert.ok(B.bot.msgs.some((m) => m.t === 'script' && m.spectator && JSON.stringify(m.steps).includes('水をためる国')), 'B も 題の 画面を 見る');
});

// ───── 10 ─────
test('お仕事いらい 50〜52: 設備屋・料理人・僧侶（人を 助ける）の 流れ・その 流れの 人が いると 解決・ごほうびは 1回', async () => {
  assert.equal(WORK13_QUESTS.length, 3);
  for (const q of WORK13_QUESTS) assert.ok(FAMILY_QUESTS.includes(q), q.id);
  assert.deepEqual(WORK13_QUESTS.map((q) => q.roots[0]), ['setsubiya', 'cook', 'priest']);
  for (const q of WORK13_QUESTS) {
    assert.ok(!q.reward.item && q.reward.gold > 0 && q.reward.medals > 0, '装備は ない');
    for (const [id] of q.reward.goods) assert.ok(ITEMS[id], id);
  }
  for (const id of WORK13_NPC_IDS) assert.ok(C12C_MAP_IDS.some((m) => MAPS[m].npcById[id]), id);
  const plays = {
    patrol: { job: 'setsubiya', host: [C12C_MAP.dam1, 'fq_patrol_host'], upto: C12C.king, ans: [1, 0, 1] },
    drycook: { job: 'cook', host: [C12C_MAP.village, 'fq_drycook_host'], upto: C12C.village, ans: [1, 1, 1] },
    nurse: { job: 'priest', host: [C12C_MAP.village, 'fq_nurse_host'], upto: C12C.village, ans: [1, 1, 0] },
  };
  for (const q of WORK13_QUESTS) {
    const P = plays[q.id];
    const world = fixedWorld(12240);
    // 開く 前は 人が いない
    assert.ok(!condOk(MAPS[P.host[0]].npcById[P.host[1]].show, hasOf(UPTO(C12C.start))), `${q.id}: まだ いない`);
    const X = await act0Player(world, 'ミナ', P.upto, 'mage');
    // 職業クエスト 2.0: 前の お仕事いらいは いらい板で 受けて いた とちゅうの セーブで 始める（新しくは 受けられない）
    X.c.flags[`fq_take_${q.id}`] = true;
    await talkTo(X.bot, ...P.host, 0, {});
    assert.ok(X.c.flags[q.start], `${q.id}: 受けた`);
    await talkTo(X.bot, ...P.host, 0, {});
    assert.ok(!X.c.flags[q.done], `${q.id}: その 流れの 人が いないと とけない`);
    const { bot, c } = await act0Player(world, 'ソラ', P.upto);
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
    if (q.id === 'nurse') assert.ok(!condOk(MAPS[C12C_MAP.village].npcById.fq_nurse_p1.show, bot.world.hasFlagFn(bot.s)), '具合の わるい 人が 起きた');
  }
});
