// 第4部 F班: 第4部 第2章 第1幕「食べ物の国」の 曲（audio-c13a.js）
//   6曲が ある・id が 約束どおり・区切りの 長さ・ひとまわりの 秒・音の 高さ・強拍の ぶつかり・大きさの そろえ・名前（ネタバレなし）・
//   実りの ふし（町 長調・ボスの C 短調・ごちそう 長調）・海の 向こうの ふし（題の 画面の はじめと さいご・ごちそうの B）・
//   倉は 下の 階ほど 楽器が ふえる・ボスは HP が へると ぐすん → さみしさの 形・題と ごちそうは くり返さない・今の 曲が かわって いない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import {
  C13A_TRACKS, C13A_IDS, C13A_LINES, C13A_CHORDS, SEA_MOTIF, HARVEST_MOTIF, LONELY_MOTIF, STORE_LAYERS, ROLL, OOMPAH, MUNCH,
  SNIFF, GRINCHO_SAD_FORM, BOUNCE, TITLE_BPM, TITLE_LANDS,
} from '../public/js/client/audio-c13a.js';
import { C12A_TRACKS } from '../public/js/client/audio-c12a.js';
import { C12B_TRACKS } from '../public/js/client/audio-c12b.js';
import { C12C_TRACKS } from '../public/js/client/audio-c12c.js';
import { C12D_TRACKS } from '../public/js/client/audio-c12d.js';
import { compileTrack, legacyChannels, midiOf, MusicEngine, parseNotes, formOfPhase } from '../public/js/client/music-engine.js';
import { INSTRUMENTS } from '../public/js/client/music-inst.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import { battleBgm, battlePhase, isPart4Track, isPart3Track, isPart4Map, buildFloorIndex, depthIntensity } from '../public/js/client/audio-scene.js';

const IDS = ['c13_title', 'c13_harvest', 'c13_store', 'c13_nibble', 'c13_grincho', 'c13_feast'];
const ONCE = ['c13_title', 'c13_feast'];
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

// ───── 小さな にせの AudioContext（audio-c12d.test.js と 同じ）─────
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



test('第4部 F 第2章 第1幕: 6曲（約束の id）が 区切りで 書いて あり、ゲームの 曲に 入って いる・名前（ネタバレなし）・大きさの そろえ・漢字の 調べ', () => {
  assert.deepEqual(C13A_IDS, IDS);
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.parts, C13A_TRACKS[id].parts, `${id}: 入って いる`);
    for (const T of [C12A_TRACKS, C12B_TRACKS, C12C_TRACKS, C12D_TRACKS]) assert.ok(!(id in T), `${id}: 第1章の 曲と 重ならない`);
    assert.ok(tr.sections && tr.form, id);
    assert.ok(TRACK_IDS.includes(id), id);
    assert.ok(isPart4Track(id) && !isPart3Track(id), `${id}: 第4部の 曲`);
    const name = TRACK_NAMES[id];
    assert.ok(name, `${id}: 名前`);
    assert.deepEqual(checkText(name).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s/.test(name), `${id}: スペース なし`);
    assert.ok(Number.isFinite(TRACK_TRIM[id]) && Math.abs(TRACK_TRIM[id]) <= 3, `${id}: 大きさの そろえ ${TRACK_TRIM[id]}`);
    // ボス・中ボス・王の 名前・もとの お話・この あとの 話（ひとりぼっち・ほかの 国・約束の しるし）は 出さない
    assert.ok(!/グリンチ|みどり|パック|モグ|ペロ|きょうだい|小鬼|ハーベスタ|ひとりぼっち|さみし|ドラキュラ|魔女|明かり|風|約束|しるし/.test(name), `${id}: ネタバレ ${name}`);
    assert.ok(tr.night && !Object.keys(tr.night).length, `${id}: 夜の 楽器の かえは しない`);
  }
  for (const id of LOOP) assert.ok(!_TRACKS[id].once && _TRACKS[id].loopFrom >= 1, `${id}: くり返す`);
  for (const id of ONCE) assert.ok(_TRACKS[id].once && _TRACKS[id].loopFrom === undefined, `${id}: くり返さない`);
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length, '名前が 重ならない');
  assert.ok(gameFiles().some((f) => f.endsWith('public/js/client/audio-c13a.js')), '漢字の 調べに 入って いる');
});

