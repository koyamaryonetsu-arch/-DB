// 第4部 F班: 第4部 第1章 第4幕「みなもとの約束」の 曲（audio-c12d.js）
//   4曲が ある・id が 約束どおり・区切りの 長さ・ひとまわりの 秒・音の 高さ・強拍の ぶつかり・大きさの そろえ・名前（ネタバレなし）・
//   みなもとの ふし（山 長調・竜 短調・約束 長調）・海の 向こうの ふし（約束の B・第1章 完）・山は 上の 階ほど 楽器が ふえる・
//   竜は 水を 飲む たびに 1だん 強く なる・約束と 第1章 完は くり返さない・今の 曲が かわって いない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import {
  C12D_TRACKS, C12D_IDS, C12D_LINES, C12D_CHORDS, SEA_MOTIF, SOURCE_MOTIF, DRAGON_MOTIF, MT_LAYERS, RIPPLE, FALLS, GULP,
  GABRYU_DRINK_FORM, HARP_UP, END_BPM,
} from '../public/js/client/audio-c12d.js';
import { C12A_TRACKS } from '../public/js/client/audio-c12a.js';
import { C12B_TRACKS } from '../public/js/client/audio-c12b.js';
import { C12C_TRACKS } from '../public/js/client/audio-c12c.js';
import { compileTrack, legacyChannels, midiOf, MusicEngine, parseNotes, formOfPhase } from '../public/js/client/music-engine.js';
import { INSTRUMENTS } from '../public/js/client/music-inst.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import { battleBgm, battlePhase, isPart4Track, isPart3Track, buildFloorIndex, depthIntensity, FORM_KEYS0 } from '../public/js/client/audio-scene.js';

const IDS = ['c12_mt', 'c12_gabryu', 'c12_promise', 'c12_ch1_end'];
const ONCE = ['c12_promise', 'c12_ch1_end'];
const LOOP = IDS.filter((id) => !ONCE.includes(id));
const secOf = (c, nm) => (c.segs[nm].steps * 60) / (c.segs[nm].bpm || c.bpm) / 4;
const formSec = (c, form, from = 0) => form.slice(from).reduce((a, n) => a + secOf(c, n), 0);
const notesOf = (evs) => evs.filter((e) => e.f).map((e) => Math.round(midiOf(e.f)));
const lineNotes = (list) => notesOf(parseNotes([list].flat().join(' ')));
const pcOf = (m) => ((m % 12) + 12) % 12;
const timeline = (p) => {
  let t = 0;
  return p.map((e) => { const o = { t, len: e.len, m: e.f ? Math.round(midiOf(e.f)) : null, acc: e.acc, drum: e.drum, fs: e.fs, stac: e.stac }; t += e.len; return o; });
};
const partOf = (c, inst) => c.parts.findIndex((p) => p.inst === inst);
const shape = (ns) => ns.map((m) => m - ns[0]);

// ───── 小さな にせの AudioContext（audio-c12c.test.js と 同じ）─────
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
  eng.voice = (f, t, dur, inst, vel, dest) => log.push({ kind: 'v', f, t, inst, dest });
  eng.drum = (d, t, vel, dest) => log.push({ kind: 'd', d, t, dest });
  return { eng, log };
}
const run = (id, { phase = 0, intensity = 1, pinch = false } = {}, sec) => {
  const { eng, log } = spyEngine();
  eng.start(id, _TRACKS[id], 0);
  eng.adaptive.setPhase(phase);
  eng.adaptive.setIntensity(intensity);
  eng.adaptive.setPinch(pinch);
  eng.pump(sec);
  return { log, eng };
};


