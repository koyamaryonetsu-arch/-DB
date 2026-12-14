// 第4部 第2章 第1幕「食べ物の国」（第124回 A班: 世界と 物語）※ ネタバレ注意（物語の 中みを ためす）
// c12_act4 → 水の 都の 東の 門 → 実りの道 → ハーベスタ（題の 画面。c13a_start）→ 料理比べ（c13a_festa）→ 城の 王（c13a_king）
//   → 大食料庫 地下1〜3階（中ボス c13a_snack）→ どんぐりの森の 洞窟（ボス c13a_grincho）→ 広場で わけあう（c13_act1）
// 戦いの 中みは B班。ここでは 決まった 戦いを テストの 中で すぐ 勝たせる（本当に 戦う 通しは test/c13a.test.js）
import { test } from 'node:test';
import { MONSTER_ART as MONSTER_ART_ALL } from '../public/js/client/render/monsters.js';
import { MONSTERS as MONSTERS_ALL } from '../public/js/shared/data/monsters.js';
const MONSTER_ART_JQ = (sp) => MONSTER_ART_ALL[sp] || MONSTER_ART_ALL[MONSTERS_ALL[sp]?.art];
import assert from 'node:assert/strict';
import { MAPS, isBlocked, effectiveTile, condOk, canStand } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import {
  PART4_C13A_OPEN, C13A, C13A_LINE, C13A_ACT0, C13A_BATTLE, C13A_TABLE, C13A_TRACKS, C13A_BOSS_ART, C13A_LV,
} from '../public/js/shared/maps/c13a-flags.js';
import { C13_KINGDOMS } from '../public/js/shared/maps/c13-flags.js';
import {
  C13A_MAP, C13A_MAP_IDS, C13A_STORE_MAPS, C13A_MARK, C13A_CHEST_IDS, C13A_CAPITAL, C13A_PROMISE_ITEM, C13A_BOSS, C13A_SNACK_NAME,
} from '../public/js/shared/maps/c13a-names.js';
import { C13A_CHESTS, C13A_GATE_FLAG } from '../public/js/shared/maps/c13a.js';
import {
  CAPITAL_EAST13A, CAPITAL_BACK13A, ROAD_POS13A, TOWN_POS13A, VILLAGE_POS13A, STORE_POS13A, CAVE_POS13A,
} from '../public/js/shared/maps/c13a-rows.js';
import { STORY_STEPS, SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { C12D_OBJ } from '../public/js/shared/data/story-c12d.js';
import { ch12Tables, c12dAct4Objective } from '../public/js/shared/data/story-c12.js';
import { ch13Tables } from '../public/js/shared/data/story-c13.js';
import { kingdomsObjective, C13_WAIT_OBJ } from '../public/js/shared/data/c13-kingdoms.js';
import {
  C13A_OBJ, C13A_OBJ_ALL, CH13A_OBJECTIVE_TARGETS, CH13A_OBJECTIVE_TALK, CH13A_GO_TARGETS, c13aScripts, applyCh13a, objective13a, c13aTitleSteps, chefOf,
} from '../public/js/shared/data/story-c13a.js';
import { WORK15_QUESTS } from '../public/js/shared/data/sidequests-work15.js';
import { WQ15, WQ15_OPEN, WORK15_NPC_IDS } from '../public/js/shared/maps/work-quests15.js';
import { FAMILY_QUESTS } from '../public/js/shared/data/sidequests-family.js';
import { BOSS_RETRY, BOSS_HINT_WHO, BOSS_HINTS } from '../public/js/shared/data/boss-hints.js';
import { retrySpot } from '../public/js/shared/world/boss-hints.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { MEDAL_SPOT_BY_ID } from '../public/js/shared/maps/casino.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { ruraPlaceIds, ruraCastOk } from '../public/js/shared/data/rura-places.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { C9A_SPECIALS, C9A_NPC_LOOKS } from '../public/js/client/render/c9a-npc-art.js';
import { C13A_PAINTERS } from '../public/js/client/render/tiles-c13a.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { tickN } from './helpers.js';
import { UPTO, flagsOf, said, addPlayer, play, place, stepOn, talkTo, walkTo, touch, fixedWorld } from './c9a-play.js';

// 第2章 第1幕 B班: かりの 戦い（data/c13a-stub.js）は 消した（本物の 戦い encounters-c13a.js が 入る）
const ctx = (flags, extra = {}) => ({ c: { name: 'ソラ' }, name: 'ソラ', night: false, flag: (f) => !!flags[f], has: () => true, count: () => 0, partyChars: () => [], ...extra });
const hasOf = (list) => (f) => list.includes(f);
// 第1章 クリア ＋ 幕の 中の 線（すきな じゅんの 国なので STORY_STEPS には ない）
const UP13 = (f) => [...UPTO(C13A_ACT0), ...C13A_LINE.slice(0, C13A_LINE.indexOf(f) + 1)];
// 開いた 形の 国の 表（ためす 時）
// 第125回 A班: 国の 表に 明かりの国が 入った ので、食べ物の国 だけの 開いた 形で ためす（明かりの国は test/c13b-a.test.js）
const OPEN_LIST = C13_KINGDOMS.filter((k) => k.key === 'c13a').map((k) => ({ ...k, open: true }));
const FILES = ['public/js/shared/maps/c13a-flags.js', 'public/js/shared/maps/c13-flags.js', 'public/js/shared/maps/c13a-names.js', 'public/js/shared/maps/c13a-rows.js',
  'public/js/shared/maps/c13a.js', 'public/js/shared/data/story-c13a.js', 'public/js/shared/data/story-c13.js', 'public/js/shared/data/c13-kingdoms.js',
  'public/js/client/render/c13a-npc-art.js', 'public/js/client/render/tiles-c13a.js', 'public/js/shared/data/items-c13a-key.js',
  'public/js/shared/data/sidequests-work15.js', 'public/js/shared/maps/work-quests15.js'];
let opened = false;
function openAct() {
  if (opened) return;
  opened = true;
  applyCh13a(SCRIPTS, STORY_SCRIPTS, { title: c13aTitleSteps, open: true, act1Obj: (has) => kingdomsObjective(has, OPEN_LIST) });
}
async function act0Player(world, name, upto = C13A_ACT0, job) {
  openAct();
  const P = await addPlayer(world, name, C13A_ACT0, upto === C13A_ACT0 ? [] : UP13(upto).filter((f) => !STORY_STEPS.includes(f)), job);
  P.c.objective = objective13a((f) => !!P.c.flags[f]);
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
test('名前の 約束: 幕の 線（STORY_STEPS に 入れない）・マップ 7まい・宝箱は お金・素材・メダル だけ・やり直しの 行き先（ノクト）・タイル・字の きまり', () => {
  assert.equal(PART4_C13A_OPEN, true, '幕は 開いた（第124回 A班 2だんめ）');
  assert.deepEqual(C13A_LINE, ['c13a_start', 'c13a_festa', 'c13a_king', 'c13a_snack', 'c13a_grincho', 'c13_act1']);
  for (const f of [...C13A_LINE, ...Object.values(C13A_MARK)]) assert.ok(!STORY_STEPS.includes(f), `${f} は 線に 入れない（すきな じゅんの 国）`);
  assert.equal(STORY_STEPS.at(-1), 'c12_act4', '線の さいごは 第1章 クリアの まま');
  assert.equal(C13A_ACT0, 'c12_act4');
  assert.deepEqual(C13A_BATTLE, { snack: 'c13a_snack', grincho: 'c13a_grincho' }, 'B班と 合わせた id');
  assert.deepEqual(C13A_TABLE, { road: 't13a_road', store: 't13a_store', cave: 't13a_cave' });
  assert.equal(C13A_BOSS_ART, 'c13a_grincho');
  assert.deepEqual(C13A_LV, { road: 137, store: 138, snack: 138, cave: 139, grincho: 139 });
  assert.equal(C13A_MAP_IDS.length, 7);
  for (const id of C13A_MAP_IDS) assert.ok(MAPS[id]?.noExplore, `${id}: ある・行った 所は 取らない（セーブを 小さく）`);
  for (const [k, id] of C13A_STORE_MAPS.entries()) assert.ok(MAPS[id].kind === 'dungeon' && id.endsWith(`_b${k + 1}`) && MAPS[id].bgm === C13A_TRACKS.store, id);
  assert.equal(MAPS[C13A_MAP.road].kind, 'field');
  assert.equal(MAPS[C13A_MAP.town].bgm, C13A_TRACKS.town);
  // 宝箱（物語の 宝箱に 装備・たねは 入れない）
  const chests = C13A_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => ({ ...c, map: id })));
  assert.deepEqual(chests.map((c) => c.id).sort(), [...C13A_CHEST_IDS].sort());
  assert.deepEqual(Object.keys(C13A_CHESTS).sort(), [...C13A_CHEST_IDS].sort());
  let medals = 0;
  for (const c of chests) {
    if (c.gold) { assert.ok(c.gold >= 5000 && !c.item, c.id); continue; }
    const it = ITEMS[c.item];
    assert.ok(it, `${c.id}: ${c.item}`);
    assert.ok(!['weapon', 'armor', 'shield', 'head', 'acc'].includes(it.type), `${c.id}: 装備は 入れない`);
    if (c.item === 'small_medal') {
      medals++;
      assert.ok(MEDAL_SPOT_BY_ID[c.medal]?.how === 'chest' && MEDAL_SPOT_BY_ID[c.medal].map === c.map && c.map === C13A_MAP.cave, `${c.id}: メダルの 場所`);
    } else assert.ok(/_shard$|star_sand/.test(c.item), `${c.id}: 素材（${c.item}）`);
  }
  assert.equal(medals, 1);
  // だいじな 物
  assert.equal(ITEMS[C13A_PROMISE_ITEM].type, 'key');
  assert.equal(ITEMS[C13A_PROMISE_ITEM].name, '約束のしるし（実り）');
  // やり直しの 行き先（言う 人は ノクト）
  assert.equal(BOSS_RETRY[C13A_BATTLE.snack], 'c13a_snack_event');
  assert.equal(BOSS_RETRY[C13A_BATTLE.grincho], 'c13a_grincho_event');
  for (const id of Object.values(C13A_BATTLE)) assert.equal(BOSS_HINT_WHO[id], 'ノクト');
  const has = hasOf(UP13(C13A.snack));
  for (const [id, map] of [[C13A_BATTLE.snack, C13A_MAP.store3], [C13A_BATTLE.grincho, C13A_MAP.cave]]) {
    const sp = retrySpot(id, map, has);
    assert.ok(sp && canStand(MAPS[map], sp.x, sp.y, has), `${id} の やり直しの 場所`);
  }
  // タイルの 絵
  for (const [k, v] of Object.entries(T)) if (k.startsWith('C13A_')) assert.ok(C13A_PAINTERS[v] && TILE_INFO[v], `タイルの 絵: ${k}`);
  // 字の きまり（4項目 0件）
  for (const f of FILES) assert.ok(gameFiles().some((g) => g.endsWith(f)), `kanji-check が 見る: ${f}`);
  for (const f of FILES) {
    const r = checkFile(new URL(`../${f}`, import.meta.url).pathname);
    assert.deepEqual(r, [], `${f}: ${JSON.stringify(r.slice(0, 3))}`);
  }
});

