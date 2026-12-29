// 第6部 第1章 第1幕の 曲と 場面の 音（audio-c18a.js・sfx-c18a.js）※ ネタバレ注意
//   幕が 開くまで 一覧に 出ない・長さ・高さ・ぶつかり・名前・つなぎ目・「帰って 来ない ふし」が どの 曲にも あり、どこでも 帰らない・台本の 無音・場所と 戦いで 形が かわる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { _TRACKS, TRACK_IDS, GameAudio } from '../public/js/client/audio.js';
import * as M from '../public/js/client/audio-c18a.js';
import { SFX_C18A, C18A_SFX_IDS } from '../public/js/client/sfx-c18a.js';
import { PART6_C18A_OPEN, C18A_TRACKS, C18A_MAP } from '../public/js/shared/maps/c18a-flags.js';
import { INSTRUMENTS } from '../public/js/client/music-inst.js';
import { compileTrack, midiOf, MusicEngine, parseNotes, formOfPhase } from '../public/js/client/music-engine.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import { SceneAudio, battleBgm, isPart2Map, isPart5Map, isPart6Map, lord18Phase, wreckIntensity, wind18 } from '../public/js/client/audio-scene.js';

const IDS = M.C18A_MUSIC_IDS;
const RANGE = { c18_title: [26, 31], c18_quiet: [80, 88], c18_wall: [40, 47], c18_drift: [84, 90], c18_wreck: [57, 63], c18_mid: [33, 38], c18_boss: [29, 33], battle6: [42, 47], c18_birds: [100, 110] }; // くり返しの ひとまわり（秒）
const HOME = { c18_title: 2, c18_quiet: 9, c18_wall: 4, c18_drift: 7, c18_wreck: 0, c18_mid: 7, c18_boss: 2, battle6: 9, c18_birds: 2 }; // 主音（帰って は いけない 音）
const PHASES = { c18_wall: 4, c18_mid: 3, c18_boss: 4 };
const secOf = (c, nm) => (c.segs[nm].steps * 60) / (c.segs[nm].bpm || c.bpm) / 4;
const formSec = (c, form, from = 0) => form.slice(from).reduce((a, n) => a + secOf(c, n), 0);
const midis = (list) => parseNotes([list].flat().join(' ')).filter((e) => e.f).map((e) => Math.round(midiOf(e.f)));
const pcOf = (m) => ((m % 12) + 12) % 12;
const timeline = (p) => { let t = 0; return p.map((e) => { const o = { t, len: e.len, ms: (e.fs || (e.f ? [e.f] : [])).map((f) => Math.round(midiOf(f))), drum: e.drum }; t += e.len; return o; }); };

// ───── 小さな にせの AudioContext（audio-c17.test.js と 同じ）─────
class FakeParam { constructor(v = 0) { this.value = v; } }
for (const k of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'setValueCurveAtTime', 'cancelScheduledValues']) FakeParam.prototype[k] = function same() { return this; };
const stops = [];
class FakeNode {
  constructor() { for (const p of ['gain', 'frequency', 'detune', 'Q', 'pan', 'threshold', 'knee', 'ratio', 'attack', 'release', 'playbackRate']) this[p] = new FakeParam(p === 'gain' ? 1 : 0); }
  connect(n) { return n; }
  disconnect() {}
  start() { this.on = true; }
  stop(t) { stops.push(t); }
  setPeriodicWave() {}
}
class FakeCtx {
  constructor() { this.currentTime = 0; this.sampleRate = 8000; this.destination = new FakeNode(); this.state = 'running'; }
  createPeriodicWave(re, im) { return { re, im }; }
  createBuffer(ch, len) { const d = [...Array(ch)].map(() => new Float32Array(len)); return { getChannelData: (i) => d[i], length: len }; }
}
for (const k of ['Gain', 'Oscillator', 'BiquadFilter', 'BufferSource', 'StereoPanner', 'Convolver', 'WaveShaper', 'DynamicsCompressor']) FakeCtx.prototype[`create${k}`] = () => new FakeNode();
const run = (id, { phase = 0, intensity = 1 } = {}, sec = 20) => {
  const ctx = new FakeCtx(), eng = new MusicEngine(ctx, ctx.destination, { offline: true }), log = [];
  eng.voice = (f, t, dur, inst) => log.push({ f, t, dur, inst });
  eng.drum = (d, t) => log.push({ d, t, dur: 0.1 });
  eng.start(id, _TRACKS[id], 0);
  eng.adaptive.setPhase(phase);
  eng.adaptive.setIntensity(intensity);
  eng.pump(sec);
  return log;
};
const longestRest = (log, from, to) => {
  let end = from, max = 0;
  for (const x of [...log].sort((a, b) => a.t - b.t)) { if (x.t >= to) break; max = Math.max(max, x.t - end); end = Math.max(end, x.t + x.dur); }
  return Math.max(max, to - end);
};

