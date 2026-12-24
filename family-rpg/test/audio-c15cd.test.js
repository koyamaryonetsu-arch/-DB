// 第5部 F班: 第1章 第3幕「ドンドコ村」・第4幕「大あごの王」の 曲（audio-c15c.js・audio-c15d.js）
//   幕が 開くまで 一覧に 出ない・区切りの 長さ・高さ・ぶつかり・名前・場所や 物語で 楽器が ふえる・チクタク・王の 戦いの 形・走る 朝（時こくで かわる）と 夜空
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import { C15C_MUSIC, C15C_MUSIC_IDS, C15C_LINES, VILLAGE5_LEVELS, VILLAGE5_LAYERS, JUNGLE5_LEVELS, JUNGLE5_LAYERS, CREW5_PHASES, CREW5_MOTIF } from '../public/js/client/audio-c15c.js';
import { C15D_MUSIC, C15D_MUSIC_IDS, C15D_LINES, BONE5_LEVELS, BONE5_LAYERS, KING5_MOTIF, KING5_PHASES, RUN5_TIMES, RUN5_SUN } from '../public/js/client/audio-c15d.js';
import { LAND5_MOTIF, BUDDY5 } from '../public/js/client/audio-c15a.js';
import { PART5_C15C_OPEN } from '../public/js/shared/maps/c15c-flags.js';
import { PART5_C15D_OPEN } from '../public/js/shared/maps/c15d-flags.js';
import { compileTrack, midiOf, MusicEngine, parseNotes, formOfPhase, phaseOf } from '../public/js/client/music-engine.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import { SceneAudio, crewPhase, kingPhase, villageIntensity, jungleIntensity, boneIntensity, runPhase, VILLAGE5_TRACK, JUNGLE5_TRACK, CREW5_TRACK, CREW5_FIELD, BONE5_TRACK, RUN5_TRACK } from '../public/js/client/audio-scene.js';

const MUSIC = { ...C15C_MUSIC, ...C15D_MUSIC };
const IDS = ['c15c_village', 'c15c_jungle', 'c15c_feast', 'c15c_boss', 'c15d_bone', 'c15d_king', 'c15d_run'];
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

test('第5部 F 第1章 第3・4幕: 約束の 7曲・幕が 開くまで 一覧に 出ない・名前・大きさの そろえ', () => {
  assert.deepEqual([...C15C_MUSIC_IDS, ...C15D_MUSIC_IDS], IDS);
  for (const id of IDS) {
    assert.equal(_TRACKS[id].parts, MUSIC[id].parts);
    assert.equal(TRACK_IDS.includes(id), id.startsWith('c15c') ? PART5_C15C_OPEN : PART5_C15D_OPEN, id);
    assert.ok(!_TRACKS[id].once);
    assert.deepEqual(checkText(TRACK_NAMES[id]).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s|ドンドコ|船長|大あご|王|骨|相棒|卵|鉄/.test(TRACK_NAMES[id]), `${id}: ネタバレ`);
    assert.ok(Math.abs(TRACK_TRIM[id]) <= 3, id);
    assert.ok(_TRACKS[id].parts.some((p) => p.i === 'wood_flute') && _TRACKS[id].parts.some((p) => p.i === 'choir'), `${id}: 第5部の 音`);
    assert.ok(!_TRACKS[id].parts.some((p) => ['strings', 'musicbox', 'pad'].includes(p.i)), `${id}: 第5部の 楽器`);
    assert.equal(_TRACKS[id].ch.length, _TRACKS[id].parts.length);
  }
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length);
  for (const x of ['audio-c15c.js', 'audio-c15d.js']) assert.ok(gameFiles().some((f) => f.endsWith(`public/js/client/${x}`)), x);
});