// 台本を ぜんぶ 集める（いろいろな すすみぐあいで。料理比べは 家族の 料理人 いる・いない・五つ星）
function allText() {
  openAct();
  const S = c13aScripts(c13aTitleSteps, true);
  const out = [];
  const states = [UP13(C13A_ACT0), ...C13A_LINE.map((f) => UP13(f)), [...UP13(C13A.king), C13A_MARK.inside]];
  const chefs = [[], [{ name: 'ハナ', job: 'cook' }], [{ name: 'ハナ', job: 'five_star_chef' }]];
  for (const fl of states) for (const ch of chefs) for (const fn of Object.values(S)) out.push(fn(ctx(flagsOf(...fl), { partyChars: () => ch })));
  for (const fl of [[], Object.values(WQ15_OPEN), [...Object.values(WQ15_OPEN), ...Object.values(WQ15)]]) {
    for (const [id, fn] of Object.entries(SCRIPTS)) if (/^fq_(wfield|tally|oven)_/.test(id)) out.push(fn(ctx(flagsOf(...fl))));
  }
  return out;
}

// ───── 2 ─────
test('台本の きまり: カイ・第1部と 第2部の ひみつを 書かない・もとの 作品と 人物の 名前を 使わない・せりふは 短く', () => {
  const out = allText();
  const text = JSON.stringify(out) + JSON.stringify(WORK15_QUESTS) + C13A_BOSS + C13A_SNACK_NAME;
  for (const w of ['カイ', 'ソリトゥス', 'トキネ', 'ネフィ', 'カリム', 'ミナモ', 'リオン', '勇者', '紋章', '第1部', '第2部', '千年前', '正体', 'ひみつ', '秘密', '死ん',
    'クリスマス', 'サンタ', 'フーヴィル', 'ドクター・スース', 'スース', 'シンディ', 'マックス', 'ドラクエ', 'ドラゴンクエスト', 'ポケモン', 'ロケット団', '日本']) {
    assert.ok(!text.includes(w), `台本に「${w}」を 書かない`);
  }
  // もとに した 人物の 名前（もじった「グリンチョ」の 中の 字は よい）
  assert.ok(!/グリンチ(?!ョ)|Grinch/.test(text), '台本に もとの 人物の 名前を 書かない');
  const says = [];
  const walk = (v) => { if (!Array.isArray(v)) return; if (v[0] === 'say') says.push(v); else v.forEach(walk); };
  walk(out);
  assert.ok(says.length > 200, `せりふ ${says.length}`);
  for (const s of says) {
    const ls = String(s[2]).split('\n');
    assert.ok(ls.length <= 2, `2行 まで: ${s[2]}`);
    for (const l of ls) assert.ok([...l].length <= 32, `長い 行: ${l}`);
  }
  // 11-1 の 中み（題・まつり・料理比べ・王・ぬすまれた 冬・中ボス・ボス・ひとりぼっち・南の 大門・約束）
  const all = JSON.stringify(out);
  for (const w of ['第2章　四つの王国', '第1幕　食べ物の国', '収穫まつり', 'おなか、すいたよう', '料理比べ', '五つ星', '包丁さばき', '国の外へは、出さぬ', 'ぬすまれた',
    '緑のグリンチョ', 'つまみ食い3兄弟', 'ひとりぼっち', 'まつりに、呼ばれたこと', '南の、大門を、開けよ', '分けるほど', C13A_PROMISE_ITEM]) {
    assert.ok(all.includes(w), `台本に「${w}」`);
  }
  // 題の 画面は 町に 着いた 場面
  const s0 = JSON.stringify(c13aScripts(c13aTitleSteps, true).c13a_start_event(ctx(flagsOf(...UP13(C13A_ACT0)))));
  assert.ok(s0.includes('第2章　四つの王国') && s0.includes('第1幕　食べ物の国') && s0.includes(`"${C13A.start}"`));
  // 料理比べ: 家族の 料理人が いると せりふが かわる。いなくても 勝てる（えらぶ だけ）
  const host = (ch) => JSON.stringify(c13aScripts(c13aTitleSteps, true).c13a_host(ctx(flagsOf(...UP13(C13A.start)), { partyChars: () => ch })));
  const none = host([]), cook = host([{ name: 'ハナ', job: 'cook' }]), five = host([{ name: 'ハナ', job: 'five_star_chef' }]);
  for (const s of [none, cook, five]) assert.ok(s.includes(`"${C13A.festa}"`) && s.includes('優勝は'), '料理比べは いつも 優勝');
  assert.ok(!none.includes('包丁さばき') && cook.includes('包丁さばき') && five.includes('五つ星の、料理人'), '家族の 料理人で せりふが かわる');
  assert.equal(chefOf(ctx({}, { partyChars: () => [{ name: 'A', job: 'warrior' }, { name: 'B', job: 'star_chef' }] }))?.name, 'B', '三ツ星シェフも 料理人の 流れ');
});

