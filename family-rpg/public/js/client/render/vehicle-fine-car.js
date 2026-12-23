// 自動車の なかまの こまかい 絵（機械の どうぐ … vehicle-fine-machine.js）
//   よこ … 左むき。x … マス、じめん y = 50。人の 座る ところは 今の 絵と おなじ
import { shape, at } from './vehicle-fine-kit.js';
import {
  gloss, rubber, pitch, snow, ladder, awning, flag, fan, bandX, black, white, cream, chrome, gold, steel, iron, leather, glass, glassDk, inside, red, lampOn, lampRed, lampOr, lampBl, cloth6, gem6, fineMat, mix, TAU, INK, crest, wave,
  bandY, rr, plate, box, rod, ball, stripe, patch, seam, star, cut, windowHole, pane, sil, wheel, wheelF, headlamp, lamp, text, numberPlate, rivets, arc,
  gpoly, gglass, puff, exhaust, beam, glowDot, speedLines, sparkles, jig,
} from './vehicle-fine-machine.js';

const G = 50;
// 車体の 映りこみ（上は 空の 光、まんなかに 地平線の 暗い 帯、下は じめんの 照り返し）
const shine = (cv, y0, y1, k = 1) => bandY(cv, [[y0, 0.2 * k], [mix(y0, y1, 0.13), 0.02], [mix(y0, y1, 0.22), -0.1], [mix(y0, y1, 0.5), -0.16], [mix(y0, y1, 0.56), -0.34 * k], [mix(y0, y1, 0.74), -0.24], [y1, -0.62 * k]]);

// ───────────── よこ ─────────────
// o: m（車体）, body・cab（かたち）, ride（人の 窓）, panes（ほかの 窓）, wheels [x…], r, w（車輪の 形）, seams, handle [x, y], lampF・lampR [x, y, w, h], under [x0, x1], over(cv, S, id)
export function carSide(cv, S, layer, o) {
  const b = jig(S), g = o.g || G, r = o.r || 5.6, wy = g - r;
  cv.home(0, b);
  if (layer === 'back') {
    if (o.cab) plate(cv, o.cabIn || o.cab, inside, { n: [0.1, 0.1] });
    o.behind?.(cv, S);
    if (o.seat) { const [x, y, h = 14] = o.seat; plate(cv, rr(x, y, 4.6, h, 1.6), o.seatM || leather, { bw: 1.4 }); plate(cv, rr(x + 0.3, y - 4.6, 3.8, 3.8, 1.3), o.seatM || leather, { bw: 1.2 }); }
    return;
  }
  // 車の おなか（車輪の おく）
  const [ux0, ux1] = o.under || [o.wheels[0], o.wheels[o.wheels.length - 1]];
  plate(cv, rr(ux0, wy - 1, ux1 - ux0, r - 0.4, 1), rubber, { n: [0, 0.4], bias: -0.2 });
  let cid = null;
  if (o.cab) { const ys = o.cab.map((p) => p[1]); cid = cv.part({ ol: 'line' }); cv.poly(o.cab, o.cm || o.m, { n: [-0.1, -0.1], tex: shine(cv, Math.min(...ys), Math.max(...ys), 0.7) }); }
  o.cabOver?.(cv, S, cid);
  for (const w of o.panes || []) pane(cv, w, { rim: o.rim || black, rw: 0.55, m: o.gm });
  if (o.ride) windowHole(cv, o.ride, o.rim || black, 0.55);
  o.cabOver2?.(cv, S, cid);
  const ys = o.body.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), id = cv.part({ ol: 'line' });
  cv.poly(o.body, o.m, { n: [-0.05, -0.05], tex: shine(cv, y0, y1, o.sk ?? 1) });
  o.paint?.(cv, S, id);
  for (const s of o.seams || []) seam(cv, id, s);
  // タイヤの まわりの あな と ふち
  for (const x of o.wheels) {
    if (o.arch !== false) { cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(x, wy, r + 1.5, r + 1.5, rubber, { n: [0, 0.3], bias: -0.3 }); stripe(cv, id, arc(x, wy, r + 1.9, r + 1.9, 170, 370, 14), 0.5, o.am || o.m, { n: [-0.1, -0.2], ol: 'soft' }); }
  }
  o.over?.(cv, S, id);
  if (o.handle) for (const [x, y] of o.handle) box(cv, x, y, 2.6, 0.9, o.hm || chrome, { r: 0.4, bw: 0.4 });
  if (o.lampF) { const [x, y, w, h] = o.lampF; lamp(cv, x, y, w, h, lampOn, Math.min(w, h) * 0.45); }
  if (o.lampR) { const [x, y, w, h] = o.lampR; lamp(cv, x, y, w, h, lampRed, Math.min(w, h) * 0.4); }
  cv.home(0, 0);
  for (const x of o.wheels) wheel(cv, x, wy, r, S, o.w);
  cv.home(0, b);
  o.last?.(cv, S, id);
}
// ───────────── 前・うしろ ─────────────
// o: m, cx, roof（やねの y）, sill（まどの 下の y）, hw（車体の 半分の はば）, rw（やねの 半分）, sw（まどの 下の 半分）, bot（車体の 下の y）, win（まど）, tw（タイヤの はば）
export function carEnd(cv, S, layer, o, back) {
  const b = jig(S), g = o.g || G, cx = o.cx || 20, { roof, sill, hw, rw, sw = hw - 1.5, bot = 46.4 } = o, mir = (P) => [...P, ...P.slice().reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [cx + x, y]);
  const win = endWin(o, back);
  if (layer === 'back') {
    cv.home(0, b);
    o.far?.(cv, S, back);
    if (roof !== undefined) plate(cv, mir([[-rw + 1, roof + 1], [-sw + 0.6, sill + 1]].map(([x, y]) => [x, y])), inside, { n: [0, 0] });
    o.behind?.(cv, S, back);
    if (!back && o.seatM !== null) for (const d of o.seats || [0]) plate(cv, rr(cx + d - 6, sill - 10, 12, 12, 2.4), o.seatM || leather, { bw: 1.6 });
    return;
  }
  cv.home(0, 0);
  const tx = o.tx || hw - 3, tw = o.tw ?? 4.6;
  if (o.tw !== 0) for (const d of [-1, 1]) wheelF(cv, cx + d * tx, g, tw, o.th || 9, S, { up: back });
  cv.home(0, b);
  plate(cv, rr(cx - hw + 3, bot - 3, hw * 2 - 6, 4.4, 1), rubber, { n: [0, 0.4], bias: -0.2 });
  let cid = null;
  if (roof !== undefined) {
    cid = cv.part({ ol: 'line' });
    cv.poly(mir(o.cabP || [[-sw, sill + 2], [-rw, roof + 2.6], [-rw + 2.6, roof]]), o.cm || o.m, { n: 'row', cx: 0.5, tex: shine(cv, roof, sill + 2, 0.7) });
    if (win) { if (back && o.dark) pane(cv, win, { rim: o.rim || black, rw: 0.55, m: o.gm }); else windowHole(cv, win, o.rim || black, 0.55); }
  }
  o.cabOver?.(cv, S, cid, back);
  const id = cv.part({ ol: 'line' }), P = back && o.bodyB ? o.bodyB : o.body || [[0, sill], [-sw, sill + 0.4], [-hw, sill + 4.6], [-hw - 0.2, bot - 2], [-hw + 1.6, bot]];
  cv.poly(mir(P), o.m, { n: 'row', cx: 0.62, tex: shine(cv, sill, bot, 0.8) });
  (back ? o.rear : o.face)?.(cv, S, id, cx);
  // ドアミラー
  if (o.mirror !== false && roof !== undefined && !back) for (const d of [-1, 1]) { rod(cv, [[cx + d * (sw - 0.4), sill + 1.2], [cx + d * (sw + 1.8), sill - 0.6]], 0.5, black); plate(cv, rr(cx + d * (sw + 2.9) - 1.7, sill - 2.8, 3.4, 3, 0.9), o.mm || o.m, { bw: 0.8 }); }
  (back ? o.lastB : o.last)?.(cv, S, id, cx);
}
export function endWin(o, back) {
  if (o.roof === undefined || o.noWin) return null;
  const cx = o.cx || 20, { roof, sill, hw, rw, sw = hw - 1.5 } = o, t = o.pt || 1.7;
  if (back && o.winB) return o.winB;
  if (o.winF) return o.winF;
  const L = [[-sw + t + 0.7, sill + 0.4], [-rw + t, roof + 3.2], [-rw + t + 1, roof + 2.4]];
  return [...L, ...L.slice().reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [cx + x, y]);
}
// よく つかう かお: グリル（よこの すじ）・バンパー・プレート
function grille(cv, x, y, w, h, n, o = {}) { plate(cv, rr(x - w / 2, y, w, h, o.r ?? 0.8), o.rim || chrome, { bw: 0.6 }); const id = plate(cv, rr(x - w / 2 + 0.6, y + 0.6, w - 1.2, h - 1.2, 0.5), rubber, { ol: 'none', n: [0, 0.2] }); for (let i = 1; i <= n; i++) if (o.v) stripe(cv, id, [[x - w / 2 + (w * i) / (n + 1), y], [x - w / 2 + (w * i) / (n + 1), y + h]], 0.24, o.m || chrome); else stripe(cv, id, [[x - w / 2, y + (h * i) / (n + 1)], [x + w / 2, y + (h * i) / (n + 1)]], 0.24, o.m || chrome); }
const bumper = (cv, cx, y, hw, m = chrome, h = 2.6) => plate(cv, rr(cx - hw, y, hw * 2, h, 1.1), m, { bw: 1 });
const lamps2 = (cv, cx, dx, y, f) => { for (const d of [-1, 1]) f(cx + d * dx, y, d); };

// ───────────── くみたて ─────────────
export function car(o) {
  return {
    ...(o.size ? { size: o.size } : {}), dim: o.dim, off: o.off, ms: o.ms,
    hopY: jig,
    crop: o.crop,
    win: (v, S) => { const w = v === 'side' ? o.side.ride : endWin({ ...o.end, ...(v === 'back' ? o.endB : {}) }, v === 'back'); const b = jig(S); return w ? [w.map(([x, y]) => [x, y + b])] : o.open ? null : [[[0, 0]]]; },
    paint(cv, v, l, S) { if (v === 'side') carSide(cv, S, l, o.side); else carEnd(cv, S, l, { m: o.side.m, ...o.end, ...(v === 'back' ? o.endB : {}) }, v === 'back'); },
    fx(g, v, S, l) {
      const b = jig(S);
      if (l === 'over' && !o.open) { const w = v === 'side' ? o.side.ride : v === 'back' && o.end.dark ? null : endWin({ ...o.end, ...(v === 'back' ? o.endB : {}) }, v === 'back'); if (w) gglass(g, w.map(([x, y]) => [x, y + b])); }
      o.fx?.(g, v, S, l, b);
    },
  };
}

// ───────────── タクシー（黄色・市松の 帯・屋根の あかり） ─────────────
const yel = gloss('#f6bf2a'), checkB = pitch;
const checker = (cv, id, x0, x1, y, q = 1.1) => { for (let i = 0, x = x0; x < x1; x += q, i++) for (const k of [0, 1]) if ((i + k) % 2 === 0) patch(cv, id, [[x, y + k * q], [x + q, y + k * q], [x + q, y + (k + 1) * q], [x, y + (k + 1) * q]], checkB); };
const taxiSign = (cv, x, y, w) => { plate(cv, rr(x - w / 2 - 0.6, y + 3, w + 1.2, 1.2, 0.4), black); plate(cv, shape([[x - w / 2, y + 3.4], [x - w / 2 + 0.6, y + 0.4], [x, y - 0.3], [x + w / 2 - 0.6, y + 0.4], [x + w / 2, y + 3.4]], 3), lampOn, { n: 'sphere' }); text(cv, x - 1.9, y + 1.4, 'TAXI', '#b03020'); };
const taxi = car({
  crop: () => 24,
  side: {
    m: yel, r: 5.6, wheels: [9.5, 45], w: { k: 'disc', m: chrome, wall: white, n: 8 },
    body: shape([[-2.4, 45], [-2.6, 39.4], [-1, 36.6], [5, 35.2], [13, 34.6], [27, 34.8], [43, 34.6], [52, 35], [56, 36.4], [57, 40], [56.6, 45], [50, 46.6], [27, 46.8], [4, 46.6]], 4),
    cab: shape([[9.6, 36], [13.6, 26], [17, 19.4], [21, 17], [30, 16.4], [38, 17], [42, 20], [46, 28], [48.6, 36]], 4), rim: black,
    ride: rr(16.4, 20.4, 21, 15.4, [4.4, 1.2, 0.5, 0.5]), panes: [[[39.4, 21], [40.8, 21.6], [45.4, 34.4], [39.4, 34.4]]],
    seams: [[[15.4, 35], [15.6, 45]], [[38.6, 35], [38.6, 40], [40, 45]]], handle: [[33.6, 37.4]], lampF: [-2.6, 38, 2.6, 3], lampR: [54.8, 37.8, 2.2, 3.4],
    over(cv, S, id) { checker(cv, id, 15, 39, 40.6); plate(cv, rr(-4, 43, 7, 2.6, 1), chrome, { bw: 0.9 }); plate(cv, rr(52, 43, 6.4, 2.6, 1), chrome, { bw: 0.9 }); box(cv, 11.4, 33.4, 2.6, 2.4, yel, { r: 0.8 }); },
    cabOver(cv) { taxiSign(cv, 27, 11.8, 10); },
  },
  end: {
    roof: 16.4, sill: 38, hw: 18, rw: 13.6, sw: 16.6, 
    face(cv, S, id, cx) { grille(cv, cx, 40.4, 15, 3.6, 3); lamps2(cv, cx, 12.6, 41.6, (x, y) => headlamp(cv, x, y, 2.2, 2)); bumper(cv, cx, 44.2, 18.6); numberPlate(cv, cx, 44.3, '3-15'); },
    cabOver(cv, S, id, back) { taxiSign(cv, 20, 11.6, 11); void back; },
    rear(cv, S, id, cx) { seam(cv, id, [[cx - 13, 39.6], [cx - 13, 43.6], [cx + 13, 43.6], [cx + 13, 39.6]]); checker(cv, id, cx - 9.9, cx + 9.9, 40.2); lamps2(cv, cx, 15, 40, (x, y, d) => { lamp(cv, x - 1.5, y, 3, 2.4, lampRed); lamp(cv, x - 1.5, y + 2.4, 3, 1.3, lampOr); void d; }); bumper(cv, cx, 44.2, 18.6); numberPlate(cv, cx, 44.3, '3-15'); },
  },
  fx(g, v, S, l, b) { if (l === 'under') { if (v === 'side') exhaust(g, S, 58, 45, { r: 0.6, a: 0.6 }); return; } if (v === 'side') { beam(g, -3, 39.6 + b, 12, 3.4); glowDot(g, 27, 13 + b, 6, '#fff0a0', 0.4); } else if (v === 'front') for (const d of [-1, 1]) glowDot(g, 20 + d * 12.6, 41.6 + b, 4.4, '#fff2b0', 0.55); },
});


// ───────────── パトカー（白と 黒の 箱がた・赤い ランプの 棒・星の しるし） ─────────────
const lightBar = (cv, x, y, w, S) => { const on = S.f % 6 < 3; plate(cv, rr(x - w / 2 - 0.6, y + 3.2, w + 1.2, 1.3, 0.4), black); const id = plate(cv, rr(x - w / 2, y, w, 3.6, 1.2), lampRed, { n: 'bevel', bw: 1.2, bias: on ? 0.25 : -0.12 }); patch(cv, id, rr(x - 1.4, y - 0.4, 2.8, 4.4, 0.2), chrome); stripe(cv, id, [[x - w / 2, y + 2.4], [x + w / 2, y + 2.4]], 0.2, lampRed, { bias: -0.6 }); };
const patrol_car = car({
  crop: () => 24,
  side: {
    m: white, r: 5.7, wheels: [9, 50], w: { k: 'alloy', m: steel, n: 6 },
    body: [[-3, 44], [-3.2, 38.2], [-2, 36.6], [8, 35.4], [14, 35], [50, 35], [62, 35.8], [64.6, 37.4], [64.8, 44], [62, 46.6], [0, 46.6]],
    cab: [[9.4, 36], [16.6, 20.6], [18, 18], [20, 17], [43, 17], [45.4, 18.4], [53, 36]], rim: black,
    ride: [[16.4, 35.8], [19.6, 21.4], [21, 20.2], [38.6, 20.2], [38.6, 35.8]], panes: [[[40.8, 20.2], [43.6, 20.4], [49.4, 34.6], [40.8, 34.6]]],
    paint(cv, S, id) { patch(cv, id, [[-5, 40.4], [67, 40.4], [67, 48], [-5, 48]], black, { tex: shine(cv, 38, 47) }); patch(cv, id, [[-5, 34], [8.4, 34], [5.4, 40.6], [-5, 40.6]], black, { tex: shine(cv, 34, 46) }); patch(cv, id, [[53, 34], [67, 34], [67, 40.6], [56, 40.6]], black, { tex: shine(cv, 34, 46) }); stripe(cv, id, [[-5, 40.4], [67, 40.4]], 0.24, gold); },
    seams: [[[15, 35], [15, 45]], [[39.6, 35], [39.6, 45]]], handle: [[34.4, 37.2], [41, 37.2]], lampF: [-3.4, 37.6, 3, 2.8], lampR: [62.4, 37.4, 2.6, 3.4],
    over(cv) { star(cv, 27.2, 40.4, 3.1, gold); plate(cv, rr(-6, 38.4, 2.2, 8, 0.9), chrome); plate(cv, rr(-5, 43.4, 8, 2.8, 1), black, { bw: 0.9 }); plate(cv, rr(59, 43.4, 7.4, 2.8, 1), black, { bw: 0.9 }); box(cv, 12.6, 33.4, 2.8, 2.5, black, { r: 0.8 }); },
    cabOver(cv, S) { lightBar(cv, 31, 12.4, 14, S); rod(cv, [[56, 36], [59, 20 + wave(S.t) * 0.3]], [0.4, 0.24], black); ball(cv, 59.1, 19.6 + wave(S.t) * 0.3, 0.7, 0.7, lampRed); },
  },
  end: {
    roof: 17, sill: 38, hw: 18.4, rw: 14, sw: 16.8, mm: black,
    cabOver(cv, S) { lightBar(cv, 20, 12.4, 19, S); },
    face(cv, S, id, cx) { patch(cv, id, [[0, 39.6], [40, 39.6], [40, 48], [0, 48]], black, { tex: shine(cv, 38, 47), n: [0, 0] }); lamps2(cv, cx, 13.4, 40, (x, y) => lamp(cv, x - 3, y, 6, 2.8, lampOn, 0.8)); grille(cv, cx, 39.8, 13.6, 3.6, 5, { v: true }); star(cv, cx, 38.6, 1.9, gold); bumper(cv, cx, 44, 19, black); numberPlate(cv, cx, 44.1, '1-10'); for (const d of [-1, 1]) plate(cv, rr(cx + d * 6 - 0.9, 39, 1.8, 7.6, 0.8), chrome); },
    rear(cv, S, id, cx) { patch(cv, id, [[0, 41], [40, 41], [40, 48], [0, 48]], black, { tex: shine(cv, 38, 47), n: [0, 0] }); text(cv, cx - 4.4, 38.8, 'POLICE', '#24304a', 1); lamps2(cv, cx, 14.4, 39.6, (x, y) => { lamp(cv, x - 2, y, 4, 3, lampRed); }); bumper(cv, cx, 44, 19, black); numberPlate(cv, cx, 44.1, '1-10'); },
  },
  fx(g, v, S, l, b) { const k = S.f % 6 < 3 ? 1 : -1; if (l === 'under') { const x = v === 'side' ? 31 : 20; glowDot(g, x + k * 4, 13.6 + b, 11, '#ff5a50', 0.6); if (v === 'side') exhaust(g, S, 66, 45.4, { r: 0.5, a: 0.5 }); return; } const x = v === 'side' ? 31 : 20; glowDot(g, x + k * 4, 14 + b, 5, '#ffb0a0', 0.8); if (v === 'side') beam(g, -4, 39 + b, 13, 3.6); else if (v === 'front') for (const d of [-1, 1]) glowDot(g, 20 + d * 13.4, 41.4 + b, 4.6, '#fff2b0', 0.5); },
});

