// 第4部 F班: 第4部 第3章 第2幕「五つめの国」の 曲（audio-c14b.js）と 場面の 音（sfx-c14b.js）
//   曲が ある・幕が 開くまで 一覧に 出ない・区切りの 長さ・音の 高さ・強拍の ぶつかり・名前（ネタバレなし）・
//   まつりは 歌を 1行 集める たびに 楽器が 1つ ふえる・空の 荷車は 1台ごとに 1つ へって さいごは 谷の子の 声の 高さの 1音だけ・
//   豆の木は のぼる・屋敷は 低い 楽器が 大またで 歩く・ボスは かばう 間だけ しずか・約束の 夜は 食卓の 曲と 同じ 調で おわる・場面の 音
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS, GameAudio } from '../public/js/client/audio.js';
import {
  C14B_TRACKS, C14B_IDS, C14B_LINES, FAIR_LEVELS, FAIR_LAYERS, EMPTY_LEVELS, EMPTY_STEPS, LAST_NOTE, CLIMB_MOTIF, GIANT_MOTIF, GIANT_SONG, HUM, VOW_BPM, splitClaps,
} from '../public/js/client/audio-c14b.js';
import { SFX_C14B, C14B_SFX_IDS } from '../public/js/client/sfx-c14b.js';
import { C14A_TRACKS, C14A_LINES, shift } from '../public/js/client/audio-c14a.js';
import { PART4_C14B_OPEN, hideC14b } from '../public/js/shared/maps/c14b-flags.js';
import { compileTrack, midiOf, MusicEngine, parseNotes, formOfPhase, phaseOf, MAX_PHASE, blipFreq } from '../public/js/client/music-engine.js';
import { INSTRUMENTS } from '../public/js/client/music-inst.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import { battleBgm, isPart4Track, isPart4Map, SceneAudio, FAIR_TRACK, FAIR_SONG_FLAGS, fairIntensity, PLATE_KEYS, plateOn, FORM_KEYS, FORM_KEYS0 } from '../public/js/client/audio-scene.js';

await import('../public/js/client/game.js'); // 先に 読む（窓の ファイルが たがいに 読み合う ので 順番が いる）
const { ScriptPlayer } = await import('../public/js/client/ui/script.js');

const IDS = ['c14b_fair', 'c14b_empty', 'c14b_stalk', 'c14b_house', 'c14b_giant', 'c14b_vow'];
const L = C14B_LINES;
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

const partIdx = (c, inst) => c.parts.findIndex((p) => p.inst === inst);
const onAt = (c, v) => c.parts.map((p, i) => i).filter((i) => (c.parts[i].minI ?? 0) <= v + 1e-9);

test('第4部 F 第3章 第2幕: 6曲（約束の id）・幕が 開くまで 一覧に 出ない・名前（ネタバレなし）・大きさの そろえ', () => {
  assert.deepEqual(C14B_IDS, IDS);
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.parts, C14B_TRACKS[id].parts, `${id}: id で 引ける`);
    assert.equal(TRACK_IDS.includes(id), PART4_C14B_OPEN, `${id}: 開くまで「音楽を聞く」に 数えない`);
    assert.equal(Object.keys(_TRACKS).includes(id), PART4_C14B_OPEN, id);
    assert.ok(isPart4Track(id) && !(id in C14A_TRACKS), id);
    const name = TRACK_NAMES[id];
    assert.ok(name && !/\s/.test(name), `${id}: 名前`);
    assert.deepEqual(checkText(name).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/影|ほしがり|オワン|ガリガン|大男|ナカツ|谷|大皿|皿|五つ|50|五十|約束|空の|荷車|豆|巨人|正体/.test(name), `${id}: ネタバレ ${name}`);
    assert.ok(Math.abs(TRACK_TRIM[id]) <= 3, `${id}: 大きさの そろえ ${TRACK_TRIM[id]}`);
    assert.ok(!tr.once, `${id}: おわっても 前の 曲が 勝手に もどらない（くり返す 曲）`);
  }
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length);
  const t = hideC14b({ c14b_fair: 1, field: 2 }, C14B_TRACKS, false);
  assert.deepEqual([Object.keys(t), t.c14b_fair], [['field'], 1]);
  for (const f of ['audio-c14b.js', 'sfx-c14b.js']) assert.ok(gameFiles().some((x) => x.endsWith(`public/js/client/${f}`)), f);
  for (const m of ['c14b_town', 'c14b_stalk_1', 'c14b_house_2']) {
    assert.ok(isPart4Map(m), m);
    assert.equal(battleBgm({ snapBgm: 'battle', mapId: m, has: (x) => !!_TRACKS[x] }), 'battle4', m);
  }
});

