// 第4部 F班: 第4部 第3章 第3幕「四つのほしがり」（audio-c14c.js）・第4幕「わけあう日」（audio-c14d.js）の 曲
//   幕が 開くまで 一覧に 出ない・区切りの 長さ・高さ・ぶつかり・名前（ネタバレなし）・
//   国の しるし（tag）: 手分けの 道は 国ごとに メロディの 楽器が ちがい、ほかの 組が おわると その 国の 楽器が 加わる・ほしがり戦の 4通り・弱った 時は 子どもの ふしだけ・
//   大きな ほしがりは「わける」で 歌に かわる・歌の さいごの 1行・約5分の 完全な 形
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS, GameAudio } from '../public/js/client/audio.js';
import { C14C_TRACKS, C14C_IDS, C14C_LINES, LANDS, LAND_INST, HOLLOW_MOTIF, CHILD, CHILD_WEAK, landBar, hoshiSong, hoshiReply } from '../public/js/client/audio-c14c.js';
import {
  C14D_TRACKS, C14D_IDS, C14D_LINES, LAST_LINE, LAST_LYRICS, LETTER_LEVELS, DEEP_DARK, DEEP_LIGHT, SONG_FORM, SONG_LAST_AT, PARTY_FORM, PARTY_LAST_FORM,
} from '../public/js/client/audio-c14d.js';
import { C14A_LINES, shift } from '../public/js/client/audio-c14a.js';
import { C14B_LINES, LAST_NOTE } from '../public/js/client/audio-c14b.js';
import { LAND_MOTIFS, STOLEN_MOTIFS } from '../public/js/client/audio-c13d.js';
import { PART4_C14C_OPEN } from '../public/js/shared/maps/c14c-flags.js';
import { PART4_C14D_OPEN } from '../public/js/shared/maps/c14d-flags.js';
import { compileTrack, midiOf, MusicEngine, parseNotes, formOfPhase, phaseOf, partTagOn, AdaptiveState, MAX_PHASE, legacyChannels } from '../public/js/client/music-engine.js';
import { INSTRUMENTS } from '../public/js/client/music-inst.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import {
  battleBgm, isPart4Track, isPart4Map, SceneAudio, landTags, landOfMap, landOfFoes, HOSHI_KEYS, hoshiWeakOn, SHARE_KEY, sharePhase, shareStepOf, deepPhase, FORM_KEYS, FORM_KEYS0,
} from '../public/js/client/audio-scene.js';

const C_IDS = ['c14c_road', 'c14c_hoshi', 'c14c_table'];
const D_IDS = ['c14d_letter', 'c14d_deep', 'c14d_big', 'c14d_party', 'c14d_roll'];
const IDS = [...C_IDS, ...D_IDS];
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

const tagged = (id, tags, sec, phase = 0) => {
  const { eng, log } = spyEngine();
  eng.start(id, _TRACKS[id], 0);
  eng.adaptive.setTags(tags);
  eng.adaptive.setPhase(phase);
  eng.pump(sec);
  return log;
};
const fakeAudio = (id) => { const got = { tags: [], phase: [] }; return { got, music: { id }, setTags: (v) => got.tags.push(v), setPhase: (v) => got.phase.push(v), setIntensity() {}, setPinch() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }; };

test('第4部 F 第3章 第3・4幕: 約束の id・幕が 開くまで 一覧に 出ない・名前（ネタバレなし）・大きさの そろえ・くり返す 曲', () => {
  assert.deepEqual(C14C_IDS, C_IDS);
  assert.deepEqual(C14D_IDS, D_IDS);
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.parts, { ...C14C_TRACKS, ...C14D_TRACKS }[id].parts, id);
    assert.equal(TRACK_IDS.includes(id), id.startsWith('c14c') ? PART4_C14C_OPEN : PART4_C14D_OPEN, `${id}: 開くまで 数えない`);
    assert.ok(isPart4Track(id) && !tr.once, id);
    const name = TRACK_NAMES[id];
    assert.ok(name && !/\s/.test(name), id);
    assert.deepEqual(checkText(name).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/影|ほしがり|オワン|ナカツ|谷|大皿|皿|王|約束|言えな|最後|席|弱|守|防|見て|助け|ごめん/.test(name), `${id}: ネタバレ ${name}`);
    assert.ok(Math.abs(TRACK_TRIM[id]) <= 3, `${id}: ${TRACK_TRIM[id]}`);
    // 前の音: 国ごとの パートは 1つだけ（4つの 国が いっしょに 鳴らない）
    assert.equal(legacyChannels(tr).ch, tr.ch, id);
    assert.equal(tr.ch.length, tr.parts.filter((p) => p.tagDef !== false).length, id);
  }
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length);
  for (const f of ['audio-c14c.js', 'audio-c14d.js']) assert.ok(gameFiles().some((x) => x.endsWith(`public/js/client/${f}`)), f);
  for (const m of ['c14c_water', 'c14c_wind', 'c14d_deep_2']) assert.equal(isPart4Map(m) && battleBgm({ snapBgm: 'battle', mapId: m, has: (x) => !!_TRACKS[x] }), 'battle4', m);
});

