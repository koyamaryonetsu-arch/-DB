// 第137回: 道着・はかま・背広・コート・制服・作業服・エプロンの 職業の こまかい 絵（render/hero-fine-wear*.js・hero-fine-hair-job.js）
//   幻・伝説の 45職業が 男女・4方向で かける・よろいに かえたら 今の 決まりどおり・はしで 切れない・せなかの 紋が 見える
import { regalOn } from '../public/js/client/render/hero-fine-regal.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paintHero } from '../public/js/client/render/hero.js';
import { WEAR_JOBS } from '../public/js/client/render/hero-fine-wear.js';
import { hasFineHair } from '../public/js/client/render/hero-fine-hair.js';
import '../public/js/client/render/hero-fine-hair-job.js';
import { jobBody } from '../public/js/client/render/hero-outfit.js';
import { HAIR_STYLES } from '../public/js/shared/data/looks.js';
import { JOBS } from '../public/js/shared/data/jobs.js';

const DIRS = ['down', 'up', 'left', 'right'];
const MYTH = 'sun_hokage facility_ai cosmic_okan dream_stadium detective_king sword_saint tenkaichi_king yokai_bridge kuuchou_master hachiryu_hokage hyakki_taishou tenka_kengou pta_kaichou motoyan_keiji otenki_shihan'.split(' ');
const LEGEND = 'ss3 facility_genius hinokami hokage abarenbo_shogun hiten homeroom_3b keikyu_president hall_of_fame poke_master smap oogosho five_star_chef souri kaichou hatarakikata ano_kata gekka triple_face hikeshi_god world_streamer game_god black_cardman saiki bakuryuha ryujin_samurai jigoku_sensei hiryu_master makai_prince rekka'.split(' ');
const at = (im, x, y) => { const i = (y * im.w + x) * 4; return [...im.rgba.slice(i, i + 4)]; };

test('幻と 伝説の 45職業: 男女・4方向で 服・うで・あしが こまかい 絵', () => {
  assert.equal(MYTH.length + LEGEND.length, 45);
  for (const [list, tier] of [[MYTH, 4], [LEGEND, 3]]) for (const j of list) {
    assert.equal(JOBS[j].tier, tier, j);
    assert.ok(WEAR_JOBS.includes(j), j);
    for (const body of [0, 1]) for (const d of DIRS) {
      const p = paintHero({ body }, j, undefined, d, 0, 8).parts;
      for (const k of ['torso', 'leg', 'arm', 'deco', 'neckwear', 'hair']) assert.ok(p.includes(k), `${j} ${body} ${d} ${k}`);
    }
  }
});

test('ある 職業だけ 書く（まちがった id が ない）', () => { for (const j of WEAR_JOBS) assert.ok(JOBS[j], j); });

test('よろいに かえると 服は よろいの 絵。髪と 手の しるしは のこる', () => {
  for (const j of ['kuuchou_master', 'sword_saint', 'souri', 'ss3', 'jigoku_sensei']) for (const armor of ['iron_armor', 'wizard_robe', 'suit']) {
    const p = paintHero({}, j, { armor }, 'down', 0, 8).parts;
    assert.ok(p.includes('gear') && !paintHero({}, j, { armor: 'cloth' }, 'down', 0, 8).parts.includes('gear'), `${j} ${armor}`);
    assert.ok(p.includes('hair'));
  }
  assert.ok(paintHero({}, 'kuuchou_master', { armor: 'iron_armor' }, 'down', 0, 8).parts.includes('marks'));
  assert.ok(paintHero({}, 'souri', { armor: 'cloth' }, 'down', 0, 8).parts.includes('torso'));
});

test('職業 せんようの 髪は ぜんぶ こまかい 絵', () => {
  const ids = new Set(Object.keys(JOBS).flatMap((j) => [jobBody(j, true)?.hair, jobBody(j, false)?.hair]).filter((h) => h && h !== 'none'));
  for (const h of ids) assert.ok(hasFineHair(h), h);
  for (const h of ['ssj', 'ssj2', 'ssj3', 'nika', 'rurouni', 'inu82', 'perm', 'center33', 'messy33', 'braid33', 'moon33']) assert.ok(hasFineHair(h), h);
});

