// テニスの ボスの 部品: ★1 岩角のドルガン・★2 鬼甲羅のガザン・★3 夢幻のネムラ（組み立ては tennis-boss.js）
import { TAU, INK, sin, cos, cl, mix, rnd, lin, ver, rad, glow, form, furry, mass, horn, crack, tube, ell, line, poly, hexA, mixC } from './tennis-kit.js';

const two = (l) => [...l, ...l.slice().reverse().filter(([a]) => a).map(([a, c, q]) => [-a, c, q])]; // 右半分の 点 → 左右 同じ 形
const both = (x, f) => { f(1); x.save(); x.scale(-1, 1); f(-1); x.restore(); };
// 目 e: 'n' ふだん・'glare' 光る・'roar' ほえる・'hurt' いたい・'dizzy' うず・'shut' とじる。a … つり上がり
export function eye(x, X, Y, r, a, c, hot, e) {
  x.save(); x.translate(X, Y); const s = Math.sign(X) || 1; x.lineCap = x.lineJoin = 'round';
  if (e === 'hurt') { for (const [q, w] of [[INK, r * 0.95], [hot, r * 0.42]]) line(x, [[s * r * 1.1, -r * 0.8], [-s * r * 0.9, 0], [s * r * 1.1, r * 0.8]], q, w); } else if (e === 'dizzy') { ell(x, 0, 0, r * 1.7, r * 1.5, INK); x.strokeStyle = hot; x.lineWidth = r * 0.3; x.beginPath(); for (let i = 0; i <= 40; i++) { const g = i / 40; x.lineTo(cos(g * TAU * 2.2) * r * 1.35 * g, sin(g * TAU * 2.2) * r * 1.2 * g); } x.stroke(); } else if (e === 'shut') { for (const [q, w] of [[INK, r * 0.95], [hexA(c, 0.85), r * 0.32]]) { x.strokeStyle = q; x.lineWidth = w; x.beginPath(); x.moveTo(-r * 1.4, -r * 0.1); x.quadraticCurveTo(0, r * 1.1, r * 1.4, -r * 0.1); x.stroke(); } } else {
    x.rotate(s * a); const k = e === 'roar' ? 1.25 : e === 'glare' ? 1.1 : 1; glow(x, 0, 0, r * (e === 'n' ? 3.2 : 5), c, e === 'n' ? 0.6 : 1); ell(x, 0, 0, r * 1.85, r * 1.1 * k, INK); x.fillStyle = c; x.beginPath(); x.moveTo(-r * 1.55, 0); x.quadraticCurveTo(0, -r * 1.05 * k, r * 1.55, 0); x.quadraticCurveTo(0, r * 1.0 * k, -r * 1.55, 0); x.fill(); ell(x, 0, 0, r * 0.85, r * 0.6 * k, hot); ell(x, 0, 0, r * 0.2, r * 0.62 * k, INK);
  } x.restore();
}
export const tooth = ['#b8ab90', '#efe6d0', '#fffdf4'];