test('第4部 F 第3章 第3・4幕: 区切りの 長さ・ひと周りの 秒・高さ・とびすぎない・強拍で ぶつからない・つなぎ目', () => {
  const range = { c14c_road: [55, 70], c14c_hoshi: [40, 60], c14c_table: [65, 90], c14d_letter: [55, 75], c14d_deep: [50, 70], c14d_big: [50, 70], c14d_party: [75, 100], c14d_roll: [290, 330] };
  for (const id of IDS) {
    const c = compileTrack(_TRACKS[id]);
    const bass = c.parts.findIndex((p) => p.role === 'bass');
    const sec = formSec(c, c.form, c.loopFrom);
    assert.ok(sec >= range[id][0] && sec <= range[id][1], `${id}: ${sec.toFixed(1)} 秒`);
    for (const p of c.parts) if (p.inst) assert.ok(INSTRUMENTS[p.inst], p.inst);
    // メロディに なる パート（歌う・こたえる）
    const sings = c.parts.map((p, i) => i).filter((i) => !c.parts[i].drums && i !== bass && (c.parts[i].role === 'lead' || c.parts[i].v >= 0.1));
    const bad = [];
    for (const [nm, s] of Object.entries(c.segs)) {
      const lens = s.parts.map((p) => p.reduce((a, e) => a + e.len, 0));
      assert.ok(lens.every((l) => l === s.steps) && s.steps % c.bar === 0, `${id} ${nm}: ${lens}`);
      const tl = s.parts.map(timeline);
      for (const i of sings) for (const e of tl[i]) if (e.m !== null && (e.m < 64 || e.m > 95)) bad.push(`${nm} パート${i} 高さ ${e.m}`);
      for (const e of tl[bass]) if (e.m !== null && (e.m < 31 || e.m > 62)) bad.push(`${nm} ベース ${e.m}`);
      for (let st = 0; st < s.steps; st += 8) {
        const at = tl.map((x, i) => (c.parts[i].drums ? null : x.find((e) => st >= e.t && st < e.t + e.len && e.ms.length)));
        for (const i of sings) if (at[i] && at[bass] && at[i].ms.length === 1 && [1, 6, 11].includes(pcOf(at[i].m - at[bass].m))) bad.push(`${nm} ${st} ぶつかり ${at[i].m}/${at[bass].m}`);
        for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
          if (!at[i] || !at[j]) continue;
          // 'at:国' どうしは いっしょに 鳴らない
          if (String(c.parts[i].tag).startsWith('at:') && String(c.parts[j].tag).startsWith('at:')) continue;
          for (const x of at[i].ms) for (const y of at[j].ms) if ([1, 13].includes(Math.abs(x - y))) bad.push(`${nm} ${st} にごり p${i}/p${j} ${x}/${y}`);
        }
      }
    }
    for (const i of sings) for (const f of [c, ...(c.phaseForms || []).filter(Boolean)]) {
      let prev = null;
      let gap = 0;
      for (const nm of [...f.form, ...f.form.slice(f.loopFrom)]) for (const e of c.segs[nm].parts[i]) {
        if (!e.f) { gap += e.len; continue; }
        const m = Math.round(midiOf(e.f));
        if (prev !== null && gap < c.bar && Math.abs(m - prev) > 12) bad.push(`パート${i} ${nm} とび ${prev}→${m}`);
        prev = m;
        gap = 0;
      }
    }
    assert.deepEqual([...new Set(bad)], [], id);
    if (id === 'c14d_roll') continue; // わざと 音を 止める 所が ある（下の テスト）
    const total = formSec(c, c.form);
    const log = run(id, {}, total + 8).log;
    assert.ok(longestRest(log, 0, 7) <= 1, `${id}: はじめの 休み`);
    assert.ok(longestRest(log.filter((x) => x.t > total - 6), total - 2, total + 3) <= 0.8, `${id}: つなぎ目`);
  }
});

