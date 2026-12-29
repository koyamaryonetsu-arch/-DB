// 第6部 第2章 第1幕の 場面の 音（audio.js の sfx() が ここを 見る。台本の ['sfx', 名前]）※ ネタバレ注意
//   舟: c19a_kumu … 底の 水を くんで、海へ 捨てる・c19a_kogu … こぐ（ぎい、すう）・c19a_gi … 船の 木が 一度 鳴る
//   種の 島: c19a_fumu … 浮いた 石を ふんで 乗る・c19a_nobiru … 芽が のびる・c19a_pon … ふうせん草が はなれる・c19a_hiku … 根や 草を 引く
//   雨の 島: c19a_ita … 分かれ道の 板・c19a_pasha … 水が はねる・c19a_zaa … 強い 雨・c19a_shizuku … しずく 一つ・c19a_neiki … 寝息 一つ
//   器に 落ちる しずく: c19a_tarai・c19a_nabe・c19a_wan・c19a_bin（高さは UTSUWA19。どの 順に 置いても 雨だれの 調子に なる 4つの 音）
import { voice } from './sfx-c18a.js';

const vary = (d) => 1 + (Math.random() * 2 - 1) * d; // 毎回 少しだけ ちがう
// 水に 落ちる 一しずく（小さな あわが 高く なって 消える）
const drop = (a, { f = 620, delay = 0, vol = 0.1, len = 0.09 } = {}) => voice(a, { type: 'sine', f: [[0, f], [len, f * 1.75]], env: [[0, 0], [0.006, vol], [len * 0.5, vol * 0.45], [len, 0]], delay });
const splash = (a, { delay = 0, vol = 0.2, len = 0.35, from = 1700, to = 700 } = {}) => voice(a, { env: [[0, 0], [0.012, vol], [len * 0.3, vol * 0.45], [len, 0]], cut: [[0, from], [len, to]], filter: 'bandpass', q: 0.7, delay });
const wood = (a, { f, env, body, delay = 0 }) => {
  const end = env[env.length - 1][0];
  voice(a, { f, env, cut: [[0, body], [end, body * 1.3]], filter: 'bandpass', q: 5, delay });
  voice(a, { f, env: env.map(([s, v]) => [s, v * 0.5]), cut: [[0, body * 2.1], [end, body * 2.7]], filter: 'bandpass', q: 7, delay });
};
// 器の ひびき: 倍音 [高さの 比, 大きさ, 長さ] ＋ しずくの 当たる 音
const ring = (a, T, f, parts, vol, hit) => {
  for (const [r, v, d] of parts) T(f * r, d, { vol: vol * v, type: 'sine', attack: 0.002 });
  a.noise(0.014, { vol: hit, type: 'bandpass', from: Math.min(5200, f * 5), to: Math.min(3000, f * 3), q: 1.2 });
};
export const UTSUWA19 = { tarai: 98, nabe: 329.63, wan: 880, bin: 1318.51 }; // ソ・ミ・ラ・ミ

