// 第4部 第2章 第2幕「明かりの国」（第125回 A班: 世界と 物語）※ ネタバレ注意（物語の 中みを ためす）
// c12_act4 → 水の 都の 北の 門 → 北の 暗い 道 → ランプール（題の 画面。c13b_start）→ 城の 女王（c13b_queen）→ よいやみ村（c13b_village）
//   →（より道: 東の 崖の 朝日のかけら）→ 伯爵の 城 1〜4階（燭台・中ボス c13b_franken）→ 塔の 上（ボス c13b_dracul）→ 夜を わけあう（c13_act2）
// 戦いの 中みは B班。ここでは 決まった 戦いを テストの 中で すぐ 勝たせる（本当に 戦う 通しは test/c13b.test.js）
import { test } from 'node:test';
import { MONSTER_ART as MONSTER_ART_ALL } from '../public/js/client/render/monsters.js';
import { MONSTERS as MONSTERS_ALL } from '../public/js/shared/data/monsters.js';
const MONSTER_ART_JQ = (sp) => MONSTER_ART_ALL[sp] || MONSTER_ART_ALL[MONSTERS_ALL[sp]?.art];
import assert from 'node:assert/strict';
import { MAPS, isBlocked, effectiveTile, condOk, canStand } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import {
  PART4_C13B_OPEN, C13B, C13B_LINE, C13B_ACT0, C13B_BATTLE, C13B_TABLE, C13B_TRACKS, C13B_TRACK_IDS, C13B_BOSS_ART, C13B_LV, C13B_DAWN_ITEM,
} from '../public/js/shared/maps/c13b-flags.js';
import { C13A } from '../public/js/shared/maps/c13a-flags.js';
import { C13_KINGDOMS } from '../public/js/shared/maps/c13-flags.js';
import {
  C13B_MAP, C13B_MAP_IDS, C13B_CASTLE_MAPS, C13B_MARK, C13B_CANDLES, C13B_CHEST_IDS, C13B_CAPITAL, C13B_PROMISE_ITEM, C13B_BOSS, C13B_GATEKEEPER,
} from '../public/js/shared/maps/c13b-names.js';
import { C13B_CHESTS, C13B_GATE_FLAG, C13B_DOOR_FLAG, C13B_DUSK } from '../public/js/shared/maps/c13b.js';
import {
  CAPITAL_NORTH13B, CAPITAL_BACK13B, FIELD_POS13B, TOWN_POS13B, VILLAGE_POS13B, CLIFF_POS13B, CASTLE_POS13B, TOWER_POS13B,
} from '../public/js/shared/maps/c13b-rows.js';
import { STORY_STEPS, SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { ch13Tables } from '../public/js/shared/data/story-c13.js';
import { kingdomsObjective, C13_WAIT_OBJ } from '../public/js/shared/data/c13-kingdoms.js';
import {
  C13B_OBJ, C13B_OBJ_ALL, CH13B_OBJECTIVE_TARGETS, CH13B_OBJECTIVE_TALK, CH13B_GO_TARGETS, c13bScripts, applyCh13b, objective13b, c13bTitleSteps, c13bSubQuests,
  C13B_DAWN_QUEST,
} from '../public/js/shared/data/story-c13b.js';
import { WORK16_QUESTS } from '../public/js/shared/data/sidequests-work16.js';
import { WQ16, WQ16_OPEN, WORK16_NPC_IDS } from '../public/js/shared/maps/work-quests16.js';
import { FAMILY_QUESTS } from '../public/js/shared/data/sidequests-family.js';
import { BOSS_RETRY, BOSS_HINT_WHO, BOSS_HINTS } from '../public/js/shared/data/boss-hints.js';
import { subQuests, questMarks } from '../public/js/shared/data/quest-targets.js';
import { retrySpot } from '../public/js/shared/world/boss-hints.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { MEDAL_SPOT_BY_ID } from '../public/js/shared/maps/casino.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { ruraPlaceIds, ruraCastOk } from '../public/js/shared/data/rura-places.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { C9A_SPECIALS, C9A_NPC_LOOKS } from '../public/js/client/render/c9a-npc-art.js';
import { C13B_PAINTERS, C13B_PROPS } from '../public/js/client/render/tiles-c13b.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { C13B_TRACKS as AUDIO_C13B } from '../public/js/client/audio-c13b.js';
import { C9B_TRACKS as AUDIO_C9B } from '../public/js/client/audio-c9b.js';
import { C13A_TRACKS as AUDIO_C13A } from '../public/js/client/audio-c13a.js';
import { isPart4Map, battleBgm } from '../public/js/client/audio-scene.js';
import { UPTO, flagsOf, said, addPlayer, play, place, stepOn, talkTo, walkTo, touch, fixedWorld } from './c9a-play.js';

// 第2幕 B班: かりの 戦い（data/c13b-stub.js）は B班が 本物を 入れた 時に 消した（本物の 戦いで 通る）
const ctx = (flags, extra = {}) => ({ c: { name: 'ソラ' }, name: 'ソラ', night: false, flag: (f) => !!flags[f], has: () => false, count: () => 0, partyChars: () => [], ...extra });
const hasOf = (list) => (f) => list.includes(f);
// 第1章 クリア ＋ 幕の 中の 線（すきな じゅんの 国なので STORY_STEPS には ない）
const UP13 = (f) => [...UPTO(C13B_ACT0), ...C13B_LINE.slice(0, C13B_LINE.indexOf(f) + 1)];
// 開いた 形の 国の 表（ためす 時）
// 第126回 A班: 国の 表に 風の国が 入った ので、食べ物の国・明かりの国 だけの 開いた 形で ためす（風の国は test/c13c-a.test.js）
const OPEN_LIST = C13_KINGDOMS.filter((k) => ['c13a', 'c13b'].includes(k.key)).map((k) => ({ ...k, open: true }));
const FILES = ['public/js/shared/maps/c13b-flags.js', 'public/js/shared/maps/c13b-names.js', 'public/js/shared/maps/c13b-rows.js', 'public/js/shared/maps/c13b.js',
  'public/js/shared/data/story-c13b.js', 'public/js/client/render/c13b-npc-art.js', 'public/js/client/render/tiles-c13b.js', 'public/js/shared/data/items-c13b-key.js',
  'public/js/shared/data/sidequests-work16.js', 'public/js/shared/maps/work-quests16.js', 'public/js/shared/maps/c13-flags.js', 'public/js/shared/data/story-c13.js'];
let opened = false;
function openAct() {
  if (opened) return;
  opened = true;
  applyCh13b(SCRIPTS, STORY_SCRIPTS, { title: c13bTitleSteps, open: true, act2Obj: (has) => kingdomsObjective(has, OPEN_LIST) });
}
async function act0Player(world, name, upto = C13B_ACT0, job, extra = []) {
  openAct();
  const P = await addPlayer(world, name, C13B_ACT0, [...(upto === C13B_ACT0 ? [] : UP13(upto).filter((f) => !STORY_STEPS.includes(f))), ...extra], job);
  P.c.objective = objective13b((f) => !!P.c.flags[f]);
  return P;
}
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const npcBlock = (m, x, y, has) => m.npcs.some((n) => n.solid && condOk(n.show, has) && (n.big ? Math.abs(x + 0.5 - n.x) < 1.5 && y <= Math.floor(n.y) && y >= Math.floor(n.y) - 1 : Math.floor(n.x) === x && Math.floor(n.y) === y));
function reach(m, starts, has) {
  const ok = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && !isBlocked(m, x, y, has) && !npcBlock(m, x, y, has) && !m.chestAt.has(y * m.w + x);
  const seen = new Set(starts.map((s) => s.y * m.w + s.x));
  const q = starts.map((s) => [s.x, s.y]);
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
test('名前の 約束: 幕の 線（STORY_STEPS に 入れない）・マップ 9まい・宝箱は お金・素材・メダル だけ・だいじな 物・やり直しの 行き先（ノクト）・タイル・字の きまり', () => {
  assert.equal(PART4_C13B_OPEN, true, '幕は 開いた（第125回 A班 2だんめ）');
  assert.deepEqual(C13B_LINE, ['c13b_start', 'c13b_queen', 'c13b_village', 'c13b_franken', 'c13b_dracul', 'c13_act2']);
  for (const f of [...C13B_LINE, ...Object.values(C13B_MARK)]) assert.ok(!STORY_STEPS.includes(f), `${f} は 線に 入れない（すきな じゅんの 国）`);
  assert.equal(STORY_STEPS.at(-1), 'c12_act4', '線の さいごは 第1章 クリアの まま');
  assert.equal(C13B_ACT0, 'c12_act4');
  assert.deepEqual(C13B_BATTLE, { franken: 'c13b_franken', dracul: 'c13b_dracul' }, 'B班と 合わせた id');
  assert.deepEqual(C13B_TABLE, { road: 't13b_road', village: 't13b_village', castle: 't13b_castle' });
  assert.deepEqual(C13B_BOSS_ART, { franken: 'c13b_franken', dracul: 'c13b_dracul' });
  assert.equal(C13B_DAWN_ITEM, 'c13b_dawn', 'B班の ボスが 見る 品');
  assert.ok(C13B_LV.franken === 140 && C13B_LV.dracul === 141);
  // id が 前の 幕と かぶらない（フラグ・マップ・宝箱・お仕事いらい）
  for (const f of [...C13B_LINE, ...Object.values(C13B_MARK), ...Object.values(WQ16)]) assert.ok(!f.startsWith('c13a_') && !Object.values(C13A).includes(f), f);
  assert.equal(C13B_MAP_IDS.length, 9);
  for (const id of C13B_MAP_IDS) assert.ok(MAPS[id]?.noExplore, `${id}: ある・行った 所は 取らない（セーブを 小さく）`);
  for (const [k, id] of C13B_CASTLE_MAPS.entries()) assert.ok(MAPS[id].kind === 'dungeon' && id === `c13b_castle_${k + 1}` && MAPS[id].bgm === C13B_TRACKS.castle, id);
  assert.equal(MAPS[C13B_MAP.field].kind, 'field');
  // 曲（F班の id。城と 塔の 上は 深さの しくみ … c13b_castle_1〜4・c13b_castle_top）
  for (const id of C13B_TRACK_IDS) assert.ok(AUDIO_C13B[id] || AUDIO_C13A[id] || AUDIO_C9B[id], `曲が ある: ${id}`);
  assert.deepEqual([C13B_TRACKS.road, C13B_TRACKS.town, C13B_TRACKS.castle, C13B_TRACKS.franken, C13B_TRACKS.dracul, C13B_TRACKS.stars, C13B_TRACKS.village],
    ['c13_dusk', 'c13_lamp', 'c13_castle', 'c13_franken', 'c13_dracul', 'c13_stars', 'c9b_village']);
  assert.ok(C13B_MAP.tower === 'c13b_castle_top' && MAPS[C13B_MAP.tower].kind === 'dungeon' && MAPS[C13B_MAP.tower].bgm === C13B_TRACKS.castle);
  for (const id of C13B_MAP_IDS) assert.ok(isPart4Map(id, MAPS[id]) && battleBgm({ snapBgm: 'battle', mapId: id, has: () => true }) === 'battle4', id);
  assert.ok(MAPS[C13B_MAP.field].dusk?.color && !MAPS[C13B_MAP.field].dusk.flag, '北の 暗い 道は ずっと 夕方〜夜の 色');
  assert.ok(!MAPS[C13B_MAP.town].dusk, 'ランプールの かべの 中は 明るい');
  assert.equal(MAPS[C13B_MAP.village].dusk, C13B_DUSK.village);
  assert.ok(C13B_DUSK.village.until === C13B.act2 && C13B_DUSK.village.then, 'よいやみ村は 場面 6 で 明るく なる');
  // 宝箱（物語の 宝箱に 装備・たねは 入れない）
  const chests = C13B_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => ({ ...c, map: id })));
  assert.deepEqual(chests.map((c) => c.id).sort(), [...C13B_CHEST_IDS].sort());
  assert.deepEqual(Object.keys(C13B_CHESTS).sort(), [...C13B_CHEST_IDS].sort());
  let medals = 0;
  for (const c of chests) {
    if (c.gold) { assert.ok(c.gold >= 5000 && !c.item, c.id); continue; }
    const it = ITEMS[c.item];
    assert.ok(it, `${c.id}: ${c.item}`);
    assert.ok(!['weapon', 'armor', 'shield', 'head', 'acc'].includes(it.type), `${c.id}: 装備は 入れない`);
    if (c.item === 'small_medal') {
      medals++;
      assert.ok(MEDAL_SPOT_BY_ID[c.medal]?.how === 'chest' && MEDAL_SPOT_BY_ID[c.medal].map === c.map && c.map === C13B_MAP.tower, `${c.id}: メダルの 場所`);
    } else assert.ok(/_shard$|star_sand/.test(c.item), `${c.id}: 素材（${c.item}）`);
  }
  assert.equal(medals, 1);
  // だいじな 物
  assert.equal(ITEMS[C13B_PROMISE_ITEM].type, 'key');
  assert.equal(ITEMS[C13B_PROMISE_ITEM].name, '約束のしるし（明かり）');
  assert.equal(ITEMS[C13B_DAWN_ITEM].type, 'key');
  assert.equal(ITEMS[C13B_DAWN_ITEM].name, '朝日のかけら');
  // やり直しの 行き先（言う 人は ノクト）
  assert.equal(BOSS_RETRY[C13B_BATTLE.franken], 'c13b_franken_event');
  assert.equal(BOSS_RETRY[C13B_BATTLE.dracul], 'c13b_dracul_event');
  for (const id of Object.values(C13B_BATTLE)) assert.equal(BOSS_HINT_WHO[id], 'ノクト');
  const has = hasOf(UP13(C13B.franken));
  for (const [id, map] of [[C13B_BATTLE.franken, C13B_MAP.castle2], [C13B_BATTLE.dracul, C13B_MAP.tower]]) {
    const sp = retrySpot(id, map, has);
    assert.ok(sp && canStand(MAPS[map], sp.x, sp.y, has), `${id} の やり直しの 場所`);
  }
  // タイルの 絵（たてた ものも）
  for (const [k, v] of Object.entries(T)) if (k.startsWith('C13B_')) assert.ok(C13B_PAINTERS[v] && TILE_INFO[v] && v >= 891 && v <= 920, `タイルの 絵: ${k}`);
  for (const id of Object.keys(C13B_PROPS)) assert.ok(TILE_INFO[id]?.solid, `たてた もの ${id} は かべ`);
  // 字の きまり（4項目 0件）
  for (const f of FILES) assert.ok(gameFiles().some((g) => g.endsWith(f)), `kanji-check が 見る: ${f}`);
  for (const f of FILES) {
    const r = checkFile(new URL(`../${f}`, import.meta.url).pathname);
    assert.deepEqual(r, [], `${f}: ${JSON.stringify(r.slice(0, 3))}`);
  }
});

