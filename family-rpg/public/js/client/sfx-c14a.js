// 第4部 第3章 第1幕 F班: 笛ふきの ボス戦の 前ぶれの 合図（こうかおん。audio.js の sfx() が ここを 見る）
// 「どの 曲を ふきはじめたか」が 耳だけでも 分かる ように、はやさ・高さの 動き・音の 質を 3つとも かえる。
//   c14_cue_march   … 行進: みじかく きれた 同じ 音の くり返し（タッカ タッタ ター・ター）が 上る ＋ 小だいこ。かたい 音
//   c14_cue_lullaby … 子守歌: ゆっくり つながった 長い 音（ターラ ターラ ラー）が ゆれて 下がる。たいこ なし・やわらかい 音
//   c14_cue_dance   … おどり: 高い 所から とびはねる 3・3・2 ＋ 手びょうし 2つ。さいごに ピロッと 上がる
// ふしは 曲 c14_piper の それぞれの 区切りの はじめ（MARCH_MOTIF・LULLABY_MOTIF・DANCE_MOTIF）と 同じ。曲と 同じ ニ短調で、曲は キーを かえない ので にごらない
import { MARCH_MOTIF, LULLABY_MOTIF, DANCE_MOTIF, MARCH_RHYTHM, LULLABY_RHYTHM, DANCE_RHYTHM } from './audio-c14a.js';

const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
// 合図の 設計: root … はじめの 音（MIDI）・step … 16分 1つの 秒・gate … 音の 長さの わりあい・attack … 立ち上がり
export const CUES = {
  c14_cue_march: { root: 74, step: 0.075, gate: 0.6, attack: 0.004, motif: MARCH_MOTIF, rhythm: MARCH_RHYTHM },
  c14_cue_lullaby: { root: 81, step: 0.062, gate: 1.25, attack: 0.05, motif: LULLABY_MOTIF, rhythm: [6, 2, 6, 2, 10] },
  c14_cue_dance: { root: 86, step: 0.058, gate: 0.8, attack: 0.008, motif: DANCE_MOTIF, rhythm: DANCE_RHYTHM },
};
// 合図の 音の ならび（[はじまりの 秒, 高さ MIDI, 長さの 秒]）
export function cueNotes(id) {
  const c = CUES[id];
  let t = 0;
  return c.motif.map((x, i) => {
    const o = [t, c.root + x, c.rhythm[i] * c.step * c.gate];
    t += c.rhythm[i] * c.step;
    return o;
  });
}
export const cueSeconds = (id) => Math.max(...cueNotes(id).map(([t, , d]) => t + d));
export { LULLABY_RHYTHM };

export const SFX_C14A = {
  c14_cue_march: (a, T) => {
    for (const [t, m, d] of cueNotes('c14_cue_march')) {
      T(hz(m), d, { vol: 0.2, delay: t, type: 'square', attack: 0.004 });
      T(hz(m + 12), d, { vol: 0.12, delay: t, type: 'triangle', attack: 0.004 });
      // 小だいこ
      a.noise(0.06, { vol: 0.15, delay: t, type: 'highpass', from: 1800, to: 2600 });
    }
  },
  c14_cue_lullaby: (a, T) => {
    for (const [t, m, d] of cueNotes('c14_cue_lullaby')) {
      T(hz(m), d, { vol: 0.22, delay: t, type: 'sine', attack: 0.05 });
      T(hz(m) * 1.004, d, { vol: 0.12, delay: t, type: 'triangle', attack: 0.06 });
    }
  },
  c14_cue_dance: (a, T) => {
    const ns = cueNotes('c14_cue_dance');
    for (const [t, m, d] of ns) {
      T(hz(m), d, { vol: 0.36, delay: t, type: 'triangle', attack: 0.008 });
      T(hz(m + 12), d * 0.7, { vol: 0.09, delay: t, type: 'sine', attack: 0.008 });
    }
    // 手びょうし（3・3・2 の「2」の 所）
    for (const i of [2, 5]) a.noise(0.07, { vol: 0.34, delay: ns[i][0], type: 'bandpass', from: 1500, to: 1100, q: 1.2 });
    // ピロッ
    const [t, m] = ns[5];
    T(hz(m + 4), 0.05, { vol: 0.24, delay: t + 0.1, type: 'triangle' });
    T(hz(m + 9), 0.16, { vol: 0.28, delay: t + 0.15, type: 'triangle' });
  },
};
export const C14A_CUE_IDS = Object.keys(SFX_C14A);
