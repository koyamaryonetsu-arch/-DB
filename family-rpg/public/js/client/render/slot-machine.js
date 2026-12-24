// 第141回 A組: スロットの まどの 台（看板・ランプ・リール・レバー）
//   ・動かない 所（台・わく・リールの 紙・まるみの かげ）は 1回だけ かいて はりつける
//   ・毎コマ かくのは 動く 物だけ。止まって いる 間は ランプの ために 1びょうに 6回だけ かく
//   ・リールの 大きさ（1つ 80×72 が 3だん）は まえと おなじ
import { cv, rr, lin, rad, star, once } from './room-casino-art.js';
import { putSymbol, symbolCanvas } from './casino.js';
import { SLOT_PAYS } from '../../shared/data/casino.js';

export const MW = 354, MH = 292; // 台 ぜんたい（右に レバー）
export const CELL_W = 80, CELL_H = 72, GAP = 12;
const X0 = 32, Y0 = 48, RW3 = CELL_W * 3 + GAP * 2, RH3 = CELL_H * 3; // リールの 左上・大きさ
const BW = 328; // 台の はば（のこりは レバー）
const FONT = 'DotGothic16, monospace';
const RAINBOW = ['#ffd84a', '#ff6a8a', '#5ae0ff', '#8aff6a', '#c08aff'];
const LEV = { x: 340, y: 176, len: 84 };

// ランプの 場所（上の 看板の ふち と 左右の はしら）
const LAMPS = (() => {
  const P = [];
  for (let i = 0; i < 17; i++) P.push([20 + i * (BW - 40) / 16, 38.5]);
  for (let j = 0; j < 9; j++) { P.push([BW - 13, 58 + j * 25]); }
  for (let i = 16; i >= 0; i--) P.push([20 + i * (BW - 40) / 16, MH - 14]);
  for (let j = 8; j >= 0; j--) P.push([13, 58 + j * 25]);
  return P;
})();

