// 第78回: 冒険のしおり（shared/world/shiori.js・client/ui/shiori.js。docs/plan-r78-shiori.md）
//   1. はじめたばかり・第3章の とちゅう・第8章まで 進んだ キャラで 物語の 場所・しくみの 数え方・おすすめ
//   2. ネタバレ: まだ 開いて いない しくみ・先の 章の 物・ボスの 名前・幕の 名前を 出さない
//   3. 純粋な 関数（キャラを かえない）・メニューの 入口・文字
import { test } from 'node:test';
import { JOB_QUESTS } from '../public/js/shared/data/job-quests.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { C16A, PART5_C16A_OPEN } from '../public/js/shared/maps/c16a-flags.js';
import { C16B } from '../public/js/shared/maps/c16b-flags.js';
import { C16C } from '../public/js/shared/maps/c16c-flags.js';
import { C16D } from '../public/js/shared/maps/c16d-flags.js';
import { PART5_C17A_OPEN, C17A_LINE } from '../public/js/shared/maps/c17a-flags.js';
import { C17B_LINE } from '../public/js/shared/maps/c17b-flags.js';
import { C17C_LINE } from '../public/js/shared/maps/c17c-flags.js';
import { C17D, C17D_LINE, PART5_C17D_OPEN } from '../public/js/shared/maps/c17d-flags.js';
import { C17D_OBJ } from '../public/js/shared/data/c17d-objective.js';
import { C18A_LINE, PART6_C18A_OPEN } from '../public/js/shared/maps/c18a-flags.js'; // 第6部 第1章 第1幕
import { C18A_OBJ } from '../public/js/shared/data/c18a-objective.js';
import { C18B_LINE, PART6_C18B_OPEN } from '../public/js/shared/maps/c18b-flags.js'; // 第2幕
import { C18C_LINE, PART6_C18C_OPEN } from '../public/js/shared/maps/c18c-flags.js'; // 第3幕
import { C18D_LINE, PART6_C18D_OPEN } from '../public/js/shared/maps/c18d-flags.js'; // 第4幕
import { C18B_OBJ } from '../public/js/shared/data/c18b-objective.js';
import { C18C_OBJ } from '../public/js/shared/data/c18c-objective.js';
import { C18D_OBJ } from '../public/js/shared/data/c18d-objective.js';
import { C19A, PART6_C19A_OPEN } from '../public/js/shared/maps/c19a-flags.js'; // 第6部 第2章 第1幕
import { C19A_MARK } from '../public/js/shared/maps/c19a-names.js';
import { C19A_OBJ } from '../public/js/shared/data/c19a-objective.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import { shioriOf, shioriTracks, shioriRecs, storyPlace, storyNext, trackCount, trackRate, CHAPTERS, TRACK_IDS, REC_MAX } from '../public/js/shared/world/shiori.js';
import { newCharacter } from '../public/js/shared/stats.js';
import { repairChar } from '../public/js/shared/world/save.js';
import { objectiveFromFlags } from '../public/js/shared/data/progress.js';
import { CH3_PROGRESS } from '../public/js/shared/data/story-ch3.js';
import { CH4_PROGRESS } from '../public/js/shared/data/story-ch4.js';
import { CH5_PROGRESS } from '../public/js/shared/data/story-ch5.js';
import { CH6_PROGRESS } from '../public/js/shared/data/story-ch6.js';
import { CH7_PROGRESS } from '../public/js/shared/data/story-c7.js';
import { CH8_PROGRESS } from '../public/js/shared/data/story-c8.js';
import { FAMILY_QUESTS } from '../public/js/shared/data/sidequests-family.js';
import { subQuestHints } from '../public/js/shared/data/subquest-hints.js';
import { ARENA_RANKS } from '../public/js/shared/data/arena.js';
import { MONARENA_RANKS } from '../public/js/shared/data/monarena.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { PHANTOM_ORDER } from '../public/js/shared/data/jobs.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { canLimitBreak } from '../public/js/shared/data/forge.js';
import { checkFile, gameFiles, checkText } from '../tools/kanji-check.mjs';

