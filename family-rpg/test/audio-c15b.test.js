// 第5部 F班: 第1章 第2幕「草の海」の 曲（audio-c15b.js）
//   幕が 開くまで 一覧に 出ない・区切りの 長さ・高さ・ぶつかり・名前・太鼓に 近づくほど 大きく・背中の 1日（夕方 → 星 → 朝）は 同じ ふし・ドスンは 丸まると ぐるぐる・目が 回ると ふらふら
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import { C15B_MUSIC, C15B_MUSIC_IDS, C15B_LINES, SEA5_LEVELS, SEA5_LAYERS, BACK5, BACK5_TIMES, DOSUN5_MOTIF } from '../public/js/client/audio-c15b.js';
import { LAND5_MOTIF } from '../public/js/client/audio-c15a.js';
import { PART5_C15B_OPEN, C15B_TRACKS, C15B } from '../public/js/shared/maps/c15b-flags.js';
import { compileTrack, midiOf, MusicEngine, parseNotes, formOfPhase, phaseOf } from '../public/js/client/music-engine.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import { battleBgm, SceneAudio, SEA5_TRACK, seaIntensity, BACK5_TRACK, backPhase, dosunPhase } from '../public/js/client/audio-scene.js';

const IDS = ['c15b_sea', 'c15b_back', 'c15b_boss'];
const secOf = (c, nm) => (c.segs[nm].steps * 60) / (c.segs[nm].bpm || c.bpm) / 4;
const formSec = (c, form, from = 0) => form.slice(from).reduce((a, n) => a + secOf(c, n), 0);
const notesOf = (evs) => evs.filter((e) => e.f).map((e) => Math.round(midiOf(e.f)));
const lineNotes = (list) => notesOf(parseNotes([list].flat().join(' ')));
const pcOf = (m) => ((m % 12) + 12) % 12;
const timeline = (p) => {
  let t = 0;
  return p.map((e) => { const o = { t, len: e.len, m: e.f ? Math.round(midiOf(e.f)) : null, ms: (e.fs || (e.f ? [e.f] : [])).map((f) => Math.round(midiOf(f))), drum: e.drum }; t += e.len; return o; });
};
const shape = (ns) => ns.map((m) => m - ns[0]);
const head = (x, n) => shape(lineNotes(x).slice(0, n));
const midiFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

// ───── 小さな にせの AudioContext（audio-c13d.test.js と 同じ）─────
class FakeParam {
  constructor(v = 0) { this.value = v; }
  setValueAtTime() { return this; }
  linearRampToValueAtTime() { return this; }
  exponentialRampToValueAtTime() { return this; }
  setTargetAtTime() { return this; }
  setValueCurveAtTime() { return this; }
  cancelScheduledValues() { return this; }
}
class FakeNode {
  constructor() {
    for (const p of ['gain', 'frequency', 'detune', 'Q', 'pan', 'threshold', 'knee', 'ratio', 'attack', 'release']) this[p] = new FakeParam(p === 'gain' ? 1 : 0);
  }
  connect(n) { return n; }
  disconnect() {}
  start() {}
  stop() {}
  setPeriodicWave() {}
}
class FakeCtx {
  constructor() { this.currentTime = 0; this.sampleRate = 8000; this.destination = new FakeNode(); }
  createGain() { return new FakeNode(); }
  createOscillator() { return new FakeNode(); }
  createBiquadFilter() { return new FakeNode(); }
  createBufferSource() { return new FakeNode(); }
  createStereoPanner() { return new FakeNode(); }
  createConvolver() { return new FakeNode(); }
  createWaveShaper() { return new FakeNode(); }
  createDynamicsCompressor() { return new FakeNode(); }
  createPeriodicWave(re, im) { return { re, im }; }
  createBuffer(ch, len) { const d = [...Array(ch)].map(() => new Float32Array(len)); return { getChannelData: (i) => d[i], length: len }; }
}
function spyEngine() {
  const ctx = new FakeCtx();
  const eng = new MusicEngine(ctx, ctx.destination, { offline: true });
  const log = [];
  eng.voice = (f, t, dur, inst, vel, dest) => log.push({ kind: 'v', f, t, dur, inst, dest });
  eng.drum = (d, t, vel, dest) => log.push({ kind: 'd', d, t, dest });
  return { eng, log };
}
// 何も 鳴って いない 間の いちばん 長い 秒（from から to まで。のばして いる 音は 鳴って いる と 数える。たいこ・はじく 音は 0.1秒）
const RING = ['pluck', 'marimba', 'musicbox', 'bell'];
const longestRest = (log, from, to) => {
  let end = from;
  let max = 0;
  for (const x of [...log].sort((a, b) => a.t - b.t)) {
    if (x.t >= to) break;
    max = Math.max(max, x.t - end);
    end = Math.max(end, x.t + (x.kind === 'd' ? 0.1 : RING.includes(x.inst) ? Math.min(x.dur, 0.4) : x.dur));
  }
  return max;
};
const run = (id, { phase = 0, intensity = 1, pinch = false } = {}, sec) => {
  const { eng, log } = spyEngine();
  eng.start(id, _TRACKS[id], 0);
  eng.adaptive.setPhase(phase);
  eng.adaptive.setIntensity(intensity);
  eng.adaptive.setPinch(pinch);
  eng.pump(sec);
  return { log, eng };
};

