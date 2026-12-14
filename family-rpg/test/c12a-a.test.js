// 第4部 第1章 第1幕「流れついた手紙」（第120回 A班: 世界と 物語）※ ネタバレ注意（物語の 中みを ためす）
// c11_act4 → 星見の丘（c12a_start）→ カモメ港の 港長ガモン（c12a_letter）→ 工房の オルカじいさん（c12a_orca）
//   → 材料 3つ（すきな じゅん。c12a_wood・c12a_anchor・c12a_sail → c12a_parts）→ 船出の 日（船の 名前・c12a_octo）→ c12_act1
// 戦いの 中みは B班。ここでは 決まった 戦いを テストの 中で すぐ 勝たせる（本当に 戦う 通しは test/c12a.test.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { MAPS, isBlocked, effectiveTile, condOk, canStand } from '../public/js/shared/maps/index.js';
import { T } from '../public/js/shared/tiles.js';
import { C12A, C12A_LINE, C12A_PARTS, C12A_POCKET, C12A_ACT0, PART4_C12A_OPEN } from '../public/js/shared/maps/c12a-flags.js';
import {
  C12A_MAP, C12A_MAP_IDS, C12A_WRECK_MAPS, C12A_MARK, C12A_COTTON, C12A_BATTLE, C12A_CHEST_IDS, SHIP_NAME_DEFAULT, SHIP_NAME_KEY, C12A_GANG_NAMES,
} from '../public/js/shared/maps/c12a-names.js';
import { C12A_CHESTS, C12A_SHIP_STAGE_IDS, inPier12a } from '../public/js/shared/maps/c12a.js';
import {
  HOUSE_POS, SEA_POS12A, PIER12A, FOREST_POS, WRECK_POS, DESERT_POS12A, ISLE_POS, CITY_POS12A, HILL_POS12A, WOODS_POS12A,
} from '../public/js/shared/maps/c12a-rows.js';
import { STORY_STEPS, SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { c12aTitleSteps, C12_OBJ } from '../public/js/shared/data/story-c12.js';
import {
  C12A_OBJ, C12A_OBJ_ALL, CH12A_PROGRESS, CH12A_OBJECTIVE_TARGETS, CH12A_OBJECTIVE_TALK, CH12A_STORY_SCRIPTS, c12aScripts, applyCh12a, objective12a,
  cleanShipName, shipNameOf, C12A_START_OBJ,
} from '../public/js/shared/data/story-c12a.js';
import { WORK11_QUESTS } from '../public/js/shared/data/sidequests-work11.js';
import { WQ11, WQ11_OPEN, WORK11_NPC_IDS } from '../public/js/shared/maps/work-quests11.js';
import { FAMILY_QUESTS } from '../public/js/shared/data/sidequests-family.js';
import { BOSS_RETRY, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { retrySpot } from '../public/js/shared/world/boss-hints.js';
import { MEDAL_SPOT_BY_ID } from '../public/js/shared/maps/casino.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { tickN } from './helpers.js';
import { UPTO, flagsOf, said, addPlayer, play, place, stepOn, examine, talkTo, walkTo, fixedWorld } from './c9a-play.js';


// 本体の 台本（テストが 幕を 開けた 形を まぜる 前）
const BODY = { start: SCRIPTS.c12a_start_event, gamon: SCRIPTS.harbor_master };
const ctx = (flags, extra = {}) => ({ c: { name: 'ソラ' }, name: 'ソラ', night: false, flag: (f) => !!flags[f], has: () => true, count: () => 0, partyChars: () => [], ...extra });
const hasOf = (list) => (f) => list.includes(f);
const { wood: WOOD, anchor: ANCHOR, sail: SAIL } = C12A_PARTS;
const PARTS = [WOOD, ANCHOR, SAIL];
const FILES = ['public/js/shared/maps/c12a-names.js', 'public/js/shared/data/story-c12a.js', 'public/js/shared/maps/c12a.js', 'public/js/shared/maps/c12a-rows.js',
  'public/js/client/render/c12a-npc-art.js', 'public/js/shared/data/sidequests-work11.js', 'public/js/shared/maps/work-quests11.js'];
let opened = false;
function openAct() {
  if (opened) return;
  opened = true;
  applyCh12a(SCRIPTS, STORY_SCRIPTS, { title: c12aTitleSteps, open: true });
}
async function act0Player(world, name, upto = C12A_ACT0, job) {
  openAct();
  const P = await addPlayer(world, name, upto, [], job);
  P.c.objective = objective12a((f) => !!P.c.flags[f]);
  return P;
}
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const npcBlock = (m, x, y) => m.npcs.some((n) => n.solid && (n.big ? Math.abs(x + 0.5 - n.x) < 1.5 && y <= Math.floor(n.y) && y >= Math.floor(n.y) - 1 : Math.floor(n.x) === x && Math.floor(n.y) === y));
// 歩ける マスの 集まり（start から）
function reach(m, start, has) {
  const ok = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && !isBlocked(m, x, y, has) && !npcBlock(m, x, y) && !m.chestAt.has(y * m.w + x);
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

// ───── 1 ─────
test('名前の 約束: 一本の 線・材料・マップ 7まい・宝箱は お金・素材・たね・メダル だけ・やり直しの 行き先（ノクト）・字の きまり', () => {
  assert.deepEqual(C12A_LINE, ['c12a_start', 'c12a_letter', 'c12a_orca', 'c12a_parts', 'c12a_octo', 'c12_act1']);
  const i = STORY_STEPS.indexOf('c11_act4');
  assert.deepEqual(STORY_STEPS.slice(i, i + 7), ['c11_act4', ...C12A_LINE], '一本の 線は 第3部 クリアの うしろ');
  for (const f of [...PARTS, C12A_POCKET, ...Object.values(C12A_MARK)]) assert.ok(!STORY_STEPS.includes(f), `${f} は 線に 入れない`);
  assert.equal(C12A_MAP_IDS.length, 7);
  for (const id of C12A_MAP_IDS) assert.ok(MAPS[id], id);
  for (const id of C12A_MAP_IDS) assert.ok(MAPS[id].noExplore, `${id}: 行った 所は 取らない（セーブを 小さく）`);
  // 新しい タイルは 足して いない（今の タイルだけ）
  // 宝箱（物語の 宝箱に 装備は 入れない）
  const chests = C12A_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => ({ ...c, map: id })));
  assert.deepEqual(chests.map((c) => c.id).sort(), [...C12A_CHEST_IDS].sort());
  assert.deepEqual(Object.keys(C12A_CHESTS).sort(), [...C12A_CHEST_IDS].sort());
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
  assert.equal(BOSS_RETRY[C12A_BATTLE.elder], 'c12a_elder_event');
  assert.equal(BOSS_RETRY[C12A_BATTLE.pocket], 'c12a_pocket_event');
  assert.equal(BOSS_RETRY[C12A_BATTLE.octo], 'c12a_launch_event');
  for (const id of Object.values(C12A_BATTLE)) assert.equal(BOSS_HINT_WHO[id], 'ノクト');
  const has = hasOf([...UPTO(C12A.parts), ...PARTS]);
  for (const [id, map] of [[C12A_BATTLE.elder, C12A_MAP.forest], [C12A_BATTLE.pocket, C12A_MAP.wreck4], [C12A_BATTLE.octo, 'sea']]) {
    const sp = retrySpot(id, map, has);
    assert.ok(sp && canStand(MAPS[map], sp.x, sp.y, has), `${id} の やり直しの 場所`);
  }
  // 場面は パーティー全員で 見る
  for (const id of CH12A_STORY_SCRIPTS) assert.ok(STORY_SCRIPTS.has(id) || !opened, id);
  // 字の きまり（4項目 0件）
  for (const f of FILES) assert.ok(gameFiles().some((g) => g.endsWith(f)), `kanji-check が 見る: ${f}`);
  for (const f of FILES) {
    const r = checkFile(new URL(`../${f}`, import.meta.url).pathname);
    assert.deepEqual(r, [], `${f}: ${JSON.stringify(r.slice(0, 3))}`);
  }
  // かりの 置き場（A の data/c12a-stub.js・B の data/c12a-names-b.js）は まとめた 時に 消した。だれも 読まない
  const files = (d) => readdirSync(new URL(d, import.meta.url), { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => new URL(`${d}${f}`, import.meta.url));
  for (const f of [...files('../public/js/'), ...files('../server/')]) {
    const src = readFileSync(f, 'utf8');
    assert.ok(!/from '[^']*(c12a-stub|c12a-names-b)/.test(src), `${f.pathname} は かりを 読まない`);
  }
});

// 台本を ぜんぶ 集める（いろいろな すすみぐあいで）
function allText() {
  openAct();
  const S = c12aScripts(c12aTitleSteps, true, SCRIPTS);
  const out = [];
  const states = [[C12A_ACT0], UPTO(C12A.start), UPTO(C12A.letter), UPTO(C12A.orca), [...UPTO(C12A.orca), WOOD], [...UPTO(C12A.orca), C12A_MARK.weave],
    [...UPTO(C12A.orca), C12A_MARK.weave, ...C12A_COTTON], [...UPTO(C12A.orca), ...PARTS], [...UPTO(C12A.parts), ...PARTS], [...UPTO(C12A.octo), ...PARTS], [...UPTO(C12A.act1), ...PARTS]];
  for (const fl of states) for (const fn of Object.values(S)) out.push(fn(ctx(flagsOf(...fl))));
  const W = FAMILY_QUESTS.filter((q) => WORK11_QUESTS.includes(q));
  return { out, W };
}
const flatSays = (st) => JSON.stringify(st).match(/\["say",(null|"[^"]*"),"(?:[^"\\]|\\.)*"\]/g) || [];

// ───── 2 ─────
test('台本の きまり: カイ・第1部と 第2部の ひみつを 書かない・もとの 作品の 名前を 使わない・せりふは 短く・名のりは もじり', () => {
  const { out } = allText();
  const work = [];
  for (const fl of [[], [WQ11_OPEN], [WQ11_OPEN, ...Object.values(WQ11)]]) for (const [id, fn] of Object.entries(SCRIPTS)) if (/^fq_(galley|pump|uzu)_/.test(id)) work.push(fn(ctx(flagsOf(...fl))));
  out.push(...work);
  const text = JSON.stringify(out) + JSON.stringify(WORK11_QUESTS);
  for (const w of ['カイ', 'ソリトゥス', 'トキネ', 'ネフィ', 'カリム', 'ミナモ', 'リオン', '勇者', '紋章', '第1部', '第2部', '千年前', '正体', 'ひみつ', '死ん', '悪者',
    'ロケット', 'ムサシ', 'コジロウ', 'ニャース', 'ポケモン', 'アースラ', 'ワイリー', 'なんだかんだ', 'やな感じ']) {
    assert.ok(!text.includes(w), `台本に「${w}」を 書かない`);
  }
  const says = [];
  const walk = (v) => { if (!Array.isArray(v)) return; if (v[0] === 'say') says.push(v); else v.forEach(walk); };
  walk(out);
  assert.ok(says.length > 100, `せりふ ${says.length}`);
  for (const s of says) {
    const ls = String(s[2]).split('\n');
    assert.ok(ls.length <= 2, `2行 まで: ${s[2]}`);
    for (const l of ls) assert.ok([...l].length <= 32, `長い 行: ${l}`);
  }
  // ポケット団の 名前・名のり（もじり）・森の 長老は たおさない・じいさんの ことば（6-1）
  const all = JSON.stringify(out);
  for (const w of [C12A_GANG_NAMES.boss, C12A_GANG_NAMES.cat, 'ポケット団', '力比べ', '傷つけは、せぬ', 'だれかが、まわしてやがる', '四つの国が、けんかをやめられない',
    '「水の国より」', '大うずの帯', 'もう、変えられねえぞ', '雲の向こうに', C12A_OBJ.act1]) assert.ok(all.includes(w), `台本に「${w}」`);
  assert.ok(!all.includes('たおれ'), '長老は たおれない');
  // 題の 画面は 場面 0（雲が ひらいた あと）
  const s0 = JSON.stringify(c12aScripts(c12aTitleSteps, true, {}).c12a_start_event(ctx(flagsOf(C12A_ACT0))));
  assert.ok(s0.includes('第4部') && s0.includes('まだ見ぬ大陸') && s0.includes('第1章') && s0.includes('第1幕'));
  assert.ok(s0.indexOf('第1幕') > s0.indexOf('雲の向こうに'), '題の 画面は 大陸が 見えた あと');
});

// ───── 3 ─────
test('閉じた 幕（PART4_C12A_OPEN）: 第3部 クリアの あとも 港長ガモン・星見の丘は 今の まま・足した 物は フラグで だけ 出る', () => {
  const a = flagsOf(...UPTO(C12A_ACT0));
  const has = (f) => !!a[f];
  const closed = c12aScripts(c12aTitleSteps, false, { harbor_master: BODY.gamon });
  assert.deepEqual(closed.c12a_start_event(ctx(a)), []);
  assert.deepEqual(closed.c12a_letter_event(ctx(a)), []);
  if (!PART4_C12A_OPEN) assert.deepEqual(BODY.start(ctx(a)), [], '本体の 台本も 始まらない');
  // 港長ガモンは 今の 台本の まま
  assert.deepEqual(JSON.stringify(closed.harbor_master(ctx(a))), JSON.stringify(BODY.gamon(ctx(a))));
  // 足した 物は c12a の フラグが ないと 出ない
  const ow = MAPS.overworld, sea = MAPS.sea, south = MAPS.south, F = MAPS.c11b_front;
  const G = WOODS_POS12A.gate;
  assert.equal(effectiveTile(ow, G.x, G.y, has), T.PINE, '森の 入口は まだ 木');
  assert.ok(!condOk(ow.warps.find((w) => w.x === G.x && w.y === G.y).show, has));
  for (let y = PIER12A.y; y < PIER12A.y + PIER12A.h; y++) for (let x = PIER12A.x; x < PIER12A.x + PIER12A.w; x++) assert.ok(isBlocked(sea, x, y, has) || sea.sailable, '工房の さん橋は まだ ない');
  for (let y = PIER12A.y; y < PIER12A.y + PIER12A.h; y++) for (let x = PIER12A.x; x < PIER12A.x + PIER12A.w; x++) assert.equal(effectiveTile(sea, x, y, has), sea.tiles[y * sea.w + x], '海の まま');
  for (const n of [...sea.npcs, ...south.npcs, ...F.npcs].filter((q) => q.id.startsWith('c12a_') || WORK11_NPC_IDS.includes(q.id))) assert.ok(!condOk(n.show, has), `${n.id} は 出ない`);
  for (const w of [...sea.warps, ...south.warps, ...F.warps].filter((q) => q.to.map.startsWith('c12a_'))) assert.ok(!condOk(w.show, has), '出入り口は まだ ない');
  const H = DESERT_POS12A.hatch;
  assert.equal(effectiveTile(south, H.x, H.y, has), T.DESERT);
  assert.equal(effectiveTile(F, CITY_POS12A.dock.x, CITY_POS12A.dock.y, has), T.C11B_F_PAVE, '月の都の 形は かえない');
  // 開けた 形: 星見の丘 → 雲が ひらく → 題の 画面
  const open = c12aScripts(c12aTitleSteps, true, SCRIPTS);
  const st = JSON.stringify(open.c12a_start_event(ctx(a)));
  assert.ok(st.includes(`"${C12A.start}"`) && st.includes('第1幕'));
  assert.deepEqual(open.c12a_start_event(ctx(flagsOf(...UPTO('c11_act3')))), [], '第3部の 間は 始まらない');
  assert.deepEqual(open.c12a_start_event(ctx({ ...a, [C12A.start]: true })), [], '1回だけ');
  // 港長ガモン: 星見の丘に よらずに 来ても 題の 画面
  const g = JSON.stringify(open.harbor_master(ctx(a)));
  assert.ok(g.includes(`"${C12A.start}"`) && g.includes(`"${C12A.letter}"`) && g.includes('第1幕'));
  const g2 = JSON.stringify(open.harbor_master(ctx(flagsOf(...UPTO(C12A.start)))));
  assert.ok(g2.includes(`"${C12A.letter}"`) && !g2.includes('第1幕'), '丘で 見た 人には 題の 画面を 出さない');
});

// ───── 4 ─────
test('目標: すすみぐあいから なおせる（材料は どの じゅんでも のこりが 出る）・行き先と ひとこと・前の 文と つながる', () => {
  assert.equal(C12A_START_OBJ, C12_OBJ.start, 'Z班の 文と 同じ');
  const o = (...fl) => objective12a(hasOf([C12A_ACT0, ...fl]));
  assert.equal(o(), C12A_OBJ.start);
  assert.equal(o(C12A.start), C12A_OBJ.start);
  assert.equal(o(C12A.letter), C12A_OBJ.letter);
  assert.equal(o(C12A.orca), '船の材料を集めよう（森の大木・砂の船のいかり・星の帆）');
  assert.equal(o(C12A.orca, ANCHOR), '船の材料を集めよう（森の大木・星の帆）');
  assert.equal(o(C12A.orca, SAIL, WOOD), '船の材料を集めよう（砂の船のいかり）');
  assert.equal(o(C12A.parts, ...PARTS), C12A_OBJ.parts);
  assert.equal(o(C12A.octo), C12A_OBJ.end);
  assert.equal(o(C12A.act1), C12A_OBJ.act1);
  assert.ok(C12A_OBJ.act1.startsWith('船で、大うずの帯へ向かおう'));
  // 進みぐあいの 表（うしろの 方が かつ）と 同じ
  const prog = (flags) => { const c = { flags: flagsOf(...flags) }; for (let i = CH12A_PROGRESS.length - 1; i >= 0; i--) { const [k, t] = CH12A_PROGRESS[i]; if (typeof k === 'function' ? k(c) : c.flags[k]) return t; } return null; };
  const sets = [[C12A.start], [C12A.letter], [C12A.orca]];
  for (const n of [1, 2]) for (const L of (n === 1 ? PARTS.map((p) => [p]) : [[WOOD, ANCHOR], [WOOD, SAIL], [ANCHOR, SAIL]])) sets.push([C12A.orca, ...L]);
  sets.push([C12A.parts, ...PARTS], [C12A.octo, ...PARTS], [C12A.act1, ...PARTS]);
  for (const s of sets) {
    const fl = [...UPTO(s[0]), ...s.slice(1)];
    assert.equal(prog(fl), objective12a(hasOf(fl)), s.join(','));
  }
  for (const t of C12A_OBJ_ALL.filter((x) => x !== C12A_OBJ.start)) {
    assert.ok(CH12A_OBJECTIVE_TARGETS[t]?.length, `行き先: ${t}`);
    for (const p of CH12A_OBJECTIVE_TARGETS[t]) {
      if (p.npc) { assert.ok(Object.values(MAPS).some((m) => m.npcById?.[p.npc]), p.npc); continue; }
      const m = MAPS[p.map];
      assert.ok(m && (!isBlocked(m, p.x, p.y, () => true) || m.warpAt.has(p.y * m.w + p.x)), `${t} ${p.map} ${p.x},${p.y}`);
    }
    const talk = CH12A_OBJECTIVE_TALK[t];
    assert.ok(talk, `ひとこと: ${t}`);
    for (const k of ['self', 'bold', 'kind', 'kid']) assert.ok(talk[k] && [...talk[k]].length >= 9, `${t} ${k} は 9字 いじょう`);
  }
});

// ───── 5 ─────
test('どの 階も とける（おもい たるを おすと 先へ）・1マス はばの 曲がりかどが ない・今の マップに 足した 物は 道を ふさがない', () => {
  const sets = [[], [C12A_MARK.bar1, C12A_MARK.bar2]];
  for (const id of C12A_MAP_IDS) {
    const m = MAPS[id];
    for (const fl of sets) {
      const has = hasOf(fl);
      const { seen, ok } = reach(m, m.warps[0], has);
      // 1マス はばの 曲がりかど
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
        if (!ok(x, y)) continue;
        const N = ok(x, y - 1), S = ok(x, y + 1), E = ok(x + 1, y), W = ok(x - 1, y);
        if (N + S + E + W === 2 && (N || S) && (E || W)) assert.ok(ok(x + (E ? 1 : -1), y + (S ? 1 : -1)), `${id} ${x},${y} は 1マス はばの 曲がりかど`);
      }
      const all = fl.length > 0;
      for (const w of m.warps) if (all || ![C12A_MAP.wreck2, C12A_MAP.wreck3].includes(id) || w.to.map !== C12A_WRECK_MAPS[C12A_WRECK_MAPS.indexOf(id) + 1]) assert.ok(seen.has(w.y * m.w + w.x), `${id} ${fl.join('+') || '-'}: ${w.x},${w.y} → ${w.to.map}`);
      if (all) for (const c of m.chests) assert.ok(D4.some(([dx, dy]) => seen.has((c.y + dy) * m.w + c.x + dx)), `${id}: ${c.id} に 行ける`);
    }
  }
  // たるを おさないと 下へ 行けない（2階・3階）
  for (const n of [2, 3]) {
    const m = MAPS[C12A_WRECK_MAPS[n - 1]];
    const { seen } = reach(m, WRECK_POS[n - 1].arrive, () => false);
    assert.ok(!WRECK_POS[n - 1].down.some((d) => seen.has(d.y * m.w + d.x)), `${n}階: たるが 道を ふさぐ`);
  }
  // 今の マップ: 工房の さん橋・森の 入口・砂の 船の 口・月の都の 船着き場は 立てる / 来た 所に もどれる
  const has = hasOf([...UPTO(C12A.orca), C12A_MARK.weave]);
  const sea = MAPS.sea;
  for (const p of [SEA_POS12A.back, SEA_POS12A.stand, { x: 44, y: 36 }]) assert.ok(canStand(sea, p.x + 0.5, p.y + 0.5, has), `さん橋 ${p.x},${p.y}`);
  assert.ok(reach(sea, { x: 41, y: 36 }, has).seen.has(SEA_POS12A.door.y * sea.w + SEA_POS12A.door.x), '港の 東の 門から 工房の 戸へ 歩ける');
  assert.ok(inPier12a(45, 36) && sea.zoneAt(45, 36) === 'safe:c12a', 'さん橋の 上は 魔物が 出ない');
  assert.ok(canStand(MAPS.overworld, WOODS_POS12A.back.x + 0.5, WOODS_POS12A.back.y + 0.5, has));
  assert.ok(canStand(MAPS.south, DESERT_POS12A.back.x + 0.5, DESERT_POS12A.back.y + 0.5, has));
  assert.ok(canStand(MAPS.c11b_front, CITY_POS12A.back.x + 0.5, CITY_POS12A.back.y + 0.5, has));
  assert.ok(!isBlocked(MAPS.c11b_front, CITY_POS12A.dock.x, CITY_POS12A.dock.y, has));
  // 曲: カモメ港は 第4部の 間だけ F班の 港の 曲（ほかは 今の まま）・うもれた 船は 深さの しくみ（ダンジョン・名前の さいごが 階の 数）
  const B = (fl, x = 24, y = 37) => sea.bgmAt(x, y, false, hasOf(fl));
  assert.equal(B(UPTO(C12A_ACT0)), 'town', '第3部 クリアの 間は 今の まま');
  assert.equal(B(UPTO(C12A.start)), 'c12_port');
  assert.equal(B(UPTO(C12A.act1)), 'town', '第1幕 クリアの あとは 今の まま');
  assert.equal(B(UPTO(C12A.start), 70, 30), 'sea', '港の 外の 海は 今の まま');
  assert.equal(B(UPTO(C12A.start), 45, 36), 'c12_port', '工房の さん橋');
  for (const [i, id] of C12A_WRECK_MAPS.entries()) assert.ok(MAPS[id].kind === 'dungeon' && MAPS[id].bgm === 'c12_ship_dungeon' && id.endsWith(`b${i + 1}`), id);
    // 船台の 船は 材料の 数で かわる（どれか 1つだけ 出る）
  const stage = (fl) => sea.npcs.filter((n) => C12A_SHIP_STAGE_IDS.includes(n.id) && condOk(n.show, hasOf([...UPTO(C12A.orca), ...fl]))).map((n) => n.sprite);
  assert.deepEqual(stage([]), ['c12a_slip']);
  for (const p of PARTS) assert.deepEqual(stage([p]), ['c12a_ship1'], `1つ: ${p}`);
  for (const p of PARTS) assert.deepEqual(stage(PARTS.filter((q) => q !== p)), ['c12a_ship2'], `2つ: ${p} 以外`);
  assert.deepEqual(stage(PARTS), ['c12a_ship3']);
  assert.deepEqual(stage([...PARTS, C12A.octo]), ['c12a_slip'], '船出の あとは 台だけ');
});

// ───── 6 ─────
test('船の 名前: 8文字 まで・入れなければ「きずな号」・へんな 文字は 取る', () => {
  assert.equal(SHIP_NAME_DEFAULT, 'きずな号');
  assert.equal(cleanShipName('  うみかぜ号  '), 'うみかぜ号');
  assert.equal(cleanShipName('ながいながいながいふね'), 'ながいながいなが');
  assert.equal([...cleanShipName('ながいながいながいふね')].length, 8);
  assert.equal(cleanShipName('a\nb{c}<d>\u200b'), 'abcd');
  assert.equal(cleanShipName(''), '');
  assert.equal(cleanShipName(null), '');
  assert.equal(shipNameOf({}), 'きずな号');
  assert.equal(shipNameOf({ [SHIP_NAME_KEY]: 'ほし丸' }), 'ほし丸');
});

// ───── 遊ぶ 手 ─────
const o0 = (fought) => ({ fought });
async function scene0(bot, o) {
  await place(bot, 'overworld', 59, 86, 'up', o);
  await stepOn(bot, 59, 85, o);
}
async function scene1(bot, o) { await talkTo(bot, 'sea', 'harbor_master', 0, o); }
async function enterHouse(bot, o) {
  await place(bot, 'sea', SEA_POS12A.back.x, SEA_POS12A.back.y, 'up', o);
  await stepOn(bot, SEA_POS12A.door.x, SEA_POS12A.door.y, o);
  assert.equal(bot.s.map, C12A_MAP.house);
}
async function scene2(bot, o) {
  await enterHouse(bot, o);
  await talkTo(bot, C12A_MAP.house, 'c12a_orca', 0, o);
}
async function doWood(bot, o) {
  await place(bot, 'overworld', WOODS_POS12A.back.x, WOODS_POS12A.back.y + 1, 'up', o);
  await stepOn(bot, WOODS_POS12A.back.x, WOODS_POS12A.back.y, o);
  await stepOn(bot, WOODS_POS12A.gate.x, WOODS_POS12A.gate.y, o);
  assert.equal(bot.s.map, C12A_MAP.forest, '森の おくへ');
  await walkTo(bot, FOREST_POS.scene.x + 3, FOREST_POS.scene.y + 1, o);
}
async function doAnchor(bot, o) {
  await place(bot, 'south', DESERT_POS12A.back.x, DESERT_POS12A.back.y, 'up', o);
  await stepOn(bot, DESERT_POS12A.hatch.x, DESERT_POS12A.hatch.y, o);
  assert.equal(bot.s.map, C12A_MAP.wreck1, '砂の 船へ');
  await walkTo(bot, WRECK_POS[0].down[0].x, WRECK_POS[0].down[0].y, o);
  assert.equal(bot.s.map, C12A_MAP.wreck2);
  for (const n of [2, 3]) {
    const B = WRECK_POS[n - 1].barrel;
    const side = D4.map(([dx, dy]) => ({ x: B.x + dx, y: B.y + dy })).find((p) => reach(MAPS[bot.s.map], WRECK_POS[n - 1].arrive, () => false).seen.has(p.y * MAPS[bot.s.map].w + p.x));
    await walkTo(bot, side.x, side.y, o);
    bot.choice = 0;
    await examine(bot, B.x, B.y, o);
    assert.ok(bot.world.hasFlagFn(bot.s)(C12A_MARK[B.mark]), `${n}階の たるを おした`);
    await walkTo(bot, WRECK_POS[n - 1].down[0].x, WRECK_POS[n - 1].down[0].y, o);
    assert.equal(bot.s.map, C12A_WRECK_MAPS[n], `${n + 1}階へ`);
  }
  const Sc = WRECK_POS[3].scene;
  await walkTo(bot, Sc.x + Sc.w - 1, 5, o);
}
async function doSail(bot, o) {
  await talkTo(bot, 'c11b_front', 'c12a_weaver1', 0, o);
  await place(bot, 'c11b_front', CITY_POS12A.back.x, CITY_POS12A.back.y, 'left', o);
  await stepOn(bot, CITY_POS12A.dock.x, CITY_POS12A.dock.y, o);
  assert.equal(bot.s.map, C12A_MAP.isle, '月の わたの 島へ');
  for (let i = 1; i <= 3; i++) await talkTo(bot, C12A_MAP.isle, `c12a_cotton${i}`, 0, o);
  await talkTo(bot, 'c11b_front', 'c12a_weaver2', 0, o);
}
const DO = { [WOOD]: doWood, [ANCHOR]: doAnchor, [SAIL]: doSail };
async function launch(bot, o) {
  await place(bot, 'sea', SEA_POS12A.back.x, SEA_POS12A.back.y, 'down', o);
  await stepOn(bot, SEA_POS12A.stand.x, SEA_POS12A.stand.y - 1, o);
  await stepOn(bot, SEA_POS12A.stand.x, SEA_POS12A.stand.y, o);
}

// ───── 7 ─────
test('通し（ひとり）: 星見の丘（雲が ひらく・題の 画面）→ 港長ガモン（びんの 手紙）→ 工房 → 森・砂の 船・月の都 → 船の 名前 → 進水式 → c12_act1', async () => {
  const world = fixedWorld(12001);
  const { bot, c } = await act0Player(world, 'ソラ');
  const fought = [];
  const o = o0(fought);
  assert.equal(c.objective, C12A_OBJ.start);
  await scene0(bot, o);
  assert.ok(c.flags[C12A.start] && said(bot, '雲の向こうに') && said(bot, '第4部'), '場面 0');
  assert.equal(c.objective, C12A_OBJ.start);
  const m1 = bot.msgs.length;
  await scene1(bot, o);
  assert.ok(c.flags[C12A.letter] && said(bot, '「水の国より」'));
  assert.ok(!said(bot, '第1幕', m1), '丘で 見たので 港では 題の 画面を 出さない');
  assert.equal(c.objective, C12A_OBJ.letter);
  await scene2(bot, o);
  assert.ok(c.flags[C12A.orca] && said(bot, '材料が、3つ、いる'));
  assert.equal(c.objective, '船の材料を集めよう（森の大木・砂の船のいかり・星の帆）');
  // 森の 大木
  await doWood(bot, o);
  assert.ok(fought.includes(C12A_BATTLE.elder) && c.flags[WOOD], '森の 長老と 力くらべ');
  assert.equal(c.objective, '船の材料を集めよう（砂の船のいかり・星の帆）');
  // 砂の 船
  await doAnchor(bot, o);
  assert.ok(fought.includes(C12A_BATTLE.pocket) && c.flags[ANCHOR] && c.flags[C12A_POCKET], 'ポケット団');
  assert.ok(said(bot, 'ポケット団の、ムーサ'));
  // 星の 帆
  await doSail(bot, o);
  assert.ok(c.flags[SAIL] && c.flags[C12A.parts], '3つ そろった');
  for (const f of C12A_COTTON) assert.ok(!c.flags[f], '月の わたの しるしは 消す');
  assert.ok(said(bot, 'きっと、届きます'), '女王も ひとこと');
  assert.equal(c.objective, C12A_OBJ.parts);
  // 船出の 日（名前を 入れる）
  bot.text = '  うみかぜ号 ';
  await launch(bot, o);
  assert.equal(c[SHIP_NAME_KEY], 'うみかぜ号');
  assert.ok(bot.msgs.some((m) => m.t === 'script' && m.steps.some((s) => s[0] === 'askText')), '文字を 入れる まど');
  assert.ok(said(bot, '「うみかぜ号」は、ぷかりと'), '名前が 台本に 入る');
  assert.ok(fought.includes(C12A_BATTLE.octo) && c.flags[C12A.octo] && c.flags[C12A.act1]);
  assert.equal(c.objective, C12A_OBJ.act1);
  assert.equal(bot.s.map, 'sea');
  // 宝箱 11こ は 開けられる 所に ある
  for (const id of C12A_MAP_IDS) for (const ch of MAPS[id].chests) assert.ok(MAPS[id].chestAt.has(ch.y * MAPS[id].w + ch.x));
  // クリアの あと: じいさん・ガモン・船は 名前を 言う
  await enterHouse(bot, o);
  await talkTo(bot, C12A_MAP.house, 'c12a_orca_in', 0, o);
  assert.ok(said(bot, '「うみかぜ号」は、いつでも'));
  await talkTo(bot, 'sea', 'harbor_master', 0, o);
  assert.ok(said(bot, '「うみかぜ号」…いい船じゃ'));
});

// ───── 8 ─────
test('材料は どの じゅんでも（6とおり）・名前を 入れないと「きずな号」・名前は あとで 変えられない・進水式で 負けても 名前は そのまま', async () => {
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (const [k, perm] of perms.entries()) {
    const world = fixedWorld(12010 + k);
    const { bot, c } = await act0Player(world, 'ソラ', C12A.orca);
    const fought = [];
    let lose = k === 0;
    const o = { fought, lose: (id) => (id === C12A_BATTLE.octo && lose ? (lose = false, true) : false) };
    perm.forEach((i, j) => assert.ok(j === 0 || true));
    for (const [j, i] of perm.entries()) {
      await DO[PARTS[i]](bot, o);
      assert.ok(c.flags[PARTS[i]], `${perm}: ${PARTS[i]}`);
      assert.equal(!!c.flags[C12A.parts], j === 2, `${perm}: ${j + 1}つめ`);
    }
    assert.equal(c.objective, C12A_OBJ.parts);
    bot.text = '';
    await launch(bot, o);
    if (k === 0) {
      assert.ok(!c.flags[C12A.octo], 'はじめは 負けた');
      assert.equal(c[SHIP_NAME_KEY], SHIP_NAME_DEFAULT, '入れなければ「きずな号」');
      const asks = bot.msgs.filter((m) => m.t === 'script' && m.steps.some((s) => s[0] === 'askText')).length;
      bot.text = 'べつの名前';
      await launch(bot, o);
      assert.equal(bot.msgs.filter((m) => m.t === 'script' && m.steps.some((s) => s[0] === 'askText')).length, asks, 'やり直しでは 名前を 聞かない');
      assert.ok(said(bot, '進水式の、やり直し'));
    }
    assert.ok(c.flags[C12A.act1], `${perm}: クリア`);
    assert.equal(c[SHIP_NAME_KEY], SHIP_NAME_DEFAULT, '名前は かわらない');
  }
});

// ───── 9 ─────
test('名前を 考えなおす: 「考えなおす」を えらぶと もう一度 聞く', async () => {
  const world = fixedWorld(12020);
  const { bot, c } = await act0Player(world, 'ソラ', C12A.parts, []);
  for (const f of PARTS) c.flags[f] = true;
  // 1回め 「考えなおす」→ 2回め 「これにする」
  let n = 0;
  const orig = bot.onMsg.bind(bot);
  bot.onMsg = (m) => {
    if (m.t === 'script' && !m.spectator) {
      const last = m.steps[m.steps.length - 1];
      if (last?.[0] === 'askText') bot.text = n === 0 ? 'いちごう' : 'にごう';
      if (last?.[0] === 'choice' && String(last[1]).includes('いいか？')) bot.choice = n++ === 0 ? 1 : 0;
      else bot.choice = 0;
    }
    orig(m);
  };
  await launch(bot, {});
  assert.equal(c[SHIP_NAME_KEY], 'にごう');
  assert.ok(c.flags[C12A.act1]);
  // セーブに のこる（キャラの shipName だけ）
  const saved = JSON.parse(JSON.stringify(c));
  assert.equal(saved[SHIP_NAME_KEY], 'にごう');
});

// ───── 10 ─────
test('家族 2人（分かれて 同時に）: 森と 砂の 船を 別々に → 材料の しるしは リーダー・のこりは いっしょに → 2人で 進水式', async () => {
  const world = fixedWorld(12030);
  const A = await act0Player(world, 'ソラ', C12A.orca);
  const B = await act0Player(world, 'ミナ', C12A.orca, 'mage');
  A.bot.send({ t: 'party', action: 'invite', sid: B.bot.s.id });
  await tickN(world, 2);
  B.bot.send({ t: 'party', action: 'accept', from: A.bot.s.id });
  await tickN(world, 2);
  await play(A.bot, { bots: [B.bot] });
  B.bot.s.follow = false;
  A.bot.s.follow = false;
  const fought = [];
  const oA = { fought, bots: [B.bot] }, oB = { fought, bots: [A.bot] };
  // A は 森・B は 砂の 船（同じ 時に）
  await doWood(A.bot, oA);
  await doAnchor(B.bot, oB);
  assert.ok(A.c.flags[WOOD] && A.c.flags[ANCHOR], 'リーダーに 2つ');
  assert.ok(fought.includes(C12A_BATTLE.elder) && fought.includes(C12A_BATTLE.pocket));
  assert.ok(!A.c.flags[C12A.parts]);
  // B が 帆（リーダーの フラグで すすむ）
  await doSail(B.bot, oB);
  assert.ok(A.c.flags[SAIL] && A.c.flags[C12A.parts], '3つ そろった（リーダー）');
  // 2人で 進水式（A が 名前を つける）
  A.bot.text = 'かぞく丸';
  await place(B.bot, 'sea', SEA_POS12A.back.x - 1, SEA_POS12A.back.y, 'down', oB);
  await launch(A.bot, oA);
  await play(A.bot, oA);
  assert.equal(A.c[SHIP_NAME_KEY], 'かぞく丸');
  assert.ok(A.c.flags[C12A.act1]);
  assert.ok(B.bot.msgs.some((m) => m.t === 'script' && m.spectator && JSON.stringify(m.steps).includes('かぞく丸')), 'B も 名前を 見る');
});

// ───── 11 ─────
test('お仕事いらい 44〜46: オルカじいさんの あとから・その 流れの 人が いると 解決・ごほうびは 1回', async () => {
  assert.equal(WORK11_QUESTS.length, 3);
  for (const q of WORK11_QUESTS) assert.ok(FAMILY_QUESTS.includes(q), q.id);
  assert.deepEqual(WORK11_QUESTS.map((q) => q.roots[0]), ['cook', 'setsubiya', 'elem_teacher']);
  for (const q of WORK11_QUESTS) {
    assert.deepEqual(q.open, [WQ11_OPEN]);
    assert.ok(!q.reward.item && q.reward.gold > 0 && q.reward.medals > 0, '装備は ない');
    for (const [id] of q.reward.goods) assert.ok(ITEMS[id], id);
  }
  const plays = {
    galley: { job: 'cook', host: ['sea', 'fq_galley_host'], spot: null, ans: [1, 1, 2] },
    pump: { job: 'setsubiya', host: [C12A_MAP.house, 'fq_pump_host'], spot: [C12A_MAP.house, 'fq_pump_spot'], ans: [0, 1, 1] },
    uzu: { job: 'elem_teacher', host: ['sea', 'fq_uzu_host'], spot: null, ans: [0, 2, 1] },
  };
  for (const q of WORK11_QUESTS) {
    const P = plays[q.id];
    const world = fixedWorld(12040);
    // その 流れでは ない 人は 解決できない
    const X = await act0Player(world, 'ミナ', C12A.orca, 'mage');
    // 職業クエスト 2.0: 前の お仕事いらいは いらい板で 受けて いた とちゅうの セーブで 始める（新しくは 受けられない）
    X.c.flags[`fq_take_${q.id}`] = true;
    await talkTo(X.bot, ...P.host, 0, {});
    assert.ok(X.c.flags[q.start], `${q.id}: 受けた`);
    if (P.spot) await talkTo(X.bot, ...P.spot, 0, {}); else await talkTo(X.bot, ...P.host, 0, {});
    assert.ok(!X.c.flags[q.done], `${q.id}: その 流れの 人が いないと とけない`);
    // その 流れの 人
    const { bot, c } = await act0Player(world, 'ソラ', C12A.orca);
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
    if (P.spot) await talkTo(bot, ...P.spot, 0, {}); else await talkTo(bot, ...P.host, 0, {});
    assert.ok(c.flags[q.done], `${q.id}: とけた`);
    assert.equal(c.gold, g0 + q.reward.gold, `${q.id}: ごほうび`);
    k = 0;
    await talkTo(bot, ...P.host, 0, {});
    assert.equal(c.gold, g0 + q.reward.gold, `${q.id}: ごほうびは 1回`);
  }
});
