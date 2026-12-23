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
  ax_o12_guard: (a, T) => { arp(T, [523, 659, 784, 1047], 0.12, { type: 'sine', vol: 0.06, dur: 0.5 }); arp(T, [2093, 2349, 2637, 3136, 3520], 0.06, { type: 'sine', vol: 0.03, delay: 0.45 }); don(a, T, 0.92, 0.6); T(196, 0.8, { vol: 0.12, type: 'triangle', delay: 0.92 }); },
  ax_o12_triple: (a, T) => { for (let i = 0; i < 3; i++) a.noise(0.1, { vol: 0.35, delay: 0.08 + i * 0.15, type: 'highpass', from: 1500, to: 5000 }); T(1760, 0.2, { vol: 0.05, type: 'sine', delay: 0.6 }); a.noise(0.15, { vol: 0.4, delay: 0.98, type: 'highpass', from: 6000, to: 1500 }); don(a, T, 1.2, 0.6); kira(T, 1.25); },
  ax_o12_souri: (a, T) => { T(98, 0.8, { vol: 0.16, type: 'triangle' }); arp(T, [392, 440, 523, 587, 659, 784, 880, 1047], 0.07, { type: 'triangle', vol: 0.05, delay: 0.28 }); gou(a, 0.4, 0.6, 0.25, 500, 3000); don(a, T, 0.98, 0.6); },
  ax_o12_game: (a, T) => { [0.68, 0.88, 1.08, 1.28].forEach((d, i) => { T(440 * 1.26 ** i, 0.12, { vol: 0.07, type: 'square', slide: 880 * 1.26 ** i, delay: d - 0.2 }); a.noise(0.14, { vol: 0.35, delay: d, from: 2400, to: 200 }); }); arp(T, [784, 988, 1175, 1568, 1175, 1568, 2093], 0.075, { type: 'square', vol: 0.05, delay: 1.4 }); },
};