test('第6部 第1章 第1幕: 約束の 曲・幕が 開くまで 一覧に 出ない・名前・大きさの そろえ・楽器', () => {
  assert.deepEqual([...IDS].sort(), Object.values(C18A_TRACKS).sort());
  for (const id of IDS) {
    const tr = _TRACKS[id], ins = tr.parts.map((p) => p.i).filter(Boolean);
    assert.equal(tr.parts, M.C18A_MUSIC[id].parts); assert.equal(TRACK_IDS.includes(id), PART6_C18A_OPEN, id); assert.equal(!!tr.once, id === 'c18_title');
    assert.deepEqual(checkText(TRACK_NAMES[id]).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s|鳥|船|山|いかり|錨|飲|呑|かべ|嵐|フウラ|オルカ|ハルカ|帰/.test(TRACK_NAMES[id]), `${id}: ネタバレ`);
    assert.ok(Math.abs(TRACK_TRIM[id]) <= 3.5, id);
    assert.ok(ins.includes('cello') && ins.includes('strings') && ins.includes('piano'), `${id}: 第6部の 音`);
    assert.ok(!ins.some((i) => ['wood_flute', 'choir', 'musicbox', 'pad'].includes(i)), `${id}: 前の 部の 楽器`);
    assert.ok(!tr.sections || !/\bd[nk]:/.test(JSON.stringify(tr.sections)), `${id}: 第5部の 太鼓は つかわない`);
    // ふしが いちばん 大きい（のびる 音の 中で）
    const v = tr.parts.filter((p) => ['strings', 'cello'].includes(p.i)).map((p) => p.v), lead = tr.parts.find((p) => p.role === 'lead');
    assert.ok(lead.v >= Math.max(...v), `${id}: ふしの 大きさ`);
  }
  for (const [id, tr] of Object.entries(_TRACKS)) if (!IDS.includes(id) && !/^c18[bcd]_|^c19_/.test(id)) assert.ok(!(tr.parts || []).some((p) => ['cello', 'piano', 'toll'].includes(p.i)), `${id}: 前の 曲は つかって いない`);
  assert.ok(['cello', 'piano', 'toll'].every((k) => INSTRUMENTS[k]));
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length);
  for (const f of ['audio-c18a.js', 'sfx-c18a.js']) assert.ok(gameFiles().some((x) => x.endsWith(`public/js/client/${f}`)), f);
});

