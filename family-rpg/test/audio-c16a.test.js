// 第5部 第2章 第1幕「湯けむりの谷」の 曲（audio-c16a.js）
//   幕が 開くまで 一覧に 出ない・区切りの 長さ・高さ・ぶつかり・名前・2つの ふしの かけ合い（C で 重なる）・場所や 物語で 楽器が ふえる・湯気の 竜の 戦いの 形
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import { C16A_MUSIC, C16A_MUSIC_IDS, C16A_LINES, HOT5_MOTIF, COLD5_MOTIF, STEAM5_LEVELS, STEAM5_LAYERS, CAVE5_LEVELS, CAVE5_LAYERS, NOBOSE5_PHASES } from '../public/js/client/audio-c16a.js';
import { PART5_C16A_OPEN } from '../public/js/shared/maps/c16a-flags.js';
import { compileTrack, midiOf, MusicEngine, parseNotes, formOfPhase } from '../public/js/client/music-engine.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import { SceneAudio, nobosePhase, steamIntensity, steamCaveIntensity, STEAM5_TRACK, STEAMCAVE5_TRACK } from '../public/js/client/audio-scene.js';

const IDS = ['c16a_valley', 'c16a_cave', 'c16a_nobose'];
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

test('第5部 第2章 第1幕: 約束の 3曲・幕が 開くまで 一覧に 出ない・名前・大きさの そろえ・楽器', () => {
  assert.deepEqual(C16A_MUSIC_IDS, IDS);
  for (const id of IDS) {
    assert.equal(_TRACKS[id].parts, C16A_MUSIC[id].parts); assert.equal(TRACK_IDS.includes(id), PART5_C16A_OPEN, id); assert.ok(!_TRACKS[id].once);
    assert.deepEqual(checkText(TRACK_NAMES[id]).filter((p) => p.kind !== 'kana'), [], id); assert.ok(!/\s|竜|ノボセ|星|鉄|相棒/.test(TRACK_NAMES[id]), `${id}: ネタバレ`);
    assert.ok(Math.abs(TRACK_TRIM[id]) <= 3.5, id);
    assert.ok(_TRACKS[id].parts.some((p) => p.i === 'wood_flute') && _TRACKS[id].parts.some((p) => p.i === 'choir'), `${id}: 第5部の 音`);
    assert.ok(!_TRACKS[id].parts.some((p) => ['strings', 'musicbox', 'pad'].includes(p.i)), `${id}: 第5部の 楽器`);
    assert.equal(_TRACKS[id].ch.length, _TRACKS[id].parts.length);
  }
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length);
  assert.ok(gameFiles().some((f) => f.endsWith('public/js/client/audio-c16a.js')));
});