// ───── 3 ─────
test('閉じた 幕（PART4_C13A_OPEN）: 第1章 クリアの あとも 何も かわらない・足した 物は フラグで だけ 出る', () => {
  const a = flagsOf(...UPTO(C13A_ACT0));
  const closed = c13aScripts(c13aTitleSteps, false);
  assert.deepEqual(closed.c13a_start_event(ctx(a)), [], '町に 着いても 始まらない');
  assert.ok(!JSON.stringify(closed.c13a_host(ctx(a))).includes(C13A.festa));
  if (!PART4_C13A_OPEN) {
    assert.equal(c12dAct4Objective(), C12D_OBJ.act4, '第1章の さいごの 目標は 今の まま');
    assert.deepEqual(ch13Tables(), { progress: [], targets: {}, talk: {} });
    assert.equal(C13A_GATE_FLAG, C13A.start, '水の 都の 東の 門は、閉じて いる 間は だれも 通れない');
    assert.ok(ch12Tables().progress.some(([, t]) => t === C12D_OBJ.act4));
  }
  // 水の 都の 東の 門（開く フラグの あとだけ）
  const cap = MAPS[C13A_CAPITAL];
  for (const p of CAPITAL_EAST13A) {
    assert.equal(effectiveTile(cap, p.x, p.y, (f) => !!a[f] && f !== C13A_GATE_FLAG), T.WALL_STONE, `${p.x},${p.y} は ふだん かべ`);
    assert.equal(effectiveTile(cap, p.x, p.y, (f) => !!a[f] || f === C13A_GATE_FLAG), T.STONE_PATH, `${p.x},${p.y} は 門に`);
    const w = cap.warpAt.get(p.y * cap.w + p.x);
    assert.ok(w && !condOk(w.show, () => false) && w.to.map === C13A_MAP.road);
  }
  assert.ok(!condOk(cap.npcById.c13a_east_guard.show, (f) => f !== C13A_GATE_FLAG), '番兵も 開いた あとだけ');
  // 町の 場面 0 の マスは 第1章 クリアから
  const town = MAPS[C13A_MAP.town];
  const tr = town.triggers.find((t) => t.script === 'c13a_start_event');
  assert.ok(tr && !condOk(tr.show, hasOf(UPTO('c12d_share'))) && condOk(tr.show, (f) => !!a[f]));
});

