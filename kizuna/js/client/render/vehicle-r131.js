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
    nose: 'flat', roofT: 8, wideFace: true, body: '#d8dce4', band: '#3aa868', band2: '#e8803a', roof: '#9a9ea8', skirt: '#4a4a56', door: '#b8bcc4',
    sign: ['#3a3a46', '#7affa0'], headlight: '#fff6c0', next: true, seat: 'mid', crowd: true, steel: true,
  }));
  // 夢の特急（幻）: クリーム色に 金の 線の 特急電車。まどから 応えんの 旗・紙ふぶき
  const dx = trainArt(kit, {
    nose: 'bullet', dome: true, body: '#f8f2e0', band: '#e8b830', band2: '#c8202c', roof: '#c8ccd8', skirt: '#3a3a46', door: '#e8dcc0',
    sign: ['#ffd04a', '#2a2630'], headlight: '#fff6c0', next: false, seat: 'cab',
  });
  const FLAGS = ['#e8443a', '#3a7ad8', '#f2c14e', '#5ac85a'];
  put('dream_express', wrapArt(dx, {
    keepFx: true,
    deco(p, view, f, layer) {
      if (layer !== 'front') return;
      if (view === 'side') {
        // まどから 出る 応えんの 旗（ゆれる）と 野球の ボールの しるし
        [37, 66, 78].forEach((x, i) => {
          const wv = [0, 1, -1][(f + i) % 3];
          kit.seg(p, x, 22, x + 2, 9, '#8a8e9a', 0.8);
          kit.poly(p, [[x + 2, 9], [x + 9, 10 + wv], [x + 2, 14]], FLAGS[i]);
        });
        p.ellipse(44, 37, 2.6, 2.6, '#ffffff'); kit.seg(p, 42.5, 35.5, 43.5, 38.5, '#e04040'); kit.seg(p, 45.5, 35.5, 44.5, 38.5, '#e04040');
        return;
      }
      for (const sx of [-1, 1]) {
        const x = 20 + sx * 15, wv = [0, 1, -1][f], D = DEPTH;
        kit.seg(p, x, 22 + D, x + sx * 2, 9 + D, '#8a8e9a', 0.8);
        kit.poly(p, [[x + sx * 2, 9 + D], [x + sx * 8, 10 + wv + D], [x + sx * 2, 14 + D]], FLAGS[sx > 0 ? 1 : 0]);
      }
    },
    fx(p, view, f) {
      const w = view === 'side' ? 96 : 40;
      for (let i = 0; i < 8; i++) { const x = 3 + ((i * 23 + f * 9) % (w - 6)), y = 2 + ((i * 7 + f * 5) % 14) + (view === 'side' ? 0 : DEPTH); p.set(x, y, kit.rgba(FLAGS[i % 4], 0.9)); p.set(x + 1, y + 1, kit.rgba(FLAGS[(i + 1) % 4], 0.7)); }
    },
  }));
  addR131PrizeArt(ART, kit, put);
  addR131GiftArt(ART, kit, put);
  addR131KizunaArt(ART, kit, put);
  addR131HorseArt(ART, kit, put);
  addR131PhantomArt(ART, kit, put);
  addR131CarArt(ART, kit, put);
  addR131TruckArt(ART, kit, put);
  addR131BikeArt(ART, kit, put);
  addR131SmallCarArt(ART, kit, put);
  addR131WorkCarArt(ART, kit, put);
  addR131MoreArt(ART, kit, put);
  addR131Part3Art(ART, kit, put);
  addR131Part3bArt(ART, kit, put);
  addR131Part3cArt(ART, kit, put);
}

// ───────────── 電車（パンタグラフ・前の 顔の 大きな まど・連結・台車の 小さな 車輪・線路） ─────────────
// o.nose: 'slant'（流線形の 特急）| 'flat'（四角い 通勤電車）| 'bullet'（新幹線の ような 長い 鼻）
//   よこ: 2両（先頭の 車両 ＋ 連結 ＋ 2両め）が 線路と じゃりの 上に ならぶ
//   まえ・うしろ: 下に 自分の 車両の 顔、上へ 後ろの 車両が つづく（trainDepth。長さが 分かる）
// 線路（じゃり・まくらぎ・2本の レール。まくらぎが コマで 流れる）
function trackSide(p, f, w, G) {
  for (let x = 0; x < w; x++) { p.set(x, G - 1, '#8a8274'); p.set(x, G, (x * 7) % 5 ? '#7a7264' : '#a89c8a'); p.set(x, G + 1, '#6a6254'); }
  for (let x = -6 + ((3 - f) % 3) * 2; x < w; x += 6) p.rect(x, G - 2, 4, 2, '#6a4a32');
  p.hline(0, w - 1, G - 3, '#d8dce4');
  p.hline(0, w - 1, G - 2, '#7a7e8a');
}
function trainArt(kit, o) {
  const { box, seg, poly, rgba, shade } = kit;
  const SW = 96, FW = 40, H = 52, G = 50;
  const body = o.body, bodyD = shade(body, -0.22), bodyL = shade(body, 0.2);
  const glass = '#2a3a5a', glassL = '#6a8ab8', inner = '#1e2234';
  const roofT = o.roofT ?? 11, bodyB = 41; // やねの 上・車体の 下
  const winT = 15, winB = 30; // まどの 上下
  const c1 = 50, c2 = 54; // 先頭の 車両の うしろ・2両めの 前
  const noseX = o.nose === 'slant' ? 15 : o.nose === 'bullet' ? 22 : 4;
  const sleek = o.nose !== 'flat';
  // 台車（2つの 小さな 車輪。スポークの 光が 回る）
  const bogie = (p, x, f) => {
    p.rect(x - 6, bodyB, 13, 3, '#2a2a34');
    for (const dx of [-3.4, 3.4]) {
      p.ellipse(x + dx, G - 6, 2.8, 2.8, '#3a3a44');
      p.ellipse(x + dx, G - 6, 1.4, 1.4, '#8a8e9a');
      const a = f * 2.1 + dx;
      p.set(x + dx + Math.cos(a) * 2, G - 6 + Math.sin(a) * 2, '#d8dce4');
    }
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
  const winHole = (p, a, b) => {
    p.hline(a - 1, b + 1, winT - 1, bodyD);
    p.hline(a - 1, b + 1, winB, bodyL);
    for (let y = winT; y < winB; y++) { p.set(a - 1, y, bodyD); p.set(b + 1, y, bodyD); }
    clear(p, a, winT, b - a + 1, winB - winT);
    p.hline(a, b, winT, rgba('#c8e0ff', 0.55));
    for (let y = winT; y < winB; y++) p.set(a, y, rgba('#c8e0ff', 0.4));
  };
  const door = (p, x) => {
    p.rect(x, winT - 2, 6, bodyB - winT + 1, o.door);
    p.vline(x + 3, winT - 2, bodyB - 1, shade(o.door, -0.3));
    p.rect(x + 1, winT, 1, 7, glass); p.rect(x + 4, winT, 1, 7, glass);
    if (o.crowd) { p.set(x + 1, winT + 3, '#f7d4ae'); p.set(x + 4, winT + 2, '#f7d4ae'); }
  };
  const bands = (p, a, b) => {
    const by = winB + 2;
    p.hline(a, b, by, o.band); p.hline(a, b, by + 1, o.band);
    if (o.band2) p.hline(a, b, by + 2, o.band2);
    if (o.steel) for (let x = a + 6; x < b; x += 4) p.vline(x, by + 4, bodyB - 2, shade(body, -0.08));
    p.hline(a, b, bodyB - 1, bodyD);
  };
  const roofLine = (p, a, b) => {
    p.hline(a + 1, b - 1, roofT, o.roof);
    p.hline(a + 2, b - 2, roofT - 1, o.roof);
    p.hline(a + 4, b - 4, roofT - 2, shade(o.roof, 0.15));
  };
  const side = (p, f, layer) => {
    if (layer === 'back') {
      // まどの 中（くらい）。人は この 上・車体の 前
      p.rect(noseX - 8, winT, SW - noseX + 8, winB - winT, inner);
      if (o.crowd) {
        const hc = ['#2d2330', '#6b4226', '#3a3040', '#5a4a3a', '#8a5a3a'];
        [18, 23, 40, 45, 60, 66, 72, 84, 90].forEach((x, i) => {
          p.ellipse(x, winB - 5 + (i % 2), 2.6, 3, hc[i % 5]);
          p.rect(x - 3, winB - 2, 6, 2, i % 2 ? '#3a4a6a' : '#5a5a6a');
        });
      }
      return;
    }
    trackSide(p, f, SW, G);
    bogie(p, 13, f); bogie(p, 40, f); bogie(p, 64, f); bogie(p, 88, f);
    // ───── 先頭の 車両 ─────
    if (o.nose === 'bullet') {
      poly(p, [[noseX, roofT], [c1, roofT], [c1, bodyB], [2, bodyB], [0, bodyB - 3], [3, winB + 3], [9, winT + 6], [noseX - 6, roofT + 2]], body);
    } else if (o.nose === 'slant') {
      poly(p, [[noseX, roofT], [c1, roofT], [c1, bodyB], [3, bodyB], [1, bodyB - 6], [3, winB + 1], [noseX - 8, winT - 1]], body);
    } else box(p, 3, roofT, c1 - 3, bodyB - roofT, body, { r: 1 });
    roofLine(p, noseX, c1);
    if (o.wideFace) { for (const x of [16, 34]) { box(p, x, roofT - 3, 8, 3, o.roof); p.hline(x + 1, x + 6, roofT - 2, shade(o.roof, -0.2)); } }
    else { box(p, 32, roofT - 4, 12, 3, o.roof); p.hline(33, 42, roofT - 3, shade(o.roof, -0.2)); }
    if (o.nose === 'bullet') { winHole(p, noseX + 1, noseX + 7); door(p, 31); winHole(p, 39, 47); }
    else if (o.nose === 'slant') { winHole(p, noseX + 1, noseX + 8); door(p, 26); winHole(p, 34, 46); }
    else { door(p, 12); winHole(p, 20, 30); winHole(p, 33, 41); door(p, 43); }
    // 運転台の 前まど・ライト・スカート
    if (o.nose === 'bullet') {
      poly(p, [[noseX - 6, roofT + 3], [noseX - 3, roofT + 3], [noseX - 9, winT + 5], [noseX - 13, winT + 6]], glass);
      p.ellipse(3, bodyB - 5, 1.6, 1.2, o.headlight);
    } else if (o.nose === 'slant') {
      poly(p, [[noseX - 1, winT - 1], [noseX + 0.5, winT - 1], [noseX - 6, winB], [noseX - 9, winB], [noseX - 8, winT + 4]], glass);
      seg(p, noseX - 2, winT, noseX - 7, winB - 2, glassL);
      poly(p, [[1, bodyB - 4], [10, bodyB - 2], [10, bodyB + 3], [3, bodyB + 3]], o.skirt);
      p.ellipse(3, bodyB - 7, 1.6, 1.2, o.headlight);
    } else {
      p.rect(4, winT, 6, winB - winT, glass); p.vline(5, winT + 1, winB - 2, glassL);
      p.rect(2, bodyB - 1, 8, 3, o.skirt); p.rect(3, bodyB - 8, 2, 2, o.headlight);
    }
    bands(p, sleek ? 3 : 4, c1 - 1);
    p.rect(c1 - 10, winT - 1, 7, 2, o.sign[1]); p.hline(c1 - 9, c1 - 5, winT - 1, o.sign[0]);
    // ───── 連結（ほろ・連結器） ─────
    p.rect(c1, winT - 2, c2 - c1, bodyB - winT, '#2a2a34');
    for (let y = winT - 1; y < bodyB - 2; y += 2) p.hline(c1, c2 - 1, y, '#4a4a56');
    p.rect(c1 - 1, bodyB, c2 - c1 + 2, 2, '#8a8e9a');
    // ───── 2両め ─────
    box(p, c2, roofT, SW - c2, bodyB - roofT, body, { r: 0 });
    roofLine(p, c2, SW + 3);
    pantograph(p, 76, roofT - 2, f);
    if (o.dome) {
      // 展望の ガラスの ドーム（2両めの 屋根）
      for (let y = roofT - 8; y < roofT; y++) { const t = (roofT - y) / 8; const hw = 11 * Math.sqrt(1 - t * t); p.hline(Math.round(66 - hw), Math.round(66 + hw), y, y < roofT - 6 ? o.roof : 'rgba(160,210,255,0.85)'); }
      for (const x of [60, 66, 72]) p.vline(x, roofT - 6, roofT - 1, o.roof);
    }
    door(p, c2 + 3);
    winHole(p, c2 + 12, c2 + 20); winHole(p, c2 + 23, c2 + 31);
    door(p, c2 + 34);
    p.rect(SW - 1, winT - 2, 1, bodyB - winT, '#2a2a34');
    bands(p, c2, SW - 1);
  };
  // まえ・うしろ（車輪は 見えない。スカートと 線路）
  const face = (p, f, layer, back) => {
    const cx = FW / 2, x0 = o.wideFace ? 2 : 5, x1 = o.wideFace ? FW - 3 : FW - 6;
    if (layer === 'back') {
      p.rect(x0 + 2, winT - 1, x1 - x0 - 3, winB - winT + 1, inner);
      return;
    }
    // 線路（じゃり・2本の レール・まくらぎが 流れる）
    poly(p, [[x0 - 5, G + 1], [x1 + 6, G + 1], [x1 + 2, G - 5], [x0 - 1, G - 5]], '#8a8274');
    for (let k = 0; k < 3; k++) { const y = G - 4 + k * 2 + (f % 2); p.hline(x0 - 3 + (2 - k), x1 + 3 - (2 - k), y, '#6a4a32'); }
    for (const s of [-1, 1]) { seg(p, cx + s * 8, G - 5, cx + s * 9.5, G + 1, '#d8dce4', 1.2); }
    // 車体の 顔
    if (o.nose === 'bullet') {
      poly(p, [[x0 + 8, roofT - 3], [x1 - 7, roofT - 3], [x1 + 1, roofT + 9], [x1 + 1, bodyB], [x0, bodyB], [x0, roofT + 9]], body);
    } else if (o.nose === 'slant') {
      poly(p, [[x0 + 3, roofT], [x1 - 2, roofT], [x1 + 1, roofT + 4], [x1 + 1, bodyB], [x0, bodyB], [x0, roofT + 4]], body);
    } else box(p, x0, roofT, x1 - x0 + 1, bodyB - roofT, body, { r: 1 });
    p.hline(x0 + 3, x1 - 2, roofT - 1, o.roof);
    for (let x = x0 + 1; x <= x1; x++) { p.set(x, winT - 1, bodyD); p.set(x, winB, bodyD); }
    p.vline(x0 + 1, winT - 1, winB, bodyD); p.vline(x1, winT - 1, winB, bodyD);
    clear(p, x0 + 2, winT, x1 - x0 - 2, winB - winT);
    if (back) {
      // うしろ: まんなかに 貫通の とびら（ほろの わく）
      p.rect(cx - 4, winB, 8, bodyB - winB - 1, shade(body, -0.12));
      p.vline(cx - 4, winT - 2, bodyB - 2, bodyD); p.vline(cx + 3, winT - 2, bodyB - 2, bodyD);
      p.hline(cx - 4, cx + 3, winT - 2, bodyD);
    } else {
      seg(p, x0 + 4, winB - 1, x0 + 4 + [7, 5, 7][f], winB - 1 - [3, 6, 3][f], '#3a3a46');
    }
    p.hline(x0 + 2, x1 - 1, winT, rgba('#c8e0ff', 0.55));
    p.rect(cx - 6, roofT + 1, 12, 3, o.sign[1]);
    p.hline(cx - 4, cx + 3, roofT + 2, o.sign[0]);
    const by = winB + 2;
    p.hline(x0, x1, by, o.band); p.hline(x0, x1, by + 1, o.band);
    if (o.band2) p.hline(x0, x1, by + 2, o.band2);
    for (const s of [-1, 1]) {
      const lx = cx + s * 10;
      if (back) p.rect(Math.round(lx - 1), by + 4, 3, 2, '#e04040');
      else { p.ellipse(lx, by + 5, 2, 1.6, o.headlight); p.rect(Math.round(lx + s * 3 - 0.5), by + 4, 1, 2, '#e04040'); }
    }
    p.rect(cx - 3, by + 4, 6, 2, '#f4f4e8');
    poly(p, [[x0, bodyB], [x1 + 1, bodyB], [x1 - 2, G - 5], [x0 + 3, G - 5]], o.skirt);
    for (let x = x0 + 3; x < x1 - 2; x += 3) p.vline(x, bodyB + 1, G - 6, shade(o.skirt, 0.2));
    p.rect(cx - 2, bodyB + 1, 4, 3, '#8a8e9a');
    pantograph(p, cx, roofT - 1, f);
    if (o.wideFace) for (const s of [-1, 1]) box(p, cx + s * 12 - 3, roofT - 3, 6, 3, o.roof);
  };
  const riderSide = o.seat === 'cab' ? noseX + 5 : 30;
  const base = {
    frames: 3,
    size: (view) => (view === 'side' ? [SW, H] : [FW, H]),
    rider: (view, f) => {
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
      const sx = view === 'side' ? 76 : FW / 2, sy = roofT - 11;
      if (f === 1) { p.set(sx - 2, sy, rgba('#a8e8ff', 0.95)); p.set(sx + 2, sy - 1, rgba('#ffffff', 0.9)); p.set(sx, sy - 1, rgba('#a8e8ff', 0.8)); }
      if (view !== 'side') return;
      for (let i = 0; i < 3; i++) p.hline(64 + ((f * 4 + i * 5) % 8), 74 + ((f * 4 + i * 5) % 8), 2 + i * 2, rgba('#ffffff', 0.35));
      if (o.crowd) for (let i = 0; i < 2; i++) p.ellipse(22 + i * 40 + f * 2, winT - 4 - ((f + i) % 3), 1, 1.4, rgba('#8ad0ff', 0.85));
    },
    shadowScale: 2.6,
  };
  return trainDepth(kit, base, {
    roof: o.roof, body, band: o.band, wide: !!o.wideFace, roofY: roofT - 1, panto: true,
    // 夢の特急: 先が ほそくならない 太い 車体・屋根に 展望ドームが ならぶ
    ...(o.dome ? { hw: 17, taper: 1, extra(p, cx, yF, f) { for (const y of [yF - 7, yF - 17]) { p.ellipse(cx, y, 6, 2.6, 'rgba(160,210,255,0.9)'); p.hline(cx - 5, cx + 5, y, '#c8ccd8'); } for (const sx of [-1, 1]) { p.vline(cx + sx * 19, yF - 12, yF - 4, '#8a8e9a'); p.rect(cx + sx * 19 + (sx < 0 ? -2 : 1), yF - 12 + [0, 1, 0][f], 2, 3, sx < 0 ? '#e8443a' : '#3a7ad8'); } } } : {}),
    gapTop: o.nose === 'bullet' ? roofT - 3 : roofT - 1,
  });
}

// まえ・うしろの 絵を 上に 20ドット 高く して、自分の 車両の 上（向こう）へ 後ろの 車両 2両と 線路を つづける
//   （2.5D で 前・うしろから 見ても 長い 列車と 分かる。横から の 絵は そのまま）
const DEPTH = 20;
function trainDepth(kit, base, o) {
  const { box, seg, rgba, shade } = kit;
  const carsBehind = (p, f) => {
    // 上から 見た 長い 屋根（遠いほど ほそい）。両がわに 車体と まどの ならび・車両の つなぎ目・2両めの パンタグラフ
    const cx = 20, yF = o.roofY + DEPTH, yT = 1, HW = o.hw ?? (o.wide ? 17 : 14);
    for (let y = yT; y <= yF; y++) {
      const t = (yF - y) / (yF - yT), hw = HW - t * (o.taper ?? 5);
      const L = Math.round(cx - hw), R = Math.round(cx + hw - 1);
      for (const sx of [L - 2, R + 2]) p.set(sx, y, (y + f) % 3 ? '#c8ccd4' : '#6a4a32');
      p.hline(L, R, y, o.roof);
      p.hline(L, L + 3, y, o.body); p.hline(R - 3, R, y, o.body);
      p.set(L + 3, y, o.band); p.set(R - 3, y, o.band);
      if ((yF - y) % 5 < 2) { p.hline(L + 1, L + 2, y, '#2a3a5a'); p.hline(R - 2, R - 1, y, '#2a3a5a'); }
      p.set(cx, y, shade(o.roof, 0.18));
      const gap = (yF - y) % 10 === 9;
      if (gap) p.hline(L + 1, R - 1, y, '#2a2a34');
      if ((yF - y) % 10 === 4) box(p, cx - 3, y - 1, 6, 2, shade(o.roof, -0.15), { r: 0 });
    }
    // 2両めの パンタグラフ
    const py = yF - 15, up = [0, 1, 0][f];
    seg(p, cx - 3, py, cx, py - 4 - up, '#3a3a46'); seg(p, cx + 3, py, cx, py - 4 - up, '#3a3a46');
    p.hline(cx - 4, cx + 4, py - 5 - up, '#5a5a66');
    if (o.extra) o.extra(p, cx, yF, f);
  };
  const shift = (fn, p, view, f, layer) => {
    const [w, h] = base.size(view);
    const q = { w, h, px: new Array(w * h).fill(null) };
    q.set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h || !c) return; q.px[y * w + x] = c; };
    q.rect = (x, y, ww, hh, c) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) q.set(x + i, y + j, c); };
    q.hline = (x1, x2, y, c) => { for (let x = x1; x <= x2; x++) q.set(x, y, c); };
    q.vline = (x, y1, y2, c) => { for (let y = y1; y <= y2; y++) q.set(x, y, c); };
    q.get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : q.px[y * w + x]);
    q.ellipse = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) q.set(x, y, c); } };
    fn(q, view, f, layer);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = q.px[j * w + i]; if (v) p.set(i, j + DEPTH, v); }
  };
  return {
    ...base,
    size: (view) => { const [w, h] = base.size(view); return view === 'side' ? [w, h] : [w, h + DEPTH]; },
    rider: (view, f) => { const r = base.rider(view, f); return view === 'side' ? r : { ...r, y: r.y + DEPTH }; },
    paint(p, view, f, layer) {
      if (view === 'side') { base.paint(p, view, f, layer); return; }
      if (layer === 'back') carsBehind(p, f);
      shift((q, v, ff, l) => base.paint(q, v, ff, l), p, view, f, layer);
    },
    fx: base.fx ? (p, view, f, ctx) => {
      if (view === 'side') { base.fx(p, view, f, ctx); return; }
      shift((q, v, ff) => base.fx(q, v, ff, ctx || {}), p, view, f);
    } : null,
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
    for (const [k, c] of [[0, '#f4f4f8'], [1, GOLD], [2, '#e0343a']]) seg(p, x, y, x + 3 + k * 2 + sway, y - 10 + k, c, 1.8);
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
      const top = by - 3 + (f === 1 ? -1 : 0), bot = by + 13 + (f === 1 ? -1 : 0);
      for (const s of [-1, 1]) {
        const x0 = s < 0 ? cx - 13 : cx + 9;
        p.rect(x0, top, 4, bot - top, CLOTH);
        p.vline(s < 0 ? x0 + 3 : x0, top, bot, CLOTHD);
        for (let x = x0; x < x0 + 4; x++) p.set(x, bot + ((x + f) % 2), GOLD);
        p.hline(x0, x0 + 3, top, GOLD);
      }
      if (view === 'front') {
        plume(p, cx + 7, by - 4 + (f === 1 ? -1 : 0), f);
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

// ───────────── きずなの 職業の 乗り物（第98回。もとの 乗り物の 色がえ・小物だけ だった 物に、形の ちがう かざりを 足す） ─────────────
//   kizuna-*.js（技の えんしゅつも ある）は さわらず、ここで 上から かざる
const FLAME = ['#fff0a0', '#ffb040', '#ff6a1c'];
const DBOB = [0, -1, -0.5];
// 火竜の 型（vehicle-r85b.js）の 背骨（よこ）
const spine = (f) => {
  const by = 34 + DBOB[f], pts = [];
  for (let i = 0; i <= 12; i++) pts.push([14 + i * 4.4, by + Math.sin(i * 0.75 - f * 2.1) * 3.4 - (i > 9 ? (i - 9) * 2.2 : 0)]);
  return pts;
};
export function addR131KizunaArt(ART, kit, put) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  // 火影の大火竜: 火影の かさ・せなかの 大きな 炎の たてがみ・うしろに 分身の かげ 2ひき
  const hb = ART.kagebunshin_ryu;
  const hat = (p, x, y) => {
    poly(p, [[x - 6, y], [x + 6, y], [x, y - 7]], '#f4f2ea');
    p.hline(x - 6, x + 6, y, '#c8202c');
    p.hline(x - 5, x + 5, y - 1, '#c8202c');
    poly(p, [[x - 1.5, y - 5], [x + 1.5, y - 5], [x, y - 7.5]], '#c8202c');
  };
  if (hb) put('kagebunshin_ryu', wrapArt(hb, {
    deco(p, view, f, layer) {
      const by = 32 + DBOB[f];
      if (view === 'side') {
        if (layer !== 'front') return;
        const S = spine(f);
        for (let i = 1; i < 11; i++) {
          const fl = (i + f) % 3;
          p.ellipse(S[i][0] + 1, S[i][1] - 6.5 - fl * 0.6, 1.6, 3 + fl * 0.5, FLAME[2 - fl]);
          p.set(S[i][0] + 1, S[i][1] - 8 - fl, FLAME[0]);
        }
        hat(p, S[0][0] - 1, S[0][1] - 4);
        for (let k = 0; k < 2; k++) seg(p, S[0][0] + 3, S[0][1] - 3 + k, S[0][0] + 10, S[0][1] - 5 + k + [0, 1, -1][f], '#2a3a8a', 1.2);
        return;
      }
      if (view === 'front' && layer === 'front') {
        hat(p, 18, by + 7);
        for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.ellipse(18 + s * (12 + k), by + 2 - k * 3 - ((f + k) % 2), 1.4, 2.6, FLAME[(k + f) % 3]);
      }
      if (view === 'back' && layer === 'back') hat(p, 18, by - 14);
      if (view === 'back' && layer === 'front') for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.ellipse(18 + s * (11 + k), by + 4 - k * 3 - ((f + k) % 2), 1.4, 2.6, FLAME[(k + f) % 3]);
    },
    fx(p, view, f) {
      if (view !== 'side') return;
      // 分身の かげ（すきとおった 竜の 形）
      for (const [dx, dy, a] of [[9, -13, 0.26], [17, -6, 0.18]]) {
        const S = spine((f + 1) % 3);
        for (let i = S.length - 1; i > 0; i--) seg(p, S[i - 1][0] + dx, S[i - 1][1] + dy, S[i][0] + dx, S[i][1] + dy, rgba('#3a2a3a', a), Math.max(1.6, 6 - i * 0.4));
        p.ellipse(S[0][0] + dx - 2, S[0][1] + dy - 1, 4.4, 3.4, rgba('#3a2a3a', a));
      }
    },
  }));

  // 七つ玉の天かける竜: 雲に 乗って 天へ のぼる 白い 竜（足もとの 雲・長い ひげ・くるりと 上を むく しっぽ・大きな 7つの 玉）
  const sd = ART.tenkakeru_ryu;
  const BALLS = ['#ff8a2a', '#ffb02a', '#ffd04a', '#ff9a3a', '#ffc04a', '#ff7a2a', '#ffa03a'];
  const cloudP = (p, x, y, r) => { p.ellipse(x, y, r, r * 0.7, '#f4f8ff'); p.ellipse(x + r * 0.7, y + 0.6, r * 0.7, r * 0.5, '#d8e6f8'); };
  if (sd) put('tenkakeru_ryu', wrapArt(sd, {
    keepFx: false,
    deco(p, view, f, layer) {
      const by = 32 + DBOB[f];
      if (view === 'side') {
        const S = spine(f);
        if (layer === 'back') {
          // しっぽが くるりと 上へ
          const T = S[S.length - 1];
          for (let i = 0; i < 12; i++) { const a = Math.PI * 0.5 - i * 0.45, r = 5 - i * 0.25; p.ellipse(T[0] + 1 + Math.cos(a) * r, T[1] - 6 - Math.sin(a) * r, 1.8 - i * 0.08, 1.8 - i * 0.08, i % 2 ? '#eef2f8' : '#d8e0ec'); }
          return;
        }
        if (layer !== 'front') return;
        for (const i of [1, 4, 7, 10]) cloudP(p, S[i][0], S[i][1] + 8, 4.2);
        // 長い ひげ（うしろへ なびく）
        const H = S[0];
        for (const k of [0, 1]) {
          let px = H[0] - 10, py = H[1] + 1 + k;
          for (let i = 1; i <= 8; i++) { const nx = H[0] - 10 + i * 2.2, ny = H[1] + 3 + k * 2 + i * 0.9 + Math.sin(i * 0.9 + f * 2) * 1.2; seg(p, px, py, nx, ny, '#2a8ac8', 0.8); px = nx; py = ny; }
        }
        return;
      }
      if (layer !== 'front') return;
      for (const s of [-1, 0, 1]) cloudP(p, 18 + s * 10, by + 15 - Math.abs(s) * 2, 4.4);
    },
    fx(p, view, f) {
      const w = view === 'side' ? 72 : 36, cx = w / 2, cy = view === 'side' ? 24 : 26, rx = w * 0.45, ry = 9;
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + f * 0.6;
        const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        p.ellipse(x, y, 2, 2, rgba(BALLS[i], 0.95));
        p.set(x - 0.6, y - 0.6, rgba('#ffffff', 0.9));
        p.set(x + 0.4, y + 0.3, rgba('#c8202c', 0.9));
      }
      for (let i = 0; i < 3; i++) p.set(3 + ((i * 17 + f * 6) % (w - 6)), 4 + ((i * 11 + f * 5) % 30), rgba('#ffb0c8', 0.85));
    },
  }));

  // パトランプの霊界鳥: せなかの 長い 赤い ランプ・メガホン・つばさの 白黒の しま・つばさの 先の 赤と 青の ランプ
  const pb = ART.patolamp_bird;
  if (pb) put('patolamp_bird', wrapArt(pb, {
    deco(p, view, f, layer) {
      if (layer !== 'front') return;
      const bob = [0, -1.5, -0.5][f];
      if (view === 'side') {
        box(p, 44, 21 + bob, 13, 3, '#3a3a46', { r: 1 });
        p.rect(45, 21 + bob, 5, 2, f === 1 ? '#ff5a5a' : '#8a1a1a');
        p.rect(51, 21 + bob, 5, 2, f === 1 ? '#2a4a9a' : '#5a9aff');
        seg(p, 50, 24 + bob, 50, 27 + bob, '#5a5a66');
        for (let x = 30; x < 54; x += 2) p.rect(x, 31 + bob, 1, 2, (x / 2) % 2 ? '#ffffff' : '#22202a');
        poly(p, [[8, 23 + bob], [8, 27 + bob], [1, 30 + bob], [1, 20 + bob]], '#f4f4f8');
        p.vline(4, 22 + bob, 28 + bob, '#d83a3a');
        p.rect(8, 24 + bob, 2, 2, '#5a5a66');
        return;
      }
      const w = 56, cx = w / 2;
      for (const x of [9, w - 10]) { seg(p, x, 30 + bob, x, 35 + bob, '#5a5a66'); box(p, x - 3, 35 + bob, 7, 4, '#3a3a46', { r: 1 }); p.rect(x - 2, 36 + bob, 5, 2, view === 'front' ? '#fff6c0' : '#e04040'); }
      for (let x = 6; x < 50; x += 2) if (Math.abs(x - cx) > 9) p.rect(x, 27 + bob, 1, 2, (x / 2) % 2 ? '#ffffff' : '#22202a');
      p.rect(1, 23 + bob, 4, 3, f === 1 ? '#ff5a5a' : '#8a1a1a');
      p.rect(w - 5, 23 + bob, 4, 3, f === 1 ? '#2a4a9a' : '#5a9aff');
      if (view === 'front') poly(p, starPts(cx, 36 + bob, 2.6, 0), GOLD);
    },
    fx(p, view, f) {
      const w = view === 'side' ? 64 : 56;
      const L = view === 'side' ? [[45, 19]] : [[3, 22], [w - 3, 22]];
      L.forEach(([x, y], k) => { const c = (f + k) % 2 ? '#5a9aff' : '#ff5a5a'; for (let i = 1; i < 5; i++) { p.set(x - i * 1.4, y - i * 0.8, rgba(c, 0.5 - i * 0.08)); p.set(x + i * 1.4, y - i * 0.8, rgba(c, 0.5 - i * 0.08)); } });
    },
  }));

  // 錬成ごちそう車: 錬成で 作った 石の 柱と 屋根（屋根に 錬成じん・えんとつから ゆげ）
  const rc = ART.rensei_gochisou;
  if (rc) put('rensei_gochisou', wrapArt(rc, {
    deco(p, view, f, layer) {
      const R = rc.rider(view, f);
      const top = Math.max(2, R.y - 4);
      const x0 = view === 'side' ? 30 : 3, x1 = view === 'side' ? 60 : 32;
      if (layer === 'back') {
        for (const x of [x0, x1]) { p.rect(x, top + 3, 3, 30 - top, '#9a9690'); p.vline(x, top + 3, 32, '#b8b4ac'); for (let y = top + 6; y < 32; y += 5) p.hline(x, x + 2, y, '#6a6660'); }
        return;
      }
      if (layer !== 'front') return;
      box(p, x0 - 3, top, x1 - x0 + 9, 4, '#9a9690', { r: 1 });
      p.hline(x0 - 2, x1 + 4, top + 3, '#6a6660');
      const cx = (x0 + x1 + 3) / 2;
      p.ellipse(cx, top + 1.5, 4, 1.6, '#5ab8ff');
      p.ellipse(cx, top + 1.5, 2.6, 0.8, '#9a9690');
      p.set(cx, top + 1, '#f2c14e');
      if (view === 'side') { box(p, x1 - 1, top - 6, 4, 6, '#8a8680'); p.hline(x1 - 2, x1 + 3, top - 6, '#6a6660'); }
    },
    fx(p, view, f) {
      if (view !== 'side') return;
      const R = rc.rider(view, f), top = Math.max(2, R.y - 4);
      for (let i = 0; i < 3; i++) p.ellipse(61 + i * 1.5 - f * 0.5, top - 8 - i * 3 - f, 1.6 + i * 0.6, 1.2 + i * 0.4, rgba('#f4f4f8', 0.7 - i * 0.15));
    },
  }));

  // 金の空飛ぶ大カバ: 人の 上に 金の 天がい（かさ）・赤い ふさ
  const kk = ART.kin_kaba;
  if (kk) put('kin_kaba', wrapArt(kk, {
    deco(p, view, f, layer) {
      const R = kk.rider(view, f);
      const cx = R.x + 16, top = Math.max(1, R.y - 8);
      if (layer === 'back') { p.vline(Math.round(cx + (view === 'side' ? 6 : 0)), top + 4, R.y + 26, '#a8761a'); return; }
      if (layer !== 'front') return;
      for (let j = 0; j < 4; j++) p.hline(Math.round(cx - 6 - j * 3), Math.round(cx + 6 + j * 3), top + j, j === 0 ? GOLDL : GOLD);
      p.hline(Math.round(cx - 15), Math.round(cx + 15), top + 4, '#c8202c');
      for (let x = Math.round(cx - 14); x <= cx + 14; x += 3) p.vline(x, top + 5, top + 6 + ((x + f) % 2), '#c8202c');
      p.ellipse(cx, top - 1, 1.4, 1.4, GOLDL);
    },
  }));
}

