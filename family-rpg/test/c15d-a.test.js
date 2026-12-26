// 第5部 第1章 第4幕「大あごの王」（第154回 物語の 係）※ ネタバレ注意（docs/plan-part5.md の 7）。幕は 閉じた まま、開いた 形の 台本で ためす
import { test } from 'node:test';
import { PART5_C16A_OPEN, C16A_GO_OBJ } from '../public/js/shared/maps/c16a-flags.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { PART5_C15D_OPEN, C15D, C15D_LINE, C15D_MAP, C15D_MAP_IDS, C15D_GO_OBJ, C15D_END_OBJ, C15D_SHOP } from '../public/js/shared/maps/c15d-flags.js';
import { C15D_CHEST_IDS, C15D_MARK } from '../public/js/shared/maps/c15d-names.js';
import { C15C, C15C_MAP, C15C_END_OBJ } from '../public/js/shared/maps/c15c-flags.js';
import { C15C_OBJ, objective15c } from '../public/js/shared/data/story-c15c.js';
import { repairObjective } from '../public/js/shared/data/progress.js';
import { BONE_POS15D as B, DEEP_POS15D as E, RUN_POS15D as R } from '../public/js/shared/maps/c15d-rows.js';
import { C15D_MISSED } from '../public/js/shared/maps/c15d-names.js';
import { c15dScripts, objective15d, C15D_OBJ, C15D_OBJ_ALL, CH15D_OBJECTIVE_TARGETS, CH15D_OBJECTIVE_TALK, TALK15D } from '../public/js/shared/data/story-c15d.js';
import { C15C_FOLK } from '../public/js/shared/maps/c15c-names.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const FILES = ['maps/c15d-flags', 'maps/c15d-names', 'maps/c15d', 'data/story-c15d', 'data/c15d-crew', 'world/qv-scenes-c15d'].map((f) => `public/js/shared/${f}.js`);
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

test('第3幕の 終わりの 目標: 第4幕が 開いて いれば 第4幕の はじまりへ。前の「続きは…」の ままの 人は ログインの 時に なおる', () => {
  assert.equal(objective15c((f) => f === C15C.act3), PART5_C15D_OPEN ? C15D_GO_OBJ : C15C_END_OBJ); assert.equal(C15C_OBJ.act3, PART5_C15D_OPEN ? C15D_GO_OBJ : C15C_END_OBJ);
  if (!PART5_C15D_OPEN) return;
  const c = { flags: { [C15C.act3]: true }, objective: C15C_END_OBJ }; assert.equal(repairObjective(c), true); assert.equal(c.objective, C15D_GO_OBJ);
});

test('下じき: 名前の 約束・旗と 道が 合う・目標の 文と 行き先と ひとこと', () => {
  assert.deepEqual(C15D_LINE, ['c15d_start', 'c15d_hide', 'c15d_nest', 'c15d_egg', 'c15d_king', 'c15d_ride', 'c15_act4', 'c15_clear']);
  const x = { flag: (f) => f !== C15D.act4, c: {} }, shut = c15dScripts(false);
  for (const k of Object.keys(shut)) { if (k !== 'c15d_plate_hill1') assert.deepEqual(shut[k](x), [], k); assert.ok(SCRIPTS[k], k); }
  assert.equal(MAPS.c15b_sea.warps.some((w) => w.to.map === C15D_MAP.bone), PART5_C15D_OPEN, '草の海の 東は 旗が 開いた 時だけ 通れる');
  assert.equal(MAPS[C15C_MAP.village].triggers.some((t) => /^c15d/.test(t.id)), PART5_C15D_OPEN, '村の 話も');
  assert.equal(Object.keys(SHOPS).includes(C15D_SHOP), PART5_C15D_OPEN, '店も');
  for (const t of C15D_OBJ_ALL) { assert.ok(CH15D_OBJECTIVE_TARGETS[t]?.length, t); assert.ok(Object.values(CH15D_OBJECTIVE_TALK[t]).every((s) => s.length >= 9), t); }
  assert.equal(objective15d(() => false), C15D_GO_OBJ); assert.equal(objective15d((f) => f !== C15D_MISSED), PART5_C16A_OPEN ? C16A_GO_OBJ : C15D_END_OBJ); assert.equal(objective15d(() => true), C15D_OBJ.miss, '見のがした 人');
  assert.deepEqual(Object.keys(TALK15D).sort(), Object.keys(C15C_FOLK).sort());
});