const onAt = (c, v) => c.parts.map((p, i) => i).filter((i) => (c.parts[i].minI ?? 0) <= v + 1e-9);


test('第5部 F 第1章 第2幕: 約束の 3曲・幕が 開くまで 一覧に 出ない・名前・大きさの そろえ', () => {
  assert.deepEqual(C15B_MUSIC_IDS, IDS);
  for (const id of Object.values(C15B_TRACKS)) assert.ok(_TRACKS[id], `物語が 使う 曲 ${id}`);
  for (const id of IDS) {
    assert.ok(Object.values(C15B_TRACKS).includes(id), id);
    assert.equal(_TRACKS[id].parts, C15B_MUSIC[id].parts);
    assert.equal(TRACK_IDS.includes(id), PART5_C15B_OPEN, id);
    assert.ok(!_TRACKS[id].once);
    assert.deepEqual(checkText(TRACK_NAMES[id]).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s|ドンドコ|首長|背中|村|鉄/.test(TRACK_NAMES[id]), `${id}: ネタバレ`);
    assert.ok(Math.abs(TRACK_TRIM[id]) <= 3, id);
    assert.ok(!_TRACKS[id].parts.some((p) => ['strings', 'musicbox', 'pad'].includes(p.i)), `${id}: 第5部の 楽器`);
    assert.equal(_TRACKS[id].ch.length, _TRACKS[id].parts.length);
  }
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length);
  assert.ok(gameFiles().some((x) => x.endsWith('public/js/client/audio-c15b.js')));
  assert.equal(battleBgm({ snapBgm: 'battle', mapId: 'c15b_sea', has: (x) => !!_TRACKS[x] }), 'battle5');
});