test('第5部 F 第2章 第1幕: 区切りの 長さ・秒・高さ・とびすぎない・強拍で ぶつからない', () => {
  const range = { c16a_valley: [54, 64], c16a_cave: [60, 70], c16a_nobose: [42, 50] };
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

// 場所の 曲・イベントの 曲の どちらでも 同じ 強さ・だんを 送る
const sent = (id, list, key) => {
  const got = [];
  for (const area of [id, 'c15_land']) {
    const one = [];
    const sa = new SceneAudio({ music: { id }, setIntensity: (v) => one.push(v), setPhase: (v) => one.push(v), setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
    for (const v of list) sa.fieldApply({ areaTrack: area, intensity: key.endsWith('Intensity') && area === id ? v : 1, [key]: v, phase: null, tod: 'day', ambience: null });
    got.push(key === 'none' && area === id ? one.slice(1) : one); // はじめの 1つは 強さ 1
  }
  assert.deepEqual(got[0], got[1], id);
  return got[0];
};
const layersOf = (id, levels, layers, drumNames) => {
  const c = compileTrack(_TRACKS[id]);
  let n = 0;
  const keys = c.parts.map((p) => (p.drums ? drumNames[n++] : p.inst));
  let prev = [];
  levels.forEach((v, i) => { const on = onAt(c, v).map((k) => keys[k]); assert.deepEqual(on.filter((x) => !prev.includes(x)).sort(), [...layers[i]].sort(), `${id} ${v}`); prev = on; });
};

test('第5部 第2章 第1幕: 谷は 熱い ふしと 冷たい ふしが かけ合い、さいごに 重なる', () => {
  assert.deepEqual(head(C16A_LINES.hotA[0], 5), HOT5_MOTIF); assert.deepEqual(head(C16A_LINES.coldA[2], 4), COLD5_MOTIF);
  assert.deepEqual(head(C16A_LINES.hotC[0], 5), HOT5_MOTIF);
  const c = compileTrack(_TRACKS.c16a_valley), on = (nm, i) => Array.from({ length: 8 }, (_, b) => timeline(c.segs[nm].parts[i]).some((e) => e.m !== null && e.t >= b * 16 && e.t < b * 16 + 16));
  for (const nm of ['A', 'B']) { const hot = on(nm, 0), cold = on(nm, 2); hot.forEach((h, b) => assert.ok(h !== cold[b], `${nm} ${b}: どちらか 1人`)); }
  assert.ok(on('C', 3).every(Boolean) && on('C', 2).every(Boolean), '重なる');
  assert.ok(C16A_MUSIC.c16a_valley.parts[0].pan < 0 && C16A_MUSIC.c16a_valley.parts[2].pan > 0, '熱いは 左・冷たいは 右（絵と おなじ）');
  layersOf('c16a_valley', STEAM5_LEVELS, STEAM5_LAYERS, ['claps', 'drum']); layersOf('c16a_cave', CAVE5_LEVELS, CAVE5_LAYERS, ['drum']);
  assert.deepEqual([[], ['c16a_bath']].map((l) => steamIntensity((f) => l.includes(f))), STEAM5_LEVELS); assert.deepEqual(['c16a_cave_1', 'c16a_cave_2'].map(steamCaveIntensity), CAVE5_LEVELS);
  assert.deepEqual(sent(STEAM5_TRACK, [0.7, 0.7, 1], 'steamIntensity'), [0.7, 1]); assert.deepEqual(sent(STEAMCAVE5_TRACK, [0.6, 1], 'steamCaveIntensity'), [0.6, 1]);
});

test('第5部 第2章 第1幕: 湯気の 竜は 熱い・冷たい・休みで 形が かわる', () => {
  const c = compileTrack(_TRACKS.c16a_nobose), foe = (o) => [{ side: 'enemy', c16aKind: 'nobose', ...o }];
  assert.deepEqual([0, 1, 2, 3].map((n) => formOfPhase(c, n).form[0]), ['A', 'hot', 'cold', 'rest']);
  assert.deepEqual([{}, { heat16a: '' }, { heat16a: 'hot' }, { heat16a: 'cold' }, { heat16a: 'hot', rest16a: 1 }, { down16a: 1 }].map((o) => nobosePhase(foe(o))), [0, 0, NOBOSE5_PHASES.hot, NOBOSE5_PHASES.cold, NOBOSE5_PHASES.rest, NOBOSE5_PHASES.rest]);
  assert.equal(nobosePhase([{ side: 'enemy', species: 'x' }]), null); assert.equal(nobosePhase(foe({ heat16a: 'hot' }), 'battle5'), null); assert.equal(nobosePhase([{ side: 'ally', c16aKind: 'nobose' }]), null);
  const log = [], sa = new SceneAudio({ music: { id: 'c16a_nobose' }, setPhase: (x) => log.push(x), setPinch() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  sa.battleStart();
  for (const o of [{}, { heat16a: 'hot' }, { heat16a: '' }, { heat16a: 'cold' }, { rest16a: 1 }]) sa.battleTick({ combatants: [{ side: 'ally', alive: true, hp: 9, maxHp: 9 }, { side: 'enemy', alive: true, boss: true, species: 'c16a_nobose', c16aKind: 'nobose', hp: 900, maxHp: 1000, ...o }], boss: true });
  assert.deepEqual(log, [0, 1, 0, 2, 3]);
  for (const phase of [0, 1, 2, 3]) assert.ok(longestRest(run('c16a_nobose', { phase }, 24).log, 2, 22) <= 0.8, `だん ${phase}: とぎれない`);
});