// ───────────── キャラを 作る（物語の しるしを その 所まで）─────────────
const EARLY = ['p_start', 'p_flower', 'p_attack', 'c1_town', 'c1_mayor', 'c1_wood_quest', 'c1_treant', 'bridge_fixed', 'c1_cave', 'c1_door', 'c1_boss', 'monster_bond',
  'c1_clear', 'c2_start', 'c2_ship', 'c2_port_seen', 'c2_port', 'c2_kraken', 'c2_light', 'c2_tower', 'c2_boss', 'c2_clear'];
const ALL = [...EARLY, ...[CH3_PROGRESS, CH4_PROGRESS, CH5_PROGRESS, CH6_PROGRESS, CH7_PROGRESS, CH8_PROGRESS].flat().map((x) => x[0]).filter((k) => typeof k === 'string')];
const upTo = (last) => Object.fromEntries(ALL.slice(0, ALL.indexOf(last) + 1).map((k) => [k, true]));
function mk(last, more = {}, extra = []) {
  const c = newCharacter({ id: 't', name: 'テスト', look: {}, job: 'warrior' });
  repairChar(c, 't');
  if (last) {
    assert.ok(ALL.includes(last), last);
    c.flags = { ...c.flags, ...upTo(last) };
  }
  for (const k of extra) c.flags[k] = true;
  c.objective = objectiveFromFlags(c);
  return Object.assign(c, more);
}
const ARRIVES = ['c7_arrive', 'c7s_arrive', 'c7i_arrive', 'c8a_arrive', 'c8b_arrive', 'c8c_arrive'];
const begin = () => mk(null);
const mid = () => {
  const c = mk('c3_kanatoko', { level: 30 });
  Object.assign(c.flags, { q_mike_start: true, q_mike_done: true, q_wolf_start: true });
  c.chests = { b1_a: true };
  return c;
};
const lbCand = Object.keys(ITEMS).find((id) => canLimitBreak(id, {}));
const adv = () => mk('c8c_f4', {
  level: 86,
  treasureMaps: [{ seed: 123, lv: 31, map: 'overworld', x: 50, y: 50 }, { seed: 456, lv: 28, map: 'overworld', x: 90, y: 30, found: true }],
  tmClears: 12,
  jobs: { warrior: { lv: 10 }, priest: { lv: 10 }, mage: { lv: 7 } },
  arena: { r: { 1: { n: 1 }, 2: { n: 1 }, 3: { n: 2 } } },
  monArena: { r: { F: { n: 1 }, E: { n: 1 } } },
  medalSpots: Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`s${i}`, true])), medalsGiven: 20, medalRewards: { 5: 1, 10: 1, 15: 1, 20: 1 },
  sd: { best: 23, save: 20, got: [], tries: 4 },
  chests: { b1_a: true, b1_b: true },
  items: lbCand ? [{ id: lbCand, n: 1 }] : [],
}, [...ARRIVES, 'tm_intro', 'q_mike_start', 'q_mike_done', 'q_star_start', 'q_star_done2']);
const T = (s, id) => s.tracks.find((t) => t.id === id);
const ids = (s) => s.tracks.map((t) => t.id);

// ───────────── 1. 3人の キャラ ─────────────
test('始めたばかり: 序章・物語の おすすめ 1つ・開いて いない しくみは 出ない', () => {
  const c = begin();
  const s = shioriOf(c);
  assert.equal(s.story.label, '序章');
  assert.equal(s.story.where, 'ホシフル村');
  assert.ok(s.story.objective && !s.story.end);
  // 職業と 図鑑だけ（いらい・より道・闘技場・宝の地図・ひみつのダンジョン・幻の職業・メダル・宝箱は まだ）
  assert.deepEqual(ids(s), ['jobs', 'zukan']);
  assert.equal(trackCount(T(s, 'jobs')), '0/1');
  assert.equal(s.recs.length, 1);
  assert.equal(s.recs[0].kind, 'story');
  assert.match(s.recs[0].text, /ホシフル村/);
});

