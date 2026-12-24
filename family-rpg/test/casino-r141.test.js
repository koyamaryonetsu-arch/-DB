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

test('当たりの 段は 倍率だけで きまる（スロット・ポーカーとも 4段。いちばん 上は ×100 から）', async () => {
  const { winTier, winLevel } = await import('../public/js/client/ui/casino-fx.js');
  const { POKER_PAY_HANDS } = await import('../public/js/shared/data/casino.js');
  const slot = Object.fromEntries(SLOT_PAYS.map((p) => [p.mult, winTier(p.mult)]));
  assert.deepEqual(slot, { 250: 'jackpot', 50: 'mega', 30: 'mega', 18: 'big', 10: 'big', 5: 'small', 3: 'small', 1: 'tiny' });
  const poker = Object.fromEntries(POKER_PAY_HANDS.map((h) => [h.mult, winTier(h.mult)]));
  assert.deepEqual(poker, { 500: 'jackpot', 100: 'jackpot', 50: 'mega', 20: 'big', 10: 'big', 6: 'small', 4: 'small', 2: 'small', 1: 'tiny' });
  assert.equal(winTier(36), 'mega');
  assert.equal(winLevel(20), 'jackpot'); // すごろくなどの 今までの 名前と きまりは そのまま
  assert.equal(winLevel(4), 'big');
});

test('カジノと すごろく場: 通れる 所・台と 人の 場所は 前と 同じ（マスの 番号も かわらない）', async () => {
  const { createHash } = await import('node:crypto');
  const { MAPS } = await import('../public/js/shared/maps/index.js');
  const h = (m) => createHash('sha1').update(`${m.w}x${m.h}:${Array.from(m.tiles)}|${m.npcs.map((n) => [n.id, n.x, n.y, n.sprite, n.dir])}`).digest('hex');
  assert.equal(h(MAPS.casino), '0e44e95968eca45f02a639a0874c48cb8f7c7d09');
  assert.equal(h(MAPS.sugoroku_hall), 'cf0122335def281d696e908416bcbd58925fc17e');
  // こまかい へやは この 2つだけ
  assert.deepEqual(Object.values(MAPS).filter((m) => m.room).map((m) => m.id).sort(), ['casino', 'sugoroku_hall']);
  assert.equal(MAPS.medal_castle.theme, undefined);
});

test('ほかの 町の ゆか・カウンター・かべ の 絵の ファイルは カジノの 色を 使わない', async () => {
  const { partOfTile } = await import('../public/js/client/render/themes.js');
  const { T } = await import('../public/js/shared/tiles.js');
  assert.equal(partOfTile(T.COUNTER), 'floor'); // テーマなし・ほかの テーマは 前のまま
  assert.equal(partOfTile(T.WALL_STONE, 0, 'ice'), 'floor');
  assert.equal(partOfTile(T.COUNTER, 0, 'casino'), 'none');
  assert.equal(partOfTile(T.WALL_STONE, 0, 'casino'), 'wall');
});

test('ルーレットの 大きな 円ばん: 0→1→0 と 切れ目なく・全部で 3.8秒・とばすと すぐ もどる', async () => {
  const { spinPlan, SPIN } = await import('../public/js/client/render/roulette-stage.js');
  assert.equal(SPIN.end, 3800);
  assert.deepEqual(spinPlan(0), { x: 0, e: 0, done: false });
  assert.deepEqual(spinPlan(3800), { x: 1, e: 0, done: true });
  assert.equal(spinPlan(SPIN.in).e, 1);
  assert.equal(spinPlan(SPIN.land).x, 1);
  let last = spinPlan(0);
  for (let t = 4; t <= 3800; t += 4) {
    const p = spinPlan(t);
    assert.ok(Math.abs(p.e - last.e) < 0.035 && p.x >= last.x && p.x - last.x < 0.01, `${t}ms で とばない`);
    last = p;
  }
  // どの 時に とばしても、今の 所から つながって 0.32秒で もどる
  for (const at of [40, 300, 1500, 2900, 3300]) {
    const now = spinPlan(at), skip = { t: at, x: now.x, e: now.e };
    assert.deepEqual({ ...spinPlan(at, skip), done: false }, { ...now, done: false });
    assert.deepEqual(spinPlan(at + SPIN.skip, skip), { x: 1, e: 0, done: true });
  }
});

test('ルーレット: 数を 見せるのは 玉が 止まってから（先に もらさない）', () => {
  const s = src('client/ui/roulette.js');
  assert.match(s, /if \(x >= 1 && !anim\.pop\) landed\(\);/);
  const open = s.slice(s.indexOf('const openStage'), s.indexOf('const closeStage'));
  assert.ok(!/result/.test(open), '大きな 円ばんを 開く ときに 結果を わたさない');
});
