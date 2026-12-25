// 第158回（まとめ役）: 第5部 第2章を 1つに つないだ 形の たしかめ（行き来・家族が 分かれた 時・名前の 立て札・旗の 決まり・番号の 重なり）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { MAPS } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { PART5_C15D_OPEN } from '../public/js/shared/maps/c15d-flags.js';
import { PART5_C16A_OPEN, C16A_LINE, C16A_MAP_IDS } from '../public/js/shared/maps/c16a-flags.js';
import { PART5_C16B_OPEN, C16B_LINE, C16B_MAP_IDS } from '../public/js/shared/maps/c16b-flags.js';
import { PART5_C16C_OPEN, C16C_LINE, C16C_MAP_IDS } from '../public/js/shared/maps/c16c-flags.js';
import { PART5_C16D_OPEN, C16D_LINE, C16D_MAP_IDS, C16D_BATTLE } from '../public/js/shared/maps/c16d-flags.js';

const IDS = [...C16A_MAP_IDS, ...C16B_MAP_IDS, ...C16C_MAP_IDS, ...C16D_MAP_IDS];
const run = (file, mode) => { const r = spawnSync(process.execPath, ['--import', './test/c16-open-hook.mjs', file, mode], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 170000 }); assert.equal(r.status, 0, r.stderr.slice(-900)); return JSON.parse(r.stdout.trim().split('\n').at(-1)); };

