// 第6部 第2章 第2幕の 場面と 戦いの 音（audio.js の sfx() が ここを 見る。台本の ['sfx', 名前]）※ ネタバレ注意（docs/part6-c19b.md の 9）
//   人の 声に なる 音は 作らない: くしゃみ・笑い・歌・大声は、息（ざあざあ）と 楽器の 形で
//   帰る 音（70秒の 場面）: yuki・ichi・kiteki・kazoe・namonai・kushami・ishi（ishi_mijika）・hikaru
//   しかけ: rin・ashi・ita・wareru・hashi・fuigo・owari ／ 人の 手もと: pan・zuru・wan・hibashi・te・kieru・tsuku・onaka・warau・uta・oogoe・kogoe ／ 遠い 木・結晶: ki・naru
//   戦い（だれも よばなくて よい。audio-scene.js が 状態から 鳴らす）: kasanaru・kasanaru2・kasanaru3・mimi・kaeru・aogu・haze・seki
import { voice } from './sfx-c18a.js';

const vary = (d) => 1 + (Math.random() * 2 - 1) * d; // 毎回 少しだけ ちがう
const puff = (a, { delay = 0, vol = 0.2, len = 0.3, from = 1200, to = 700, q = 1, up = 0.15 } = {}) => voice(a, { env: [[0, 0], [len * up, vol], [len * 0.5, vol * 0.4], [len, 0]], cut: [[0, from], [len, to]], filter: 'bandpass', q, delay });
// 結晶: すんだ 音と、少し ずれた 上の 音
const salt = (T, f, { vol = 0.1, len = 0.8, delay = 0 } = {}) => { for (const [r, v, d] of [[1, 1, 1], [2.41, 0.28, 0.5], [4.2, 0.08, 0.25]]) T(f * r, len * d, { vol: vol * v, type: 'sine', attack: 0.003, delay }); };
// 板・戸
const knock = (a, T, { f = 190, vol = 0.2, delay = 0, len = 0.1 } = {}) => { T(f, len, { vol, delay, type: 'sine', slide: f * 0.6, attack: 0.002 }); T(f * 2.3, len * 0.5, { vol: vol * 0.45, delay, type: 'triangle', slide: f * 1.7, attack: 0.001 }); a.noise(0.03, { vol: vol * 0.6, delay, type: 'lowpass', from: 1700, to: 400 }); };
const tick = (T, { f = 1900, vol = 0.07, delay = 0 } = {}) => T(f, 0.045, { vol, delay, type: 'triangle', slide: f * 0.8, attack: 0.001 }); // はし
const lid = (T, delay, vol) => { for (const [r, v, d] of [[1, 1, 0.3], [2.76, 0.4, 0.16], [5.1, 0.14, 0.08]]) T(620 * r, d, { vol: vol * v, type: 'sine', attack: 0.002, delay }); }; // なべの ふた
const pipe = (a, notes, { vol = 0.08, type = 'triangle', dark = 1500, delay = 0, air = 0.3 } = {}) => { // 笛・鼻歌: [高さ, 長さ] を つなげて（やわらかい 波 ＋ 息）
  let t = delay;
  for (const [f, len] of notes) {
    if (f) {
      voice(a, { type, f: [[0, f * 0.985], [0.05, f], [len, f * 0.995]], env: [[0, 0], [0.05, vol], [len * 0.7, vol * 0.75], [len, 0]], cut: [[0, dark], [len, dark * 0.8]], vib: [5, f * 0.006], delay: t });
      voice(a, { env: [[0, 0], [0.06, vol * air], [len, 0]], cut: [[0, f * 2], [len, f * 2]], filter: 'bandpass', q: 5, delay: t });
    }
    t += len;
  }
};
const step = (a, T, delay, vol) => { T(120, 0.07, { vol: vol * 0.7, delay, type: 'sine', slide: 70, attack: 0.003 }); a.noise(0.05, { vol, delay, type: 'bandpass', from: 900, to: 380, q: 0.8 }); }; // くつ
const cough = (a, delay, vol) => { puff(a, { delay, vol, len: 0.13, from: 900, to: 420, up: 0.06 }); puff(a, { delay: delay + 0.17, vol: vol * 0.7, len: 0.16, from: 800, to: 380, up: 0.06 }); }; // せき（息だけ）
const giggle = (a, T, delay, k) => { puff(a, { delay, vol: 0.11 * k, len: 0.13, from: 1500, to: 1000, q: 1.6, up: 0.2 }); T(1568 * (1 + 0.12 * k), 0.35, { vol: 0.022 * k, delay: delay + 0.02, type: 'sine', attack: 0.004 }); };
const HUM = [[220, 0.55], [262, 0.55], [294, 0.9], [262, 0.45], [220, 0.45], [196, 1]]; // 石の 中の 鼻歌
const FIVE = [987.77, 1108.73, 1244.51, 1479.98, 1661.22]; // 曲 c19_oto と 同じ 5つの 音（ロ・嬰ハ・嬰ニ・嬰ヘ・嬰ト）
const pick = (l) => l[Math.min(l.length - 1, Math.floor(Math.random() * l.length))];
const pile = (a, T, n) => { const f = 370; for (let i = 0; i < n; i++) { salt(T, f * [1, 1.5, 2][i], { vol: 0.085, len: 0.42 + i * 0.12, delay: i * 0.07 }); T(f * [1, 1.5, 2][i] * 1.006, 0.4, { vol: 0.035, delay: i * 0.07, type: 'triangle', attack: 0.004 }); } if (n > 2) voice(a, { type: 'triangle', f: [[0, 185], [0.9, 185]], env: [[0, 0], [0.12, 0.12], [0.9, 0]], trem: [11, 0.05] }); };

