// 第148回: まだ 開いて いない 幕（第4部 第3章 第4幕「わけあう日」）の 魔物・品・曲が、一覧・配合・卵・ガチャ・宝箱に 出ない。開けたら 出る
//   開けた 時は、べつの node で 旗（PART4_C14D_OPEN）だけ true に した 物を 読んで しらべる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { PART4_C14D_OPEN } from '../public/js/shared/maps/c14d-flags.js';

const at = (p) => new URL(`../public/js/${p}`, import.meta.url).href;
// どこに いくつ 出るか（closed・open の 両方で 同じ 物を しらべる）
const PROBE = `
const at = (p) => ${JSON.stringify(at(''))} + p;
const imp = (p) => import(at(p));
const { MONSTERS } = await imp('shared/data/monsters.js');
const C = await imp('shared/data/companions.js');
const { ITEMS } = await imp('shared/data/items.js');
const { ABILITIES } = await imp('shared/data/abilities.js');
const { ENCOUNTER_TABLES } = await imp('shared/data/encounters.js');
const { TRACK_IDS } = await imp('client/audio.js');
const re = /^(c14d|t14d|m14_(tw|pg|ch|my)_|m14b_)/;
const hit = (list) => [...new Set(list.filter((x) => re.test(String(x))))].length;
const out = {};
out.dex = hit(C.bestiaryOrder(MONSTERS));
out.monsters = hit(Object.keys(MONSTERS));
out.friends = hit(Object.keys(C.MONSTER_FRIENDS));
out.items = hit(Object.keys(ITEMS));
out.base = hit(Object.keys(ITEMS).filter((k) => !k.includes('+')));
out.abilities = hit(Object.keys(ABILITIES));
out.tables = hit(Object.keys(ENCOUNTER_TABLES));
out.tracks = hit(TRACK_IDS);
// 系統配合・まぜ配合
const races = [...new Set(Object.values(MONSTERS).map((m) => m.race))];
out.pools = hit(races.flatMap((a) => [...C.familyPool(a, MONSTERS), ...races.flatMap((b) => C.mixPool(a, b, MONSTERS))]));
// まぜ配合・系統配合の 子が 出る 組が あるか（どの 仲間 どうしでも）
const lv = { level: 40, plus: 0 };
const kids = [];
const some = Object.keys(C.MONSTER_FRIENDS).filter((sp) => MONSTERS[sp] && !re.test(sp)).slice(0, 400);
for (let i = 0; i < some.length; i += 1) kids.push(...(C.breedCandidates({ species: some[i], ...lv }, { species: some[(i * 7 + 3) % some.length], ...lv }, MONSTERS)?.list || []));
out.breed = hit(kids.map((k) => k.species || k));
// ひみつの ダンジョン・道具の 手に入る 所・幻の書の タグ
const src = await imp('shared/item-sources.js');
const all = {};
for (const [k, f] of Object.entries(src)) if (typeof f === 'function' && f.length === 1) for (const id of Object.keys(ITEMS)) { try { all[id] = [all[id], f(id)]; } catch { /* */ } }
out.sources = (JSON.stringify(all).match(/"c14d_|よろよろタワー|ひらりページ|まちぼうけイス|もやもやっ子/g) || []).length ? 1 : 0;
// 引く ことは できる（作りかけの 幕の テスト・道具の ため）
out.vehicles = hit(Object.keys((await imp('shared/data/vehicles.js')).VEHICLES));
out.get = ['c14d_m_plate', 'c14d_big'].every((id) => MONSTERS[id]) && !!C.MONSTER_FRIENDS.c14d_m_plate && !!ABILITIES.m14_tw_lean && !!ENCOUNTER_TABLES.t14d_deep && !!ITEMS.c14ds_sword && !!ITEMS.c14d_t_sword;
console.log('@@' + JSON.stringify(out));
process.exit(0);
`;
const HOOK = `import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(\`export async function load(url, ctx, next) {
  const r = await next(url, ctx);
  if (!url.includes('/maps/c14d-flags.js')) return r;
  const { readFile } = await import('node:fs/promises');
  const s = await readFile(new URL(url), 'utf8');
  if (!/export const PART4_C14D_OPEN = (true|false);/.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(/export const PART4_C14D_OPEN = (true|false);/, 'export const PART4_C14D_OPEN = ' + OPEN + ';'), shortCircuit: true };
}\`.replace('OPEN +', process.env.C14D_OPEN + ' +')));`;
async function probe(open) {
  const { stdout } = await promisify(execFile)(process.execPath, ['--no-warnings', '--import', `data:text/javascript,${encodeURIComponent(HOOK)}`, '--input-type=module', '-e', PROBE], { env: { ...process.env, NODE_TEST_CONTEXT: '', C14D_OPEN: String(open) }, maxBuffer: 1e7 });
  return JSON.parse(stdout.split('@@')[1]);
}

test('幕が 閉じて いる 間: 図鑑・配合・品・技・出る 所・音楽の 一覧に 1つも 出ない', async () => {
  const o = await probe(false);
  assert.deepEqual(o, { dex: 0, monsters: 0, friends: 0, items: 0, base: 0, abilities: 0, tables: 0, tracks: 0, pools: 0, breed: 0, sources: 0, vehicles: 0, get: true });
});

// （絵と 物語は ほかの 係が 足して いく。ここは B班の 物の 数）
test('幕を 開けた 時: ぜんぶ 出る', async () => {
  const o = await probe(true);
  assert.deepEqual([o.dex, o.monsters, o.friends, o.base, o.abilities, o.tables, o.vehicles], [5, 5, 4, 22, 16, 1, 1], JSON.stringify(o));
  assert.equal(o.pools, 4, 'まぜ配合の 子に なる');
  assert.ok(o.breed >= 1, 'ふつうの 配合の 子に 出る');
  assert.ok(o.tracks >= 4 && o.sources === 1);
});

test('今の 旗: 幕は まだ 閉じて いる（開ける のは メイン。開けたら この 行を なおす）', () => assert.equal(PART4_C14D_OPEN, false));