test('動きの 絵: 大きく ひるがえる すそも、えの 左右と 上で 切れない', () => {
  [...MYTH, 'gekka', 'ano_kata', 'kaichou', 'hikeshi_god'].forEach((j, i) => {
    for (const act of ['walk', 'run', 'idle']) for (const d of DIRS) {
      const im = paintHero({ body: i & 1, style: HAIR_STYLES[(i * 5) % 18].id }, j, undefined, d, 0, 8, { act, t: (i % 8) / 8 });
      let edge = 0;
      for (let y = 0; y < im.h; y++) edge += (at(im, 0, y)[3] === 255 ? 1 : 0) + (at(im, im.w - 1, y)[3] === 255 ? 1 : 0);
      for (let x = 0; x < im.w; x++) edge += at(im, x, 0)[3] === 255 ? 1 : 0;
      assert.equal(edge, 0, `${j} ${act} ${d}`);
    }
  });
});

test('くろい 服も くろい かたまりに ならない（まえ姿の 体に 明るさの 段が ある）', () => {
  for (const j of ['ano_kata', 'motoyan_keiji', 'souri', 'kaichou', 'jigoku_sensei', 'rekka']) {
    const im = paintHero({ style: 'short' }, j, undefined, 'down', 0, 8), L = [];
    for (let y = 92; y < 124; y++) for (let x = 44; x < 84; x++) { const [r, g, b, a] = at(im, x, y); if (a === 255) L.push(r * 0.3 + g * 0.59 + b * 0.11); }
    L.sort((a, b) => a - b);
    assert.ok(L[Math.floor(L.length * 0.85)] - L[Math.floor(L.length * 0.15)] > 30, `${j} ${L[Math.floor(L.length * 0.15)]} ${L[Math.floor(L.length * 0.85)]}`);
  }
});

test('よろい・ローブの 職業の 服には かからない', () => {
  for (const j of ['mage', 'priest']) assert.ok(!paintHero({}, j, undefined, 'down', 0, 8).parts.includes('deco'), j);
  // 係 A の 服の 職業は hero-fine-regal.js が かく（wearKit は よばれない）
  for (const job of ['paladin', 'loto_hero', 'weather_god']) assert.ok(regalOn({ job, worn: true }), job);
});

test('超級・上級・はじめの 職業: 男女・4方向・歩く 時も かける', () => {
  const low = WEAR_JOBS.filter((j) => JOBS[j].tier < 3);
  assert.ok(low.length >= 80, String(low.length));
  low.forEach((j, i) => { for (const body of [0, 1]) for (const d of DIRS) {
    const p = paintHero({ body, style: HAIR_STYLES[i % 18].id }, j, undefined, d, 0, 8, { act: 'walk', t: (i % 8) / 8 }).parts;
    if (!paintHero({ body }, j, { armor: 'cloth' }, d, 0, 8).parts.includes('torso')) continue; // 女の子だけ ドレス など、べつの 服の 職業
    for (const k of ['leg', 'arm', 'deco']) assert.ok(p.includes(k), `${j} ${body} ${d} ${k}`);
  } });
});

test('服の 色えらびが きく 職業は、えらんだ 色が のこらない（つづけて かいても 色ごとに ちがう）', () => {
  const key = (im) => Buffer.from(im.rgba.buffer).toString('base64');
  for (const j of ['warrior', 'monk', 'parttimer']) assert.equal(new Set([0, 1, 2, 3, 0].map((color) => key(paintHero({ color }, j, { armor: 'cloth' }, 'down', 0, 8)))).size, 4, j);
});

test('強さの 段: せなかの 金の 点は、はじめ・上級より 伝説・幻の ほうが 多い', () => {
  const goldN = (j) => { const im = paintHero({ style: 'short', hcol: 'black' }, j, { armor: 'cloth' }, 'up', 0, 8); let n = 0; for (let y = 84; y < 164; y++) for (let x = 30; x < 98; x++) { const [r, g, b, a] = at(im, x, y); if (a === 255 && r > 200 && g > 140 && g < 230 && b < 130) n++; } return n; };
  for (const [lo, hi] of [['salaryman', 'kaichou'], ['bucho', 'souri'], ['railman', 'keikyu_president'], ['okan', 'cosmic_okan'], ['samurai', 'tenka_kengou']]) assert.ok(goldN(hi) > goldN(lo) + 40, `${lo} ${goldN(lo)} ${hi} ${goldN(hi)}`);
});
