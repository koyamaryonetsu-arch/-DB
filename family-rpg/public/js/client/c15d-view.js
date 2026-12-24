// 第5部 第1章 第4幕（第154回 物語の 係）: 相棒の 背中・走る 風・足音の 道の 王（2D と 2.5D。field.js から よぶ）
//   ・乗る（map.ride15）: くらを えらんだ 人（quests.c15dSad）は、止まって いても 乗った まま。足は 速い（家族・竜と ならぶと もう 少し）
//   ・風: 画面の 上に かさねる 紙。速さに 合わせて 白い すじ・草の 切れはし・花びらが 後ろへ 流れる
//   ・王（snap の qs の kg = [x, y, 向き, 歩いた 長さ, しぐさ, 大きさ]）: 足あとが すべらない ように、場所と 長さを いっしょに なめらかに
import { SADDLES, saddleOf } from '../shared/maps/c15d-names.js';
import { T } from '../shared/tiles.js';

const GAIT = 1.42, WIND = 1.6; // 走る はやさ（歩く 速さの 何ばい。ふつうの 走りは 1.35）
export const riding15 = (f) => !!f.map?.ride15 && !!saddleOf(f.game.me) && !!f.qs?.wd;
// 自分の 乗り物（null … ふつうの 決まり）
export const mount15 = (f) => (f.map?.ride15 && !f.stageView && !f.hideMe ? (riding15(f) || f.rode15 && f.game.busy ? saddleOf(f.game.me) : null) : null);
export const speed15 = (f) => (riding15(f) ? (f.qs.wd > 1 ? WIND : GAIT) * (f.me.running ? 1 : 1.35) : 1); // ボタンを おして いなくても 走る 速さに

export function noteKing(v, qs) {
  const k = qs?.kg; v.wd = qs?.wd || 0;
  if (!k) { v.kg = null; return; }
  const [x, y, dir, dist, act, s] = k, o = v.kg;
  if (!o || Math.abs(o.x - x) > 6 || o.dir !== dir) v.kg = { x, y, dir, dist, act, s, tx: x, td: dist };
  else Object.assign(o, { tx: x, ty: y, td: dist, act, s });
}
export function stepC15d(f, dt) {
  const q = f.qs?.kg;
  if (q) { const a = Math.min(1, dt / 110); q.go = Math.abs(q.tx - q.x) > 0.02; q.x += (q.tx - q.x) * a; q.dist += (q.td - q.dist) * a; }
  f.rode15 = f.map?.ride15 && (f.rode15 || riding15(f));
  if (f.map?.ride15) { if (f.ride15Map !== f.mapId || f.ride15Bgm !== f.game.audio?.bgmId) { f.ride15Map = f.mapId; f.ride15Bgm = f.game.audio?.bgmId; f.game.audio?.setPhase?.(3); } } else f.ride15Map = null;
  if (riding15(f) && f.me.moving && !f.game.busy) { f.gallop = (f.gallop || 0) - dt; if (f.gallop <= 0) { f.gallop = f.qs.wd > 1 ? 210 : 240; f.game.audio?.sfx?.('c15d_gallop'); } }
  // カメラを 少し 引く（走る 時・王が 通る 道）。2.5D は なめらかに・2D は 1だん
  const z = riding15(f) ? 1.6 : f.qs?.id === 'c15d_hide' ? 1.75 : 1; f.zoom15 = (f.zoom15 || 1) + (z - (f.zoom15 || 1)) * Math.min(1, dt / 700);
  if (f.far15d !== z > 1) { f.far15d = z > 1; if (f.view !== '3d') f.resize?.(); }
  // くらを えらぶ 前から、乗った 絵を うらで 用意
  if (f.map?.ride15 && f.ride15Pre !== f.mapId && f.game.me && f.heroes.res === 8) { f.ride15Pre = f.mapId; for (const s of SADDLES) if (s) f.mounts.ask(s.id, 'side', 0, true); }
  windFx(f, dt);
}
export const kingQs = (f) => { const q = f.qs?.id && f.qs.kg; return q ? { x: q.x, y: q.y, dir: q.dir, s: q.s || 0.8, dist: q.dist, go: q.go && !q.act ? 1 : 0, act: q.act || '', look: 0 } : null; };

