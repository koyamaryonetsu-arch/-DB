// 第157回: まだ 開いて いない 幕（第5部 第2章 第2幕「火の山」・第3幕「氷の山」）の 魔物・品・曲が、一覧・配合・卵・ガチャ・宝箱に 出ない。開けたら 出る
//   開けた 時は、べつの node で 旗（PART5_C16B_OPEN・PART5_C16C_OPEN）だけ true に した 物を 読んで しらべる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { PART5_C16B_OPEN } from '../public/js/shared/maps/c16b-flags.js';
import { PART5_C16C_OPEN } from '../public/js/shared/maps/c16c-flags.js';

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
const re = /^(c16b(?!x)|t16b|m16b_|m16k_|c16c(?!x)|t16c|m16c_|m16m_)/, fire = /^(c16b(?!cs|x)|t16b|m16b_|m16k_)/, ice = /^(c16c(?!x)|t16c|m16c_|m16m_)/;
const hit = (list) => { const l = [...new Set(list.filter((x) => re.test(String(x))))]; return [l.filter((x) => fire.test(x)).length, l.filter((x) => ice.test(x)).length]; };
const out = {};
out.dex = hit(C.bestiaryOrder(MONSTERS));
out.monsters = hit(Object.keys(MONSTERS));
out.friends = hit(Object.keys(C.MONSTER_FRIENDS));
out.items = hit(Object.keys(ITEMS));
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
out.sources = (JSON.stringify(all).match(/"c16[bc]|スミッコ|アカリトカゲ|ポンガン|ヒノコガ|ユキノコ|スベリン|コオリビ|フブクロウ|雪どけの剣/g) || []).length ? 1 : 0;
// 引く ことは できる（作りかけの 幕の テスト・道具の ため）
out.get = !!MONSTERS.c16b_coal && !!MONSTERS.c16c_mofu && !!ITEMS.c16bcs_sword && !!ITEMS.c16b_red_shell && !!C.MONSTER_FRIENDS.c16c_owl && !!ABILITIES.m16k_tap && !!ENCOUNTER_TABLES.t16c_cave;
const { RECIPES } = await imp('shared/data/forge.js');
out.craft = [Object.keys(ITEMS).filter((x) => /^c16bcs_[a-z]+$/.test(x)).length, RECIPES.filter((r) => r.id.startsWith('c16bcs_')).length];
console.log('@@' + JSON.stringify(out));
process.exit(0);
`;
const HOOK = `import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(\`export async function load(url, ctx, next) {
  const r = await next(url, ctx), m = /c16([bc])-flags[.]js/.exec(url);
  if (!m) return r;
  const K = m[1].toUpperCase(), { readFile } = await import('node:fs/promises'), s = await readFile(new URL(url), 'utf8'), re = new RegExp('export const PART5_C16' + K + '_OPEN = (true|false);');
  if (!re.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(re, 'export const PART5_C16' + K + '_OPEN = ' + 'OPEN_LIST'.includes(K) + ';'), shortCircuit: true };
}\`.replace('OPEN_LIST', process.env.C16_OPEN || '-')));`;
async function probe(open) {
  const { stdout } = await promisify(execFile)(process.execPath, ['--no-warnings', '--import', `data:text/javascript,${encodeURIComponent(HOOK)}`, '--input-type=module', '-e', PROBE], { env: { ...process.env, NODE_TEST_CONTEXT: '', C16_OPEN: open }, maxBuffer: 1e7 });
  return JSON.parse(stdout.split('@@')[1]);
}
const Z = [0, 0];

test('幕が 閉じて いる 間: 図鑑・配合・品・技・出る 所・音楽・鍛冶屋の 一覧に 1つも 出ない', async () => {
  assert.deepEqual(await probe('-'), { dex: Z, monsters: Z, friends: Z, items: Z, abilities: Z, tables: Z, tracks: Z, pools: Z, breed: Z, sources: 0, get: true, craft: Z });
});

// 2つの 山は 1つずつ 開けても、もう 1つの 山の 物は 出ない（合わせの品は 両方 開いて から）
// （曲・絵・物語は ほかの 係が 足して いく。ここは 戦いの 係の 物の 数）
test('幕を 開けた 時: その 山の 物だけ ぜんぶ 出る', async () => {
  for (const [open, k] of [['B', [1, 0]], ['C', [0, 1]], ['BC', [1, 1]]]) {
    const o = await probe(open), x = (a, b) => [a * k[0], b * k[1]];
    assert.deepEqual([o.dex, o.monsters, o.friends, o.tables, o.pools, o.abilities], [x(5, 5), x(5, 5), x(4, 4), x(2, 2), x(4, 4), x(16, 17)], open);
    assert.ok(o.items[0] >= 5 * k[0] && o.items[1] >= 5 * k[1] && o.items.every((n, i) => k[i] || !n) && o.sources === 1, `${open} ${JSON.stringify(o)}`);
    assert.deepEqual(o.craft, open === 'BC' ? [4, 4] : Z, open);
  }
});

test('今の 旗: どちらの 幕も まだ 閉じて いる（開ける のは メイン。開けたら この 行を なおす）', () => assert.deepEqual([PART5_C16B_OPEN, PART5_C16C_OPEN], [false, false]));