test('第4部 F 第3章 第2幕: 区切りの 長さ・ひと周りの 秒・楽器・高さ・とびすぎない・強拍で ぶつからない', () => {
  const range = { c14b_fair: [70, 95], c14b_empty: [40, 60], c14b_stalk: [55, 75], c14b_house: [70, 95], c14b_giant: [50, 70], c14b_vow: [55, 80] };
  for (const id of IDS) {
    const c = compileTrack(_TRACKS[id]);
    const lead = c.parts.findIndex((p) => p.role === 'lead');
    const bass = c.parts.findIndex((p) => p.role === 'bass');
    const sec = formSec(c, c.form, c.loopFrom);
    assert.ok(sec >= range[id][0] && sec <= range[id][1], `${id}: ${sec.toFixed(1)} 秒`);
    assert.equal(c.parts.filter((p) => p.role === 'lead').length, 1, id);
    assert.ok(c.parts.filter((p) => !p.drums).length <= (id === 'c14b_fair' ? 6 : 5), `${id}: パート`);
    for (const p of c.parts) if (p.inst) assert.ok(INSTRUMENTS[p.inst], p.inst);
    const bad = [];
    for (const [nm, s] of Object.entries(c.segs)) {
      const lens = s.parts.map((p) => p.reduce((a, e) => a + e.len, 0));
      assert.ok(lens.every((l) => l === s.steps) && s.steps % c.bar === 0, `${id} ${nm}: ${lens}`);
      const tl = s.parts.map(timeline);
      for (const e of tl[lead]) if (e.m !== null && (e.m < 67 || e.m > 93)) bad.push(`${nm} メロディの 高さ ${e.m}`);
      if (bass >= 0) for (const e of tl[bass]) if (e.m !== null && (e.m < 31 || e.m > 62)) bad.push(`${nm} ベース ${e.m}`);
      for (let st = 0; st < s.steps; st += c.bar / 2) {
        const at = tl.map((x, i) => (c.parts[i].drums ? null : x.find((e) => st >= e.t && st < e.t + e.len && e.ms.length)));
        if (at[lead] && at[bass] && [1, 6, 11].includes(pcOf(at[lead].m - at[bass].m))) bad.push(`${nm} ${st} ぶつかり`);
        for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
          if (at[i] && at[j]) for (const x of at[i].ms) for (const y of at[j].ms) if ([1, 13].includes(Math.abs(x - y))) bad.push(`${nm} ${st} にごり ${x}/${y}`);
        }
      }
    }
    let prev = null;
    let gap = 0;
    for (const nm of [...c.form, ...c.form.slice(c.loopFrom)]) for (const e of c.segs[nm].parts[lead]) {
      if (!e.f) { gap += e.len; continue; }
      const m = Math.round(midiOf(e.f));
      if (prev !== null && gap < c.bar && Math.abs(m - prev) > 12) bad.push(`${nm} とび ${prev}→${m}`);
      prev = m;
      gap = 0;
    }
    assert.deepEqual(bad, [], id);
    // はじめ・くり返しの もどりで 長く だまらない（約束の 夜だけは、わざと 2小節 休む）
    assert.ok(longestRest(run(id, {}, 8).log, 0, 7) <= 0.8, `${id}: はじめの 休み`);
    const total = formSec(c, c.form);
    const log = run(id, {}, total + 8).log.filter((x) => x.t > total - 6);
    if (id !== 'c14b_vow') assert.ok(longestRest(log, total - 2, total + 3) <= 0.8, `${id}: つなぎ目`);
  }
});

