// 第136回: 人の なめらかな うごき（render/hero-pace.js）と 絵を おぼえる しくみ（render/hero-cache.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { HeroPace, FRAMES, CYCLE_MS, NEUTRAL, motionAt, frameCount } from '../public/js/client/render/hero-pace.js';
import { HeroCache } from '../public/js/client/render/hero-cache.js';
import { paintFrame, cropFrame } from '../public/js/client/render/hero-frame.js';
import { paintHero } from '../public/js/client/render/hero.js';
import { PREVIEW_W, PREVIEW_H, PREVIEW_AT } from '../public/js/client/render/hero-preview.js';
import { riderPart } from '../public/js/client/render/rider.js';
import { MARGIN } from '../public/js/client/render/hero-motion.js';
import { JOBS } from '../public/js/shared/data/jobs.js';
import { HAIR_STYLES } from '../public/js/shared/data/looks.js';
import { Field, playerSprite } from '../public/js/client/field.js';

const LOOK = { body: 0, style: 'short', hcol: 'brown', tone: 'light', face: 'std', color: 1 };
const STEP = 1000 / 60;

test('歩く・走る: 8コマが じゅんばんに 出る。1まわりの 時間は せわしなく ない', () => {
  for (const [moving, act] of [[true, 'walk'], ['run', 'run']]) {
    const p = new HeroPace();
    p.step('me', false, 0);
    const seen = [];
    let turns = 0;
    for (let t = STEP; t < 4000; t += STEP) {
      const s = p.step('me', moving, t);
      assert.equal(s.act, act);
      const last = seen[seen.length - 1];
      if (s.i !== last) {
        if (last !== undefined) assert.equal(s.i, (last + 1) % 8, 'コマを とばさない');
        if (s.i === 0) turns++;
        seen.push(s.i);
      }
    }
    assert.equal(new Set(seen).size, 8);
    const perSec = turns / 4;
    assert.ok(perSec > 1.6 && perSec < 3.2, `${act} 1びょうに ${perSec} まわり`);
  }
});

test('歩きだし・止まる: 足が そろった 形から はじまり、そろった 形で おわる（とばない）', () => {
  for (const key of ['me', 'mf:0', 'mf:1', 'p:x']) {
    for (const [moving, act] of [[true, 'walk'], ['run', 'run']]) {
      for (let len = 60; len < 900; len += 47) {
        const p = new HeroPace();
        p.step(key, false, 0);
        let t = 0, last = null;
        for (const e = t + len; t < e;) { t += STEP; const s = p.step(key, moving, t); if (last === null) assert.ok(NEUTRAL[act].some((n) => Math.abs(s.i / 8 - n) < 0.19), `はじめ ${s.i}`); last = s; }
        const stop = t;
        for (;;) {
          t += STEP;
          const s = p.step(key, false, t);
          if (s.act === 'idle') { assert.equal(s.i, 0, '息は はいた ところから'); break; }
          last = s;
          assert.ok(t - stop < 260, '止まったら すぐ 立つ');
        }
        assert.ok(NEUTRAL[act].some((n) => { const d = Math.abs(last.i / 8 - n); return Math.min(d, 1 - d) < 0.21; }), `おわり ${act} ${last.i}`);
      }
    }
  }
});

test('まばたき: 立って いる 時に ときどき。みんな 同時には しない', () => {
  const p = new HeroPace();
  const keys = ['me', 'mf:0', 'mf:1', 'mf:2', 'p:a', 'p:b'];
  const n = {}, both = [];
  for (const k of keys) p.step(k, true, 0);
  for (let t = STEP; t < 60000; t += STEP) {
    const shut = keys.filter((k) => p.step(k, false, t).i === 9);
    for (const k of shut) n[k] = (n[k] || 0) + 1;
    both.push(shut.length);
  }
  for (const k of keys) assert.ok(n[k] * STEP / 90 > 6 && n[k] * STEP / 90 < 25, `${k} 1分に ${(n[k] * STEP / 90).toFixed(1)}回`);
  assert.ok(Math.max(...both) <= 3, '全員 そろって しない');
  assert.ok(both.filter((x) => x > 1).length / both.filter((x) => x > 0).length < 0.25);
  assert.equal(motionAt('idle', 9).blink, 2);
  assert.equal(frameCount('idle', 'up'), 8, 'うしろむきは まばたき なし');
});

