// 第131回 V: 乗り物の 絵の 直し（家族の 声「赤い電車が バスっぽい」「追加で 乗れる 乗り物を もっと かっこよく・かわいく。色ちがいに しない」）
// render/vehicle-art.js が いちばん さいごに addR131VehicleArt(ART, kit) を よぶ（前の 絵を 上書き。名前・ねだん・もらい方は そのまま）
//   ・かき方の きまりは vehicle-art.js と おなじ（よこ〈ひだりむき〉・まえ・うしろ × back/front の 層 ＋ fx。じめんは 下から 2ドット 上）
//   ・はじめから 乗れる 5つ（キックボード・一輪車・自転車・茶色の馬・空飛ぶじゅうたん）は さわらない
//   ・直した 乗り物の 一らんは R131_VEHICLES（test/vehicles-r131.test.js が「ほかの 乗り物の 色ちがいで ない」を 見る）
//   ・2D と 2.5D は おなじ 絵（client/field.js の vehicleSprite）
export const R131_VEHICLES = [];

const TAU = Math.PI * 2;
// 絵の 一部を すきとおらせる（まどの 穴。うしろの 層と 乗る 人が 見える）
function clear(p, x, y, w, h) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < p.w && j < p.h) p.px[j * p.w + i] = null;
}

export function addR131VehicleArt(ART, kit) {
  const put = (id, a) => { ART[id] = a; R131_VEHICLES.push(id); };
  put('red_train', trainArt(kit, {
    nose: 'slant', body: '#d42a32', band: '#f4f4f8', roof: '#b8bcc8', skirt: '#3a3a46', door: '#b01e28',
    sign: ['#ff9a3a', '#2a2630'], headlight: '#fff6c0', next: true, seat: 'cab',
  }));
  put('commuter_train', trainArt(kit, {
    nose: 'flat', body: '#d8dce4', band: '#3aa868', band2: '#e8803a', roof: '#9a9ea8', skirt: '#4a4a56', door: '#b8bcc4',
    sign: ['#3a3a46', '#7affa0'], headlight: '#fff6c0', next: true, seat: 'mid', crowd: true, steel: true,
  }));
  addR131PrizeArt(ART, kit, put);
  addR131GiftArt(ART, kit, put);
}

// ───────────── 電車（パンタグラフ・前の 顔の 大きな まど・連結の すき間・台車の 小さな 車輪・線路） ─────────────
// o.nose: 'slant'（流線形の 特急）| 'flat'（四角い 通勤電車）
function trainArt(kit, o) {
  const { box, seg, poly, rgba, shade } = kit;
  const SW = 96, FW = 40, H = 52, G = 50;
  const body = o.body, bodyD = shade(body, -0.22), bodyL = shade(body, 0.2);
  const glass = '#2a3a5a', glassL = '#6a8ab8', inner = '#1e2234';
  const roofT = 11, bodyB = 41; // やねの 上・車体の 下
  const winT = 15, winB = 30; // まどの 上下
  const carEnd = o.next ? 85 : 92; // 車体の うしろの はし（その うしろに 連結の ほろ と 次の 車両）
  const noseX = o.nose === 'slant' ? 15 : 4; // 屋根が はじまる x
  // 線路（まくらぎが コマで 流れる）
  const rails = (p, f, w) => {
    for (let x = -6 + ((3 - f) % 3) * 2; x < w; x += 6) p.rect(x, G - 1, 3, 2, '#6a4a32');
    p.hline(0, w - 1, G - 2, '#8a8e9a');
  };
  // 台車（2つの 小さな 車輪。スポークの 光が 回る）
  const bogie = (p, x, f) => {
    p.rect(x - 7, bodyB, 15, 3, '#2a2a34');
    for (const dx of [-4, 4]) {
      p.ellipse(x + dx, G - 5, 3.2, 3.2, '#3a3a44');
      p.ellipse(x + dx, G - 5, 1.8, 1.8, '#8a8e9a');
      const a = f * 2.1 + dx;
      p.set(x + dx + Math.cos(a) * 2.4, G - 5 + Math.sin(a) * 2.4, '#d8dce4');
    }
    p.hline(x - 6, x + 6, G - 5, '#5a5a66');
  };
  const pantograph = (p, cx, top, f) => {
    const up = [0, 1, 0][f];
    const ph = top - 8 - up;
    box(p, cx - 5, top - 2, 10, 2, '#4a4a56', { r: 0 });
    seg(p, cx - 4, top - 2, cx, ph + 4, '#3a3a46');
    seg(p, cx + 4, top - 2, cx, ph + 4, '#3a3a46');
    seg(p, cx, ph + 4, cx - 3, ph + 1, '#3a3a46');
    seg(p, cx, ph + 4, cx + 3, ph + 1, '#3a3a46');
    p.hline(cx - 6, cx + 6, ph, '#5a5a66');
    p.hline(cx - 5, cx + 5, ph + 1, '#3a3a46');
  };
  const side = (p, f, layer) => {
    if (layer === 'back') {
      // まどの 中（くらい）。人は この 上・車体の 前
      p.rect(noseX - 6, winT, carEnd - noseX + 4, winB - winT, inner);
      if (o.crowd) {
        // ぎゅうぎゅうの 人の 頭
        const hc = ['#2d2330', '#6b4226', '#3a3040', '#5a4a3a', '#8a5a3a'];
        [22, 27, 33, 52, 57, 62, 68, 74, 80].forEach((x, i) => {
          p.ellipse(x, winB - 5 + (i % 2), 2.6, 3, hc[i % 5]);
          p.rect(x - 3, winB - 2, 6, 2, i % 2 ? '#3a4a6a' : '#5a5a6a');
        });
      }
      return;
    }
    rails(p, f, SW);
    bogie(p, 24, f);
    bogie(p, 70, f);
    // 車体
    if (o.nose === 'slant') {
      poly(p, [[noseX, roofT], [carEnd, roofT], [carEnd, bodyB], [3, bodyB], [1, bodyB - 6], [3, winB + 1], [noseX - 8, winT - 1]], body);
    } else {
      box(p, 3, roofT, carEnd - 3, bodyB - roofT, body, { r: 1 });
    }
    // やね（まるい かど）と 屋根の 上の きかい
    p.hline(noseX + 1, carEnd - 1, roofT, o.roof);
    p.hline(noseX + 2, carEnd - 2, roofT - 1, o.roof);
    p.hline(noseX + 4, carEnd - 4, roofT - 2, shade(o.roof, 0.15));
    box(p, 36, roofT - 5, 12, 3, o.roof);
    p.hline(37, 46, roofT - 4, shade(o.roof, -0.2));
    pantograph(p, 62, roofT - 2, f);
    // まど（人が 見える 所は あける）
    const holes = [];
    const win = (x0, x1) => { holes.push([x0, x1]); };
    if (o.seat === 'cab') {
      win(noseX + 1, noseX + 9); // 運転席の よこまど
    }
    // 客室の まど（ドアの 間）
    const doors = o.nose === 'slant' ? [30, 76] : [16, 38, 60, 78];
    if (o.nose === 'slant') { win(36, 46); win(50, 60); win(64, 72); } else { win(22, 34); win(44, 56); win(65, 74); }
    for (const [a, b] of holes) {
      // まどわく
      p.hline(a - 1, b + 1, winT - 1, bodyD);
      p.hline(a - 1, b + 1, winB, bodyL);
      for (let y = winT; y < winB; y++) { p.set(a - 1, y, bodyD); p.set(b + 1, y, bodyD); }
      // ガラスは まんなかを あけて、上だけ 光の すじ（人が 見える）
      clear(p, a, winT, b - a + 1, winB - winT);
      p.hline(a, b, winT, rgba('#c8e0ff', 0.55));
      for (let y = winT; y < winB; y++) p.set(a, y, rgba('#c8e0ff', 0.4));
    }
    // 運転台の 前まど（ななめ・大きな ガラス）
    if (o.nose === 'slant') {
      poly(p, [[noseX - 1, winT - 1 + 0], [noseX + 0.5, winT - 1], [noseX - 6, winB], [noseX - 9, winB], [noseX - 8, winT + 4]], glass);
      seg(p, noseX - 2, winT, noseX - 7, winB - 2, glassL);
    } else {
      p.rect(4, winT, 6, winB - winT, glass);
      p.vline(5, winT + 1, winB - 2, glassL);
    }
    // ドア（ほそい まどつき）
    for (const x of doors) {
      p.rect(x, winT - 2, 6, bodyB - winT + 1, o.door);
      p.vline(x + 3, winT - 2, bodyB - 1, shade(o.door, -0.3));
      p.rect(x + 1, winT, 1, 7, glass); p.rect(x + 4, winT, 1, 7, glass);
      if (o.crowd) { p.set(x + 1, winT + 3, '#f7d4ae'); p.set(x + 4, winT + 2, '#f7d4ae'); }
    }
    // おびの 線（白い 線・2本め）
    const by = winB + 2;
    p.hline(o.nose === 'slant' ? 3 : 4, carEnd - 1, by, o.band);
    p.hline(o.nose === 'slant' ? 3 : 4, carEnd - 1, by + 1, o.band);
    if (o.band2) p.hline(4, carEnd - 1, by + 2, o.band2);
    // ステンレスの すじ
    if (o.steel) for (let x = 12; x < carEnd; x += 4) p.vline(x, by + 4, bodyB - 2, shade(body, -0.08));
    // 下の スカート（前の 下）と ライト
    p.hline(3, carEnd - 1, bodyB - 1, bodyD);
    if (o.nose === 'slant') {
      poly(p, [[1, bodyB - 4], [10, bodyB - 2], [10, bodyB + 4], [3, bodyB + 4]], o.skirt);
      p.ellipse(3, bodyB - 7, 1.6, 1.2, o.headlight);
    } else {
      p.rect(2, bodyB - 1, 8, 4, o.skirt);
      p.rect(3, bodyB - 8, 2, 2, o.headlight);
    }
    // 行き先の 表示（車体の よこ）
    p.rect(carEnd - 12, winT - 1, 8, 2, o.sign[1]);
    p.hline(carEnd - 11, carEnd - 6, winT - 1, o.sign[0]);
    // 連結の すき間（ほろ）と 次の 車両の はし
    if (o.next) {
      p.rect(carEnd, winT - 2, 3, bodyB - winT, '#2a2a34');
      for (let y = winT - 1; y < bodyB - 2; y += 2) p.hline(carEnd, carEnd + 2, y, '#4a4a56');
      p.rect(carEnd + 1, bodyB - 1, 3, 2, '#5a5a66'); // 連結器
      box(p, carEnd + 3, roofT, SW - carEnd - 3, bodyB - roofT, body, { r: 0 });
      p.hline(carEnd + 3, SW - 1, roofT - 1, o.roof);
      p.rect(carEnd + 5, winT, SW - carEnd - 5, winB - winT, glass);
      p.hline(carEnd + 3, SW - 1, by, o.band); p.hline(carEnd + 3, SW - 1, by + 1, o.band);
      if (o.band2) p.hline(carEnd + 3, SW - 1, by + 2, o.band2);
      p.rect(carEnd + 3, bodyB, SW - carEnd - 3, 3, '#2a2a34');
    }
  };
  // まえ・うしろ（車輪は 見えない。スカートと 線路）
  const face = (p, f, layer, back) => {
    const cx = FW / 2, x0 = 5, x1 = FW - 6;
    if (layer === 'back') {
      p.rect(x0 + 2, winT - 1, x1 - x0 - 3, winB - winT + 1, inner);
      return;
    }
    // 線路（2本。まくらぎが 流れる）
    for (let k = 0; k < 2; k++) p.hline(x0 - 2, x1 + 2, G - 1 - k * 2 + (f % 2), '#6a4a32');
    for (const s of [-1, 1]) p.vline(Math.round(cx + s * 9), G - 4, G, '#8a8e9a');
    // 車体の 顔
    if (o.nose === 'slant') {
      poly(p, [[x0 + 3, roofT], [x1 - 2, roofT], [x1 + 1, roofT + 4], [x1 + 1, bodyB], [x0, bodyB], [x0, roofT + 4]], body);
    } else box(p, x0, roofT, x1 - x0 + 1, bodyB - roofT, body, { r: 1 });
    p.hline(x0 + 3, x1 - 2, roofT - 1, o.roof);
    // 大きな 前まど（人の 顔が 見える。ふちだけ かく）
    for (let x = x0 + 1; x <= x1; x++) { p.set(x, winT - 1, bodyD); p.set(x, winB, bodyD); }
    p.vline(x0 + 1, winT - 1, winB, bodyD); p.vline(x1, winT - 1, winB, bodyD);
    clear(p, x0 + 2, winT, x1 - x0 - 2, winB - winT);
    if (back) {
      // うしろ: まんなかに 貫通の とびら
      p.rect(cx - 4, winB, 8, bodyB - winB - 1, shade(body, -0.12));
      p.vline(cx - 4, winT - 2, bodyB - 2, bodyD); p.vline(cx + 3, winT - 2, bodyB - 2, bodyD);
      p.hline(cx - 4, cx + 3, winT - 2, bodyD);
    } else {
      // ワイパー（コマで 動く）
      seg(p, x0 + 4, winB - 1, x0 + 4 + [7, 5, 7][f], winB - 1 - [3, 6, 3][f], '#3a3a46');
    }
    p.hline(x0 + 2, x1 - 1, winT, rgba('#c8e0ff', 0.55));
    // 行き先の 表示
    p.rect(cx - 6, roofT + 1, 12, 3, o.sign[1]);
    p.hline(cx - 4, cx + 3, roofT + 2, o.sign[0]);
    // おび
    const by = winB + 2;
    p.hline(x0, x1, by, o.band); p.hline(x0, x1, by + 1, o.band);
    if (o.band2) p.hline(x0, x1, by + 2, o.band2);
    // ライト（まえ: 白く 光る・うしろ: 赤い テールライト）
    for (const s of [-1, 1]) {
      const lx = cx + s * 10;
      if (back) p.rect(Math.round(lx - 1), by + 4, 3, 2, '#e04040');
      else {
        p.ellipse(lx, by + 5, 2, 1.6, o.headlight);
        p.rect(Math.round(lx + s * 3 - 0.5), by + 4, 1, 2, '#e04040');
      }
    }
    p.rect(cx - 3, by + 4, 6, 2, '#f4f4e8'); // 車両番号
    // スカート と 連結器
    poly(p, [[x0, bodyB], [x1 + 1, bodyB], [x1 - 2, G - 3], [x0 + 3, G - 3]], o.skirt);
    for (let x = x0 + 3; x < x1 - 2; x += 3) p.vline(x, bodyB + 1, G - 4, shade(o.skirt, 0.2));
    p.rect(cx - 2, bodyB + 1, 4, 3, '#8a8e9a');
    pantograph(p, cx, roofT - 1, f);
  };
  const riderSide = o.seat === 'cab' ? noseX + 5 : 50;
  return {
    frames: 3,
    size: (view) => (view === 'side' ? [SW, H] : [FW, H]),
    rider: (view, f) => {
      // 頭が まどの 中・こしは 車体の 中（まどの 下で きる）
      const y = winT - 5;
      const crop = winB - y;
      if (view === 'side') return { x: riderSide - 16, y, crop, frame: 0 };
      return { x: FW / 2 - 16, y, crop, frame: 0 };
    },
    paint(p, view, f, layer) {
      if (view === 'side') side(p, f, layer);
      else face(p, f, layer, view === 'back');
    },
    fx(p, view, f) {
      // パンタグラフの 火花・走る 風
      const sx = view === 'side' ? 62 : FW / 2, sy = roofT - 11;
      if (f === 1) { p.set(sx - 2, sy, rgba('#a8e8ff', 0.95)); p.set(sx + 2, sy - 1, rgba('#ffffff', 0.9)); p.set(sx, sy - 1, rgba('#a8e8ff', 0.8)); }
      if (view !== 'side') return;
      for (let i = 0; i < 3; i++) p.hline(SW - 10 + ((f * 4 + i * 5) % 8) - 20, SW - 22 + ((f * 4 + i * 5) % 8), 6 + i * 3, rgba('#ffffff', 0.35));
      if (o.crowd) for (let i = 0; i < 2; i++) p.ellipse(30 + i * 30 + f * 2, winT - 4 - ((f + i) % 3), 1, 1.4, rgba('#8ad0ff', 0.85));
    },
    shadowScale: 2.6,
  };
}

