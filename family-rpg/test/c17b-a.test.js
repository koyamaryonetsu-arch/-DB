// 第5部 第3章 第2幕「ねむる卵の船」（第159回 物語の 係）: 下じき・字・地図・ゆりかご・空・通し（通しは test/c17b-play.mjs を 幕を 開けた 形で べつの node で）
import { test } from 'node:test';
import { shutForm } from './shut-form.js';
import { PART5_C17C_OPEN } from '../public/js/shared/maps/c17c-flags.js';
import { objective17c } from '../public/js/shared/data/c17c-objective.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { SCRIPTS, STORY_STEPS } from '../public/js/shared/data/story.js';
import { C17A, C17A_MAP } from '../public/js/shared/maps/c17a-flags.js';
import { PART5_C17B_OPEN, C17B, C17B_LINE, C17B_MAP, C17B_PAST, C17B_MAP_IDS, C17B_NEED } from '../public/js/shared/maps/c17b-flags.js';
import { C17B_MARK, C17B_CHEST_IDS, GUESS17B, white17 } from '../public/js/shared/maps/c17b-names.js';
import { TB, TB_OLD } from '../public/js/shared/maps/c17b-tiles.js';
import { HALL_ROWS17B, HALL_POS17B as H, CRADLES17B, cradle17, YARD_POS17B as Y, YARD_ROWS17B, PAST_ROWS17B } from '../public/js/shared/maps/c17b-rows.js';
import { c17bScripts, CH17B_OBJECTIVE_TARGETS, CH17B_OBJECTIVE_TALK, C17B_AFTER, C17B_NEXT, GUESS_WORD } from '../public/js/shared/data/story-c17b.js';
import { C17B_OBJ, objective17b } from '../public/js/shared/data/c17b-objective.js';
import { along17, RUN_LEN } from '../public/js/shared/world/qv-scenes-c17b.js';
import { ruraPlaceTable } from '../public/js/shared/data/rura-places.js';
import { paintC17bxSpecial, C17BX_SPECIALS, C17BX_HIDDEN } from '../public/js/client/render/c17bx-npc-art.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const FILES = ['maps/c17b-flags', 'maps/c17b-names', 'maps/c17b-tiles', 'maps/c17b-rows', 'maps/c17b', 'data/c17b-objective', 'data/story-c17b', 'world/qv-scenes-c17b'].map((f) => `public/js/shared/${f}.js`);
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], { cradle: HALL, garden: YARD } = C17B_MAP;
const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l)).map((l) => l.replace(/ \/\/ .*$/, '')).join('\n');