// ═════ ★1 岩角のドルガン（こけの 生えた 岩の よろい・うずまきの 大角の けもの。生木を 曲げた ラケット）═════
const FUR = ['#a5703e', '#6e4526', '#38221a'], MOSS = ['#a9c45e', '#5f8c3c', '#2f5230'], ROCK = ['#c4bcac', '#8a8278', '#4a4648'], G1 = 'rgba(255,214,140,.75)';
const moss = (x, pts) => mass(x, furry(pts, 9, 16, 0.6), ver(x, pts[0][1] - 30, pts[0][1] + 60, ...MOSS), { sh: 12, lw: 4, rim: 'rgba(236,255,170,.6)' });
const boulder = (x, l, y0, y1) => mass(x, form(l), ver(x, y0, y1, ...ROCK), { sh: 22, rim: 'rgba(255,250,230,.7)' }, () => { x.lineWidth = 3; x.strokeStyle = 'rgba(30,24,34,.5)'; const [a, b] = l[1]; line(x, [[a - 30, b + 6], [a - 10, b + 26], [a - 22, b + 48]], 'rgba(30,24,34,.5)', 3.5); line(x, [[a + 26, b + 10], [a + 14, b + 34]], 'rgba(30,24,34,.4)', 3); });
export const HORN = {
  id: 'horn', grip: (r) => [140 + r[0] * 230, -372 + r[1] * 230], k: 1.06, high: 830, wide: 180, topY: -575, arcY: -290, orb: '#ffb84a',
  parts: {
    leg: { box: [-80, -60, 80, 140], draw(x) { mass(x, furry([[-52, -40], [48, -44], [58, 30], [44, 92], [-40, 92], [-54, 30]], 13, 20, 1), ver(x, -40, 100, ...FUR), { sh: 24, rim: G1 }); mass(x, form([[-46, 128], [-40, 84], [0, 78], [42, 84], [50, 128, 1], [6, 130, 1], [2, 104], [-2, 130, 1]]), ver(x, 78, 130, '#7a6a5e', '#2c2226'), { sh: 14, rim: 'rgba(255,240,210,.5)', lw: 5 }); } },
    tail: { box: [-30, -20, 130, 90], draw(x) { mass(x, tube([[0, 0], [50, 20], [80, 0]], 13, 8), ver(x, -10, 30, FUR[0], FUR[2]), { sh: 8 }); mass(x, furry([[70, -14], [104, -10], [118, 30], [84, 52], [66, 20]], 12, 16, 0.4), ver(x, -10, 60, '#6e4526', '#2a1814'), { sh: 12, rim: G1 }); } },
    torso: { box: [-215, -470, 215, -80], draw(x) {
      mass(x, furry(two([[0, -432], [84, -440], [158, -398], [172, -318], [150, -230], [126, -150], [70, -104], [0, -96]]), 19, 24, 1), ver(x, -440, -100, ...FUR), { rim: G1, sh: 40 });
      mass(x, furry(two([[0, -350], [62, -352], [92, -300], [84, -220], [50, -160], [0, -138]]), 13, 20, 1.1), ver(x, -350, -130, '#e0bc84', '#a8784a', '#5e3c28'), { sh: 22, lw: 0 });
      x.lineCap = 'round'; for (const s of [-1, 1]) for (const [a, b] of [[14, -304], [18, -262], [16, -222]]) { x.strokeStyle = 'rgba(60,32,20,.4)'; x.lineWidth = 7; x.beginPath(); x.moveTo(s * a, b); x.quadraticCurveTo(s * (a + 26), b + 16, s * (a + 50), b - 2); x.stroke(); }
      // つるの 帯と 石の しるし
      mass(x, form([[-138, -178], [0, -150], [138, -178], [134, -142], [0, -112], [-134, -142]]), ver(x, -178, -112, '#7a5a30', '#4a3420'), { sh: 12, rim: 'rgba(255,226,150,.5)' }, () => { for (let i = -7; i < 8; i++) line(x, [[i * 20, -190], [i * 20 + 16, -100]], 'rgba(30,18,14,.45)', 4); });
      boulder(x, [[-40, -146], [-22, -182], [22, -182], [42, -146], [20, -104], [-20, -104]], -182, -104); crack(x, [[-14, -160], [0, -126], [14, -160]], '#ffb03c', '#fff2c0', 6);
      for (const s of [-1, 1]) for (const [a, b, r] of [[104, -122, 13], [78, -112, 10]]) { x.save(); x.translate(s * a, b); x.rotate(s * 0.5); mass(x, form([[0, -r, 1], [r, 6], [0, r * 2.2, 1], [-r, 6]]), ver(x, -r, r * 2, ...MOSS), { sh: 5, lw: 3 }); x.restore(); }
    } },
    pad: { box: [-90, -80, 100, 80], draw(x) { boulder(x, [[-70, 10], [-44, -54], [10, -70], [66, -46], [86, 8], [64, 54], [-10, 62], [-60, 50]], -70, 62); moss(x, [[-62, -10], [-40, -54], [8, -72], [58, -50], [40, -30], [16, -40], [-8, -24], [-34, -30]]); for (const [a, b, h] of [[40, -40, 46], [76, -6, 34]]) horn(x, a, b, a + h * 0.7, b - h, 15, 4, ['#6a645e', '#b8b0a2', '#f2ecdc']); } },
    up: { box: [-50, -60, 160, 60], draw(x) { mass(x, furry([[-20, -36], [60, -40], [128, -30], [134, 28], [60, 40], [-20, 36]], 12, 20, 0.4), ver(x, -40, 40, ...FUR), { sh: 22, rim: G1 }); } },
    fore: { box: [-50, -70, 200, 70], draw(x) { mass(x, furry([[-22, -30], [50, -46], [106, -36], [106, 36], [50, 46], [-22, 30]], 12, 20, 0.4), ver(x, -46, 46, ...FUR), { sh: 22, rim: G1 }); mass(x, form([[76, -46], [104, -44], [108, 0], [104, 44], [76, 46], [82, 0]]), ver(x, -46, 46, ...ROCK), { sh: 12, rim: 'rgba(255,250,230,.6)' }); mass(x, form([[100, -36], [140, -46], [178, -28], [186, 6], [170, 38], [126, 44], [100, 32]]), ver(x, -46, 46, '#8a5c3a', '#4a2c20'), { sh: 20, rim: G1 }); x.lineCap = 'round'; for (const y of [-20, 2, 24]) { x.strokeStyle = 'rgba(20,8,14,.7)'; x.lineWidth = 5; x.beginPath(); x.moveTo(150, y - 4); x.quadraticCurveTo(170, y, 182, y + 2); x.stroke(); horn(x, 178, y - 2, 198, y + 3, 8, 2, tooth, { lw: 3 }); } } },
    racket: { box: [-60, -125, 300, 125], draw(x) {
      const vine = 'rgba(40,24,16,.85)', H = [176, 0, 98, 84]; x.save(); x.beginPath(); x.ellipse(...H, 0, 0, TAU); x.clip(); x.fillStyle = 'rgba(190,220,120,.16)'; x.fillRect(60, -100, 240, 200); for (let i = -4; i < 5; i++) for (const [c, w] of [[vine, 9], ['#b9cf74', 5]]) { line(x, [[176 + i * 23, -100], [176 + i * 23 + 6, 100]], c, w); line(x, [[60, i * 21], [300, i * 21 + 5]], c, w); } x.restore();
      const hoop = new Path2D(); hoop.ellipse(...H, 0, 0, TAU); x.lineWidth = 36; x.strokeStyle = INK; x.stroke(hoop); x.lineWidth = 26; x.strokeStyle = ver(x, -84, 84, '#b98650', '#7a4e2c', '#4a2c1e'); x.stroke(hoop); x.save(); x.translate(-3, -5); x.lineWidth = 5; x.strokeStyle = 'rgba(255,226,160,.7)'; x.stroke(hoop); x.restore();
      mass(x, tube([[-46, 0], [20, -4], [92, 0]], 19, 17), ver(x, -20, 20, '#a87844', '#5a3822'), { sh: 14, rim: 'rgba(255,226,160,.6)' }); for (let i = 0; i < 4; i++) line(x, [[-32 + i * 16, -18], [-22 + i * 16, 18]], '#3a5a30', 6);
      for (const [a, b, r] of [[108, -66, -0.5], [244, -52, 0.6], [250, 50, 1.9], [120, 74, 3.4]]) { x.save(); x.translate(a, b); x.rotate(r); mass(x, form([[0, 0, 1], [16, -14], [40, -6, 1], [16, 10]]), lin(x, 0, 0, 40, 0, MOSS[2], MOSS[0]), { sh: 6, lw: 3.5 }); x.restore(); }
    } },
    head: { face: 1, box: [-260, -175, 260, 130], draw(x, e) {
      const open = e === 'roar' ? 1 : e === 'hurt' ? 0.5 : 0;
      both(x, () => { // うずまきの 角: 先から ねもとへ、輪を かさねる
        const n = 34; for (let i = 0; i <= n; i++) { const g = i / n, a = mix(4.7, -2.45, g), r = mix(20, 84, g), w = mix(7, 39, g ** 0.75), X = 124 + cos(a) * r, Y = -34 + sin(a) * r; x.beginPath(); x.ellipse(X, Y, w, w * 0.94, 0, 0, TAU); x.fillStyle = INK; x.fill(); x.beginPath(); x.ellipse(X, Y, Math.max(1, w - 4.5), Math.max(1, w * 0.94 - 4.5), 0, 0, TAU); const m = i % 3 === 0; x.fillStyle = rad(x, X - w * 0.3, Y - w * 0.4, w * 1.5, m ? '#d8c8a4' : '#fff2d0', m ? '#8e7a5e' : '#c0a87e', '#5c4a3c'); x.fill(); }
      });
      both(x, () => mass(x, form([[56, -34], [104, -28], [128, 4, 1], [96, 14], [58, 0]]), ver(x, -34, 14, FUR[0], FUR[2]), { sh: 10, rim: G1 }));
      if (open) { mass(x, form(two([[0, 104 + open * 8], [36, 90], [46, 44, 1]])), ver(x, 40, 110, FUR[1], FUR[2]), { sh: 14 }); mass(x, form(two([[0, 88], [26, 78], [36, 40, 1]])), '#3a0a14', { sh: 0, lw: 4 }); ell(x, 0, 80, 18, 9, '#c4525a'); for (const s of [-1, 1]) horn(x, s * 24, 82, s * 27, 52, 7, 0, tooth, { lw: 3 }); }
      mass(x, furry(two([[0, -98], [44, -92], [78, -50], [72, -2], [58, 34], [48, 66], [24, open ? 60 : 84], [0, open ? 62 : 88]]), 9, 20, 0.8), ver(x, -98, 88, ...FUR), { sh: 26, rim: G1 });
      mass(x, form(two([[0, -2], [24, 4], [44, 34], [40, 62], [18, 72], [0, 70]])), ver(x, 0, 74, '#8a5a38', '#3c221a'), { sh: 14, lw: 4, rim: G1 }); mass(x, form(two([[0, 20], [24, 18], [32, 32], [14, 44], [0, 50, 1]])), ver(x, 18, 50, '#4a3a3e', '#1c1218'), { sh: 0, lw: 3, rim: 'rgba(255,230,200,.5)', rw: 3 }); for (const s of [-1, 1]) { x.strokeStyle = '#0c060a'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(s * 9, 34); x.quadraticCurveTo(s * 18, 26, s * 24, 33); x.stroke(); } x.lineCap = 'round'; if (!open) { line(x, [[0, 50], [0, 58]], '#140a0c', 5); x.strokeStyle = '#140a0c'; x.beginPath(); x.moveTo(-26, 64); x.quadraticCurveTo(0, 52, 26, 64); x.stroke(); for (const s of [-1, 1]) horn(x, s * 24, 60, s * 30, 40, 6, 0, tooth, { lw: 3 }); mass(x, furry([[-22, 76], [22, 76], [12, 100], [0, 116], [-12, 100]], 10, 14, 1), ver(x, 74, 120, '#c89a5e', '#5a3422'), { sh: 8, lw: 4 }); }
      for (const s of [-1, 1]) eye(x, s * 38, -20, 13, 0.32, '#ffb52e', '#fff4c4', e);
      if (e !== 'dizzy' && e !== 'shut') for (const s of [-1, 1]) mass(x, form([[s * 6, -22, 1], [s * 16, -46], [s * 58, -62], [s * 80, -56, 1], [s * 60, -38], [s * 34, -34]]), ver(x, -62, -20, '#5a3a24', '#2a1814'), { sh: 6, lw: 4, rim: G1 });
      boulder(x, [[-34, -84], [-20, -112], [20, -112], [36, -84], [18, -56], [-18, -56]], -112, -56); crack(x, [[0, -100], [-6, -82], [6, -68]], '#ffb03c', '#fff2c0', 5); moss(x, [[-52, -88], [-30, -112], [0, -118], [30, -110], [54, -86], [30, -96], [0, -102], [-30, -98]]);
    } },
  },
  rig(d, q, t) {
    const st = q.step ? sin(q.step) : 0; d.put('tail', 90, -150, 0.3 + sin(t / 500) * 0.2);
    d.side(-1, () => d.put('leg', 78, -126 - Math.max(0, st) * 16)); d.side(1, () => d.put('leg', 78, -126 - Math.max(0, -st) * 16));
    d.at(0, -130, -q.lean, () => d.at(0, 130, 0, () => {
      d.put('torso'); d.side(1, () => { d.arm(140, -372, q.L, 112, 118, 'up', 'fore'); d.put('pad', 146, -392, 0.1); });
      d.put(`head@${q.eye}`, -q.hx, -392 + q.hy, -q.hr);
      d.side(-1, () => { const a = racketArm(d, q, [140, -372], 112, 118, 'up', 'fore', 150); d.put('pad', 146, -392, 0.1); void a; });
    }));
  },
};
// ラケットの うで: 手の 先に ラケット、その 光。g … 手くびから にぎりまで
export function racketArm(d, q, [X, Y], l1, l2, up, fore, shineAt, sc = 1, bend = 1) {
  const R = (l1 + l2) * 0.985, n = Math.hypot(q.R[0], q.R[1]) * (l1 + l2), k = n > R ? R / n : 1, hx = X + q.R[0] * (l1 + l2) * k, hy = Y + q.R[1] * (l1 + l2) * k, a = (q.R[2] * Math.PI) / 180, gx = hx + cos(a) * 0, gy = hy + sin(a) * 0;
  d.shine(gx + cos(a) * shineAt * sc, gy + sin(a) * shineAt * sc, 190 * sc); const [ex, ey] = elbow(X, Y, hx, hy, l1, l2, bend), f = Math.atan2(hy - ey, hx - ex); d.put('racket', hx + cos(f) * 24, hy + sin(f) * 24, a, sc); d.put(up, X, Y, Math.atan2(ey - Y, ex - X)); d.put(fore, ex, ey, f); return [hx, hy];
}
function elbow(X, Y, hx, hy, l1, l2, bend) { const dx = hx - X, dy = hy - Y, d = Math.max(Math.abs(l1 - l2) + 6, Math.hypot(dx, dy)), a = Math.atan2(dy, dx), b = Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * bend; return [X + cos(a + b) * l1, Y + sin(a + b) * l1]; }