test('コマの 絵: 切りとっても 足もとの いちは これまでの 絵と 同じ', () => {
  for (const res of [4, 8]) for (const dir of ['down', 'left', 'up', 'right']) {
    const old = cropFrame(paintHero(LOOK, 'warrior', undefined, dir, 0, res));
    const f = paintFrame({ look: LOOK, job: 'warrior', ek: undefined, dir, act: 'idle', i: 0, res });
    assert.equal(f.rgba.length, f.w * f.h * 4);
    assert.equal(f.res, res);
    // 足の うら（いちばん 下の ドット）の 高さ
    const bottom = (x) => { for (let y = x.h - 1; y >= 0; y--) for (let i = 0; i < x.w; i++) if (x.rgba[(y * x.w + i) * 4 + 3]) return y / res - x.ay; return 0; };
    assert.ok(Math.abs(bottom(f) - bottom(old)) <= 1, `${dir} ${bottom(f)} ${bottom(old)}`);
    assert.ok(f.w < 42 * res / 2 && f.h < 50 * res / 2, 'すきまを 切りとる');
  }
});

const fake = (over = {}) => {
  const log = [];
  const c = new HeroCache({ makeWorker: () => null, paint: (j) => { log.push(j); return { w: 10, h: 10, res: j.res, ax: 5, ay: 9, rgba: new Uint8ClampedArray(400) }; }, ...over });
  return { c, log };
};
const show = (c, i = 0, dir = 'down', act = 'walk', look = LOOK) => c.frame(look, 'warrior', 'a,b,c,d', dir, act, i);

test('うらが 使えない きかい: 1フレームに 1まいまで・時間を あけて かく。まだの 間は 近い コマ', async () => {
  const { c, log } = fake();
  assert.equal(show(c), null, 'なにも ない → よぶ がわが 2コマの 絵を 出す');
  c.tick(); // うらを ためす → だめ
  c.tick(); c.tick(); c.tick();
  assert.ok(log.length <= 2, `つづけて かかない ${log.length}`);
  const f = show(c, 0);
  assert.ok(f, 'いま 出したい コマから かく');
  assert.equal(show(c, 1), f, '近い コマ');
  assert.equal(show(c, 0, 'down', 'idle')?.res ?? null, null, '足の ひらいた コマは 立つ かわりに しない');
  assert.equal(show(c, 0, 'left'), null, 'ちがう 向きの 絵は 出さない');
});

test('さきに かいて おく: いま いる 人の ほかの 向き・うごきも そろう', () => {
  const { c, log } = fake();
  show(c); c.tick();
  for (let n = 0; n < 200; n++) { c.free = 0; show(c); c.tick(); }
  assert.equal(log.length, 4 * 8 + 4 * 8 + 3 * 10 + 8, '歩く・走る 4向き × 8 ＋ 立つ（まばたき こみ）');
  assert.deepEqual(log.slice(0, 32).map((j) => j.act).filter((a) => a !== 'walk'), [], '歩く 絵が さき');
  for (const d of ['down', 'left', 'up', 'right']) for (const a of ['walk', 'run', 'idle']) assert.equal(show(c, 3, d, a).res, 4);
  assert.equal(new Set(log.map((j) => `${j.dir}${j.act}${j.i}`)).size, log.length, 'おなじ コマを 2回 かかない');
  // さきに 送る ならび: すてた コマ・もう 送った コマは 出さない
  const a = c.takeFresh();
  assert.ok(a.rgba && !a.tex);
  const sent = c.fresh[0];
  sent.tex = { dispose() {} };
  assert.notEqual(c.takeFresh(), sent);
  c.clear();
  assert.equal(c.takeFresh(), null);
});