// ───────────── 黒い 高級車（とても 長い・金の すじ・カーテンの 窓・旗） ─────────────
const curtain = (cv, id, x, y, w, h, m, d) => { patch(cv, id, shape([[x, y], [x + d * w, y], [x + d * w * 0.8, y + h * 0.4], [x + d * w * 0.36, y + h * 0.7], [x + d * w * 0.5, y + h], [x, y + h]], 3), m, { ol: 'soft', n: 'row' }); };
const limo = car({
  dim: [126, 94], crop: () => 24,
  side: {
    m: black, r: 5.6, wheels: [9, 80], w: { k: 'wire', m: gold, sc: '#f0c050', sc2: '#fff0b0', n: 12, hub: gold, tw: 1.6 }, sk: 1.3,
    body: shape([[-4, 44], [-4.2, 38.6], [-2.4, 36.2], [4, 35], [14, 34.6], [45, 34.8], [78, 34.6], [88, 35.2], [93, 37], [94.4, 40.6], [94, 45], [86, 46.6], [45, 46.8], [2, 46.6]], 4),
    cab: shape([[10.6, 36], [15, 25], [18, 18.8], [22, 16.8], [45, 16.2], [76, 16.6], [81, 18.6], [84.6, 26], [88, 36]], 4), rim: gold,
    ride: rr(17.4, 20.2, 20.6, 15.6, [4.6, 1, 0.5, 0.5]), panes: [rr(41, 20.4, 12.6, 13.8, 1), rr(56.4, 20.4, 12.6, 13.8, 1), [[71.6, 20.6], [77.6, 21], [80, 24], [82.4, 34.2], [71.6, 34.2]]], gm: glassDk,
    cabOver2(cv, S, id) { const v = cloth6('#7a2c4c'); for (const x of [41.2, 56.6, 71.8]) { const p = cv.partAt(cv.X(x + 2), cv.Y(30)); if (p) { curtain(cv, [p, p + 1, p + 2], x, 20.6, 4.2, 14, v, 1); curtain(cv, [p, p + 1, p + 2], x + 12.2, 20.6, 4.2, 14, v, -1); } } rod(cv, [[19, 17.4], [45, 16.9], [77, 17.2]], 0.36, gold, { ol: 'soft' }); void id; },
    seams: [[[16, 35], [16, 45]], [[39.4, 35], [39.4, 45]], [[55, 35], [55, 45]], [[70.4, 35], [70.4, 45]]], handle: [[34.4, 37], [41.4, 37], [65, 37]], hm: gold, lampF: [-4.4, 37.4, 3, 3.4], lampR: [92, 37.6, 2.4, 3.6],
    paint(cv, S, id) { stripe(cv, id, [[-5, 40.4], [96, 40.4]], 0.4, gold); stripe(cv, id, [[-5, 41.6], [96, 41.6]], 0.16, gold); },
    over(cv, S) { plate(cv, rr(-6, 43, 8.4, 2.8, 1.1), gold, { bw: 1 }); plate(cv, rr(87.6, 43, 8.4, 2.8, 1.1), gold, { bw: 1 }); box(cv, 12.4, 33.2, 2.8, 2.6, black, { r: 0.8 }); rod(cv, [[1.6, 35], [1.6, 26.6]], 0.32, gold); const f = flag(cv, 1.8, 27, 6.4, 4, red, S, { amp: 0.7 }); star(cv, 5, 29, 1.2, gold, { ol: 'none' }); void f; crest(cv, 47.4, 41, 1.05, cloth6('#28489c')); },
  },
  end: {
    roof: 16.6, sill: 38, hw: 18.4, rw: 14, sw: 17, rim: gold,
    face(cv, S, id, cx) { grille(cv, cx, 37, 9.6, 7.4, 6, { v: true, rim: gold, m: gold, r: 1.4 }); star(cv, cx, 35.4, 1.9, gold); for (const d of [-1, 1]) { headlamp(cv, cx + d * 9.4, 40.8, 1.9, 1.9, { rim: gold }); headlamp(cv, cx + d * 14, 40.8, 1.9, 1.9, { rim: gold }); } bumper(cv, cx, 44.2, 19, gold); numberPlate(cv, cx, 44.3, '7-77'); rod(cv, [[cx + 15.6, 38], [cx + 15.6, 30]], 0.32, gold); flag(cv, cx + 15.8, 30.2, 4.6, 3.6, red, S, { amp: 0.5 }); },
    rear(cv, S, id, cx) { stripe(cv, id, [[0, 43.2], [40, 43.2]], 0.34, gold); crest(cv, cx, 40.4, 1.05, cloth6('#28489c')); lamps2(cv, cx, 14.4, 39.4, (x, y) => lamp(cv, x - 2.2, y, 4.4, 2.8, lampRed)); bumper(cv, cx, 44.2, 19, gold); numberPlate(cv, cx, 44.3, '7-77'); },
  },
  fx(g, v, S, l, b) { if (l === 'under') return; if (v === 'side') { beam(g, -5, 39.2 + b, 10, 3.2); sparkles(g, S, [[22, 18, 1.8], [62, 17.4, 1.6, 0.3], [84, 36, 1.8, 0.6]], ['#ffffff', '#ffe9a0']); } else { if (v === 'front') for (const d of [-1, 1]) glowDot(g, 20 + d * 11.7, 40.8 + b, 5, '#fff2b0', 0.5); sparkles(g, S, [[9, 19, 1.7], [31, 37, 1.6, 0.5]], ['#ffffff']); } },
});

// ───────────── 黒い スポーツカー（くさび形・赤い 光の 線・はね・下の 光） ─────────────
const spyM = fineMat({ r: ['#07070f', '#10121e', '#1a1e2e', '#2c344c', '#566488', '#e8f0ff'], th: [-0.28, 0.04, 0.4, 0.68, 0.9], ln: '#05050a' }), neonR = fineMat({ r: ['#a01020', '#e02838', '#ff4a54', '#ff8a8a', '#ffd0c8', '#ffffff'], th: [-0.7, -0.4, 0.2, 0.7, 0.9], ln: '#5a0a18' });
const spy_car = car({
  crop: () => 22,
  side: {
    m: spyM, r: 5.8, wheels: [9.4, 51], w: { k: 'alloy', n: 5, m: fineMat({ r: ['#0c0c14', '#1c1e2a', '#34384a', '#5c647c', '#a0a8c0', '#ffffff'], ln: '#06060c' }), hub: neonR, tw: 1 }, sk: 1.6,
    body: [[-6, 44.6], [-6.4, 42.6], [-3, 40.6], [6, 38.4], [13, 37.8], [18, 38.8], [44, 38.4], [58, 34.6], [65.4, 34.6], [66.4, 37], [65, 43], [62, 46.4], [0, 46.6]],
    cab: shape([[9, 39.6], [17, 29.6], [23, 24.6], [32, 23], [42, 24.4], [50, 28.8], [60, 36.4], [34, 40]], 4), rim: black,
    ride: shape([[15, 39], [19.6, 30.6], [25, 26.6], [32, 25.4], [41.4, 26.6], [42, 30], [41.6, 38.6], [28, 39.2]], 4), panes: [[[44, 27.4], [48.4, 29.8], [54.6, 34.6], [44, 37]]], gm: glassDk,
    seams: [[[17, 39], [16, 44], [20, 45.6]], [[42.4, 38.6], [44, 42], [41, 45.4]]],
    over(cv, S, id) { plate(cv, [[43, 40], [47, 38.4], [46.4, 42], [44.6, 42.6]], rubber, { bw: 0.6 }); stripe(cv, id, [[-4, 43], [17, 43.4], [44, 43.2], [66, 40.4]], 0.34, neonR); plate(cv, [[-5, 41.4], [-1.6, 39.6], [4.4, 38], [2, 40.2]], lampOn, { bw: 0.4 }); lamp(cv, 63.4, 35.4, 2.8, 1.5, neonR); for (const x of [56, 62.6]) rod(cv, [[x, 34.6], [x + 1, 30.6]], 0.7, spyM); plate(cv, [[53, 30.6], [67.6, 28.6], [68.4, 30], [54, 32]], spyM, { bw: 0.7 }); stripe(cv, id, [[26, 40.6], [36, 40.4]], 0.2, chrome); plate(cv, [[-7, 44.4], [4, 45], [4, 46.6], [-6, 46.4]], black, { bw: 0.6 }); plate(cv, rr(65, 42.4, 3.4, 1.8, 0.7), chrome); },
  },
  end: {
    roof: 23.4, sill: 40.4, hw: 19.4, rw: 12, sw: 16.6, pt: 1.4, body: [[0, 40], [-12, 40], [-18, 40.8], [-20.4, 43], [-20, 45.8], [-17, 47]], bot: 46.8, tw: 5.2, th: 8.4,
    face(cv, S, id, cx) { for (const d of [-1, 1]) { plate(cv, [[cx + d * 18.6, 40.4], [cx + d * 9.4, 41.8], [cx + d * 10.6, 43], [cx + d * 18.4, 42.4]], lampOn, { bw: 0.4 }); seam(cv, id, [[cx + d * 5, 40.4], [cx + d * 8, 44]]); plate(cv, [[cx + d * 17.6, 43.6], [cx + d * 11, 44], [cx + d * 12.6, 46], [cx + d * 17, 45.8]], rubber, { bw: 0.5 }); } plate(cv, [[cx - 8.4, 43.2], [cx + 8.4, 43.2], [cx + 6.6, 46], [cx - 6.6, 46]], rubber, { bw: 0.5 }); stripe(cv, id, [[cx - 7, 42.6], [cx + 7, 42.6]], 0.3, neonR); star(cv, cx, 41.5, 1, chrome); },
    rear(cv, S, id, cx) { plate(cv, rr(cx - 16.4, 41.2, 32.8, 1.7, 0.7), neonR, { bw: 0.5 }); plate(cv, [[cx - 12, 43.4], [cx + 12, 43.4], [cx + 10, 46.4], [cx - 10, 46.4]], rubber, { bw: 0.5 }); for (const d of [-1, 1]) { ball(cv, cx + d * 7.6, 45, 1.6, 1.3, chrome); ball(cv, cx + d * 7.6, 45, 0.95, 0.75, pitch, { ol: 'none' }); } numberPlate(cv, cx, 43.2, '0-00', { m: black, col: '#ff6a6a' }); },
    lastB(cv) { for (const d of [-1, 1]) rod(cv, [[20 + d * 12, 38.6], [20 + d * 13, 33.4]], 0.8, spyM); plate(cv, rr(0.4, 30.8, 39.2, 2.6, 1), spyM, { bw: 0.8 }); },
  },
  fx(g, v, S, l, b) { if (l === 'under') { const w = v === 'side' ? 30 : 17, x = v === 'side' ? 30 : 20; g.ell(x, 48.6, w, 2.2, '#ff3848', 0.32, true); g.ell(x, 48.6, w * 0.7, 1.4, '#ff8a8a', 0.4, true); return; } if (v === 'side') { beam(g, -4, 40.4 + b, 11, 2.6, '#e8f4ff'); const p = S.f % 3; g.ell(70.4 + p * 0.6, 43.2 + b, 2.6 - p * 0.4, 0.9, '#ff9a3a', 0.8); g.ell(69.4, 43.2 + b, 1.4, 0.6, '#fff0c0', 0.9); speedLines(g, S, [[58, 27, 7, 0], [62, 38, 6, 0.5]], '#dfe8ff', 0.6); } else if (v === 'front') for (const d of [-1, 1]) glowDot(g, 20 + d * 14, 41.6 + b, 5, '#e8f4ff', 0.5); else { g.ell(20, 41.4 + b, 17, 1.6, '#ff5a5a', 0.35, true); for (const d of [-1, 1]) g.ell(20 + d * 7.6, 45 + b, 1.2, 0.9, '#ffb04a', S.f % 2 ? 0.9 : 0.5); } },
});

// ───────────── オープンカー（ピンクと 白・しっぽの はね・ハート） ─────────────
const pinkM = gloss('#ff7fb0'), heartP = (x, y, s) => { const o = []; for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; o.push([x + 16 * Math.sin(a) ** 3 * s, y - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * s]); } return o; };
const heart = (cv, x, y, s, m) => { cv.part({ ol: 'soft', cast: false }); cv.poly(heartP(x, y, s * 0.062), m, { n: 'sphere' }); };
const hot = gem6('#ff3f7e');
const open_car = car({
  open: true, crop: () => 34,
  side: {
    m: pinkM, r: 5.6, wheels: [10, 49], w: { k: 'disc', m: chrome, wall: snow, n: 5, hub: hot },
    seat: [43, 27, 14], seatM: white,
    behind(cv) { plate(cv, shape([[16, 36], [30, 33], [46, 33], [52, 36], [40, 42], [20, 42]], 3), seatR2, { n: [0, 0.2] }); },
    body: shape([[-3.4, 44], [-3.8, 39], [-1.6, 35.6], [6, 34], [16, 33.6], [22, 34.4], [25, 38], [38, 38.6], [46, 36.6], [49.6, 33.4], [56, 30.4], [64.6, 27.6], [64, 33], [63.4, 40], [62.4, 45], [54, 46.6], [30, 46.8], [4, 46.6]], 4),
    paint(cv, S, id) { patch(cv, id, shape([[15, 40], [30, 41], [48, 38.4], [60, 33], [67, 30], [66, 38], [54, 41.6], [44, 44], [20, 44.4]], 3), white, { tex: shine(cv, 36, 46, 0.8), ol: 'soft' }); stripe(cv, id, shape([[14.6, 40], [30, 41], [48, 38.4], [60, 33], [67, 30]], 3).slice(0, 13), 0.36, chrome); },
    seams: [[[25.6, 38.4], [25.6, 45.4]], [[41, 38.2], [40.6, 45.4]]], handle: [[36.8, 40]],
    over(cv, S, id) { headlamp(cv, -1.4, 38.6, 2.1, 2.3); plate(cv, rr(-6, 42.6, 9, 3, 1.3), chrome, { bw: 1.1 }); plate(cv, rr(57, 42.6, 9, 3, 1.3), chrome, { bw: 1.1 }); lamp(cv, 62.6, 29, 2.2, 5, lampRed, 0.9); heart(cv, 31.6, 41.6, 2.2, hot); void id; rod(cv, [[24.6, 36], [17.6, 24.4]], 0.62, chrome); rod(cv, [[17.6, 24.4], [21.4, 24]], 0.5, chrome); const p = cv.part({ ol: 'none', cast: false }); void p; box(cv, 20, 32.6, 2.6, 2.2, pinkM, { r: 0.8 }); rod(cv, [[26.4, 35.4], [24.4, 33]], 0.5, black); cv.part({ ol: 'line' }); cv.stroke(arc(24, 32.4, 1.3, 3.2, 0, 360, 12), 0.42, white); },
  },
  end: {
    hw: 18, sill: 37.4, sw: 16, bot: 46.4,
    behind(cv, S, back) { plate(cv, rr(4, 30, 32, 14, 3), white, { bw: 1.6 }); if (back) plate(cv, rr(6, 26, 28, 10, 2), inside); },
    body: [[0, 38.4], [-9, 38.2], [-14.6, 37], [-17.6, 38.6], [-18.6, 42], [-18, 46.4]], bodyB: [[0, 38.8], [-12, 38.4], [-15, 34], [-17.6, 28.4], [-18.8, 34], [-18.6, 42], [-17.6, 46.4]],
    face(cv, S, id, cx) { grille(cv, cx, 41, 16.6, 2.6, 2, { r: 1.2 }); lamps2(cv, cx, 13.4, 40.4, (x, y) => headlamp(cv, x, y, 2.4, 2.4)); bumper(cv, cx, 43.6, 19.2, chrome, 3); numberPlate(cv, cx, 44, '8-39'); heart(cv, cx, 39.4, 1.9, hot); seam(cv, id, [[cx - 7, 38.6], [cx - 9, 41]]); seam(cv, id, [[cx + 7, 38.6], [cx + 9, 41]]); },
    last(cv) { const P = [[7.4, 38.6], [9.6, 30], [30.4, 30], [32.6, 38.6]]; cv.part({ ol: 'line', cast: false }); cv.stroke(P, 0.62, chrome); },
    rear(cv, S, id, cx) { patch(cv, id, [[cx - 14, 40], [cx + 14, 40], [cx + 12, 43.6], [cx - 12, 43.6]], white, { ol: 'soft' }); for (const d of [-1, 1]) { ball(cv, cx + d * 16.8, 34.8, 1.2, 2, lampRed); ball(cv, cx + d * 16.8, 38.6, 1.2, 1.5, lampRed); } bumper(cv, cx, 43.6, 19.2, chrome, 3); numberPlate(cv, cx, 44, '8-39'); heart(cv, cx, 40.8, 2.1, hot); cv.part({ ol: 'line' }); cv.poly(shape([[cx - 1, 37.6], [cx - 5, 35.4], [cx - 6, 38], [cx - 5, 40], [cx - 1, 38.6]], 3), hot, { n: 'sphere' }); cv.part({ ol: 'line' }); cv.poly(shape([[cx + 1, 37.6], [cx + 5, 35.4], [cx + 6, 38], [cx + 5, 40], [cx + 1, 38.6]], 3), hot, { n: 'sphere' }); ball(cv, cx, 38.1, 1.2, 1.2, hot); },
  },
  fx(g, v, S, l, b) {
    if (l === 'under') { if (v !== 'side') return; exhaust(g, S, 66, 45, { r: 0.5, a: 0.5 }); return; }
    if (v === 'side') gpoly(g, [[24, 35.6 + b], [18.4, 25.4 + b], [21.4, 25 + b], [27.4, 35.6 + b]], '#c8ecff', 0.4); else if (v === 'front') gpoly(g, [[8.4, 38 + b], [10.4, 30.8 + b], [29.6, 30.8 + b], [31.6, 38 + b]], '#c8ecff', (x, y) => ((x + y * 0.6) % 9 < 1.4 ? 0.5 : 0.16));
    const L = v === 'side' ? [[58, 22], [66, 14], [50, 12]] : [[2, 22], [38, 16], [6, 8]]; L.forEach(([x, y], i) => { const p = (S.t + i * 0.33) % 1; gpoly(g, heartP(x + (v === 'side' ? p * 7 : wave(p) * 1.5), y - p * 5, 0.075 + 0.03 * Math.sin(p * Math.PI)), i % 2 ? '#ffb0d0' : '#ff5a94', 0.95 * Math.sin(p * Math.PI)); });
  },
});