test('第147回 F: しるし（tag）の しくみ … その しるしが ある 時だけ 鳴る・送らなければ 曲の きまり・曲が かわると 消える', () => {
  const p = (tag, tagDef = true) => ({ tag, tagDef });
  assert.deepEqual([partTagOn(p(null)), partTagOn(p(null), []), partTagOn(p('a')), partTagOn(p('a', false)), partTagOn(p('a'), ['b']), partTagOn(p('a', false), ['a'])], [true, true, true, false, false, true]);
  const a = new AdaptiveState();
  assert.equal(a.want.tags ?? null, null);
  a.setTags(['x', 'x', 'y']);
  assert.deepEqual(a.latch().tags, ['x', 'y']);
  a.onTrack('field');
  assert.equal(a.cur.tags ?? null, null);
  a.setTags('x');
  assert.equal(a.want.tags ?? null, null, '配列でなければ しるしなし');
  // tag の ない 今までの 曲は 何を 送っても 同じ
  const f = (t) => tagged('c14_share', t, 12).length;
  assert.equal(f(['at:water']), f(null));
  assert.equal(typeof GameAudio.prototype.setTags, 'function');
});

test('第4部 F 第3章 第3幕: 手分けの 道 … 4つの 所で 同じ ふし・メロディの 楽器が ちがう・ほかの 組が おわると その 国の 楽器が 加わる', () => {
  const c = compileTrack(_TRACKS.c14c_road);
  const sec = formSec(c, c.form) - 0.5;
  const mel = {};
  for (const [i, k] of LANDS.entries()) {
    assert.equal(c.parts[i].tag, `at:${k}`);
    for (const nm of c.form) assert.deepEqual(notesOf(c.segs[nm].parts[i]), notesOf(c.segs[nm].parts[0]), `${k} ${nm}: 同じ ふし`);
    mel[k] = c.parts[i].inst;
  }
  assert.equal(new Set(Object.values(mel)).size, 4, 'メロディの 楽器が 4つとも ちがう');
  const count = (log, inst) => log.filter((x) => x.inst === inst).length;
  for (const k of LANDS) {
    const alone = tagged('c14c_road', landTags(k), sec);
    assert.ok(count(alone, LAND_INST[k]) > 30, `${k}: その 国の 楽器`);
    for (const o of LANDS) if (o !== k) {
      const more = tagged('c14c_road', landTags(k, (f) => f === `c14c_h_${o}`), sec);
      assert.ok(count(more, LAND_INST[o]) > count(alone, LAND_INST[o]) + 30, `${k} に ${o} の 楽器が とどく`);
      assert.equal(count(more, mel[k]) - (mel[k] === LAND_INST[o] ? count(more, mel[k]) - count(alone, mel[k]) : 0), count(alone, mel[k]), 'ふしは かわらない');
    }
  }
  // しるしの きまり
  assert.deepEqual(landTags(null), null);
  assert.deepEqual(landTags('lamp'), ['at:lamp', 'lamp']);
  assert.deepEqual(landTags('lamp', (f) => ['c14c_h_water', 'c14c_h_lamp'].includes(f)), ['at:lamp', 'lamp', 'water']);
  assert.deepEqual(landTags(null, (f) => f === 'c14c_h_wind'), ['at:wind', 'wind']);
  assert.deepEqual(['c14c_water', 'c14c_bread', 'c14c_lamp', 'c14c_wind', 'c14c_table', 'c14b_town', null].map(landOfMap), ['water', 'bread', 'lamp', 'wind', null, null, null]);
  // ゲームから: 場所の 曲でも イベントの 曲でも 送る。同じ 物は 送りなおさない。ほかの 曲には 送らない
  for (const area of ['c14c_road', 'field']) {
    const au = fakeAudio('c14c_road');
    const sa = new SceneAudio(au, { tracks: _TRACKS });
    const st = { areaTrack: area, intensity: 1, phase: null, tod: 'day', ambience: null, landTags: ['at:water', 'water'] };
    sa.fieldApply(st); sa.fieldApply(st); sa.fieldApply({ ...st, landTags: ['at:water', 'water', 'wind'] });
    assert.deepEqual(au.got.tags, [['at:water', 'water'], ['at:water', 'water', 'wind']], area);
  }
  const other = fakeAudio('field');
  new SceneAudio(other, { tracks: _TRACKS }).fieldApply({ areaTrack: 'field', intensity: 1, phase: null, tod: 'day', ambience: null, landTags: ['at:water'] });
  assert.deepEqual(other.got.tags, []);
});