test('メモリの 上限: 古い すじから すて、テクスチャも いっしょに すてる', () => {
  const { c } = fake({ cap: 400 * 60 }); // 60コマ 分
  let made = 0, gone = 0;
  const real = performance.now.bind(performance);
  let shift = 0;
  performance.now = () => real() + shift;
  try {
    for (let n = 0; n < 40; n++) {
      const look = { ...LOOK, color: n % 5, hcol: ['brown', 'black', 'red', 'blue'][n % 4] };
      shift += 1100;
      for (let i = 0; i < 8; i++) {
        c.free = 0;
        const g = show(c, i, 'down', 'walk', look);
        if (g && !g.tex) { made++; g.tex = { dispose() { gone++; } }; }
        c.tick();
      }
      assert.ok(c.bytes <= 400 * 60, `上限 ${c.bytes / 400}`);
      const sum = [...c.strips.values()].reduce((a, s) => a + s.frames.filter(Boolean).length * 400, 0);
      assert.equal(sum, c.bytes, 'かぞえた 大きさが あう');
    }
    assert.ok(gone > 0 && made > gone);
    c.clear();
    assert.equal(gone, made, 'ぜんぶ すてた（漏れない）');
    assert.equal(c.bytes, 0);
  } finally { performance.now = real; }
});

test('うら（Worker）: 2まいずつ たのむ。こわれたら 画面の がわに きりかえる', () => {
  const sent = [];
  const w = { postMessage: (m) => sent.push(m), terminate() { this.dead = true; } };
  const { c, log } = fake({ makeWorker: () => w });
  show(c); c.tick();
  assert.equal(sent.length, 0, 'じゅんびが できるまで まつ');
  w.onmessage({ data: { ready: true } });
  assert.equal(sent.length, 2);
  assert.deepEqual([sent[0].dir, sent[0].act, sent[0].i, sent[0].res], ['down', 'walk', 0, 4]);
  w.onmessage({ data: { id: sent[0].id, f: { w: 2, h: 2, res: 4, ax: 1, ay: 1, rgba: new Uint8ClampedArray(16) } } });
  assert.equal(sent.length, 3);
  assert.ok(show(c));
  w.onmessage({ data: { id: sent[1].id, error: 'x' } });
  c.setDotPx(6); // こまかさが かわった: まえの 絵は すてる
  assert.equal(c.res, 8);
  w.onmessage({ data: { id: sent[2].id, f: { w: 2, h: 2, res: 4, ax: 1, ay: 1, rgba: new Uint8ClampedArray(16) } } });
  assert.equal(c.bytes, 0, 'おくれて とどいた 古い 絵は 使わない');
  show(c);
  w.onerror({});
  assert.ok(w.dead);
  c.free = 0; c.tick();
  assert.equal(log.length, 1);
  assert.equal(log[0].res, 8);
});

test('うら（Worker）: しばらく 仕事が なければ やすませ、新しい 人が 来たら 立てなおす', () => {
  const made = [];
  const { c } = fake({ makeWorker: () => { const w = { postMessage(m) { this.q.push(m); }, q: [], terminate() { this.dead = true; } }; made.push(w); return w; } });
  const real = performance.now.bind(performance);
  let shift = 0;
  performance.now = () => real() + shift;
  try {
    show(c); c.tick();
    const w = made[0];
    w.onmessage({ data: { ready: true } });
    for (let n = 0; n < 300 && w.q.length; n++) { const m = w.q.shift(); show(c); w.onmessage({ data: { id: m.id, f: { w: 2, h: 2, res: 4, ax: 1, ay: 1, rgba: new Uint8ClampedArray(16) } } }); }
    assert.equal(c.jobs.size, 0);
    show(c); c.tick();
    assert.ok(!w.dead);
    shift += 60000;
    show(c); c.tick(); c.tick();
    assert.ok(w.dead);
    assert.equal(made.length, 1);
    assert.ok(show(c), 'かいた 絵は のこる');
    show(c, 0, 'down', 'walk', { ...LOOK, hcol: 'red' }); c.tick();
    assert.equal(made.length, 2);
  } finally { performance.now = real; }
});