// ───────────── 黄金の オープンカー（昔の 名車の 形: 長い 鼻・ながれる どろよけ・立てた ラジエーター） ─────────────
const goldG = fineMat({ r: ['#5a2f0c', '#99610f', '#d2952a', '#f6c84a', '#ffeb9c', '#ffffff'], th: [-0.3, 0.02, 0.38, 0.7, 0.88], ln: '#3a1c0a' }), ivory = fineMat({ r: ['#6a5848', '#a89478', '#dcc9a2', '#f6ead0', '#fffaf0', '#ffffff'], ln: '#4a3a2c' }), wineS = cloth6('#a02438');
const seatR2 = cloth6('#e0709c');
const sunburst = (cv, x, y, r, S) => { cv.part({ ol: 'soft', cast: false }); cv.poly(Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * TAU + S.t * TAU / 12, q = i % 2 ? r * 0.66 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), goldG, { n: 'sphere' }); ball(cv, x, y, r * 0.4, r * 0.4, gem6('#e8364c'), { ol: 'soft' }); };
const gold_open_car = car({
  open: true, crop: () => 33, dim: [112, 94],
  side: {
    m: goldG, r: 6.2, wheels: [7.6, 53], w: { k: 'wire', m: goldG, sc: '#ffd860', sc2: '#fff4c0', n: 14, tw: 1.7, hub: goldG }, arch: false, sk: 1.2,
    behind(cv) { plate(cv, shape([[34, 30], [46, 28], [56, 24.6], [60.4, 27], [60, 38], [40, 42], [34, 40]], 3), wineS, { n: 'sphere' }); for (const x of [57, 54]) seam(cv, cv.cur, [[x, 26], [x - 1, 38]]); },
    under: [10, 52],
    body: shape([[-0.6, 42], [-0.8, 30], [0.6, 28.4], [14, 27.6], [27, 28], [32, 30], [35, 34.6], [44, 35.6], [52, 32.4], [58, 27.4], [62, 29.6], [66.4, 37], [66, 43], [56, 45.6], [20, 45.8], [4, 45.4]], 4),
    paint(cv, S, id) { patch(cv, id, shape([[30, 37], [46, 38.4], [58, 34], [64, 37], [62, 42], [48, 44], [32, 44]], 3), ivory, { tex: shine(cv, 34, 45), ol: 'soft' }); for (let x = 5; x < 24; x += 2.3) seam(cv, id, [[x, 32], [x + 0.7, 37]], 0.7, 0.2); stripe(cv, id, [[0, 39.4], [30, 39.6]], 0.3, ivory); },
    over(cv, S, id) {
      // 立てた ラジエーター・かざり
      plate(cv, rr(-3.6, 26, 4.4, 17, 1.4), goldG, { bw: 1.1 }); for (let y = 29; y < 41; y += 1.7) cv.crease([[-3.2, y], [0.4, y]], 0.14, -0.5); cv.part({ ol: 'line' }); cv.poly(shape([[-1.4, 26], [-2.4, 23], [2.4, 22], [6, 20.6], [3, 24]], 3), chrome, { n: 'sphere' });
      // そとへ 出た はいき管
      for (const [x, k] of [[8, 0], [12.4, 1], [16.8, 2]]) rod(cv, [[x, 36], [x + 2.6, 41 + k * 0.3], [x + 7, 44 - k * 0.2], [40, 45.2]], 0.72, chrome);
      // どろよけ（前・うしろ）と ふみ台
      cv.part({ ol: 'line' }); cv.poly(shape([[-3, 42.4], [-0.4, 37.4], [5.6, 34.8], [12.6, 36.2], [18, 41.6], [25, 45], [39, 45.4], [46, 39.4], [52.6, 36], [60, 37.4], [66, 43.4], [67.6, 47.4], [64.6, 46.4], [60.6, 41], [53, 39.2], [47.4, 42.4], [42.6, 47], [22, 47.2], [14.6, 43], [9.4, 38.8], [4.4, 38.6], [0.2, 41.4], [-1.8, 45]], 4), ivory, { n: [-0.05, -0.25], tex: bandY(cv, [[34, 0.3], [40, -0.1], [47, -0.35]]) });
      rod(cv, [[22, 46.2], [42, 46.2]], 0.4, goldG, { ol: 'soft' });
      headlamp(cv, -2.2, 32.4, 2.8, 2.8, { rim: goldG }); sunburst(cv, 44.4, 40.6, 2.9, S);
      rod(cv, [[33, 30.4], [29, 20.6]], 0.62, goldG); lamp(cv, 65.4, 36.4, 2, 3.4, lampRed, 0.9); plate(cv, rr(63.4, 43.6, 6.4, 2, 0.9), chrome); void id;
      rod(cv, [[37, 33.6], [35, 31]], 0.5, black); cv.part({ ol: 'line' }); cv.stroke(arc(34.6, 30.4, 1.4, 3.3, 0, 360, 12), 0.44, ivory);
    },
  },
  end: {
    hw: 17, sill: 34, sw: 11, bot: 45, tx: 15.4, tw: 5, th: 12, arch: false,
    body: [[0, 34.6], [-6.4, 34.8], [-8, 36], [-8.6, 44], [-7, 45.6]], bodyB: [[0, 31], [-10, 32.6], [-14.6, 36], [-15, 42], [-12, 45.6]],
    behind(cv) { plate(cv, rr(6.4, 27, 27.2, 14, 4), wineS, { bw: 2 }); },
    face(cv, S, id, cx) {
      for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(shape([[cx + d * 8, 41.6], [cx + d * 10, 36.6], [cx + d * 15, 34.4], [cx + d * 19.8, 36.8], [cx + d * 20.6, 42.4], [cx + d * 17.8, 40.6], [cx + d * 13, 40.4], [cx + d * 9.4, 44.6]], 4), ivory, { n: 'sphere' }); headlamp(cv, cx + d * 11.4, 36.6, 2.7, 2.7, { rim: goldG }); }
      plate(cv, rr(cx - 6.6, 34.4, 13.2, 10, 2), goldG, { bw: 1.2 }); const q = plate(cv, rr(cx - 5, 36.8, 10, 7, 1), rubber, { ol: 'soft', n: [0, 0.1] }); for (let i = 1; i < 7; i++) stripe(cv, q, [[cx - 5 + (10 * i) / 7, 31], [cx - 5 + (10 * i) / 7, 44]], 0.28, goldG); cv.part({ ol: 'line' }); cv.poly(shape([[cx - 6.4, 32.8], [cx - 2, 33.6], [cx, 32.6], [cx + 2, 33.6], [cx + 6.4, 32.8], [cx + 2.4, 35.4], [cx, 36.2], [cx - 2.4, 35.4]], 3), chrome, { n: 'sphere' }); sunburst(cv, cx, 35.8, 2, S); bumper(cv, cx, 44.4, 18.4, chrome, 2.2); numberPlate(cv, cx, 44.4, '7-77'); void id;
    },
    rear(cv, S, id, cx) {
      for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(shape([[cx + d * 9, 42], [cx + d * 11, 37], [cx + d * 15.4, 35], [cx + d * 20, 37.4], [cx + d * 20.8, 43], [cx + d * 17.8, 41], [cx + d * 13, 40.8], [cx + d * 10, 45]], 4), ivory, { n: 'sphere' }); ball(cv, cx + d * 15.6, 38.4, 1.3, 1.6, lampRed); }
      // うしろに つけた かえの 車輪
      ball(cv, cx, 38.6, 6.4, 6.4, rubber); ball(cv, cx, 38.6, 4.6, 4.6, ivory, { ol: 'soft' }); sunburst(cv, cx, 38.6, 3.4, { t: 0 }); bumper(cv, cx, 44.4, 18.4, chrome, 2.2); numberPlate(cv, cx, 44.4, '7-77'); void id;
    },
    last(cv) { for (const d of [-1, 1]) rod(cv, [[20 + d * 9.6, 36], [20 + d * 11.4, 25]], 0.5, goldG); },
  },
  fx(g, v, S, l, b) { if (l === 'under') { if (v === 'side') exhaust(g, S, 70, 44.6, { r: 0.6, a: 0.6 }); return; } if (v === 'side') { gpoly(g, [[32.4, 30 + b], [29, 21.4 + b], [30.6, 21 + b], [34.4, 30 + b]], '#d8f0ff', 0.5); beam(g, -5, 32.6 + b, 11, 3.4); sparkles(g, S, [[3, 29, 2.2], [24, 28, 1.8, 0.3], [60, 29, 2.4, 0.55], [46, 37, 1.6, 0.8], [-4, 24, 2, 0.15]], ['#fffbe0', '#ffe27a']); } else { if (v === 'front') for (const d of [-1, 1]) glowDot(g, 20 + d * 11.4, 36.6 + b, 5.4, '#fff2b0', 0.55); sparkles(g, S, [[6, 26, 2.2], [35, 30, 2, 0.4], [20, 42, 1.6, 0.7]], ['#fffbe0', '#ffe27a']); } },
});


// ───────────── レーシングカート（緑・むき出しの 大きな 後ろの タイヤ・はね） ─────────────
const greenM = gloss('#2fb84e'), kartN = (cv, x, y, r) => { ball(cv, x, y, r, r, white, { ol: 'soft', bulge: 0.5 }); star(cv, x, y, r * 0.8, gold, { ol: 'none' }); };
const flame = (cv, x, y, L, S, d = 1, k = 0) => { const w = wave(S.t * 3, k) * 0.8; for (const [q, m] of [[1, gem6('#ff6a1c')], [0.66, gem6('#ffc02a')], [0.36, snow]]) { cv.part({ ol: q === 1 ? 'soft' : 'none', cast: false }); cv.poly(shape([[x, y - 1.3 * q], [x + d * L * 0.4 * q, y - 1.5 * q], [x + d * (L + w) * q, y], [x + d * L * 0.4 * q, y + 1.4 * q], [x, y + 1.2 * q]], 3), m, { n: 'sphere', bias: 0.2 }); } };
const kart = car({
  open: true, crop: () => 31,
  side: {
    m: greenM, r: 6.6, wheels: [], under: [10, 44], seat: null,
    behind(cv, S) { plate(cv, shape([[38, 27], [42.6, 26], [44.4, 32], [44, 42], [30, 45], [30, 41], [37.6, 38]], 3), black, { n: 'sphere' }); wheel(cv, 8, 45, 5, S, { n: 5, m: steel }); wheel(cv, 47, 43.6, 6.4, S, { n: 5, m: steel }); },
    body: shape([[-6.6, 45.6], [-6.4, 42.8], [-1, 40.4], [6, 38.4], [13, 36.2], [20, 35.4], [24, 38.6], [30, 41], [38, 40.4], [43, 36.4], [50, 36.2], [53, 39], [52, 45], [44, 46.8], [10, 47], [-2, 46.8]], 4),
    paint(cv, S, id) { patch(cv, id, shape([[-7, 44], [2, 41], [14, 38.6], [21, 38], [26, 42.4], [12, 43.4], [-2, 46]], 3), white, { ol: 'soft', tex: shine(cv, 37, 46, 0.6) }); stripe(cv, id, [[24, 44.6], [44, 44.6]], 0.7, yel); },
    over(cv, S) {
      kartN(cv, 14.6, 41, 2.9); plate(cv, [[-8, 45.4], [1, 46], [1, 48], [-8, 47.6]], greenM, { bw: 0.7 });
      // ハンドル
      rod(cv, [[21, 37], [24.4, 31.6]], 0.6, black); cv.part({ ol: 'line' }); cv.stroke(arc(25, 31.2, 1.5, 3.3, 0, 360, 12), 0.55, black);
      // エンジンと 管
      plate(cv, rr(43.6, 30.4, 7.6, 6.6, 1), steel, { bw: 1 }); for (let x = 45; x < 51; x += 1.4) seam(cv, cv.cur, [[x, 31], [x, 36.4]], 0.5); rod(cv, [[46, 31], [50, 28.4], [55, 29.4], [58, 31.4]], [0.9, 1, 1.1, 1.4], chrome);
      for (const x of [50, 55.4]) rod(cv, [[x, 37], [x + 1.4, 25]], 0.55, black); plate(cv, [[47.6, 21.4], [60, 23.4], [60.4, 25.4], [47.4, 24.4]], greenM, { bw: 0.7 }); plate(cv, shape([[46.6, 19.4], [51, 19.6], [51.6, 27], [46.4, 26.4]], 2), yel, { bw: 0.7 }); flame(cv, 58.6, 31.8, 5, S);
    },
    last(cv, S) { cv.home(0, 0); wheel(cv, 5.4, 44.6, 5.4, S, { n: 5, m: chrome, wall: yel, hub: greenM }); wheel(cv, 44.4, 43, 7, S, { n: 5, m: chrome, wall: yel, hub: greenM }); },
  },
  end: {
    hw: 13, sill: 38, sw: 11, bot: 46.6, tx: 17, tw: 6, th: 11,
    behind(cv, S, back) { plate(cv, rr(9.6, 27, 20.8, 17, 4), black, { bw: 2 }); if (!back) { for (const d of [-1, 1]) rod(cv, [[20 + d * 9, 36], [20 + d * 9, 21]], 0.6, black); plate(cv, rr(2, 18.6, 36, 3, 1), greenM, { bw: 0.9 }); for (const x of [2, 35.4]) plate(cv, rr(x - 0.8, 17, 3.2, 7, 0.8), yel, { bw: 0.7 }); } },
    body: [[0, 37.4], [-4, 37.8], [-7, 41], [-8.4, 44], [-8, 47]], bodyB: [[0, 34.4], [-9, 34.8], [-11, 38], [-11.6, 44], [-9.4, 46.8]],
    face(cv, S, id, cx) { rod(cv, [[4, 43.4], [36, 43.4]], 0.7, steel); const n = cv.part({ ol: 'line' }); cv.poly(shape([[cx, 37], [cx + 5, 38], [cx + 7, 42], [cx + 6, 46.4], [cx - 6, 46.4], [cx - 7, 42], [cx - 5, 38]], 4), greenM, { n: 'sphere' }); patch(cv, n, [[cx - 2.4, 36], [cx + 2.4, 36], [cx + 3.4, 48], [cx - 3.4, 48]], white, { n: [0, -0.1], tex: shine(cv, 36, 47, 0.7) }); kartN(cv, cx, 41.8, 2.8); plate(cv, rr(cx - 17, 45.6, 34, 2.4, 1), greenM, { bw: 0.8 }); for (const d of [-1, 1]) lamp(cv, cx + d * 14 - 1.4, 46, 2.8, 1.4, yel); void id; },
    last(cv) { cv.part({ ol: 'line' }); cv.stroke(arc(20, 36.6, 5.4, 2.6, 180, 360, 12), 0.62, black); },
    rear(cv, S, id, cx) { rod(cv, [[4, 42], [36, 42]], 0.8, steel); plate(cv, rr(cx - 6.4, 35.4, 12.8, 7.4, 1.2), steel, { bw: 1.2 }); for (let y = 37; y < 42; y += 1.5) seam(cv, cv.cur, [[cx - 6, y], [cx + 6, y]], 0.5); for (const d of [-1, 1]) { ball(cv, cx + d * 4.4, 43.6, 1.9, 1.9, chrome); ball(cv, cx + d * 4.4, 43.6, 1.2, 1.2, gem6('#ff8a2a'), { ol: 'none', bias: S.f % 2 ? 0.3 : 0 }); } plate(cv, rr(cx - 13, 45.2, 26, 2.2, 0.9), greenM, { bw: 0.8 }); void id; },
    lastB(cv) { for (const d of [-1, 1]) rod(cv, [[20 + d * 8, 36], [20 + d * 9, 28]], 0.6, black); plate(cv, rr(2, 24.6, 36, 3.6, 1.1), greenM, { bw: 1 }); for (const x of [2, 35.4]) plate(cv, rr(x - 0.8, 22.6, 3.4, 8, 0.8), yel, { bw: 0.7 }); star(cv, 20, 26.4, 1.5, gold); },
  },
  fx(g, v, S, l, b) { if (l === 'under') { if (v === 'side') for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1; puff(g, 52 + p * 10, 48.4 - p * 2, 0.7 + p * 1.4, 0.6 * (1 - p), ['#fff6e0', '#e8d8b8', '#b8a488']); } return; } if (v === 'side') { glowDot(g, 61, 31.8 + b, 3.6, '#ffb040', 0.5); speedLines(g, S, [[52, 41, 8, 0.2], [22, 33, 6, 0.6]], '#ffffff', 0.55); } else if (v === 'back') for (const d of [-1, 1]) glowDot(g, 20 + d * 4.4, 43.6, 3.4, '#ff9a3a', 0.5 + (S.f % 2) * 0.3); },
});