test('第4部 F 第4幕: 4曲（約束の id）が 区切りで 書いて あり、ゲームの 曲に 入って いる・名前（ネタバレなし）・大きさの そろえ・漢字の 調べ', () => {
  assert.deepEqual(C12D_IDS, IDS);
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.parts, C12D_TRACKS[id].parts, `${id}: 入って いる`);
    assert.ok(!(id in C12A_TRACKS) && !(id in C12B_TRACKS) && !(id in C12C_TRACKS), `${id}: 第1〜3幕の 曲と 重ならない`);
    assert.ok(tr.sections && tr.form, id);
    assert.ok(TRACK_IDS.includes(id), id);
    assert.ok(isPart4Track(id) && !isPart3Track(id), `${id}: 第4部の 曲`);
    const name = TRACK_NAMES[id];
    assert.ok(name, `${id}: 名前`);
    assert.deepEqual(checkText(name).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s/.test(name), `${id}: スペース なし`);
    assert.ok(Number.isFinite(TRACK_TRIM[id]) && Math.abs(TRACK_TRIM[id]) <= 3, `${id}: 大きさの そろえ ${TRACK_TRIM[id]}`);
    // ボスの 名前・竜・この あとの 話（王・首飾り・王冠・四つの 王国）・人の 名前は 出さない
    assert.ok(!/ガブリュウ|竜|王|首飾り|冠|ミズハ|ミオ|ワイダム|ポケット|約束のしるし|四つ|完/.test(name), `${id}: ネタバレ ${name}`);
    assert.ok(tr.night && !Object.keys(tr.night).length, `${id}: 夜の 楽器の かえは しない`);
  }
  for (const id of LOOP) assert.ok(!_TRACKS[id].once && _TRACKS[id].loopFrom >= 1, `${id}: くり返す`);
  for (const id of ONCE) assert.ok(_TRACKS[id].once && _TRACKS[id].loopFrom === undefined, `${id}: くり返さない`);
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length, '名前が 重ならない');
  assert.ok(gameFiles().some((f) => f.endsWith('public/js/client/audio-c12d.js')), '漢字の 調べに 入って いる');
});

test('第4部 F 第4幕: 区切りの 長さ・ひと周りの 秒・区切りごとに ちがう', () => {
  const range = { c12_mt: [60, 85], c12_gabryu: [45, 70], c12_promise: [45, 65], c12_ch1_end: [18, 32] };
  for (const id of IDS) {
    const c = compileTrack(_TRACKS[id]);
    assert.equal(c.bar, 16, id);
    for (const [nm, s] of Object.entries(c.segs)) {
      const lens = s.parts.map((p) => p.reduce((a, e) => a + e.len, 0));
      assert.ok(lens.every((l) => l === s.steps), `${id} ${nm}: ${lens.join(',')}`);
      assert.equal(s.steps % c.bar, 0, `${id} ${nm}`);
      assert.ok(s.parts.some((p) => p.some((e) => e.f > 0)), `${id} ${nm}: 音が ある`);
    }
    const [lo, hi] = range[id];
    const sec = formSec(c, c.form, c.loopFrom ?? 0);
    assert.ok(sec >= lo && sec <= hi, `${id}: 一回り ${sec.toFixed(1)} 秒`);
    const loopNames = c.form.slice(c.loopFrom ?? 0);
    const sig = (nm) => c.parts.map((p, i) => JSON.stringify(c.segs[nm].parts[i].slice(0, 24))).join('|');
    assert.equal(new Set(loopNames.map(sig)).size, new Set(loopNames).size, `${id}: 区切りが ちがう`);
  }
});

test('第4部 F 第4幕: テンポ・パートは 5つまで・楽器・音の 高さの はんい・とびすぎない', () => {
  const range = { c12_mt: [92, 108], c12_gabryu: [130, 150], c12_promise: [68, 84], c12_ch1_end: [76, 104] };
  for (const id of IDS) {
    const tr = _TRACKS[id];
    const [lo, hi] = range[id];
    assert.ok(tr.bpm >= lo && tr.bpm <= hi, `${id}: bpm ${tr.bpm}`);
    assert.ok(tr.parts.filter((p) => !p.drums).length <= 5, `${id}: パートが 多い`);
    assert.ok(tr.parts.some((p) => p.drums), `${id}: たいこ`);
    for (const p of tr.parts) if (p.i) assert.ok(INSTRUMENTS[p.i], `${id}: 楽器 ${p.i}`);
    const c = compileTrack(tr);
    const lead = c.parts.findIndex((p) => p.role === 'lead');
    const bass = c.parts.findIndex((p) => p.role === 'bass');
    assert.equal(c.parts.filter((p) => p.role === 'lead').length, 1, id);
    assert.equal(c.parts.filter((p) => p.role === 'bass').length, 1, id);
    const pans = c.parts.filter((p) => p.role === 'harmony').map((p) => p.pan);
    assert.ok(Math.abs(pans.reduce((a, b) => a + b, 0)) <= 0.35, `${id}: 左右 ${pans}`);
    const all = Object.values(c.segs);
    const ml = all.flatMap((s) => notesOf(s.parts[lead]));
    const bs = all.flatMap((s) => notesOf(s.parts[bass]));
    assert.ok(Math.min(...ml) >= 67 && Math.max(...ml) <= 93, `${id}: メロディ ${Math.min(...ml)}〜${Math.max(...ml)}`);
    assert.ok(Math.min(...bs) >= 31 && Math.max(...bs) <= 62, `${id}: ベース ${Math.min(...bs)}〜${Math.max(...bs)}`);
    for (let i = 0; i < c.parts.length; i++) {
      if (c.parts[i].drums || i === lead || i === bass) continue;
      const ns = all.flatMap((s) => notesOf(s.parts[i]));
      if (ns.length) assert.ok(Math.min(...ns) >= 48 && Math.max(...ns) <= 100, `${id} パート ${i}: ${Math.min(...ns)}〜${Math.max(...ns)}`);
    }
    // 1小節 いじょう 休んだ あとは 新しい ふし。区切りを またいでも（form の じゅん・くり返しの もどり・だんの 形も）見る
    const forms = [c, ...(c.phaseForms || []).filter((x) => x && x !== c)];
    for (const fc of forms) {
      const form = fc.form;
      const order = [...form, ...form.slice(fc.loopFrom ?? form.length)];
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
    }
  }
});