// 台本を ぜんぶ 集める（いろいろな すすみぐあいで。しるし・朝日のかけら・食べ物の国 クリア あり／なし）
function allText() {
  openAct();
  const S = c13bScripts(c13bTitleSteps, true);
  const out = [];
  const states = [UP13(C13B_ACT0), ...C13B_LINE.map((f) => UP13(f)), [...UP13(C13B.village), C13B_MARK.inside, ...C13B_CANDLES, C13B_MARK.dawn],
    [...UP13(C13B.dracul), C13A.act1]];
  for (const fl of states) for (const h of [false, true]) for (const fn of Object.values(S)) out.push(fn(ctx(flagsOf(...fl), { has: () => h })));
  for (const fl of [[], Object.values(WQ16_OPEN), [...Object.values(WQ16_OPEN), ...Object.values(WQ16)]]) {
    for (const [id, fn] of Object.entries(SCRIPTS)) if (/^fq_(ylamp|ykids|kagee)_/.test(id)) out.push(fn(ctx(flagsOf(...fl), { partyChars: () => [{ name: 'ハナ', job: 'idol' }] })));
  }
  return out;
}

// ───── 2 ─────
test('台本の きまり: カイ・第1部と 第2部の ひみつを 書かない・もとの 作品と 人物の 名前を 使わない・せりふは 短く・12-1 の 中み', () => {
  const out = allText();
  const text = JSON.stringify(out) + JSON.stringify(WORK16_QUESTS) + C13B_BOSS + C13B_GATEKEEPER + JSON.stringify(c13bSubQuests({}, () => true));
  for (const w of ['カイ', 'ソリトゥス', 'トキネ', 'ネフィ', 'カリム', 'ミナモ', 'リオン', '勇者', '紋章', '第1部', '第2部', '千年前', '正体', 'ひみつ', '秘密', '死ん',
    'ドラキュラ', 'フランケンシュタイン', 'フランケン', 'Dracula', 'Frankenstein', 'ヴァンパイア', 'バンパイア', '吸血', 'ブラム', 'ストーカー', 'シェリー',
    'トランシルバニア', 'ルーマニア', 'ドラクエ', 'ドラゴンクエスト', 'ポケモン', 'ロケット団', '日本']) {
    assert.ok(!text.includes(w), `台本に「${w}」を 書かない`);
  }
  const says = [];
  const walk = (v) => { if (!Array.isArray(v)) return; if (v[0] === 'say') says.push(v); else v.forEach(walk); };
  walk(out);
  assert.ok(says.length > 200, `せりふ ${says.length}`);
  for (const s of says) {
    const ls = String(s[2]).split('\n');
    assert.ok(ls.length <= 2, `2行 まで: ${s[2]}`);
    for (const l of ls) assert.ok([...l].length <= 32, `長い 行: ${l}`);
  }
  // 12-1 の 中み（題・かべの 中の 光・外の 村・女王・伯爵・よいやみ村・朝日のかけら・燭台・中ボス・ボス・星見の 時間・約束）
  const all = JSON.stringify(out);
  for (const w of ['第2章　四つの王国', '第2幕　明かりの国', '灯りの都ランプール', 'かべの外に、出せない', 'ルミエラ', '夜の伯爵', 'よいやみ村', '朝日のかけら', '東の崖',
    '燭台に、火を、ともした', 'フランケボルト', 'ドラキュロン', 'まぶしい光は、目が、いたいのだ', '星見の時間', '光と夜を、分け合う', C13B_PROMISE_ITEM, C13B_DAWN_ITEM]) {
    assert.ok(all.includes(w), `台本に「${w}」`);
  }
  // 題の 画面は 都に 着いた 場面
  const s0 = JSON.stringify(c13bScripts(c13bTitleSteps, true).c13b_start_event(ctx(flagsOf(...UP13(C13B_ACT0)))));
  assert.ok(s0.includes('第2章　四つの王国') && s0.includes('第2幕　明かりの国') && s0.includes(`"${C13B.start}"`));
  // しるしの 数（水の国・食べ物の国〈クリアして いれば〉・明かりの国）
  const share = (fl) => JSON.stringify(c13bScripts(c13bTitleSteps, true).c13b_share_event(ctx(flagsOf(...fl))));
  assert.ok(share(UP13(C13B.dracul)).includes('二つめ') && share([...UP13(C13B.dracul), C13A.act1]).includes('三つめ'));
  // しるしを もう 持って いれば 2つめは わたさない（とちゅうで 切れた 時）
  const S1 = c13bScripts(c13bTitleSteps, true).c13b_share_event(ctx(flagsOf(...UP13(C13B.dracul)), { has: (id) => id === C13B_PROMISE_ITEM }));
  assert.ok(!JSON.stringify(S1).includes(`["item","${C13B_PROMISE_ITEM}"`) && JSON.stringify(S1).includes(`"${C13B.act2}"`));
  // 朝日のかけらの うわさは 場面 3（行かなくても 先へ 進める）
  const s3 = JSON.stringify(c13bScripts(c13bTitleSteps, true).c13b_village_event(ctx(flagsOf(...UP13(C13B.queen)))));
  assert.ok(s3.includes('朝日のかけら') && s3.includes('行かなくても') && s3.includes(`"${C13B.village}"`));
});