// 走る 馬の 足もとの 土けむり（コマで 流れる）
function dust(rgba) {
  return (p, view, f) => {
    const w = view === 'side' ? 64 : 36;
    if (view === 'side') for (let i = 0; i < 3; i++) p.ellipse(50 + i * 4 + f * 2, 47 - i * 0.6 - (f % 2), 1.6 + i * 0.5, 1.1 + i * 0.3, rgba('#d8c8a8', 0.55 - i * 0.12));
    else for (const s of [-1, 1]) p.ellipse(w / 2 + s * (8 + f), 48 - (f % 2), 1.6, 1, rgba('#d8c8a8', 0.5));
  };
}
// ───────────── 職業の 馬・天馬（今までは みな 同じ 馬の 形の 色がえ → 名前に あう 形の かざり） ─────────────
export function addR131HorseArt(ART, kit, put) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  const by0 = 31;
  // 水の馬: 波の たてがみ・水の しっぽ・足もとの しぶき・氷の かざり
  const wh = ART.water_horse;
  put('water_horse', wrapArt(wh, {
    deco(p, view, f, layer) {
      const by = by0 + (view !== 'side' && f === 1 ? -1 : 0);
      if (view === 'side') {
        if (layer === 'under') {
          // 水の しっぽ（ふん水の ように 上へ はねて しずくに）
          for (let i = 0; i < 10; i++) { const t = i / 9; p.ellipse(52 + t * 9, by - 2 - Math.sin(t * Math.PI) * 9 + t * 8, 2.4 - t, 2 - t * 0.8, i % 2 ? '#a8e2fa' : '#eafcff'); }
          return;
        }
        if (layer !== 'front') return;
        // 波の たてがみ（くるっと まく 波）
        for (let i = 0; i < 4; i++) {
          const x = 13 + i * 3.4, y = by - 21 + i * 3.6 + [0, -1, 0][f];
          p.ellipse(x, y, 2.8, 2.2, '#3a9ad8');
          p.ellipse(x - 1, y - 1.2, 2, 1.2, '#eafcff');
          p.set(x + 1.5, y - 2.4, '#ffffff');
        }
        // 氷の ティアラ
        poly(p, [[10, by - 20], [12, by - 25], [14, by - 20]], '#d8f4ff');
        p.set(12, by - 22, '#6ac4ee');
        // からだの 光の すじ
        seg(p, 26, by - 3, 40, by - 5, rgba('#ffffff', 0.7));
        return;
      }
      const cx = 18;
      if (layer === 'under') {
        // 両わきに はねる 水の ふん水
        for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const t = i / 7; p.ellipse(cx + s * (8 + t * 9), by - 4 - Math.sin(t * Math.PI) * 10 + t * 10, 2.2 - t, 1.8 - t * 0.6, i % 2 ? '#a8e2fa' : '#eafcff'); }
        return;
      }
      if (layer !== 'front') return;
      if (view === 'front') { poly(p, [[cx - 2, by - 6], [cx, by - 11], [cx + 2, by - 6]], '#d8f4ff'); }
      else for (let i = 0; i < 6; i++) p.ellipse(cx + Math.sin(i + f) * 2, by + 4 + i * 2.2, 2.2 - i * 0.2, 1.6, i % 2 ? '#a8e2fa' : '#eafcff');
    },
    fx(p, view, f) {
      // 走る たびの しぶき
      const w = view === 'side' ? 64 : 36;
      for (let i = 0; i < 6; i++) {
        const x = (view === 'side' ? 10 : 6) + i * (w - 12) / 5, up = ((i + f) % 3) * 1.6;
        p.ellipse(x, 47 - up, 1, 1.3, rgba('#bfeeff', 0.85));
        p.set(x + 1.5, 45 - up * 1.4, rgba('#ffffff', 0.8));
      }
    },
  }));

  // 白馬（上様）: 大きな 赤い ふさ（むね・おしり）・黒い まるい あおり（金の 紋）
  const ww = ART.white_horse;
  const tassel = (p, x, y, f, len = 7) => {
    p.ellipse(x, y, 1.6, 1.6, '#c8202c');
    for (let k = -1; k <= 1; k++) seg(p, x + k * 0.7, y + 1, x + k * 1.2 + [0, 0.8, -0.8][f], y + len, k ? '#e8303a' : '#a8182a', 1.2);
  };
  put('white_horse', wrapArt(ww, {
    fx: dust(rgba),
    deco(p, view, f, layer) {
      const by = by0 + (view !== 'side' && f === 1 ? -1 : 0);
      if (layer !== 'front') return;
      if (view === 'side') {
        // あおり（くらの 下の まるい 板）
        p.ellipse(34, by + 1, 7, 6, '#22202a');
        p.ellipse(34, by + 1, 5.6, 4.6, '#3a3640');
        p.ellipse(34, by + 1, 2, 2, GOLD);
        p.set(34, by + 1, '#22202a');
        box(p, 28, by - 8, 12, 4, '#c83a3a', { r: 1 });
        p.hline(28, 39, by - 8, GOLD);
        // ひも と ふさ
        seg(p, 20, by - 2, 28, by - 6, '#c8202c', 1);
        seg(p, 40, by - 6, 49, by - 2, '#c8202c', 1);
        tassel(p, 19, by + 1, f, 8);
        tassel(p, 48, by + 1, f, 8);
        tassel(p, 14, by - 12, f, 5);
        return;
      }
      const cx = 18;
      for (const s of [-1, 1]) {
        p.ellipse(cx + s * 12, by + 2, 3, 5, '#22202a');
        p.set(cx + s * 12, by + 2, GOLD);
        tassel(p, cx + s * 9, by + 4, f, 7);
      }
      if (view === 'front') tassel(p, cx, by + 6, f, 6);
    },
  }));

  // よろい馬: 顔の よろいの つの・頭の 羽かざり・足の 上まで おおう 鉄の 板・盾の 紋
  const ah = ART.armor_horse;
  const AR = '#b8bcc8', ARD = '#7a7e8a';
  put('armor_horse', wrapArt(ah, {
    fx: dust(rgba),
    deco(p, view, f, layer) {
      const by = by0 + (view !== 'side' && f === 1 ? -1 : 0);
      if (layer !== 'front') return;
      if (view === 'side') {
        // 鉄の 板の すそ（たれる）
        for (let x = 18; x < 52; x += 4) { box(p, x, by + 2, 4, 8, AR, { r: 0 }); p.vline(x, by + 2, by + 9, ARD); p.set(x + 2, by + 9, '#f2c14e'); }
        // 盾の 紋
        poly(p, [[30, by + 2], [38, by + 2], [38, by + 6], [34, by + 9], [30, by + 6]], '#3a4a8a');
        p.vline(34, by + 3, by + 7, '#f2c14e'); p.hline(32, 36, by + 4, '#f2c14e');
        // 顔の つの・羽かざり
        seg(p, 8, by - 19, 3, by - 25, '#e8ecf4', 1.6);
        seg(p, 14, by - 20, 18 + [0, 1, -1][f], by - 27, '#c8202c', 1.8);
        seg(p, 15, by - 20, 21 + [0, 1, -1][f], by - 25, '#e8303a', 1.4);
        return;
      }
      const cx = 18;
      for (const s of [-1, 1]) { box(p, cx + s * 11 - 2, by - 2, 4, 11, AR, { r: 0 }); p.set(cx + s * 11, by + 8, '#f2c14e'); }
      if (view === 'front') { seg(p, cx, by - 5, cx, by - 8, '#e8ecf4', 1.4); seg(p, cx + 4, by - 5, cx + 11 + [0, 1, -1][f], by - 10, '#c8202c', 1.6); }
    },
  }));

  // ぜんまい馬: せなかの 大きな ねじ（回る）・かたと こしの 歯車・ばねの しっぽ
  const zh = ART.zenmai_horse;
  const gear = (p, x, y, r, f, c) => {
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + f * 0.4; p.rect(Math.round(x + Math.cos(a) * r - 0.5), Math.round(y + Math.sin(a) * r - 0.5), 2, 2, c); }
    p.ellipse(x, y, r - 0.6, r - 0.6, c);
    p.ellipse(x, y, r * 0.4, r * 0.4, '#3a3028');
  };
  if (zh) put('zenmai_horse', wrapArt(zh, {
    fx: dust(rgba),
    deco(p, view, f, layer) {
      const by = by0 + (view !== 'side' && f === 1 ? -1 : 0);
      if (view === 'side') {
        if (layer === 'under') {
          for (let i = 0; i < 4; i++) p.ellipse(53 + i * 1.6, by - 1 + i * 2.6, 1.8, 1.2, i % 2 ? '#9aa0b0' : '#c8ccd8');
          return;
        }
        if (layer !== 'front') return;
        gear(p, 22, by + 1, 3.4, f, '#f0d080');
        gear(p, 45, by + 1, 3.4, -f, '#f0d080');
        // ねじ（くらの うしろ。回る）
        seg(p, 43, by - 7, 45, by - 12, '#5a5e6a', 1.6);
        const k = [[5, 2], [2, 4], [5, 2]][f];
        p.ellipse(45 - k[0] * 0.2, by - 15, k[0], k[1], '#c8963a');
        p.ellipse(45 - k[0] * 0.2, by - 15, Math.max(1, k[0] - 2), Math.max(1, k[1] - 1.5), '#e8c070');
        return;
      }
      const cx = 18;
      if (layer === 'under' && view === 'front') { seg(p, cx, by - 4, cx, by - 9, '#5a5e6a', 1.6); const k = [7, 3, 7][f]; p.ellipse(cx, by - 12, k + 4, 3.4, '#c8963a'); p.ellipse(cx, by - 12, k + 2, 2, '#e8c070'); return; }
      if (layer !== 'front') return;
      for (const s of [-1, 1]) gear(p, cx + s * 10, by + 3, 2.6, f * s, '#f0d080');
      if (view === 'back') { seg(p, cx, by - 6, cx, by - 11, '#5a5e6a', 1.6); const k = [10, 4, 10][f]; p.ellipse(cx, by - 14, k, 3.4, '#c8963a'); p.ellipse(cx, by - 14, Math.max(1, k - 2), 2, '#e8c070'); }
    },
  }));

  // 天馬（神官）: 頭の 上の 光の わ・白い 長い ころも布・光の すじ
  const pg = ART.pegasus;
  put('pegasus', wrapArt(pg, {
    deco(p, view, f, layer) {
      if (layer !== 'front') return;
      const ox = 6, by = by0 - 6 + (view !== 'side' && f === 1 ? -1 : 0);
      if (view === 'side') {
        // ころも布（くらから うしろへ なびく）
        poly(p, [[36 + ox, by - 7], [44 + ox, by - 6], [50 + ox + [0, 1, -1][f], by + 6], [40 + ox, by + 4]], '#f8f6ff');
        p.hline(40 + ox, 49 + ox, by + 4, '#5a9ad8');
        poly(p, starPts(43 + ox, by - 1, 1.8, 0, 0.5), '#f2c14e');
        return;
      }
      const cx = 32;
      for (const s of [-1, 1]) { p.rect(cx + s * 11 - 2, by - 4, 4, 11, '#f8f6ff'); p.hline(cx + s * 11 - 2, cx + s * 11 + 1, by + 6, '#5a9ad8'); }
    },
    fx(p, view, f) {
      // 光の わ（頭の 上）
      const ox = 6, by = by0 - 6;
      const [x, y] = view === 'side' ? [11 + ox, by - 25] : [32, view === 'front' ? by - 13 : by - 21];
      for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; p.set(x + Math.cos(a) * 4, y + Math.sin(a) * 1.4 + (f === 1 ? -1 : 0), rgba('#fff2a8', 0.9)); }
    },
  }));

  // 勇者の天馬: 金の かぶとの つの・勇者の しるしの 青い マント・金の はねの 先
  const hp = ART.hero_pegasus;
  put('hero_pegasus', wrapArt(hp, {
    deco(p, view, f, layer) {
      const ox = 6, by = by0 - 6 + (view !== 'side' && f === 1 ? -1 : 0);
      if (view === 'side') {
        if (layer === 'under') {
          // 青い マント（くらから うしろへ 大きく なびく）
          const wv = [0, 2, -1][f];
          poly(p, [[30 + ox, by - 8], [42 + ox, by - 9], [58 + ox, by - 2 + wv], [54 + ox, by + 8 + wv], [44 + ox, by + 6]], '#2a4ab8');
          p.hline(44 + ox, 54 + ox, by + 7 + wv, '#f2c14e');
          poly(p, [[46 + ox, by - 2], [50 + ox, by - 2], [50 + ox, by + 1], [48 + ox, by + 3], [46 + ox, by + 1]], '#f2c14e');
          return;
        }
        if (layer !== 'front') return;
        // 金の つの と かぶとの はね
        seg(p, 9 + ox, by - 19, 4 + ox, by - 28, '#f2c14e', 1.8);
        p.set(4 + ox, by - 28, '#fff6c0');
        for (const k of [0, 1]) seg(p, 13 + ox, by - 20, 17 + ox + k * 2, by - 26 + k, '#f4f0e8', 1.4);
        return;
      }
      const cx = 32;
      if (layer === 'under' && view === 'front') {
        const wv = [0, 1, -1][f];
        for (const s of [-1, 1]) { poly(p, [[cx + s * 6, by - 8], [cx + s * 13, by - 6], [cx + s * (16 + wv), by + 14], [cx + s * 8, by + 12]], '#2a4ab8'); p.hline(Math.min(cx + s * 8, cx + s * (16 + wv)), Math.max(cx + s * 8, cx + s * (16 + wv)), by + 13, '#f2c14e'); }
        return;
      }
      if (layer !== 'front') return;
      if (view === 'front') { poly(p, [[cx - 3, by - 3], [cx - 3, by - 6], [cx - 1.5, by - 4.5], [cx, by - 7], [cx + 1.5, by - 4.5], [cx + 3, by - 6], [cx + 3, by - 3]], '#f2c14e'); p.set(cx, by - 4, '#c8202c'); }
      else {
        const wv = [0, 1, -1][f];
        poly(p, [[cx - 8, by - 6], [cx + 8, by - 6], [cx + 10 + wv, by + 12], [cx - 10 + wv, by + 12]], '#2a4ab8');
        p.hline(cx - 10 + wv, cx + 10 + wv, by + 12, '#f2c14e');
        poly(p, [[cx - 2, by + 1], [cx + 2, by + 1], [cx + 2, by + 4], [cx, by + 6], [cx - 2, by + 4]], '#f2c14e');
      }
    },
  }));
}

