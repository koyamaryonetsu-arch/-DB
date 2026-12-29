// 第6部の 人の 設定が、だまって すてられて いないか（第4幕で、前を 歩く フウラが 動かなかった・飾りや 影の 設定が 効いて いなかった）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { MAPS } from '../public/js/shared/maps/index.js';
import { C18D_MAP as D, C18D_MAP_IDS, PART6_C18D_OPEN } from '../public/js/shared/maps/c18d-flags.js';

const maps = new URL('../public/js/shared/maps/', import.meta.url);
const run = (hooks, ...a) => { const r = spawnSync(process.execPath, ['--no-warnings', ...['npc-opts-hook', ...hooks].flatMap((h) => ['--import', `./test/${h}.mjs`]), 'test/c18-npc-opts.mjs', ...a], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 120000, env: { ...process.env, NODE_TEST_CONTEXT: '' } }); assert.equal(r.status, 0, r.stderr.slice(-800)); return JSON.parse(r.stdout.trim().split('\n').at(-1)); };
for (const hooks of [[], ['c18d-open-hook']]) test(`c18*.js で 人に 書いた 設定は、全部 地図の 人に のこる（${hooks[0] || '今の 旗'}）`, () => {
  const o = run(hooks); assert.deepEqual(o.bad, []);
  const people = readdirSync(maps).filter((f) => /^c18.*\.js$/.test(f) && /\bnpc\(/.test(readFileSync(new URL(f, maps), 'utf8'))); assert.ok(people.length >= 6);
  if (hooks.length || PART6_C18D_OPEN) { for (const f of people) assert.ok(o.files[f] > 0, `${f} の 人を 見て いる`); for (const k of ['deco', 'lift', 'noShadow', 'fuura18']) assert.ok(o.extra[k] > 0, k); }
});
test('すてられる 名前を 書いたら、見つかる', () => { const o = run([], 'bad'); assert.equal(o.bad.length, 1); assert.match(o.bad[0], /zz: nokoranai=true が すてられた/); });
test('第4幕: 前を 歩く フウラは 森 3階と 幹 2階に 1羽ずつ・足跡は 調べられる', { skip: !PART6_C18D_OPEN }, () => {
  for (const id of C18D_MAP_IDS) assert.equal(MAPS[id].npcs.filter((n) => n.fuura18).length, id === D.top ? 0 : 1, id);
  const ato = MAPS.c18c_edge.npcs.filter((n) => /^c18d_ato_/.test(n.id)); assert.equal(ato.length, 8); assert.ok(ato.every((n) => !n.deco && n.noShadow && !n.solid));
});
test('画面: 地図の フウラの 人が、サーバーの 言う 所へ 動く（入口に 立ったまま に ならない）', { skip: !PART6_C18D_OPEN }, async () => {
  const { updatePlay18d, fuuraArt18 } = await import('../public/js/client/c18d-play.js');
  for (const id of C18D_MAP_IDS.filter((k) => k !== D.top)) {
    const map = MAPS[id], n = map.npcs.find((q) => q.fuura18), s = { x: n.x + 0.5, y: n.y + 0.5, dir: 'down' }, f = { map, mapId: id, npcState: new Map([[n.id, s]]), fu18: { x: 20, y: 30, dir: 'left', pose: 'aruku', mv: true, map: id }, game: { sky: { now: () => 5e5 } }, hasFlag: () => false, covered: () => true };
    updatePlay18d(f, 16); assert.deepEqual([s.x, s.y, s.dir, s.moving], [20, 30, 'left', true], id); f.fu18.x = 21; for (let i = 0; i < 120; i++) updatePlay18d(f, 16); assert.ok(Math.abs(s.x - 21) < 0.05, `${id} なめらかに ついて いく`); assert.equal(fuuraArt18(f, n), 'c18a_fuura_aruku');
  }
});