// ───────────── 小さな どうぐ ─────────────
function art({ sw, fw, h = 52, frames = 3, rider, paint, fx = null, fxUnder = false, shadow = 1.4 }) {
  return { frames, size: (view) => (view === 'side' ? [sw, h] : [fw, h]), rider, paint, fx, fxUnder, shadowScale: shadow };
}
const seatAt = (cx, hipY, crop = 34, frame = 0) => ({ x: Math.round(cx - 16), y: Math.round(hipY - 31), crop, frame });
const standAt = (cx, feetY, frame = 1, crop = null) => ({ x: Math.round(cx - 16), y: Math.round(feetY - 40), crop, frame });
// 5つの かどの 星
function starPts(x, y, r, rot = 0, inner = 0.45) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + rot + (i * Math.PI) / 5, rr = i % 2 ? r * inner : r;
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
  }
  return pts;
}
// だえんの 中を すきとおらせる（車輪の 中など）
function clearEllipse(p, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
    if (dx * dx + dy * dy <= 1 && x >= 0 && y >= 0 && x < p.w && y < p.h) p.px[y * p.w + x] = null;
  }
}
// ハート（cx, cy … まんなか。s … 大きさ）
function heart(p, cx, cy, s, c) {
  p.ellipse(cx - s * 0.5, cy - s * 0.2, s * 0.6, s * 0.55, c);
  p.ellipse(cx + s * 0.5, cy - s * 0.2, s * 0.6, s * 0.55, c);
  for (let j = 0; j <= s; j++) p.hline(Math.round(cx - s * 1.05 + j), Math.round(cx + s * 1.05 - j), Math.round(cy + j * 0.9), c);
}
// ほかの 絵を ずらして かく（よこ dx・たて dy）
function shiftPaint(base, p, view, f, layer, dx, dy) {
  const [w, h] = base.size(view);
  const q = { w, h, px: new Array(w * h).fill(null), set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h || !c) return; this.px[y * w + x] = c; } };
  // Painter と おなじ 道具（rect・hline・vline・ellipse・get）
  q.rect = (x, y, ww, hh, c) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) q.set(x + i, y + j, c); };
  q.hline = (x1, x2, y, c) => { for (let x = x1; x <= x2; x++) q.set(x, y, c); };
  q.vline = (x, y1, y2, c) => { for (let y = y1; y <= y2; y++) q.set(x, y, c); };
  q.get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : q.px[y * w + x]);
  q.ellipse = (cx, cy, rx, ry, c) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const ddx = (x + 0.5 - cx) / rx, ddy = (y + 0.5 - cy) / ry;
      if (ddx * ddx + ddy * ddy <= 1) q.set(x, y, c);
    }
  };
  base.paint(q, view, f, layer, {});
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = q.px[j * w + i]; if (v) p.set(i + dx, j + dy, v); }
}

// ───────────── 景品の 乗り物（第50回 D3。前は 自転車・馬・じゅうたん・車・雲の 色がえ → 1つずつ 形から かえた） ─────────────
export function addR131PrizeArt(ART, kit, put) {
  put('gold_bicycle', pennyFarthingArt(kit));
  put('galaxy_bicycle', galaxyBikeArt(kit));
  put('star_bicycle', starBikeArt(kit));
  put('gold_mane_horse', paradeHorseArt(kit));
  put('lucky_pegasus', luckyPegasusArt(kit));
  put('galaxy_pegasus', galaxyPegasusArt(kit));
  put('gold_carpet', scrollCarpetArt(kit));
  put('rainbow_carpet', rainbowCarpetArt(kit));
  put('medal_carpet', medalCarpetArt(kit));
  put('gold_open_car', roadsterArt(kit));
  put('comet_cloud', cometCloudArt(kit));
}

const GOLD = '#e8b830', GOLDD = '#a8761a', GOLDL = '#fff2a8';

