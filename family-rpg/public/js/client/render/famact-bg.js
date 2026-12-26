// 横から見る 冒険（client/famact.js）の 景色: 遠い 空・山・木々（ずれて 動く 4まい）と、地面・板・草花（16マスずつ かいて おく）
//   ぜんぶ さいしょに 1回 かいて、毎コマは 絵を はるだけ（古い スマホでも 軽い）
import { cellAt } from '../../shared/famact-phys.js';
import { SIDE_H, themeBase } from '../../shared/data/famact.js';
import { stormLayers } from './famact-storm.js';
import { skyLayers, scaleCell, scaleTop, finDraw, bandDraw, boneBoard } from './famact-sky.js';

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
// いつも 同じ「でたらめ」
export const rnd = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const grad = (x, y0, y1, l) => { const g = x.createLinearGradient(0, y0, 0, y1); l.forEach(([p, c]) => g.addColorStop(p, c)); return g; };

export const THEMES = {
  forest: {
    bgm: 'forest',
    sky: [[0, '#5fb6e6'], [0.45, '#a9e0ee'], [0.75, '#e6f6d8'], [1, '#fbf2c4']],
    soil: ['#a87447', '#7d5233', '#4f3324'], line: '#2f2018', cap: ['#8be05a', '#58b944', '#2f8a3b'], capLight: '#c9f58a', deep: '#3d2820', stone: '#c79a6a', pit: ['rgba(38,92,74,0)', '#1f5446', '#0c2426'],
  },
  fort: {
    bgm: 'danger',
    sky: [[0, '#1a1740'], [0.5, '#3b2a63'], [0.85, '#7a3f6b'], [1, '#b9605a']],
    soil: ['#8d8aa6', '#6a6786', '#45425f'], line: '#211e35', cap: ['#d6574f', '#b23c42', '#7f2838'], capLight: '#ff9a7a', deep: '#2c2942', stone: '#a9a6c0', pit: ['rgba(40,32,66,0)', '#241d40', '#0d0a1c'],
  },
  bridge: {
    bgm: 'sea',
    sky: [[0, '#4a5fae'], [0.3, '#a879b8'], [0.55, '#f59a8a'], [0.8, '#ffcf8a'], [1, '#fff0c0']],
    soil: ['#b0705a', '#874f4c', '#5a3340'], line: '#33192a', cap: ['#f0c25a', '#c9923f', '#8f5a3a'], capLight: '#fff0a0', deep: '#4a2a3a', stone: '#d79a7a', pit: ['rgba(255,190,150,0)', 'rgba(244,150,130,0.55)', '#b5627a'],
    wood: ['#a8683f', '#dc9f62', '#6f4030'], rope: '#5a3428', lamp: '#ffcf6b',
  },
  cave: {
    bgm: 'cave',
    sky: [[0, '#151233'], [0.5, '#231d52'], [1, '#34307a']],
    soil: ['#6b5f9a', '#4a4174', '#322b54'], line: '#171230', cap: ['#6fe0c8', '#3fa9a4', '#2b6f86'], capLight: '#c9fff0', deep: '#221c40', stone: '#8d80c0', pit: ['rgba(20,16,50,0)', '#14102e', '#070514'],
    wood: ['#6f63a0', '#a598d8', '#463c70'], dark: 0.44, night: '#0a0722',
  },
  castle: {
    bgm: 'castle_fire',
    sky: [[0, '#3a2230'], [1, '#6a3f3c']],
    soil: ['#b08a68', '#8a6650', '#5c4238'], line: '#2a1a1e', cap: ['#4f9a8a', '#357568', '#22504c'], capLight: '#a6e6c8', deep: '#33222a', stone: '#d0ac84', pit: ['rgba(40,20,26,0)', '#2a161e', '#10080e'],
  },
};
// ★2・★3の 色ちがい（tint … 景色ぜんぶに かける 色・dark … 暗さ）
Object.assign(THEMES, {
  forest2: { ...THEMES.forest, sky: [[0, '#5a5fae'], [0.4, '#d98aa0'], [0.75, '#ffc48a'], [1, '#ffe7b0']], tint: 'rgba(255,120,60,0.3)', cap: ['#d8c04a', '#a89238', '#6a6a34'], capLight: '#fff0a0', pit: ['rgba(120,60,60,0)', '#5a3440', '#24141f'] },
  forest3: { ...THEMES.forest, sky: [[0, '#0e1540'], [0.5, '#24346e'], [1, '#3f6a86']], tint: 'rgba(16,26,84,0.62)', cap: ['#4fae8a', '#2f7f70', '#1f5560'], capLight: '#a6ffd8', pit: ['rgba(14,30,60,0)', '#0f2440', '#060d1c'], soil: ['#6f5a68', '#50404f', '#352b3b'], dark: 0.42, night: '#070a2a', flies: true },
  bridge2: { ...THEMES.bridge, sky: [[0, '#7fc0e0'], [0.5, '#c6e6ee'], [1, '#fdf6e0']], tint: 'rgba(190,226,240,0.42)', cap: ['#8fd87a', '#5aa85e', '#357a50'], capLight: '#d8ffa8', soil: ['#a39a8c', '#7c756e', '#565258'], pit: ['rgba(230,244,250,0)', 'rgba(222,240,248,0.75)', '#a9cfdf'] },
  bridge3: { ...THEMES.bridge, sky: [[0, '#080c30'], [0.5, '#1d2560'], [1, '#4a4a90']], tint: 'rgba(16,20,80,0.6)', cap: ['#7a8ad0', '#54609f', '#363f74'], capLight: '#c9d6ff', soil: ['#6a628c', '#4b4569', '#322e4c'], pit: ['rgba(20,24,70,0)', 'rgba(16,18,56,0.8)', '#080a22'], dark: 0.36, night: '#050824', stars: true },
  // ★4: 嵐の夜の 海橋（storm … 海・雨・風。絵は render/famact-storm.js）
  bridge4: { ...THEMES.bridge, bgm: 'danger', sky: [[0, '#05071a'], [0.45, '#141a3c'], [0.8, '#2c3a5e'], [1, '#4a5d7c']], cap: ['#5a6a8c', '#414e70', '#2a3350'], capLight: '#a9bcd8', soil: ['#4d5470', '#363c56', '#232840'], line: '#0c0e1e', stone: '#737c98', deep: '#1a1e32', pit: ['rgba(14,24,50,0)', 'rgba(12,22,48,0.6)', '#070c1e'], wood: ['#5a4a4a', '#8a7568', '#3a2f36'], rope: '#2c2430', storm: true, bare: true },
  // ★5: 夜明けの 空を 飛ぶ 巨竜の 背中（絵は render/famact-sky.js）
  dragon5: { bgm: 'danger', sky: [[0, '#150a2a'], [0.35, '#4a1840'], [0.65, '#b03a3e'], [0.85, '#ff9450'], [1, '#ffd088']], cap: ['#c86a58', '#8a3d48', '#5b2a3c'], capLight: '#ffd098', soil: ['#743345', '#4e233b', '#34182c'], line: '#1c0d20', stone: '#743345', deep: '#26101f', pit: ['rgba(255,170,120,0)', 'rgba(214,98,98,0.72)', '#6a2a52'], dragon: true, bare: true },
});