shutForm(import.meta.url, PART5_C17B_OPEN, '下じき: 幕は 閉じて いる・今の ゲームから 入る 道も 目標も ルーラも 白い 空も ない', () => {
  assert.equal(PART5_C17B_OPEN, false); assert.equal(C17B_NEED, C17A.act1); assert.equal(C17B_LINE.at(-1), 'c17_act2');
  const shut = c17bScripts(false); for (const k of Object.keys(shut)) { for (const flag of [() => true, (f) => f === C17B_NEED]) assert.deepEqual(shut[k]({ flag, c: {} }), [], k); assert.ok(SCRIPTS[k], k); }
  const mine = new Set(C17B_MAP_IDS); for (const m of Object.values(MAPS)) if (!mine.has(m.id)) { assert.ok(!m.warps.some((w) => mine.has(w.to?.map)), `${m.id} から 入れて しまう`); assert.ok(!m.triggers.some((t) => t.id.startsWith('c17b_')), m.id); assert.ok(!m.npcs.some((n) => n.id.startsWith('c17b_')), m.id); }
  assert.ok(!C17B_LINE.some((f) => STORY_STEPS.includes(f))); assert.ok(!Object.keys(ruraPlaceTable()).includes(HALL)); assert.deepEqual(C17B_NEXT.steps(), []);
  // 白い 空: 第3幕の 旗が 閉じて いる 間は、鉄の 森だけ
  const all = (k) => k !== 'c17d_home'; for (const m of Object.values(MAPS)) assert.equal(white17(m, all, false), m.id === C17A_MAP.iron, m.id); assert.ok(!white17(MAPS[C17A_MAP.iron], () => false, true)); assert.ok(Object.values(MAPS).filter((m) => white17(m, all, true)).length > 5);
});
test('目標: どの 印でも 行き先と ひとことが ある', () => {
  const seen = []; for (let i = 0; i <= C17B_LINE.length; i++) seen.push(objective17b((f) => C17B_LINE.slice(0, i).includes(f))); assert.equal(seen[0], C17B_OBJ.go); assert.equal(seen.at(-1), PART5_C17C_OPEN ? objective17c((f) => f === C17B.act2) : C17B_OBJ.act2); if (PART5_C17C_OPEN) seen.push(C17B_OBJ.act2);
  for (const [k, t] of Object.entries(C17B_OBJ)) { assert.ok(seen.includes(t), k); if (k !== 'act2') { assert.ok(CH17B_OBJECTIVE_TARGETS[t]?.length, t); for (const q of CH17B_OBJECTIVE_TARGETS[t]) assert.ok(MAPS[q.map] && q.x < MAPS[q.map].w && q.y < MAPS[q.map].h, `${t} ${q.map}`); } assert.equal(Object.keys(CH17B_OBJECTIVE_TALK[t] || {}).length, 4, t); }
});
test('字の きまり・せりふの 長さ・書かない こと', () => {
  let n = 0; const fill = (t) => t.replace(/\{buddy\}/g, 'ああああ').replace(/\{n:\w+\}/g, 'ああああああああ');
  for (const f of FILES) {
    assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`); assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f);
    const s = src(f).replace(/\$\{KP(17)?\}/g, '{n:keeper}').replace(/\$\{n\}/g, 'ああああああああ').replace(/\$\{SV\}/g, '船の声').replace(/\$\{NO\}/g, 'ノクト').replace(/\$\{[^}]*\}/g, '10');
    for (const m of s.matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\\n]|\\.)*)`/g)) { const t = m[1] ?? m[2]; if (!/[ぁ-んァ-ン一-龠]/.test(t)) continue; n++; const ls = fill(t).split('\\n'); assert.ok(ls.length <= 2, t); for (const l of ls) assert.ok([...l].length <= 28, `${[...l].length} 字: ${t}`); }
    for (const w of ['カイ、', 'ゼロバン', 'ただいま号', '悪者', '白い光', '歯車', '船団', 'けむり', 'ベルト', 'ゆりかごだった', '入れない']) assert.ok(!s.includes(w), `「${w}」を 書かない: ${f}`); assert.ok(!/(?<![0-9])0番/.test(s), f);
  }
  assert.ok(n > 200, `せりふ ${n}`); assert.deepEqual(C17B_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => c.id)).sort(), [...C17B_CHEST_IDS].sort());
  // 一番 奥の ゆりかごの 場面: 文も 話す 人も ない
  const l = JSON.stringify(c17bScripts(true).c17b_last_event({ flag: (f) => C17B_LINE.slice(0, 3).includes(f) }).filter((q) => q[0] !== 'call')); assert.ok(l.includes('c17bx_try_chin')); assert.ok(!l.includes('"say"') && !/[ぁ-んァ-ン一-龠]/.test(l));
});
test('地図: 行ける・場面の 線は すりぬけられない・ゆりかごは ちょうど 1023 と 1024番', () => {
  const reach = (id, s, flags = [], wall = null) => { const m = MAPS[id], has = (f) => flags.includes(f), seen = new Set([s.y * m.w + s.x]), q = [[s.x, s.y]]; while (q.length) { const [x, y] = q.pop(); for (const [a, b] of D4) { const X = x + a, Y2 = y + b, k = Y2 * m.w + X; if (X < 0 || Y2 < 0 || X >= m.w || Y2 >= m.h || seen.has(k) || wall?.(X, Y2) || isBlocked(m, X, Y2, has)) continue; seen.add(k); q.push([X, Y2]); } } return { has: (p) => seen.has(p.y * m.w + p.x), n: seen.size }; };
  const by = (r, p) => D4.some(([a, b]) => r.has({ x: p.x + a, y: p.y + b }));
  const h = reach(HALL, H.arrive), hd = reach(HALL, H.arrive, C17B_LINE), y = reach(YARD, Y.arrive);
  assert.equal(CRADLES17B.length, 1023); assert.equal(HALL_ROWS17B.join('').split('c').length - 1, 1023); assert.equal(new Set(CRADLES17B.map((c) => `${c.x},${c.y}`)).size, 1023);
  assert.ok(CRADLES17B.every((c) => by(h, c)), 'どの ゆりかごにも となりから ふれられる'); for (const p of [H.stand, H.stand1, ...H.run, H.goal]) assert.ok(h.has(p), `${p.x},${p.y}`); assert.ok(by(h, H.last)); assert.ok(!h.has(H.door) && hd.has(H.door), '奥の 戸は 1024番の あと');
  for (const p of [Y.stand, Y.again && { x: 24, y: Y.again.y }]) assert.ok(y.has(p)); for (const p of [Y.slab, Y.bump, ...Y.moons, Y.tree, Y.robo, Y.bug]) assert.ok(by(y, p), `庭 ${p.x},${p.y}`);
  for (const [id, r] of [[HALL, h], [YARD, y]]) { for (const c of MAPS[id].chests) assert.ok(by(r, c), c.id); for (const a of MAPS[id].actions) assert.ok(by(r, a) || r.has(a), `${a.script} ${a.x},${a.y}`); for (const t of MAPS[id].tiles) assert.ok(TILE_INFO[t], `タイル ${t}`); }
  for (const [id, z, from, to] of [[HALL, H.scene, H.arrive, H.stand], [HALL, H.lastScene, H.stand, H.stand1], [YARD, Y.scene, Y.arrive, Y.stand], [YARD, Y.again, { x: 24, y: 37 }, Y.stand]]) assert.ok(!reach(id, from, [], (a, b) => a >= z.x && b >= z.y && a < z.x + z.w && b < z.y + z.h).has(to), `${id} の 線`);
  for (const rows of [HALL_ROWS17B, YARD_ROWS17B, PAST_ROWS17B]) assert.ok(rows.every((l) => l.length === rows[0].length)); const p = MAPS[C17B_PAST]; assert.equal(p.triggers[0].w, p.w); assert.equal(p.triggers[0].h, p.h);
  for (const [k, old] of Object.entries(TB_OLD)) { assert.ok(T[old] !== undefined, `${k} の 代わり ${old}`); assert.equal(!!TILE_INFO[TB[k]].solid, !!TILE_INFO[T[old]].solid, `${k} の 通れる・通れない`); }
  assert.equal(along17({ x: H.run[0].x + 0.5, y: H.run[0].y + 0.5 }), 0); assert.ok(Math.abs(along17({ x: H.run.at(-1).x + 0.5, y: H.run.at(-1).y + 0.5 }) - RUN_LEN) < 0.1); let a = -1; for (const q of H.run) { const v = along17({ x: q.x + 0.5, y: q.y + 0.5 }); assert.ok(v > a); a = v; }
});
test('ご先祖当て: 番号・3つの 影・答え', () => {
  assert.deepEqual(GUESS17B.map((q) => q.n), [1, 256, 640, 901]); assert.deepEqual(GUESS17B.map((q) => q.ans).sort(), ['dorodon', 'king', 'mofu', 'neck']); for (const q of GUESS17B) { assert.equal(new Set(q.show).size, 3); assert.ok(q.show.includes(q.ans)); assert.ok(GUESS_WORD[q.n]); assert.ok(cradle17(q.n)); }
  assert.equal(new Set([...C17B_LINE, ...Object.values(C17B_MARK), ...GUESS17B.map((q) => q.mark)]).size, C17B_LINE.length + 3 + 4);
});
test('仮の 絵: つかって いる 名前が ぜんぶ かける', () => {
  const s = FILES.map(src).join('\n'), used = new Set([...s.matchAll(/c17bx_[a-z0-9_]+/g)].map((m) => m[0]).filter((k) => !k.endsWith('_') && k !== 'c17bx_boat')); for (const m of s.matchAll(/pose\('(\w+)'\)/g)) used.add(`c17bx_try_${m[1]}`); for (const q of GUESS17B) for (const v of q.show) used.add(`c17bx_sh_${v}`); used.add('c17bx_boat');
  assert.ok(used.size > 20); for (const k of used) assert.ok(C17BX_SPECIALS.includes(k) || C17BX_HIDDEN.includes(k), k); for (const k of C17BX_SPECIALS) for (const f of [0, 1]) { const a = paintC17bxSpecial(k, 'down', f)?.done; assert.ok(a, k); assert.ok(a.px.some(Boolean), k); }
});
const run = (args) => { const r = spawnSync(process.execPath, ['--import', './test/c17b-open-hook.mjs', ...args], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 400000 }); assert.equal(r.status, 0, r.stderr.slice(-1500)); return r.stdout; };
const play = (mode) => run(['test/c17b-play.mjs', mode]);
test('幕を 開けた 形: 前の 人の ひとこと・前からの 用事は のこる・走る 間は 森の 場面を 始めない', () => {
  run(['--input-type=module', '-e', `import assert from 'node:assert/strict'; import { SCRIPTS } from './public/js/shared/data/story.js'; import { C17B_AFTER } from './public/js/shared/data/story-c17b.js';
    const ctx = (f) => ({ flag: (k) => k !== 'c15d_missed' && (k !== 'c17_act2' || f), quest: () => 0, c: { quests: {}, flags: {} }, night: false });
    for (const [id, add] of Object.entries(C17B_AFTER)) { assert.deepEqual(SCRIPTS[id](ctx(true)).slice(0, 1), add().slice(0, 1), id); assert.notDeepEqual(SCRIPTS[id](ctx(false)).slice(0, 1), add().slice(0, 1), id); }
    assert.ok(SCRIPTS.c16a_doko(ctx(true)).some((q) => q[0] !== 'say'), 'おみやげは のこる'); assert.ok(!JSON.stringify(SCRIPTS.c16a_doko(ctx(true))).includes('ドコじゃないよ！　…今のは、ドコ。","') );`]);
  assert.ok(Object.keys(C17B_AFTER).length >= 8);
});
test('通し（1人）', () => { play('one'); });
test('通し（2人・4人）', () => { play('two'); play('four'); });
test('ご先祖当て: 同時に・とちゅうで 切れても あく・当てた 分は のこる', () => { play('guess'); });
test('走る: おそい 人を 待つ・手を はなした 人や 切れた 人は 待たせ続けない・森へ 先に 出た 人', () => { play('run'); });
test('とちゅうで 切れても 止まらない・つづきから', () => { play('cut'); });
test('どの 返事待ちで 切れても、その 時の セーブから 1つずつ 進める', () => { play('cuts'); });
test('庭の 月・へこみ: 調べて いる 間、相棒は 横へ よける', () => play('moon'));
test('負けても また いどめる・目標・あとの ひとことと 調べられる 物', () => { play('lose'); play('goal'); play('after'); });