// 金色の自転車 → 金の だるま自転車（大きな 前の 車輪・小さな うしろの 車輪・王冠の ハブ・リボン）
function pennyFarthingArt(kit) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  const R = 14.5, HX = 16, HY = 35; // 大きな 車輪
  const bigWheel = (p, f) => {
    p.ellipse(HX, HY, R, R, '#2a2630');
    p.ellipse(HX, HY, R - 1.6, R - 1.6, GOLDL);
    clearEllipse(p, HX, HY, R - 2.4, R - 2.4);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 8 + f * 0.13;
      seg(p, HX - Math.cos(a) * (R - 2), HY - Math.sin(a) * (R - 2), HX + Math.cos(a) * (R - 2), HY + Math.sin(a) * (R - 2), k % 2 ? GOLD : GOLDD);
    }
    // 王冠の ハブ
    p.ellipse(HX, HY, 3, 3, GOLD);
    poly(p, [[HX - 2.5, HY + 1], [HX - 2.5, HY - 2], [HX - 1, HY - 0.5], [HX, HY - 2.5], [HX + 1, HY - 0.5], [HX + 2.5, HY - 2], [HX + 2.5, HY + 1]], GOLDL);
    p.set(HX, HY, '#e0343a');
  };
  const side = (p, f, layer) => {
    if (layer === 'back') {
      // おくの ペダル
      const a = f * Math.PI;
      seg(p, HX, HY, HX + Math.cos(a + Math.PI) * 4, HY + Math.sin(a + Math.PI) * 4, '#5a5a6a', 1.4);
      bigWheel(p, f);
      return;
    }
    // うしろの 小さな 車輪
    p.ellipse(39, 45, 5, 5, '#2a2630');
    p.ellipse(39, 45, 3.4, 3.4, GOLDL);
    p.ellipse(39, 45, 1.4, 1.4, GOLD);
    seg(p, 39 - 3 * Math.cos(f), 45 - 3 * Math.sin(f), 39 + 3 * Math.cos(f), 45 + 3 * Math.sin(f), GOLDD);
    // 背骨（大きな 車輪の 上から うしろの 車輪へ。カーブ）
    const pts = [[HX + 2, HY - R + 1], [26, 22], [32, 28], [36, 35], [39, 45]];
    for (let i = 0; i + 1 < pts.length; i++) seg(p, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], GOLD, 2.2);
    for (let i = 0; i + 1 < pts.length; i++) seg(p, pts[i][0], pts[i][1] - 0.6, pts[i + 1][0], pts[i + 1][1] - 0.6, GOLDL, 0.8);
    // 前フォーク と ハンドル
    seg(p, HX, HY, HX + 1, HY - R - 2, GOLDD, 2);
    seg(p, HX - 5, HY - R - 3, HX + 4, HY - R - 2, '#5a3a22', 1.6);
    p.rect(HX - 7, HY - R - 4, 3, 2, '#c83a3a');
    // くら（赤い 革・金の びょう）
    box(p, 18, HY - R - 3, 9, 3, '#c83a3a', { r: 1 });
    p.set(20, HY - R - 3, GOLDL); p.set(24, HY - R - 3, GOLDL);
    // てまえの ペダル
    const a = f * Math.PI;
    seg(p, HX, HY, HX + Math.cos(a) * 4, HY + Math.sin(a) * 4, '#5a5a6a', 1.4);
    p.rect(Math.round(HX + Math.cos(a) * 4 - 1), Math.round(HY + Math.sin(a) * 4), 3, 1, '#2a2630');
    // ラッパ（ハンドルの 前）
    poly(p, [[HX - 8, HY - R - 6], [HX - 4, HY - R - 4], [HX - 8, HY - R - 2]], GOLDL);
    p.ellipse(HX - 6, HY - R - 4, 1.2, 1.2, '#2a2630');
  };
  const front = (p, f, layer, back) => {
    const cx = 18;
    if (layer === 'back') {
      // 大きな 車輪（たての ほそい わ）
      p.ellipse(cx, HY, 2.6, R, '#2a2630');
      p.vline(cx, HY - R + 1, HY + R - 1, GOLDL);
      if (back) seg(p, cx - 9, HY - R - 2, cx + 9, HY - R - 2, '#5a3a22', 1.6);
      return;
    }
    // 車輪の 下半分（人の 前）
    for (let y = HY + 2; y <= HY + R; y++) { p.hline(cx - 2, cx + 2, y, '#2a2630'); }
    p.vline(cx, HY + 2, HY + R - 1, GOLDL);
    p.set(cx, HY + 4 + (f % 2) * 4, '#8a8e9a');
    for (const s of [-1, 1]) seg(p, cx + s * 3, HY, cx + s * 2, HY - R - 1, GOLDD, 1.4);
    p.ellipse(cx, HY, 3.4, 2.4, GOLD);
    p.set(cx, HY, '#e0343a');
    for (const s of [-1, 1]) { const y = HY + (f ? s : -s) * 3; p.rect(cx + s * 5 - 1, y, 3, 1, '#2a2630'); }
    if (back) {
      p.ellipse(cx, 45, 1.8, 5, '#2a2630');
      p.vline(cx, 41, 49, GOLDL);
      box(p, cx - 4, HY - R - 3, 8, 3, '#c83a3a');
      return;
    }
    seg(p, cx - 9, HY - R - 2, cx + 9, HY - R - 2, '#5a3a22', 1.6);
    p.rect(cx - 11, HY - R - 3, 3, 2, '#c83a3a'); p.rect(cx + 9, HY - R - 3, 3, 2, '#c83a3a');
  };
  return art({
    sw: 48, fw: 36,
    rider: (view, f) => (view === 'side' ? standAt(22, 36 - 1, f % 2) : standAt(18, 35, f % 2)),
    paint(p, view, f, layer) {
      if (view === 'side') side(p, f, layer);
      else front(p, f, layer, view === 'back');
    },
    fx(p, view, f) {
      // ハンドルの リボン（風に なびく）と きらきら
      const hx = view === 'side' ? HX - 6 : 7, hy = HY - R - 3;
      const cols = ['#e0343a', '#3a8ad8', '#f4f4f8'];
      for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) {
        const x = view === 'side' ? hx + 2 + i * 1.6 : hx - i * 0.6 + (k - 1);
        const y = hy + 1 + k + Math.sin(i * 0.9 + f * 2.1) * 1.2 + (view === 'side' ? 0 : i * 1.2);
        p.set(x, y, rgba(cols[k], 0.9));
        if (view !== 'side') p.set(36 - x, y, rgba(cols[k], 0.9));
      }
      for (let i = 0; i < 3; i++) twinkle(p, 6 + i * 14 + ((f + i) % 3) * 2, 12 + ((i * 7 + f * 5) % 26), rgba(GOLDL, 0.85));
    },
    shadow: 1.3,
  });
}

// 銀河の自転車（地面から うく・星の 車輪・星くずの しっぽ・月の ライト）
function galaxyBikeArt(kit) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  const NAV = '#2a2a7a', NAVL = '#5a5ac8', STAR = '#bfe8ff', PINK = '#ff9ad8';
  const L = 5; // うく 高さ
  const ringWheel = (p, x, y, r, f) => {
    p.ellipse(x, y, r, r, '#1a1a4a');
    p.ellipse(x, y, r - 1.2, r - 1.2, STAR);
    p.ellipse(x, y, r - 2.2, r - 2.2, '#3a3a9a');
    poly(p, starPts(x, y, r - 2.6, f * 0.42), '#fff6c0');
    p.ellipse(x, y, 1, 1, PINK);
  };
  const side = (p, f, layer) => {
    const G = 50 - L - (f === 1 ? 1 : 0);
    if (layer === 'back') { const a = f * 2.1; seg(p, 26, G - 8, 26 + Math.cos(a + Math.PI) * 3, G - 8 + Math.sin(a + Math.PI) * 3, '#4a4a8a', 1.4); return; }
    ringWheel(p, 10, G - 7, 7.5, f);
    ringWheel(p, 41, G - 7, 7.5, f);
    // 低くて 長い フレーム（星の てんてん）
    seg(p, 41, G - 7, 30, 30, NAV, 2.2);
    seg(p, 30, 30, 26, G - 8, NAV, 2.2);
    seg(p, 26, G - 8, 41, G - 7, NAV, 1.6);
    seg(p, 30, 30, 15, 27, NAV, 2.4);
    seg(p, 26, G - 8, 15, 29, NAV, 2.2);
    seg(p, 15, 27, 10, G - 7, NAVL, 2);
    for (const [x, y] of [[20, 28], [24, 29], [33, 37], [19, 34]]) p.set(x, y, STAR);
    // 三日月の どろよけ
    for (let i = 0; i < 9; i++) { const a = Math.PI * 1.1 + (i / 8) * Math.PI * 0.8; p.set(41 + Math.cos(a) * 9, G - 7 + Math.sin(a) * 9, '#fff2a8'); }
    seg(p, 15, 27, 15, 21, '#8a8ec8', 1.6);
    seg(p, 12, 21, 19, 20, '#8a8ec8', 1.6);
    box(p, 27, 27, 8, 3, '#1a1a3a');
    // 月の ライト
    p.ellipse(9, 24, 3, 3, '#fff6c0');
    p.ellipse(10.5, 23, 2.4, 2.4, NAV);
    const a = f * 2.1;
    p.ellipse(26, G - 8, 2.2, 2.2, '#8a8ec8');
    seg(p, 26, G - 8, 26 + Math.cos(a) * 3, G - 8 + Math.sin(a) * 3, '#5a5a8a', 1.4);
  };
  const front = (p, f, layer, back) => {
    const cx = 18, G = 50 - L - (f === 1 ? 1 : 0);
    if (layer === 'back') { if (back) seg(p, cx - 9, 22, cx + 9, 22, '#8a8ec8', 1.6); return; }
    p.ellipse(cx, G - 7, 2.4, 7.5, '#1a1a4a');
    p.vline(cx, G - 13, G - 1, STAR);
    poly(p, starPts(cx, G - 7, 2.6, f * 0.42), '#fff6c0');
    for (const s of [-1, 1]) seg(p, cx + s * 2.5, G - 7, cx + s * 2, 25, NAV, 1.4);
    if (back) { box(p, cx - 3, 28, 6, 3, '#1a1a3a'); p.rect(cx - 1, 31, 3, 2, PINK); return; }
    seg(p, cx - 9, 22, cx + 9, 22, '#8a8ec8', 1.6);
    p.ellipse(cx, 26, 2.6, 2.6, '#fff6c0');
    p.ellipse(cx + 1, 25.5, 2, 2, NAV);
    for (const s of [-1, 1]) p.rect(cx + s * 4 - 1, G - 7 + (f % 2 ? s : -s) * 2, 3, 1, '#1a1a3a');
  };
  return art({
    sw: 56, fw: 36,
    rider: (view, f) => {
      const G = 50 - L - (f === 1 ? 1 : 0);
      return view === 'side' ? standAt(30, G - 10, f % 2) : standAt(18, G - 9, f % 2);
    },
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else front(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      // 星くずの しっぽ（うしろへ）と 足もとの 光
      if (view === 'side') {
        for (let i = 0; i < 7; i++) {
          const x = 46 + i * 1.5 + ((f * 2) % 3), y = 40 - i * 1.2 + Math.sin(i + f) * 1.5;
          p.set(x, y, rgba(i % 2 ? PINK : STAR, 0.9 - i * 0.1));
        }
        twinkle(p, 50 + f * 2, 30 - f, rgba('#fff6c0', 0.8));
      } else {
        for (let i = 0; i < 4; i++) twinkle(p, 8 + i * 7 + (f % 2) * 2, 12 + ((i * 5 + f * 3) % 12), rgba(i % 2 ? PINK : STAR, 0.75));
      }
      for (let i = 0; i < 5; i++) p.set((view === 'side' ? 6 : 6) + i * (view === 'side' ? 10 : 6) + f, 49, rgba(STAR, 0.6));
    },
    shadow: 1.2,
  });
}

