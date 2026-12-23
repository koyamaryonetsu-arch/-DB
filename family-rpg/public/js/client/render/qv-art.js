// より道 2.0「攻めの クエスト」の 絵（docs/plan-quests-v2.md）
// ・addQvArt(ART) … 物の 絵（'mon:<id>' の NPC。render/monsters.js が よぶ）: 手配書の 板・雪の やま
// ・addQvVehicleArt(ART, kit) … 出会いクエストの 乗り物（render/vehicle-art.js が よぶ）: 灯台の ランプカー・家族の 三人乗り自転車
// ・wantedCanvas(c, color) … 手配の 魔物（フィールド）: まわりが 光り、ふつうの 魔物より 少し 大きい（2D・2.5D どちらも。client/field.js）
// ・bangCanvas(c) … 「あとで」で 待って いる 人の 頭の 上の「！」（client/field.js）
// かきかたは family-art.js と おなじ（g … w・h の わりあいで かく。f … 0 か 1 の コマ）
import { spark } from './ch3-draw.js';

// ───────────── 手配書の 板（赤い やね・赤い わくの 手配書）─────────────
const WB = { W: '#8a5a2a', WD: '#5a3a1a', WL: '#c89050', R: '#a82a2a', RD: '#6a1a1a', P: '#f4e4c0', PD: '#c8b088', K: '#3a2a1a', X: '#c83a3a', G: '#f2c14e' };
function wantedBoard(g, f) {
  const C = WB;
  g.rect(0.16, 0.5, 0.08, 0.48, C.WD); g.rect(0.76, 0.5, 0.08, 0.48, C.WD);
  g.rect(0.06, 0.16, 0.88, 0.56, C.WD);
  g.rect(0.09, 0.19, 0.82, 0.5, C.W);
  g.rect(0.09, 0.19, 0.82, 0.04, C.WL);
  g.poly([[0.0, 0.18], [0.5, 0.0], [1.0, 0.18], [0.94, 0.2], [0.5, 0.06], [0.06, 0.2]], C.RD);
  g.poly([[0.02, 0.17], [0.5, 0.02], [0.98, 0.17], [0.5, 0.08]], C.R);
  // 手配書 4まい（赤い わく・まん中に 魔物の かげ）
  [[0.12, 0.24], [0.52, 0.24], [0.12, 0.46], [0.52, 0.46]].forEach(([x, y]) => {
    const w = 0.34, h = 0.2;
    g.rect(x + 0.01, y + 0.01, w, h, C.PD);
    g.rect(x, y, w, h, C.X);
    g.rect(x + 0.02, y + 0.02, w - 0.04, h - 0.04, C.P);
    g.ell(x + w / 2, y + h * 0.55, 0.06, 0.05, C.K);
    g.rect(x + 0.05, y + 0.03, w - 0.1, 0.02, C.K);
  });
  if (f) spark(g, 0.86, 0.12, 0.07, C.G, '#ffffff');
}
// ───────────── 雪の やま（ふわふわの 雪）─────────────
const SN = { S: '#f4f8ff', SD: '#c8d8ee', SL: '#ffffff', B: '#8aa8d8' };
function snowPile(g, f) {
  g.ell(0.5, 0.78, 0.44, 0.18, SN.SD);
  g.ell(0.5, 0.66, 0.38, 0.24, SN.S);
  g.ell(0.38, 0.56, 0.16, 0.12, SN.SL);
  g.ell(0.64, 0.6, 0.12, 0.09, SN.SL);
  g.rect(0.2, 0.86, 0.6, 0.04, SN.B);
  if (f) spark(g, 0.74, 0.34, 0.06, SN.B, '#ffffff');
}

export function addQvArt(ART) {
  ART.qv_board = { size: [28, 30], field: 30, npc: 1, pal: [...Object.values(WB), '#ffffff'], draw: wantedBoard };
  ART.qv_snow_pile = { size: [16, 12], field: 16, pal: [...Object.values(SN)], draw: snowPile };
}