// ───── 遠くの 景色 ─────
// 返す: [{ cv, per（くり返す はば・マス）, f（ずれる わりあい）, base（絵の 下が 地面の 線から 何マス 下か）, tall }]
export function paintLayers(id, u) {
  const theme = themeBase(id), T0 = THEMES[id], out = [], layer = (per, tall, f, base, q, fn, go = 0, fix = false) => {
    const k = u * q, cv = mk(per * k, tall * k), x = cv.getContext('2d');
    x.scale(cv.width / per, k);
    x.lineJoin = x.lineCap = 'round';
    fn(x, per, tall);
    if (T0.tint) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = T0.tint; x.fillRect(0, 0, per, tall); }
    out.push({ cv, per, f, base, tall, go, fix });
  };
  // はしを つなげる: 左右に はみ出した 分も かく
  const wrap = (x, per, fn) => { for (const d of [-per, 0, per]) { x.save(); x.translate(d, 0); fn(); x.restore(); } };
  if (T0.storm) stormLayers(layer, wrap); else if (T0.dragon) skyLayers(layer, wrap); else if (theme === 'forest') {
    layer(30, 9, 0.1, 1, 0.5, (x, P, H) => {
      const hill = (seed, y, amp, c0, c1) => { x.fillStyle = grad(x, y - amp, H, [[0, c0], [1, c1]]); x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI * 2; x.lineTo((i / 60) * P, y - amp * (0.5 * Math.sin(a * 2 + seed) + 0.32 * Math.sin(a * 3 + seed * 2.1) + 0.18 * Math.sin(a * 7 + seed * 3))); } x.lineTo(P, H); x.fill(); };
      hill(1.1, 3.6, 1.7, '#8fc7dd', '#c3e6dc');
      hill(4.2, 5.2, 1.2, '#86cdbb', '#b6e3bf');
      wrap(x, P, () => { for (let i = 0; i < 44; i++) { const X = rnd(i, 3) * P, Y = 6.6 + rnd(i, 4) * 1.4, r = 0.55 + rnd(i, 5) * 0.6; x.fillStyle = ['#79c3a0', '#6cb893', '#8acda6'][i % 3]; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); } });
      x.fillStyle = grad(x, 6.4, H, [[0, 'rgba(255,250,215,0)'], [1, 'rgba(255,250,215,0.55)']]); x.fillRect(0, 6.4, P, H);
    });
    layer(26, 13, 0.28, 1.5, 0.75, (x, P, H) => {
      wrap(x, P, () => {
        for (let i = 0; i < 11; i++) tree(x, (i + 0.2 + rnd(i, 11) * 0.6) * (P / 11), H, 5.2 + rnd(i, 12) * 3.6, 0.36 + rnd(i, 13) * 0.2, ['#7d8f72', '#6b7f68'], [['#57ad7c', '#3f9168', '#86d29a'], ['#64b483', '#469a6b', '#97dca2']][i % 2], i);
        for (let i = 0; i < 26; i++) { x.fillStyle = i % 2 ? '#4fa572' : '#5bb07b'; x.beginPath(); x.arc(rnd(i, 21) * P, H - 0.5 - rnd(i, 22) * 0.5, 0.8 + rnd(i, 23) * 0.6, 0, 7); x.fill(); }
      });
      x.fillStyle = grad(x, H - 5, H, [[0, 'rgba(214,244,190,0)'], [1, 'rgba(214,244,190,0.4)']]); x.fillRect(0, H - 5, P, 5);
    });
    layer(22, 14, 0.52, 1.2, 1, (x, P, H) => {
      wrap(x, P, () => {
        for (let i = 0; i < 5; i++) tree(x, (i + 0.25 + rnd(i, 31) * 0.5) * (P / 5), H, 8.4 + rnd(i, 32) * 3, 0.62 + rnd(i, 33) * 0.2, ['#8a6446', '#5f4333'], [['#3f9a52', '#2b7a45', '#74cc62'], ['#4aa656', '#318048', '#86d86b']][i % 2], i + 40, true);
        for (let i = 0; i < 16; i++) bush(x, rnd(i, 41) * P, H - 0.15, 0.75 + rnd(i, 42) * 0.55, i % 2 ? ['#3b9450', '#2a7443', '#6fc961'] : ['#47a257', '#32804a', '#83d56c'], i);
      });
      x.fillStyle = 'rgba(150,214,196,0.36)'; x.globalCompositeOperation = 'source-atop'; x.fillRect(0, 0, P, H); x.globalCompositeOperation = 'source-over';
    });
  } else if (theme === 'bridge') {
    layer(34, 20, 0.05, 6, 0.4, (x, P, H) => { // 日・遠い 山
      const sx = 20, sy = 9.2, g = x.createRadialGradient(sx, sy, 0.6, sx, sy, 7); g.addColorStop(0, 'rgba(255,250,210,0.95)'); g.addColorStop(0.25, 'rgba(255,226,150,0.6)'); g.addColorStop(1, 'rgba(255,190,120,0)');
      if (T0.stars) { for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,248,230,${0.4 + rnd(i, 1) * 0.6})`; x.beginPath(); x.arc(rnd(i, 2) * P, rnd(i, 3) * 11, 0.05 + rnd(i, 4) * 0.07, 0, 7); x.fill(); } x.fillStyle = '#fff6d0'; x.beginPath(); x.arc(sx, 4.6, 1.4, 0, 7); x.fill(); } else { x.fillStyle = g; x.fillRect(sx - 7, sy - 7, 14, 14); x.fillStyle = '#fff6d2'; x.beginPath(); x.arc(sx, sy, 1.9, 0, 7); x.fill(); }
      const ridge = (seed, y, amp, c0, c1) => { x.fillStyle = grad(x, y - amp, H, [[0, c0], [1, c1]]); x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 34; i++) x.lineTo((i / 34) * P, y - amp * (rnd(i % 34, seed) * 0.6 + 0.4 * Math.abs(Math.sin((i / 34) * Math.PI * 5 + seed)))); x.lineTo(P, H); x.fill(); };
      ridge(3, 12.4, 3, '#b56f98', '#f0a595'); ridge(8, 14.2, 2.4, '#94588c', '#d98791');
    });
    const cloud = (x, X, Y, r, c) => { for (const [k, dy] of [[1, 0.16], [0, 0]]) { x.fillStyle = c[k]; for (let i = -2; i <= 2; i++) { x.beginPath(); x.ellipse(X + i * r * 0.75, Y + dy * r - (i % 2 ? 0.18 : 0.32) * r, r * (0.72 - Math.abs(i) * 0.12), r * (0.5 - Math.abs(i) * 0.08), 0, 0, 7); x.fill(); } } };
    layer(30, 18, 0.1, 5, 0.5, (x, P) => wrap(x, P, () => { for (let i = 0; i < 9; i++) cloud(x, rnd(i, 61) * P, 1.5 + rnd(i, 62) * 7, 1 + rnd(i, 63) * 1.1, ['#fff0dc', '#f2a9a4']); }), 0.25);
    layer(28, 17, 0.26, 7, 0.75, (x, P, H) => wrap(x, P, () => { // 谷の 岩山と、石の 橋
      for (let i = 0; i < 4; i++) {
        const X = (i + 0.3 + rnd(i, 71) * 0.4) * (P / 4), w = 1.3 + rnd(i, 72) * 1, h = 9 + rnd(i, 73) * 4.6, side = (d) => Array.from({ length: 9 }, (_, k) => [X + d * w * (0.86 + 0.5 * (k / 8) ** 2 + (rnd(i * 9 + k, d + 5) - 0.5) * 0.22), H - h + (h * k) / 8]);
        const l = side(-1), r = side(1), path = () => { x.beginPath(); l.forEach(([a, b]) => x.lineTo(a, b)); r.reverse().forEach(([a, b]) => x.lineTo(a, b)); r.reverse(); x.closePath(); };
        x.fillStyle = grad(x, H - h, H, [[0, '#c4808f'], [0.5, '#ad6a88'], [1, '#e09a90']]); path(); x.fill(); x.save(); path(); x.clip();
        x.fillStyle = 'rgba(255,220,170,0.34)'; for (let k = 0; k < 8; k++) x.fillRect(X - w * 1.6, H - h + (h * k) / 8, w * (0.75 + rnd(i, k + 20) * 0.5), h / 8 + 0.02); x.strokeStyle = 'rgba(110,50,84,0.28)'; x.lineWidth = 0.1; for (let k = 1; k < 9; k++) { x.beginPath(); x.moveTo(X - w * 1.6, H - h + k * 1.4 + rnd(i, k) * 0.4); x.lineTo(X + w * 1.6, H - h + k * 1.4 + rnd(i, k + 9) * 0.4); x.stroke(); } x.restore();
        for (const [c, dy, q] of [['#a8744c', 0.12, 1], ['#dba65a', 0, 0.9]]) { x.fillStyle = c; for (let k = 0; k < 7; k++) { x.beginPath(); x.arc(X - w * 0.86 + (k * w * 1.72) / 6, H - h + dy - Math.sin((k / 6) * Math.PI) * 0.22, (0.36 + rnd(i, k + 30) * 0.12) * q, 0, 7); x.fill(); } }
      }
    }));
    layer(26, 9, 0.5, 8.5, 0.6, (x, P) => wrap(x, P, () => { for (let i = 0; i < 9; i++) cloud(x, rnd(i, 81) * P, 3.4 + rnd(i, 82) * 4, 1.7 + rnd(i, 83) * 1.3, ['rgba(255,238,220,0.9)', 'rgba(244,170,160,0.85)']); }), 0.6); // 橋の 下の 雲
  } else if (theme === 'cave') {
    const spike = (x, X, Y, w, h, c0, c1, d) => { x.fillStyle = c0; x.beginPath(); x.moveTo(X - w, Y); x.quadraticCurveTo(X - w * 0.3, Y - d * h * 0.4, X, Y - d * h); x.quadraticCurveTo(X + w * 0.3, Y - d * h * 0.4, X + w, Y); x.fill(); x.fillStyle = c1; x.beginPath(); x.moveTo(X - w * 0.7, Y); x.quadraticCurveTo(X - w * 0.25, Y - d * h * 0.4, X - w * 0.05, Y - d * h * 0.9); x.quadraticCurveTo(X - w * 0.05, Y - d * h * 0.3, X - w * 0.1, Y); x.fill(); };
    const COL = [['#8ff0ff', '#4fb0e8'], ['#ffa6f0', '#c863d8'], ['#a8ffc8', '#4fc890']];
    layer(28, 16, 0.12, 2, 0.5, (x, P, H) => {
      x.fillStyle = grad(x, 0, H, [[0, '#262060'], [0.6, '#3a3384'], [1, '#4c469c']]); x.fillRect(0, 0, P, H);
      wrap(x, P, () => { for (let i = 0; i < 10; i++) { const X = rnd(i, 91) * P, Y = 3 + rnd(i, 92) * 9, r = 1.6 + rnd(i, 93) * 2.2, g = x.createRadialGradient(X, Y, 0.1, X, Y, r); g.addColorStop(0, i % 2 ? 'rgba(120,220,255,0.3)' : 'rgba(255,140,240,0.24)'); g.addColorStop(1, 'rgba(90,120,255,0)'); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); } for (let i = 0; i < 12; i++) spike(x, (i + rnd(i, 94) * 0.7) * (P / 12), i % 2 ? H : 0, 0.8 + rnd(i, 95) * 0.8, 3 + rnd(i, 96) * 4.5, '#262058', '#322b6c', i % 2 ? 1 : -1); });
    });
    layer(24, 15, 0.38, 1.5, 0.75, (x, P, H) => wrap(x, P, () => {
      for (let i = 0; i < 8; i++) spike(x, (i + 0.2 + rnd(i, 101) * 0.6) * (P / 8), H, 0.8 + rnd(i, 102) * 0.7, 2.4 + rnd(i, 103) * 3.6, '#3d3578', '#544a98', 1);
      for (let i = 0; i < 9; i++) spike(x, (i + rnd(i, 104) * 0.7) * (P / 9), 0, 0.7 + rnd(i, 105) * 0.7, 4 + rnd(i, 106) * 3.4, '#383070', '#4c428c', -1);
      for (let i = 0; i < 7; i++) crystal(x, (i + rnd(i, 107) * 0.6) * (P / 7), H - 0.6 - rnd(i, 108) * 1.6, 0.7 + rnd(i, 109) * 0.6, COL[i % 3], i);
    }));
  } else if (theme === 'castle') {
    layer(20, 19, 0.36, 1.4, 0.85, (x, P, H) => { // 大きな 広間: 石の かべ・色ガラスの まど・はしら・ろうそくの シャンデリア
      x.fillStyle = grad(x, 0, H, [[0, '#4a2f34'], [0.5, '#7a5146'], [1, '#5c3d3a']]); x.fillRect(0, 0, P, H);
      x.strokeStyle = 'rgba(40,20,24,0.32)'; x.lineWidth = 0.05; for (let r = 0; r < 19; r++) for (let c = 0; c < 11; c++) { const X = c * 2 - (r % 2), w = 2; x.strokeRect(X, r, w, 1); if (rnd(r, c + 7) > 0.78) { x.fillStyle = 'rgba(255,220,170,0.09)'; for (const d of [-P, 0, P]) x.fillRect(X + d, r, w, 1); } }
      for (const X of [3.4, 13.4]) {
        const w = 1.35, y0 = 7.4, y1 = 14.2, C = ['#5fc3e8', '#f07a7a', '#ffd25e', '#8ad87a', '#b78af0'];
        const arch = (e) => { x.beginPath(); x.moveTo(X - w - e, y1 + e); x.lineTo(X - w - e, y0); x.arc(X, y0, w + e, Math.PI, 0); x.lineTo(X + w + e, y1 + e); x.closePath(); };
        x.fillStyle = '#2f1c22'; arch(0.32); x.fill(); x.fillStyle = '#c9a26a'; arch(0.22); x.fill(); x.fillStyle = '#23304e'; arch(0); x.fill(); x.save(); arch(0); x.clip();
        for (let i = 0; i < 40; i++) { x.fillStyle = C[Math.floor(rnd(i, X) * 5)]; x.globalAlpha = 0.85; const a = X - w + (i % 4) * (w / 2), b = 5.9 + Math.floor(i / 4) * 0.85; x.beginPath(); x.moveTo(a + 0.03, b + 0.03); x.lineTo(a + w / 2 - 0.03, b + 0.1); x.lineTo(a + w / 2 - 0.06, b + 0.82); x.lineTo(a + 0.06, b + 0.78); x.fill(); } x.globalAlpha = 1; x.restore();
        const g = x.createLinearGradient(X, y0, X + 3, H); g.addColorStop(0, 'rgba(255,240,190,0.34)'); g.addColorStop(1, 'rgba(255,240,190,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(X - w, y0); x.lineTo(X + w, y0 - 1); x.lineTo(X + w + 3.6, H); x.lineTo(X - w + 2, H); x.fill();
      }
      for (const X of [8.4, 18.4]) { // シャンデリア
        x.strokeStyle = '#2a1a1e'; x.lineWidth = 0.09; x.beginPath(); x.moveTo(X, 0); x.lineTo(X, 5.6); x.stroke(); const g = x.createRadialGradient(X, 6, 0.2, X, 6, 4); g.addColorStop(0, 'rgba(255,214,120,0.6)'); g.addColorStop(1, 'rgba(255,180,80,0)'); x.fillStyle = g; for (const d of [-P, 0]) x.fillRect(X - 4 + (d && X > 16 ? d : 0), 2, 8, 8); x.strokeStyle = '#c9963f'; x.lineWidth = 0.16; x.beginPath(); x.ellipse(X, 6, 1.4, 0.35, 0, 0, 7); x.stroke(); for (let i = -2; i <= 2; i++) { x.fillStyle = '#fff6dc'; x.fillRect(X + i * 0.62 - 0.07, 5.45, 0.14, 0.5); x.fillStyle = '#ffb53c'; x.beginPath(); x.ellipse(X + i * 0.62, 5.25, 0.11, 0.22, 0, 0, 7); x.fill(); }
      }
      for (const X of [0, 10]) { x.fillStyle = grad(x, 0, H, [[0, '#8d6a56'], [1, '#6a4a42']]); x.fillRect(X, 0, 1.5, H); x.fillStyle = 'rgba(255,230,190,0.25)'; x.fillRect(X + 0.2, 0, 0.3, H); x.fillStyle = '#a88468'; x.fillRect(X - 0.25, 4.2, 2, 0.55); x.fillRect(X - 0.25, H - 2, 2, 0.5); }
    });
  } else {
    layer(30, 12, 0.08, 1, 0.5, (x, P, H) => {
      x.fillStyle = '#ffe9b8'; x.globalAlpha = 0.9; x.beginPath(); x.arc(21, 3.1, 1.25, 0, 7); x.fill(); x.globalAlpha = 0.18; x.beginPath(); x.arc(21, 3.1, 2.4, 0, 7); x.fill(); x.globalAlpha = 1;
      for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,240,220,${0.3 + rnd(i, 1) * 0.6})`; x.beginPath(); x.arc(rnd(i, 2) * P, rnd(i, 3) * 6, 0.04 + rnd(i, 4) * 0.05, 0, 7); x.fill(); }
      x.fillStyle = grad(x, 5, H, [[0, '#4a3568'], [1, '#6a4470']]);
      x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 30; i++) x.lineTo(i, 9 - 1.6 * Math.abs(Math.sin(i * 0.63 + Math.sin(i * 0.2)))); x.lineTo(P, H); x.fill();
      for (const [X, w, h] of [[4, 1.5, 5.5], [5.8, 2.2, 4], [8, 1.3, 6.4], [9.6, 1.7, 4.4]]) { x.fillStyle = '#3b2a58'; x.fillRect(X, H - h, w, h); for (let j = 0; j < 3; j++) x.fillRect(X - 0.12 + j * (w * 0.4), H - h - 0.35, w * 0.28, 0.4); x.fillStyle = '#ffcf6b'; x.fillRect(X + w * 0.4, H - h + 1, 0.22, 0.45); }
    });
    layer(18, 13, 0.4, 1.2, 0.9, (x, P, H) => {
      // とりでの かべ・はしら・旗・たいまつ
      x.fillStyle = grad(x, 3, H, [[0, '#4b4468'], [1, '#343050']]); x.fillRect(0, 4.2, P, H);
      for (let i = 0; i < 9; i++) x.fillRect(i * 2, 3.3, 1.2, 1);
      x.strokeStyle = 'rgba(24,20,44,0.5)'; x.lineWidth = 0.05;
      for (let r = 0; r < 10; r++) for (let c = 0; c < 13; c++) { const X = c * (P / 12) - (r % 2) * (P / 24); x.strokeRect(X, 4.4 + r * 0.9, P / 12, 0.9); if (rnd(r, c) > 0.8) { x.fillStyle = 'rgba(150,140,190,0.13)'; x.fillRect(X, 4.4 + r * 0.9, P / 12, 0.9); } }
      for (const X of [2.2, 11.2]) {
        x.fillStyle = grad(x, 4, 12, [[0, '#c8424c'], [1, '#8c2440']]); x.beginPath(); x.moveTo(X, 5.3); x.lineTo(X + 2, 5.3); x.lineTo(X + 2, 9.4); x.lineTo(X + 1, 8.7); x.lineTo(X, 9.4); x.fill();
        x.strokeStyle = '#ffcf6b'; x.lineWidth = 0.09; x.beginPath(); x.moveTo(X + 0.18, 5.4); x.lineTo(X + 0.18, 9); x.moveTo(X + 1.82, 5.4); x.lineTo(X + 1.82, 9); x.stroke();
        x.fillStyle = '#ffcf6b'; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? 0.2 : 0.48; x.lineTo(X + 1 + Math.cos(a) * q, 7 + Math.sin(a) * q); } x.fill();
      }
      for (const X of [7.6, 16.6]) {
        const g = x.createRadialGradient(X, 6.6, 0.1, X, 6.6, 2.4); g.addColorStop(0, 'rgba(255,190,90,0.6)'); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(X - 2.4, 4.2, 4.8, 4.8);
        x.fillStyle = '#3a2a2a'; x.fillRect(X - 0.12, 6.9, 0.24, 1.1); x.fillStyle = '#ff9a3c'; x.beginPath(); x.ellipse(X, 6.6, 0.28, 0.5, 0, 0, 7); x.fill(); x.fillStyle = '#ffe79a'; x.beginPath(); x.ellipse(X, 6.72, 0.14, 0.28, 0, 0, 7); x.fill();
      }
      for (const X of [0, 9]) { x.fillStyle = '#5b5478'; x.fillRect(X, 3.6, 1.1, H); x.fillStyle = '#736b92'; x.fillRect(X + 0.12, 3.6, 0.3, H); x.fillStyle = '#6a6288'; x.fillRect(X - 0.2, 3.5, 1.5, 0.5); }
    });
  }
  return out;
}
function crystal(x, X, base, h, c, s) {
  for (const [d, k, a] of [[-0.42, 0.62, -0.32], [0.4, 0.7, 0.3], [0, 1, 0.04]]) { x.save(); x.translate(X + d * h, base); x.rotate(a + (rnd(s, 3) - 0.5) * 0.2); const H = h * 1.5 * k, w = h * 0.26; x.fillStyle = '#171230'; x.beginPath(); x.moveTo(-w - 0.05, 0.05); x.lineTo(-w - 0.05, -H * 0.7); x.lineTo(0, -H - 0.07); x.lineTo(w + 0.05, -H * 0.7); x.lineTo(w + 0.05, 0.05); x.fill(); x.fillStyle = c[1]; x.beginPath(); x.moveTo(-w, 0); x.lineTo(-w, -H * 0.7); x.lineTo(0, -H); x.lineTo(w, -H * 0.7); x.lineTo(w, 0); x.fill(); x.fillStyle = c[0]; x.beginPath(); x.moveTo(-w, 0); x.lineTo(-w, -H * 0.7); x.lineTo(0, -H); x.lineTo(w * 0.15, -H * 0.62); x.lineTo(w * 0.1, 0); x.fill(); x.fillStyle = 'rgba(255,255,255,0.75)'; x.fillRect(-w * 0.6, -H * 0.62, w * 0.25, H * 0.36); x.restore(); }
}
function tree(x, X, base, h, w, wood, leaf, s, big = false) {
  x.fillStyle = wood[1]; x.beginPath(); x.moveTo(X - w * 1.5, base); x.quadraticCurveTo(X - w * 0.6, base - h * 0.2, X - w * 0.55, base - h * 0.7); x.lineTo(X + w * 0.55, base - h * 0.7); x.quadraticCurveTo(X + w * 0.6, base - h * 0.2, X + w * 1.5, base); x.fill();
  x.fillStyle = wood[0]; x.beginPath(); x.moveTo(X - w * 1.2, base); x.quadraticCurveTo(X - w * 0.5, base - h * 0.2, X - w * 0.45, base - h * 0.7); x.lineTo(X + w * 0.1, base - h * 0.7); x.quadraticCurveTo(X + w * 0.05, base - h * 0.2, X + w * 0.2, base); x.fill();
  // 葉: 小さな 丸を たくさん（かげ → 色 → 光）
  const R = h * (big ? 0.25 : 0.27), cy = base - h * 0.78, N = big ? 17 : 12, dots = [];
  for (let i = 0; i < N; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.4) / N); dots.push([X + Math.cos(a) * q * R * 1.35, cy + Math.sin(a) * q * R * 0.85, R * (0.42 + rnd(s, i) * 0.14)]); }
  dots.sort((a, b) => a[1] - b[1]);
  x.fillStyle = leaf[1]; x.beginPath(); x.ellipse(X, cy + R * 0.1, R * 1.3, R * 0.85, 0, 0, 7); x.fill();
  for (const [px, py, r] of dots) { x.fillStyle = leaf[1]; x.beginPath(); x.arc(px, py + r * 0.24, r, 0, 7); x.fill(); x.fillStyle = leaf[0]; x.beginPath(); x.arc(px, py, r * 0.93, 0, 7); x.fill(); if (py < cy + R * 0.35) { x.fillStyle = leaf[2]; x.globalAlpha = 0.6; x.beginPath(); x.arc(px - r * 0.16, py - r * 0.22, r * 0.62, 0, 7); x.fill(); x.globalAlpha = 1; } }
  x.globalAlpha = 0.55; x.fillStyle = leaf[1]; for (let i = 0; i < N; i++) { const a = rnd(s, i + 50) * 6.3, q = rnd(s, i + 70); x.beginPath(); x.ellipse(X + Math.cos(a) * q * R * 1.3, cy + Math.sin(a) * q * R * 0.8, R * 0.09, R * 0.045, a, 0, 7); x.fill(); }
  x.globalAlpha = 1;
}
function bush(x, X, base, r, c, s) {
  for (const [k, dy, q] of [[1, 0.1, 1], [0, 0, 0.94], [2, -0.22, 0.45]]) { x.fillStyle = c[k]; for (let i = -1; i <= 1; i++) { x.beginPath(); x.arc(X + i * r * 0.75 * (k === 2 ? 0.7 : 1), base - r * (i ? 0.3 : 0.55) + dy * r, r * (0.62 + rnd(s, i + 5) * 0.15) * q, 0, 7); x.fill(); } }
}