// 星のかけらの自転車（小さな 太い 車輪の ミニベロ・星の かご・星の はた・きらきらの かけら）
function starBikeArt(kit) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  const SKY = '#6ac8f0', SKYD = '#3a8ab8', CRY = '#e8fbff', STARC = '#ffe070';
  const smallWheel = (p, x, y, f) => {
    p.ellipse(x, y, 5.5, 5.5, '#2a3a5a');
    p.ellipse(x, y, 3.8, 3.8, '#f4fbff');
    poly(p, starPts(x, y, 3.4, f * 0.6), STARC);
  };
  const side = (p, f, layer) => {
    const G = 50;
    if (layer === 'back') {
      // 星の はた（うしろの ぼう）
      seg(p, 40, 33, 42, 10, '#8a8e9a', 1);
      return;
    }
    smallWheel(p, 11, G - 5.5, f);
    smallWheel(p, 38, G - 5.5, f);
    // フレーム（太い 1本・水色）と 水しょうの かけら
    seg(p, 38, G - 6, 27, 31, SKY, 2.4);
    seg(p, 27, 31, 24, G - 7, SKY, 2.4);
    seg(p, 24, G - 7, 15, 29, SKY, 3);
    seg(p, 15, 29, 11, G - 6, SKYD, 2.2);
    for (const [x, y] of [[19, 36], [30, 38]]) poly(p, [[x, y - 2], [x + 1.6, y], [x, y + 2], [x - 1.6, y]], CRY);
    seg(p, 15, 29, 16, 22, '#8a8e9a', 1.6);
    seg(p, 13, 22, 19, 22, '#8a8e9a', 1.6);
    box(p, 24, 28, 8, 3, '#3a5a8a');
    // 大きな 星の かご（中に 星の かけら）
    poly(p, starPts(7, 24, 7, 0, 0.55), STARC);
    poly(p, starPts(7, 24, 5, 0, 0.55), '#fff6c0');
    p.set(6, 23, '#c89a2a'); p.set(8, 25, '#c89a2a');
    twinkle(p, 6, 17 - (f === 1 ? 1 : 0), CRY);
    // ベル
    p.rect(17, 20, 2, 2, STARC);
    const a = f * 2.1;
    p.ellipse(24, G - 7, 2, 2, '#8a8e9a');
    seg(p, 24, G - 7, 24 + Math.cos(a) * 3, G - 7 + Math.sin(a) * 3, '#5a5a6a', 1.4);
  };
  const front = (p, f, layer, back) => {
    const cx = 18, G = 50;
    if (layer === 'back') {
      if (!back) seg(p, cx + 6, 31, cx + 8, 8, '#8a8e9a', 1);
      if (back) seg(p, cx - 9, 22, cx + 9, 22, '#8a8e9a', 1.6);
      return;
    }
    p.ellipse(cx, G - 5.5, 2.6, 5.5, '#2a3a5a');
    p.vline(cx, G - 10, G - 1, STARC);
    if (back) {
      seg(p, cx, G - 6, cx, 30, SKYD, 2);
      box(p, cx - 3, 28, 6, 3, '#3a5a8a');
      seg(p, cx + 6, 31, cx + 8, 8, '#8a8e9a', 1);
      return;
    }
    for (const s of [-1, 1]) seg(p, cx + s * 2, G - 6, cx + s * 2, 26, SKYD, 1.4);
    seg(p, cx - 9, 22, cx + 9, 22, '#8a8e9a', 1.6);
    poly(p, starPts(cx, 28, 6, 0, 0.55), STARC);
    poly(p, starPts(cx, 28, 4, 0, 0.55), '#fff6c0');
    for (const s of [-1, 1]) p.rect(cx + s * 4 - 1, G - 6 + (f % 2 ? s : -s) * 2, 3, 1, '#2a2630');
  };
  return art({
    sw: 52, fw: 36,
    rider: (view, f) => (view === 'side' ? standAt(28, 41, f % 2) : standAt(18, 42, f % 2)),
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else front(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      // 星の はた（ゆれる）と こぼれる かけら
      const fx0 = view === 'side' ? 42 : 26, fy = view === 'side' ? 10 : 8;
      const wv = [0, 1, -1][f];
      poly(p, starPts(fx0 + 3, fy + 2 + wv, 3.2, wv * 0.3), rgba(STARC, 0.95));
      for (let i = 0; i < 3; i++) p.set(fx0 + 7 + i, fy + 2 + wv + Math.sin(i + f) , rgba('#ff9ad8', 0.85));
      for (let i = 0; i < 3; i++) twinkle(p, (view === 'side' ? 44 : 8) + i * 4 - f * 2, 40 + ((i * 3 + f * 2) % 7), rgba(CRY, 0.85));
    },
    shadow: 1.2,
  });
}

// 馬の 型（horseArt）に かざりを 足す。o.wide … まえ・うしろの はば（つばさの ぶん 広げる）
//   deco(p, view, f, layer, g) … g = { by（からだの まんなかの 高さ）, ox（よこの ずれ）, cx（まえ・うしろの まんなか） }
function decoHorse(kit, base, o) {
  const { wide = 0, sideWide = 0, lift = 0, deco, fx, shadow } = o;
  const bw = base.size('side')[0], fw = base.size('front')[0];
  const dxF = wide / 2, dxS = sideWide;
  return {
    frames: 3,
    size: (view) => (view === 'side' ? [bw + sideWide, 52] : [fw + wide, 52]),
    rider: (view, f) => {
      const r = base.rider(view, f);
      return { ...r, x: r.x + (view === 'side' ? 0 : dxF) };
    },
    paint(p, view, f, layer) {
      const by = 31 - lift + (view !== 'side' && f === 1 ? -1 : 0) + (view === 'side' && f === 1 ? 0 : 0);
      const g = { by, ox: 0, cx: (fw + wide) / 2, f };
      if (layer === 'back') deco(p, view, f, 'under', g);
      shiftPaint(base, p, view, f, layer, view === 'side' ? 0 : dxF, 0);
      deco(p, view, f, layer, g);
    },
    fx: (p, view, f) => fx?.(p, view, f, { by: 31 - lift, cx: (fw + wide) / 2, w: view === 'side' ? bw + dxS : fw + wide }),
    shadowScale: shadow || 1.7,
  };
}

// 金のたてがみの馬 → パレードの 白馬（金の ふさの ついた 赤い かざり布・頭の 羽かざり・地面まで とどく 金の しっぽ）
function paradeHorseArt(kit) {
  const { horseArt, seg, poly, box, rgba, shade, twinkle } = kit;
  const base = horseArt({ coat: '#fbf8f2', mane: GOLD, saddle: '#7a2a8a', trim: GOLD, hoof: GOLDD, muzzle: '#f8e4d8' });
  const CLOTH = '#b8283a', CLOTHD = '#8a1a2a';
  const plume = (p, x, y, f) => {
    const sway = [0, 1, -1][f];
    for (const [k, c] of [[0, '#f4f4f8'], [1, GOLD], [2, '#e0343a']]) seg(p, x, y, x + 3 + k * 2 + sway, y - 7 + k, c, 1.6);
    p.ellipse(x, y, 1.4, 1.4, GOLDL);
  };
  return decoHorse(kit, base, {
    deco(p, view, f, layer, g) {
      const { by } = g;
      if (view === 'side') {
        if (layer === 'under') {
          // 長い 金の しっぽ（地面の 近くまで）
          for (let k = 0; k < 4; k++) {
            const wv = [0, 1.5, -1][f];
            seg(p, 51, by - 2 + k, 57 + wv, by + 8 + k, GOLD, 1.6);
            seg(p, 57 + wv, by + 8 + k, 55 + wv * 1.5, by + 17, k % 2 ? GOLD : GOLDL, 1.4);
          }
          return;
        }
        if (layer !== 'front') return;
        // かざり布（首の つけねから おしりまで。下は 波の 形・金の ふさ）
        const top = by - 6, bot = by + 9;
        poly(p, [[18, top + 2], [50, top], [52, bot - 2], [18, bot]], CLOTH);
        for (let x = 19; x <= 51; x += 4) p.ellipse(x + 1.5, bot - 0.5 - (x > 44 ? 1 : 0), 2, 1.6, CLOTH);
        for (let x = 19; x <= 51; x += 2) p.set(x, bot + 1 - (x > 44 ? 1 : 0) + ((x + f) % 4 === 0 ? 1 : 0), GOLD);
        p.hline(18, 51, top + 3, GOLD);
        for (let x = 22; x < 50; x += 6) poly(p, [[x, by + 3], [x + 2, by + 1], [x + 4, by + 3], [x + 2, by + 5]], GOLD);
        // くら（布の 上に もう いちど）
        box(p, 28, by - 8, 12, 4, '#7a2a8a', { r: 1 });
        p.hline(28, 39, by - 8, GOLD);
        // 頭の 羽かざり・金の 顔かざり
        plume(p, 12, by - 20, f);
        p.hline(7, 12, by - 15, GOLD);
        // くびの 長い 金の たてがみ（風に なびく）
        for (let i = 0; i < 8; i++) {
          const t = i / 7;
          p.ellipse(17 + t * 9 + [0, 1, 0][f], by - 18 + t * 12, 2.2, 1.6, i % 2 ? GOLD : GOLDL);
        }
        return;
      }
      if (layer !== 'front') return;
      const cx = g.cx;
      const top = by - 3 + (f === 1 ? -1 : 0), bot = by + 9 + (f === 1 ? -1 : 0);
      for (const s of [-1, 1]) {
        const x0 = s < 0 ? cx - 13 : cx + 9;
        p.rect(x0, top, 4, bot - top, CLOTH);
        p.vline(s < 0 ? x0 + 3 : x0, top, bot, CLOTHD);
        for (let x = x0; x < x0 + 4; x++) p.set(x, bot + ((x + f) % 2), GOLD);
        p.hline(x0, x0 + 3, top, GOLD);
      }
      if (view === 'front') {
        plume(p, cx, by - 12 + (f === 1 ? -1 : 0), f);
        p.hline(cx - 3, cx + 3, by - 7 + (f === 1 ? -1 : 0), GOLD);
      } else {
        // しっぽ（長い 金）
        for (let k = -1; k <= 1; k++) seg(p, cx + k, by + 4, cx + k * 2 + [0, 1, -1][f], by + 17, k ? GOLD : GOLDL, 1.6);
      }
    },
    fx(p, view, f, { w }) {
      for (let i = 0; i < 3; i++) twinkle(p, 8 + i * (w / 3) + ((f + i) % 3) * 2, 10 + ((i * 9 + f * 4) % 16), rgba(GOLDL, 0.8));
    },
  });
}

// 幸運の天馬 → ハートの つばさ・四つ葉の クローバー・くるくるの ピンクの たてがみ・ハートが まう
function luckyPegasusArt(kit) {
  const { horseArt, seg, poly, box, rgba, shade, twinkle } = kit;
  const base = horseArt({ coat: '#fff8fb', mane: '#ff8ac8', saddle: '#ffb8d8', trim: '#ffffff', fly: true, muzzle: '#ffe0ec', hoof: '#e8a0c0' });
  const WING = '#ffd0e8', WINGD = '#ff9ac8';
  const wingHeart = (p, x, y, f, s, flip) => {
    const up = [0, -3, 2][f];
    heart(p, x, y + up, s, WING);
    heart(p, x, y + up + 0.5, s * 0.55, WINGD);
    if (flip !== undefined) p.set(x, y + up - s * 0.3, '#ffffff');
  };
  const clover = (p, x, y) => {
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.ellipse(x + dx, y + dy, 1.2, 1.2, '#5ac85a');
    p.set(x, y, '#2a8a3a');
  };
  return decoHorse(kit, base, {
    wide: 16, lift: 6,
    deco(p, view, f, layer, g) {
      const { by, cx } = g;
      if (view === 'side') {
        if (layer === 'under') { wingHeart(p, 40, by - 12, f, 6); return; }
        if (layer !== 'front') return;
        // くるくるの たてがみ
        for (let i = 0; i < 5; i++) {
          const t = i / 4;
          p.ellipse(15 + t * 9, by - 19 + t * 11, 2.4, 2.4, i % 2 ? '#ff8ac8' : '#ffb0dc');
          p.set(15 + t * 9, by - 19 + t * 11, '#ffffff');
        }
        clover(p, 9, by - 21);
        // 大きな キラキラの 目
        p.rect(10, by - 18, 2, 3, '#3a1a3a');
        p.set(10, by - 18, '#ffffff');
        p.set(7, by - 13, '#ff9ab8');
        // くらの クローバー
        clover(p, 34, by - 6);
        wingHeart(p, 33, by - 9, f, 7, 1);
        return;
      }
      if (layer === 'under') { for (const s of [-1, 1]) wingHeart(p, cx + s * 15, by - 8, f, 6); return; }
      if (layer !== 'front') return;
      if (view === 'front') {
        clover(p, cx, by - 7 + (f === 1 ? -1 : 0));
        for (const s of [-1, 1]) p.ellipse(cx + s * 3.5, by - 3 + (f === 1 ? -1 : 0), 1.2, 1.4, '#ff9ab8');
      } else {
        for (let k = -1; k <= 1; k++) p.ellipse(cx + k * 2, by + 8 + Math.abs(k) * 2 + (f === 1 ? -1 : 0), 2, 2, k ? '#ff8ac8' : '#ffb0dc');
      }
    },
    fx(p, view, f, { w, by }) {
      // ふわふわ まう ハート
      for (let i = 0; i < 4; i++) {
        const x = 6 + i * (w / 4) + ((f + i) % 3) * 2, y = 8 + ((i * 7 + f * 5) % 22);
        heart(p, x, y, 1.6, rgba(i % 2 ? '#ff8ac8' : '#ffd0e8', 0.85));
      }
      for (let i = 0; i < 4; i++) twinkle(p, (w * (i + 1)) / 5, 46 + ((i * 3 + f * 2) % 4), rgba('#fff0f8', 0.8));
    },
  });
}