test('第5部 F 第1章 第2幕: 区切りの 長さ・秒・高さ・とびすぎない・強拍で ぶつからない', () => {
  const range = { c15b_sea: [50, 72], c15b_back: [32, 46], c15b_boss: [42, 60] };
  for (const id of IDS) {
    const c = compileTrack(_TRACKS[id]);
    const bass = c.parts.findIndex((p) => p.role === 'bass');
    const sec = formSec(c, c.form, c.loopFrom);
    assert.ok(sec >= range[id][0] && sec <= range[id][1], `${id}: ${sec.toFixed(1)} 秒`);
    const sings = c.parts.map((p, i) => i).filter((i) => !c.parts[i].drums && (c.parts[i].role === 'lead' || ['bell', 'wood_flute'].includes(c.parts[i].inst)));
    const bad = [];
    for (const [nm, s] of Object.entries(c.segs)) {
      const lens = s.parts.map((p) => p.reduce((a, e) => a + e.len, 0));
      assert.ok(lens.every((l) => l === s.steps) && s.steps % c.bar === 0, `${id} ${nm}: ${lens}`);
      const tl = s.parts.map(timeline);
      for (const i of sings) for (const e of tl[i]) if (e.m !== null && (e.m < 67 || e.m > 93)) bad.push(`${nm} 高さ ${e.m}`);
      for (let st = 0; st < s.steps; st += c.bar / 2) {
        const at = tl.map((x, i) => (c.parts[i].drums ? null : x.find((e) => st >= e.t && st < e.t + e.len && e.ms.length)));
        for (const i of sings) if (at[i] && at[bass] && [1, 6, 11].includes(pcOf(at[i].m - at[bass].m))) bad.push(`${nm} ${st} ぶつかり ${at[i].m}/${at[bass].m}`);
        for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (at[i] && at[j]) for (const x of at[i].ms) for (const y of at[j].ms) if ([1, 13].includes(Math.abs(x - y))) bad.push(`${nm} ${st} にごり ${x}/${y}`);
      }
    }
    for (const f of [c, ...(c.phaseForms || []).filter(Boolean)]) for (const i of sings) {
      let prev = null;
      let gap = 0;
      for (const nm of [...f.form, ...f.form.slice(f.loopFrom)]) for (const e of c.segs[nm].parts[i]) {
        if (!e.f) { gap += e.len; continue; }
        const m = Math.round(midiOf(e.f));
        if (prev !== null && gap < c.bar && Math.abs(m - prev) > 12) bad.push(`${nm} とび ${prev}→${m}`);
        prev = m;
        gap = 0;
      }
    }
    assert.deepEqual([...new Set(bad)], [], id);
    const total = formSec(c, c.form);
    assert.ok(longestRest(run(id, {}, total + 8).log.filter((x) => x.t > total - 6), total - 2, total + 3) <= 0.8, `${id}: つなぎ目`);
  }
});

