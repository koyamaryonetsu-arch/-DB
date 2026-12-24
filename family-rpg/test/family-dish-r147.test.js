// 第147回: わが家の一品（world/dish.js・data/dish-talk.js・dish-names.js・maps/dish-table.js・ui/family-dish.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Bot } from './helpers.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { DISH_KINDS, DISH_DECOS, dishLabel } from '../public/js/shared/data/dishes.js';
import { cleanDish, cleanDishName, familyDishes, defaultDish, DISH_FLAG, DISH_NAME_MAX } from '../public/js/shared/world/dish.js';
import { DISH_PRAISE, praiseFor, dishPraise, DISH_SCRIPTS } from '../public/js/shared/data/dish-talk.js';
import { dishNames } from '../public/js/shared/dish-names.js';
import { seatsOf } from '../public/js/shared/maps/dish-table.js';
import { MAPS, condOk } from '../public/js/shared/maps/index.js';
import { repairChar } from '../public/js/shared/world/save.js';
import { mergeChars } from '../public/js/shared/world/merge.js';
import { exportCode, exportCodeV4, exportCodeV5, parseCode } from '../public/js/shared/world/transfer.js';
import { newCharacter } from '../public/js/shared/stats.js';
import { runSteps } from '../public/js/shared/world/scripts.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const CAKE = { k: 'sweet', f: 'cake', t: 'berry', d: ['flag', 'star'], n: 'ゆめのケーキ' };
const every = function* () { for (const K of DISH_KINDS) for (const f of K.forms) for (const t of K.tastes) yield { k: K.id, f: f.id, t: t.id, d: [] }; };
async function family(names = ['ソラ', 'ウミ']) {
  const world = new GameWorld({ offline: false, rng: makeRng(7), rateLimit: false, now: () => 1.7e12 });
  const bots = [];
  for (const n of names) {
    const b = new Bot(world, n);
    await b.login();
    await b.createAndPlay('mage');
    await b.settle();
    bots.push(b);
  }
  return { world, bots, say: (b, m) => { b.msgs.length = 0; b.send(m); }, c: (i) => world.data.characters[bots[i].char.id] };
}

test('名前の きまり: 10字まで・見えない 文字や 記号は 取る・空なら おにぎり', () => {
  assert.equal(cleanDishName('  まほうの\u200bカレー\n '), 'まほうのカレー');
  assert.equal(cleanDishName('『{name}』<b>'), 'nameb');
  assert.equal([...cleanDishName('あ'.repeat(30))].length, DISH_NAME_MAX);
  assert.equal(cleanDishName(`${'あ'.repeat(9)}🍙🍙`), `${'あ'.repeat(9)}🍙`);
  for (const v of [null, 5, {}, []]) assert.equal(cleanDishName(v), '');
  assert.equal(cleanDish({ ...CAKE, n: '　' }).n, 'おにぎり');
  assert.equal(cleanDish(null), null);
  assert.equal(cleanDish('x'), null);
});

test('セーブ: 読みなおし・引っこしの コード（3つの 形）・スマホとの 合わせで 残る。こわれた 物は 直す・ない 人には 作らない', () => {
  const base = () => repairChar(newCharacter({ id: 'c1', name: 'ソラ', job: 'warrior' }), 'c1');
  const c = base();
  assert.equal('dish' in c, false);
  c.dish = structuredClone(CAKE);
  assert.deepEqual(repairChar(structuredClone(c), 'c1').dish, CAKE);
  for (const [bad, want] of [[5, undefined], [{ k: 'x', n: 'あ'.repeat(99) }, 'あ'.repeat(10)]]) assert.equal(repairChar({ ...structuredClone(c), dish: bad }, 'c1').dish?.n, want);
  for (const f of [exportCode, exportCodeV4, exportCodeV5]) {
    const p = parseCode(f(structuredClone(c)));
    assert.deepEqual((p.char || p).dish, CAKE, f.name);
  }
  const old = base(), mine = { ...base(), lastPlayed: 10 }, phone = { ...base(), lastPlayed: 20, dish: structuredClone(CAKE) };
  assert.deepEqual(mergeChars(old, mine, phone).dish, CAKE, 'スマホで 決めた');
  assert.deepEqual(mergeChars(old, { ...phone, lastPlayed: 10 }, { ...mine, lastPlayed: 20 }).dish, CAKE, '家族サーバーで 決めた');
  const other = { ...CAKE, n: 'あとの名前' };
  assert.deepEqual(mergeChars(phone, phone, { ...phone, lastPlayed: 30, dish: other }).dish, other);
});

test('サーバー: たずねられた 人だけ・一覧は 家族 みんなへ・変な 中みは 直す・やめたら おにぎり', async () => {
  const { world, bots, say, c } = await family();
  say(bots[0], { t: 'dish', dish: CAKE });
  assert.equal(c(0).dish, undefined, '物語が 来る 前は 決められない');
  assert.equal(bots[0].msgs.find((m) => m.t === 'dishRes').ok, false);
  runSteps(world, bots[0].s, [['dish']]);
  bots[1].msgs.length = 0;
  say(bots[0], { t: 'dish', dish: { ...CAKE, d: ['star', 'flag', 'zzz'], n: `<${CAKE.n}>`, extra: 1 } });
  assert.deepEqual(c(0).dish, CAKE);
  assert.ok(bots[0].msgs.find((m) => m.t === 'dishRes').ok);
  assert.deepEqual(bots[1].msgs.filter((m) => m.t === 'chars').at(-1).chars.map((x) => x.dish?.n).sort(), [CAKE.n, undefined].sort());
  c(1).flags[DISH_FLAG] = true;
  say(bots[1], { t: 'dish', dish: null });
  assert.deepEqual(c(1).dish, defaultDish());
  assert.deepEqual(familyDishes(world).map((x) => [x.name, x.dish.n]), [['ソラ', CAKE.n], ['ウミ', 'おにぎり']]);
  say(bots[1], { t: 'dish', dish: CAKE });
  say(bots[1], { t: 'dish', dish: null });
  assert.equal(c(1).dish.n, CAKE.n, '決めて ある 人は その まま');
});