test('字の きまり・せりふの 長さ・書かない こと・船団の 名前は 第3幕の ファイルから', () => {
  let n = 0;
  for (const f of FILES) {
    assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`);
    assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f);
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').split('\n').filter((l) => !/^\s*(\/\/|cond:)/.test(l)).map((l) => l.replace(/ \/\/ .*$/, '')).join('\n');
    for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) { if (!/[ぁ-んァ-ン一-龠]/.test(m[1])) continue; n++; const ls = m[1].replace(/\{buddy\}|\{name\}|\{n:\w+\}/g, 'ああああ').split('\\n'); assert.ok(ls.length <= 2 && ls.every((l) => [...l].length <= 28), `長い: ${m[1]}`); }
    for (const w of ['カイ', 'ロボット', '卵から', 'お母さん', '母さん', '未開', '原始', '悪者', '毎日、置', '食べさせ']) assert.ok(!src.includes(w), `「${w}」を 書かない: ${f}`);
    if (!f.includes('crew')) assert.ok(!src.includes('鉄'), `鉄の 話は 船長の ひとことだけ: ${f}`);
    for (const w of ['ツリバリ', 'チクタク', 'ウキ', 'オモリ', 'サーカス']) assert.ok(!src.includes(w), `船団の 名前: ${f}「${w}」`);
  }
  assert.ok(n > 200, `せりふ ${n}`);
  assert.deepEqual(C15D_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => c.id)).sort(), [...C15D_CHEST_IDS].sort());
});

test('地図: どこへも 行ける・帰り道も ある・トリガーは ふめる', () => {
  const reach = (id, s, ok = () => false) => { const m = MAPS[id], seen = new Set([s.y * m.w + s.x]), q = [[s.x, s.y]]; while (q.length) { const [x, y] = q.pop(); for (const [a, b] of D4) { const X = x + a, Y = y + b, k = Y * m.w + X; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || seen.has(k) || (isBlocked(m, X, Y, () => false) && !ok(m, X, Y))) continue; seen.add(k); q.push([X, Y]); } } return seen; };
  const list = {
    [C15D_MAP.bone]: [B.arrive, [B.south[0], B.goal, B.north[1], B.northIn, B.ship, B.shipIn, B.roadIn, ...B.hides.map(([x, y]) => ({ x, y: y + 1 })), { x: B.skull.x + 1, y: B.skull.y + 1 }, { x: B.shell.x, y: B.shell.y + 1 }]],
    [C15D_MAP.deep]: [E.arrive, [E.south[0], E.nest, E.peek, { x: 24, y: 26 }]], [C15D_MAP.run]: [R.arrive, [{ x: R.goal, y: R.hill.y }, R.hill]],
  };
  for (const [id, [from, to]] of Object.entries(list)) {
    const m = MAPS[id], s = reach(id, from, (M, x, y) => M.ride15 && M.tiles[y * M.w + x] === T.C15A_RIVER);
    for (const p of to) assert.ok(s.has(p.y * m.w + p.x), `${id} ${p.x},${p.y}`);
    for (const c of m.chests) assert.ok(D4.some(([a, b]) => s.has((c.y + b) * m.w + c.x + a)), c.id);
    for (const t of m.tiles) assert.ok(TILE_INFO[t] || t === T.VOID, `${id}: タイル ${t}`);
    for (const t of m.triggers) assert.ok(Array.from({ length: t.w * t.h }, (_, i) => (t.y + Math.floor(i / t.w)) * m.w + t.x + (i % t.w)).some((k) => s.has(k)), t.id);
    for (const nn of m.npcs) assert.ok(!TILE_INFO[m.tiles[nn.y * m.w + nn.x]].solid, `${id} ${nn.id} の 足もと`);
  }
  // 群れの 前は、道の はしから はしまで トリガー（すりぬけて 王の 所へ 行けない）
  const m = MAPS[C15D_MAP.bone], P = B.packScene; for (let x = 100; x < 120; x++) if (!isBlocked(m, x, P.y, () => false)) assert.ok(x >= P.x && x < P.x + P.w, `すき間 ${x}`);
  const d = MAPS[C15D_MAP.deep]; for (const y of [E.peekZone.y, 37]) for (let x = 0; x < d.w; x++) if (!isBlocked(d, x, y, () => false)) assert.ok(d.triggers.some((t) => x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h), `すき間 ${x},${y}`);
  assert.ok(C15D_MARK.pack);
});

const run = (mode) => spawnSync(process.execPath, ['--import', './test/c15a-open-hook.mjs', 'test/c15d-play.mjs', mode], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 170000 });
test('通し: 1人で かくれて・3人で かくれずに、はじめから 章の 終わりまで。お守りと くらは 1人 1つ・クリアの あと もう一度 走れる', () => {
  const r = run('story'); assert.equal(r.status, 0, r.stderr.slice(-900));
  const l = r.stdout.trim().split('\n').map((q) => JSON.parse(q)); assert.equal(l.length, 2);
  assert.equal(l[0].road.found, 0, '骨の かげに いれば 見つからない'); assert.ok(l.every((q) => q.ride >= 58 && q.ride <= 95), `走る 時間 ${l.map((q) => q.ride)}`); assert.deepEqual([...l[1].sad].sort(), [1, 2, 3], '3人は ちがう 色');
});
test('とちゅうで 切れても つづきから・負けても また いどめる', () => { const r = run('cut'); assert.equal(r.status, 0, r.stderr.slice(-900)); assert.equal(r.stdout.trim().split('\n').length, 4); });
test('朝の 走りの 待ち: そろったら すぐ（1人も）・25びょうで 始まる・先に 着いた 人は 応援・切れた 人と 動かない 人が 止めない', () => { const r = run('wait'); assert.equal(r.status, 0, r.stderr.slice(-900)); assert.equal(r.stdout.trim().split('\n').length, 4); });
test('走る 朝の とちゅうで 外へ 出て しまった 人（前の 版の セーブ）: ドコから もどって、章の おわりまで。1人の 4つの 所・家族 2人（手伝いだけ・リーダーだけ・2人とも・リーダーの いない 間に 丘）', () => { const r = run('lost'); assert.equal(r.status, 0, r.stderr.slice(-900)); assert.equal(r.stdout.trim().split('\n').length, 8); });

test('谷へ 送って もらう 窓: 見出しに いらない すき間（改行）が ない', () => {
  const x = { flag: (f) => [C15D.start, C15D_MARK.gate].includes(f), has: () => false, s: null, char: { flags: {}, items: [] }, here: null };
  const ask = SCRIPTS.c15c_v_oodon(x).find((q) => q[0] === 'choice'); assert.ok(ask[1].includes('送ってくれそうだ')); assert.ok(!ask[1].includes('\n'), ask[1]);
});