// ───────────── 幻の 乗り物 ─────────────
export function addR131PhantomArt(ART, kit, put) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  // 雷をまとう金の竜: 人の うしろに 雷さまの たいこの わ（8つの たいこ）・せなかの いなずまの とげ（天馬と ちがう 形に）
  const td = ART.thunder_dragon;
  if (!td) return;
  put('thunder_dragon', wrapArt(td, {
    deco(p, view, f, layer) {
      const R = td.rider(view, f);
      const cx = R.x + 16, cy = R.y + 17;
      if (layer === 'under') {
        const rr = 19;
        for (let i = 0; i < 96; i++) { const a = (i / 96) * Math.PI * 2; p.ellipse(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 0.9, 0.9, '#c8962a'); }
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + f * 0.12;
          const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
          p.ellipse(x, y, 3.6, 3.6, '#d8402a');
          p.ellipse(x, y, 2.4, 2.4, '#f8e8c0');
          p.ellipse(x - 0.5, y - 0.5, 1, 1, '#f2c14e');
          p.set(x, y, '#d8402a');
        }
        return;
      }
      if (layer !== 'front' || view !== 'side') return;
      // せなかの いなずまの とげ
      const ox = td.size('side')[0] > 70 ? 6 : 0, by = 25;
      for (let x = 26; x <= 46; x += 6) poly(p, [[x + ox, by - 1], [x + ox + 2, by - 6], [x + ox + 1, by - 4], [x + ox + 4, by - 8], [x + ox + 2, by - 1]], '#fff06a');
    },
  }));
}

// ───────────── 職業の 車（今までは みな 同じ 箱の 形 → 車の 種類が 分かる 形に） ─────────────
export function addR131CarArt(ART, kit, put) {
  put('taxi', sedanArt(kit, {
    len: 54, low: '#f2c632', up: '#f2c632', sill: '#2a2630', boxy: true,
    roof(p, x, y, f) { kitAndon(kit, p, x, y, f); },
    side(p, f) { for (let x = 6; x < 56; x += 2) p.set(x, 40, x % 4 ? '#2a2630' : '#f4f4e8'); for (let x = 6; x < 56; x += 2) p.set(x, 41, x % 4 ? '#f4f4e8' : '#2a2630'); },
  }));
  put('limo', sedanArt(kit, {
    len: 90, low: '#22202a', up: '#22202a', sill: '#c8ccd8', glassTint: true, rim: '#f2c14e',
    side(p, f) {
      // 長い まん中の まど・金の 線・前の 小さな 旗
      kit.seg(p, 4, 33, 4, 26, '#c8ccd8', 0.8);
      p.rect(5, 26, 4, 3, f === 1 ? '#c8202c' : '#d8303a'); p.set(6, 27, '#f4f4f8');
      p.hline(6, 86, 38, '#f2c14e');
    },
    face(p, f, back) { if (!back) { p.rect(19, 30, 2, 2, '#f2c14e'); for (const s of [-1, 1]) { kit.seg(p, 20 + s * 13, 34, 20 + s * 13, 27, '#c8ccd8', 0.8); p.rect(20 + s * 13 + (s < 0 ? -3 : 1), 27, 3, 2, '#d8303a'); } } },
  }));
  put('spy_car', sportsArt(kit));
  put('town_bus', bonnetBusArt(kit));
  put('team_bus', coachArt(kit));
}
function kitAndon(kit, p, x, y, f) {
  // タクシーの あんどん（やねの 上の ちょうちんの 形）
  const { box } = kit;
  box(p, x - 4, y - 1, 9, 4, '#f4f4e8', { r: 1 });
  p.hline(x - 3, x + 3, y, f === 1 ? '#ff6a3a' : '#c83a3a');
  p.hline(x - 2, x + 2, y + 1, '#c83a3a');
}

// セダン（ボンネット・トランク・ななめの まど）。o.len … 長さ（長い ほど まどが ふえる）
function sedanArt(kit, o) {
  const { seg, poly, box, rgba, shade, wheel } = kit;
  const L = o.len || 62, G = 50, R = 5.5;
  const g0 = 17, g1 = L - 16; // まどの 前と うしろ（上）
  const side = (p, f, layer) => {
    if (layer === 'back') { p.rect(g0 + 2, 17, g1 - g0 - 2, 19, '#2a2438'); return; }
    poly(p, [[4, 35], [16, 34], [L - 14, 34], [L - 2, 36], [L - 1, 44], [3, 44], [2, 39]], o.up);
    if (o.low !== o.up) poly(p, [[2, 39], [L - 1, 39], [L - 1, 44], [3, 44]], o.low);
    p.hline(3, L - 2, 44, shade(o.low, -0.3)); p.hline(3, L - 2, 45, '#2a2630');
    p.hline(5, L - 4, 35, shade(o.up, 0.25));
    if (o.boxy) { poly(p, [[g0 + 1, 35], [g0 + 3, 13], [g1 + 1, 13], [g1 + 2, 35]], o.up); p.hline(g0 + 3, g1 + 1, 13, shade(o.up, 0.25)); kit.seg(p, 9, 34, 9, 30, '#2a2630', 0.8); p.rect(8, 29, 3, 2, '#2a2630'); }
    else { poly(p, [[g0 - 1, 35], [g0 + 5, 16], [g1 - 2, 16], [g1 + 4, 35]], o.up); p.hline(g0 + 5, g1 - 2, 16, shade(o.up, 0.25)); }
    // まど（人は 前の まど）
    const n = Math.max(2, Math.round((g1 - g0) / 14));
    const step = (g1 - g0 - 2) / n;
    for (let i = 0; i < n; i++) {
      const a = Math.round(g0 + 4 + i * step), b = Math.round(g0 + 3 + (i + 1) * step) - 1;
      clear(p, a, 18, b - a + 1, 17);
      if (i > 0 || o.glassTint) p.rect(a, 18, b - a + 1, 17, i > 0 ? (o.glassTint ? 'rgba(30,28,44,0.85)' : null) : null);
      p.hline(a, b, 18, rgba('#c8e0ff', 0.5));
    }
    seg(p, g0 + 1, 35, g0 + 4, 19, rgba('#c8e0ff', 0.7));
    p.rect(3, 36, 2, 2, '#ffe070'); p.rect(L - 3, 37, 2, 2, '#e04040');
    o.side?.(p, f);
    if (o.roof) o.roof(p, Math.round((g0 + g1) / 2 + 2), o.boxy ? 10 : 13, f, 'side');
    for (const x of [13, L - 12]) { p.ellipse(x, G - R, R + 1, R + 1, '#22202a'); wheel(p, x, G - R, R, f, { rim: o.rim || '#e8ecf4', spokes: false }); }
  };
  const face = (p, f, layer, back) => {
    const cx = 20;
    if (layer === 'back') { p.rect(cx - 11, 17, 22, 19, '#2a2438'); return; }
    for (const s of [-1, 1]) { p.rect(cx + s * 13 - 2, G - 6, 5, 6, '#2a2630'); p.hline(cx + s * 13 - 1, cx + s * 13 + 1, G - 5 + (f % 2) * 2, '#5a5662'); }
    box(p, cx - 16, 35, 32, 10, o.low, { r: 2 });
    if (back) for (const s of [-1, 1]) p.rect(cx + s * 12 - 1, 37, 3, 2, '#e04040');
    else { for (const s of [-1, 1]) p.ellipse(cx + s * 11, 38, 2.4, 1.6, '#fff6c0'); p.rect(cx - 5, 37, 10, 3, shade(o.low, -0.35)); }
    p.rect(cx - 3, 41, 6, 2, '#f4f4e8');
    if (o.boxy) { poly(p, [[cx - 14, 35], [cx - 13, 13], [cx + 13, 13], [cx + 14, 35]], o.up); for (const s of [-1, 1]) { p.rect(cx + s * 15 - 1, 31, 2, 3, '#2a2630'); } }
    else poly(p, [[cx - 14, 35], [cx - 11, 16], [cx + 11, 16], [cx + 14, 35]], o.up);
    clear(p, cx - 10, 18, 20, 17);
    p.hline(cx - 10, cx + 9, 18, rgba('#c8e0ff', 0.5));
    o.face?.(p, f, back);
    if (o.roof) o.roof(p, cx, o.boxy ? 10 : 13, f, back ? 'back' : 'front');
  };
  return art({
    sw: L, fw: 40, frames: 3,
    rider: (view) => (view === 'side' ? { x: g0 + 10 - 16, y: 15, crop: 21, frame: 0 } : { x: 4, y: 15, crop: 21, frame: 0 }),
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else face(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      if (view !== 'side') { if (f !== 1) p.ellipse(view === 'back' ? 26 : 34, 47 - f, 1.4, 1, rgba('#d8d4e0', 0.5)); return; }
      for (let i = 0; i < 2; i++) p.ellipse(L - 2 + i * 0, 43 - i * 2 - f, 1.4 + i, 1 + i * 0.5, rgba('#d8d4e0', 0.55));
    },
    shadow: L > 70 ? 2.4 : 2,
  });
}

// 黒いスポーツカー（低い くさびの 形・まるい ガラスの やね・うしろの はね・青い ほのお）
function sportsArt(kit) {
  const { seg, poly, box, rgba, shade, wheel } = kit;
  const BK = '#1e1c26', BKL = '#3a3848', G = 50;
  const side = (p, f, layer) => {
    if (layer === 'back') { p.rect(22, 26, 16, 12, '#14121c'); return; }
    // うしろの はね
    p.rect(52, 28, 2, 6, BKL); box(p, 48, 26, 12, 3, BK, { r: 1 }); p.hline(49, 58, 26, '#c8202c');
    // くさびの 車体
    poly(p, [[1, 41], [14, 36], [24, 34], [44, 33], [58, 35], [60, 39], [59, 45], [3, 45]], BK);
    p.hline(10, 56, 39, '#c8202c');
    seg(p, 4, 40, 20, 36, BKL);
    // まるい ガラスの やね（前の ほうは 人が 見える）
    poly(p, [[18, 36], [26, 26], [38, 25], [46, 34]], 'rgba(90,120,160,0.6)');
    clear(p, 25, 27, 12, 9);
    seg(p, 18, 36, 26, 26, '#5a6a8a'); seg(p, 26, 26, 38, 25, '#5a6a8a'); seg(p, 38, 25, 46, 34, '#5a6a8a');
    // 空気の 取り入れ口・ライト
    for (let x = 40; x < 48; x += 2) p.vline(x, 40, 43, '#0a0a10');
    poly(p, [[1, 40], [6, 38], [6, 40]], '#a8e8ff');
    p.rect(58, 37, 2, 2, '#ff3a3a');
    for (const x of [12, 49]) { p.ellipse(x, G - 5.5, 6.6, 6.6, '#0a0a10'); wheel(p, x, G - 5.5, 5.5, f, { rim: '#c8ccd8', spokes: true }); }
  };
  const face = (p, f, layer, back) => {
    const cx = 20;
    if (layer === 'back') { p.rect(cx - 9, 27, 18, 9, '#14121c'); return; }
    for (const s of [-1, 1]) { p.rect(cx + s * 14 - 3, G - 8, 6, 8, '#0a0a10'); p.hline(cx + s * 14 - 2, cx + s * 14 + 2, G - 6 + (f % 2) * 3, '#3a3a46'); }
    poly(p, [[cx - 18, 45], [cx - 17, 37], [cx - 10, 35], [cx + 10, 35], [cx + 17, 37], [cx + 18, 45]], BK);
    p.hline(cx - 16, cx + 15, 41, '#c8202c');
    poly(p, [[cx - 12, 36], [cx - 9, 26], [cx + 9, 26], [cx + 12, 36]], 'rgba(90,120,160,0.6)');
    clear(p, cx - 8, 27, 16, 9);
    if (back) {
      box(p, cx - 17, 28, 34, 3, BK, { r: 1 }); p.hline(cx - 16, cx + 15, 28, '#c8202c');
      for (const s of [-1, 1]) p.rect(cx + s * 12 - 2, 38, 5, 2, '#ff3a3a');
    } else {
      for (const s of [-1, 1]) poly(p, [[cx + s * 16, 38], [cx + s * 10, 38], [cx + s * 11, 40], [cx + s * 15, 40]], '#a8e8ff');
      p.rect(cx - 5, 42, 10, 2, '#0a0a10');
    }
  };
  return art({
    sw: 62, fw: 40, frames: 3,
    rider: (view) => (view === 'side' ? { x: 31 - 16, y: 20, crop: 16, frame: 0 } : { x: 4, y: 21, crop: 15, frame: 0 }),
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else face(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      // うしろの 青い ほのお・風の すじ
      if (view === 'side') {
        for (let i = 0; i < 3; i++) p.ellipse(61 + i * 1.5, 43, 2 - i * 0.4 + (f === 1 ? 0.6 : 0), 1, rgba(['#ffffff', '#8ae8ff', '#3a8aff'][i], 0.85));
        for (let i = 0; i < 3; i++) p.hline(30 + i * 8 + f * 2, 36 + i * 8 + f * 2, 22 + i * 3, rgba('#ffffff', 0.35));
      } else if (view === 'back') for (const s of [-1, 1]) p.ellipse(20 + s * 6, 46 + (f % 2), 1.4, 1.8 + (f === 1 ? 0.6 : 0), rgba('#8ae8ff', 0.85));
      else for (const s of [-1, 1]) p.set(20 + s * (19 + f), 33 + f * 2, rgba('#ffffff', 0.6));
    },
    shadow: 2,
  });
}

// 町のバス → ボンネットバス（前に 出た ボンネット・まるい やね・まるい ライト・2色・バス停の 行き先）
function bonnetBusArt(kit) {
  const { seg, poly, box, rgba, shade, wheel } = kit;
  const GR = '#3aa868', CR = '#f4f0e0', G = 50;
  const side = (p, f, layer) => {
    if (layer === 'back') { p.rect(17, 19, 48, 13, '#2a2438'); return; }
    // ボンネット
    poly(p, [[2, 34], [4, 30], [16, 29], [16, 44], [2, 44]], GR);
    p.hline(4, 15, 30, shade(GR, 0.25));
    for (let y = 33; y < 42; y += 2) p.hline(3, 5, y, '#c8ccd8');
    p.ellipse(7, 29, 2.4, 2.4, '#e8ecf4'); p.ellipse(7, 29, 1.4, 1.4, '#fff6c0');
    // 車体（下は 緑・上は クリーム・まるい やね）
    box(p, 16, 30, 54, 14, GR, { r: 1 });
    p.rect(16, 16, 54, 16, CR);
    for (let x = 18; x < 68; x++) p.set(x, 15, CR);
    for (let x = 20; x < 66; x++) p.set(x, 14, shade(CR, 0.08));
    p.hline(16, 69, 32, '#c8202c');
    // まど（人は 運転席）
    const wins = [[18, 26], [29, 36], [39, 46], [49, 56], [59, 66]];
    for (const [a, b] of wins) { clear(p, a, 19, b - a + 1, 12); p.hline(a, b, 19, rgba('#c8e0ff', 0.5)); }
    // 行き先と バスの しるし
    p.rect(30, 16, 14, 2, '#2a2630'); p.hline(32, 41, 16, '#ffe070');
    p.ellipse(60, 38, 2, 2, CR); p.set(60, 38, GR);
    p.rect(68, 34, 2, 2, '#e04040');
    // 大きな まるい どろよけ と 車輪
    for (const x of [12, 58]) {
      for (let a = 0; a <= 12; a++) { const ang = Math.PI + (a / 12) * Math.PI; p.set(x + Math.cos(ang) * 7.5, G - 6 + Math.sin(ang) * 7.5, shade(GR, -0.3)); }
      p.ellipse(x, G - 6, 6.6, 6.6, '#22202a'); wheel(p, x, G - 6, 5.6, f, { rim: CR, spokes: false });
    }
  };
  const face = (p, f, layer, back) => {
    const cx = 20;
    if (layer === 'back') { p.rect(cx - 13, 19, 26, 12, '#2a2438'); return; }
    for (const s of [-1, 1]) { p.rect(cx + s * 13 - 2, G - 7, 5, 7, '#22202a'); p.hline(cx + s * 13 - 1, cx + s * 13 + 1, G - 6 + (f % 2) * 3, '#5a5662'); }
    box(p, cx - 16, 31, 32, 13, GR, { r: 2 });
    p.rect(cx - 15, 16, 30, 16, CR);
    p.hline(cx - 13, cx + 12, 15, CR); p.hline(cx - 10, cx + 9, 14, CR);
    p.hline(cx - 15, cx + 14, 32, '#c8202c');
    clear(p, cx - 13, 19, 26, 12);
    p.hline(cx - 13, cx + 12, 19, rgba('#c8e0ff', 0.5));
    if (!back) {
      // 前に 出た ボンネット と まるい 目の ライト
      box(p, cx - 7, 33, 14, 10, GR, { r: 2 });
      for (let y = 35; y < 42; y += 2) p.hline(cx - 4, cx + 3, y, '#c8ccd8');
      for (const s of [-1, 1]) { p.ellipse(cx + s * 11, 36, 3, 3, '#e8ecf4'); p.ellipse(cx + s * 11, 36, 2, 2, '#fff6c0'); }
      p.rect(cx - 6, 16, 12, 2, '#2a2630'); p.hline(cx - 4, cx + 3, 16, '#ffe070');
    } else {
      for (const s of [-1, 1]) p.rect(cx + s * 12 - 1, 35, 3, 3, '#e04040');
      box(p, cx - 6, 34, 12, 8, shade(GR, -0.15));
    }
  };
  return art({
    sw: 72, fw: 40, frames: 3,
    rider: (view) => (view === 'side' ? { x: 22 - 16, y: 12, crop: 19, frame: 0 } : { x: 4, y: 12, crop: 19, frame: 0 }),
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else face(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      if (view === 'side') for (let i = 0; i < 3; i++) p.ellipse(72 - 2 + i, 42 - i * 2 - f, 1.4 + i * 0.6, 1 + i * 0.4, rgba('#d8d4e0', 0.6 - i * 0.12));
      else if (view === 'back') p.ellipse(28, 46 - f, 1.6 + f * 0.4, 1.2, rgba('#d8d4e0', 0.55));
      else p.set(20 + (f - 1) * 6, 12 - f, rgba('#ffe070', 0.6));
    },
    shadow: 2.4,
  });
}

// カモメキッズのチームバス → 大きな 観光バス（高い 車体・大きな 前まど・やねの カモメの つばさ・ボールの しるし）
function coachArt(kit) {
  const { seg, poly, box, rgba, shade, wheel } = kit;
  const W = '#f4f4f8', BL = '#3a7ad8', G = 50;
  const gull = (p, x, y, f, s = 1) => {
    const up = [0, -2, 1][f];
    seg(p, x, y, x - 6 * s, y - 4 + up, W, 1.6); seg(p, x, y, x + 6 * s, y - 4 + up, W, 1.6);
    p.set(x - 6 * s, y - 4 + up, '#5a5a6a'); p.set(x + 6 * s, y - 4 + up, '#5a5a6a');
  };
  const side = (p, f, layer) => {
    if (layer === 'back') { p.rect(5, 16, 66, 13, '#2a2438'); return; }
    box(p, 2, 13, 72, 32, W, { r: 2 });
    poly(p, [[2, 13], [8, 12], [8, 30], [2, 30]], W);
    // 大きな まど（人は 前）
    for (const [a, b] of [[4, 17], [20, 33], [36, 49], [52, 65]]) { clear(p, a, 16, b - a + 1, 13); p.hline(a, b, 16, rgba('#c8e0ff', 0.5)); }
    p.rect(66, 16, 6, 13, '#2a3a5a');
    // 青い 波の 線と カモメの 絵・ボール
    for (let x = 3; x < 73; x++) { const y = 36 + Math.round(Math.sin(x / 5) * 1.5); p.set(x, y, BL); p.set(x, y + 1, BL); }
    seg(p, 40, 40, 44, 38, '#2a3a8a', 1.2); seg(p, 44, 38, 48, 40, '#2a3a8a', 1.2);
    p.ellipse(56, 40, 2.6, 2.6, '#ffffff'); seg(p, 54.5, 38.5, 55.5, 41.5, '#e04040'); seg(p, 57.5, 38.5, 56.5, 41.5, '#e04040');
    p.rect(2, 38, 2, 2, '#ffe070'); p.rect(72, 38, 2, 2, '#e04040');
    p.hline(3, 73, 44, '#5a5a6a');
    for (const x of [14, 60]) { p.ellipse(x, G - 5.5, 6.4, 6.4, '#22202a'); wheel(p, x, G - 5.5, 5.4, f, { rim: '#c8ccd8', spokes: false }); }
    gull(p, 30, 12, f); gull(p, 48, 12, (f + 1) % 3);
  };
  const face = (p, f, layer, back) => {
    const cx = 20;
    if (layer === 'back') { p.rect(cx - 14, 15, 28, 15, '#2a2438'); return; }
    for (const s of [-1, 1]) { p.rect(cx + s * 14 - 2, G - 6, 5, 6, '#22202a'); p.hline(cx + s * 14 - 1, cx + s * 14 + 1, G - 5 + (f % 2) * 2, '#5a5662'); }
    box(p, cx - 17, 12, 34, 33, W, { r: 2 });
    clear(p, cx - 14, 15, 28, 15);
    p.hline(cx - 14, cx + 13, 15, rgba('#c8e0ff', 0.5));
    if (!back) {
      p.rect(cx - 7, 12, 14, 2, '#2a3a8a'); p.hline(cx - 5, cx + 4, 12, '#f2c14e');
      for (const s of [-1, 1]) { p.rect(cx + s * 13 - 2, 36, 5, 2, '#fff6c0'); seg(p, cx + s * 17, 18, cx + s * 19, 22, '#3a3a46', 1); }
      p.rect(cx - 6, 37, 12, 4, '#c8ccd8');
    } else for (const s of [-1, 1]) p.rect(cx + s * 13 - 1, 36, 3, 4, '#e04040');
    p.hline(cx - 16, cx + 15, 33, BL); p.hline(cx - 16, cx + 15, 34, BL);
    gull(p, cx - 9, 11, f); gull(p, cx + 9, 11, (f + 1) % 3);
  };
  return art({
    sw: 76, fw: 40, frames: 3,
    rider: (view) => (view === 'side' ? { x: 11 - 16, y: 10, crop: 19, frame: 0 } : { x: 4, y: 10, crop: 20, frame: 0 }),
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else face(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      const w = view === 'side' ? 76 : 40;
      for (let i = 0; i < 2; i++) { const x = 6 + ((i * 31 + f * 7) % (w - 12)), y = 4 + ((i * 5 + f * 2) % 5); p.set(x, y, rgba('#ffffff', 0.85)); p.set(x - 1, y - 1, rgba('#ffffff', 0.7)); p.set(x + 1, y - 1, rgba('#ffffff', 0.7)); }
    },
    shadow: 2.6,
  });
}

