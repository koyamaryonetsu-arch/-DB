// 第6部 第1章 第4幕の 場面の 音（audio.js の sfx() が ここを 見る。台本の ['sfx', 名前]）※ ネタバレ注意
//   c18d_bin_43・_10・_5・_3・_2・_1 … かごの びんが 鳴る（一足ぶん。数字は のこりの 本数。1本は もう ガラスの 音が しない。底に 当たる「こと」だけ）
//   c18d_ton … 戸を 2回 たたく（近く）・c18d_ton_far … おなじ 音を 遠くから・c18d_to … 戸が 開く・c18d_suna … くつの 砂が 出る（1回ぶん）
//   c18d_eda … 古い 枝が きしむ（落ちる 前の 合図）・c18d_su … 巣が 落ちて 来る
//   フウラの 声は 第1幕の c18a_fuura を そのまま。c18d_kaesu … 上からの 返事（おなじ 高さ。細く、おわりが かすれて 切れる）
//   c18d_iki … 木の 息が 上がって、止まる・c18d_iki_modoru … 力なく もどる
//   c18d_putsu … 一針 ほどく・c18d_fue … 細い 風（笛の ような 音）・c18d_fue_futo … おなじ 風が 太く なる・c18d_kane … 町の 鐘 一つ・c18d_ho … 帆が 張って きしむ
//   c18d_shimaru … 戸が 静かに 閉まる（十六軒の 1軒目。ここだけ たたかない）・c18d_tokei … 七つの 時計（おなじ 拍。3秒。つづける 時は 3秒ごとに）
//   c18d_hikidashi … 引き出しを 三つ・c18d_tsutsumu … 工具を 布で 包む・c18d_tsutsumi … 握り飯の 包みを 開く
//   c18d_tori … 白い 鳥の 息（一つ。6秒。とても 低い）・c18d_tama … 玉結び・c18d_ha … 糸を 歯で 切る（一針の c18d_putsu より 高く、小さく、かわいて いる）
//   c18d_nabiku … 洗濯物が いっせいに なびく
import { voice } from './sfx-c18a.js';

const vary = (d) => 1 + (Math.random() * 2 - 1) * d; // 毎回 少しだけ ちがう
// ガラスが ふれ合う（1つ）
const clink = (T, delay, vol) => {
  const f = 1500 * vary(0.32);
  T(f, 0.16, { vol, delay, type: 'sine', attack: 0.001 });
  T(f * 2.43, 0.07, { vol: vol * 0.45, delay, type: 'sine', attack: 0.001 });
};
const basket = (n, vol) => (a, T) => {
  for (let i = 0; i < n; i++) clink(T, (i / n) * 0.42 + Math.random() * 0.03, vol * (0.55 + Math.random() * 0.45) * (i < n / 3 ? 1 : 0.7));
};
// 板を たたく「こん」（木の 胴が 短く ひびく）
const knock = (a, T, { delay = 0, vol = 1, cut = 1500 } = {}) => {
  T(310, 0.09, { vol: 0.24 * vol, delay, type: 'sine', slide: 255, attack: 0.002 });
  T(540, 0.05, { vol: 0.1 * vol, delay, type: 'triangle', slide: 470, attack: 0.001 });
  a.noise(0.03, { vol: 0.14 * vol, delay, type: 'lowpass', from: cut, to: 400 });
};
// 息の 笛: 細い すきまを 風が 通る（ざあざあを 細く しぼる ＋ かすかな しん）
const whistle = (a, f, env, { q = 16, core = 0.25, vol = 1 } = {}) => {
  voice(a, { env: env.map(([s, v]) => [s, v * vol]), cut: f, filter: 'bandpass', q });
  voice(a, { type: 'sine', f, env: env.map(([s, v]) => [s, v * vol * core * 0.2]), vib: [5.2, 5] });
};
// 布と 綱が 張って 鳴る（低い のこぎり波を 布の ひびきで）
const groan = (a, { f, env, body, delay = 0 }) => {
  voice(a, { f, env, cut: [[0, body], [env[env.length - 1][0], body * 1.35]], filter: 'bandpass', q: 5, delay });
  voice(a, { f, env: env.map(([s, v]) => [s, v * 0.5]), cut: [[0, body * 2.2], [env[env.length - 1][0], body * 2.8]], filter: 'bandpass', q: 7, delay });
};
export const FUURA_PITCH = [[0, 150], [0.5, 164.8], [1.3, 185], [2.0, 246.9], [3.0, 243]]; // c18a_fuura と おなじ 高さ（ミ → シ）

