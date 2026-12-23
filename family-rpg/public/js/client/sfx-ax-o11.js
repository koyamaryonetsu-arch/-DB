// 第137回 F（o11）: 幻・伝説の いちばん 強い 技の 音（sfx-ax.js が まぜる）。なまえは 'ax_o11_' で はじめる。1つ 0.8びょう まで
// 書きかたは sfx-ax.js と おなじ。はなつ 時に 1回 なる。大きな 当たりの 音は え の ほうが hit の 時に c.fx.at で 'ax_o11_don' などを ならせない ので、ここの 中の delay で 合わせる
const don = (a, T, d = 0, v = 0.45) => { a.noise(0.3, { vol: v, delay: d, from: 1600, to: 50 }); T(85, 0.28, { vol: 0.2, type: 'triangle', slide: 40, delay: d }); };
const taiko = (T, d = 0, v = 0.22) => { T(120, 0.2, { vol: v, type: 'sine', slide: 55, delay: d }); T(240, 0.06, { vol: v * 0.4, type: 'triangle', slide: 110, delay: d }); };
const kira = (T, d = 0, v = 0.05) => [1568, 2093, 2637, 3136].forEach((f, i) => T(f, 0.18, { vol: v, type: 'sine', delay: d + i * 0.05 }));
const arp = (T, fs, gap, o = {}) => fs.forEach((f, i) => T(f, o.dur || 0.12, { vol: o.vol || 0.06, type: o.type || 'square', delay: (o.delay || 0) + i * gap }));
const zan = (a, d = 0, v = 0.3) => { a.noise(0.08, { vol: v, type: 'highpass', from: 2500, to: 7000, delay: d }); a.noise(0.12, { vol: v * 0.6, from: 3000, to: 300, delay: d + 0.04 }); };
const roar = (a, T, d = 0, v = 0.1) => { T(150, 0.4, { vol: v, type: 'saw', slide: 70, delay: d }); T(95, 0.42, { vol: v, type: 'square', slide: 50, delay: d }); a.noise(0.4, { vol: v * 2.4, type: 'bandpass', from: 700, to: 160, q: 1.4, delay: d }); };
const gou = (a, dur = 0.5, d = 0, v = 0.35, f = 300, to = 1400) => a.noise(dur, { vol: v, delay: d, type: 'bandpass', from: f, to, q: 0.7 });
const biri = (a, d = 0, v = 0.3) => { for (let i = 0; i < 4; i++) a.noise(0.04, { vol: v, delay: d + i * 0.05, type: 'highpass', from: 4000, to: 4000 }); };