// ───────────── 第2だん: 箱の 車（トラック・バン）。運転席が 前の トラックの 型に、荷台を 1つずつ 描く ─────────────
// o.cargo(p, view, f, layer, g) … 荷台（g = { L, G, top〈荷台の 床〉 }）。view は 'side' | 'front' | 'back'
function truckArt(kit, o) {
  const { seg, poly, box, rgba, shade, wheel } = kit;
  const L = o.len || 64, G = 50, R = o.wheelR || 5.5, C = o.cab, CD = shade(C, -0.25), CL = shade(C, 0.22);
  const bed = 41; // 荷台の 床
  const g = { L, G, top: bed };
  const side = (p, f, layer) => {
    if (layer === 'back') { p.rect(7, 22, 13, 11, '#2a2438'); o.cargo(p, 'side', f, 'back', g); return; }
    p.rect(2, 42, L - 4, 3, '#3a3a46');
    o.cargo(p, 'side', f, 'front', g);
    // 運転席（前が まるい キャブオーバー）
    poly(p, [[2, 27], [4, 21], [8, 19], [21, 19], [21, 44], [2, 44]], C);
    p.hline(8, 20, 19, CL);
    clear(p, 8, 22, 11, 11);
    p.hline(8, 18, 22, rgba('#c8e0ff', 0.5));
    poly(p, [[3, 27], [5, 22], [7, 22], [6, 28]], '#2a3a5a');
    p.vline(19, 34, 42, CD); p.hline(8, 18, 36, CD);
    p.rect(2, 37, 2, 3, '#fff6c0');
    p.rect(1, 41, 4, 3, '#8a8e9a');
    if (o.cabStripe) p.hline(2, 20, 39, o.cabStripe);
    for (const x of o.wheelX || [12, L - 12]) {
      for (let a = 0; a <= 12; a++) { const ang = Math.PI + (a / 12) * Math.PI; p.set(x + Math.cos(ang) * (R + 1.6), G - R + Math.sin(ang) * (R + 1.6), CD); }
      p.ellipse(x, G - R, R + 1, R + 1, '#22202a'); wheel(p, x, G - R, R, f, { rim: '#c8ccd8', spokes: false });
    }
  };
  const face = (p, f, layer, back) => {
    const cx = 20;
    if (layer === 'back') {
      if (!back) o.cargo(p, 'front', f, 'back', g);
      else { box(p, cx - 13, 19, 26, 14, C, { r: 2 }); p.rect(cx - 10, 22, 20, 9, '#2a2438'); }
      return;
    }
    for (const s of [-1, 1]) { p.rect(cx + s * 13 - 2, G - 6, 5, 6, '#22202a'); p.hline(cx + s * 13 - 1, cx + s * 13 + 1, G - 5 + (f % 2) * 2, '#5a5662'); }
    if (back) { o.cargo(p, 'back', f, 'front', g); return; }
    box(p, cx - 15, 19, 30, 26, C, { r: 3 });
    p.hline(cx - 13, cx + 12, 19, CL);
    clear(p, cx - 12, 22, 24, 11);
    p.hline(cx - 12, cx + 11, 22, rgba('#c8e0ff', 0.5));
    for (const s of [-1, 1]) { p.rect(cx + s * 11 - 2, 37, 5, 3, '#fff6c0'); p.rect(cx + s * 16 - (s < 0 ? 1 : 0), 24, 1, 6, '#3a3a46'); }
    p.rect(cx - 5, 36, 10, 4, CD);
    for (let x = cx - 4; x < cx + 5; x += 2) p.vline(x, 37, 39, shade(C, -0.45));
    p.rect(cx - 15, 41, 30, 3, '#8a8e9a');
    p.rect(cx - 3, 41, 6, 2, '#f4f4e8');
    if (o.cabStripe) p.hline(cx - 14, cx + 13, 34, o.cabStripe);
    o.cargo(p, 'front', f, 'front', g);
  };
  return art({
    sw: L, fw: 40, frames: 3,
    rider: (view, f) => (view === 'side' ? { x: 13 - 16, y: 17, crop: 16, frame: 0 } : { x: 4, y: 17, crop: 16, frame: 0 }),
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else face(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      o.fx?.(p, view, f, g);
      if (view === 'side' && f !== 1) p.ellipse(L + 1, 44 - f, 1.4 + f * 0.4, 1, rgba('#d8d4e0', 0.5));
      if (view !== 'side') p.ellipse(view === 'back' ? 30 : 8, 48 - (f % 2), 1.2, 0.9, rgba('#d8d4e0', 0.45));
    },
    shadow: L > 66 ? 2.4 : 2,
  });
}

export function addR131TruckArt(ART, kit, put) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  // 軽トラ: 白い 小さな トラック。荷台に はしご・エアコンの 外の 機械（ファンが 回る）・道具箱
  put('kei_truck', truckArt(kit, {
    len: 56, cab: '#f4f4f8', cabStripe: '#3a7ad8', wheelR: 5,
    cargo(p, view, f, layer, g) {
      const unit = (x, y, w, h) => {
        box(p, x, y, w, h, '#e8e8e0', { r: 1 });
        p.ellipse(x + w * 0.4, y + h / 2, h * 0.38, h * 0.38, '#5a5a66');
        const a = f * 1.05;
        for (let k = 0; k < 3; k++) { const b = a + (k * Math.PI * 2) / 3; seg(p, x + w * 0.4, y + h / 2, x + w * 0.4 + Math.cos(b) * h * 0.33, y + h / 2 + Math.sin(b) * h * 0.33, '#c8ccd8'); }
        for (let yy = y + 2; yy < y + h - 1; yy += 2) p.hline(x + w - 4, x + w - 2, yy, '#8a8e9a');
      };
      if (view === 'side') {
        if (layer === 'back') { p.rect(22, 33, 31, 9, '#c8ccd8'); return; }
        p.rect(22, 33, 2, 9, '#d8dce4'); p.rect(51, 33, 2, 9, '#d8dce4'); p.rect(22, 38, 31, 4, '#e8e8f0'); p.hline(22, 52, 38, '#a8acb8');
        unit(26, 26, 14, 11);
        box(p, 42, 32, 8, 6, '#c83a3a', { r: 1 }); p.hline(43, 48, 33, '#e86a6a');
        // はしご（荷台から 運転席の 上へ）
        seg(p, 6, 16, 52, 16, '#c8ccd8', 1.2); seg(p, 6, 18, 52, 18, '#c8ccd8', 1.2);
        for (let x = 8; x < 52; x += 4) p.vline(x, 16, 18, '#c8ccd8');
        p.vline(51, 18, 33, '#8a8e9a');
        return;
      }
      if (view === 'front') {
        if (layer === 'back') { unit(12, 12, 16, 8); return; }
        seg(p, 7, 16, 33, 16, '#c8ccd8', 1.2); for (let x = 9; x < 33; x += 4) p.vline(x, 15, 17, '#c8ccd8');
        return;
      }
      box(p, 4, 30, 32, 15, '#e8e8f0', { r: 1 }); p.hline(5, 34, 36, '#a8acb8');
      for (const s of [-1, 1]) p.rect(20 + s * 13 - 1, 40, 3, 2, '#e04040');
      unit(10, 18, 20, 12);
      seg(p, 6, 16, 34, 16, '#c8ccd8', 1.2);
    },
  }));

  // 消防車: 赤い トラック。のびる はしご（台の 上で 少し 上を むく）・回る 赤い ランプ・ホースの まき・銀の 箱
  put('fire_truck', truckArt(kit, {
    len: 76, cab: '#d8303a', cabStripe: '#f4f4f8', wheelX: [12, 52, 64],
    cargo(p, view, f, layer, g) {
      const red = '#d8303a', redD = '#a81e2a';
      if (view === 'side') {
        if (layer === 'back') return;
        box(p, 22, 25, 52, 17, red, { r: 1 });
        for (let x = 25; x < 72; x += 8) { p.rect(x, 27, 7, 10, '#c8ccd8'); for (let y = 28; y < 37; y += 2) p.hline(x, x + 6, y, '#a8acb8'); }
        p.hline(22, 73, 39, '#f4f4f8');
        // 台と のびる はしご（ななめ上へ）
        box(p, 46, 20, 10, 5, '#5a5a66', { r: 1 });
        const up = [0, 1, 0][f];
        for (const dy of [0, 3]) seg(p, 4, 12 - up + dy, 60, 20 + dy, '#e8ecf4', 1.2);
        for (let i = 0; i < 14; i++) { const t = i / 13, x = 6 + t * 52, y = 12 - up + t * (8 + up); p.vline(Math.round(x), Math.round(y), Math.round(y + 3), '#e8ecf4'); }
        // ランプ・ホース
        p.rect(8, 16, 4, 3, f === 1 ? '#ff5a5a' : '#8a1a1a'); p.rect(14, 16, 4, 3, f === 1 ? '#8a1a1a' : '#ff5a5a');
        p.ellipse(68, 32, 4, 4, '#f4f0e0'); p.ellipse(68, 32, 2, 2, '#c8b88a'); p.set(68, 32, redD);
        return;
      }
      if (view === 'front') {
        if (layer === 'back') { for (const s of [-1, 1]) seg(p, 20 + s * 6, 6, 20 + s * 6, 19, '#e8ecf4', 1.2); for (let y = 7; y < 19; y += 3) p.hline(14, 26, y, '#e8ecf4'); return; }
        p.rect(9, 16, 6, 3, f === 1 ? '#ff5a5a' : '#8a1a1a'); p.rect(25, 16, 6, 3, f === 1 ? '#8a1a1a' : '#ff5a5a');
        return;
      }
      box(p, 3, 24, 34, 21, red, { r: 2 });
      for (const x of [6, 21]) { p.rect(x, 27, 13, 10, '#c8ccd8'); for (let y = 28; y < 37; y += 2) p.hline(x, x + 12, y, '#a8acb8'); }
      for (const s of [-1, 1]) p.rect(20 + s * 14 - 1, 39, 3, 3, '#e04040');
      for (const s of [-1, 1]) seg(p, 20 + s * 6, 8, 20 + s * 6, 24, '#e8ecf4', 1.2);
      for (let y = 9; y < 24; y += 3) p.hline(14, 26, y, '#e8ecf4');
    },
    fx(p, view, f) {
      // ランプの 光
      const pts = view === 'side' ? [[10, 15], [16, 15]] : [[12, 15], [28, 15]];
      pts.forEach(([x, y], k) => { if ((f + k) % 2) for (let i = 1; i < 4; i++) { p.set(x - i, y - i, rgba('#ff6a6a', 0.5 - i * 0.1)); p.set(x + i, y - i, rgba('#ff6a6a', 0.5 - i * 0.1)); } });
    },
  }));

  // キッチンカー: 黄色い バン。よこの まどが 大きく 開いて ひさし・カウンター・屋根の 大きな クレープ・ゆげ
  put('kitchen_car', truckArt(kit, {
    len: 66, cab: '#f2c632', cabStripe: '#c83a3a',
    cargo(p, view, f, layer, g) {
      const Y = '#f2c632', W = '#f4f0e0';
      if (view === 'side') {
        if (layer === 'back') { p.rect(26, 24, 30, 11, '#5a3a2a'); return; }
        box(p, 21, 18, 42, 25, Y, { r: 2 });
        clear(p, 26, 24, 30, 11);
        // 開いた ひさし（赤白の しま）
        for (let x = 24; x < 60; x++) { const y = 18 - Math.round((x - 24) * 0.06) - 3; p.vline(x, y, y + 2, Math.floor((x - 24) / 4) % 2 ? '#c83a3a' : W); }
        seg(p, 24, 16, 24, 22, '#8a8e9a'); seg(p, 59, 14, 59, 22, '#8a8e9a');
        box(p, 24, 34, 34, 3, '#a8743a', { r: 0 });
        // 中の 食べ物（クレープと 飲み物）
        p.rect(30, 30, 3, 4, '#fff6c0'); p.rect(36, 31, 2, 3, '#e86a8a'); p.rect(48, 30, 3, 4, '#8ad0ff');
        p.hline(22, 62, 39, '#c83a3a');
        // 屋根の 大きな クレープ（看板）
        poly(p, [[38, 15], [46, 15], [42, 4]], '#e8b878');
        p.ellipse(42, 13, 5, 3, '#ffe8f0'); p.ellipse(40, 12, 1.6, 1.6, '#e8443a'); p.ellipse(44, 12, 1.4, 1.4, '#5ac85a');
        return;
      }
      if (view === 'front') {
        if (layer === 'back') { poly(p, [[16, 18], [24, 18], [20, 7]], '#e8b878'); p.ellipse(20, 16, 6, 3.4, '#ffe8f0'); p.ellipse(18, 15, 1.6, 1.6, '#e8443a'); return; }
        return;
      }
      box(p, 3, 18, 34, 27, Y, { r: 2 });
      p.rect(8, 22, 24, 10, '#f4f0e0'); p.hline(9, 30, 24, '#c83a3a'); p.rect(12, 26, 16, 4, '#c83a3a'); p.hline(14, 25, 27, '#fff6c0');
      for (const s of [-1, 1]) p.rect(20 + s * 14 - 1, 38, 3, 3, '#e04040');
      poly(p, [[16, 18], [24, 18], [20, 7]], '#e8b878'); p.ellipse(20, 16, 6, 3.4, '#ffe8f0');
    },
    fx(p, view, f) {
      const x = view === 'side' ? 34 : 20, y = view === 'side' ? 22 : 8;
      for (let i = 0; i < 3; i++) p.ellipse(x + Math.sin(i + f) * 1.5 + i, y - i * 3 - f, 1.2 + i * 0.4, 1 + i * 0.3, rgba('#ffffff', 0.6 - i * 0.15));
    },
  }));

  // 放送車: 白い バン。屋根の 上に のびる 柱と 大きな パラボラ（少しずつ 回る）・カメラ・赤い ON AIR の ランプ
  put('relay_car', truckArt(kit, {
    len: 64, cab: '#f4f4f8', cabStripe: '#e83a3a',
    cargo(p, view, f, layer, g) {
      const dish = (cx, cy, tilt) => {
        p.ellipse(cx, cy, 6, 6 - Math.abs(tilt), '#e8ecf4');
        p.ellipse(cx + tilt * 0.4, cy, 4.4, 4.4 - Math.abs(tilt), '#c8ccd8');
        seg(p, cx, cy, cx - 4 + tilt, cy - 3, '#8a8e9a', 0.8);
        p.set(cx - 4 + tilt, cy - 3, '#e83a3a');
      };
      const tilt = [0, 1, -1][f];
      if (view === 'side') {
        if (layer === 'back') return;
        box(p, 21, 20, 41, 23, '#f4f4f8', { r: 2 });
        p.hline(22, 61, 39, '#e83a3a'); p.hline(22, 61, 40, '#e83a3a');
        p.rect(26, 24, 12, 6, '#2a3a5a'); p.rect(44, 25, 14, 3, '#2a2630'); p.hline(45, 56, 26, '#ff5a5a');
        // 柱と パラボラ
        box(p, 40, 15, 8, 5, '#c8ccd8', { r: 1 });
        p.rect(43, 6, 2, 10, '#8a8e9a');
        dish(44, 6, tilt);
        // カメラ（屋根の 前）
        box(p, 24, 15, 8, 5, '#3a3a46', { r: 1 }); p.ellipse(23, 17, 1.6, 1.6, '#8ad0ff');
        return;
      }
      if (view === 'front') {
        if (layer === 'back') { p.rect(19, 6, 2, 13, '#8a8e9a'); dish(20, 6, tilt); return; }
        return;
      }
      box(p, 3, 20, 34, 25, '#f4f4f8', { r: 2 });
      p.hline(4, 35, 34, '#e83a3a'); p.rect(10, 24, 20, 6, '#2a3a5a');
      for (const s of [-1, 1]) p.rect(20 + s * 14 - 1, 38, 3, 3, '#e04040');
      p.rect(19, 6, 2, 14, '#8a8e9a'); dish(20, 6, tilt);
    },
    fx(p, view, f) {
      // 電波の わ
      const x = view === 'side' ? 40 : 20, y = 3;
      for (let k = 0; k < 2; k++) { const r = 3 + ((f + k * 1.5) % 3) * 2; for (let i = -3; i <= 3; i++) p.set(x - 6 + i * 0.4 - r * 0.2, y - r * 0.5 + i, rgba('#8ad0ff', 0.6)); }
    },
  }));

  // ライブトラック: ピンクの トラック。荷台の よこが つばさの ように 上へ 開いて ステージ（ライト・スピーカー・マイク）
  put('live_truck', truckArt(kit, {
    len: 66, cab: '#ff7ab8', cabStripe: '#ffffff',
    cargo(p, view, f, layer, g) {
      const PK = '#ff7ab8', PKD = '#d84a8a';
      const lights = (x0, x1, y) => { for (let x = x0; x <= x1; x += 4) p.ellipse(x, y, 1.4, 1.4, ['#ffe070', '#8ad0ff', '#ff9ad8'][((x >> 2) + f) % 3]); };
      if (view === 'side') {
        if (layer === 'back') { p.rect(22, 20, 40, 22, '#3a2a4a'); return; }
        // ステージの 床
        box(p, 21, 36, 42, 7, PK, { r: 1 }); p.hline(22, 62, 37, '#ffffff');
        // 上へ 開いた つばさ（屋根）
        poly(p, [[21, 20], [63, 20], [66, 12], [24, 9]], PKD);
        p.hline(24, 64, 13, '#ffffff');
        lights(27, 61, 17);
        // スピーカー・マイク
        for (const x of [23, 57]) { box(p, x, 27, 5, 9, '#2a2630', { r: 1 }); p.ellipse(x + 2.5, 30, 1.6, 1.6, '#5a5a66'); p.ellipse(x + 2.5, 34, 1, 1, '#5a5a66'); }
        seg(p, 42, 36, 42, 27, '#8a8e9a', 0.8); p.ellipse(42, 26, 1.2, 1.2, '#2a2630');
        p.rect(21, 20, 1, 16, '#c8ccd8'); p.rect(62, 20, 1, 16, '#c8ccd8');
        return;
      }
      if (view === 'front') {
        if (layer === 'back') { poly(p, [[0, 18], [40, 18], [37, 8], [3, 8]], PKD); lights(6, 34, 13); return; }
        return;
      }
      box(p, 3, 24, 34, 21, PK, { r: 2 });
      poly(p, [[0, 24], [40, 24], [37, 12], [3, 12]], PKD); lights(6, 34, 18);
      for (const x of [6, 28]) { box(p, x, 28, 6, 9, '#2a2630', { r: 1 }); p.ellipse(x + 3, 31, 1.6, 1.6, '#5a5a66'); }
      p.ellipse(20, 32, 3, 3, '#ffffff'); heart(p, 20, 32, 2, '#ff5a9a');
    },
    fx(p, view, f) {
      // 音ぷ
      const w = view === 'side' ? 66 : 40;
      for (let i = 0; i < 2; i++) { const x = (view === 'side' ? 30 : 8) + i * 16 + f * 2, y = 6 - i - f; p.ellipse(x, y, 1, 0.8, rgba('#ff9ad8', 0.9)); p.vline(x + 1, y - 3, y, rgba('#ff9ad8', 0.9)); }
      if (w) return;
    },
  }));
}

// 絵を 上に 高く する（上に extra ドット ふやして、もとの 絵を 下へ ずらす。かさ など 人の 上の 物の ため）
function tallWrap(base, extra, deco, fx) {
  const shiftFx = (p, view, f) => {
    if (!base.fx) return;
    const [w, h] = base.size(view);
    const q = { w, h, px: new Array(w * h).fill(null) };
    q.set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h || !c) return; q.px[y * w + x] = c; };
    q.rect = (x, y, ww, hh, c) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) q.set(x + i, y + j, c); };
    q.hline = (x1, x2, y, c) => { for (let x = x1; x <= x2; x++) q.set(x, y, c); };
    q.vline = (x, y1, y2, c) => { for (let y = y1; y <= y2; y++) q.set(x, y, c); };
    q.get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : q.px[y * w + x]);
    q.ellipse = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) q.set(x, y, c); } };
    base.fx(q, view, f, {});
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = q.px[j * w + i]; if (v) p.set(i, j + extra, v); }
  };
  return {
    ...base,
    size: (view) => { const [w, h] = base.size(view); return [w, h + extra]; },
    rider: (view, f) => { const r = base.rider(view, f); return { ...r, y: r.y + extra }; },
    paint(p, view, f, layer) {
      if (layer === 'back') deco(p, view, f, 'under');
      shiftPaint(base, p, view, f, layer, 0, extra);
      deco(p, view, f, layer);
    },
    fx: (p, view, f) => { shiftFx(p, view, f); fx?.(p, view, f); },
  };
}

export function addR131BikeArt(ART, kit, put) {
  const { seg, poly, box, rgba, shade, twinkle, wheel } = kit;
  // ママチャリ: さすべえの 水玉の かさ（人の 上）・かごに ネギと 大根と パン
  const E = 12;
  const umbrella = (p, cx, top, f, tilt) => {
    for (let j = 0; j < 7; j++) { const hw = 3 + j * 2.2; p.hline(Math.round(cx - hw + tilt * j * 0.3), Math.round(cx + hw + tilt * j * 0.3), top + j, j === 6 ? '#c83a6a' : '#ff7ab0'); }
    for (const [dx, dy] of [[-8, 4], [0, 2], [7, 5], [-3, 5]]) p.ellipse(cx + dx + tilt, top + dy, 1, 0.8, '#ffffff');
    for (let x = -15; x <= 15; x += 5) p.set(cx + x + tilt * 2, top + 7, '#c83a6a');
    p.set(cx, top - 1, '#8a8e9a');
  };
  put('mamachari', tallWrap(ART.mamachari, E, (p, view, f, layer) => {
    if (layer === 'under') {
      const cx = view === 'side' ? 26 : 18;
      seg(p, cx - (view === 'side' ? 10 : 0), E + 22, cx, 6, '#8a8e9a', 1);
      return;
    }
    if (layer !== 'front') return;
    const tilt = [0, 1, 0][f];
    if (view === 'side') {
      umbrella(p, 28, 1 + (f === 1 ? 1 : 0), f, tilt);
      // かごの 中の 大根・パン
      seg(p, 8, E + 18, 11, E + 9, '#f4f4f0', 2); seg(p, 11, E + 9, 12, E + 7, '#5ac85a', 1.2);
      p.ellipse(4, E + 17, 2.4, 1.4, '#d8a058');
      return;
    }
    umbrella(p, 18, 1 + (f === 1 ? 1 : 0), f, 0);
    if (view === 'front') { seg(p, 13, E + 25, 11, E + 18, '#f4f4f0', 2); }
  }, (p, view, f) => {
    // かさの 先から おちる しずく（雨の 日も がんばる）
    const cx = view === 'side' ? 28 : 18;
    for (const s of [-1, 1]) p.ellipse(cx + s * 16, 9 + ((f + (s > 0 ? 1 : 0)) % 3) * 2, 0.8, 1.2, rgba('#8ad0ff', 0.8));
  }));

  // 白バイ: 大きな オートバイ（大きな 風よけ・赤い ランプ・エンジンガード・白い 箱・青い 線）
  put('police_bike', policeBikeArt(kit));

  // 出前バイク: ばねで ゆれる 出前の 台（2だんの おかもち）
  const db = ART.delivery_bike;
  put('delivery_bike', wrapArt(db, {
    deco(p, view, f, layer) {
      if (view === 'front' ? layer !== 'under' : layer !== 'front') return;
      const sw = [0, 1, -1][f];
      const okamochi = (x, y, w) => { box(p, x, y, w, 7, '#c8202c', { r: 1 }); p.hline(x + 1, x + w - 2, y + 2, '#ffd04a'); p.rect(x + w / 2 - 1, y - 2, 2, 2, '#8a8e9a'); };
      if (view === 'side') {
        // 出前の 台（ばね）
        for (let y = 22; y < 30; y += 2) seg(p, 37, y, 41, y + 1, '#c8ccd8', 1);
        seg(p, 39, 22, 40 + sw, 8, '#5a5a66', 1.2);
        okamochi(34 + sw, 3, 12); okamochi(34 + sw, 11, 12);
        return;
      }
      if (view === 'back') { okamochi(12 + sw, 3, 12); okamochi(12 + sw, 11, 12); seg(p, 18, 22, 18 + sw, 18, '#5a5a66', 1.2); }
      else { okamochi(12 + sw, 1, 12); }
    },
    fx(p, view, f) { const x = view === 'side' ? 40 : 18; for (let i = 0; i < 2; i++) p.ellipse(x + i * 2 + f, 1 + (f % 2), 1, 0.8, rgba('#ffffff', 0.6)); },
  }));

  // 三輪車: ハンドルの リボン・うしろの おもちゃの かご・高い 旗
  const tc = ART.tricycle;
  put('tricycle', wrapArt(tc, {
    deco(p, view, f, layer) {
      const wv = [0, 1, -1][f];
      if (view === 'side') {
        if (layer === 'under') { seg(p, 40, 44, 42, 10, '#8a8e9a', 1); poly(p, [[42, 10], [50, 12 + wv], [42, 15]], '#ffd04a'); return; }
        if (layer !== 'front') return;
        box(p, 34, 35, 9, 6, '#f2c632', { r: 1 }); for (let x = 35; x < 42; x += 2) p.vline(x, 36, 39, '#c89a2a');
        p.ellipse(36, 34, 1.6, 1.6, '#e8443a'); p.rect(39, 32, 3, 3, '#3a8ad8');
        for (let i = 0; i < 4; i++) { p.set(19 + i, 24 + i * 0.4 + wv * (i / 3), ['#ff6a9a', '#ffd04a', '#5ac8ff', '#5ac85a'][i]); p.set(19 + i, 25 + i * 0.4 + wv * (i / 3), ['#ff6a9a', '#ffd04a', '#5ac8ff', '#5ac85a'][i]); }
        return;
      }
      if (layer === 'under') { seg(p, 26, 46, 27, 10, '#8a8e9a', 1); poly(p, [[27, 10], [34, 12 + wv], [27, 15]], '#ffd04a'); return; }
      if (layer !== 'front') return;
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.set(18 + s * (10 + i * 0.5), 24 + i + wv * (i / 3), ['#ff6a9a', '#ffd04a', '#5ac8ff', '#5ac85a'][i]);
      if (view === 'back') { box(p, 12, 38, 12, 6, '#f2c632', { r: 1 }); p.ellipse(15, 37, 1.6, 1.6, '#e8443a'); p.rect(19, 35, 3, 3, '#3a8ad8'); }
    },
    fx(p, view, f) { if (f === 1) p.set(view === 'side' ? 17 : 8, 21, rgba('#ffe070', 0.9)); },
  }));

  // 金色のふわふわ雲: 瑞雲（くるくる まいた 金の 雲の 頭）・光の すじ
  put('gold_cloud', auspiciousCloudArt(kit));
}