// 銀河の天馬 → 星座の すきとおった 大きな つばさ・星の もようの からだ・星雲の たてがみ・おでこの 星
function galaxyPegasusArt(kit) {
  const { horseArt, seg, poly, box, rgba, shade, twinkle } = kit;
  const COAT = '#2a3480';
  const base = horseArt({ coat: COAT, mane: '#a8d8ff', saddle: GOLD, trim: '#ffffff', fly: true, hoof: '#1a1e4a', muzzle: '#4a54a0' });
  const NEB = ['#c88aff', '#ff9ad8', '#8ad0ff'];
  const speckle = (p, x0, y0, x1, y1, f) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const v = p.get(x, y);
      if ((v === COAT || v === shade(COAT, -0.22) || v === shade(COAT, 0.2)) && ((x * 7 + y * 13 + f) % 17 === 0)) p.set(x, y, (x + y) % 3 ? '#ffffff' : '#fff6a8');
    }
  };
  return decoHorse(kit, base, {
    wide: 28, lift: 6,
    deco(p, view, f, layer, g) {
      const { by, cx } = g;
      if (layer !== 'front') return;
      if (view === 'side') {
        speckle(p, 0, 0, 64, 52, f);
        // 星雲の たてがみ
        for (let i = 0; i < 9; i++) {
          const t = i / 8;
          p.ellipse(14.5 + t * 10 + [0, 1, 0][f], by - 19 + t * 13, 2.4, 1.8, NEB[i % 3]);
        }
        // おでこの 星
        poly(p, starPts(10, by - 21, 2.6, f * 0.3), '#fff6a8');
        return;
      }
      speckle(p, 0, 0, 64, 52, f);
      if (view === 'front') poly(p, starPts(cx, by - 6 + (f === 1 ? -1 : 0), 2.4, f * 0.3), '#fff6a8');
      else for (let i = 0; i < 4; i++) p.ellipse(cx + Math.sin(i + f) * 1.4, by + 6 + i * 2.4, 2 - i * 0.3, 1.4, NEB[i % 3]);
    },
    fx(p, view, f, { w, by, cx }) {
      // 星座の つばさ（すきとおる 青・星を 線で つなぐ）
      const flap = [0, -4, 3][f];
      const wing = (x0, y0, dir, span) => {
        const pts = [[x0, y0], [x0 + dir * span * 0.45, y0 - 12 + flap], [x0 + dir * span, y0 - 16 + flap * 1.4], [x0 + dir * span * 0.8, y0 - 6 + flap], [x0 + dir * span * 0.55, y0 + 1]];
        for (let k = 0; k < 4; k++) {
          const a = pts[0], b = pts[k + 1];
          seg(p, a[0], a[1], b[0], b[1], rgba('#e0f0ff', 0.7));
        }
        // うすい まく
        const fill = rgba('#d8d0ff', 0.42);
        for (let k = 1; k < 4; k++) {
          const A = pts[0], B = pts[k], C = pts[k + 1];
          poly(p, [A, B, C], fill);
        }
        for (const [x, y] of pts.slice(1)) twinkle(p, x, y, rgba('#ffffff', 0.9));
        for (let k = 1; k < 4; k++) seg(p, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], rgba('#ffffff', 0.55));
      };
      if (view === 'side') wing(34, by - 8, 1, 26);
      else for (const s of [-1, 1]) wing(cx + s * 6, by - 6, s, 20);
      // 星の しっぽ と 足もとの 光
      for (let i = 0; i < 4; i++) twinkle(p, (w * (i + 1)) / 5 + ((f + i) % 2), 46 + ((i * 3 + f) % 4), rgba(NEB[i % 3], 0.85));
    },
  });
}

// 金色のじゅうたん → 前が くるっと まいた 魔法の じゅうたん（金の ふさ・赤い もよう・紫の クッション）
function scrollCarpetArt(kit) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  const MAIN = '#e8b830', EDGE = '#a8761a', PAT = '#c83a3a', TAS = '#c83a3a';
  const lift = 9;
  const gOf = (f) => 50 - lift + (f === 1 ? -1 : 0);
  const side = (p, f, layer) => {
    const g = gOf(f);
    if (layer === 'back') {
      // うしろの クッション
      box(p, 30, g - 5, 9, 5, '#7a3ab8', { r: 2 });
      p.set(34, g - 3, GOLDL);
      return;
    }
    for (let x = 12; x < 46; x++) {
      const y = g + Math.round(Math.sin((x + f * 5) / 5) * 0.9);
      p.vline(x, y - 1, y + 1, x > 43 ? EDGE : MAIN);
      if ((x + 1) % 4 === 0) p.set(x, y, PAT);
      p.set(x, y + 1, EDGE);
    }
    // 前の まき（うずまき）
    p.ellipse(10, g - 3, 4, 4, MAIN);
    p.ellipse(10, g - 3, 2.6, 2.6, EDGE);
    p.ellipse(10.5, g - 3.5, 1.4, 1.4, MAIN);
    p.set(10, g - 3, PAT);
    seg(p, 12, g + 1, 13, g - 1, MAIN, 1.6);
    // うしろの ふさ（ゆれる）
    for (const k of [0, 1]) {
      const x = 45 + k * 2, sw = [0, 1, -1][(f + k) % 3];
      p.vline(x, g + 1, g + 3, GOLDL);
      p.ellipse(x + sw * 0.5, g + 5, 1.2, 1.8, TAS);
    }
  };
  const face = (p, f, layer, back) => {
    const cx = 20, g = gOf(f);
    const pts = [[cx - 15, g + 1], [cx + 15, g + 1], [cx + 11, g - 7], [cx - 11, g - 7]];
    if (layer === 'back') {
      poly(p, pts, MAIN);
      for (let x = cx - 10; x <= cx + 10; x += 4) p.set(x, g - 4, PAT);
      if (!back) { box(p, cx - 6, g - 10, 12, 5, '#7a3ab8', { r: 2 }); }
      return;
    }
    if (!back) {
      // 前の まき（人の 前・よこに 長い つつ）
      box(p, cx - 16, g - 1, 32, 5, MAIN, { r: 2 });
      p.hline(cx - 15, cx + 14, g + 1, EDGE);
      for (let x = cx - 13; x <= cx + 13; x += 4) p.set(x, g, PAT);
      for (const s of [-1, 1]) { p.ellipse(cx + s * 16, g + 1.5, 2, 2.4, EDGE); p.set(cx + s * 16, g + 1, MAIN); }
    } else {
      poly(p, [[cx - 16, g + 1], [cx + 16, g + 1], [cx + 15, g + 3], [cx - 15, g + 3]], EDGE);
      for (let x = cx - 14; x <= cx + 14; x += 3) p.set(x, g + 2, PAT);
    }
    // 4すみの ふさ
    for (const s of [-1, 1]) {
      const sw = [0, 1, -1][f];
      p.vline(cx + s * 17, g + 3, g + 5, GOLDL);
      p.ellipse(cx + s * 17 + sw * 0.5, g + 7, 1.2, 1.8, TAS);
    }
  };
  return art({
    sw: 50, fw: 40, frames: 3,
    rider: (view, f) => seatAt(view === 'side' ? 26 : 20, gOf(f) - 1, 33),
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else face(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      const w = view === 'side' ? 50 : 40, g = gOf(f);
      for (let i = 0; i < 4; i++) twinkle(p, 6 + i * (w / 4) + ((f + i) % 3), g + 6 + (i % 2) * 2, rgba(GOLDL, 0.85));
    },
    shadow: 1.3,
  });
}

// にじ色のじゅうたん → 大きく 波うつ 長い じゅうたん（7色の しま）と、うしろに のびる にじの おび
const RAINBOW = ['#e8443a', '#f2903a', '#f2d84e', '#5ac85a', '#3aa8e8', '#3a5ad8', '#9a5ad8'];
function rainbowCarpetArt(kit) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  const lift = 10;
  const gOf = (f) => 50 - lift + (f === 1 ? -1 : 0);
  const side = (p, f, layer) => {
    const g = gOf(f);
    if (layer === 'back') return;
    for (let x = 6; x < 58; x++) {
      const y = g + Math.round(Math.sin((x + f * 6) / 6) * (x > 30 ? 2 : 1));
      const c = RAINBOW[Math.floor((x - 6) / 7.5) % 7];
      p.vline(x, y - 1, y, c);
      p.set(x, y + 1, shade(c, -0.3));
    }
    // 前の はしの 白い ふさ
    for (let k = 0; k < 3; k++) p.set(5 - k, g - 1 + k, '#ffffff');
  };
  const face = (p, f, layer, back) => {
    const cx = 20, g = gOf(f);
    if (layer === 'back') {
      for (let i = 0; i < 7; i++) {
        const x0 = cx - 14 + i * 4;
        poly(p, [[x0, g + 1], [x0 + 4, g + 1], [x0 + 3.4 - (i - 3) * 0.2, g - 7], [x0 + 0.6 - (i - 3) * 0.2, g - 7]], RAINBOW[i]);
      }
      return;
    }
    for (let i = 0; i < 7; i++) {
      const x0 = cx - 14 + i * 4;
      p.rect(x0, g + 1, 4, 2 + ((i + f) % 2), shade(RAINBOW[i], -0.2));
    }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.set(cx + s * (15 + k), g + 2 + k, '#ffffff');
  };
  return art({
    sw: 64, fw: 40, frames: 3,
    rider: (view, f) => seatAt(view === 'side' ? 22 : 20, gOf(f) - 1, 33),
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else face(p, f, layer, view === 'back'); },
    fxUnder: true,
    fx(p, view, f) {
      const g = gOf(f);
      if (view === 'side') {
        // うしろへ のびる にじの おび（上へ カーブ）
        for (let i = 0; i < 7; i++) for (let x = 40; x < 64; x++) {
          const t = (x - 40) / 24;
          const y = g - 3 - t * t * 16 + i * 0.9 + Math.sin(x / 4 + f) * 0.6;
          p.set(x, y, rgba(RAINBOW[i], 0.55 * (1 - t * 0.6)));
        }
      } else {
        // 人の うしろに 小さな にじの アーチ
        for (let i = 0; i < 7; i++) {
          const r = 19 - i;
          for (let a = 0; a <= 40; a++) {
            const ang = Math.PI + (a / 40) * Math.PI;
            p.set(20 + Math.cos(ang) * r, g - 6 + Math.sin(ang) * r * 0.9, rgba(RAINBOW[i], 0.45));
          }
        }
      }
      for (let i = 0; i < 3; i++) twinkle(p, 8 + i * 14 + f * 2, g + 7 + (i % 2) * 2, rgba('#ffffff', 0.8));
    },
    shadow: 1.4,
  });
}

