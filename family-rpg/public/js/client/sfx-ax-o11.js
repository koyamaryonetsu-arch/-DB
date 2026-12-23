// 第137回 F（o11）: 幻・伝説の いちばん 強い 技の 音（sfx-ax.js が まぜる）。なまえは 'ax_o11_' で はじめる。1つ 0.8びょう まで
// 書きかたは sfx-ax.js と おなじ。はなつ 時に 1回 なる。大きな 当たりの 音は え の ほうが hit の 時に c.fx.at で 'ax_o11_don' などを ならせない ので、ここの 中の delay で 合わせる
const don = (a, T, d = 0, v = 0.45) => { a.noise(0.3, { vol: v, delay: d, from: 1600, to: 50 }); T(85, 0.28, { vol: 0.2, type: 'triangle', slide: 40, delay: d }); };
const taiko = (T, d = 0, v = 0.22) => { T(120, 0.2, { vol: v, type: 'sine', slide: 55, delay: d }); T(240, 0.06, { vol: v * 0.4, type: 'triangle', slide: 110, delay: d }); };
const kira = (T, d = 0, v = 0.05) => [1568, 2093, 2637, 3136].forEach((f, i) => T(f, 0.18, { vol: v, type: 'sine', delay: d + i * 0.05 }));
const arp = (T, fs, gap, o = {}) => fs.forEach((f, i) => T(f, o.dur || 0.12, { vol: o.vol || 0.06, type: o.type || 'square', delay: (o.delay || 0) + i * gap }));
const zan = (a, d = 0, v = 0.3) => { a.noise(0.08, { vol: v, type: 'highpass', from: 2500, to: 7000, delay: d }); a.noise(0.12, { vol: v * 0.6, from: 3000, to: 300, delay: d + 0.04 }); };

export const SFX_AX_O11 = {
  ax_o11_hyakki: (a, T) => { taiko(T, 0); taiko(T, 0.16); taiko(T, 0.32); arp(T, [587, 622, 784, 622, 587, 466], 0.09, { vol: 0.05, type: 'square', delay: 0.06 }); a.noise(0.35, { vol: 0.35, type: 'bandpass', from: 300, to: 2200, q: 0.8, delay: 0.44 }); },
  ax_o11_kaigi: (a, T) => { arp(T, [523, 659, 784, 1047, 784, 1047], 0.08, { vol: 0.06, type: 'square' }); a.noise(0.5, { vol: 0.16, type: 'bandpass', from: 700, to: 1100, q: 1.2, delay: 0.25 }); arp(T, [1319, 1568], 0.07, { vol: 0.05, delay: 0.55, type: 'triangle' }); },
  ax_o11_nanatsudama: (a, T) => { arp(T, [784, 880, 988, 1175, 1319, 1568, 1760], 0.055, { vol: 0.055, type: 'sine', dur: 0.2 }); zan(a, 0.5); zan(a, 0.66); },
};
