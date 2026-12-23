// 第137回 E2: 画面全体の 光の 見張り（render/flashguard.js）・光の 柱・ボスの 大技 3つ・味方に かける 技の いち
//  ・どの 技も、速さ「とても速い」・2つ 続けても、画面全体の 光は 1秒に 2回まで（3回を こえない）
//  ・大きな 敵は 当たっても チカチカ しない
//  ・光の 柱は 四角い 板に しない、味方に かける 技は 味方の 欄の いちに 出す
// 画面を 本当に 描いて ぜんぶの 技を 測るのは 時間が かかるので、ここでは しくみと 代表だけ（測り方は docs の 第137回 E2）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fakeCtx, ONE, FIVE, ALLY4, ALLY_FROM } from './ax-check.js';
import { Effects, BW, BH } from '../public/js/client/render/battlefx.js';
import { FlashGuard, FLASH_GAP, FLASH_JOIN, SOFT_A, hitWhite, tintStep, skyLit } from '../public/js/client/render/flashguard.js';
import { drawPillar, parseCol, playE2Boss } from '../public/js/client/render/battlefx-r137e.js';
import { axDef } from '../public/js/client/render/axfx.js';
import { playPartyFx, partyPt, isPartyAnim, RELAY_GAP } from '../public/js/client/battle-partyfx.js';
import { AX_TIME } from '../public/js/shared/ax-time.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { DUAL_TECHS } from '../public/js/shared/data/dual.js';
import { DUAL_FX, playDualFinale } from '../public/js/client/render/dualfx.js';

const DIR = new URL('../public/js/client/', import.meta.url);
const read = (p) => readFileSync(new URL(p, DIR), 'utf8');
// 1秒の 中の いちばん 多い 回数（at … 光った 時こく ms）
const perSec = (at) => at.reduce((mx, a, i) => Math.max(mx, at.filter((b, j) => j >= i && b - a < 1000).length), 0);
// うごかして、画面全体の 光が ついた 時こくを かえす（ふえた ときを 1回と 数える）
function onsets(start, { tempo = 2, ms = 3600, at = {} } = {}) {
  const fx = new Effects();
  fx.tempo = tempo;
  start(fx);
  const out = [];
  let was = fx.flash;
  for (let t = 0; t < ms; t += 16) {
    if (at[t]) at[t](fx);
    fx.update(16);
    // FLASH_JOIN の 中で かさなった 光は、もえている 間の ことなので おなじ 1回
    if (fx.flash > was + 1 && !(t - (out.at(-1) ?? -999) <= FLASH_JOIN + 8)) out.push(t);
    was = Math.max(0, fx.flash);
    if (!fx.parts.length && !fx.bolts.length && t > 1500) break;
  }
  return out;
}

test('見張り: 近い 光は 1回に まとめ、早い 分は うすい 光に する', () => {
  assert.ok(FLASH_GAP >= 500, '1秒に 2回まで');
  assert.ok(SOFT_A <= 0.1, 'やわらかい 光は 明るさ 1割 より 小さい');
  const g = new FlashGuard();
  g.tick(16);
  assert.ok(g.ask());
  g.tick(FLASH_JOIN - 8);
  assert.ok(g.ask(), 'いっしょの 光は おなじ 1回');
  g.tick(100);
  assert.equal(g.ask('#ff0000'), false);
  let top = 0, rises = 0, was = 0;
  for (let t = 0; t < 400; t += 16) { g.tick(16); if (t % 64 === 0) g.ask('#ffffff', 90); top = Math.max(top, g.softA); if (g.softA > was + 0.03) rises++; was = g.softA; }
  assert.ok(top > 0 && top <= SOFT_A, `うすい ${top}`);
  assert.ok(rises <= 1);
  g.tick(FLASH_GAP);
  assert.ok(g.ask());
});

test('見張り: 0.1秒ごとに 光を たのんでも、どの 速さでも 1秒に 2回まで', () => {
  for (const tempo of [0.5, 1, 2]) {
    const at = onsets((fx) => { for (let k = 0; k < 24; k++) fx.flashAt(80 + (k * 37) % 200, k % 2 ? '#ffffff' : '#ff2a2a', k * 100); }, { tempo });
    assert.ok(at.length >= 1 && perSec(at) <= 2, `${tempo}: ${at}`);
  }
});

test('見張り: もうすぐ もっと 大きな 光が 来る なら ゆずる（とどめの 光が 消えない）', () => {
  const fx = new Effects();
  fx.flashAt(70, '#ff0000', 0);
  fx.flashAt(260, '#fffbe0', 300);
  let c = null;
  for (let t = 0; t < 420; t += 16) { fx.update(16); if (fx.flash > 0 && !c) c = fx.flashColor; }
  assert.equal(c, '#fffbe0');
});