function policeBikeArt(kit) {
  const { seg, poly, box, rgba, shade, wheel } = kit;
  const W = '#f4f4f8', BL = '#3a64c8', G = 50, R = 6.5;
  const side = (p, f, layer) => {
    if (layer === 'back') { seg(p, 30, 33, 32, 40, '#3a3a46', 1.6); return; }
    for (const x of [10, 45]) { p.ellipse(x, G - R, R + 0.8, R + 0.8, '#1e1c26'); wheel(p, x, G - R, R, f, { rim: '#c8ccd8', spokes: true }); }
    // エンジン と マフラー
    box(p, 20, 35, 14, 8, '#8a8e9a', { r: 1 }); for (let x = 22; x < 33; x += 2) p.vline(x, 36, 41, '#c8ccd8');
    seg(p, 30, 43, 50, 41, '#c8ccd8', 1.6);
    // フレーム・タンク・いす
    seg(p, 10, G - R, 16, 26, '#5a5a66', 2); seg(p, 45, G - R, 38, 33, '#5a5a66', 1.6);
    poly(p, [[18, 28], [32, 27], [34, 33], [20, 34]], W); p.hline(19, 31, 31, BL);
    box(p, 31, 27, 12, 3, '#2a2630', { r: 1 });
    // うしろの 白い 箱 と 赤い ランプ・アンテナ
    box(p, 38, 27, 11, 9, W, { r: 1 }); p.hline(39, 47, 31, BL);
    p.rect(46, 22, 3, 4, f === 1 ? '#ff5a5a' : '#a81e1e'); seg(p, 49, 27, 51, 12, '#5a5a66', 0.8);
    // 大きな 風よけ（前）・赤い ランプ・ライト
    poly(p, [[7, 34], [9, 24], [18, 22], [20, 34]], W); p.hline(8, 19, 30, BL);
    poly(p, [[10, 23], [12, 15], [16, 15], [18, 22]], 'rgba(200,235,255,0.7)');
    p.rect(11, 14, 3, 2, f === 1 ? '#ff5a5a' : '#a81e1e');
    p.ellipse(7, 31, 1.6, 1.6, '#fff6c0');
    // エンジンガード
    for (let a = 0; a <= 8; a++) { const ang = Math.PI * 0.6 + (a / 8) * Math.PI * 0.8; p.set(20 + Math.cos(ang) * 5, 38 + Math.sin(ang) * 5, '#c8ccd8'); }
  };
  const face = (p, f, layer, back) => {
    const cx = 18;
    if (layer === 'back') { if (!back) { seg(p, cx - 11, 22, cx + 11, 22, '#2a2630', 1.6); } return; }
    p.ellipse(cx, G - R, 2.6, R, '#1e1c26'); p.vline(cx, G - R * 2 + 1, G - 1, '#5a5a66');
    // エンジンガード（よこに 張り出す）
    for (const s of [-1, 1]) { seg(p, cx + s * 5, 34, cx + s * 11, 37, '#c8ccd8', 1.2); seg(p, cx + s * 11, 37, cx + s * 9, 42, '#c8ccd8', 1.2); }
    if (back) {
      for (const s of [-1, 1]) { box(p, cx + s * 11 - 4, 27, 8, 9, W, { r: 1 }); p.hline(cx + s * 11 - 3, cx + s * 11 + 3, 31, BL); }
      box(p, cx - 4, 32, 8, 5, W, { r: 1 }); p.rect(cx - 2, 33, 4, 2, '#e04040');
      p.rect(cx - 1, 22, 3, 3, f === 1 ? '#ff5a5a' : '#a81e1e');
      seg(p, cx - 11, 23, cx + 11, 23, '#2a2630', 1.6);
      return;
    }
    poly(p, [[cx - 10, 36], [cx - 9, 25], [cx + 9, 25], [cx + 10, 36]], W);
    p.hline(cx - 9, cx + 9, 32, BL);
    p.ellipse(cx, 30, 2.4, 2, '#fff6c0');
    poly(p, [[cx - 7, 25], [cx - 6, 17], [cx + 6, 17], [cx + 7, 25]], 'rgba(200,235,255,0.55)');
    for (const s of [-1, 1]) { p.rect(cx + s * 8 - 1, 22, 3, 2, f === 1 ? (s < 0 ? '#ff5a5a' : '#a81e1e') : (s < 0 ? '#a81e1e' : '#ff5a5a')); seg(p, cx + s * 10, 25, cx + s * 13, 20, '#5a5a66', 0.8); p.rect(cx + s * 13 - 1, 19, 2, 2, '#c8ccd8'); }
  };
  return art({
    sw: 56, fw: 36, frames: 3,
    rider: (view) => (view === 'side' ? seatAt(30, 30, 34) : seatAt(18, 31, 34)),
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else face(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      // ランプの 光
      const pts = view === 'side' ? [[12, 13], [47, 21]] : view === 'front' ? [[10, 21], [26, 21]] : [[18, 21]];
      pts.forEach(([x, y], k) => { if ((f + k) % 2) for (let i = 1; i < 4; i++) { p.set(x - i, y - i, rgba('#ff6a6a', 0.5 - i * 0.1)); p.set(x + i, y - i, rgba('#ff6a6a', 0.5 - i * 0.1)); } });
      if (view === 'side' && f !== 1) p.ellipse(53, 41 - f, 1.6, 1, rgba('#d8d4e0', 0.55));
    },
    shadow: 1.6,
  });
}

// 金色のふわふわ雲 → 瑞雲（くるくる まいた 金の 雲・光の すじ・うしろへ たなびく）
function auspiciousCloudArt(kit) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  const C = '#ffe07a', CD = '#e8a830', CL = '#fff6c8', lift = 8;
  const gOf = (f) => 50 - lift + (f === 1 ? -1 : 0);
  // うずまき（ひだり まき）
  const curl = (p, x, y, r, f) => {
    p.ellipse(x, y, r, r * 0.85, C);
    for (let i = 0; i < 18; i++) { const a = i * 0.55 + f * 0.3, rr = r * (1 - i / 22); p.set(x + Math.cos(a) * rr * 0.8, y + Math.sin(a) * rr * 0.7, CD); }
    p.set(x, y, CL);
  };
  const side = (p, f, layer) => {
    const g = gOf(f);
    if (layer === 'back') {
      // うしろへ たなびく 帯
      for (let x = 30; x < 62; x++) { const t = (x - 30) / 32; const y = g + 2 - t * 4 + Math.sin(x / 4 + f * 2) * 1.2; p.ellipse(x, y, 0.8, 2.6 * (1 - t) + 0.6, t > 0.5 ? CD : C); }
      return;
    }
    p.ellipse(20, g + 3, 16, 4.5, C);
    p.hline(6, 34, g + 7, CD);
    curl(p, 10, g + 1, 5, f); curl(p, 22, g - 1, 5.6, f); curl(p, 32, g + 2, 4.2, f);
  };
  const face = (p, f, layer, back) => {
    const cx = 20, g = gOf(f);
    if (layer === 'back') { if (!back) for (const s of [-1, 1]) for (let i = 0; i < 10; i++) p.ellipse(cx + s * (8 + i * 1.2), g - 2 - i * 1.6, 1.8 - i * 0.12, 1.2, i % 2 ? CD : C); return; }
    p.ellipse(cx, g + 3, 17, 5, C); p.hline(cx - 15, cx + 15, g + 7, CD);
    curl(p, cx - 10, g + 1, 5, f); curl(p, cx, g - 0.5, 5.6, f); curl(p, cx + 10, g + 1, 5, f);
  };
  return art({
    sw: 64, fw: 40, frames: 3,
    rider: (view, f) => standAt(view === 'side' ? 21 : 20, gOf(f) - 2, 1),
    paint(p, view, f, layer) { if (view === 'side') side(p, f, layer); else face(p, f, layer, view === 'back'); },
    fx(p, view, f) {
      const g = gOf(f), w = view === 'side' ? 64 : 40;
      // 光の すじ（下へ）
      for (let i = 0; i < 4; i++) { const x = 8 + i * (view === 'side' ? 7 : 8) + (f % 2); seg(p, x, g + 8, x - 1, g + 11 + (i % 2) * 2, rgba(CL, 0.6)); }
      for (let i = 0; i < 3; i++) twinkle(p, 6 + i * (w / 3) + ((f + i) % 3) * 2, g - 18 + ((i * 5 + f * 3) % 10), rgba('#fff6c8', 0.85));
    },
    shadow: 1.6,
  });
}

// ───────────── 第2だん: 職業の 小さな 車 ─────────────
export function addR131SmallCarArt(ART, kit, put) {
  const { seg, poly, box, rgba, shade, twinkle, wheel } = kit;
  const G = 50;
  const wh = (p, x, r, f, rim = '#c8ccd8', y = G - r) => { p.ellipse(x, y, r + 0.8, r + 0.8, '#1e1c26'); wheel(p, x, y, r, f, { rim, spokes: r > 4 }); };
  const tires = (p, cx, f, dx = 13, h = 6) => { for (const s of [-1, 1]) { p.rect(cx + s * dx - 2, G - h, 5, h, '#22202a'); p.hline(cx + s * dx - 1, cx + s * dx + 1, G - h + 1 + (f % 2) * 2, '#5a5662'); } };

  // リリーフカー: 大きな 野球の ヘルメットの やね・前に 大きな ボール（ぬい目）・チームの 青
  const ball = (p, x, y, r) => {
    p.ellipse(x, y, r, r, '#f8f8f4');
    for (const s of [-1, 1]) for (let i = -4; i <= 4; i++) { const yy = y + i * r / 5; const xx = x + s * (r * 0.55 - Math.abs(i) * 0.35); p.set(xx, yy, '#e04040'); p.set(xx + s, yy - 0.5, '#e04040'); }
  };
  put('relief_car', art({
    sw: 50, fw: 40, frames: 3,
    rider: (view) => (view === 'side' ? seatAt(32, 39, 33) : seatAt(20, 39, 33)),
    paint(p, view, f, layer) {
      const BL = '#2a7ae0';
      if (view === 'side') {
        if (layer === 'back') { box(p, 34, 30, 10, 10, '#1e3a8a', { r: 2 }); return; }
        box(p, 4, 37, 44, 8, BL, { r: 2 }); p.hline(5, 46, 40, '#f4f4f8');
        ball(p, 9, 33, 7);
        // ヘルメットの やね（つばが 前）
        seg(p, 22, 37, 23, 20, '#c8ccd8', 1); seg(p, 44, 37, 44, 20, '#c8ccd8', 1);
        for (let y = 10; y < 20; y++) { const t = (20 - y) / 10, hw = 13 * Math.sqrt(1 - t * t); p.hline(Math.round(34 - hw), Math.round(34 + hw), y, y < 12 ? shade(BL, 0.25) : BL); }
        box(p, 14, 19, 12, 2, '#1e3a8a', { r: 0 });
        p.ellipse(38, 15, 2.4, 2.4, '#f4f4f8'); p.set(38, 15, '#e04040');
        for (const x of [12, 42]) wh(p, x, 4, f, '#f4f4f8');
        return;
      }
      const cx = 20;
      if (layer === 'back') { box(p, cx - 7, 28, 14, 10, '#1e3a8a', { r: 2 }); return; }
      tires(p, cx, f, 14, 5);
      box(p, cx - 16, 37, 32, 9, BL, { r: 2 }); p.hline(cx - 15, cx + 14, 40, '#f4f4f8');
      for (const s of [-1, 1]) seg(p, cx + s * 14, 37, cx + s * 14, 20, '#c8ccd8', 1);
      for (let y = 9; y < 20; y++) { const t = (20 - y) / 11, hw = 17 * Math.sqrt(1 - t * t); p.hline(Math.round(cx - hw), Math.round(cx + hw), y, y < 11 ? shade(BL, 0.25) : BL); }
      if (view === 'front') { box(p, cx - 15, 19, 30, 2, '#1e3a8a', { r: 0 }); ball(p, cx, 41, 5); }
      else { p.ellipse(cx, 14, 3, 3, '#f4f4f8'); p.set(cx, 14, '#e04040'); for (const s of [-1, 1]) p.rect(cx + s * 12 - 1, 39, 3, 2, '#e04040'); }
    },
    fx(p, view, f) { const w = view === 'side' ? 50 : 40; for (let i = 0; i < 3; i++) p.set(4 + ((i * 17 + f * 7) % (w - 8)), 4 + ((i * 3 + f) % 4), rgba(['#ffe070', '#ffffff', '#8ad0ff'][i], 0.85)); },
    shadow: 1.6,
  }));

  // オープンカー（アイドル）: 低い ピンクの オープンカー・ハートの ライト・うしろの ひれ・大きな リボン
  const PK = '#f07ab4', PKL = shade(PK, 0.25), PKD = shade(PK, -0.25);
  put('open_car', art({
    sw: 60, fw: 40, frames: 3,
    rider: (view) => (view === 'side' ? seatAt(34, 40, 32) : seatAt(20, 40, 32)),
    paint(p, view, f, layer) {
      if (view === 'side') {
        if (layer === 'back') { box(p, 37, 32, 7, 9, '#ffffff', { r: 2 }); return; }
        poly(p, [[2, 38], [12, 35], [30, 35], [34, 37], [46, 37], [54, 33], [58, 34], [58, 44], [3, 44]], PK);
        p.hline(4, 56, 38, PKL); p.hline(4, 56, 43, PKD);
        heart(p, 6, 39, 1.8, '#fff0f8');
        heart(p, 22, 40, 2.4, '#ffffff'); heart(p, 22, 40, 1.4, '#ff3a8a');
        seg(p, 30, 35, 27, 28, '#e8ecf4', 1); p.rect(28, 29, 3, 6, 'rgba(220,240,255,0.6)');
        // リボン（うしろ）
        heart(p, 53, 30, 2, '#ffffff'); seg(p, 53, 31, 57, 36 + [0, 1, -1][f], '#ffffff', 1);
        for (const x of [12, 48]) wh(p, x, 5, f, '#f4f4f8');
        return;
      }
      const cx = 20;
      if (layer === 'back') { box(p, cx - 9, 31, 18, 9, '#ffffff', { r: 2 }); return; }
      tires(p, cx, f, 13, 6);
      box(p, cx - 17, 36, 34, 9, PK, { r: 3 }); p.hline(cx - 16, cx + 15, 37, PKL);
      if (view === 'front') {
        for (const s of [-1, 1]) heart(p, cx + s * 11, 39.5, 2, '#fff0f8');
        p.rect(cx - 4, 41, 8, 2, PKD);
        seg(p, cx - 13, 35, cx - 12, 29, '#e8ecf4', 1); seg(p, cx + 13, 35, cx + 12, 29, '#e8ecf4', 1); p.hline(cx - 12, cx + 12, 29, '#e8ecf4');
        p.rect(cx - 11, 30, 23, 2, 'rgba(220,240,255,0.5)');
      } else {
        for (const s of [-1, 1]) { poly(p, [[cx + s * 15, 36], [cx + s * 17, 30], [cx + s * 17, 36]], PK); p.rect(cx + s * 13 - 1, 39, 3, 2, '#e04040'); }
        heart(p, cx, 33, 3, '#ffffff'); heart(p, cx, 33, 1.8, '#ff3a8a');
        seg(p, cx - 2, 35, cx - 5, 41 + [0, 1, -1][f], '#ffffff', 1); seg(p, cx + 2, 35, cx + 5, 41 - [0, 1, -1][f], '#ffffff', 1);
      }
    },
    fx(p, view, f) {
      const w = view === 'side' ? 60 : 40;
      for (let i = 0; i < 4; i++) heart(p, 5 + i * (w / 4) + ((f + i) % 3), 8 + ((i * 7 + f * 4) % 14), 1.4, rgba(i % 2 ? '#ff6ab0' : '#ffd0e8', 0.85));
    },
    shadow: 1.8,
  }));

  // レーシングカート: むき出しの 低い わく・太い うしろの タイヤ・前の バンパー・ゼッケン・うしろの はね
  const KG = '#3ac85a';
  put('kart', art({
    sw: 52, fw: 40, frames: 3,
    rider: (view, f) => (view === 'side' ? seatAt(30, 44 + (f === 1 ? -0.5 : 0), 30) : seatAt(20, 44, 30)),
    paint(p, view, f, layer) {
      if (view === 'side') {
        if (layer === 'back') { box(p, 34, 33, 6, 10, '#2a2630', { r: 2 }); return; }
        p.rect(4, 44, 44, 2, '#3a3a46');
        poly(p, [[1, 43], [6, 38], [20, 38], [24, 43]], KG); p.hline(3, 22, 39, shade(KG, 0.3));
        box(p, 8, 39, 9, 4, '#ffffff', { r: 1 }); p.rect(11, 40, 3, 2, '#2a2630');
        seg(p, 20, 38, 24, 31, '#5a5a66', 1.2); seg(p, 22, 30, 26, 31, '#2a2630', 1.6);
        box(p, 24, 41, 18, 4, KG, { r: 1 });
        // うしろの エンジン・はね
        box(p, 42, 34, 7, 8, '#8a8e9a', { r: 1 }); box(p, 41, 28, 10, 3, KG, { r: 1 }); p.vline(46, 31, 34, '#5a5a66');
        wh(p, 9, 4, f); wh(p, 43, 6, f);
        return;
      }
      const cx = 20;
      if (layer === 'back') { box(p, cx - 4, 32, 8, 10, '#2a2630', { r: 2 }); return; }
      for (const s of [-1, 1]) { p.rect(cx + s * 15 - 3, G - 9, 7, 9, '#22202a'); p.hline(cx + s * 15 - 2, cx + s * 15 + 2, G - 7 + (f % 2) * 3, '#5a5662'); }
      box(p, cx - 12, 41, 24, 4, KG, { r: 1 });
      if (view === 'front') { poly(p, [[cx - 10, 47], [cx + 10, 47], [cx + 7, 41], [cx - 7, 41]], KG); box(p, cx - 4, 42, 8, 4, '#ffffff', { r: 1 }); p.rect(cx - 1, 43, 2, 2, '#2a2630'); seg(p, cx - 5, 36, cx + 5, 36, '#2a2630', 1.6); }
      else { box(p, cx - 13, 27, 26, 3, KG, { r: 1 }); for (const s of [-1, 1]) p.vline(cx + s * 8, 30, 34, '#5a5a66'); box(p, cx - 5, 35, 10, 7, '#8a8e9a', { r: 1 }); }
    },
    fx(p, view, f) {
      if (view === 'side') for (let i = 0; i < 3; i++) p.hline(46 + i, 50 + i + f, 30 + i * 4, rgba('#ffffff', 0.4));
      else if (view === 'back') p.ellipse(20, 47 - f, 1.6 + f * 0.4, 1.2, rgba('#d8d4e0', 0.6));
      else for (const s of [-1, 1]) p.set(20 + s * (19 + f), 40 - f * 2, rgba('#ffffff', 0.5));
    },
    shadow: 1.6,
  }));

  // トロッコ（手こぎ）: 線路の 上の 木の 台・まん中の やぐらと シーソーの ように 動く こぎ棒
  put('trolley', art({
    sw: 46, fw: 40, frames: 3,
    rider: (view, f) => (view === 'side' ? standAt(30, 40, 1) : standAt(20, 40, 1)),
    paint(p, view, f, layer) {
      const WOOD = '#a8743a', WD = '#7a4a22', IRON = '#5a5a66';
      const k = [-4, 0, 4][f];
      if (view === 'side') {
        if (layer === 'back') return;
        p.hline(0, 45, 47, '#8a8e9a');
        for (let x = -4 + (f % 3) * 2; x < 46; x += 6) p.rect(x, 48, 3, 2, '#6a4a32');
        for (const x of [11, 35]) { p.ellipse(x, 43, 3.4, 3.4, IRON); p.ellipse(x, 43, 1.6, 1.6, '#8a8e9a'); p.set(x + Math.cos(f * 2) * 2.4, 43 + Math.sin(f * 2) * 2.4, '#c8ccd8'); }
        box(p, 3, 38, 40, 4, WOOD, { r: 0 }); for (let x = 7; x < 42; x += 6) p.vline(x, 38, 41, WD);
        // やぐら と こぎ棒
        seg(p, 15, 38, 18, 26, IRON, 1.4); seg(p, 21, 38, 18, 26, IRON, 1.4);
        seg(p, 18 - 9, 26 + k, 18 + 9, 26 - k, '#3a3a46', 1.6);
        for (const s of [-1, 1]) seg(p, 18 + s * 9, 26 - s * k - 2, 18 + s * 9, 26 - s * k + 2, '#c8ccd8', 1.2);
        p.ellipse(18, 26, 1.4, 1.4, '#c8a050');
        return;
      }
      const cx = 20;
      if (layer === 'back') { if (view === 'front') { seg(p, cx - 11, 26 + k * 0.6, cx + 11, 26 + k * 0.6, '#3a3a46', 1.6); } return; }
      for (let y = 44; y < 50; y += 2) p.hline(cx - 16, cx + 16, y + (f % 2), '#6a4a32');
      for (const s of [-1, 1]) { p.vline(cx + s * 11, 42, 49, '#8a8e9a'); p.ellipse(cx + s * 11, 43, 1.6, 3.4, IRON); }
      box(p, cx - 17, 37, 34, 5, WOOD, { r: 0 }); for (let x = cx - 14; x < cx + 16; x += 6) p.vline(x, 38, 41, WD);
      if (view === 'back') { for (const s of [-1, 1]) seg(p, cx + s * 4, 37, cx, 27, IRON, 1.4); seg(p, cx - 11, 26 + k * 0.6, cx + 11, 26 + k * 0.6, '#3a3a46', 1.6); }
    },
    fx(p, view, f) { if (f !== 1) for (let i = 0; i < 2; i++) p.set((view === 'side' ? 44 : 20 + (i ? 12 : -12)) + i, 47 - i, rgba('#ffd04a', 0.8)); },
    shadow: 1.6,
  }));

  // 錬成の石車: ごつごつの 岩の 車体・石の 円ばんの 車輪・光る 錬成じん・岩の とげ
  const ST = '#9a9690', STD = '#6a6660', STL = '#c0bcb4', GL = '#5ab8ff';
  const rockWheel = (p, x, y, r, f) => { p.ellipse(x, y, r, r, STD); p.ellipse(x, y, r - 1.4, r - 1.4, ST); for (let k = 0; k < 6; k++) { const a = k * 1.05 + f * 0.5; p.set(x + Math.cos(a) * (r - 2.2), y + Math.sin(a) * (r - 2.2), STD); } p.ellipse(x, y, 1.4, 1.4, GL); };
  put('rock_cart', art({
    sw: 54, fw: 40, frames: 3,
    rider: (view) => (view === 'side' ? seatAt(30, 36, 33) : seatAt(20, 36, 33)),
    paint(p, view, f, layer) {
      if (view === 'side') {
        if (layer === 'back') { poly(p, [[36, 36], [40, 24], [44, 26], [44, 36]], ST); return; }
        poly(p, [[3, 40], [6, 33], [14, 30], [24, 32], [36, 31], [48, 33], [52, 38], [50, 44], [5, 44]], ST);
        for (const [a, b, c, d] of [[10, 34, 14, 40], [26, 33, 24, 39], [40, 34, 44, 41]]) seg(p, a, b, c, d, STD);
        p.hline(8, 48, 33, STL);
        // 岩の とげ（前）
        poly(p, [[4, 36], [0, 31], [7, 33]], STL); poly(p, [[10, 31], [11, 25], [15, 30]], STL);
        // 錬成じん（光る）
        for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; p.set(27 + Math.cos(a) * 4.4, 38 + Math.sin(a) * 3.6, GL); }
        seg(p, 27, 34.6, 30.6, 40, GL); seg(p, 30.6, 40, 23.4, 40, GL); seg(p, 23.4, 40, 27, 34.6, GL);
        rockWheel(p, 12, 44, 6, f); rockWheel(p, 42, 44, 6, f);
        return;
      }
      const cx = 20;
      if (layer === 'back') { poly(p, [[cx - 8, 34], [cx - 5, 22], [cx + 5, 22], [cx + 8, 34]], ST); return; }
      for (const s of [-1, 1]) { p.ellipse(cx + s * 14, 44, 2.6, 6, STD); p.vline(cx + s * 14, 40, 48, ST); p.rect(cx + s * 14 - 1, 40 + f * 2.5, 2, 2, STL); }
      poly(p, [[cx - 16, 44], [cx - 17, 36], [cx - 11, 31], [cx + 11, 31], [cx + 17, 36], [cx + 16, 44]], ST);
      p.hline(cx - 12, cx + 12, 32, STL);
      for (const s of [-1, 1]) poly(p, [[cx + s * 15, 34], [cx + s * 20, 28], [cx + s * 13, 31]], STL);
      for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; p.set(cx + Math.cos(a) * 4.4, 39 + Math.sin(a) * 3.4, GL); }
    },
    fx(p, view, f) {
      const w = view === 'side' ? 54 : 40;
      for (let i = 0; i < 3; i++) p.set(8 + i * (w / 3) + f * 2, 47 - ((i + f) % 3) * 2, rgba(GL, 0.8));
      if (f === 1) for (let i = 0; i < 3; i++) p.set((view === 'side' ? 27 : 20) + (i - 1) * 3, 33 - i, rgba('#bfe8ff', 0.85));
    },
    shadow: 1.8,
  }));

  // スワンボート: 大きな 白鳥（S の 首・オレンジの くちばし・上がった つばさ）の 船・足もとに 小さな 波
  put('swan_boat', art({
    sw: 56, fw: 40, frames: 3,
    rider: (view, f) => (view === 'side' ? seatAt(30, 38 + (f === 1 ? -0.5 : 0), 32) : seatAt(20, 38, 32)),
    paint(p, view, f, layer) {
      const W = '#f8f8f4', WD = '#d8dce4';
      const bob = f === 1 ? -0.5 : 0;
      if (view === 'side') {
        if (layer === 'back') { poly(p, [[22, 36], [44, 34], [52, 24], [40, 30]], WD); return; }
        poly(p, [[6, 38 + bob], [12, 35], [46, 35], [54, 31], [52, 40], [44, 46], [12, 46]], W);
        p.hline(10, 50, 43, '#a8d8f8');
        // S の 首 と 頭
        for (let i = 0; i <= 12; i++) { const t = i / 12; p.ellipse(10 - Math.sin(t * Math.PI) * 4, 37 - t * 18 + bob, 2.4, 2, W); }
        p.ellipse(7, 18 + bob, 3.6, 3, W);
        poly(p, [[4, 17 + bob], [0, 19 + bob], [4, 20 + bob]], '#f2903a'); p.set(6, 17 + bob, '#1b1330');
        // つばさ（てまえ・羽の すじ）
        poly(p, [[20, 38], [40, 36], [50, 26 + bob], [36, 32]], W);
        for (let k = 0; k < 4; k++) seg(p, 26 + k * 5, 37, 34 + k * 4, 31 - k + bob, WD);
        return;
      }
      const cx = 20;
      if (layer === 'back') return;
      p.ellipse(cx, 41, 17, 6, W); p.hline(cx - 15, cx + 15, 44, '#a8d8f8');
      for (const s of [-1, 1]) poly(p, [[cx + s * 8, 38], [cx + s * 19, 25 + bob], [cx + s * 16, 37]], W);
      if (view === 'front') { for (let i = 0; i <= 4; i++) p.ellipse(cx, 40 - i * 2, 2.4, 2, W); p.ellipse(cx, 30 + bob, 3.6, 3.2, W); poly(p, [[cx - 1.5, 32 + bob], [cx + 1.5, 32 + bob], [cx, 35 + bob]], '#f2903a'); p.set(cx - 2, 29 + bob, '#1b1330'); p.set(cx + 2, 29 + bob, '#1b1330'); }
      else { poly(p, [[cx - 4, 36], [cx + 4, 36], [cx, 31]], W); }
    },
    fx(p, view, f) {
      // 小さな 波
      const w = view === 'side' ? 56 : 40;
      for (let x = 4; x < w - 4; x += 5) p.hline(x + (f % 2) * 2, x + 2 + (f % 2) * 2, 48 + ((x / 5 + f) % 2), rgba('#8ad0ff', 0.7));
    },
    shadow: 1.8,
  }));

  // 車輪つきの海賊船: 木の 船体（へさきが 上がる）・帆柱と どくろの 帆・大ほう・まるい まど
  put('pirate_cart', art({
    sw: 60, fw: 40, frames: 3,
    rider: (view) => (view === 'side' ? seatAt(34, 38, 32) : seatAt(20, 38, 32)),
    paint(p, view, f, layer) {
      const WOOD = '#8a5a32', WD = '#5a3a22', WL = '#b07a48', SAIL = '#f4f0e0';
      const wv = [0, 1, -1][f];
      if (view === 'side') {
        if (layer === 'back') {
          p.rect(41, 8, 2, 30, WD);
          poly(p, [[43, 10], [54, 12 + wv], [55, 26 + wv], [43, 27]], SAIL);
          p.ellipse(49, 17 + wv * 0.5, 2.4, 2.2, '#2a2630'); p.set(48, 17, SAIL); p.set(50, 17, SAIL);
          seg(p, 47, 21, 51, 23, '#2a2630'); seg(p, 51, 21, 47, 23, '#2a2630');
          poly(p, [[43, 4], [50, 6 + wv], [43, 8]], '#2a2630');
          return;
        }
        poly(p, [[1, 30], [6, 36], [54, 36], [58, 30], [56, 44], [8, 44]], WOOD);
        for (const y of [38, 41]) p.hline(6, 55, y, WD);
        p.hline(5, 56, 36, WL);
        for (const x of [16, 26]) { p.ellipse(x, 39.5, 1.6, 1.6, '#c8a050'); p.set(x, 39.5, '#2a2630'); }
        box(p, 44, 37, 7, 3, '#3a3a46', { r: 1 }); p.rect(42, 38, 2, 1, '#2a2630');
        p.ellipse(3, 30, 1.6, 1.6, '#f2c14e');
        for (const x of [14, 46]) wh(p, x, 5, f, '#c8a050');
        return;
      }
      const cx = 20;
      if (layer === 'back') {
        p.rect(cx - 1, 6, 2, 30, WD);
        poly(p, [[cx - 12, 10], [cx + 12, 10 + wv * 0.5], [cx + 11, 26], [cx - 11, 26]], SAIL);
        p.ellipse(cx, 16, 3, 2.6, '#2a2630'); p.set(cx - 1, 16, SAIL); p.set(cx + 1, 16, SAIL);
        seg(p, cx - 4, 20, cx + 4, 23, '#2a2630'); seg(p, cx + 4, 20, cx - 4, 23, '#2a2630');
        return;
      }
      tires(p, cx, f, 13, 6);
      poly(p, [[cx - 17, 34], [cx + 17, 34], [cx + 14, 45], [cx - 14, 45]], WOOD);
      p.hline(cx - 16, cx + 16, 35, WL); for (const y of [38, 41]) p.hline(cx - 15, cx + 15, y, WD);
      if (view === 'front') { poly(p, [[cx - 3, 34], [cx + 3, 34], [cx, 28]], WOOD); p.ellipse(cx, 31, 1.4, 1.4, '#f2c14e'); }
      else for (const s of [-1, 1]) { p.ellipse(cx + s * 9, 39.5, 1.6, 1.6, '#c8a050'); }
    },
    fx(p, view, f) { const w = view === 'side' ? 60 : 40; for (let x = 4; x < w - 4; x += 6) p.set(x + f * 2, 47 + ((x + f) % 2), rgba('#bfe8ff', 0.7)); },
    shadow: 1.8,
  }));

  // 屋台: 赤ちょうちん（ゆれる）・湯気
  const fc = ART.food_cart;
  put('food_cart', wrapArt(fc, {
    deco(p, view, f, layer) {
      if (layer !== 'front') return;
      const sw = [0, 1, -1][f];
      const lantern = (x, y) => { seg(p, x, y - 4, x + sw, y, '#2a2630', 0.8); p.ellipse(x + sw, y + 3, 2.6, 3.4, '#e8303a'); p.hline(x + sw - 2, x + sw + 2, y, '#2a2630'); p.hline(x + sw - 2, x + sw + 2, y + 6, '#2a2630'); p.set(x + sw, y + 3, '#ffd04a'); };
      if (view === 'side') { lantern(6, 18); lantern(44, 18); box(p, 30, 14, 10, 4, '#f4f0e0', { r: 0 }); p.hline(31, 38, 15, '#c83a3a'); }
      else lantern(view === 'front' ? 5 : 31, 16);
    },
    fx(p, view, f) { const x = view === 'side' ? 26 : 20; for (let i = 0; i < 3; i++) p.ellipse(x + Math.sin(i + f) * 1.5, 12 - i * 3 - f, 1.4 + i * 0.4, 1 + i * 0.3, rgba('#ffffff', 0.55 - i * 0.12)); },
  }));
}

