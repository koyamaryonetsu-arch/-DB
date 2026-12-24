// 第5部 第1章 第1幕 物語の 係: 場面の 音（こうかおん。audio.js の sfx() が ここを 見る。曲の 係の 音が 同じ 名前で あれば、そちらが 先）
//   太鼓 c15_don（大きく 1つ）・c15_doko（小さく 2つ）・c15_dondoko（ドン、ドコ、ドン）と、遠くの 返事 …_far / 貝の 笛 c15_horn / 首長の 足 c15_stomp
//   相棒 c15_kyu（きゅ）・c15_kyau（はじめて ほえる。小さい）・c15_sneeze / c15_knock（卵の 中から こつん）・c15_spark（火打ち石）・c15_splash（ざぶん）
const don = (a, T, t = 0, v = 1, far = false) => {
  T(far ? 150 : 168, far ? 0.5 : 0.34, { vol: 0.4 * v, delay: t, type: 'triangle', slide: far ? 82 : 70, attack: 0.003 });
  T(far ? 300 : 420, 0.12, { vol: 0.15 * v, delay: t, type: 'triangle', slide: 160, attack: 0.002 });
  if (!far) a.noise(0.05, { vol: 0.2 * v, delay: t, type: 'bandpass', from: 1400, to: 500, q: 1 });
};
const doko = (a, T, t = 0, v = 1, far = false) => { don(a, T, t, 0.55 * v, far); don(a, T, t + 0.15, 0.62 * v, far); };
const dondoko = (a, T, v = 1, far = false) => { don(a, T, 0, v, far); doko(a, T, 0.42, v, far); don(a, T, 0.84, v, far); };
const kyu = (a, T, t = 0, v = 1) => { T(880, 0.1, { vol: 0.15 * v, delay: t, type: 'triangle', slide: 1320 }); T(1320, 0.12, { vol: 0.13 * v, delay: t + 0.08, type: 'triangle', slide: 990 }); };

export const SFX_C15AX = {
  c15c_tap: (a, T) => { T(210, 0.2, { vol: 0.34, type: 'triangle', slide: 96, attack: 0.002 }); a.noise(0.035, { vol: 0.16, type: 'bandpass', from: 1600, to: 600, q: 1 }); }, // 第153回: 自分の 小さい 太鼓
  c15b_rustle: (a) => { a.noise(0.09, { vol: 0.035 }); }, // 第151回: 草を かき分ける
  c15_far: (a, T) => { T(70, 0.7, { vol: 0.16, type: 'triangle', slide: 30, attack: 0.01 }); }, // 首長の 一歩（背中の 上で）
  c15_don: (a, T) => don(a, T),
  c15_doko: (a, T) => doko(a, T),
  c15_dondoko: (a, T) => dondoko(a, T),
  c15_don_far: (a, T) => don(a, T, 0, 0.42, true),
  c15_dondoko_far: (a, T) => dondoko(a, T, 0.42, true),
  c15_horn: (a, T) => { for (const [f, v] of [[98, 0.2], [196, 0.16], [294, 0.07], [392, 0.05]]) T(f, 2.6, { vol: v, type: f < 200 ? 'saw' : 'triangle', slide: f * 1.02, attack: 0.5 }); a.noise(2.4, { vol: 0.06, type: 'bandpass', from: 300, to: 700, q: 2 }); },
  c15_stomp: (a, T) => { T(92, 0.6, { vol: 0.42, type: 'triangle', slide: 34, attack: 0.004 }); a.noise(0.5, { vol: 0.28, type: 'lowpass', from: 700, to: 90 }); T(330, 0.12, { vol: 0.1, type: 'triangle', slide: 120 }); },
  c15_kyu: (a, T) => kyu(a, T),
  c15_kyau: (a, T) => { T(660, 0.14, { vol: 0.15, type: 'triangle', slide: 1175 }); T(1175, 0.3, { vol: 0.13, delay: 0.12, type: 'triangle', slide: 523 }); },
  c15_sneeze: (a, T) => { T(700, 0.08, { vol: 0.08, type: 'triangle', slide: 900 }); a.noise(0.16, { vol: 0.24, delay: 0.16, type: 'bandpass', from: 2600, to: 900, q: 1 }); kyu(a, T, 0.4, 0.8); },
  c15_knock: (a, T) => { T(620, 0.05, { vol: 0.28, type: 'triangle', slide: 480, attack: 0.002 }); a.noise(0.03, { vol: 0.2, type: 'bandpass', from: 1500, to: 900, q: 1.5 }); },
  c15_spark: (a, T) => { a.noise(0.05, { vol: 0.28, type: 'highpass', from: 3200, to: 6000 }); T(2100, 0.04, { vol: 0.1, type: 'square', slide: 1500, attack: 0.002 }); },
  c15_splash: (a) => { a.noise(0.45, { vol: 0.3, type: 'bandpass', from: 1700, to: 420, q: 0.8 }); a.noise(0.3, { vol: 0.12, delay: 0.2, type: 'highpass', from: 2400, to: 4200 }); },
};
export const C15AX_SFX_IDS = Object.keys(SFX_C15AX);
