// 竜のとりで: 家族の 肩に 乗る。乗って・とんで いるうちに、どこまでも 上がって しまわない（2人〜5人の 画面を 同時に 動かす・通信の おくれも）
import test from 'node:test';
import assert from 'node:assert/strict';
import { playSide } from './famact-play.js';
import { moverAt, cellAt } from '../public/js/shared/famact-phys.js';
import { SIDE_H } from '../public/js/shared/data/famact.js';

const UP = 3.4, HEAD = 1.42; // 1回の ジャンプ・頭の 高さ
// n 人が 1番の 人の 上に じゅん番に 乗る → who の 人たちが 何度も とぶ。戻り: いちばん 上がった 高さ・肩に 乗って いた コマの 数・終わりの 高さ
async function ride({ n = 2, lag = 0, seed = 1, star = 1, who = 'low', place = 'floor', sec = 24, walk = false, first = false }) {
  let top = 0, on = 0, rows = 0, base = 0, x0 = 0, mv = null, end = [], k1 = -1, now = 0;
  await playSide({ n, up: lag, down: lag, jit: lag / 3, seed, star, on: (k, p) => {
    if (k1 < 0 && p.ps.some((q) => !q.g.st)) return;
    if (k1 < 0) {
      k1 = k; const L = p.ps[0].g.st.L; base = L.starts[0].y; x0 = p.ps[0].g.st.b.x + 1;
      if (place === 'move') { mv = L.moves.find((m) => m.y0 === m.y1); base = mv.y0; }
      if (place === 'hole') for (let x = 6; x < L.w; x++) if (cellAt(L, x, base) === 1 && !Array.from({ length: SIDE_H }, (_, r) => cellAt(L, x + 1, r)).some(Boolean)) { x0 = x + 0.4; break; }
      if (place !== 'floor') p.ps.forEach((q, i) => { const b = q.g.st.b; b.x = mv ? moverAt(mv, q.g.srv()).x + 1.5 : x0 - 0.5; b.y = base - i * HEAD; q.g.st.stage = q.g.stageOf(b.x); q.g.st.safe = { x: b.x, y: b.y }; });
      p.ps.forEach((q, i) => { let held = 0; q.land = q.arts = () => {}; q.think = () => {
        const s = q.g.st, b = s.b, low = i && p.ps[i - 1].g.st.b, I = { dx: 0, jump: false, held: false, atk: false }; s.foes.clear(); s.inv = 1e15;
        const tx = low ? low.x : mv ? moverAt(mv, q.g.srv()).x + 1.5 : x0 + (walk && now > 6000 ? Math.sin(now / 900) * 3 : 0); if (Math.abs(tx - b.x) > 0.12 && b.on?.[0] !== 'p') I.dx = Math.max(-1, Math.min(1, (tx - b.x) * 2.5));
        const j = (ms) => { if (b.ground) { I.jump = true; held = now + ms; } };
        if (low && !b.on?.startsWith?.('p') && low.ground && b.y > low.y - 1 && Math.abs(tx - b.x) < 0.5 && now > i * 900 && now < (sec - 2) * 1000 && p.rng() < 0.2) j(300); // 乗る（落ちたら また）
        if (now > 6000 && now < (sec - 3) * 1000 && (who === 'both' || (who === 'low' ? !i : who === 'top' && i === n - 1 && b.on)) && p.rng() < 0.05) j(330);
        I.held = held > now; return I;
      }; });
    }
    now = ((k - k1) * 1000) / 60;
    if (now > 5000) { rows++; const l = p.ps.map((q) => q.g.st.b); top = Math.max(top, ...l.map((b) => base - b.y)); if (l.some((b) => b.on?.[0] === 'p')) on++; }
    if (now > sec * 1000) { end = p.ps.map((q) => +(base - q.g.st.b.y).toFixed(2)); return false; }
  } });
  return { top: +top.toFixed(1), on: on / rows, end };
}
test('下の 人が とんでも、上の 人は いっしょに 上がって もどるだけ（おくれ 0・80・150ミリ秒）', { timeout: 300000 }, async () => {
  for (const lag of [0, 40, 75]) for (const seed of [1, 2]) { const r = await ride({ lag, seed }); assert.ok(r.top < UP + HEAD + 0.6, JSON.stringify([lag, seed, r])); assert.ok(r.on > 0.15, `肩に 乗れて いる ${JSON.stringify([lag, r])}`); assert.ok(r.end.every((y) => y < HEAD + 0.2), JSON.stringify(r)); }
});
test('みんなが 勝手に とんでも、2人・3人・5人の 肩車でも、高さは ふえ続けない', { timeout: 300000 }, async () => {
  for (const n of [2, 3, 5]) for (const lag of [0, 75]) { const r = await ride({ n, lag, seed: n, who: 'both', sec: 70 }); /* 全員が じゅん番に とんだ 時の、いちばん 上まで */ assert.ok(r.top < n * UP + (n - 1) * HEAD, JSON.stringify([n, lag, r])); assert.ok(r.end.every((y) => y < HEAD * (n - 1) + 0.2), JSON.stringify(r)); }
});
test('肩に 乗る 遊びは そのまま: じっと して いる 人・歩く 人の 肩に 乗って いられて、肩から とべる', { timeout: 300000 }, async () => {
  for (const lag of [0, 75]) {
    const a = await ride({ lag, who: 'none' }); assert.ok(a.on > 0.95 && Math.abs(a.top - HEAD) < 0.1, JSON.stringify([lag, a]));
    const c = await ride({ lag, n: 3, who: 'none' }); assert.ok(Math.abs(c.top - 2 * HEAD) < 0.2 && Math.abs(Math.max(...c.end) - 2 * HEAD) < 0.2, JSON.stringify([lag, c]));
    const w = await ride({ lag, who: 'none', walk: true }); assert.ok(w.on > 0.8 && w.top < UP + HEAD, JSON.stringify([lag, w]));
    const t = await ride({ lag, who: 'top' }); assert.ok(t.top > UP + HEAD - 0.7 && t.top < UP + HEAD + 0.3, JSON.stringify([lag, t]));
  }
});
test('動く 床の 上・穴の そばでも 同じ', { timeout: 300000 }, async () => {
  for (const lag of [0, 75]) for (const place of ['move', 'hole']) for (const who of ['low', 'both']) { const r = await ride({ lag, place, who, seed: 3 }); assert.ok(r.top < 2 * UP + 2 * HEAD, JSON.stringify([place, who, lag, r])); if (who === 'low') assert.ok(r.top < UP + HEAD + 0.8, JSON.stringify([place, who, lag, r])); }
});
