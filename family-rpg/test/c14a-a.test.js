// 第4部 第3章 第1幕「霧の向こう」（第140回 A班: 世界と 物語）※ ネタバレ注意（物語の 中みを ためす）
// 第2章 クリア → 湖の 南の 岸（題の 画面。c14a_start）→ 四つの 国の おみやげ（すきな じゅん・得意な 人／町を 回る・家族で 分かれて）→ 霧が 晴れる（c14a_open）
//   → 谷の 道 → だれも いない 村 → ぬれた お皿（c14a_child）→ 大倉 1〜3階（台・中ボス c14a_rat）→ 屋根うら（ボス c14a_piper）→ 夜の 食卓（c14_act1）
// 戦いの 中みは B班。ここでは 決まった 戦いを テストの 中で すぐ 勝たせる（本当に 戦う 通しは 2だんめ）
import { SKY_FLAG } from '../public/js/shared/data/sky.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAPS, SEA_PLACES, isBlocked, effectiveTile, condOk, canStand } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import {
  PART4_C14A_OPEN, C14A, C14A_LINE, C14A_NEED, C14A_GIFT, C14A_GIFTS, C14A_GIFT_KEYS, C14A_BATTLE, C14A_GIFT_BATTLE, C14A_TABLE, C14A_TRACKS, C14A_TRACK_IDS, C14A_LV, C14A_GO_OBJ, C14A_END_OBJ,
  C14_CHAPTER_TITLE, C14A_ACT_TITLE, C14A_SHOP_RANK,
} from '../public/js/shared/maps/c14a-flags.js';
import {
  C14A_MAP, C14A_MAP_IDS, C14A_STORE_MAPS, C14A_LAKE, C14A_KEY, C14A_MARK, C14A_ASK, C14A_CHEST_IDS, C14A_CHILD, C14A_PLACES, C14A_ART,
} from '../public/js/shared/maps/c14a-names.js';
import { C14A_CHESTS, GIFT_NPCS14A } from '../public/js/shared/maps/c14a.js';
import { LAKE_POS14A, ROAD_POS14A, TOWN_POS14A, TABLES14A, STORE_POS14A } from '../public/js/shared/maps/c14a-rows.js';
import { LAKE_POS13D } from '../public/js/shared/maps/c13d-rows.js';
import { C13_KINGDOMS } from '../public/js/shared/maps/c13-flags.js';
import { C13D, C13D_LINE, C13D_NEED, C13D_ACT0, C13D_END_OBJ } from '../public/js/shared/maps/c13d-flags.js';
import { STORY_STEPS, SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { ch13Tables, c13dAct4Objective } from '../public/js/shared/data/story-c13.js';
import { CH14_STEPS, C14_CHAPTER, C14_TITLE_TEXT, ch14Tables, CH14_PROGRESS } from '../public/js/shared/data/story-c14.js';
import {
  C14A_OBJ, C14A_OBJ_ALL, C14A_TITLE, applyCh14a, c14aScripts, c14aTitleSteps, objective14a, TABLE_TALK_14A, THINGS_14A,
} from '../public/js/shared/data/story-c14a.js';
import { GIFT_ROOTS, GIFT_GIVER, giftsObjective, GIFT_OBJ_ALL, GIFT_WRAPPED } from '../public/js/shared/data/story-c14a-gifts.js';
import { jobLine } from '../public/js/shared/data/fq-common.js';
import { objectiveFromFlags, repairObjective, KNOWN_OBJECTIVES } from '../public/js/shared/data/progress.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { BOSS_RETRY, BOSS_HINT_WHO, BOSS_HINTS } from '../public/js/shared/data/boss-hints.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { MEDAL_SPOT_BY_ID } from '../public/js/shared/maps/casino.js';
import { ruraPlaceIds } from '../public/js/shared/data/rura-places.js';
import { storyPlace, chapterLabel, partOfChapter, CHAPTERS } from '../public/js/shared/world/shiori.js';
import { retrySpot } from '../public/js/shared/world/boss-hints.js';
import { C9A_SPECIALS, C9A_NPC_LOOKS } from '../public/js/client/render/c9a-npc-art.js';
import { C9A_PAINTERS } from '../public/js/client/render/tiles-c9a.js';
import { liveTargets } from '../public/js/shared/data/quest-targets.js';
import { isPart4Map, battleBgm } from '../public/js/client/audio-scene.js';
import { C14A_TRACKS as AUDIO_C14A } from '../public/js/client/audio-c14a.js';
import { C13A_TRACKS as AUDIO_C13A } from '../public/js/client/audio-c13a.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { UPTO, flagsOf, said, addPlayer, place, stepOn, talkTo, walkTo, touch, play, fixedWorld } from './c9a-play.js';
import { Bot, tickN } from './helpers.js';

const ctx = (flags, extra = {}) => ({ c: { name: 'ソラ' }, name: 'ソラ', night: false, flag: (f) => !!flags[f], has: () => false, count: () => 0, partyChars: () => [{ name: 'ソラ', job: 'warrior' }], quest: () => 0, ...extra });
const hasOf = (list) => (f) => list.includes(f);
// 第1章・第2章 クリア ＋ 幕の 中の 線（どれも STORY_STEPS には ない）
const CH2 = [...C13_KINGDOMS.map((k) => k.start), ...C13D_NEED, ...C13D_LINE];
const UP14 = (f) => [...UPTO(C13D_ACT0), ...CH2, ...C14A_LINE.slice(0, C14A_LINE.indexOf(f) + 1), ...(C14A_LINE.indexOf(f) >= 1 ? C14A_GIFTS : [])];
const FILES = ['maps/c14a-flags.js', 'maps/c14a-names.js', 'maps/c14a-rows.js', 'maps/c14a.js', 'data/story-c14.js', 'data/story-c14a.js', 'data/story-c14a-gifts.js', 'data/encounters-c14a-gift.js'].map((f) => `public/js/shared/${f}`)
  .concat(['public/js/client/render/tiles-c14ax.js', 'public/js/client/render/c14a-npc-x.js']);
async function player(world, name, upto = null, job = 'warrior', extra = []) {
  const P = await addPlayer(world, name, C13D_ACT0, [...CH2, ...(upto ? UP14(upto) : []), ...extra], job);
  P.c.objective = upto ? objective14a((f) => !!P.c.flags[f]) : C14A_GO_OBJ;
  return P;
}
async function join(world, L, M) { // L の 組に M が 入る（近くに いる こと）
  L.send({ t: 'party', action: 'invite', sid: M.s.id });
  await tickN(world, 2); L.flushQueue(); M.flushQueue();
  M.send({ t: 'party', action: 'accept', from: L.s.id });
  await tickN(world, 2); L.flushQueue(); M.flushQueue();
  assert.ok([...world.parties.values()].some((q) => q.members.length === 2 && q.leader === L.s.id), '2人の 組');
}
const C13D_TOP_MAP = 'c13d_tower_top';
const openCell = (m) => { for (let y = Math.floor(m.h / 2); y < m.h; y++) for (let x = Math.floor(m.w / 2); x < m.w; x++) if (!isBlocked(m, x, y, () => true) && !m.warpAt.has(y * m.w + x) && !m.triggers.some((t) => x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h)) return { x, y }; return null; };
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
test('下じき: 第3章 ＝ c14・始まりは 第2章 クリア・一本の 線に 入れない・しおり「第4部 第3章」・題', () => {
  assert.equal(PART4_C14A_OPEN, true, '幕は 開いて いる');
  assert.ok(C14_CHAPTER === 14 && C14_TITLE_TEXT === 'わけあう日' && C14_CHAPTER_TITLE === C14_TITLE_TEXT && C14A_ACT_TITLE === '霧の向こう');
  assert.deepEqual(C14A_TITLE, { chapter: '第3章　わけあう日', act: '第1幕　霧の向こう', end: '第1幕　霧の向こう' });
  assert.equal(C14A_NEED, C13D.act4);
  assert.deepEqual(C14A_LINE, ['c14a_start', 'c14a_gifts', 'c14a_open', 'c14a_child', 'c14a_rat', 'c14a_piper', 'c14_act1']);
  assert.deepEqual(C14A_GIFTS, ['c14a_g_water', 'c14a_g_bread', 'c14a_g_lamp', 'c14a_g_wind']);
  assert.deepEqual(CH14_STEPS, []);
  for (const f of [...C14A_LINE, ...C14A_GIFTS]) assert.ok(!STORY_STEPS.includes(f), f);
  // しおり
  assert.ok(chapterLabel(14) === '第3章' && partOfChapter(14) === 4 && CHAPTERS.find((C) => C.n === 14).acts.length >= 2);
  const c0 = storyPlace({ flags: flagsOf(...UPTO(C13D_ACT0), ...CH2) });
  assert.ok(c0.label === '第4部 第2章' && c0.chapterClear, '始まる 前は 第2章の クリアの まま');
  assert.deepEqual(storyPlace({ flags: flagsOf(...UP14(C14A.start)) }), { part: 4, chapter: 14, act: 1, label: '第4部 第3章 第1幕', title: 'わけあう日', actTitle: '霧の向こう', cleared: false });
  const c1 = storyPlace({ flags: flagsOf(...UP14(C14A.act1)) });
  assert.ok(c1.cleared && !c1.chapterClear, '第1幕の クリアは 章の クリアでは ない');
});

// ───── 2 ─────
test('名前の 約束: マップ・決まった 戦い・出現表・曲・宝箱（お金・素材・メダル だけ）・やり直し（ノクト）・タイルと 人の 絵・字の きまり・せりふの 長さ', () => {
  assert.deepEqual(C14A_MAP_IDS, ['c14a_road', 'c14a_town', 'c14a_store_1', 'c14a_store_2', 'c14a_store_3']);
  assert.deepEqual(C14A_BATTLE, { rat: 'c14a_bigrat', piper: 'c14a_piper' });
  assert.deepEqual(C14A_TABLE, { road: 't14a_road', store: 't14a_store' });
  assert.ok(C14A_LV.road === 147 && C14A_LV.rat === 148 && C14A_LV.piper === 149 && C14A_SHOP_RANK === 18);
  assert.deepEqual([C14A_TRACKS.title, C14A_TRACKS.road, C14A_TRACKS.town, C14A_TRACKS.store, C14A_TRACKS.piper, C14A_TRACKS.share, C14A_TRACKS.flute], ['c14_title', 'c14_valley', 'c14_town', 'c14_store', 'c14_piper', 'c14_share', 'c14_share_flute']);
  for (const id of C14A_TRACK_IDS) assert.ok(AUDIO_C14A[id] || AUDIO_C13A[id], `曲が ある: ${id}`);
  assert.ok(!readFileSync(new URL('../public/js/shared/data/story-c14a.js', import.meta.url), 'utf8').includes("'c14_share_festa'"), 'にぎやかな 形は 第4幕まで 使わない');
  for (const id of C14A_MAP_IDS) assert.ok(MAPS[id]?.noExplore && isPart4Map(id, MAPS[id]) && battleBgm({ snapBgm: 'battle', mapId: id, has: () => true }) === 'battle4', id);
  assert.ok(MAPS[C14A_MAP.road].kind === 'field' && MAPS[C14A_MAP.town].kind === 'town');
  const chests = C14A_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => ({ ...c, map: id })));
  assert.deepEqual(chests.map((c) => c.id).sort(), [...C14A_CHEST_IDS].sort());
  assert.deepEqual(Object.keys(C14A_CHESTS).sort(), [...C14A_CHEST_IDS].sort());
  let medals = 0;
  for (const c of chests) {
    if (c.gold) { assert.ok(c.gold >= 5000 && !c.item, c.id); continue; }
    const it = ITEMS[c.item];
    assert.ok(it && !['weapon', 'armor', 'shield', 'head', 'acc'].includes(it.type) && !c.item.startsWith('seed_'), `${c.id}: 装備・たねは 入れない`);
    if (c.item === 'small_medal') { medals++; assert.ok(MEDAL_SPOT_BY_ID[c.medal]?.how === 'chest'); } else assert.ok(/_shard$|star_sand/.test(c.item), c.id);
  }
  assert.equal(medals, 1);
  // やり直し
  const has = hasOf([...UP14(C14A.rat), ...C14A_KEY.flatMap((k) => [k.has, k.on])]);
  for (const [id, script, map] of [[C14A_BATTLE.rat, 'c14a_rat_event', C14A_MAP.store2], [C14A_BATTLE.piper, 'c14a_piper_event', C14A_MAP.store3]]) {
    assert.ok(BOSS_RETRY[id] === script && BOSS_HINT_WHO[id] === 'ノクト', id);
    const sp = retrySpot(id, map, has);
    assert.ok(sp && canStand(MAPS[map], sp.x, sp.y, has), `${id} の やり直しの 場所`);
  }
  // 決まった 魔物（風の 国の おみやげ）は 今 ある 魔物・負けても 全滅に しない
  const g = FIXED_ENCOUNTERS[C14A_GIFT_BATTLE];
  assert.ok(g?.loseOk && !g.canFlee && g.group.every(([sp]) => MONSTERS[sp]));
  // タイル・人の 絵
  for (const [k, v] of Object.entries(T)) if (/^C14AX?_/.test(k)) assert.ok(C9A_PAINTERS[v] && TILE_INFO[v] && v >= 981 && v <= 1060, `タイルの 絵: ${k}`);
  const sprites = new Set(C14A_MAP_IDS.flatMap((id) => MAPS[id].npcs.filter((n) => !n.id.startsWith('c14d_')).map((n) => n.sprite)).concat(GIFT_NPCS14A.map((r) => r[3]), ['c14a_owan_warau', 'c14a_owan_odoroku', 'c14a_owan_face_warau', 'c14a_owan_face_sabishii', 'c14a_owan_face_odoroku']));
  const generic = new Set(['onsen_granny', 'boy', 'woman', 'oldman']);
  for (const s of sprites) if (!/^(mon|dish):/.test(s)) assert.ok(generic.has(s) || C9A_SPECIALS.includes(s) || C9A_NPC_LOOKS[s], `絵: ${s}`);
  const ow = MAPS[C14A_MAP.town].npcById.c14a_owan;
  assert.ok(ow.noShadow === true && !ow.deco, '足もとに 影を かかない（話せる ように、deco には しない）');
  // 字の きまり・せりふ（1行 32字・2行 まで。ファイルの 中の せりふを 全部 見る）
  for (const f of FILES) {
    assert.ok(gameFiles().some((x) => x.endsWith(f)), `kanji-check が 見る: ${f}`);
    assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f);
  }
  let n = 0;
  for (const f of FILES.filter((x) => x.includes('story-c14a'))) {
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
    for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)) {
      const t = (m[1] ?? m[2]).replace(/\$\{[^}]*\}/g, '四つ');
      if (!/[ぁ-んァ-ン一-龠]/.test(t)) continue;
      n++;
      const ls = t.split('\\n');
      assert.ok(ls.length <= 2, `2行 まで: ${t}`);
      for (const l of ls) assert.ok([...l].length <= 32, `長い 行: ${l}`);
    }
  }
  assert.ok(n > 350, `せりふ ${n}`);
});

