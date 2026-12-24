// 第143回: 戦いの 背景の 天気（battle.skyLook。フィールドの 天気と 同じ）
// back … 魔物の うしろ（空の 色・雲・雨・虹・光）/ front … 魔物の 前（ほんの 少しだけ。読みやすさが さき）
import { makeCanvas, ctxOf } from './pixel.js';
import { bowArt, softArt, BOW_W, BOW_H } from './sky-fx.js';

const HOR = 78; // 空と 地面の さかい（battlefx.js の battleBackground）
const rnd = (a, b) => a + Math.random() * (b - a);
const BACK_N = { rain: 46, thunder: 60, snow: 40, sand: 40 }, FRONT_N = { rain: 9, thunder: 12, snow: 8, sand: 8 };

export class SkyBattle {
  constructor(look, BW, BH, q = 1) {
    this.look = look;
    this.W = BW; this.H = BH;
    this.t = 0;
    this.flash = 0;
    this.boltIn = 4000;
    const make = (n) => Array.from({ length: Math.round((n || 0) * q) }, () => ({ x: rnd(0, BW), y: rnd(-10, BH), v: rnd(0.85, 1.15), ph: rnd(0, 6.3) }));
    this.back = make(BACK_N[look]);
    this.front = make(FRONT_N[look]);
    this.leaves = look === 'wind' ? Array.from({ length: Math.round(12 * q) }, () => ({ x: rnd(0, BW), y: rnd(0, BH), v: rnd(55, 110), ph: rnd(0, 6.3), c: Math.floor(rnd(0, 3)) })) : [];
    this.clouds = ['cloud', 'rain', 'thunder', 'snow'].includes(look) ? this.cloudBand() : null;
  }

  // 空の 雲（1回だけ 作る。はしは 空に とける）
  cloudBand() {
    const c = makeCanvas(this.W * 2, HOR), x = ctxOf(c), dark = this.look === 'thunder' ? [72, 78, 104] : this.look === 'rain' ? [108, 120, 142] : this.look === 'snow' ? [196, 208, 226] : [176, 188, 204];
    const g = x.createLinearGradient(0, 0, 0, HOR);
    g.addColorStop(0, `rgba(${dark},0.86)`); g.addColorStop(0.6, `rgba(${dark},0.5)`); g.addColorStop(1, `rgba(${dark},0.1)`);
    x.fillStyle = g; x.fillRect(0, 0, c.width, HOR);
    for (let i = 0; i < 26; i++) {
      const cx = (i * 83) % c.width, cy = 6 + ((i * 29) % 40), w = 44 + ((i * 37) % 50), up = i % 2 ? 26 : -18;
      const s = makeCanvas(64, 64), sx = ctxOf(s);
      sx.drawImage(softArt(), 0, 0); sx.globalCompositeOperation = 'source-in';
      sx.fillStyle = `rgb(${dark.map((v) => Math.max(0, Math.min(255, v + up)))})`; sx.fillRect(0, 0, 64, 64);
      x.globalAlpha = 0.5;
      for (const o of [-c.width, 0, c.width]) x.drawImage(s, cx + o - w / 2, cy - w * 0.16, w, w * 0.34);
      x.globalAlpha = 1;
    }
    return c;
  }