// ───── 4 ─────
test('目標: 「四つの王国をめぐろう（残り：…）」・開いた 国だけ・前の 文は 開くと 表から ぬける・すすみぐあいから なおせる・行き先と ひとこと', () => {
  const LEFT = '四つの王国をめぐろう（残り：食べ物の国）';
  assert.equal(kingdomsObjective(() => false, OPEN_LIST), LEFT);
  assert.equal(kingdomsObjective(hasOf([C13A.act1]), OPEN_LIST), C13_WAIT_OBJ);
  assert.equal(C13_WAIT_OBJ, '四つの王国をめぐろう（ほかの国は、続きはアップデートで！）');
  assert.notEqual(C13_WAIT_OBJ, C12D_OBJ.act4, '前の 文とは ちがう 文');
  assert.equal(kingdomsObjective(() => false, C13_KINGDOMS.map((k) => ({ ...k, open: false }))), C13_WAIT_OBJ, '作って いない 国は 出さない');
  // 国を 足すだけで 残りが ならぶ（明かりの国・風の国 … かりの 表で ためす）
  const three = [...OPEN_LIST, { n: 2, key: 'x', name: '明かりの国', open: true, start: 'x_s', clear: 'x_c' }, { n: 3, key: 'y', name: '風の国', open: false, start: 'y_s', clear: 'y_c' }];
  assert.equal(kingdomsObjective(() => false, three), '四つの王国をめぐろう（残り：食べ物の国・明かりの国）');
  assert.equal(kingdomsObjective(hasOf([C13A.act1]), three), '四つの王国をめぐろう（残り：明かりの国）');
  // 第1章の さいごの 文（開くと 新しい 文。前の 文は 表から ぬける）
  assert.equal(c12dAct4Objective(true), '四つの王国をめぐろう（残り：食べ物の国・明かりの国・風の国）', '第125回: 明かりの国・第126回: 風の国も 開いた');
  assert.equal(c12dAct4Objective(false), C12D_OBJ.act4);
  const T12 = ch12Tables(true, true, true, true, true);
  assert.ok(!T12.progress.some(([, t]) => t === C12D_OBJ.act4) && !T12.targets[C12D_OBJ.act4] && !T12.talk[C12D_OBJ.act4], '前の 文は ぬく');
  // すすみぐあいから（第2章の 表。国の 中の 文は クリアまで）
  const T13 = ch13Tables(OPEN_LIST);
  const prog = (flags) => { const c = { flags: flagsOf(...flags) }; for (let i = T13.progress.length - 1; i >= 0; i--) { const [k, t] = T13.progress[i]; if (typeof k === 'function' ? k(c) : c.flags[k]) return t; } return null; };
  assert.equal(prog(UPTO(C13A_ACT0)), LEFT);
  // 第125回: クリアの あとの 文は 国の 表しだい（本体は 明かりの国も 開いた）… 幕の 中の 文だけ くらべる
  for (const f of C13A_LINE.slice(0, -1)) assert.equal(prog(UP13(f)), objective13a(hasOf(UP13(f))), f);
  assert.equal(prog(UP13(C13A.act1)), C13_WAIT_OBJ);
  assert.equal(objective13a(hasOf(UP13(C13A.king))), C13A_OBJ.king);
  // 行き先・ひとこと
  for (const t of [...C13A_OBJ_ALL, LEFT, C13_WAIT_OBJ]) {
    const specs = T13.targets[t];
    assert.ok(specs, `行き先: ${t}`);
    if (t !== C13_WAIT_OBJ) assert.ok(specs.length, `行き先が ある: ${t}`);
    for (const p of specs) {
      if (p.npc) { assert.ok(Object.values(MAPS).some((m) => m.npcById?.[p.npc]), p.npc); continue; }
      const m = MAPS[p.map];
      assert.ok(m && (!isBlocked(m, p.x, p.y, () => true) || m.warpAt.has(p.y * m.w + p.x) || m.actionAt.has(p.y * m.w + p.x)), `${t} ${p.map} ${p.x},${p.y}`);
    }
    const talk = T13.talk[t];
    assert.ok(talk, `ひとこと: ${t}`);
    for (const k of ['self', 'bold', 'kind', 'kid']) assert.ok(talk[k] && [...talk[k]].length >= 9, `${t} ${k} は 9字 いじょう`);
  }
  assert.deepEqual(T13.targets[LEFT], CH13A_GO_TARGETS);
  for (const t of C13A_OBJ_ALL) assert.ok(CH13A_OBJECTIVE_TARGETS[t] && CH13A_OBJECTIVE_TALK[t], t);
  // 字の きまり（目標の 文も）
  for (const t of [LEFT, C13_WAIT_OBJ, ...C13A_OBJ_ALL]) assert.ok(!/ {1}/.test(t), t);
});