test('食卓: 12席・1つおきに まん中から・印が 立つまで 出ない', () => {
  assert.deepEqual(seatsOf(16, 27, 13).map((p) => p[0]).slice(0, 6), [21, 19, 23, 17, 25, 27]);
  const l = MAPS.c14a_town.npcs.filter((n) => n.dish !== undefined);
  assert.equal(l.length, 12);
  assert.equal(new Set(l.map((n) => `${n.x},${n.y}`)).size, 12);
  for (const n of l) { assert.ok(!condOk(n.show, () => false) && condOk(n.show, (f) => f === DISH_FLAG)); assert.ok(DISH_SCRIPTS[n.script]); assert.equal(n.solid, false); }
});

test('食卓を しらべる: 「○○の『名前』だ」と ほめ言葉・自分の 物は 作り直せる・まだの 人は 空の お皿から 作れる', async () => {
  const { world, bots, c } = await family();
  c(1).dish = structuredClone(CAKE);
  const look = async (k, i) => {
    const b = bots[k], out = [], send = b.conn.send;
    b.conn.send = (m) => { if (m.t === 'script') out.push(...JSON.parse(JSON.stringify(m.steps))); return send(m); };
    runSteps(world, b.s, DISH_SCRIPTS[`dish_table_${i}`]());
    await b.settle();
    b.conn.send = send;
    return out;
  };
  const other = await look(0, 0);
  assert.equal(other[0][2].split('\n')[0], `ウミの『${CAKE.n}』だ。`);
  assert.ok(other[0][2].includes(dishLabel(CAKE)));
  assert.ok(other[1][1] && other[1][2].length > 5);
  assert.deepEqual(other.find((q) => q[0] === 'choice')[2], ['作る', '今はやめる'], 'まだの 人');
  const empty = await look(0, 1);
  assert.match(empty[0][2], /空のお皿/);
  assert.ok(empty.some((q) => q[0] === 'dish'), '「作る」で 画面が 出る');
  const own = await look(1, 0);
  assert.deepEqual(own.find((q) => q[0] === 'choice')[2], ['このままにする', '作り直す']);
  assert.deepEqual(await look(1, 5), [], '決めた 人には 空の お皿は ない');
});

test('ほめ言葉: 30通り より 多い・どの 一品にも 6つ いじょう・入れかえが のこらない・つづけて 同じ 文に ならない', () => {
  const all = DISH_PRAISE.flatMap(([, ...l]) => l);
  assert.ok(all.length >= 30, String(all.length));
  assert.equal(new Set(all).size, all.length);
  for (const t of all) assert.ok(t.includes('{n}'), t);
  const ids = { k: DISH_KINDS.map((x) => x.id), f: DISH_KINDS.flatMap((x) => x.forms.map((y) => y.id)), t: DISH_KINDS.flatMap((x) => x.tastes.map((y) => y.id)), d: DISH_DECOS.map((x) => x.id) };
  for (const [m] of DISH_PRAISE) for (const [k, v] of Object.entries(m)) assert.ok(ids[k].includes(v), `${k}:${v}`);
  for (const d of every()) assert.ok(praiseFor(d).length >= 6);
  const rng = makeRng(3);
  let last = '';
  for (let i = 0; i < 200; i++) { const t = dishPraise({ id: 'a', name: 'ソラ', dish: CAKE }, () => rng.next()); assert.ok(!/[{}]/.test(t) && t.includes(CAKE.n)); assert.notEqual(t, last); last = t; }
});

test('名前の 案: どの 組み合わせでも 4つ いじょう・10字まで・その まま セーブできる', () => {
  for (const d of every()) for (const who of ['ソラ', 'アレクサンドロス']) {
    const l = dishNames(d, who);
    assert.ok(l.length >= 4, `${dishLabel(d)} ${l}`);
    assert.equal(new Set(l).size, l.length);
    for (const n of l) assert.equal(cleanDishName(n), n);
  }
});

test('画面と 台本が つながって いる・使えない 漢字が ない', () => {
  const src = (f) => readFileSync(new URL(`../public/js/client/${f}`, import.meta.url), 'utf8');
  assert.match(src('ui/script.js'), /if \(a\[0\] === 'new' && g\.me\?\.dish\) return null;\n\s+return openDish\(g, \{ sp: this \}\);/);
  assert.equal(src('game.js').match(/setDishes\(m\.chars\)/g).length, 2);
  assert.match(src('ui/family-dish.js'), /sp\.popClose = close/);
  for (const f of gameFiles().filter((x) => /dish/.test(String(x)))) assert.deepEqual(checkFile(f), [], String(f));
});