test('第5部 F 第1章 第2幕: 草の 海は 太鼓に 近づくほど 太鼓が 大きく・楽器が ふえる', () => {
  const c = compileTrack(_TRACKS.c15b_sea);
  assert.deepEqual(head(C15B_LINES.seaB.slice(0, 2), 5), LAND5_MOTIF);
  const drumNo = ['rustle', 'far', 'near', 'claps'];
  let n = 0;
  const keys = c.parts.map((p) => (p.drums ? drumNo[n++] : p.inst));
  let prev = [];
  SEA5_LEVELS.forEach((v, i) => { const on = onAt(c, v).map((k) => keys[k]); assert.deepEqual(on.filter((x) => !prev.includes(x)).sort(), [...SEA5_LAYERS[i]].sort(), `${v}`); prev = on; });
  const dons = SEA5_LEVELS.map((v) => run('c15b_sea', { intensity: v }, 20).log.filter((x) => x.d === 'dn').length);
  assert.ok(dons[0] === 0 && dons[1] > 0 && dons[2] > dons[1], `${dons}`);
  const drum = { x: 50, y: 50 };
  assert.deepEqual([[50, 48], [50, 30], [50, 15], [50, 0], [0, 0]].map(([x, y]) => seaIntensity(drum, { x, y })), [1, 0.8, 0.6, 0.4, 0.4]);
  assert.equal(seaIntensity(null, { x: 0, y: 0 }), 0.8);
  assert.deepEqual([seaIntensity(drum, { x: 0, y: 0 }, (f) => f === C15B.view), seaIntensity(drum, { x: 0, y: 0 }, () => true)], [0.8, 1], '着いた あとは へらない');
  const got = [];
  const sa = new SceneAudio({ music: { id: SEA5_TRACK }, setIntensity: (v) => got.push(v), setPhase() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  for (const v of [0.4, 0.4, 0.6]) sa.fieldApply({ areaTrack: SEA5_TRACK, intensity: v, seaIntensity: v, phase: null, tod: 'day', ambience: null });
  assert.deepEqual(got, [0.4, 0.6]);
});

test('第5部 F 第1章 第2幕: 背中の 上の 1日は 同じ ふし … 夕方は 笛・星は ベル・朝は 1つ 高い キー', () => {
  const c = compileTrack(_TRACKS.c15b_back);
  const mel = (nm, i) => notesOf(c.segs[nm].parts[i]);
  assert.deepEqual(mel('eve', 0), lineNotes(BACK5));
  assert.deepEqual(mel('star', 2), lineNotes(BACK5));
  assert.deepEqual(mel('morn', 0), lineNotes(BACK5).map((m) => m + 2));
  BACK5_TIMES.forEach((t, n) => assert.deepEqual(formOfPhase(c, n).form, [t]));
  assert.ok(!c.segs.star.parts.some((p) => p.some((e) => e.drum === 'dn')), '星の 間は 足音も 太鼓も ない');
  assert.deepEqual([0.615, 0.66, 0.76, 0.97, 0.995, 0.1].map((x) => backPhase(x)), [0, 0, 1, 2, 2, 2]);
  assert.deepEqual([backPhase(undefined), backPhase(undefined, (f) => f === C15B.back)], [0, 2]);
  const got = [];
  const sa = new SceneAudio({ music: { id: BACK5_TRACK }, setIntensity() {}, setPhase: (v) => got.push(v), setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  for (const p of [0, 0, 1, 2]) sa.fieldApply({ areaTrack: BACK5_TRACK, intensity: 1, backPhase: p, phase: null, tod: 'day', ambience: null });
  assert.deepEqual(got, [0, 1, 2]);
});

test('第5部 F 第1章 第2幕: 草山の ドスン … 丸まると ぐるぐる・目が 回ると ふらふら（攻める 時）', () => {
  const c = compileTrack(_TRACKS.c15b_boss);
  assert.deepEqual(head(C15B_LINES.dosunA[0], 4), DOSUN5_MOTIF);
  assert.ok(lineNotes(C15B_LINES.dosunRoll).length === 32, 'ずっと 8分で 回る');
  const foe = (o) => [{ side: 'enemy', c15bKind: 'dosun', ...o }];
  assert.deepEqual([dosunPhase(0, foe({})), dosunPhase(2, foe({})), dosunPhase(1, foe({ ball15b: 2 })), dosunPhase(1, foe({ ball15b: 1 })), dosunPhase(1, foe({ rest15b: 2 })), dosunPhase(1, foe({ ball15b: 0 }))], [0, 1, 2, 2, 3, 1]);
  assert.equal(dosunPhase(1, [{ side: 'enemy', c15bKind: 'wing', rest15b: 1 }]), null, 'オオツバサは ふつうの だん');
  assert.deepEqual([0, 1, 2, 3].map((n) => formOfPhase(c, n).form[0]), ['intro', 'intro', 'roll', 'dizzy']);
  assert.ok(phaseOf(c, 2).tempo > 1.1 && c.segs.dizzy.bpm < c.bpm * 0.8);
  const log = [];
  const sa = new SceneAudio({ music: { id: 'c15b_boss' }, setPhase: (x) => log.push(x), setPinch() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  sa.battleStart();
  for (const o of [{}, { ball15b: 2 }, { ball15b: 1 }, { rest15b: 1 }, {}]) sa.battleTick({ combatants: [{ side: 'ally', alive: true, hp: 9, maxHp: 9 }, { side: 'enemy', alive: true, boss: true, species: 'c15b_dosun', c15bKind: 'dosun', hp: 900, maxHp: 1000, ...o }], boss: true });
  assert.deepEqual(log, [0, 2, 3, 0]);
});
