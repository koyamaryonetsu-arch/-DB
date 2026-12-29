// 楽器・たいこの 1音が 作る ノードと 時間の 予約を ぜんぶ 書き出して 短い しるし（hash）に する。audio-c18d.test.js が 前の 記録と くらべる
//   わざと 楽器の 音を 変えた 時だけ、記録（audio-voices-before-c18d.json）を 書きなおす:  node test/audio-voices-record.mjs > test/audio-voices-before-c18d.json
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

function fakeCtx(log) {
  let n = 0;
  const node = (kind) => {
    const id = `${kind}${n++}`;
    return new Proxy({ id }, {
      get(o, k) {
        if (k in o || typeof k !== 'string') return o[k];
        if (['gain', 'frequency', 'detune', 'Q', 'pan', 'playbackRate'].includes(k)) {
          return (o[k] = new Proxy({ id: `${id}.${k}` }, {
            get: (p, m) => (m in p || typeof m !== 'string' ? p[m] : (...a) => { log.push([p.id, m, ...a.map((x) => (typeof x === 'number' ? +x.toPrecision(10) : [...x].map((y) => +y.toPrecision(6))))]); }),
            set: (p, m, v) => { log.push([p.id, m, +v.toPrecision(10)]); p[m] = v; return true; },
          }));
        }
        return (...a) => { log.push([id, k, ...a.map((x) => x?.id ?? (typeof x === 'number' ? +x.toPrecision(10) : x?.re ? [...x.re, ...x.im].map((y) => +y.toPrecision(6)) : typeof x))]); return a[0]; };
      },
      set(o, k, v) { log.push([id, k, typeof v === 'object' ? 'object' : v]); o[k] = v; return true; },
    });
  };
  return {
    currentTime: 0, sampleRate: 8000, destination: node('dest'),
    createBuffer: (ch, len) => { const d = Array.from({ length: ch }, () => new Float32Array(len)); return { length: len, getChannelData: (i) => d[i] }; },
    createPeriodicWave: (re, im) => ({ re, im }),
    ...Object.fromEntries(['Gain', 'Oscillator', 'BiquadFilter', 'BufferSource', 'StereoPanner', 'Convolver', 'WaveShaper', 'DynamicsCompressor', 'Delay'].map((k) => [`create${k}`, () => node(k)])),
  };
}
export function recordVoices(MusicEngine, voices, drums) {
  const run = (play) => {
    const log = [], ctx = fakeCtx(log), eng = new MusicEngine(ctx, ctx.destination, { offline: true, seed: 1 });
    eng.ensureBus?.();
    log.length = 0;
    play(eng, ctx.createGain());
    return `${log.length} ${createHash('sha256').update(JSON.stringify(log)).digest('hex').slice(0, 16)}`;
  };
  return {
    voices: Object.fromEntries(voices.map((v) => [v, run((e, d) => { for (const f of [82.4, 440, 1760]) for (const [dur, o] of [[0.12, {}], [1.5, { leg: true }], [0.5, { light: true, night: true }]]) e.voice(f, 1, dur, v, 0.2, d, o); })])),
    drums: Object.fromEntries(drums.map((k) => [k, run((e, d) => { e.drum(k, 1, 0.3, d); e.drum(k, 2, 0.8, d); })])),
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = pathToFileURL(`${process.argv[2] || 'public/js/client'}/`);
  const { MusicEngine } = await import(new URL('music-engine.js', dir)), { INSTRUMENTS } = await import(new URL('music-inst.js', dir));
  console.log(JSON.stringify(recordVoices(MusicEngine, Object.keys(INSTRUMENTS).filter((k) => !INSTRUMENTS[k].noise), 'k s h o c p t th tl R sh dn dk'.split(' ')), null, 1));
}