// ───── 3 ─────
test('閉じた 幕（PART4_C13B_OPEN）: 第1章 クリアの あとも 何も かわらない・足した 物は フラグで だけ 出る', () => {
  const a = flagsOf(...UPTO(C13B_ACT0));
  const closed = c13bScripts(c13bTitleSteps, false);
  assert.deepEqual(closed.c13b_start_event(ctx(a)), [], '都に 着いても 始まらない');
  assert.ok(!JSON.stringify(closed.c13b_queen(ctx({ ...a, [C13B.start]: true }))).includes(C13B.queen));
  assert.deepEqual(closed.c13b_village_event(ctx({ ...a, [C13B.queen]: true })), []);
  if (!PART4_C13B_OPEN) {
    assert.equal(C13B_GATE_FLAG, C13B.start, '水の 都の 北の 門は、閉じて いる 間は だれも 通れない');
    assert.ok(!C13_KINGDOMS.find((k) => k.key === 'c13b').open);
    // 目標の「残り：」に 明かりの国は 出ない
    assert.ok(!kingdomsObjective(() => false).includes('明かりの国'));
    assert.ok(!Object.keys(ch13Tables().targets).some((t) => t.includes('明かりの国')));
    assert.ok(!ch13Tables().progress.some(([, t]) => C13B_OBJ_ALL.includes(t)), '幕の 中の 文も 出ない');
  }
  // 水の 都の 北の 門（開く フラグの あとだけ）
  const cap = MAPS[C13B_CAPITAL];
  for (const p of CAPITAL_NORTH13B) {
    assert.equal(effectiveTile(cap, p.x, p.y, (f) => !!a[f] && f !== C13B_GATE_FLAG), T.WALL_STONE, `${p.x},${p.y} は ふだん かべ`);
    assert.equal(effectiveTile(cap, p.x, p.y, (f) => !!a[f] || f === C13B_GATE_FLAG), T.STONE_PATH, `${p.x},${p.y} は 門に`);
    const w = cap.warpAt.get(p.y * cap.w + p.x);
    assert.ok(w && !condOk(w.show, () => false) && w.to.map === C13B_MAP.field);
  }
  assert.ok(!condOk(cap.npcById.c13b_north_guard.show, (f) => f !== C13B_GATE_FLAG), '番兵も 開いた あとだけ');
  // 都の 場面 0 の マスは 第1章 クリアから
  const town = MAPS[C13B_MAP.town];
  const tr = town.triggers.find((t) => t.script === 'c13b_start_event');
  assert.ok(tr && !condOk(tr.show, hasOf(UPTO('c12d_share'))) && condOk(tr.show, (f) => !!a[f]));
});