test('絵の こまかさ: 見わけられる 画面だけ 8。コマ落ちが つづいたら 4 に もどす', () => {
  const { c } = fake();
  assert.equal(c.pixelRatio(390, 664, 3), 3);
  assert.equal(c.pixelRatio(390, 664, 1), 1);
  assert.equal(c.pixelRatio(1920, 1080, 2), 2, '大きい 画面は これまでの まま');
  c.setDotPx(2.03); assert.equal(c.res, 4, '小さく しか うつらない 画面');
  c.setDotPx(4.06); assert.equal(c.res, 8);
  c.setDotPx(6.1); assert.equal(c.res, 8);
  c.pixelRatio(390, 664, 3);
  c.settle();
  for (let i = 0; i < 179; i++) assert.equal(c.watch(50), false, '読みこみの すぐ あとは 数えない');
  let hit = 0;
  for (let i = 0; i < 1000; i++) hit += c.watch(17) ? 1 : 0;
  assert.equal(hit, 0);
  const slow = (n) => { let h = 0; for (let i = 0; i < n && !h; i++) h = c.watch(i % 2 ? 50 : 27) ? 1 : 0; return h; };
  assert.equal(slow(400), 1, '1つめ: 画素比だけ もどす');
  assert.equal(c.pixelRatio(390, 664, 3), 2);
  c.setDotPx(4.06); assert.equal(c.res, 8);
  assert.equal(slow(400), 1, '2つめ: 絵も 4 に（動きは なめらかな まま）');
  assert.equal(c.pixelRatio(390, 664, 3), 2);
  c.setDotPx(4.06); assert.equal(c.res, 4);
  assert.equal(slow(2000), 0);
});

test('省電力で 1秒 30コマの スマホ: 絵の せいでは ないので、こまかい まま', () => {
  const { c } = fake();
  c.pixelRatio(390, 664, 3); c.setDotPx(6.1);
  const run = (n) => { let h = 0; for (let i = 0; i < n; i++) if (c.watch(33.3)) { h++; c.setDotPx(c.pixelRatio(390, 664, 3) * 2.03); } return h; };
  run(1500);
  assert.equal(c.slow, 0);
  assert.equal(c.pixelRatio(390, 664, 3), 3);
  assert.equal(c.res, 8);
  assert.equal(run(2000), 0);
});

test('フィールド: 人だけ なめらかに。モンスターの 仲間・乗り物は 2コマの まま', () => {
  const calls = [];
  const f = Object.create(Field.prototype);
  f.time = 1000;
  f.heroes = { sprite: (...a) => { calls.push(a); return { ax: 1 }; } };
  assert.deepEqual(f.followSprite('mf:0', { look: LOOK, job: 'mage', eq: null }, 'left', 'run'), { ax: 1 });
  assert.deepEqual(calls[0].slice(0, 5), ['mf:0', LOOK, 'mage', 'left', 'run']);
  assert.equal(typeof playerSprite, 'function');
  assert.equal(f.walkFrame(true), Math.floor(1000 / 170) % 2);
  assert.ok(CYCLE_MS.walk > CYCLE_MS.run && FRAMES.walk === 8 && FRAMES.run === 8);
});

// ───── 見本・乗り物（公開の 前の 直し） ─────
test('見本: 全職業 × 髪18種で、頭の てっぺん・左右が 切れない', { timeout: 120000 }, () => {
  const bad = [];
  let n = 0;
  for (const job of Object.keys(JOBS)) for (const st of HAIR_STYLES) {
    const look = { ...LOOK, body: n % 2, style: st.id }, dir = ['down', 'left', 'down', 'up', 'right'][n % 5];
    // 止まった 見本（heroStill・顔の 絵・乗る 絵）と 息を する 見本を かわるがわる
    const im = n % 3 ? paintHero(look, job, undefined, dir, 0, 8, motionAt('idle', n % 8)) : paintHero(look, job, undefined, dir, 0, 8, null, MARGIN);
    n++;
    assert.deepEqual([im.w, im.h], [PREVIEW_W, PREVIEW_H]);
    const on = (x, y) => im.rgba[(y * im.w + x) * 4 + 3] > 0;
    let edge = false;
    for (let x = 0; x < im.w; x++) edge ||= on(x, 0);
    for (let y = 0; y < im.h; y++) edge ||= on(0, y) || on(im.w - 1, y);
    if (edge) bad.push(`${job}/${st.id}/${dir}`);
  }
  assert.ok(n > 3700);
  assert.deepEqual(bad, []);
});

test('見本: よはくを つけても 人の いちと 絵は 同じ（髪の 低い 人）', () => {
  const a = paintHero({ ...LOOK, style: 'buzz' }, 'warrior', undefined, 'down', 0, 8), b = paintHero({ ...LOOK, style: 'buzz' }, 'warrior', undefined, 'down', 0, 8, null, MARGIN);
  let diff = 0;
  // 首から 下は 1ドットも ちがわない（頭は、よはくが ある 時は 上に ちぢめない）
  for (let y = 88; y < 166; y++) for (let x = 0; x < 128; x++) for (let c = 0; c < 4; c++) if (a.rgba[(y * 128 + x) * 4 + c] !== b.rgba[((y + PREVIEW_AT.y) * b.w + x + PREVIEW_AT.x) * 4 + c]) diff++;
  assert.equal(diff, 0);
});

