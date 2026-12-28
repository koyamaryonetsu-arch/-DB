// 第6部 第1章 第1幕の 場面の 音（こうかおん。audio.js の sfx() が ここを 見る。台本の ['sfx', 名前]）※ ネタバレ注意
//   c18a_fuura … 大きな 鳥の 声（3秒。長く、低い。ミ → シ へ 上がって、止まる）
//   c18a_call … 遠くで 船が 名前を 呼ぶ 鐘（とても 遠い。1つ。レ ＝ この 部の「元の 音」。曲の ふしは、この 音の となりで 止まって いる）
//   c18a_bell … 重なった 山の どこかの 船の 鐘（ゆれて、かたむいて 鳴る）
//   c18a_creak … きしみ（1つ）・c18a_creak_all … 山 ぜんたいが きしむ（3秒）
//   c18a_drag … いかりを 引きずる（ずる、ずる）・c18a_anchor … 下ろす（どん）・c18a_haul … 鎖を 引き上げる
//   c18a_flap … 布が 先に はためく（突風の 1秒 前）・c18a_gust … 突風・c18a_inhale … 大きな 口が 息を すう・c18a_exhale … 長い 息
//   c18a_cloth … ばさ・c18a_reel … 糸巻きが からから・c18a_rin … 奥の 鈴が 一度だけ
//
// audio.tone・audio.noise は「すぐ 大きく → 消える」だけなので、ふくらむ 音・こすれる 音は ここの 小さな 道具で 作る（どれも 4秒 いないに 止まる）

// ふくらみ: points … [[秒, 大きさ], …]
function shape(param, t, points) {
  param.setValueAtTime(points[0][1], t + points[0][0]);
  for (const [s, v] of points.slice(1)) param.linearRampToValueAtTime(v, t + s);
}
// 声・こすれ: 波（または ざあざあ）→ フィルター → 大きさ。f・env・cut は [[秒, 値], …]
export function voice(a, { type = 'sawtooth', f = null, env, cut = null, filter = 'lowpass', q = 1, delay = 0, vib = null, trem = null }) {
  const ctx = a.ctx;
  if (!ctx) return;
  const t = ctx.currentTime + delay, end = env[env.length - 1][0];
  let src;
  if (f) {
    src = ctx.createOscillator();
    src.type = type;
    shape(src.frequency, t, f);
  } else {
    src = ctx.createBufferSource();
    src.buffer = a.noiseBuf;
    src.loop = true;
  }
  const g = ctx.createGain();
  g.gain.value = 0;
  shape(g.gain, t, env);
  let head = src;
  if (cut) {
    const fl = ctx.createBiquadFilter();
    fl.type = filter;
    fl.Q.value = q;
    shape(fl.frequency, t, cut);
    src.connect(fl);
    head = fl;
  }
  head.connect(g);
  g.connect(a.sfxGain);
  // ゆれ: vib … 音の 高さ（はやさ Hz・はば Hz）、trem … 大きさ
  for (const [x, to] of [[vib, f && src.frequency], [trem, g.gain]]) {
    if (!x || !to) continue;
    const o = ctx.createOscillator(), d = ctx.createGain();
    o.frequency.value = x[0];
    d.gain.value = 0;
    shape(d.gain, t, [[0, 0], [end * 0.4, x[1]], [end, 0]]);
    o.connect(d);
    d.connect(to);
    o.start(t);
    o.stop(t + end + 0.05);
  }
  src.start(t);
  src.stop(t + end + 0.05);
}
// 鐘: 倍音ごとに 長さが ちがう。hard … たたいた 時の かたさ
const bell = (T, f, { vol = 0.12, len = 3, delay = 0, hard = 1, attack = 0.004 } = {}) => {
  for (const [r, v, d] of [[0.5, 0.45, 1], [1, 1, 0.9], [1.19, 0.4, 0.62], [1.5, 0.22, 0.5], [2, 0.4 * hard, 0.42], [2.74, 0.24 * hard, 0.24], [3.76, 0.12 * hard, 0.14]]) T(f * r, len * d, { vol: vol * v, delay, type: 'sine', attack });
};
// 木が こすれて 鳴る（低い のこぎり波の ひと山ずつが、木の ひびきを たたく）
const creak = (a, { delay = 0, len = 0.8, f0 = 34, f1 = 62, body = 620, vol = 1.3 } = {}) => {
  const env = [[0, 0], [len * 0.12, vol], [len * 0.45, vol * 0.55], [len * 0.75, vol * 0.9], [len, 0]];
  const f = [[0, f0], [len * 0.4, f1], [len * 0.7, f1 * 0.8], [len, f1 * 1.25]];
  voice(a, { f, env, cut: [[0, body * 0.8], [len, body * 1.2]], filter: 'bandpass', q: 7, delay });
  voice(a, { f, env: env.map(([s, v]) => [s, v * 0.6]), cut: [[0, body * 2.1], [len, body * 2.6]], filter: 'bandpass', q: 9, delay });
};
const thud = (a, T, { delay = 0, vol = 1 } = {}) => {
  T(84, 0.7, { vol: 0.42 * vol, delay, type: 'triangle', slide: 34, attack: 0.004 });
  a.noise(0.35, { vol: 0.34 * vol, delay, type: 'lowpass', from: 900, to: 90 });
};
const iron = (T, { delay = 0, vol = 1, f = 196 } = {}) => { for (const [r, v, d] of [[1, 1, 1.1], [1.47, 0.7, 0.8], [2.09, 0.55, 0.6], [2.56, 0.4, 0.4], [3.9, 0.25, 0.2]]) T(f * r, d, { vol: 0.09 * v * vol, delay, type: 'triangle', attack: 0.002 }); };
const chain = (a, T, n, gap, { delay = 0, vol = 1 } = {}) => { for (let i = 0; i < n; i++) { const t = delay + i * gap + (i % 3) * 0.013; T(1240 + (i % 4) * 170, 0.07, { vol: 0.035 * vol, delay: t, type: 'triangle', attack: 0.002 }); a.noise(0.04, { vol: 0.07 * vol, delay: t, type: 'bandpass', from: 2600, to: 1500, q: 2 }); } };
const scrape = (a, delay, len, vol = 1) => {
  voice(a, { env: [[0, 0], [len * 0.2, 0.42 * vol], [len * 0.7, 0.3 * vol], [len, 0]], cut: [[0, 260], [len * 0.5, 420], [len, 240]], filter: 'bandpass', q: 1.2, delay, trem: [19, 0.12 * vol] });
  voice(a, { f: [[0, 46], [len, 38]], env: [[0, 0], [len * 0.2, 0.16 * vol], [len, 0]], cut: [[0, 500], [len, 300]], q: 1, delay });
};