// ───────────── リリーフカー（野球帽の 屋根・ボールの 鼻） ─────────────
const blueM = gloss('#2a6ade'), ballM = fineMat({ r: ['#8a7a80', '#b8acb0', '#dcd4d4', '#f4efe8', '#ffffff', '#ffffff'], ln: '#4a4050' }), stitchR = cloth6('#d8303c');
const baseball = (cv, x, y, r, S, rot = 0) => { const id = ball(cv, x, y, r, r, ballM); for (const d of [-1, 1]) { const c = x + Math.cos(rot) * d * r * 1.25, e = y + Math.sin(rot) * d * r * 1.25, A = arc(c, e, r * 0.9, r * 0.9, 0, 360, 26); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(A, 0.17, stitchR, { n: [0, 0] }); for (let i = 0; i < 26; i += 1) { const [a, b2] = A[i], q = Math.hypot(a - x, b2 - y); if (q > r * 0.95) continue; const u = [(a - c) / (r * 0.9), (b2 - e) / (r * 0.9)]; cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke([[a - u[0] * 0.5, b2 - u[1] * 0.5 - 0.3], [a + u[0] * 0.5, b2 + u[1] * 0.5 + 0.3]], 0.13, stitchR, { n: [0, 0] }); } } void S; };
const relief_car = car({
  open: true, crop: () => 33,
  side: {
    m: blueM, r: 5, wheels: [11, 41], w: { k: 'disc', m: white, n: 5, hub: blueM },
    behind(cv) { for (const [a, c] of [[21, 23], [46, 44.6]]) rod(cv, [[a, 37], [c, 9]], 0.7, chrome); plate(cv, shape([[41, 26], [45.4, 25], [47, 30], [46, 40], [28, 42], [28, 38], [41, 37]], 3), white, { n: 'sphere' }); },
    body: shape([[5, 44], [5.4, 38], [10, 35.4], [17, 34.4], [21, 36.6], [23, 41], [36, 41.4], [39, 37.6], [47, 36.8], [50, 38.6], [50.4, 44], [46, 46.6], [28, 47], [8, 46.6]], 4),
    paint(cv, S, id) { stripe(cv, id, [[4, 42.4], [52, 42.4]], 0.8, white); stripe(cv, id, [[4, 44], [52, 44]], 0.3, stitchR); }, lampR: [49, 38.6, 2, 2.8],
    over(cv, S) { baseball(cv, 5, 39.4, 6.2, S, 0.4); for (const d of [0]) headlamp(cv, 14.4, 37.6 + d, 1.5, 1.7); rod(cv, [[19.4, 36], [23.4, 30.4]], 0.5, black); cv.part({ ol: 'line' }); cv.stroke(arc(24, 30, 1.4, 3, 0, 360, 12), 0.45, black); rod(cv, [[47, 38], [47.8, 28]], 0.34, chrome); flag(cv, 47.8, 27.6, 8, 5, stitchR, S); star(cv, 51.6, 30, 1.4, snow, { ol: 'none' }); },
    last(cv, S) {
      // 帽子の 屋根（人の 頭の 上）
      const w = wave(S.t, 0.1) * 0.2; cv.part({ ol: 'line' }); cv.poly(shape([[21, 9 + w], [12, 10 + w], [6.6, 12.4 + w], [11, 12.6 + w], [22, 11.6 + w], [28, 11.4 + w]], 4), stitchR, { n: 'sphere' }); const id = cv.part({ ol: 'line' }); cv.poly(shape([[18.6, 11 + w], [19.6, 4 + w], [25, -1.4 + w], [33, -3.2 + w], [41.6, -1.6 + w], [47, 3.6 + w], [48.4, 11 + w], [33, 12.4 + w]], 5), blueM, { n: 'sphere', sph: [31, 7, 18, 12] }); seam(cv, id, bow([[30, -3], [27, 4], [27, 12]])); seam(cv, id, bow([[36, -3], [41, 4], [42, 12]])); ball(cv, 33, -3.2 + w, 1.4, 1, stitchR); star(cv, 23.6, 5.4 + w, 2.9, snow);
    },
  },
  end: {
    hw: 17, sill: 38, sw: 14, bot: 46.4, tx: 13, tw: 4.4, th: 8,
    behind(cv, S, back) { for (const d of [-1, 1]) rod(cv, [[20 + d * 15.6, 40], [20 + d * 15, 10]], 0.7, chrome); plate(cv, rr(6, 28, 28, 14, 3), white, { bw: 1.6 }); void back; },
    face(cv, S, id, cx) { stripe(cv, id, [[0, 43], [40, 43]], 0.7, white); baseball(cv, cx, 41.8, 5.6, S, 0); lamps2(cv, cx, 12, 41, (x, y) => headlamp(cv, x, y, 2, 2)); },
    rear(cv, S, id, cx) { stripe(cv, id, [[0, 43], [40, 43]], 0.7, white); lamps2(cv, cx, 14, 39.6, (x, y) => lamp(cv, x - 1.5, y, 3, 2.6, lampRed)); star(cv, cx, 41.8, 2.8, snow); numberPlate(cv, cx, 44.4, '1-18'); },
    last(cv, S) { capRoof(cv, S, false); }, lastB(cv, S) { capRoof(cv, S, true); },
  },
  fx(g, v, S, l) { if (l === 'under' && v === 'side') for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; puff(g, 48 + p * 9, 48.4 - p * 1.6, 0.6 + p * 1.2, 0.5 * (1 - p), ['#fff6e0', '#e8d8b8', '#b8a488']); } if (l === 'over') sparkles(g, S, v === 'side' ? [[14, 2, 1.6], [52, 14, 1.6, 0.5]] : [[4, 2, 1.6], [37, 6, 1.6, 0.5]], ['#ffffff', '#ffe9a0']); },
});
const bow = (p) => shape([...p, ...p.slice().reverse()], 2).slice(0, p.length * 2 - 1);
function capRoof(cv, S, back) { const w = wave(S.t, 0.1) * 0.2, id = cv.part({ ol: 'line' }); cv.poly(shape([[3.6, 11 + w], [5, 4 + w], [11, -1.6 + w], [20, -3.4 + w], [29, -1.6 + w], [35, 4 + w], [36.4, 11 + w], [20, 11.6 + w]], 5), blueM, { n: 'sphere', sph: [18, 7, 18, 12] }); for (const d of [-1, 1]) seam(cv, id, [[20 + d * 2.4, -3], [20 + d * 7, 2], [20 + d * 9, 11]]); ball(cv, 20, -3.4 + w, 1.4, 1, stitchR); if (back) { plate(cv, shape([[13, 11.6 + w], [14.4, 8 + w], [20, 6.6 + w], [25.6, 8 + w], [27, 11.6 + w]], 3), inside); rod(cv, [[12.6, 11.4 + w], [27.4, 11.4 + w]], 0.7, stitchR); } else { star(cv, 20, 4.6 + w, 3.4, snow); cv.part({ ol: 'line' }); cv.poly(shape([[3, 10.4 + w], [11, 8.8 + w], [20, 8.4 + w], [29, 8.8 + w], [37, 10.4 + w], [31, 12.8 + w], [20, 13.4 + w], [9, 12.8 + w]], 4), stitchR, { n: 'sphere' }); } }


// ───────────── 軽トラ（室外機・はしご・道具箱） ─────────────
const tarp = cloth6('#3a7ac8'), acW = fineMat({ r: ['#6a6e80', '#9ca2b4', '#c8ccd8', '#e8eaf0', '#ffffff', '#ffffff'], ln: '#444a5e' });
const acUnit = (cv, x, y, w, h, S, two) => { const id = plate(cv, rr(x, y, w, h, 0.9), acW, { bw: 1 }); fan(cv, x + h * 0.5, y + h * 0.5, h * 0.39, S, steel, { bg: rubber }); if (two) for (let k = 0; k < 4; k++) seam(cv, id, [[x + h + 0.4, y + 2 + k * 1.7], [x + w - 1, y + 2 + k * 1.7]], 0.6); star(cv, x + w - 1.8, y + 1.7, 0.9, blueM, { ol: 'none' }); };
// 前に 運転席の ある トラックの 横がお
const cabOver = (o) => ({ body: [[-5.4, 45.4], [-5.8, 40], [-5.2, 38.6], [27, 38.6], [27.6, 41.6], [o.x1, 41.6], [o.x1, 45], [o.x1 - 1, 46.6], [-3, 46.8]], cab: shape([[-5.4, 40], [-3.6, 25], [-1, 16.8], [3, 14.6], [22, 14.4], [26, 15.6], [27, 20], [27.2, 40]], 3), ride: [[-2.8, 38.6], [-1.6, 27], [1, 18.8], [3, 18], [21.4, 18], [21.4, 38.6]], lampF: [-6, 40, 2.6, 3.2] });
const kei_truck = car({
  crop: () => 25,
  side: {
    ...cabOver({ x1: 58 }), m: white, r: 5.2, wheels: [8, 47], w: { k: 'disc', m: steel, n: 6 }, rim: black,
    seat: [19.6, 27, 14],
    cabOver(cv, S) {
      for (const x of [31, 41, 51]) rod(cv, [[x, 42], [x, 27]], 0.4, steel, { ol: 'soft' }); acUnit(cv, 30.6, 27.6, 14, 11.6, S, true); plate(cv, rr(47, 33, 9, 6.6, 0.8), stitchR, { bw: 0.9 }); rod(cv, [[49.6, 33], [49.6, 31.6], [53.4, 31.6], [53.4, 33]], 0.45, black); plate(cv, shape([[46, 32], [45.6, 26], [50.4, 25.4], [50.6, 31.6]], 3), tarp, { n: 'sphere' }); rod(cv, [[45.6, 28.8], [50.6, 28.4]], 0.3, cream);
      const id = plate(cv, rr(28, 37, 30, 5.2, 0.6), white, { bw: 0.8 }); for (const x of [36, 43, 50]) seam(cv, id, [[x, 37.6], [x, 42]]); for (const x of [31, 55]) box(cv, x, 38, 1.4, 2.4, steel, { r: 0.4 });
      ladder(cv, [2, 11.8], [58, 23.6], -2.6, 13, chrome, { r: 0.6 }); for (const [x, y] of [[8, 13], [55, 23]]) rod(cv, [[x, y], [x, y + (x < 10 ? 1.8 : 15)]], 0.55, black);
    },
    seams: [[[4, 39], [4, 44], [12, 45.4]], [[24.6, 39], [24.6, 45.6]]], handle: [[19.4, 40]],
    over(cv, S, id) { stripe(cv, id, [[-6, 43], [27, 43]], 0.55, blueM); plate(cv, rr(-7.4, 43.6, 6, 2.8, 1), black); lamp(cv, 56.4, 42.4, 2, 2.8, lampRed); text(cv, 13, 41.2, 'KIZUNA', '#2a5ab8'); box(cv, -5.8, 29, 2, 5, black, { r: 0.7 }); },
  },
  end: {
    roof: 14.4, sill: 38.6, hw: 17.6, rw: 14.6, sw: 16.4, bot: 46.6, mm: black,
    behind(cv, S, back) { if (back) return; },
    cabOver(cv, S, id, back) { if (back) return; rod(cv, [[8, 13.6], [32, 13.6]], 0.6, black); for (const x of [12, 26]) rod(cv, [[x, 12.6], [x + 2, 10]], 0.7, chrome); rod(cv, [[11, 11], [29, 11]], 0.6, chrome); },
    face(cv, S, id, cx) { stripe(cv, id, [[0, 43.4], [40, 43.4]], 0.6, blueM); lamps2(cv, cx, 12.8, 41.2, (x, y) => headlamp(cv, x, y, 2.2, 1.9)); star(cv, cx, 41, 1.7, blueM); bumper(cv, cx, 44.2, 17.8, black); numberPlate(cv, cx, 44.4, '2-36', { m: yel, col: '#1a1826' }); },
  },
  endB: {
    noWin: true, cabP: [[-16, 36], [-14.6, 16], [-12, 14.4]],
    cabOver(cv, S) { pane(cv, rr(8, 18, 24, 11, 1.4), { rim: black, m: glassDk }); acUnit(cv, 5, 26.6, 16.4, 11.6, S, true); plate(cv, rr(23, 31.6, 11.6, 7, 0.8), stitchR, { bw: 0.9 }); rod(cv, [[26.6, 31.6], [26.6, 30], [31, 30], [31, 31.6]], 0.45, black); ladder(cv, [6, 10.4], [6, 25], 0, 1, chrome); for (const x of [27, 33]) rod(cv, [[x, 9], [x, 25]], 0.6, chrome); for (let y = 11; y < 25; y += 3) rod(cv, [[27, y], [33, y]], 0.42, chrome, { ol: 'soft' }); },
    rear(cv, S, id, cx) { patch(cv, id, [[0, 37], [40, 37], [40, 43], [0, 43]], white, { tex: shine(cv, 37, 44, 0.6), n: [0, 0] }); seam(cv, id, [[4, 43], [36, 43]]); text(cv, cx - 5.4, 39.4, 'KIZUNA', '#2a5ab8', 1); lamps2(cv, cx, 14.8, 43.2, (x, y) => { lamp(cv, x - 1.8, y, 3.6, 2, lampRed); }); numberPlate(cv, cx, 43.8, '2-36', { m: yel, col: '#1a1826' }); for (const d of [-1, 1]) box(cv, cx + d * 15 - 0.7, 37.6, 1.4, 2.4, steel, { r: 0.4 }); },
  },
  fx(g, v, S, l, b) { if (l === 'under') { if (v === 'side') exhaust(g, S, 60, 46, { r: 0.5, a: 0.55 }); return; } if (v === 'side') beam(g, -6.4, 41.4 + b, 11, 3.2); else if (v === 'front') for (const d of [-1, 1]) glowDot(g, 20 + d * 12.8, 41.2 + b, 4.6, '#fff2b0', 0.5); },
});

