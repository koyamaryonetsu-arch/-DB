// 版を 届ける 前の たしかめ（tools/save-compat.mjs）が、へった 物を 見のがさないか・今の 版で 読んで 何も へらないか
// ぜんぶの 人で たしかめるのは 道具を じかに: node tools/save-compat.mjs --old <前の 版>
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ITEMS } from '../public/js/shared/data/items.js';
import { repairChar } from '../public/js/shared/world/save.js';
import { itemsOf, compareChar, compareSaves, lostIn, checkUpgrade, treeOf } from '../tools/save-compat.mjs';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OLD = '0581f59a';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kizuna-compat-'));
after(() => fs.rmSync(dir, { recursive: true, force: true }));
const copy = (x) => JSON.parse(JSON.stringify(x));
const C = JSON.parse(fs.readFileSync(path.join(APP, 'test/fixtures/typical-ch4-seed41.json'), 'utf8'));
C.partyKeys = [C.companions[0].key];

test('知らない 版の 物: いま 届いて いる 形の 直し（repairChar）は、装備の 効果も 着ている 物も 仲間も しまって、何も けさない', () => {
  const c = copy(C), n0 = itemsOf(c), w = c.equip.weapon;
  c.equip.armor = 'zz_new_armor'; c.items.push({ id: 'zz_new_item', n: 3 }); c.keyItems.push('zz_new_key'); c.gearFx = { ...(c.gearFx || {}), zz_new_armor: [{ k: 'crit', v: 3 }] }; c.flags.zz_new = true;
  c.companions.push({ key: 'm999', kind: 'monster', species: 'zz_new_mon', char: { ...copy(c.companions[0].char), species: 'zz_new_mon' } });
  const k = repairChar(repairChar(copy(c)));
  assert.ok(k.flags.zz_new && k.stash.gearFx.zz_new_armor && k.stash.keyItems.includes('zz_new_key') && k.stash.companions.some((e) => e.key === 'm999') && k.equip.weapon === w);
  assert.deepEqual([itemsOf(k).zz_new_armor, itemsOf(k).zz_new_item, Object.keys(n0).filter((id) => id !== C.equip.armor && !(itemsOf(k)[id] >= n0[id]))], [1, 3, []]);
});

test('ためしの セーブの 人は、本当に 装備を 着て いる（品の 種類の 見方が ちがうと、着ている 物を 1つも しらべない）', () => {
  const src = fs.readFileSync(path.join(APP, 'tools/save-compat.mjs'), 'utf8');
  assert.ok(!/ITEMS\[id\]\.slot/.test(src) && C.equip.weapon && ITEMS[C.equip.weapon].type === 'weapon');
});

test('くらべる 道具: 1つでも へったら 見つける・場所が かわる だけなら 何も 言わない', () => {
  assert.deepEqual(compareChar(C, copy(C)), []);
  const less = (f) => { const a = copy(C); f(a); return compareChar(C, a).length; };
  assert.ok(less((a) => { a.level--; }));
  assert.ok(less((a) => { a.exp--; }));
  assert.ok(less((a) => { a.gold--; }));
  assert.ok(less((a) => { a.items[0].n--; }));
  assert.ok(less((a) => { a.items.pop(); }));
  assert.ok(less((a) => { a.keyItems.pop(); }));
  assert.ok(less((a) => { a.companions.pop(); }));
  assert.ok(less((a) => { a.companions[0].char.level--; }));
  assert.ok(less((a) => { delete a.flags[Object.keys(a.flags)[3]]; }));
  assert.ok(less((a) => { delete a.chests[Object.keys(a.chests)[0]]; }));
  assert.ok(less((a) => { a.equip.weapon = null; }));
  assert.ok(less((a) => { a.jobs[a.job].lv--; }));
  assert.ok(less((a) => { delete a.jobs[Object.keys(a.jobs)[1]]; }));
  assert.ok(less((a) => { a.job = 'jester'; }));
  assert.ok(less((a) => { a.name = 'x'; }));
  assert.ok(less((a) => { a.partyKeys = []; }));
  // ふえる・歩く・ふくろから 預かり所へ は よい
  assert.equal(less((a) => { a.pos = { map: 'town', x: 1, y: 1 }; a.hp = 1; a.gold += 5; a.flags.new_one = true; }), 0);
  assert.equal(less((a) => { a.bank = { gold: (a.bank?.gold || 0) + a.gold, items: [...(a.bank?.items || []), a.items.pop()] }; a.gold = 0; }), 0);
  assert.equal(compareSaves({ version: 4, characters: { a: C }, missions: { x: 2 } }, { version: 4, characters: {}, missions: { x: 1 } }).length, 2);
  assert.deepEqual(lostIn({ 知らない: [1, 2] }, { 知らない: [2] }), ['知らない: 消えた 1']);
});

let has = true;
try { execFileSync('git', ['cat-file', '-e', `${OLD}^{commit}`], { cwd: APP, stdio: 'ignore' }); } catch { has = false; }
test('前の 版の セーブ（第1部〜第4部 第3章）を 今の 版で 読んでも、何も へらず、みんな 遊べる', { skip: !has && 'git の 前の 版が ない', timeout: 300000 }, () => {
  const r = checkUpgrade(treeOf(OLD, path.join(dir, 'old')), APP, dir, { every: 9 });
  assert.ok(r.people > 80);
  assert.deepEqual(r.lost, []);
  assert.deepEqual(r.bad, []);
  // 更新が 戻った 時: 仲間・品・印は へらない（パーティーの ならびから はずれる・前の 版が 知らない 着ている 物が ふくろへ もどる ことは ある。品の 数は「品.」の 行で 見て いる）
  assert.deepEqual(r.back.lost.filter((t) => !/）(partyKeys|wagonKeys): /.test(t) && !/）(着ている物|仲間 m\d+) (weapon|armor|shield|head|acc): \S+ → なし$/.test(t)
    && !/）(gearFx|alchemy\.cap)\.\S+: /.test(t)), []); // 装備に つけた 効果は、この 前の 版（0581f59a）が まだ しまえない だけ（いま 届いて いる 版は しまう ＝ stashMore。下の テスト）
  assert.deepEqual(r.back.bad, []);
});