test('第6部 第1章 第1幕: 区切りの 長さ・秒・ぶつからない・つなぎ目が とぎれない', () => {
  for (const id of IDS) {
    const c = compileTrack(_TRACKS[id]), bass = c.parts.findIndex((p) => p.role === 'bass'), bad = [];
    const sec = formSec(c, c.form, c.loopFrom);
    assert.ok(sec >= RANGE[id][0] && sec <= RANGE[id][1], `${id}: ${sec.toFixed(1)} 秒`);
    const strong = c.bar === 20 ? [0, 12] : [0, c.bar / 2], beat = c.bar === 12 ? 6 : 4;
    for (const [nm, s] of Object.entries(c.segs)) {
      const lens = s.parts.map((p) => p.reduce((a, e) => a + e.len, 0));
      assert.ok(lens.every((l) => l === s.steps) && s.steps % c.bar === 0, `${id} ${nm}: ${lens}`);
      const tl = s.parts.map(timeline);
      for (let st = 0; st < s.steps; st++) {
        const k = st % c.bar;
        if (k % beat) continue;
        const at = tl.map((x, i) => (c.parts[i].drums ? null : x.find((e) => st >= e.t && st < e.t + e.len && e.ms.length)));
        at.forEach((a, i) => { if (a && i !== bass && at[bass] && strong.includes(k) && a.ms.length === 1 && [1, 6, 11].includes(pcOf(a.ms[0] - at[bass].ms[0]))) bad.push(`${nm} ${st} ぶつかり ${a.ms[0]}/${at[bass].ms[0]}`); });
        for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (at[i] && at[j]) for (const x of at[i].ms) for (const y of at[j].ms) if ([1, 13].includes(Math.abs(x - y))) bad.push(`${nm} ${st} にごり ${x}/${y}`);
      }
    }
    assert.deepEqual([...new Set(bad)], [], id);
  }
  // 音の 多い 曲は つなぎ目で とぎれない（静かな 曲の 休みは わざと）
  for (const id of ['c18_wall', 'c18_wreck', 'c18_mid', 'c18_boss', 'battle6']) {
    const c = compileTrack(_TRACKS[id]);
    for (let phase = 0; phase < (PHASES[id] || 1); phase++) {
      const f = formOfPhase(c, phase), tempo = c.phases?.[phase]?.tempo || 1, one = formSec(c, f.form) / tempo;
      assert.ok(longestRest(run(id, { phase }, one + 8), one - 2, one + 3) <= 0.8, `${id} だん ${phase}: つなぎ目`);
    }
  }
});

test('第6部 第1章 第1幕: 「帰って 来ない ふし」が どの 曲にも あり、弦の ふしは 元の 音で 終わらない', () => {
  const up = M.AWAY6_MOTIF;
  assert.deepEqual([...up].sort((a, b) => a - b).pop(), up.at(-1), 'いちばん 高い 音で 止まる');
  assert.equal(up.at(-1) % 12, 2, '元の 音の となり');
  assert.ok(!up.some((x) => [3, 4].includes(x % 12)), '長調か 短調かは 言わない');
  assert.deepEqual(Object.keys(M.C18A_LINES.away).sort(), [...IDS].sort());
  for (const [id, lines] of Object.entries(M.C18A_LINES.away)) lines.forEach((l, n) => {
    const m = midis(l), has = m.some((_, i) => up.slice(0, 4).every((x, k) => m[i + k] - m[i] === x));
    assert.ok(has, `${id} ${n}: 出だしの 4つの 音`);
  });
  for (const id of IDS) {
    const c = compileTrack(_TRACKS[id]), bad = [];
    for (const [nm, s] of Object.entries(c.segs)) c.parts.forEach((p, i) => {
      if (p.drums || p.role === 'bass' || !['cello', 'strings'].includes(p.inst)) return;
      const tl = timeline(s.parts[i]);
      tl.forEach((e, k) => { if (e.ms.length === 1 && !tl[k + 1]?.ms.length && pcOf(e.ms[0]) === HOME[id]) bad.push(`${nm} ${i} ${e.t}`); });
    });
    assert.deepEqual(bad, [], id);
  }
});