// ───────────── 消防車（はしご・よろい戸・ホース・うしろ 2本の 車輪） ─────────────
const hoseM = cloth6('#e8d8a8');
const shutter = (cv, x, y, w, h) => { const id = plate(cv, rr(x, y, w, h, 0.4), chrome, { bw: 0.6, bias: -0.12 }); for (let k = y + 1.4; k < y + h - 0.5; k += 1.4) seam(cv, id, [[x + 0.5, k], [x + w - 0.5, k]], 0.4); return id; };
const fire_truck = car({
  dim: [116, 94], crop: () => 25,
  side: {
    ...cabOver({ x1: 78 }), m: red, r: 5.8, wheels: [8, 56, 69], under: [8, 70], w: { k: 'disc', m: chrome, n: 7, hub: red }, rim: chrome,
    seat: [19.6, 27, 14],
    cabOver(cv, S) {
      const id = plate(cv, rr(28.4, 22, 49.6, 21, 1), red, { n: [-0.05, -0.05], tex: shine(cv, 22, 44) }); stripe(cv, id, [[28, 24], [79, 24]], 0.5, chrome); for (const x of [30.4, 41.4, 52.4]) shutter(cv, x, 26.4, 9.6, 11); ball(cv, 70, 32, 5, 5, hoseM); for (const r of [3.8, 2.7, 1.6]) cv.crease(arc(70, 32, r, r, 0, 360, 18), 0.18, -0.6); ball(cv, 70, 32, 1, 1, chrome); rivets(cv, [[64, 27], [76, 27], [64, 37], [76, 37]]);
      const a = 0.02 * wave(S.t); rod(cv, [[62, 22], [62, 18]], 2, steel); plate(cv, rr(57, 18.6, 11, 3.4, 1), black); ladder(cv, [68, 18.4], [-9, 10.4 + a * 40], -3.4, 17, white, { r: 0.72, rm: chrome }); plate(cv, rr(-15.4, 6.4 + a * 40, 6.8, 6, 1), red, { bw: 1 }); rod(cv, [[-15, 5 + a * 40], [-9, 5 + a * 40]], 0.36, chrome);
      plate(cv, rr(5, 11.6, 13, 3, 1.1), lampRed, { bias: S.f % 6 < 3 ? 0.25 : -0.1 });
    },
    seams: [[[4, 39], [4, 45]], [[24.6, 39], [24.6, 45.6]]], handle: [[19.4, 40.2]],
    over(cv, S, id) { stripe(cv, id, [[-7, 43.6], [80, 43.6]], 0.7, white); star(cv, 14, 42.6, 2.5, gold); plate(cv, rr(-7.6, 43, 6, 3.4, 1), chrome, { bw: 1 }); lamp(cv, 76.4, 40.6, 2.2, 3, lampRed); box(cv, -6, 29, 2, 5, chrome, { r: 0.7 }); },
  },
  end: {
    roof: 14.4, sill: 38.6, hw: 18, rw: 15.6, sw: 17, bot: 46.6, mm: chrome, rim: chrome,
    far(cv) { plate(cv, rr(2, 17, 36, 26, 1.4), red, { bw: 1.4 }); },
    cabOver(cv, S, id, back) { if (back) return; const on = S.f % 6 < 3; plate(cv, rr(6, 11.2, 9, 3.2, 1.1), lampRed, { bias: on ? 0.3 : -0.1 }); plate(cv, rr(25, 11.2, 9, 3.2, 1.1), lampRed, { bias: on ? -0.1 : 0.3 }); for (const x of [14.6, 25.4]) rod(cv, [[x, 14], [x, 4.4]], 0.7, white); for (let y = 6; y < 13; y += 2.4) rod(cv, [[14.6, y], [25.4, y]], 0.46, chrome, { ol: 'soft' }); plate(cv, rr(12.6, 1.6, 14.8, 4.4, 1), red, { bw: 1 }); star(cv, 20, 3.8, 1.5, gold); },
    face(cv, S, id, cx) { stripe(cv, id, [[0, 43.6], [40, 43.6]], 0.6, white); grille(cv, cx, 39.8, 12, 3.4, 3); lamps2(cv, cx, 12.4, 41.4, (x, y) => headlamp(cv, x, y, 2.2, 1.9)); bumper(cv, cx, 44, 19, chrome, 3); numberPlate(cv, cx, 44.4, '1-19'); },
  },
  endB: {
    noWin: true, cabP: [[-18, 42], [-18, 19], [-16.6, 17.6]], roof: 17,
    cabOver(cv, S, id) { shutter(cv, 7, 22, 26, 16); stripe(cv, id, [[0, 20], [40, 20]], 0.5, chrome); for (const x of [14.6, 25.4]) rod(cv, [[x, 37], [x, 3]], 0.8, white); for (let y = 5; y < 37; y += 3) rod(cv, [[14.6, y], [25.4, y]], 0.5, chrome, { ol: 'soft' }); for (const x of [3, 31.6]) lamp(cv, x, 14.4, 5.4, 3, lampRed); },
    rear(cv, S, id, cx) { for (let i = 0; i < 9; i++) patch(cv, id, [[i * 5, 47], [i * 5 + 2.5, 47], [i * 5 + 6, 39], [i * 5 + 3.5, 39]], yel); lamps2(cv, cx, 14.4, 40, (x, y) => lamp(cv, x - 1.8, y, 3.6, 2.8, lampRed)); bumper(cv, cx, 44, 19, chrome, 3); numberPlate(cv, cx, 44.4, '1-19'); },
  },
  fx(g, v, S, l, b) { const k = S.f % 6 < 3 ? 1 : -1; const x = v === 'side' ? 11.5 : 20; if (l === 'under') { glowDot(g, x + k * 5, 12 + b, 11, '#ff5a40', 0.6); if (v === 'side') exhaust(g, S, 79, 45.6, { r: 0.6, a: 0.6 }); return; } if (v !== 'back') glowDot(g, x + k * (v === 'side' ? 3 : 9.5), 12.6 + b, 4.4, '#ffc0a0', 0.8); else glowDot(g, 20 + k * 14, 16 + b, 5, '#ffc0a0', 0.8); if (v === 'side') beam(g, -6.6, 41.4 + b, 11, 3.2); },
});

// ───────────── 高所作業車（じゃばらの 台・黄色と 黒の しま） ─────────────
const orangeM = gloss('#f58a1e'), hazard = (cv, id, x0, x1, y, h) => { for (let x = x0 - 2; x < x1; x += 3) patch(cv, id, [[x, y + h], [x + 1.5, y + h], [x + 3.2, y], [x + 1.7, y]], pitch); };
const lift_y = (S) => -20 - wave(S.t, 0.1) * 0.5;
const liftBasket = (cv, cx, y, w, S, layer) => { // y … 床。人の 足もと
  if (layer === 'back') { plate(cv, rr(cx - w / 2, y - 1, w, 3, 0.8), steel, { bw: 0.8 }); for (const x of [cx - w / 2 + 0.6, cx + w / 2 - 0.6]) rod(cv, [[x, y], [x, y - 11.4]], 0.5, orangeM); rod(cv, [[cx - w / 2, y - 11.4], [cx + w / 2, y - 11.4]], 0.5, orangeM); return; }
  const id = plate(cv, rr(cx - w / 2 - 0.4, y - 5.4, w + 0.8, 8, 1), orangeM, { n: [-0.05, -0.05], tex: shine(cv, y - 6, y + 3) }); patch(cv, id, [[cx - w, y - 0.4], [cx + w, y - 0.4], [cx + w, y + 4], [cx - w, y + 4]], yel); hazard(cv, id, cx - w / 2 - 1, cx + w / 2 + 1, y - 0.4, 3.2); for (const x of [cx - w / 2, cx, cx + w / 2]) rod(cv, [[x, y - 5], [x, y - 9.4]], 0.5, orangeM); rod(cv, [[cx - w / 2 - 0.4, y - 9.4], [cx + w / 2 + 0.4, y - 9.4]], 0.6, orangeM); star(cv, cx, y - 3, 1.7, snow, { ol: 'none' });
};
const scissor = (cv, cx, y0, y1, w, n) => { const h = (y1 - y0) / n; for (const k of [1, 0]) for (let i = 0; i < n; i++) { const a = y0 + h * i, b = a + h, d = k ? 1 : -1; rod(cv, [[cx - d * w, a], [cx + d * w, b]], 0.85, k ? steel : orangeM); } for (let i = 0; i <= n; i++) for (const d of [-1, 1]) ball(cv, cx + d * w, y0 + h * i, 0.8, 0.8, black); };
const lift_truck = {
  dim: [100, 94], hopY: (S) => -wave(S.t, 0.1) * 0.5 - 1, crop: () => 42,
 
  paint(cv, v, l, S) {
    const y = lift_y(S) + 40 - 1.4; // 台の 床
    if (v === 'side') {
      if (l === 'back') { carSide(cv, S, l, lift_side); cv.home(0, 0); liftBasket(cv, 34, y, 24, S, l); scissor(cv, 34, y + 2.4, 35.4, 8, 2); return; }
      carSide(cv, S, l, lift_side); cv.home(0, 0); liftBasket(cv, 34, y, 24, S, l); return;
    }
    const o = { m: white, ...lift_end, ...(v === 'back' ? lift_endB : {}) };
    if (l === 'back') { if (v === 'front') { cv.home(0, 0); scissor(cv, 20, y + 2.4, 30, 7, 2); } carEnd(cv, S, l, o, v === 'back'); if (v === 'back') { cv.home(0, 0); } cv.home(0, 0); liftBasket(cv, 20, y, 25, S, l); return; }
    carEnd(cv, S, l, o, v === 'back'); cv.home(0, 0); if (v === 'back') scissor(cv, 20, y + 2.4, 38, 7.4, 2); liftBasket(cv, 20, y, 25, S, l);
  },
  fx(g, v, S, l) { const b = jig(S), k = S.f % 6 < 3; if (l === 'under') { if (v === 'side') exhaust(g, S, 66, 46, { r: 0.5, a: 0.55 }); return; } glowDot(g, v === 'side' ? 6 : 20, 24 + b, 6, '#ffb040', k ? 0.8 : 0.35); if (v === 'side') beam(g, -7, 41.4 + b, 11, 3.2); },
};
const lift_side = {
  m: white, r: 5.4, wheels: [8.6, 53], w: { k: 'disc', m: steel, n: 6 }, rim: black,
  body: [[-6, 45.4], [-6.4, 40], [-5.6, 38], [16, 38], [18, 40.6], [66, 40.6], [66, 45], [65, 46.8], [-4, 47]],
  cab: shape([[-6, 40], [-4, 30], [-1.6, 26.6], [2, 25.6], [15, 25.4], [18, 27], [18.6, 40]], 3), panes: [[[-3, 37], [-1.6, 30.4], [0.6, 28.4], [12.6, 28.4], [12.6, 37]]], seat: null,
  cabOver(cv, S) { ball(cv, 6, 24.4, 2, 1.8, lampOr, { bias: S.f % 6 < 3 ? 0.3 : 0 }); plate(cv, rr(20, 35.4, 45.6, 6, 0.8), white, { bw: 0.8 }); hazard(cv, cv.cur, 20, 66, 39, 2); plate(cv, rr(22, 33.6, 24, 2.4, 0.7), steel, { bw: 0.7 }); plate(cv, rr(52, 29, 10, 6.4, 1), orangeM, { bw: 1 }); for (const y of [31, 33]) seam(cv, cv.cur, [[53, y], [61, y]]); },
  seams: [[[2.4, 38.4], [2.4, 45]], [[15.6, 38.6], [15.6, 45.6]]], handle: [[11, 39.6]], lampF: [-6.6, 39.4, 2.6, 3], lampR: [64.4, 41.6, 2, 2.8],
  over(cv, S, id) { stripe(cv, id, [[-7, 43.4], [68, 43.4]], 0.6, orangeM); plate(cv, rr(-8, 43.6, 6, 3, 1), black); for (const x of [24, 40]) { rod(cv, [[x, 43], [x, 46.4]], 0.8, steel); } text(cv, 28, 42.4, 'SAFETY', '#c86a10'); },
};
const lift_end = {
  roof: 25.6, sill: 38, hw: 17.6, rw: 14, sw: 16.4, bot: 46.6, mm: black, noWin: true, tx: 14, seatM: null,
  cabOver(cv, S) { pane(cv, [[6.4, 37.6], [8.4, 28.4], [31.6, 28.4], [33.6, 37.6]], { rim: black }); for (const x of [9, 31]) ball(cv, x, 24.6, 1.8, 1.6, lampOr, { bias: S.f % 6 < 3 ? 0.3 : 0 }); },
  face(cv, S, id, cx) { stripe(cv, id, [[0, 43.4], [40, 43.4]], 0.6, orangeM); lamps2(cv, cx, 12.8, 41, (x, y) => headlamp(cv, x, y, 2.2, 1.9)); grille(cv, cx, 39.6, 12, 3, 2); bumper(cv, cx, 44, 18.4, black); numberPlate(cv, cx, 44.2, '5-05'); },
};
const lift_endB = {
  cabP: [[-17, 42], [-17, 35.6], [-16, 35]], roof: 34.4, cabOver() {},
  rear(cv, S, id, cx) { hazard(cv, id, 0, 40, 38.4, 3); lamps2(cv, cx, 14.4, 41.6, (x, y) => lamp(cv, x - 1.8, y, 3.6, 2.4, lampRed)); bumper(cv, cx, 44, 18.4, black); numberPlate(cv, cx, 44.2, '5-05'); },
};

// ───────────── キッチンカー（しましまの ひさし・大きな ソフトクリーム・湯気） ─────────────
const softC = (cv, x, y, s) => { const co = tone_('#d89a4a'); cv.part({ ol: 'line' }); cv.poly([[x - 3 * s, y], [x + 3 * s, y], [x + 1 * s, y + 6 * s], [x - 1 * s, y + 6 * s]], co, { n: 'row' }); const c = cv.cur; for (const k of [-2, 0, 2]) { seam(cv, c, [[x + k * s - 1.6 * s, y], [x + k * s + 1 * s, y + 6 * s]], 0.4); } for (const [dy, w, h] of [[-0.6, 3.7, 1.9], [-3, 2.8, 1.7], [-5, 1.9, 1.5]]) { cv.part({ ol: 'line' }); cv.ell(x, y + dy * s, w * s, h * s, milk); cv.crease([[x - w * s, y + dy * s], [x, y + (dy + h * 0.55) * s], [x + w * s, y + dy * s]], 0.18, -0.35, { parts: [cv.cur] }); } cv.part({ ol: 'line' }); cv.lock([x, y - 5.6 * s], [x + 0.4 * s, y - 7.4 * s], [x + 1.6 * s, y - 8 * s], 1.2 * s, 0.3, milk); ball(cv, x - 1.4 * s, y - 6.4 * s, 1.1 * s, 1.1 * s, gem6('#e83048')); };
const milk = fineMat({ r: ['#a88a80', '#d8c0ac', '#f4e4d0', '#fff6ea', '#ffffff', '#ffffff'], th: [-0.5, -0.2, 0.1, 0.45, 0.85], ln: '#6a5048' });
const tone_ = (c) => cloth6(c);
const orangeS = cloth6('#e8503a');
const kitchen_car = car({
  crop: () => 25, dim: [104, 94], 
  side: {
    ...cabOver({ x1: 68 }), m: yel, r: 5.4, wheels: [8, 55], w: { k: 'disc', m: chrome, wall: snow, n: 6, hub: orangeS }, rim: white,
    seat: [19.6, 27, 14],
    cabOver(cv, S) {
      const id = plate(cv, rr(27.4, 11, 40.6, 32, 2), yel, { n: [-0.05, -0.05], tex: shine(cv, 11, 44) });
      // 売り場の 窓: たな・びん・おなべ
      const w = plate(cv, rr(32, 18.6, 31, 14.4, 1), inside, { n: [0, 0] }); patch(cv, w, [[32, 24.6], [63, 24.6], [63, 25.6], [32, 25.6]], wood_); for (const [x, c] of [[35, '#e8503a'], [38.4, '#4ab858'], [41.8, '#f0c040'], [46, '#5a9ae8'], [58, '#e87ab0']]) { box(cv, x, 21.2, 2.2, 3.6, cloth6(c), { r: 0.7, bw: 0.6 }); box(cv, x + 0.5, 20.2, 1.2, 1.2, white, { r: 0.3, bw: 0.3 }); }
      for (const x of [50, 53.4]) { rod(cv, [[x, 19], [x, 22]], 0.24, steel, { ol: 'soft' }); ball(cv, x, 22.8, 1.3, 0.9, steel); } plate(cv, rr(37, 28.4, 7.4, 4.8, 1), steel, { bw: 1 }); rod(cv, [[36.6, 28.4], [44.8, 28.4]], 0.7, chrome); ball(cv, 53, 31, 3.6, 2.6, cloth6('#e09a48')); ball(cv, 53, 29.6, 3, 1.3, cloth6('#58b848')); cv.part({ ol: 'line' }); cv.ell(53, 28.6, 3.2, 1.5, cloth6('#e8a850'));
      awning(cv, 31, 64, 15.4, 5, [white, orangeS], S); plate(cv, rr(30.4, 33, 34.4, 2.4, 0.8), wood_, { bw: 0.8 }); softC(cv, 58, 4.4, 1.05); plate(cv, rr(33, 5.4, 15, 5.6, 1), board_, { bw: 0.8 }); text(cv, 35, 7, 'YUMYUM', '#ffe9a0', 1); star(cv, 45.8, 8, 1.2, gold); rod(cv, [[29.6, 11], [29.6, 7]], 0.9, steel); ball(cv, 29.6, 6.6, 1.6, 0.7, steel);
    },
    seams: [[[4, 39], [4, 45]], [[24.6, 39], [24.6, 45.6]]], handle: [[19.4, 40.2]],
    over(cv, S, id) { stripe(cv, id, [[-7, 43.8], [70, 43.8]], 0.7, white); plate(cv, rr(-7.6, 43.6, 6, 2.8, 1), chrome); lamp(cv, 66.4, 40, 2.2, 3, lampRed); box(cv, -6, 29, 2, 5, white, { r: 0.7 }); box(cv, 31, 36.6, 8, 5.4, board_, { r: 0.5, bw: 0.7 }); rivets(cv, [[33, 38.4], [35, 39.6], [37, 38.4]]); star(cv, 47, 39, 2.2, orangeS); },
  },
  end: {
    roof: 14.4, sill: 38.6, hw: 18, rw: 15.4, sw: 17, bot: 46.6, mm: white, rim: white,
    far(cv) { plate(cv, rr(2.4, 10.4, 35.2, 30, 3), yel, { bw: 1.6 }); },
    cabOver(cv, S, id, back) { if (back) return; awning(cv, 6, 34, 13.4, 3.4, [white, orangeS], S, { n: 7, slant: 0.8 }); softC(cv, 20, 4.4, 1.1); },
    face(cv, S, id, cx) { grille(cv, cx, 40, 11, 3, 2, { rim: white }); lamps2(cv, cx, 12.4, 41.2, (x, y) => headlamp(cv, x, y, 2.3, 2)); bumper(cv, cx, 44, 18.6, white); numberPlate(cv, cx, 44.2, '8-29'); },
  },
  endB: {
    noWin: true, cabP: [[-17.6, 42], [-17.6, 13], [-15.6, 11]], roof: 10.4,
    cabOver(cv, S, id) { softC(cv, 20, 4.4, 1.1); const w = plate(cv, rr(8, 18, 24, 12, 1), inside, { n: [0, 0] }); for (const [x, c] of [[11, '#e8503a'], [15, '#4ab858'], [19, '#f0c040'], [23, '#5a9ae8'], [27, '#e87ab0']]) box(cv, x, 25.4, 2.4, 4, cloth6(c), { r: 0.7, bw: 0.6 }); void w; awning(cv, 7, 33, 15.6, 4.4, [white, orangeS], S, { n: 7 }); plate(cv, rr(6.4, 30, 27.2, 2.2, 0.8), wood_, { bw: 0.8 }); plate(cv, rr(12, 34, 16, 5, 0.6), board_, { bw: 0.7 }); text(cv, 14, 35.4, 'YUMYUM', '#ffe9a0'); void id; },
    rear(cv, S, id, cx) { stripe(cv, id, [[0, 42.6], [40, 42.6]], 0.6, white); lamps2(cv, cx, 14.6, 40, (x, y) => lamp(cv, x - 1.6, y, 3.2, 2.8, lampRed)); bumper(cv, cx, 44, 18.6, white); numberPlate(cv, cx, 44.2, '8-29'); },
  },
  fx(g, v, S, l, b) { if (l === 'under') { if (v === 'side') exhaust(g, S, 69, 46, { r: 0.5, a: 0.55 }); return; } if (v === 'side') { exhaust(g, S, 29.6, 5.6 + b, { r: 0.9, dx: 6, dy: 9, a: 0.6 }); exhaust(g, S, 41, 28 + b, { n: 3, r: 0.6, dx: 1.5, dy: 7, gr: 0.6, a: 0.5 }); beam(g, -6.6, 41.4 + b, 11, 3.2); } else if (v === 'front') for (const d of [-1, 1]) glowDot(g, 20 + d * 12.4, 41.2 + b, 4.6, '#fff2b0', 0.5); },
});
const wood_ = cloth6('#b8793c'), board_ = cloth6('#3a4a42');