// ───── 4 ─────
test('目標: 「四つの王国をめぐろう（残り：…）」に 明かりの国（開いた 国だけ）・すすみぐあいから なおせる・行き先と ひとこと', () => {
  const BOTH = '四つの王国をめぐろう（残り：食べ物の国・明かりの国）';
  const LIGHT = '四つの王国をめぐろう（残り：明かりの国）';
  assert.deepEqual(C13_KINGDOMS.slice(0, 2).map((k) => [k.n, k.key, k.name, k.start, k.clear]), [[1, 'c13a', '食べ物の国', 'c13a_start', 'c13_act1'], [2, 'c13b', '明かりの国', 'c13b_start', 'c13_act2']]);
  assert.equal(kingdomsObjective(() => false, OPEN_LIST), BOTH);
  assert.equal(kingdomsObjective(hasOf([C13A.act1]), OPEN_LIST), LIGHT);
  assert.equal(kingdomsObjective(hasOf([C13B.act2]), OPEN_LIST), '四つの王国をめぐろう（残り：食べ物の国）');
  assert.equal(kingdomsObjective(hasOf([C13A.act1, C13B.act2]), OPEN_LIST), C13_WAIT_OBJ);
  // すすみぐあいから（第2章の 表。国の 中の 文は クリアまで。食べ物の国と まざっても よい）
  const T13 = ch13Tables(OPEN_LIST);
  const prog = (flags) => { const c = { flags: flagsOf(...flags) }; for (let i = T13.progress.length - 1; i >= 0; i--) { const [k, t] = T13.progress[i]; if (typeof k === 'function' ? k(c) : c.flags[k]) return t; } return null; };
  assert.equal(prog(UPTO(C13B_ACT0)), BOTH);
  for (const f of C13B_LINE.slice(0, -1)) assert.equal(prog(UP13(f)), objective13b(hasOf(UP13(f))), f);
  assert.equal(prog(UP13(C13B.act2)), '四つの王国をめぐろう（残り：食べ物の国）');
  assert.equal(prog([...UP13(C13B.act2), C13A.act1]), C13_WAIT_OBJ);
  assert.equal(objective13b(hasOf(UP13(C13B.village))), C13B_OBJ.village);
  // 行き先・ひとこと
  for (const t of [...C13B_OBJ_ALL, BOTH, LIGHT]) {
    const specs = T13.targets[t];
    assert.ok(specs?.length, `行き先: ${t}`);
    for (const p of specs) {
      if (p.npc) { assert.ok(Object.values(MAPS).some((m) => m.npcById?.[p.npc]), p.npc); continue; }
      const m = MAPS[p.map];
      assert.ok(m && (!isBlocked(m, p.x, p.y, () => true) || m.warpAt.has(p.y * m.w + p.x) || m.actionAt.has(p.y * m.w + p.x)), `${t} ${p.map} ${p.x},${p.y}`);
    }
    const talk = T13.talk[t];
    assert.ok(talk, `ひとこと: ${t}`);
    for (const k of ['self', 'bold', 'kind', 'kid']) assert.ok(talk[k] && [...talk[k]].length >= 9, `${t} ${k} は 9字 いじょう`);
  }
  assert.deepEqual(T13.targets[LIGHT], CH13B_GO_TARGETS);
  for (const t of C13B_OBJ_ALL) assert.ok(CH13B_OBJECTIVE_TARGETS[t] && CH13B_OBJECTIVE_TALK[t], t);
  for (const t of [BOTH, LIGHT, ...C13B_OBJ_ALL]) assert.ok(!/ {1}/.test(t), t);
});