// 強拍（小節の 頭と まん中）: メロディと ベースが 短2度・増4度・長7度で ぶつからない。強拍で 鳴る パートどうしが 短2度（と 1オクターブ上）で にごらない
test('第4部 F 第4幕: 強拍で ぶつからない・にごらない（0こ）', () => {
  for (const id of IDS) {
    const c = compileTrack(_TRACKS[id]);
    const lead = c.parts.findIndex((p) => p.role === 'lead');
    const bass = c.parts.findIndex((p) => p.role === 'bass');
    const beats = [0, c.bar / 2];
    let n = 0;
    const bad = [];
    for (const nm of Object.keys(c.segs)) {
      const s = c.segs[nm];
      const tl = s.parts.map(timeline);
      const at = (i, st) => tl[i].find((e) => st >= e.t && st < e.t + e.len && e.m !== null);
      for (let b0 = 0; b0 < s.steps; b0 += c.bar) for (const off of beats) {
        const st = b0 + off;
        const b = at(bass, st);
        const m = at(lead, st);
        if (m && b) {
          n++;
          const iv = pcOf(m.m - b.m);
          if (iv === 1 || iv === 6 || iv === 11) bad.push(`${nm} ${st} ぶつかり ${m.m}/${b.m}`);
        }
        const ns = c.parts.map((p, i) => (p.drums ? null : at(i, st))).filter(Boolean);
        for (let a = 0; a < ns.length; a++) for (let b2 = a + 1; b2 < ns.length; b2++) {
          const d = Math.abs(ns[a].m - ns[b2].m);
          if (d === 1 || d === 13) bad.push(`${nm} ${st} にごり ${ns[a].m}/${ns[b2].m}`);
        }
      }
    }
    assert.ok(n >= (id === 'c12_ch1_end' ? 12 : 30), `${id}: 強拍が すくない ${n}`);
    assert.deepEqual(bad, [], id);
  }
});