// ───────────── 町のバス（ボンネットの ある 昔の バス・緑と クリーム） ─────────────
const busG = gloss('#2f9a58'), creamG = gloss('#fff0cc', 1, 0.8);
const sideWindows = (cv, xs, y, w, h, o = {}) => xs.map((x) => { const id = pane(cv, rr(x, y, w, h, o.r ?? 1), { rim: o.rim || chrome, rw: 0.5, m: o.m }); if (o.split) rod(cv, [[x, y + h * 0.34], [x + w, y + h * 0.34]], 0.22, o.rim || chrome, { ol: 'soft' }); return id; });
const town_bus = car({
  dim: [108, 94], crop: () => 25,
  side: {
    m: busG, r: 5.6, wheels: [7.6, 57], w: { k: 'disc', m: creamG, n: 8, hub: busG }, rim: chrome,
    cab: shape([[8.6, 38], [10, 22], [12.6, 14], [18, 11.2], [40, 10.4], [66, 11], [71.4, 13.6], [73.4, 20], [73.6, 38]], 4), cm: creamG,
    ride: rr(13.4, 15.6, 17.4, 21.2, [3, 1, 0.5, 0.5]), seat: [28.6, 24, 14],
    cabOver(cv, S, id) { stripe(cv, id, [[8, 13.6], [74, 13.4]], 0.5, busG); plate(cv, rr(24, 7.4, 30, 3.8, 1.2), chrome, { bw: 0.9 }); for (const x of [28, 34, 40, 46]) rod(cv, [[x, 8], [x, 11]], 0.3, black, { ol: 'none' }); plate(cv, rr(30, 5.6, 9, 3.4, 1), bronzeB, { bw: 0.9 }); plate(cv, rr(41, 6, 7, 3, 1), cloth6('#c84a4a'), { bw: 0.9 }); void S; },
    cabOver2(cv) { const W = sideWindows(cv, [34, 43.4, 52.8], 16.4, 7.8, 14.4); pane(cv, rr(62.4, 16.4, 8, 14.4, [1, 3, 1, 1]), { rim: chrome, rw: 0.5 }); for (const [i, x, c, h] of [[0, 38, '#e8b48a', '#4a3020'], [2, 57, '#f0c8a0', '#c8a050']]) { sil(cv, W[i], x, 25.6, 1.25, cloth6(c), cloth6(i ? '#c8506a' : '#5a7ab8')); cv.part({ ol: 'soft', cast: false, clip: [W[i], cv.cur] }); cv.poly(shape([[x - 2.8, 25.4], [x - 2.4, 23], [x, 22.2], [x + 2.6, 23], [x + 3, 27], [x + 1.4, 25]], 3), cloth6(h), { n: 'sphere' }); } },
    body: shape([[-5.4, 45], [-5.6, 38], [-4, 33.4], [1, 31.8], [9, 31.6], [11, 34.6], [40, 34.8], [73.6, 34.6], [75, 38], [74.6, 45], [68, 46.6], [34, 46.8], [0, 46.6]], 4),
    paint(cv, S, id) { stripe(cv, id, [[10, 36.6], [77, 36.6]], 0.34, creamG); patch(cv, id, [[14, 40], [77, 40], [77, 42.4], [14, 42.4]], creamG, { tex: shine(cv, 37, 46, 0.6) }); for (const y of [36, 37.8, 39.6]) seam(cv, id, [[0, y], [6, y]], 0.6); },
    seams: [[[12, 35], [12, 45]], [[31.6, 35], [31.6, 45]]], handle: [[27.6, 37.4]], lampR: [73, 38, 2.2, 3.4],
    over(cv, S, id) { headlamp(cv, -3.4, 37.4, 2.5, 2.7); plate(cv, rr(-7.4, 43, 8, 2.8, 1.2), chrome, { bw: 1 }); plate(cv, rr(70, 43, 6.8, 2.8, 1.2), chrome, { bw: 1 }); crest(cv, 48, 41, 1.2, cloth6('#28489c')); ball(cv, 0.4, 30.8, 1.2, 1, chrome); rod(cv, [[10, 31], [7.6, 27]], 0.4, chrome); ball(cv, 7.2, 26.4, 1.7, 1.9, chrome); void id; },
  },
  end: {
    roof: 11, sill: 37, hw: 18, rw: 15, sw: 16.8, bot: 46.4, cm: creamG, rim: chrome,
    cabOver(cv, S, id) { plate(cv, rr(9.6, 11.6, 20.8, 3.8, 1), board_, { bw: 0.7 }); text(cv, 12.6, 12.8, 'KIZUNA', '#ffe27a', 1); star(cv, 27.4, 13.4, 1.1, gold); void id; for (const d of [-1, 1]) lamp(cv, 20 + d * 13 - 1.2, 11.8, 2.4, 1.8, lampOr); },
    body: [[0, 36], [-7, 36.4], [-9, 38], [-15, 38.8], [-18, 41], [-18.4, 44.6], [-17, 46.4]],
    face(cv, S, id, cx) { grille(cv, cx, 37.4, 10, 7, 5, { v: true, r: 2 }); lamps2(cv, cx, 10.4, 40.4, (x, y) => headlamp(cv, x, y, 2.6, 2.6)); stripe(cv, id, [[0, 44], [9, 44]], 0.4, creamG); bumper(cv, cx, 44, 18.8); numberPlate(cv, cx, 44.2, '2-15'); },
  },
  endB: {
    dark: true, cabP: [[-17.4, 40], [-17, 16], [-14, 11.6], [-9, 11]], winB: rr(7, 17, 26, 13, 2.4), noWin: false, body: [[0, 34.6], [-17.4, 34.8], [-18.2, 38], [-18, 45], [-16.4, 46.4]],
    cabOver(cv) { rod(cv, [[33, 11], [33, 33]], 0.5, chrome); rod(cv, [[36, 11.6], [36, 33]], 0.5, chrome); for (let y = 14; y < 33; y += 3) rod(cv, [[33, y], [36, y]], 0.36, chrome, { ol: 'soft' }); },
    rear(cv, S, id, cx) { stripe(cv, id, [[0, 36.6], [40, 36.6]], 0.34, creamG); crest(cv, cx, 40, 1.2, cloth6('#28489c')); lamps2(cv, cx, 14, 39, (x, y) => lamp(cv, x - 1.7, y, 3.4, 3, lampRed, 1.2)); bumper(cv, cx, 44, 18.8); numberPlate(cv, cx, 44.2, '2-15'); },
  },
  fx(g, v, S, l, b) { if (l === 'under') { if (v === 'side') exhaust(g, S, 76, 46, { r: 0.7, a: 0.65 }); return; } if (v === 'side') beam(g, -6, 37.4 + b, 11, 3.4); else if (v === 'front') for (const d of [-1, 1]) glowDot(g, 20 + d * 10.4, 40.4 + b, 5, '#fff2b0', 0.55); },
});
const bronzeB = cloth6('#a8703a');

// ───────────── チームバス（白い ながれる 車体・大きな カモメ・バットの 屋根かざり） ─────────────
const seaB = gloss('#1f6fd0'), skyB = gloss('#4ab4ee');
// カモメ（正面むきで 羽を ひろげる。白い からだ・青い 羽・野球帽）
const gull = (cv, id, x, y, s) => {
  for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: false, clip: id }); cv.poly(shape([[1.6, -0.4], [4.6, -4.4], [8.6, -4.8], [12, -2.2], [8.8, -2.2], [9.4, -0.4], [6.6, -0.8], [6.4, 1], [4, 0.6], [2, 2]].map(([a, b]) => [x + a * d * s, y + b * s]), 3), seaB, { n: 'sphere' }); }
  const w = [id, cv.cur, cv.cur - 1]; cv.part({ ol: 'line', cast: false, clip: w }); cv.ell(x, y + 1.4 * s, 2.7 * s, 3 * s, white); const q = [...w, cv.cur]; cv.part({ ol: 'line', cast: false, clip: q }); cv.ell(x, y - 1.8 * s, 2.5 * s, 2.3 * s, white); q.push(cv.cur);
  cv.part({ ol: 'soft', cast: false, clip: q }); cv.poly(shape([[x - 2.6 * s, y - 2.4 * s], [x - 1.8 * s, y - 4.2 * s], [x + 1.8 * s, y - 4.2 * s], [x + 2.6 * s, y - 2.4 * s]], 3), stitchR, { n: 'sphere' });
  cv.part({ ol: 'none', cast: false, clip: q }); cv.poly([[x - 1 * s, y - 1.3 * s], [x + 1 * s, y - 1.3 * s], [x, y + 0.4 * s]], yel, { n: [0, -0.2] }); for (const d of [-1, 1]) { const X = cv.X(x + d * 1.3 * s), Y = cv.Y(y - 1.8 * s); cv.px(X, Y, INK); cv.px(X, Y + 1, INK); }
};
const bats = (cv, x, y, s = 1) => { for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.stroke([[x - d * 6 * s, y + 2.6 * s], [x, y], [x + d * 4 * s, y - 1.8 * s], [x + d * 7 * s, y - 3.2 * s]], [0.7 * s, 0.75 * s, 1.35 * s, 1.5 * s], d > 0 ? cloth6('#d8a058') : cloth6('#b87a3c')); ball(cv, x - d * 6.2 * s, y + 2.8 * s, 1 * s, 1 * s, stitchR); } };
const team_bus = car({
  dim: [118, 94], crop: () => 25,
  side: {
    m: white, r: 5.8, wheels: [11, 63], w: { k: 'alloy', n: 6, m: chrome, hub: seaB }, rim: black,
    cab: shape([[-8.4, 38], [-8, 22], [-5.4, 13], [0, 10], [30, 9], [74, 9.4], [78.6, 12], [80, 18], [80.4, 38]], 4),
    ride: shape([[-5.6, 34], [-5, 21.6], [-2.6, 14.8], [1, 13.6], [21, 13.4], [21, 35], [0, 35]], 3), seat: [18.6, 23, 14],
    cabOver(cv, S, id) { bats(cv, 34, 5.4, 1.1); baseball(cv, 34, 4.4, 2.4, S); plate(cv, rr(50, 6.4, 18, 3.4, 1.2), white, { bw: 0.9 }); void id; },
    cabOver2(cv) { const w = pane(cv, [[24, 14], [76, 14], [78, 28.6], [24, 28.6]], { rim: black, rw: 0.6, shine: false }); for (const x of [24, 34.4, 44.8, 55.2, 65.6]) { cv.part({ ol: 'none', clip: w, cast: false }); cv.poly([[x + 6, 13], [x + 8, 13], [x + 4, 30], [x + 2, 30]], glass, { n: [-0.1, -0.2], bias: 0.05 }); } for (const [x, c] of [[29, '#f0c8a0'], [40, '#d89a70'], [50.6, '#f0c8a0'], [61, '#e0b088']]) { sil(cv, w, x, 23.4, 1.25, cloth6(c), seaB); cv.part({ ol: 'soft', clip: w, cast: false }); cv.poly(shape([[x - 3.6, 22.4], [x - 2.4, 20.4], [x + 0.6, 19.6], [x + 2.8, 22.2]], 3), seaB, { n: 'sphere' }); } for (const x of [34, 44.4, 54.8, 65.2]) rod(cv, [[x, 14], [x, 28.6]], 0.45, white, { ol: 'soft', clip: w }); },
    body: shape([[-9.4, 44.6], [-9.6, 38], [-8.6, 34.4], [0, 33.2], [24, 31], [60, 30.4], [80.2, 30.4], [82, 36], [81.8, 44], [76, 46.6], [36, 46.8], [-4, 46.6]], 4),
    paint(cv, S, id) { patch(cv, id, shape([[-11, 43], [10, 44], [40, 42.4], [60, 38], [84, 31], [84, 48], [-11, 48]], 4), seaB, { tex: shine(cv, 32, 47), ol: 'soft' }); patch(cv, id, shape([[-11, 45], [14, 45.6], [44, 44.4], [84, 36.4], [84, 40], [50, 46], [20, 47], [-11, 46.4]], 4), skyB, { tex: shine(cv, 36, 46, 0.5) }); gull(cv, id, 37, 38.4, 1); },
    seams: [[[24, 31], [24, 38]]], lampF: [-10, 37.4, 3.4, 3], lampR: [79.8, 33, 2.2, 5],
    over(cv) { plate(cv, rr(-11, 43.2, 7, 2.8, 1.2), black); plate(cv, shape([[-9.4, 21], [-12.4, 22], [-12.6, 28], [-10.4, 28.6]], 2), black, { bw: 0.7 }); text(cv, 52, 32.6, 'KAMOME', '#1f5ab8', 1); },
  },
  end: {
    roof: 9, sill: 35.4, hw: 18.4, rw: 16, sw: 17.6, bot: 46.4, rim: black, mm: black,
    cabOver(cv, S) { bats(cv, 20, 5, 1.15); baseball(cv, 20, 4, 2.5, S); plate(cv, rr(8.6, 9.6, 22.8, 3.2, 1), pitch, { bw: 0.6 }); text(cv, 13.6, 10.6, 'KAMOME', '#ffd24a'); },
    face(cv, S, id, cx) { patch(cv, id, shape([[0, 42], [cx, 43.6], [40, 42], [40, 48], [0, 48]], 3), seaB, { tex: shine(cv, 38, 47), n: [0, 0] }); gull(cv, id, cx, 39.8, 0.8); lamps2(cv, cx, 14, 38.6, (x, y) => lamp(cv, x - 3, y, 6, 2.6, lampOn, 1)); bumper(cv, cx, 44, 18.8, white); numberPlate(cv, cx, 44.2, '9-09'); },
  },
  endB: {
    dark: true, noWin: false, cabP: [[-18.2, 38], [-18, 14], [-15.4, 9.6], [-10, 9]], winB: rr(6, 14, 28, 13, 2), body: [[0, 30.4], [-18, 30.6], [-18.8, 36], [-18.4, 44.6], [-16.6, 46.4]],
    cabOver(cv, S) { bats(cv, 20, 5, 1.15); baseball(cv, 20, 4, 2.5, S); },
    rear(cv, S, id, cx) { patch(cv, id, shape([[0, 40], [cx, 43], [40, 40], [40, 48], [0, 48]], 3), seaB, { tex: shine(cv, 36, 47), n: [0, 0] }); gull(cv, id, cx, 37.2, 1.05); lamps2(cv, cx, 16, 33.4, (x, y) => lamp(cv, x - 1.3, y, 2.6, 6, lampRed, 0.9)); bumper(cv, cx, 44, 18.8, white); numberPlate(cv, cx, 44.2, '9-09'); },
  },
  fx(g, v, S, l, b) { if (l === 'under') { if (v === 'side') exhaust(g, S, 83, 46, { r: 0.7, a: 0.6 }); return; } if (v === 'side') beam(g, -10.4, 39 + b, 12, 3.4); else if (v === 'front') for (const d of [-1, 1]) glowDot(g, 20 + d * 14, 39.8 + b, 5, '#fff2b0', 0.5); },
});