// メダル王のじゅうたん → 大きな メダルの 形の まるい じゅうたん（むらさきの ビロード・金の ふち・王冠・2本の リボン・ぶらさがる メダル）
function medalCarpetArt(kit) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  const PUR = '#6a3ab8', PURD = '#3a1a6a', lift = 10;
  const gOf = (f) => 50 - lift + (f === 1 ? -1 : 0);
  const crown = (p, x, y) => {
    poly(p, [[x - 3, y + 1.5], [x - 3, y - 1.5], [x - 1.5, y], [x, y - 2.5], [x + 1.5, y], [x + 3, y - 1.5], [x + 3, y + 1.5]], GOLDL);
    p.set(x, y, '#e0343a');
  };
  const ribbons = (p, x, g, f, dir) => {
    for (const k of [-1, 1]) {
      const sw = [0, 1, -1][(f + (k > 0 ? 1 : 0)) % 3];
      for (let i = 0; i < 7; i++) {
        const xx = x + k * 2 + dir * i * 0.5 + sw * (i / 6), yy = g + 3 + i;
        p.hline(Math.round(xx - 1), Math.round(xx + 1), yy, i % 3 === 1 ? GOLD : PUR);
      }
      poly(p, [[x + k * 2 - 1.5 + sw, g + 10], [x + k * 2 + 1.5 + sw, g + 10], [x + k * 2 + sw, g + 8.5]], PURD);
    }
  };
  const disc = (p, cx, g, rx, ry, f, layer) => {
    if (layer === 'back') {
      p.ellipse(cx, g - 1, rx, ry, PUR);
      p.ellipse(cx, g - 1, rx - 2, ry - 1, shade(PUR, 0.12));
      return;
    }
    // ふち（金・ぎざぎざが 回る）
    for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
      const t = (x - cx) / rx;
      const y = g - 1 + Math.sqrt(Math.max(0, 1 - t * t)) * ry;
      p.vline(x, Math.round(y - 1), Math.round(y + 2), (x + f) % 3 === 0 ? GOLDD : GOLD);
      p.set(x, Math.round(y - 1), GOLDL);
    }
  };
  const side = (p, f, layer) => {
    const g = gOf(f);
    disc(p, 24, g, 18, 4, f, layer);
    if (layer === 'front') {
      crown(p, 8, g + 1);
      ribbons(p, 40, g, f, 1);
    }
  };
  const face = (p, f, layer, back) => {
    const cx = 20, g = gOf(f);
    disc(p, cx, g, 17, 5, f, layer);
    if (layer !== 'front') return;
    if (!back) {
      // ぶらさがる 金の メダル（ゆれる）
      const sw = [0, 1.5, -1.5][f];
      seg(p, cx, g + 4, cx + sw, g + 7, '#c83a3a', 1.2);
      p.ellipse(cx + sw, g + 9, 2.6, 2.6, GOLD);
      poly(p, starPts(cx + sw, g + 9, 1.8, 0), GOLDL);
      crown(p, cx - 9, g + 3);
      crown(p, cx + 9, g + 3);
    } else {
      ribbons(p, cx, g, f, 0);
    }
  };
  return art({
    sw: 48, fw: 40, frames: 3,
    rider: (view, f) => seatAt(view === 'side' ? 24 : 20, gOf(f) - 1, 33),
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else face(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      const w = view === 'side' ? 48 : 40, g = gOf(f);
      for (let i = 0; i < 4; i++) twinkle(p, 5 + i * (w / 4) + ((f + i) % 3), g + 9 + (i % 2) * 2, rgba('#ffe08a', 0.85));
    },
    shadow: 1.4,
  });
}

// 黄金のオープンカー → むかしの 長い ロードスター（長い ボンネット・大きな まるい ライト・ワイヤーの 車輪・ステップ・うしろの スペアタイヤ）
function roadsterArt(kit) {
  const { seg, poly, box, rgba, shade, twinkle, wheel } = kit;
  const B = GOLD, BD = GOLDD, BL = GOLDL, CH = '#e8ecf4', SEAT = '#a82a3a';
  const G = 50, R = 6.5;
  const wwheel = (p, x, f) => {
    p.ellipse(x, G - R, R, R, '#2a2630');
    p.ellipse(x, G - R, R - 1.4, R - 1.4, '#f4f4f0');
    p.ellipse(x, G - R, R - 2.4, R - 2.4, '#3a3640');
    for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 6 + f * 0.35; seg(p, x - Math.cos(a) * 3.6, G - R - Math.sin(a) * 3.6, x + Math.cos(a) * 3.6, G - R + Math.sin(a) * 3.6, CH); }
    p.ellipse(x, G - R, 1.4, 1.4, B);
  };
  const side = (p, f, layer) => {
    if (layer === 'back') {
      // うしろの せもたれ
      box(p, 44, 30, 7, 9, SEAT, { r: 2 });
      return;
    }
    // スペアタイヤ（うしろ）
    p.ellipse(61, 39, 2.4, 6, '#2a2630');
    p.ellipse(61, 39, 1.2, 4, B);
    // 車体（長い ボンネット・低い ドア・まるい おしり）
    poly(p, [[6, 33], [34, 32], [38, 35], [52, 35], [58, 37], [60, 42], [58, 45], [8, 45], [5, 41]], B);
    p.hline(7, 33, 33, BL);
    p.hline(38, 56, 36, BL);
    // ボンネットの すき間
    for (let x = 14; x < 32; x += 3) p.vline(x, 35, 39, BD);
    p.hline(34, 34, 33, BD); p.vline(34, 33, 44, BD);
    // どろよけ（車輪の 上の まるい カーブ）と ステップ
    for (const x of [12, 50]) {
      for (let a = 0; a <= 16; a++) { const ang = Math.PI + (a / 16) * Math.PI; p.set(x + Math.cos(ang) * (R + 2), G - R + 1 + Math.sin(ang) * (R + 2), BD); p.set(x + Math.cos(ang) * (R + 1.4), G - R + 1 + Math.sin(ang) * (R + 1.4), B); }
    }
    p.hline(18, 44, G - 4, '#3a3640');
    p.hline(18, 44, G - 5, CH);
    wwheel(p, 12, f);
    wwheel(p, 50, f);
    // 前の 立った グリル・大きな まるい ライト・かざり
    p.rect(3, 31, 3, 12, CH);
    for (let y = 32; y < 42; y += 2) p.set(4, y, '#8a8e9a');
    p.ellipse(6, 30, 2.6, 2.6, CH);
    p.ellipse(5.5, 30, 1.6, 1.6, '#fff6c0');
    seg(p, 7, 32, 9, 34, CH, 1);
    p.ellipse(4, 29, 1, 1.4, BL); // 前の かざり
    // まどわく（立った ガラス）
    seg(p, 36, 34, 35, 24, CH, 1);
    p.rect(36, 25, 3, 9, 'rgba(200,235,255,0.6)');
    // 赤い 革の いす（ドアの 上に 少し）
    p.hline(40, 52, 35, SEAT);
    // わきの 金の ライン
    p.hline(8, 57, 41, BL);
  };
  const face = (p, f, layer, back) => {
    const cx = 20;
    if (layer === 'back') {
      if (!back) box(p, cx - 9, 26, 18, 8, SEAT, { r: 2 });
      return;
    }
    // どろよけ と タイヤ
    for (const s of [-1, 1]) {
      const tx = cx + s * 13;
      p.rect(tx - 2, G - 8, 5, 8, '#2a2630');
      p.hline(tx - 1, tx + 1, G - 6 + (f % 2) * 3, '#5a5662');
      p.ellipse(tx + 0.5, G - 9, 4, 2.6, B);
    }
    box(p, cx - 12, 33, 24, 11, B, { r: 2 });
    p.hline(cx - 11, cx + 10, 33, BL);
    if (back) {
      // スペアタイヤ と テールライト
      p.ellipse(cx, 37, 6, 6, '#2a2630');
      p.ellipse(cx, 37, 4.4, 4.4, '#f4f4f0');
      p.ellipse(cx, 37, 3, 3, B);
      p.set(cx, 37, BL);
      for (const s of [-1, 1]) p.rect(cx + s * 10 - 1, 35, 2, 2, '#e04040');
      return;
    }
    // 立った グリル（まんなか・金の エンブレム）
    p.rect(cx - 4, 30, 8, 13, CH);
    for (let x = cx - 3; x <= cx + 2; x += 2) p.vline(x, 31, 41, '#8a8e9a');
    p.ellipse(cx, 30, 2, 1.6, BL);
    // 大きな まるい ライト
    for (const s of [-1, 1]) { p.ellipse(cx + s * 9, 31, 3, 3, CH); p.ellipse(cx + s * 9, 31, 2, 2, '#fff6c0'); }
    // まどわく
    seg(p, cx - 12, 32, cx - 12, 27, CH, 1);
    seg(p, cx + 12, 32, cx + 12, 27, CH, 1);
    p.hline(cx - 12, cx + 12, 27, CH);
    p.rect(cx - 11, 28, 23, 2, 'rgba(200,235,255,0.5)');
  };
  return art({
    sw: 64, fw: 40, frames: 3,
    rider: (view, f) => {
      const bob = f === 1 ? -1 : 0;
      return view === 'side' ? { x: 46 - 16, y: 9 + bob, crop: 27, frame: 0 } : { x: 20 - 16, y: 8 + bob, crop: 26, frame: 0 };
    },
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else face(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      const w = view === 'side' ? 64 : 40;
      for (let i = 0; i < 3; i++) twinkle(p, 6 + i * (w / 3) + ((f + i) % 2) * 3, 12 + ((i + f) % 3) * 6, rgba(GOLDL, 0.8));
      if (view === 'side' && f !== 1) for (let i = 0; i < 2; i++) p.ellipse(64 - 3 + i * 0, 44 - i * 2 - f, 1.6 + i, 1.2 + i * 0.6, rgba('#d8d4e0', 0.6));
    },
    shadow: 2,
  });
}

