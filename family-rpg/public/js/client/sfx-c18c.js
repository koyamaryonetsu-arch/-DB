// 第6部 第1章 第3幕の 場面の 音（audio.js の sfx() が ここを 見る。台本の ['sfx', 名前]）※ ネタバレ注意
//   c18c_break … 太い 針が 折れる（ぱきん。0.3秒。戦いの 中 10-3）
//   c18c_kaze … 風が 一つだけ 入って 来る（3秒。やわらかく。c18c_window の だん 1 が 終わった 所で。docs/part6/music-c18c.md）
import { voice } from './sfx-c18a.js';

export const SFX_C18C = {
  // ぱ（ひびが 走る）→ きん（折れて、短く ひびく）。ひびきは 音の 高さが 分からない くらいの ばらばらの 倍音
  c18c_break: (a, T) => {
    a.noise(0.018, { vol: 0.3, type: 'highpass', from: 3200, to: 2400 });
    a.noise(0.045, { vol: 0.5, delay: 0.04, type: 'bandpass', from: 4200, to: 1500, q: 0.8 });
    T(310, 0.05, { vol: 0.2, delay: 0.04, type: 'triangle', slide: 120, attack: 0.001 });
    for (const [f, d, v] of [[2210, 0.26, 0.09], [3470, 0.18, 0.07], [5230, 0.11, 0.05], [7150, 0.06, 0.03]]) T(f, d, { vol: v, delay: 0.042, type: 'sine', attack: 0.001 });
  },
  c18c_kaze: (a) => {
    voice(a, { env: [[0, 0], [1.1, 0.2], [1.8, 0.15], [3.2, 0]], cut: [[0, 320], [1.2, 760], [3.2, 260]], filter: 'bandpass', q: 0.8 });
    voice(a, { env: [[0, 0], [1.3, 0.05], [3, 0]], cut: [[0, 1600], [1.3, 2600], [3, 1400]], filter: 'bandpass', q: 1.2 });
  },
};
export const C18C_SFX_IDS = Object.keys(SFX_C18C);
