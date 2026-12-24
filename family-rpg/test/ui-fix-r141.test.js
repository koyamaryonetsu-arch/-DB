// 第141回: 確かめで 見つかった 画面の 直し（地図・卵の 入手順・地図を どうするか・装備の かきなおし・カジノの 枚数）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { byAt } from '../public/js/shared/got-order.js';

const src = (p) => fs.readFileSync(new URL(`../public/js/client/${p}`, import.meta.url), 'utf8');

test('入手順: 地図・卵は 手に 入れた 時の 新しい 物が 上（同じ 時は あとから 入った ほう）。古い 順は その 逆', () => {
  const l = [{ id: 'a', at: 5 }, { id: 'b', at: 9 }, { id: 'c', at: 9 }, { id: 'd' }, { id: 'e', at: 1 }];
  assert.deepEqual(byAt(l).map((x) => x.id), ['c', 'b', 'a', 'e', 'd']);
  assert.deepEqual(byAt(l, true).map((x) => x.id), ['d', 'e', 'a', 'b', 'c']);
  assert.deepEqual(l.map((x) => x.id), ['a', 'b', 'c', 'd', 'e'], 'もとは かえない');
  assert.deepEqual(byAt(undefined), []);
  const menu = src('ui/menu.js');
  assert.match(menu, /treasureRows\(c, oldTop\)[\s\S]{0,80}eggRows\(c, oldTop\)/);
  assert.match(src('ui/treasure.js'), /byAt\(c\?\.treasureMaps, old\)/);
  assert.match(src('ui/eggs.js'), /byAt\(\[\.\.\.warm,/);
});

test('地図を どうするか: たしかめの まどが 出て いても、戦い・台本が 始まったら 両方 とじる', () => {
  const t = src('ui/treasure.js');
  assert.match(t, /if \(!free\) closeTreasureAsk\(game\)/);
  assert.match(t, /b\.confirm\?\.close\(\)/);
  assert.match(t, /if \(askBox !== mine\) return/, 'とじた あとの 答えで 無くさない');
});

test('装備を 変えたら 返事と 新しい 中みを 待って かきなおす・カジノは 自分の 今の 枚数', () => {
  const m = src('ui/menu.js');
  const pick = m.slice(m.indexOf('async pickGear('), m.indexOf('  lookView(who = '));
  assert.doesNotMatch(pick, /g\.net\.send/);
  assert.equal(pick.match(/return this\.gearCall\(/g).length, 3);
  assert.equal(src('ui/casino.js').match(/let coins = coinsNow\(game, data\)/g).length, 2);
  assert.match(src('ui/roulette.js'), /let coins = coinsNow\(game, data\)/);
});
