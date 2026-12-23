// 第137回 G（o12）: 伝説の職業の 大技の 音（sfx-ax.js が まぜる）。なまえは ax_o12_〜
const don = (a, T, d = 0, v = 0.5) => { a.noise(0.5, { vol: v, delay: d, from: 1800, to: 45 }); T(80, 0.4, { vol: 0.24, type: 'triangle', slide: 35, delay: d }); };
const gou = (a, dur = 0.7, d = 0, v = 0.3, f = 300, t = 1600) => a.noise(dur, { vol: v, delay: d, type: 'bandpass', from: f, to: t, q: 0.8 });
const arp = (T, fs, gap, o = {}) => fs.forEach((f, i) => T(f, o.dur || 0.14, { vol: o.vol || 0.055, type: o.type || 'triangle', delay: (o.delay || 0) + i * gap }));
const kira = (T, d = 0, v = 0.045) => arp(T, [1568, 2093, 2637, 3136], 0.05, { type: 'sine', vol: v, delay: d, dur: 0.2 });
void gou; void kira;

export const SFX_AX_O12 = {
  ax_o12_nobu: (a, T) => { arp(T, [523, 659, 784, 659, 784, 1047, 784, 1047, 1319], 0.09, { type: 'pulse', vol: 0.05 }); don(a, T, 0.95); kira(T, 1.05); },
  ax_o12_saiki: (a, T) => { T(60, 0.9, { vol: 0.2, type: 'sine', slide: 160 }); T(420, 0.7, { vol: 0.05, type: 'sine', slide: 1400, delay: 0.1 }); a.noise(0.25, { vol: 0.3, delay: 0.68, type: 'highpass', from: 6000, to: 1200 }); don(a, T, 0.93, 0.6); },
  ax_o12_bakuryu: (a, T) => { T(2400, 0.4, { vol: 0.05, type: 'sine' }); gou(a, 1.2, 0.1, 0.4, 200, 1200); T(90, 0.8, { vol: 0.14, type: 'saw', slide: 180, delay: 0.2 }); },
  ax_o12_bakuryu_ret: (a, T) => { gou(a, 0.8, 0, 0.5, 300, 2600); T(110, 0.7, { vol: 0.14, type: 'saw', slide: 440 }); don(a, T, 0.8, 0.65); },
};