// ───── 5 ─────
test('どの マップも とける・1マス はばの 曲がりかどが ない（門・とびらが 開く 前と あと）・場面の マスは よけて 通れない・燭台で とびらが 開く', () => {
  const Q = Object.values(WQ16_OPEN);
  const starts = (id) => ({
    [C13B_MAP.field]: [FIELD_POS13B.arrive],
    [C13B_MAP.town]: [TOWN_POS13B.arrive],
    [C13B_MAP.village]: [VILLAGE_POS13B.arrive],
    [C13B_MAP.cliff]: [CLIFF_POS13B.arrive],
    [C13B_MAP.tower]: [TOWER_POS13B.arrive],
    [C13B_CAPITAL]: [CAPITAL_BACK13B],
  }[id] || [CASTLE_POS13B[C13B_CASTLE_MAPS.indexOf(id)].arrive]);
  for (const [upto, extra] of [[C13B.start, []], [C13B.village, []], [C13B.village, C13B_CANDLES], [C13B.franken, C13B_CANDLES], [C13B.act2, [...C13B_CANDLES, C13B_MARK.dawn, WQ16.ylampDone]]]) {
    const has = hasOf([...UP13(upto), ...Q, ...extra, C13B_GATE_FLAG]);
    for (const id of [...C13B_MAP_IDS, C13B_CAPITAL]) {
      const m = MAPS[id];
      const r = reach(m, starts(id), has);
      corners(m, r.ok, `${id} ${upto}`);
      // とびらが 開いて いる 時は 階段・出口に 行ける（閉じて いる 時は 燭台の 前まで）
      const open = extra.length || id === C13B_MAP.castle2 ? true : !C13B_CASTLE_MAPS.includes(id);
      for (const w of m.warps.filter((q) => condOk(q.show, has))) {
        const isUp = CASTLE_POS13B[C13B_CASTLE_MAPS.indexOf(id)]?.up.some((u) => u.x === w.x && u.y === w.y);
        if (!open && isUp) continue;
        if (id === C13B_MAP.castle2 && isUp && !has(C13B.franken)) continue;
        if (id === C13B_MAP.field && w.to.map === C13B_MAP.castle1 && !has(C13B.village)) continue; // 森の 門の 奥（場面 3 の あと）
        assert.ok(seenAt(r, m, w), `${id} ${upto}: ${w.x},${w.y} → ${w.to.map}`);
      }
      for (const t of m.triggers.filter((q) => condOk(q.show, has))) assert.ok([...Array(t.w * t.h).keys()].some((i) => r.seen.has((t.y + Math.floor(i / t.w)) * m.w + t.x + (i % t.w))), `${id}: ${t.script}`);
      const talkable = (n) => D4.some(([dx, dy]) => {
        const x = Math.floor(n.x) + dx, y = Math.floor(n.y) + dy;
        return r.seen.has(y * m.w + x) || ([T.COUNTER, T.C13B_THRONE].includes(m.tiles[y * m.w + x]) && r.seen.has((y + dy) * m.w + x + dx));
      });
      for (const n of m.npcs.filter((q) => condOk(q.show, has))) assert.ok(talkable(n) || n.big, `${id} ${upto}: ${n.id} と 話せる`);
      // 燭台は 手前から しらべられる
      const P = CASTLE_POS13B[C13B_CASTLE_MAPS.indexOf(id)];
      if (P?.candle) assert.ok(nextTo(r, m, P.candle), `${id}: 燭台の となりに 立てる`);
    }
  }
  // 宝箱は どれも いつか 取れる（ぜんぶ 開いた あと）
  const hasAll = hasOf([...UP13(C13B.act2), ...C13B_CANDLES, C13B_GATE_FLAG]);
  for (const id of C13B_MAP_IDS) {
    const m = MAPS[id];
    const r = reach(m, [...starts(id), ...(CASTLE_POS13B[C13B_CASTLE_MAPS.indexOf(id)] ? [CASTLE_POS13B[C13B_CASTLE_MAPS.indexOf(id)].back] : [])], hasAll);
    for (const c of m.chests) assert.ok(nextTo(r, m, c), `${id}: ${c.id} は 取れる`);
  }
  // 燭台・中ボスの あとで とびらが 開く
  for (const [i, id] of C13B_CASTLE_MAPS.entries()) {
    const m = MAPS[id];
    const flag = C13B_DOOR_FLAG[i + 1];
    for (const d of CASTLE_POS13B[i].door) {
      assert.ok(isBlocked(m, d.x, d.y, hasOf(UP13(C13B.village))), `${id}: とびらは 閉じて いる`);
      assert.equal(effectiveTile(m, d.x, d.y, hasOf([...UP13(C13B.village), flag])), T.DOOR, `${id}: とびらが 開く`);
    }
    const c = CASTLE_POS13B[i].candle;
    if (c) {
      assert.equal(effectiveTile(m, c.x, c.y, () => false), T.C13B_CANDLE_OFF);
      assert.equal(effectiveTile(m, c.x, c.y, hasOf([flag])), T.C13B_CANDLE_ON);
      assert.ok(m.actionAt.has(c.y * m.w + c.x));
    }
  }
  // 森の 門（場面 3 の あと）
  const field = MAPS[C13B_MAP.field];
  for (const p of FIELD_POS13B.forestGate) {
    assert.ok(isBlocked(field, p.x, p.y, hasOf(UP13(C13B.queen))), '森の 門は 閉じて いる');
    assert.ok(!isBlocked(field, p.x, p.y, hasOf(UP13(C13B.village))), '森の 門が 開く');
  }
  const r0 = reach(field, [FIELD_POS13B.arrive], hasOf(UP13(C13B.queen)));
  assert.ok(!r0.seen.has(FIELD_POS13B.castleBack.y * field.w + FIELD_POS13B.castleBack.x), '森の 門が 閉じて いる 間は 城へ 行けない');
  for (const p of [...FIELD_POS13B.town, ...FIELD_POS13B.village, ...FIELD_POS13B.cliff]) assert.ok(seenAt(r0, field, p), `道 ${p.x},${p.y}`);
  // 2階: 中ボスの 場面の マスを ふまないと 奥へ 行けない / 塔の 上: ボスの 場面の マスを ふまないと ボスへ 行けない
  for (const [id, P, inner, goal] of [[C13B_MAP.castle2, CASTLE_POS13B[1], (x) => x > CASTLE_POS13B[1].scene.x + 1, { x: 25, y: 6 }],
    [C13B_MAP.tower, TOWER_POS13B, (x, y) => y < TOWER_POS13B.scene.y, { x: TOWER_POS13B.boss.x, y: 5 }]]) {
    const m = MAPS[id];
    const S = P.scene;
    const ok = (x, y) => !isBlocked(m, x, y, () => false) && !(x >= S.x && x < S.x + S.w && y >= S.y && y < S.y + S.h);
    const seen = new Set([P.arrive.y * m.w + P.arrive.x]);
    const q = [P.arrive];
    while (q.length) { const p = q.pop(); for (const [dx, dy] of D4) { const x = p.x + dx, y = p.y + dy, k = y * m.w + x; if (!seen.has(k) && ok(x, y)) { seen.add(k); q.push({ x, y }); } } }
    assert.ok(![...seen].some((k) => inner(k % m.w, Math.floor(k / m.w))), `${id}: 場面の マスを ふまないと 奥へ 行けない`);
    assert.ok(!seen.has(goal.y * m.w + goal.x), `${id}: 奥`);
  }
  // よいやみ村: 小さな ランプ（お仕事いらい 59）・大きな 灯ろう（場面 6）
  const v = MAPS[C13B_MAP.village];
  const L0 = VILLAGE_POS13B.lanterns[0];
  assert.equal(effectiveTile(v, L0.x, L0.y, () => false), T.C13B_LANTERN_OFF);
  assert.equal(effectiveTile(v, L0.x, L0.y, hasOf([C13B.act2])), T.C13B_LANTERN_ON);
  const lamp = v.gates.find((g) => g.flag === WQ16.ylampDone);
  assert.ok(lamp && effectiveTile(v, lamp.x, lamp.y, () => false) === T.C13B_LAMP_OFF && effectiveTile(v, lamp.x, lamp.y, hasOf([WQ16.ylampDone])) === T.C13B_LAMP_ON);
  // 魔物: 入口の まわりは 出ない・町と 村には 出ない
  assert.ok(field.zoneAt(FIELD_POS13B.arrive.x, FIELD_POS13B.arrive.y).startsWith('safe'));
  for (const [n, id] of C13B_CASTLE_MAPS.entries()) assert.ok(MAPS[id].zoneAt(CASTLE_POS13B[n].arrive.x, CASTLE_POS13B[n].arrive.y).startsWith('safe'), id);
  for (const id of [C13B_MAP.town, C13B_MAP.village, C13B_MAP.tower]) assert.ok(MAPS[id].zoneAt(5, 5).startsWith('safe'), `${id} に 魔物は 出ない`);
  assert.ok(canStand(MAPS[C13B_CAPITAL], CAPITAL_BACK13B.x + 0.5, CAPITAL_BACK13B.y + 0.5, () => true));
});