// ───── 5 ─────
test('どの マップも とける・1マス はばの 曲がりかどが ない（門が 開く 前と あと）・場面の マスは よけて 通れない', () => {
  const Q = Object.values(WQ15_OPEN);
  for (const upto of [C13A.start, C13A.king, C13A.snack, C13A.act1]) {
    const has = hasOf([...UP13(upto), ...Q, C13A_GATE_FLAG, WQ15.wfieldDone]);
    const starts = [[C13A_MAP.road, ROAD_POS13A.arrive], [C13A_MAP.town, TOWN_POS13A.arrive], [C13A_MAP.village, VILLAGE_POS13A.arriveN],
      ...C13A_STORE_MAPS.map((id, i) => [id, STORE_POS13A[i].arrive]), [C13A_MAP.cave, CAVE_POS13A.arrive], [C13A_CAPITAL, CAPITAL_BACK13A]];
    for (const [id, start] of starts) {
      const m = MAPS[id];
      const r = reach(m, start, has);
      corners(m, r.ok, `${id} ${upto}`);
      for (const w of m.warps.filter((q) => condOk(q.show, has))) assert.ok(seenAt(r, m, w), `${id} ${upto}: ${w.x},${w.y} → ${w.to.map}`);
      for (const t of m.triggers.filter((q) => condOk(q.show, has))) assert.ok(r.seen.has(t.y * m.w + t.x) || [...Array(t.w * t.h).keys()].some((i) => r.seen.has((t.y + Math.floor(i / t.w)) * m.w + t.x + (i % t.w))), `${id}: ${t.script}`);
      for (const c of m.chests) assert.ok(nextTo(r, m, c), `${id}: ${c.id}`);
      const talkable = (n) => D4.some(([dx, dy]) => {
        const x = Math.floor(n.x) + dx, y = Math.floor(n.y) + dy;
        return r.seen.has(y * m.w + x) || ([T.COUNTER, T.C13A_STALL, T.C13A_THRONE].includes(m.tiles[y * m.w + x]) && r.seen.has((y + dy) * m.w + x + dx));
      });
      for (const n of m.npcs.filter((q) => condOk(q.show, has))) assert.ok(talkable(n) || n.big, `${id} ${upto}: ${n.id} と 話せる`);
    }
  }
  // 南の 大門（場面 5 の あと 開く）・大食料庫の 戸（王の 話の あと）・森の 洞窟の いばら（中ボスの あと）
  const town = MAPS[C13A_MAP.town], road = MAPS[C13A_MAP.road];
  for (const p of TOWN_POS13A.south) {
    assert.ok(isBlocked(town, p.x, p.y, hasOf(UP13(C13A.grincho))) && !isBlocked(town, p.x, p.y, hasOf(UP13(C13A.act1))), '町の 南の 大門');
  }
  for (const p of ROAD_POS13A.south) assert.ok(isBlocked(road, p.x, p.y, hasOf(UP13(C13A.grincho))) && !isBlocked(road, p.x, p.y, hasOf(UP13(C13A.act1))), '道の 南の 大門');
  for (const p of TOWN_POS13A.storeDoor) {
    assert.ok(isBlocked(town, p.x, p.y, hasOf(UP13(C13A.festa))), '食料庫の 戸は しまって いる');
    assert.equal(effectiveTile(town, p.x, p.y, hasOf(UP13(C13A.king))), T.DOOR);
  }
  for (const p of ROAD_POS13A.cave) {
    assert.ok(isBlocked(road, p.x, p.y, hasOf(UP13(C13A.king))), '洞窟は 茨で ふさがって いる');
    assert.equal(effectiveTile(road, p.x, p.y, hasOf(UP13(C13A.snack))), T.CAVE_ENTRANCE);
  }
  // 茨・門が 閉じて いる 間も 道は とける（町・村・森の 前まで）
  const r0 = reach(road, ROAD_POS13A.arrive, hasOf(UP13(C13A.start)));
  for (const p of [...ROAD_POS13A.town, ...ROAD_POS13A.villageN, ...ROAD_POS13A.villageE]) assert.ok(seenAt(r0, road, p), `道 ${p.x},${p.y}`);
  assert.ok(nextTo(r0, road, ROAD_POS13A.cave[0]), '茨の 前に 立てる');
  // 地下3階: 部屋に 入ると かならず 場面の マスを ふむ / 洞窟: 山の 前の 場面の マスを ふまないと ボスへ 行けない
  const R3 = STORE_POS13A[2].room;
  const inner = { [C13A_MAP.store3]: (x, y) => x > R3.x0 && x < R3.x1 && y > R3.y0 && y < STORE_POS13A[2].scene.y, [C13A_MAP.cave]: (x, y) => y < CAVE_POS13A.scene.y };
  for (const [id, P, goal] of [[C13A_MAP.store3, STORE_POS13A[2], STORE_POS13A[2].snack], [C13A_MAP.cave, CAVE_POS13A, { x: CAVE_POS13A.boss.x, y: 6 }]]) {
    const m = MAPS[id];
    const S = P.scene;
    const ok = (x, y) => !isBlocked(m, x, y, () => false) && !(x >= S.x && x < S.x + S.w && y >= S.y && y < S.y + S.h);
    const seen = new Set([P.arrive.y * m.w + P.arrive.x]);
    const q = [P.arrive];
    while (q.length) { const p = q.pop(); for (const [dx, dy] of D4) { const x = p.x + dx, y = p.y + dy, k = y * m.w + x; if (!seen.has(k) && ok(x, y)) { seen.add(k); q.push({ x, y }); } } }
    assert.ok(![...seen].some((k) => inner[id](k % m.w, Math.floor(k / m.w))), `${id}: 場面の マスを ふまないと 奥へ 行けない`);
    assert.ok(!seen.has(goal.y * m.w + goal.x), `${id}: 奥`);
  }
  // 村の 畑（お仕事いらい 56 の あと 実る）
  const v = MAPS[C13A_MAP.village];
  const f0 = VILLAGE_POS13A.fields[0];
  assert.equal(effectiveTile(v, f0.x0, f0.y0, () => false), T.C13A_FIELD_DRY);
  assert.equal(effectiveTile(v, f0.x0, f0.y0, hasOf([WQ15.wfieldDone])), T.C13A_FIELD_RIPE);
  // 魔物: 入口の まわりは 出ない
  assert.ok(road.zoneAt(ROAD_POS13A.arrive.x, ROAD_POS13A.arrive.y).startsWith('safe'));
  for (const [n, id] of C13A_STORE_MAPS.entries()) assert.ok(MAPS[id].zoneAt(STORE_POS13A[n].arrive.x, STORE_POS13A[n].arrive.y).startsWith('safe'), id);
  assert.ok(MAPS[C13A_MAP.cave].zoneAt(CAVE_POS13A.arrive.x, CAVE_POS13A.arrive.y).startsWith('safe'));
  for (const id of [C13A_MAP.town, C13A_MAP.village]) assert.ok(MAPS[id].zoneAt(5, 5).startsWith('safe'), `${id} に 魔物は 出ない`);
  assert.ok(canStand(MAPS[C13A_CAPITAL], CAPITAL_BACK13A.x + 0.5, CAPITAL_BACK13A.y + 0.5, () => true));
});

