// 版を 届ける 前の たしかめ（tools/save-compat.mjs）が、へった 物を 見のがさないか・今の 版で 読んで 何も へらないか
// ぜんぶの 人で たしかめるのは 道具を じかに: node tools/save-compat.mjs --old <前の 版>
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { compareChar, compareSaves, lostIn, checkUpgrade, treeOf } from '../tools/save-compat.mjs';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OLD = '0581f59a';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kizuna-compat-'));
after(() => fs.rmSync(dir, { recursive: true, force: true }));
const copy = (x) => JSON.parse(JSON.stringify(x));
const C = JSON.parse(fs.readFileSync(path.join(APP, 'test/fixtures/typical-ch4-seed41.json'), 'utf8'));
C.partyKeys = [C.companions[0].key];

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
  // 更新が 戻った 時: 仲間・品・印は へらない（パーティーの ならびから はずれる ことは ある）
  assert.deepEqual(r.back.lost.filter((t) => !/）(partyKeys|wagonKeys): /.test(t)), []);
  assert.deepEqual(r.back.bad, []);
});