// ───── 6 ─────
test('人と 物の 絵が ある', () => {
  // 職業クエスト 2.0 の 物（ランプ・トロッコ・道を ふさぐ 魔物 など。jq_）は 'mon:' の 絵で よい（下で 絵が あるかを 見る）
  const sprites = new Set();
  for (const id of [...C13B_MAP_IDS, C13B_CAPITAL]) for (const n of MAPS[id].npcs) if (!/^(jq|qv|c14a)_/.test(n.id)) sprites.add(n.sprite);
  for (const s of ['c13b_queen', 'c13b_dracul', 'c13b_franken', 'girl', 'boy', 'palace_guard', 'onsen_granny']) sprites.add(s);
  const generic = new Set(['onsen_granny', 'mayor', 'farmer', 'boy', 'woman', 'girl', 'palace_guard', 'merchant', 'maid', 'sailor', 'guard', 'oldman', 'sage', 'carpenter',
    'miner', 'smith', 'cook', 'priestess', 'peddler', 'night_glint']);
  for (const s of sprites) assert.ok(generic.has(s) || C9A_SPECIALS.includes(s) || C9A_NPC_LOOKS[s], `絵: ${s}`);
  for (const id of Object.keys(MAPS)) for (const n of MAPS[id].npcs) if (/^(jq|qv|c14a)_/.test(n.id) && n.sprite.startsWith('mon:')) assert.ok(MONSTER_ART_JQ(n.sprite.slice(4)), `絵: ${n.sprite}`);
});

// ───── 遊ぶ 手 ─────
async function toTown(bot, o) {
  await place(bot, C13B_MAP.field, FIELD_POS13B.townBack.x - 3, FIELD_POS13B.townBack.y, 'right', o);
  await walkTo(bot, FIELD_POS13B.town[0].x, FIELD_POS13B.town[0].y, o);
  assert.equal(bot.s.map, C13B_MAP.town, '都へ');
}
async function toQueen(bot, o) {
  const K = TOWN_POS13B.queenScene;
  await place(bot, C13B_MAP.town, K.x + 2, K.y + 3, 'up', o);
  await stepOn(bot, K.x + 2, K.y + 1, o);
}
async function toVillage(bot, o) {
  await place(bot, C13B_MAP.field, FIELD_POS13B.villageBack.x + 2, FIELD_POS13B.villageBack.y, 'left', o);
  await walkTo(bot, FIELD_POS13B.village[0].x, FIELD_POS13B.village[0].y, o);
  assert.equal(bot.s.map, C13B_MAP.village, '村へ');
}
async function toCliffTop(bot, o) {
  await place(bot, C13B_MAP.field, FIELD_POS13B.cliffBack.x, FIELD_POS13B.cliffBack.y, 'down', o);
  await walkTo(bot, FIELD_POS13B.cliff[0].x, FIELD_POS13B.cliff[0].y, o);
  assert.equal(bot.s.map, C13B_MAP.cliff, '崖の 山道へ');
  await walkTo(bot, CLIFF_POS13B.top.x, CLIFF_POS13B.top.y, o);
}
async function toCastle(bot, o) {
  await place(bot, C13B_MAP.field, FIELD_POS13B.forestGate[0].x, FIELD_POS13B.forestGate[0].y + 2, 'up', o);
  await walkTo(bot, FIELD_POS13B.castle[0].x, FIELD_POS13B.castle[0].y, o);
  assert.equal(bot.s.map, C13B_MAP.castle1, '城の 1階へ');
}
async function climbCastle(bot, o) {
  // 1階: 燭台 → 北の とびら → 階段
  await touch(bot, CASTLE_POS13B[0].candle, 0, o);
  await walkTo(bot, CASTLE_POS13B[0].up[0].x, CASTLE_POS13B[0].up[0].y, o);
  assert.equal(bot.s.map, C13B_MAP.castle2, '2階へ');
  // 2階: 中ボス → 東の とびら → 階段
  const S = CASTLE_POS13B[1].scene;
  await walkTo(bot, S.x, S.y + 5, o);
}
async function climbRest(bot, o) {
  await walkTo(bot, CASTLE_POS13B[1].up[0].x, CASTLE_POS13B[1].up[0].y, o);
  assert.equal(bot.s.map, C13B_MAP.castle3, '3階へ');
  for (const n of [2, 3]) {
    await touch(bot, CASTLE_POS13B[n].candle, 0, o);
    await walkTo(bot, CASTLE_POS13B[n].up[0].x, CASTLE_POS13B[n].up[0].y, o);
  }
  assert.equal(bot.s.map, C13B_MAP.tower, '塔の 上へ');
  await walkTo(bot, TOWER_POS13B.scene.x + 6, TOWER_POS13B.scene.y + 1, o);
}

