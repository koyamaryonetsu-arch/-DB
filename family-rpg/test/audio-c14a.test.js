// 第4部 F班: 第4部 第3章 第1幕「霧の向こう」の 曲（audio-c14a.js）と 笛の 合図（sfx-c14a.js）
//   曲が ある・id が 約束どおり・区切りの 長さ・ひとまわりの 秒・音の 高さ・強拍の ぶつかり・大きさの そろえ・名前（ネタバレなし）・
//   わけあう日の うた（4つの 国の ふしが 1つに・1オクターブ・歌詞と 音の 数）・短い 形と にぎやかな 形が 同じ 歌・
//   村の ワルツの 空いた 席・大倉は 上の 階ほど 笛が 近づく・ボスの 3つの ふしと 合図・曲の 切りかわりと もどり・今の 曲が かわって いない
import { PART4_C14A_OPEN } from '../public/js/shared/maps/c14a-flags.js'; // 第141回: 幕が 開くまで 一覧に 出ない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS, GameAudio } from '../public/js/client/audio.js';
import {
  C14A_TRACKS, C14A_IDS, C14A_LINES, SEA_MOTIF, LAND_MOTIFS, UNITED_MOTIF, HOLLOW_MOTIF, SHARE_LYRICS, STORE_LAYERS, TOWN_SEATS, CREAK,
  MARCH_MOTIF, LULLABY_MOTIF, DANCE_MOTIF, MARCH_RHYTHM, LULLABY_RHYTHM, DANCE_RHYTHM, FESTA_LANDS, FLUTE_BPM, TITLE_BPM, seats, shift,
} from '../public/js/client/audio-c14a.js';
import { SFX_C14A, C14A_CUE_IDS, CUES, cueNotes, cueSeconds } from '../public/js/client/sfx-c14a.js';
import { C13D_TRACKS } from '../public/js/client/audio-c13d.js';
import { compileTrack, legacyChannels, midiOf, MusicEngine, parseNotes, formOfPhase, phaseOf, MAX_PHASE } from '../public/js/client/music-engine.js';
import { INSTRUMENTS } from '../public/js/client/music-inst.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import { battleBgm, isPart4Track, isPart3Track, isPart4Map, buildFloorIndex, depthIntensity } from '../public/js/client/audio-scene.js';

const PROMISED = ['c14_title', 'c14_valley', 'c14_town', 'c14_store', 'c14_piper', 'c14_share'];
const IDS = [...PROMISED, 'c14_share_flute', 'c14_share_festa'];
const ONCE = ['c14_title', 'c14_share_flute'];
const LOOP = IDS.filter((id) => !ONCE.includes(id));
const L = C14A_LINES;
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

test('第4部 F 第3章 第1幕: 約束の 6曲 ＋ うたの 短い 形・にぎやかな 形が 入って いる・名前（ネタバレなし）・大きさの そろえ・漢字の 調べ', () => {
  assert.deepEqual(C14A_IDS, IDS);
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.parts, C14A_TRACKS[id].parts, `${id}: 入って いる`);
    assert.ok(!(id in C13D_TRACKS), id);
    assert.ok(tr.sections && tr.form && TRACK_IDS.includes(id) === PART4_C14A_OPEN, id); // 開くまで「音楽を聞く」に 数えない
    assert.ok(isPart4Track(id) && !isPart3Track(id), `${id}: 第4部の 曲`);
    const name = TRACK_NAMES[id];
    assert.ok(name, `${id}: 名前`);
    assert.deepEqual(checkText(name).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s/.test(name), `${id}: スペース なし`);
    assert.ok(!/影|かげ|ほしがり|オワン|フエフキン|ガブロク|ナカツ|谷|大皿|五つ|五つめ|50|五十|正体/.test(name), `${id}: ネタバレ ${name}`);
    assert.ok(Number.isFinite(TRACK_TRIM[id]) && Math.abs(TRACK_TRIM[id]) <= 3, `${id}: 大きさの そろえ ${TRACK_TRIM[id]}`);
    assert.ok(tr.night && !Object.keys(tr.night).length, `${id}: 夜の 楽器の かえは しない`);
  }
  for (const id of LOOP) assert.ok(!_TRACKS[id].once && _TRACKS[id].loopFrom >= 1, `${id}: くり返す`);
  for (const id of ONCE) assert.ok(_TRACKS[id].once && _TRACKS[id].loopFrom === undefined, `${id}: くり返さない`);
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length, '名前が 重ならない');
  for (const f of ['audio-c14a.js', 'sfx-c14a.js']) assert.ok(gameFiles().some((x) => x.endsWith(`public/js/client/${f}`)), `${f}: 漢字の 調べに 入って いる`);
});

