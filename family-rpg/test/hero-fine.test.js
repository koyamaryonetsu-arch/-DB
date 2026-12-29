// こまかい 絵（res 8。render/hero-fine*.js）の 部品の さしかえ:
//   だれの みためでも かける・ない 部品は 今の 絵・res 4 は かわらない・かぶり物から かみが はみ出さない・色が あって いる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paintHero } from '../public/js/client/render/hero.js';
import { EXPRESSIONS } from '../public/js/client/render/hero-fine.js';
import { hasFineHair } from '../public/js/client/render/hero-fine-hair.js';
import { HAIR_STYLES, HAIR_COLORS, SKIN_TONES, FACES } from '../public/js/shared/data/looks.js';
import { JOBS } from '../public/js/shared/data/jobs.js';

const DIRS = ['down', 'up', 'left', 'right'];
const key = (im) => Buffer.from(im.rgba.buffer).toString('base64');
const alphas = (im) => { const s = new Set(); for (let i = 3; i < im.rgba.length; i += 4) s.add(im.rgba[i]); return s; };
const at = (im, x, y) => { const i = (y * im.w + x) * 4; return [...im.rgba.slice(i, i + 4)]; };

test('えらべる 髪型は ぜんぶ こまかい 絵が ある。男女・4方向で かけて、大きさは 128×168', () => {
  for (const s of HAIR_STYLES) {
    assert.ok(hasFineHair(s.id), s.id);
    for (const body of [0, 1]) for (const d of DIRS) {
      const im = paintHero({ body, style: s.id, hcol: 'tea' }, 'warrior', {}, d, 0, 8);
      assert.equal(`${im.w}x${im.h}`, '128x168');
      for (const k of ['headFront', 'hand', 'face', 'hair']) assert.ok(im.parts.includes(k), `${s.id} ${k}`);
    }
  }
});

test('粗い 絵（res 4）も こまかい 部品で かいて ちぢめる', () => {
  for (const job of ['hero', 'warrior', 'mage']) for (const d of DIRS) {
    const im = paintHero({}, job, 'iron_sword,,iron_shield,', d, 0, 4);
    assert.deepEqual(im.parts, paintHero({}, job, 'iron_sword,,iron_shield,', d, 0, 8).parts);
    assert.deepEqual([...alphas(im)].sort((a, b) => a - b), [0, 255], 'すけた りんかくは res 8 だけ');
    assert.ok(alphas(paintHero({}, job, undefined, d, 0, 8)).has(185));
  }
});

test('勇者の 服は 職業の 服の ときだけ。よろいに かえると よろいの 絵に なる', () => {
  for (const body of [0, 1]) {
    const own = paintHero({ body }, 'hero', {}, 'down', 0, 8).parts;
    for (const k of ['leg', 'arm', 'torso', 'cape', 'hat']) assert.ok(own.includes(k), k);
    for (const armor of ['iron_armor', 'travel_clothes', 'wizard_robe']) {
      const p = paintHero({ body }, 'hero', { armor }, 'down', 0, 8).parts;
      assert.ok(p.includes('gear') && !own.includes('gear'), armor);
      assert.ok(p.includes('hair') && p.includes('face'));
    }
    assert.ok(paintHero({ body }, 'hero', { armor: 'cloth' }, 'down', 0, 8).parts.includes('torso'));
  }
});

test('職業 せんようの 髪も こまかい 絵。自分の 顔を もつ 職業は 今の 部品の まま', () => {
  assert.ok(paintHero({}, 'super_saiyan', undefined, 'down', 0, 8).parts.includes('hair'));
  assert.ok(paintHero({}, 'okan', undefined, 'down', 0, 8).parts.includes('hair'));
  assert.ok(!paintHero({}, 'hanakappa', undefined, 'down', 0, 8).parts.includes('face'));
});

test('剣と 盾: はじめの ほうの 形は こまかい 絵、上の 品と ほかの 形は hero-fine-weapons の 絵', () => {
  const p = (weapon, shield) => paintHero({}, 'warrior', { weapon, shield }, 'down', 0, 8).parts;
  for (const w of ['wood_sword', 'bronze_sword', 'iron_sword', 'steel_sword', 'silver_sword', 'katana', 'bronze_knife', 'silver_dagger']) assert.ok(p(w, null).includes('sword'), w);
  for (const w of ['oak_staff', 'iron_axe', 'flame_sword']) assert.ok(!p(w, null).includes('sword') && p(w, null).includes('weapon'), w);
  for (const s of ['leather_shield', 'iron_shield', 'silver_shield', 'steel_shield', 'scale_shield']) assert.ok(p(null, s).includes('shield'), s);
  for (const s of ['shell_shield', 'briefcase']) assert.ok(p(null, s).includes('shield'), s);
});

test('後ろ姿では、剣と 盾は 体の むこう（まんなかの 体の 上に かからない）', () => {
  for (const job of ['hero', 'warrior']) for (const style of ['short', 'long']) {
    const look = { style, hcol: 'pink' };
    const a = paintHero(look, job, {}, 'up', 0, 8), b = paintHero(look, job, { weapon: 'steel_sword', shield: 'iron_shield' }, 'up', 0, 8);
    let diff = 0;
    for (let y = 92; y < 128; y++) for (let x = 48; x < 80; x++) if (at(a, x, y).join() !== at(b, x, y).join()) diff++;
    assert.ok(diff < 12, `${job} ${style} ${diff}`);
  }
});