// ───── 7 ─────
test('通し（ひとり・朝日のかけら なし）: 都（題の 画面）→ 女王 → よいやみ村 → 伯爵の 城 1〜4階（燭台・中ボス）→ 塔の 上（ボス）→ 夜を わけあう（約束のしるし）', async () => {
  const world = fixedWorld(12501);
  const { bot, c } = await act0Player(world, 'ソラ');
  const fought = [];
  const o = { fought };
  await toTown(bot, o);
  assert.ok(c.flags[C13B.start] && said(bot, '第2幕　明かりの国') && said(bot, 'うちの村は、真っ暗'), '場面 0・題の 画面');
  assert.equal(c.objective, C13B_OBJ.start);
  // 村に 先に 行っても 場面 3 は まだ
  await toVillage(bot, o);
  assert.ok(!c.flags[C13B.village]);
  await toQueen(bot, o);
  assert.ok(c.flags[C13B.queen] && said(bot, '夜の伯爵が、やって来る'), '場面 2');
  assert.equal(c.objective, C13B_OBJ.queen);
  await toVillage(bot, o);
  assert.ok(c.flags[C13B.village] && said(bot, '朝日のかけら') && said(bot, '森の門の、かぎを、預かった'), '場面 3');
  assert.equal(c.objective, C13B_OBJ.village);
  assert.ok(subQuests(c).some((q) => q.name === C13B_DAWN_QUEST), 'クエストの 画面に 朝日のかけら');
  await toCastle(bot, o);
  assert.ok(c.flags[C13B_MARK.inside] && said(bot, '火の消えた、燭台'), 'はじめて 入った');
  await climbCastle(bot, o);
  assert.ok(c.flags[C13B_MARK.candle1], '1階の 燭台');
  assert.ok(fought.includes(C13B_BATTLE.franken) && c.flags[C13B.franken] && said(bot, 'フランケボルト'), '場面 4');
  assert.equal(c.objective, C13B_OBJ.franken);
  await climbRest(bot, o);
  assert.ok(c.flags[C13B_MARK.candle3] && c.flags[C13B_MARK.candle4], '3階・4階の 燭台');
  assert.ok(fought.includes(C13B_BATTLE.dracul) && c.flags[C13B.dracul] && said(bot, '星が、好きなのだ'), '場面 5');
  assert.ok(c.flags[C13B.act2] && said(bot, '星見の時間') && said(bot, '二つめ'), '場面 6');
  assert.equal(bot.s.map, C13B_MAP.village, 'さいごは よいやみ村');
  assert.equal(c.objective, kingdomsObjective((f) => !!c.flags[f], OPEN_LIST), '残りの 国');
  assert.ok(c.keyItems.includes(C13B_PROMISE_ITEM), '約束のしるし（明かり）');
  assert.ok(!c.keyItems.includes(C13B_DAWN_ITEM), '朝日のかけらは なくても 進める');
  assert.ok(!subQuests(c).some((q) => q.name === C13B_DAWN_QUEST), 'クリアの あとは クエストの 画面に 出さない');
  // しおり: 第4部 第2章 第2幕（クリア）
  const st = storyPlace(c);
  assert.ok(st.cleared && st.label === '第4部 第2章 第2幕' && st.title === '四つの王国' && st.actTitle === '明かりの国', `しおり ${st.label}`);
  // クリアの あと: 灯ろう・伯爵が 女王の 間に・ルーラ
  const has = bot.world.hasFlagFn(bot.s);
  const v = MAPS[C13B_MAP.village];
  const L0 = VILLAGE_POS13B.lanterns[0];
  assert.equal(effectiveTile(v, L0.x, L0.y, has), T.C13B_LANTERN_ON);
  assert.ok(condOk(MAPS[C13B_MAP.town].npcById.c13b_dracul_town.show, has) && !condOk(MAPS[C13B_MAP.tower].npcById.c13b_count.show, has));
  assert.ok(ruraPlaceIds(c.visited, c.flags).includes(C13B_MAP.town), 'ルーラに ランプール');
  assert.ok(ruraCastOk(C13B_MAP.town, TOWN_POS13B.arrive.x + 1, TOWN_POS13B.arrive.y, c.flags));
  await talkTo(bot, C13B_MAP.town, 'c13b_queen', 0, o);
  assert.ok(said(bot, '星見の時間が、楽しみ'));
  await talkTo(bot, C13B_MAP.town, 'c13b_dracul_town', 0, o);
  assert.ok(said(bot, 'まぶしいのは、まだ'));
  assert.ok(FIXED_ENCOUNTERS[C13B_BATTLE.franken] && FIXED_ENCOUNTERS[C13B_BATTLE.dracul]);
});

// ───── 8 ─────
test('先回りクエスト「朝日のかけら」: うわさの 前は 光らない・東の 崖の 上で 見つける・地図の しるし・1回だけ', async () => {
  const world = fixedWorld(12502);
  const { bot, c } = await act0Player(world, 'ソラ', C13B.queen);
  const cliff = MAPS[C13B_MAP.cliff];
  assert.ok(!condOk(cliff.npcById.c13b_dawn_glint.show, (f) => !!c.flags[f]), 'うわさの 前は 光らない');
  assert.deepEqual(c13bSubQuests(c, (f) => !!c.flags[f]), []);
  c.flags[C13B.village] = true;
  // 地図の しるし（崖の 上の 光る もの。北の 暗い 道では 崖の 登り口）
  assert.ok(questMarks(c, C13B_MAP.cliff).some((m) => m.label === C13B_DAWN_QUEST && m.x === Math.floor(cliff.npcById.c13b_dawn_glint.x)));
  assert.ok(questMarks(c, C13B_MAP.field).some((m) => m.label === C13B_DAWN_QUEST && FIELD_POS13B.cliff.some((p) => p.x === m.x && p.y === m.y)), '道では 崖の 登り口');
  await toCliffTop(bot, {});
  await talkTo(bot, C13B_MAP.cliff, 'c13b_dawn_glint', 0, {});
  assert.ok(c.keyItems.includes(C13B_DAWN_ITEM) && c.flags[C13B_MARK.dawn] && said(bot, '朝日のかけらか'), '見つけた');
  assert.ok(!condOk(cliff.npcById.c13b_dawn_glint.show, (f) => !!c.flags[f]), 'もう 光らない');
  assert.deepEqual(c13bSubQuests(c, (f) => !!c.flags[f]), []);
  assert.deepEqual(SCRIPTS.c13b_dawn_glint(ctx(c.flags)), [], '1回だけ');
  await talkTo(bot, C13B_MAP.village, 'c13b_granny', 0, {});
  assert.ok(said(bot, '朝日のかけらを、見つけたかい'));
  // 持った まま 城へ（ボスの 戦いで B班が 見る）
  const { bot: b2, c: c2 } = await act0Player(world, 'ミナ', C13B.franken, 'warrior', [...C13B_CANDLES]);
  b2.s.char.keyItems.push(C13B_DAWN_ITEM);
  await place(b2, C13B_MAP.tower, TOWER_POS13B.arrive.x, TOWER_POS13B.arrive.y, 'up', {});
  await walkTo(b2, TOWER_POS13B.scene.x + 6, TOWER_POS13B.scene.y + 1, {});
  assert.ok(c2.flags[C13B.act2] && c2.keyItems.includes(C13B_DAWN_ITEM), '朝日のかけら ありでも 勝てる・品は のこる');
});