test('第4部 F 第3章 第1幕: 区切りの 長さ・ひと周りの 秒・区切りごとに ちがう・はじめから すぐ 音が 鳴る', () => {
  const range = { c14_title: [18, 32], c14_valley: [70, 95], c14_town: [70, 95], c14_store: [55, 75], c14_piper: [40, 60], c14_share: [70, 95], c14_share_flute: [25, 40], c14_share_festa: [60, 90] };
  for (const id of IDS) {
    const c = compileTrack(_TRACKS[id]);
    assert.equal(c.bar, id === 'c14_town' ? 12 : 16, id);
    for (const [nm, s] of Object.entries(c.segs)) {
      const lens = s.parts.map((p) => p.reduce((a, e) => a + e.len, 0));
      assert.ok(lens.every((l) => l === s.steps), `${id} ${nm}: ${lens.join(',')}`);
      assert.equal(s.steps % c.bar, 0, `${id} ${nm}`);
      assert.ok(s.parts.some((p) => p.some((e) => e.f > 0)), `${id} ${nm}: 音が ある`);
    }
    const [lo, hi] = range[id];
    const sec = formSec(c, c.form, c.loopFrom ?? 0);
    assert.ok(sec >= lo && sec <= hi, `${id}: 一回り ${sec.toFixed(1)} 秒`);
    const names = c.form.slice(c.loopFrom ?? 0);
    const sig = (nm) => c.parts.map((p, i) => JSON.stringify(c.segs[nm].parts[i].slice(0, 24))).join('|');
    assert.equal(new Set(names.map(sig)).size, new Set(names).size, `${id}: 区切りが ちがう`);
    // 曲に 入った 時・戦いから もどった 時（曲は はじめから 鳴る）に、音の ない 間が 長く ない
    const gap = longestRest(run(id, {}, 8).log, 0, 7);
    assert.ok(gap <= 0.8, `${id}: はじめの 休みが 長い ${gap.toFixed(2)} 秒`);
  }
});