test('第4部 F 第3章 第2幕: まつりは わけあう日の 歌そのまま・歌を 1行 集める たびに 楽器が 1つずつ ふえる（ふしは 途切れない）', () => {
  const c = compileTrack(_TRACKS.c14b_fair);
  for (const nm of ['A', 'A2']) assert.deepEqual(notesOf(c.segs[nm].parts[0]), lineNotes(C14A_LINES.shareA), nm);
  for (const nm of ['B', 'B2']) assert.deepEqual(notesOf(c.segs[nm].parts[0]), lineNotes(C14A_LINES.shareB), nm);
  const key = (i) => (c.parts[i].drums ? 'drums' : c.parts.slice(0, i).some((p) => p.inst === c.parts[i].inst) ? `${c.parts[i].inst}2` : c.parts[i].inst);
  let prev = [];
  FAIR_LEVELS.forEach((v, n) => {
    const on = [...new Set(onAt(c, v).map(key))];
    assert.deepEqual(on.filter((x) => !prev.includes(x)).sort(), [...FAIR_LAYERS[n].add].sort(), `${n}行`);
    prev = on;
  });
  assert.equal(onAt(c, 1).length, c.parts.length);
  // 集めた 数（じゅんは 自由）→ 強さ
  assert.deepEqual(FAIR_SONG_FLAGS, ['c14b_v_water', 'c14b_v_bread', 'c14b_v_lamp', 'c14b_v_wind']);
  for (let n = 0; n <= 4; n++) {
    assert.equal(fairIntensity((f) => FAIR_SONG_FLAGS.slice(0, n).includes(f)), FAIR_LEVELS[n], `${n}行`);
    assert.equal(fairIntensity((f) => FAIR_SONG_FLAGS.slice(4 - n).includes(f)), FAIR_LEVELS[n], `${n}行（ぎゃくの じゅん）`);
  }
  // 太鼓・手びょうしは はじめから。笛の ふしは 強さで かわらない
  const sec = 40;
  const mel = (v) => run('c14b_fair', { intensity: v }, sec).log.filter((x) => x.inst === 'flute' && x.f < 800).length;
  assert.ok(mel(0.2) > 40);
  assert.ok(run('c14b_fair', { intensity: 0.2 }, sec).log.some((x) => x.d === 'p') && run('c14b_fair', { intensity: 0.2 }, sec).log.some((x) => x.d === 'k'));
  const count = FAIR_LEVELS.map((v) => new Set(run('c14b_fair', { intensity: v }, sec).log.map((x) => x.inst || (x.d === 'p' ? 'clap' : 'taiko'))).size);
  assert.ok(count[0] < count[1] && count[1] < count[2] && count[2] < count[3], `${count}`);
  assert.deepEqual(splitClaps('k:3! tl:1 p:4 sh:2? R:6'), ['k:3! tl:1 r:4 sh:2? R:6', 'r:3! r:1 p:4 r:2? r:6']);
  // 場所の 曲・イベントの 曲の どちらでも 送る
  for (const area of [FAIR_TRACK, 'field']) {
    const got = [];
    const sa = new SceneAudio({ music: { id: FAIR_TRACK }, setIntensity: (v) => got.push(v), setPhase() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
    sa.fieldApply({ areaTrack: area, intensity: area === FAIR_TRACK ? 0.6 : 1, phase: null, fairIntensity: 0.6, tod: 'day', ambience: null });
    assert.deepEqual(got, [0.6], area);
  }
});

test('第4部 F 第3章 第2幕: 空の 荷車は 1台ごとに 楽器が 1つ いなくなり、さいごは 谷の子の 声の 高さの 1音だけ', async () => {
  const c = compileTrack(_TRACKS.c14b_empty);
  assert.deepEqual([...notesOf(c.segs.A.parts[0]), ...notesOf(c.segs.B.parts[0])], [...lineNotes(C14A_LINES.shareA), ...lineNotes(C14A_LINES.shareB)], '同じ 歌');
  const left = EMPTY_LEVELS.map((v) => onAt(c, v).length);
  assert.deepEqual(left, [5, 4, 3, 2, 1], '1つずつ へる');
  assert.equal(c.parts[onAt(c, 0.2)[0]].inst, 'flute', '笛が さいごまで のこる');
  // さいごの 1音 ＝ 会話の 文字の 音と 同じ 高さ。1回だけ 鳴って、あとは ずっと 静か
  assert.equal(lineNotes([LAST_NOTE]).length, 1);
  assert.ok(Math.abs(midiOf(blipFreq('オワン')) - lineNotes([LAST_NOTE])[0]) < 0.01);
  const last = run('c14b_empty', { phase: 1, intensity: 0.2 }, 120).log;
  assert.equal(last.length, 1, '1音だけ');
  assert.ok(Math.abs(midiOf(last[0].f) - 74) < 0.01);
  // 台本の 1行で うごく（曲は 止まらない・はじめからに ならない）
  assert.equal(EMPTY_STEPS.length, 6);
  const au = new GameAudio();
  const ctx = new FakeCtx();
  au.ctx = ctx;
  au.engine = new MusicEngine(ctx, ctx.destination, { offline: true, adaptive: au.adaptive });
  let starts = 0;
  const st0 = au.engine.start.bind(au.engine);
  au.engine.start = (...a) => { starts++; return st0(...a); };
  const g = { audio: au, scriptBgm: null, field: {} };
  const sp = Object.create(ScriptPlayer.prototype);
  sp.game = g;
  const seen = [];
  for (const step of EMPTY_STEPS) {
    await sp.step(step, {});
    seen.push([au.music.id, au.adaptive.want.intensity, au.adaptive.want.phase]);
  }
  assert.deepEqual(seen, [1, 0.8, 0.6, 0.4, 0.2, 0.2].map((v, i) => ['c14b_empty', v, i === 5 ? 1 : 0]));
  assert.equal(starts, 1, '曲は 1回 はじまる だけ');
  await sp.step(['bgm', 'c14_town'], {});
  assert.deepEqual([au.music.id, au.adaptive.want.intensity, au.adaptive.want.phase], ['c14_town', 1, 0], 'ほかの 曲には 残らない');
});

test('第4部 F 第3章 第2幕: 豆の木は のぼる・屋敷は 低い 楽器が 大またで 歩く・おくから 歌の 鼻歌', () => {
  const s = compileTrack(_TRACKS.c14b_stalk);
  assert.deepEqual(head(L.stalkA[0], 6), CLIMB_MOTIF);
  assert.deepEqual(lineNotes(L.stalkA2), lineNotes(L.stalkA).map((m) => m + 2), 'とちゅうで キーも 1つ のぼる');
  assert.ok(s.bpm >= 126);
  const h = compileTrack(_TRACKS.c14b_house);
  const brass = partIdx(h, 'brass');
  const steps = timeline(h.segs.A.parts[brass]).filter((e) => e.m !== null);
  assert.equal(steps.length, 16, '1小節に 2歩');
  assert.ok(steps.every((e) => e.m >= 48 && e.m <= 66 && e.t % 8 === 0));
  assert.ok(60 / h.bpm * 2 >= 1.3, '1歩が 1.3秒 より ゆっくり');
  assert.deepEqual(notesOf(h.segs.C.parts[brass]), lineNotes(HUM));
  assert.deepEqual(shape(lineNotes(HUM)), shape(lineNotes(C14A_LINES.shareA.slice(0, 4))), '鼻歌 ＝ わけあう日の 歌');
});

test('第4部 F 第3章 第2幕: ボスは 重く、C で 歌が 聞こえる・大皿を かばう 間（plateGuard）は しずかな 所だけ', () => {
  const c = compileTrack(_TRACKS.c14b_giant);
  assert.deepEqual(head(L.giantA[0], 4), GIANT_MOTIF);
  const fl = partIdx(c, 'flute');
  assert.deepEqual(notesOf(c.segs.C.parts[fl]), lineNotes(GIANT_SONG));
  assert.deepEqual(shape(lineNotes(GIANT_SONG)), shape([...lineNotes(C14A_LINES.shareA.slice(0, 4)), ...lineNotes(C14A_LINES.shareB.slice(4))]));
  const hits = (nm) => c.segs[nm].parts.at(-1).filter((e) => e.drum).length;
  assert.ok(hits('C') < hits('A') / 2, '心ぞうの 音だけ');
  assert.equal(c.phases.length, MAX_PHASE + 1);
  for (let n = 0; n <= 3; n++) { assert.equal(formOfPhase(c, n), c); assert.ok(n === 0 || phaseOf(c, n).tempo > phaseOf(c, n - 1).tempo); }
  for (let n = 4; n <= 7; n++) { assert.deepEqual(formOfPhase(c, n).form, ['hold', 'C']); assert.deepEqual([phaseOf(c, n).transpose, phaseOf(c, n).tempo], [0, 0.92]); }
  assert.deepEqual(PLATE_KEYS, ['plateGuard']);
  assert.ok(!FORM_KEYS.includes('plateGuard') && !FORM_KEYS0.includes('plateGuard'));
  assert.deepEqual([{ plateGuard: true }, { plateGuard: 1 }, { plateGuard: 0 }, {}, { plateGuard: true, side: 'ally' }].map((e) => plateOn([e])), [true, true, false, false, false]);
  const log = [];
  const sa = new SceneAudio({ music: { id: 'c14b_giant' }, setPhase: (x) => log.push(x), setPinch() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  sa.battleStart();
  const tick = (hp, plateGuard) => sa.battleTick({ combatants: [{ side: 'ally', alive: true, hp: 9, maxHp: 9 }, { side: 'enemy', alive: true, boss: true, species: 'x', hp, maxHp: 1000, plateGuard }], boss: true });
  tick(900, false); tick(900, true); tick(850, false); tick(400, false); tick(390, true); tick(390, false);
  assert.deepEqual(log, [0, 4, 0, 1, 5, 1]);
  assert.ok(run('c14b_giant', { pinch: true }, 4).log.some((x) => x.inst === 'chip_arp'));
});

test('第4部 F 第3章 第2幕: 約束の 夜は オルゴール 1つ・だんだん おそく なって、夜の 食卓（c14_share）と 同じ ト長調の ソで おわる', () => {
  const c = compileTrack(_TRACKS.c14b_vow);
  assert.deepEqual([...new Set(c.parts.map((p) => p.inst))], ['musicbox']);
  assert.ok(!c.parts.some((p) => p.drums));
  assert.deepEqual(lineNotes(L.vowSong), lineNotes(shift(C14A_LINES.shareB, 12)));
  const song = ['B', 'end1', 'end2'].flatMap((nm) => notesOf(c.segs[nm].parts[0]));
  assert.deepEqual(song, lineNotes(L.vowSong));
  const table = compileTrack(_TRACKS.c14_share);
  assert.equal(pcOf(song.at(-1)), pcOf(notesOf(table.segs.B2.parts[0]).at(-1)), '同じ 音で おわる');
  const low = timeline(c.segs.end2.parts[1]).filter((e) => e.m !== null).slice(-3).map((e) => pcOf(e.m));
  assert.deepEqual([...new Set(low)].sort((a, b) => a - b), [2, 7, 11], 'ト長調の 和音');
  assert.ok(VOW_BPM.end2 < VOW_BPM.end1 && VOW_BPM.end1 < VOW_BPM.B, 'ねじが ほどける');
  assert.equal(notesOf(c.segs.wind.parts[0]).length + notesOf(c.segs.wind.parts[1]).length, 0, 'また まかれるまで 休む');
});

test('第4部 F 第3章 第2幕: 場面の 音 4つ（豆が のびる・卵が かえる・大男の 足音・空の 荷車）', () => {
  assert.deepEqual(C14B_SFX_IDS, ['c14b_grow', 'c14b_hatch', 'c14b_stomp', 'c14b_cart']);
  assert.equal(Object.keys(SFX_C14B).length, 4);
  const rec = (id) => {
    const log = [];
    const au = Object.create(GameAudio.prototype);
    au.ctx = {};
    au.tone = (f, dur, o = {}) => log.push({ k: 'tone', f, end: (o.delay || 0) + dur, ...o });
    au.noise = (dur, o = {}) => log.push({ k: 'noise', end: (o.delay || 0) + dur, ...o });
    au.sfx(id);
    return log;
  };
  const len = { c14b_grow: [1, 2], c14b_hatch: [1, 1.8], c14b_stomp: [0.4, 1], c14b_cart: [1.4, 2.2] };
  for (const id of C14B_SFX_IDS) {
    const log = rec(id);
    const end = Math.max(...log.map((x) => x.end));
    assert.ok(end >= len[id][0] && end <= len[id][1], `${id}: ${end.toFixed(2)} 秒`);
    assert.ok(log.every((x) => x.vol > 0 && x.vol <= 0.5), `${id}: 大きさ`);
    assert.ok(log.some((x) => x.k === 'tone' && x.f >= 400 && x.vol >= 0.1), `${id}: 小さな スピーカーでも 聞こえる 高さ`);
  }
  assert.ok(rec('c14b_grow').filter((x) => x.k === 'tone' && x.slide > x.f).length >= 6, '上がって いく');
  assert.ok(rec('c14b_stomp').some((x) => x.k === 'tone' && x.slide < 60), 'ズシン');
});

test('第146回 F: 音の 出だしが「プチッ」と 鳴らない（大きさの つまみは、鳴る 前から 0）', () => {
  const ctx = new FakeCtx();
  const gains = [];
  const mk = ctx.createGain.bind(ctx);
  ctx.createGain = () => { const g = mk(); const set = g.gain.setValueAtTime; g.gain.setValueAtTime = (v, t) => { g.first ??= [v, g.gain.value]; return set.call(g.gain, v, t); }; gains.push(g); return g; };
  const eng = new MusicEngine(ctx, ctx.destination, { offline: true });
  const dest = mk();
  for (const inst of Object.keys(INSTRUMENTS)) eng.voice(440, 1, 0.5, inst, 0.1, dest);
  for (const d of ['k', 's', 'h', 'o', 'c', 'p', 't', 'th', 'tl', 'R', 'sh']) eng.drum(d, 1, 0.3, dest);
  const envs = gains.filter((g) => g.first && g.first[0] === 0);
  assert.ok(envs.length >= Object.keys(INSTRUMENTS).length + 11, `${envs.length}`);
  assert.ok(envs.every((g) => g.first[1] === 0), 'はじめの 値（1）の まま もれない');
});