export const SFX_C18A = {
  // 164.8（ミ）→ 246.9（シ）。上がって、元へ もどらずに 消える
  c18a_fuura: (a) => {
    const f = [[0, 150], [0.5, 164.8], [1.3, 185], [2.0, 246.9], [3.0, 243]];
    const env = [[0, 0], [0.45, 0.15], [1.2, 0.2], [2.2, 0.19], [2.7, 0.09], [3.05, 0]];
    voice(a, { f, env, cut: [[0, 420], [1.6, 900], [3.05, 520]], q: 1.8, vib: [4.6, 3.2] });
    voice(a, { type: 'triangle', f: f.map(([s, v]) => [s, v / 2]), env: env.map(([s, v]) => [s, v * 0.9]) });
    voice(a, { type: 'triangle', f: f.map(([s, v]) => [s, v * 2.003]), env: env.map(([s, v]) => [s, v * 0.24]), vib: [4.6, 6] });
    voice(a, { env: env.map(([s, v]) => [s, v * 0.3]), cut: [[0, 500], [1.8, 1200], [3.05, 700]], filter: 'bandpass', q: 2 }); // 息
    for (const [d, v] of [[0.42, 0.16], [0.86, 0.07]]) voice(a, { type: 'triangle', f, env: env.map(([s, x]) => [s, x * v]), delay: d }); // 遠くの かべに ひびく
  },
  c18a_call: (a, T) => { bell(T, 293.66, { vol: 0.075, len: 3.4, hard: 0.25, attack: 0.03 }); bell(T, 293.66, { vol: 0.026, len: 2.8, delay: 0.48, hard: 0, attack: 0.06 }); },
  c18a_bell: (a, T) => { bell(T, 415, { vol: 0.1, len: 2.4 }); bell(T, 415, { vol: 0.045, len: 1.8, delay: 0.62 }); bell(T, 415, { vol: 0.07, len: 2, delay: 1.05 }); },
  c18a_creak: (a) => creak(a),
  c18a_creak_all: (a) => {
    creak(a, { len: 1.5, f0: 22, f1: 38, body: 330, vol: 1.3 });
    creak(a, { delay: 0.7, len: 1.1, f0: 36, f1: 58, body: 700, vol: 0.8 });
    creak(a, { delay: 1.5, len: 1.5, f0: 27, f1: 34, body: 420, vol: 1.1 });
    voice(a, { env: [[0, 0], [0.8, 0.26], [2.2, 0.2], [3.1, 0]], cut: [[0, 90], [1.5, 180], [3.1, 80]] });
  },
  c18a_drag: (a, T) => { scrape(a, 0, 0.75); scrape(a, 0.95, 0.9, 0.9); chain(a, T, 7, 0.21, { delay: 0.1, vol: 0.8 }); },
  c18a_anchor: (a, T) => { thud(a, T, { vol: 0.8 }); iron(T, { f: 147 }); chain(a, T, 5, 0.06, { delay: 0.12 }); },
  c18a_haul: (a, T) => { chain(a, T, 11, 0.125, { vol: 1.3 }); creak(a, { len: 1.3, f0: 30, f1: 74, body: 540, vol: 1.1 }); },
  c18a_flap: (a) => { for (let i = 0; i < 6; i++) a.noise(0.09, { vol: 0.3 + i * 0.05, delay: i * 0.13 + (i % 2) * 0.02, type: 'bandpass', from: 900, to: 380, q: 1 }); },
  c18a_gust: (a) => { voice(a, { env: [[0, 0], [0.18, 0.5], [0.6, 0.34], [1.3, 0]], cut: [[0, 300], [0.25, 1300], [1.3, 320]], filter: 'bandpass', q: 0.9 }); voice(a, { env: [[0, 0], [0.2, 0.3], [1.1, 0]], cut: [[0, 220], [1.1, 90]] }); },
  // すう: 高く なって、ふっと 止まる ／ はく: 低く なって、長く
  c18a_inhale: (a) => { voice(a, { env: [[0, 0], [1.5, 0.36], [1.72, 0.32], [1.8, 0]], cut: [[0, 180], [1.8, 1500]], filter: 'bandpass', q: 1.6 }); voice(a, { type: 'triangle', f: [[0, 52], [1.8, 96]], env: [[0, 0], [1.5, 0.3], [1.8, 0]] }); },
  c18a_exhale: (a) => { voice(a, { env: [[0, 0], [0.5, 0.36], [1.8, 0.2], [3.4, 0]], cut: [[0, 900], [3.4, 140]], filter: 'bandpass', q: 1.1 }); voice(a, { type: 'triangle', f: [[0, 92], [3.4, 41]], env: [[0, 0], [0.6, 0.26], [3.4, 0]] }); },
  c18a_cloth: (a) => { a.noise(0.13, { vol: 0.5, type: 'bandpass', from: 1300, to: 420, q: 0.8 }); a.noise(0.22, { vol: 0.28, delay: 0.1, type: 'lowpass', from: 900, to: 200 }); },
  c18a_reel: (a, T) => { for (let i = 0, t = 0; i < 14; i++, t += 0.1 - i * 0.003) { T(760 + (i % 2) * 90, 0.03, { vol: 0.13 * (1 - i / 17), delay: t, type: 'triangle', attack: 0.002 }); a.noise(0.02, { vol: 0.13 * (1 - i / 17), delay: t, type: 'bandpass', from: 2200, to: 1400, q: 2 }); } },
  c18a_rin: (a, T) => { for (const [r, v, d] of [[1, 1, 1.4], [2.41, 0.35, 0.7], [3.9, 0.2, 0.35]]) T(1760 * r, d, { vol: 0.05 * v, type: 'sine', attack: 0.003 }); },
};
export const C18A_SFX_IDS = Object.keys(SFX_C18A);