test('第5部 F 第1章 第3・4幕: 区切りの 長さ・秒・高さ・とびすぎない・強拍で ぶつからない', () => {
  const range = { c15c_village: [50, 66], c15c_jungle: [56, 74], c15c_feast: [56, 76], c15c_boss: [34, 50], c15d_bone: [62, 84], c15d_king: [42, 60], c15d_run: [36, 52] };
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
    got.push(key === 'runPhase' && area === id ? one.slice(1) : one); // はじめの 1つは 強さ 1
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

test('第5部 F 第1章 第3幕: 村は 合図を おぼえると・密林は 滝で 楽器が ふえる・太鼓の 夜は 太鼓が 主役', () => {
  layersOf('c15c_village', VILLAGE5_LEVELS, VILLAGE5_LAYERS, ['drum', 'claps']);
  layersOf('c15c_jungle', JUNGLE5_LEVELS, JUNGLE5_LAYERS, ['drum', 'leaf', 'water']);
  assert.deepEqual([[], ['c15c_words'], ['c15c_words', 'c15c_feast']].map((l) => villageIntensity((f) => l.includes(f))), VILLAGE5_LEVELS);
  assert.deepEqual(['c15c_jungle', 'c15c_fall'].map(jungleIntensity), JUNGLE5_LEVELS);
  assert.deepEqual(sent(VILLAGE5_TRACK, [0.6, 0.6, 0.8], 'villageIntensity'), [0.6, 0.8]);
  assert.deepEqual(sent(JUNGLE5_TRACK, [0.7, 1], 'jungleIntensity'), [0.7, 1]);
  // 村の ふしは「ドン、ドコ、ドン」の リズム
  assert.deepEqual(parseNotes(C15C_LINES.villageA[0]).map((e) => e.len), [4, 2, 2, 8]);
  const c = compileTrack(_TRACKS.c15c_feast);
  assert.deepEqual(head(C15C_LINES.feastB.slice(0, 2), 5), LAND5_MOTIF);
  for (const nm of ['D1', 'D2']) assert.equal(notesOf(c.segs[nm].parts[0]).length, 0, `${nm}: 太鼓だけ`);
  assert.deepEqual(notesOf(c.segs.B.parts[3]).map((m) => m + 12), notesOf(c.segs.B.parts[0]), '声が 1オクターブ 下で いっしょに 歌う');
  const perSec = (id) => run(id, {}, 40).log.filter((x) => ['dn', 'dk'].includes(x.d)).length;
  for (const id of ['c15c_village', 'c15c_jungle', 'c15_grass']) assert.ok(perSec('c15c_feast') > perSec(id), `${id} より 太鼓が 多い`);
});

test('第5部 F 第1章 第3幕: 船団は 戦い・チクタク・入江の しのび足で 形が かわる', () => {
  const c = compileTrack(_TRACKS.c15c_boss);
  assert.deepEqual(head(C15C_LINES.crewA.slice(0, 2), 5), CREW5_MOTIF);
  assert.deepEqual(lineNotes(C15C_LINES.coveA.slice(0, 1)), lineNotes(C15C_LINES.crewA.slice(0, 1)), '入江も 同じ ふし');
  assert.deepEqual([0, 1, 2, 3].map((n) => formOfPhase(c, n).form[0]), ['intro', 'A2', 'tick', 'cove']);
  const foe = (o) => [{ side: 'enemy', c15cKind15: 'captain', ...o }];
  assert.deepEqual([crewPhase(0, foe({})), crewPhase(2, foe({ tick15c: 0 })), crewPhase(1, foe({ tick15c: 1 })), crewPhase(0, [{ side: 'enemy', c15cKind15: 'cage' }])], [CREW5_PHASES.fight, CREW5_PHASES.half, CREW5_PHASES.tick, 0]);
  assert.equal(crewPhase(1, [{ side: 'enemy', species: 'x' }]), null);
  // 時計は 同じ 間で「チク、タク」（高い・低い）
  const tick = timeline(c.segs.tick.parts[3]).filter((e) => e.m !== null);
  assert.ok(tick.every((e, i) => e.t === i * 3 && e.m === tick[i % 2].m) && tick[0].m > tick[1].m);
  assert.ok(phaseOf(c, 2).tempo > 1 && c.segs.cove.bpm < c.bpm);
  // 戦いの 中
  const log = [];
  const sa = new SceneAudio({ music: { id: CREW5_TRACK }, setPhase: (x) => log.push(x), setPinch() {}, setIntensity() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  const st = { areaTrack: CREW5_TRACK, intensity: 1, phase: null, tod: 'night', ambience: null };
  sa.fieldApply(st);
  sa.battleStart();
  for (const o of [{}, { tick15c: 1 }, { tick15c: 0 }]) sa.battleTick({ combatants: [{ side: 'ally', alive: true, hp: 9, maxHp: 9 }, { side: 'enemy', alive: true, boss: true, species: 'c15c_captain', c15cKind15: 'captain', hp: 900, maxHp: 1000, ...o }], boss: true });
  sa.fieldApply(st);
  assert.deepEqual(log, [CREW5_FIELD, 0, 2, 0, CREW5_FIELD], '入江 → 戦い → 入江（曲は 止まらない）');
  assert.equal(CREW5_FIELD, CREW5_PHASES.sneak);
});

test('第5部 F 第1章 第4幕: 骨の 谷は 奥・王が 通る 間に 楽器が ふえる・王の 戦いは 大口・骨・ほえた あとで かわる', () => {
  layersOf('c15d_bone', BONE5_LEVELS, BONE5_LAYERS, ['far', 'stomp']);
  assert.deepEqual([boneIntensity('c15d_bone', false), boneIntensity('c15d_deep', false), boneIntensity('c15d_bone', true)], BONE5_LEVELS);
  assert.deepEqual(sent(BONE5_TRACK, [0.5, 1, 0.5], 'boneIntensity'), [0.5, 1, 0.5]);
  const c = compileTrack(_TRACKS.c15d_king);
  // 谷で 笛が 歌う ふしと、戦いの ラッパは 同じ 4つの 音で はじまる。ほえた あとは 谷の ふしが そのまま
  for (const x of [C15D_LINES.boneA, C15D_LINES.kingA]) assert.deepEqual(head(x.slice(0, 2), 4), KING5_MOTIF);
  assert.deepEqual(notesOf(c.segs.sad.parts[4]), lineNotes(C15D_LINES.boneA));
  assert.equal(notesOf(c.segs.sad.parts[0]).length, 0, 'ラッパは 休む');
  assert.deepEqual(head(C15D_LINES.kingStuck.slice(0, 2), 5), LAND5_MOTIF);
  assert.deepEqual([0, 1, 2, 3].map((n) => formOfPhase(c, n).form[0]), ['intro', 'sad', 'jaw', 'stuck']);
  const jaw = notesOf(c.segs.jaw.parts[0]);
  assert.ok(jaw.every((m, i) => !i || m >= jaw[i - 1]) && jaw.at(-1) > jaw[0], '大口は だんだん 高く');
  const P = KING5_PHASES;
  const foe = (o) => [{ side: 'enemy', c15dKind15: 'king', ...o }];
  assert.deepEqual([{}, { open15d: 1 }, { rest15d: 2 }, { roar15d: 1 }, { calm15d: 1 }, { calm15d: 1, open15d: 1 }, { calm15d: 1, rest15d: 1 }, { rest15d: 0, open15d: 0 }].map((o) => kingPhase(foe(o))), [P.king, P.jaw, P.stuck, P.calm, P.calm, P.jaw, P.stuck, P.king]);
  const pack = [{ side: 'enemy', c15dKind15: 'pack', rest15d: 1 }];
  assert.deepEqual([kingPhase(pack), kingPhase(pack, 'battle5')], [0, null], '長が 王の 曲を 使っても、大口の 形に ならない');
  const log = [];
  const sa = new SceneAudio({ music: { id: 'c15d_king' }, setPhase: (x) => log.push(x), setPinch() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  sa.battleStart();
  for (const o of [{}, { open15d: 1 }, { rest15d: 2 }, { roar15d: 1 }, { calm15d: 1 }]) sa.battleTick({ combatants: [{ side: 'ally', alive: true, hp: 9, maxHp: 9 }, { side: 'enemy', alive: true, boss: true, species: 'c15d_king', c15dKind15: 'king', hp: 900, maxHp: 1000, ...o }], boss: true });
  assert.deepEqual(log, [0, 2, 3, 1]);
});

test('第5部 F 第1章 第4幕: 走る 朝は 時こくで かわる・大地の ふしが 2倍に ひらく・相棒の ふしも いっしょ・夜空は 太鼓なし', () => {
  const c = compileTrack(_TRACKS.c15d_run);
  RUN5_TIMES.forEach((t, n) => assert.equal(formOfPhase(c, n).form[0], t));
  assert.deepEqual(head(RUN5_SUN.slice(0, 4), 5), LAND5_MOTIF);
  assert.deepEqual(parseNotes(RUN5_SUN.slice(0, 3).join(' ')).map((e) => e.len), [8, 8, 16, 16], '第1幕（4・4・8・8）の 2倍');
  assert.deepEqual(notesOf(c.segs.sun.parts[3]).map((m) => m + 12), notesOf(c.segs.sun.parts[0]), '声が いっしょに 歌う');
  for (const [nm, i] of [['pal', 0], ['starB', 0]]) assert.deepEqual(notesOf(c.segs[nm].parts[i]), lineNotes(BUDDY5).map((m) => m + 2), `${nm}: 相棒の ふし`);
  assert.deepEqual(head(C15D_LINES.star.slice(0, 4), 5), LAND5_MOTIF);
  for (const nm of ['star', 'starB']) assert.ok(!c.segs[nm].parts.some((p) => p.some((e) => e.drum)), `${nm}: 太鼓は ない`);
  assert.deepEqual([0.965, 0.97, 0.98, 0.99, 1, 0, 0.06, 0.1].map((x) => RUN5_TIMES[runPhase(x)]), ['dawn', 'dawn', 'go', 'go', 'sun', 'sun', 'sun', 'sun']);
  const rode = (f) => f === 'c15d_ride';
  assert.deepEqual([runPhase(undefined), runPhase(undefined, true), runPhase(undefined, false, rode), runPhase(undefined, true, rode)].map((n) => RUN5_TIMES[n]), ['dawn', 'dawn', 'sun', 'star']);
  assert.deepEqual(sent(RUN5_TRACK, [1, 1, 2, 0, 3], 'runPhase'), [1, 2, 0, 3]);
});