// ───── 6 ─────
test('人と 物の 絵が ある', () => {
  // 職業クエスト 2.0 の 物（ランプ・トロッコ・道を ふさぐ 魔物 など。jq_）は 'mon:' の 絵で よい（下で 絵が あるかを 見る）
  const sprites = new Set();
  for (const id of [...C13A_MAP_IDS, C13A_CAPITAL]) for (const n of MAPS[id].npcs) if (!n.id.startsWith('jq_')) sprites.add(n.sprite);
  for (const s of ['c13a_king', 'c13a_grincho', 'girl', 'boy', 'palace_guard', 'oldman', 'woman', 'mayor']) sprites.add(s);
  const generic = new Set(['onsen_granny', 'mayor', 'farmer', 'boy', 'woman', 'girl', 'palace_guard', 'merchant', 'maid', 'sailor', 'guard', 'oldman', 'sage', 'carpenter',
    'miner', 'smith', 'cook', 'priestess', 'peddler']);
  for (const s of sprites) assert.ok(generic.has(s) || C9A_SPECIALS.includes(s) || C9A_NPC_LOOKS[s], `絵: ${s}`);
  for (const id of Object.keys(MAPS)) for (const n of MAPS[id].npcs) if (n.id.startsWith('jq_') && n.sprite.startsWith('mon:')) assert.ok(MONSTER_ART_JQ(n.sprite.slice(4)), `絵: ${n.sprite}`);
});

// ───── 遊ぶ 手 ─────
async function toTown(bot, o) {
  await place(bot, C13A_MAP.road, ROAD_POS13A.townBack.x - 3, ROAD_POS13A.townBack.y, 'right', o);
  await walkTo(bot, ROAD_POS13A.town[0].x, ROAD_POS13A.town[0].y, o);
  assert.equal(bot.s.map, C13A_MAP.town, '町へ');
}
async function toKing(bot, o) {
  const K = TOWN_POS13A.kingScene;
  await place(bot, C13A_MAP.town, K.x + 2, K.y + 3, 'up', o);
  await stepOn(bot, K.x + 2, K.y + 1, o);
}
async function toStore3(bot, o) {
  await place(bot, C13A_MAP.town, TOWN_POS13A.storeDoor[0].x, TOWN_POS13A.storeDoor[0].y + 2, 'up', o);
  await walkTo(bot, TOWN_POS13A.storeDown[0].x, TOWN_POS13A.storeDown[0].y, o);
  assert.equal(bot.s.map, C13A_MAP.store1, '地下1階へ');
  for (const n of [1, 2]) {
    const P = STORE_POS13A[n - 1];
    await walkTo(bot, P.down[0].x, P.down[0].y, o);
    assert.equal(bot.s.map, C13A_STORE_MAPS[n], `地下${n + 1}階へ`);
  }
  const S = STORE_POS13A[2].scene;
  await walkTo(bot, S.x + 6, S.y + 1, o);
}
async function toCave(bot, o) {
  await place(bot, C13A_MAP.road, ROAD_POS13A.caveBack.x, ROAD_POS13A.caveBack.y + 2, 'up', o);
  await walkTo(bot, ROAD_POS13A.cave[0].x, ROAD_POS13A.cave[0].y, o);
  assert.equal(bot.s.map, C13A_MAP.cave, '洞窟の 中へ');
  await walkTo(bot, CAVE_POS13A.scene.x + 4, CAVE_POS13A.scene.y + 1, o);
}