// ───────────── 第2だん: 工事の 車 ─────────────
export function addR131WorkCarArt(ART, kit, put) {
  const { seg, poly, box, rgba, shade, twinkle, wheel } = kit;
  const G = 50, Y = '#f2c632', YD = shade(Y, -0.25);
  // ロードローラー: 前の 大きな 鉄の ローラー・柱の ある 屋根・うしろの 大きな タイヤ・えんとつの けむり
  put('road_roller', art({
    sw: 60, fw: 40, frames: 3,
    rider: (view) => (view === 'side' ? seatAt(36, 37, 33) : seatAt(20, 37, 33)),
    paint(p, view, f, layer) {
      if (view === 'side') {
        if (layer === 'back') { seg(p, 27, 36, 27, 14, '#3a3a46', 1.2); box(p, 40, 28, 6, 9, '#3a3a46', { r: 1 }); return; }
        // 前の ローラー（回る すじ）
        p.ellipse(12, 41, 9.5, 9.5, '#5a5a66'); p.ellipse(12, 41, 8, 8, '#8a8e9a');
        for (let k = 0; k < 4; k++) { const a = k * (Math.PI / 2) + f * 0.5; seg(p, 12, 41, 12 + Math.cos(a) * 7, 41 + Math.sin(a) * 7, '#6a6a76', 1); }
        p.ellipse(12, 41, 2.4, 2.4, Y);
        poly(p, [[6, 30], [20, 30], [22, 36], [4, 36]], Y); p.hline(6, 19, 31, shade(Y, 0.25));
        // 車体
        box(p, 20, 34, 34, 9, Y, { r: 2 }); p.hline(21, 52, 38, '#2a2630');
        box(p, 22, 28, 12, 6, YD, { r: 1 }); for (let x = 24; x < 33; x += 2) p.vline(x, 29, 32, shade(Y, -0.45));
        // 屋根と 柱
        box(p, 25, 12, 28, 3, Y, { r: 1 }); p.hline(26, 51, 12, shade(Y, 0.25));
        seg(p, 51, 34, 51, 15, '#3a3a46', 1.2);
        // えんとつ
        p.rect(23, 18, 3, 10, '#3a3a46'); p.rect(22, 17, 5, 2, '#5a5a66');
        // うしろの 大きな タイヤ
        p.ellipse(46, 44, 6.6, 6.6, '#1e1c26'); wheel(p, 46, 44, 5.6, f, { rim: Y, spokes: false });
        p.rect(54, 38, 2, 2, '#e04040');
        return;
      }
      const cx = 20;
      if (layer === 'back') { for (const s of [-1, 1]) seg(p, cx + s * 13, 36, cx + s * 13, 14, '#3a3a46', 1.2); return; }
      box(p, cx - 17, 9, 34, 3, Y, { r: 1 });
      if (view === 'front') {
        // 横に 長い ローラー
        box(p, cx - 18, 38, 36, 11, '#8a8e9a', { r: 3 });
        for (let x = cx - 16 + (f % 3); x < cx + 17; x += 3) p.vline(x, 39, 47, '#6a6a76');
        p.rect(cx - 15, 32, 30, 6, Y); p.hline(cx - 14, cx + 13, 33, shade(Y, 0.25));
        for (const s of [-1, 1]) p.ellipse(cx + s * 10, 35, 1.6, 1.4, '#fff6c0');
      } else {
        for (const s of [-1, 1]) { p.rect(cx + s * 13 - 3, G - 9, 7, 9, '#1e1c26'); p.hline(cx + s * 13 - 2, cx + s * 13 + 2, G - 7 + (f % 2) * 3, '#3a3a46'); }
        box(p, cx - 11, 33, 22, 10, Y, { r: 2 }); p.hline(cx - 10, cx + 9, 37, '#2a2630');
        for (const s of [-1, 1]) p.rect(cx + s * 8 - 1, 39, 3, 2, '#e04040');
        p.rect(cx - 14, 14, 3, 10, '#3a3a46');
      }
    },
    fx(p, view, f) {
      const x = view === 'side' ? 24 : 7, y = view === 'side' ? 15 : 12;
      for (let i = 0; i < 3; i++) p.ellipse(x + i * 1.5 + f, y - i * 3 - f, 1.4 + i * 0.6, 1.1 + i * 0.4, rgba(i ? '#c8c4d0' : '#8a8690', 0.65 - i * 0.12));
    },
    shadow: 1.9,
  }));

  // 高所作業車: 白い トラックから のびる うで（2本の ブーム）と かご。人は かごの 中で 上がったり 下がったり
  const base = truckArt(kit, { len: 64, cab: '#f4f4f8', cabStripe: '#f2903a', cargo(p, view, f, layer) {
    if (view === 'side' && layer === 'front') { p.rect(22, 38, 40, 4, '#d8dce4'); box(p, 44, 32, 12, 6, '#f2903a', { r: 1 }); for (const x of [26, 60]) { p.rect(x, 42, 2, 6, '#5a5a66'); p.rect(x - 1, 47, 4, 1, '#3a3a46'); } }
    if (view === 'back' && layer === 'front') { box(p, 4, 32, 32, 13, '#e8e8f0', { r: 2 }); for (const s of [-1, 1]) p.rect(20 + s * 13 - 1, 38, 3, 2, '#e04040'); p.hline(5, 34, 35, '#f2903a'); }
  } });
  const up = [0, -2, -1];
  const bucketAt = (view, f) => (view === 'side' ? [34, 15 + up[f]] : [20, 15 + up[f]]);
  put('lift_truck', {
    ...base,
    size: (view) => { const [w] = base.size(view); return [w, 52]; },
    rider: (view, f) => { const [x, y] = bucketAt(view, f); return standAt(x, y + 6, 1, 34); },
    paint(p, view, f, layer) {
      base.paint(p, view, f, layer);
      const [bx, by] = bucketAt(view, f);
      if (layer === 'back') {
        // うで（くの字）
        if (view === 'side') { seg(p, 50, 33, 58, 22 + up[f], '#e8e8f0', 2.4); seg(p, 58, 22 + up[f], bx + 4, by + 7, '#e8e8f0', 2.4); p.ellipse(58, 22 + up[f], 1.8, 1.8, '#f2903a'); }
        else seg(p, 20, 30, bx, by + 7, '#e8e8f0', 2.6);
        return;
      }
      // かご（人の 前）
      box(p, bx - 7, by, 14, 7, '#f2903a', { r: 1 });
      p.hline(bx - 7, bx + 6, by, '#ffd08a');
      for (let x = bx - 5; x < bx + 6; x += 3) p.vline(x, by + 1, by + 5, '#d8701a');
      // 黄色と 黒の しま
      for (let x = bx - 6; x < bx + 6; x += 2) p.set(x, by + 6, (x / 2) % 2 ? '#2a2630' : '#ffd04a');
    },
    fx(p, view, f) {
      base.fx?.(p, view, f);
      const [bx, by] = bucketAt(view, f);
      if (f === 1) twinkle(p, bx + 9, by - 2, rgba('#fff6c0', 0.85));
    },
  });
}

// ───────────── 第2だん: 蒸気機関車・子どもの竜・黄色い雲 ─────────────
export function addR131MoreArt(ART, kit, put) {
  const { seg, poly, box, rgba, shade, twinkle, wheel } = kit;
  const G = 50;
  // 蒸気機関車: 長い ボイラー・えんとつ・大きな 赤い 動輪と 動く ロッド・運転室・うしろの 石炭車・線路（前から タイヤが 見えない）
  const BK = '#2a2630', BKL = '#3a3640', RED = '#c83a3a', BR = '#c8a050';
  const rails = (p, f, w) => { for (let x = 0; x < w; x++) { p.set(x, G, (x * 7) % 5 ? '#7a7264' : '#a89c8a'); p.set(x, G + 1, '#6a6254'); } for (let x = -6 + ((3 - f) % 3) * 2; x < w; x += 6) p.rect(x, G - 1, 4, 1, '#6a4a32'); p.hline(0, w - 1, G - 2, '#d8dce4'); };
  put('steam_train', trainDepth(kit, art({
    sw: 92, fw: 40, frames: 3,
    rider: (view) => (view === 'side' ? { x: 60 - 16, y: 12, crop: 18, frame: 0 } : { x: 4, y: 7, crop: 18, frame: 0 }),
    paint(p, view, f, layer) {
      if (view === 'side') {
        if (layer === 'back') { p.rect(54, 16, 13, 14, '#1a1620'); return; }
        rails(p, f, 92);
        // 石炭車（うしろ）
        box(p, 72, 26, 19, 16, BK, { r: 1 }); p.hline(73, 90, 34, RED);
        for (let x = 73; x < 91; x += 2) p.ellipse(x, 25 - ((x * 3) % 3) * 0.6, 1.6, 1.4, '#1a1a22');
        for (const x of [77, 86]) { p.ellipse(x, G - 5, 3.4, 3.4, '#1e1c26'); p.ellipse(x, G - 5, 1.6, 1.6, RED); }
        p.rect(69, 36, 4, 2, '#5a5a66');
        // 運転室
        box(p, 52, 12, 18, 30, BK, { r: 1 }); box(p, 50, 10, 22, 3, BKL, { r: 1 });
        clear(p, 54, 16, 13, 14); p.hline(54, 66, 16, rgba('#c8e0ff', 0.4));
        p.hline(52, 69, 34, RED);
        // ボイラー と えんとつ・ドーム
        box(p, 6, 22, 47, 14, BKL, { r: 4 }); p.hline(8, 50, 23, '#5a5660');
        for (const x of [16, 28, 40]) p.vline(x, 22, 35, BR);
        box(p, 10, 12, 6, 10, BK, { r: 1 }); box(p, 8, 10, 10, 3, BKL, { r: 1 });
        p.ellipse(30, 21, 4, 3, BR); p.ellipse(42, 21, 3, 2.4, BKL);
        p.ellipse(4, 26, 2, 2, '#fff6c0');
        // 台わく・動輪・ロッド
        p.rect(4, 36, 66, 3, BK);
        const R = 6.2;
        for (const x of [24, 38, 52]) { p.ellipse(x, G - R, R + 0.6, R + 0.6, '#1e1c26'); wheel(p, x, G - R, R, f, { rim: RED, hub: '#c8ccd8', spokes: true }); }
        p.ellipse(10, G - 3.5, 3.6, 3.6, '#1e1c26'); p.ellipse(10, G - 3.5, 2, 2, RED);
        const a = f * (Math.PI * 2 / 3);
        const ry = G - R + Math.sin(a) * 3, rx = Math.cos(a) * 3;
        seg(p, 24 + rx, ry, 52 + rx, ry, '#e8ecf4', 1.4);
        seg(p, 24 + rx, ry, 14, G - 6, '#c8ccd8', 1.2);
        // カウキャッチャー
        poly(p, [[0, G - 2], [6, 38], [8, 38], [8, G - 2]], RED);
        return;
      }
      const cx = 20;
      if (layer === 'back') { if (view === 'front') { box(p, cx - 12, 4, 24, 16, BK, { r: 2 }); p.rect(cx - 9, 7, 18, 11, '#1a1620'); } return; }
      for (let k = 0; k < 2; k++) p.hline(cx - 17, cx + 17, G - 1 - k * 2 + (f % 2), '#6a4a32');
      for (const s of [-1, 1]) p.vline(cx + s * 9, G - 4, G, '#8a8e9a');
      if (view === 'front') {
        // まるい 煙室の とびら・ナンバー・ライト・えんとつ
        p.ellipse(cx, 30, 13, 12, BKL); p.ellipse(cx, 30, 10, 9.4, BK);
        for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; p.set(cx + Math.cos(a) * 11.4, 30 + Math.sin(a) * 10.6, BR); }
        box(p, cx - 5, 29, 10, 4, '#e8ecf4', { r: 0 }); p.hline(cx - 3, cx + 2, 30, RED);
        p.ellipse(cx, 21, 2.6, 2.4, '#fff6c0');
        poly(p, [[cx - 15, G - 2], [cx + 15, G - 2], [cx + 10, 40], [cx - 10, 40]], RED);
        for (let x = cx - 12; x < cx + 13; x += 3) p.vline(x, 41, G - 3, shade(RED, -0.3));
        for (const s of [-1, 1]) { p.ellipse(cx + s * 14, 42, 2.4, 6, '#1e1c26'); p.set(cx + s * 14, 40 + (f % 3) * 2, RED); }
      } else {
        box(p, cx - 15, 22, 30, 21, BK, { r: 2 }); p.hline(cx - 14, cx + 13, 32, RED);
        for (let x = cx - 13; x < cx + 14; x += 2) p.ellipse(x, 21 - ((x * 3) % 3) * 0.6, 1.6, 1.4, '#1a1a22');
        for (const s of [-1, 1]) p.rect(cx + s * 11 - 1, 36, 3, 3, '#e04040');
        for (const s of [-1, 1]) { p.ellipse(cx + s * 12, 46, 2, 3.4, '#1e1c26'); p.set(cx + s * 12, 44 + (f % 3) * 1.5, RED); }
      }
    },
    fx(p, view, f) {
      const c = rgba('#f0eef4', 0.75), c2 = rgba('#c8c4d0', 0.65);
      const sx = view === 'side' ? 13 : 20, sy = view === 'side' ? 8 : 2;
      for (let i = 0; i < 4; i++) {
        const x = sx + (view === 'side' ? i * 7 + f * 3 : (i % 2 ? 4 : -4) * (i / 2)), y = sy - i * 1.5 - f * 0.5;
        p.ellipse(x, Math.max(2, y), 3 + i * 1.2, 2.4 + i * 0.6, i % 2 ? c2 : c);
      }
      if (view === 'side') for (let i = 0; i < 2; i++) p.ellipse(4 - i * 2, G - 6 + i, 1.6 + i, 1.2, rgba('#ffffff', 0.5));
    },
    shadow: 2.6,
  }), { roof: '#3a3640', body: '#2a2630', band: '#c83a3a', roofY: 17, panto: false, extra(p, cx, yF, f) { for (let i = 0; i < 3; i++) p.ellipse(cx + (i - 1) * 3, yF - 24 - i * 2 - f, 2 + i * 0.5, 1.4, i % 2 ? '#c8c4d0' : '#e8e6ec'); } }));

  // 子どもの竜: 大きな まくの つばさ（はばたく）・まるい おなか・小さな 火の いき
  const bd = ART.baby_dragon;
  put('baby_dragon', wrapArt(bd, {
    deco(p, view, f, layer) {
      const by = 31 + (view !== 'side' && f === 1 ? -1 : 0);
      const flap = [0, -4, 2][f];
      const wingC = '#7ac88a', wingD = '#4a9a5a';
      const wing = (x, y, dir, span) => {
        const pts = [[x, y], [x + dir * span * 0.5, y - 12 + flap], [x + dir * span, y - 8 + flap], [x + dir * span * 0.85, y - 2 + flap * 0.5], [x + dir * span * 0.55, y + 1], [x + dir * span * 0.3, y + 2]];
        poly(p, pts, wingC);
        for (let k = 1; k <= 3; k++) seg(p, x, y, pts[k][0], pts[k][1], wingD, 1);
      };
      if (view === 'side') {
        if (layer === 'under') { wing(42, by - 6, 1, 22); return; }
        if (layer !== 'front') return;
        wing(38, by - 4, 1, 16);
        return;
      }
      if (layer === 'under') { for (const s of [-1, 1]) wing(32 + s * 6, by - 6, s, 22); return; }
    },
    fx(p, view, f) {
      if (view === 'back') { for (let i = 0; i < 2; i++) p.set(32 + (i ? 9 : -9) + f, 10 + ((i + f) % 3) * 2, rgba('#c8f0c0', 0.8)); return; }
      if (view !== 'side') { if (view === 'front' && f === 1) for (let i = 0; i < 3; i++) p.ellipse(32 + (i - 1) * 2, 44 + i, 1.4, 1.2, rgba(['#fff0a0', '#ffb040', '#ff6a1c'][i], 0.85)); return; }
      if (f !== 0) for (let i = 0; i < 4; i++) p.ellipse(5 - i * 1.4, 16 + i * 0.6, 1.6 - i * 0.2, 1.2, rgba(['#fff0a0', '#ffb040', '#ff6a1c', '#ff6a1c'][i], 0.85 - i * 0.15));
    },
  }));

  // トロッコ・金のトロッコ: まえ・うしろから 見た 時も、向こうへ のびる 線路と まくらぎ
  for (const id of ['trolley', 'gold_trolley']) {
    const t = ART[id];
    ART[id] = wrapArt(t, {
      deco(p, view, f, layer) {
        if (view === 'side' || layer !== 'under') return;
        const cx = 20;
        for (let y = 22; y <= 49; y++) {
          const t2 = (49 - y) / 27, hw = 11 - t2 * 5;
          if ((y + f) % 3 === 0) p.hline(Math.round(cx - hw - 2), Math.round(cx + hw + 2), y, '#6a4a32');
          p.set(cx - hw, y, '#c8ccd4'); p.set(cx + hw, y, '#c8ccd4');
        }
      },
    });
  }
  // 黄色い雲: 走ると うしろへ くるんと のびる しっぽ（きんの すじ）
  const cl = ART.cloud;
  put('cloud', wrapArt(cl, {
    deco(p, view, f, layer) {
      if (layer !== 'under') return;
      const g = 52 - 2 - 7 + (f === 1 ? -1 : 0) - 1;
      const C = '#ffe070', CD = '#f2b830';
      if (view === 'side') {
        for (let i = 0; i < 14; i++) { const t = i / 13; const x = 44 + t * 8; const y = g + 1 - t * 10 - Math.sin(t * 3 + f) * 1.5; p.ellipse(x, y, 2.6 - t * 1.4, 2.2 - t, i % 2 ? CD : C); }
        p.ellipse(52, g - 10, 2, 2, C); p.ellipse(50, g - 11, 1.2, 1.2, CD);
      } else if (view === 'front') {
        for (let i = 0; i < 10; i++) { const t = i / 9; p.ellipse(28 + t * 4 + Math.sin(t * 4 + f), g - 2 - t * 14, 2.4 - t, 2 - t * 0.8, i % 2 ? CD : C); }
      } else {
        for (let i = 0; i < 8; i++) { const t = i / 7; p.ellipse(20 + Math.sin(t * 5 + f) * 3, g + 4 + t * 4, 3 - t * 1.4, 1.6, i % 2 ? CD : C); }
      }
    },
    fx(p, view, f) { const w = view === 'side' ? 52 : 40; for (let i = 0; i < 3; i++) twinkle(p, 6 + i * (w / 3) + ((f + i) % 3) * 2, 44 + (i % 2) * 2, rgba('#fff6c0', 0.8)); },
  }));
}

