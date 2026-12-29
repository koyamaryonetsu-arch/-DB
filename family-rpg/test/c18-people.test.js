// 第6部: 「いるはずの 人・物が、本当に 地図に いる」 ※ ネタバレ注意
//   地図は maps/index.js の attach… の 順に できる。まだ 無い 人を find や ?. で さがすと、だまって 抜ける（第2幕の 絵かきの ルイが、黄色い かさを 受け取れなかった）
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { MAPS, condOk, isBlocked } from '../public/js/shared/maps/index.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import * as SA from '../public/js/shared/maps/c18a-flags.js';
import { C18B, C18B_LINE } from '../public/js/shared/maps/c18b-flags.js';
import { C18B_MARK as K } from '../public/js/shared/maps/c18b-names.js';
import { CH18B_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c18b.js';
import { C18B_OBJ } from '../public/js/shared/data/c18b-objective.js';
import { C18B_MAP } from '../public/js/shared/maps/c18b-flags.js';
import { WXQ } from '../public/js/shared/data/weather-quest.js';

const dir = new URL('../public/js/shared/', import.meta.url), list = (d, re) => readdirSync(new URL(d, dir)).filter((f) => re.test(f)).map((f) => [f, readFileSync(new URL(`${d}/${f}`, dir), 'utf8')]);
const ids = new Map(), called = new Set(); for (const m of Object.values(MAPS)) { for (const n of m.npcs) { ids.set(n.id, [...(ids.get(n.id) || []), n]); called.add(n.script || n.id); } for (const k of ['actions', 'triggers']) for (const q of m[k] || []) called.add(q.script); }
const opened = new Set(); for (const [f] of list('maps', /^c18[a-z]-flags\.js$/)) { const m = await import(new URL(`maps/${f}`, dir)), k = f[3].toUpperCase(); if (m[`PART6_C18${k}_OPEN`]) opened.add(k); } // 幕を 開ける hook（c18c-open-hook.mjs など）でも 流せる
const open = (k) => opened.has(k);

test('前からの 人を さがして 使う 所: どの 人も、本当に いる', () => {
  const look = list('maps', /^c18[a-z]-(people|play)\.js$/).flatMap(([f, s]) => [...s.matchAll(/\.(?:find|filter)\(\(\w\) => \w\.id === '([a-z0-9_]+)'\)/g)].map((m) => [f, m[1]]).concat([...s.matchAll(/for \(const id of \[((?:'[a-z0-9_]+'(?:, )?)+)\]\) hide\(/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((q) => [f, q[1]]))));
  assert.ok(look.length >= 6, `${look.length}`); for (const [f, id] of look) if (!(/^c18([a-z])/.test(f) && !open(f[3].toUpperCase())) && !/^(bed|window|ladder)$/.test(id)) assert.ok(ids.has(id), `${f} の ${id} が いない`);
});
test('さがした 結果 できる 人・変わる 人（第1幕〜第3幕）', () => {
  if (open('A')) { for (const id of ['c18a_drum', 'c18a_up0', 'c18a_up1', 'c18a_up2', 'c18a_up3', 'c18a_up4', 'c18a_up5']) assert.equal(ids.get(id)?.length, 1, id); assert.ok(ids.get('c15a_orca')[0].show.not.includes(SA.C18A.off)); }
  if (open('B')) { for (const id of ['c18a_hata', 'c18a_haha', 'c18a_hata_n']) assert.ok(ids.get(id)[0].show.not.includes(C18B.kuga), id); assert.ok(ids.get('c18a_haruka_n')[0].show.not.includes(SA.C18A.act1)); assert.equal(ids.get('c18b_rui')?.length, 1, 'c18b_rui'); }
  if (open('C')) assert.equal(ids.get('c18c_hatsuse_h')?.length, 1);
});
test('話を 足した 人・この 章の 台本は、どれも 地図の 人か 物から 始まる', () => {
  const by = new Set(['c18a_bird_event', 'c18a_altar_event', 'c18a_wall_event', 'c18a_plan_event', 'c18c_hikkoshi', 'c18d_hit', 'c18d_shima_event']); // ほかの 台本の 中から 始まる（ただいま号・祭壇・滑車番）
  assert.deepEqual(Object.keys(SCRIPTS).filter((k) => /^c18[a-z]_/.test(k) && open(k[3].toUpperCase()) && !called.has(k) && !by.has(k)), []);
  const far = []; for (const [f, s] of list('data', /^story-c18[a-z]-side\.js$/)) if (open(f[9].toUpperCase())) for (const m of s.matchAll(/(?<=[\s{])([a-z][a-z0-9]*_[a-z0-9_]+|elder): \(x\)/g)) if (SCRIPTS[m[1]] && !called.has(m[1])) far.push(`${f} ${m[1]}`);
  assert.deepEqual(far, []);
});
test('絵かきの ルイ: 雨の かさの 用事の 前・最中・後、どの 時も ちょうど 1人', () => {
  if (!open('B')) return; const town = MAPS.overworld;
  for (const [name, f, n] of [['第2幕の 前', [], 0], ['前', [...C18B_LINE, K.o1], 1], ['最中', [...C18B_LINE, K.o1, WXQ.on], 1], ['最中（かさを 渡した 後）', [...C18B_LINE, K.o1, WXQ.on, 'wxq_c'], 1], ['後', [...C18B_LINE, K.o1, WXQ.done], 1], ['第2幕の 前に 用事を 受けた', [WXQ.on], 1]]) {
    const l = town.npcs.filter((q) => q.script === 'wxq_rui' && condOk(q.show, (k) => f.includes(k))); assert.equal(l.length, n, name); for (const q of l) { assert.equal(q.name, '絵かきのルイ'); assert.ok([[0, 1], [1, 0], [-1, 0], [0, -1]].some(([a, b]) => !isBlocked(town, Math.floor(q.x) + a, Math.floor(q.y) + b, () => false)), `${name} 話しかけられる`); }
  }
});
test('上の たなから 帰る 印は、裏の はしご（調べると 札の 家の 前へ）', () => {
  const l = CH18B_OBJECTIVE_TARGETS[C18B_OBJ.shelf], q = l.find((e) => e.map === C18B_MAP.shelf); assert.ok(q && l.some((e) => e.map === C18B_MAP.r3));
  if (open('B')) assert.equal(MAPS[C18B_MAP.shelf].actions.find((e) => e.x === q.x && e.y === q.y)?.script, 'c18b_home_event', `${q.x},${q.y}`);
});