// ───────────── ライブトラック（ステージの 荷台・スポットライト・ミラーボール・電球） ─────────────
const magenta = gloss('#e8469a'), purpC = cloth6('#6a2a9a'), bulbs = (cv, list, S) => list.forEach(([x, y], i) => ball(cv, x, y, 0.75, 0.75, (i + S.f) % 3 ? lampOn : lampOr, { ol: 'line', bias: (i + S.f) % 3 ? 0.3 : -0.3 }));
const speaker = (cv, x, y, w, h, S) => { plate(cv, rr(x, y, w, h, 0.6), black, { bw: 0.8 }); const q = 1 + (S.f % 3 === 0 ? 0.08 : 0); ball(cv, x + w / 2, y + h * 0.66, w * 0.38 * q, w * 0.38 * q, rubber); ball(cv, x + w / 2, y + h * 0.66, w * 0.17 * q, w * 0.17 * q, steel); ball(cv, x + w / 2, y + h * 0.24, w * 0.2, w * 0.2, steel); };
const mirror = (cv, x, y, r, S) => { rod(cv, [[x, y - r - 2], [x, y - r]], 0.24, chrome); const id = ball(cv, x, y, r, r, chrome); for (const k of [-0.5, 0, 0.5]) { cv.crease([[x - r, y + k * r], [x + r, y + k * r]], 0.12, -0.5, { parts: [id] }); const u = ((k + 0.5 + S.t * 0.5) % 1) * 2 - 1; cv.crease([[x + u * r, y - r], [x + u * r * 1.05, y], [x + u * r, y + r]], 0.12, -0.5, { parts: [id] }); } };
const live_truck = car({
  dim: [104, 94], crop: () => 25,
  side: {
    ...cabOver({ x1: 68 }), m: magenta, r: 5.4, wheels: [8, 55], w: { k: 'star', m: chrome, sm: yel, hub: magenta }, rim: white, seat: [19.6, 27, 14],
    cabOver(cv, S) {
      const st = plate(cv, rr(27.4, 13, 41, 29, 1.4), inside, { n: [0, 0] });
      // カーテン・スポットライト・人の かげ
      for (let i = 0; i < 10; i++) { const x = 29 + i * 4; cv.part({ ol: 'soft', clip: st, cast: false }); cv.poly(shape([[x, 13], [x + 4.2, 13], [x + 4, 36 + wave(S.t, i * 0.2) * 0.3], [x + 0.2, 36 + wave(S.t, i * 0.2) * 0.3]], 2), purpC, { n: 'row', cx: 1 }); }
      mirror(cv, 48, 19.6, 3, S); speaker(cv, 29.6, 23.6, 7.4, 12.6, S); speaker(cv, 59.4, 23.6, 7.4, 12.6, S);
      const h = S.f % 2 ? 0.5 : 0; rod(cv, [[48, 36], [48, 27.6]], 0.36, chrome); ball(cv, 48, 26.8, 1.1, 1.3, black); star(cv, 48, 32, 2.4 + h * 0.4, gold);
      for (const [x, d] of [[42, -1], [54, 1]]) { plate(cv, shape([[x - 2.6, 30.4 - h], [x, 29.4 - h], [x + 2.6, 30.4 - h], [x + 2.2, 34], [x, 35.4], [x - 2.2, 34]], 3), d < 0 ? magenta : skyB, { bw: 0.9 }); rod(cv, [[x + d * 1.4, 31 - h], [x + d * 4.6, 25.4 - h]], 0.55, wood_); }
      plate(cv, rr(26.6, 36, 42.4, 5.6, 0.8), white, { bw: 0.8 }); bulbs(cv, Array.from({ length: 11 }, (_, i) => [28.8 + i * 3.8, 38.6]), S);
      plate(cv, [[26, 13.6], [28.4, 6.6], [67, 6.6], [70, 13.6]], magenta, { n: [-0.05, -0.05], tex: shine(cv, 6, 14) }); bulbs(cv, Array.from({ length: 11 }, (_, i) => [29 + i * 3.8, 12]), { f: S.f + 1 }); text(cv, 36, 7.6, 'LIVE', '#ffffff', 2); star(cv, 54.6, 9, 1.7, gold); star(cv, 61, 9, 1.7, gold);
    },
    seams: [[[4, 39], [4, 45]], [[24.6, 39], [24.6, 45.6]]], handle: [[19.4, 40.2]],
    over(cv, S, id) { stripe(cv, id, [[-7, 43.8], [70, 43.8]], 0.8, white); plate(cv, rr(-7.6, 43.6, 6, 2.8, 1), chrome); lamp(cv, 66.4, 42.4, 2.2, 2.6, lampRed); star(cv, 14.6, 42, 2.2, yel); box(cv, -6, 29, 2, 5, white, { r: 0.7 }); star(cv, 36, 44, 1.5, yel); star(cv, 44, 44, 1.5, yel); },
  },
  end: {
    roof: 14.4, sill: 38.6, hw: 18, rw: 15.4, sw: 17, bot: 46.6, mm: white, rim: white,
    far(cv, S) { plate(cv, rr(1.4, 8, 37.2, 32, 1.6), purpC, { bw: 1.6 }); void S; },
    cabOver(cv, S, id, back) { if (back) return; plate(cv, [[2.4, 13.4], [5, 4.6], [35, 4.6], [37.6, 13.4]], magenta, { n: [-0.05, -0.05], tex: shine(cv, 5, 14) }); text(cv, 12.6, 6.4, 'LIVE', '#ffffff', 2); bulbs(cv, Array.from({ length: 9 }, (_, i) => [5.6 + i * 3.6, 11.6]), S); },
    face(cv, S, id, cx) { stripe(cv, id, [[0, 43.4], [40, 43.4]], 0.6, white); lamps2(cv, cx, 12.4, 41, (x, y) => headlamp(cv, x, y, 2.3, 2)); star(cv, cx, 41, 2.3, yel); bumper(cv, cx, 44.2, 18.6, white); numberPlate(cv, cx, 44.4, '3-90'); },
  },
  endB: {
    noWin: true, cabP: [[-18, 42], [-18, 13], [-17, 12.4]], roof: 12,
    cabOver(cv, S, id) { plate(cv, [[1.4, 13.4], [4, 4.6], [36, 4.6], [38.6, 13.4]], magenta, { n: [-0.05, -0.05], tex: shine(cv, 5, 14) }); text(cv, 12.6, 6.4, 'LIVE', '#ffffff', 2); bulbs(cv, Array.from({ length: 9 }, (_, i) => [5.6 + i * 3.6, 11.6]), S); speaker(cv, 5, 18, 10, 17, S); speaker(cv, 25, 18, 10, 17, S); star(cv, 20, 27, 3.6 + (S.f % 3 === 0 ? 0.4 : 0), yel); void id; },
    rear(cv, S, id, cx) { stripe(cv, id, [[0, 43], [40, 43]], 0.6, white); lamps2(cv, cx, 14.6, 40, (x, y) => lamp(cv, x - 1.6, y, 3.2, 2.6, lampRed)); bumper(cv, cx, 44.2, 18.6, white); numberPlate(cv, cx, 44.4, '3-90'); },
  },
  fx(g, v, S, l, b) {
    if (l === 'under') { const c = ['#ff7ac0', '#7ad0ff', '#ffe27a']; for (const [i, d] of [[0, -1], [1, 1]]) { const a = -Math.PI / 2 + d * (0.35 + wave(S.t, i * 0.3) * 0.25), x = v === 'side' ? 48 + d * 14 : 20 + d * 13; gpoly(g, [[x - 0.6, 8 + b], [x + Math.cos(a) * 22 - 3, 8 + Math.sin(a) * 22], [x + Math.cos(a) * 22 + 3, 8 + Math.sin(a) * 22], [x + 0.6, 8 + b]], c[i], 0.34); } return; }
    if (v === 'side') { gpoly(g, [[37, 14 + b], [44, 36 + b], [54, 36 + b], [59, 14 + b]], '#fff0b0', 0.14); beam(g, -6.6, 41.4 + b, 11, 3.2); }
    const N = v === 'side' ? [[70, 4], [24, 6], [76, 14]] : [[1, 4], [39, 2], [34, -6]]; N.forEach(([x, y], i) => { const p = (S.t + i * 0.33) % 1, X = x + p * 5, Y = y - p * 6, a = Math.sin(p * Math.PI), c = ['#ffe27a', '#ff9ad0', '#9ae0ff'][i]; g.ell(X, Y, 1.3, 1, c, a); g.line([[X + 1, Y], [X + 1, Y - 4.6], [X + 3, Y - 3.6]], c, a, 2); });
  },
});

// ───────────── 放送車（白と 青・まわる 大きな アンテナ・光る 画面） ─────────────
const dish = (cv, x, y, r, S) => { const w = wave(S.t, 0) * 0.5, q = 0.72 + 0.2 * Math.cos(S.t * TAU); rod(cv, [[x, y + r + 5], [x, y + 2]], 1.2, steel); rod(cv, [[x - 4, y + r + 5.4], [x + 4, y + r + 5.4]], 1, black); const id = ball(cv, x, y, r * q, r, white, { rot: -0.35 }); cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(x + 0.4, y + 0.3, r * q * 0.8, r * 0.8, chrome, { bulge: -0.8, rot: -0.35 }); for (const k of [0.45, 0.65]) cv.crease(arc(x + 0.4, y + 0.3, r * q * k, r * k, 0, 360, 18), 0.12, -0.35); for (const a of [2.2, 3.9]) rod(cv, [[x + Math.cos(a) * r * 0.7 * q, y + Math.sin(a) * r * 0.7], [x - 4.4 + w, y - 1.8]], 0.26, black); ball(cv, x - 4.6 + w, y - 2, 1.2, 1.2, lampRed); };
const relay_car = car({
  dim: [104, 94], crop: () => 25,
  side: {
    ...cabOver({ x1: 66 }), m: white, r: 5.4, wheels: [8, 53], w: { k: 'alloy', m: steel, n: 6 }, rim: black, seat: [19.6, 27, 14],
    cabOver(cv, S) {
      const id = plate(cv, rr(27.4, 13.6, 39.6, 29, 2), white, { n: [-0.05, -0.05], tex: shine(cv, 13, 44) }); patch(cv, id, [[26, 31], [44, 31], [60, 13], [68, 13], [68, 38], [26, 38]], seaB, { tex: shine(cv, 14, 42) }); patch(cv, id, [[40, 31], [57, 13], [59.4, 13], [43, 31]], stitchR);
      dish(cv, 50, 1.4, 7.4, S); rod(cv, [[33, 13.6], [33, 2]], 0.5, chrome); for (const y of [3, 6, 9]) rod(cv, [[30.6 + (y - 3) * 0.1, y], [35.4 - (y - 3) * 0.1, y]], 0.3, chrome); ball(cv, 33, 1.4, 0.8, 0.8, lampRed);
      // 画面（いま うつして いる）
      const m = plate(cv, rr(31, 18.4, 13.6, 9.6, 1), pitch, { bw: 0.6 }); patch(cv, m, rr(32, 19.4, 11.6, 7.6, 0.6), skyB); patch(cv, m, [[32, 27], [36, 22.6], [39, 25], [41, 23.4], [44, 27.4]], greenM); star(cv, 40.6 + wave(S.t) * 0.6, 21.6, 1.2, gold, { ol: 'none' });
      plate(cv, rr(47, 33, 17.4, 4, 0.9), pitch, { bw: 0.6 }); text(cv, 49.4, 34.2, 'ON AIR', S.f % 6 < 4 ? '#ff6a5a' : '#8a3030'); for (const y of [40, 41.4]) seam(cv, id, [[47, y], [64, y]], 0.5);
    },
    seams: [[[4, 39], [4, 45]], [[24.6, 39], [24.6, 45.6]]], handle: [[19.4, 40.2]],
    over(cv, S, id) { stripe(cv, id, [[-7, 43.6], [70, 43.6]], 0.7, seaB); plate(cv, rr(-7.6, 43.6, 6, 2.8, 1), black); lamp(cv, 64.4, 42.2, 2.2, 2.8, lampRed); box(cv, -6, 29, 2, 5, black, { r: 0.7 }); plate(cv, rr(8, 12, 7, 2.6, 0.9), lampBl, { bias: S.f % 6 < 3 ? 0.2 : -0.1 }); },
  },
  end: {
    roof: 14.4, sill: 38.6, hw: 18, rw: 15.4, sw: 17, bot: 46.6, mm: black,
    far(cv, S) { plate(cv, rr(2, 12.4, 36, 30, 2.4), white, { bw: 1.6 }); dish(cv, 20, 1.4, 7.6, S); },
    cabOver(cv, S, id, back) { if (back) return; plate(cv, rr(10, 11.4, 20, 3.6, 1), pitch, { bw: 0.7 }); text(cv, 13.8, 12.6, 'ON AIR', S.f % 6 < 4 ? '#ff6a5a' : '#8a3030'); },
    face(cv, S, id, cx) { stripe(cv, id, [[0, 43.2], [40, 43.2]], 0.8, seaB); lamps2(cv, cx, 13, 40.2, (x, y) => lamp(cv, x - 3, y, 6, 2.4, lampOn, 0.8)); grille(cv, cx, 39.8, 11, 3, 2); bumper(cv, cx, 44.2, 18.6, black); numberPlate(cv, cx, 44.4, '8-08'); },
  },
  endB: {
    noWin: true, cabP: [[-18, 42], [-18, 14.6], [-16, 12.4]], roof: 12,
    far() {}, cabOver(cv, S, id) { patch(cv, id, [[0, 30], [40, 24], [40, 40], [0, 40]], seaB, { n: [0, 0], tex: shine(cv, 22, 42) }); patch(cv, id, [[0, 28], [40, 22], [40, 23.6], [0, 29.6]], stitchR); dish(cv, 20, 1.4, 7.6, S); seam(cv, id, [[20, 13], [20, 40]]); plate(cv, rr(8, 17, 10, 6.4, 1), pitch, { bw: 0.6 }); patch(cv, cv.cur, rr(9, 18, 8, 4.4, 0.5), skyB); plate(cv, rr(22, 17, 10, 6.4, 1), pitch, { bw: 0.6 }); for (let i = 0; i < 5; i++) patch(cv, cv.cur, [[23.4 + i * 1.6, 22.6], [24.4 + i * 1.6, 22.6], [24.4 + i * 1.6, 19 + ((i * 3 + S.f) % 4)], [23.4 + i * 1.6, 19 + ((i * 3 + S.f) % 4)]], greenM); for (const d of [-1, 1]) rod(cv, [[20 + d * 1.6, 28], [20 + d * 1.6, 33]], 0.5, chrome); },
    rear(cv, S, id, cx) { stripe(cv, id, [[0, 43.2], [40, 43.2]], 0.8, seaB); lamps2(cv, cx, 15.6, 39.6, (x, y) => lamp(cv, x - 1.3, y, 2.6, 3.4, lampRed)); bumper(cv, cx, 44.2, 18.6, black); numberPlate(cv, cx, 44.4, '8-08'); },
  },
  fx(g, v, S, l, b) { if (l === 'under') { if (v === 'side') exhaust(g, S, 67, 46, { r: 0.5, a: 0.55 }); return; } const x = v === 'side' ? 45 : 15; for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; g.line(arc(x, -1 + b, 3 + p * 9, 3 + p * 9, 150, 235, 12), '#c8f0ff', 0.9 * (1 - p), 2); } if (v === 'side') beam(g, -6.6, 41.4 + b, 11, 3.2); },
});


// ───────────── ロードローラー（大きな 鉄の ローラー・日よけ・けむり） ─────────────
const drum = (cv, x, y, r, S) => { cv.part({ ol: 'line' }); cv.ell(x, y, r, r, steel, { bulge: 0.75 }); const D = cv.cur; cv.crease(arc(x, y, r * 0.86, r * 0.86, 0, 360, 30), 0.16, -0.5, { parts: [D] }); ball(cv, x, y, r * 0.72, r * 0.72, iron, { ol: 'soft', bulge: -0.6 }); for (let i = 0; i < 6; i++) { const a = -S.t * TAU / 6 + (i * TAU) / 6; rod(cv, [[x + Math.cos(a) * r * 0.16, y + Math.sin(a) * r * 0.16], [x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7]], r * 0.07, steel, { ol: 'soft' }); } ball(cv, x, y, r * 0.24, r * 0.24, yel); ball(cv, x, y, r * 0.1, r * 0.1, black, { ol: 'none' }); };
const canopy = (cv, x, y, w, S) => { const id = plate(cv, shape([[x - w / 2, y + 2.4], [x - w / 2 + 1, y + 0.4], [x, y - 0.8], [x + w / 2 - 1, y + 0.4], [x + w / 2, y + 2.4]], 3), yel, { n: [-0.05, -0.1], tex: bandY(cv, [[y - 1, 0.2], [y + 1, -0.1], [y + 3, -0.5]]) }); for (let k = x - w / 2; k < x + w / 2; k += 3) patch(cv, id, [[k, y + 3], [k + 1.5, y + 3], [k + 2.6, y + 1.4], [k + 1.1, y + 1.4]], pitch); ball(cv, x, y - 1.6, 1.7, 1.5, lampOr, { bias: S.f % 6 < 3 ? 0.35 : -0.1 }); };
const road_roller = car({
  open: true, dim: [100, 94], crop: () => 34,
  side: {
    m: yel, r: 7, wheels: [50.4], under: [20, 50], w: { k: 'disc', m: yel, n: 6, hub: black }, arch: false,
    behind(cv) { for (const x of [25.4, 51]) rod(cv, [[x, 36], [x, 5]], 0.7, black); plate(cv, shape([[44.6, 26], [49, 25], [51, 30], [50, 39], [34, 40], [34, 36.4], [44, 35]], 3), black, { n: 'sphere' }); },
    body: [[21, 44], [21, 35], [22.4, 33.6], [31, 33.4], [33, 39], [42, 39], [44, 32], [55, 32], [60, 34], [61, 43], [59, 45.6], [22, 45.8]],
    paint(cv, S, id) { hazard(cv, id, 20, 34, 42.6, 2.6); for (const y of [34.6, 36.2, 37.8]) seam(cv, id, [[52.6, y], [59.6, y]], 0.7); },
    lampR: [59.6, 36, 2, 3], handle: [[36, 41.4]],
    over(cv, S) { text(cv, 24, 36.4, 'KIZUNA', '#8a4a10'); star(cv, 40.4, 42.8, 1.7, orangeM); plate(cv, [[2, 32.4], [20, 30.4], [22, 33], [22, 38], [18.6, 38.6], [18, 35], [6, 36], [4.6, 41.4], [1.6, 41.4]], yel, { bw: 0.9 }); headlamp(cv, 19, 29.4, 1.7, 1.7); rod(cv, [[27.6, 33.6], [28.6, 26.4]], 0.5, black); cv.part({ ol: 'line' }); cv.stroke(arc(28.6, 25.8, 1.3, 3.2, 0, 360, 12), 0.5, black); rod(cv, [[56.6, 32], [56.6, 25], [58, 23.6]], 0.8, steel); },
    last(cv, S) { cv.home(0, 0); drum(cv, 9.6, 39.4, 10.6, S); cv.home(0, jig(S)); plate(cv, rr(1, 37.6, 9.6, 2.6, 1), yel, { bw: 0.8 }); canopy(cv, 38, 3, 35, S); },
  },
  end: {
    hw: 15, sill: 34, sw: 12, bot: 40, tw: 0, mirror: false,
    behind(cv, S, back) { for (const d of [-1, 1]) rod(cv, [[20 + d * 14.6, 38], [20 + d * 14.6, 5]], 0.7, black); plate(cv, rr(8, 26, 24, 14, 3), black, { bw: 1.6 }); void back; },
    face(cv, S, id, cx) { grille(cv, cx, 35.6, 11, 3.4, 3, { rim: black }); lamps2(cv, cx, 10.4, 36.8, (x, y) => headlamp(cv, x, y, 1.9, 1.9)); },
    last(cv, S) { cv.home(0, 0); const id = cv.part({ ol: 'line' }); cv.poly(rr(1.6, 35.4, 36.8, 14.6, 3), steel, { n: [0, 0], tex: bandY(cv, [[35.4, -0.2], [38, 0.24], [40.4, 0.3], [43, -0.1], [47, -0.5], [50, -0.8]]) }); for (let i = 0; i < 4; i++) { const u = ((i + S.t) % 4) / 4, y = 42.7 - Math.cos(u * Math.PI) * 7.2; cv.crease([[1.8, y], [38.2, y]], 0.14, -0.4, { parts: [id] }); } cv.home(0, jig(S)); for (const d of [-1, 1]) plate(cv, rr(20 + d * 18.6 - 1.4, 33.4, 2.8, 11, 1), yel, { bw: 0.8 }); const b = plate(cv, rr(1, 39.6, 38, 2.8, 0.9), yel, { bw: 0.7 }); hazard(cv, b, 1, 39, 39.6, 2.8); canopy(cv, 20, 3, 37, S); },
    rear(cv, S, id, cx) { void id; void cx; },
    lastB(cv, S) { cv.home(0, 0); for (const d of [-1, 1]) wheelF(cv, 20 + d * 13.4, G, 7.4, 13, S, { up: true, pitch: 2.4 }); cv.home(0, jig(S)); const id = plate(cv, rr(5.6, 33, 28.8, 11.6, 1.4), yel, { bw: 1.4 }); for (const y of [35.4, 37, 38.6]) seam(cv, id, [[14, y], [26, y]], 0.7); hazard(cv, id, 5, 35, 41.4, 3); for (const d of [-1, 1]) lamp(cv, 20 + d * 11.4 - 1.5, 36, 3, 2.8, lampRed); star(cv, 20, 36.8 - 3, 1.4, orangeM); canopy(cv, 20, 3, 37, S); },
  },
  fx(g, v, S, l, b) { if (l === 'under') return; if (v === 'side') { exhaust(g, S, 58.4, 22.6 + b, { r: 1, dx: 7, dy: 10, gr: 1.6, c: ['#c8ccd8', '#a0a4b4', '#74788a'] }); for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; puff(g, 20 + p * 5, 49 - p * 1.4, 0.6 + p, 0.6 * (1 - p), ['#fff6e0', '#e8d8b8', '#b8a488']); } } glowDot(g, v === 'side' ? 38 : 20, 1 + b, 6, '#ffb040', S.f % 6 < 3 ? 0.7 : 0.25); },
});