const body = (k) => once(`slotBody${k}`, () => {
  const [c, x] = cv(MW * k, MH * k);
  x.scale(k, k);
  // レバーの つけね
  x.fillStyle = '#2a0c34'; rr(x, BW - 6, LEV.y - 20, 18, 40, 6); x.fill();
  x.fillStyle = lin(x, 0, LEV.y - 18, 0, LEV.y + 18, '#ffe9a0', '#d8a038', '#7a4a14'); rr(x, BW - 6, LEV.y - 18, 16, 36, 5); x.fill();
  // 台（紫の 金ぞく・金の ふち）
  x.fillStyle = '#1a0820'; rr(x, 0, 8, BW, MH - 8, 16); x.fill();
  x.fillStyle = lin(x, 0, 8, 0, MH, '#fff2b4', '#e8b444', '#a86c1c', '#e8b444', '#8a5414'); rr(x, 2, 10, BW - 4, MH - 12, 15); x.fill();
  x.fillStyle = lin(x, 0, 0, BW, 0, '#4a1258', '#8c2c92', '#a63ea6', '#8c2c92', '#4a1258'); rr(x, 6, 14, BW - 12, MH - 20, 12); x.fill();
  x.fillStyle = lin(x, 0, 14, 0, MH, 'rgba(255, 255, 255, 0.24)', 'rgba(255, 255, 255, 0)', 'rgba(20, 0, 30, 0.4)'); rr(x, 6, 14, BW - 12, MH - 20, 12); x.fill();
  // 看板
  const w = 176, a = (BW - w) / 2;
  x.fillStyle = '#1a0820'; rr(x, a - 3, 0, w + 6, 34, 15); x.fill();
  x.fillStyle = lin(x, 0, 0, 0, 34, '#fff4bc', '#e0a838', '#8a5414'); rr(x, a - 1, 1.5, w + 2, 31, 14); x.fill();
  x.fillStyle = lin(x, 0, 4, 0, 30, '#e8385a', '#8e1236'); rr(x, a + 3, 5, w - 6, 24, 11); x.fill();
  x.fillStyle = 'rgba(255, 255, 255, 0.2)'; rr(x, a + 8, 6.6, w - 16, 7, 3.5); x.fill();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.font = `bold 19px ${FONT}`; x.lineWidth = 4.5; x.strokeStyle = '#4a0820'; x.strokeText('ラッキースロット', BW / 2, 17.6); x.fillStyle = lin(x, 0, 8, 0, 28, '#ffffff', '#ffe888', '#ffc040'); x.fillText('ラッキースロット', BW / 2, 17.6);
  // ランプの 台座
  for (const [px, py] of LAMPS) { x.fillStyle = '#2a0c34'; x.beginPath(); x.arc(px, py, 4.6, 0, 7); x.fill(); x.fillStyle = '#7a4a1c'; x.beginPath(); x.arc(px, py, 3.6, 0, 7); x.fill(); }
  // リールの 窓
  x.fillStyle = '#1a0820'; rr(x, X0 - 11, Y0 - 5, RW3 + 22, RH3 + 10, 9); x.fill();
  x.fillStyle = lin(x, 0, Y0, 0, Y0 + RH3, '#fff2b4', '#c88a28', '#f0c458', '#8a5414'); rr(x, X0 - 9, Y0 - 4, RW3 + 18, RH3 + 8, 8); x.fill();
  x.fillStyle = '#170a22'; rr(x, X0 - 5, Y0 - 2, RW3 + 10, RH3 + 4, 5); x.fill();
  // 下の かざり板
  x.fillStyle = 'rgba(20, 0, 30, 0.35)'; rr(x, 24, MH - 24, BW - 48, 3, 1.5); x.fill();
  return c;
});
const paper = (k) => once(`slotPaper${k}`, () => {
  const [c, x] = cv(CELL_W * k, RH3 * k);
  x.scale(k, k);
  x.fillStyle = lin(x, 0, 0, CELL_W, 0, '#e4dccc', '#fffdf6', '#ffffff', '#fffdf6', '#e4dccc'); x.fillRect(0, 0, CELL_W, RH3);
  return c;
});
const shade = (k) => once(`slotShade${k}`, () => {
  const [c, x] = cv(CELL_W * k, RH3 * k);
  x.scale(k, k);
  x.fillStyle = lin(x, 0, 0, 0, RH3, [0, 'rgba(24, 8, 44, 0.72)'], [0.12, 'rgba(24, 8, 44, 0.3)'], [0.28, 'rgba(24, 8, 44, 0)'], [0.72, 'rgba(24, 8, 44, 0)'], [0.88, 'rgba(24, 8, 44, 0.3)'], [1, 'rgba(24, 8, 44, 0.72)']); x.fillRect(0, 0, CELL_W, RH3);
  x.fillStyle = 'rgba(255, 255, 255, 0.35)'; x.fillRect(4, RH3 * 0.3, 1.6, RH3 * 0.4);
  return c;
});
const glow = (k, rgb) => once(`slotGlow${k}${rgb}`, () => {
  const S = 24 * k, [c, x] = cv(S, S), g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, `rgba(${rgb}, 0.9)`); g.addColorStop(0.35, `rgba(${rgb}, 0.35)`); g.addColorStop(1, `rgba(${rgb}, 0)`);
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  return c;
});
// 回って いる 絵がら（たてに ぶれた 1まい。3まい かさねて かくより 軽い）
const blurs = new Map();
function blurOf(id, k) {
  const src = symbolCanvas(id); // ぷるりんの こまかい 絵が できたら かきなおす
  const old = blurs.get(id + k);
  if (old && old.src === src) return old.c;
  const [c, x] = cv(64 * k, 112 * k);
  x.scale(k, k);
  for (let i = -14; i <= 14; i++) { x.globalAlpha = 0.075; putSymbol(x, id, 0, 24 + i * 1.7, 64); }
  blurs.set(id + k, { c, src });
  return c;
}