test('第6部 第1章 第1幕: 題は 上がって 終わる・鳥の 曲は はじめの 6秒が 本当の 無音・静かな 朝は 空いて いる', () => {
  const t = run('c18_title', {}, 60), top = t.filter((x) => x.f).sort((a, b) => a.t - b.t).at(-1), c = compileTrack(_TRACKS.c18_title);
  assert.equal(pcOf(Math.round(midiOf(top.f)) - HOME.c18_title), 2, 'さいごの 音は 元の 音の となり');
  assert.ok(t.every((x) => x.t < formSec(c, c.form) + 0.1), 'くり返さない');
  const end = t.filter((x) => x.t > top.t - 5 && x.inst === 'piano'); assert.equal(Math.max(...end.map((x) => x.f)), top.f, 'いちばん 高い 所で 終わる');
  const b = run('c18_birds', {}, 24).sort((a, x) => a.t - x.t);
  assert.ok(b[0].t >= 6, `はじめの 音 ${b[0].t.toFixed(1)} 秒`);
  assert.ok(b.filter((x) => x.t < 19).length <= 2, '高い 弦が 1本だけ');
  assert.ok(!_TRACKS.c18_birds.parts.some((p) => p.drums || p.i === 'toll') && !_TRACKS.c18_drift.parts.some((p) => p.drums || p.i === 'toll'), '遠くから 呼ぶ 鐘と まぎれない');
  assert.ok(longestRest(run('c18_quiet', {}, 84).filter((x) => x.inst === 'piano'), 0, 84) >= 7, 'よびかけの あとは 空ける');
});

test('第6部 第1章 第1幕: 風の 中の 曲は 区切りごとに 重なり、鳴き声の 所で 引く', () => {
  const c = compileTrack(_TRACKS.c18_wall), P = M.WALL6_PHASES;
  const on = (n) => new Set(formOfPhase(c, n).form.flatMap((nm) => c.segs[nm].parts.map((p, i) => (p.some((e) => e.f || e.drum) ? i : -1)))).size - 1;
  const n = [P.first, P.second, P.third].map(on);
  assert.ok(n[0] < n[1] && n[1] < n[2], `重なる: ${n}`);
  assert.equal(on(P.call), 1, '低い 音 1本だけ');
  assert.ok(Math.max(...run('c18_wall', { phase: P.call }, 6).map((x) => x.f || 0)) < 90);
});

test('第6部 第1章 第1幕: 山は 上るほど 音が ふえる・風の 音の ある 所と ない 所', () => {
  const c = compileTrack(_TRACKS.c18_wreck);
  let prev = [];
  assert.deepEqual([C18A_MAP.w1, C18A_MAP.w2, C18A_MAP.w3, C18A_MAP.w4].map(wreckIntensity), M.WRECK6_LEVELS);
  M.WRECK6_LEVELS.forEach((v, i) => {
    const on = c.parts.map((p, k) => k).filter((k) => (c.parts[k].minI ?? 0) <= v + 1e-9);
    assert.deepEqual(on.filter((k) => !prev.includes(k)).map((k) => (c.parts[k].drums ? 'drum' : c.parts[k].inst)).sort(), [...M.WRECK6_LAYERS[i]].sort());
    prev = on;
  });
  const after = (f) => f === 'c18a_eater';
  assert.deepEqual([wind18(C18A_MAP.drift), wind18(C18A_MAP.w1), wind18(C18A_MAP.top), wind18(C18A_MAP.top, undefined, 'c18_birds'), wind18(C18A_MAP.top, after), wind18('c17d_hill')], [false, true, true, false, false, false]);
  // 曲を 止めた 場面でも 風だけは 残る ／ 鳥の 曲が 始まると 風も 止まる
  const got = [], audio = { music: { id: 'c18_wreck' }, setIntensity() {}, setPhase() {}, setTimeOfDay() {}, playAmbience: (x) => got.push(x), stopAmbience: () => got.push(null) };
  const sa = new SceneAudio(audio, { tracks: _TRACKS }), st = { areaTrack: 'c18_wreck', intensity: 1, phase: null, tod: 'day', ambience: 'wind', wind18: true };
  sa.fieldApply(st); audio.music = null; sa.fieldApply(st); audio.music = { id: 'c18_birds' }; sa.fieldApply({ ...st, ambience: null, wind18: false });
  assert.equal(got.at(-1), null); assert.ok(got.slice(0, -1).length && got.slice(0, -1).every((x) => x === 'wind'), JSON.stringify(got));
});