test('第3章の 途中: 部・章・名前・開いた しくみの 数え方・おすすめ', () => {
  const c = mid();
  const s = shioriOf(c);
  assert.equal(s.story.label, '第1部 第3章');
  assert.equal(s.story.title, '星の竜がねむる山');
  assert.equal(s.story.where, '鉱山の町カナトコ');
  assert.deepEqual(ids(s), ['side', 'monarena', 'sd', 'jobs', 'zukan', 'chest']);
  // より道: 開いた 物だけ（第1章・第3章の 村と 町）。すんだ 1つ・受けて いる 1つ
  const side = T(s, 'side');
  const open = subQuestHints().filter((q) => !q.board && q.open.every((k) => c.flags[k]));
  assert.equal(side.total, open.length);
  assert.equal(side.now, 1);
  assert.equal(trackCount(side), `1/${open.length}`);
  assert.equal(side.items.find((x) => x.name === '迷子のねこミケ').state, 'done');
  assert.equal(side.items.find((x) => x.name === 'ウルフ退治').state, 'now');
  assert.equal(side.items[0].state, 'now', '受けて いる 物が 上');
  assert.ok(side.items.every((x) => x.where), '場所が ある');
  // モンスター闘技場: 第2章クリアまでの ランク（F・E・D）。F に ちょうせんできる
  const mon = T(s, 'monarena');
  assert.deepEqual(mon.items.map((x) => x.name.slice(0, 5)), ['ランクF「', 'ランクE「', 'ランクD「']);
  assert.equal(mon.items[0].state, 'open');
  assert.equal(mon.items[1].state, 'wait');
  // 宝箱: 開けた ダンジョン（なげきの洞窟）だけ
  assert.deepEqual(T(s, 'chest').items.map((x) => x.name), ['なげきの洞窟']);
  // おすすめ: 物語が 先・より道も 出る・3つまで・場所つき
  assert.equal(s.recs.length, REC_MAX);
  assert.equal(s.recs[0].kind, 'story');
  assert.ok(s.recs.slice(1).every((r) => r.kind === 'side'));
  assert.ok(s.recs.every((r) => r.where), JSON.stringify(s.recs));
  assert.ok(s.recs.some((r) => r.go === 'monarena'));
});