test('第4部 F 第3章 第1幕: テンポ・パートは 5つまで・楽器・音の 高さの はんい・とびすぎない', () => {
  const range = { c14_title: [84, 100], c14_valley: [72, 88], c14_town: [96, 120], c14_store: [96, 112], c14_piper: [140, 160], c14_share: [84, 100], c14_share_flute: [80, 96], c14_share_festa: [118, 134] };
  for (const id of IDS) {
    const tr = _TRACKS[id];
    const [lo, hi] = range[id];
    assert.ok(tr.bpm >= lo && tr.bpm <= hi, `${id}: bpm ${tr.bpm}`);
    assert.ok(tr.parts.filter((p) => !p.drums).length <= 5, `${id}: パートが 多い`);
    for (const p of tr.parts) if (p.i) assert.ok(INSTRUMENTS[p.i], `${id}: 楽器 ${p.i}`);
    const c = compileTrack(tr);
    const lead = c.parts.findIndex((p) => p.role === 'lead');
    assert.equal(c.parts.filter((p) => p.role === 'lead').length, 1, id);
    const all = Object.values(c.segs);
    // スマホの 小さな スピーカーでも 聞こえる 高さ（ソ4 ＝ 392Hz から 上）
    const ml = all.flatMap((s) => notesOf(s.parts[lead]));
    assert.ok(Math.min(...ml) >= 67 && Math.max(...ml) <= 93, `${id}: メロディ ${Math.min(...ml)}〜${Math.max(...ml)}`);
    const order = [...c.form, ...c.form.slice(c.once ? c.form.length : c.loopFrom)];
    let prev = null;
    let gap = 0;
    for (const nm of order) {
      for (const e of c.segs[nm].parts[lead]) {
        if (!e.f) { gap += e.len; continue; }
        const m = Math.round(midiOf(e.f));
        if (prev !== null && gap < c.bar) assert.ok(Math.abs(m - prev) <= 12, `${id} ${nm}: とび ${prev}→${m}`);
        prev = m;
        gap = 0;
      }
    }
    if (id === 'c14_share_flute') continue;
    assert.ok(tr.parts.some((p) => p.drums), `${id}: たいこ`);
    const bass = c.parts.findIndex((p) => p.role === 'bass');
    assert.equal(c.parts.filter((p) => p.role === 'bass').length, 1, id);
    const pans = c.parts.filter((p) => p.role === 'harmony').map((p) => p.pan);
    assert.ok(Math.abs(pans.reduce((a, b) => a + b, 0)) <= 0.35, `${id}: 左右 ${pans}`);
    const bs = all.flatMap((s) => notesOf(s.parts[bass]));
    assert.ok(Math.min(...bs) >= 31 && Math.max(...bs) <= 62, `${id}: ベース ${Math.min(...bs)}〜${Math.max(...bs)}`);
    c.parts.forEach((p, i) => {
      if (p.drums || i === lead || i === bass) return;
      const ns = all.flatMap((s) => notesOf(s.parts[i]));
      if (ns.length) assert.ok(Math.min(...ns) >= 48 && Math.max(...ns) <= 100, `${id} パート ${i}: ${Math.min(...ns)}〜${Math.max(...ns)}`);
    });
  }
});

// 強拍（小節の 頭と まん中）。和音の 中の 音も ぜんぶ 見る
test('第4部 F 第3章 第1幕: 強拍で ぶつからない・にごらない（0こ）', () => {
  for (const id of IDS.filter((x) => x !== 'c14_share_flute')) {
    const c = compileTrack(_TRACKS[id]);
    const lead = c.parts.findIndex((p) => p.role === 'lead');
    const bass = c.parts.findIndex((p) => p.role === 'bass');
    let n = 0;
    const bad = [];
    for (const [nm, s] of Object.entries(c.segs)) {
      const tl = s.parts.map(timeline);
      for (let b0 = 0; b0 < s.steps; b0 += c.bar) for (const off of [0, c.bar / 2]) {
        const st = b0 + off;
        const at = tl.map((x, i) => (c.parts[i].drums ? null : x.find((e) => st >= e.t && st < e.t + e.len && e.ms.length)));
        if (at[lead] && at[bass]) {
          n++;
          if ([1, 6, 11].includes(pcOf(at[lead].m - at[bass].m))) bad.push(`${nm} ${st} ぶつかり ${at[lead].m}/${at[bass].m}`);
        }
        for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
          if (!at[i] || !at[j]) continue;
          for (const x of at[i].ms) for (const y of at[j].ms) if ([1, 13].includes(Math.abs(x - y))) bad.push(`${nm} ${st} にごり ${x}/${y}`);
        }
      }
    }
    assert.ok(n >= (id === 'c14_title' ? 14 : 30), `${id}: 強拍が すくない ${n}`);
    assert.deepEqual(bad, [], id);
  }
});