// ───────────── 第3だん: のこりの 乗り物（空飛ぶ 物・いす・たのまれごとの 小物・きずな） ─────────────
export function addR131Part3Art(ART, kit, put) {
  const { seg, poly, box, rgba, shade, twinkle, wheel } = kit;
  const G = 50;
  const bobOf = (f) => [0, -1, -0.5][f];

  // 空飛ぶ本: 大きく 開いた 魔法の 本（ページが めくれる・金の かど・しおりの リボン・光る 文字）
  {
    const COV = '#6a3a9a', COVD = '#4a2470', PG = '#fbf6e8', PGD = '#e0d6bc', GD = '#f2c14e';
    const gOf = (f) => 41 + bobOf(f);
    put('book', art({
      sw: 52, fw: 44, frames: 3,
      rider: (view, f) => seatAt(view === 'side' ? 26 : 22, gOf(f) - 1, 33),
      paint(p, view, f, layer) {
        const g = gOf(f), flip = [0, 2, 1][f];
        if (view === 'side') {
          if (layer === 'back') { poly(p, [[27, g], [46, g - 9], [47, g - 6], [28, g + 2]], PG); for (let i = 0; i < 3; i++) seg(p, 28, g, 44 - i * 2, g - 12 - i * 2 - flip, rgba('#fbf6e8', 0.9), 1); return; }
          poly(p, [[5, g - 10], [26, g], [26, g + 3], [4, g - 7]], COV);
          poly(p, [[6, g - 11], [26, g - 1], [26, g + 1], [6, g - 9]], PG);
          for (let x = 9; x < 24; x += 3) p.set(x, Math.round(g - 9 + (x - 6) * 0.45), PGD);
          for (const [x, y] of [[4, g - 8], [25, g + 1]]) p.rect(x, y, 2, 2, GD);
          box(p, 24, g - 1, 5, 4, COVD, { r: 1 }); p.set(26, g, GD);
          // しおりの リボン
          seg(p, 27, g + 3, 29 + [0, 1, -1][f], g + 9, '#e04040', 1.2);
          return;
        }
        const cx = 22;
        if (layer === 'back') {
          // 立ち上がった ページ（人の うしろ）
          for (let i = 0; i < 3; i++) poly(p, [[cx, g - 2], [cx + (i - 1) * 8 + flip, g - 16 - i], [cx + (i - 1) * 8 + 3 + flip, g - 15 - i], [cx + 1, g - 2]], i === 1 ? PG : PGD);
          return;
        }
        poly(p, [[cx - 20, g - 3], [cx, g], [cx + 20, g - 3], [cx + 20, g + 2], [cx, g + 5], [cx - 20, g + 2]], COV);
        poly(p, [[cx - 19, g - 5], [cx, g - 2], [cx + 19, g - 5], [cx + 19, g - 2], [cx, g + 1], [cx - 19, g - 2]], PG);
        for (let k = 0; k < 2; k++) for (const s of [-1, 1]) p.hline(Math.round(cx + s * 4), Math.round(cx + s * 16), g - 3 + k - Math.abs(s), PGD);
        p.vline(cx, g - 2, g + 4, COVD);
        for (const s of [-1, 1]) p.rect(cx + s * 19 - 1, g, 2, 2, GD);
        seg(p, cx, g + 5, cx + [0, 1, -1][f], g + 10, '#e04040', 1.2);
      },
      fx(p, view, f) {
        const g = gOf(f), w = view === 'side' ? 52 : 44;
        // うかぶ 光る 文字（ルーン）
        for (let i = 0; i < 4; i++) { const x = 6 + i * (w / 4) + ((f + i) % 3), y = g - 14 - ((i * 5 + f * 3) % 12); p.hline(x - 1, x + 1, y, rgba('#c8a0ff', 0.85)); p.vline(x, y - 1, y + 1, rgba('#c8a0ff', 0.85)); }
        for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2 + f * 0.2; p.set(w / 2 + Math.cos(a) * 12, g + 8 + Math.sin(a) * 2.4, rgba('#b48aff', 0.6)); }
      },
      shadow: 1.4,
    }));
  }

  // 大きなドローン: 4つの 回る プロペラ（わの ガード）・カメラと 赤い 録画ランプ・光る 線・人は 上に 立つ
  {
    const BD = '#2a2a34', WH = '#f4f4f8', LED = '#5ae8ff';
    const gOf = (f) => 36 + bobOf(f);
    const rotor = (p, x, y, f, flat) => {
      p.ellipse(x, y, 7, flat ? 1.6 : 2.4, 'rgba(200,220,240,0.55)');
      const a = f * 1.2;
      seg(p, x - Math.cos(a) * 6, y - Math.sin(a) * (flat ? 1 : 1.6), x + Math.cos(a) * 6, y + Math.sin(a) * (flat ? 1 : 1.6), '#3a3a46', 1);
      p.ellipse(x, y, 1.2, 1, '#5a5a66');
    };
    put('drone', art({
      sw: 56, fw: 56, frames: 3,
      rider: (view, f) => standAt(28, gOf(f) - 1, 1),
      paint(p, view, f, layer) {
        const g = gOf(f), cx = 28;
        if (layer === 'back') { if (view !== 'side') for (const s of [-1, 1]) { seg(p, cx + s * 6, g + 1, cx + s * 17, g - 3, BD, 1.6); seg(p, cx + s * 17, g - 3, cx + s * 17, g - 5, BD, 1.2); rotor(p, cx + s * 17, g - 6, f, true); } return; }
        // うで と プロペラ
        for (const s of [-1, 1]) { seg(p, cx + s * 6, g + 2, cx + s * 22, g, BD, 1.8); p.vline(cx + s * 22, g - 3, g, BD); rotor(p, cx + s * 22, g - 4, f, view === 'side'); p.set(cx + s * 18, g + 1, s < 0 ? '#ff5a5a' : '#5aff8a'); }
        // 体
        box(p, cx - 9, g - 1, 18, 6, WH, { r: 2 }); p.hline(cx - 8, cx + 7, g + 2, LED);
        box(p, cx - 4, g + 5, 8, 4, BD, { r: 1 }); p.ellipse(cx - (view === 'side' ? 3 : 0), g + 7, 1.6, 1.6, '#5a8ad8'); p.set(cx + 2, g + 6, f === 1 ? '#ff3a3a' : '#8a1a1a');
        // 足
        for (const s of [-1, 1]) { seg(p, cx + s * 5, g + 5, cx + s * 8, g + 11, '#8a8e9a', 1); p.hline(cx + s * 8 - 2, cx + s * 8 + 2, g + 11, '#8a8e9a'); }
      },
      fx(p, view, f) {
        const g = gOf(f);
        for (let i = 0; i < 6; i++) p.set(10 + i * 7 + (f % 2) * 2, g + 15 + ((i + f) % 2), rgba('#d8eeff', 0.6));
        if (f === 1) twinkle(p, 36, g + 6, rgba('#ff8a8a', 0.8));
      },
      shadow: 1.8,
    }));
  }

  // ターボつきスケボー: 絵がらの 板・光る 車輪・うしろの ジェット（ほのお）
  {
    const DK = '#e8443a', DKL = '#ffd04a';
    const gOf = () => 44;
    put('skateboard', art({
      sw: 48, fw: 32, frames: 3,
      rider: (view, f) => standAt(view === 'side' ? 20 : 16, gOf(f), 1),
      paint(p, view, f, layer) {
        const g = gOf(f);
        if (view === 'side') {
          if (layer === 'back') return;
          poly(p, [[5, g - 2], [8, g], [32, g], [35, g - 2], [35, g + 1], [5, g + 1]], DK);
          for (let x = 10; x < 31; x += 4) p.vline(x, g, g, DKL);
          p.hline(8, 32, g - 1, '#3a3a46');
          for (const x of [10, 29]) { p.rect(x - 2, g + 2, 4, 1, '#8a8e9a'); p.ellipse(x, g + 4, 2, 2, '#5ae8ff'); p.set(x + Math.cos(f * 2), g + 4 + Math.sin(f * 2), '#ffffff'); }
          // ジェット
          box(p, 33, g - 7, 9, 6, '#8a8e9a', { r: 2 }); p.rect(41, g - 6, 2, 4, '#3a3a46'); p.hline(34, 40, g - 5, '#c8ccd8'); p.ellipse(34, g - 4, 1, 1.6, '#e04040');
          return;
        }
        const cx = 16;
        if (layer === 'back') { if (view === 'front') { box(p, cx - 4, g - 8, 8, 6, '#8a8e9a', { r: 2 }); p.ellipse(cx, g - 5, 2.4, 2, '#3a3a46'); } return; }
        box(p, cx - 4, g - 1, 8, 3, DK, { r: 1 });
        for (const s of [-1, 1]) { p.ellipse(cx + s * 4, g + 4, 1.4, 2, '#5ae8ff'); p.set(cx + s * 4, g + 3 + (f % 3), '#ffffff'); }
        if (view === 'back') { box(p, cx - 5, g - 9, 10, 7, '#8a8e9a', { r: 2 }); p.ellipse(cx, g - 5.5, 3, 2.6, '#3a3a46'); p.ellipse(cx, g - 5.5, 1.6, 1.4, '#ff9a3a'); }
      },
      fx(p, view, f) {
        const g = gOf(f);
        const fl = ['#ffffff', '#ffd04a', '#ff6a1c'];
        if (view === 'side') for (let i = 0; i < 3; i++) p.ellipse(45 + i * 1.6 + f * 0.6, g - 4, 2.2 - i * 0.5 + (f === 1 ? 0.5 : 0), 1.6 - i * 0.3, rgba(fl[i], 0.9));
        else if (view === 'back') for (let i = 0; i < 3; i++) p.ellipse(16, g - 4 + i * 2 + f, 2 - i * 0.4, 1.6, rgba(fl[i], 0.85));
        else for (let i = 0; i < 2; i++) p.set(16 + (i ? 9 : -9), g - 10 - f * 2, rgba('#ffd04a', 0.8));
        if (view === 'side') for (let i = 0; i < 3; i++) p.hline(40 + i * 2, 46 + i * 2, g - 14 - i * 4, rgba('#ffffff', 0.4));
      },
      shadow: 1.1,
    }));
  }

  // 空飛ぶカード: 大きな 赤い カード（金の ICチップ・うき出した 数字・ホログラム）が かたむいて うかぶ・ポイントの コイン
  {
    const RD = '#d8303a', RDD = '#a81e2a', CHIP = '#f2c14e';
    const gOf = (f) => 40 + bobOf(f);
    put('flying_card', art({
      sw: 48, fw: 44, frames: 3,
      rider: (view, f) => standAt(view === 'side' ? 24 : 22, gOf(f) - 1, 1),
      paint(p, view, f, layer) {
        const g = gOf(f);
        if (view === 'side') {
          if (layer === 'back') return;
          poly(p, [[4, g + 1], [42, g - 3], [44, g], [6, g + 4]], RD);
          p.hline(8, 40, g, shade(RD, 0.2));
          poly(p, [[8, g + 2], [14, g + 1.4], [14, g + 2.6], [8, g + 3]], CHIP);
          return;
        }
        const cx = 22;
        if (layer === 'back') {
          // カードの 面（人の うしろ。上が おく）
          poly(p, [[cx - 20, g + 2], [cx + 20, g + 2], [cx + 15, g - 12], [cx - 15, g - 12]], RD);
          poly(p, [[cx - 11, g - 7], [cx - 5, g - 7], [cx - 5.5, g - 3], [cx - 11.5, g - 3]], CHIP);
          for (let x = cx - 10; x <= cx - 6; x += 2) p.vline(x, g - 6, g - 4, '#c89a2a');
          for (let i = 0; i < 4; i++) p.hline(cx - 13 + i * 7, cx - 9 + i * 7, g - 1, '#f4f0e0');
          p.ellipse(cx + 11, g - 8, 3, 2, 'rgba(200,240,255,0.8)');
          return;
        }
        poly(p, [[cx - 21, g + 2], [cx + 21, g + 2], [cx + 21, g + 4], [cx - 21, g + 4]], RDD);
        p.hline(cx - 20, cx + 20, g + 2, shade(RD, 0.2));
      },
      fx(p, view, f) {
        const g = gOf(f), w = view === 'side' ? 48 : 44;
        // ポイントの コイン（くるくる）
        for (let i = 0; i < 3; i++) { const x = 6 + i * (w / 3) + ((f + i) % 3) * 2, y = g + 8 + (i % 2) * 2 - f; const rx = [2, 0.8, 1.6][(f + i) % 3]; p.ellipse(x, y, rx, 2, rgba('#ffd04a', 0.9)); p.set(x, y, rgba('#c8902a', 0.9)); }
      },
      shadow: 1.5,
    }));
  }

  // 三日月: ねむる 顔の 三日月・ぶらさがる 星・リボン
  {
    const M = '#ffe48a', MD = '#e8b84a';
    const gOf = (f) => 40 + bobOf(f);
    const moon = (p, cx, cy, r, f) => {
      p.ellipse(cx, cy, r, r, M);
      for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const dx = (x + 0.5 - cx) / (r * 0.86), dy = (y + 0.5 - (cy - r * 0.42)) / (r * 0.78);
        if (dx * dx + dy * dy <= 1 && x >= 0 && y >= 0 && x < p.w && y < p.h) p.px[y * p.w + x] = null;
      }
    };
    put('crescent', art({
      sw: 48, fw: 44, frames: 3,
      rider: (view, f) => seatAt(view === 'side' ? 24 : 22, gOf(f) - 2, 33),
      paint(p, view, f, layer) {
        const g = gOf(f), cx = view === 'side' ? 24 : 22;
        if (layer === 'back') return;
        moon(p, cx, g - 6, 15, f);
        // ねむる 顔（下の ほう）
        seg(p, cx - 6, g + 4, cx - 3, g + 5, '#8a5a2a'); seg(p, cx + 3, g + 5, cx + 6, g + 4, '#8a5a2a');
        p.ellipse(cx - 9, g + 4, 1.6, 1, '#ff9ab8'); p.ellipse(cx + 9, g + 4, 1.6, 1, '#ff9ab8');
        seg(p, cx - 1, g + 7, cx + 1, g + 7, '#8a5a2a');
        // 角の リボン
        heart(p, cx - 13, g - 13, 1.6, '#ff7ab0'); p.set(cx - 13, g - 13, '#ffffff');
        // ぶらさがる 星
        for (const [dx, len] of [[-7, 7], [5, 10], [11, 5]]) { const sw = [0, 1, -1][(f + len) % 3]; p.vline(cx + dx, g + 7, g + 7 + len - 3, '#c8ccd8'); poly(p, starPts(cx + dx + sw * 0.6, g + 8 + len, 2.4, sw * 0.2), '#ffe070'); }
      },
      fx(p, view, f) {
        const w = view === 'side' ? 48 : 44;
        for (let i = 0; i < 4; i++) twinkle(p, 4 + i * (w / 4) + ((f + i) % 3), 6 + ((i * 7 + f * 3) % 14), rgba('#fff6c0', 0.8));
        p.ellipse(w - 6, 10 - f, 2 + f * 0.3, 1.2, rgba('#c8d8ff', 0.6)); // Zzz
      },
      shadow: 1.4,
    }));
  }

  // 空飛ぶ玉座: こうもりの つばさと つのの 高い せもたれ・赤い クッション・どくろの かざり・下に むらさきの ほのお
  {
    const PU = '#4a2a6a', PUD = '#2a163e', GD = '#c8a050', RED = '#a81e3a';
    const gOf = (f) => 38 + bobOf(f);
    const wing = (p, x, y, dir, f) => {
      const up = [0, -2, 1][f];
      const pts = [[x, y], [x + dir * 6, y - 10 + up], [x + dir * 14, y - 12 + up], [x + dir * 12, y - 6 + up], [x + dir * 15, y - 3 + up], [x + dir * 10, y], [x + dir * 12, y + 4], [x + dir * 4, y + 3]];
      poly(p, pts, PUD);
      for (const k of [2, 4, 6]) seg(p, x, y, pts[k][0], pts[k][1], '#6a3a8a', 0.8);
    };
    const skull = (p, x, y) => { p.ellipse(x, y, 2, 1.8, '#f4f0e0'); p.set(x - 1, y, '#2a2630'); p.set(x + 1, y, '#2a2630'); p.hline(x - 1, x + 1, y + 2, '#f4f0e0'); };
    put('dark_throne', art({
      sw: 52, fw: 48, frames: 3,
      rider: (view, f) => seatAt(view === 'side' ? 22 : 24, gOf(f) - 1, 33),
      paint(p, view, f, layer) {
        const g = gOf(f);
        if (view === 'side') {
          if (layer === 'back') {
            wing(p, 33, g - 18, 1, f);
            box(p, 30, g - 28, 6, 29, PU, { r: 2 }); p.vline(32, g - 26, g - 2, GD);
            poly(p, [[30, g - 28], [28, g - 34], [32, g - 29]], '#e8e0d0'); poly(p, [[36, g - 28], [38, g - 34], [34, g - 29]], '#e8e0d0');
            return;
          }
          box(p, 10, g - 1, 26, 6, PU, { r: 2 }); p.hline(11, 34, g - 1, RED); p.hline(10, 35, g + 4, GD);
          box(p, 9, g - 6, 4, 7, PU, { r: 1 }); skull(p, 11, g - 7);
          for (const x of [12, 32]) { seg(p, x, g + 5, x - 1, g + 9, PUD, 1.4); p.ellipse(x - 1, g + 9, 1.4, 1, GD); }
          return;
        }
        const cx = 24;
        if (layer === 'back') {
          for (const s of [-1, 1]) wing(p, cx + s * 9, g - 20, s, f);
          box(p, cx - 10, g - 30, 20, 31, PU, { r: 3 }); p.hline(cx - 9, cx + 8, g - 29, GD);
          poly(p, [[cx - 4, g - 30], [cx, g - 36], [cx + 4, g - 30]], GD); p.set(cx, g - 32, '#e04040');
          for (const s of [-1, 1]) poly(p, [[cx + s * 10, g - 28], [cx + s * 13, g - 35], [cx + s * 8, g - 29]], '#e8e0d0');
          box(p, cx - 7, g - 25, 14, 22, RED, { r: 2 });
          return;
        }
        if (view === 'back') { box(p, cx - 10, g - 30, 20, 31, PU, { r: 3 }); skull(p, cx, g - 20); p.hline(cx - 9, cx + 8, g - 8, GD); }
        box(p, cx - 12, g - 1, 24, 6, PU, { r: 2 }); p.hline(cx - 11, cx + 10, g + 4, GD);
        for (const s of [-1, 1]) { box(p, cx + s * 11 - 2, g - 7, 4, 8, PU, { r: 1 }); skull(p, cx + s * 11, g - 8); }
      },
      fxUnder: true,
      fx(p, view, f) {
        const g = gOf(f), cx = view === 'side' ? 22 : 24;
        for (let i = 0; i < 6; i++) { const x = cx - 12 + i * 5, h = 3 + ((i + f) % 3) * 2; p.ellipse(x, g + 9, 1.6, h * 0.5, rgba(['#c88aff', '#8a4ad8'][i % 2], 0.6)); }
        for (let i = 0; i < 2; i++) p.ellipse(cx + (i ? 16 : -16), g - 12 + ((f + i) % 3) * 2, 2, 2, rgba('#6a2a9a', 0.7));
      },
      shadow: 1.6,
    }));
  }

  // キャスターつきのいす: レース用の ゲームの いす（頭あて・しま・ひじかけ・5本の 足の キャスター）・おかしの ふくろ
  {
    const BK = '#2a2630', AC = '#e8443a';
    put('roll_chair', art({
      sw: 36, fw: 34, frames: 3,
      rider: (view) => (view === 'side' ? seatAt(16, 36, 33) : seatAt(17, 36, 33)),
      paint(p, view, f, layer) {
        const casters = (cx, w) => { p.vline(cx, 40, 44, '#8a8e9a'); p.rect(cx - 1, 39, 3, 2, '#5a5a66'); for (const dx of [-w, -w / 2, w / 2, w]) { seg(p, cx, 44, cx + dx, 46, '#3a3a46', 1.2); p.ellipse(cx + dx, 47.5, 1.6, 1.6, '#1e1c26'); p.set(cx + dx + (f - 1), 47, '#8a8e9a'); } };
        if (view === 'side') {
          if (layer === 'back') { box(p, 22, 10, 7, 28, BK, { r: 2 }); p.vline(24, 12, 34, AC); box(p, 21, 8, 9, 6, BK, { r: 2 }); return; }
          box(p, 6, 34, 20, 5, BK, { r: 2 }); p.hline(7, 24, 34, AC);
          box(p, 10, 28, 12, 2, '#3a3a46', { r: 0 }); p.vline(20, 30, 34, '#3a3a46');
          casters(16, 9);
          // おかしの ふくろ（ひじかけに）
          box(p, 4, 25, 5, 6, '#ffd04a', { r: 1 }); p.hline(4, 8, 27, '#e8443a');
          return;
        }
        const cx = 17;
        if (layer === 'back') {
          box(p, cx - 9, 6, 18, 32, BK, { r: 3 }); for (const s of [-1, 1]) p.vline(cx + s * 6, 9, 34, AC);
          box(p, cx - 6, 8, 12, 4, '#3a3a46', { r: 1 });
          for (const s of [-1, 1]) box(p, cx + s * 10 - 2, 14, 4, 20, BK, { r: 1 });
          return;
        }
        if (view === 'back') { box(p, cx - 9, 6, 18, 32, BK, { r: 3 }); for (const s of [-1, 1]) p.vline(cx + s * 6, 9, 34, AC); p.ellipse(cx, 16, 3, 3, AC); p.ellipse(cx, 16, 1.6, 1.6, BK); }
        box(p, cx - 10, 34, 20, 5, BK, { r: 2 }); p.hline(cx - 9, cx + 8, 34, AC);
        for (const s of [-1, 1]) box(p, cx + s * 11 - 1, 27, 3, 8, '#3a3a46', { r: 0 });
        casters(cx, 10);
      },
      fx(p, view, f) {
        // ころころ 回る 音・ほこり
        if (view === 'side') for (let i = 0; i < 2; i++) p.ellipse(30 + i * 3 + f, 46 - i, 1.2 + i * 0.4, 0.9, rgba('#d8d4e0', 0.55));
        else p.ellipse(17 + (f - 1) * 8, 49, 1.4, 0.8, rgba('#d8d4e0', 0.55));
        if (f === 1) p.set(view === 'side' ? 6 : 4, 22, rgba('#ffe070', 0.9));
      },
      shadow: 1.1,
    }));
  }
}