test('第4部 F 第4幕: みなもとの ふし（山は 長調・竜は 短調・約束は 長調）・海の 向こうの ふし（約束の B・第1章 完の はじめと さいご）', () => {
  const head = (x, n) => shape(lineNotes(x).slice(0, n));
  assert.deepEqual(SOURCE_MOTIF, [0, 2, 4, 7]);
  assert.deepEqual(DRAGON_MOTIF, [0, 2, 3, 7], '竜は 3度が 半音 下がる');
  assert.deepEqual(SEA_MOTIF, [0, 7, 9]);
  for (const b of [0, 4]) {
    assert.deepEqual(head(C12D_LINES.mtA[b], 4), SOURCE_MOTIF, `山 A ${b + 1}小節め`);
    assert.deepEqual(head(C12D_LINES.gabA[b], 4), DRAGON_MOTIF, `竜 A ${b + 1}小節め`);
    assert.deepEqual(head(C12D_LINES.promiseA[b], 4), SOURCE_MOTIF, `約束 A ${b + 1}小節め`);
  }
  assert.deepEqual(head(C12D_LINES.mtA2[0], 4), SOURCE_MOTIF, '山 A2');
  assert.deepEqual(head(C12D_LINES.gabA2[0], 4), DRAGON_MOTIF, '竜 A2');
  // 主音: 山 ミ・竜 ド・約束 ソ・第1章 完 レ
  assert.equal(pcOf(lineNotes(C12D_LINES.mtA[0])[0]), 4);
  assert.equal(pcOf(lineNotes(C12D_LINES.gabA[0])[0]), 0);
  assert.equal(pcOf(lineNotes(C12D_LINES.promiseA[0])[0]), 7);
  assert.equal(C12D_CHORDS.mt.A[0], 'E');
  assert.equal(C12D_CHORDS.gabryu.A[0], 'Cm');
  assert.equal(C12D_CHORDS.promise.A[0], 'G');
  // 海の 向こうの ふし
  assert.deepEqual(head(C12D_LINES.promiseB[4], 3), SEA_MOTIF, '約束 B 5小節め');
  assert.deepEqual(head(C12D_LINES.endA[0], 3), SEA_MOTIF, '第1章 完の はじめ');
  assert.deepEqual(head(C12D_LINES.endEnd[2], 3), SEA_MOTIF, '第1章 完の さいご');
  assert.equal(pcOf(lineNotes(C12D_LINES.endA[0])[0]), 2, 'ニ長調（第4部の 題の 曲と 同じ）');
  // さいごの 音: 約束は 高い ソ・第1章 完は レ（ニ長調の 和音）
  const pLast = lineNotes(C12D_LINES.promiseB.at(-1)).at(-1);
  assert.equal(pcOf(pLast), 7);
  assert.ok(pLast >= 91, '高い ソ');
  assert.equal(pcOf(lineNotes(C12D_LINES.endEnd.at(-1)).at(-1)), 2);
  assert.equal(C12D_CHORDS.end.end.at(-1), 'D');
  assert.equal(C12D_CHORDS.promise.B.at(-1), 'G');
});