export class SlotMachine {
  constructor(k = 2) {
    this.k = k;
    this.cv = document.createElement('canvas');
    this.cv.className = 'cs-reels';
    this.cv.width = MW * k; this.cv.height = MH * k;
    this.x = this.cv.getContext('2d');
    this.x.setTransform(k, 0, 0, k, 0, 0);
    this.last = -1e9;
    this.lever = -1e9;
    this.winAt = 0;
  }

  // レバーを 引く
  pull(now) { this.lever = now; }

  // reels: { strip, pos, draw, v } ×3・fx: { flash: 当たりの 段（null）, spinning, reach, pay }
  draw(reels, now, fx = {}) {
    const lev = (now - this.lever) / 560; // 0〜1 … レバーが 下りて もどる
    const busy = fx.spinning || fx.flash || fx.reach || lev < 1 || this.wasBusy;
    if (!busy && now - this.last < 165) return false;
    this.wasBusy = !!(fx.spinning || fx.flash || fx.reach || lev < 1);
    this.last = now;
    if (fx.flash && !this.flashOn) this.winAt = now;
    this.flashOn = !!fx.flash;
    const { x, k } = this, flash = fx.flash, big = flash === 'big' || flash === 'mega' || flash === 'jackpot', top = flash === 'jackpot';
    const pulse = 0.5 + 0.5 * Math.sin(now / 150);
    x.clearRect(0, 0, MW, MH);
    this.drawLever(lev);
    x.drawImage(body(k), 0, 0, MW, MH);
    // ランプ（ふだんは こうご・回る 間は 追いかけっこ・リーチは 赤・当たりは にじ色、いちばん 上は 金だけ）
    x.globalCompositeOperation = 'lighter';
    const on = [];
    LAMPS.forEach(([a, b], i) => {
      let c = null;
      if (top) c = (i + Math.floor(now / 90)) % 3 ? '#ffd84a' : null;
      else if (flash && flash !== 'tiny') c = (i + Math.floor(now / 110)) % 3 ? RAINBOW[(i + Math.floor(now / 180)) % 5] : null;
      else if (fx.reach) c = (i + Math.floor(now / 170)) % 2 ? '#ff5a5a' : '#ffb04a';
      else if (fx.spinning) c = (i + Math.floor(now / 70)) % 5 < 2 ? '#ffe27a' : null;
      else c = (i + Math.floor(now / 660)) % 2 ? '#ffe27a' : null;
      if (c) { on.push([a, b, c]); x.drawImage(glow(k, c === '#ff5a5a' ? '255, 80, 80' : '255, 206, 100'), a - 12, b - 12, 24, 24); }
    });
    x.globalCompositeOperation = 'source-over';
    for (const [a, b, c] of on) { x.fillStyle = c; x.beginPath(); x.arc(a, b, 3.5, 0, 7); x.fill(); x.fillStyle = '#fffbe6'; x.beginPath(); x.arc(a - 0.4, b - 0.5, 1.9, 0, 7); x.fill(); }
    // リール（サーバーの 当たりは { id, name, mult } だけ → 役の 表から 形を さがす）
    const line = fx.pay ? (fx.pay.line || SLOT_PAYS.find((p) => p.id === fx.pay.id)?.line || [true, true, true]) : null;
    const win = flash && line ? line.map((s) => s !== null) : [false, false, false];
    reels.forEach((r, i) => this.reel(r, X0 + i * (CELL_W + GAP), win[i], { flash, big, top, pulse, now }));
    if (fx.reach) {
      const a = X0 + 2 * (CELL_W + GAP);
      x.strokeStyle = `rgba(255, ${Math.round(80 + 130 * pulse)}, 74, 1)`; x.lineWidth = 3 + pulse * 2; rr(x, a - 3, Y0 - 1, CELL_W + 6, RH3 + 2, 5); x.stroke();
      x.strokeStyle = `rgba(255, 90, 80, ${0.25 + 0.3 * pulse})`; x.lineWidth = 9; rr(x, a - 5, Y0 - 3, CELL_W + 10, RH3 + 6, 7); x.stroke();
    }
    this.payLine(fx, flash, pulse);
    if (fx.reach) this.reachText(pulse);
    if (top) this.sevens(reels, now - this.winAt);
    return true;
  }

