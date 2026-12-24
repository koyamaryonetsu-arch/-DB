// 第5部 第3章の 曲（audio-c17ab.js・audio-c17cd.js）
//   幕が 開くまで 一覧に 出ない・長さ・高さ・ぶつかり・名前・つなぎ目・場所と 印で 自動・戦いの ようすで 形が かわる・ふしの つながり
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import * as AB from '../public/js/client/audio-c17ab.js';
import * as CD from '../public/js/client/audio-c17cd.js';
import { PART5_C17A_OPEN } from '../public/js/shared/maps/c17a-flags.js';
import { PART5_C17B_OPEN } from '../public/js/shared/maps/c17b-flags.js';
import { PART5_C17C_OPEN, C17C_CALLS, C17C_FLOAT } from '../public/js/shared/maps/c17c-flags.js';
import { PART5_C17D_OPEN } from '../public/js/shared/maps/c17d-flags.js';
import { BUDDY5, C15A_LINES } from '../public/js/client/audio-c15a.js';
import { HOT5_MOTIF, COLD5_MOTIF } from '../public/js/client/audio-c16a.js';
import { C15C_LINES } from '../public/js/client/audio-c15c.js';
import { compileTrack, midiOf, MusicEngine, parseNotes, formOfPhase } from '../public/js/client/music-engine.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import { SceneAudio, land17Intensity, lord17Phase, name17State, end17State, LAND17_TRACKS } from '../public/js/client/audio-scene.js';

const MUSIC = { ...AB.C17A_MUSIC, ...AB.C17B_MUSIC, ...CD.C17C_MUSIC, ...CD.C17D_MUSIC };
const OPEN = { c17a: PART5_C17A_OPEN, c17b: PART5_C17B_OPEN, c17_mid: PART5_C17A_OPEN, c17c: PART5_C17C_OPEN, c17_boss: PART5_C17D_OPEN, c17_end: PART5_C17D_OPEN };
const RANGE = { c17a: [80, 88], c17b: [55, 65], c17_mid: [42, 49], c17c: [65, 72], c17_boss: [25, 30], c17_end: [12, 15] }; // くり返しの ひとまわり（秒）
const SEA = ['c17c', 'c17_end']; // 弦（海岸の 波・2つの 山）を つかって よい 曲（台本の 指定）
const IDS = Object.keys(OPEN);
const secOf = (c, nm) => (c.segs[nm].steps * 60) / (c.segs[nm].bpm || c.bpm) / 4;
const formSec = (c, form, from = 0) => form.slice(from).reduce((a, n) => a + secOf(c, n), 0);
const melOf = (list) => parseNotes([list].flat().join(' ')).map((e) => ({ len: e.len, m: e.f ? Math.round(midiOf(e.f)) : null }));
const pcOf = (m) => ((m % 12) + 12) % 12;
const timeline = (p) => {
  let t = 0;
  return p.map((e) => { const o = { t, len: e.len, m: e.f ? Math.round(midiOf(e.f)) : null, ms: (e.fs || (e.f ? [e.f] : [])).map((f) => Math.round(midiOf(f))), drum: e.drum }; t += e.len; return o; });
};