  drawBack(x, dt, audio = null) {
    const { W, H } = this, sec = Math.min(0.05, dt / 1000), look = this.look;
    this.t += Math.min(100, dt);
    const im = x.imageSmoothingEnabled;
    x.imageSmoothingEnabled = true;
    if (this.clouds) {
      const o = ((this.t / 1000) * (look === 'thunder' ? 5 : 2.5)) % (W * 2);
      x.drawImage(this.clouds, -o, 0); if (o > W) x.drawImage(this.clouds, W * 2 - o, 0);
    }
    if (look === 'rain' || look === 'thunder') { x.fillStyle = look === 'thunder' ? 'rgba(26,34,66,0.24)' : 'rgba(40,54,88,0.16)'; x.fillRect(0, HOR, W, H - HOR); }
    if (look === 'bow') { x.globalAlpha = 0.6; x.drawImage(bowArt(), W * 0.06, 8, W * 0.88, W * 0.88 * (BOW_H / BOW_W)); x.globalAlpha = 1; }
    if (look === 'fog') {
      if (!this.fog) { this.fog = makeCanvas(4, 64); const f = ctxOf(this.fog), g = f.createLinearGradient(0, 0, 0, 64); for (const [p, a] of [[0, 0.42], [0.45, 0.66], [0.6, 0.5], [1, 0.12]]) g.addColorStop(p, `rgba(226,234,242,${a})`); f.fillStyle = g; f.fillRect(0, 0, 4, 64); }
      x.drawImage(this.fog, 0, 0, W, H);
      for (let i = 0; i < 4; i++) { x.globalAlpha = 0.3; const p = ((i * 90 + (this.t / 1000) * (4 + i)) % (W + 160)) - 80; x.drawImage(softArt(), p - 70, HOR - 26 + i * 9, 140, 34); }
      x.globalAlpha = 1;
    }
    if (look === 'sand') { x.fillStyle = 'rgba(226,190,130,0.2)'; x.fillRect(0, 0, W, H); }
    if (look === 'thunder') {
      this.flash = Math.max(0, this.flash - sec * 1.9); this.boltIn -= dt;
      if (this.boltIn < 0) { this.boltIn = rnd(7000, 14000); this.flash = 1; this.bx = rnd(0.2, 0.8); audio?.farThunder?.(0.8, rnd(0.9, 1.8)); }
      if (this.flash > 0.01) { x.globalAlpha = this.flash * 0.42; x.drawImage(softArt(), W * this.bx - 90, -34, 180, 84); x.globalAlpha = 1; }
    }
    x.imageSmoothingEnabled = im;
    this.flakes(x, this.back, sec, 1, 0.42);
    if (this.leaves.length) this.windy(x, sec);
  }

  drawFront(x, dt) { if (this.front.length) this.flakes(x, this.front, Math.min(0.05, dt / 1000), 1.35, 0.26); }

  flakes(x, list, sec, z, a) {
    const { W, H, look } = this;
    if (!list.length) return;
    if (look === 'rain' || look === 'thunder') {
      const sl = look === 'thunder' ? -0.26 : -0.16, len = 10 * z;
      x.strokeStyle = `rgba(214,230,255,${a})`; x.lineWidth = 0.7 * z; x.beginPath();
      for (const p of list) { const v = 250 * z * p.v * sec; p.y += v; p.x += v * sl; if (p.y > H + 4) { p.y = -12; p.x = rnd(0, W + 30); } x.moveTo(p.x, p.y); x.lineTo(p.x - len * sl, p.y - len); }
      x.stroke();
      return;
    }
    const sand = look === 'sand';
    x.fillStyle = sand ? `rgba(248,222,166,${a + 0.3})` : `rgba(255,255,255,${a + 0.4})`;
    for (const p of list) {
      p.x += (sand ? 60 : Math.sin(this.t / 700 + p.ph) * 7) * z * sec; p.y += (sand ? Math.sin(this.t / 400 + p.ph) * 4 : 17 * p.v) * z * sec;
      if (p.y > H + 2) { p.y = -2; p.x = rnd(0, W); } if (p.x > W + 3) p.x = -3;
      if (sand) x.fillRect(p.x, p.y, 3 * z, 0.8); else { x.beginPath(); x.arc(p.x, p.y, 0.95 * z, 0, 6.3); x.fill(); }
    }
  }

  windy(x, sec) {
    const { W, H } = this, t = this.t / 1000, cols = ['#8ccc52', '#d8b04a', '#5aa648'];
    for (const p of this.leaves) {
      p.x += p.v * sec; p.y += (Math.sin(t * 2.3 + p.ph) * 18 + 6) * sec;
      if (p.x > W + 5) { p.x = -5; p.y = rnd(0, H * 0.9); } if (p.y > H) p.y = 0;
      x.fillStyle = cols[p.c]; x.beginPath(); x.ellipse(p.x, p.y, 2, 0.5 + 0.7 * Math.abs(Math.cos(t * 4 + p.ph)), (t * 4 + p.ph) % 6.28, 0, 6.3); x.fill();
    }
    x.lineWidth = 0.7;
    for (let i = 0; i < 2; i++) {
      const u = (t * 0.45 + i * 0.5) % 1, X = u * (W + 160) - 60, Y = 22 + i * 46 + Math.floor(t * 0.45 + i * 0.5) % 3 * 12;
      x.strokeStyle = `rgba(255,255,255,${0.42 * Math.sin(u * Math.PI)})`;
      x.beginPath(); x.moveTo(X - 60, Y); x.bezierCurveTo(X - 38, Y - 5, X - 20, Y + 4, X, Y - 1); x.stroke();
    }
  }
}