test('第4部 F 第4幕: みなもとの 山は 上の 階ほど 楽器が ふえて 明るく 広がる（4階でも 5階でも）・水の 流れ・滝', () => {
  const tr = _TRACKS.c12_mt;
  const c = compileTrack(tr);
  const voiced = (p) => (p.drums ? 'drums' : p.inst);
  const onAt = (v) => new Set(c.parts.filter((p) => (p.minI ?? 0) <= v + 1e-9).map(voiced));
  for (const n of [4, 5]) {
    const maps = Array.from({ length: n }, (_, i) => ({ id: `c12d_mt_${i + 1}`, kind: 'dungeon', bgm: 'c12_mt' }));
    const idx = buildFloorIndex(maps);
    const lv = maps.map((m) => { const fl = idx.get(m.id); return depthIntensity(fl.floor, fl.floors); });
    assert.equal(lv[0], 0.4, `${n}階: いちばん 下（入り口）`);
    assert.equal(lv.at(-1), 1, `${n}階: いちばん 上`);
    const sets = lv.map(onAt);
    assert.deepEqual([...sets[0]].sort(), ['bass', 'flute', 'pluck'], `${n}階: 1階`);
    assert.equal(sets.at(-1).size, c.parts.length, `${n}階: いちばん 上`);
    for (let i = 1; i < n; i++) {
      for (const x of sets[i - 1]) assert.ok(sets[i].has(x), `${n}階: ${i + 1}階で ${x} が へった`);
      if (i <= 3) assert.ok(sets[i].size > sets[i - 1].size, `${n}階: ${i + 1}階で ふえる`);
    }
  }
  // 湖を c12d_mt_top に すると いちばん 上の 次（強さ 1）。名前の 形が ちがう 時も 強さ 1
  const withTop = buildFloorIndex([1, 2, 3, 4].map((k) => ({ id: `c12d_mt_${k}`, kind: 'dungeon' })).concat({ id: 'c12d_mt_top', kind: 'dungeon' }));
  const tf = withTop.get('c12d_mt_top');
  assert.equal(depthIntensity(tf.floor, tf.floors), 1);
  assert.equal(buildFloorIndex([{ id: 'c12d_lake', kind: 'dungeon' }]).get('c12d_lake'), undefined);
  assert.equal(depthIntensity(undefined, undefined), 1);
  let prevSet = new Set();
  for (const layer of MT_LAYERS) {
    const on = onAt(layer.intensity);
    assert.deepEqual([...on].filter((x) => !prevSet.has(x)).sort(), [...layer.add].sort(), `${layer.floor}階`);
    prevSet = on;
  }
  // 明るさ: いちばん 上で 足される ベルは ふしより 高い 所で 鳴る（上から さす 光）
  const bell = partOf(c, 'bell');
  const lead = c.parts.findIndex((p) => p.role === 'lead');
  const avg = (i) => { const ns = Object.values(c.segs).flatMap((s) => notesOf(s.parts[i])); return ns.reduce((a, b) => a + b, 0) / ns.length; };
  assert.ok(avg(bell) > avg(lead) + 6, `ベルは 高い ${avg(bell).toFixed(1)} / ${avg(lead).toFixed(1)}`);
  // じっさいに 鳴らして: いちばん 下は たいこ・弦・ベル なし。ふしは 同じ
  const sec = formSec(c, c.form);
  const lo = run('c12_mt', { intensity: 0.4 }, sec - 0.5).log;
  const hi = run('c12_mt', { intensity: 1 }, sec - 0.5).log;
  assert.ok(!lo.some((x) => x.kind === 'd'), '1階: たいこ なし');
  assert.ok(!lo.some((x) => x.inst === 'bell' || x.inst === 'strings'), '1階: ベル・弦 なし');
  assert.ok(lo.some((x) => x.inst === 'pluck'), '1階: 水の 流れ');
  assert.ok(hi.some((x) => x.kind === 'd') && hi.some((x) => x.inst === 'bell') && hi.some((x) => x.inst === 'strings'), 'いちばん 上: ぜんぶ');
  const fl = (log) => log.filter((x) => x.inst === 'flute').map((x) => `${x.t.toFixed(3)}:${x.f.toFixed(1)}`);
  assert.deepEqual(fl(lo), fl(hi), 'ふしは 同じ');
  // 水の 流れ（A は 8分）・滝の 裏（B は 16分で 落ちる）
  assert.equal(RIPPLE.split(' ').length, 8);
  const pl = partOf(c, 'pluck');
  const lens = (nm) => new Set(timeline(c.segs[nm].parts[pl]).filter((e) => e.m !== null).map((e) => e.len));
  assert.deepEqual([...lens('A')], [2], '水の 流れ（8分）');
  assert.deepEqual([...lens('B')], [1], '滝（16分）');
  const fall = timeline(c.segs.B.parts[pl]).filter((e) => e.m !== null && e.t < 8).map((e) => e.m);
  assert.equal(fall.length, 6);
  for (let i = 1; i < fall.length; i++) assert.ok(fall[i] < fall[i - 1], `滝が 落ちる ${fall}`);
  assert.equal(FALLS.split(' ').length, 14);
  assert.equal(C12D_CHORDS.mt.B[0], 'C#m', '滝の 裏は 嬰ハ短調');
  assert.equal(C12D_CHORDS.mt.C[0], 'A', '光が さす（イ長調の 和音から）');
});

