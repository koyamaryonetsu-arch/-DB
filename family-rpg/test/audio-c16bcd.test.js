// 第5部 第2章 第2〜4幕「火の山」「氷の山」「燃える氷」の 曲（audio-c16bc.js・audio-c16d.js）
//   幕が 開くまで 一覧に 出ない・長さ・高さ・ぶつかり・名前・2つの 山が 同時に 鳴っても 合う・灯り 1つに 楽器 1つ・主の だん・2つの ふしが 1つの うたに なる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import { C16B_MUSIC, C16C_MUSIC, C16B_LINES, C16C_LINES, VOLCANO5_LEVELS, VOLCANO5_LAYERS, ICE5_LEVELS, ICE5_LAYERS, DORODON5_PHASES, MOFU5_PHASES } from '../public/js/client/audio-c16bc.js';
import { C16D_MUSIC, C16D_LINES, FOREST5_LEVELS, FOREST5_LAYERS, HIEMOE5_PHASES } from '../public/js/client/audio-c16d.js';
import { HOT5_MOTIF, COLD5_MOTIF } from '../public/js/client/audio-c16a.js';
import { PART5_C16B_OPEN, C16B_TRACKS } from '../public/js/shared/maps/c16b-flags.js';
import { PART5_C16C_OPEN, C16C_TRACKS } from '../public/js/shared/maps/c16c-flags.js';
import { PART5_C16D_OPEN, C16D_TRACKS } from '../public/js/shared/maps/c16d-flags.js';
import { compileTrack, midiOf, MusicEngine, parseNotes, formOfPhase } from '../public/js/client/music-engine.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import { SceneAudio, lord16Phase, land16Intensity, LAND16_TRACKS } from '../public/js/client/audio-scene.js';

const MUSIC = { ...C16B_MUSIC, ...C16C_MUSIC, ...C16D_MUSIC };
const IDS = ['c16b_volcano', 'c16b_dorodon', 'c16c_ice', 'c16c_mofu', 'c16d_forest', 'c16d_hiemoe'];
const OPEN = { b: PART5_C16B_OPEN, c: PART5_C16C_OPEN, d: PART5_C16D_OPEN };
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

test('第5部 第2章 第2〜4幕: 約束の 6曲・幕が 開くまで 一覧に 出ない・名前・大きさの そろえ・楽器', () => {
  assert.deepEqual(Object.keys(MUSIC), IDS);
  assert.deepEqual([...new Set([C16B_TRACKS, C16C_TRACKS, C16D_TRACKS].flatMap((t) => Object.values(t)))].sort(), [...IDS].sort(), '地図・戦いが 使う 名前と 同じ');
  for (const id of IDS) {
    assert.equal(_TRACKS[id].parts, MUSIC[id].parts); assert.equal(TRACK_IDS.includes(id), OPEN[id[3]], id); assert.ok(!_TRACKS[id].once);
    assert.deepEqual(checkText(TRACK_NAMES[id]).filter((p) => p.kind !== 'kana'), [], id); assert.ok(!/\s|竜|カメ|大王|星|鉄|相棒|とびら/.test(TRACK_NAMES[id]), `${id}: ネタバレ`);
    assert.ok(Math.abs(TRACK_TRIM[id]) <= 3.5, id);
    assert.ok(_TRACKS[id].parts.some((p) => p.i === 'wood_flute') && _TRACKS[id].parts.some((p) => p.i === 'choir'), `${id}: 第5部の 音`);
    assert.ok(!_TRACKS[id].parts.some((p) => ['strings', 'musicbox', 'pad'].includes(p.i)), `${id}: 第5部の 楽器`);
    assert.equal(_TRACKS[id].ch.length, _TRACKS[id].parts.length);
  }
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length);
  for (const f of ['audio-c16bc.js', 'audio-c16d.js']) assert.ok(gameFiles().some((x) => x.endsWith(`public/js/client/${f}`)), f);
});