test('第8章まで 進んだ: 第2部 第8章 第3幕・いらい・闘技場・宝の地図・メダル・限界突破', () => {
  const c = adv();
  const s = shioriOf(c);
  assert.equal(s.story.label, '第2部 第8章 第3幕');
  assert.equal(s.story.title, '千年の約束');
  assert.equal(s.story.actTitle, 'くろがねの空中要塞');
  assert.ok(s.story.where);
  for (const id of ['board', 'side', 'arena', 'monarena', 'tmap', 'sd', 'jobs', 'zukan', 'medal', 'chest']) assert.ok(T(s, id), id);
  // お仕事いらい: 職業クエスト 2.0 の はり紙 ＋ 前の お仕事いらいの うち 受けた・おわった 物
  const board = T(s, 'board');
  const old = FAMILY_QUESTS.filter((q) => (q.open || ['c5_clear']).every((k) => c.flags[k]) && (c.flags[q.done] || c.flags[q.start] || c.flags[`fq_take_${q.id}`]));
  assert.equal(board.total, JOB_QUESTS.filter((q) => q.open.every((k) => c.flags[k])).length + old.length);
  assert.match(board.where, /お仕事いらい板/);
  // サファラ闘技場: 物語で 開いた ランクの 数・勝ちぬいた 3つ・つぎは ランク4
  const ar = T(s, 'arena');
  assert.equal(ar.total, ARENA_RANKS.filter((R) => !R.needFlag || c.flags[R.needFlag]).length);
  assert.equal(ar.now, 3);
  assert.equal(ar.items[3].state, 'open');
  assert.equal(ar.items[4].state, 'wait');
  // 宝の地図: ふかさ（いちばん 高い 地図の レベル）・まだ ほって いない 地図
  const tm = T(s, 'tmap');
  assert.equal(trackCount(tm), 'Lv31/45');
  assert.equal(tm.items.length, 2);
  assert.match(tm.note, /12まい/);
  assert.match(tm.note, /カジノの段/);
  // ひみつのダンジョン: 23階 → つぎの 番人は 30階
  assert.equal(trackCount(T(s, 'sd')), '23階');
  assert.equal(T(s, 'sd').total, 30);
  // メダル: 持っている 10 ＋ わたした 20 ＝ 30 ／ つぎの ごほうび
  const md = T(s, 'medal');
  assert.equal(md.now, 30);
  assert.equal(md.total, 25, 'つぎの ごほうびは 25まいで（もう もらえる）');
  assert.ok(s.recs.some((r) => r.go === 'medal'), 'メダル王の ごほうびを おすすめ');
  // 職業: マスター 2つ / ついた 3つ
  assert.equal(trackCount(T(s, 'jobs')), '2/3');
  if (lbCand) assert.equal(T(s, 'limit').items[0].state, 'open');
  // おすすめ: 物語 1つ ＋ より道 2つ。どれも 場所つき・しくみに つながる
  assert.equal(s.recs.length, 3);
  assert.equal(s.recs[0].kind, 'story');
  assert.ok(s.recs.every((r) => r.where && (r.go === 'story' || TRACK_IDS.includes(r.go))), JSON.stringify(s.recs));
});

// ───────────── 2. ネタバレ ─────────────
test('ネタバレ: 先の 章の 名前・しくみ・ボスの 名前が 出ない', () => {
  const later = ['砂の海にしずむ星', '空にうかぶ大地', '時の砂時計', '最初の紋章の勇者たち', '千年の約束', 'お仕事いらい', 'サファラ闘技場', '幻の職業', '伝説の部', '千年前', '宝の地図'];
  const txt = JSON.stringify(shioriOf(mid()));
  for (const w of later) assert.ok(!txt.includes(w), `第3章で「${w}」が 出た`);
  // まだ 開いて いない より道は 名前も 数も 出ない
  const s = shioriOf(mid());
  const shut = subQuestHints().filter((q) => !q.open.every((k) => mid().flags[k]));
  for (const q of shut) assert.ok(!txt.includes(q.name), q.name);
  assert.ok(s.tracks.every((t) => t.items.every((x) => x.state !== 'unknown')));
  // 闘技場の 王者・モンスター闘技場の 王者の 名前は 出さない（第8章でも）
  const all = JSON.stringify(shioriOf(adv()));
  for (const R of ARENA_RANKS) assert.ok(!all.includes(R.champ), R.champ);
  for (const R of MONARENA_RANKS) {
    const sp = R.fights?.[2]?.[0];
    const name = MONSTERS[sp]?.name;
    if (name && name.length >= 3) assert.ok(!all.includes(name), name);
  }
  // 見つけて いない 魔物の 名前は 出さない（図鑑は 数だけ）
  assert.deepEqual(T(shioriOf(adv()), 'zukan').items, []);
});