test('第4部 F 第4幕: 水のみ竜は 水を 飲む たびに 1だん 強く なる・こわいが 悪者では ない（ねむりの 子守歌）', () => {
  const tr = _TRACKS.c12_gabryu;
  const c = compileTrack(tr);
  assert.equal(c.parts[0].inst, 'brass');
  // だん 0 ＝ ふつうの 形 ・ だん 1・2（3 も）＝ ごくり → 大きい 形
  assert.equal(formOfPhase(c, 0), c);
  assert.deepEqual(formOfPhase(c, 1).form, GABRYU_DRINK_FORM);
  assert.deepEqual(formOfPhase(c, 2).form, GABRYU_DRINK_FORM);
  assert.notEqual(formOfPhase(c, 2), formOfPhase(c, 1), '2回めに 飲んだ 時も ごくり から');
  assert.equal(formOfPhase(c, 3), formOfPhase(c, 2), 'だん 3 は だん 2 と 同じ');
  assert.equal(formOfPhase(c, 1).loopFrom, 1, 'ごくりは 1回だけ');
  assert.equal(c.segs.gulp.steps, 16);
  const lead = c.parts.findIndex((p) => p.role === 'lead');
  assert.deepEqual(shape(notesOf(c.segs.gulp.parts[lead])), [0, -4, -7, 0, -4, -7], 'ごっくん ごっくん');
  assert.equal(GULP.split(' ').length, 6);
  const tp = tr.phases.map((p) => p.transpose);
  const tm = tr.phases.map((p) => p.tempo);
  for (let i = 1; i < tp.length; i++) {
    assert.ok(tp[i] > tp[i - 1], `だん ${i}: キーが 上がる`);
    assert.ok(tm[i] > tm[i - 1], `だん ${i}: テンポが 上がる`);
  }
  // 大きい 形: 同じ ふしの まま ベースが 8分で 走る・キックが ふえる・水が 16分で うねる
  const bass = c.parts.findIndex((p) => p.role === 'bass');
  const dr = c.parts.findIndex((p) => p.drums);
  const pl = partOf(c, 'pluck');
  for (const [a, w] of [['A', 'wA'], ['B', 'wB'], ['C', 'wC'], ['A2', 'wA2']]) {
    assert.deepEqual(c.segs[w].parts[lead], c.segs[a].parts[lead], `${w}: ふしは 同じ`);
    const bl = (nm) => timeline(c.segs[nm].parts[bass]).filter((e) => e.m !== null && e.t < 16).map((e) => e.len);
    assert.deepEqual(bl(w), Array(8).fill(2), `${w}: ベースが 8分で 走る`);
    const kn = (nm) => timeline(c.segs[nm].parts[dr]).filter((e) => e.drum === 'k').length;
    assert.ok(kn(w) > kn(a), `${w}: キックが ふえる`);
    const pn = (nm) => timeline(c.segs[nm].parts[pl]).filter((e) => e.m !== null).length;
    assert.ok(pn(w) > pn(a), `${w}: 水が ふえる`);
  }
  // C は ねむりの 子守歌（変イ長調の 和音・ベースは のばす・スネアなし）
  assert.equal(C12D_CHORDS.gabryu.C[0], 'Ab');
  assert.ok(!timeline(c.segs.C.parts[dr]).some((e) => e.drum === 's' || e.drum === 'k'), '子守歌に スネア・キック なし');
  assert.ok(timeline(c.segs.C.parts[bass]).filter((e) => e.m !== null).every((e) => e.len >= 8), '子守歌の ベースは のばす');
  // じっさいに 鳴らして: だん 0 → 1 → 2 で はじめの 音が 上がる・ピンチ
  const first = (ph) => run('c12_gabryu', { phase: ph }, 2).log.filter((x) => x.inst === 'brass')[0].f;
  assert.ok(first(1) > first(0) && first(2) > first(1), 'だんで キーが 上がる');
  assert.ok(run('c12_gabryu', { pinch: true }, 4).log.some((x) => x.inst === 'chip_arp'), 'ピンチ');
  // 水を 飲んだ 回数の しるし drinkStage（0 まだ・1・2）→ だん 0・1・2。しるしが ある 間は HP では かわらない
  assert.ok(FORM_KEYS0.includes('drinkStage'));
  const boss = (n, hp = 1000) => battlePhase({ boss: true, enemies: [{ side: 'enemy', alive: true, boss: true, species: 'x', hp, maxHp: 1000, drinkStage: n }] });
  assert.equal(boss(0), 0, 'まだ 飲んで いない');
  assert.equal(boss(1), 1, '1回 飲んだ');
  assert.equal(boss(2), 2, '2回 飲んだ');
  assert.equal(boss(0, 200), 0, 'しるしが ある 間は HP では かわらない');
  // しるしが ない 時は HP 半分で だん 1（ふつうの しくみ）
  const plain = (hp) => battlePhase({ boss: true, enemies: [{ side: 'enemy', alive: true, boss: true, species: 'x', hp, maxHp: 1000 }] });
  assert.deepEqual([plain(900), plain(400)], [0, 1]);
  // 決まった 戦いの 曲（B班が snap.bgm に 書く）は そのまま・ふつうの 戦いは 第4部の 戦い
  assert.equal(battleBgm({ snapBgm: 'c12_gabryu', boss: true, mapId: 'c12d_mt_top' }), 'c12_gabryu');
  assert.equal(battleBgm({ snapBgm: 'c12_pocket', boss: true, mapId: 'c12d_mt_2' }), 'c12_pocket');
  assert.equal(battleBgm({ snapBgm: 'battle', mapId: 'c12d_mt_3', has: (t) => !!_TRACKS[t] }), 'battle4');
});