// ═════ ★2 鬼甲羅のガザン（こうらが 鬼の 面に 見える 大がに。はさみに 網を はった ラケット）═════
const SH = ['#ff7a52', '#c4303a', '#5a1030'], G2 = 'rgba(255,220,160,.85)', GOLD = ['#fff0b0', '#e6b040', '#8a5420'];
const claw = (x, w) => { mass(x, form([[-16, -22], [40, -w * 0.62], [w * 1.5, -w * 0.5], [w * 2.1, -w * 0.05, 1], [w * 1.3, -w * 0.02], [w * 0.8, w * 0.1], [40, w * 0.5], [-16, 22]]), ver(x, -w * 0.7, w * 0.5, ...SH), { sh: 24, rim: G2 }, () => { for (let i = 0; i < 6; i++) ell(x, 40 + i * w * 0.22, -w * 0.28 + sin(i * 2) * 8, 5, 5, 'rgba(255,226,170,.6)'); }); };
export const CRAB = {
  id: 'crab', grip: (r) => [178 + r[0] * 196, -196 + r[1] * 168], k: 1.02, wide: 260, topY: -480, arcY: -230, orb: '#ff8a4a',
  parts: {
    leg: { box: [-30, -80, 250, 180], draw(x) { mass(x, form([[-10, -20], [60, -58], [128, -52], [134, -26], [64, -22], [0, 22]]), ver(x, -60, 20, ...SH), { sh: 16, rim: G2 }); mass(x, form([[108, -48], [148, -44], [190, 30], [222, 150, 1], [176, 62], [118, -16]]), lin(x, 110, -40, 220, 150, SH[0], SH[1], '#2a0c22'), { sh: 14, rim: G2 }); ell(x, 128, -36, 14, 13, GOLD[1]); x.strokeStyle = INK; x.lineWidth = 4; x.stroke(); } },
    under: { box: [-200, -190, 200, -20], draw(x) { mass(x, form(two([[0, -170], [120, -166], [170, -120], [120, -52], [0, -34]])), ver(x, -170, -30, '#a86a5e', '#6a2c42', '#2c0c26'), { sh: 26 }, () => { for (let i = 0; i < 5; i++) { x.strokeStyle = 'rgba(70,16,40,.55)'; x.lineWidth = 6; x.beginPath(); x.moveTo(-150, -140 + i * 24); x.quadraticCurveTo(0, -116 + i * 24, 150, -140 + i * 24); x.stroke(); } }); } },
    head: { face: 1, box: [-260, -210, 260, 150], draw(x, e) {
      const o = e === 'roar' ? 1 : e === 'hurt' ? 0.4 : 0;
      // さんごの 角
      both(x, () => { horn(x, 84, -118, 168, -196, 24, -26, ['#8a2f3c', '#ff9a78', '#fff0d8']); horn(x, 128, -156, 186, -150, 11, 8, ['#e0705c', '#ffe4c8'], { lw: 3.5 }); horn(x, 112, -142, 116, -196, 10, 6, ['#e0705c', '#ffe4c8'], { lw: 3.5 }); });
      mass(x, form(two([[0, -150], [70, -142], [150, -100], [212, -44], [246, 14, 1], [200, 40], [214, 66, 1], [150, 78], [96, 116], [0, 128]])), ver(x, -150, 128, '#ff8a5a', '#c22f3a', '#4c0e2e'), { sh: 44, rim: G2, rw: 7 }, () => {
        x.fillStyle = 'rgba(255,190,120,.28)'; for (let i = 0; i < 26; i++) ell(x, (rnd(i, 1) - 0.5) * 440, -130 + rnd(i, 2) * 110, 4 + rnd(i, 3) * 6, 4 + rnd(i, 3) * 5, i % 3 ? 'rgba(255,206,150,.45)' : 'rgba(90,14,44,.5)');
        for (const s of [-1, 1]) { x.strokeStyle = 'rgba(70,8,36,.6)'; x.lineWidth = 9; x.lineCap = 'round'; for (const [a, b, c, dd] of [[60, 40, 120, 74], [70, 16, 160, 40], [150, -40, 200, 0]]) { x.beginPath(); x.moveTo(s * a, b); x.quadraticCurveTo(s * (a + c) / 2, b - 10, s * c, dd); x.stroke(); } }
      });
      // 鬼の 顔: ひたいの 金の かざり・まゆ・目・鼻・口
      mass(x, form(two([[0, -150, 1], [22, -112], [58, -104, 1], [30, -78], [0, -54, 1]])), ver(x, -150, -54, ...GOLD), { sh: 10, rim: 'rgba(255,255,230,.8)', lw: 5 }); ell(x, 0, -98, 13, 13, '#ff4a3a'); x.strokeStyle = INK; x.lineWidth = 4; x.stroke(); ell(x, -4, -102, 4, 4, '#ffe0d0');
      for (const s of [-1, 1]) { mass(x, form([[s * 22, -16], [s * 60, -44], [s * 122, -36], [s * 132, -4], [s * 84, 18], [s * 36, 12]]), '#2a0820', { sh: 0, lw: 5 }); eye(x, s * 78, -12, 19, 0.3, '#ffc23a', '#fffbd0', e); if (e !== 'dizzy' && e !== 'shut') mass(x, form([[s * 8, -8, 1], [s * 22, -46], [s * 84, -76], [s * 150, -66, 1], [s * 128, -40], [s * 70, -40], [s * 34, -18]]), ver(x, -76, -8, '#8a1a34', '#38081f'), { sh: 10, rim: G2, lw: 5 }); }
      mass(x, form(two([[0, -14], [20, -4], [40, 28], [26, 40], [0, 36]])), ver(x, -14, 42, '#c03a3a', '#5a0e2a'), { sh: 8, lw: 4, rim: 'rgba(255,200,140,.5)', rw: 3 });
      mass(x, form(two([[0, 52], [58, 46], [112, 34, 1], [92, 72 + o * 14], [40, 88 + o * 20], [0, 90 + o * 22]])), '#23051a', { sh: 0, lw: 5 }); if (o) { x.save(); x.beginPath(); x.rect(-90, 50, 180, 62); x.clip(); glow(x, 0, 84, 74, '#ff7a30', 0.9 * o); x.restore(); }
      for (const [a, h] of [[-80, 26], [-46, 20], [-16, 16], [16, 16], [46, 20], [80, 26]]) { horn(x, a, 50 - Math.abs(a) * 0.1, a * 0.97, 50 + h, 10, 0, tooth, { lw: 3 }); if (Math.abs(a) < 60) horn(x, a * 1.1 + 6, 86 + o * 20, a * 1.1 + 6, 66 + o * 16, 8, 0, tooth, { lw: 3 }); }
      for (const [a, b, r] of [[-196, 4, 14], [-172, -22, 10], [178, 6, 12], [150, 56, 11], [-130, -92, 9]]) { mass(x, form([[a - r, b + r * 0.6], [a - r * 0.5, b - r], [a + r * 0.5, b - r], [a + r, b + r * 0.6]]), ver(x, b - r, b + r, '#f0e4d4', '#9a8478'), { sh: 4, lw: 3 }); ell(x, a, b - r * 0.8, r * 0.45, r * 0.25, '#4a2a34'); }
    } },
    up: { box: [-40, -50, 130, 50], draw(x) { mass(x, form([[-22, -26], [50, -38], [108, -26], [108, 26], [50, 36], [-22, 26]]), ver(x, -38, 38, ...SH), { sh: 18, rim: G2 }); ell(x, 100, 0, 17, 17, GOLD[1]); x.strokeStyle = INK; x.lineWidth = 4; x.stroke(); } },
    fore: { box: [-40, -60, 160, 60], draw(x) { mass(x, form([[-18, -24], [50, -42], [124, -34], [132, 0], [124, 34], [50, 42], [-18, 24]]), ver(x, -42, 42, ...SH), { sh: 20, rim: G2 }); for (const a of [40, 74]) horn(x, a, -34, a + 10, -56, 10, 2, ['#c4303a', '#ffd8a8'], { lw: 3.5 }); } },
    claw: { box: [-40, -100, 230, 90], draw(x) { x.save(); x.scale(1, -1); x.translate(0, 4); x.rotate(0.16); claw(x, 66); x.restore(); claw(x, 92); for (let i = 0; i < 5; i++) horn(x, 96 + i * 18, 2, 100 + i * 18, 20, 7, 0, tooth, { lw: 3 }); } },
    guard: { box: [-200, -200, 200, 200], draw(x) { // 前に 出す 甲羅（六角の 板）
      const hex = (X, Y, r) => Array.from({ length: 6 }, (_, i) => [X + cos((i * TAU) / 6) * r, Y + sin((i * TAU) / 6) * r]);
      mass(x, form([[-170, 20], [-128, -108], [0, -166], [128, -108], [170, 20], [120, 128], [0, 164], [-120, 128]]), ver(x, -166, 164, '#ff9a62', '#b82a38', '#3c0a26'), { sh: 40, rim: G2, rw: 8 }, () => { for (const [a, b] of [[0, 0], [0, -98], [0, 98], [-85, -49], [85, -49], [-85, 49], [85, 49], [-170, 0], [170, 0]]) { poly(x, hex(a, b, 50)); x.fillStyle = a || b ? 'rgba(255,170,110,.2)' : 'rgba(255,214,140,.42)'; x.fill(); x.strokeStyle = 'rgba(60,8,32,.75)'; x.lineWidth = 9; x.stroke(); } });
      for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8 + 0.39; horn(x, cos(a) * 146, sin(a) * 138, cos(a) * 190, sin(a) * 182, 15, 0, ['#c4303a', '#ffe0b8'], { lw: 4 }); }
      mass(x, form(hex(0, 0, 34).map((p) => [...p, 1])), ver(x, -34, 34, ...GOLD), { sh: 8, rim: 'rgba(255,255,230,.8)' });
    } },
    racket: { box: [-60, -135, 330, 135], draw(x) { // 大きな はさみの 間に 網
      x.save(); const net = form([[56, -30], [130, -96], [230, -92], [300, -20, 1], [300, 20, 1], [230, 92], [130, 96], [56, 30]]); x.clip(net); x.fillStyle = 'rgba(255,236,190,.18)'; x.fillRect(40, -130, 280, 260); for (let i = -6; i < 7; i++) for (const [c, w] of [['rgba(50,16,30,.8)', 10], ['#f8e4b4', 5.5]]) { line(x, [[180 + i * 38 - 130, -130], [180 + i * 38 + 130, 130]], c, w); line(x, [[180 + i * 38 + 130, -130], [180 + i * 38 - 130, 130]], c, w); } x.restore();
      for (const s of [-1, 1]) mass(x, form([[20, s * 8], [44, s * 62], [122, s * 122], [222, s * 118], [318, s * 14, 1], [226, s * 78], [136, s * 78], [84, s * 34]]), lin(x, 30, s * 20, 250, s * 126, SH[1], SH[0], '#ffc49a'), { sh: 18, rim: G2 }, () => { for (let i = 0; i < 7; i++) ell(x, 70 + i * 28, s * (76 + sin(i) * 22), 6, 5, 'rgba(255,230,180,.6)'); });
      for (const s of [-1, 1]) for (const [a, b] of [[96, 104], [150, 122], [206, 118]]) horn(x, a, s * b, a + 10, s * (b + 22), 10, 0, ['#c4303a', '#ffe0b8'], { lw: 3.5 }); mass(x, form([[-40, -26], [30, -36], [62, 0], [30, 36], [-40, 26]]), ver(x, -36, 36, ...SH), { sh: 16, rim: G2 });
    } },
  },
  rig(d, q, t) {
    const st = q.step ?? t / 1500; for (const s of [-1, 1]) d.side(s, () => { for (const i of [2, 1, 0]) { const w = q.step ? sin(st + i * 2.1 + s) * 0.18 : sin(t / 700 + i + s) * 0.025; d.put('leg', 96 + i * 26, -128 + i * 8, [-0.28, 0.0, 0.3][i] + w, 1 - i * 0.05); } });
    d.at(0, -110, -q.lean * 0.8, () => d.at(0, 110, 0, () => {
      d.put('under'); d.side(1, () => { const h = d.arm(178, -196, [q.L[0], q.L[1] * 0.86], 92, 104, 'up', 'fore', q.L[1] < 0 ? 1 : -1); d.put('claw', h[0], h[1], (q.L[2] * Math.PI) / 180, 1); });
      d.put(`head@${q.eye}`, -q.hx * 0.7, -232 + q.hy * 0.8, -q.hr * 0.5);
      d.side(-1, () => racketArm(d, { ...q, R: [q.R[0], q.R[1] * 0.86, q.R[2]] }, [178, -196], 92, 104, 'up', 'fore', 180, 1, q.R[1] < 0 ? 1 : -1));
      if (q.shell) d.put('guard', -60 - 90 * q.shell, -110 - 120 * q.shell, 0.12 - q.bang * 0.25, (0.5 + 0.5 * q.shell) * (1 + q.bang * 0.1));
    }));
  },
};

