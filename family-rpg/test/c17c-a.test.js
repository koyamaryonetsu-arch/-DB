// 第5部 第3章 第3幕「名前が消える朝」（第159回 物語の 係）: 下じき・字・地図・番号・通し（通しは test/c17c-play.mjs を 幕を 開けた 形で べつの node で）
import { test } from 'node:test';
import { shutForm } from './shut-form.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { SCRIPTS, STORY_STEPS } from '../public/js/shared/data/story.js';
import { PART5_C17C_OPEN, C17C, C17C_CALLS, C17C_LINE, C17C_MAP, C17C_NEED, C17C_HOME, palAway17 } from '../public/js/shared/maps/c17c-flags.js';
import { C17C_MARK, CALL17, CALL17_KEYS, SHORE17, place17, pale17, number17, parcel17, left17 } from '../public/js/shared/maps/c17c-names.js';
import { TC, TC_OLD } from '../public/js/shared/maps/c17c-tiles.js';
import { BACK_ROWS17C, BACK_POS17C as P } from '../public/js/shared/maps/c17c-rows.js';
import { c17cScripts, CH17C_OBJECTIVE_TARGETS, CH17C_OBJECTIVE_TALK } from '../public/js/shared/data/story-c17c.js';
import { C17C_OBJ, objective17c } from '../public/js/shared/data/c17c-objective.js';
import { rideStage, buddyStage } from '../public/js/shared/world/c15a-steps.js';
import { LAND } from '../public/js/shared/land-names.js';
import { paintC17cxSpecial, C17CX_SPECIALS } from '../public/js/client/render/c17cx-npc-art.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const FILES = ['maps/c17c-flags', 'maps/c17c-names', 'maps/c17c-tiles', 'maps/c17c-rows', 'maps/c17c', 'data/c17c-objective', 'data/story-c17c', 'world/qv-scenes-c17c'].map((f) => `public/js/shared/${f}.js`), BACK = C17C_MAP.back;
const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l)).map((l) => l.replace(/ \/\/ .*$/, '')).join('\n');