test('ネタバレ: 幕の 名前は その 幕の 始まりを 見た あと・第7章の 名前は 千年前に 着いた あと', () => {
  // 第8章 第2幕クリアの 直後（まだ 千年前の ミドリナに 着いて いない）
  const c = mk('c8_sky');
  const p = storyPlace(c);
  assert.equal(p.label, '第2部 第8章 第3幕');
  assert.equal(p.actTitle, '');
  c.flags.c8c_arrive = true;
  assert.equal(storyPlace(c).actTitle, 'くろがねの空中要塞');
  // 第7章の はじめ
  const d = mk('c7_start');
  assert.equal(storyPlace(d).label, '第2部 第7章 第1幕');
  assert.equal(storyPlace(d).title, '');
  d.flags.c7_arrive = true;
  assert.equal(storyPlace(d).title, '最初の紋章の勇者たち');
  // 第6章の 第3幕は 文字が 出た 時から
  assert.equal(storyPlace(mk('c6_flow')).actTitle, '星読みの社');
  assert.equal(storyPlace(mk('c6_rion')).actTitle, '');
  assert.equal(storyPlace(mk('c6_rion')).act, 2);
  // 章の クリアの あと（つぎの 章は まだ）
  const e = mk('c4_clear');
  assert.equal(storyPlace(e).label, '第1部 第4章');
  assert.equal(storyPlace(e).cleared, true);
  // 章の 表は 序章から 第8章まで ＋ 第3部 第1章（中の 番号 9。第90回 Z班。表示は「第3部 第1章」・test/ch9-base.test.js）
  // ＋ 第3部 第2章（中の 番号 10。第94回 A班。表示は「第3部 第2章」・test/ch10-act1-a.test.js）
  // ＋ 第3部 第3章（中の 番号 11。第100回 A班。表示は「第3部 第3章」・test/ch11-act1-a.test.js）
  // ＋ 第4部 第1章（中の 番号 12。第120回 Z班。表示は「第4部 第1章」・test/part4-base.test.js）
  assert.deepEqual(CHAPTERS.map((x) => x.n), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, ...(PART5_C16A_OPEN ? [16] : []), ...(PART5_C17A_OPEN ? [17] : []), ...(PART6_C18A_OPEN ? [18] : []), ...(PART6_C19A_OPEN ? [19] : [])]); // 第124回 A班: 第4部 第2章（13）・第150回: 第5部 第1章（15。始まるまで 名前は 出ない）
});

test('ネタバレ: 幻の職業は 知って いる 物だけ 名前・ほかは ？？？。職業は ついた 物だけ', () => {
  const c = adv();
  const id = PHANTOM_ORDER[0];
  c.jobs[id] = { lv: 1 };
  const s = shioriOf(c);
  const ph = T(s, 'phantom');
  assert.ok(ph, '幻の職業に ついた ことが あれば 出る');
  assert.equal(ph.total, PHANTOM_ORDER.length);
  assert.equal(ph.now, 1);
  assert.equal(ph.items.filter((x) => x.name === '？？？').length, PHANTOM_ORDER.length - 1);
  assert.ok(ph.items.filter((x) => x.state === 'unknown').every((x) => !x.where && !x.right));
  // 職業の 一覧は ついた ことの ある 職業だけ
  assert.equal(T(s, 'jobs').total, Object.keys(c.jobs).length);
  // 幻の職業を 知らない 人には 出さない
  assert.equal(T(shioriOf(adv()), 'phantom'), undefined);
});