// ───────────── 乗り物 ─────────────
export function addQvVehicleArt(ART, kit) {
  const { carArt, bikeArt, box, rgba } = kit;
  // 灯台の ランプカー（白と 赤の しま・やねに 小さな 灯台。ランプが 回る）
  ART.qv_lamp_car = carArt({
    body: '#f4f4f8', len: 56, h: 12, roof: 'cab', cab: [6, 26], stripe: '#d83a3a', rim: '#c8ccd8', wheelR: 5, wheelX: [12, 44], seatX: 14, roofCol: '#f4f4f8', winH: 13,
    extra(p, view, f, layer, g) {
      if (layer !== 'front') return;
      const x = view === 'side' ? 38 : g.cx - 4;
      // 小さな 灯台（白と 赤の しま）・てっぺんの ランプ
      for (let i = 0; i < 4; i++) box(p, x, g.top - 3 - i * 4, 8, 4, i % 2 ? '#d83a3a' : '#f4f4f8', { r: 0 });
      box(p, x - 1, g.top - 21, 10, 4, '#3a3a48', { r: 1 });
      p.rect(x + 1, g.top - 20, 6, 2, f ? '#fff4a0' : '#f2c14e');
    },
    fx(p, view, f, { w, top }) {
      // 回る 光
      const x = view === 'side' ? 42 : w / 2;
      const dx = f ? 10 : -10;
      for (let k = 1; k <= 3; k++) p.set(x + dx * k / 3, top - 20, rgba('#fff4a0', 0.85 - k * 0.2));
    },
    shadowScale: 2,
  });
  // 家族の 三人乗り自転車（みどりの 大きな 自転車）
  ART.qv_family_bike = bikeArt({ kind: 'mamachari', color: '#3ab86a' });
  // 大なべの ふたの そり（第140回 A班）: まるい 銀の ふた・まるまった 木の そり足・うしろに おたまの さお と ランプ
  const S1 = '#c8d4e4', S2 = '#8a98b4', S3 = '#f4f8ff', W1 = '#a8683a', W2 = '#6e4022', CU = '#d8884a', LT = '#ffd86a';
  const BOB = [0, -1, 0], H = 58, SW = 58, FW = 46;
  const lid = (p, cx, g, rx) => {
    p.ellipse(cx, g + 3, rx - 3, 5, S2); p.ellipse(cx, g + 1, rx, 5, CU); p.ellipse(cx, g, rx, 5, S1); p.ellipse(cx, g - 0.4, rx - 3, 3.6, S3); p.ellipse(cx + 1, g + 0.4, rx - 4, 3.2, S1);
  };
  const ladle = (p, x, y0, g) => { p.vline(x, y0 + 5, g, W1); p.vline(x + 1, y0 + 5, g, W2); p.ellipse(x + 0.5, y0 + 2, 5, 4, S2); p.ellipse(x, y0 + 1, 4, 3, S1); p.set(x - 2, y0, S3); };
  ART.qv_dish_sled = {
    frames: 3,
    size: (view) => (view === 'side' ? [SW, H] : [FW, H]),
    rider: (view, f) => ({ x: (view === 'side' ? 26 : FW / 2) - 16, y: H - 12 + BOB[f] - 31, crop: 33, frame: 0 }),
    paint(p, view, f, layer) {
      const g = H - 11 + BOB[f];
      if (view === 'side') {
        if (layer === 'back') { ladle(p, 50, 14 + BOB[f], g); p.rect(44, 21 + BOB[f], 5, 6, '#4a3a2a'); p.rect(45, 22 + BOB[f], 3, 4, LT); return lid(p, 28, g, 24); }
        for (const x of [14, 40]) { p.vline(x, g + 4, H - 3, W1); p.vline(x + 1, g + 4, H - 3, W2); }
        p.hline(6, 50, H - 2, W1); p.hline(6, 50, H - 1, W2); // そり足（前が くるり）
        p.ellipse(5, H - 6, 4, 4, W1); p.ellipse(5.4, H - 6, 2.2, 2.2, W2); p.set(5, H - 6, LT);
        for (let x = 6; x < 50; x += 5) p.set(x, g + 2, '#4a8ac8'); // ふちの 青い もよう
        return undefined;
      }
      if (layer === 'back') { if (view === 'front') ladle(p, 33, 12 + BOB[f], g); return lid(p, FW / 2, g, 20); }
      for (const x of [9, FW - 11]) { p.rect(x, g + 4, 3, H - g - 4, W1); p.vline(x + 2, g + 4, H - 1, W2); if (view === 'front') p.ellipse(x + 1, H - 6, 3, 4, W1); }
      if (view === 'back') { ladle(p, 33, 12 + BOB[f], g); p.rect(37, 20 + BOB[f], 5, 6, '#4a3a2a'); p.rect(38, 21 + BOB[f], 3, 4, LT); }
      return undefined;
    },
    fx(p, view, f) { const x = view === 'side' ? 46 : view === 'back' ? 39 : 0; if (x) for (const [dx, dy] of [[-4, 0], [4, 0], [0, -5], [0, 5]]) p.set(x + dx, 24 + dy + BOB[f], rgba(LT, f ? 0.7 : 0.4)); },
    fxUnder: false,
    shadowScale: 1.5,
  };
}

