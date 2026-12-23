// 第138回 V9: こまかい 魔物を すぐに 消さない・味方の らんの しるし・れんけいの 行・次の 番に のこらない
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MonCache } from '../public/js/client/render/mon-fine-cache.js';
import { frameSeen, usualFrame, heavyLimit, resetMeter } from '../public/js/client/frame-meter.js';
import { allyFxKind, supportKind } from '../public/js/client/battle-allyfx.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { jobChar } from '../tools/sim-jobs.mjs';
import { NEWS } from '../public/js/shared/data/news.js';

const src = (f) => readFileSync(new URL(`../public/js/client/${f}`, import.meta.url), 'utf8');

test('重い しるし: 3戦 つづけて 重かった 時だけ・1日。軽い 戦いで 数えなおし。前の 3日の しるしは けす', () => {
  const st = new Map(), had = globalThis.localStorage, now = Date.now;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k) => st.get(k) ?? null, setItem: (k, v) => st.set(k, String(v)), removeItem: (k) => st.delete(k) } });
  try {
    st.set('kizuna_mon_slow', String(now()));
    const m = new MonCache();
    assert.equal(st.has('kizuna_mon_slow'), false);
    assert.equal(m.slow(), false);
    m.fought(true); m.fought(true); assert.equal(m.slow(), false);
    m.fought(false); m.fought(true); m.fought(true); assert.equal(m.slow(), false, '軽い 戦いが あれば はじめから');
    m.fought(true); assert.equal(m.slow(), true);
    Date.now = () => now() + 23 * 3600000; assert.equal(m.slow(), true);
    Date.now = () => now() + 25 * 3600000; assert.equal(m.slow(), false, '1日で もどる');
    m.fought(true); assert.equal(m.slow(), false, 'もどった あとは また 3回');
  } finally { Date.now = now; Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: had }); }
});

// battle.js の checkQuality と おなじ ならしかた: 何コマで 重いと みるか
function until(usual, slow) { resetMeter(); for (let i = 0; i < 400; i++) frameSeen(usual); let a = usual, n = 0; for (; n < 200; n++) { if (a > 38 && a > heavyLimit()) return n; frameSeen(slow); a = a * 0.9 + Math.min(50, slow) * 0.1; } return Infinity; }
test('毎秒 30コマの 画面は「重い」と 数えない。本当に 重く なったら わかる', () => {
  resetMeter(); assert.equal(heavyLimit(), 38, 'はかる 前');
  assert.equal(until(33.4, 33.4), Infinity);
  assert.ok(until(33.4, 60) >= 10, '少しの 引っかかりでは かわらない');
  assert.ok(until(16.7, 50) <= 20);
  assert.equal(until(33.4, 40), Infinity);
  resetMeter(); for (let i = 0; i < 600; i++) frameSeen(i % 5 ? 45 : 17); assert.ok(usualFrame() < 20, 'いちばん 軽い 時を 見る');
  resetMeter();
});

test('重い 戦い: 1だんめは こまかい 絵の まま（のこりの コマは たのまない）、2だんめだけ これまでの 絵', () => {
  const b = src('battle.js');
  assert.match(b, /if \(this\.monOn && this\.fineOff\) \{ this\.monOff = true; this\.monHeavy = true; \}\n\s+else if \(this\.res > battleRes\) \{ this\.fineOff = true; if \(this\.monOn\) MONS\.lite = true; \}/);
  assert.match(b, /if \(this\.monOn && this\.monOff\) this\.monOn = false;/);
  assert.match(b, /MONS\.fought\(!!this\.monHeavy\)/);
  const m = new MonCache();
  m.big.set(m.bk({ art: 'pururin', key: 'pururin', k: 1 }, 0), { width: 4, height: 4 });
  m.lite = true; m.slowly = [];
  assert.ok(m.battle('pururin', 3)); assert.equal(m.slowly.length, 0);
  m.lite = false; assert.ok(m.battle('pururin', 3)); assert.equal(m.slowly.length, 1);
});

