// 装備・見た目の 画面に 立つ 人の 大きさ（ui/gear-stage.js・render/field-dot.js）
//   フィールド（2.5D）で 見える 大きさと おなじ・画素に ちょうど 合う 数・絵の こまかさより 引きのばさない・武器や 羽が わくから 切れない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fieldDot, stageDot } from '../public/js/client/render/field-dot.js';
import { paintFrame } from '../public/js/client/render/hero-frame.js';
import { MARGIN } from '../public/js/client/render/hero-motion.js';
import { shrink } from '../public/js/client/render/mon-fine.js';
import { MonCache } from '../public/js/client/render/mon-fine-cache.js';

const src = (f) => readFileSync(new URL(`../public/js/client/${f}`, import.meta.url), 'utf8');
const SCREENS = [[390, 844, 2], [390, 844, 3], [360, 740, 3], [412, 915, 2.625], [844, 390, 2], [844, 390, 3], [820, 1180, 2], [1280, 800, 1], [1920, 1080, 1], [390, 844, 1]];

test('大きさ: フィールドの 1ドットと 2わりも ちがわない・いつも 整数・8（絵の こまかさ）まで', () => {
  for (const [w, h, dpr] of SCREENS) {
    const n = stageDot(w, h, dpr), want = fieldDot(w, h) * dpr;
    assert.ok(Number.isInteger(n) && n >= 1 && n <= 8, `${w}×${h}@${dpr}: ${n}`);
    assert.ok(Math.abs(n - Math.min(8, want)) <= 0.5 && Math.abs(n / Math.min(8, want) - 1) < 0.2, `${w}×${h}@${dpr}: ${n}／${want.toFixed(2)}`);
  }
  assert.equal(stageDot(390, 844, 2), 4); // 2 css px（フィールドは 2.03）
  assert.equal(stageDot(390, 844, 3), 6);
  assert.equal(stageDot(3840, 2160, 2), 8, '大きい 画面でも 引きのばさない');
  assert.equal(stageDot(390, 844, 2, { room: 2.7 }), 2, 'せまい 舞台では 入る 数まで');
});

test('フィールドの カメラと 装備の 画面が おなじ 数から 大きさを きめる', () => {
  assert.match(src('render/field3d.js'), /const halfV = viewHalf\(w, h\);/);
  assert.match(src('ui/gear-stage.js'), /stageDot\(innerWidth, innerHeight, d, \{ room \}\)/);
  assert.ok(!/\.gs-hero \{[^}]*height: \d+%/.test(src('ui/gear-css.js')), '舞台に 合わせて 引きのばさない');
});

test('長い 武器・大きな 羽・逆立つ 髪: 絵が わく（よはくごと 21×25 ドット）の 中に ある', () => {
  const look = { body: 0, hair: 1, hairColor: 2, skin: 0, color: 3 }, W = (32 + MARGIN.l * 2) * 4, H = (42 + MARGIN.t + MARGIN.b) * 4, foot = ((MARGIN.t + 42) / 2 - 3) * 8;
  for (const [job, ek] of [['warrior', 'p6r_drake_axe,cs_storm_mantle,,cs_gale_helm'], ['pirate_king', ',,,'], ['ss3', ',,,'], ['facility_ai', 'mop,,,']]) {
    for (const dir of ['down', 'left', 'up', 'right']) {
      const f = paintFrame({ look, job, ek, dir, act: 'idle', i: 0, res: 8 }), x = W / 2 - f.ax * 8, y = foot - f.ay * 8;
      assert.ok(Number.isInteger(x) && Number.isInteger(y), 'わくの ますめに のる');
      assert.ok(x >= 0 && y >= 0 && x + f.w <= W && y + f.h <= H, `${job} ${dir}: ${[x, y, f.w, f.h]}`);
    }
  }
});

test('ちぢめ方: 2画素ずつの 平均・すけた 所の 色は まざらない・大きくする 時は ますめの まま', () => {
  const px = (...l) => new Uint8ClampedArray(l.flat());
  const R = [200, 0, 0, 255], O = [0, 0, 0, 0], G = [0, 100, 0, 255];
  assert.deepEqual([...shrink(px(R, R, R, R), 2, 2, 1, 1).rgba], R);
  const half = [...shrink(px(R, O, R, O), 2, 2, 1, 1).rgba];
  assert.ok(half[0] >= 199 && half[1] === 0 && Math.abs(half[3] - 128) <= 1);
  assert.deepEqual([...shrink(px(R, G), 2, 1, 4, 1).rgba], [...R, ...R, ...G, ...G]);
});

test('仲間の 魔物: フィールドの 仲間と おなじ 大きさ（24ドットまで）を、画素の 数 ちょうどで たのむ', () => {
  const M = new MonCache(), jobs = [];
  M.heroes = { extra: [], later: [], tick() {}, fineAllowed: () => true, mode: 'auto', res: 8 };
  M.want = (k, mon) => jobs.push(mon);
  for (const n of [4, 6, 8]) M.stage('pururin', 24, n, () => {});
  const ref = M.dims({ art: 'pururin', k: 1 }, 24, 0), css = ref.W / ref.res;
  assert.equal(jobs.length, 3);
  jobs.forEach((j, i) => { const n = [4, 6, 8][i]; assert.ok(Math.abs(j.W / n - css) < 0.3, `${j.W} ${n}`); assert.ok(Math.abs(j.res - n) < 0.3); });
});