// ───────────── 手配の 魔物（光る・少し 大きい）─────────────
export const WANTED_SCALE = 1.35;
const glowCache = new Map();
export function wantedCanvas(c, color) {
  if (!c || typeof document === 'undefined') return c;
  let byColor = glowCache.get(c);
  if (!byColor) glowCache.set(c, (byColor = new Map()));
  const hit = byColor.get(color);
  if (hit) return hit;
  const r = c.res || 1;
  const pad = Math.ceil(6 * r);
  const w = Math.round(c.width * WANTED_SCALE), h = Math.round(c.height * WANTED_SCALE);
  const out = document.createElement('canvas');
  out.width = w + pad * 2;
  out.height = h + pad;
  if (c.res) out.res = c.res;
  const x = out.getContext('2d');
  x.imageSmoothingEnabled = false;
  // 光（同じ 形を 色で ぬって ぼかす）
  const sil = document.createElement('canvas');
  sil.width = w; sil.height = h;
  const sx = sil.getContext('2d');
  sx.imageSmoothingEnabled = false;
  sx.drawImage(c, 0, 0, w, h);
  sx.globalCompositeOperation = 'source-in';
  sx.fillStyle = color;
  sx.fillRect(0, 0, w, h);
  x.save();
  x.filter = `blur(${Math.max(2, Math.round(3 * r))}px)`;
  x.globalAlpha = 0.9;
  x.drawImage(sil, pad, pad / 2);
  x.drawImage(sil, pad, pad / 2);
  x.restore();
  x.drawImage(c, pad, pad / 2, w, h);
  byColor.set(color, out);
  return out;
}

// ───────────── 「！」（待って いる 人）─────────────
const bangCache = new Map();
export function bangCanvas(c) {
  if (!c || typeof document === 'undefined') return c;
  const hit = bangCache.get(c);
  if (hit) return hit;
  const r = c.res || 1;
  const top = Math.round(9 * r);
  const out = document.createElement('canvas');
  out.width = c.width;
  out.height = c.height + top;
  if (c.res) out.res = c.res;
  const x = out.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(c, 0, top);
  // 黄色い ふきだしに 赤い「！」
  const cx = Math.round(c.width / 2), bw = Math.round(6 * r), bh = Math.round(8 * r);
  x.fillStyle = '#3a2a1a';
  x.fillRect(cx - bw / 2 - r, 0, bw + 2 * r, bh + r);
  x.fillStyle = '#ffd84a';
  x.fillRect(cx - bw / 2, Math.round(r / 2), bw, bh);
  x.fillStyle = '#d83a2a';
  x.fillRect(cx - r, Math.round(1.5 * r), 2 * r, Math.round(4 * r));
  x.fillRect(cx - r, Math.round(6.5 * r), 2 * r, Math.max(1, Math.round(1.2 * r)));
  bangCache.set(c, out);
  return out;
}
