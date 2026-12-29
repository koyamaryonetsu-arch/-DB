// 開く 前の 幕（第6部 第2章 第2幕）の 魔物・品・曲が、一覧・配合・卵・ガチャ・宝箱に 出ない。開けたら 出る
//   開けた 時は、べつの node で 旗（PART6_C19B_OPEN と 前の 5つ）だけ true に した 物を 読んで しらべる（作りは c18a-hidden-r173.test.js と おなじ）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { PART6_C19B_OPEN } from '../public/js/shared/maps/c19b-flags.js';
const at = (p) => new URL(`../public/js/${p}`, import.meta.url).href;
const PROBE = `
const at = (p) => ${JSON.stringify(at(''))} + p;
const imp = (p) => import(at(p));
const { MONSTERS } = await imp('shared/data/monsters.js');
const C = await imp('shared/data/companions.js');
const { ITEMS } = await imp('shared/data/items.js');
const { ABILITIES } = await imp('shared/data/abilities.js');
const { ENCOUNTER_TABLES } = await imp('shared/data/encounters.js');
const { SHOPS } = await imp('shared/data/shops.js');
const { TRACK_IDS } = await imp('client/audio.js');
const re = /^(c19b|t19b|m21_|m21n_|m21k_)/;
const hit = (list) => new Set(list.filter((x) => re.test(String(x)))).size;
const out = {};
out.dex = hit(C.bestiaryOrder(MONSTERS));
out.monsters = hit(Object.keys(MONSTERS));
out.friends = hit(Object.keys(C.MONSTER_FRIENDS));
out.items = hit(Object.keys(ITEMS));
out.abilities = hit(Object.keys(ABILITIES));
out.tables = hit(Object.keys(ENCOUNTER_TABLES));
out.tracks = hit(TRACK_IDS);
out.shops = hit(Object.values(SHOPS).flatMap((s) => [...(s.items || []), ...(s.more || []).flatMap((m) => m.items || [])]));
const races = [...new Set(Object.values(MONSTERS).map((m) => m.race))];
out.pools = hit(races.flatMap((a) => [...C.familyPool(a, MONSTERS), ...races.flatMap((b) => C.mixPool(a, b, MONSTERS))]));
const lv = { level: 40, plus: 0 }, kids = [], some = Object.keys(C.MONSTER_FRIENDS).filter((sp) => MONSTERS[sp] && !re.test(sp)).slice(0, 400);
for (let i = 0; i < some.length; i += 1) kids.push(...(C.breedCandidates({ species: some[i], ...lv }, { species: some[(i * 7 + 3) % some.length], ...lv }, MONSTERS)?.list || []));
out.breed = hit(kids.map((k) => k.species || k));
const src = await imp('shared/item-sources.js'), all = {};
for (const f of Object.values(src)) if (typeof f === 'function' && f.length === 1) for (const id of Object.keys(ITEMS)) { try { all[id] = [all[id], f(id)]; } catch { /* */ } }
out.sources = /"c19b|音ため貝|鳴りやまず|えんとつ帽/.test(JSON.stringify(all)) ? 1 : 0;
// 引く ことは できる（作りかけの 幕の テスト・道具の ため）
out.get = !!MONSTERS.c19b_otogai && !!MONSTERS.c19b_kusuburi && !!ITEMS.c19bf_entotsu && !!C.MONSTER_FRIENDS.c19b_otogai && !!ABILITIES.m21k_aogu && !!ENCOUNTER_TABLES.t19b_kemuri;
console.log('@@' + JSON.stringify(out));
process.exit(0);
`;
const HOOK = new URL('./c19b-open-hook.mjs', import.meta.url).href;
async function probe(open) {
  const { stdout } = await promisify(execFile)(process.execPath, ['--no-warnings', '--import', HOOK, '--input-type=module', '-e', PROBE], { env: { ...process.env, NODE_TEST_CONTEXT: '', C19B_SHUT: open ? '' : '1' }, maxBuffer: 1e7 });
  return JSON.parse(stdout.split('@@')[1]);
}
test('幕が 閉じて いる 間: 図鑑・配合・品・技・出る 所・店・音楽の 一覧に 1つも 出ない（引く ことは できる）', async () => {
  assert.deepEqual(await probe(false), { dex: 0, monsters: 0, friends: 0, items: 0, abilities: 0, tables: 0, tracks: 0, shops: 0, pools: 0, breed: 0, sources: 0, get: true });
});
test('幕を 開けた 時: ぜんぶ 出る', async () => {
  const o = await probe(true);
  assert.deepEqual([o.dex, o.monsters, o.friends, o.tables, o.pools, o.abilities], [10, 10, 8, 2, 8, 29]);
  assert.ok([0, 12].includes(o.shops), `${o.shops}`); // 0 … 店（shops.js の c19b_shop）が まだ ない 間だけ
  assert.ok(o.items >= 19 && o.sources === 1, JSON.stringify(o));
});
test('今の 旗: 閉じて いる', () => assert.equal(PART6_C19B_OPEN, false));