// ───── 小さな にせの AudioContext（audio-c16bcd.test.js と 同じ）─────
class FakeParam { constructor(v = 0) { this.value = v; } }
for (const k of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'setValueCurveAtTime', 'cancelScheduledValues']) FakeParam.prototype[k] = function same() { return this; };
class FakeNode {
  constructor() { for (const p of ['gain', 'frequency', 'detune', 'Q', 'pan', 'threshold', 'knee', 'ratio', 'attack', 'release']) this[p] = new FakeParam(p === 'gain' ? 1 : 0); }
  connect(n) { return n; }
  disconnect() {}
  start() {}
  stop() {}
  setPeriodicWave() {}
}
class FakeCtx {
  constructor() { this.currentTime = 0; this.sampleRate = 8000; this.destination = new FakeNode(); }
  createPeriodicWave(re, im) { return { re, im }; }
  createBuffer(ch, len) { const d = [...Array(ch)].map(() => new Float32Array(len)); return { getChannelData: (i) => d[i], length: len }; }
}
for (const k of ['Gain', 'Oscillator', 'BiquadFilter', 'BufferSource', 'StereoPanner', 'Convolver', 'WaveShaper', 'DynamicsCompressor']) FakeCtx.prototype[`create${k}`] = () => new FakeNode();
const RING = ['pluck', 'marimba', 'musicbox', 'bell'];
// 何も 鳴って いない 間の いちばん 長い 秒（たいこ・はじく 音は すぐ 消えると 数える）
const longestRest = (log, from, to) => {
  let end = from, max = 0;
  for (const x of [...log].sort((a, b) => a.t - b.t)) {
    if (x.t >= to) break;
    max = Math.max(max, x.t - end);
    end = Math.max(end, x.t + (x.kind === 'd' ? 0.1 : RING.includes(x.inst) ? Math.min(x.dur, 0.4) : x.dur));
  }
  return Math.max(max, to - end);
};
const run = (id, { phase = 0, intensity = 1 } = {}, sec) => {
  const ctx = new FakeCtx(), eng = new MusicEngine(ctx, ctx.destination, { offline: true }), log = [];
  eng.voice = (f, t, dur, inst, vel, dest) => log.push({ kind: 'v', f, t, dur, inst, dest });
  eng.drum = (d, t, vel, dest) => log.push({ kind: 'd', d, t, dest });
  eng.start(id, _TRACKS[id], 0);
  eng.adaptive.setPhase(phase);
  eng.adaptive.setIntensity(intensity);
  eng.pump(sec);
  return log;
};
const layersOf = (id, levels, layers, drumNames) => {
  const c = compileTrack(_TRACKS[id]);
  let n = 0, prev = [];
  const keys = c.parts.map((p) => (p.drums ? drumNames[n++] : p.inst));
  levels.forEach((v, i) => {
    const on = c.parts.map((p, k) => k).filter((k) => (c.parts[k].minI ?? 0) <= v + 1e-9);
    assert.deepEqual(on.filter((x) => !prev.includes(x)).map((k) => keys[k]).sort(), [...layers[i]].sort(), `${id} ${v}`);
    prev = on;
  });
};
const lit = (...l) => (f) => l.includes(f);

test('第5部 第3章: 約束の 曲・幕が 開くまで 一覧に 出ない・名前・大きさの そろえ・楽器', () => {
  assert.deepEqual(Object.keys(MUSIC).sort(), [...IDS].sort());
  for (const id of IDS) {
    assert.equal(_TRACKS[id].parts, MUSIC[id].parts); assert.equal(TRACK_IDS.includes(id), OPEN[id], id); assert.ok(!_TRACKS[id].once);
    assert.deepEqual(checkText(TRACK_NAMES[id]).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s|星|船|卵|鉄|番号|ロボ|相棒|とびら|名前|子守|完/.test(TRACK_NAMES[id]), `${id}: ネタバレ`);
    assert.ok(Math.abs(TRACK_TRIM[id]) <= 3.5, id);
    assert.ok(_TRACKS[id].parts.some((p) => p.i === 'wood_flute') && _TRACKS[id].parts.some((p) => p.i === 'choir'), `${id}: 第5部の 音`);
    assert.ok(!_TRACKS[id].parts.some((p) => (SEA.includes(id) ? ['musicbox', 'pad'] : ['strings', 'musicbox', 'pad']).includes(p.i)), `${id}: 第5部の 楽器`);
    assert.equal(_TRACKS[id].ch.length, _TRACKS[id].parts.length);
  }
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length);
  for (const f of ['audio-c17ab.js', 'audio-c17cd.js']) assert.ok(gameFiles().some((x) => x.endsWith(`public/js/client/${f}`)), f);
});

test('第5部 第3章: 区切りの 長さ・秒・高さ・とびすぎない・強拍で ぶつからない・つなぎ目', () => {
  for (const id of IDS) {
    const c = compileTrack(_TRACKS[id]);
    const bass = c.parts.findIndex((p) => p.role === 'bass');
    const sec = formSec(c, c.form, c.loopFrom);
    assert.ok(sec >= RANGE[id][0] && sec <= RANGE[id][1], `${id}: ${sec.toFixed(1)} 秒`);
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
    // 風鈴（c17a の ベル）は ふしでは ないので とんで よい
    for (const f of [c, ...(c.phaseForms || []).filter(Boolean)]) for (const i of sings.filter((k) => !(id === 'c17a' && c.parts[k].inst === 'bell'))) {
      let prev = null, gap = 0;
      for (const nm of [...f.form, ...f.form.slice(f.loopFrom)]) for (const e of c.segs[nm].parts[i]) {
        if (!e.f) { gap += e.len; continue; }
        const m = Math.round(midiOf(e.f));
        if (prev !== null && gap < c.bar && Math.abs(m - prev) > 12) bad.push(`${nm} とび ${prev}→${m}`);
        prev = m; gap = 0;
      }
    }
    assert.deepEqual([...new Set(bad)], [], id);
    const total = formSec(c, c.form);
    assert.ok(longestRest(run(id, {}, total + 8).filter((x) => x.t > total - 6), total - 2, total + 3) <= 0.8, `${id}: つなぎ目`);
  }
});