// ───── 9 ─────
test('負けて やり直し: 中ボスと ボスは もう一度 いどめる（2回めは 話が 短い）・とちゅうで 切れても 女王の 間で つづき', async () => {
  const world = fixedWorld(12503);
  const { bot, c } = await act0Player(world, 'ソラ', C13B.village, 'warrior', [C13B_MARK.inside, C13B_MARK.candle1]);
  const fought = [];
  let lose = 1;
  const o = { fought, lose: (id) => (id === C13B_BATTLE.dracul && lose ? (lose--, true) : false) };
  await place(bot, C13B_MAP.castle2, CASTLE_POS13B[1].arrive.x, CASTLE_POS13B[1].arrive.y, 'down', o);
  await walkTo(bot, CASTLE_POS13B[1].scene.x, CASTLE_POS13B[1].scene.y + 5, o);
  assert.ok(c.flags[C13B.franken]);
  c.flags[C13B_MARK.candle3] = true; c.flags[C13B_MARK.candle4] = true;
  await place(bot, C13B_MAP.tower, TOWER_POS13B.arrive.x, TOWER_POS13B.arrive.y, 'up', o);
  await walkTo(bot, TOWER_POS13B.scene.x + 6, TOWER_POS13B.scene.y + 1, o);
  let m0;
  if (BOSS_HINTS[C13B_BATTLE.dracul]) {
    assert.ok(!c.flags[C13B.dracul]);
    await walkTo(bot, TOWER_POS13B.scene.x + 6, TOWER_POS13B.scene.y + 1, o);
    m0 = bot.msgs.findIndex((m) => m.t === 'script' && JSON.stringify(m.steps).includes('もう一度いどむ'));
    assert.ok(m0 > 0, 'ノクトの ヒントと もう一度いどむ');
  } else {
    // B班が 入る 前（1だんめ）: 自分で 場面の マスへ もどって もう一度
    assert.ok(!c.flags[C13B.dracul], 'はじめは 負けた');
    m0 = bot.msgs.length;
    await place(bot, C13B_MAP.tower, TOWER_POS13B.scene.x + 6, TOWER_POS13B.scene.y + 3, 'up', o);
    await stepOn(bot, TOWER_POS13B.scene.x + 6, TOWER_POS13B.scene.y + 1, o);
  }
  assert.ok(c.flags[C13B.dracul] && c.flags[C13B.act2], '2回めで 勝った');
  assert.ok(!said(bot, 'マントを、ひるがえして', m0), '2回めは 短い');
  assert.equal(c.keyItems.filter((k) => k === C13B_PROMISE_ITEM).length, 1);
  // とちゅうで 切れた 時（ボスに 勝った あと）: 女王の 間の マスで つづき・しるしは 1つ
  const { bot: b2, c: c2 } = await act0Player(world, 'ハナ', C13B.dracul);
  await toQueen(b2, {});
  assert.ok(c2.flags[C13B.act2] && c2.keyItems.includes(C13B_PROMISE_ITEM) && b2.s.map === C13B_MAP.village, 'つづきから');
});

// ───── 10 ─────
test('お仕事いらい 59〜61: 設備屋・アイドル・旅芸人（酒場の 仲間でも）の 流れ・その 流れの 人が いると 解決・ごほうびは 1回・村の ランプが ともる', async () => {
  assert.equal(WORK16_QUESTS.length, 3);
  for (const q of WORK16_QUESTS) assert.ok(FAMILY_QUESTS.includes(q), q.id);
  assert.deepEqual(WORK16_QUESTS.map((q) => q.roots[0]), ['setsubiya', 'idol', 'performer']);
  const ids = FAMILY_QUESTS.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length, 'id は かぶらない');
  for (const q of WORK16_QUESTS) {
    assert.ok(!q.reward.item && q.reward.gold > 0 && q.reward.medals > 0, '装備は ない');
    for (const [id] of q.reward.goods) assert.ok(ITEMS[id], id);
  }
  for (const id of WORK16_NPC_IDS) assert.ok([C13B_MAP.town, C13B_MAP.village].some((m) => MAPS[m].npcById[id]), id);
  const plays = {
    ylamp: { job: 'setsubiya', host: [C13B_MAP.village, 'fq_ylamp_host'], ans: [1, 0, 1] },
    ykids: { job: 'idol', host: [C13B_MAP.village, 'fq_ykids_host'], ans: [1, 1, 0] },
    kagee: { job: 'performer', host: [C13B_MAP.town, 'fq_kagee_host'], ans: [0, 0, 0] },
  };
  for (const q of WORK16_QUESTS) {
    const P = plays[q.id];
    const world = fixedWorld(12540);
    assert.ok(!condOk(MAPS[P.host[0]].npcById[P.host[1]].show, hasOf(UPTO(C13B_ACT0))), `${q.id}: まだ いない`);
    const X = await act0Player(world, 'ミナ', C13B.start, 'priest');
    // 職業クエスト 2.0: 前の お仕事いらいは いらい板で 受けて いた とちゅうの セーブで 始める（新しくは 受けられない）
    X.c.flags[`fq_take_${q.id}`] = true;
    await talkTo(X.bot, ...P.host, 0, {});
    assert.ok(X.c.flags[q.start], `${q.id}: 受けた`);
    await talkTo(X.bot, ...P.host, 0, {});
    assert.ok(!X.c.flags[q.done], `${q.id}: その 流れの 人が いないと とけない`);
    const { bot, c } = await act0Player(world, 'ソラ', C13B.start);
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
    if (q.id === 'ylamp') {
      const v = MAPS[C13B_MAP.village];
      const lamp = v.gates.find((g) => g.flag === WQ16.ylampDone);
      assert.equal(effectiveTile(v, lamp.x, lamp.y, bot.world.hasFlagFn(bot.s)), T.C13B_LAMP_ON, '村の 小さな ランプが ともる');
    }
  }
});
