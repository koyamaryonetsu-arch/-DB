// 第173回: まだ 開いて いない 幕（第6部 第1章 第1幕「鳥のいない朝」）の 魔物・品・曲が、一覧・配合・卵・ガチャ・宝箱に 出ない。開けたら 出る
//   開けた 時は、べつの node で 旗（PART6_C18A_OPEN）だけ true に した 物を 読んで しらべる（作りは c17d-hidden-r159.test.js と おなじ）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { PART6_C18A_OPEN } from '../public/js/shared/maps/c18a-flags.js';

const at = (p) => new URL(`../public/js/${p}`, import.meta.url).href;
const PROBE = `
const at = (p) => ${JSON.stringify(at(''))} + p;
const imp = (p) => import(at(p));
const { MONSTERS } = await imp('shared/data/monsters.js');
const C = await imp('shared/data/companions.js');
const { ITEMS } = await imp('shared/data/items.js');
const { ABILITIES } = await imp('shared/data/abilities.js');
const { ENCOUNTER_TABLES } = await imp('shared/data/encounters.js');
await imp('shared/maps/c18a.js');
const { SHOPS } = await imp('shared/data/shops.js');
const { TRACK_IDS } = await imp('client/audio.js');
const re = /^(c18a|t18a|m18_|m18i_|m18n_)/;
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
out.sources = /"c18a|文くらげ|船呑み|帆布のコート/.test(JSON.stringify(all)) ? 1 : 0;
// 引く ことは できる（作りかけの 幕の テスト・道具の ため）
out.get = !!MONSTERS.c18a_fumi && !!MONSTERS.c18a_funanomi && !!ITEMS.c18af_coat && !!C.MONSTER_FRIENDS.c18a_fumi && !!ABILITIES.m18n_breath && !!ENCOUNTER_TABLES.t18a_drift;
console.log('@@' + JSON.stringify(out));
process.exit(0);
`;
const HOOK = `import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(\`export async function load(url, ctx, next) {
  const r = await next(url, ctx);
  const shut = /\\\\/c18([bc])-flags\\\\.js$/.exec(url)?.[1]; if (!shut && !url.endsWith('/c18a-flags.js')) return r; // 第2幕・第3幕は、いつも 閉じて しらべる（第1幕の 物だけ 数える）
  const { readFile } = await import('node:fs/promises'), s = await readFile(new URL(url), 'utf8'), re = /export const PART6_C18[ABC]_OPEN = (true|false);/;
  if (!re.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(re, shut ? 'export const PART6_C18' + shut.toUpperCase() + '_OPEN = false;' : 'export const PART6_C18A_OPEN = OPEN_NOW;'), shortCircuit: true };
}\`.replace('OPEN_NOW', process.env.C18_OPEN === '1')));`;
async function probe(open) {
  const { stdout } = await promisify(execFile)(process.execPath, ['--no-warnings', '--import', `data:text/javascript,${encodeURIComponent(HOOK)}`, '--input-type=module', '-e', PROBE], { env: { ...process.env, NODE_TEST_CONTEXT: '', C18_OPEN: open ? '1' : '0' }, maxBuffer: 1e7 });
  return JSON.parse(stdout.split('@@')[1]);
}

test('幕が 閉じて いる 間: 図鑑・配合・品・技・出る 所・店・音楽の 一覧に 1つも 出ない', async () => {
  assert.deepEqual(await probe(false), { dex: 0, monsters: 0, friends: 0, items: 0, abilities: 0, tables: 0, tracks: 0, shops: 0, pools: 0, breed: 0, sources: 0, get: true });
});

test('幕を 開けた 時: ぜんぶ 出る', async () => {
  const o = await probe(true);
  assert.deepEqual([o.dex, o.monsters, o.friends, o.tables, o.pools, o.abilities, o.shops], [8, 8, 6, 2, 6, 27, 10]);
  assert.ok(o.items >= 20 && o.sources === 1, JSON.stringify(o));
});

test('今の 旗: 開いて いる', () => assert.equal(PART6_C18A_OPEN, true));