export const SFX_C18D = {
  c18d_bin_43: basket(14, 0.045),
  c18d_bin_10: basket(7, 0.05),
  c18d_bin_5: basket(4, 0.075),
  c18d_bin_3: basket(3, 0.075),
  c18d_bin_2: (a, T) => clink(T, 0.05, 0.055),
  c18d_bin_1: (a, T) => { T(190, 0.07, { vol: 0.07, type: 'sine', slide: 140, attack: 0.004 }); a.noise(0.05, { vol: 0.04, type: 'lowpass', from: 700, to: 250 }); },
  c18d_ton: (a, T) => { knock(a, T); knock(a, T, { delay: 0.34, vol: 0.85 }); },
  c18d_ton_far: (a, T) => { for (const [d, v] of [[0, 0.34], [0.34, 0.29]]) { knock(a, T, { delay: d, vol: v, cut: 700 }); knock(a, T, { delay: d + 0.13, vol: v * 0.3, cut: 450 }); } },
  // かちゃ → きい（低く、短く）→ 板が 止まる
  c18d_to: (a, T) => {
    const k = vary(0.12);
    a.noise(0.025, { vol: 0.16, type: 'bandpass', from: 2400, to: 1500, q: 2 });
    T(220, 0.05, { vol: 0.09, type: 'triangle', slide: 160, attack: 0.002 });
    groan(a, { f: [[0, 58 * k], [0.3, 82 * k], [0.6, 70 * k]], env: [[0, 0], [0.08, 0.3], [0.3, 0.16], [0.48, 0.24], [0.6, 0]], body: 560 * k, delay: 0.09 });
    T(120, 0.09, { vol: 0.12, delay: 0.72, type: 'sine', slide: 80, attack: 0.004 });
  },
  c18d_suna: (a) => { // さらさら（出る。出る。まだ 出る ＝ くり返して 使う）
    voice(a, { env: [[0, 0], [0.12, 0.09], [0.6, 0.07], [1.1, 0.03], [1.5, 0]], cut: [[0, 5200], [0.7, 4300], [1.5, 5600]], filter: 'bandpass', q: 0.8, trem: [17, 0.02] });
    voice(a, { env: [[0, 0], [0.15, 0.06], [0.7, 0.04], [1.3, 0]], cut: [[0, 900], [1.3, 600]], filter: 'bandpass', q: 0.9 });
  },
  // き……し
  c18d_eda: (a, T) => {
    const k = vary(0.1);
    groan(a, { f: [[0, 40 * k], [0.25, 64 * k], [0.5, 92 * k]], env: [[0, 0], [0.06, 0.9], [0.2, 0.4], [0.4, 0.9], [0.52, 0]], body: 880 * k });
    T(1300 * k, 0.03, { vol: 0.07, delay: 0.5, type: 'triangle', attack: 0.001 });
    a.noise(0.03, { vol: 0.14, delay: 0.5, type: 'bandpass', from: 2600, to: 1500, q: 1.4 });
  },
  // ばさばさ → ぼふ（羽と こけの 上なので、かたい 音は しない）
  c18d_su: (a, T) => {
    for (let i = 0; i < 6; i++) a.noise(0.08, { vol: 0.12 + i * 0.025, delay: i * 0.085 + Math.random() * 0.02, type: 'bandpass', from: 2300 - i * 160, to: 1100, q: 1.1 });
    T(120, 0.3, { vol: 0.24, delay: 0.58, type: 'sine', slide: 48, attack: 0.006 });
    a.noise(0.35, { vol: 0.24, delay: 0.58, type: 'lowpass', from: 1100, to: 160 });
    for (let i = 0; i < 4; i++) a.noise(0.05, { vol: 0.05, delay: 0.78 + i * 0.13 + Math.random() * 0.04, type: 'bandpass', from: 3100, to: 2100, q: 1.6 });
  },
  // フウラと おなじ 高さ。とても 遠い。細い。おわりは 息だけに なって、切れる
  c18d_kaesu: (a) => {
    const f = FUURA_PITCH, env = [[0, 0], [0.6, 0.05], [1.3, 0.075], [2.0, 0.07], [2.3, 0.03], [2.42, 0.045], [2.55, 0.008], [2.66, 0.026], [2.78, 0]];
    voice(a, { f, env, cut: [[0, 700], [1.6, 1250], [2.8, 900]], filter: 'bandpass', q: 1.6, vib: [3.9, 5] });
    voice(a, { type: 'triangle', f: f.map(([s, v]) => [s, v * 2.003]), env: env.map(([s, v]) => [s, v * 0.5]), vib: [3.9, 8] });
    voice(a, { env: [[0, 0], [1.2, 0.012], [2.1, 0.03], [2.6, 0.045], [3.1, 0.02], [3.4, 0]], cut: [[0, 500], [2, 990], [3.4, 780]], filter: 'bandpass', q: 3.5 }); // かすれ
    for (const [d, v] of [[0.38, 0.4], [0.8, 0.18]]) voice(a, { type: 'triangle', f, env: env.map(([s, x]) => [s, x * v]), delay: d });
  },
  // 八つの 風: 下から 上がって、上で 止まる（ふっと なくなる）
  c18d_iki: (a) => {
    voice(a, { env: [[0, 0], [1.1, 0.14], [2.3, 0.18], [2.5, 0.03], [2.7, 0]], cut: [[0, 160], [2.3, 780], [2.7, 700]], filter: 'bandpass', q: 1.1 });
    voice(a, { type: 'triangle', f: [[0, 62], [2.4, 93]], env: [[0, 0], [1.2, 0.08], [2.3, 0.1], [2.6, 0]] });
  },
  c18d_iki_modoru: (a) => {
    voice(a, { env: [[0, 0], [0.4, 0.09], [1.4, 0.05], [2.4, 0]], cut: [[0, 620], [2.4, 130]], filter: 'bandpass', q: 1 });
    voice(a, { type: 'triangle', f: [[0, 88], [2.4, 55]], env: [[0, 0], [0.4, 0.06], [2.2, 0]] });
  },
  c18d_putsu: (a, T) => {
    a.noise(0.012, { vol: 0.22, type: 'bandpass', from: 2600, to: 1500, q: 0.9 });
    T(420, 0.05, { vol: 0.13, delay: 0.004, type: 'sine', slide: 230, attack: 0.001 });
  },
  c18d_fue: (a) => {
    whistle(a, [[0, 820], [0.5, 1130], [1.6, 1180], [2.6, 1090], [3.2, 900]], [[0, 0], [0.35, 0.5], [1.4, 0.62], [2.5, 0.4], [3.2, 0]], { q: 18, core: 0.35 });
    voice(a, { env: [[0, 0], [0.5, 0.05], [2.4, 0.04], [3.2, 0]], cut: [[0, 500], [1.5, 900], [3.2, 500]], filter: 'bandpass', q: 0.9 });
  },
  c18d_fue_futo: (a) => {
    whistle(a, [[0, 1090], [1.2, 760], [2.6, 560], [3.6, 600]], [[0, 0], [0.4, 0.5], [1.8, 0.85], [3, 0.8], [3.6, 0]], { q: 9, core: 0.4 });
    whistle(a, [[0, 545], [1.2, 380], [2.6, 282], [3.6, 300]], [[0, 0], [1.2, 0.35], [2.6, 0.75], [3.6, 0]], { q: 7, core: 0.6 });
    voice(a, { env: [[0, 0], [1.6, 0.14], [2.9, 0.22], [3.6, 0]], cut: [[0, 260], [3, 420], [3.6, 300]], filter: 'bandpass', q: 0.8 });
  },
  // 長く だれも 鳴らして いない 鐘。一つだけ（ソ。遠くで 呼ぶ 鐘 c18a_call の レとは ちがう 鐘）
  c18d_kane: (a, T) => {
    for (const [r, v, d] of [[0.5, 0.4, 3.4], [1, 1, 3], [1.19, 0.4, 2], [1.5, 0.22, 1.6], [2, 0.34, 1.3], [2.74, 0.2, 0.7], [3.76, 0.1, 0.4]]) T(392 * r, d, { vol: 0.12 * v, type: 'sine', attack: 0.003 });
    a.noise(0.03, { vol: 0.06, type: 'bandpass', from: 2600, to: 1600, q: 1.2 });
  },
  // きい（とても 小さく）→ とん（板が わくに おさまる）→ かち
  c18d_shimaru: (a, T) => {
    const k = vary(0.08);
    groan(a, { f: [[0, 74 * k], [0.3, 62 * k], [0.55, 54 * k]], env: [[0, 0], [0.1, 0.16], [0.3, 0.09], [0.45, 0.12], [0.55, 0]], body: 500 * k });
    T(150, 0.16, { vol: 0.2, delay: 0.62, type: 'sine', slide: 95, attack: 0.004 });
    a.noise(0.05, { vol: 0.12, delay: 0.62, type: 'lowpass', from: 800, to: 250 });
    a.noise(0.016, { vol: 0.07, delay: 0.8, type: 'bandpass', from: 1900, to: 1300, q: 2 });
  },
  // 七つとも おなじ 拍・おなじ 音。ずれは 耳で 分からない くらい（6ミリ秒まで）
  c18d_tokei: (a, T) => {
    for (let b = 0; b < 6; b++) for (let i = 0; i < 7; i++) T((b % 2 ? 1850 : 2300) * (1 + (i - 3) * 0.012), 0.022, { vol: 0.045, delay: b * 0.5 + i * 0.001, type: 'triangle', attack: 0.001 });
    for (let b = 0; b < 6; b++) a.noise(0.012, { vol: 0.11, delay: b * 0.5, type: 'bandpass', from: b % 2 ? 2600 : 3400, to: 2000, q: 2.5 });
  },
  // すう、こと（三つ。少しずつ 早く）
  c18d_hikidashi: (a, T) => {
    for (const [d, k] of [[0, 1], [0.95, 1.14], [1.8, 0.9]]) {
      voice(a, { env: [[0, 0], [0.05, 0.16], [0.32, 0.12], [0.4, 0]], cut: [[0, 420 * k], [0.4, 760 * k]], filter: 'bandpass', q: 1.6, trem: [31, 0.05], delay: d });
      T(210 * k, 0.09, { vol: 0.15, delay: d + 0.39, type: 'sine', slide: 130 * k, attack: 0.002 });
      a.noise(0.03, { vol: 0.12, delay: d + 0.39, type: 'lowpass', from: 1500, to: 400 });
    }
  },
  // 鉄が 布の 中で ふれる（こもった 小さな 音）＋ 布を 二回 たたむ
  c18d_tsutsumu: (a, T) => {
    for (const [d, f] of [[0.05, 890], [0.22, 1240], [0.5, 760], [0.86, 1050]]) { T(f, 0.07, { vol: 0.05, delay: d, type: 'triangle', attack: 0.002 }); T(f * 2.7, 0.03, { vol: 0.018, delay: d, type: 'sine', attack: 0.001 }); }
    for (const [d, v] of [[0.3, 0.13], [0.95, 0.15]]) voice(a, { env: [[0, 0], [0.09, v], [0.3, v * 0.5], [0.5, 0]], cut: [[0, 800], [0.2, 1500], [0.5, 700]], filter: 'bandpass', q: 0.8, delay: d });
    T(105, 0.12, { vol: 0.1, delay: 1.4, type: 'sine', slide: 75, attack: 0.006 });
  },
  // やわらかい 布の はしを、二つ、三つと 開く
  c18d_tsutsumi: (a) => {
    for (const [d, v, f] of [[0, 0.1, 1000], [0.34, 0.12, 1250], [0.7, 0.08, 900]]) voice(a, { env: [[0, 0], [0.06, v], [0.18, v * 0.55], [0.32, 0]], cut: [[0, f * vary(0.1)], [0.32, f * 1.6]], filter: 'bandpass', q: 0.8, delay: d });
  },
  // 大きな 体の、ゆっくりした 一息: 吸う（2.3秒）→ 間 → 吐く（3秒）
  c18d_tori: (a) => {
    voice(a, { env: [[0, 0], [1.4, 0.32], [2.1, 0.2], [2.4, 0]], cut: [[0, 90], [2.4, 210]], filter: 'bandpass', q: 1.1 });
    voice(a, { env: [[0, 0], [0.7, 0.5], [1.6, 0.3], [3.1, 0]], cut: [[0, 230], [3.1, 80]], filter: 'bandpass', q: 1, delay: 2.8 });
    voice(a, { env: [[0, 0], [0.8, 0.045], [1.8, 0.025], [3, 0]], cut: [[0, 520], [3, 300]], filter: 'bandpass', q: 1.2, delay: 2.8 }); // 小さな スピーカーでも 分かる うすい 息
    voice(a, { type: 'triangle', f: [[0, 48], [3, 39]], env: [[0, 0], [0.8, 0.1], [3, 0]], delay: 2.8 });
  },
  // きゅ（糸が しまる）
  c18d_tama: (a) => {
    voice(a, { env: [[0, 0], [0.1, 0.05], [0.24, 0]], cut: [[0, 1500], [0.24, 2300]], filter: 'bandpass', q: 1.4 });
    voice(a, { type: 'triangle', f: [[0, 620], [0.12, 880]], env: [[0, 0], [0.03, 0.03], [0.1, 0.04], [0.12, 0]], trem: [52, 0.02], delay: 0.26 });
    voice(a, { env: [[0, 0], [0.04, 0.09], [0.13, 0]], cut: [[0, 1700], [0.13, 2700]], filter: 'bandpass', q: 2.4, delay: 0.25 });
  },
  c18d_ha: (a, T) => {
    a.noise(0.009, { vol: 0.3, type: 'bandpass', from: 4600, to: 3200, q: 1.2 });
    T(980, 0.022, { vol: 0.11, delay: 0.002, type: 'triangle', slide: 640, attack: 0.001 });
    T(1500, 0.05, { vol: 0.012, delay: 0.012, type: 'sine', slide: 1350, attack: 0.002 }); // 張った 糸の のこり
  },
  // ふわ（いっせいに 持ち上がる）→ はた、はた → 張ったまま 流れる
  c18d_nabiku: (a) => {
    voice(a, { env: [[0, 0], [0.45, 0.24], [1.6, 0.16], [2.9, 0]], cut: [[0, 260], [0.5, 640], [2.9, 380]], filter: 'bandpass', q: 0.8 });
    for (let i = 0; i < 8; i++) { // 布ごとに 少しずつ ちがう
      const d = 0.32 + i * 0.24 + Math.random() * 0.07, v = 0.15 * (1 - i * 0.09) * vary(0.2), f = 620 * vary(0.25);
      voice(a, { env: [[0, 0], [0.018, v], [0.07, v * 0.4], [0.17, 0]], cut: [[0, f * 1.8], [0.17, f]], filter: 'bandpass', q: 0.9, delay: d });
    }
  },
  c18d_ho: (a) => {
    groan(a, { f: [[0, 26], [0.8, 44], [1.6, 38], [2.4, 55]], env: [[0, 0], [0.3, 0.5], [0.9, 0.25], [1.6, 0.5], [2.1, 0.3], [2.5, 0]], body: 340 });
    voice(a, { env: [[0, 0], [0.8, 0.1], [1.9, 0.14], [2.6, 0]], cut: [[0, 260], [2, 620], [2.6, 420]], filter: 'bandpass', q: 0.9 }); // 布
  },
};
export const C18D_SFX_IDS = Object.keys(SFX_C18D);
export const BIN6_LEFT = [43, 10, 5, 3, 2, 1];
export const binSfx = (left) => `c18d_bin_${BIN6_LEFT.findLast((n) => n >= Math.max(1, Math.min(43, Math.floor(Number(left)) || 1)))}`; // のこりの 本数 → 音の 名前