test('第4部 F 第3章 第3幕: ほしがり戦 … 空っぽの ふしに その 国の ふしが こたえる 4通り・弱った 時（hoshiWeak）は 子どもの ふしだけ', () => {
  const c = compileTrack(_TRACKS.c14c_hoshi);
  for (const b of [0, 4]) assert.deepEqual(head(C14C_LINES.hoshiA[b], 4), HOLLOW_MOTIF, `${b + 1}小節め`);
  const key = { water: 'water', bread: 'harvest', lamp: 'lamp', wind: 'wind' };
  for (const k of LANDS) {
    const n = LAND_MOTIFS[key[k]].length;
    assert.deepEqual(head(hoshiReply(k)[1], n), LAND_MOTIFS[key[k]], `${k}: 明るい ふしで こたえる`);
    assert.deepEqual(head(hoshiSong(k)[0], n), STOLEN_MOTIFS[key[k]], `${k}: うばわれた 形で 歌う`);
    assert.deepEqual(shape(lineNotes(landBar(k, 72))), LAND_MOTIFS[key[k]]);
  }
  const foe = { c14c_hw: 'water', c14c_hb: 'bread', c14c_hl: 'lamp', c14c_hf: 'wind' };
  const seen = new Set();
  for (const [sp, k] of Object.entries(foe)) {
    assert.equal(landOfFoes([{ species: sp }]), k);
    assert.equal(landOfFoes([{ species: `${sp}~weak` }]), k);
    const log = tagged('c14c_hoshi', landTags(k), 40);
    const reply = log.filter((x) => Object.values(LAND_INST).includes(x.inst)).map((x) => x.inst);
    assert.equal(reply.filter((x) => x !== LAND_INST[k]).filter((x) => x !== 'musicbox').length, 0, `${sp}: ほかの 国の 楽器は 鳴らない`);
    assert.ok(reply.filter((x) => x === LAND_INST[k]).length > 40, sp);
    seen.add(log.map((x) => `${x.inst}${Math.round(x.f || 0)}`).join());
  }
  assert.equal(seen.size, 4, '4通り');
  assert.equal(landOfFoes([{ species: 'c14a_piper' }]), null);
  // 弱った 時: オルゴールの 子どもの ふしだけ（声の 高さ レ5 から）
  for (let n = 4; n <= 7; n++) assert.deepEqual(formOfPhase(c, n).form, ['weak']);
  const weak = tagged('c14c_hoshi', landTags('water'), 30, 4);
  assert.deepEqual([...new Set(weak.map((x) => x.inst || 'たいこ'))], ['musicbox']);
  assert.deepEqual(weak.slice(0, 8).map((x) => Math.round(midiOf(x.f))), lineNotes(CHILD_WEAK).slice(0, 8));
  assert.equal(lineNotes(CHILD)[0], lineNotes([LAST_NOTE])[0]);
  assert.deepEqual(HOSHI_KEYS, ['hoshiWeak']);
  assert.ok(![...FORM_KEYS, ...FORM_KEYS0].includes('hoshiWeak') && ![...FORM_KEYS, ...FORM_KEYS0].includes(SHARE_KEY));
  assert.deepEqual([hoshiWeakOn([{ hoshiWeak: true }]), hoshiWeakOn([{ hoshiWeak: 0 }]), hoshiWeakOn([{ side: 'ally', hoshiWeak: true }])], [true, false, false]);
  const au = fakeAudio('c14c_hoshi');
  const sa = new SceneAudio(au, { tracks: _TRACKS });
  sa.battleStart();
  const done = new Set();
  const tick = (extra) => sa.battleTick({ combatants: [{ side: 'ally', alive: true, hp: 9, maxHp: 9 }, { side: 'enemy', alive: true, boss: true, species: 'c14c_hl', hp: 900, maxHp: 1000, ...extra }], boss: true, hasFlag: (f) => done.has(f) });
  tick({}); done.add('c14c_h_wind'); tick({}); tick({ hp: 1, hoshiWeak: true });
  assert.deepEqual(au.got.tags, [['at:lamp', 'lamp'], ['at:lamp', 'lamp', 'wind']], '戦いの 間に ほかの 組が おわっても とどく');
  assert.deepEqual(au.got.phase, [0, 5]);
});

