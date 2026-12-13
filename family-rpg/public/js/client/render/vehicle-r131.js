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
