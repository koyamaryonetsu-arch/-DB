// 第150回: まだ 開いて いない 幕（第5部 第1章 第1幕「大きな足跡」）の 魔物・品・曲が、一覧・配合・卵・ガチャ・宝箱に 出ない。開けたら 出る
//   開けた 時は、べつの node で 旗（PART5_C15A_OPEN）だけ true に した 物を 読んで しらべる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { PART5_C15A_OPEN } from '../public/js/shared/maps/c15a-flags.js';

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
const re = /^(c15a|t15a|m15_(rn|sb|gs|dm|ar|bg|sn|jl)_|m15[th]_)/;
const hit = (list) => [...new Set(list.filter((x) => re.test(String(x))))].length;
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
out.sources = (JSON.stringify(all).match(/"c15a|タタタリュウ|カイガメリュウ|ヨコドリュウ|ゴッツンリュウ|コブンブン|ウマバッタ|マキマイマイ|フワランプ|大きなキバの剣/g) || []).length ? 1 : 0;
// 引く ことは できる（作りかけの 幕の テスト・道具の ため）・店の ランク・追いつきの 上限
const R = await imp('shared/data/shop-rank.js');
const X = await imp('shared/data/exp-slow.js');
out.shop = [R.SHOP_RANK_TOP, R.storyShopRank({ flags: { c14a_start: true, c15a_land: true } })];
out.top = X.storyTopLv();
out.get = !!MONSTERS.c15a_runner && !!MONSTERS.c15a_twin && !!MONSTERS.c15a_twin2 && !!MONSTERS.c15a_hermit && !!ITEMS.c15as_sword && !!ITEMS.c15af_float && !!C.MONSTER_FRIENDS.c15a_runner && !!ABILITIES.m15_rn_kick && !!ENCOUNTER_TABLES.t15a_beach;
console.log('@@' + JSON.stringify(out));
process.exit(0);
`;
const HOOK = `import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(\`export async function load(url, ctx, next) {
  const r = await next(url, ctx);
  const m = /\\\\/maps\\\\/c1([567])([abcd])-flags\\\\.js/.exec(url); // 第1章の 第2〜4幕と 第2・3章は いつも 閉じた 形で（第1幕だけの 数を しらべる）
  if (/\\\\/maps\\\\/c1(?:8[a-d]|9a)-flags\\\\.js/.test(url)) { const t = await (await import('node:fs/promises')).readFile(new URL(url), 'utf8'); if (!/PART6_C1(?:8[A-D]|9A)_OPEN = (true|false);/.test(t)) throw new Error('旗の 形が かわった'); return { ...r, format: 'module', source: t.replace(/(PART6_C1(?:8[A-D]|9A)_OPEN) = true;/, '$1 = false;'), shortCircuit: true }; } // 第6部も 閉じた 形で
  if (!m) return r;
  const { readFile } = await import('node:fs/promises');
  const s = await readFile(new URL(url), 'utf8');
  if (!/export const PART5_C1[567][ABCD]_OPEN = (true|false);/.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(/export const (PART5_C1[567][ABCD]_OPEN) = (true|false);/, 'export const $1 = ' + (m[1] + m[2] === '5a' && OPEN) + ';'), shortCircuit: true };
}\`.replace('&& OPEN', '&& ' + process.env.C15A_OPEN)));`;
async function probe(open) {
  const { stdout } = await promisify(execFile)(process.execPath, ['--no-warnings', '--import', `data:text/javascript,${encodeURIComponent(HOOK)}`, '--input-type=module', '-e', PROBE], { env: { ...process.env, NODE_TEST_CONTEXT: '', C15A_OPEN: String(open) }, maxBuffer: 1e7 });
  return JSON.parse(stdout.split('@@')[1]);
}

test('幕が 閉じて いる 間: 図鑑・配合・品・技・出る 所・音楽の 一覧に 1つも 出ない・店の ランクと 追いつきの 上限は 前の まま', async () => {
  const o = await probe(false);
  assert.ok(o.top <= 154, String(o.top)); // 第4部 第3章 第4幕（第148回）まで
  assert.ok([18, 19].includes(o.shop[0]) && o.shop[1] === 18, String(o.shop)); // 19 は 第4部の おわり（c14d）の 品が 入ると
  assert.deepEqual({ ...o, top: 0, shop: 0 }, { dex: 0, monsters: 0, friends: 0, items: 0, abilities: 0, tables: 0, tracks: 0, pools: 0, breed: 0, sources: 0, shop: 0, top: 0, get: true });
});

// （曲・絵・物語は ほかの 係が 足して いく。ここは 戦いの 係の 物の 数）
test('幕を 開けた 時: ぜんぶ 出る・店は ランク 20・追いつきの 上限は Lv157 の 魔物から', async () => {
  const o = await probe(true);
  assert.equal(o.dex, 11);
  assert.equal(o.monsters, 11);
  assert.equal(o.friends, 8);
  assert.ok(o.items >= 27 && o.abilities >= 28 && o.tables === 3, JSON.stringify(o));
  assert.equal(o.pools, 8, 'まぜ配合の 子に なる');
  assert.ok(o.breed >= 1, 'ふつうの 配合の 子に 出る');
  assert.equal(o.sources, 1);
  assert.deepEqual([o.shop, o.top], [[20, 20], 157]);
});

test('今の 旗: 第5部 第1章を 届ける 版で 開いた', () => assert.equal(PART5_C15A_OPEN, true));

test('閉じて いる 間は、今までの 地図に 第5部の 物が 1つも ない（第4部を クリアした 家族が 谷の村を 歩いても、何も 出ない）', async () => {
  if (PART5_C15A_OPEN) return;
  const { MAPS } = await import('../public/js/shared/maps/index.js');
  for (const m of Object.values(MAPS)) {
    if (/^c15/.test(m.id)) continue;
    const got = [m.npcs, m.triggers, m.actions, m.warps, m.gates, m.chests].flatMap((l) => l || []).filter((o) => /c15[a-d]/.test(JSON.stringify(o)));
    assert.deepEqual(got, [], m.id);
  }
});