// 空と 穴の おくの 色は、画面と 同じ 大きさの 絵に して おく（毎コマ ぬると 重い）
export function paintSky(theme, w, h, top) { const cv = mk(w, h), x = cv.getContext('2d', { alpha: false }), g = x.createLinearGradient(0, 0, 0, top); THEMES[theme].sky.forEach(([p, c]) => g.addColorStop(p, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); return cv; }
export function paintPit(theme, w, h) { const cv = mk(w, h), x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 0, h); THEMES[theme].pit.forEach((c, i) => g.addColorStop([0, 0.3, 1][i], c)); x.fillStyle = g; x.fillRect(0, 0, w, h); return cv; }
// ───── 地面（16マスずつ）─────
export const CW = 16;
export function paintChunk(L, themeOf, cx, k) {
  const cv = mk(CW * k + 1, SIDE_H * k + 1), x = cv.getContext('2d'), x0 = cx * CW; // 1画素 多め（つぎ目が あかない ように）
  x.scale(k, k); x.translate(-x0, 0); x.lineJoin = x.lineCap = 'round';
  const at = (a, b) => cellAt(L, a, b), solid = (a, b) => at(a, Math.max(0, b)) === 1, xs = [];
  for (let X = x0 - 1; X <= x0 + CW; X++) xs.push([X, THEMES[themeOf(X)], themeBase(themeOf(X))]);
  let any = false; // 道の はしの 先（X < 0・X ≧ L.w）は かべ（よこ持ちの ボタンの 下に 見える）
  for (const [X, , b] of xs) if (b === 'bridge') for (let y = 0; y < SIDE_H; y++) if (at(X, y) === 2 || (at(X, y) && at(X - 1, y) === 2)) rail(x, THEMES[themeOf(X)], X, y, at);
  for (const [X, , b] of xs) if (b === 'dragon') for (let y = 2; y < SIDE_H; y++) finDraw(x, X, y, solid);
  for (const [X, T, b] of xs) for (let y = 0; y < SIDE_H; y++) {
    if (!at(X, y)) continue;
    any = true;
    if (at(X, y) === 1) (b === 'fort' || b === 'castle' ? brick : b === 'dragon' ? scaleCell : soil)(x, T, X, y, solid);
  }
  for (const [X, T, b] of xs) for (let y = 0; y < SIDE_H; y++) {
    const c = at(X, y);
    if (c === 1 && y > 0 && !solid(X, y - 1)) (b === 'fort' || b === 'castle' ? carpet : b === 'dragon' ? scaleTop : grass)(x, T, X, y, solid);
    if (c === 1 && b === 'cave' && y < SIDE_H - 1 && !solid(X, y + 1)) drip(x, T, X, y);
    if (b === 'dragon') { if (c === 2) boneBoard(x, X, y, at(X - 1, y) === 2, at(X + 1, y) === 2); else if (c === 1) bandDraw(x, X, y, solid); continue; }
    if (c === 2) (b === 'forest' ? log : b === 'bridge' ? plank : b === 'cave' ? slab : shelf)(x, T, X, y, at(X - 1, y) === 2, at(X + 1, y) === 2);
  }
  for (const [X, T, b] of xs) if (b !== 'fort' && !T.bare) for (let y = 1; y < SIDE_H; y++) if (solid(X, y) && !at(X, y - 1)) { (b === 'castle' ? hallDecor : b === 'cave' ? caveDecor : decor)(x, X, y, solid, b === 'bridge'); break; }
  return any ? cv : null;
}
// 地面の もっと 下（たて持ちの スマホで ボタンの うしろに 見える 所）。16マスで くり返す
export function paintDeep(theme, k) {
  const T = THEMES[theme], H = 9, cv = mk(CW * k + 1, H * k + 1), x = cv.getContext('2d'); x.scale(k, k);
  x.fillStyle = grad(x, 0, H, [...(['fort', 'castle'].includes(themeBase(theme)) ? [[0, T.soil[2]]] : [[0, T.soil[1]], [0.09, T.soil[1]], [0.16, T.soil[2]]]), [0.45, T.deep], [1, '#1b1220']]); x.fillRect(0, 0, CW + 1, H + 1);
  for (let i = 0; i < 46; i++) { const X = rnd(i, 201) * CW, Y = 0.3 + rnd(i, 202) * 7, r = 0.1 + rnd(i, 203) * 0.3; for (const d of [-CW, 0, CW]) { x.globalAlpha = 0.28 * (1 - Y / 8); x.fillStyle = '#120b14'; x.beginPath(); x.ellipse(X + d, Y + 0.07, r * 1.3, r, 0, 0, 7); x.fill(); x.fillStyle = T.stone; x.beginPath(); x.ellipse(X + d, Y, r * 1.25, r * 0.9, 0, 0, 7); x.fill(); } }
  return cv;
}
function soil(x, T, X, y, solid) {
  let d = 0; while (d < 5 && solid(X, y - 1 - d)) d++;
  x.fillStyle = T.soil[d < 1 ? 0 : 1];
  x.fillRect(X - 0.01, y - 0.01, 1.02, 1.02);
  if (d === 1) { x.fillStyle = T.soil[0]; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(X + 0.17 + i * 0.33, y, 0.16 + rnd(X * 3 + i, y) * 0.12, 0, 7); x.fill(); } }
  if (rnd(X, y + 50) > 0.55) { const px = X + 0.25 + rnd(X, y + 60) * 0.5, py = y + 0.35 + rnd(X, y + 70) * 0.4, r = 0.09 + rnd(X, y + 80) * 0.1; x.fillStyle = T.line; x.globalAlpha = 0.35; x.beginPath(); x.ellipse(px, py + 0.03, r * 1.35, r, 0, 0, 7); x.fill(); x.globalAlpha = 0.9; x.fillStyle = T.stone; x.beginPath(); x.ellipse(px, py, r * 1.25, r * 0.9, 0, 0, 7); x.fill(); x.globalAlpha = 1; }
  side(x, T, X, y, solid);
}
function side(x, T, X, y, solid) {
  x.strokeStyle = T.line; x.lineWidth = 0.075;
  for (const [n, X1] of [[solid(X - 1, y), X], [solid(X + 1, y), X + 1]]) if (!n) { x.beginPath(); x.moveTo(X1, y); x.lineTo(X1, y + 1); x.stroke(); x.fillStyle = 'rgba(30,16,12,0.22)'; x.fillRect(X1 === X ? X : X + 0.82, y, 0.18, 1); }
}
function grass(x, T, X, y, solid) {
  const l = solid(X - 1, y) && !solid(X - 1, y - 1), r = solid(X + 1, y) && !solid(X + 1, y - 1), a = X - (l ? 0.05 : 0.1), b = X + 1 + (r ? 0.05 : 0.1);
  const blob = (dy, c, h) => { x.fillStyle = c; x.beginPath(); x.moveTo(a, y - 0.1); for (let i = 0; i <= 3; i++) { const p = a + ((b - a) * i) / 3; if (i) x.quadraticCurveTo(p - (b - a) / 6, y + h + dy + (rnd(X * 5 + i, y) - 0.5) * 0.16, p, y + h * 0.55 + dy); else x.lineTo(p, y + h * 0.55 + dy); } x.lineTo(b, y - 0.1); x.fill(); };
  blob(0.07, T.line, 0.44); blob(0, T.cap[2], 0.42); blob(-0.09, T.cap[1], 0.38); 
  x.fillStyle = T.cap[0]; x.fillRect(a, y - 0.12, b - a, 0.17);
  x.fillStyle = T.capLight; x.fillRect(a, y - 0.12, b - a, 0.06);
  x.strokeStyle = T.line; x.lineWidth = 0.06; x.beginPath(); x.moveTo(a, y - 0.14); x.lineTo(b, y - 0.14); x.stroke();
  // 草の 先
  for (let i = 0; i < 3; i++) { const p = X + 0.15 + i * 0.33 + rnd(X, i) * 0.1, h = 0.12 + rnd(X, i + 9) * 0.16; x.fillStyle = i % 2 ? T.cap[0] : T.cap[1]; x.beginPath(); x.moveTo(p - 0.07, y - 0.1); x.lineTo(p + (rnd(X, i + 3) - 0.5) * 0.14, y - 0.1 - h); x.lineTo(p + 0.07, y - 0.1); x.fill(); }
}
function log(x, T, X, y, l, r) {
  const a = X + (l ? 0 : 0.06), b = X + 1 - (r ? 0 : 0.06);
  x.fillStyle = T.line; x.beginPath(); x.roundRect?.(a - (l ? 0 : 0.05), y - 0.06, b - a + (l ? 0 : 0.05) + (r ? 0 : 0.05), 0.52, [l ? 0 : 0.2, r ? 0 : 0.2, r ? 0 : 0.2, l ? 0 : 0.2]); x.fill();
  x.fillStyle = '#a06a3e'; x.fillRect(a, y, b - a, 0.4); x.fillStyle = '#c98f56'; x.fillRect(a, y, b - a, 0.13); x.fillStyle = '#7a4c2e'; x.fillRect(a, y + 0.29, b - a, 0.11);
  x.strokeStyle = 'rgba(60,34,20,0.5)'; x.lineWidth = 0.035; x.beginPath(); x.moveTo(a, y + 0.2); x.quadraticCurveTo(X + 0.5, y + 0.16 + rnd(X, y) * 0.08, b, y + 0.2); x.stroke();
  x.fillStyle = T.cap[1]; for (let i = 0; i < 2; i++) { x.beginPath(); x.ellipse(X + 0.25 + i * 0.5, y + 0.01, 0.24, 0.1 + rnd(X, i) * 0.08, 0, 0, 7); x.fill(); } x.fillStyle = T.cap[0]; x.fillRect(a, y - 0.07, b - a, 0.08);
}
function brick(x, T, X, y, solid) {
  let d = 0; while (d < 4 && solid(X, y - 1 - d)) d++;
  x.fillStyle = T.soil[Math.min(2, d)]; x.fillRect(X - 0.01, y - 0.01, 1.02, 1.02);
  x.strokeStyle = 'rgba(28,24,48,0.55)'; x.lineWidth = 0.05; const o = y % 2 ? 0.5 : 0;
  x.beginPath(); x.moveTo(X, y + 0.5); x.lineTo(X + 1, y + 0.5); x.moveTo(X, y + 1); x.lineTo(X + 1, y + 1); x.moveTo(X + o, y); x.lineTo(X + o, y + 0.5); x.moveTo(X + 0.5 - o + 0.25, y + 0.5); x.lineTo(X + 0.5 - o + 0.25, y + 1); x.stroke();
  x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(X + o + 0.05, y + 0.05, 0.42, 0.1);
  side(x, T, X, y, solid);
}
function carpet(x, T, X, y) {
  x.fillStyle = T.line; x.fillRect(X, y - 0.13, 1, 0.44); x.fillStyle = T.cap[1]; x.fillRect(X, y - 0.08, 1, 0.32); x.fillStyle = T.cap[0]; x.fillRect(X, y - 0.08, 1, 0.12); x.fillStyle = '#ffd071'; x.fillRect(X, y + 0.15, 1, 0.07);
}
function shelf(x, T, X, y, l, r) {
  const a = X + (l ? 0 : 0.05), b = X + 1 - (r ? 0 : 0.05);
  x.fillStyle = T.line; x.fillRect(a - 0.05, y - 0.06, b - a + 0.1, 0.48); x.fillStyle = '#8f7b9c'; x.fillRect(a, y, b - a, 0.35); x.fillStyle = '#c2aecb'; x.fillRect(a, y, b - a, 0.11); x.fillStyle = '#ffd071'; x.fillRect(X + 0.42, y + 0.15, 0.16, 0.12);
  if (!l || !r) { const p = l ? b - 0.3 : a + 0.12; x.strokeStyle = '#211e35'; x.lineWidth = 0.1; x.beginPath(); x.moveTo(p + 0.1, y); x.lineTo(p + 0.1, y - 9); x.stroke(); x.strokeStyle = '#8a86a6'; x.lineWidth = 0.05; x.setLineDash([0.18, 0.12]); x.beginPath(); x.moveTo(p + 0.1, y); x.lineTo(p + 0.1, y - 9); x.stroke(); x.setLineDash([]); }
}
// つり橋の 板と なわの てすり
function plank(x, T, X, y, l, r) {
  for (let i = 0; i < 2; i++) { const a = X + i * 0.5, dy = (rnd(X * 2 + i, 5) - 0.5) * 0.05; x.fillStyle = T.line; x.fillRect(a - 0.02, y - 0.07 + dy, 0.54, 0.42); x.fillStyle = T.wood[0]; x.fillRect(a + 0.03, y - 0.01 + dy, 0.43, 0.3); x.fillStyle = T.wood[1]; x.fillRect(a + 0.03, y - 0.01 + dy, 0.43, 0.11); x.fillStyle = T.line; x.fillRect(a + 0.21, y + 0.13 + dy, 0.07, 0.07); }
  x.strokeStyle = T.rope; x.lineWidth = 0.1; x.beginPath(); x.moveTo(X, y + 0.42); x.lineTo(X + 1, y + 0.42); x.stroke();
}
function rail(x, T, X, y, at) {
  const p = ((X % 4) + 4) % 4, sag = (q) => y - 1.12 + 0.3 * Math.sin((q / 4) * Math.PI);
  if (at(X, y) === 2) for (const [w, c, d] of [[0.14, T.line, 0], [0.07, '#e0b070', 0]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(X, sag(p) + d); x.lineTo(X + 0.5, sag(p + 0.5) + d); x.lineTo(X + 1, sag(p + 1) + d); x.stroke(); }
  if (p) return;
  x.fillStyle = T.line; x.fillRect(X - 0.15, y - 1.35, 0.3, 1.35); x.fillStyle = T.wood[0]; x.fillRect(X - 0.08, y - 1.28, 0.16, 1.3); x.fillStyle = T.wood[1]; x.fillRect(X - 0.08, y - 1.28, 0.06, 1.3);
  if (X % 8 === 0) { x.fillStyle = T.line; x.fillRect(X - 0.2, y - 1.85, 0.4, 0.52); x.fillStyle = T.lamp; x.fillRect(X - 0.13, y - 1.78, 0.26, 0.38); x.fillStyle = '#fff6cc'; x.fillRect(X - 0.06, y - 1.7, 0.12, 0.24); } // 灯り
}
// 洞窟の 板・天じょうの とげ・水晶
function slab(x, T, X, y, l, r) { const a = X + (l ? 0 : 0.04), b = X + 1 - (r ? 0 : 0.04); x.fillStyle = T.line; x.beginPath(); x.moveTo(a - 0.03, y - 0.07); x.lineTo(b + 0.03, y - 0.07); x.lineTo(b + (r ? 0.03 : -0.25), y + 0.55); x.lineTo(a - (l ? 0.03 : -0.25), y + 0.55); x.fill(); x.fillStyle = T.wood[0]; x.beginPath(); x.moveTo(a, y); x.lineTo(b, y); x.lineTo(b - (r ? 0 : 0.26), y + 0.46); x.lineTo(a + (l ? 0 : 0.26), y + 0.46); x.fill(); x.fillStyle = T.cap[0]; x.fillRect(a, y - 0.03, b - a, 0.12); x.fillStyle = T.wood[1]; x.fillRect(a, y + 0.09, b - a, 0.07); }
function drip(x, T, X, y) { for (let i = 0; i < 2; i++) { const p = X + 0.25 + i * 0.5, h = 0.25 + rnd(X * 2 + i, 33) * 0.75; for (const [e, c] of [[0.05, T.line], [0, T.soil[1]]]) { x.fillStyle = c; x.beginPath(); x.moveTo(p - 0.28 - e, y + 0.98); x.quadraticCurveTo(p - 0.08, y + 1.1, p, y + 1 + h + e); x.quadraticCurveTo(p + 0.08, y + 1.1, p + 0.28 + e, y + 0.98); x.fill(); } } }
const CRY = [['#8ff0ff', '#4fb0e8'], ['#ffa6f0', '#c863d8'], ['#a8ffc8', '#4fc890']];
const flat = (X, y, solid) => solid(X - 1, y) && solid(X + 1, y) && !solid(X - 1, y - 1) && !solid(X + 1, y - 1);
export const cryAt = (X) => (rnd(X, 777) < 0.17 ? CRY[Math.floor(rnd(X, 778) * 3)] : null);
function caveDecor(x, X, y0, solid) { // y0 は 天じょうの 事も ある: 床を さがす
  let y = 0; while (y < SIDE_H && solid(X, y)) y++; while (y < SIDE_H && !solid(X, y)) y++;
  if (y >= SIDE_H || !flat(X, y, solid)) return;
  const c = cryAt(X), q = rnd(X, 779); if (c) crystal(x, X + 0.5, y - 0.06, 0.42 + rnd(X, 780) * 0.3, c, X); else if (q < 0.3) for (let i = 0; i < 3; i++) { const p = X + 0.2 + i * 0.3, h = 0.2 + rnd(X, i + 40) * 0.25; x.strokeStyle = '#d8d0ff'; x.lineWidth = 0.06; x.beginPath(); x.moveTo(p, y - 0.1); x.lineTo(p, y - 0.1 - h); x.stroke(); x.fillStyle = '#7de8ff'; x.beginPath(); x.ellipse(p, y - 0.1 - h, 0.14, 0.1, 0, Math.PI, 0); x.fill(); }
}
function hallDecor(x, X, y, solid) { // とりでの 中: よろいの かざり台・つぼ・たる
  if (!flat(X, y, solid)) return; const q = rnd(X, 777), up = y - 0.12;
  if (q < 0.09) { x.fillStyle = '#2a1a1e'; x.fillRect(X + 0.1, up - 0.95, 0.8, 0.97); x.fillStyle = '#9a6238'; x.fillRect(X + 0.16, up - 0.9, 0.68, 0.88); x.fillStyle = '#c98a50'; x.fillRect(X + 0.24, up - 0.9, 0.16, 0.88); x.fillStyle = '#5a5570'; x.fillRect(X + 0.13, up - 0.74, 0.74, 0.1); x.fillRect(X + 0.13, up - 0.28, 0.74, 0.1); } else if (q < 0.17) { x.fillStyle = '#2a1a1e'; x.beginPath(); x.ellipse(X + 0.5, up - 0.42, 0.42, 0.44, 0, 0, 7); x.fill(); x.fillRect(X + 0.26, up - 1.02, 0.48, 0.3); x.fillStyle = '#4f86a8'; x.beginPath(); x.ellipse(X + 0.5, up - 0.42, 0.35, 0.37, 0, 0, 7); x.fill(); x.fillRect(X + 0.33, up - 0.95, 0.34, 0.25); x.fillStyle = '#ffcf5a'; x.fillRect(X + 0.17, up - 0.5, 0.66, 0.1); x.fillStyle = 'rgba(255,255,255,0.5)'; x.beginPath(); x.ellipse(X + 0.36, up - 0.56, 0.07, 0.12, 0.3, 0, 7); x.fill(); }
}
// 暗い 場面の 光る 物（1回 しらべて おく）: [x, y, 広さ, 色]
function glows(L) {
  if (L.glow) return L.glow;
  const l = L.glow = [];
  for (const Z of L.stages) {
    const T = THEMES[Z.theme], b = themeBase(Z.theme); if (!T.dark) continue;
    for (let X = Z.x0; X < Z.x1; X++) {
      if (b === 'bridge') { if (X % 8 === 0) for (let y = 0; y < SIDE_H; y++) if (cellAt(L, X, y) === 2 || (cellAt(L, X, y) && cellAt(L, X - 1, y) === 2)) l.push([X, y - 1.6, 3.2, '#ffcf6b']); continue; }
      const so = (a, y) => cellAt(L, a, Math.max(0, y)) === 1; let y = 0; while (y < SIDE_H && so(X, y)) y++; while (y < SIDE_H && !so(X, y)) y++; if (y >= SIDE_H || !flat(X, y, so)) continue;
      const q = rnd(X, 777); if (b === 'cave' && cryAt(X)) l.push([X + 0.5, y - 0.5, 2.5, cryAt(X)[0]]); else if (b === 'forest' && q >= 0.26 && q < 0.33) l.push([X + 0.5, y - 0.4, 2.2, '#7fd8ff']);
    }
  }
  return l;
}
const soft = (c) => { const v = mk(64, 64), x = v.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, c); g.addColorStop(0.45, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.globalAlpha = 1; x.fillRect(0, 0, 64, 64); return v; };
// 小さな 紙に 暗さを ぬって、明るい 所を 丸く ぬいて はる
export function darkness(d, x, T, cx, cy, vw, vh, lights, L, now) {
  const z = 7, w = Math.ceil(vw * z), h = Math.ceil(vh * z);
  if (!d || d.cv.width !== w || d.cv.height !== h) d = { cv: mk(w, h), hole: soft('rgba(0,0,0,0.75)'), glow: new Map() };
  const q = d.cv.getContext('2d'), G = glows(L).filter((g) => g[0] > cx - 4 && g[0] < cx + vw + 4);
  q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); q.globalAlpha = T.dark; q.fillStyle = T.night; q.fillRect(0, 0, w, h); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-out';
  for (const [X, Y, r] of [...lights, ...G]) q.drawImage(d.hole, (X - cx - r) * z, (Y - cy - r) * z, r * 2 * z, r * 2 * z);
  x.drawImage(d.cv, cx, cy, w / z, h / z);
  x.globalCompositeOperation = 'lighter';
  for (const [X, Y, r, c] of G) { let s = d.glow.get(c); if (!s) { s = mk(64, 64); const k = s.getContext('2d'), g = k.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = g; k.fillRect(0, 0, 64, 64); d.glow.set(c, s); } x.globalAlpha = 0.3 + 0.08 * Math.sin(now / 500 + X); x.drawImage(s, X - r * 0.8, Y - r * 0.8, r * 1.6, r * 1.6); }
  if (T.flies) for (let i = 0; i < 14; i++) { const X = cx + ((i * 3.7 + Math.sin(now / 1900 + i * 2) * 1.6 - cx * 0.3) % (vw + 2) + vw + 2) % (vw + 2) - 1, Y = 4 + (i * 2.3) % 6.4 + Math.sin(now / 1300 + i) * 0.7; x.globalAlpha = 0.5 + 0.5 * Math.sin(now / 420 + i * 1.9); if (x.globalAlpha <= 0) continue; x.fillStyle = '#e9ff8a'; x.beginPath(); x.arc(X, Y, 0.09, 0, 7); x.fill(); x.globalAlpha *= 0.3; x.beginPath(); x.arc(X, Y, 0.28, 0, 7); x.fill(); }
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  return d;
}
function decor(x, X, y, solid, dry = false) {
  const q = rnd(X, 777), up = y - 0.1;
  if (!solid(X - 1, y) || !solid(X + 1, y) || solid(X - 1, y - 1) || solid(X + 1, y - 1)) return;
  if (q < 0.1) bush(x, X + 0.5, up + 0.12, 0.62, dry ? ['#d8a04a', '#9a5f3a', '#ffd98a'] : ['#4fae55', '#2f8246', '#93de6c'], X);
  else if (q < 0.26) { for (let i = 0; i < 2; i++) { const p = X + 0.3 + i * 0.4, h = 0.34 + rnd(X, i + 40) * 0.18; x.strokeStyle = '#3b9144'; x.lineWidth = 0.05; x.beginPath(); x.moveTo(p, up); x.lineTo(p, up - h); x.stroke(); x.fillStyle = ['#ffffff', '#ffd9ec', '#ffe98a', '#cfe2ff'][(X + i) & 3]; for (let k = 0; k < 5; k++) { const a = k * 1.257; x.beginPath(); x.arc(p + Math.cos(a) * 0.08, up - h + Math.sin(a) * 0.08, 0.065, 0, 7); x.fill(); } x.fillStyle = '#f2a72c'; x.beginPath(); x.arc(p, up - h, 0.05, 0, 7); x.fill(); } }
  else if (q < 0.33) { x.fillStyle = '#2f2018'; x.beginPath(); x.ellipse(X + 0.5, up - 0.3, 0.33, 0.24, 0, 0, 7); x.fill(); x.fillStyle = '#f6e6cb'; x.fillRect(X + 0.41, up - 0.26, 0.18, 0.28); x.fillStyle = '#7fb6e8'; x.beginPath(); x.ellipse(X + 0.5, up - 0.32, 0.29, 0.2, 0, Math.PI, 0); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X + 0.42, up - 0.42, 0.05, 0, 7); x.arc(X + 0.6, up - 0.38, 0.04, 0, 7); x.fill(); }
  else if (q < 0.6) { for (let i = 0; i < 5; i++) { const p = X + 0.15 + i * 0.17; x.fillStyle = i % 2 ? '#58b944' : '#8be05a'; x.beginPath(); x.moveTo(p - 0.06, up); x.quadraticCurveTo(p, up - 0.3, p + (rnd(X, i + 20) - 0.5) * 0.35, up - 0.3 - rnd(X, i + 25) * 0.22); x.lineTo(p + 0.06, up); x.fill(); } }
}