const RAW = {
  // ───── 帰る 音 ─────
  c19b_yuki: (a, T) => [0.15, 0.92, 1.66, 2.42, 3.2].forEach((d, i) => { // ぎゅ、ぎゅ（5歩。さいごは 止まる ので 短い）
    const k = vary(0.08), v = i === 4 ? 0.13 : 0.18;
    voice(a, { env: [[0, 0], [0.05, v], [0.16, v * 0.7], [0.3, 0]], cut: [[0, 700 * k], [0.12, 1700 * k], [0.3, 900 * k]], filter: 'bandpass', q: 1.4, trem: [38, v * 0.35], delay: d });
    T(95 * k, 0.12, { vol: 0.09, delay: d + 0.02, type: 'sine', slide: 60, attack: 0.01 });
  }),
  c19b_ichi: (a, T) => { // まわりの 音 market と 同じ 道具で（ざわざわ・短い 三角の 音・ときどき ちりん）。近づいて、遠くなる
    voice(a, { env: [[0, 0], [2.2, 0.2], [3.4, 0.17], [6, 0]], cut: [[0, 480], [2.6, 820], [6, 380]], filter: 'bandpass', q: 0.9, trem: [3.1, 0.05] });
    for (let i = 0; i < 26; i++) { const t = 0.3 + i * 0.2 + Math.random() * 0.1, near = Math.sin((Math.min(t, 5.6) / 5.6) * Math.PI), f = 210 + Math.random() * 250; T(f, 0.09 + Math.random() * 0.08, { vol: 0.012 + 0.05 * near, delay: t, type: 'triangle', slide: f * (0.8 + Math.random() * 0.4), attack: 0.01 }); }
    for (const t of [1.9, 3.3]) T(2500, 0.5, { vol: 0.02, delay: t, type: 'sine', attack: 0.003 });
  },
  c19b_kiteki: (a) => { // ほおおおう（三つの 管。だんだん 低く、暗く ＝ 遠くなる）
    for (const [f, v] of [[349.2, 0.085], [440, 0.07], [523.3, 0.055]]) voice(a, { type: 'triangle', f: [[0, f * 0.9], [0.22, f], [2.6, f], [4.9, f * 0.94]], env: [[0, 0], [0.25, v], [1.9, v * 0.9], [3.2, v * 0.35], [4.9, 0]], cut: [[0, 2200], [2, 1900], [4.9, 500]], vib: [4.5, 2.5] });
    voice(a, { env: [[0, 0], [0.12, 0.13], [0.5, 0.07], [2.2, 0.05], [4.6, 0]], cut: [[0, 2400], [4.6, 700]], filter: 'bandpass', q: 0.8 });
  },
  c19b_kazoe: (a) => pipe(a, [[587, 0.28], [698, 0.5], [0, 0.34], [587, 0.28], [784, 0.5], [0, 0.34], [698, 0.24], [784, 0.24], [698, 0.42], [0, 0.32], [587, 0.28], [523, 0.62]], { vol: 0.09, dark: 2300, delay: 0.1, air: 0.5 }), // 四つまで。五つめは 無い
  c19b_namonai: (a, T) => { // まばら → 早く → まばら（戸・はし・せき・くつ）
    const L = [[0.2, 'to'], [1.6, 'ha'], [1.78, 'ha'], [2.9, 'ku'], [3.7, 'se'], [4.4, 'ha'], [4.8, 'to'], [5.15, 'ku'], [5.45, 'ha'], [5.6, 'ha'], [5.85, 'ku'], [6.1, 'se'], [6.4, 'to'], [6.6, 'ha'], [6.8, 'ku'], [7.05, 'ha'], [7.35, 'to'], [7.8, 'ku'], [8.4, 'ha'], [9.2, 'se'], [10.2, 'ku'], [10.55, 'ku'], [11.5, 'to']];
    for (const [t, k] of L) { const v = 0.75 + Math.random() * 0.4; if (k === 'to') knock(a, T, { f: 170 * vary(0.1), vol: 0.17 * v, delay: t, len: 0.14 }); else if (k === 'ha') tick(T, { f: 1800 * vary(0.12), vol: 0.07 * v, delay: t }); else if (k === 'ku') step(a, T, t, 0.15 * v); else cough(a, t, 0.13 * v); }
  },
  c19b_kushami: (a, T) => { // すっ（吸う）→ ぷしゅ
    voice(a, { env: [[0, 0], [0.2, 0.08], [0.25, 0]], cut: [[0, 900], [0.25, 2100]], filter: 'bandpass', q: 1.4 });
    voice(a, { env: [[0, 0], [0.012, 0.32], [0.09, 0.13], [0.3, 0]], cut: [[0, 2900], [0.3, 1000]], filter: 'bandpass', q: 0.8, delay: 0.29 });
    T(230, 0.1, { vol: 0.1, delay: 0.29, type: 'triangle', slide: 120, attack: 0.004 });
  },
  c19b_ishi: (a, T) => { pipe(a, [...HUM, [0, 0.35], ...HUM.slice(0, 3)], { vol: 0.085, dark: 620, delay: 0.3, air: 0.2 }); lid(T, 7.2, 0.06); lid(T, 7.36, 0.035); giggle(a, T, 8.6, 0.9); giggle(a, T, 8.8, 1.1); }, // 笑いかけて、止まる
  c19b_ishi_mijika: (a, T) => { pipe(a, HUM, { vol: 0.085, dark: 620, delay: 0.15, air: 0.2 }); lid(T, 4.4, 0.06); lid(T, 4.55, 0.035); giggle(a, T, 5.3, 0.9); giggle(a, T, 5.5, 1.1); },
  c19b_hikaru: (a, T) => { const f = pick(FIVE); salt(T, f, { vol: 0.075, len: 1.15 }); T(f * 1.004, 1, { vol: 0.03, type: 'sine', attack: 0.12 }); },

  // ───── しかけ ─────
  c19b_rin: (a, T) => { salt(T, 740, { vol: 0.1, len: 0.8 }); T(743.5, 0.75, { vol: 0.06, type: 'sine', attack: 0.004 }); },
  c19b_ashi: (a, T) => { const k = vary(0.08); a.noise(0.06, { vol: 0.07, type: 'bandpass', from: 1500 * k, to: 800, q: 1.2 }); T(1244 * k, 0.12, { vol: 0.018, type: 'sine', attack: 0.004 }); },
  c19b_ita: (a, T) => { voice(a, { f: [[0, 52], [0.3, 78]], env: [[0, 0], [0.05, 0.28], [0.3, 0]], cut: [[0, 480], [0.3, 700]], filter: 'bandpass', q: 5 }); knock(a, T, { f: 160, vol: 0.24, delay: 0.32, len: 0.16 }); },
  c19b_wareru: (a, T) => { [0, 0.05, 0.12, 0.17, 0.26].forEach((d, i) => { a.noise(0.05, { vol: 0.13 - i * 0.015, delay: d, type: 'bandpass', from: 2300 * vary(0.2), to: 1100, q: 1.6 }); T(1500 * vary(0.25), 0.09, { vol: 0.025, delay: d, type: 'sine', attack: 0.002 }); }); puff(a, { delay: 0.3, vol: 0.2, len: 0.38, from: 520, to: 240, q: 0.7 }); }, // ぱりぱり → ふわっと 塩の 上
  c19b_hashi: (a, T) => { const f = pick(FIVE); salt(T, f / 2, { vol: 0.075, len: 0.3 }); a.noise(0.03, { vol: 0.05, type: 'bandpass', from: 2600, to: 1800, q: 1.5 }); },
  c19b_owari: (a, T) => { const f = pick(FIVE) * vary(0.006); salt(T, f, { vol: 0.032, len: 0.48 }); },
  c19b_fuigo: (a) => { // ぎ → ごう
    voice(a, { f: [[0, 40], [0.22, 62]], env: [[0, 0], [0.05, 0.22], [0.22, 0]], cut: [[0, 420], [0.22, 560]], filter: 'bandpass', q: 5 });
    voice(a, { env: [[0, 0], [0.2, 0.42], [0.55, 0.28], [1.1, 0]], cut: [[0, 260], [0.28, 850], [1.1, 240]], q: 0.8, delay: 0.1 });
    voice(a, { type: 'triangle', f: [[0, 74], [0.3, 112], [1, 66]], env: [[0, 0], [0.2, 0.2], [1, 0]], delay: 0.1 });
  },

  // ───── 手もと ─────
  c19b_pan: (a, T) => { a.noise(0.02, { vol: 0.3, type: 'bandpass', from: 1500, to: 1100, q: 0.9 }); a.noise(0.13, { vol: 0.24, delay: 0.012, type: 'bandpass', from: 1150, to: 520, q: 0.8 }); T(260, 0.07, { vol: 0.09, type: 'sine', slide: 170, attack: 0.002 }); },
  c19b_zuru: (a) => { voice(a, { env: [[0, 0], [0.18, 0.21], [0.7, 0.15], [1.05, 0.2], [1.45, 0]], cut: [[0, 520], [0.7, 780], [1.45, 460]], filter: 'bandpass', q: 1, trem: [21, 0.06] }); voice(a, { env: [[0, 0], [0.2, 0.06], [1.1, 0.05], [1.4, 0]], cut: [[0, 2600], [1.4, 2000]], filter: 'bandpass', q: 1.3, trem: [27, 0.03] }); },
  c19b_wan: (a, T) => { const k = vary(0.04); for (const [r, v, d] of [[1, 1, 0.13], [2.7, 0.35, 0.07]]) T(540 * k * r, d, { vol: 0.12 * v, type: 'sine', attack: 0.002 }); knock(a, T, { f: 210 * k, vol: 0.09, len: 0.07 }); },
  c19b_hibashi: (a, T) => { T(1340, 0.12, { vol: 0.045, type: 'triangle', attack: 0.002 }); T(3100, 0.07, { vol: 0.02, type: 'sine', attack: 0.002 }); voice(a, { env: [[0, 0], [0.05, 0.1], [0.2, 0.04], [0.32, 0]], cut: [[0, 900], [0.32, 500]], filter: 'bandpass', q: 1.2, delay: 0.14 }); puff(a, { delay: 0.45, vol: 0.2, len: 0.5, from: 640, to: 260, q: 0.7, up: 0.1 }); }, // かち → 引く → ぼふ（灰）
  c19b_te: (a) => puff(a, { vol: 0.045, len: 0.2, from: 1500, to: 900, q: 0.8, up: 0.35 }),
  c19b_kieru: (a, T) => { puff(a, { vol: 0.16, len: 0.42, from: 900, to: 260, q: 0.8, up: 0.12 }); T(300, 0.3, { vol: 0.05, type: 'sine', slide: 130, attack: 0.01 }); },
  c19b_tsuku: (a, T) => { a.noise(0.03, { vol: 0.1, type: 'bandpass', from: 2300, to: 1500, q: 1.2 }); voice(a, { env: [[0, 0], [0.12, 0.18], [0.45, 0]], cut: [[0, 300], [0.14, 850], [0.45, 420]], filter: 'bandpass', q: 0.8, delay: 0.04 }); T(210, 0.36, { vol: 0.06, delay: 0.05, type: 'sine', slide: 320, attack: 0.05 }); },
  c19b_onaka: (a) => { voice(a, { type: 'triangle', f: [[0, 96], [0.3, 150], [0.62, 104], [0.86, 172], [1.15, 118]], env: [[0, 0], [0.1, 0.26], [0.55, 0.16], [0.85, 0.24], [1.15, 0]], trem: [17, 0.12] }); voice(a, { env: [[0, 0], [0.15, 0.1], [0.8, 0.09], [1.1, 0]], cut: [[0, 260], [0.6, 420], [1.1, 230]], filter: 'bandpass', q: 3, trem: [17, 0.06] }); }, // ぐう
  c19b_warau: (a, T) => { [[0.05, 0.6], [0.32, 1], [0.54, 0.95], [0.78, 0.7]].forEach(([d, k]) => giggle(a, T, d, k)); [[0.3, 1568], [0.55, 1760], [0.8, 2093]].forEach(([d, f]) => T(f, 0.95, { vol: 0.03, delay: d, type: 'sine', attack: 0.005 })); puff(a, { delay: 1.25, vol: 0.07, len: 0.6, from: 1100, to: 600, up: 0.3 }); }, // 息が 四つ、小さな 鈴、ふう
  c19b_uta: (a) => pipe(a, [[523, 0.4], [587, 0.4], [698, 0.6], [587, 0.5]], { vol: 0.05, dark: 1300, air: 0.8 }),
  c19b_oogoe: (a) => [[0, 1], [0.42, 0.32], [0.74, 0.12]].forEach(([d, k]) => { voice(a, { type: 'triangle', f: [[0, 262], [0.1, 330], [0.36, 294]], env: [[0, 0], [0.05, 0.2 * k], [0.24, 0.13 * k], [0.4, 0]], cut: [[0, 1500 * (0.4 + k * 0.6)], [0.4, 700]], delay: d }); puff(a, { delay: d, vol: 0.13 * k, len: 0.36, from: 1000, to: 600 }); }), // 管を ふいた ような 大きい 音が、原で 二度 返る
  c19b_kogoe: (a) => { voice(a, { type: 'triangle', f: [[0, 294], [0.3, 262]], env: [[0, 0], [0.06, 0.045], [0.3, 0]], cut: [[0, 900], [0.3, 600]] }); puff(a, { vol: 0.06, len: 0.5, from: 1100, to: 500 }); },

  // ───── 遠い 木・結晶 ─────
  c19b_ki: (a) => { // ふ。大きな 体が、寝返りの 前に、一つだけ
    voice(a, { env: [[0, 0], [0.5, 0.34], [1.3, 0.17], [2.9, 0]], cut: [[0, 210], [0.55, 430], [2.9, 130]], filter: 'bandpass', q: 0.9 });
    voice(a, { type: 'triangle', f: [[0, 74], [0.5, 87], [2.8, 55]], env: [[0, 0], [0.45, 0.24], [2.8, 0]] });
    voice(a, { type: 'sine', f: [[0, 148], [0.5, 174], [2.6, 110]], env: [[0, 0], [0.5, 0.1], [2.6, 0]] }); // 小さな スピーカーの ため
  },
  c19b_naru: (a) => { for (const [f, v] of [[196, 0.1], [198, 0.08], [472, 0.018]]) voice(a, { type: 'sine', f: [[0, f], [2.4, f * 0.99]], env: [[0, 0], [0.55, v], [1.05, v * 0.25], [1.5, v * 0.8], [2.4, 0]] }); }, // 吸う、はく（寝息の 形）

  // ───── 戦い ─────
  c19b_kasanaru: (a, T) => pile(a, T, 1),
  c19b_kasanaru2: (a, T) => pile(a, T, 2),
  c19b_kasanaru3: (a, T) => pile(a, T, 3),
  c19b_mimi: (a, T) => { [0, 0.09, 0.18, 0.27].forEach((d, i) => a.noise(0.05, { vol: 0.08, delay: d, type: 'bandpass', from: 1900 + i * 250, to: 1500, q: 2 })); voice(a, { type: 'sine', f: [[0, 1109], [0.9, 1115]], env: [[0, 0], [0.4, 0.05], [0.9, 0]], delay: 0.1 }); }, // かたかた（こちらを 向く）→ しん
  c19b_kaeru: (a, T) => { voice(a, { type: 'triangle', f: [[0, 185], [0.3, 370], [0.42, 277]], env: [[0, 0], [0.28, 0.14], [0.34, 0.24], [0.9, 0]], cut: [[0, 700], [0.3, 2400], [0.9, 500]] }); salt(T, 554, { vol: 0.11, len: 0.6, delay: 0.3 }); a.noise(0.2, { vol: 0.16, delay: 0.3, type: 'bandpass', from: 1500, to: 500, q: 0.8 }); },
  c19b_aogu: (a) => { puff(a, { vol: 0.24, len: 0.3, from: 480, to: 950, q: 0.8, up: 0.4 }); puff(a, { delay: 0.28, vol: 0.18, len: 0.42, from: 900, to: 360, q: 0.8, up: 0.25 }); },
  c19b_haze: (a, T) => { T(150, 0.2, { vol: 0.26, type: 'sine', slide: 62, attack: 0.002 }); a.noise(0.16, { vol: 0.26, type: 'bandpass', from: 1700, to: 500, q: 0.7 }); [0.1, 0.19, 0.25, 0.37, 0.5].forEach((d) => a.noise(0.025, { vol: 0.1 * vary(0.4), delay: d, type: 'bandpass', from: 2300 * vary(0.3), to: 1300, q: 1.8 })); },
  c19b_seki: (a) => [[0, 1], [0.24, 0.8], [0.52, 0.9]].forEach(([d, k]) => { puff(a, { delay: d, vol: 0.28 * k, len: 0.2, from: 620, to: 260, q: 0.9, up: 0.06 }); voice(a, { type: 'triangle', f: [[0, 130], [0.16, 84]], env: [[0, 0], [0.012, 0.2 * k], [0.16, 0]], delay: d }); }), // ぼふ、ぼふ（灰が まう）
};
// 大きさの そろえ: 測って きめた 倍（書いて いない 音は 1）。小さな 出口を 1つ はさむだけ
const LEVEL = { c19b_ki: 0.5, c19b_naru: 0.45, c19b_onaka: 0.6, c19b_kaeru: 0.75, c19b_fuigo: 0.75, c19b_oogoe: 0.85, c19b_wareru: 1.7, c19b_pan: 2.2, c19b_aogu: 2.2, c19b_hibashi: 1.5, c19b_yuki: 1.3, c19b_zuru: 1.3 };
const through = (a, k) => { // 同じ audio で、音の 出る 所だけ 小さな 出口に
  if (!a.ctx) return a;
  const g = a.ctx.createGain(), b = Object.create(a);
  g.gain.value = k;
  g.connect(a.sfxGain);
  Object.defineProperty(b, 'sfxGain', { value: g });
  return b;
};
export const SFX_C19B = Object.fromEntries(Object.entries(RAW).map(([id, fn]) => [id, (a, T) => { const k = LEVEL[id]; if (!k) return fn(a, T); const b = through(a, k); return fn(b, (...x) => (b.tone ? b.tone(...x) : T(...x))); }]));
export const C19B_SFX_IDS = Object.keys(SFX_C19B);