test('第6部 第1章 第1幕: ふつうの 戦いは battle6・主の 曲は 戦いの ようすで 形が かわる', () => {
  for (const mapId of Object.values(C18A_MAP)) {
    assert.ok(isPart6Map(mapId) && !isPart5Map(mapId) && !isPart2Map(mapId), mapId);
    assert.equal(battleBgm({ mapId, map: { id: mapId, c18: true }, tracks: _TRACKS }), 'battle6');
  }
  assert.ok(!isPart6Map('c17d_hill') && !isPart6Map('town'));
  const I = { side: 'enemy', c18Kind: 'ikari' }, N = { side: 'enemy', c18Kind: 'nomi' }, D = M.MID6_PHASES, E = M.EATER6_PHASES;
  const T = [
    ['c18_mid', I, [[{ mode18: 'stand' }, D.drag], [{ mode18: 'down' }, D.drop], [{ mode18: 'lift' }, D.lift]], ['A', 'drop', 'lift']],
    ['c18_boss', N, [[{ pos18: { a: 0, b: 0 } }, E.far], [{ pos18: { a: 0, b: 1 } }, E.near], [{ pos18: { a: 3, b: 0 } }, E.mouth], [{ pos18: {}, down18: 1 }, E.after]], ['A', 'near', 'mouth', 'after']],
  ];
  for (const [id, base, cases, forms] of T) {
    const c = compileTrack(_TRACKS[id]), log = [];
    assert.deepEqual(forms.map((_, n) => formOfPhase(c, n).form[0]), forms, id);
    for (const [o, want] of cases) assert.equal(lord18Phase([{ ...base, ...o }], id), want, `${id} ${JSON.stringify(o)}`);
    assert.equal(lord18Phase([{ side: 'enemy', species: 'x' }], id), null); assert.equal(lord18Phase([base], 'battle6'), null); assert.equal(lord18Phase([{ ...base, side: 'ally' }], id), null);
    const sa = new SceneAudio({ music: { id }, setPhase: (x) => log.push(x), setPinch() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
    sa.battleStart();
    for (const [o] of cases) sa.battleTick({ combatants: [{ side: 'ally', alive: true, hp: 9, maxHp: 9 }, { alive: true, boss: true, species: id, ...base, hp: 900, maxHp: 1000, ...o }], boss: true });
    assert.deepEqual(log, cases.map((x) => x[1]), id);
  }
  // 近いほど、ふしの とぶ 幅が せまく なる
  const jump = (b) => { const m = midis(b); return Math.max(...m) - Math.min(...m); };
  assert.ok(jump(M.C18A_LINES.near[0]) > jump(M.C18A_LINES.near[1]) && jump(M.C18A_LINES.near[1]) >= jump(M.C18A_LINES.near.at(-1)));
});

test('第6部 第1章 第1幕: 場面の 音 … 前の 名前と かさならない・sfx() から 鳴る・4秒 いないに 止まる', () => {
  const src = readFileSync(new URL('../public/js/client/audio.js', import.meta.url), 'utf8');
  for (const id of C18A_SFX_IDS) {
    assert.match(id, /^c18a_[a-z_]+$/); assert.ok(!src.includes(`'${id}'`), id);
    const a = Object.create(GameAudio.prototype);
    a.ctx = new FakeCtx(); a.sfxGain = new FakeNode(); a.noiseBuf = a.ctx.createBuffer(1, 8000);
    stops.length = 0;
    a.sfx(id);
    assert.ok(stops.length > 0, `${id}: 鳴る`); assert.ok(Math.max(...stops.filter(Number.isFinite)) <= 4.1, `${id}: ${Math.max(...stops)}`);
  }
  for (const id of ['c18a_fuura', 'c18a_call', 'c18a_bell', 'c18a_creak', 'c18a_creak_all', 'c18a_drag', 'c18a_anchor']) assert.ok(SFX_C18A[id], id);
});