// ═════ ★3 夢幻のネムラ（夜の 衣と 月の 面。体は なく、大きな 手が うく。三日月の ラケット）═════
const CL = ['#6a5ab8', '#352a72', '#130c34'], G3 = 'rgba(190,170,255,.8)', BONE = ['#ffffff', '#d4cbe6', '#7c7098'];
export const MASK = {
  id: 'mask', grip: (r) => [96 + r[0] * 198, -318 + r[1] * 198], k: 1.08, high: 780, wide: 150, topY: -560, arcY: -290, orb: '#b48aff',
  parts: {
    halo: { box: [-190, -190, 190, 190], draw(x) { x.lineCap = 'round'; for (const [r, w, c] of [[158, 13, INK], [158, 7, '#e8c86a']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); } for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, X = cos(a) * 158, Y = sin(a) * 158, k = i % 4 ? 0 : 1; x.beginPath(); x.arc(X, Y, k ? 17 : 8, 0, TAU); x.fillStyle = k ? '#fff2b8' : '#d8b050'; x.fill(); x.lineWidth = 4.5; x.strokeStyle = INK; x.stroke(); if (k) { x.beginPath(); x.arc(X + 6, Y - 3, 12, 0, TAU); x.fillStyle = '#4a3a8a'; x.fill(); } } } },
    cloak: { box: [-230, -440, 230, 20], draw(x) {
      const l = [[0, -400], [70, -404], [140, -366], [176, -290], [186, -190], [214, -90], [204, -20, 1], [176, -66], [150, 6, 1], [118, -54], [86, 14, 1], [48, -50], [20, 8, 1], [0, -34]]; mass(x, form(two(l)), ver(x, -404, 10, ...CL), { sh: 44, rim: G3, rw: 7 }, () => {
        for (let i = -4; i < 5; i++) { x.strokeStyle = i % 2 ? 'rgba(8,4,30,.5)' : 'rgba(140,120,230,.28)'; x.lineWidth = 14; x.beginPath(); x.moveTo(i * 22, -390); x.quadraticCurveTo(i * 44, -200, i * 48, 20); x.stroke(); } for (let i = 0; i < 44; i++) { const X = (rnd(i, 1) - 0.5) * 380, Y = -330 + rnd(i, 2) * 320, r = 1.5 + rnd(i, 3) * 3.4; ell(x, X, Y, r, r, i % 5 ? 'rgba(255,250,220,.8)' : '#ffe08a'); } x.fillStyle = ver(x, -150, 10, 'rgba(110,80,220,0)', 'rgba(150,110,255,.42)'); x.fillRect(-230, -150, 460, 170); });
      mass(x, form(two([[0, -356], [44, -352], [50, -250], [34, -120], [0, -70, 1]])), ver(x, -356, -70, '#1a0f40', '#0a0520'), { sh: 0, lw: 4 }); line(x, [[0, -330], [0, -90]], 'rgba(232,200,106,.0)', 1);
      for (const s of [-1, 1]) mass(x, form([[s * 6, -372], [s * 60, -398], [s * 140, -372], [s * 176, -314], [s * 120, -322], [s * 60, -330], [s * 14, -314, 1]]), ver(x, -398, -314, '#8a78dc', '#43358c', '#1e1450'), { sh: 14, rim: G3 }); mass(x, form(two([[0, -372, 1], [20, -344], [0, -308, 1]])), ver(x, -372, -308, '#fff4c0', '#d8a43c'), { sh: 6, lw: 4 }); ell(x, 0, -342, 7, 9, '#8a5aff');
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = s * (70 + i * 28), b = -322 + i * 9; line(x, [[a, b], [a + s * 3, b + 24]], '#e8c86a', 3); ell(x, a + s * 3, b + 30, 6, 8, '#ffe9a0'); x.strokeStyle = INK; x.lineWidth = 2.5; x.stroke(); }
    } },
    head: { face: 1, box: [-165, -190, 165, 135], draw(x, e) {
      mass(x, form(two([[0, -116], [66, -104], [112, -52], [120, 20], [92, 84], [40, 116], [0, 122]])), ver(x, -116, 122, ...CL), { sh: 26, rim: G3 }); mass(x, form(two([[0, -96], [56, -84], [90, -40], [92, 20], [66, 76], [0, 104]])), '#0a0520', { sh: 0, lw: 4 });
      both(x, () => mass(x, form([[14, -96], [70, -120], [118, -176, 1], [128, -110], [92, -56], [44, -66]]), ver(x, -176, -56, '#fff6c8', '#e6b84a', '#8a5a24'), { sh: 14, rim: 'rgba(255,255,230,.8)' })); // 三日月の かんむり
      mass(x, form(two([[0, -72], [46, -66], [74, -28], [72, 18], [46, 62], [16, 92], [0, 98, 1]])), ver(x, -72, 98, '#ffffff', '#e2d8f0', '#9a8cba'), { sh: 22, rim: 'rgba(255,255,255,.9)', lw: 6 });
      for (const s of [-1, 1]) { mass(x, form([[s * 12, -4, 1], [s * 26, -24], [s * 56, -30], [s * 68, -14, 1], [s * 48, 8], [s * 26, 10]]), '#140a30', { sh: 0, lw: 3 }); eye(x, s * 39, -9, 12.5, 0.24, '#a86aff', '#f4e4ff', e); x.fillStyle = '#7a4ad0'; x.beginPath(); x.moveTo(s * 30, 16); x.quadraticCurveTo(s * 40, 40, s * 34, 62); x.quadraticCurveTo(s * 46, 38, s * 46, 14); x.fill(); }
      x.fillStyle = '#e0b040'; x.beginPath(); x.moveTo(0, -66); x.lineTo(11, -44); x.lineTo(0, -20); x.lineTo(-11, -44); x.fill(); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); line(x, [[0, -16], [-3, 22], [4, 26]], 'rgba(80,60,120,.6)', 4);
      x.lineCap = 'round'; if (e === 'roar') { mass(x, form(two([[0, 42], [26, 38], [20, 66], [0, 76]])), '#1c0a3a', { sh: 0, lw: 4 }); glow(x, 0, 56, 34, '#a86aff', 0.9); } else { x.strokeStyle = '#3a2060'; x.lineWidth = 5; x.beginPath(); x.moveTo(-26, e === 'hurt' || e === 'dizzy' ? 60 : 48); x.quadraticCurveTo(0, e === 'hurt' || e === 'dizzy' ? 44 : 64, 26, e === 'hurt' || e === 'dizzy' ? 60 : 48); x.stroke(); }
      line(x, [[44, -60], [34, -42], [42, -34]], 'rgba(60,44,100,.75)', 3.5); line(x, [[-60, 30], [-46, 34], [-42, 48]], 'rgba(60,44,100,.6)', 3.5);
    } },
    hand: { box: [-60, -70, 130, 70], draw(x) { // ひらいた 手（指は 外へ）
      for (const [a, r, l] of [[-44, -0.7, 60], [-26, -0.28, 78], [-4, 0, 84], [18, 0.26, 72]]) { x.save(); x.translate(24, a * 0.62); x.rotate(r); mass(x, form([[-6, -11], [l * 0.5, -11], [l, -2, 1], [l * 0.5, 10], [-6, 10]]), lin(x, 0, 0, l, 0, BONE[1], BONE[0]), { sh: 7, lw: 4 }); line(x, [[l * 0.45, -9], [l * 0.45, 8]], 'rgba(80,60,120,.6)', 3); x.restore(); }
      mass(x, form([[-34, -30], [16, -38], [40, -14], [36, 22], [6, 38], [-34, 26]]), rad(x, -4, -12, 60, ...BONE), { sh: 14, rim: 'rgba(255,255,255,.9)' }); mass(x, form([[-54, -34], [-26, -38], [-22, 0], [-26, 36], [-54, 32]]), ver(x, -38, 36, '#ffe9a0', '#b07a2c'), { sh: 8 }); ell(x, 4, 0, 10, 10, '#7a4ad0'); x.strokeStyle = INK; x.lineWidth = 3.5; x.stroke(); } },
    fist: { box: [-60, -60, 70, 60], draw(x) { mass(x, form([[-30, -32], [16, -40], [42, -22], [46, 14], [22, 38], [-30, 30]]), rad(x, -4, -12, 60, ...BONE), { sh: 14, rim: 'rgba(255,255,255,.9)' }); x.lineCap = 'round'; for (const y of [-16, 2, 20]) line(x, [[14, y - 2], [42, y]], 'rgba(60,44,100,.75)', 4.5); mass(x, form([[-52, -34], [-26, -38], [-22, 0], [-26, 36], [-52, 32]]), ver(x, -38, 36, '#ffe9a0', '#b07a2c'), { sh: 8 }); } },
    racket: { box: [-60, -130, 300, 130], draw(x) { // 三日月
      x.save(); x.beginPath(); x.arc(178, 0, 82, 0, TAU); x.clip(); x.fillStyle = 'rgba(190,160,255,.24)'; x.fillRect(80, -100, 200, 200); for (let i = -4; i < 5; i++) for (const [c, w] of [['rgba(30,14,70,.7)', 7], ['#e6d8ff', 3.4]]) { line(x, [[178 + i * 20, -90], [178 + i * 20, 90]], c, w); line(x, [[80, i * 20], [280, i * 20]], c, w); } x.restore();
      const c = new Path2D(); c.arc(178, 0, 112, -0.62, 0.62, true); c.quadraticCurveTo(232, 86, 178, 84); c.arc(178, 0, 84, Math.PI / 2, -Math.PI / 2); c.quadraticCurveTo(232, -86, 178 + cos(0.62) * 112, -sin(0.62) * 112); c.closePath(); mass(x, c, ver(x, -112, 112, '#fffbe0', '#e8c050', '#96682c'), { sh: 14, rim: 'rgba(255,255,240,.9)', lw: 6 }); x.lineWidth = 5; x.strokeStyle = INK; x.beginPath(); x.arc(178, 0, 84, -0.9, 0.9); x.stroke(); x.lineWidth = 2.5; x.strokeStyle = '#e6d8ff'; x.stroke();
      mass(x, tube([[-46, 0], [20, 0], [74, 0]], 11, 13), ver(x, -13, 13, '#7a68cc', '#2c1f66'), { sh: 8, rim: G3 }); for (const a of [-44, 62]) { ell(x, a, 0, 12, 16, '#e8c050'); x.strokeStyle = INK; x.lineWidth = 4; x.stroke(); } ell(x, 62, 0, 6, 8, '#a86aff');
    } },
  },
  rig(d, q, t) {
    const f = sin(t / 900) * 9, W = 230; d.at(0, -16 + f, 0, () => {
      d.at(-q.hx, -432 + q.hy, t / 5200, () => d.put('halo'));
      d.at(0, -330, -q.lean, () => d.at(0, 330, 0, () => d.put('cloak', 0, 0, 0, 1 + sin(t / 700) * 0.015, 1 + sin(t / 640) * 0.02)));
      d.put(`head@${q.eye}`, -q.hx * 1.2, -432 + q.hy, -q.hr - q.lean * 0.4);
      d.side(1, () => d.put('hand', 96 + q.L[0] * W * 0.86, -318 + q.L[1] * W * 0.86 + sin(t / 800 + 1) * 8, ((q.L[2] + 10) * Math.PI) / 180));
      d.side(-1, () => { const a = (q.R[2] * Math.PI) / 180, X = 96 + q.R[0] * W * 0.86, Y = -318 + q.R[1] * W * 0.86 + sin(t / 800) * 8; d.shine(X + cos(a) * 170, Y + sin(a) * 170, 190); d.put('racket', X, Y, a); d.put('fist', X, Y, a * 0.6 - 0.5); });
    });
  },
};
void mixC; void poly; void mix;