test('ぜんぶの 技の 絵: とても速い・5体・2つ 続けても 画面全体の 光は 1秒に 2回まで', () => {
  const list = new Map();
  for (const [id, a] of Object.entries({ ...ABILITIES })) if (a.anim && a.anim !== 'none') { const k = `${a.anim}|${AX_TIME[a.anim] ? '' : a.element || ''}`; if (!list.has(k)) list.set(k, [id, a]); }
  for (const [id, a] of Object.entries(DUAL_TECHS)) list.set(`dual ${id}`, [id, a]);
  const bad = [];
  const real = Math.random;
  const err = console.error;
  let s = 7;
  Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  console.error = () => {};
  try {
    for (const [id, a] of list.values()) {
      const go = (fx) => fx.play(a.anim, FIVE, a.element || null, { fromAlly: true, from: ALLY_FROM, ability: ABILITIES[id] ? id : undefined, dual: !ABILITIES[id], n: 5 });
      const at = onsets(go, { tempo: 2, ms: 2600, at: { 640: go } });
      if (perSec(at) > 2) bad.push(`${id}(${a.anim}): ${at}`);
    }
  } finally { Math.random = real; console.error = err; }
  assert.ok(list.size > 900, `${list.size}`);
  assert.deepEqual(bad, []);
});

test('合体技の とどめ（赤と 青の サイレン・雷 も）: 1秒に 2回まで', () => {
  for (const id of Object.keys(DUAL_FX)) for (const tempo of [1, 2]) {
    const at = onsets((fx) => playDualFinale(fx, id, ONE, 4, BW, BH), { tempo });
    assert.ok(perSec(at) <= 2, `${id} ${tempo}: ${at}`);
  }
});

test('画面全体の 光は かならず 見張りを 通る（じかに 光らせない）', () => {
  for (const f of readdirSync(DIR).filter((n) => /^battle.*\.js$/.test(n))) assert.doesNotMatch(read(f), /fx\.flash\s*=/, f);
  for (const f of readdirSync(new URL('render/', DIR)).filter((n) => /fx.*\.js$/.test(n) && n !== 'battlefx.js')) assert.doesNotMatch(read(`render/${f}`), /fx\.flash\s*=/, f);
  assert.match(read('render/battlefx.js'), /this\.flashNow\(p\.dur, p\.color\)/);
  // カットインの 白い 光（DOM）も 見張りに きく
  assert.match(read('battle-dual.js'), /lit: \(\) => .*guard\.ask/);
  assert.doesNotMatch(read('render/dualfx.js').match(/\.dfx-flash \{[^}]*\}/)[0], /animation/);
});

test('背景の つぶが ピカッと 光る とき（雷の 空）も 見張りに きく', () => {
  const fx = new Effects();
  const p = {};
  const lit = [];
  let was = false;
  for (let t = 0; t < 3000; t += 16) { fx.guard.tick(16); const on = skyLit(p, fx, Math.floor(t / 90) % 2 === 0); if (on && !was) lit.push(t); was = on; }
  assert.ok(lit.length >= 3 && perSec(lit) <= 2, `${lit}`);
});

test('大きな 敵は 続けて 当たっても チカチカ しない（小さい 敵は 今までどおり）', () => {
  const run = (calm) => {
    const g = new FlashGuard(), c = { flash: 0 };
    const on = [];
    let was = 0;
    for (let t = 0; t < 2000; t += 16) {
      g.tick(16);
      if (t % 112 === 0) c.flash = 320;
      c.flash -= 16;
      const a = hitWhite(g, c, calm);
      if (a > 0.3 && was <= 0.3) on.push(t);
      was = a;
    }
    return perSec(on);
  };
  assert.ok(run(true) <= 2);
  assert.ok(run(false) > 2);
});

test('画面の 色は なめらかに かわる', () => {
  let now = null;
  const a = [];
  for (let t = 0; t < 900; t += 16) { now = tintStep(now, t < 400 ? [0, 0, 0, 0.5] : null, 16); a.push(now ? now[3] : 0); }
  assert.ok(Math.max(...a) > 0.48);
  assert.equal(a.at(-1), 0);
  for (let i = 1; i < a.length; i++) assert.ok(Math.abs(a[i] - a[i - 1]) < 0.15, `${i}`);
});