test('第5部 第3章: 風鈴の 森 … 左右の 風鈴が ずれて 鳴る・第1幕の あと 声と 太鼓', () => {
  layersOf('c17a', AB.LEAF5_LEVELS, AB.LEAF5_LAYERS, ['air', 'drum']);
  assert.deepEqual([lit(), lit('c17_act1')].map((h) => land17Intensity('c17a_iron', h).c17a), AB.LEAF5_LEVELS);
  const seg = compileTrack(_TRACKS.c17a).segs.A, [l, r] = [2, 3].map((i) => timeline(seg.parts[i]).filter((e) => e.m !== null).map((e) => e.t));
  assert.ok(l.length > 14 && r.length > 20); assert.ok(l.filter((t) => r.includes(t)).length <= 5, '同時に 鳴るのは たまに');
  assert.ok(!_TRACKS.c17a.sections.A.some((x) => / R:| h:/.test(` ${x}`)), 'かたい 機械の 音は 入れない');
});

test('第5部 第3章: 子守り歌は 船団の ふしと 同じ 形（短調 → 長調）・庭では みんなの 声', () => {
  layersOf('c17b', [0.6, 1], AB.LULL5_LAYERS, []);
  for (const [m, v] of Object.entries(AB.LULL5_LEVELS)) assert.equal(land17Intensity(m).c17b, v, m);
  const a = melOf(C15C_LINES.crewA.slice(0, 6)), b = melOf(AB.C17AB_LINES.lullA.slice(0, 6));
  assert.deepEqual(b.map((e) => e.len), a.map((e) => e.len), '同じ きざみ');
  const up = (l) => l.filter((e) => e.m !== null).map((e, i, x) => (i ? Math.sign(e.m - x[i - 1].m) : 0));
  assert.deepEqual(up(b), up(a), '同じ 上がり下がり');
  const d = b.map((e, i) => (e.m === null ? 0 : e.m - b[0].m - (a[i].m - a[0].m)));
  assert.ok(d.every((x) => x >= 0 && x <= 1), `短い 3度・6度が 長く なるだけ: ${d}`); assert.ok(d.filter((x) => x === 1).length >= 5);
  const song = melOf(AB.C17AB_LINES.leafSong).filter((e) => e.m !== null).map((e) => e.m).slice(1), lull = melOf(AB.C17AB_LINES.lullA.slice(0, 4)).filter((e) => e.m !== null).map((e) => e.m);
  assert.deepEqual(song.slice(0, lull.length).map((m) => m - song[0]), lull.map((m) => m - lull[0]), '森の 葉も 同じ ふし');
  const spd = (id) => _TRACKS[id].bpm; assert.ok(spd('c17b') < spd('c15c_boss') / 2, 'ずっと ゆっくり');
});

