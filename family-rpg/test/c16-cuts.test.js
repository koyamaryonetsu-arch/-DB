// 第5部 第2章: どの 段で 切れても 進める（道具は cut-lib.mjs）・閉じて いる 間は 第2章の 名前が どこにも 出ない ※ ネタバレ注意
//   旗が 閉じて いる 間は c16-open-hook.mjs で 開けて 流す。全部を 切るのは node --import ./test/c16-open-hook.mjs test/cut-every.mjs c16a [--two]
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { MAPS } from '../public/js/shared/maps/index.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { itemSources, sourceText } from '../public/js/shared/item-sources.js';
import { chapterOfId, knownChapter } from '../public/js/shared/screen-maps.js';
import { T } from '../public/js/shared/tiles.js';
import { snowAt } from '../public/js/shared/c16a-half.js';
import { PART5_C16A_OPEN } from '../public/js/shared/maps/c16a-flags.js';

const run = (code) => {
  const r = spawnSync(process.execPath, ['--import', './test/c16-open-hook.mjs', '--input-type=module', '-e', code, 'c16-cuts'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 400000, maxBuffer: 1 << 26 });
  assert.equal(r.status, 0, r.stderr.slice(-1500));
  return JSON.parse(r.stdout.trim().split('\n').at(-1));
};
const BAD = ['stuck', 'frozen', 'far', 'error', 'state', 'objective', 'reward', 'bag'];
const sweep = (act, o) => run(`import { sweep } from './test/cut-lib.mjs'; import { ACTS16 } from './test/cut-acts-c16.mjs';
  const r = await sweep(ACTS16.find((a) => a.id === '${act}'), ${JSON.stringify(o)}); console.log(JSON.stringify({ n: r.trials - r.missed, rows: r.rows.map((q) => ({ kind: q.kind, t: [q.stage, q.n + '/' + q.of, q.mode + q.who, q.label, q.kind, q.text].join(' ') })) })); process.exit(0);`);

for (const id of ['c16a', 'c16b', 'c16c', 'c16d']) test(`${id}: どの 段で 切れても、進める・目標が 合う・ごほうびは 1回`, () => {
  const r = sweep(id, { max: 4, modes: ['late', 'boot'] });
  assert.ok(r.n >= 40, `${r.n}`); assert.deepEqual(r.rows.filter((q) => BAD.includes(q.kind)).map((q) => q.t), []);
});

test('北への 道・谷: 雪の 量が 0 の マスを「雪」に しない（まっ白な 四角で 出て しまう）', () => {
  for (const id of ['c16a_road', 'c16a_valley']) { const m = MAPS[id]; let n = 0; m.tiles.forEach((t, i) => { if (t !== T.C16A_SNOW) return; const x = i % m.w, y = Math.floor(i / m.w); n++; assert.ok([[0, 0], [1, 0], [0, 1], [1, 1]].some(([a, b]) => Math.round(snowAt(m, x + a, y + b) * 7) > 0), `${id} ${x},${y}`); }); assert.ok(n > 100); }
});

test('閉じて いる 間: 画面は 第2章を「知らない」・手に入る 所に 第2章の 名前が 出ない', () => {
  if (PART5_C16A_OPEN) return;
  assert.equal(knownChapter(MAPS), 15);
  const names = [...Object.values(MAPS).filter((m) => chapterOfId(m.id) === 16).map((m) => m.name.split('　')[0]), ...Object.entries(SHOPS).filter(([k]) => chapterOfId(k) === 16).map(([, s]) => s.name)];
  assert.ok(names.length > 5);
  for (const id of Object.keys(ITEMS)) for (const s of itemSources(id)) for (const x of names) assert.ok(!sourceText(s, 99).includes(x), `${id}: ${sourceText(s, 99)}`);
});

test('開いた あと: 第2章が 始まる までは 店・場所が「まだ見ぬ土地」・配合の 子も 出ない。始まれば 全部。古い 画面は 入れない', () => {
  const r = run(`import { MAPS } from './public/js/shared/maps/index.js'; import { ITEMS } from './public/js/shared/data/items.js'; import { itemSources, sourceText, UNSEEN_LAND } from './public/js/shared/item-sources.js';
    import { chapterOfId, knownChapter, screenOld } from './public/js/shared/screen-maps.js'; import { newLandKid } from './public/js/shared/data/companions.js'; import { MONSTERS } from './public/js/shared/data/monsters.js';
    const names = Object.values(MAPS).filter((m) => chapterOfId(m.id) === 16).map((m) => m.name.split('　')[0]), who = (...f) => ({ flags: Object.fromEntries(f.map((k) => [k, true])) }), A = who('c15a_start'), B = who('c15a_start', 'c16a_start');
    const text = (id, c) => itemSources(id, undefined, c).map((s) => sourceText(s, 99)).join('/'), ids = Object.keys(ITEMS), leak = ids.filter((id) => names.some((x) => text(id, A).includes(x)));
    const kids = Object.keys(MONSTERS).filter((k) => chapterOfId(k) === 16 && MONSTERS[k].region >= 8);
    console.log(JSON.stringify({ leak, hid: ids.filter((id) => text(id, A).includes(UNSEEN_LAND)).length, open: ids.filter((id) => text(id, B) !== text(id, null)), kids: kids.length, a: kids.filter((k) => !newLandKid(k, MONSTERS, A)), b: kids.filter((k) => newLandKid(k, MONSTERS, B)), c15: newLandKid('c15a_x', { c15a_x: { region: 8 } }, A), known: knownChapter(MAPS), old: screenOld({ conn: { web: true, maps: 15 } }, 'c16a_valley') }));`);
  assert.deepEqual(r.leak, []); assert.ok(r.hid > 5, `${r.hid}`); assert.deepEqual(r.open, []);
  assert.ok(r.kids > 10); assert.deepEqual(r.a, []); assert.deepEqual(r.b, []); assert.equal(r.c15, false);
  assert.equal(r.known, 16); assert.ok(r.old);
});

test('2つの 山に 分かれた 時: 手伝いの 人の 画面は、自分の いる 山の 目標（リーダーの しるしで）', () => {
  const r = run(`import { objectiveOf } from './public/js/client/quest-eyes.js'; import { C16B_OBJ, C16C_OBJ } from './public/js/shared/data/c16bc-objective.js';
    const on = ['c16_act1', 'c16b_start', 'c16b_lamp', 'c16c_start'], g = (map, lead) => ({ me: { flags: lead ? {} : Object.fromEntries(on.map((f) => [f, true])), objective: lead ? 'x' : C16B_OBJ.lamp }, party: { objective: C16B_OBJ.lamp }, worldFlagSet: new Set(on), field: { mapId: map }, visitingLeader: () => (lead ? { name: 'ソラ' } : null) });
    console.log(JSON.stringify([objectiveOf(g('c16c_1', true)) === C16C_OBJ.start, objectiveOf(g('c16b_1', true)) === C16B_OBJ.lamp, objectiveOf(g('c16a_valley', true)) === C16B_OBJ.lamp, objectiveOf(g('c16c_1', false)) === C16C_OBJ.start]));`);
  assert.deepEqual(r, [true, true, true, true]);
});