test('第4部 F 第3章 第1幕: わけあう日の うたは 4つの 国の ふしが 1つに つながる・1オクターブの 中・歌詞と 音の 数が あう', () => {
  // 1番: 1・3・5・7小節めが 水 → 実り → ともしび → 風。サビ: ひとつの 約束の ふしを 2回
  [['water', 0], ['harvest', 2], ['lamp', 4], ['wind', 6]].forEach(([k, b]) => assert.deepEqual(head(L.shareA[b], LAND_MOTIFS[k].length), LAND_MOTIFS[k], `${b + 1}小節め ${k}`));
  for (const b of [0, 4]) assert.deepEqual(head(L.shareB.slice(b, b + 2), 7), UNITED_MOTIF, `サビ ${b + 1}小節め`);
  // 口ずさめる: ソ〜ソ の 1オクターブ・おわりは 主音・いちばん 短い 音は 8分
  const ns = lineNotes([...L.shareA, ...L.shareB]);
  assert.deepEqual([Math.min(...ns), Math.max(...ns)], [67, 79]);
  assert.equal(ns.at(-1), 67);
  const jumps = ns.slice(1).map((m, i) => Math.abs(m - ns[i]));
  assert.ok(jumps.filter((j) => j <= 4).length / jumps.length >= 0.75, 'となりの 音が 多い');
  assert.ok(Math.max(...jumps) <= 12);
  assert.ok(parseNotes([...L.shareA, ...L.shareB].join(' ')).every((e) => e.len >= 2), '8分より 短い 音は ない');
  assert.ok(!/[#b]\d/.test([...L.shareA.slice(0, 5), ...L.shareA.slice(6), ...L.shareB].join(' ')), '黒い けんばんは ともしびの こたえだけ');
  // 歌詞: 1音に 1つの かな（小さい ゃゅょ は 前の 字と 1つ）
  for (const [i, ly] of SHARE_LYRICS.entries()) {
    const line = (ly.part === 'A' ? L.shareA : L.shareB).slice(ly.bar - 1, ly.bar + 1);
    assert.equal(ly.kana.replace(/[ゃゅょ]/g, '').length, lineNotes(line).length, `${ly.text}: 音の 数`);
    assert.deepEqual(checkText(ly.text).filter((p) => p.kind !== 'kana'), [], ly.text);
    assert.equal(ly.bar % 2, 1, `${i}`);
  }
  assert.equal(SHARE_LYRICS.length, 8);
  // 短い 形（笛だけ）: 同じ 1番 → サビの さいごの 4小節。にぎやかな 形: 2つ 上の イ長調で 同じ 歌・手びょうし
  const fl = compileTrack(_TRACKS.c14_share_flute);
  assert.deepEqual(fl.parts.map((p) => p.inst), ['flute'], '笛だけ');
  const sung = (c, nm) => notesOf(c.segs[nm].parts[0]);
  const main = compileTrack(_TRACKS.c14_share);
  assert.deepEqual(sung(fl, 'A'), sung(main, 'A'));
  assert.deepEqual(sung(fl, 'end'), lineNotes(L.shareB.slice(4)));
  assert.ok(FLUTE_BPM.end < FLUTE_BPM.A, 'おそく なって おわる');
  for (const nm of ['A', 'A2']) assert.deepEqual(sung(main, nm), lineNotes(L.shareA));
  for (const nm of ['B', 'B2']) assert.deepEqual(sung(main, nm), lineNotes(L.shareB));
  const fe = compileTrack(_TRACKS.c14_share_festa);
  for (const nm of ['A', 'B', 'A2', 'B2']) assert.deepEqual(sung(fe, nm), sung(main, nm).map((m) => m + 2), `にぎやか ${nm}`);
  FESTA_LANDS.forEach((k, b) => assert.deepEqual(head(L.festaD[b], LAND_MOTIFS[k].length), LAND_MOTIFS[k], `おどり ${b + 1}小節め ${k}`));
  const claps = (nm) => fe.segs[nm].parts.at(-1).filter((e) => e.drum === 'p').length;
  for (const nm of ['intro', 'A', 'B', 'D', 'A2', 'B2']) assert.ok(claps(nm) >= 7, `${nm}: 手びょうし`);
  assert.deepEqual(shift(['Bb4:4 r:2 F#5:2!'], 2), ['C5:4 r:2 G#5:2!']);
});

test('第4部 F 第3章 第1幕: 谷の道は 遠くに 空っぽの ふし・題は 空っぽの ふし → 海の 向こう → わけあう日の うた', () => {
  const c = compileTrack(_TRACKS.c14_valley);
  const bell = c.parts.findIndex((p) => p.inst === 'bell');
  assert.ok(c.parts[bell].v < c.parts[0].v * 0.5, '遠い（メロディの 半分より 小さい）');
  assert.deepEqual(shape(notesOf(c.segs.intro.parts[bell])), HOLLOW_MOTIF, 'はじめ');
  assert.deepEqual(shape([...notesOf(c.segs.A.parts[bell]), ...notesOf(c.segs.B.parts[bell])]), HOLLOW_MOTIF, 'A の おわり → B の 頭');
  for (const b of [0, 2]) assert.deepEqual(head(L.valleyFarC.slice(b, b + 2), 4), HOLLOW_MOTIF, `霧が こい ${b + 1}小節め`);
  for (const b of [0, 4]) assert.deepEqual(head(L.valleyA[b], 3), SEA_MOTIF, `A ${b + 1}小節め 海の 向こう`);
  for (const nm of c.form) assert.ok(!c.segs[nm].parts.at(-1).some((e) => e.drum === 's'), `${nm}: スネア なし`);
  assert.ok(lineNotes(L.valleyC).length <= 4, '霧の こい 所は メロディが とぎれる');
  assert.deepEqual(head(L.titleA[0], 4), HOLLOW_MOTIF, '題 1小節め');
  assert.deepEqual(head(L.titleA[2], 3), SEA_MOTIF, '題 3小節め');
  assert.deepEqual(head(L.titleEnd.slice(0, 2), 7), UNITED_MOTIF, '題の おわり ＝ サビの はじめ');
  assert.equal(pcOf(lineNotes(L.titleEnd).at(-1)), 7);
  assert.ok(TITLE_BPM.end < TITLE_BPM.A);
});

test('第4部 F 第3章 第1幕: 村の ワルツは 席が 空いて いる（音が ぬける・伴奏は つづく・A2 は もっと・約束の ふしの さいごの 1音が ない）', () => {
  const c = compileTrack(_TRACKS.c14_town);
  const n = (x) => lineNotes(x).length;
  assert.ok(n(L.townA) < n(L.townFullA) && n(L.townB) < n(L.townFullB));
  assert.ok(n(L.townA2) < n(L.townA) - 6, `A2 は もっと ぬける ${n(L.townA)} → ${n(L.townA2)}`);
  assert.ok(n(L.townA2) >= n(L.townFullA) * 0.5, 'でも ふしは 分かる');
  // 長さは かわらない・鳴る 音は ぜんぶの 形と 同じ 所
  for (const [holed, full] of [[L.townA, L.townFullA], [L.townB, L.townFullB], [L.townA2, L.townFullA]]) {
    const a = timeline(parseNotes(holed.join(' ')));
    const b = timeline(parseNotes(full.join(' ')));
    assert.equal(a.length, b.length);
    a.forEach((e, i) => { assert.equal(e.len, b[i].len); if (e.m !== null) assert.equal(e.m, b[i].m); });
  }
  assert.deepEqual(seats(['C5:4! D5:4 E5:4', 'F5:12'], { 1: [2], 2: 'all' }), ['C5:4! r:4 E5:4', 'r:12']);
  // B: ぜんぶの 形は「ひとつの 約束の ふし」。空いた 席は さいごの 上の ド
  assert.deepEqual(head(L.townFullB.slice(0, 4), 7), UNITED_MOTIF);
  assert.deepEqual(head(L.townB.slice(0, 4), 7), UNITED_MOTIF.slice(0, 6));
  // 空いた 小節でも ズン・チャッ は つづく
  const pl = c.parts.findIndex((p) => p.inst === 'pluck');
  const bass = c.parts.findIndex((p) => p.role === 'bass');
  for (const nm of ['A', 'B']) for (const [b, h] of Object.entries(TOWN_SEATS[nm])) {
    if (h !== 'all') continue;
    const inBar = (i) => timeline(c.segs[nm].parts[i]).filter((e) => e.m !== null && e.t >= (b - 1) * 12 && e.t < b * 12).length;
    assert.equal(inBar(0), 0, `${nm} ${b}小節め: 席が 空く`);
    assert.ok(inBar(pl) >= 1 && inBar(bass) >= 1, `${nm} ${b}小節め: 伴奏は 待って いる`);
  }
});

test('第4部 F 第3章 第1幕: 大倉は 床の きしみと 遠くの 笛（ボスの おどりの ふし）・上の 階ほど 笛が 近づく', () => {
  const c = compileTrack(_TRACKS.c14_store);
  const [far, near] = c.parts.map((p, i) => i).filter((i) => c.parts[i].inst === 'flute');
  for (const nm of c.form) assert.deepEqual(notesOf(c.segs[nm].parts[far]), notesOf(c.segs[nm].parts[near]), `${nm}: 同じ 笛`);
  assert.deepEqual(head(L.storePipeC[0], 6), DANCE_MOTIF);
  assert.deepEqual(head(L.storePipeA.at(-1), 6), DANCE_MOTIF);
  assert.ok(CREAK.includes('D#4:1? E4:1?'), 'きしみは 半音');
  const key = (i) => (c.parts[i].drums ? 'drums' : i === far ? 'far' : i === near ? 'near' : c.parts[i].inst);
  const onAt = (v) => c.parts.map((p, i) => i).filter((i) => c.parts[i].minI <= v + 1e-9).map(key);
  // A班の 約束の マップ c14a_store_1〜3
  const maps = [1, 2, 3].map((k) => ({ id: `c14a_store_${k}`, kind: 'dungeon', bgm: 'c14_store' }));
  const idx = buildFloorIndex(maps);
  const lv = maps.map((m) => { const f = idx.get(m.id); return depthIntensity(f.floor, f.floors); });
  assert.deepEqual(lv, STORE_LAYERS.map((x) => x.intensity));
  let prev = [];
  STORE_LAYERS.forEach((x) => { const on = onAt(x.intensity); assert.deepEqual(on.filter((k) => !prev.includes(k)).sort(), [...x.add].sort(), `${x.floor}階`); prev = on; });
  assert.equal(prev.length, c.parts.length);
  const sec = formSec(c, c.form);
  const flutes = (v) => run('c14_store', { intensity: v }, sec - 0.5).log.filter((x) => x.inst === 'flute').length;
  assert.ok(flutes(0.4) > 0 && flutes(0.7) === flutes(0.4) * 2, '2階から 笛が 重なる');
  assert.ok(!run('c14_store', { intensity: 0.7 }, sec - 0.5).log.some((x) => x.kind === 'd'), '足音は 3階だけ');
  for (const m of ['c14a_road', 'c14a_town', 'c14a_store_1', 'c14a_store_3']) {
    assert.ok(isPart4Map(m), m);
    assert.equal(battleBgm({ snapBgm: 'battle', mapId: m, has: (t) => !!_TRACKS[t] }), 'battle4', m);
  }
});

test('第4部 F 第3章 第1幕: ボスは 笛が 主役・行進 → 子守歌 → おどり・HP が へると はやく なる だけ（キーは 合図と 同じ まま）', () => {
  const c = compileTrack(_TRACKS.c14_piper);
  assert.equal(c.parts.find((p) => p.role === 'lead').inst, 'flute');
  assert.deepEqual(c.form, ['intro', 'A', 'B', 'C', 'D']);
  const lens = (x, n) => parseNotes(x.join(' ')).slice(0, n).map((e) => e.len);
  for (const [ln, mo, rh] of [['piperA', MARCH_MOTIF, MARCH_RHYTHM], ['piperB', LULLABY_MOTIF, LULLABY_RHYTHM], ['piperC', DANCE_MOTIF, DANCE_RHYTHM]]) {
    assert.deepEqual(head(L[ln], mo.length), mo, ln);
    assert.deepEqual(lens(L[ln], rh.length), rh, `${ln}: リズム`);
  }
  const dr = (nm, d) => c.segs[nm].parts.at(-1).filter((e) => e.drum === d).length;
  assert.ok(dr('A', 's') >= 20 && dr('A', 'p') === 0, '行進は 小だいこ');
  assert.ok(dr('C', 'p') >= 14 && dr('D', 'p') >= 14 && dr('C', 's') === 0, 'おどりは 手びょうし');
  const hits = (nm) => c.segs[nm].parts.at(-1).filter((e) => e.drum).length;
  assert.ok(hits('B') < hits('A') / 2 && hits('B') < hits('C') / 2, '子守歌は たいこが 半分より 少ない');
  for (let n = 0; n <= MAX_PHASE; n++) {
    assert.equal(phaseOf(c, n).transpose, 0, `だん ${n}: キーは かえない`);
    assert.equal(formOfPhase(c, n), c, `だん ${n}: 曲は 途切れない（形は 同じ）`);
  }
  assert.ok(phaseOf(c, 1).tempo > 1 && phaseOf(c, 2).tempo > phaseOf(c, 1).tempo && phaseOf(c, 3).tempo > phaseOf(c, 2).tempo);
  assert.ok(run('c14_piper', { pinch: true }, 4).log.some((x) => x.inst === 'chip_arp'), 'ピンチ');
  assert.equal(battleBgm({ snapBgm: 'c14_piper', boss: true, mapId: 'c14a_store_3' }), 'c14_piper');
});

test('第4部 F 第3章 第1幕: 合図の 音は 3つ・曲の はじめの ふしと 同じ・はやさと 高さの 動きと 音の 質が ちがう', () => {
  assert.deepEqual(C14A_CUE_IDS, ['c14_cue_march', 'c14_cue_lullaby', 'c14_cue_dance']);
  const rec = (id) => {
    const log = [];
    const au = Object.create(GameAudio.prototype);
    au.ctx = {};
    au.tone = (f, dur, o = {}) => log.push({ k: 'tone', f, dur, ...o });
    au.noise = (dur, o = {}) => log.push({ k: 'noise', dur, ...o });
    au.sfx(id);
    return log;
  };
  const motif = { c14_cue_march: MARCH_MOTIF, c14_cue_lullaby: LULLABY_MOTIF, c14_cue_dance: DANCE_MOTIF };
  const info = {};
  for (const id of C14A_CUE_IDS) {
    const log = rec(id);
    assert.ok(log.length, `${id}: GameAudio.sfx が 鳴らす`);
    const ns = cueNotes(id);
    assert.deepEqual(shape(ns.map((x) => x[1])), motif[id], `${id}: ふし`);
    // 曲と 同じ ニ短調の 音だけ（D E F G A Bb C C#）
    for (const [, m] of ns) assert.ok([2, 4, 5, 7, 9, 10, 0, 1].includes(pcOf(m)), `${id}: ${m}`);
    assert.ok(cueSeconds(id) >= 0.7 && cueSeconds(id) <= 1.8, `${id}: 短い ${cueSeconds(id).toFixed(2)} 秒`);
    assert.ok(log.every((x) => (x.vol ?? 0.2) <= 0.4), `${id}: 大きすぎない`);
    const main = log.filter((x) => x.k === 'tone' && x.vol >= 0.2);
    assert.ok(main.every((x) => x.f >= 350), `${id}: 小さな スピーカーでも 聞こえる`);
    info[id] = { types: main[0].type, noise: log.filter((x) => x.k === 'noise').length, per: ns.length / cueSeconds(id), first: ns[0][1], dir: Math.sign(ns.at(-1)[1] - ns[0][1]), step: CUES[id].step };
  }
  const { c14_cue_march: m, c14_cue_lullaby: l, c14_cue_dance: d } = info;
  assert.equal(new Set([m.types, l.types, d.types]).size, 3, '音の 質が ちがう');
  assert.deepEqual([m.noise, l.noise, d.noise], [6, 0, 2], '小だいこ・なし・手びょうし');
  assert.ok(l.per < m.per * 0.65 && l.per < d.per * 0.65, '子守歌は ゆっくり');
  assert.equal(new Set([m.first, l.first, d.first]).size, 3, 'はじめの 高さが ちがう');
  assert.ok(m.dir > 0 && l.dir < 0, '行進は 上がる・子守歌は 下がる');
  assert.ok(Math.abs(midiFreq(CUES.c14_cue_march.root) - rec('c14_cue_march')[0].f) < 0.01);
});

test('第4部 F 第3章 第1幕: 曲の 切りかわり（大倉 → 戦い → もどる・笛の 歌の あと もどる・くり返さない 曲は 止まる）', () => {
  for (const id of ONCE) {
    const c = compileTrack(_TRACKS[id]);
    const sec = formSec(c, c.form);
    const { log, eng } = run(id, {}, sec * 2 + 2);
    assert.ok(Math.max(...log.map((x) => x.t)) < sec + 0.01, `${id}: くり返さない`);
    eng.ctx.currentTime = sec + 5;
    assert.ok(eng.done(), `${id}: おわる`);
  }
  for (const id of LOOP) {
    const c = compileTrack(_TRACKS[id]);
    const from = formSec(c, c.form);
    const sec = from + 12;
    const log = run(id, {}, sec).log;
    const gap = longestRest(log.filter((x) => x.t > from - 6), from - 2, from + 3);
    assert.ok(gap <= 0.8, `${id}: くり返しの つなぎ目が 途切れる ${gap.toFixed(2)} 秒`);
    assert.ok(log.some((x) => Math.abs(x.t - from) < 0.02), `${id}: もどった 頭で 鳴る`);
  }
  const au = new GameAudio();
  const ctx = new FakeCtx();
  au.ctx = ctx;
  au.engine = new MusicEngine(ctx, ctx.destination, { offline: true, adaptive: au.adaptive });
  au.play('c14_store');
  au.setIntensity(0.7);
  au.play('c14_piper');
  au.setPhase(2);
  assert.equal(au.music.id, 'c14_piper');
  au.play('c14_store');
  assert.deepEqual([au.music.id, au.adaptive.want.intensity, au.adaptive.want.phase], ['c14_store', 0.7, 0], '戦いの あと: 大倉の 曲・階の 強さは そのまま・だんは 0');
  au.play('c14_share_flute');
  assert.equal(au.resumeTrack, 'c14_store', '笛の 歌の あとは 大倉の 曲に もどる');
  au.play('resume');
  assert.equal(au.music.id, 'c14_store');
});

test('第4部 F 第3章 第1幕: 前の音 用の ch・今まで の 曲は 変わって いない', () => {
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.ch.length, tr.parts.length, id);
    for (const ch of tr.ch) for (const t of ch.n.split(/\s+/)) assert.match(t, ch.drums ? /^[kshr]:\d+$/ : /^(r|[A-G][#b]?\d):\d+$/, `${id}: ${t}`);
    const total = (ch) => ch.n.split(/\s+/).reduce((a, t) => a + Number(t.split(':')[1]), 0);
    assert.equal(new Set(tr.ch.map(total)).size, 1, `${id}: 前の音の チャンネルの 長さ`);
    assert.equal(legacyChannels(tr).ch, tr.ch, id);
  }
  for (const id of Object.keys(C13D_TRACKS)) assert.equal(_TRACKS[id].parts, C13D_TRACKS[id].parts, id);
  assert.equal(Object.keys(SFX_C14A).length, 3);
});