// ほうき星の雲 → ほうき星の 形の 雲（前は 大きな まるい 頭・うしろへ 長い しっぽ・中に 星）
function cometCloudArt(kit) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  const C = '#e8f6ff', CD = '#a8d0f0', CB = '#7ab0e8', lift = 8;
  const gOf = (f) => 50 - lift + (f === 1 ? -1 : 0);
  const puff = (p, x, y, r, c) => p.ellipse(x, y, r, r * 0.8, c);
  const side = (p, f, layer) => {
    const g = gOf(f);
    if (layer === 'back') {
      // しっぽ（うしろへ だんだん 細く・上へ 流れる）
      for (let x = 60; x >= 22; x -= 2) {
        const t = (x - 22) / 38;
        const y = g + 1 - t * 7 + Math.sin(x / 4 + f * 2) * t * 1.2;
        const r = (1 - t) * 5.5 + 1.2;
        puff(p, x, y, r, t > 0.66 ? CB : t > 0.33 ? CD : C);
        if (t < 0.7) p.ellipse(x, y - r * 0.35, r * 0.6, r * 0.3, C);
      }
      return;
    }
    // 頭（まるい 雲）
    puff(p, 18, g + 2, 9, CD);
    puff(p, 15, g + 1, 7.5, C);
    puff(p, 24, g + 2, 6, C);
    puff(p, 10, g + 3, 5, C);
    p.hline(10, 26, g + 7, CB);
    // 中の 星
    poly(p, starPts(14, g + 3, 3, f * 0.4), '#fff6a8');
    p.set(22, g + 4, '#ffffff');
  };
  const face = (p, f, layer, back) => {
    const cx = 20, g = gOf(f);
    if (layer === 'back') {
      if (!back) {
        // しっぽ（人の うしろへ 上に のびる）
        for (let k = -1; k <= 1; k++) for (let y = g - 4; y > g - 30; y--) {
          const t = (g - 4 - y) / 26;
          p.ellipse(cx + k * (4 + t * 6) + Math.sin(y / 3 + f) * 0.8, y, (1 - t) * 2 + 0.6, 0.8, [CD, C, CB][k + 1]);
        }
      }
      puff(p, cx, g - 1, 9, CD);
      return;
    }
    p.ellipse(cx, g + 3, 14, 5.5, CD);
    for (const [dx, dy, r] of [[-9, 2, 5], [9, 2, 5], [-4, 0, 6], [4, 0, 6], [0, 4, 6]]) puff(p, cx + dx, g + dy, r, C);
    p.hline(cx - 11, cx + 11, g + 8, CB);
    poly(p, starPts(cx, g + 4, 2.6, f * 0.4), '#fff6a8');
    if (back) {
      // しっぽ（てまえに 広がる）
      for (const s of [-1, 1]) for (let i = 0; i < 8; i++) p.ellipse(cx + s * (10 + i * 1.2), g + 3 + i * 0.6 + Math.sin(i + f) * 0.5, 1.4 - i * 0.12, 1, i % 2 ? CD : C);
    }
  };
  return art({
    sw: 64, fw: 40, frames: 3,
    rider: (view, f) => standAt(view === 'side' ? 17 : 20, gOf(f) - 1, 1),
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else face(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      const g = gOf(f);
      if (view === 'side') for (let i = 0; i < 5; i++) twinkle(p, 30 + i * 7 + ((f + i) % 2) * 2, g - 6 - ((i * 3 + f * 2) % 7), rgba(i % 2 ? '#fff6a8' : '#ffffff', 0.85));
      else for (let i = 0; i < 4; i++) twinkle(p, 6 + i * 9 + (f % 2) * 2, g - 14 - ((i * 5 + f * 3) % 12), rgba(i % 2 ? '#fff6a8' : '#ffffff', 0.8));
    },
    shadow: 1.6,
  });
}

// ほかの 絵に かざりを 足す（base … 今の 絵。deco(p, view, f, layer) … layer は 'under'〈いちばん うしろ〉・'back'・'front'）
function wrapArt(base, { deco, fx, keepFx = true, shadow }) {
  return {
    ...base,
    paint(p, view, f, layer) {
      if (layer === 'back') deco(p, view, f, 'under');
      base.paint(p, view, f, layer, {});
      deco(p, view, f, layer);
    },
    fx: (fx || base.fx) ? (p, view, f, ctx) => { if (keepFx && base.fx) base.fx(p, view, f, ctx || {}); fx?.(p, view, f); } : null,
    shadowScale: shadow || base.shadowScale,
  };
}
// 小さな 子ども（ヘルメット）
function kid(p, x, y, helmet, look = 'side') {
  p.ellipse(x, y + 1, 3, 2.8, '#f7d4ae');
  p.ellipse(x, y - 1, 3.4, 2.4, helmet);
  p.hline(Math.round(x - 3), Math.round(x + 3), Math.round(y), shade2(helmet));
  if (look === 'side') { p.set(x - 2, y + 1, '#1b1330'); p.set(x - 3, y + 2, '#ff9ab8'); }
  else if (look === 'front') { p.set(x - 1, y + 1, '#1b1330'); p.set(x + 1, y + 1, '#1b1330'); p.set(x, y + 3, '#e86a6a'); }
}
function shade2(hex) {
  const n = parseInt(hex.slice(1), 16), k = 0.78;
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k).toString(16).padStart(2, '0')).join('');
}

// ───────────── より道 2.0・たのまれごとの 乗り物 ─────────────
export function addR131GiftArt(ART, kit, put) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  // 家族の 三人乗り自転車: 前と うしろに 子どもの いす（子どもが 2人 乗る）・旗
  const fam = ART.qv_family_bike;
  put('qv_family_bike', wrapArt(fam, {
    deco(p, view, f, layer) {
      if (layer !== 'front') return;
      const bob = f ? -0.5 : 0;
      if (view === 'side') {
        // 前の いす（かごの かわり）
        p.rect(0, 13, 13, 13, null);
        for (let y = 12; y < 27; y++) for (let x = 0; x < 13; x++) if (p.px[y * p.w + x]) p.px[y * p.w + x] = null;
        seg(p, 12, 24, 15, 27, '#5a5a6a', 1.6);
        box(p, 2, 17, 10, 9, '#f2a03a', { r: 2 });
        kid(p, 7, 14 + bob, '#ffd04a');
        p.rect(4, 18, 6, 4, '#6ab8e8');
        p.hline(2, 11, 21, '#c87a1a');
        // うしろの いす
        seg(p, 44, 31, 44, 26, '#5a5a6a', 1.4);
        box(p, 40, 18, 11, 10, '#e85a8a', { r: 2 });
        p.rect(40, 17, 2, 6, '#e85a8a');
        kid(p, 45, 15 - bob, '#ff9ad8');
        p.rect(42, 19, 6, 4, '#7ac860');
        p.hline(41, 50, 22, '#b83a6a');
        return;
      }
      if (view === 'front') {
        box(p, 13, 23, 10, 8, '#f2a03a', { r: 2 });
        kid(p, 18, 21 + bob, '#ffd04a', 'front');
        p.rect(15, 25, 6, 3, '#6ab8e8');
      } else {
        box(p, 12, 22, 12, 9, '#e85a8a', { r: 2 });
        kid(p, 18, 20 - bob, '#ff9ad8', 'back');
        p.rect(15, 24, 6, 3, '#7ac860');
      }
    },
    fx(p, view, f) {
      // うしろの 小さな 旗（家族の 印）
      const x = view === 'side' ? 50 : 27, y = view === 'side' ? 8 : 10;
      for (let i = 0; i < 4; i++) p.set(x, y + 2 + i * 2, rgba('#8a8e9a', 0.9)), p.set(x, y + 3 + i * 2, rgba('#8a8e9a', 0.9));
      const wv = [0, 1, -1][f % 3];
      heart(p, x + 3, y + 1 + wv * 0.5, 1.8, rgba('#ff6a9a', 0.95));
    },
  }));

  put('qv_lamp_car', lighthouseCarArt(kit));
  put('gold_trolley', mineCartArt(kit));
  put('patrol_car', patrolSedanArt(kit));
}

// 灯台のランプカー → 灯台を せおった 車（赤白の 塔・回る 光・まるい まど・いかりの しるし）
function lighthouseCarArt(kit) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  const W = '#f4f4f8', RED = '#d83a3a', SEA = '#3a7ad8';
  const G = 50, R = 5;
  const tower = (p, cx, base, top, f) => {
    for (let y = top; y <= base; y++) {
      const t = (y - top) / (base - top);
      const hw = 3 + t * 3;
      p.hline(Math.round(cx - hw), Math.round(cx + hw), y, Math.floor((y - top) / 4) % 2 ? W : RED);
    }
    // 見はり台・光の へや・赤い やね
    p.hline(cx - 5, cx + 5, top, '#2a2630');
    p.hline(cx - 5, cx + 5, top - 1, '#5a5a66');
    p.rect(cx - 3, top - 6, 7, 5, 'rgba(220,240,255,0.9)');
    p.ellipse(cx, top - 3.5, 2, 2, ['#fff6a0', '#ffd04a', '#fff6a0'][f]);
    poly(p, [[cx - 4, top - 6], [cx + 4, top - 6], [cx, top - 10]], RED);
    p.set(cx, top - 11, '#2a2630');
  };
  const side = (p, f, layer) => {
    if (layer === 'back') { p.rect(10, 16, 16, 19, '#2a2438'); return; }
    tower(p, 46, 38, 12, f);
    // 車体（まるい 船の 形）
    poly(p, [[3, 36], [8, 33], [40, 33], [54, 34], [56, 38], [54, 45], [6, 45], [2, 41]], W);
    p.hline(4, 54, 40, RED);
    p.hline(5, 53, 44, SEA);
    for (let x = 6; x < 54; x += 4) p.set(x + (f % 2) * 2, 45, '#8ac8f8');
    // 運転席（まど・やね）
    box(p, 8, 13, 20, 3, W, { r: 1 });
    p.rect(8, 15, 2, 19, '#e8e8f0'); p.rect(26, 15, 2, 19, '#e8e8f0');
    p.hline(10, 25, 16, rgba('#c8e0ff', 0.5));
    // まるい まど・いかり
    p.ellipse(33, 37, 2.4, 2.4, '#c8ccd8'); p.ellipse(33, 37, 1.4, 1.4, '#3a5a8a');
    seg(p, 40, 35, 40, 39, '#2a3a6a'); p.hline(38, 42, 36, '#2a3a6a'); seg(p, 38, 39, 42, 39, '#2a3a6a');
    p.rect(2, 37, 2, 2, '#ffe070');
    for (const x of [13, 45]) { p.ellipse(x, G - R, R + 1, R + 1, '#3a3a46'); kit.wheel(p, x, G - R, R, f, { rim: '#c8ccd8', spokes: false }); }
  };
  const face = (p, f, layer, back) => {
    const cx = 20;
    if (layer === 'back') {
      p.rect(cx - 11, 16, 22, 18, '#2a2438');
      if (!back) tower(p, cx, 13, 8, f);
      return;
    }
    for (const s of [-1, 1]) { p.rect(cx + s * 12 - 2, G - 6, 5, 6, '#2a2630'); p.hline(cx + s * 12 - 1, cx + s * 12 + 1, G - 5 + (f % 2) * 2, '#5a5662'); }
    box(p, cx - 14, 33, 28, 12, W, { r: 3 });
    p.hline(cx - 13, cx + 12, 38, RED);
    p.hline(cx - 13, cx + 12, 43, SEA);
    box(p, cx - 13, 13, 26, 3, W, { r: 1 });
    p.rect(cx - 13, 15, 2, 19, '#e8e8f0'); p.rect(cx + 11, 15, 2, 19, '#e8e8f0');
    if (back) {
      tower(p, cx, 44, 16, f);
    } else {
      for (const s of [-1, 1]) p.ellipse(cx + s * 9, 36, 2, 1.6, '#fff6c0');
      p.ellipse(cx, 41, 2.4, 2.4, '#c8ccd8'); p.ellipse(cx, 41, 1.4, 1.4, '#3a5a8a');
    }
  };
  return art({
    sw: 58, fw: 40, frames: 3,
    rider: (view, f) => (view === 'side' ? { x: 18 - 16, y: 14, crop: 20, frame: 0 } : { x: 20 - 16, y: 14, crop: 20, frame: 0 }),
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else face(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      // 回る 灯台の 光（コマで 向きが かわる）
      const cx = view === 'side' ? 46 : 20, cy = view === 'side' ? 8.5 : view === 'front' ? 9.5 : 12.5;
      const dir = [-1, 0, 1][f];
      for (let i = 3; i < 16; i++) {
        const spread = i * 0.35;
        for (let k = -spread; k <= spread; k += 0.7) {
          if (dir === 0) p.set(cx + k, cy - i * 0.6, rgba('#fffbe0', 0.5));
          else p.set(cx + dir * i, cy + k * 0.6, rgba('#fffbe0', 0.6 - i * 0.025));
        }
      }
    },
    shadow: 1.9,
  });
}