// ───────────── 3. おすすめの きまり ─────────────
test('おすすめ: 第5部 第3章の 朝の あとは「続きは アップデートを 待とう」（朝の 前の 段は どれも 続きが ある）。目標が つぎの 章の 文に かわれば また 出る（第6部が 開いて いれば 第6部への 案内。終わりは 開いて いる いちばん 新しい 幕の 題の あと）', { skip: !PART5_C17D_OPEN }, () => {
  const five = [...C17A_LINE, ...C17B_LINE, ...C17C_LINE, ...C17D_LINE], line = [...five, ...(PART6_C18A_OPEN ? C18A_LINE : []), ...(PART6_C18B_OPEN ? C18B_LINE : []), ...(PART6_C18C_OPEN ? C18C_LINE : []), ...(PART6_C18D_OPEN ? C18D_LINE : []), ...(PART6_C19A_OPEN ? [C19A_MARK.neta, C19A.start, C19A_MARK.umi, C19A_MARK.t1, C19A_MARK.t5, C19A.taneBoss, C19A.tane, C19A_MARK.a1, C19A_MARK.a3, C19A.ameBoss, C19A.ame, C19A.act1] : [])], base = [...STORY_STEPS, ...C15D_LINE, ...[C16A, C16B, C16C, C16D].flatMap((x) => Object.values(x))].filter((f) => !line.includes(f));
  const at = (n) => { const c = adv(); c.flags = { ...c.flags, ...Object.fromEntries([...base, ...line.slice(0, n)].map((f) => [f, true])) }; c.objective = objectiveFromFlags(c); return c; };
  assert.equal(five.at(-1), C17D.morning);
  if (PART6_C18A_OPEN) { const c = at(five.length); assert.equal(c.objective, C18A_OBJ.go); assert.ok(storyNext(c).where && storyNext(c).hint); assert.equal(storyPlace(c).label, '第5部 第3章', '第6部の 名前は まだ 出ない'); }
  for (let n = 0; n < line.length; n++) { const c = at(n); assert.equal(storyNext(c).end, false, `${line[n - 1]} ${c.objective}`); assert.equal(shioriRecs(c)[0].kind, 'story', line[n - 1]); }
  const c = at(line.length), s = shioriOf(c);
  assert.equal(c.objective, PART6_C19A_OPEN ? C19A_OBJ.act1 : PART6_C18D_OPEN ? C18D_OBJ.act4 : PART6_C18C_OPEN ? C18C_OBJ.act3 : PART6_C18B_OPEN ? C18B_OBJ.act2 : PART6_C18A_OPEN ? C18A_OBJ.act1 : C17D_OBJ.walk); assert.equal(s.story.end, true); assert.ok(s.story.hint); assert.ok(s.recs.length && s.recs.every((r) => r.kind === 'side'));
  c.objective = 'つぎの章へ行こう'; assert.equal(storyNext(c).end, false);
});
test('おすすめ: 物語が 先に 終わって いる ときは 寄り道だけ 3つまで・同じ しくみは 1つ', () => {
  const c = adv();
  c.objective = '第3章クリア！自由に冒険しよう（続きはアップデートで！）';
  assert.equal(storyNext(c).end, true);
  const r = shioriRecs(c);
  assert.ok(r.length <= REC_MAX && r.length >= 2);
  assert.ok(r.every((x) => x.kind === 'side'));
  assert.equal(new Set(r.map((x) => x.go)).size, r.length);
  // 報告できる たのまれごとが いちばん 先
  const d = mid();
  d.flags.q_mike_done = false;
  d.flags.q_mike_found = true;
  const r2 = shioriRecs(d);
  assert.equal(r2[1].go, 'side');
  assert.match(r2[1].text, /迷子のねこミケ.*報告/);
  assert.equal(r2[1].where, 'ルミナの町');
});

test('数え方: 数と 棒・キャラを かえない', () => {
  assert.equal(trackCount({ now: 3, total: 12, unit: 'こ' }), '3/12');
  assert.equal(trackCount({ now: 5, total: null, unit: 'しゅ' }), '5しゅ');
  assert.equal(trackRate({ now: 3, total: 12 }), 0.25);
  assert.equal(trackRate({ now: 30, total: 12 }), 1);
  assert.equal(trackRate({ now: 3, total: 0 }), 0);
  for (const c of [begin(), mid(), adv()]) {
    const before = JSON.stringify(c);
    shioriOf(c);
    shioriTracks(c);
    assert.equal(JSON.stringify(c), before);
  }
  // こわれた キャラ・空でも うごく
  assert.doesNotThrow(() => shioriOf({}));
  assert.doesNotThrow(() => shioriOf(null));
});

