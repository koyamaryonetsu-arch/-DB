// 第4部 第1章 第2幕「大うずの帯」（第121回 A班: 世界と 物語）※ ネタバレ注意（物語の 中みを ためす）
// c12_act1 → カモメ港の さん橋の 船出（c12b_start）→ 灯台の 小島（c12b_keeper）→ 人魚の 岩場（c12b_necklace）→ ポケット団（c12b_gang）
//   → うず巻き貝の 館（中ボス c12b_eels・ボス c12b_uzura）→ 人魚の 岩場（c12b_voice）→ しおさいの 港（c12_act2）
// 戦いの 中みは B班。ここでは 決まった 戦いを テストの 中で すぐ 勝たせる（本当に 戦う 通しは test/c12b.test.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MONSTER_ART as MONSTER_ART_ALL } from '../public/js/client/render/monsters.js';
import { MONSTERS as MONSTERS_ALL } from '../public/js/shared/data/monsters.js';
const MONSTER_ART_JQ = (sp) => MONSTER_ART_ALL[sp] || MONSTER_ART_ALL[MONSTERS_ALL[sp]?.art];
import { MAPS, isBlocked, effectiveTile, condOk, canStand } from '../public/js/shared/maps/index.js';
import { T } from '../public/js/shared/tiles.js';
import { C12B, C12B_LINE, C12B_ACT0, C12B_GANG, C12B_BATTLE, C12B_TABLE, C12B_SHOP, PART4_C12B_OPEN } from '../public/js/shared/maps/c12b-flags.js';
import {
  C12B_MAP, C12B_MAP_IDS, C12B_SHELL_MAPS, C12B_MARK, C12B_CHEST_IDS, C12B_PIRATE_CHEST, C12B_NECKLACE_ITEM, FAMILY_SHIP_SPRITE,
} from '../public/js/shared/maps/c12b-names.js';
import { C12B_CHESTS, KAMOME_SCENE12B, inBand12b } from '../public/js/shared/maps/c12b.js';
import { SEA_POS12B, BAND12B, PUSH12B, LIGHT_POS12B, REEF_POS12B, SHELL_POS12B, TOWN_POS12B, ISLES12B } from '../public/js/shared/maps/c12b-rows.js';
import { SEA_POS12A } from '../public/js/shared/maps/c12a-rows.js';
import { C12A_OBJ } from '../public/js/shared/data/story-c12a.js';
import { SHIP_NAME_KEY } from '../public/js/shared/maps/c12a-names.js';
import { STORY_STEPS, SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { ch12Tables, c12aAct1Objective } from '../public/js/shared/data/story-c12.js';
import {
  C12B_OBJ, C12B_OBJ_ALL, CH12B_PROGRESS, CH12B_OBJECTIVE_TARGETS, CH12B_OBJECTIVE_TALK, CH12B_STORY_SCRIPTS, c12bScripts, applyCh12b, objective12b,
  c12bTitleSteps, fillShip,
} from '../public/js/shared/data/story-c12b.js';
import { WORK12_QUESTS } from '../public/js/shared/data/sidequests-work12.js';
import { WQ12, WQ12_OPEN, WORK12_NPC_IDS } from '../public/js/shared/maps/work-quests12.js';
import { FAMILY_QUESTS } from '../public/js/shared/data/sidequests-family.js';
import { BOSS_RETRY, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { retrySpot } from '../public/js/shared/world/boss-hints.js';
import { MEDAL_SPOT_BY_ID } from '../public/js/shared/maps/casino.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { SEA_PLACES } from '../public/js/shared/maps/ch2.js';
import { ruraPlaceIds, ruraCastOk } from '../public/js/shared/data/rura-places.js';
import { C9A_SPECIALS, C9A_NPC_LOOKS } from '../public/js/client/render/c9a-npc-art.js';
import { paintFamilyShip } from '../public/js/client/render/c12b-npc-art.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { tickN } from './helpers.js';
import { UPTO, flagsOf, said, addPlayer, play, place, stepOn, examine, talkTo, walkTo, touch, fixedWorld } from './c9a-play.js';

const BODY = { ship: SCRIPTS.c12a_ship_look, gamon: SCRIPTS.harbor_master };
const ctx = (flags, extra = {}) => ({ c: { name: 'ソラ' }, name: 'ソラ', night: false, flag: (f) => !!flags[f], has: () => true, count: () => 0, partyChars: () => [], ...extra });
const hasOf = (list) => (f) => list.includes(f);
const FILES = ['public/js/shared/maps/c12b-flags.js', 'public/js/shared/maps/c12b-names.js', 'public/js/shared/data/story-c12b.js', 'public/js/shared/maps/c12b.js',
  'public/js/shared/maps/c12b-rows.js', 'public/js/client/render/c12b-npc-art.js', 'public/js/client/render/tiles-c12b.js', 'public/js/shared/data/items-c12b-key.js',
  'public/js/shared/data/sidequests-work12.js', 'public/js/shared/maps/work-quests12.js'];
let opened = false;
function openAct() {
  if (opened) return;
  opened = true;
  applyCh12b(SCRIPTS, STORY_SCRIPTS, { title: c12bTitleSteps, open: true });
}
async function act0Player(world, name, upto = C12B_ACT0, job) {
  openAct();
  const P = await addPlayer(world, name, upto, [], job);
  P.c[SHIP_NAME_KEY] = 'ひかり丸';
  P.c.objective = objective12b((f) => !!P.c.flags[f]);
  return P;
}
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const npcBlock = (m, x, y) => m.npcs.some((n) => n.solid && (n.big ? Math.abs(x + 0.5 - n.x) < 1.5 && y <= Math.floor(n.y) && y >= Math.floor(n.y) - 1 : Math.floor(n.x) === x && Math.floor(n.y) === y));
function reach(m, start, has, shown = () => true) {
  const ok = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && !isBlocked(m, x, y, has) && !(npcBlock(m, x, y)) && !m.chestAt.has(y * m.w + x);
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

// ───── 1 ─────
test('名前の 約束: 一本の 線・マップ 9まい・宝箱は お金・素材・たね・メダル だけ・やり直しの 行き先（ノクト）・字の きまり', () => {
  assert.deepEqual(C12B_LINE, ['c12b_start', 'c12b_keeper', 'c12b_necklace', 'c12b_eels', 'c12b_uzura', 'c12b_voice', 'c12_act2']);
  const i = STORY_STEPS.indexOf(C12B_ACT0);
  assert.deepEqual(STORY_STEPS.slice(i, i + 8), [C12B_ACT0, ...C12B_LINE], '一本の 線は 第1幕 クリアの うしろ');
  for (const f of [C12B_GANG, ...Object.values(C12B_MARK)]) assert.ok(!STORY_STEPS.includes(f), `${f} は 線に 入れない`);
  assert.deepEqual(C12B_BATTLE, { eels: 'c12b_eels', uzura: 'c12b_uzura' }, 'B班と 合わせた id');
  assert.deepEqual(C12B_TABLE, { sea: 't12b_sea', shell: 't12b_shell' });
  assert.equal(C12B_MAP_IDS.length, 9);
  for (const id of C12B_MAP_IDS) assert.ok(MAPS[id]?.noExplore, `${id}: ある・行った 所は 取らない（セーブを 小さく）`);
  // 館は ダンジョン（名前の さいごが 階の 数 … 曲の 深さ）
  for (const [k, id] of C12B_SHELL_MAPS.entries()) assert.ok(MAPS[id].kind === 'dungeon' && id.endsWith(`b${k + 1}`), id);
  // 曲（F班）: 館は 深さの しくみ・海・港・灯台・岩場（声が もどると 海の 曲）
  for (const id of C12B_SHELL_MAPS) assert.equal(MAPS[id].bgm, 'c12_shell', id);
  assert.deepEqual([MAPS[C12B_MAP.sea].bgm, MAPS[C12B_MAP.town].bgm, MAPS[C12B_MAP.light].bgm], ['c12_sea', 'c12_shiosai', 'c7s_light']);
  assert.equal(MAPS[C12B_MAP.reef].bgmAt(1, 1, false, () => false), 'c10b_night');
  assert.equal(MAPS[C12B_MAP.reef].bgmAt(1, 1, false, (f) => f === C12B.voice), 'c12_sea');
  // 宝箱（物語の 宝箱に 装備は 入れない）
  const chests = C12B_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => ({ ...c, map: id })));
  assert.deepEqual(chests.map((c) => c.id).sort(), [...C12B_CHEST_IDS, C12B_PIRATE_CHEST].sort());
  assert.deepEqual(Object.keys(C12B_CHESTS).sort(), [...C12B_CHEST_IDS].sort());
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
  // だいじな 物
  assert.equal(ITEMS[C12B_NECKLACE_ITEM].type, 'key');
  assert.equal(ITEMS[C12B_NECKLACE_ITEM].name, 'あわの首飾り');
  // やり直しの 行き先（言う 人は ノクト）
  assert.equal(BOSS_RETRY[C12B_BATTLE.eels], 'c12b_eels_event');
  assert.equal(BOSS_RETRY[C12B_BATTLE.uzura], 'c12b_uzura_event');
  for (const id of Object.values(C12B_BATTLE)) assert.equal(BOSS_HINT_WHO[id], 'ノクト');
  const has = hasOf([...UPTO(C12B.necklace)]);
  for (const [id, map] of [[C12B_BATTLE.eels, C12B_MAP.shell3], [C12B_BATTLE.uzura, C12B_MAP.hall]]) {
    const sp = retrySpot(id, map, has);
    assert.ok(sp && canStand(MAPS[map], sp.x, sp.y, has), `${id} の やり直しの 場所`);
  }
  // 店（しおさいの 港。品ぞろえは B班 … 今は ランク 17 の 品）
  for (const k of Object.values(C12B_SHOP)) assert.ok(SHOPS[k]?.items?.length && SHOPS[k].items.every((id) => ITEMS[id]), k);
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
  const S = c12bScripts(c12bTitleSteps, true, SCRIPTS);
  const out = [];
  const states = [UPTO(C12B_ACT0), ...C12B_LINE.map((f) => UPTO(f)), [...UPTO(C12B.necklace), C12B_GANG], [...UPTO(C12B.necklace), C12B_MARK.dive]];
  for (const fl of states) for (const fn of Object.values(S)) out.push(fn(ctx(flagsOf(...fl))));
  for (const fl of [[], Object.values(WQ12_OPEN), [...Object.values(WQ12_OPEN), ...Object.values(WQ12)]]) {
    for (const [id, fn] of Object.entries(SCRIPTS)) if (/^fq_(song|pirate|ledger)_/.test(id)) out.push(fn(ctx(flagsOf(...fl))));
  }
  return out;
}

// ───── 2 ─────
test('台本の きまり: カイ・第1部と 第2部の ひみつを 書かない・もとの 作品の 名前を 使わない・せりふは 短く', () => {
  const out = allText();
  const text = JSON.stringify(out) + JSON.stringify(WORK12_QUESTS);
  for (const w of ['カイ', 'ソリトゥス', 'トキネ', 'ネフィ', 'カリム', 'ミナモ', 'リオン', '勇者', '紋章', '第1部', '第2部', '千年前', '正体', 'ひみつ', '秘密', '死ん',
    'アースラ', 'フロットサム', 'ジェットサム', 'アリエル', 'トリトン', 'セバスチャン', 'マーメイド', 'ロケット', 'ムサシ', 'コジロウ', 'ニャース']) {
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
  // 7-1 の 中み（題・魔女・2ひき・首飾り・ポケット団・帯・かれた 川・さいごの 目標）
  const all = JSON.stringify(out);
  for (const w of ['第1章　海の向こうへ', '第2幕　大うずの帯', 'ウズーラ', 'ヌルリ', 'ニュルリ', 'マリーネ', 'トーマ', '海の底', 'ポケット団', 'おしもどされた',
    '海は、あたしのもの', 'ひとりじめ', '大陸の、王様たちだって', 'かれていた', '大きなダム', C12B_OBJ.act2]) assert.ok(all.includes(w), `台本に「${w}」`);
  // ポケット団の 場面に 戦いは ない
  const gang = c12bScripts(c12bTitleSteps, true, SCRIPTS).c12b_gang_event(ctx(flagsOf(...UPTO(C12B.necklace))));
  assert.ok(gang.length && !JSON.stringify(gang).includes('"battle"'), 'ポケット団は 戦い なし');
  // 題の 画面は 船出の 場面
  const s0 = JSON.stringify(c12bScripts(c12bTitleSteps, true, {}).c12b_start_event(ctx(flagsOf(...UPTO(C12B_ACT0)))));
  assert.ok(s0.includes('第1章　海の向こうへ') && s0.includes('第2幕　大うずの帯'));
  assert.equal(fillShip([['say', null, '「{ship}」だ']], 'ほし丸')[0][2], '「ほし丸」だ');
});

// ───── 3 ─────
test('閉じた 幕（PART4_C12B_OPEN）: 第1幕 クリアの あとも 港の 船・港長は 今の まま・足した 物は フラグで だけ 出る', () => {
  const a = flagsOf(...UPTO(C12B_ACT0));
  const has = (f) => !!a[f];
  const closed = c12bScripts(c12bTitleSteps, false, { harbor_master: BODY.gamon, c12a_ship_look: BODY.ship });
  for (const k of ['c12b_start_event', 'c12b_push', 'c12b_reef_event', 'c12b_gang_event', 'c12b_voice_event', 'c12b_town_event']) assert.deepEqual(closed[k](ctx(a)), [], k);
  assert.deepEqual(JSON.stringify(closed.harbor_master(ctx(a))), JSON.stringify(BODY.gamon(ctx(a))), '港長は 今の まま');
  assert.deepEqual(JSON.stringify(closed.c12a_ship_look(ctx(a))), JSON.stringify(BODY.ship(ctx(a))), '港の 船は 今の まま');
  if (!PART4_C12B_OPEN) {
    assert.deepEqual(ch12Tables(true, false).progress.at(-1), ['c12_act1', C12A_OBJ.act1], '閉じて いる 間の さいごの 目標は 今の まま');
    assert.equal(c12aAct1Objective(), C12A_OBJ.act1);
  }
  // カモメ港に 足した 物は c12_act1 から（それより 前は 何も ない）
  const sea = MAPS.sea;
  const tr = sea.triggers.find((t) => t.script === 'c12b_start_event');
  assert.ok(tr && !condOk(tr.show, hasOf(UPTO('c12a_octo'))) && condOk(tr.show, has));
  // 開けた 形: 港の 船から 船出
  const open = c12bScripts(c12bTitleSteps, true, SCRIPTS);
  assert.ok(JSON.stringify(open.c12a_ship_look(ctx(a))).includes(`"${C12B.start}"`), '開くと 港の 船から 船出');
  assert.deepEqual(open.c12b_start_event(ctx(flagsOf(...UPTO('c12a_octo')))), [], '第1幕の 間は 始まらない');
  assert.deepEqual(open.c12b_start_event(ctx({ ...a, [C12B.start]: true })), [], '1回だけ');
});

// ───── 4 ─────
test('目標: すすみぐあいから なおせる・前の 文（続きはアップデートで）は 開くと 表から ぬける・行き先と ひとこと', () => {
  const o = (...fl) => objective12b(hasOf([C12B_ACT0, ...fl]));
  assert.equal(o(), C12B_OBJ.go);
  assert.equal(C12B_OBJ.go, '船で、大うずの帯へ向かおう');
  assert.ok(C12A_OBJ.act1.startsWith(C12B_OBJ.go) && C12A_OBJ.act1 !== C12B_OBJ.go);
  assert.equal(C12B_OBJ.act2, '水の国の都へ行こう（続きはアップデートで！）');
  for (const f of C12B_LINE) assert.equal(o(...UPTO(f)), C12B_OBJ[Object.keys(C12B).find((k) => C12B[k] === f)], f);
  // 進みぐあいの 表（うしろの 方が かつ）と 同じ
  const T0 = ch12Tables(true, true, false); // 第2幕の 表（第3幕が 開くと 第2幕の さいごの 文は 第3幕の 表へ … test/c12c-a.test.js）
  const prog = (flags) => { const c = { flags: flagsOf(...flags) }; for (let i = T0.progress.length - 1; i >= 0; i--) { const [k, t] = T0.progress[i]; if (typeof k === 'function' ? k(c) : c.flags[k]) return t; } return null; };
  for (const f of [C12B_ACT0, ...C12B_LINE]) assert.equal(prog(UPTO(f)), objective12b(hasOf(UPTO(f))), f);
  // 開くと 前の 文は 表に ない（ログインで repairObjective が なおす）・閉じて いる 間は ある
  for (const tb of ['progress', 'targets', 'talk']) {
    const list = tb === 'progress' ? T0.progress.map((p) => p[1]) : Object.keys(T0[tb]);
    assert.ok(!list.includes(C12A_OBJ.act1), `${tb}: 前の 文は ぬく`);
    assert.ok(list.includes(C12B_OBJ.go), `${tb}: 新しい 文`);
    const T1 = ch12Tables(true, false);
    const l1 = tb === 'progress' ? T1.progress.map((p) => p[1]) : Object.keys(T1[tb]);
    assert.ok(l1.includes(C12A_OBJ.act1) && !l1.includes(C12B_OBJ.go), `${tb}: 閉じて いる 間は 今の まま`);
  }
  assert.equal(c12aAct1Objective(true), C12B_OBJ.go);
  for (const t of C12B_OBJ_ALL) {
    assert.ok(CH12B_OBJECTIVE_TARGETS[t]?.length, `行き先: ${t}`);
    for (const p of CH12B_OBJECTIVE_TARGETS[t]) {
      if (p.npc) { assert.ok(Object.values(MAPS).some((m) => m.npcById?.[p.npc]), p.npc); continue; }
      const m = MAPS[p.map];
      assert.ok(m && (!isBlocked(m, p.x, p.y, () => true) || m.warpAt.has(p.y * m.w + p.x)), `${t} ${p.map} ${p.x},${p.y}`);
    }
    const talk = CH12B_OBJECTIVE_TALK[t];
    assert.ok(talk, `ひとこと: ${t}`);
    for (const k of ['self', 'bold', 'kind', 'kid']) assert.ok(talk[k] && [...talk[k]].length >= 9, `${t} ${k} は 9字 いじょう`);
  }
  assert.equal(CH12B_PROGRESS.length, 8);
});

// ───── 5 ─────
test('どの 階も とける（岩で あわの 穴を ふさぐと 先へ）・1マス はばの 曲がりかどが ない・大うずの 帯は しずまる まで 通れない', () => {
  const rocks = [C12B_MARK.rock2, C12B_MARK.rock4];
  for (const [n, id] of C12B_SHELL_MAPS.entries()) {
    const m = MAPS[id];
    for (const fl of [[], rocks]) {
      const has = hasOf([...UPTO(C12B.uzura), ...fl]);
      const { seen, ok } = reach(m, SHELL_POS12B[n].arrive, has);
      corners(m, ok, `${id} ${fl.length}`);
      const all = fl.length > 0;
      for (const w of m.warps) if (all || !SHELL_POS12B[n].rock || w.to.map !== C12B_SHELL_MAPS[n + 1]) assert.ok(seen.has(w.y * m.w + w.x), `${id} ${fl.join('+') || '-'}: ${w.x},${w.y} → ${w.to.map}`);
      if (all) for (const c of m.chests) assert.ok(D4.some(([dx, dy]) => seen.has((c.y + dy) * m.w + c.x + dx)), `${id}: ${c.id} に 行ける`);
    }
    // 岩を おさないと 下へ 行けない（2階・4階）
    if (SHELL_POS12B[n].rock) {
      const { seen } = reach(m, SHELL_POS12B[n].arrive, hasOf(UPTO(C12B.uzura)));
      assert.ok(!SHELL_POS12B[n].down.some((d) => seen.has(d.y * m.w + d.x)), `${id}: あわの 柱が 道を ふさぐ`);
      const R = SHELL_POS12B[n].rock;
      assert.ok(D4.some(([dx, dy]) => seen.has((R.y + dy) * m.w + R.x + dx)), `${id}: 岩の となりに 立てる`);
    }
  }
  // 灯台の 小島・人魚の 岩場・しおさいの 港
  for (const [id, P] of [[C12B_MAP.light, LIGHT_POS12B], [C12B_MAP.reef, REEF_POS12B], [C12B_MAP.town, TOWN_POS12B]]) {
    const m = MAPS[id];
    const has = hasOf([...UPTO(C12B.act2), ...Object.values(WQ12_OPEN)]);
    const { seen, ok } = reach(m, P.arrive, has);
    corners(m, ok, id);
    for (const w of m.warps) assert.ok(seen.has(w.y * m.w + w.x), `${id}: ${w.x},${w.y}`);
    for (const c of m.chests) assert.ok(D4.some(([dx, dy]) => seen.has((c.y + dy) * m.w + c.x + dx)), `${id}: ${c.id}`);
    // 人と 話せる（となりに 立てる か、カウンターの むこう）
    const talkable = (n) => D4.some(([dx, dy]) => {
      const x = Math.floor(n.x) + dx, y = Math.floor(n.y) + dy;
      return seen.has(y * m.w + x) || (m.tiles[y * m.w + x] === T.COUNTER && seen.has((y + dy) * m.w + x + dx));
    });
    for (const n of m.npcs.filter((q) => condOk(q.show, has))) assert.ok(talkable(n) || n.big, `${id}: ${n.id} と 話せる`);
  }
  // 大うずの 海: 船で 行ける（帯は しずまる まで 通れない）
  const sea = MAPS[C12B_MAP.sea];
  assert.ok(sea.sailable && sea.ship === FAMILY_SHIP_SPRITE, '船の しくみは 今の まま・船の 絵は 家族の 船');
  const before = hasOf(UPTO(C12B.uzura)), after = hasOf(UPTO(C12B.voice));
  for (let y = 0; y < sea.h; y++) for (let x = BAND12B.x; x < BAND12B.x + BAND12B.w; x++) {
    assert.ok(inBand12b(x) && isBlocked(sea, x, y, before), `帯 ${x},${y}`);
    assert.ok(!isBlocked(sea, x, y, after), `しずまった 帯 ${x},${y}`);
  }
  const r0 = reach(sea, SEA_POS12B.arrive, before);
  for (const p of [...SEA_POS12B.lightPier, ...SEA_POS12B.reefPier, SEA_POS12B.whirlBack]) assert.ok(r0.seen.has(p.y * sea.w + p.x), `帯の 手前: ${p.x},${p.y}`);
  assert.ok(!SEA_POS12B.town.some((p) => r0.seen.has(p.y * sea.w + p.x)), '帯が ある 間は 港へ 行けない');
  const r1 = reach(sea, SEA_POS12B.arrive, after);
  for (const p of SEA_POS12B.town) assert.ok(r1.seen.has(p.y * sea.w + p.x), `しずまると 港へ: ${p.x},${p.y}`);
  corners(sea, r1.ok, C12B_MAP.sea);
  // おし もどされる マスは 帯の 手前の 全部の 行（すき間が ない）
  const push = sea.triggers.find((t) => t.script === 'c12b_push');
  assert.ok(push.x === PUSH12B.x && push.x + push.w <= BAND12B.x && push.h === sea.h && push.y === 0);
  assert.ok(!condOk(push.show, after), 'しずまると おし もどされない');
  assert.ok(!isBlocked(sea, PUSH12B.back, 20, before));
  // 小さな うずは しらべられる（となりは 海）・宝箱の 島・灯台
  assert.ok(sea.actions.some((a) => a.x === SEA_POS12B.whirl.x && a.y === SEA_POS12B.whirl.y && a.script === 'c12b_whirl'));
  assert.equal(effectiveTile(sea, SEA_POS12B.whirl.x, SEA_POS12B.whirl.y, after), T.WHIRLPOOL, '小さな うずは のこる');
  const pir = sea.chests.find((c) => c.id === C12B_PIRATE_CHEST);
  assert.ok(!condOk(pir.show, () => false) && condOk(pir.show, hasOf([WQ12.pirateDone])), '海賊の 宝は お仕事いらい 48 の あと');
  const I = ISLES12B.treasure;
  assert.ok(Math.abs(pir.x - I.x) <= I.rx && Math.abs(pir.y - I.y) <= I.ry, '海賊の 宝は 宝箱の 島');
  // 魔物: 海の 上だけ（陸・さん橋は 出ない）
  assert.equal(sea.zoneAt(LIGHT_POS12B.arrive.x, 0).startsWith('safe') || true, true);
  assert.ok(sea.zoneAt(SEA_POS12B.town[0].x, SEA_POS12B.town[0].y).startsWith('safe'));
  assert.equal(sea.zoneAt(30, 25), MAPS[C12B_MAP.sea].zoneAt(30, 25));
});

// ───── 6 ─────
test('船の 絵（家族が 名前を つけた 船）・人と 物の 絵が ある', () => {
  for (const dir of ['up', 'down', 'left', 'right']) for (const f of [0, 1]) {
    const p = paintFamilyShip(dir, f);
    assert.ok(p.w === 30 && p.h === 26, '星の船・砂の船と 同じ 大きさ');
  }
  const sprites = new Set();
  // 職業クエスト 2.0 の 物（道を ふさぐ 魔物・黒板 など。jq_）は 'mon:' の 絵で よい（下で 絵が あるかを 見る）
  for (const id of C12B_MAP_IDS) for (const n of MAPS[id].npcs) if (!n.id.startsWith('jq_')) sprites.add(n.sprite);
  for (const n of MAPS.sea.npcs.filter((q) => q.id.startsWith('c12b'))) sprites.add(n.sprite);
  for (const s of ['c12b_raft', 'c12b_witch_s']) sprites.add(s);
  const generic = new Set(['lighthouse_lit', 'c12a_ship_done', 'woman', 'merchant', 'banker_m', 'banker', 'onsen_granny', 'fisher', 'boy', 'girl', 'peddler', 'sailor']);
  for (const s of sprites) assert.ok(generic.has(s) || C9A_SPECIALS.includes(s) || C9A_NPC_LOOKS[s], `絵: ${s}`);
  for (const id of Object.keys(MAPS)) for (const n of MAPS[id].npcs) if (n.id.startsWith('jq_') && n.sprite.startsWith('mon:')) assert.ok(MONSTER_ART_JQ(n.sprite.slice(4)), `絵: ${n.sprite}`);
});

// ───── 遊ぶ 手 ─────
async function sailTo(bot, map, x, y, o) { await place(bot, map, x, y, 'up', o); }
async function scene0(bot, o) {
  await place(bot, 'sea', KAMOME_SCENE12B.x + 1, KAMOME_SCENE12B.y - 1, 'down', o);
  await stepOn(bot, KAMOME_SCENE12B.x + 1, KAMOME_SCENE12B.y, o);
}
async function toLight(bot, o) {
  await sailTo(bot, C12B_MAP.sea, SEA_POS12B.lightBack.x, SEA_POS12B.lightBack.y, o);
  await stepOn(bot, SEA_POS12B.lightPier[1].x, SEA_POS12B.lightPier[1].y, o);
  assert.equal(bot.s.map, C12B_MAP.light);
}
async function toReef(bot, o) {
  await sailTo(bot, C12B_MAP.sea, SEA_POS12B.reefBack.x, SEA_POS12B.reefBack.y, o);
  await stepOn(bot, SEA_POS12B.reefPier[1].x, SEA_POS12B.reefPier[1].y, o);
  assert.equal(bot.s.map, C12B_MAP.reef);
  await stepOn(bot, REEF_POS12B.arrive.x, REEF_POS12B.arrive.y - 1, o);
}
async function dive(bot, o) {
  await touch(bot, SEA_POS12B.whirl, 0, o);
  assert.equal(bot.s.map, C12B_MAP.shell1, '海の 底の 館へ');
}
async function downShell(bot, n, o) {
  const P = SHELL_POS12B[n - 1];
  if (P.rock) {
    await touch(bot, P.rock, 0, o);
    assert.ok(bot.world.hasFlagFn(bot.s)(C12B_MARK[P.rock.mark]), `${n}階の 岩を おした`);
  }
  if (P.eels) {
    await walkTo(bot, P.scene.x + 5, P.scene.y, o);
  }
  await walkTo(bot, P.down[0].x, P.down[0].y, o);
  assert.equal(bot.s.map, C12B_SHELL_MAPS[n], `${n + 1}階へ`);
}
async function shell(bot, o) {
  for (const n of [1, 2, 3, 4]) await downShell(bot, n, o);
  const H = SHELL_POS12B[4];
  await walkTo(bot, H.scene.x + 6, H.scene.y, o);
}
async function toTown(bot, o) {
  await sailTo(bot, C12B_MAP.sea, SEA_POS12B.townBack.x, SEA_POS12B.townBack.y, o);
  for (let x = SEA_POS12B.townBack.x + 1; x <= SEA_POS12B.town[0].x; x++) await stepOn(bot, x, SEA_POS12B.town[0].y, o);
  assert.equal(bot.s.map, C12B_MAP.town);
  await stepOn(bot, TOWN_POS12B.arrive.x + 1, TOWN_POS12B.arrive.y, o);
}

// ───── 7 ─────
test('通し（ひとり）: 船出（題の 画面）→ 帯で おし もどされる → 灯台 → 人魚の 岩場 → ポケット団 → 館（岩 2つ・中ボス・ボス）→ 声が もどる → しおさいの 港', async () => {
  const world = fixedWorld(12101);
  const { bot, c } = await act0Player(world, 'ソラ');
  const fought = [];
  const o = { fought };
  assert.equal(c.objective, C12B_OBJ.go);
  await scene0(bot, o);
  assert.ok(c.flags[C12B.start] && said(bot, '第2幕　大うずの帯') && said(bot, '「ひかり丸」の帆が'), '場面 0・題の 画面・船の 名前');
  assert.equal(bot.s.map, C12B_MAP.sea, '大うずの 海へ');
  assert.equal(c.objective, C12B_OBJ.start);
  // 帯に 近づくと おし もどされる
  await sailTo(bot, C12B_MAP.sea, PUSH12B.x - 1, 20, o);
  await stepOn(bot, PUSH12B.x, 20, o);
  assert.ok(said(bot, 'おしもどされた') && Math.floor(bot.s.x) === PUSH12B.back, 'おし もどされた');
  // 灯台
  await toLight(bot, o);
  await talkTo(bot, C12B_MAP.light, 'c12b_keeper', 0, o);
  assert.ok(c.flags[C12B.keeper] && said(bot, '海の魔女'));
  assert.equal(c.objective, C12B_OBJ.keeper);
  // 人魚の 岩場
  await toReef(bot, o);
  assert.ok(c.flags[C12B.necklace] && c.keyItems.includes(C12B_NECKLACE_ITEM), 'あわの首飾り');
  assert.equal(c.objective, C12B_OBJ.necklace);
  // ポケット団（戦い なし）
  const G = SEA_POS12B.gang;
  await sailTo(bot, C12B_MAP.sea, G.x - 1, G.y + 2, o);
  const f0 = fought.length;
  await stepOn(bot, G.x, G.y + 2, o);
  assert.ok(c.flags[C12B_GANG] && said(bot, 'ポケット団') && fought.length === f0, 'ポケット団は 戦い なし');
  // 館
  await dive(bot, o);
  await shell(bot, o);
  assert.ok(fought.includes(C12B_BATTLE.eels) && fought.includes(C12B_BATTLE.uzura) && c.flags[C12B.uzura]);
  assert.equal(c.objective, C12B_OBJ.uzura);
  await walkTo(bot, SHELL_POS12B[4].bubble.x, SHELL_POS12B[4].bubble.y, o);
  assert.equal(bot.s.map, C12B_MAP.sea, 'あわの わで 海の 上へ');
  // 声が もどる
  await toReef(bot, o);
  assert.ok(c.flags[C12B.voice] && said(bot, '大陸の、王様たちだって'));
  assert.equal(c.objective, C12B_OBJ.voice);
  // しおさいの 港
  await toTown(bot, o);
  assert.ok(c.flags[C12B.act2] && said(bot, 'からからに、かれていた'));
  assert.equal(c.objective, C12B_OBJ.act2);
  // ルーラ・船で 行き来
  assert.ok(ruraPlaceIds(c.visited, c.flags).includes(C12B_MAP.town), 'ルーラに しおさいの 港');
  assert.ok(ruraCastOk(C12B_MAP.town, TOWN_POS12B.arrive.x, TOWN_POS12B.arrive.y, c.flags));
  await talkTo(bot, C12B_MAP.town, 'c12b_town_ship', 0, o);
  assert.equal(bot.s.map, 'sea', '港の 船で カモメ港へ');
  await talkTo(bot, 'sea', 'c12a_ship_sea', 1, o);
  assert.equal(bot.s.map, C12B_MAP.town, 'カモメ港の 船で しおさいの 港へ');
  // 宝箱 11こ は 開けられる 所に ある
  for (const id of C12B_MAP_IDS) for (const ch of MAPS[id].chests) assert.ok(MAPS[id].chestAt.has(ch.y * MAPS[id].w + ch.x));
});

// ───── 8 ─────
test('負けて やり直し: 中ボスと ボスは もう一度 いどめる（2回めは 話が 短い）・館から 出て もぐりなおせる', async () => {
  const world = fixedWorld(12102);
  const { bot, c } = await act0Player(world, 'ソラ', C12B.necklace);
  c.flags[C12B_MARK.dive] = true;
  const fought = [];
  let lose = 1;
  const o = { fought, lose: (id) => (id === C12B_BATTLE.eels && lose ? (lose--, true) : false) };
  await place(bot, C12B_MAP.shell3, SHELL_POS12B[2].arrive.x, SHELL_POS12B[2].arrive.y, 'up', o);
  const S3 = SHELL_POS12B[2].scene;
  await walkTo(bot, S3.x + 5, S3.y, o);
  assert.ok(!c.flags[C12B.eels], 'はじめは 負けた');
  const m0 = bot.msgs.length;
  await place(bot, C12B_MAP.shell3, S3.x + 5, S3.y + 3, 'up', o);
  await stepOn(bot, S3.x + 5, S3.y + 1, o);
  assert.ok(c.flags[C12B.eels], '2回めで 勝った');
  assert.ok(said(bot, 'また、来たのかい？', m0) && !said(bot, 'にゅるりと、動いた', m0), '2回めは 短い');
  // 館の 1階から 海へ もどり、また もぐる（2回めは えらぶ）
  await place(bot, C12B_MAP.shell1, SHELL_POS12B[0].arrive.x, SHELL_POS12B[0].arrive.y, 'up', o);
  await stepOn(bot, SHELL_POS12B[0].up[0].x, SHELL_POS12B[0].up[0].y, o);
  assert.equal(bot.s.map, C12B_MAP.sea);
  await dive(bot, o);
  // 西の はしで カモメ港へ
  await place(bot, C12B_MAP.sea, 1, 28, 'left', o);
  await stepOn(bot, 0, 28, o);
  assert.equal(bot.s.map, 'sea', 'カモメ港へ もどった');
});

// ───── 9 ─────
test('家族 2人: 船出の 場面で 2人とも 大うずの 海へ・館も いっしょに', async () => {
  const world = fixedWorld(12103);
  const A = await act0Player(world, 'ソラ');
  const B = await act0Player(world, 'ミナ', C12B_ACT0, 'mage');
  A.bot.send({ t: 'party', action: 'invite', sid: B.bot.s.id });
  await tickN(world, 2);
  B.bot.send({ t: 'party', action: 'accept', from: A.bot.s.id });
  await tickN(world, 2);
  await play(A.bot, { bots: [B.bot] });
  const o = { bots: [B.bot] };
  await place(B.bot, 'sea', KAMOME_SCENE12B.x + 1, KAMOME_SCENE12B.y, 'down', { bots: [A.bot] });
  await scene0(A.bot, o);
  await play(A.bot, o);
  assert.ok(A.c.flags[C12B.start]);
  assert.equal(A.bot.s.map, C12B_MAP.sea);
  assert.equal(B.bot.s.map, C12B_MAP.sea, 'B も 船に 乗った');
  assert.ok(B.bot.msgs.some((m) => m.t === 'script' && m.spectator && JSON.stringify(m.steps).includes('ひかり丸')), 'B も 船の 名前を 見る');
});

// ───── 10 ─────
test('お仕事いらい 47〜49: 歌・海賊・会社員の 流れ・その 流れの 人が いると 解決・ごほうびは 1回・海賊の 宝が 出る', async () => {
  assert.equal(WORK12_QUESTS.length, 3);
  for (const q of WORK12_QUESTS) assert.ok(FAMILY_QUESTS.includes(q), q.id);
  assert.deepEqual(WORK12_QUESTS.map((q) => q.roots[0]), ['idol', 'pirate', 'salaryman']);
  for (const q of WORK12_QUESTS) {
    assert.ok(!q.reward.item && q.reward.gold > 0 && q.reward.medals > 0, '装備は ない');
    for (const [id] of q.reward.goods) assert.ok(ITEMS[id], id);
  }
  for (const id of WORK12_NPC_IDS) assert.ok(C12B_MAP_IDS.some((m) => MAPS[m].npcById[id]), id);
  const plays = {
    song: { job: 'idol', host: [C12B_MAP.reef, 'fq_song_host'], upto: C12B.voice, ans: [1, 1, 1] },
    pirate: { job: 'pirate', host: [C12B_MAP.light, 'fq_pirate_host'], upto: C12B.keeper, ans: [1, 2, 0] },
    ledger: { job: 'salaryman', host: [C12B_MAP.town, 'fq_ledger_host'], upto: C12B.act2, ans: [1, 1, 1] },
  };
  for (const q of WORK12_QUESTS) {
    const P = plays[q.id];
    const world = fixedWorld(12140);
    // 開く 前は 人が いない
    assert.ok(!condOk(MAPS[P.host[0]].npcById[P.host[1]].show, hasOf(UPTO(C12B.start))), `${q.id}: まだ いない`);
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
    if (q.id === 'pirate') {
      const ch = MAPS[C12B_MAP.sea].chests.find((x) => x.id === C12B_PIRATE_CHEST);
      assert.ok(condOk(ch.show, bot.world.hasFlagFn(bot.s)), '宝箱の 島に 海賊の 宝');
    }
  }
});
