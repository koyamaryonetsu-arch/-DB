// 上の 職業の 服（res 8。render/hero-fine-regal*.js）: どの 職業・向き・男女でも かける・服や ぼうしを かえたら もどる・はしで 切れない・res 4 は かわらない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paintHero } from '../public/js/client/render/hero.js';
import { LOOKS } from '../public/js/client/render/hero-fine-regal.js';
import { HAIR_STYLES } from '../public/js/shared/data/looks.js';
import { JOBS } from '../public/js/shared/data/jobs.js';

const DIRS = ['down', 'up', 'left', 'right'];
const all = Object.keys(LOOKS);
const same = (a, b) => Buffer.compare(Buffer.from(a.rgba.buffer), Buffer.from(b.rgba.buffer)) === 0;

test('みための 表の 職業は ほんとうに ある。段（tier）も あって いる', () => {
  for (const j of all) assert.equal(JOBS[j]?.tier, LOOKS[j].tier, j);
});

test('職業の 服の とき: 足・うで・からだ・マントが こまかい 部品。男女・4方向で かける', () => {
  for (const j of all) for (const body of [0, 1]) for (const d of DIRS) {
    const p = paintHero({ body }, j, {}, d, 0, 8).parts;
    for (const k of ['leg', 'arm', 'torso', 'deco']) assert.ok(p.includes(k), `${j} ${k}`);
    if (LOOKS[j].cape) assert.ok(p.includes('cape'), j);
    if (LOOKS[j].head) assert.ok(p.includes('hat'), j);
  }
});

test('よろいを かえると よろいの 絵に、ぼうしを かえると その ぼうしに なる（職業の マント・光の 輪・きらめきは 出ない）', () => {
  for (const j of all) {
    const a = paintHero({}, j, { armor: 'iron_armor' }, 'down', 0, 8).parts;
    assert.ok(a.includes('gear'), j);
    for (const k of ['cape', 'hat', 'wings', 'halo', 'shine']) assert.ok(!a.includes(k), `${j} ${k}`);
    const h = paintHero({}, j, { head: 'iron_helm' }, 'down', 0, 8).parts;
    assert.ok(h.includes('gearHat') && h.includes('torso') && !h.includes('gear'), j);
  }
});

test('職業どうしの 後ろ姿は ぜんぶ ちがう', () => {
  const seen = new Set(all.map((j) => Buffer.from(paintHero({}, j, {}, 'up', 0, 8).rgba.buffer).toString('base64')));
  assert.equal(seen.size, all.length);
});

test('粗い 絵（res 4）も 同じ 部品で かく', () => {
  for (const j of all) assert.deepEqual(paintHero({}, j, {}, 'down', 0, 4).parts, paintHero({}, j, {}, 'down', 0, 8).parts, j);
});

test('歩く・走る とき、マントや つばさが えの よこの はしで 切れない', () => {
  all.forEach((j, q) => {
    for (const d of ['left', 'right', 'up']) for (const act of ['walk', 'run']) for (let i = 0; i < 4; i++) {
      const im = paintHero({ body: q & 1, style: HAIR_STYLES[q % 18].id }, j, {}, d, 0, 8, { act, t: i / 4 });
      let n = 0;
      for (let y = 0; y < im.h; y++) n += (im.rgba[y * im.w * 4 + 3] ? 1 : 0) + (im.rgba[(y * im.w + im.w - 1) * 4 + 3] ? 1 : 0);
      assert.equal(n, 0, `${j} ${d} ${act} ${i}`);
    }
  });
});

test('幻の きらめきは 動きの なかで かわる（伝説には ない）', () => {
  const f = (j) => [0, 0.5].map((t) => paintHero({ style: 'bald' }, j, {}, 'up', 0, 8, { act: 'idle', t }));
  for (const j of all) {
    assert.equal(paintHero({}, j, {}, 'up', 0, 8).parts.includes('shine'), LOOKS[j].tier > 3, j);
    const [a, b] = f(j);
    assert.ok(!same(a, b), j);
  }
});

test('段の 差: マントの 広さは 超級 < 伝説 < 幻（後ろ姿の かげの 面積の 平均）', () => {
  const area = (j) => { const im = paintHero({ style: 'bald' }, j, {}, 'up', 0, 8); let n = 0; for (let y = 96; y < 164; y++) for (let x = 0; x < im.w; x++) n += (im.rgba[(y * im.w + x) * 4 + 3] === 255) ? 1 : 0; return n; };
  const mean = (t) => { const l = all.filter((j) => LOOKS[j].tier === t && LOOKS[j].cape && !LOOKS[j].wings); return l.reduce((a, j) => a + area(j), 0) / l.length; };
  const m = [1, 2, 3, 4].map(mean);
  assert.ok(m[0] < m[1] && m[1] < m[2] && m[2] < m[3], m.join());
});

test('よはくの ない 止まった 絵（128×168）でも、つばさ・帽子・光の 輪が よこの はしに つかない', () => {
  for (const j of all) for (const body of [0, 1]) for (const d of DIRS) {
    const im = paintHero({ body }, j, {}, d, 0, 8);
    let n = 0;
    for (let y = 0; y < im.h; y++) n += (im.rgba[y * im.w * 4 + 3] === 255 ? 1 : 0) + (im.rgba[(y * im.w + im.w - 1) * 4 + 3] === 255 ? 1 : 0);
    assert.equal(n, 0, `${j} ${body} ${d}`);
  }
});

test('新しい 姿の 職業は、えらんだ 髪型・髪の 色が でる（よろいを きても）。はじめの 職業の 服は えらんだ 色に なる', () => {
  for (const j of ['sailor_soldier', 'sailor_moon', 'snow_queen', 'nika', 'rosetta', 'lina', 'taikobo']) for (const eq of [{}, { armor: 'iron_armor' }]) {
    const f = (style, hcol) => paintHero({ body: 1, style, hcol }, j, eq, 'up', 0, 8);
    assert.ok(!same(f('long', 'black'), f('bob', 'black')), `${j} 髪型`);
    assert.ok(!same(f('long', 'black'), f('long', 'pink')), `${j} 髪の 色`);
  }
  for (const j of ['priest', 'mage', 'performer']) assert.ok(!same(paintHero({ color: 1 }, j, {}, 'down', 0, 8), paintHero({ color: 4 }, j, {}, 'down', 0, 8)), j);
});