  reel(r, a, win, { big, top, pulse, now }) {
    const { x, k } = this;
    x.drawImage(paper(k), a, Y0, CELL_W, RH3);
    x.save();
    x.beginPath(); x.rect(a, Y0, CELL_W, RH3); x.clip();
    if (win) {
      const g = x.createRadialGradient(a + CELL_W / 2, Y0 + CELL_H * 1.5, 4, a + CELL_W / 2, Y0 + CELL_H * 1.5, 56);
      g.addColorStop(0, `rgba(255, 240, 150, ${0.75 + 0.25 * pulse})`); g.addColorStop(1, 'rgba(255, 196, 60, 0.5)');
      x.fillStyle = g; x.fillRect(a, Y0 + CELL_H, CELL_W, CELL_H);
    }
    const p = r.draw ?? r.pos, base = Math.floor(p), n = r.strip.length, fast = (r.v || 0) > 7;
    x.strokeStyle = 'rgba(150, 130, 110, 0.35)'; x.lineWidth = 1;
    for (let q = base - 2; q <= base + 2; q++) {
      const sym = r.strip[((q % n) + n) % n], sy = Y0 + CELL_H + (p - q) * CELL_H + (CELL_H - 64) / 2, sx = a + (CELL_W - 64) / 2;
      if (fast) x.drawImage(blurOf(sym, k), sx, sy - 24, 64, 112);
      else if (win && Math.abs(p - q) < 0.02) {
        if (top) continue; // 飛び出す 7 は あとで いちばん 前に かく
        const sc = 64 * (big ? 1.02 + 0.09 * pulse : 1);
        putSymbol(x, sym, a + (CELL_W - sc) / 2, Y0 + CELL_H * 1.5 - sc / 2, sc);
      } else putSymbol(x, sym, sx, sy, 64);
      if (!fast) { x.beginPath(); x.moveTo(a + 6, sy - 4); x.lineTo(a + CELL_W - 6, sy - 4); x.stroke(); }
    }
    x.restore();
    x.drawImage(shade(k), a, Y0, CELL_W, RH3);
    if (win) {
      x.strokeStyle = `rgba(255, 170, 30, ${0.35 + 0.25 * pulse})`; x.lineWidth = big ? 9 : 6; rr(x, a + 2, Y0 + CELL_H + 2, CELL_W - 4, CELL_H - 4, 6); x.stroke();
      x.strokeStyle = '#fff2a0'; x.lineWidth = 3; rr(x, a + 2, Y0 + CELL_H + 2, CELL_W - 4, CELL_H - 4, 6); x.stroke();
      if (big) for (let i = 0; i < 3; i++) { const t = ((now / 700 + i / 3) % 1), s = 5 * Math.sin(t * Math.PI); x.fillStyle = '#ffffff'; star(x, a + 12 + ((i * 29 + Math.floor(now / 700 + i / 3) * 17) % 56), Y0 + CELL_H + 10 + ((i * 23 + Math.floor(now / 700 + i / 3) * 31) % 50), s, 0.2, 4, 0); x.fill(); }
    }
  }

  payLine(fx, flash, pulse) {
    const { x } = this, y = Y0 + CELL_H * 1.5;
    x.fillStyle = flash ? `rgba(255, 236, 130, ${0.55 + 0.45 * pulse})` : fx.reach ? '#ff4a4a' : 'rgba(224, 40, 66, 0.55)';
    if (!flash) x.fillRect(X0 - 4, y - 1.2, RW3 + 8, 2.4);
    for (const [a, d] of [[X0 - 16, 1], [X0 + RW3 + 16, -1]]) {
      x.fillStyle = '#4a0820'; x.beginPath(); x.moveTo(a - d * 1.5, y - 11); x.lineTo(a + d * 13, y); x.lineTo(a - d * 1.5, y + 11); x.closePath(); x.fill();
      x.fillStyle = flash ? '#fff2a0' : '#ff4a62'; x.beginPath(); x.moveTo(a, y - 8); x.lineTo(a + d * 10, y); x.lineTo(a, y + 8); x.closePath(); x.fill();
    }
  }