// ───────────── 4. メニューの 入口・文字 ─────────────
const src = (p) => fs.readFileSync(new URL(`../public/js/${p}`, import.meta.url), 'utf8');
test('メニュー: 入口は 1つ（MAIN・見本・選ぶ）。画面は ui/shiori.js・CSS は r78-shiori-css.js', () => {
  const menu = src('client/ui/menu.js');
  assert.match(menu, /\{ label: '冒険のしおり', value: 'shiori' \}/);
  assert.match(menu, /case 'shiori': this\.main\.append\(shioriPreview\(this\)\)/);
  assert.match(menu, /return openShiori\(this\)\.then/);
  assert.equal((menu.match(/shiori/gi) || []).length <= 10, true, 'menu.js を さわる 所は 小さく');
  const ui = src('client/ui/shiori.js');
  assert.match(ui, /import '\.\/r78-shiori-css\.js'/);
  assert.match(ui, /new ListMenu/);
  assert.match(ui, /onCancel/);
  const css = src('client/ui/r78-shiori-css.js');
  assert.match(css, /orientation: portrait/);
  assert.match(css, /overflow-x: hidden/);
});

test('文字: しおりの ファイルは 使ってよい漢字だけ・スペースなし・ひらがなのまま 0。作った 文も', () => {
  const files = ['shared/world/shiori.js', 'client/ui/shiori.js', 'client/ui/r78-shiori-css.js'].map((f) => gameFiles().find((g) => g.endsWith('/public/js/' + f)));
  assert.ok(files.every(Boolean), 'gameFiles() に 入っている');
  const bad = [];
  for (const f of files) for (const p of checkFile(f)) bad.push(`${f.split('/').pop()}:${p.line} [${p.kind} ${p.detail}] ${p.text}`);
  for (const c of [begin(), mid(), adv()]) {
    const s = shioriOf(c);
    const texts = [s.story.label, ...s.recs.map((r) => r.text), ...s.tracks.flatMap((t) => [t.name, t.note, ...t.items.map((x) => x.right)])];
    for (const t of texts) for (const p of checkText(t || '')) if (p.kind !== 'space') bad.push(`[${p.kind} ${p.detail}] ${t}`);
  }
  assert.deepEqual(bad, []);
});

// 第5部 第2章: 今の 章・幕の 名前（2つの 山は すきな じゅん。始めて いて まだ 終わって いない 山）
test('しおり: 第5部 第2章の 章と 幕（山は どちらが 先でも）', { skip: !PART5_C16A_OPEN }, () => {
  const at = (...f) => { const p = storyPlace({ flags: Object.fromEntries(['c15a_start', 'c15b_start', 'c15c_start', 'c15d_start', 'c15_act4', 'c15_clear', ...f].map((k) => [k, true])) }); return `${p.label}｜${p.title}｜${p.actTitle}｜${p.cleared ? 1 : 0}`; };
  assert.equal(at(), '第5部 第1章 第4幕｜初めての足跡｜大あごの王｜1');
  assert.equal(at(C16A.start), '第5部 第2章 第1幕｜燃える氷｜熱いおとなり、寒いおとなり｜0');
  const one = [C16A.start, C16A.act1];
  assert.equal(at(...one), '第5部 第2章 第1幕｜燃える氷｜熱いおとなり、寒いおとなり｜1');
  assert.equal(at(...one, C16C.start), '第5部 第2章 第3幕｜燃える氷｜氷の山｜0');
  assert.equal(at(...one, C16C.start, C16C.act3, C16B.start), '第5部 第2章 第2幕｜燃える氷｜火の山｜0');
  const two = [...one, C16B.start, C16B.act2, C16C.start, C16C.act3];
  assert.equal(at(...two), '第5部 第2章 第3幕｜燃える氷｜氷の山｜1');
  assert.equal(at(...two, C16D.start), '第5部 第2章 第4幕｜燃える氷｜燃える氷｜0');
  assert.equal(at(...two, C16D.start, C16D.act4), '第5部 第2章｜燃える氷｜燃える氷｜1');
});
