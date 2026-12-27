// 第137回 D: 生き物の 乗り物の こまかい 絵（render/vehicle-fine*.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { FINE, RUN, hasFine, stateOf, fineSeat, fineFrameAt, paintMount, sizeOf as fineSize } from '../public/js/client/render/vehicle-fine.js';
import { VEHICLE_ART } from '../public/js/client/render/vehicle-art.js';
import { VEHICLES } from '../public/js/shared/data/vehicles.js';
import { HeroCache } from '../public/js/client/render/hero-cache.js';
import { MountCache } from '../public/js/client/render/vehicle-fine-cache.js';

const IDS = 'horse armor_horse pegasus water_horse yoshi baby_dragon slime white_horse swan_boat hero_pegasus gold_mane_horse lucky_pegasus galaxy_pegasus zenmai_horse big_tiger thunder_dragon sun_toad twin_cat sky_hippo panda rei_bird fire_dragon white_dog twin_dragons kagebunshin_ryu tenkakeru_ryu kin_kaba patolamp_bird panda_amagumo hippo_stage c15_buddy_ride c15_buddy_ride_ao c15_buddy_ride_mi fd_storm_wolf'.split(' ');
const SKY = ['sky_bird', 'sky_dragon', 'star_dragon'];
// 機械・道具・術の 乗り物（第137回 V）: 乗り物屋の のこり ぜんぶ と、船 4つ・馬車
const TOOLS = [...new Set([...Object.keys(VEHICLES), 'c14d_plate_ship'])].filter((id) => !IDS.includes(id)); // 大皿のふね … 幕が 開くまで 一覧に 出ない（第148回）
const SHIPS = ['ship', 'sand_ship', 'star_ship', 'family_ship', 'wagon'];
const VIEWS = ['side', 'front', 'back'];
const sizeOf = (id, v) => fineSize(id, v, VEHICLE_ART[id]);
const bottom = (m) => Math.max(...['lo', 'hi'].map((k) => (m[k] ? m[k].y + m[k].h : -1e9)));
const hash = (m) => ['lo', 'hi'].map((k) => { const l = m[k]; if (!l) return ''; let h = 7; for (let i = 0; i < l.rgba.length; i += 7) h = (h * 31 + l.rgba[i]) | 0; return `${l.x},${l.y},${l.w},${l.h},${h}`; }).join('|');

test('乗り物・空の 乗り物・船に ぜんぶ こまかい 絵が ある（乗り物屋の 名前と 合う）', () => {
  assert.deepEqual(Object.keys(FINE).sort(), [...IDS, ...TOOLS, ...SKY, ...SHIPS, 'c15_buddy_run', ...['run', 'ride', 'ride_ao', 'ride_mi'].flatMap((k) => [`c15_buddy_${k}_5`, `c15_buddy_${k}_6`])].sort());
  // c15_buddy_run … くらの ない 相棒が 走る（台本の 役者だけ。乗り物屋には ない。第154回）
  assert.equal(TOOLS.length, 104); // たのまれごと・より道の ごほうび 8（vehicle-fine-side2.js）・第148回 B班: 大皿のふね・ 第146回 A班: 大男の おさじ・ 第140回 A班: 大なべの ふたの そり・第142回 Q: サブクエストの 4つ
  for (const id of IDS) assert.ok(VEHICLES[id] && VEHICLE_ART[id], id);
  assert.equal(hasFine('no_such_ride'), false);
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
  assert.equal(m.ride('no_such_ride', 'k', () => null, 'down', 0) === null, true, 'こまかい 絵の ない 乗り物');
});

// ───────────── 機械・道具・術の 乗り物（第137回 V） ─────────────
// 4コアの 機械で 1つの テストが 長く ならない ように 5つに わける
const PART = 5, all = [...TOOLS, ...SHIPS];
for (let k = 0; k < PART; k++) test(`機械・道具・船 (${k + 1}/${PART}): 3つの むき × 走る コマ: 絵が あり、うごき、車輪や 影が じめんの 高さ、下で 切れない`, () => {
  for (const id of all.filter((_, i) => i % PART === k)) for (const v of VIEWS) {
    const [w, h] = sizeOf(id, v), seen = new Set();
    for (const f of [0, 1, 3]) {
      const m = paintMount({ id, view: v, f });
      const b = Math.max(bottom(m), m.arm ? m.arm.y + m.arm.h : -1e9) / 4;
      seen.add(hash(m) + (m.arm ? hash({ lo: m.arm }) : ''));
      assert.ok(m.lo || m.hi || m.arm, `${id} ${v} ${f}: 絵`);
      assert.ok(b <= h + 2.1, `${id} ${v} ${f}: 下 ${b} / ${h}`);
      assert.ok(b >= h - 6, `${id} ${v} ${f}: 地面から はなれすぎ ${b} / ${h}`);
      for (const l of ['lo', 'hi']) if (m[l]) assert.ok(m[l].x + m[l].w <= (Math.max(w, 60) + 40) * 4, `${id} ${v}: 横に はみ出す`);
    }
    assert.ok(seen.size > 1, `${id} ${v}: うごく`);
  }
});

test('機械・道具: わくの 大きさは むきごとに 今の 絵と おなじ（まんなかが ずれない）', () => {
  for (const id of TOOLS) for (const v of VIEWS) assert.deepEqual(fineSize(id, v, VEHICLE_ART[id]), VEHICLE_ART[id].size(v), `${id} ${v}`);
});

