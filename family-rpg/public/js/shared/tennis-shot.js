// テニスの 打った 球を 作る（画面と サーバーで 同じ 計算。乱数は つかわない: どの 画面でも 同じ 球）
//   h … { i 番, team, x, y, z 打った 高さ, t 打った 時こく, kind 'hit'|'high'|'skill'|'soft'（ドロップショット）, back 体の 左で 打った（バックハンド。低く すべる 球）, how 'ground'|'volley'|'low'|'smash'|'serve'（tennis-ball.js の touchOf）, ax, ay 方向（自分から 見て 右・前が プラス）, q 'just'|'good'|'weak', form, up 技の 大きさ }
//   c … { fast 球の 速さ, wind [横, 前], boss: ボス戦か（bx ボスの 横・wk 弱点・fire 燃えて いるか）, id 新しい 球の 番号, n 何回目の 打ち合い }
import { HALF, BOSS_Y, SHOT, SOFT, FIRE_AT } from './data/tennis.js';
import { WEAK_X } from './data/tennis-boss.js';
import { cl, sgn, BOUNCE } from './tennis-ball.js';

const r2 = (v) => Math.round(v * 100) / 100;
const fastBy = (up) => 1 + ((up || 1) - 1) / 2; // 上の 段の 職業（up … data/job-tier.js）の 技の 球は、少し 速く・大きく 曲がる
// ボスの どこへ: 入れた 方向の 手（入れなければ 頭）。光って いる 所なら 'weak'。体が はしに 寄って いる 時に、空いた 方へ 打てば 'open'
export function bossAim(ax, bx, wk) { const k = ax < -0.25 ? -1 : ax > 0.25 ? 1 : 0; if (k === wk) return [bx + k * WEAK_X, 'weak']; if (k && Math.abs(bx) > 1.3 && k === -Math.sign(bx)) return [k * 2.6, 'open']; return [bx + k * WEAK_X * 0.8, '']; }
export function shotOf(h, c) {
  const S = sgn(h.team), ax = cl(h.ax || 0, -1, 1), ay = cl(h.ay || 0, -1, 1), t0 = Math.round(h.t), how = h.how || 'ground', serve = how === 'serve', f = !serve && h.kind === 'skill' ? h.form : '', q = f ? 'just' : h.q, smash = how === 'smash' && h.kind === 'hit' && q !== 'weak', soft = !serve && h.kind === 'soft', N = c.n || 0, from = [r2(h.x), r2(h.y), r2(h.z || 1)];
  // 長い 打ち合いは だんだん 速く なる（いつまでも 終わらない 試合に しない）
  const sp = (c.fast || 1) * (1 + cl((N - 4) * 0.012, 0, 0.2) + cl((N - 10) * 0.03, 0, 0.5) + cl((N - 25) * 0.02, 0, 0.6)), least = (smash ? SHOT.least[2] : how === 'volley' ? SHOT.least[1] : SHOT.least[0]) - cl((N - 10) * 12, 0, 180) - cl((N - 25) * 10, 0, 110);
  const mk = ({ d, ...o }) => ({ id: c.id, by: h.i, side: 1 - h.team, t0, t1: t0 + Math.round(cl(d, least, 1900)), from, curve: 0, pow: smash ? 3 : soft ? 0 : { just: 2, good: 1, weak: 0 }[q], kind: serve ? 'serve' : smash ? 'smash' : soft ? 'soft' : q === 'weak' ? 'weak' : h.kind, n: N, ...(c.fire || (!c.boss && N >= FIRE_AT.vs) ? { fire: 1 } : {}), ...(f ? { form: f, pow: 3 } : {}), ...o, to: o.to.map(r2), h: r2(o.h) });
  if (c.boss) { // ボスへ: 方向で 右・左を ねらう。落ちずに 体へ とどく
    const [tx, aim] = bossAim(ax, c.bx || 0, c.wk ?? null), to = [tx, BOSS_Y], far = Math.hypot(BOSS_Y - h.y, 2);
    if (f) return mk({ fly: 1, aim, to, h: f === 'drop' ? 7 : 0.9, curve: f === 'sweep' ? (ax < 0 ? -3 : 3) : 0, d: f === 'drop' ? 1300 : 760, ...(f === 'storm' ? { fakes: [-2.2, 2.2] } : {}) });
    if (soft) return mk({ fly: 1, aim: '', to: [tx * 0.8, 7.5], h: 3.2, d: 940 });
    if (h.kind === 'high' && !serve) return mk({ fly: 1, aim, to, h: 4.6, d: 1300 });
    return mk({ fly: 1, aim, to, h: smash ? 0.1 : 0.8, d: q === 'weak' ? 1200 : (far / (smash ? SHOT.smash : q === 'just' ? SHOT.just : SHOT.good)) * 1000 });
  }
  const dist = (x, y) => Math.hypot(y * S - h.y, x - h.x);
  if (serve) { // ななめ 向かいの 四角（横 0〜5・たて 0〜6）で 1回 はずむ
    const s = Math.sign(h.x * S) || 1, bx = cl(-s * 2.5 + ax * 1.9, s > 0 ? -4.5 : 0.5, s > 0 ? -0.5 : 4.5) * S, by = (q === 'weak' ? 4 : 5.2) * S, to = [cl(h.x + (bx - h.x) / BOUNCE, -HALF, HALF), h.y + (by - h.y) / BOUNCE];
    return mk({ to, h: q === 'weak' ? 1.8 : 0.5, d: q === 'weak' ? 1400 : (dist(to[0], to[1] * S) / (SHOT.serve[q === 'just' ? 1 : 0] * (c.fast || 1))) * 1000 });
  }
  // 対戦: 方向を 入れない 時は、少しだけ 自分と 反対の 横へ
  const wx = (c.wind?.[0] || 0) * 0.9, off = Math.abs(ax) < 0.25 ? -Math.sign(h.x * S || 1) * 1.3 : 0, X = (w) => cl((ax * w + off) * S + wx, -HALF + 0.4, HALF - 0.4);
  if (f) {
    const o = { to: [X(4.2), (ay < -0.5 ? 5.5 : 9.4) * S], h: 0.75, d: 820 }, e = (Math.abs(ax) < 0.25 ? -Math.sign(h.x * S || 1) : Math.sign(ax)) * S;
    if (f === 'rush') Object.assign(o, { heavy: 1, d: 800 }); else if (f === 'shot') o.d = 720; else if (f === 'sweep') Object.assign(o, { to: [e * 4.5, 6.4 * S], curve: -e * 2.6 }); else if (f === 'storm') Object.assign(o, { d: 920, fakes: o.to[0] > 0 ? [-5.2, -2.6] : [5.2, 2.6] }); else if (f === 'drop') Object.assign(o, { to: [X(4.2), 9.8 * S], h: 9, d: 1550 });
    if (h.up > 1 && ['rush', 'shot', 'sweep', 'storm', 'drop'].includes(f)) { const v = fastBy(h.up); o.curve = (o.curve || 0) * h.up; return { ...mk(o), t1: t0 + Math.round(cl(o.d, least, 1900) / v) }; }
    return mk(o);
  }
  if (soft) { const by = SOFT.by[q], yy = h.y * S, bx = X(q === 'weak' ? 1.8 : 3.4), to = [h.x + (bx - h.x) / SOFT.bp, (yy + (by - yy) / SOFT.bp) * S]; return mk({ to: [cl(to[0], -HALF + 0.3, HALF - 0.3), to[1]], h: SOFT.h[q], d: SOFT.d[0] + dist(to[0], to[1] * S) * SOFT.d[1], bk: SOFT.bk, bp: SOFT.bp }); } // ふわりと、ネットの すぐ向こうへ
  if (h.kind === 'high') return mk({ to: [X(4.2), (q === 'weak' ? 6.6 : q === 'just' ? 10.3 : 9.5) * S], h: q === 'weak' ? 3.4 : 4.7, d: q === 'just' ? 1330 : 1480 });
  if (q === 'weak') return mk({ to: [X(2.4), 8.4 * S], h: 4.4, d: 1500 }); // 浮いた 球: 前に いる 人は スマッシュできる
  if (smash) { const to = [X(4.5), (ay < -0.5 ? 5 : ay > 0.5 ? 10 : 8.4) * S]; return mk({ to, h: 0.1, d: (dist(to[0], to[1] * S) / (SHOT.smash * sp)) * 1000 }); }
  const y = ay > 0.5 ? 10.3 : ay < -0.5 ? 7 : how === 'ground' ? 9.5 : 8, slide = h.back && how !== 'volley', to = [X(q === 'just' ? (how === 'ground' ? 3.8 : 3.4) : how === 'ground' ? 2.8 : 2.2), y * S];
  return mk({ to, h: (0.8 + Math.max(0, 0.03 * (18 - Math.abs(y - h.y * S)))) * (slide ? 0.85 : 1), d: ((dist(to[0], y) / ((how === 'volley' ? SHOT.volley : q === 'just' ? SHOT.just : SHOT.good) * sp)) * 1000) * (slide ? 0.98 : 1) });
}