test('かみの 色: どの 色でも、後ろ姿の かみの まんなかの 色が えらんだ 色に 近い', () => {
  for (const c of HAIR_COLORS) {
    const im = paintHero({ style: 'bob', hcol: c.id }, 'warrior', {}, 'up', 0, 8);
    const px = [];
    for (let y = 40; y < 76; y++) for (let x = 44; x < 76; x++) px.push(at(im, x, y));
    const mid = [0, 1, 2].map((k) => px.map((p) => p[k]).sort((a, b) => a - b)[px.length >> 1]);
    const want = [1, 3, 5].map((k) => parseInt(c.hex.slice(k, k + 2), 16));
    const d = Math.hypot(...mid.map((v, k) => v - want[k]));
    assert.ok(d < 60, `${c.id} ${mid} ${want}`);
  }
});

test('かぶり物: かみが 帽子の 上から はみ出さない', () => {
  const top = (im) => { const s = new Set(); for (let y = 0; y < 30; y++) for (let x = 0; x < 128; x++) if (at(im, x, y)[3] === 255) s.add(y * 128 + x); return s; };
  for (const [job, eq] of [['railman'], ['cook'], ['ballplayer'], ['sage'], ['rubber'], ['warrior', { head: 'iron_helm' }], ['warrior', { head: 'leather_hat' }]]) for (const d of ['down', 'left', 'up']) {
    const bald = top(paintHero({ style: 'bald' }, job, eq, d, 0, 8));
    for (const s of ['spiky', 'wild', 'afro', 'bun', 'topknot', 'mohawk', 'twin', 'long']) {
      const n = [...top(paintHero({ style: s }, job, eq, d, 0, 8))].filter((p) => !bald.has(p)).length;
      assert.ok(n < 20, `${job} ${d} ${s} ${n}`);
    }
  }
});

test('はだ 5色・目もと 6つ × 表情 6つ が ぜんぶ ちがう 絵（まえ・よこ）', () => {
  assert.equal(EXPRESSIONS.length, 6);
  assert.equal(new Set(SKIN_TONES.map((t) => key(paintHero({ style: 'bald', tone: t.id }, 'warrior', {}, 'down', 0, 8)))).size, 5);
  for (const d of ['down', 'left']) {
    const seen = new Set();
    for (const f of FACES) for (const e of EXPRESSIONS) seen.add(key(paintHero({ face: f.id, style: 'buzz' }, 'warrior', {}, d, 0, 8, { act: 'idle', t: 0, expr: e.id })));
    // にこにこの 目は「ふつう」の とじ目に なる など、同じ 絵に なる くみあわせが すこし ある
    assert.ok(seen.size >= 30, `${d} ${seen.size}`);
  }
});

test('どの 職業も はじめの 装備で かけて、動きの 絵（歩く・走る・ふる）でも えの はしに つかない', () => {
  const jobs = Object.keys(JOBS);
  jobs.forEach((j, i) => {
    const look = { body: i & 1, style: HAIR_STYLES[i % 18].id, hcol: HAIR_COLORS[i % 21].id };
    paintHero(look, j, undefined, DIRS[i % 4], 0, 8);
    const im = paintHero(look, j, undefined, DIRS[i % 4], 0, 8, { act: ['walk', 'run', 'swing'][i % 3], t: (i % 8) / 8 });
    assert.ok(im.mg && im.w > 128, j);
  });
  // 長い 髪・しっぽも よはくの なかに おさまる
  for (const s of ['twin', 'pony', 'long', 'wavy', 'wild', 'spiky', 'afro']) for (const d of DIRS) for (let t = 0; t < 4; t++) {
    const im = paintHero({ body: 1, style: s }, 'warrior', {}, d, 0, 8, { act: 'run', t: t / 4 });
    let edge = 0;
    for (let y = 0; y < im.h; y++) edge += (at(im, 0, y)[3] ? 1 : 0) + (at(im, im.w - 1, y)[3] ? 1 : 0);
    for (let x = 0; x < im.w; x++) edge += at(im, x, 0)[3] ? 1 : 0;
    assert.equal(edge, 0, `${s} ${d} ${t}`);
  }
});

test('ながい かみは 動きの なかで おくれて ゆれる（毛先が うごき、あたまの まんなかは うごかない）', () => {
  const f = (t) => paintHero({ body: 1, style: 'pony', hcol: 'blonde' }, 'warrior', {}, 'up', 0, 8, { act: 'walk', t });
  const row = (im, y) => { let a = 0, n = 0; for (let x = 40; x < 128; x++) { const p = at(im, x, y); if (p[0] > 170 && p[1] > 130 && p[2] < 130) { a += x; n++; } } return n ? a / n : 0; };
  const tip = [0, 0.25, 0.5, 0.75].map((t) => row(f(t), 132));
  assert.ok(Math.max(...tip) - Math.min(...tip) > 1.5, tip.join());
});

test('カッパ: res 8 では 髪が 短く、後ろ姿で こうらが 見える（肩の 横に 髪の たばが 出ない）', () => {
  const im = paintHero({}, 'kappa', undefined, 'up', 0, 8);
  const hair = (p) => p[3] === 255 && p[1] < 120 && p[1] > p[0] * 1.6 && p[1] > p[2] * 1.3;
  let n = 0;
  for (let y = 88; y < 100; y++) for (let x = 0; x < 128; x++) if (hair(at(im, x, y))) n++;
  assert.ok(n < 90, `${n}`); // 長い 髪の ときは 130 より 多い
});