test('第4部 F 第4幕: 約束の 場面と 第1章 完は くり返さない（おわると 止まる）・ハープ・第1章 完は さいごに おそく なる', () => {
  for (const id of ONCE) {
    const c = compileTrack(_TRACKS[id]);
    const sec = formSec(c, c.form);
    const log = run(id, {}, sec * 2 + 2).log;
    const end = Math.max(...log.map((x) => x.t));
    assert.ok(end < sec + 0.01, `${id}: くり返さない ${end.toFixed(2)} / ${sec.toFixed(2)}`);
    assert.equal(formOfPhase(c, 2), c, `${id}: だんで 形が かわらない`);
  }
  const p = compileTrack(_TRACKS.c12_promise);
  const pl = partOf(p, 'pluck');
  const up = timeline(p.segs.intro.parts[pl]).filter((e) => e.m !== null && e.t < 16).map((e) => e.m);
  assert.equal(up.length, HARP_UP.split(' ').length);
  for (let i = 1; i < up.length; i++) assert.ok(up[i] > up[i - 1], `ハープが のぼる ${up}`);
  // ベルの きらきらは B で ふえる
  const bell = partOf(p, 'bell');
  const bn = (nm) => timeline(p.segs[nm].parts[bell]).filter((e) => e.m !== null).length;
  assert.ok(bn('B') >= bn('A') * 3, `ベルが ふえる ${bn('A')} → ${bn('B')}`);
  // 第1章 完: 96 → 80 に おそく・さいごは シンバル
  const e = compileTrack(_TRACKS.c12_ch1_end);
  assert.deepEqual(e.form, ['intro', 'A', 'end']);
  assert.equal(e.segs.A.bpm || e.bpm, END_BPM.A);
  assert.equal(e.segs.end.bpm, END_BPM.end);
  assert.ok(END_BPM.end < END_BPM.A, 'おそく なる');
  const dr = e.parts.findIndex((x) => x.drums);
  const cym = timeline(e.segs.end.parts[dr]).filter((x) => x.drum === 'c');
  assert.equal(cym.length, 1);
  assert.equal(cym[0].t, 48, 'さいごの 小節の 頭で シンバル');
});

test('第4部 F 第4幕: 前の音 用の ch・今まで の 曲は 変わって いない・山と 約束と 第1章 完は だんで 形が かわらない', () => {
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.ch.length, tr.parts.length, id);
    for (const ch of tr.ch) for (const t of ch.n.split(/\s+/)) assert.match(t, ch.drums ? /^[kshr]:\d+$/ : /^(r|[A-G][#b]?\d):\d+$/, `${id}: ${t}`);
    const total = (ch) => ch.n.split(/\s+/).reduce((a, t) => a + Number(t.split(':')[1]), 0);
    assert.equal(new Set(tr.ch.map(total)).size, 1, `${id}: 前の音の チャンネルの 長さ`);
    assert.equal(legacyChannels(tr).ch, tr.ch, id);
  }
  for (const id of [...Object.keys(C12A_TRACKS), ...Object.keys(C12B_TRACKS), ...Object.keys(C12C_TRACKS), 'title', 'town', 'field', 'battle', 'boss', 'battle4']) {
    assert.ok(!(id in C12D_TRACKS), id);
    if (C12A_TRACKS[id]) assert.equal(_TRACKS[id].parts, C12A_TRACKS[id].parts, id);
    if (C12B_TRACKS[id]) assert.equal(_TRACKS[id].parts, C12B_TRACKS[id].parts, id);
    if (C12C_TRACKS[id]) assert.equal(_TRACKS[id].parts, C12C_TRACKS[id].parts, id);
    assert.ok(_TRACKS[id], id);
  }
  // 王の 城は 今の 水の都・中ボスは 今の ずっこけ悪だくみ（新しく 作らない）
  assert.ok(_TRACKS.c12_aqua && _TRACKS.c12_pocket);
  assert.equal(formOfPhase(compileTrack(_TRACKS.c12_mt), 2), compileTrack(_TRACKS.c12_mt));
});