test('第5部 第2章 第2〜4幕: 区切りの 長さ・秒・高さ・とびすぎない・強拍で ぶつからない', () => {
  const range = { c16b_volcano: [54, 64], c16c_ice: [54, 64], c16b_dorodon: [42, 50], c16c_mofu: [35, 42], c16d_forest: [50, 57], c16d_hiemoe: [25, 31] };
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

const layersOf = (id, levels, layers, drumNames) => {
  const c = compileTrack(_TRACKS[id]);
  let n = 0;
  const keys = c.parts.map((p) => (p.drums ? drumNames[n++] : p.inst));
  let prev = [];
  levels.forEach((v, i) => { const on = onAt(c, v).map((k) => keys[k]); assert.deepEqual(on.filter((x) => !prev.includes(x)).sort(), [...layers[i]].sort(), `${id} ${v}`); prev = on; });
};

test('第5部 第2章: 火の 山と 氷の 山は、同時に 鳴らしても 合う（谷とも 同じ 速さ）', () => {
  const [a, b, v] = ['c16b_volcano', 'c16c_ice', 'c16a_valley'].map((id) => compileTrack(_TRACKS[id]));
  assert.equal(a.bpm, b.bpm); assert.equal(a.bpm, v.bpm); assert.deepEqual(a.form, b.form); assert.equal(a.loopFrom, b.loopFrom);
  const bad = [];
  for (const nm of a.form) {
    const x = a.segs[nm], y = b.segs[nm];
    assert.equal(x.steps, y.steps, nm);
    const tx = x.parts.map(timeline), ty = y.parts.map(timeline), at = (tl, st) => tl.flatMap((p) => p.filter((e) => st >= e.t && st < e.t + e.len).flatMap((e) => e.ms));
    const bassAt = (c, tl, st) => { const e = tl[c.parts.findIndex((p) => p.role === 'bass')].find((q) => st >= q.t && st < q.t + q.len); return pcOf(e.m); };
    for (let st = 0; st < x.steps; st += 8) {
      if (st % 16 === 0) assert.equal(bassAt(a, tx, st), bassAt(b, ty, st), `${nm} ${st}: 同じ 和音`);
      for (const p of at(tx, st)) for (const q of at(ty, st)) if ([1, 13].includes(Math.abs(p - q))) bad.push(`${nm} ${st} ${p}/${q}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('第5部 第2章: 小さな 火の ふしは 熱い ふし・灯り 1つに 楽器 1つ・場所と 印で 自動', () => {
  assert.deepEqual(head(C16B_LINES.fireB[0], 5), HOT5_MOTIF);
  layersOf('c16b_volcano', VOLCANO5_LEVELS, VOLCANO5_LAYERS, ['drum', 'taiko']); layersOf('c16c_ice', ICE5_LEVELS, ICE5_LAYERS, ['sticks', 'drum']);
  layersOf('c16d_forest', [0.6, 0.8, 1], FOREST5_LAYERS, ['drum']);
  ICE5_LAYERS.slice(1).forEach((l, i) => assert.equal(l.length, 1, `灯り ${i + 1}`));
  const lit = (...l) => (f) => l.includes(f), L = ['c16c_l1', 'c16c_l2', 'c16c_l3', 'c16c_l4', 'c16c_l5'];
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((n) => land16Intensity('c16c_1', lit(...L.slice(0, n))).c16c_ice), ICE5_LEVELS);
  assert.deepEqual([lit(), lit('c16_act2')].map((h) => land16Intensity('c16b_1', h).c16b_volcano), VOLCANO5_LEVELS);
  for (const [m, x] of Object.entries(FOREST5_LEVELS)) assert.equal(land16Intensity(m).c16d_forest, x, m);
  for (const id of LAND16_TRACKS) for (const area of [id, 'c15_land']) {
    const got = [], sa = new SceneAudio({ music: { id }, setIntensity: (v) => got.push(v), setPhase() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
    for (const v of [0.5, 0.5, 1]) sa.fieldApply({ areaTrack: area, intensity: area === id ? v : 1, land16Intensity: { [id]: v }, phase: null, tod: 'day', ambience: null });
    assert.deepEqual(got, [0.5, 1], `${id} ${area}`);
  }
});

test('第5部 第2章: 主の 曲は 戦いの ようすで 形が かわる', () => {
  const foe = (o) => [{ side: 'enemy', ...o }];
  const D = { c16bKind: 'dorodon' }, M = { c16cKind: 'mofu' }, H = { c16dKind: 'hiemoe' };
  const T = [
    ['c16b_dorodon', D, [[{}, 0], [{ crack16b: 1 }, DORODON5_PHASES.crack1], [{ crack16b: 2 }, DORODON5_PHASES.crack2], [{ crack16b: 2, down16b: 1 }, DORODON5_PHASES.calm], [{ crack16b: 9 }, 2]], ['A', 'crack1', 'crack2', 'calm']],
    ['c16c_mofu', M, [[{}, 0], [{ quake16c: 1 }, MOFU5_PHASES.quake], [{ quake16c: 0 }, 0], [{ quake16c: 1, down16c: 1 }, MOFU5_PHASES.calm]], ['A', 'quake', 'calm']],
    ['c16d_hiemoe', H, [[{}, 0], [{ hue16d: 'red' }, HIEMOE5_PHASES.red], [{ hue16d: 'blue' }, HIEMOE5_PHASES.blue], [{ hue16d: 'red', steam16d: 1 }, HIEMOE5_PHASES.steam], [{ steam16d: 1, down16d: 1 }, HIEMOE5_PHASES.calm]], ['A', 'red', 'blue', 'steam', 'one']],
  ];
  for (const [id, base, cases, forms] of T) {
    const c = compileTrack(_TRACKS[id]);
    assert.deepEqual(forms.map((_, n) => formOfPhase(c, n).form[0]), forms, id);
    for (const [o, want] of cases) assert.equal(lord16Phase(foe({ ...base, ...o }), id), want, `${id} ${JSON.stringify(o)}`);
    assert.equal(lord16Phase(foe({ species: 'x' }), id), null); assert.equal(lord16Phase(foe(base), 'battle5'), null); assert.equal(lord16Phase([{ side: 'ally', ...base }], id), null);
    const log = [], sa = new SceneAudio({ music: { id }, setPhase: (x) => log.push(x), setPinch() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
    sa.battleStart();
    const list = cases.slice(0, 4);
    for (const [o] of list) sa.battleTick({ combatants: [{ side: 'ally', alive: true, hp: 9, maxHp: 9 }, { side: 'enemy', alive: true, boss: true, species: id, ...base, hp: 900, maxHp: 1000, ...o }], boss: true });
    assert.deepEqual(log, list.map((x) => x[1]), id);
    forms.forEach((_, phase) => assert.ok(longestRest(run(id, { phase }, 24).log, 2, 22) <= 0.8, `${id} だん ${phase}: とぎれない`));
  }
  const tempo = _TRACKS.c16b_dorodon.phases.map((p) => p.tempo); assert.ok(tempo[0] < tempo[1] && tempo[1] < tempo[2], 'われるほど 速い');
});

test('第5部 第2章 第4幕: さいごに 熱い ふしと 冷たい ふしが 1つの うたに なる', () => {
  assert.deepEqual(head(C16D_LINES.hot[0], 5), HOT5_MOTIF); assert.deepEqual(head(C16D_LINES.cold[1], 4), COLD5_MOTIF);
  const one = lineNotes(C16D_LINES.one.slice(0, 2));
  assert.deepEqual(shape(one.slice(0, 5)), HOT5_MOTIF); assert.deepEqual(shape(one.slice(5)), COLD5_MOTIF);
  const beats = (l) => l.map((b) => parseNotes(b).map((e) => e.len).join(' ')); // 2人の 足なみが そろう
  const w = beats(C16D_LINES.with); assert.ok(beats(C16D_LINES.one).filter((b, i) => b === w[i]).length >= 14);
  const bpm = _TRACKS.c16d_hiemoe.bpm * _TRACKS.c16d_hiemoe.phases[HIEMOE5_PHASES.calm].tempo; assert.ok(Math.abs(bpm - _TRACKS.c16a_valley.bpm) < 0.5, '谷と 同じ 速さ');
  assert.equal(C16C_LINES.calm.length, 16);
});
