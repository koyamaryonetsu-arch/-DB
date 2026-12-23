// 第137回 D: 生き物の 乗り物の こまかい 絵（render/vehicle-fine*.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { FINE, RUN, hasFine, stateOf, fineSeat, fineFrameAt, paintMount } from '../public/js/client/render/vehicle-fine.js';
import { VEHICLE_ART } from '../public/js/client/render/vehicle-art.js';
import { VEHICLES } from '../public/js/shared/data/vehicles.js';
import { HeroCache } from '../public/js/client/render/hero-cache.js';
import { MountCache } from '../public/js/client/render/vehicle-fine-cache.js';

const IDS = 'horse armor_horse pegasus water_horse yoshi baby_dragon slime white_horse swan_boat hero_pegasus gold_mane_horse lucky_pegasus galaxy_pegasus zenmai_horse big_tiger thunder_dragon sun_toad twin_cat sky_hippo panda rei_bird fire_dragon white_dog twin_dragons kagebunshin_ryu tenkakeru_ryu kin_kaba patolamp_bird panda_amagumo hippo_stage'.split(' ');
const SKY = ['sky_bird', 'sky_dragon', 'star_dragon'];
const VIEWS = ['side', 'front', 'back'];
const sizeOf = (id, v) => FINE[id].size || VEHICLE_ART[id].size(v);
const bottom = (m) => Math.max(...['lo', 'hi'].map((k) => (m[k] ? m[k].y + m[k].h : -1e9)));
const hash = (m) => ['lo', 'hi'].map((k) => { const l = m[k]; if (!l) return ''; let h = 7; for (let i = 0; i < l.rgba.length; i += 7) h = (h * 31 + l.rgba[i]) | 0; return `${l.x},${l.y},${l.w},${l.h},${h}`; }).join('|');

test('生き物の 乗り物・空の 乗り物に ぜんぶ こまかい 絵が ある（乗り物屋の 名前と 合う）', () => {
  assert.deepEqual(Object.keys(FINE).sort(), [...IDS, ...SKY].sort());
  for (const id of IDS) assert.ok(VEHICLES[id] && VEHICLE_ART[id], id);
  assert.equal(hasFine('red_train'), false);
  assert.equal(hasFine('toString'), false);
});

test('3つの むき × 走る コマ: 絵が あり、足もとの 高さが そろい、下で 切れない', () => {
  for (const id of [...IDS, ...SKY]) for (const v of VIEWS) {
    const [w, h] = sizeOf(id, v), seen = new Set();
    for (const f of [0, 2, 4]) {
      const m = paintMount({ id, view: v, f }), b = bottom(m) / 4;
      seen.add(hash(m));
      assert.ok(m.hi && m.bufs.length >= 1, `${id} ${v} ${f}: まえの 層`);
      assert.ok(b <= h + 0.6, `${id} ${v} ${f}: 下 ${b} / ${h}`);
      if (IDS.includes(id) && !FINE[id].hopY) assert.ok(b >= h - 9, `${id} ${v} ${f}: 地面から はなれすぎ ${b} / ${h}`);
      for (const k of ['lo', 'hi']) if (m[k]) assert.ok(m[k].x > -16 * 4 && m[k].x + m[k].w < (w + 30) * 4, `${id} ${v}: 横に はみ出す`);
    }
    assert.ok(seen.size > 1, `${id} ${v}: うごく`);
  }
});

test('まばたき: 目を とじた コマは おなじ 足の コマと ちがう 絵。うしろすがたは 目が ない', () => {
  for (const id of ['horse', 'big_tiger', 'fire_dragon', 'rei_bird', 'slime', 'panda']) for (const v of ['side', 'front']) {
    assert.equal(stateOf(6).t, stateOf(2).t);
    assert.notEqual(hash(paintMount({ id, view: v, f: 6 })), hash(paintMount({ id, view: v, f: 2 })), `${id} ${v}`);
  }
  const seen = new Set();
  for (let t = 0; t < 20000; t += 36) seen.add(fineFrameAt('horse', t));
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4, 5, 6, 7]);
});

test('人の 座る ところは これまでと おなじ（上下の ゆれは 1マスまで）', () => {
  for (const id of IDS) for (const v of VIEWS) {
    const old = [0, 1, 2].map((f) => VEHICLE_ART[id].rider(v, f)), lo = Math.min(...old.map((r) => r.y)), hi = Math.max(...old.map((r) => r.y));
    for (let f = 0; f < RUN; f++) {
      const r = fineSeat(id, v, stateOf(f), old[0]);
      assert.equal(r.x, old[0].x);
      assert.ok(r.y >= lo - 0.01 && r.y <= hi + 0.01, `${id} ${v} ${f}: ${r.y} (${lo}〜${hi})`);
    }
  }
});

test('馬の なかまは 色ちがいに 見えない: 顔の かたち（すきとおりの 形）が 1とうずつ ちがう', () => {
  const horses = IDS.filter((id) => /horse|pegasus/.test(id));
  const sil = (id) => { const { hi } = paintMount({ id, view: 'side', f: 0 }), s = new Set(); for (let y = 0; y < hi.h; y += 2) for (let x = 0; x < hi.w; x += 2) if (hi.rgba[(y * hi.w + x) * 4 + 3] > 200) s.add(`${Math.round((x + hi.x) / 2)},${Math.round((y + hi.y) / 2)}`); return s; };
  const all = horses.map(sil);
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    let n = 0;
    for (const p of all[i]) if (all[j].has(p)) n++;
    const same = n / (all[i].size + all[j].size - n);
    assert.ok(same < 0.97, `${horses[i]} と ${horses[j]}: ${same.toFixed(2)}`);
  }
});

test('うらへの たのみかた: いま いる コマが 先、さきがきは あと。できた コマは done へ', () => {
  const c = new HeroCache({ makeWorker: () => null, paint: () => ({ lo: null, hi: null, bufs: [] }) });
  const m = new MountCache(c);
  m.want('horse');
  assert.equal(c.later.length, 8 + 8 + 6);
  m.want('horse');
  assert.equal(c.later.length, 22);
  assert.equal(m.ride('horse', 'k', () => null, 'down', 0), null);
  assert.equal(c.extra.length, 8);
  assert.equal(c.later.length, 14);
  assert.equal(c.next().mount.view, 'front');
  assert.equal(m.ride('red_train', 'k', () => null, 'down', 0) === null, true, 'こまかい 絵の ない 乗り物');
});
