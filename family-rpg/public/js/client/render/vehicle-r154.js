// 第154回: 乗り物「相棒」の これまでの 大きさの 絵（こまかい 絵が まだの 間・こまかさ 4 の 画面）。こまかい 絵は vehicle-fine-buddy.js
//   わくと 人の いちは こまかい 絵と おなじ（よこ 104×89・前と うしろ 64×89。じめん 85）
const C = { b: '#f8a848', d: '#d67c34', c: '#fae4c6', p: '#f4808a', k: '#4a2430', h: '#f4cf86', l: '#94d668', s: '#a8643a' };
export function addBuddyRideArt(ART, { poly }) {
  for (const [id, pad, trim] of [['c15_buddy_run', '#f8a848', '#d67c34'], ['c15_buddy_ride', '#d8323e', '#ffd05a'], ['c15_buddy_ride_ao', '#2f6fd0', '#ffe28a'], ['c15_buddy_ride_mi', '#2f9a58', '#fff0c0']]) {
    ART[id] = {
      frames: 2, size: (v) => [v === 'side' ? 104 : 64, 89], shadowScale: 1.7, fxUnder: false,
      rider: (v, f) => ({ x: (v === 'side' ? 55 : 32) - 16, y: 7.4 - 31 - (f % 2) * 1.8, crop: 41, frame: 0 }),
      paint(p, v, f, layer) {
        const e = (x, y, a, b, c) => { p.ellipse(x, y, a + 1, b + 1, C.k); p.ellipse(x, y, a, b, c); }, foot = (x, up, c) => { p.rect(x - 7, 52, 14, 32 - up, C.k); p.rect(x - 6, 52, 12, 31 - up, c); p.rect(x - 6, 81 - up, 12, 2, C.c); }, u = f ? 5 : 0, q = 5 - u, a = f ? 4 : -4;
        const horn = (x, y, dx, dy) => poly(p, [[x - 3, y], [x + 3, y], [x + dx, y + dy]], C.h);
        if (v === 'side') {
          if (layer === 'back') { poly(p, [[72, 34], [98, 24], [102, 14], [104, 20], [98, 34], [72, 52]], C.d); poly(p, [[98, 22], [96, 10], [103, 16]], C.l); foot(36 - a, q, C.d); foot(74 - a, u, C.d); return undefined; }
          e(54, 44, 31, 20, C.b); p.ellipse(54, 56, 24, 7, C.c); poly(p, [[34, 20], [68, 20], [72, 48], [32, 48]], pad); p.rect(33, 44, 38, 2, trim); p.rect(34, 16, 34, 6, C.s); foot(32 + a, u, C.b); foot(68 + a, q, C.b);
          e(30, 28, 9, 18, C.p); e(18, 36, 14, 12, C.b); p.ellipse(13, 42, 9, 5, C.c); horn(20, 24, -14, -20); horn(8, 32, -6, -10); p.rect(12, 32, 4, 6, C.k); p.rect(28, 44, 6, 12, pad); return undefined;
        }
        const back = v === 'back';
        if (layer === 'back') { if (back) { e(32, 26, 24, 20, C.p); foot(20, u, C.d); foot(44, q, C.d); } else { foot(16, u, C.d); foot(48, q, C.d); } return undefined; }
        e(32, 46, 23, 20, C.b); if (back) { foot(18, q, C.b); foot(46, u, C.b); poly(p, [[14, 24], [50, 24], [56, 46], [44, 46], [32, 36], [20, 46], [8, 46]], pad); p.rect(20, 14, 24, 9, C.s); poly(p, [[28, 40], [36, 40], [34 + a, 66]], C.d); return undefined; }
        p.rect(8, 28, 48, 14, pad); foot(21, q, C.b); foot(43, u, C.b); e(32, 40, 24, 19, C.p); e(32, 48, 17, 14, C.b); p.ellipse(32, 55, 9, 6, C.c); horn(22, 38, -4, -24); horn(42, 38, 4, -24); horn(32, 50, 0, -8); p.rect(22, 44, 4, 7, C.k); p.rect(38, 44, 4, 7, C.k); p.hline(28, 36, 58, C.k); return undefined;
      },
    };
    ART[`${id}_5`] = ART[`${id}_6`] = ART[id]; // 5・6段め（第158・159回）: この 大きさでは おなじ 絵
  }
}