const friends = Object.entries(ABILITIES).filter(([, a]) => /^(ally|allies|self|deadAlly|deadAllies)$/.test(a.target || ''));
test('味方が 味方に かける 技: 赤い ひっかきは 1つも 出ない。中の 部品に 合う しるし', () => {
  for (const [id, a] of friends) assert.notEqual(allyFxKind(a.anim, { side: 'ally', element: a.element }, a), 'claw', `${id} ${a.name}`);
  const k = (id) => { const a = ABILITIES[id]; assert.ok(a, id); return allyFxKind(a.anim, { side: 'ally', element: a.element }, a); };
  assert.equal(k('fc_soup'), 'heal');
  assert.equal(k('gg_hikari'), 'shield');
  assert.equal(k('fc_main'), 'heal');
  assert.equal(k('sor_summit'), 'up');
  assert.equal(supportKind({ type: 'multi', parts: [{ type: 'buff', stats: ['atk', 'def'] }] }), 'up');
  assert.equal(supportKind({ type: 'multi', parts: [{ type: 'charge' }] }), 'charge');
  assert.equal(supportKind(undefined), 'up');
});
test('敵の 技・こうげきの しるしは かわらない', () => {
  assert.equal(allyFxKind('hit', { type: 'attack', side: 'enemy' }, null), 'claw');
  assert.equal(allyFxKind('slash_heavy', { type: 'attack', side: 'ally' }, null), 'claw');
  for (const a of Object.values(ABILITIES)) {
    if (/^(enemy|enemies|group)$/.test(a.target || '')) for (const side of ['enemy', 'ally']) { const fx = { side, element: a.element }; assert.equal(allyFxKind(a.anim, fx, a), allyFxKind(a.anim, { ...fx, side: undefined }, a), a.name); }
  }
});

test('「れんけい」の 行は 1つの 技で 1行だけ（2つの 部品で 当たる 技でも）', () => {
  let seen = 0;
  for (const [job, id] of [['kaichou', 'kaichou_sig'], ['black_cardman', 'black_cardman_sig'], ['nobu_dora', 'nobu_dora_sig']]) for (let s = 1; s < 6; s++) {
    const mk = (j, i) => { const c = structuredClone(jobChar(j, 60, 10, j)); c.id = c.name = `人${i}`; c.jobs[j].lv = 10; return c; };
    const b = new Battle({ rng: makeRng(s), canFlee: true, enemies: ['wolf', 'wolf', 'wolf'], allies: [job, 'warrior'].map((j, i) => ({ char: mk(j, i), controller: 'h', auto: false })) });
    for (const e of b.enemies) e.hp = e.maxHp = 5e6;
    const [me, you] = b.allies; me.mp = me.maxMp = 999;
    b.flush(); b.lock = 0;
    const go = (c, cmd) => { b.queue = [{ id: c.id, cmd, last: true }]; b.lock = 0; b.executeNext(); return b.flush().find((e) => e.t === 'act'); };
    go(you, { type: 'attack', target: b.enemies[0].id });
    const n = go(me, { type: 'ability', id, target: b.enemies[0].id }).lines.filter((l) => /^れんけい\d+！$/.test(l)).length;
    assert.ok(n <= 1, `${id} ${n}行`); seen += n;
  }
  assert.ok(seen > 5);
});

test('次の 人の 番: 前の「合計」を かくし、大技の 絵の のこりを 早く おわらせる。お知らせ: えらんだ 行を 見える 所へ', () => {
  const b = src('battle.js');
  assert.match(b, /if \(ev\.t === 'act'\) \{ this\.hush\(\);/);
  assert.match(b, /this\.turnNo === turn\) this\.floatNum\(t, `合計/);
  assert.match(src('ui/news.js'), /m\?\.scrollToSel\(\)/);
  const n = NEWS.find((x) => x.id === 'r138-speed');
  assert.ok(n.text.length <= 170 && !/から順に/.test(n.text) && /先に動きやすく/.test(n.text));
});

test('大技の 絵の のこり: rush で 4ばい 早く おわる（音・数の よびだしは そのまま）', async () => {
  const { Effects } = await import('../public/js/client/render/battlefx.js');
  const fx = new Effects();
  fx.parts.length = 0;
  let called = 0;
  fx.add({ kind: 'ring', x: 0, y: 0, life: 400, color: '#fff' });
  fx.at(200, () => called++);
  fx.rush();
  for (let i = 0; i < 7; i++) fx.update(16);
  assert.ok(!fx.parts.some((p) => p.kind === 'ring'), '112ms で おわる');
  assert.equal(called, 0);
  for (let i = 0; i < 7; i++) fx.update(16);
  assert.equal(called, 1);
});