// 台本を ぜんぶ 集める（いろいろな すすみぐあいで）
function allText() {
  const S = c14aScripts(c14aTitleSteps, true);
  const out = [];
  const pros = Object.values(GIFT_ROOTS).map((r) => r[0]);
  const states = [UP14(C14A.start).slice(0, -1), ...C14A_LINE.map(UP14), ...C14A_KEY.map((k) => [...UP14(C14A.child), k.has]), [...UP14(C14A.start), ...Object.values(C14A_ASK).flat()], [...UP14(C14A.start), ...Object.values(C14A_ASK).map((q) => q[0])]];
  for (const fl of states) for (const night of [false, true]) for (const job of ['warrior', ...pros]) for (const fn of Object.values(S)) out.push(fn(ctx(flagsOf(...fl), { night, partyChars: () => [{ name: 'ハナ', job }] })));
  return out;
}
// ───── 3 ─────
test('台本の きまり: ひみつ・もとの 作品の 名前を 書かない・ひとりの 子が だれかを 言わない（気づけるのは ランプの 所だけ）・見せ場', () => {
  const src = FILES.map((f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').split('\n').map((l) => l.replace(/(^|\s)\/\/.*$/, '')).join('\n')).join('\n');
  const all = JSON.stringify(allText());
  for (const w of ['カイ', 'ソリトゥス', 'トキネ', 'ネフィ', 'カリム', '第1部', '第2部', '千年前', '正体', 'ひみつ', '秘密', '死ん', 'ハーメルン', '笛ふき男', 'ジャックと', 'ドラクエ', 'ポケモン', 'ロケット団', '日本', '大皿の番', '精霊', 'ゆうれい', '幽霊', 'おばけ']) {
    assert.ok(!all.includes(w) && !(w.length > 2 && src.includes(w)), `台本に「${w}」を 書かない`);
  }
  // 影の 1行は ランプの 所だけ
  assert.equal([...src.matchAll(/影が、一つ、足りない/g)].length, 1);
  // 見せ場
  for (const w of ['手ぶらで来ても、いいんだよ', '帰りは、両手にいっぱい、\\n持ってお帰り', '音楽が鳴っている', '今日、来るかもしれないでしょ', 'パンの、われる音', '半分こって、増えるんだ', 'それじゃ、そっちのお皿が', '笛の人の分', 'こんなに、よごれた！', 'あらわないで、ねようかな', '…ほしい…', '最後の一つは、五十年前']) {
    assert.ok(all.includes(w), `見せ場「${w}」`);
  }
  // 歌は この 幕では 2行だけ
  assert.ok(all.includes('♪　水を一口') && all.includes('パンを半分こ'));
  for (const w of ['手ぶらでおいで', 'となりにおいで', '今日はわけあう日']) assert.ok(!all.includes(w), `歌の つづき「${w}」は まだ`);
});

// ───── 4 ─────
test('幕の 前: 閉じた 形の 台本は 何も しない・第2章を クリアした だけでは 足した 物は まだ 出ない・今の 町の 人の ことばは 前の まま', () => {
  const a = flagsOf(...UPTO(C13D_ACT0), ...CH2);
  const closed = c14aScripts(c14aTitleSteps, false, Object.fromEntries(['c12c_king', ...GIFT_WRAPPED].map((k) => [k, () => [['say', k, '前の ことば']]])));
  assert.deepEqual(closed.c14a_start_event(ctx(a)), []);
  assert.deepEqual(closed.c14a_fog_event(ctx({ ...a, [C14A.start]: true, ...flagsOf(...C14A_GIFTS) })), []);
  for (const k of ['c12c_king', ...GIFT_WRAPPED]) assert.deepEqual(closed[k](ctx({ ...a, [C14A.start]: true })), [['say', k, '前の ことば']], k);
  const lake = MAPS[C14A_LAKE], h = (f) => !!a[f];
  for (const p of LAKE_POS14A.stands) assert.equal(effectiveTile(lake, p.x, p.y, h), T.GRASS, '石の 台は まだ 見えない');
  for (const p of LAKE_POS14A.path) assert.equal(effectiveTile(lake, p.x, p.y, h), T.C13D_MIST, '霧の まま');
  for (const p of LAKE_POS14A.out) assert.ok(!condOk(lake.warpAt.get(p.y * lake.w + p.x).show, h));
  for (const r of GIFT_NPCS14A) assert.ok(!condOk(MAPS[r[0]].npcById[r[1]].show, h), `${r[1]} は まだ いない`);
  assert.ok(!ruraPlaceIds([C14A_MAP.town], a).includes(C14A_MAP.town), 'ルーラにも 出ない');
});

// ───── 5 ─────
test('目標: 開くと「空っぽの谷へ（続きは…）」が なおる・おみやげの 残り 15とおり・行き先と ひとこと', () => {
  const T13 = ch13Tables(C13_KINGDOMS.map((k) => ({ ...k, open: true })), true, true);
  const T14 = ch14Tables(true);
  assert.ok(c13dAct4Objective(true) === C14A_GO_OBJ && c13dAct4Objective() === C14A_GO_OBJ && c13dAct4Objective(false) === C13D_END_OBJ);
  assert.deepEqual(ch14Tables().progress.map(([, t]) => t), T14.progress.map(([, t]) => t), '本体も 開いた 形');
  assert.ok(C14A_OBJ_ALL.every((t) => KNOWN_OBJECTIVES.has(t)) && !KNOWN_OBJECTIVES.has(C13D_END_OBJ), '前の 文は 本体でも 知らない 文');
  assert.ok(!T13.progress.some(([, t]) => t === C13D_END_OBJ) && !T13.targets[C13D_END_OBJ] && !T13.talk[C13D_END_OBJ], '前の 文は 知らない 文に なる（repairObjective が なおす）');
  assert.deepEqual(ch14Tables(false), { progress: [], targets: {}, talk: {} });
  const P = [...T13.progress, ...T14.progress];
  const last = (fl) => { const c = { flags: flagsOf(...fl) }; for (let i = P.length - 1; i >= 0; i--) if (P[i][0](c)) return P[i][1]; return null; };
  assert.equal(last([...UPTO(C13D_ACT0), ...CH2]), C14A_GO_OBJ);
  for (const f of C14A_LINE) assert.equal(last(UP14(f)), objective14a(hasOf(UP14(f))), f);
  assert.equal(last(UP14(C14A.act1)), C14A_OBJ.act1); // 第2幕が 開くと、第2幕の はじまりの 文（第146回）
  assert.ok(C14A_END_OBJ.includes('続きはアップデートで！'));
  // おみやげ: どの くみあわせでも のこりが 出る
  assert.equal(new Set(GIFT_OBJ_ALL).size, 15);
  assert.equal(giftsObjective(() => false), '四つの国の、お土産を集めよう（残り：水・パン・ランプ・風車）');
  for (let b = 0; b < 15; b++) {
    const got = C14A_GIFTS.filter((_, i) => b & (1 << i));
    const t = last([...UPTO(C13D_ACT0), ...CH2, C14A.start, ...got]);
    assert.equal(t, giftsObjective(hasOf(got)), String(got));
    const tg = T14.targets[t];
    const live = (extra = []) => liveTargets({ flags: flagsOf(C14A.start, ...got, ...extra) }, tg);
    assert.equal(live().length, 4 - got.length, '行き先は のこりの 国だけ');
    // 頼まれた あと: まだ 会って いない 人（調べて いない 所）だけ → 3つ そろったら たのんだ 人
    for (const [k, pre] of [['water', 'w'], ['bread', 'b'], ['lamp', 'l']]) if (!got.includes(C14A_GIFT[k])) {
      const [q0, q1, q2, q3] = C14A_ASK[k], ids = (f) => live(f).map((p) => p.npc);
      assert.ok(ids([]).includes(GIFT_GIVER[k]) && !ids([]).includes(`c14a_${pre}1`), k);
      assert.ok([1, 2, 3].every((i) => ids([q0]).includes(`c14a_${pre}${i}`)) && !ids([q0]).includes(GIFT_GIVER[k]), `${k} 頼まれた`);
      assert.ok(!ids([q0, q2]).includes(`c14a_${pre}2`) && ids([q0, q2]).includes(`c14a_${pre}3`), `${k} 1人 会った`);
      assert.ok(ids([q0, q1, q2, q3]).includes(GIFT_GIVER[k]) && !ids([q0, q1, q2, q3]).some((n) => new RegExp(`^c14a_${pre}[123]$`).test(n)), `${k} そろった`);
    }
  }
  // 第2章の とちゅうの 人は かわらない
  assert.ok(!C14A_OBJ_ALL.includes(last([...UPTO(C13D_ACT0), ...CH2.slice(0, -1)])));
  for (const t of C14A_OBJ_ALL) {
    const specs = T14.targets[t];
    assert.ok(specs?.length, `行き先: ${t}`);
    for (const p of specs) {
      if (p.npc) { assert.ok(Object.values(MAPS).some((m) => m.npcById?.[p.npc]), p.npc); continue; }
      const m = MAPS[p.map];
      assert.ok(m && (!isBlocked(m, p.x, p.y, () => true) || m.warpAt.has(p.y * m.w + p.x) || m.actionAt.has(p.y * m.w + p.x)), `${t} ${p.map} ${p.x},${p.y}`);
    }
    for (const k of ['self', 'bold', 'kind', 'kid']) assert.ok([...(T14.talk[t]?.[k] || '')].length >= 9, `${t} ${k} は 9字 いじょう`);
  }
});

// ───── 5の2（開いた あと・だれが どこに いても）─────
async function relogin(world, P) { // 閉じて、開き直す
  world.leaveWorld(P.bot.s);
  const bot = new Bot(world, P.bot.name);
  await bot.login();
  bot.send({ t: 'play', id: P.c.id });
  await bot.settle();
  bot.s.repelUntil = 1e15;
  return bot;
}
test('開いた あとの 目標: 前の 章の とちゅうの 人は かわらない・待って いた 人は どこに いても なおる・仲間だけ 先に 進んだ 人は 自分の 物語の まま', async () => {
  // 1 前の 章を 終えて いない 人（第1部 〜 第4部 第2章の どこでも）
  const ALL = [...UPTO(C13D_ACT0), ...CH2];
  const mine = new Set([...C14A_OBJ_ALL, C14A_GO_OBJ]);
  for (let n = 1; n < ALL.length; n++) {
    const c = { flags: flagsOf(...ALL.slice(0, n)) };
    if (c.flags[C14A_NEED]) continue;
    const t = objectiveFromFlags(c);
    assert.ok(!mine.has(t), `${ALL[n - 1]}: ${t}`);
    c.objective = t;
    repairObjective(c);
    assert.equal(c.objective, t, ALL[n - 1]);
  }
  // 2 終えて「空っぽの谷へ（続きはアップデートで！）」で 待って いた 人: どの マップで やめて いても、開き直すと 次の 目標
  const world = fixedWorld(14050);
  for (const [name, map, x, y] of [['ソラ', C14A_LAKE, 27, 38], ['ハナ', C13D_TOP_MAP, null], ['リク', 'c13c_town', null], ['ユイ', 'overworld', null]]) {
    const P = await player(world, name, null, 'warrior', [SKY_FLAG]);
    P.c.objective = C13D_END_OBJ;
    const m = MAPS[map], at = x ? { x, y } : openCell(m);
    await place(P.bot, map, at.x, at.y, 'down', {});
    P.c.objective = C13D_END_OBJ;
    const b = await relogin(world, P);
    assert.ok(P.c.objective === C14A_GO_OBJ || (map === C14A_LAKE && P.c.flags[C14A.start]), `${map}: ${P.c.objective}`);
    assert.ok(P.c.flags[C14A_NEED] && storyPlace(P.c).chapterClear, '第2章 クリアの まま');
    assert.equal(b.s.map, map);
  }
  // 3 リーダーだけ 先に 進んだ（いっしょに 歩いて 谷の 村まで 来た 人）
  const A = await player(world, 'パパ', C14A.child, 'warrior', [SKY_FLAG]);
  const B = await addPlayer(world, 'ママ', C13D_ACT0, [...CH2.slice(0, -2), SKY_FLAG]); // 第2章の とちゅう
  const mineB = B.c.objective, flagsB = Object.keys(B.c.flags).filter((f) => f.startsWith('c1')).sort();
  assert.ok(!mine.has(mineB), mineB);
  await place(B.bot, C14A_LAKE, 27, 38, 'down', {});
  await place(A.bot, C14A_LAKE, 28, 38, 'down', {});
  await join(world, A.bot, B.bot);
  await place(A.bot, C14A_MAP.town, 20, 24, 'up', { bots: [B.bot] });
  await place(B.bot, C14A_MAP.town, 21, 24, 'up', { bots: [A.bot] });
  await walkTo(A.bot, 22, 30, { bots: [B.bot] });
  assert.equal(A.c.objective, C14A_OBJ.child);
  B.bot.send({ t: 'party', action: 'leave' });
  await tickN(world, 3); A.bot.flushQueue(); B.bot.flushQueue();
  assert.equal(B.c.objective, mineB, 'ぬけても 自分の 目標');
  assert.deepEqual(Object.keys(B.c.flags).filter((f) => f.startsWith('c1')).sort(), flagsB, '自分の 物語は 進まない');
  // ひとりに なっても 帰れる（谷の 村 → 道 → 湖の 北がわ）・第3章の 場面は 始まらない
  const own = (f) => !!B.c.flags[f];
  for (const [id, from, to] of [[C14A_MAP.town, { x: 21, y: 24 }, TOWN_POS14A.north[0]], [C14A_MAP.road, ROAD_POS14A.townBack, ROAD_POS14A.north[0]], [C14A_LAKE, LAKE_POS14A.back, LAKE_POS13D.view]]) assert.ok(seenAt(reach(MAPS[id], [from], own), MAPS[id], to), `${id} から 帰れる`);
  assert.equal(B.bot.s.map, C14A_LAKE, '自分の 冒険の 場所へ もどる（組に 入る 前の 所）');
  await walkTo(B.bot, LAKE_POS13D.view.x, LAKE_POS13D.view.y, {});
  await walkTo(B.bot, LAKE_POS13D.view.x + 1, LAKE_POS13D.view.y, {}); // 場面 0 の マス
  assert.ok(!B.c.flags[C14A.child] && !B.c.flags[C14A.start]);
  const b2 = await relogin(world, B);
  assert.equal(B.c.objective, mineB, '開き直しても');
  // 4 先に 進んだ 人が、前の 章の リーダーの 組に 入って、ぬけた
  await place(A.bot, C14A_LAKE, 27, 38, 'down', {});
  await place(b2, C14A_LAKE, 28, 38, 'down', {});
  await join(world, b2, A.bot);
  A.bot.send({ t: 'party', action: 'leave' });
  await tickN(world, 3);
  await relogin(world, A);
  assert.equal(A.c.objective, C14A_OBJ.child, '先に 進んだ 人の 目標も そのまま');
});

// ───── 5の3（画面の がわ。サーバーに 直に 送る テストでは 気づけない 所。第145回）─────
test('話せる: 村の 人・おみやげの 人は、画面で 話す 相手に 選ばれる（影だけ 消す noShadow）・どの マップにも「かざりなのに、ほかに 話す 所が ない」人は いない', async () => {
  const { Field } = await import('../public/js/client/field.js');
  const talks = (map, id) => {
    const n = map.npcById[id], f = Object.assign(Object.create(Field.prototype), { map, npcState: new Map(map.npcs.map((k) => [k.id, { x: k.x, y: k.y }])) });
    f.npcVisible = (k) => k.id === id;
    return f.npcNear(n.x, n.y - 0.2)?.id === id;
  };
  for (const id of C14A_MAP_IDS) for (const n of MAPS[id].npcs) if (!(n.deco && n.id.startsWith('c14d_'))) assert.ok(talks(MAPS[id], n.id), `${id} ${n.id}`);
  for (const r of GIFT_NPCS14A) assert.ok(talks(MAPS[r[0]], r[1]), r[1]);
  const live = new Set(Object.values(MAPS).flatMap((m) => [...m.npcs.filter((n) => !n.deco), ...(m.actions || []), ...(m.triggers || [])].map((e) => e.script)));
  // 第6部 第2章の しかけの 絵（種の 袋・育った 草）は 台本が 無い: その マスを しらべると、しかけ（world/c19a-play.js）が 受ける
  const gim = (m, n) => !n.script && [...(m.play19?.seeds || []).map((q) => q.home), ...(m.play19?.soils || []).flatMap((q) => [q.a, q.b])].some(([x, y]) => x === n.x && y === n.y);
  for (const m of Object.values(MAPS)) for (const n of m.npcs) assert.ok(!n.deco || live.has(n.script) || gim(m, n), `${m.id} ${n.id} は 話せない`);
  // オワンの ことば 4通り（昼・夜・中ボスの あと・ボスの あと）
  const say = (fl, night = false) => SCRIPTS.c14a_owan(ctx(flagsOf(...fl), { night })).map((q) => q[2]).join('');
  const four = [say([C14A.child]), say([C14A.child], true), say([C14A.child, C14A.rat]), say([C14A.child, C14A.rat, C14A.piper])];
  assert.ok(new Set(four).size === 4 && four.every((t) => t.length > 9));
});

// ───── 5の4 ─────
test('場面の 役者: 4人の 王は 陸に 立つ・行列の ネズミと ころがる 食べ物は 絵が あり、道を 通り、のこらない・席', () => {
  const lake = MAPS[C14A_LAKE], all = (q, out = []) => { for (const e of q) if (Array.isArray(e)) out.push(e); return out; };
  const st = all(SCRIPTS.c14a_start_event(ctx(flagsOf(C14A_NEED))));
  const kings = st.filter((q) => q[0] === 'actor' && q[1].startsWith('k0_'));
  assert.equal(kings.length, 4);
  for (const [, id, o] of kings) assert.ok(!isBlocked(lake, Math.floor(o.x), Math.floor(o.y), () => false), `${id} ${o.x},${o.y} は 陸`);
  for (const [ev, fl, map, re, n] of [['c14a_rat_event', [C14A.child], C14A_MAP.store2, /^mz/, 5], ['c14a_piper_event', [C14A.child, C14A.rat], C14A_MAP.store3, /^rl/, 10]]) {
    const q = all(SCRIPTS[ev](ctx(flagsOf(...fl)))), m = MAPS[map], on = new Set();
    for (const e of q) {
      if (!re.test(e[1])) { if (e[0] === 'battle') assert.equal(on.size, 0, '戦いの 前に かたづける'); continue; }
      if (e[0] === 'actor') { on.add(e[1]); assert.ok(C9A_SPECIALS.includes(e[2].sprite), e[2].sprite); }
      if (e[0] === 'remove') on.delete(e[1]);
      if (e[0] === 'move') { assert.ok(on.has(e[1])); for (const [x, y] of e[2]) assert.ok(!isBlocked(m, Math.floor(x), Math.floor(y), () => true), `${e[1]} ${x},${y}`); }
    }
    assert.equal(on.size, 0, 'のこらない');
    assert.equal(new Set(q.filter((e) => e[0] === 'actor' && re.test(e[1])).map((e) => e[1])).size, n);
  }
  const feast = all(SCRIPTS.c14a_feast_event(ctx(flagsOf(C14A.piper))));
  const seats = feast.filter((e) => e[0] === 'followSeats');
  assert.ok(seats[0][1].length >= 5 && seats.at(-1).length === 1, '仲間も 席に つく・さいごに もどす');
});

// ───── 6 ─────
test('どの マップも とける・1マス はばの 曲がりかどが ない・宝箱は 全部 取れる・台で とびらが 開く・場面の マスは よけて 通れない', () => {
  const start = (id) => ({ [C14A_MAP.road]: [ROAD_POS14A.arrive], [C14A_MAP.town]: [TOWN_POS14A.arrive], [C14A_LAKE]: [LAKE_POS13D.view] }[id] || [STORE_POS14A[C14A_STORE_MAPS.indexOf(id)].arrive]);
  const ALLK = C14A_KEY.flatMap((k) => [k.has, k.on]);
  for (const [upto, extra] of [[C14A.start, []], [C14A.open, []], [C14A.child, []], [C14A.child, C14A_KEY.slice(0, 2).flatMap((k) => [k.has, k.on])], [C14A.rat, ALLK], [C14A.piper, ALLK], [C14A.act1, ALLK]]) {
    const has = hasOf([...UP14(upto), ...extra]);
    for (const id of [...C14A_MAP_IDS, C14A_LAKE]) {
      const m = MAPS[id];
      const r = reach(m, start(id), has);
      corners(m, r.ok, `${id} ${upto}`);
      const n = C14A_STORE_MAPS.indexOf(id);
      for (const w of m.warps.filter((q) => condOk(q.show, has))) {
        if (id === C14A_LAKE && w.to.map === id) continue; // 船（島の 中）
        if (id === C14A_LAKE && w.y < 40 && w.y > 1) continue;
        const isUp = STORE_POS14A[n]?.up.some((u) => u.x === w.x && u.y === w.y);
        if (isUp && (!has(C14A_KEY[n].on) || (n === 1 && !has(C14A.rat)))) continue; // とびらの 奥・中ボスの 奥
        assert.ok(seenAt(r, m, w), `${id} ${upto}: ${w.x},${w.y} → ${w.to.map}`);
      }
      // 人・しらべる 物（とびらの 奥で なければ となりに 立てる。いす ごしは 話せる）
      if (id === C14A_LAKE || n >= 0) continue;
      for (const q of m.npcs.filter((v) => condOk(v.show, has))) assert.ok(nextTo(r, m, { x: Math.floor(q.x), y: Math.floor(q.y) }), `${id} ${upto}: ${q.id} と 話せる`);
      const byScript = new Map();
      for (const a of m.actions.filter((v) => condOk(v.show, has))) byScript.set(a.script, (byScript.get(a.script) || false) || nextTo(r, m, a));
      for (const [s, ok] of byScript) assert.ok(ok, `${id} ${upto}: ${s} は しらべられる`);
    }
  }
  // 宝箱は どれも いつか 取れる
  const hasAll = hasOf([...UP14(C14A.act1), ...ALLK]);
  for (const id of C14A_MAP_IDS) {
    const m = MAPS[id], r = reach(m, start(id), hasAll);
    for (const c of m.chests) assert.ok(nextTo(r, m, c), `${id}: ${c.id} は 取れる`);
  }
  // 台の 前は とびらの 奥へ 行けない・物は とびらの 手前に ある・のせると 開く
  for (const [i, id] of C14A_STORE_MAPS.entries()) {
    const m = MAPS[id], P = STORE_POS14A[i], K = C14A_KEY[i];
    const pre = [...UP14(C14A.child), ...C14A_KEY.slice(0, i).flatMap((k) => [k.has, k.on])];
    const r = reach(m, [P.arrive], hasOf(pre));
    assert.ok(seenAt(r, m, P.item) && nextTo(r, m, P.stand), `${id}: 物と 台は 手前`);
    for (const d of P.door) { assert.ok(isBlocked(m, d.x, d.y, hasOf(pre)) && !isBlocked(m, d.x, d.y, hasOf([...pre, K.on])), `${id}: とびら`); }
    const inner = i === 0 ? P.up[0] : { x: P.scene.x, y: P.scene.y };
    assert.ok(!seenAt(r, m, inner) && seenAt(reach(m, [P.arrive], hasOf([...pre, K.on, C14A.rat])), m, inner), `${id}: 台の あと 奥へ`);
    // 場面の マスは よけて 通れない
    if (P.scene) {
      const S = P.scene, ok = (x, y) => !isBlocked(m, x, y, hasAll) && !(x >= S.x && x < S.x + S.w && y >= S.y && y < S.y + S.h);
      const seen = new Set([P.arrive.y * m.w + P.arrive.x]), q = [P.arrive];
      while (q.length) { const p = q.pop(); for (const [dx, dy] of D4) { const x = p.x + dx, y = p.y + dy, k = y * m.w + x; if (!seen.has(k) && ok(x, y)) { seen.add(k); q.push({ x, y }); } } }
      assert.ok(!seen.has(P.boss.y * m.w + P.boss.x), `${id}: 場面の マスを ふまないと ボスへ 行けない`);
    }
  }
  // 魔物: 入口・村には 出ない
  for (const p of [ROAD_POS14A.arrive, ROAD_POS14A.townBack]) assert.ok(MAPS[C14A_MAP.road].zoneAt(p.x, p.y).startsWith('safe'));
  assert.ok(MAPS[C14A_MAP.town].zoneAt(21, 18).startsWith('safe'));
});

// ───── 7 ─────
test('村の「顔」: 長い 食卓の 文は 18・家の 中と 外の 物は 20いじょう・どれも 台本が あって 文が ちがう・夜は かわる・はじめは だれも いない', () => {
  const m = MAPS[C14A_MAP.town];
  assert.equal(new Set(TABLE_TALK_14A).size, 18);
  assert.ok(THINGS_14A.length >= 20, `${THINGS_14A.length}`);
  const used = new Set(m.actions.map((a) => a.script));
  for (const s of used) assert.ok(SCRIPTS[s], s);
  for (let i = 1; i <= 18; i++) assert.ok(used.has(`c14a_table${i}`), `食卓の 文 ${i}`);
  for (const k of THINGS_14A) assert.ok(used.has(`c14a_x_${k}`), `物 ${k}`);
  const x = ctx(flagsOf(...UP14(C14A.open)));
  const texts = [...used].filter((s) => !['c14a_lampseat', 'c14a_bowl'].includes(s)).map((s) => JSON.stringify(SCRIPTS[s](x))).filter((t) => t !== '[]');
  assert.ok(new Set(texts).size === texts.length && texts.length >= 45, `ちがう 文 ${texts.length}`);
  assert.notDeepEqual(SCRIPTS.c14a_table2(x), SCRIPTS.c14a_table2({ ...x, night: true }));
  // ひとりの 子に 会うまでは、だれも いない（屋台も）
  const h = hasOf(UP14(C14A.open));
  assert.equal(m.npcs.filter((n) => condOk(n.show, h)).length, 0);
  assert.ok(m.npcs.filter((n) => condOk(n.show, hasOf(UP14(C14A.child)))).map((n) => n.id).includes('c14a_owan'));
  // 第1幕の あとは、子は いない（たたんだ エプロンだけ）
  const ids = m.npcs.filter((n) => condOk(n.show, hasOf(UP14(C14A.act1)))).map((n) => n.id);
  assert.ok(!ids.includes('c14a_owan') && ids.includes('c14a_apronseat') && ids.includes('c14a_ratman'));
  // 店（屋台）・宿（お代の いらない ベッド）
  assert.ok(SHOPS.c14a_stall.items.length > 10 && SHOPS.c14a_stall.items.every((id) => ITEMS[id]));
  const bed = SCRIPTS.c14a_bed(x);
  assert.ok(JSON.stringify(bed).includes('お代は、いりません') && JSON.stringify(bed, (k, v) => (typeof v === 'function' ? 'fn' : v)).includes('["inn",0,null,"morning"]'));
  // ルーラ・全滅で 目を 覚ます 所（霧が 晴れた あと）
  assert.ok(SEA_PLACES[C14A_MAP.town].need === C14A.open && ruraPlaceIds([C14A_MAP.town], flagsOf(...UP14(C14A.open))).includes(C14A_MAP.town));
});

// ───── 遊ぶ 手 ─────
const at0 = (p) => ({ x: p.x, y: p.y });
async function toShore(bot, o) {
  const V = LAKE_POS13D.view;
  await place(bot, C14A_LAKE, V.x, V.y - 4, 'down', o);
  await walkTo(bot, V.x, V.y - 1, o);
}
// 答えの えらび方: 選たくの 文 → 番号
function answer(bot, map) {
  const orig = bot.onMsg.bind(bot);
  bot.onMsg = (m) => {
    if (m.t === 'script' && !m.spectator) {
      const last = m.steps[m.steps.length - 1];
      if (last?.[0] === 'choice') {
        const k = Object.keys(map).find((t) => String(last[1]).includes(t) || last[2].some((l) => String(l.label ?? l).includes(t)));
        const v = k === undefined ? 0 : map[k];
        bot.choice = Array.isArray(v) ? (v.length > 1 ? v.shift() : v[0]) : v;
      }
    }
    orig(m);
  };
}
const RIGHT = () => ({ '空気を、どこからぬく？': [0, 1, 0], 出す: [0, 1, 0, 1, 1, 1, 1, 1, 0], '何て話す？': [0, 0], 'どれを、もらっていく？': [0, 0, 0], 'パンを、どうする？': [1] });
const GIVER_MAP = Object.fromEntries(C14A_GIFT_KEYS.map((k) => [k, C14A_PLACES[k]]));
async function clues(bot, k, o) {
  const pre = { water: 'w', bread: 'b', lamp: 'l' }[k];
  for (const i of [1, 2, 3]) await talkTo(bot, C14A_PLACES[k], `c14a_${pre}${i}`, bot.choice, o);
}

// ───── 8 ─────
test('おみやげ集め: 得意な 人が いなくても、町を 回れば できる（まちがえても やり直せる）・とちゅうの しるしは 消える・家族の 仲間の 職業でも 話が かわる', async () => {
  const world = fixedWorld(14001);
  const { bot, c } = await player(world, 'ソラ', C14A.start);
  answer(bot, RIGHT());
  const o = { fought: [] };
  for (const [n, k] of ['lamp', 'water', 'bread'].entries()) {
    await talkTo(bot, GIVER_MAP[k], GIFT_GIVER[k], 0, o);
    assert.ok(c.flags[C14A_ASK[k][0]] && !c.flags[C14A_GIFT[k]], `${k}: お願いを 聞いた`);
    await clues(bot, k, o);
    assert.ok(said(bot, '（手掛かり　3／3）'), k);
    await talkTo(bot, GIVER_MAP[k], GIFT_GIVER[k], 0, o);
    assert.ok(c.flags[C14A_GIFT[k]], `${k}: もらった`);
    for (const f of C14A_ASK[k]) assert.ok(!c.flags[f], `${f} は 消える`);
    assert.equal(c.objective, giftsObjective((f) => !!c.flags[f]));
    assert.ok(said(bot, ['一つ目', '二つ目', '三つ目'][n]));
  }
  for (const t of ['くつだけ、ぬれた', '仕返しの、げっぷ', 'これは、これで', '炭に、なった', 'うそだ。いるもん', '一人で食うには、大きすぎるだろ？']) assert.ok(said(bot, t), t);
  // 風の国: 負けても 全滅しない・もう一度
  let lose = 1;
  const w = { fought: o.fought, lose: (id) => id === C14A_GIFT_BATTLE && lose-- > 0 };
  await talkTo(bot, GIVER_MAP.wind, GIFT_GIVER.wind, 0, w);
  assert.ok(o.fought.includes(C14A_GIFT_BATTLE) && !c.flags[C14A_GIFT.wind] && said(bot, '休んで、また来い'), '負けた');
  assert.equal(bot.s.map, GIVER_MAP.wind, 'その 場に いる');
  await talkTo(bot, GIVER_MAP.wind, GIFT_GIVER.wind, 0, w);
  assert.ok(C14A_GIFTS.every((f) => c.flags[f]) && c.flags[C14A.gifts] && c.objective === C14A_OBJ.gifts, '四つ そろった');
  assert.ok(Object.values(C14A_ASK).flat().every((f) => !c.flags[f]));
  // もらった あとは ふつうの 町の 人（みんなで 見る 場面に しない）
  assert.ok(!SCRIPTS.c13a_baker.storyIf(ctx(c.flags)) && SCRIPTS.c13a_baker.storyIf(ctx(flagsOf(...UP14(C14A.start)))));
});

test('おみやげ集め: 字を 読まずに いつも 一番 上を えらんでも、終わる（まちがえた 答えは へる・パンは 3回 しくじると いっしょに 待って くれる）', async () => {
  const world = fixedWorld(14003);
  const { bot, c } = await player(world, 'ソラ', C14A.start, 'warrior', [...C14A_ASK.water, ...C14A_ASK.bread, ...C14A_ASK.lamp, C14A_ASK.wind[0], C14A_ASK.wind[1]]);
  bot.choice = 0;
  for (const k of ['water', 'bread', 'lamp', 'wind']) {
    await talkTo(bot, GIVER_MAP[k], GIFT_GIVER[k], 0, { fought: [] });
    assert.ok(c.flags[C14A_GIFT[k]], k);
  }
  assert.ok(said(bot, 'よし、一緒に見よう。') && c.flags[C14A.gifts]);
});

test('おみやげ集め: 得意な 人（設備屋・料理人・小学校の先生・会社員の 系統）が いれば その場で・自分の やり方', async () => {
  for (const [k, line] of Object.entries({ water: ['setsubiya', 'facility_genius'], bread: ['cook', 'patissier'], lamp: ['elem_teacher', 'schoolkid', 'okan'], wind: ['salaryman', 'setsubiya', 'parttimer'] })) {
    for (const j of line) if (j !== 'patissier') assert.ok(jobLine(GIFT_ROOTS[k]).has(j), `${k}: ${j}`);
  }
  const TXT = { water: '中に、空気がたまって', bread: '小麦粉は、二種類', lamp: '一緒に、絵にかいてみよう', wind: '同じ風で、十回ずつ' };
  for (const [i, [k, job]] of Object.entries({ water: 'setsubiya', bread: 'cook', lamp: 'elem_teacher', wind: 'salaryman' }).entries()) {
    const world = fixedWorld(14010 + i);
    const { bot, c } = await player(world, 'ソラ', C14A.start);
    c.job = job;
    c.jobs[job] = { lv: 1, b: 0 };
    answer(bot, RIGHT());
    await talkTo(bot, GIVER_MAP[k], GIFT_GIVER[k], 0, { fought: [] });
    assert.ok(c.flags[C14A_GIFT[k]] && said(bot, TXT[k]), `${k}: ${job} は その場で`);
  }
});

// ───── 9 ─────
test('家族 2人で 分かれて 同時に おみやげ集め（リーダーが そばに いなくても 進む・フラグは リーダー・同じ 町では 手分けして 手がかり）', async () => {
  const world = fixedWorld(14020);
  const A = await player(world, 'ソラ', C14A.start);
  const B = await player(world, 'ハナ', null);
  await place(B.bot, C14A_LAKE, 27, 38, 'down', {});
  await place(A.bot, C14A_LAKE, 28, 38, 'down', {});
  A.bot.send({ t: 'party', action: 'invite', sid: B.bot.s.id });
  await tickN(world, 2); A.bot.flushQueue(); B.bot.flushQueue();
  B.bot.send({ t: 'party', action: 'accept', from: A.bot.s.id });
  await tickN(world, 2); A.bot.flushQueue(); B.bot.flushQueue();
  const p = world.parties ? [...world.parties.values()].find((q) => q.members.length === 2) : null;
  assert.ok(p && p.leader === A.bot.s.id, '2人の パーティー（リーダーは ソラ）');
  answer(A.bot, RIGHT()); answer(B.bot, RIGHT());
  const oA = { fought: [], bots: [B.bot] }, oB = { fought: [], bots: [A.bot] };
  // ハナは ハーベスタへ・ソラは みなもと湖へ
  await talkTo(A.bot, GIVER_MAP.water, GIFT_GIVER.water, 0, oA);
  await talkTo(B.bot, GIVER_MAP.bread, GIFT_GIVER.bread, 0, oB);
  assert.ok(A.c.flags[C14A_ASK.bread[0]] && !B.c.flags[C14A_ASK.bread[0]], 'フラグは リーダー');
  await clues(B.bot, 'bread', oB);
  await talkTo(B.bot, GIVER_MAP.bread, GIFT_GIVER.bread, 0, oB);
  assert.ok(A.c.flags[C14A_GIFT.bread] && !B.c.flags[C14A_GIFT.bread], 'ハナが もらった パンは リーダーの 物語に');
  await clues(A.bot, 'water', oA);
  await talkTo(A.bot, GIVER_MAP.water, GIFT_GIVER.water, 0, oA);
  assert.ok(A.c.flags[C14A_GIFT.water]);
  // ランプールで 手分け: 1人ずつ べつの 暗い 所へ
  await talkTo(B.bot, GIVER_MAP.lamp, GIFT_GIVER.lamp, 0, oB);
  await talkTo(B.bot, C14A_PLACES.lamp, 'c14a_l1', 0, oB);
  await talkTo(A.bot, C14A_PLACES.lamp, 'c14a_l2', 0, oA);
  await talkTo(B.bot, C14A_PLACES.lamp, 'c14a_l3', 0, oB);
  await talkTo(B.bot, GIVER_MAP.lamp, GIFT_GIVER.lamp, 0, oB);
  assert.ok(A.c.flags[C14A_GIFT.lamp]);
  await talkTo(B.bot, GIVER_MAP.wind, GIFT_GIVER.wind, 0, oB);
  assert.ok(A.c.flags[C14A.gifts] && A.c.objective === C14A_OBJ.gifts, '四つ そろった');
  assert.ok(!C14A_LINE.some((f) => B.c.flags[f]), '手伝った 人の 物語は かわらない');
});

// ───── 10 ─────
async function toWet(bot, o) {
  await walkTo(bot, LAKE_POS14A.out[0].x, LAKE_POS14A.out[0].y, o);
  assert.equal(bot.s.map, C14A_MAP.road, '霧の 道から 谷へ');
  await walkTo(bot, ROAD_POS14A.south[0].x, ROAD_POS14A.south[0].y, o);
  assert.equal(bot.s.map, C14A_MAP.town, '村へ');
  await walkTo(bot, TOWN_POS14A.first.x + 2, TOWN_POS14A.first.y, o);
  await walkTo(bot, TOWN_POS14A.wet.x, TOWN_POS14A.wet.y - 1, o);
  await touch(bot, at0(TOWN_POS14A.wet), bot.choice, o);
}
async function storeFloor(bot, i, o) {
  const P = STORE_POS14A[i];
  await talkTo(bot, C14A_STORE_MAPS[i], `c14a_glint${i + 1}`, 0, o);
  await touch(bot, P.stand, 0, o);
}
test('通し（ひとり）: 湖の 南の 岸（題）→ 四つの 台 → 谷の 道 → だれも いない 村 → ぬれた お皿 → 大倉 1〜3階 → 笛 → 夜の 食卓 → クリア・そのあとの 村', async () => {
  const world = fixedWorld(14030);
  const { bot, c } = await player(world, 'ソラ');
  answer(bot, { 'パンを、どうする？': 1 }); // 「全部、あげる」→ それでも 半分こに なる
  const o = { fought: [] };
  await toShore(bot, o);
  assert.ok(c.flags[C14A.start] && said(bot, '第1幕　霧の向こう') && said(bot, '手ぶらで来ても、いいんだよ'), '場面 0');
  assert.equal(c.objective, giftsObjective(() => false));
  const lake = MAPS[C14A_LAKE];
  assert.equal(effectiveTile(lake, LAKE_POS14A.stands[0].x, LAKE_POS14A.stands[0].y, bot.world.hasFlagFn(bot.s)), T.C14A_PED, '石の 台が 見える');
  for (const f of [...C14A_GIFTS, C14A.gifts]) c.flags[f] = true;
  c.objective = C14A_OBJ.gifts;
  await toShore(bot, o);
  assert.ok(c.flags[C14A.open] && !c.flags[C14A_MARK.put] && said(bot, '持ってお帰り'), '場面 2');
  assert.equal(c.objective, C14A_OBJ.open);
  await toWet(bot, o);
  assert.ok(c.flags[C14A_MARK.seen] && said(bot, 'どのお皿も、ぴかぴかだった') && said(bot, '…所々、音が、足りない。'), 'だれも いない 村');
  assert.ok(c.flags[C14A.child] && said(bot, 'それ、まだ、ふいてないよ') && said(bot, 'だめ。') && said(bot, '半分こって、増えるんだ') && said(bot, '一枚、丁寧に'), '場面 3');
  assert.equal(c.objective, C14A_OBJ.child);
  await talkTo(bot, C14A_MAP.town, 'c14a_owan', 0, o);
  assert.ok(said(bot, 'きみの分は、もう、出してある'));
  await touch(bot, at0(TOWN_POS14A.lamp), 0, o);
  assert.ok(said(bot, '影が、一つ、足りない'));
  await touch(bot, { x: 3, y: 14 }, 0, o);
  assert.ok(said(bot, 'まくら元に、水が一ぱい'), '宿の 朝');
  // 大倉
  await place(bot, C14A_MAP.town, TOWN_POS14A.storeBack.x, TOWN_POS14A.storeBack.y, 'up', o);
  await walkTo(bot, TOWN_POS14A.storeDoor[0].x, TOWN_POS14A.storeDoor[0].y, o);
  assert.equal(bot.s.map, C14A_MAP.store1);
  await touch(bot, STORE_POS14A[0].stand, 0, o);
  assert.ok(!c.flags[C14A_KEY[0].on] && said(bot, '「一人に、一皿」'), '物が ない うちは 開かない');
  await storeFloor(bot, 0, o);
  await walkTo(bot, STORE_POS14A[0].up[0].x, STORE_POS14A[0].up[0].y, o);
  assert.equal(bot.s.map, C14A_MAP.store2);
  await storeFloor(bot, 1, o);
  await walkTo(bot, STORE_POS14A[1].scene.x, 10, o);
  assert.ok(o.fought.includes(C14A_BATTLE.rat) && c.flags[C14A.rat] && said(bot, '「ネズミの分」…'), '場面 4');
  assert.equal(c.objective, C14A_OBJ.rat);
  await walkTo(bot, STORE_POS14A[1].up[0].x, STORE_POS14A[1].up[0].y, o);
  assert.equal(bot.s.map, C14A_MAP.store3);
  await storeFloor(bot, 2, o);
  await walkTo(bot, 13, STORE_POS14A[2].scene.y, o);
  assert.ok(o.fought.includes(C14A_BATTLE.piper) && c.flags[C14A.piper] && said(bot, '…残して、あったのか。') && said(bot, 'その歌、知ってる'), '場面 5');
  assert.ok(c.flags[C14A.act1] && said(bot, 'こんなに、よごれた！') && said(bot, '「まだ…足りない…」') && said(bot, 'クリア！'), '場面 6');
  assert.equal(bot.s.map, C14A_MAP.town);
  assert.equal(c.objective, C14A_OBJ.act1);
  const st = storyPlace(c);
  assert.ok(st.cleared && st.label === '第4部 第3章 第1幕');
  // そのあとの 村（かわった ことば）
  for (const [id, t] of [['c14a_apronseat', '明日の分'], ['c14a_ratman', 'まだ一枚も、わってねえぞ'], ['c14a_koji', '一人分。']]) {
    await talkTo(bot, C14A_MAP.town, id, 0, o);
    assert.ok(said(bot, t), id);
  }
  await touch(bot, { x: TOWN_POS14A.bowl.x, y: TOWN_POS14A.bowl.y - 1 }, 0, o); // いすの 方から
  assert.ok(said(bot, 'ごちそうさま'));
  // 足した しるしは 少ない（引っこしコードを のばさない）
  const mine = Object.keys(c.flags).filter((f) => f.startsWith('c14'));
  assert.ok(mine.length <= 20, `フラグ ${mine.length}: ${mine}`);
});

// ───── 11 ─────
test('負けて やり直し・とちゅうで 切れても 食卓の 前で つづき・前の 幕の さいごから そのまま 第3章の 目標に つながる 形', async () => {
  const world = fixedWorld(14040);
  const ALLK = C14A_KEY.flatMap((k) => [k.has, k.on]);
  const { bot, c } = await player(world, 'ソラ', C14A.rat, 'warrior', ALLK);
  let lose = 1;
  const o = { fought: [], lose: (id) => (id === C14A_BATTLE.piper && lose ? (lose--, true) : false) };
  const S = STORY_SCRIPTS;
  assert.ok(S.has('c14a_wet') && S.has('c14a_piper_event') && !S.has('c13a_baker'), 'みんなで 見る 場面');
  await place(bot, C14A_MAP.store3, 13, STORE_POS14A[2].scene.y + 2, 'up', o);
  await walkTo(bot, 13, STORE_POS14A[2].scene.y, o);
  assert.ok(!c.flags[C14A.piper], 'はじめは 負けた');
  const m0 = bot.msgs.length;
  await place(bot, C14A_MAP.store3, 13, STORE_POS14A[2].scene.y + 1, 'up', o);
  await stepOn(bot, 13, STORE_POS14A[2].scene.y, o);
  assert.ok(c.flags[C14A.act1], '2回めで 勝った');
  if (!BOSS_HINTS[C14A_BATTLE.piper]) assert.ok(!said(bot, '利息だよ', m0), '2回めは 話が 短い');
  // とちゅうで 切れた（ボスに 勝った あと）
  const { bot: b2, c: c2 } = await player(world, 'ハナ', C14A.piper, 'warrior', ALLK);
  await place(b2, C14A_MAP.town, 24, 28, 'up', {});
  await walkTo(b2, 24, 24, {});
  assert.ok(c2.flags[C14A.act1] && said(b2, 'こんなに、よごれた！'), 'つづきから');
  assert.ok(C14A_CHILD === 'オワン' && C14A_ART.child === 'c14a_owan' && TABLES14A.length === 2);
  void play;
});