// 金のトロッコ → 金の 鉱山の トロッコ（おけの 形・金の かたまりと 宝石が 山もり・ゆれる ランプ・線路）
function mineCartArt(kit) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  const G = 50, TUB = GOLD, TUBD = GOLDD;
  const nuggets = (p, x0, x1, y, f) => {
    for (let x = x0; x <= x1; x += 3) p.ellipse(x, y - ((x * 7) % 3), 2, 1.6, (x / 3) % 2 ? GOLDL : GOLD);
    for (const [x, c] of [[x0 + 2, '#e83a5a'], [x1 - 2, '#3ac8e8'], [(x0 + x1) / 2, '#5ae87a']]) if (x >= x0) { p.rect(Math.round(x), y - 3, 2, 2, c); p.set(Math.round(x), y - 3, '#ffffff'); }
  };
  const lamp = (p, x, y, f) => {
    const sw = [0, 1, -1][f];
    seg(p, x, y, x + sw, y + 4, '#5a5a66');
    box(p, x - 2 + sw, y + 4, 5, 5, '#3a3a46', { r: 1 });
    p.rect(x - 1 + sw, y + 5, 3, 3, '#ffd04a');
  };
  const side = (p, f, layer) => {
    const bob = f === 1 ? -1 : 0;
    if (layer === 'back') {
      nuggets(p, 28, 38, 27 + bob, f);
      seg(p, 40, 30 + bob, 40, 16 + bob, '#5a5a66', 1.2);
      seg(p, 40, 16 + bob, 36, 16 + bob, '#5a5a66', 1.2);
      return;
    }
    p.hline(0, 43, G - 1, '#8a8e9a');
    for (let x = -4 + (f % 3) * 2; x < 44; x += 6) p.rect(x, G, 3, 1, '#6a4a32');
    for (const x of [13, 31]) { p.ellipse(x, G - 4, 3.6, 3.6, '#3a3a46'); p.ellipse(x, G - 4, 2, 2, TUBD); p.set(x + Math.cos(f * 2) * 2, G - 4 + Math.sin(f * 2) * 2, GOLDL); }
    poly(p, [[4, 29 + bob], [40, 29 + bob], [36, 45 + bob], [8, 45 + bob]], TUB);
    p.hline(4, 40, 29 + bob, GOLDL);
    for (const y of [33, 41]) p.hline(5 + (y - 29) / 4, 39 - (y - 29) / 4, y + bob, TUBD);
    for (let x = 8; x < 38; x += 5) { p.set(x, 31 + bob, GOLDL); p.set(x + 1, 43 + bob, GOLDL); }
    poly(p, starPts(22, 37 + bob, 3, 0), '#fff6c0');
    nuggets(p, 5, 13, 28 + bob, f);
    lamp(p, 36, 16 + bob, f);
  };
  const face = (p, f, layer, back) => {
    const cx = 20, bob = f === 1 ? -1 : 0;
    if (layer === 'back') { nuggets(p, cx - 12, cx + 12, 28 + bob, f); return; }
    for (const s of [-1, 1]) { p.vline(cx + s * 9, G - 4, G, '#8a8e9a'); p.ellipse(cx + s * 9, G - 4, 1.6, 3.4, '#3a3a46'); }
    p.hline(cx - 14, cx + 14, G - 1 + (f % 2), '#6a4a32');
    poly(p, [[cx - 15, 29 + bob], [cx + 15, 29 + bob], [cx + 12, 46 + bob], [cx - 12, 46 + bob]], TUB);
    p.hline(cx - 15, cx + 15, 29 + bob, GOLDL);
    for (const y of [34, 41]) p.hline(cx - 14 + (y - 29) / 6, cx + 14 - (y - 29) / 6, y + bob, TUBD);
    poly(p, starPts(cx, 37.5 + bob, 3, 0), '#fff6c0');
    if (!back) nuggets(p, cx - 13, cx - 9, 29 + bob, f), nuggets(p, cx + 9, cx + 13, 29 + bob, f);
    lamp(p, cx + 14, 15 + bob, f);
  };
  return art({
    sw: 44, fw: 40, frames: 3,
    rider: (view, f) => seatAt(view === 'side' ? 22 : 20, 38 + (f === 1 ? -1 : 0), 31),
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else face(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      const w = view === 'side' ? 44 : 40;
      for (let i = 0; i < 3; i++) twinkle(p, 5 + i * (w / 3) + ((f + i) % 3) * 2, 22 + ((i * 5 + f * 3) % 8), rgba(GOLDL, 0.85));
      if (view === 'side' && f !== 0) p.set(2, G - 3, rgba('#ffd04a', 0.9)), p.set(1, G - 4, rgba('#fff6a0', 0.8));
    },
    shadow: 1.5,
  });
}

// パトカー → 白黒の セダン（屋根の 長い 赤い ランプ・前の 鉄の バンパー・アンテナ・金の 記章）
function patrolSedanArt(kit) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  const BK = '#22202a', WH = '#f4f4f8', G = 50, R = 5.5;
  const lights = (p, x0, x1, y, f) => {
    box(p, x0, y, x1 - x0 + 1, 3, '#3a3a46', { r: 1 });
    const mid = Math.round((x0 + x1) / 2);
    p.rect(x0 + 1, y, mid - x0 - 1, 2, f === 1 ? '#ff5a5a' : '#8a1a1a');
    p.rect(mid + 1, y, x1 - mid - 1, 2, f === 1 ? '#8a1a1a' : '#ff5a5a');
  };
  const side = (p, f, layer) => {
    if (layer === 'back') { p.rect(20, 17, 26, 19, '#2a2438'); return; }
    // 下は 黒・上は 白（ドア）
    poly(p, [[4, 35], [16, 34], [48, 34], [60, 36], [61, 44], [3, 44], [2, 39]], WH);
    poly(p, [[2, 39], [16, 39], [16, 44], [3, 44]], BK);
    poly(p, [[48, 39], [61, 39], [61, 44], [48, 44]], BK);
    p.hline(3, 60, 44, BK); p.hline(3, 60, 45, BK);
    // まどの 形（ななめの はしら）
    poly(p, [[16, 35], [22, 16], [45, 16], [50, 35]], WH);
    clear(p, 22, 18, 10, 17); clear(p, 34, 18, 10, 17);
    p.hline(22, 31, 18, rgba('#c8e0ff', 0.5)); p.hline(34, 43, 18, rgba('#c8e0ff', 0.5));
    p.vline(33, 17, 35, '#c8ccd8');
    seg(p, 18, 35, 21, 19, rgba('#c8e0ff', 0.7));
    lights(p, 26, 40, 13, f);
    // 金の 記章・ドアの 線
    poly(p, starPts(36, 39, 2.4, 0), GOLD);
    p.vline(33, 36, 43, '#c8ccd8');
    // 前の 鉄の バンパー・ライト
    p.rect(0, 37, 2, 8, '#5a5a66'); p.hline(0, 3, 38, '#8a8e9a'); p.hline(0, 3, 42, '#8a8e9a');
    p.rect(3, 36, 2, 2, '#ffe070'); p.rect(59, 37, 2, 2, '#e04040');
    seg(p, 56, 34, 59, 14, '#5a5a66', 0.8);
    for (const x of [13, 51]) { p.ellipse(x, G - R, R + 1, R + 1, BK); kit.wheel(p, x, G - R, R, f, { rim: '#e8ecf4', spokes: false }); }
  };
  const face = (p, f, layer, back) => {
    const cx = 20;
    if (layer === 'back') { p.rect(cx - 11, 17, 22, 19, '#2a2438'); return; }
    for (const s of [-1, 1]) { p.rect(cx + s * 13 - 2, G - 6, 5, 6, '#2a2630'); p.hline(cx + s * 13 - 1, cx + s * 13 + 1, G - 5 + (f % 2) * 2, '#5a5662'); }
    box(p, cx - 16, 35, 32, 10, back ? WH : BK, { r: 2 });
    if (back) { p.hline(cx - 15, cx + 14, 41, BK); for (const s of [-1, 1]) p.rect(cx + s * 12 - 1, 37, 3, 2, '#e04040'); }
    else {
      for (const s of [-1, 1]) p.ellipse(cx + s * 11, 38, 2.4, 1.6, '#fff6c0');
      p.rect(cx - 5, 37, 10, 3, '#3a3a46');
      // 鉄の バンパー（前に 出る）
      box(p, cx - 9, 41, 18, 6, '#5a5a66', { r: 1 });
      for (let x = cx - 7; x <= cx + 6; x += 3) p.vline(x, 42, 45, '#8a8e9a');
    }
    poly(p, [[cx - 14, 35], [cx - 11, 16], [cx + 11, 16], [cx + 14, 35]], WH);
    clear(p, cx - 10, 18, 20, 17);
    p.hline(cx - 10, cx + 9, 18, rgba('#c8e0ff', 0.5));
    lights(p, cx - 12, cx + 12, 13, f);
  };
  return art({
    sw: 62, fw: 40, frames: 3,
    rider: (view, f) => (view === 'side' ? { x: 27 - 16, y: 15, crop: 21, frame: 0 } : { x: 4, y: 15, crop: 21, frame: 0 }),
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else face(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      // ランプの 光
      const cx = view === 'side' ? 33 : 20;
      const c = f === 1 ? '#ff4a4a' : f === 2 ? '#4a8aff' : '#ff4a4a';
      for (let i = 0; i < 5; i++) { p.set(cx - 8 - i * 1.6, 11 - i * 0.8, rgba(c, 0.45 - i * 0.07)); p.set(cx + 8 + i * 1.6, 11 - i * 0.8, rgba(f === 1 ? '#4a8aff' : '#ff4a4a', 0.45 - i * 0.07)); }
    },
    shadow: 2,
  });
}