test('オーラ: 雪の女王・ピーチ・月下の奇術師の 足の 下に うすい 四角が 出ない', () => {
  // こわれた ときは、足の 下に ほぼ 同じ うすさの 横長の ならびが 何だんも 出た
  for (const job of ['snow_queen', 'mario', 'gekka']) for (const body of [0, 1]) for (const dir of ['left', 'right', 'up', 'down']) for (const i of [0, 2, 5]) {
    const im = paintHero({ ...LOOK, body, style: 'long' }, job, undefined, dir, 0, 8, motionAt('walk', i));
    let rows = 0;
    for (let y = im.h - 30; y < im.h; y++) {
      let run = 0, best = 0;
      for (let x = 0; x < im.w; x++) { const a = im.rgba[(y * im.w + x) * 4 + 3]; run = a > 40 && a < 120 ? run + 1 : 0; best = Math.max(best, run); }
      if (best >= 12) rows++;
    }
    assert.ok(rows < 3, `${job} ${body} ${dir} ${i}: ${rows}`);
  }
});

test('着がえ・転職: いま いない すがたの 絵を さきに すて、新しい すがたの さきがきを 止めない', () => {
  const real = performance.now.bind(performance);
  let shift = 0;
  performance.now = () => real() + shift;
  try {
    const { c } = fake({ cap: 400 * 200 }); // 200コマ 分（1人 102コマ）
    let last;
    for (let n = 0; n < 8; n++) {
      last = { ...LOOK, color: n % 5, hcol: n % 2 ? 'red' : 'blue' };
      for (let k = 0; k < 160; k++) { c.free = 0; shift += 50; show(c, 0, 'down', 'walk', last); c.tick(); }
      for (const d of ['down', 'left', 'up', 'right']) for (const a of ['walk', 'idle', 'run']) assert.ok(c.strip(c.person(last, 'warrior', 'a,b,c,d', d), d, a).left === 0, `${n}回目 ${d} ${a} が そろう`);
      assert.ok(c.bytes <= 400 * 200);
    }
  } finally { performance.now = real; }
});

test('乗る 絵: まだの 間は これまでの 絵、そろったら こまかい 絵。わくの いちは どれも 同じ', () => {
  const { c, log } = fake();
  c.setDotPx(6);
  const ek = 'a,b,c,d';
  assert.equal(c.pose(LOOK, 'warrior', ek, 'left', 0), null);
  c.tick();
  for (let n = 0; n < 40; n++) { c.free = 0; c.pose(LOOK, 'warrior', ek, 'left', 0); c.pose(LOOK, 'warrior', ek, 'left', 1); c.tick(); }
  assert.ok(c.pose(LOOK, 'warrior', ek, 'left', 0) && c.pose(LOOK, 'warrior', ek, 'left', 1));
  assert.deepEqual(log.filter((j) => j.act === 'pose' && j.dir === 'left').map((j) => j.i).sort(), [0, 1]);
  assert.equal(c.fresh.some((f) => f === c.pose(LOOK, 'warrior', ek, 'left', 0)), false, '2.5D に じかに 送らない');
  // 切りとった コマも、よはく つきの 絵も、わくの 左上が 同じ ところに くる
  const f = paintFrame({ look: LOOK, job: 'warrior', ek: undefined, dir: 'left', act: 'pose', i: 1, res: 8 });
  const cv = { width: f.w, height: f.h };
  const p = riderPart({ ...f, canvas: () => cv });
  const img = paintHero(LOOK, 'warrior', undefined, 'left', 1, 8, null, MARGIN);
  const px = (x, y) => img.rgba[((y + MARGIN.t * 4) * img.w + x + MARGIN.l * 4) * 4 + 3];
  assert.equal(p.k, 4);
  let same = 0, all = 0;
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { all++; if (f.rgba[(y * f.w + x) * 4 + 3] === px(x + p.x * 4, y + p.y * 4)) same++; }
  assert.equal(same, all);
});