test('第4部 F 第3章 第3幕: 四人の 王の 食卓 … 約束の 夜の ふしから・1人ずつ 1行・いっしょに サビ・同じ ソで おわる', () => {
  const c = compileTrack(_TRACKS.c14c_table);
  assert.deepEqual(notesOf(c.segs.A.parts[0]), lineNotes(C14B_LINES.vowA));
  const vow = compileTrack(_TRACKS.c14b_vow);
  assert.equal(c.parts[0].inst, vow.parts[0].inst);
  const kings = [4, 5, 6, 7];
  assert.equal(new Set(kings.map((i) => c.parts[i].inst)).size, 4);
  kings.forEach((i, n) => {
    const v = timeline(c.segs.B.parts[i]).filter((e) => e.m !== null);
    assert.ok(v.every((e) => e.t >= n * 32 && e.t < n * 32 + 32), `${n + 1}人めの 2小節だけ`);
    assert.deepEqual(v.map((e) => e.m), lineNotes(C14A_LINES.shareA.slice(n * 2, n * 2 + 2)));
  });
  assert.equal(pcOf(notesOf(c.segs.C.parts[0]).at(-1)), 7);
});

test('第4部 F 第3章 第4幕: 歌の さいごの 1行 … 残って いた 1音（レ5）から はじまり、いちばん 高い ソで おわる・歌詞の 案は どれも 音の 数が あう', () => {
  const ns = lineNotes(LAST_LINE).slice(0, 8);
  assert.equal(ns[0], lineNotes([LAST_NOTE])[0], 'レ5 から');
  assert.equal(ns.at(-1), Math.max(...lineNotes([...C14A_LINES.shareA, ...C14A_LINES.shareB])), '歌の いちばん 高い ソ');
  assert.ok(Math.min(...ns) >= 67);
  assert.equal(LAST_LYRICS.length, 3);
  for (const l of LAST_LYRICS) {
    assert.equal(l.kana.replace(/[ゃゅょ]/g, '').length, 8, l.text);
    assert.deepEqual(checkText(l.text).filter((p) => p.kind !== 'kana'), [], l.text);
    assert.ok(!/影|ほしい/.test(l.text));
  }
  // 食卓の 曲: だん 1 は さいごの 1行を 1回だけ → 音が ない
  const c = compileTrack(_TRACKS.c14d_party);
  assert.deepEqual([c.form, formOfPhase(c, 1).form], [PARTY_FORM, PARTY_LAST_FORM]);
  const log = run('c14d_party', { phase: 1 }, 90).log;
  assert.ok(Math.max(...log.map((x) => x.t)) < 16, '1回だけ');
  const brass = log.filter((x) => x.inst === 'brass').map((x) => Math.round(midiOf(x.f)));
  assert.deepEqual(brass, ns);
  assert.ok(log[0].t < 3.1 && Math.abs(midiOf(log.find((x) => x.inst === 'musicbox').f) - 74) < 0.01, '息つぎに レ5');
});

test('第4部 F 第3章 第4幕: 完全な 形（約5分）… ひとりの 笛 → 1音 → みんなで → さいごの 1行（3回）→ オルゴール → 1番へ もどる', () => {
  const c = compileTrack(_TRACKS.c14d_roll);
  assert.deepEqual(c.form, SONG_FORM);
  assert.equal(new Set(c.form).size, c.form.length, '同じ 区切りを くり返さない');
  const at = (nm) => formSec(c, c.form.slice(0, c.form.indexOf(nm)));
  // だれも 来なかった 日々 → 言いかけた 1音 → 音が ない → …
  const { log } = run('c14d_roll', {}, at('c3') + 2);
  const hold = log.filter((x) => x.t >= at('hold') - 0.01 && x.t < at('c3') - 0.01);
  assert.equal(hold.length, 1, '1音だけ');
  assert.ok(Math.abs(midiOf(hold[0].f) - 74) < 0.01);
  assert.ok(new Set(log.filter((x) => x.t >= at('c3') - 0.01).map((x) => x.inst || x.d)).size >= 6, 'みんなで');
  assert.ok(longestRest(log, 0, at('hold')) <= 1.2, 'そこまでは 途切れない');
  // さいごの 1行は さいごまで とって おく
  const last = shape(lineNotes(LAST_LINE).slice(0, 8));
  for (const nm of SONG_LAST_AT) {
    const lines = c.segs[nm].parts.map((p) => shape(notesOf(p).slice(-8)).join());
    assert.ok(lines.includes(last.join()), `${nm}: さいごの 1行`);
  }
  assert.ok(at(SONG_LAST_AT[0]) > 120, `はじめて 歌うのは ${at(SONG_LAST_AT[0]).toFixed(0)} 秒`);
  for (const nm of SONG_FORM.slice(0, SONG_FORM.indexOf('last'))) assert.ok(!c.segs[nm].parts.some((p) => shape(notesOf(p).slice(-8)).join() === last.join()), `${nm}: まだ 歌わない`);
  assert.equal(c.form[c.loopFrom], 'v1');
  for (const nm of c.form) assert.ok(c.segs[nm].parts.filter((p, i) => !c.parts[i].drums && p.some((e) => e.f)).length <= 6, `${nm}: いちどに 6つまで`);
});

