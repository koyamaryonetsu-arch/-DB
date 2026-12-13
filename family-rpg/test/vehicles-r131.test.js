// 第131回 V: 乗り物の 絵の 直し（client/render/vehicle-r131.js）
// 家族の 声「赤い電車が バスっぽい」「追加で 乗れる 乗り物を かっこよく・かわいく。単なる 色ちがいに しない」
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VEHICLES, VEHICLE_ORDER } from '../public/js/shared/data/vehicles.js';
import { PRIZE_VEHICLES } from '../public/js/shared/data/vehicles-prize.js';
import { VEHICLE_ART, VIEWS, paintVehicle, paintVehicleFx, riderSpot, vehicleFrames, vehicleSize, RIDER_H } from '../public/js/client/render/vehicle-art.js';
import { R131_VEHICLES } from '../public/js/client/render/vehicle-r131.js';

// はじめから 乗れる 物（乗り物屋で いつでも 売って いる）は さわらない
const STARTERS = VEHICLE_ORDER.filter((id) => !VEHICLES[id].jobs);

// 形（すきとおって いない 所）。3つの 向き・back と front の 層。下と まんなかに そろえる
const W = 96, H = 72;
function shapeOf(id, f = 0) {
  return VIEWS.map((view) => {
    const [w, h] = vehicleSize(id, view);
    const m = new Uint8Array(W * H);
    for (const L of ['back', 'front']) {
      const p = paintVehicle(id, view, f, L);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p.px[y * w + x]) m[(y + H - h) * W + x + Math.floor((W - w) / 2)] = 1;
    }
    return m;
  });
}
// 2つの 形の かさなり（1 … まったく 同じ 形）
function overlap(a, b) {
  let i = 0, u = 0;
  for (let v = 0; v < a.length; v++) for (let k = 0; k < a[v].length; k++) { if (a[v][k] && b[v][k]) i++; if (a[v][k] || b[v][k]) u++; }
  return u ? i / u : 0;
}
const SHAPES = Object.fromEntries(VEHICLE_ORDER.map((id) => [id, shapeOf(id)]));

test('直した 乗り物の 一らん: 赤い電車・景品の 11こ・より道の 2つ が 入り、はじめから 乗れる 物は 入らない', () => {
  assert.ok(STARTERS.length === 5 && STARTERS.includes('bicycle') && STARTERS.includes('carpet'), STARTERS.join());
  for (const id of ['red_train', 'qv_lamp_car', 'qv_family_bike', ...Object.keys(PRIZE_VEHICLES)]) assert.ok(R131_VEHICLES.includes(id), id);
  // 第2だん: 箱の 車・自転車と バイク・雲
  for (const id of ['kitchen_car', 'relay_car', 'live_truck', 'kei_truck', 'fire_truck', 'mamachari', 'police_bike', 'gold_cloud', 'steam_train']) assert.ok(R131_VEHICLES.includes(id), id);
  // 第3だん: のこり（空飛ぶ 物・いす・たのまれごとの 小物・きずな）
  for (const id of ['book', 'drone', 'skateboard', 'flying_card', 'crescent', 'dark_throne', 'roll_chair', 'big_cart', 'silk_hat', 'weather_balloon', 'rickshaw', 'pta_sanrinsha', 'panda_amagumo']) assert.ok(R131_VEHICLES.includes(id), id);
  for (const id of STARTERS) assert.ok(!R131_VEHICLES.includes(id), `${id} は さわらない`);
  assert.equal(new Set(R131_VEHICLES).size, R131_VEHICLES.length, 'かさならない');
  for (const id of R131_VEHICLES) assert.ok(VEHICLES[id] && VEHICLE_ART[id], id);
  assert.ok(R131_VEHICLES.length >= 80, `直した 数 ${R131_VEHICLES.length}`);
});

test('色ちがい だけで ない: 直した 乗り物は、ほかの どの 乗り物とも 形が ちがう', () => {
  for (const id of R131_VEHICLES) {
    for (const other of VEHICLE_ORDER) {
      if (other === id) continue;
      const s = overlap(SHAPES[id], SHAPES[other]);
      assert.ok(s < 0.9, `${id} と ${other} の 形が ほぼ 同じ（${s.toFixed(3)}）`);
    }
  }
});

test('景品の 乗り物は、もとの 乗り物（自転車・馬・天馬・じゅうたん・オープンカー・雲）と 形が はっきり ちがう', () => {
  const base = {
    gold_bicycle: 'bicycle', galaxy_bicycle: 'bicycle', star_bicycle: 'bicycle',
    gold_mane_horse: 'white_horse', lucky_pegasus: 'pegasus', galaxy_pegasus: 'pegasus',
    gold_carpet: 'carpet', rainbow_carpet: 'carpet', medal_carpet: 'carpet',
    gold_open_car: 'open_car', comet_cloud: 'cloud',
  };
  // 馬・天馬は 体の 形が 馬なので 少し ゆるく
  for (const [id, b] of Object.entries(base)) assert.ok(overlap(SHAPES[id], SHAPES[b]) < (/horse|pegasus/.test(b) ? 0.86 : 0.8), `${id} ← ${b} ${overlap(SHAPES[id], SHAPES[b]).toFixed(3)}`);
  // 景品どうしも ちがう 形
  const ids = Object.keys(base);
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) assert.ok(overlap(SHAPES[ids[i]], SHAPES[ids[j]]) < 0.8, `${ids[i]} と ${ids[j]} ${overlap(SHAPES[ids[i]], SHAPES[ids[j]]).toFixed(3)}`);
});

