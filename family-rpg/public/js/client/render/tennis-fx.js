// テニスの 小さな 絵: 球・ラケット・人（いつもの 主人公の 絵に ラケットを 持たせる）・当たり・技・チャンス・得点
//   時こくは ミリ秒。ゲームの 状態は 変えない
import { HUES } from '../../shared/data/job-signs.js';
import { SideArt } from './famact-art.js';

const TAU = Math.PI * 2, cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const BALLS = ['hit', 'high', 'weak', 'serve', 'curve', 'drop', 'skill', 'big']; // drawBall の kind
export const RACKETS = ['gold', 'red', 'blue', 'green', 'purple', 'pink', 'steel']; // ラケットの 色（HUES の 名前）

export function drawBall(ctx, V, { x, y, z = 0, kind = 'hit', hue = 'gold', t = 0, trail = [], fake = false }) {
  const [sx, sy, sk] = V.pt(x, y, 0), [X, Y, k] = V.pt(x, y, z), c = HUES[hue] || HUES.gold;
  ctx.fillStyle = 'rgba(10,10,30,.4)'; ctx.beginPath(); ctx.ellipse(sx, sy, 0.3 * sk, 0.3 * sk * V.tilt, 0, 0, 7); ctx.fill();
  ctx.save(); if (fake) ctx.globalAlpha = 0.6; ctx.fillStyle = c[1]; for (const p of trail) { const [a, b, q] = V.pt(...p); ctx.beginPath(); ctx.arc(a, b, 0.15 * q, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#f4ff8a'; ctx.strokeStyle = '#20242e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X, Y, (kind === 'big' ? 0.7 : 0.32) * k, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
}
// swing 0〜1（0.25 くらいで 球に 当たる）・null … 構え
export function drawRacket(ctx, V, { x, y, face = 1, swing = null, high = false, hue = 'gold' }) {
  const [X, Y, k] = V.pt(x, y), f = face || 1, a = swing === null ? -0.9 : high ? 1 - swing * 2.6 : -2 + swing * 2.8; ctx.save(); ctx.translate(X + f * 0.4 * k, Y - 0.9 * k); ctx.scale(f, 1); ctx.rotate(a);
  ctx.strokeStyle = (HUES[hue] || HUES.gold)[1]; ctx.lineWidth = 0.12 * k; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0.6 * k, 0); ctx.stroke(); ctx.beginPath(); ctx.ellipse(1.05 * k, 0, 0.45 * k, 0.33 * k, 0, 0, 7); ctx.stroke(); ctx.restore();
}

// 人（ラケットも いっしょに かく）。heroes … field.heroes（famact.js と 同じ）。o … { look, job, eq }（1人に 1つ、いつも 同じ 物を わたす。絵の 名前を おぼえる）
//   act … 'idle' 構え・'run' 走る・'swing' 打つ・'high' 高く 打つ・'dive' とびつき・'joy' 喜ぶ・'sad' くやしがる
//   dir … 'up' 後ろ向き（手前の 側）・'down' 前向き（奥の 側）・'left'・'right'、u … swing・high・dive の 進み 0〜1（0.25 くらいで 当たる）
export class TennisMen {
  constructor(heroes) { this.A = new SideArt(heroes); }
  warm() { return true; }
  close() { this.A.close(); }
  draw(ctx, V, o, { x, y, z = 0, dir = 'up', act = 'idle', u = 0, t = 0, hue = 'gold' }) {
    const [X, Y, k] = V.pt(x, y, z); ctx.fillStyle = HUES[hue]?.[1] || '#fff'; ctx.beginPath(); ctx.roundRect(X - 0.4 * k, Y - 1.8 * k, 0.8 * k, 1.8 * k, 0.3 * k); ctx.fill();
    drawRacket(ctx, V, { x, y, face: dir === 'left' ? -1 : 1, swing: act === 'swing' || act === 'high' || act === 'dive' ? u : null, high: act === 'high', hue, back: dir === 'up' });
  }
}

// 一しゅんの 絵。まだ 出て いれば true、終わったら（知らない k も）false を かえす
//   k … 'hit' 当たり・'just' ちょうど よい 時・'weak' 弱い 返し・'miss' 落とした・'whiff' 空振り・'bounce' はずむ・'boss' ボスに 当たる・'net' ネット・'save' 守りの 壁・'wind' 風・'heart' ハートが へる
//       'skill' 職業の 技（form・skin・hue・x, y 打つ 人・tx, ty ねらう 所）・'chance' チャンス・'point' 得点（text）・'win'・'lose'・'big' 大技を 返した
export const FX_MS = { hit: 380, just: 620, weak: 380, miss: 620, whiff: 380, bounce: 420, boss: 560, net: 420, save: 700, wind: 1200, heart: 800, skill: 1500, chance: 1600, point: 1500, win: 3600, lose: 3600, big: 1200 };
export function drawFx(ctx, V, { k, hue = 'gold', x = 0, y = 0, z = 0, t0 = 0, t = 0, big = false, text = '' }) {
  if (!FX_MS[k]) return false; const u = (t - t0) / FX_MS[k]; if (u < 0) return true; if (u >= 1) return false;
  const [X, Y, q] = V.pt(x, y, z); ctx.save(); ctx.globalAlpha = 1 - u; ctx.strokeStyle = (HUES[hue] || HUES.gold)[1]; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(X, Y, q * (0.3 + u * (big ? 3 : 1.4)), 0, TAU); ctx.stroke();
  if (text || ['chance', 'point', 'win', 'lose'].includes(k)) { ctx.fillStyle = '#fff'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(text || k, V.w / 2, V.h * 0.4); }
  ctx.restore(); return true;
}