export function addR131Part3bArt(ART, kit, put) {
  const { seg, poly, box, rgba, shade, twinkle, wheel } = kit;
  const G = 50;
  // 大きな買い物カート: あみの かご・赤い 持ち手・子どもの いす・山もりの 買い物（パン・ネギ・バナナ・牛にゅう）・キャスター
  {
    const WR = '#c8ccd8', WD = '#8a8e9a', RD = '#e8443a';
    const goods = (p, x, y) => {
      seg(p, x, y + 2, x + 6, y - 5, '#e8b878', 2); // パン
      seg(p, x + 8, y + 2, x + 10, y - 8, '#7ac860', 1.4); p.rect(x + 9, y - 1, 2, 3, '#f4f4e8'); // ネギ
      for (let k = 0; k < 3; k++) seg(p, x + 13 + k, y + 1, x + 16 + k, y - 3, '#ffe04a', 1.2); // バナナ
      box(p, x + 19, y - 4, 4, 6, '#f4f4f8', { r: 0 }); p.hline(x + 19, x + 22, y - 2, '#3a8ad8'); // 牛にゅう
    };
    put('big_cart', art({
      sw: 50, fw: 36, frames: 3,
      rider: (view, f) => standAt(view === 'side' ? 22 : 18, 38 + (f === 1 ? -0.5 : 0), 1, 34),
      paint(p, view, f, layer) {
        const caster = (x) => { p.vline(x, 44, 46, WD); p.ellipse(x, 47.5, 1.8, 1.8, '#2a2630'); p.set(x + Math.cos(f * 2) * 1.2, 47.5 + Math.sin(f * 2) * 1.2, '#8a8e9a'); };
        if (view === 'side') {
          if (layer === 'back') { goods(p, 6, 25); return; }
          poly(p, [[4, 24], [40, 24], [36, 40], [8, 40]], 'rgba(200,204,216,0.35)');
          for (let x = 5; x < 40; x += 3) seg(p, x, 24, x + (x < 22 ? 3 : -3) * 0.5 + (x - 22) * -0.12, 40, WR, 0.8);
          for (let y = 26; y < 40; y += 3) p.hline(5 + (y - 24) * 0.2, 39 - (y - 24) * 0.25, y, WR);
          p.hline(4, 40, 24, WD); p.hline(8, 36, 40, WD);
          seg(p, 8, 40, 6, 44, WD, 1.2); seg(p, 36, 40, 38, 44, WD, 1.2); p.hline(6, 40, 44, WD);
          seg(p, 40, 24, 46, 18, WD, 1.2); box(p, 44, 16, 4, 3, RD, { r: 1 });
          caster(8); caster(38);
          return;
        }
        const cx = 18;
        if (layer === 'back') { goods(p, cx - 12, 23); if (view === 'back') { seg(p, cx - 14, 18, cx + 14, 18, RD, 2); } return; }
        box(p, cx - 15, 23, 30, 18, 'rgba(200,204,216,0.3)', { r: 1 });
        for (let x = cx - 14; x <= cx + 14; x += 3) p.vline(x, 24, 40, WR);
        for (let y = 26; y < 41; y += 3) p.hline(cx - 14, cx + 14, y, WR);
        p.hline(cx - 15, cx + 15, 23, WD); p.hline(cx - 15, cx + 15, 41, WD);
        if (view === 'front') { box(p, cx - 6, 27, 12, 6, RD, { r: 1 }); p.hline(cx - 5, cx + 4, 28, '#ff8a8a'); }
        for (const s of [-1, 1]) { seg(p, cx + s * 12, 41, cx + s * 12, 44, WD); caster(cx + s * 12); }
      },
      fx(p, view, f) { const w = view === 'side' ? 50 : 36; if (f !== 1) for (let i = 0; i < 2; i++) p.ellipse(w - 4 - i * 3, 47 - i, 1.2, 0.8, rgba('#d8d4e0', 0.55)); if (f === 1) twinkle(p, 6, 14, rgba('#fff6c0', 0.8)); },
      shadow: 1.5,
    }));
  }

  // 大きなシルクハット: 上を 向いて うかぶ 黒い ぼうし（赤い リボン）・中から うさぎの 耳・ひらひら トランプ・はと
  {
    const BK = '#22202a', BKL = '#3a3644', RB = '#c8202c';
    const gOf = (f) => 42 + [0, -1, -0.5][f];
    put('silk_hat', art({
      sw: 44, fw: 40, frames: 3,
      rider: (view, f) => standAt(view === 'side' ? 22 : 20, gOf(f) - 4, 1, 32),
      paint(p, view, f, layer) {
        const g = gOf(f), cx = view === 'side' ? 22 : 20;
        if (layer === 'back') {
          // うさぎの 耳（人の うしろから のぞく）
          for (const s of [-1, 1]) { const t = [0, 1, 0][f]; p.ellipse(cx + 9 * s, g - 16 - t, 1.8, 5, '#f8f8f4'); p.ellipse(cx + 9 * s, g - 16 - t, 0.8, 3.6, '#ffb0c8'); }
          p.ellipse(cx, g - 8, 13, 3, '#14121a');
          return;
        }
        // つつ（上が ひらいた 口）・つば・リボン
        box(p, cx - 12, g - 8, 24, 12, BK, { r: 1 });
        p.vline(cx - 10, g - 7, g + 2, BKL);
        box(p, cx - 12, g - 2, 24, 3, RB, { r: 0 });
        p.ellipse(cx - 13, g - 8, 2, 1.2, BKL); p.ellipse(cx + 13, g - 8, 2, 1.2, BKL);
        p.hline(cx - 13, cx + 13, g - 8, BKL);
        p.ellipse(cx, g + 4.5, 16, 2.4, BK); p.hline(cx - 15, cx + 15, g + 4, BKL);
        poly(p, starPts(cx + 7, g, 1.8, 0), '#f2c14e');
      },
      fx(p, view, f) {
        const g = gOf(f), w = view === 'side' ? 44 : 40;
        // ひらひら トランプ
        for (let i = 0; i < 3; i++) { const x = 4 + i * (w / 3) + ((f + i) % 3) * 2, y = g - 22 + ((i * 7 + f * 4) % 16); p.rect(x, y, 3, 4, rgba('#ffffff', 0.95)); p.set(x + 1, y + 1, rgba(i % 2 ? '#e04040' : '#2a2630', 0.95)); }
        // はと
        const bx = w - 8 + f, by = 8 - f;
        p.ellipse(bx, by, 2, 1.2, rgba('#ffffff', 0.95)); p.set(bx - 1, by - 1 - (f % 2), rgba('#ffffff', 0.9)); p.set(bx + 1, by - 1 - ((f + 1) % 2), rgba('#ffffff', 0.9));
      },
      shadow: 1.4,
    }));
  }

  // お天気の気球: 晴れ・くもり・雨の もようの 気球・かごの 風速計（回る）と 風見どり・小さな すなぶくろ
  {
    const H = 72;
    const gB = 64; // かごの 下
    const balloon = (p, cx, cy, f) => {
      const segs = ['#ffd04a', '#8ad0ff', '#f4f4f8', '#8ad0ff', '#ffd04a'];
      for (let y = cy - 12; y <= cy + 10; y++) {
        const t = (y - cy) / (y < cy ? 12 : 10), hw = (y < cy ? Math.sqrt(1 - t * t) : 1 - t * 0.7) * 16;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) { const k = Math.min(4, Math.floor(((x - cx) / (hw + 0.01) + 1) * 2.5)); p.set(x, y, segs[k]); }
      }
      // たいよう・くも・雨つぶ の しるし
      p.ellipse(cx, cy - 5, 3, 3, '#ff9a3a'); for (let a = 0; a < 8; a++) p.set(cx + Math.cos(a * 0.785 + f * 0.2) * 5, cy - 5 + Math.sin(a * 0.785 + f * 0.2) * 5, '#ff9a3a');
      p.ellipse(cx - 7, cy + 3, 3, 2, '#ffffff'); p.ellipse(cx - 5, cy + 2, 2.4, 2, '#ffffff');
      for (const [dx, dy] of [[6, 2], [8, 5], [5, 6]]) p.vline(cx + dx, cy + dy, cy + dy + 1, '#3a7ad8');
      p.hline(cx - 5, cx + 5, cy + 10, '#c8902a');
    };
    put('weather_balloon', {
      frames: 3,
      size: (view) => [view === 'side' ? 40 : 40, H],
      rider: (view, f) => standAt(20, gB + 4 + [0, -1, -0.5][f], 1, 30),
      paint(p, view, f, layer) {
        const bob = [0, -1, -0.5][f], cx = 20, g = gB + bob;
        if (layer === 'back') {
          balloon(p, cx, 13 + bob, f);
          for (const s of [-1, 1]) seg(p, cx + s * 4, 24 + bob, cx + s * 9, g - 8, '#8a6a4a', 0.8);
          return;
        }
        box(p, cx - 9, g - 8, 18, 9, '#a8743a', { r: 1 });
        for (let x = cx - 7; x < cx + 8; x += 3) p.vline(x, g - 7, g, '#7a4a22');
        p.hline(cx - 9, cx + 8, g - 8, '#c89a5a');
        // 風速計（回る カップ）と 風見どり
        p.vline(cx + 10, g - 18, g - 7, '#8a8e9a');
        const a = f * 2.1;
        for (let k = 0; k < 3; k++) { const b = a + k * 2.09; const x = cx + 10 + Math.cos(b) * 3, y = g - 18 + Math.sin(b) * 1; p.set(x, y, '#5a5a66'); p.ellipse(x, y, 0.9, 0.9, '#c8ccd8'); }
        p.vline(cx - 10, g - 16, g - 7, '#8a8e9a');
        poly(p, [[cx - 13, g - 16], [cx - 8, g - 17], [cx - 7, g - 15]], '#e04040');
        for (const s of [-1, 1]) { p.vline(cx + s * 9, g - 6, g - 3, '#8a8e9a'); p.ellipse(cx + s * 9, g - 2, 1.4, 1.6, '#d8c8a0'); }
      },
      fx(p, view, f) {
        // 雲の 切れはしが 流れる
        for (let i = 0; i < 2; i++) p.ellipse(4 + ((i * 20 + f * 4) % 32), 40 + i * 8, 3, 1.4, rgba('#ffffff', 0.55));
      },
      shadowScale: 1.3,
    });
  }

  // 湯煙の人力車: ほろの ちょうちん・♨ の 旗・ゆげ
  const rk = ART.rickshaw;
  put('rickshaw', wrapArt(rk, {
    deco(p, view, f, layer) {
      if (layer !== 'front') return;
      const sw = [0, 1, -1][f];
      const lantern = (x, y) => { seg(p, x, y - 3, x + sw, y, '#2a2630', 0.8); p.ellipse(x + sw, y + 3, 2.2, 3, '#e8303a'); p.hline(x + sw - 2, x + sw + 2, y, '#2a2630'); p.hline(x + sw - 2, x + sw + 2, y + 6, '#2a2630'); };
      if (view === 'side') {
        lantern(28, 22);
        p.vline(54, 14, 40, '#8a5a32');
        poly(p, [[54, 14], [60, 15 + sw], [60, 24 + sw], [54, 23]], '#f4f0e0');
        p.ellipse(57, 21 + sw, 2, 1.2, '#e8443a'); for (const dx of [-1, 0, 1]) seg(p, 57 + dx, 19 + sw, 57 + dx + 0.5, 17 + sw, '#e8443a', 0.7);
        return;
      }
      lantern(view === 'front' ? 6 : 34, 20);
    },
    fx(p, view, f) { const x = view === 'side' ? 44 : 20; for (let i = 0; i < 3; i++) p.ellipse(x + Math.sin(i + f) * 2 + i, 14 - i * 3 - f, 1.6 + i * 0.4, 1.2 + i * 0.3, rgba('#ffffff', 0.55 - i * 0.12)); },
  }));

  // PTA会長の大三輪車: 大きな「交通安全」の 黄色い 旗・ハンドルの メガホン・うしろの かごの バインダー
  const pt = ART.pta_sanrinsha;
  if (pt) put('pta_sanrinsha', wrapArt(pt, {
    deco(p, view, f, layer) {
      const sw = [0, 1, -1][f];
      const [w] = pt.size(view);
      if (layer === 'under') {
        const x = view === 'side' ? 48 : view === 'front' ? w - 6 : w - 6;
        p.vline(x, 4, 44, '#8a8e9a');
        poly(p, [[x, 4], [x + (view === 'side' ? 8 : -9), 5 + sw], [x + (view === 'side' ? 8 : -9), 16 + sw], [x, 15]], '#ffe04a');
        p.hline(Math.min(x, x + (view === 'side' ? 8 : -9)) + 1, Math.max(x, x + (view === 'side' ? 8 : -9)) - 1, 8 + sw, '#2a8a3a');
        p.hline(Math.min(x, x + (view === 'side' ? 8 : -9)) + 1, Math.max(x, x + (view === 'side' ? 8 : -9)) - 1, 12 + sw, '#2a8a3a');
        return;
      }
      if (layer !== 'front') return;
      if (view === 'side') {
        poly(p, [[9, 28], [14, 26], [14, 32], [9, 30]], '#f4f4f8'); p.ellipse(8, 29, 1.4, 2.4, '#e8e8e0'); p.set(14, 29, '#e04040');
        box(p, 44, 31, 8, 6, '#3a7ad8', { r: 1 }); p.rect(46, 29, 4, 3, '#f4f4e8');
      } else if (view === 'back') { box(p, 14, 34, 12, 7, '#3a7ad8', { r: 1 }); p.rect(17, 32, 6, 3, '#f4f4e8'); }
    },
  }));

  // パンダの雨雲: 大きな 雨雲（かみなり つき）・雨つぶ・小さな にじ
  const pa = ART.panda_amagumo;
  if (pa) put('panda_amagumo', wrapArt(pa, {
    deco(p, view, f, layer) {
      const [w, h] = pa.size(view);
      const cx = w / 2, y = h - 6;
      if (layer === 'under') {
        // うしろの にじ（大きな アーチ）
        const RB = ['#e8443a', '#f2c14e', '#5ac85a', '#3a8ad8'];
        for (let k = 0; k < 4; k++) for (let a = 0; a <= 40; a++) { const ang = Math.PI + (a / 40) * Math.PI; p.set(cx + Math.cos(ang) * (w / 2 - 1 - k), y - 4 + Math.sin(ang) * (h * 0.55 - k), RB[k]); }
        return;
      }
      if (layer !== 'front') return;
      // 下の 白い 雲を 灰色の 雨雲に（大きく ふくらむ）
      for (const [dx, dy, r] of [[-15, 1, 4.6], [-8, -1, 5.4], [0, -2, 5.8], [8, -1, 5.4], [15, 1, 4.6]]) p.ellipse(cx + dx * (w / 40), y + dy, r, r * 0.6, '#8a90a0');
      p.hline(Math.round(cx - w / 2 + 3), Math.round(cx + w / 2 - 4), y + 2, '#5a6070');
      for (const dx of [-8, 6]) p.ellipse(cx + dx, y - 2, 2.4, 1.2, '#aab0c0');
    },
    fx(p, view, f) {
      const [w, h] = pa.size(view);
      for (let i = 0; i < 6; i++) { const x = 6 + i * ((w - 12) / 5), y = h - 3 + ((i + f) % 2); p.vline(Math.round(x), Math.round(y), Math.round(y + 1), rgba('#8ad0ff', 0.9)); }
      if (f === 1) { const x = w / 2 - 8; seg(p, x, h - 6, x - 2, h - 2, rgba('#ffe04a', 0.9)); seg(p, x - 2, h - 2, x + 1, h - 1, rgba('#ffe04a', 0.9)); }
    },
  }));

  // 空飛ぶほうき: しっぽに 黒ねこ・リボン
  const br = ART.broom;
  put('broom', wrapArt(br, {
    deco(p, view, f, layer) {
      if (layer !== 'front') return;
      const g = 52 - 2 - 10 + (f === 1 ? -1 : 0);
      if (view === 'side') {
        const x = 40, y = g - 2;
        p.ellipse(x, y - 1, 2.6, 2, '#2a2630'); p.ellipse(x - 2, y - 4, 2, 1.8, '#2a2630');
        poly(p, [[x - 4, y - 5], [x - 3.6, y - 7.5], [x - 2.6, y - 5.6]], '#2a2630'); poly(p, [[x - 1.6, y - 5.6], [x - 0.6, y - 7.5], [x - 0.2, y - 5]], '#2a2630');
        p.set(x - 3, y - 4, '#ffe04a');
        seg(p, x + 2, y - 1, x + 5, y - 5 - (f % 2), '#2a2630', 1);
        heart(p, 30, g - 1, 1.6, '#ff6ab0');
        return;
      }
      if (view === 'back') { const x = 20, y = g - 6; p.ellipse(x, y, 2.6, 2.2, '#2a2630'); for (const s of [-1, 1]) poly(p, [[x + s * 2.6, y - 1], [x + s * 2, y - 4], [x + s * 0.8, y - 2]], '#2a2630'); }
    },
  }));

  // ハスの葉: 前に さく ハスの 花・水の わ
  const lo = ART.lotus;
  put('lotus', wrapArt(lo, {
    deco(p, view, f, layer) {
      if (layer !== 'front') return;
      const g = 52 - 2 - 3 + (f === 1 ? -1 : 0) - 1;
      const x = view === 'side' ? 6 : 33, y = g - 2;
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [-1.4, -1.4], [1.4, -1.4]]) p.ellipse(x + dx, y + dy, 1.6, 2.2, '#ffb0d0');
      p.ellipse(x, y, 1.2, 1, '#ffe04a');
      seg(p, x, y + 2, x + 1, g + 1, '#2a7a3a', 0.8);
    },
    fx(p, view, f) { const w = view === 'side' ? 44 : 40; for (let k = 0; k < 2; k++) { const r = 6 + ((f + k) % 2) * 6; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; p.set(w / 2 + Math.cos(a) * (r + 10), 49 + Math.sin(a) * 1.6, rgba('#8ad0ff', 0.55)); } } },
  }));

  // 大きなぷるりん: 頭の 上の 小さな 王冠・ぷるぷる しずく・ほっぺ
  const sl = ART.slime;
  put('slime', wrapArt(sl, {
    deco(p, view, f, layer) {
      if (layer !== 'front' || view === 'back') return;
      const [w] = sl.size(view);
      const cx = view === 'side' ? 12 : w / 2;
      for (const s of [-1, 1]) p.ellipse(cx + s * 7, 44, 1.6, 1, '#ff9ab8');
    },
    fx(p, view, f) { const [w] = sl.size(view); for (let i = 0; i < 3; i++) p.ellipse(6 + i * (w / 3) + f * 2, 46 - ((i + f) % 3) * 2, 1, 1.3, rgba('#8ac8ff', 0.75)); },
  }));

  // 闇の翼: 舞い落ちる 黒い 羽・むらさきの 光
  const dw = ART.dark_wings;
  put('dark_wings', wrapArt(dw, {
    deco() {},
    fx(p, view, f) {
      const [w, h] = dw.size(view);
      for (let i = 0; i < 4; i++) { const x = 6 + ((i * 13 + f * 5) % (w - 12)), y = 20 + ((i * 9 + f * 6) % (h - 24)); seg(p, x, y, x + 2, y + 3, rgba('#2a1a3a', 0.85), 1); p.set(x + 1, y + 1, rgba('#8a5ac8', 0.85)); }
    },
  }));
}

export function addR131Part3cArt(ART, kit, put) {
  const { seg, poly, box, rgba, shade, twinkle } = kit;
  // 大玉: 玉の 星もよう・まわりを 回る ジャグリングの ボール
  const bb = ART.big_ball;
  put('big_ball', wrapArt(bb, {
    deco(p, view, f, layer) {
      if (layer !== 'front') return;
      const cy = 52 - 12;
      for (let k = 0; k < 3; k++) { const a = k * 2.1 + f * 0.7; poly(p, starPts(18 + Math.cos(a) * 5, cy + Math.sin(a) * 5, 2, a), '#ffe04a'); }
      p.hline(7, 29, 51, '#c8202c'); p.hline(9, 27, 50, '#f4f0e0');
    },
    fx(p, view, f) {
      for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2 + f * 0.9; p.ellipse(18 + Math.cos(a) * 13, 6 + Math.sin(a) * 4, 1.6, 1.6, rgba(['#e8443a', '#3a8ad8', '#5ac85a'][k], 0.95)); }
    },
  }));
  // ホッピング: ハンドルの 星・すずの ついた リボン・ぽよんと はねる けむり
  const pg = ART.pogo;
  put('pogo', wrapArt(pg, {
    deco(p, view, f, layer) {
      if (layer !== 'front' && !(view === 'back' && layer === 'back')) return;
      const up = [0, 6, 3][f];
      for (const s of [-1, 1]) { poly(p, starPts(16 + s * 7, 30 - up, 2.2, 0), '#ffe04a'); p.ellipse(16 + s * 7, 33 - up + (f % 2), 1, 1, '#f2c14e'); }
    },
    fx(p, view, f) { if (f === 0) for (let i = 0; i < 4; i++) p.ellipse(8 + i * 5, 57 - (i % 2), 1.6, 1, rgba('#e8e0d0', 0.7)); else for (let i = 0; i < 2; i++) twinkle(p, 6 + i * 20, 20 - f * 2, rgba('#ff9ad8', 0.8)); },
  }));
  // 竹とんぼプロペラ: 回る はねの すがた（大きな わ）と 風の うず
  const pr = ART.propeller;
  put('propeller', wrapArt(pr, {
    deco(p, view, f, layer) {
      // 足もとの 小さな つむじ風（風に 乗って 飛ぶ）
      if (layer !== 'front') return;
      const [w] = pr.size(view);
      const R = pr.rider(view, f), cx = R.x + 16, y = Math.min(49, R.y + 41);
      for (let k = 0; k < 3; k++) p.ellipse(cx + Math.sin(f + k) * 1.5, y + 1 - k * 2, 6 - k * 1.6, 1.2, k % 2 ? '#d8eeff' : '#f4fbff');
      if (w) return;
    },
    fx(p, view, f) {
      const [w] = pr.size(view);
      const cx = w / 2;
      for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; p.set(cx + Math.cos(a) * 9, 4 + Math.sin(a) * 1.6, rgba('#f2c14e', 0.45)); }
      for (let k = 0; k < 3; k++) { const y = 46 + k * 2 - f; for (let i = 0; i < 8; i++) { const a = i * 0.8 + f + k; p.set(cx + Math.cos(a) * (6 + k * 3), y, rgba('#d8eeff', 0.55)); } }
    },
  }));
}