  reachText(pulse) {
    const { x } = this, s = 1 + 0.08 * pulse;
    x.save();
    x.translate(X0 + CELL_W + GAP / 2, Y0 + CELL_H * 0.5); x.scale(s, s);
    x.font = `bold 27px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.lineWidth = 9; x.strokeStyle = '#ffffff'; x.strokeText('リーチ！', 0, 0); x.lineWidth = 5; x.strokeStyle = '#8a0a28'; x.strokeText('リーチ！', 0, 0);
    x.fillStyle = lin(x, 0, -13, 0, 13, '#fff6b0', '#ffb040'); x.fillText('リーチ！', 0, 0);
    x.restore();
  }

  // 7が 3つ: 7が 台から 飛び出す（ここだけ）
  sevens(reels, t) {
    const { x } = this;
    for (let i = 0; i < 3; i++) {
      const u = Math.max(0, Math.min(1, (t - i * 130) / 420)), e = 1 - (1 - u) ** 3, hop = Math.sin(Math.min(1, u) * Math.PI) * 22;
      const s = 64 * (1 + 0.62 * e + 0.05 * Math.sin(t / 170 + i)), a = X0 + i * (CELL_W + GAP) + CELL_W / 2 + (i - 1) * 6 * e, b = Y0 + CELL_H * 1.5 - hop;
      if (u > 0) { const g = x.createRadialGradient(a, b, 6, a, b, s * 0.72); g.addColorStop(0, `rgba(255, 244, 170, ${0.9 * e})`); g.addColorStop(0.5, `rgba(255, 200, 60, ${0.5 * e})`); g.addColorStop(1, 'rgba(255, 190, 50, 0)'); x.fillStyle = g; x.fillRect(a - s, b - s, s * 2, s * 2); }
      putSymbol(x, 'seven', a - s / 2, b - s / 2, s);
    }
  }

  drawLever(lev) {
    const { x } = this;
    const d = lev < 0 || lev >= 1 ? 0 : lev < 0.4 ? Math.sin((lev / 0.4) * Math.PI / 2) : Math.cos(((lev - 0.4) / 0.6) * Math.PI / 2);
    const y1 = LEV.y - LEV.len + d * LEV.len * 1.7, bx = LEV.x + 1.5; // 玉の 高さ（引くと 下へ）
    x.lineCap = 'round';
    x.strokeStyle = '#2a2438'; x.lineWidth = 9; x.beginPath(); x.moveTo(LEV.x - 4, LEV.y); x.lineTo(bx, y1); x.stroke();
    x.strokeStyle = '#c4c8dc'; x.lineWidth = 6; x.beginPath(); x.moveTo(LEV.x - 4, LEV.y); x.lineTo(bx, y1); x.stroke();
    x.strokeStyle = '#ffffff'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(LEV.x - 5.4, LEV.y); x.lineTo(bx - 1.6, y1); x.stroke();
    x.fillStyle = '#3a0a16'; x.beginPath(); x.arc(bx, y1, 11.8, 0, 7); x.fill();
    x.fillStyle = rad(x, bx, y1, 1, 10.4, '#ffb4a4', '#f03a50', '#a01230'); x.beginPath(); x.arc(bx, y1, 10.4, 0, 7); x.fill();
    x.fillStyle = 'rgba(255, 255, 255, 0.9)'; x.beginPath(); x.ellipse(bx - 3.6, y1 - 4, 3, 2, -0.6, 0, 7); x.fill();
  }
}