test('第4部 F 第2章 第1幕: 区切りの 長さ・ひと周りの 秒・区切りごとに ちがう', () => {
  const range = { c13_title: [26, 40], c13_harvest: [55, 70], c13_store: [42, 60], c13_nibble: [20, 32], c13_grincho: [45, 62], c13_feast: [44, 60] };
  for (const id of IDS) {
    const c = compileTrack(_TRACKS[id]);
    assert.equal(c.bar, id === 'c13_store' ? 12 : 16, id);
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

test('第4部 F 第2章 第1幕: テンポ・パートは 5つまで・楽器・音の 高さの はんい・とびすぎない', () => {
  const range = { c13_title: [96, 104], c13_harvest: [120, 136], c13_store: [104, 124], c13_nibble: [140, 156], c13_grincho: [140, 160], c13_feast: [76, 92] };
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
test('第4部 F 第2章 第1幕: 強拍で ぶつからない・にごらない（0こ）', () => {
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
    // 中ボスの ベースは 小節の まん中で 休む（はねる）
    assert.ok(n >= (id === 'c13_title' ? 16 : id === 'c13_nibble' ? 20 : 30), `${id}: 強拍が すくない ${n}`);
    assert.deepEqual(bad, [], id);
  }
});

test('第4部 F 第2章 第1幕: 実りの ふし（町 長調・ボスの C 短調・ごちそう 長調）・海の 向こうの ふし（題の はじめと さいご・ごちそうの B）', () => {
  const head = (x, n) => shape(lineNotes(x).slice(0, n));
  assert.deepEqual(HARVEST_MOTIF, [0, 4, 7, 9, 7]);
  assert.deepEqual(LONELY_MOTIF, [0, 3, 7, 8, 7], 'ひとりぼっちの ふしは 3度と 6度が 半音 下がる');
  assert.deepEqual(SEA_MOTIF, [0, 7, 9]);
  for (const b of [0, 4]) {
    assert.deepEqual(head(C13A_LINES.harvestA[b], 5), HARVEST_MOTIF, `町 A ${b + 1}小節め`);
    assert.deepEqual(head(C13A_LINES.grinchoC[b], 5), LONELY_MOTIF, `ボス C ${b + 1}小節め`);
    assert.deepEqual(head(C13A_LINES.feastA[b], 5), HARVEST_MOTIF, `ごちそう A ${b + 1}小節め`);
  }
  assert.deepEqual(head(C13A_LINES.harvestA2[0], 5), HARVEST_MOTIF, '町 A2');
  // ひとりぼっちの ふしが 長調に なって みんなの ふしと 同じに なる（ごちそうの B の はじめ）
  assert.deepEqual(head(C13A_LINES.feastB[0], 5), HARVEST_MOTIF, 'ごちそう B');
  // 主音: 町 ラ・ボス ミ・ごちそう ラ（町と 同じ 調）
  assert.equal(pcOf(lineNotes(C13A_LINES.harvestA[0])[0]), 9);
  assert.equal(pcOf(lineNotes(C13A_LINES.grinchoC[0])[0]), 4);
  assert.equal(pcOf(lineNotes(C13A_LINES.feastA[0])[0]), 9);
  assert.equal(C13A_CHORDS.harvest.A[0], 'A');
  assert.equal(C13A_CHORDS.grincho.C[0], 'Em');
  assert.equal(C13A_CHORDS.feast.A[0], 'A');
  // 海の 向こうの ふし
  assert.deepEqual(head(C13A_LINES.titleA[0], 3), SEA_MOTIF, '題の はじめ');
  assert.deepEqual(head(C13A_LINES.titleEnd[2], 3), SEA_MOTIF, '題の さいご');
  assert.equal(pcOf(lineNotes(C13A_LINES.titleA[0])[0]), 2, 'ニ長調（第4部の 題の 曲と 同じ）');
  assert.deepEqual(head(C13A_LINES.feastB[4], 3), SEA_MOTIF, 'ごちそう B 5小節め');
  // さいごの 音: 題は レ・ごちそうは 高い ラ
  assert.equal(pcOf(lineNotes(C13A_LINES.titleEnd.at(-1)).at(-1)), 2);
  assert.equal(C13A_CHORDS.title.end.at(-1), 'D');
  const fLast = lineNotes(C13A_LINES.feastB.at(-1)).at(-1);
  assert.equal(pcOf(fLast), 9);
  assert.ok(fLast >= 93, '高い ラ');
  assert.equal(C13A_CHORDS.feast.B.at(-1), 'A');
});

test('第4部 F 第2章 第1幕: 実りの 町は ブン・チャッ（ベースが 強拍・マリンバが うら）・まつりの かねは B で ふえる・C は たいこ 小さく', () => {
  const c = compileTrack(_TRACKS.c13_harvest);
  const bass = c.parts.findIndex((p) => p.role === 'bass');
  const mar = partOf(c, 'marimba');
  const bell = partOf(c, 'bell');
  const dr = c.parts.findIndex((p) => p.drums);
  assert.equal(OOMPAH.bass.split(' ').length, 4);
  for (const e of timeline(c.segs.A.parts[bass]).filter((x) => x.m !== null)) assert.equal(e.t % 8, 0, 'ブン は 強拍');
  for (const e of timeline(c.segs.A.parts[mar]).filter((x) => x.m !== null)) assert.equal(e.t % 8, 4, 'チャッ は うら');
  const bn = (nm) => timeline(c.segs[nm].parts[bell]).filter((e) => e.m !== null).length;
  assert.ok(bn('B') >= bn('A') * 3, `かねが ふえる ${bn('A')} → ${bn('B')}`);
  // さいごの 小節の つなぎ（フィル）は のぞく
  const sn = (nm) => timeline(c.segs[nm].parts[dr]).filter((e) => e.drum === 's' && e.t < c.segs[nm].steps - 16).length;
  assert.equal(sn('C'), 0, '畑を ながめる C は スネア なし');
  assert.ok(sn('B') >= 6);
});

test('第4部 F 第2章 第1幕: 地下の 倉は 下の 階ほど 楽器が ふえる（3階でも 4階でも）・6/8 で たるが ころがる', () => {
  const tr = _TRACKS.c13_store;
  const c = compileTrack(tr);
  const voiced = (p) => (p.drums ? 'drums' : p.inst);
  const onAt = (v) => new Set(c.parts.filter((p) => (p.minI ?? 0) <= v + 1e-9).map(voiced));
  for (const n of [3, 4]) {
    const maps = Array.from({ length: n }, (_, i) => ({ id: `c13a_store_b${i + 1}`, kind: 'dungeon', bgm: 'c13_store' }));
    const idx = buildFloorIndex(maps);
    const lv = maps.map((m) => { const fl = idx.get(m.id); return depthIntensity(fl.floor, fl.floors); });
    assert.equal(lv[0], 0.4, `${n}階: いちばん 上（入り口）`);
    assert.equal(lv.at(-1), 1, `${n}階: いちばん 下`);
    const sets = lv.map(onAt);
    assert.deepEqual([...sets[0]].sort(), ['bass', 'marimba', 'pluck'], `${n}階: 1階`);
    assert.equal(sets.at(-1).size, c.parts.length, `${n}階: いちばん 下は ぜんぶ`);
    for (let i = 1; i < n; i++) {
      for (const x of sets[i - 1]) assert.ok(sets[i].has(x), `${n}階: ${i + 1}階で ${x} が へった`);
      assert.ok(sets[i].size > sets[i - 1].size, `${n}階: ${i + 1}階で ふえる`);
    }
  }
  let prevSet = new Set();
  for (const layer of STORE_LAYERS) {
    const on = onAt(layer.intensity);
    assert.deepEqual([...on].filter((x) => !prevSet.has(x)).sort(), [...layer.add].sort(), `${layer.floor}階`);
    prevSet = on;
  }
  // 森の 洞窟（番号の ない 名前）は 階の しくみに 入らない
  assert.equal(buildFloorIndex([{ id: 'c13a_cave', kind: 'dungeon' }]).get('c13a_cave'), undefined);
  // いちばん 下で 足される 笛（ごちそうの におい）は ふしより 高い
  const fl = partOf(c, 'flute');
  const lead = c.parts.findIndex((p) => p.role === 'lead');
  const avg = (i) => { const ns = Object.values(c.segs).flatMap((s) => notesOf(s.parts[i])); return ns.reduce((a, b) => a + b, 0) / ns.length; };
  assert.ok(avg(fl) > avg(lead), `笛は 高い ${avg(fl).toFixed(1)} / ${avg(lead).toFixed(1)}`);
  // じっさいに 鳴らして: いちばん 上は たいこ・オルガン・笛 なし。ふしは 同じ
  const sec = formSec(c, c.form);
  const lo = run('c13_store', { intensity: 0.4 }, sec - 0.5).log;
  const hi = run('c13_store', { intensity: 1 }, sec - 0.5).log;
  assert.ok(!lo.some((x) => x.kind === 'd'), '1階: たいこ なし');
  assert.ok(!lo.some((x) => x.inst === 'organ' || x.inst === 'flute'), '1階: オルガン・笛 なし');
  assert.ok(lo.some((x) => x.inst === 'pluck'), '1階: たるが ころがる');
  assert.ok(hi.some((x) => x.kind === 'd') && hi.some((x) => x.inst === 'organ') && hi.some((x) => x.inst === 'flute'), 'いちばん 下: ぜんぶ');
  const mel = (log) => log.filter((x) => x.inst === 'marimba').map((x) => `${x.t.toFixed(3)}:${x.f.toFixed(1)}`);
  assert.deepEqual(mel(lo), mel(hi), 'ふしは 同じ');
  // たるが ころがる（8分の はじく 音）・A の ふしは スタッカート
  assert.equal(ROLL.split(' ').length, 6);
  const pl = partOf(c, 'pluck');
  assert.deepEqual([...new Set(timeline(c.segs.A.parts[pl]).filter((e) => e.m !== null).map((e) => e.len))], [2]);
  assert.ok(timeline(c.segs.A.parts[lead]).filter((e) => e.m !== null).filter((e) => e.stac).length >= 24, 'おどけた スタッカート');
  assert.equal(C13A_CHORDS.store.A[0], 'Dm');
  assert.equal(C13A_CHORDS.store.B[0], 'F', 'パンの 山は ヘ長調で ほっと する');
  assert.ok(C13A_CHORDS.store.C.includes('G'), 'ぬき足は ニの ドリア（シ）');
});

test('第4部 F 第2章 第1幕: 中ボスの 短い 曲（もぐもぐ・HP 半分で ふつうの だん）', () => {
  const c = compileTrack(_TRACKS.c13_nibble);
  assert.deepEqual(c.form, ['intro', 'A', 'B']);
  assert.equal(c.phaseForms.length, 0, 'だんの 形は ふつうの しくみ');
  const pl = partOf(c, 'pluck');
  assert.deepEqual([...new Set(timeline(c.segs.A.parts[pl]).filter((e) => e.m !== null).map((e) => e.len))], [1], 'もぐもぐ（16分）');
  assert.equal(MUNCH.split(' ').length, 10);
  const plain = (hp) => battlePhase({ boss: true, enemies: [{ side: 'enemy', alive: true, boss: true, species: 'x', hp, maxHp: 1000 }] });
  assert.deepEqual([plain(900), plain(400)], [0, 1]);
  assert.ok(run('c13_nibble', { pinch: true }, 4).log.some((x) => x.inst === 'chip_arp'), 'ピンチ');
});

test('第4部 F 第2章 第1幕: ボスは HP が へると ぐすん → さみしさの 形に かわる（いじわるだけど さみしい）', () => {
  const tr = _TRACKS.c13_grincho;
  const c = compileTrack(tr);
  assert.equal(c.parts[0].inst, 'saw_lead');
  // だん 0 ＝ ふつうの 形 ・ だん 1・2（3 も）＝ ぐすん → さみしさの 形
  assert.equal(formOfPhase(c, 0), c);
  assert.deepEqual(formOfPhase(c, 1).form, GRINCHO_SAD_FORM);
  assert.deepEqual(formOfPhase(c, 2).form, GRINCHO_SAD_FORM);
  assert.notEqual(formOfPhase(c, 2), formOfPhase(c, 1), 'もっと へった 時も ぐすん から');
  assert.equal(formOfPhase(c, 3), formOfPhase(c, 2));
  assert.equal(formOfPhase(c, 1).loopFrom, 1, 'ぐすんは 1回だけ');
  assert.equal(GRINCHO_SAD_FORM[1], 'sC', 'さみしさの 形は ひとりぼっちの ふしが 先');
  assert.equal(c.segs.sniff.steps, 16);
  const lead = c.parts.findIndex((p) => p.role === 'lead');
  const sn = notesOf(c.segs.sniff.parts[lead]);
  assert.equal(SNIFF.split(' ').length, 5);
  assert.ok(sn.at(-1) < sn[0], `ぐすん（下りる）${sn}`);
  const tp = tr.phases.map((p) => p.transpose);
  const tm = tr.phases.map((p) => p.tempo);
  assert.equal(tp[1], 0, 'HP 半分では キーは そのまま');
  assert.ok(tp[2] > tp[1]);
  for (let i = 1; i < tm.length; i++) assert.ok(tm[i] > tm[i - 1], `だん ${i}: テンポが 上がる`);
  // さみしさの 形: 同じ ふしの まま ベースが 8分で 走る・オルゴールの こだまが ずっと
  const bass = c.parts.findIndex((p) => p.role === 'bass');
  const mb = partOf(c, 'musicbox');
  const mbn = (nm) => timeline(c.segs[nm].parts[mb]).filter((e) => e.m !== null).length;
  for (const [a, s] of [['A', 'sA'], ['B', 'sB'], ['C', 'sC'], ['A2', 'sA2']]) {
    assert.deepEqual(c.segs[s].parts[lead], c.segs[a].parts[lead], `${s}: ふしは 同じ`);
    const bl = timeline(c.segs[s].parts[bass]).filter((e) => e.m !== null && e.t < 16).map((e) => e.len);
    assert.deepEqual(bl, Array(8).fill(2), `${s}: ベースが 8分で 走る`);
    assert.ok(mbn(s) >= 16, `${s}: こだま ${mbn(s)}`);
  }
  // ふつうの 形では こだまは C（ひとりぼっちの ふし）だけ
  assert.deepEqual(['A', 'B', 'A2'].map(mbn), [0, 0, 0]);
  assert.ok(mbn('C') > 0);
  // C は たいこ 小さく（スネアなし）・ベースは のばす
  const dr = c.parts.findIndex((p) => p.drums);
  assert.ok(!timeline(c.segs.C.parts[dr]).slice(0, -6).some((e) => e.drum === 's'), 'C に スネア なし');
  assert.ok(timeline(c.segs.C.parts[bass]).filter((e) => e.m !== null).every((e) => e.len >= 8), 'C の ベースは のばす');
  // じっさいに 鳴らして: だん 0・1 は 同じ キー・だん 2 は 上がる・だん 1 は ぐすん から
  const brassFirst = (ph) => run('c13_grincho', { phase: ph }, 2).log.filter((x) => x.inst === 'saw_lead')[0].f;
  assert.ok(brassFirst(2) > brassFirst(0), 'だん 2 で キーが 上がる');
  assert.ok(run('c13_grincho', { pinch: true }, 4).log.some((x) => x.inst === 'chip_arp'), 'ピンチ');
  // しるしが ない 時は HP 半分で だん 1（ふつうの しくみ）・魔物に phases（hpBelow）が あれば HP で 3だん
  const plain = (hp, monsters) => battlePhase({ boss: true, monsters, enemies: [{ side: 'enemy', alive: true, boss: true, species: 'x', hp, maxHp: 1000 }] });
  assert.deepEqual([plain(900), plain(400)], [0, 1]);
  const ms = { x: { boss: true, phases: [{ hpBelow: 0.5 }, { hpBelow: 0.25 }] } };
  assert.deepEqual([plain(900, ms), plain(400, ms), plain(100, ms)], [0, 1, 2]);
  // 決まった 戦いの 曲（B班が snap.bgm に 書く）は そのまま・ふつうの 戦いは 第4部の 戦い
  assert.equal(battleBgm({ snapBgm: 'c13_grincho', boss: true, mapId: 'c13a_cave' }), 'c13_grincho');
  assert.equal(battleBgm({ snapBgm: 'c13_nibble', boss: true, mapId: 'c13a_store_b2' }), 'c13_nibble');
  for (const m of ['c13a_town', 'c13a_road', 'c13a_store_b1', 'c13a_cave']) {
    assert.ok(isPart4Map(m), m);
    assert.equal(battleBgm({ snapBgm: 'battle', mapId: m, has: (t) => !!_TRACKS[t] }), 'battle4', m);
  }
});

test('第4部 F 第2章 第1幕: 題の 画面と ごちそうは くり返さない（おわると 止まる）・題の B は 四つの 国・さいごに おそく なる', () => {
  for (const id of ONCE) {
    const c = compileTrack(_TRACKS[id]);
    const sec = formSec(c, c.form);
    const log = run(id, {}, sec * 2 + 2).log;
    const end = Math.max(...log.map((x) => x.t));
    assert.ok(end < sec + 0.01, `${id}: くり返さない ${end.toFixed(2)} / ${sec.toFixed(2)}`);
    assert.equal(formOfPhase(c, 2), c, `${id}: だんで 形が かわらない`);
  }
  const t = compileTrack(_TRACKS.c13_title);
  assert.deepEqual(t.form, ['intro', 'A', 'B', 'end']);
  assert.equal(t.segs.end.bpm, TITLE_BPM.end);
  assert.ok(TITLE_BPM.end < TITLE_BPM.A, 'おそく なる');
  // 四つの 国: 2小節め オルゴールが きらきら・3小節め 笛が 16分で 走る
  assert.equal(TITLE_LANDS.length, 4);
  const mb = partOf(t, 'musicbox');
  const fl = partOf(t, 'flute');
  const inBar = (p, b) => timeline(t.segs.B.parts[p]).filter((e) => e.m !== null && e.t >= b * 16 && e.t < b * 16 + 16);
  assert.equal(inBar(mb, 0).length, 0, '1小節め（実り）は オルゴール なし');
  assert.ok(inBar(mb, 1).length >= 6, '2小節め（明かり）');
  assert.ok(inBar(fl, 2).length >= 12 && inBar(fl, 2).every((e) => e.len === 1), '3小節め（風）');
  const lead = t.parts.findIndex((p) => p.role === 'lead');
  assert.ok(inBar(lead, 0).filter((e) => e.stac).length >= 6, '1小節め（実り）は はねる');
  const dr = t.parts.findIndex((x) => x.drums);
  const cym = timeline(t.segs.end.parts[dr]).filter((x) => x.drum === 'c');
  assert.equal(cym.length, 1);
  assert.equal(cym[0].t, 48, 'さいごの 小節の 頭で シンバル');
  // ごちそう: マリンバが はずむ（8分）・かねは B で ふえる
  const f = compileTrack(_TRACKS.c13_feast);
  assert.equal(BOUNCE.split(' ').length, 8);
  const bell = partOf(f, 'bell');
  const bn = (nm) => timeline(f.segs[nm].parts[bell]).filter((e) => e.m !== null).length;
  assert.ok(bn('B') >= bn('A') * 3, `かねが ふえる ${bn('A')} → ${bn('B')}`);
});

test('第4部 F 第2章 第1幕: 前の音 用の ch・今まで の 曲は 変わって いない・町と 倉と 題と ごちそうは だんで 形が かわらない', () => {
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.ch.length, tr.parts.length, id);
    for (const ch of tr.ch) for (const t of ch.n.split(/\s+/)) assert.match(t, ch.drums ? /^[kshr]:\d+$/ : /^(r|[A-G][#b]?\d):\d+$/, `${id}: ${t}`);
    const total = (ch) => ch.n.split(/\s+/).reduce((a, t) => a + Number(t.split(':')[1]), 0);
    assert.equal(new Set(tr.ch.map(total)).size, 1, `${id}: 前の音の チャンネルの 長さ`);
    assert.equal(legacyChannels(tr).ch, tr.ch, id);
  }
  for (const T of [C12A_TRACKS, C12B_TRACKS, C12C_TRACKS, C12D_TRACKS]) {
    for (const id of Object.keys(T)) {
      assert.ok(!(id in C13A_TRACKS), id);
      assert.equal(_TRACKS[id].parts, T[id].parts, id);
    }
  }
  for (const id of ['title', 'town', 'field', 'battle', 'boss', 'battle4', 'forest', 'c12_dryriver']) {
    assert.ok(!(id in C13A_TRACKS), id);
    assert.ok(_TRACKS[id], id);
  }
  for (const id of ['c13_harvest', 'c13_store']) assert.equal(formOfPhase(compileTrack(_TRACKS[id]), 2), compileTrack(_TRACKS[id]), id);
});
