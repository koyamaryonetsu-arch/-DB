// 第141回 A組: カジノの 絵と 演出（まちがいの 直しと、見た目を 変えても あそび方が 変わらない こと）
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REELS, SLOT_PAYS, openStops } from '../public/js/shared/data/casino.js';

const src = (f) => readFileSync(new URL(`../public/js/${f}`, import.meta.url), 'utf8');

test('スロットを 開いた とき、どの 行も そろって 見えない', () => {
  const pos = openStops();
  for (const d of [-1, 0, 1]) {
    const row = pos.map((p, i) => REELS[i][(p + d + REELS[i].length) % REELS[i].length]);
    assert.ok(!row.every((x) => x === row[0]), `${d}: ${row}`);
    assert.ok(!SLOT_PAYS.some((p) => p.line.every((s, i) => s === null || s === row[i])), `${d}: ${row}`);
  }
});

test('コイン売り場の 説明に ルーレットと すごろく券が ある', () => {
  const s = src('client/ui/casino.js');
  assert.match(s, /スロット・ポーカー・ルーレットで使えます/);
  assert.match(s, /すごろく券（1枚\$\{TICKET_COINS\}コイン）/);
});

test('ポーカー: 配っている間・取り替えている間の 文が ある', () => {
  const s = src('client/ui/casino.js');
  assert.match(s, /カードを配っています/);
  assert.match(s, /カードを取り替えています/);
});