test('第4部 F 第3章 第4幕: 大きな ほしがり … 「わける」たびに 歌の 楽器が ふえる（家族が 何人でも さいごの 人で みんなの サビ）', () => {
  const c = compileTrack(_TRACKS.c14d_big);
  assert.deepEqual(head(C14D_LINES.ohoshiA[0], 4), HOLLOW_MOTIF);
  assert.equal(c.phases.length, MAX_PHASE + 1);
  for (let n = 0; n <= 7; n++) assert.equal(phaseOf(c, n).transpose, 0, 'キーを かえない（ホ短調 → 同じ 音の ト長調の 歌へ）');
  const kinds = [4, 5, 6, 7].map((ph) => {
    const log = run('c14d_big', { phase: ph }, 19).log;
    assert.ok(!log.some((x) => x.inst === 'organ'), `だん ${ph}: ほしがりの ふしは もう ない`);
    assert.deepEqual(log.filter((x) => x.inst === 'flute').map((x) => Math.round(midiOf(x.f))).slice(0, 20), lineNotes(ph % 2 ? C14A_LINES.shareB : C14A_LINES.shareA).slice(0, 20), `だん ${ph}: 歌`);
    return new Set(log.map((x) => x.inst || (x.d === 'p' ? 'clap' : 'taiko'))).size;
  });
  assert.ok(kinds[0] < kinds[1] && kinds[1] < kinds[2] && kinds[2] < kinds[3], `${kinds}`);
  // 四つの 言葉: C で 4つの 国が 1つずつ
  assert.deepEqual([5, 6, 7, 8].map((i) => timeline(c.segs.C.parts[i]).find((e) => e.m !== null).t), [16, 48, 80, 112]);
  assert.deepEqual([[0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [1, 1], [1, 2], [2, 2], [1, 3], [2, 3], [3, 3]].map(([d, n]) => shareStepOf(d, n)), [0, 1, 2, 3, 4, 4, 2, 4, 1, 3, 4]);
  assert.deepEqual([0, 1, 2, 3, 4, 9].map((s) => sharePhase(2, [{ side: 'enemy', shareStep: s }])), [2, 4, 5, 6, 7, 7]);
  assert.equal(sharePhase(2, [{ side: 'ally', shareStep: 3 }]), 2);
});

test('第4部 F 第3章 第4幕: 招待状は よんだ 人が ふえると 楽器が ふえる・谷の いちばん 下は 2階から 明るい', () => {
  const l = compileTrack(_TRACKS.c14d_letter);
  assert.deepEqual(LETTER_LEVELS.map((v) => onAt(l, v).length), [3, 4, 5, 6]);
  assert.deepEqual(lineNotes(C14D_LINES.letterC), lineNotes(shift(C14A_LINES.shareB, 5)));
  const d = compileTrack(_TRACKS.c14d_deep);
  assert.deepEqual([d.form, formOfPhase(d, 1).form], [DEEP_DARK, DEEP_LIGHT]);
  const n = (nm) => d.segs[nm].parts.reduce((a, p) => a + p.filter((e) => e.f || e.drum).length, 0);
  assert.ok(n('A') < n('B') && n('B') < n('C'), `少しずつ 明るく ${n('A')} ${n('B')} ${n('C')}`);
  assert.deepEqual(['c14d_deep_1', 'c14d_deep_2', 'c14b_town', null].map(deepPhase), [0, 1, null, null]);
  const au = fakeAudio('c14d_deep');
  const sa = new SceneAudio(au, { tracks: _TRACKS });
  sa.fieldApply({ areaTrack: 'c14d_deep', intensity: 1, phase: null, tod: 'day', ambience: null, deepPhase: 0 });
  sa.fieldApply({ areaTrack: 'c14d_deep', intensity: 1, phase: null, tod: 'day', ambience: null, deepPhase: 1 });
  assert.deepEqual(au.got.phase, [0, 1]);
});