// カメラ: 走る 先と、北の 首長が 見える ように 少し ずらす
export const look15 = (f) => { if (f.qs?.id === 'c15d_hide') { f.up15 = Math.min(4.6, (f.up15 || 0) + 0.05); return { x: f.me.x, y: f.me.y - f.up15 }; } f.up15 = 0; if (!riding15(f)) return null; const w = f.windAt || {}; f.look15 = (f.look15 || 0) + ((w.vx || 0) * 0.3 - (f.look15 || 0)) * 0.04; return { x: f.me.x + Math.max(-2.6, Math.min(2.6, f.look15)), y: f.me.y - 2.6 }; };

// ───── 風 ─────
const N = 46, rnd = Math.random;
function windFx(f, dt) {
  const on = f.map?.ride15 && !f.game.battle, last = f.windAt || (f.windAt = { x: f.me.x, y: f.me.y, vx: 0, vy: 0 });
  const vx = dt > 0 ? (f.me.x - last.x) / dt * 1000 : 0, vy = dt > 0 ? (f.me.y - last.y) / dt * 1000 : 0; last.x = f.me.x; last.y = f.me.y;
  if (!on) { if (f.windEl) { f.windEl.remove(); f.windEl = null; } return; }
  const a = Math.min(1, dt / 260); if (Math.abs(vx) < 40) { last.vx += (vx - last.vx) * a; last.vy += (vy - last.vy) * a; }
  const sp = Math.hypot(last.vx, last.vy), k = Math.max(0, Math.min(1, (sp - 3.5) / 5)), ui = document.getElementById('ui');
  if (!f.windEl) { f.windEl = document.createElement('canvas'); f.windEl.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0'; ui.prepend(f.windEl); f.windP = Array.from({ length: N }, (_, i) => ({ x: rnd(), y: rnd(), z: 0.5 + rnd(), t: i % 6 === 0 ? 1 : i % 5 === 0 ? 2 : 0, r: rnd() * 6 })); }
  const c = f.windEl, W = ui.clientWidth, H = ui.clientHeight; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const g = c.getContext('2d'); g.clearRect(0, 0, W, H); if (k <= 0.02) return;
  const flower = f.map.tiles[Math.floor(f.me.y - 0.1) * f.map.w + Math.floor(f.me.x)] === T.C15A_FLOWER; f.petalK = Math.max(0, Math.min(1, (f.petalK || 0) + (flower ? dt / 180 : -dt / 1200)));
  const ux = last.vx / (sp || 1), uy = last.vy / (sp || 1), fast = f.qs?.wd > 1 ? 1.5 : 1, s = dt / 1000;
  for (const p of f.windP) {
    const v = (0.55 + p.z * 0.75) * k * fast * s;
    p.x -= ux * v; p.y -= uy * v * 1.4 + (p.t ? Math.sin(f.time / 260 + p.r) * 0.0012 : 0);
    if (p.x < -0.1 || p.x > 1.1 || p.y < -0.1 || p.y > 1.1) { if (Math.abs(ux) > Math.abs(uy)) { p.x = ux > 0 ? 1.08 : -0.08; p.y = rnd(); } else { p.y = uy > 0 ? 1.08 : -0.08; p.x = rnd(); } }
    const x = p.x * W, y = p.y * H;
    if (!p.t) { const L = (26 + 60 * p.z) * k * fast; g.strokeStyle = `rgba(255,255,255,${(0.1 + 0.2 * k * fast * p.z).toFixed(3)})`; g.lineWidth = 1 + p.z; g.beginPath(); g.moveTo(x, y); g.lineTo(x + ux * L, y + uy * L); g.stroke(); continue; }
    const petal = p.t === 1 || f.petalK > 0.3, al = p.t === 1 ? 0.35 + 0.6 * f.petalK : 0.65; g.save(); g.translate(x, y); g.rotate(p.r + f.time / 190); g.globalAlpha = al * k;
    g.fillStyle = petal ? ['#ffd0e4', '#fff4b8', '#ffffff'][Math.floor(p.r) % 3] : '#c8e878'; g.beginPath(); g.ellipse(0, 0, petal ? 5.4 : 6, petal ? 3.4 : 1.7, 0, 0, 7); g.fill(); g.restore();
  }
}