export const SFX_C19A = {
  // しゅぷ（すくう）→ ざば（海へ 捨てる）。620ミリ秒ごとに くり返して 使うので 短い
  c19a_kumu: (a) => {
    const k = vary(0.1);
    voice(a, { env: [[0, 0], [0.05, 0.12], [0.17, 0]], cut: [[0, 500 * k], [0.17, 1100 * k]], filter: 'bandpass', q: 1.3 });
    drop(a, { f: 300 * k, delay: 0.08, vol: 0.1, len: 0.1 });
    splash(a, { delay: 0.32, vol: 0.2, len: 0.32, from: 1500 * k, to: 600 });
    drop(a, { f: 520 * k, delay: 0.5, vol: 0.06 });
  },
  // ぎい（かいの 木）→ すう（水を 押す）→ ぽた
  c19a_kogu: (a) => {
    const k = vary(0.07);
    wood(a, { f: [[0, 46 * k], [0.25, 68 * k], [0.55, 58 * k]], env: [[0, 0], [0.08, 0.42], [0.28, 0.22], [0.45, 0.32], [0.55, 0]], body: 520 * k });
    voice(a, { env: [[0, 0], [0.3, 0.15], [0.75, 0.08], [1.2, 0]], cut: [[0, 340], [0.4, 620 * k], [1.2, 300]], filter: 'bandpass', q: 0.9, delay: 0.32 });
    drop(a, { f: 700 * k, delay: 1.36, vol: 0.05 });
    drop(a, { f: 560 * k, delay: 1.58, vol: 0.035 });
  },
  // 石に のる → 石が 少し しずんで、水が ちゃぷ
  c19a_fumu: (a, T) => {
    const k = vary(0.1);
    T(170 * k, 0.08, { vol: 0.17, type: 'sine', slide: 105 * k, attack: 0.003 });
    a.noise(0.03, { vol: 0.1, type: 'lowpass', from: 1300, to: 400 });
    splash(a, { delay: 0.06, vol: 0.08, len: 0.2, from: 900 * k, to: 500 });
    drop(a, { f: 380 * k, delay: 0.12, vol: 0.07, len: 0.11 });
  },
  // ぷつ（土を わる）→ きゅうう（のびる）→ ぱさ（葉が 開く）
  c19a_nobiru: (a) => {
    voice(a, { env: [[0, 0], [0.008, 0.15], [0.05, 0]], cut: [[0, 700], [0.05, 350]], q: 0.8 });
    voice(a, { type: 'triangle', f: [[0, 150], [0.5, 235], [1.05, 420]], env: [[0, 0], [0.12, 0.06], [0.8, 0.085], [1.05, 0]], trem: [23, 0.035], delay: 0.08 });
    voice(a, { env: [[0, 0], [0.2, 0.08], [0.85, 0.11], [1.05, 0]], cut: [[0, 420], [1.05, 1500]], filter: 'bandpass', q: 2.2, trem: [23, 0.04], delay: 0.08 });
    for (const [d, f] of [[1.1, 1900], [1.22, 2400]]) voice(a, { env: [[0, 0], [0.02, 0.09], [0.13, 0]], cut: [[0, f], [0.13, f * 0.65]], filter: 'bandpass', q: 0.9, delay: d });
  },
  // ぽん（まるい ふくろが はなれる）→ ふわ
  c19a_pon: (a) => {
    voice(a, { type: 'sine', f: [[0, 250], [0.05, 470], [0.2, 430]], env: [[0, 0], [0.006, 0.24], [0.06, 0.1], [0.2, 0]] });
    voice(a, { env: [[0, 0], [0.006, 0.12], [0.04, 0]], cut: [[0, 1100], [0.04, 450]] });
    voice(a, { env: [[0, 0], [0.25, 0.06], [0.8, 0]], cut: [[0, 500], [0.8, 1000]], filter: 'bandpass', q: 1, delay: 0.08 });
  },
  c19a_pasha: (a) => {
    const k = vary(0.12);
    voice(a, { type: 'sine', f: [[0, 190 * k], [0.12, 95 * k]], env: [[0, 0], [0.008, 0.2], [0.12, 0]] });
    splash(a, { vol: 0.3, len: 0.42, from: 2100 * k, to: 800 });
    splash(a, { delay: 0.1, vol: 0.12, len: 0.45, from: 3200 * k, to: 1700 });
    for (const [d, f, v] of [[0.32, 640, 0.07], [0.46, 820, 0.05], [0.61, 560, 0.035]]) drop(a, { f: f * k, delay: d, vol: v });
  },
  // ぎ → ぱたん → 水が 向きを かえる
  c19a_ita: (a, T) => {
    wood(a, { f: [[0, 58], [0.16, 84]], env: [[0, 0], [0.04, 0.3], [0.16, 0]], body: 640 });
    T(185, 0.13, { vol: 0.26, delay: 0.2, type: 'sine', slide: 105, attack: 0.002 });
    T(410, 0.06, { vol: 0.1, delay: 0.2, type: 'triangle', slide: 300, attack: 0.001 });
    a.noise(0.035, { vol: 0.16, delay: 0.2, type: 'lowpass', from: 1900, to: 400 });
    voice(a, { env: [[0, 0], [0.2, 0.13], [0.8, 0.07], [1.3, 0]], cut: [[0, 900], [1.3, 420]], filter: 'bandpass', q: 0.9, trem: [9, 0.03], delay: 0.24 });
  },
  // みし、みし → すぽ（土が こぼれる）
  c19a_hiku: (a, T) => {
    const k = vary(0.12);
    for (const [d, v] of [[0, 0.1], [0.13, 0.13], [0.25, 0.17]]) voice(a, { env: [[0, 0], [0.012, v], [0.07, 0]], cut: [[0, 720 * k], [0.07, 1250 * k]], filter: 'bandpass', q: 1.8, delay: d });
    T(180 * k, 0.1, { vol: 0.17, delay: 0.37, type: 'sine', slide: 330 * k, attack: 0.003 });
    a.noise(0.09, { vol: 0.17, delay: 0.37, type: 'lowpass', from: 1500, to: 350 });
    for (let i = 0; i < 4; i++) a.noise(0.025, { vol: 0.045, delay: 0.5 + i * 0.07 + Math.random() * 0.03, type: 'bandpass', from: 1700, to: 1000, q: 1.2 });
  },
  // 急に 強く なって、引いて いく
  c19a_zaa: (a) => {
    voice(a, { env: [[0, 0], [0.35, 0.3], [1.7, 0.24], [3.6, 0]], cut: [[0, 1300], [0.5, 2600], [3.6, 1100]], filter: 'bandpass', q: 0.5 });
    voice(a, { env: [[0, 0], [0.5, 0.26], [1.8, 0.2], [3.4, 0]], cut: [[0, 260], [0.6, 520], [3.4, 240]], q: 0.6 });
    voice(a, { env: [[0, 0], [0.4, 0.045], [1.5, 0.035], [2.9, 0]], cut: [[0, 5200], [2.9, 4200]], filter: 'bandpass', q: 0.7, trem: [19, 0.015] });
  },
  // すう（吸う）→ 間 → ふう。小さな 人の 息
  c19a_neiki: (a) => {
    const k = vary(0.06);
    voice(a, { env: [[0, 0], [0.7, 0.1], [1.1, 0.055], [1.25, 0]], cut: [[0, 900 * k], [1.25, 1500 * k]], filter: 'bandpass', q: 1.5 });
    voice(a, { env: [[0, 0], [0.25, 0.135], [0.8, 0.065], [1.6, 0]], cut: [[0, 1050 * k], [1.6, 560 * k]], filter: 'bandpass', q: 1.3, delay: 1.6 });
  },
  c19a_gi: (a) => {
    const k = vary(0.06);
    wood(a, { f: [[0, 38 * k], [0.3, 57 * k], [0.7, 47 * k]], env: [[0, 0], [0.1, 0.45], [0.35, 0.22], [0.55, 0.3], [0.7, 0]], body: 440 * k });
  },
  c19a_shizuku: (a) => {
    const f = 660 * vary(0.05);
    drop(a, { f, vol: 0.16, len: 0.1 });
    drop(a, { f: f * 1.02, delay: 0.17, vol: 0.045, len: 0.1 }); // 水の 部屋の ひびき
    drop(a, { f: f * 0.99, delay: 0.36, vol: 0.018, len: 0.1 });
  },
  c19a_tarai: (a, T) => ring(a, T, UTSUWA19.tarai, [[1, 1, 0.5], [2, 0.75, 0.42], [3.1, 0.3, 0.2], [4.6, 0.12, 0.1]], 0.14, 0.08), // どん（2つめの 音は 小さな スピーカーの ため）
  c19a_nabe: (a, T) => ring(a, T, UTSUWA19.nabe, [[1, 1, 0.26], [2.41, 0.45, 0.2], [3.87, 0.28, 0.12], [5.9, 0.12, 0.06]], 0.13, 0.08), // た（鉄）
  c19a_wan: (a, T) => ring(a, T, UTSUWA19.wan, [[1, 1, 0.3], [2.63, 0.3, 0.12], [4.4, 0.1, 0.05]], 0.11, 0.06), // とん（焼き物）
  c19a_bin: (a, T) => ring(a, T, UTSUWA19.bin, [[1, 1, 0.75], [2.76, 0.22, 0.3], [5.4, 0.06, 0.1]], 0.09, 0.03), // ぴん（ガラス）
};
export const C19A_SFX_IDS = Object.keys(SFX_C19A);