// ───── 7 ─────
test('通し（ひとり）: 町（題の 画面）→ 料理比べ → 王 → 大食料庫 1〜3階（中ボス）→ 森の 洞窟（ボス）→ 広場で わけあう（約束のしるし）', async () => {
  const world = fixedWorld(12401);
  const { bot, c } = await act0Player(world, 'ソラ');
  const fought = [];
  const o = { fought };
  assert.equal(c.objective, kingdomsObjective(() => false));
  await toTown(bot, o);
  assert.ok(c.flags[C13A.start] && said(bot, '第1幕　食べ物の国') && said(bot, 'おなか、すいたよう'), '場面 0・題の 画面');
  assert.equal(c.objective, C13A_OBJ.start);
  // 王に 話しても まだ 話は 先
  await talkTo(bot, C13A_MAP.town, 'c13a_king', 0, o);
  assert.ok(!c.flags[C13A.king] && said(bot, '料理比べは、もう、見たかの'));
  await talkTo(bot, C13A_MAP.town, 'c13a_host', 0, o);
  assert.ok(c.flags[C13A.festa] && said(bot, '優勝は'), '場面 1');
  assert.equal(c.objective, C13A_OBJ.festa);
  await toKing(bot, o);
  assert.ok(c.flags[C13A.king] && said(bot, 'ぬすまれた'), '場面 2');
  assert.equal(c.objective, C13A_OBJ.king);
  await toStore3(bot, o);
  assert.ok(c.flags[C13A_MARK.inside], 'はじめて 入った');
  assert.ok(fought.includes(C13A_BATTLE.snack) && c.flags[C13A.snack] && said(bot, 'つまみ食い3兄弟'), '場面 3');
  assert.equal(c.objective, C13A_OBJ.snack);
  // たる・パンの 山を しらべる
  await touch(bot, { x: 7, y: 5 }, 0, o);
  assert.ok(said(bot, 'かじった、あとが'));
  await toCave(bot, o);
  assert.ok(fought.includes(C13A_BATTLE.grincho) && c.flags[C13A.grincho] && said(bot, 'ひとりぼっち'), '場面 4');
  assert.ok(c.flags[C13A.act1] && said(bot, '南の、大門を、開けよ') && said(bot, '分けるほど'), '場面 5');
  assert.equal(bot.s.map, C13A_MAP.town, '広場');
  assert.equal(c.objective, C13_WAIT_OBJ, '開いた 国を ぜんぶ クリア');
  assert.ok(c.keyItems.includes(C13A_PROMISE_ITEM), '約束のしるし（実り）');
  // しおり: 第4部 第2章 第1幕（クリア）
  const st = storyPlace(c);
  assert.ok(st.cleared && st.label === '第4部 第2章 第1幕' && st.title === '四つの王国' && st.actTitle === '食べ物の国', `しおり ${st.label}`);
  // クリアの あと: 南の 大門・村の 人と ボスが 広場に・ルーラ
  const has = bot.world.hasFlagFn(bot.s);
  const town = MAPS[C13A_MAP.town];
  assert.ok(condOk(town.npcById.c13a_grincho_town.show, has) && condOk(town.npcById.c13a_vguest1.show, has) && !condOk(town.npcById.c13a_south_guard.show, has));
  assert.ok(!condOk(MAPS[C13A_MAP.cave].npcById.c13a_grincho.show, has), '洞窟の ボスは いない');
  assert.ok(!condOk(MAPS[C13A_MAP.village].npcById.c13a_vfolk1.show, has), '村の 子は まつりへ');
  assert.ok(ruraPlaceIds(c.visited, c.flags).includes(C13A_MAP.town), 'ルーラに ハーベスタ');
  assert.ok(ruraCastOk(C13A_MAP.town, TOWN_POS13A.arrive.x + 1, TOWN_POS13A.arrive.y, c.flags));
  await walkTo(bot, TOWN_POS13A.south[0].x, TOWN_POS13A.south[0].y, o);
  assert.equal(bot.s.map, C13A_MAP.road, '南の 大門から 外へ');
  await talkTo(bot, C13A_MAP.town, 'c13a_king', 0, o);
  assert.ok(said(bot, '分けるほど、増える'));
  await talkTo(bot, C13A_MAP.town, 'c13a_grincho_town', 0, o);
  assert.ok(said(bot, '来年も'));
  assert.ok(FIXED_ENCOUNTERS[C13A_BATTLE.snack] && FIXED_ENCOUNTERS[C13A_BATTLE.grincho]);
});