test('機械・道具: 人の 座る ところは これまでと おなじ（ゆれは 1.5マスまで）。まばたきの いらない ものは コマを へらす', () => {
  for (const id of TOOLS) for (const v of VIEWS) {
    const old = [0, 1, 2].map((f) => VEHICLE_ART[id].rider(v, f)), lo = Math.min(...old.map((r) => r.y)), hi = Math.max(...old.map((r) => r.y));
    for (let f = 0; f < RUN; f++) {
      const r = fineSeat(id, v, stateOf(f), old[0]);
      assert.equal(r.x, old[0].x);
      assert.ok(r.y >= lo - 1.5 && r.y <= hi + 1.5, `${id} ${v} ${f}: ${r.y} (${lo}〜${hi})`);
    }
  }
  for (let t = 0; t < 12000; t += 40) assert.ok(fineFrameAt('taxi', t) < RUN);
  assert.equal(FINE.feast_cart.noBlink, undefined, 'ごちそうの荷車の 竜は まばたきする');
  const c = new HeroCache({ makeWorker: () => null, paint: () => ({ lo: null, hi: null, bufs: [] }) }), m = new MountCache(c);
  m.want('taxi');
  assert.equal(c.later.length, 18);
});

test('窓の ある 乗り物: 人は 窓の 中だけ。前と よこは 窓の あなが あいて いて、うしろの 荷台は 人を かくす', () => {
  const holeAt = (id, v) => { const w = FINE[id].win(v, stateOf(0))[0], x = w.reduce((n, p) => n + p[0], 0) / w.length, y = w.reduce((n, p) => n + p[1], 0) / w.length, { hi } = paintMount({ id, view: v, f: 0 }); return hi.rgba[((Math.round(y * 4) - hi.y) * hi.w + Math.round(x * 4) - hi.x) * 4 + 3]; };
  for (const id of ['taxi', 'patrol_car', 'fire_truck', 'town_bus', 'kitchen_car', 'red_train', 'steam_train', 'dream_express']) for (const v of ['side', 'front']) { const w = FINE[id].win(v, stateOf(0)); assert.ok(w[0].length > 3, `${id} ${v}: 窓`); assert.ok(holeAt(id, v) < 200, `${id} ${v}: ガラスが すける`); }
  for (const id of ['fire_truck', 'kitchen_car', 'live_truck', 'relay_car']) assert.equal(FINE[id].win('back', stateOf(0))[0].length, 1, `${id}: うしろから 人は 見えない`);
  for (const id of ['open_car', 'kart']) assert.equal(FINE[id].win('side', stateOf(0)), null, `${id}: 屋根なし`);
});

test('にた 系統（自転車・自動車・電車・じゅうたん・雲・気球）は 形から ちがう', () => {
  const sil = (id) => { const { lo, hi } = paintMount({ id, view: 'side', f: 0 }), s = new Set(); for (const l of [lo, hi]) if (l) for (let y = 0; y < l.h; y += 3) for (let x = 0; x < l.w; x += 3) if (l.rgba[(y * l.w + x) * 4 + 3] > 200) s.add(`${Math.round((x + l.x) / 3)},${Math.round((y + l.y) / 3)}`); return s; };
  for (const list of [['bicycle', 'gold_bicycle', 'galaxy_bicycle', 'star_bicycle', 'qv_family_bike', 'teacher_bike'], ['taxi', 'patrol_car', 'limo', 'spy_car', 'open_car', 'gold_open_car', 'kart', 'relief_car'], ['red_train', 'commuter_train', 'steam_train', 'dream_express'], ['carpet', 'gold_carpet', 'rainbow_carpet', 'medal_carpet'], ['cloud', 'gold_cloud', 'comet_cloud']]) {
    const S = list.map(sil);
    for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { let n = 0; for (const p of S[i]) if (S[j].has(p)) n++; const same = n / (S[i].size + S[j].size - n); assert.ok(same < 0.9, `${list[i]} と ${list[j]}: ${same.toFixed(2)}`); }
  }
});

test('術で 走る 乗り物: 人の 走る コマが まだの 間は 乗る 姿勢で 出して おぼえない', () => {
  for (const id of ['ninja_dash', 'sakura_dash', 'big_ball', 'rickshaw']) assert.equal(FINE[id].run, true, id);
  assert.ok(paintMount({ id: 'gomu_rocket', view: 'side', f: 0 }).arm, 'のびる 腕');
  const c = new HeroCache({ makeWorker: () => null, paint: () => null });
  assert.equal(c.dash({ style: 'spiky' }, 'hero', '', 'left', 3), null);
  assert.ok([...c.strips.keys()].some((k) => k.endsWith('|left|dash')), '走る コマを たのむ');
  // 2.5D が テクスチャに うつして もとを すてる コマ（fresh）に まぜない。絵は 走る コマ
  const s = [...c.strips.values()][0], j = c.pickFrame(s);
  assert.equal(c.jobOf(j).act, 'run');
  c.res = 8;
  c.put(j, { w: 2, h: 2, res: 8, rgba: new Uint8ClampedArray(16), ax: 0, ay: 0 });
  assert.equal(c.fresh.length, 0);
  assert.ok(s.frames[j.i].rgba);
});
