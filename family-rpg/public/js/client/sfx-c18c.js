// 第6部 第1章 第3幕の 場面の 音（audio.js の sfx() が ここを 見る。台本の ['sfx', 名前]）※ ネタバレ注意
//   c18c_kaze … 風が 一つだけ 入って 来る（3秒。やわらかく。c18c_window の だん 1 が 終わった 所で。docs/part6/music-c18c.md）
import { voice } from './sfx-c18a.js';

export const SFX_C18C = {
  c18c_kaze: (a) => {
    voice(a, { env: [[0, 0], [1.1, 0.2], [1.8, 0.15], [3.2, 0]], cut: [[0, 320], [1.2, 760], [3.2, 260]], filter: 'bandpass', q: 0.8 });
    voice(a, { env: [[0, 0], [1.3, 0.05], [3, 0]], cut: [[0, 1600], [1.3, 2600], [3, 1400]], filter: 'bandpass', q: 1.2 });
  },
};
export const C18C_SFX_IDS = Object.keys(SFX_C18C);