test('第5部 第3章: 主の 曲は 戦いの ようすで 形が かわる', () => {
  const foe = (o) => [{ side: 'enemy', ...o }];
  const P = AB.COUNT5_PHASES, Z = CD.ZERO5_PHASES;
  const T = [
    ['c17_mid', { c17Kind: 'counter' }, [[{}, 0], [{ slip17: 2 }, P.slip], [{ slip17: 2, dizzy17: 1 }, P.dizzy], [{ dizzy17: 1, down17: 1 }, P.bow], [{ slip17: 0 }, 0]], ['A', 'slip', 'dizzy', 'bow']],
    ['c17_boss', { c17Kind: 'zero' }, [[{}, 0], [{ stage17: 1 }, Z.friends], [{ stage17: 2, hush17: 1 }, Z.stop], [{ stage17: 2 }, Z.name], [{ stage17: 2, down17: 1 }, Z.calm]], ['num', 'f1', 'stop', 'pal', 'calm']],
  ];
  for (const [id, base, cases, forms] of T) {
    const c = compileTrack(_TRACKS[id]);
    assert.deepEqual(forms.map((_, n) => formOfPhase(c, n).form[0]), forms, id);
    for (const [o, want] of cases) assert.equal(lord17Phase(foe({ ...base, ...o }), id), want, `${id} ${JSON.stringify(o)}`);
    assert.equal(lord17Phase(foe({ species: 'x' }), id), null); assert.equal(lord17Phase(foe(base), 'battle5'), null); assert.equal(lord17Phase([{ side: 'ally', ...base }], id), null);
    const log = [], sa = new SceneAudio({ music: { id }, setPhase: (x) => log.push(x), setPinch() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
    sa.battleStart();
    const list = cases.slice(0, forms.length);
    for (const [o] of list) sa.battleTick({ combatants: [{ side: 'ally', alive: true, hp: 9, maxHp: 9 }, { side: 'enemy', alive: true, boss: true, species: id, ...base, hp: 900, maxHp: 1000, ...o }], boss: true });
    assert.deepEqual(log, list.map((x) => x[1]), id);
    forms.forEach((nm, phase) => nm !== 'stop' && assert.ok(longestRest(run(id, { phase }, 24), 2, 22) <= 0.8, `${id} だん ${phase}: とぎれない`));
  }
});

test('第5部 第3章: 数え係 … ふしが 数を かぞえて、太鼓が たしかめる・ずれると 3拍と 5拍', () => {
  assert.deepEqual(AB.C17AB_LINES.countA.slice(0, 4).map((b) => melOf(b).filter((e) => e.m !== null).length), [1, 2, 3, 4]);
  const seg = compileTrack(_TRACKS.c17_mid).segs;
  const hits = (nm, i, kind) => timeline(seg[nm].parts[i]).filter((e) => (kind ? e.drum === kind : e.m !== null)).map((e) => e.t);
  assert.deepEqual([0, 1, 2, 3].map((b) => hits('A', 6, 'dk').filter((t) => t >= b * 16 && t < b * 16 + 16).length), [1, 2, 3, 4]);
  assert.deepEqual(hits('slip', 5, 'dn'), [0, 12, 32, 44, 64, 76, 96, 108], '3拍・5拍');
  assert.equal(seg.slip.steps % 16, 0);
});

test('第5部 第3章: 名前を よぶたびに 楽器が 1つ もどる（順番は 自由・どの 組み合わせでも にごらない）', () => {
  const tr = _TRACKS.c17c, c = compileTrack(tr), KEYS = Object.keys(C17C_CALLS);
  assert.deepEqual(Object.keys(CD.SEVEN5), KEYS);
  for (const k of KEYS) assert.deepEqual(tr.parts.filter((p) => p.tag === k).map((p) => (p.drums ? 'drum' : p.i)), CD.SEVEN5[k], k);
  // どの 2つの パートも、4歩ごとに 半音で ぶつからない → どの 組み合わせでも 大丈夫
  const bad = [];
  for (const nm of ['A', 'B', 'A2', 'go', 'goB']) {
    const tl = c.segs[nm].parts.map(timeline);
    for (let st = 0; st < c.segs[nm].steps; st += 4) {
      const at = tl.map((x) => x.find((e) => st >= e.t && st < e.t + e.len && e.ms.length));
      for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (at[i] && at[j]) for (const x of at[i].ms) for (const y of at[j].ms) if ([1, 11, 13].includes(Math.abs(x - y))) bad.push(`${nm} ${st} ${i}/${j} ${x}/${y}`);
    }
  }
  assert.deepEqual(bad, []);
  const st = (qs, ...f) => name17State(qs, lit(...f));
  assert.deepEqual(st(null), { phase: 0, tags: [] });
  assert.deepEqual(st(null, C17C_CALLS.camp, C17C_CALLS.mt), { phase: 0, tags: ['camp', 'mt'] });
  assert.equal(st({ song17: 1 }, C17C_CALLS.camp).phase, CD.NAME5_PHASES.song);
  assert.deepEqual(st(null, C17C_FLOAT), { phase: CD.NAME5_PHASES.go, tags: KEYS });
  // つなぎ: 0こでも [] を 送る（null だと ぜんぶ 鳴って しまう）
  const got = [], sa = new SceneAudio({ music: { id: 'c17c' }, setIntensity() {}, setPhase: (x) => got.push(x), setTags: (x) => got.push(x), setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  for (const s of [st(null), st(null), st(null, C17C_CALLS.river), st({ song17: 1 }, C17C_CALLS.river)]) sa.fieldApply({ areaTrack: 'c15_land', intensity: 1, name17: s, phase: null, tod: 'day', ambience: null });
  assert.deepEqual(got, [0, [], ['river'], 1]);
  // 歌の 形は、土地の 楽器が ぜんぶ 休み
  assert.ok(tr.parts.every((p, i) => !p.tag || c.segs.song.parts[i].every((e) => !e.f && !e.drum)));
});

test('第5部 第3章: 0番の 竜 … 番号の 4つの 音 → 土地の ふしが 重なる → 止まる → 相棒の ふしが まん中 → うたに なる', () => {
  const L = CD.C17CD_LINES, c = compileTrack(_TRACKS.c17_boss), ms = (x) => melOf(x).filter((e) => e.m !== null).map((e) => e.m), sh = (x, n) => ms(x).slice(0, n).map((m, _, l) => m - l[0]);
  assert.ok(new Set(ms(L.num[0])).size === 1 && ms(L.num[0]).length === 4); assert.deepEqual(sh(L.calm[0], 4), [0, 0, 0, 0]);
  assert.deepEqual(L.friends[0].flute, C15A_LINES.landA); assert.deepEqual(sh(L.friends[0].brass[3], 5), HOT5_MOTIF); assert.deepEqual(sh(L.friends[0].bell[3], 4), COLD5_MOTIF);
  assert.deepEqual(L.pal.flute, BUDDY5);
  assert.ok(c.segs.stop.parts.every((p) => p.every((e) => !e.f && !e.drum)), '本当に 止まる');
  assert.ok(run('c17_boss', { phase: 2 }, 12).filter((x) => x.t > 4).length === 0);
});

test('第5部 第3章: 終わりの 曲 … 一覧は 進むほど 厚く・いつでも 静かに 着く・題は さいごまで 鳴り切る', () => {
  const id = 'c17_end', c = compileTrack(_TRACKS[id]), L = CD.C17CD_LINES, P = CD.END5_PHASES;
  assert.deepEqual([0, 1, 2, 3].map((n) => formOfPhase(c, n).form), [['title', 'end', 'lamp'], ['names', 'namesB'], ['hush'], ['reply', 'pal', 'land']]);
  assert.ok(Math.abs(formSec(c, ['names', 'namesB']) - 45) < 2, '一覧は 45秒');
  const on = CD.END5_STEPS.map((v) => c.parts.filter((p) => (p.minI ?? 0) <= v + 1e-9).length); assert.deepEqual(on, [8, 9, 10, 11, 12]);
  const q = (end17, names17) => end17State({ end17, names17 });
  assert.equal(end17State(null), null); assert.equal(end17State({}), null);
  assert.deepEqual([0, 0.2, 0.4, 0.6, 0.8, 1].map((p) => q('names', p).intensity), [...CD.END5_STEPS, 0.8]);
  for (const [k, v] of Object.entries(P)) assert.equal(q(k).phase, v, k);
  assert.ok(['title', 'hush', 'dawn'].every((k) => q(k).intensity === 1));
  // 一覧の どの 小節で 切りあげても、「静かに」の 出だし（レと ラ）と にごらない
  const first = c.segs.hush.parts.map(timeline).flatMap((x) => x.filter((e) => e.t < 8 && e.m !== null).flatMap((e) => e.ms.map(pcOf)));
  assert.deepEqual([...new Set(first)].sort((a, b) => a - b), [2, 9]);
  assert.deepEqual(L.title.slice(0, 4), C15A_LINES.titleA, '題の 曲と 同じ はじまり');
  const last = melOf(L.titleEnd).filter((e) => e.m !== null).pop(); assert.equal(pcOf(last.m), 2); assert.ok(last.len >= 32, 'さいごの レを のばし切る');
  for (const phase of [1, 2, 3]) assert.ok(longestRest(run(id, { phase }, 40), 2, 38) <= 0.8, `だん ${phase}: とぎれない`);
  const got = [], sa = new SceneAudio({ music: { id }, setIntensity: (v) => got.push(['i', v]), setPhase: (v) => got.push(['p', v]), setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  for (const e of [q('names', 0), q('names', 0.5), null, q('hush'), null, q('title')]) sa.fieldApply({ areaTrack: 'c15_camp', intensity: 1, end17: e, phase: null, tod: 'day', ambience: null });
  assert.deepEqual(got, [['p', 1], ['i', 0.2], ['i', 0.5], ['p', 2], ['i', 1], ['p', 0]]);
});

test('第5部 第3章: 土地の 曲の 強さは イベントの 曲の 時も 送る', () => {
  for (const id of LAND17_TRACKS) for (const area of [id, 'c15_land']) {
    const got = [], sa = new SceneAudio({ music: { id }, setIntensity: (v) => got.push(v), setPhase() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
    for (const v of [0.5, 0.5, 1]) sa.fieldApply({ areaTrack: area, intensity: area === id ? v : 1, land17Intensity: { [id]: v }, phase: null, tod: 'day', ambience: null });
    assert.deepEqual(got, [0.5, 1], `${id} ${area}`);
  }
});