shutForm(import.meta.url, PART5_C17C_OPEN, '下じき: 幕は 閉じて いる・今の ゲームから 入る 道も 番号も 曲も 人も ない', () => {
  assert.equal(PART5_C17C_OPEN, false); assert.equal(C17C_NEED, 'c17_act2'); assert.equal(C17C_LINE.at(-1), 'c17_act3'); assert.equal(new Set(C17C_LINE).size, C17C_LINE.length);
  const shut = c17cScripts(false); for (const k of Object.keys(shut)) { for (const flag of [() => true, (f) => f === C17C_NEED]) assert.deepEqual(shut[k]({ flag, c: {} }), [], k); assert.ok(SCRIPTS[k], k); }
  const all = (k) => k !== C17C_HOME; for (const m of Object.values(MAPS)) { if (m.id === BACK) continue; assert.ok(!m.warps.some((w) => w.to?.map === BACK)); assert.ok(!m.triggers.some((t) => t.id.startsWith('c17c_')), m.id); assert.ok(!m.npcs.some((n) => n.id.startsWith('c17c_')), m.id); assert.ok(!pale17(m, 5, 5, all)); assert.equal(number17(m, 5, 5, all, '村'), '村'); assert.equal(parcel17(m, { sp: 'c15a_dome', x: 5, y: 5 }, all), 'c15a_dome'); }
  assert.ok(!C17C_LINE.some((f) => STORY_STEPS.includes(f)));
});
test('目標: どの 印でも 行き先と ひとことが ある・よんだ 所は 行き先から なくなる', () => {
  for (const t of Object.values(C17C_OBJ)) { assert.equal(Object.keys(CH17C_OBJECTIVE_TALK[t]).length, 4, t); if (t !== C17C_OBJ.act3) for (const q of CH17C_OBJECTIVE_TARGETS[t]) assert.ok(MAPS[q.map], `${t} ${q.map}`); }
  const on = new Set([C17C.start]), has = (f) => on.has(f); assert.equal(objective17c(has), C17C_OBJ.call6); for (const k of ['mt', 'cave', 'beach', 'river', 'hill1', 'valley1']) { on.add(C17C_CALLS[k]); const n = left17(has).length; assert.equal(objective17c(has), n ? C17C_OBJ[`call${n}`] : C17C_OBJ.all); }
  for (const k of CALL17_KEYS) for (const q of CALL17[k].keys) assert.ok(LAND[q], q);
});
test('番号の 大地: 所ごとに 色が もどる・村と 地下と 船は かわらない・見せ方だけ', () => {
  const b = MAPS.c15a_beach, on = new Set([C17C_NEED]), has = (f) => on.has(f), pale = (m, x, y) => pale17(m, x, y, has, true);
  assert.ok(pale(b, 43, 40) && pale(b, 24, 31) && pale(b, 44, 47) && pale(b, 33, 68)); on.add(C17C.start); assert.ok(!pale(b, 43, 40) && pale(b, 24, 31)); on.add(C17C_CALLS.river); assert.ok(!pale(b, 44, 47) && pale(b, 33, 68));
  assert.ok(!pale(MAPS.c15c_village, 20, 20)); for (const m of Object.values(MAPS)) { if (!m.c15 || m.under16 || m.id.startsWith('c17')) assert.equal(place17(m, 5, 5), null, m.id); }
  assert.ok(pale(MAPS.c15a_grass, 20, 20)); on.add(C17C.rest); assert.ok(!pale(MAPS.c15a_grass, 20, 20)); on.clear(); assert.ok(!pale(b, 24, 31), '第2幕の 前は いつもの まま');
  for (const k of CALL17_KEYS) { const { stand: s, zone: z, map } = CALL17[k]; assert.ok(!isBlocked(MAPS[map], s.x, s.y, () => true), `${k} 立てる`); assert.ok(s.x >= z.x && s.x < z.x + z.w && s.y >= z.y && s.y < z.y + z.h, `${k} 線の 中`); assert.equal(place17(MAPS[map], s.x, s.y), k); }
  assert.ok(!isBlocked(MAPS[SHORE17.map], SHORE17.stand.x, SHORE17.stand.y, () => true));
});
test('相棒が いない 間: 乗り物は 村の 三本角・もどれば 元どおり', () => {
  const f = { c16d_side: true, [C17C.float]: true }; assert.ok(palAway17(f)); assert.equal(rideStage(f), 4); assert.equal(buddyStage(f), 5); f[C17C_HOME] = true; assert.ok(!palAway17(f)); assert.equal(rideStage(f), 5); assert.ok(!palAway17({ c16d_side: true })); assert.equal(rideStage({}), buddyStage({}));
});
test('友だちの 背中: 1つずつ つながる・ふちは 通れない・落ちる 所が ない', () => {
  const m = MAPS[BACK], reach = (s) => { const seen = new Set([s.y * m.w + s.x]), q = [[s.x, s.y]]; while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = Y * m.w + X; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || seen.has(k) || isBlocked(m, X, Y, () => true)) continue; seen.add(k); q.push([X, Y]); } } return (p) => seen.has(p.y * m.w + p.x); };
  let at = P.arrive; for (const h of P.hops) { const r = reach(at); assert.ok(Array.from({ length: m.w }, (_, x) => ({ x, y: h.y + 1 })).some(r), `${h.k} へ とぶ 所まで 行ける`); assert.ok(!r(h.to), `${h.k} は とんで 行く`); at = h.to; } assert.ok(reach(at)(P.stand));
  assert.ok(BACK_ROWS17C.every((l) => l.length === BACK_ROWS17C[0].length)); for (const t of m.tiles) assert.ok(TILE_INFO[t]);
  for (const [k, old] of Object.entries(TC_OLD)) { assert.ok(T[old] !== undefined, `${k} の 代わり ${old}`); assert.equal(!!TILE_INFO[TC[k]].solid, !!TILE_INFO[T[old]].solid, k); assert.equal(!!TILE_INFO[TC[k]].solid, k.endsWith('_E'), k); }
});
test('字の きまり・せりふの 長さ・書かない こと', () => {
  let n = 0; const fill = (t) => t.replace(/\{buddy\}/g, 'ああああ').replace(/\{n:[^}]*\}/g, 'ああああああああ');
  for (const f of FILES) {
    assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`); assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f);
    const s = src(f).replace(/\$\{KP\}/g, '{n:keeper}').replace(/\$\{TM\}/g, 'ツマミーア').replace(/\$\{CA\}/g, 'ツリバリ船長').replace(/\$\{n\}/g, 'ああああああああ').replace(/\$\{[^}]*\}/g, '10');
    for (const m of s.matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\\n]|\\.)*)`/g)) { const t = m[1] ?? m[2]; if (!/[ぁ-んァ-ン一-龠]/.test(t)) continue; n++; const ls = fill(t).split('\\n'); assert.ok(ls.length <= 2, t); for (const l of ls) assert.ok([...l].length <= 28, `${[...l].length} 字: ${l}`); }
    for (const w of ['カイ、', 'ゼロバン', 'ただいま号', '悪者', '白い光', '歯車', 'けむり', 'さようなら', '会えない', '消えた']) assert.ok(!s.includes(w), `「${w}」を 書かない: ${f}`); assert.ok(!/(?<![0-9])0番/.test(s), f);
  }
  assert.ok(n > 200, `せりふ ${n}`);
});
test('仮の 絵: つかって いる 名前が ぜんぶ かける', () => {
  const used = new Set([...FILES.map(src).join('\n').matchAll(/c17cx_[a-z0-9]+/g)].map((m) => m[0])); assert.ok(used.size >= 9); for (const k of used) assert.ok(C17CX_SPECIALS.includes(k), k); for (const k of C17CX_SPECIALS) for (const f of [0, 1]) assert.ok(paintC17cxSpecial(k, 'down', f)?.done.px.some(Boolean), k);
});
const run = (args) => { const r = spawnSync(process.execPath, ['--import', './test/c17c-open-hook.mjs', ...args], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 500000 }); assert.equal(r.status, 0, r.stderr.slice(-1500)); return r.stdout; };
const play = (mode) => run(['test/c17c-play.mjs', mode]);
test('幕を 開けた 形: 前の 人の ひとこと・前からの 用事は のこる', () => {
  run(['--input-type=module', '-e', `import assert from 'node:assert/strict'; import { SCRIPTS } from './public/js/shared/data/story.js'; import { C17C_AFTER } from './public/js/shared/data/story-c17c.js'; import { MAPS } from './public/js/shared/maps/index.js';
    const ctx = (l) => ({ flag: (k) => l.includes(k), quest: () => 0, c: { quests: {}, flags: {} }, night: false }); for (const [id, a] of Object.entries(C17C_AFTER)) { assert.ok(SCRIPTS[id], id); const l = JSON.stringify(SCRIPTS[id](ctx([a.need, 'c17c_call_camp', 'c17_act2'].filter((f) => f !== a.until)))); assert.ok(l.length > 20, id); for (const st of a.say(ctx([a.need]))) assert.ok(l.includes(JSON.stringify(st)), id); }
    for (const m of Object.values(MAPS)) for (const n of m.npcs) if (n.id.startsWith('c17c_')) assert.ok(SCRIPTS[n.script] && n.show?.all?.length, n.id);`]);
});
test('通し: 1人で（のこりは チズが よぶ・名前の ない 川に つける）', () => play('one'));
test('通し: 1人で（全部 自分で よぶ・べつの 順）', () => play('own'));
test('通し: 2人で', () => play('two'));
test('家族が 分かれて べつの 所を よぶ', () => play('split'));
test('切る 点検: どの 返事待ちで 切れても、その 時の セーブから 1つずつ 進める', () => play('cuts'));
test('2人の 場面の とちゅうで リーダーが 切れても、つづきから', () => play('cut'));
test('ツマミーアに 負けても、もう 一度', () => play('lose'));
test('相棒が いない 間・背中の 道から 下りられる・曲が もどる', () => play('away'));
test('白い 空の あと: 鉄の 森の 卵番・相棒に 話せば、何度でも 野営地へ もどれる（家族・切れた 時も）', () => play('back'));
test('窓を 開けて いる 間に リーダーが 切れた: 4分 たって いても「もどるまで、少し待とう」', () => play('gone'));
test('野営地の 後の 全滅: 鉄の 森・ゆりかごの 間で なく、野営地で 目を 覚ます（前と 後・ほかの 大地・千年前・家族は 今までどおり）', () => play('wake'));
test('「話す」の 方角（白い 空の あと）: 鉄の 森は 卵番・ゆりかごの 間と 庭と 部屋は 出入り口', async () => {
  const code = `const { questDirection } = await import('./public/js/client/ui/menu.js'); const { MAPS } = await import('./public/js/shared/maps/index.js'); const { C17C_OBJ } = await import('./public/js/shared/data/c17c-objective.js');
    const out = []; for (const [m, x, y] of [['c17a_iron', 31.5, 60], ['c17a_iron', 31.5, 39.5], ['c17a_room', 12.5, 10], ['c17b_cradle', 32.5, 60], ['c17b_garden', 24.5, 20]]) out.push(questDirection({ me: { flags: { c17_act2: true }, quests: {}, objective: C17C_OBJ.go }, field: { map: MAPS[m], mapId: m, me: { x, y }, hasFlag: (f) => f === 'c17_act2' } }));
    console.log(JSON.stringify(out));`;
  const r = spawnSync(process.execPath, ['--import', './test/c17c-open-hook.mjs', '--input-type=module', '-e', code], { cwd: new URL('..', import.meta.url), encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr);
  const [far, near, ...via] = JSON.parse(r.stdout.trim().split('\n').pop());
  assert.match(far, /^次の行き先は、ここから北のほう。.+に話すと、.+へもどれる。$/); assert.match(near, /^次の行き先は、すぐ近くだ。.+に話すと、.+へもどれる。$/); for (const q of [far, near]) assert.ok(!q.includes('{'), q);
  assert.equal(via.length, 3); for (const q of via) assert.match(q, /南.*出入り口から行ける。$/);
});
test('目標: 第2幕の「続きは…」が なおる・番号の 名前', () => play('goal'));