export const SFX_AX_O11 = {
  ax_o11_hyakki: (a, T) => { taiko(T, 0); taiko(T, 0.16); taiko(T, 0.32); arp(T, [587, 622, 784, 622, 587, 466], 0.09, { vol: 0.05, type: 'square', delay: 0.06 }); a.noise(0.35, { vol: 0.35, type: 'bandpass', from: 300, to: 2200, q: 0.8, delay: 0.44 }); },
  ax_o11_kaigi: (a, T) => { arp(T, [523, 659, 784, 1047, 784, 1047], 0.08, { vol: 0.06, type: 'square' }); a.noise(0.5, { vol: 0.16, type: 'bandpass', from: 700, to: 1100, q: 1.2, delay: 0.25 }); arp(T, [1319, 1568], 0.07, { vol: 0.05, delay: 0.55, type: 'triangle' }); },
  ax_o11_nanatsudama: (a, T) => { arp(T, [784, 880, 988, 1175, 1319, 1568, 1760], 0.055, { vol: 0.055, type: 'sine', dur: 0.2 }); zan(a, 0.42); zan(a, 0.6); },
  ax_o11_futae: (a, T) => { roar(a, T, 0, 0.12); biri(a, 0.1); roar(a, T, 0.36, 0.13); gou(a, 0.4, 0.4, 0.3, 500, 2600); },
  ax_o11_hachiryu: (a, T) => { for (let i = 0; i < 4; i++) a.noise(0.09, { vol: 0.24, delay: i * 0.055, from: 1200, to: 300 }); roar(a, T, 0.22, 0.12); gou(a, 0.45, 0.34, 0.35, 400, 2800); },
  ax_o11_tobira: (a, T) => { a.noise(0.6, { vol: 0.35, from: 300, to: 60 }); T(65, 0.7, { vol: 0.16, type: 'saw', slide: 98 }); T(98, 0.6, { vol: 0.08, type: 'square', slide: 196, delay: 0.15 }); arp(T, [392, 415, 392, 370], 0.12, { vol: 0.04, type: 'sine', dur: 0.3, delay: 0.1 }); },
  ax_o11_zenkan: (a, T) => { T(1319, 0.08, { vol: 0.07, type: 'square' }); T(1760, 0.14, { vol: 0.07, type: 'square', delay: 0.09 }); T(110, 0.6, { vol: 0.12, type: 'saw', slide: 330, delay: 0.18 }); gou(a, 0.55, 0.22, 0.35, 300, 2000); },
  ax_o11_kizuna: (a, T) => { arp(T, [523, 587, 659, 784, 880, 1047, 1319], 0.085, { vol: 0.055, type: 'triangle', dur: 0.24 }); taiko(T, 0.1, 0.14); taiko(T, 0.4, 0.14); },
  ax_o11_kaze: (a, T) => { gou(a, 0.75, 0, 0.45, 300, 2600); kira(T, 0.3, 0.035); don(a, T, 0.4, 0.35); },
  ax_o11_taiho: (a, T) => { for (let i = 0; i < 2; i++) { T(780, 0.16, { vol: 0.05, type: 'square', slide: 1040, delay: i * 0.32 }); T(1040, 0.16, { vol: 0.05, type: 'square', slide: 780, delay: 0.16 + i * 0.32 }); } T(260, 0.6, { vol: 0.09, type: 'saw', slide: 1300, delay: 0.1 }); },
  ax_o11_shoutenha: (a, T) => { gou(a, 0.75, 0, 0.35, 160, 1200); T(110, 0.7, { vol: 0.13, type: 'saw', slide: 220 }); roar(a, T, 0.3, 0.1); },
  ax_o11_amefuri: (a, T) => { a.noise(0.75, { vol: 0.28, type: 'highpass', from: 3000, to: 4500 }); roar(a, T, 0.3, 0.12); gou(a, 0.4, 0.38, 0.3, 300, 1800); },
  ax_o11_taikyoku: (a, T) => { arp(T, [196, 233, 196, 311, 294], 0.13, { vol: 0.07, type: 'saw', dur: 0.24 }); T(1568, 0.6, { vol: 0.03, type: 'sine', slide: 392, delay: 0.1 }); a.noise(0.7, { vol: 0.2, from: 200, to: 60, delay: 0.05 }); },
  ax_o11_pta: (a, T) => { arp(T, [659, 784, 659, 784, 1047], 0.09, { vol: 0.07, type: 'square' }); a.noise(0.4, { vol: 0.18, type: 'bandpass', from: 700, to: 1100, q: 1.2, delay: 0.34 }); taiko(T, 0.5, 0.2); },
  // ── 伝説
  ax_o11_oni: (a, T) => { T(147, 0.5, { vol: 0.09, type: 'saw', slide: 110 }); biri(a, 0.24, 0.25); roar(a, T, 0.36, 0.13); },
  ax_o11_chou: (a, T) => { T(330, 0.4, { vol: 0.08, type: 'saw', slide: 1400 }); for (let i = 0; i < 2; i++) { T(1200, 0.1, { vol: 0.07, type: 'saw', slide: 300, delay: 0.5 + i * 0.13 }); a.noise(0.1, { vol: 0.35, from: 2000, to: 200, delay: 0.52 + i * 0.13 }); } },
  ax_o11_warai: (a, T) => { arp(T, [784, 988, 784, 988, 1175], 0.08, { vol: 0.06, type: 'square' }); for (let i = 0; i < 6; i++) a.noise(0.07, { vol: 0.22, type: 'bandpass', from: 1000, to: 700, q: 2, delay: 0.3 + i * 0.07 }); },
  ax_o11_kenshin: (a, T) => { zan(a, 0.02, 0.3); T(1568, 0.3, { vol: 0.05, type: 'triangle', slide: 2093, delay: 0.02 }); T(392, 0.3, { vol: 0.07, type: 'saw', slide: 262, delay: 0.1 }); kira(T, 0.42, 0.06); },
  ax_o11_white: (a, T) => { T(1319, 0.22, { vol: 0.08, type: 'sine', delay: 0.2 }); T(1047, 0.34, { vol: 0.08, type: 'sine', delay: 0.42 }); arp(T, [523, 659, 784, 1047], 0.06, { vol: 0.05, type: 'triangle' }); },
  ax_o11_pakkaan: (a, T) => { a.noise(0.3, { vol: 0.35, type: 'bandpass', from: 500, to: 2200, q: 0.8 }); arp(T, [523, 659, 587, 740, 659, 880], 0.07, { vol: 0.055, type: 'square', delay: 0.28 }); },
  ax_o11_amanogawa: (a, T) => { taiko(T, 0); taiko(T, 0.14); kira(T, 0.2, 0.05); a.noise(0.45, { vol: 0.35, type: 'bandpass', from: 500, to: 2600, q: 0.6, delay: 0.35 }); },
  ax_o11_ryujinken: (a, T) => { roar(a, T, 0, 0.12); for (let i = 0; i < 3; i++) zan(a, 0.42 + i * 0.1, 0.24); },
  ax_o11_fuushin: (a, T) => { taiko(T, 0.3, 0.2); taiko(T, 0.42, 0.2); taiko(T, 0.54, 0.2); arp(T, [659, 784, 880, 1047, 1175, 1319], 0.07, { vol: 0.05, type: 'triangle', dur: 0.24, delay: 0.1 }); a.noise(0.3, { vol: 0.2, type: 'bandpass', from: 700, to: 2600, q: 1, delay: 0.1 }); },
  // ── 短い 版
  ax_o11_kakato: (a, T) => { T(1600, 0.2, { vol: 0.05, type: 'saw', slide: 400, delay: 0.2 }); a.noise(0.06, { vol: 0.45, type: 'highpass', from: 2500, to: 2500, delay: 0.4 }); a.noise(0.34, { vol: 0.4, from: 900, to: 40, delay: 0.44 }); },
  ax_o11_ninotachi: (a) => { zan(a, 0.3, 0.32); zan(a, 0.5, 0.4); },
  ax_o11_kakuho: (a, T) => { for (let i = 0; i < 2; i++) T(i % 2 ? 1040 : 780, 0.2, { vol: 0.06, type: 'square', slide: i % 2 ? 780 : 1040, delay: i * 0.2 }); don(a, T, 0.4, 0.45); },
  ax_o11_rocket: (a, T) => { a.noise(0.5, { vol: 0.35, type: 'bandpass', from: 200, to: 2400, q: 0.7 }); T(110, 0.45, { vol: 0.12, type: 'saw', slide: 520 }); don(a, T, 0.44, 0.45); },
};