// ───────────── 灯台の ランプカー（紅白の 灯台・まわる 光・波の もよう） ─────────────
const tower = (cv, x, y0, y1, w0, w1, S) => { const id = cv.part({ ol: 'line' }); cv.poly([[x - w1, y1], [x - w0, y0], [x + w0, y0], [x + w1, y1]], white, { n: 'row', cx: 0.9 }); const h = (y1 - y0) / 5, W = (y) => mix(w0, w1, (y - y0) / (y1 - y0)) + 1; for (const k of [0, 2, 4]) { const a = y0 + h * k, c = a + h; patch(cv, id, [[x - W(a), a + 0.5], [x, a + 1], [x + W(a), a + 0.5], [x + W(c), c + 0.5], [x, c + 1], [x - W(c), c + 0.5]], stitchR, { n: 'row', bias: 0 }); } plate(cv, rr(x - 1.2, y1 - h * 2 + 1.6, 2.4, 3, 1.1), glassDk, { bw: 0.5 }); plate(cv, rr(x - w0 - 1.8, y0 - 1.4, w0 * 2 + 3.6, 2, 0.6), black, { bw: 0.6 }); for (const k of [-1, -0.33, 0.33, 1]) rod(cv, [[x + k * (w0 + 1), y0 - 1.4], [x + k * (w0 + 1), y0 - 3.4]], 0.24, black, { ol: 'none' }); const L = plate(cv, rr(x - w0 + 0.4, y0 - 7, w0 * 2 - 0.8, 5.6, 0.6), lampOn, { n: 'row' }); for (const k of [-0.4, 0.4]) stripe(cv, L, [[x + k * w0, y0 - 7], [x + k * w0, y0 - 1]], 0.2, black); cv.part({ ol: 'line' }); cv.poly(shape([[x - w0 - 0.8, y0 - 6.8], [x - w0 * 0.7, y0 - 9], [x, y0 - 10.6], [x + w0 * 0.7, y0 - 9], [x + w0 + 0.8, y0 - 6.8]], 3), stitchR, { n: 'sphere' }); ball(cv, x, y0 - 11, 0.8, 0.8, gold); void S; };
const turnBeam = (g, S, x, y) => { const c = Math.cos(S.t * TAU), k = Math.sign(c) || 1, w = Math.abs(c); for (const d of [1, -1]) if (w > 0.12) gpoly(g, [[x, y - 1], [x + d * k * 34 * w, y - 6], [x + d * k * 34 * w, y + 6], [x, y + 1]], '#fff2a8', (px) => 0.6 * Math.max(0, 1 - Math.abs(px - x) / (34 * w + 0.1))); glowDot(g, x, y, 7 - w * 2, '#fff6c0', 0.8); };
const wavy = (cv, id, x0, x1, y, m, S) => { const P = []; for (let x = x0; x <= x1; x += 1) P.push([x, y + Math.sin((x * 0.5) + S.t * TAU) * 0.7]); patch(cv, id, [...P, [x1, 52], [x0, 52]], m, { ol: 'soft' }); };
const qv_lamp_car = car({
  dim: [100, 94], crop: () => 25,
  side: {
    m: white, r: 5.4, wheels: [9, 47], w: { k: 'wood', m: seaB, sm: white, gap: rubber, rim: 0.7, n: 8, hub: gold }, rim: seaB,
    cab: shape([[2.6, 38], [4, 24], [6.4, 15.6], [10, 13], [29, 12.8], [32, 15], [33, 22], [33, 38]], 4),
    ride: rr(6.8, 17.4, 21.4, 21, [4.4, 1.4, 0.5, 0.5]), seat: [25, 26, 13],
    cabOver(cv, S, id) { stripe(cv, id, [[2, 15.4], [34, 15.2]], 0.55, seaB); tower(cv, 45, 9.6, 38, 4.6, 7, S); const b = ball(cv, 19, 11.4, 3.4, 3.4, stitchR); for (const a of [0.2, 1.77, 3.34, 4.9]) { cv.part({ ol: 'none', clip: b, cast: false }); cv.stroke(arc(19, 11.4, 2.7, 2.7, a * 57, a * 57 + 40, 4), 0.8, white, { n: [-0.1, -0.2] }); } cv.part({ ol: 'soft', clip: b, cast: false }); cv.ell(19, 11.4, 1.7, 1.7, white); },
    body: shape([[-3, 45], [-3.6, 40], [-2, 36.4], [4, 35.6], [30, 36.6], [56, 36.4], [59.6, 38.4], [60, 44], [56, 46.6], [28, 46.8], [0, 46.6]], 4),
    paint(cv, S, id) { wavy(cv, id, -5, 62, 42.4, skyB, S); wavy(cv, id, -5, 62, 44, seaB, { t: S.t + 0.4 }); }, seams: [[[29.6, 37], [29.6, 46]]], handle: [[25.4, 38]], lampF: [-4, 37.6, 2.8, 3], lampR: [58.4, 38, 2, 3],
    over(cv) { plate(cv, rr(-5.6, 43, 6.6, 2.6, 1.1), gold, { bw: 0.9 }); plate(cv, rr(55.6, 43, 6.4, 2.6, 1.1), gold, { bw: 0.9 }); anchor(cv, 30 + 2.4, 40, 1); },
  },
  end: {
    roof: 13, sill: 38, hw: 18, rw: 15, sw: 17, bot: 46.4, rim: seaB, mm: seaB,
    far(cv, S) { tower(cv, 20, 2.6, 30, 4.8, 7, S); },
    face(cv, S, id, cx) { wavy(cv, id, 0, 40, 42.4, skyB, S); wavy(cv, id, 0, 40, 44, seaB, { t: S.t + 0.4 }); lamps2(cv, cx, 13, 40.6, (x, y) => headlamp(cv, x, y, 2.4, 2.4, { rim: gold })); anchor(cv, cx, 40.8, 1.15); bumper(cv, cx, 44.2, 18.6, gold); numberPlate(cv, cx, 44.4, '1-01'); },
  },
  endB: {
    noWin: true, far() {}, cabOver(cv, S) { tower(cv, 20, 9.6, 39, 5, 8, S); },
    rear(cv, S, id, cx) { wavy(cv, id, 0, 40, 41, skyB, S); wavy(cv, id, 0, 40, 43, seaB, { t: S.t + 0.4 }); lamps2(cv, cx, 14.6, 39.4, (x, y) => lamp(cv, x - 1.6, y, 3.2, 3, lampRed)); bumper(cv, cx, 44.2, 18.6, gold); numberPlate(cv, cx, 44.4, '1-01'); },
  },
  fx(g, v, S, l, b) { if (l === 'over') { if (v === 'side') { turnBeam(g, S, 45, 5.6 + b); beam(g, -4.4, 39 + b, 11, 3.2); } else if (v === 'back') turnBeam(g, S, 20, 5.6 + b); else for (const d of [-1, 1]) glowDot(g, 20 + d * 13, 40.6 + b, 5, '#fff2b0', 0.5); } else if (v === 'front') turnBeam(g, S, 20, -1.4 + b); else if (v === 'side') exhaust(g, S, 62, 46, { r: 0.5, a: 0.5 }); },
});
const anchor = (cv, x, y, s) => { rod(cv, [[x, y - 2 * s], [x, y + 2 * s]], 0.42 * s, gold); rod(cv, [[x - 1.2 * s, y - 0.9 * s], [x + 1.2 * s, y - 0.9 * s]], 0.32 * s, gold); cv.part({ ol: 'line', cast: false }); cv.stroke(arc(x, y - 0.2 * s, 2.1 * s, 2.3 * s, 20, 160, 8), 0.42 * s, gold); };

// ───────────── 自動運転 ホバーポッド（ガラスの たまご・光の 輪・画面） ─────────────
const podW = fineMat({ r: ['#4a5a80', '#8496bc', '#bccbe4', '#e6eefb', '#ffffff', '#ffffff'], th: [-0.4, -0.08, 0.24, 0.52, 0.86], ln: '#2a3558' }), cyan = fineMat({ r: ['#0e6a8a', '#1fa4c4', '#4fe0f0', '#a4fbff', '#ffffff', '#ffffff'], th: [-0.7, -0.35, 0.1, 0.6, 0.85], ln: '#0c3c58' });
const podY = (S) => -0.6 + wave(S.t, 0) * 0.6;
const pod = {
  dim: [96, 94], ms: 90, hopY: (S) => podY(S) + 0.4, crop: () => 33,
  paint(cv, v, l, S) {
    const y = podY(S); cv.home(0, y); const cx = v === 'side' ? 30 : 22 + 6, o = v === 'side' ? 0 : 0, X = v === 'side' ? 29 : 22, W = v === 'side' ? 27 : 20; void cx; void o;
    if (l === 'back') {
      // 座席と 中の 画面
      plate(cv, shape([[X - W + 3, 36], [X - W * 0.8, 20], [X - W * 0.4, 9], [X, 5], [X + W * 0.4, 9], [X + W * 0.8, 20], [X + W - 3, 36], [X, 42]], 5), inside, { n: 'sphere', bias: 0.1 });
      plate(cv, rr(v === 'side' ? 37 : 11.4, 22, v === 'side' ? 7 : 21, 18, 3), podW, { bw: 1.6 });
      return;
    }
    if (v === 'side') { plate(cv, rr(15, 28, 1.4, 6, 0.5), cyan, { bw: 0.4 }); rod(cv, [[17, 36], [15.8, 32]], 0.5, podW); }
    // 下の 船体
    const P = v === 'side' ? [[0.6, 36], [4, 33.4], [14, 34.6], [29, 36], [44, 34.6], [54, 32], [58, 34.6], [56, 41], [46, 47.4], [30, 49.4], [13, 47.4], [3.6, 42]] : [[X - 20.6, 34], [X - 12, 35.6], [X, 36.4], [X + 12, 35.6], [X + 20.6, 34], [X + 20, 41], [X + 13, 47.6], [X, 49.4], [X - 13, 47.6], [X - 20, 41]];
    const id = cv.part({ ol: 'line' }); cv.poly(shape(P, 5), podW, { n: 'sphere', sph: [X, 40, W + 4, 10.4] });
    const R = v === 'side' ? [[0, 39.4], [14, 41.6], [30, 42.6], [46, 41.4], [58, 38]] : [[X - 21, 39.4], [X - 10, 41.8], [X, 42.4], [X + 10, 41.8], [X + 21, 39.4]];
    stripe(cv, id, shape([...R, ...R.slice().reverse()], 4).slice(0, 17), 0.9, black); stripe(cv, id, shape([...R, ...R.slice().reverse()], 4).slice(0, 17), 0.36, cyan, { bias: 0.2 });
    seam(cv, id, v === 'side' ? [[22, 35.6], [21, 40], [23, 48.6]] : [[X - 9, 36], [X - 8, 48.4]], 0.4); if (v !== 'side') seam(cv, id, [[X + 9, 36], [X + 8, 48.4]], 0.4);
    if (v === 'side') { ball(cv, 4.4, 37.4, 2.2, 1.7, cyan, { bias: 0.2 }); plate(cv, shape([[48, 33], [56, 26], [61.4, 24.6], [59.4, 33], [55, 37]], 3), podW, { n: 'sphere' }); lamp(cv, 57.4, 27, 1.6, 4.6, lampRed); star(cv, 34, 39.4, 1.9, gold); plate(cv, shape([[36, 44.4], [47, 43.6], [44, 47.4], [37, 48]], 2), black, { bw: 0.7 }); } else if (v === 'front') { const q = plate(cv, rr(X - 7.6, 37.4, 15.2, 5.6, 2.4), pitch, { bw: 0.6 }); void q; for (const d of [-1, 1]) { if (S.f === 3) rod(cv, [[X + d * 3.6 - 1.2, 40.4], [X + d * 3.6 + 1.2, 40.4]], 0.3, cyan, { ol: 'none' }); else ball(cv, X + d * 3.6, 40.2, 1.1, 1.5, cyan, { ol: 'none', bias: 0.3 }); } for (const d of [-1, 1]) ball(cv, X + d * 15, 38.4, 2.1, 1.5, cyan, { bias: 0.2 }); } else { for (const d of [-1, 1]) { ball(cv, X + d * 12.6, 41, 3.2, 3.2, black); ball(cv, X + d * 12.6, 41, 2.1, 2.1, cyan, { ol: 'soft', bias: S.f % 2 ? 0.3 : 0.1 }); lamp(cv, X + d * 17 - 1, 35.6, 2, 3, lampRed); } star(cv, X, 41, 2.4, gold); }
    for (const d of v === 'side' ? [-15, 14] : [-10, 10]) { plate(cv, shape([[X + d - 4.6, 47.6], [X + d + 4.6, 47.6], [X + d + 3.4, 50.4], [X + d - 3.4, 50.4]], 2), black, { bw: 0.6 }); rod(cv, [[X + d - 3, 50.2], [X + d + 3, 50.2]], 0.5, cyan, { bias: 0.3, ol: 'soft' }); }
    // ドームの わく
    const D = domeP(X, W); cv.part({ ol: 'line', cast: false }); cv.stroke(D, 0.62, podW);
  },
  fx(g, v, S, l) {
    const X = v === 'side' ? 29 : 22, W = v === 'side' ? 27 : 20, y = podY(S);
    if (l === 'under') { for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; g.line(arc(X, 53.4, (W * 0.5) + p * W * 0.6, 1 + p * 1.6, 0, 360, 30), '#8af4ff', 0.9 * (1 - p), 2); } for (const d of v === 'side' ? [-15, 14] : [-10, 10]) gpoly(g, [[X + d - 3, 50 + y], [X + d + 3, 50 + y], [X + d + 5.4, 54], [X + d - 5.4, 54]], '#7af0ff', 0.5); return; }
    const D = domeP(X, W).map(([a, b]) => [a, b + y]); gpoly(g, D, '#b8f0ff', (x, q) => { const u = (x - (X - W)) / (2 * W) + (q - y) / 80; return (u > 0.26 && u < 0.33) || (u > 0.36 && u < 0.38) || (u > 1.02 && u < 1.08) ? 0.55 : 0.1; });
    sparkles(g, S, [[X - W + 4, 10, 1.8], [X + W - 5, 16, 1.6, 0.5]], ['#ffffff', '#b0f8ff']); if (v === 'side') { speedLines(g, S, [[60, 30, 8, 0], [58, 40, 9, 0.4]], '#a8f8ff', 0.8); beam(g, 3, 37.4 + y, 11, 2.6, '#c8fbff'); }
  },
};
const domeP = (X, W) => { const o = []; for (let i = 0; i <= 24; i++) { const a = Math.PI + (i / 24) * Math.PI; o.push([X + Math.cos(a) * (W - 2.6), 35 + Math.sin(a) * 35.6]); } return o; };

export const CARS = { taxi, patrol_car, limo, spy_car, open_car, gold_open_car, kart, relief_car, kei_truck, fire_truck, lift_truck, kitchen_car, town_bus, team_bus, live_truck, relay_car, road_roller, qv_lamp_car, hover_pod: pod };
void [leather, at, cut, bandX];