test('赤い電車は 電車の 形: 長い 車体・パンタグラフ（屋根の 上）・線路・前から 見て タイヤが 見えない・満員電車とも ちがう', () => {
  const [sw] = vehicleSize('red_train', 'side');
  assert.ok(sw >= 88, `長さ ${sw}`);
  // 前から: 下の 左右の すみ（バスなら タイヤ）に 黒い タイヤが ない。まんなかの 上に パンタグラフ
  const [fw, fh] = vehicleSize('red_train', 'front');
  const p = paintVehicle('red_train', 'front', 0, 'front');
  const at = (x, y) => p.px[y * fw + x];
  // 前から: 自分の 車両の 屋根の 上に パンタグラフ（絵の 下 52ドット が 自分の 車両）
  const top = fh - 52;
  let topMid = 0;
  for (let y = top; y < top + 8; y++) for (let x = fw / 2 - 6; x < fw / 2 + 6; x++) if (at(x, y)) topMid++;
  assert.ok(topMid > 6, 'パンタグラフ');
  // 前・うしろから: 自分の 車両の 向こうへ 後ろの 車両が つづく（上の ほうにも 絵が ある・車両の つなぎ目の くらい 線）
  for (const view of ['front', 'back']) {
    const q = paintVehicle('red_train', view, 0, 'back');
    let far = 0, gaps = 0;
    for (let y = 0; y < top; y++) { let row = 0; for (let x = 0; x < fw; x++) if (q.px[y * fw + x]) { far++; if (q.px[y * fw + x] === '#2a2a34') row++; } if (row > 8) gaps++; }
    assert.ok(far > 200 && gaps >= 1, `${view}: 後ろの 車両 ${far} つなぎ目 ${gaps}`);
  }
  for (let y = fh - 6; y < fh - 2; y++) for (const x of [1, 2, fw - 3, fw - 2]) assert.notEqual(at(x, y), '#2a2630', `タイヤの 色 ${x},${y}`);
  // よこ: 下の 線路（はばいっぱいの 線）
  const q = paintVehicle('red_train', 'side', 0, 'front');
  let rail = 0;
  for (let x = 0; x < sw; x++) if (q.px[47 * sw + x]) rail++;
  assert.ok(rail > sw * 0.9, `線路 ${rail}`);
  // よこ: 2両（連結の ほろの くらい たて線が まん中あたりに ある）・まどが ならぶ（すきとおった 穴が 5つ 以上）
  let bellows = 0;
  for (let x = 30; x < 70; x++) { let n = 0; for (let y = 18; y < 38; y++) if (q.px[y * sw + x] === '#2a2a34' || q.px[y * sw + x] === '#4a4a56') n++; if (n > 12) bellows++; }
  assert.ok(bellows >= 2, `連結 ${bellows}`);
  let holes = 0, inHole = false;
  for (let x = 0; x < sw; x++) { const empty = !q.px[22 * sw + x]; if (empty && !inHole) holes++; inHole = empty; }
  assert.ok(holes >= 5, `まど ${holes}`);
  assert.ok(overlap(SHAPES.red_train, SHAPES.town_bus) < 0.7, `バスと ちがう ${overlap(SHAPES.red_train, SHAPES.town_bus).toFixed(3)}`);
  assert.ok(overlap(SHAPES.red_train, SHAPES.commuter_train) < 0.9, '満員電車と ちがう');
});

test('直した 乗り物: 3コマで 動く・人は 絵の 中・こうか（光・風・きらきら）が ある', () => {
  for (const id of R131_VEHICLES) {
    const n = vehicleFrames(id);
    assert.ok(n === 3 || n === 2, `${id} コマ ${n}`);
    for (const view of VIEWS) {
      const [w, h] = vehicleSize(id, view);
      const seen = new Set();
      let fx = 0;
      for (let f = 0; f < n; f++) {
        const R = riderSpot(id, view, f);
        assert.ok(R.y + Math.min(RIDER_H, R.crop ?? RIDER_H) <= h, `${id} ${view} ${f}: 人が 下に はみ出す`);
        assert.ok(R.x + 16 > 0 && R.x + 16 < w, `${id} ${view}: 人が 横に はみ出す`);
        // 人の こしの 下に 乗り物が ある（うかない）
        const back = paintVehicle(id, view, f, 'back'), front = paintVehicle(id, view, f, 'front');
        let under = 0;
        for (let y = R.y + 18; y < h; y++) for (let x = R.x + 8; x < R.x + 24; x++) if (x >= 0 && x < w && (back.px[y * w + x] || front.px[y * w + x])) under++;
        assert.ok(under > 10, `${id} ${view} ${f}: 人の 下に 乗り物が ない`);
        seen.add([...front.px].join() + JSON.stringify(R));
        const fp = paintVehicleFx(id, view, f);
        if (fp) fx += fp.px.filter(Boolean).length;
      }
      assert.ok(seen.size >= 2, `${id} ${view}: コマが みな おなじ`);
      if (!['red_train', 'commuter_train'].includes(id) || view === 'side') assert.ok(fx > 0, `${id} ${view}: こうかが ない`);
    }
  }
});