// ───── 8 ─────
test('負けて やり直し: 中ボスと ボスは もう一度 いどめる（2回めは 話が 短い）', async () => {
  const world = fixedWorld(12402);
  const { bot, c } = await act0Player(world, 'ソラ', C13A.king);
  c.flags[C13A_MARK.inside] = true;
  const fought = [];
  let lose = 1;
  const o = { fought, lose: (id) => (id === C13A_BATTLE.grincho && lose ? (lose--, true) : false) };
  await place(bot, C13A_MAP.store3, STORE_POS13A[2].arrive.x, STORE_POS13A[2].arrive.y, 'down', o);
  await walkTo(bot, STORE_POS13A[2].scene.x + 6, STORE_POS13A[2].scene.y + 1, o);
  assert.ok(c.flags[C13A.snack]);
  await toCave(bot, o);
  let m0;
  if (BOSS_HINTS[C13A_BATTLE.grincho]) {
    assert.equal(fought.filter((id) => id === C13A_BATTLE.grincho).length, 1, 'はじめは 負けた');
    assert.ok(!c.flags[C13A.grincho]);
    await walkTo(bot, CAVE_POS13A.scene.x + 4, CAVE_POS13A.scene.y + 1, o);
    m0 = bot.msgs.findIndex((m) => m.t === 'script' && JSON.stringify(m.steps).includes('もう一度いどむ'));
    assert.ok(m0 > 0, 'ノクトの ヒントと もう一度いどむ');
  } else {
    // B班が 入る 前（1だんめ）: 自分で 山の 前へ もどって もう一度
    assert.ok(!c.flags[C13A.grincho], 'はじめは 負けた');
    m0 = bot.msgs.length;
    await place(bot, C13A_MAP.cave, CAVE_POS13A.scene.x + 4, CAVE_POS13A.scene.y + 3, 'up', o);
    await stepOn(bot, CAVE_POS13A.scene.x + 4, CAVE_POS13A.scene.y + 1, o);
  }
  assert.ok(c.flags[C13A.grincho] && c.flags[C13A.act1], '2回めで 勝った');
  assert.ok(!said(bot, 'その、てっぺんに', m0), '2回めは 短い');
  // 洞窟から 外へ もどる
  await place(bot, C13A_MAP.cave, CAVE_POS13A.arrive.x, CAVE_POS13A.arrive.y - 1, 'down', o);
  await walkTo(bot, CAVE_POS13A.out[0].x, CAVE_POS13A.out[0].y, o);
  assert.equal(bot.s.map, C13A_MAP.road);
});

// ───── 9 ─────
test('料理比べ: 家族の 五つ星シェフが パーティーに いると せりふが かわる（勝つのは 同じ）・家族 2人で 題の 画面を 見る', async () => {
  const world = fixedWorld(12403);
  const A = await act0Player(world, 'ソラ', C13A.start);
  A.c.job = 'five_star_chef';
  A.c.jobs.five_star_chef = { lv: 1, b: 0 };
  await talkTo(A.bot, C13A_MAP.town, 'c13a_host', 0, {});
  assert.ok(A.c.flags[C13A.festa] && said(A.bot, '五つ星の、料理人') && said(A.bot, '五つ星の、腕前'), '五つ星シェフの せりふ');
  // 家族 2人（B は 見る）
  const P = await act0Player(world, 'ミナ');
  const Q2 = await act0Player(world, 'ハナ', C13A_ACT0, 'mage');
  P.bot.send({ t: 'party', action: 'invite', sid: Q2.bot.s.id });
  await tickN(world, 2);
  Q2.bot.send({ t: 'party', action: 'accept', from: P.bot.s.id });
  await tickN(world, 2);
  await play(P.bot, { bots: [Q2.bot] });
  await place(Q2.bot, C13A_MAP.town, TOWN_POS13A.arrive.x + 5, TOWN_POS13A.arrive.y, 'left', { bots: [P.bot] });
  await toTown(P.bot, { bots: [Q2.bot] });
  await play(P.bot, { bots: [Q2.bot] });
  assert.ok(P.c.flags[C13A.start]);
  assert.ok(Q2.bot.msgs.some((m) => m.t === 'script' && m.spectator && JSON.stringify(m.steps).includes('食べ物の国')), 'B も 題の 画面を 見る');
});

// ───── 10 ─────
test('お仕事いらい 56〜58: 気象予報士・会社員・魔法使い（酒場の 仲間でも）の 流れ・その 流れの 人が いると 解決・ごほうびは 1回', async () => {
  assert.equal(WORK15_QUESTS.length, 3);
  for (const q of WORK15_QUESTS) assert.ok(FAMILY_QUESTS.includes(q), q.id);
  assert.deepEqual(WORK15_QUESTS.map((q) => q.roots[0]), ['kishou', 'salaryman', 'mage']);
  for (const q of WORK15_QUESTS) {
    assert.ok(!q.reward.item && q.reward.gold > 0 && q.reward.medals > 0, '装備は ない');
    for (const [id] of q.reward.goods) assert.ok(ITEMS[id], id);
  }
  for (const id of WORK15_NPC_IDS) assert.ok([C13A_MAP.town, C13A_MAP.village].some((m) => MAPS[m].npcById[id]), id);
  const plays = {
    wfield: { job: 'kishou', host: [C13A_MAP.village, 'fq_wfield_host'], ans: [1, 0, 1], upto: C13A.start },
    tally: { job: 'salaryman', host: [C13A_MAP.town, 'fq_tally_host'], ans: [1, 1, 1], upto: C13A.king },
    oven: { job: 'mage', host: [C13A_MAP.town, 'fq_oven_host'], ans: [1, 0, 1], upto: C13A.start },
  };
  for (const q of WORK15_QUESTS) {
    const P = plays[q.id];
    const world = fixedWorld(12440);
    assert.ok(!condOk(MAPS[P.host[0]].npcById[P.host[1]].show, hasOf(UPTO(C13A_ACT0))), `${q.id}: まだ いない`);
    const X = await act0Player(world, 'ミナ', P.upto, 'priest');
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
  }
});