test('旗: 前の 幕が 開くまで 次は 開けない。第4幕は ヒエモエの 本物の 戦いが 入るまで 開けない', () => {
  const l = [PART5_C15D_OPEN, PART5_C16A_OPEN, PART5_C16B_OPEN, PART5_C16C_OPEN, PART5_C16D_OPEN];
  if (l[2] || l[3]) assert.ok(l[1], '第1幕が 先'); if (l[1]) assert.ok(l[0], '第1章が 先');
  if (l[4]) { assert.ok(l[2] && l[3], '2つの 山が 先'); assert.ok(FIXED_ENCOUNTERS[C16D_BATTLE.hiemoe] && MONSTERS.c16d_hiemoe, 'ヒエモエの 戦いが まだ ない（仮の 相手の まま 開けない）'); }
});
test('閉じて いる 間: 今の 地図から 第2章へ 入る 道・場面が 1つも ない', () => {
  if (PART5_C16A_OPEN) return;
  const mine = new Set(IDS); for (const m of Object.values(MAPS)) if (!mine.has(m.id)) { assert.ok(![...m.warps, ...(m.links || [])].some((w) => mine.has(w.to?.map || w.to)), `${m.id} から 入れて しまう`); assert.ok(!m.triggers.some((t) => /^c16/.test(t.script || t.id)), m.id); }
});
test('入口: 開いた 形では、まえの 幕を 終えて いない 人に 先の 幕の 道・ふむ所・人が 1つも 出ない。閉じた 形では、道が 1つも ない', () => {
  for (const [hook, acts] of [['c16-shut-hook', 0], ['c16-open-hook', 4], ['c17d-open-hook', 8]]) {
    const r = spawnSync(process.execPath, ['--import', `./test/${hook}.mjs`, 'test/c16-gate.mjs'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 170000 }); assert.equal(r.status, 0, r.stderr.slice(-900));
    const o = JSON.parse(r.stdout.trim().split('\n').pop()); assert.deepEqual(o.bad, [], hook); assert.equal(o.ways.length > 0, acts > 0, hook);
    if (acts) assert.ok(o.seen.length >= acts, `${hook} ${o.seen}`); // 開いた 幕には、かならず 入口が ある
  }
});
test('番号・名前: タイル・印・地図・宝箱・人・台本が 重ならない', () => {
  const dir = new URL('../public/js/shared/', import.meta.url), src = readFileSync(new URL('tiles.js', dir), 'utf8'), seen = new Map();
  for (const k of Object.keys(T).filter((q) => /^C1[56]/.test(q))) { assert.ok(!seen.has(T[k]), `${k} と ${seen.get(T[k])}`); seen.set(T[k], k); assert.ok(TILE_INFO[T[k]], k); }
  const defs = [...src.matchAll(/def\(T\.(C16\w+)/g)].map((m) => m[1]); assert.equal(new Set(defs).size, defs.length, '同じ タイルを 2回 書いて いる');
  const line = [...C16A_LINE, ...C16B_LINE, ...C16C_LINE, ...C16D_LINE]; assert.equal(new Set(line).size, line.length); assert.equal(new Set(IDS).size, IDS.length);
  const chest = Object.values(MAPS).flatMap((m) => m.chests.map((c) => c.id)), c16 = chest.filter((c) => /^c16/.test(c)); assert.equal(new Set(c16).size, c16.length); for (const c of c16) assert.ok(!line.includes(c), c);
  const names = readdirSync(new URL('maps/', dir)).filter((f) => /^c16\w-names\.js$/.test(f)).flatMap((f) => [...readFileSync(new URL(`maps/${f}`, dir), 'utf8').matchAll(/'(c16[a-d]_[mlgb]\d+)'/g)].map((m) => m[1])); assert.equal(new Set(names).size, names.length, '小さな 印');
  for (const id of IDS) { const m = MAPS[id], n = m.npcs.map((q) => q.id); assert.equal(new Set(n).size, n.length, id); for (const q of [...m.triggers, ...m.actions, ...m.npcs]) if (/^c16/.test(q.script || '')) assert.ok(SCRIPTS[q.script], `${id}: ${q.script}`); }
});
test('行き来: どの 進み具合でも、行ける 所からは かならず 歩いて 村へ 帰れる。つなぎ目は ぜんぶ 行きと 帰りが ある', () => {
  const r = run('test/c16-walk.mjs', 'walk'); assert.deepEqual(r.out.filter((o) => o.lost.length), []); assert.deepEqual(r.one, ['c16b_race>c16b_2'], '溶岩すべりの 川だけは 帰りだけの 道（入るのは クエストから）'); assert.ok(r.race > 1000, '溶岩すべりの 川からも 帰れる'); assert.deepEqual(r.gates, [true, true]);
  const at = (n) => r.out.find((o) => o.n === n).maps; assert.ok(at('谷7').includes('c16b_1') && at('谷7').includes('c16c_1')); assert.ok(!at('谷6').includes('c16b_1')); assert.equal(at('底10').length, IDS.length, 'ぜんぶの 地図へ 行ける'); assert.ok(!at('火6氷6').includes('c16d_1') && at('火6氷7').includes('c16d_1'), '山の 底は 両方の あと');
  assert.ok(r.plate.no && !r.plate.before && r.plate.side >= 2, '立て札');
});
test('ほんとうの 世界で 1しゅう・手伝いに 来た 人は 分かれたら 自分の 所へ', () => { run('test/c16-int-play.mjs', 'round'); run('test/c16-int-play.mjs', 'party'); });
test('2つの 山の 名前の 立て札: 1回だけ・2つ いっしょに かえる', () => { run('test/c16-int-play.mjs', 'plate'); });
test('足元が 湯や 立て札に 変わっても、中に とじこめられない（ほった 人・入り直した 人・あとから 来た 家族）', () => { assert.ok(run('test/c16-int-play.mjs', 'shore').shore > 10); });
test('目標の 印: 1つの 地図に 1つ（もう 終わった 所を ささない。2つの 山を えらぶ 時だけ 2つ）', () => { const r = run('test/c16-int-play.mjs', 'marks'); assert.deepEqual(r.bad, []); assert.ok(r.n > 20); });
test('第4幕の お礼の 品 3つ: 1人 1回ずつ', () => { run('test/c16-int-play.mjs', 'gift'); });
