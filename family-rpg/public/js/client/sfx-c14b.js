// 第4部 第3章 第2幕 F班: 場面の 音（こうかおん。audio.js の sfx() が ここを 見る）
//   c14b_grow  … 豆が のびる（しゅるしゅる… と 上がりながら、葉が ぽん・ぽん・ぽん と ひらく。1.5秒）
//   c14b_hatch … 卵が かえる（コツ … コツコツ → パキッ → ピィ ピィ。1.4秒）
//   c14b_stomp … 大男の 足音 1歩（ズシン → 食器が カタカタ ゆれる。0.8秒。何歩か 鳴らす 時は 700ミリびょう ずつ あける）
//   c14b_cart  … 空の 荷車の 車輪（ギイ … カラ カラ カラ。中みが ないので 軽く からっぽに ひびく。1.8秒）
// 小さな スピーカーでも 分かる ように、低い 音には かならず 400Hz から 上の 音を そえる
const pop = (a, T, t, f, v = 1) => {
  T(f, 0.09, { vol: 0.15 * v, delay: t, type: 'triangle', slide: f * 1.5 });
  a.noise(0.03, { vol: 0.09 * v, delay: t, type: 'highpass', from: 2500, to: 4000 });
};
const knock = (a, T, t, f, v = 1) => {
  T(f, 0.05, { vol: 0.32 * v, delay: t, type: 'triangle', slide: f * 0.8, attack: 0.002 });
  a.noise(0.025, { vol: 0.26 * v, delay: t, type: 'bandpass', from: f * 2.2, to: f * 1.6, q: 1.5 });
};

export const SFX_C14B = {
  c14b_grow: (a, T) => {
    T(196, 1.2, { vol: 0.13, type: 'triangle', slide: 784, attack: 0.08 });
    T(294, 1.2, { vol: 0.05, type: 'saw', slide: 1176, attack: 0.3 });
    // しゅるしゅる（つるが こすれる）
    for (let i = 0; i < 7; i++) a.noise(0.15, { vol: 0.1 + i * 0.012, delay: i * 0.15, type: 'bandpass', from: 700 + i * 260, to: 1300 + i * 330, q: 2.5 });
    // 葉が ひらく（レ・ソ・ファ#・シ・ラ・レ ＝ 豆の木の「つかむ ふし」）
    [587, 784, 740, 988, 880, 1175].forEach((f, i) => pop(a, T, 0.3 + i * 0.17, f, 0.8 + i * 0.06));
  },
  c14b_hatch: (a, T) => {
    knock(a, T, 0, 620);
    knock(a, T, 0.3, 660);
    knock(a, T, 0.42, 700);
    // パキッ
    a.noise(0.08, { vol: 0.3, delay: 0.62, type: 'highpass', from: 2200, to: 5000 });
    T(1500, 0.06, { vol: 0.16, delay: 0.62, type: 'square', slide: 700, attack: 0.002 });
    // ピィ ピィ
    for (const t of [0.86, 1.1]) {
      T(1568, 0.09, { vol: 0.2, delay: t, type: 'triangle', slide: 2349 });
      T(2349, 0.12, { vol: 0.19, delay: t + 0.09, type: 'triangle', slide: 1865 });
    }
  },
  c14b_stomp: (a, T) => {
    a.noise(0.4, { vol: 0.5, from: 1500, to: 70 });
    T(110, 0.45, { vol: 0.34, type: 'triangle', slide: 38, attack: 0.003 });
    T(440, 0.14, { vol: 0.2, type: 'square', slide: 130, attack: 0.002 });
    // 食器が ゆれる
    [0.22, 0.31, 0.4, 0.5, 0.62].forEach((t, i) => T(1760 - (i % 2) * 220, 0.05, { vol: 0.12 - i * 0.015, delay: t, type: 'triangle' }));
  },
  c14b_cart: (a, T) => {
    // ギイ
    T(620, 0.34, { vol: 0.12, type: 'saw', slide: 880, attack: 0.08 });
    T(760, 0.3, { vol: 0.1, delay: 1.0, type: 'saw', slide: 560, attack: 0.08 });
    // カラ カラ カラ（同じ 間では なく、少し ゆれる）
    [0.1, 0.32, 0.47, 0.7, 0.93, 1.07, 1.3, 1.52, 1.68].forEach((t, i) => knock(a, T, t, [520, 610, 470][i % 3], 0.95 - i * 0.05));
  },
};
export const C14B_SFX_IDS = Object.keys(SFX_C14B);