test('光の 柱: 四角い ぬりつぶしに しない・色の 書き方が どれでも 描ける', () => {
  assert.deepEqual(parseCol('rgba(90,184,232,0.5)'), [90, 184, 232, 0.5]);
  assert.deepEqual(parseCol('#fff'), [255, 255, 255, 1]);
  assert.match(read('render/battlefx.js'), /case 'pillar': drawPillar/);
  for (const color of ['#ff4a2a', '#1a0e36', 'rgba(255,246,176,0.55)']) {
    const { ctx, log } = fakeCtx();
    let rect = 0, img = 0;
    ctx.fillRect = () => { rect++; };
    ctx.drawImage = () => { img++; };
    for (let t = 0; t <= 1; t += 0.05) drawPillar(ctx, { x: 128, y: 100, w: 40, h: 140, color, edge: '#ffe06a', age: t * 900 }, t);
    assert.equal(rect, 0);
    assert.ok(img > 10);
    assert.deepEqual(log.nan, []);
  }
});

test('ボスの 大技 3つ: 噴火は 足もとから・炎は 口から 味方へ・変身は 顔を かくさない', () => {
  const boss = { x: 128, y: 70, w: 80, h: 100, foot: 120 };
  for (const [anim, kind] of [['b8h_erupt', 'e2lava'], ['c8w_gigafire', 'e2breath'], ['c8g_final', 'e2veil']]) {
    const fx = new Effects();
    fx.play(anim, [{ x: BW / 2, y: BH * 0.62 }], null, { fromAlly: false, actorPt: boss, ally: ALLY4 });
    const p = fx.parts.find((q) => q.kind === kind);
    assert.ok(p, anim);
    if (anim === 'b8h_erupt') assert.ok(Math.abs(p.y - boss.foot) < 4);
    if (anim === 'c8w_gigafire') { assert.ok(p.y < boss.y && p.y > boss.y - boss.h / 2); assert.equal(p.to.length, 4); assert.ok(p.to.every((q) => q.y > boss.foot)); }
    // 太い 柱が 体の まん中（顔）に かからない
    for (const q of fx.parts.filter((v) => v.kind === 'pillar')) assert.ok(Math.abs(q.x - boss.x) > boss.w * 0.4, anim);
    const { ctx, log } = fakeCtx();
    for (let t = 0; t < 2600; t += 16) { fx.update(16); fx.draw(ctx); }
    assert.deepEqual([log.nan, log.neg], [[], []], anim);
  }
  assert.equal(playE2Boss(new Effects(), 'nai', []), false);
  assert.match(read('battle-ch4.js'), /actorPt: scene\.center\(actor\), ally:/);
});

test('味方に かける 技は 味方の 欄の いちに、みんなに 効く 技は 左から 順に 光が 渡る', () => {
  const anims = [...new Set(Object.values(ABILITIES).filter((a) => ['self', 'ally', 'allies'].includes(a.target) && isPartyAnim(a.anim) && !axDef(a.anim)).map((a) => a.anim))];
  assert.ok(anims.length > 50, `${anims.length}`);
  const team = ALLY4.map((p, i) => ({ id: `a${i}`, p }));
  for (const anim of anims) for (const n of [1, 2, 4]) {
    const fx = new Effects();
    const seen = [];
    const play = fx.play;
    fx.play = function (a, ts, ...r) { seen.push(...ts); return play.call(this, a, ts, ...r); };
    playPartyFx({ fx, destroyed: false, allyPt: (t) => t.p }, anim, team.slice(0, n), ABILITIES[Object.keys(ABILITIES).find((k) => ABILITIES[k].anim === anim)].element, 'up', { from: ALLY_FROM });
    for (let t = 0; t < 500; t += 16) fx.update(16);
    assert.ok(seen.length && seen.every((q) => q.y > BH * 0.75), `${anim} ${n}`);
    if (n === 1) assert.ok(seen.every((q) => q.x === team[0].p.x), anim);
    // ひとりの 戦い: 敵の 立つ まん中を さける
    if (n === 1) assert.ok(partyPt({ fx, allyPt: () => ({ x: BW / 2, y: BH - 22 }), allies: () => [1] }, {}).x < BW * 0.3);
  }
  // 渡る 光: 人数ぶんの 輪が RELAY_GAP ずつ おくれて
  const fx = new Effects();
  playPartyFx({ fx, allyPt: (t) => t.p }, 'r66b_five', [...team].reverse(), null, 'heal');
  const rings = fx.parts.filter((p) => p.kind === 'shock');
  assert.deepEqual(rings.map((p) => p.x), team.map((t) => t.p.x));
  assert.equal(rings[1].delay - rings[0].delay, RELAY_GAP);
  // 敵の 体の 上（がめんの まん中）に 出す 書き方が のこって いない
  assert.doesNotMatch(read('battle.js'), /isPartyAnim[^\n]*\n[^\n]*\n[^\n]*BH \* 0\.62/);
});
