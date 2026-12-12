// 第4部 F班: 第4部 第2章 第4幕「四つの王の約束」の 曲（audio-c13d.js）
//   5曲が ある・id が 約束どおり・区切りの 長さ・ひとまわりの 秒・音の 高さ・強拍の ぶつかり・大きさの そろえ・名前（ネタバレなし）・
//   海の 向こうの ふし（湖・第2章 完）・水の ふし（湖の B）・4つの 国の ふしを 1つずつ（塔の A・話し合いの A・第2章 完の A）・
//   ひとつの 約束の ふし（話し合いの B・第2章 完）・空っぽの ふし（影）・うばった ふし（影の 強い 形）・
//   塔は 上の 階ほど 楽器が 重なる・影は うばった しるし（stolenSeals）の 数で 1だんずつ 強く なる・
//   話し合いと 第2章 完は くり返さない・今の 曲が かわって いない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import {
  C13D_TRACKS, C13D_IDS, C13D_LINES, C13D_CHORDS, SEA_MOTIF, SOURCE_MOTIF, HARVEST_MOTIF, LAMP_MOTIF, WIND_MOTIF,
  DRAGON_MOTIF, LONELY_MOTIF, NIGHT_MOTIF, WIND_MINOR, LAND_MOTIFS, STOLEN_MOTIFS, UNITED_MOTIF, HOLLOW_MOTIF,
  RIPPLE, WATER, HOP, TWINKLE, CROSSROAD_LAYERS, SHADOW_GRAB_FORM, SHADOW_FULL_FORM, SHADOW_STAGE_OF_SEALS, SWARM16,
  END_BPM, END_LANDS,
} from '../public/js/client/audio-c13d.js';
import { C13A_TRACKS } from '../public/js/client/audio-c13a.js';
import { C13B_TRACKS } from '../public/js/client/audio-c13b.js';
import { C13C_TRACKS } from '../public/js/client/audio-c13c.js';
import { C12A_TRACKS } from '../public/js/client/audio-c12a.js';
import { C12D_TRACKS } from '../public/js/client/audio-c12d.js';
import { C13D_TRACK_IDS } from '../public/js/shared/maps/c13d-flags.js';
import { attachC13d } from '../public/js/shared/maps/c13d.js';
import { compileTrack, legacyChannels, midiOf, MusicEngine, parseNotes, formOfPhase, phaseOf, MAX_PHASE } from '../public/js/client/music-engine.js';
import { INSTRUMENTS } from '../public/js/client/music-inst.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import {
  battleBgm, battlePhase, isPart4Track, isPart3Track, isPart4Map, buildFloorIndex, depthIntensity,
  SceneAudio, SWARM_KEYS, WHIRL_KEYS, SEAL_KEYS, SEAL_MAX, sealsOf, sealPhase, swarmOn, whirlOn, FORM_KEYS, FORM_KEYS0,
} from '../public/js/client/audio-scene.js';

const IDS = ['c13_lake', 'c13_crossroad', 'c13_council', 'c13_shadow', 'c13_ch2_end'];
const ONCE = ['c13_council', 'c13_ch2_end'];
const LOOP = IDS.filter((id) => !ONCE.includes(id));
const secOf = (c, nm) => (c.segs[nm].steps * 60) / (c.segs[nm].bpm || c.bpm) / 4;
const formSec = (c, form, from = 0) => form.slice(from).reduce((a, n) => a + secOf(c, n), 0);
const notesOf = (evs) => evs.filter((e) => e.f).map((e) => Math.round(midiOf(e.f)));
const lineNotes = (list) => notesOf(parseNotes([list].flat().join(' ')));
const pcOf = (m) => ((m % 12) + 12) % 12;
const timeline = (p) => {
  let t = 0;
  return p.map((e) => { const o = { t, len: e.len, m: e.f ? Math.round(midiOf(e.f)) : null, acc: e.acc, drum: e.drum, stac: e.stac }; t += e.len; return o; });
};
const partOf = (c, inst) => c.parts.findIndex((p) => p.inst === inst);
const shape = (ns) => ns.map((m) => m - ns[0]);
const head = (x, n) => shape(lineNotes(x).slice(0, n));
const voicedIn = (c, nm, i) => timeline(c.segs[nm].parts[i]).filter((e) => e.m !== null);
const midiFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

// ───── 小さな にせの AudioContext（audio-c13c.test.js と 同じ）─────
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

test('第4部 F 第2章 第4幕: 5曲（約束の id）が 区切りで 書いて あり、ゲームの 曲に 入って いる・名前（ネタバレなし）・大きさの そろえ・漢字の 調べ', () => {
  assert.deepEqual(C13D_IDS, IDS);
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.parts, C13D_TRACKS[id].parts, `${id}: 入って いる`);
    for (const T of [C12A_TRACKS, C12D_TRACKS, C13A_TRACKS, C13B_TRACKS, C13C_TRACKS]) assert.ok(!(id in T), `${id}: 前の 幕の 曲と 重ならない`);
    assert.ok(tr.sections && tr.form, id);
    assert.ok(TRACK_IDS.includes(id), id);
    assert.ok(isPart4Track(id) && !isPart3Track(id), `${id}: 第4部の 曲`);
    const name = TRACK_NAMES[id];
    assert.ok(name, `${id}: 名前`);
    assert.deepEqual(checkText(name).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s/.test(name), `${id}: スペース なし`);
    assert.ok(Number.isFinite(TRACK_TRIM[id]) && Math.abs(TRACK_TRIM[id]) <= 3, `${id}: 大きさの そろえ ${TRACK_TRIM[id]}`);
    // ボス・王・湖・塔・谷の 名前・この あとの 話（影・しるし・うばう・谷・50年）は 出さない
    assert.ok(!/影|かげ|ほしがり|しるし|紋章|うば|谷|からっぽ|空っぽ|ミズハ|ハーベスタ|ルミエラ|ゼフィル|腕輪|四つ角|ポケット|50|五十/.test(name), `${id}: ネタバレ ${name}`);
    assert.ok(tr.night && !Object.keys(tr.night).length, `${id}: 夜の 楽器の かえは しない`);
  }
  for (const id of LOOP) assert.ok(!_TRACKS[id].once && _TRACKS[id].loopFrom >= 1, `${id}: くり返す`);
  for (const id of ONCE) assert.ok(_TRACKS[id].once && _TRACKS[id].loopFrom === undefined, `${id}: くり返さない`);
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length, '名前が 重ならない');
  assert.ok(gameFiles().some((f) => f.endsWith('public/js/client/audio-c13d.js')), '漢字の 調べに 入って いる');
});

test('第4部 F 第2章 第4幕: 区切りの 長さ・ひと周りの 秒・区切りごとに ちがう', () => {
  const range = { c13_lake: [70, 95], c13_crossroad: [55, 70], c13_council: [45, 66], c13_shadow: [36, 56], c13_ch2_end: [18, 32] };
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
  // 影の 強い 形も ひと回り 15秒 いじょう
  const w = compileTrack(_TRACKS.c13_shadow);
  for (const f of [SHADOW_GRAB_FORM, SHADOW_FULL_FORM]) {
    const s = formSec(w, f, 1);
    assert.ok(s >= 15 && s <= 30, `${f.join(',')}: ${s.toFixed(1)} 秒`);
    assert.equal(w.segs[f[0]].steps, 16, 'つかむ 所は 1小節');
  }
});

test('第4部 F 第2章 第4幕: テンポ・パートは 5つまで・楽器・音の 高さの はんい・とびすぎない', () => {
  const range = { c13_lake: [72, 88], c13_crossroad: [100, 116], c13_council: [64, 80], c13_shadow: [136, 156], c13_ch2_end: [88, 104] };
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

// 強拍（小節の 頭と まん中）: メロディと ベースが 短2度・増4度・長7度で ぶつからない。
//   強拍で 鳴る パートどうしが 短2度（と 1オクターブ上）で にごらない
test('第4部 F 第2章 第4幕: 強拍で ぶつからない・にごらない（0こ）', () => {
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
    assert.ok(n >= (id === 'c13_ch2_end' ? 14 : 30), `${id}: 強拍が すくない ${n}`);
    assert.deepEqual(bad, [], id);
  }
});

test('第4部 F 第2章 第4幕: 4つの 国の ふし（水・実り・ともしび・風）を 1つずつ・ひとつの 約束の ふし・海の 向こうの ふし', () => {
  assert.deepEqual(LAND_MOTIFS, { water: SOURCE_MOTIF, harvest: HARVEST_MOTIF, lamp: LAMP_MOTIF, wind: WIND_MOTIF });
  assert.deepEqual([SOURCE_MOTIF, HARVEST_MOTIF, LAMP_MOTIF, WIND_MOTIF, SEA_MOTIF], [[0, 2, 4, 7], [0, 4, 7, 9, 7], [0, 7, 4, 12], [0, 2, 4, 7, 4], [0, 7, 9]]);
  // ひとつの 約束の ふし ＝ 水（と 風）の はじめ ＋ 実りの おわり ＋ ともしびの おわり
  assert.deepEqual(UNITED_MOTIF.slice(0, 4), SOURCE_MOTIF);
  assert.deepEqual(UNITED_MOTIF.slice(0, 4), WIND_MOTIF.slice(0, 4));
  assert.deepEqual(UNITED_MOTIF.slice(3, 6), HARVEST_MOTIF.slice(2));
  assert.equal(UNITED_MOTIF.at(-1), LAMP_MOTIF.at(-1));
  const L = C13D_LINES;
  // 湖: A は 海の 向こうの ふし・B の 2小節めは 水の ふし
  assert.deepEqual(head(L.lakeA[0], 3), SEA_MOTIF, '湖 A');
  assert.deepEqual(head(L.lakeA[4], 3), SEA_MOTIF, '湖 A 5小節め');
  assert.deepEqual(head(L.lakeA2[0], 3), SEA_MOTIF, '湖 A2');
  assert.deepEqual(head(L.lakeB[1], 4), SOURCE_MOTIF, '湖 B 2小節め');
  // 塔: A は 1・3・5・7小節めで 4つの ふしを 1つずつ
  const order = [['water', 0], ['harvest', 2], ['lamp', 4], ['wind', 6]];
  for (const [k, b] of order) {
    assert.deepEqual(head(L.crossA[b], LAND_MOTIFS[k].length), LAND_MOTIFS[k], `塔 A ${b + 1}小節め ${k}`);
    assert.deepEqual(head(L.crossA2[b], LAND_MOTIFS[k].length), LAND_MOTIFS[k], `塔 A2 ${b + 1}小節め ${k}`);
  }
  // 話し合い: A の 2・4・8小節めに 笛が こたえる（水・実り・風）、6小節めは オルゴールの ともしび。B は ひとつの 約束の ふし
  for (const [k, b] of [['water', 1], ['harvest', 3], ['wind', 7]]) assert.deepEqual(head(L.councilAnswer[b], LAND_MOTIFS[k].length), LAND_MOTIFS[k], `話し合い A ${b + 1}小節め ${k}`);
  assert.deepEqual(head(L.councilLamp[5], 4), LAMP_MOTIF, '話し合い A 6小節め ともしび');
  assert.deepEqual(head(L.councilB.slice(0, 2), UNITED_MOTIF.length), UNITED_MOTIF, '話し合い B');
  // 第2章 完: A は 1小節ずつ 4つの ふし・end は ひとつの 約束の ふし → 3小節めで 海の 向こうの ふし
  assert.deepEqual(END_LANDS, ['water', 'harvest', 'wind', 'lamp']);
  END_LANDS.forEach((k, b) => assert.deepEqual(head(L.endA[b], LAND_MOTIFS[k].length), LAND_MOTIFS[k], `第2章 完 A ${b + 1}小節め ${k}`));
  assert.deepEqual(head(L.endEnd.slice(0, 2), UNITED_MOTIF.length), UNITED_MOTIF, '第2章 完 end');
  assert.deepEqual(head(L.endEnd[2], 3), SEA_MOTIF, '第2章 完 end 3小節め');
  // 主音: 湖 ファ・塔 ド・話し合い レ（ラから）・影 シ・第2章 完 レ
  const tonic = { lakeA: 5, crossA: 0, councilB: 2, shadowA: 11, endA: 2 };
  for (const [k, pc] of Object.entries(tonic)) assert.equal(pcOf(lineNotes(L[k][0])[0]), pc, k);
  const C = C13D_CHORDS;
  assert.deepEqual([C.lake.A[0], C.crossroad.A[0], C.council.A[0], C.shadow.A[0], C.end.A[0]], ['F', 'C', 'D', 'Bm', 'D']);
  // さいごの 音: 話し合い・第2章 完は レ（ニ長調の 和音の 上で）
  for (const [k, ch] of [['councilB', C.council.B], ['endEnd', C.end.end]]) {
    assert.equal(pcOf(lineNotes(L[k].at(-1)).at(-1)), 2, k);
    assert.equal(ch.at(-1), 'D', k);
  }
});

test('第4部 F 第2章 第4幕: まんなかの湖は しずか（さざなみ 8分・スネア なし）・C で さざなみが 止まる', () => {
  const c = compileTrack(_TRACKS.c13_lake);
  assert.equal(c.parts[0].inst, 'soft_lead');
  const pl = partOf(c, 'pluck');
  const dr = c.parts.findIndex((p) => p.drums);
  assert.equal(RIPPLE.split(' ').length, 8);
  assert.deepEqual([...new Set(voicedIn(c, 'A', pl).map((e) => e.len))], [2], 'さざなみは 8分');
  assert.equal(voicedIn(c, 'C', pl).length, 0, 'C は さざなみが 止まる');
  for (const nm of c.form) assert.equal(timeline(c.segs[nm].parts[dr]).filter((e) => e.drum === 's').length, 0, `${nm}: スネア なし`);
  assert.ok(c.bpm <= 84, 'ゆっくり');
});

test('第4部 F 第2章 第4幕: 四つ角の塔は 上の 階ほど 楽器が 重なる（3階・4階）・ふしは 同じ', () => {
  const tr = _TRACKS.c13_crossroad;
  const c = compileTrack(tr);
  assert.equal(c.parts[c.parts.findIndex((p) => p.role === 'lead')].inst, 'flute');
  const voiced = (p) => (p.drums ? 'drums' : p.inst);
  const onAt = (v) => new Set(c.parts.filter((p) => (p.minI ?? 0) <= v + 1e-9).map(voiced));
  for (const n of [3, 4]) {
    const maps = Array.from({ length: n }, (_, i) => ({ id: `c13d_tower_${i + 1}`, kind: 'dungeon', bgm: 'c13_crossroad' }));
    const idx = buildFloorIndex(maps);
    const lv = maps.map((m) => { const fl = idx.get(m.id); return depthIntensity(fl.floor, fl.floors); });
    assert.equal(lv[0], 0.4, `${n}: 1階（入り口）`);
    assert.equal(lv.at(-1), 1, `${n}: いちばん 上`);
    const sets = lv.map(onAt);
    assert.deepEqual([...sets[0]].sort(), ['bass', 'flute', 'pluck'], `${n}: 1階 ＝ 笛・ベース・水の さざなみ`);
    assert.equal(sets.at(-1).size, c.parts.length, `${n}: いちばん 上は ぜんぶ`);
    for (let i = 1; i < n; i++) {
      for (const x of sets[i - 1]) assert.ok(sets[i].has(x), `${n}: ${i + 1}階で ${x} が へった`);
      assert.ok(sets[i].size > sets[i - 1].size, `${n}: ${i + 1}階で ふえる`);
    }
    if (n === 3) {
      assert.ok(sets[1].has('marimba') && !sets[1].has('musicbox'), '3階の 時: 2階で 実り');
      assert.ok(sets[2].has('musicbox') && sets[2].has('drums'), '3階の 時: 3階で ともしびと たいこ');
    }
  }
  // A班の 本物の 塔（1〜3階 ＋ 塔の 上）: 1階 水 → 2階 実り → 3階 ともしび → 塔の 上 たいこ
  const real = {};
  attachC13d(real);
  const towers = Object.values(real).filter((m) => m.bgm === 'c13_crossroad');
  assert.deepEqual(towers.map((m) => m.id), ['c13d_tower_1', 'c13d_tower_2', 'c13d_tower_3', 'c13d_tower_top']);
  const ridx = buildFloorIndex(Object.values(real));
  const rl = towers.map((m) => { const fl = ridx.get(m.id); return depthIntensity(fl.floor, fl.floors); });
  assert.deepEqual(rl, [0.4, 0.6, 0.8, 1]);
  const adds = rl.map((v, i) => [...onAt(v)].filter((x) => i === 0 || !onAt(rl[i - 1]).has(x)).sort());
  assert.deepEqual(adds, [['bass', 'flute', 'pluck'], ['marimba'], ['musicbox'], ['drums']], '本物の 塔');
  assert.equal(real.c13d_lake.bgm, 'c13_lake', '湖の マップ');
  let prevSet = new Set();
  for (const layer of CROSSROAD_LAYERS) {
    const on = onAt(layer.intensity);
    assert.deepEqual([...on].filter((x) => !prevSet.has(x)).sort(), [...layer.add].sort(), `${layer.floor}階`);
    prevSet = on;
  }
  // 水 ＝ 8分で わいて 上る・実り ＝ はずむ（16分 まじり）・ともしび ＝ 下 → 5度 → 3度 → 上
  assert.ok(WATER.startsWith('0:2? 1:2? 2:2? 3:2?'));
  assert.ok(HOP.includes(':1?'));
  assert.deepEqual(TWINKLE.split(' ').filter((t) => !t.startsWith('r')).map((t) => Number(t.split(':')[0])), [0, 2, 1, 3]);
  assert.deepEqual([...new Set(voicedIn(c, 'A', partOf(c, 'pluck')).map((e) => e.len))], [2]);
  // じっさいに 鳴らして: 1階は マリンバ・オルゴール・たいこ なし。ふしは 同じ
  const sec = formSec(c, c.form);
  const lo = run('c13_crossroad', { intensity: 0.4 }, sec - 0.5).log;
  const hi = run('c13_crossroad', { intensity: 1 }, sec - 0.5).log;
  assert.ok(!lo.some((x) => x.kind === 'd'), '1階: たいこ なし');
  assert.ok(!lo.some((x) => x.inst === 'marimba' || x.inst === 'musicbox'), '1階: 実り・ともしび なし');
  assert.ok(lo.some((x) => x.inst === 'pluck'), '1階: 水の さざなみ');
  assert.ok(hi.some((x) => x.kind === 'd') && hi.some((x) => x.inst === 'marimba') && hi.some((x) => x.inst === 'musicbox'), 'いちばん 上: ぜんぶ');
  const mel = (log) => log.filter((x) => x.inst === 'flute').map((x) => `${x.t.toFixed(3)}:${x.f.toFixed(1)}`);
  assert.deepEqual(mel(lo), mel(hi), 'ふしは 同じ');
  assert.equal(formOfPhase(c, 2), c, '塔は だんで 形が かわらない');
  // ふつうの 戦いは 第4部の 戦い（マップの id が c13 で 始まる）
  for (const m of ['c13d_lake', 'c13d_tower_1', 'c13d_tower_3', 'c13d_tower_top', 'c13d_island']) {
    assert.ok(isPart4Map(m), m);
    assert.equal(battleBgm({ snapBgm: 'battle', mapId: m, has: (t) => !!_TRACKS[t] }), 'battle4', m);
  }
});

test('第4部 F 第2章 第4幕: 影は 空っぽの ふし・しるしを うばう たびに 1だんずつ 強く なる（形・テンポ・キー）', () => {
  const tr = _TRACKS.c13_shadow;
  const c = compileTrack(tr);
  assert.equal(c.parts[0].inst, 'organ');
  const L = C13D_LINES;
  // 空っぽの ふし（シ・ファ#・ファ・ミ）＝ 海の 向こうの ふしの 6度が 5度の 下へ すべり 落ちた 形
  assert.deepEqual(HOLLOW_MOTIF.slice(0, 2), SEA_MOTIF.slice(0, 2));
  assert.ok(HOLLOW_MOTIF[2] < SEA_MOTIF[1] && HOLLOW_MOTIF.at(-1) < HOLLOW_MOTIF[2]);
  for (const k of ['shadowA', 'shadowA2']) for (const b of [0, 4]) assert.deepEqual(head(L[k][b], 4), HOLLOW_MOTIF, `${k} ${b + 1}小節め`);
  // うばった ふし（3度が 半音 下がる）: 1〜2こ ＝ 水と 実り・3〜4こ ＝ ともしびと 風
  assert.deepEqual(STOLEN_MOTIFS, { water: DRAGON_MOTIF, harvest: LONELY_MOTIF, lamp: NIGHT_MOTIF, wind: WIND_MINOR });
  for (const k of Object.keys(STOLEN_MOTIFS)) assert.notDeepEqual(STOLEN_MOTIFS[k], LAND_MOTIFS[k], k);
  assert.deepEqual(head(L.shadowXA[0], 4), DRAGON_MOTIF, '1〜2こ: 水');
  assert.deepEqual(head(L.shadowXA[4], 4), DRAGON_MOTIF, '1〜2こ: 水（5小節め）');
  assert.deepEqual(head(L.shadowXA[2], 5), LONELY_MOTIF, '1〜2こ: 実り');
  assert.deepEqual(head(L.shadowYA[0], 4), NIGHT_MOTIF, '3〜4こ: ともしび');
  assert.deepEqual(head(L.shadowYA[4], 4), NIGHT_MOTIF, '3〜4こ: ともしび（5小節め）');
  assert.deepEqual(head(L.shadowYA[2], 5), WIND_MINOR, '3〜4こ: 風');
  // だん: 0 ＝ 空っぽの 形（曲の form）・1〜2 ＝ つかむ → 水と 実り・3〜7 ＝ つかむ → ともしびと 風
  assert.equal(tr.phases.length, MAX_PHASE + 1);
  assert.equal(formOfPhase(c, 0), c);
  for (let n = 1; n <= MAX_PHASE; n++) {
    const f = formOfPhase(c, n);
    assert.deepEqual(f.form, n <= 2 ? SHADOW_GRAB_FORM : SHADOW_FULL_FORM, `だん ${n}`);
    assert.equal(f.loopFrom, 1, `だん ${n}: つかむ 所は 1回だけ`);
    assert.ok(phaseOf(c, n).tempo > phaseOf(c, n - 1).tempo, `だん ${n}: テンポが 上がる`);
    assert.ok(phaseOf(c, n).transpose >= phaseOf(c, n - 1).transpose, `だん ${n}: キーは 下がらない`);
  }
  assert.deepEqual(SHADOW_STAGE_OF_SEALS, [0, 1, 1, 2, 2]);
  for (let s = 0; s <= 4; s++) {
    const f = formOfPhase(c, s);
    assert.equal(f === c ? 0 : f.form.join() === SHADOW_GRAB_FORM.join() ? 1 : 2, SHADOW_STAGE_OF_SEALS[s], `しるし ${s}こ`);
  }
  assert.ok(phaseOf(c, 4).transpose > phaseOf(c, 0).transpose, '4こ: キーが 上がる');
  // 強く なる: きざみ（pluck）は だん 0 では 鳴らず、強い 形で 鳴る・オルゴールは 3〜4こで 16分の うず・たいこが ふえる
  const pl = partOf(c, 'pluck');
  const mb = partOf(c, 'musicbox');
  const dr = c.parts.findIndex((p) => p.drums);
  const bass = c.parts.findIndex((p) => p.role === 'bass');
  for (const nm of c.form) assert.equal(voicedIn(c, nm, pl).length, 0, `${nm}: 空っぽの 形は きざみ なし`);
  for (const nm of ['xA', 'xB', 'yA', 'yB']) assert.ok(voicedIn(c, nm, pl).length >= 8, `${nm}: きざみ`);
  assert.equal(SWARM16.split(' ').length, 16);
  for (const nm of ['yA', 'yB']) assert.ok(voicedIn(c, nm, mb).filter((e) => e.len === 1).length >= 120, `${nm}: うず`);
  const hits = (nm) => timeline(c.segs[nm].parts[dr]).filter((e) => e.drum && e.drum !== 'r').length;
  const notes = (nm, i) => voicedIn(c, nm, i).length;
  assert.ok(hits('A') < hits('xA') && hits('xA') <= hits('yA'), `たいこ ${hits('A')} → ${hits('xA')} → ${hits('yA')}`);
  assert.ok(notes('A', bass) < notes('xA', bass) && notes('xA', bass) <= notes('yA', bass), 'ベースが 走る');
  assert.ok(hits('C') < hits('A'), 'C は いちばん 空っぽ');
  // じっさいに 鳴らして: だん 1 は つかむ（ファ# から 16分で 落ちる）から・だん 4 は 2 より 高い
  const first = (ph) => run('c13_shadow', { phase: ph }, 2).log.filter((x) => x.inst === 'organ')[0].f;
  assert.ok(Math.abs(first(1) - midiFreq(90)) < 1, 'つかむ 所は ファ# から');
  assert.ok(first(4) > first(2) && first(2) > first(1), 'だんで キーが 上がる');
  assert.ok(Math.abs(first(0) - midiFreq(78)) < 1, 'だん 0 は intro（湖の 底から）');
  assert.ok(run('c13_shadow', { pinch: true }, 4).log.some((x) => x.inst === 'chip_arp'), 'ピンチ');
  assert.equal(battleBgm({ snapBgm: 'c13_shadow', boss: true, mapId: 'c13d_tower_3' }), 'c13_shadow');
  assert.equal(battleBgm({ snapBgm: 'c12_pocket', boss: true, mapId: 'c13d_tower_2' }), 'c12_pocket', '中ボスは 今の 曲');
});

test('第4部 F 第2章 第4幕: うばった しるし（stolenSeals）で 送る だんが ＋1ずつ・取りもどすと もどる（こうもり・たつまき・ほかの ボスは かわらない）', () => {
  assert.deepEqual(SEAL_KEYS, ['stolenSeals']);
  assert.equal(SEAL_MAX, 4);
  assert.deepEqual(SWARM_KEYS, ['batForm'], 'こうもりの しるしは そのまま');
  assert.deepEqual(WHIRL_KEYS, ['whirl'], 'たつまきの しるしは そのまま');
  assert.ok(!FORM_KEYS.includes('stolenSeals') && !FORM_KEYS0.includes('stolenSeals'), 'HP の だんを 上げる しるしでは ない（下がる ことが ある）');
  const body = (hp, extra = {}) => ({ side: 'enemy', alive: true, boss: true, species: 'x', hp, maxHp: 1000, ...extra });
  assert.equal(sealsOf([body(900)]), null, 'しるしの ない ボス');
  assert.equal(sealsOf([body(900, { stolenSeals: 0 })]), 0);
  assert.equal(sealsOf([body(900, { stolenSeals: 3 })]), 3);
  assert.equal(sealsOf([body(900, { stolenSeals: '2' })]), 2);
  assert.equal(sealsOf([body(900, { stolenSeals: 9 })]), 4, '4こまで');
  assert.equal(sealsOf([body(900, { stolenSeals: -1 })]), 0);
  assert.equal(sealsOf([body(900, { stolenSeals: 'x' })]), null);
  assert.equal(sealsOf([{ side: 'ally', stolenSeals: 3 }]), null, '味方は 見ない');
  assert.equal(swarmOn([body(900, { stolenSeals: 3 })]) || whirlOn([body(900, { stolenSeals: 3 })]), false, 'こうもり・たつまきとは べつ');
  assert.deepEqual([0, 1, 2, 3, 4].map((s) => sealPhase(0, s)), [0, 1, 2, 3, 4]);
  assert.deepEqual([0, 1, 2, 3, 4].map((s) => sealPhase(1, s)), [1, 2, 3, 4, 5], 'HP 半分で ＋1');
  assert.equal(sealPhase(3, 4), MAX_PHASE, 'だんは 7まで');
  assert.equal(sealPhase(2, null), 2, 'しるしが ない 時は HP の だん');
  // 戦いの 間 まいフレーム（SceneAudio.battleTick）: うばう → 1 → 2・取りもどす → 1・HP 半分 → 2・うばう → 3・4 → 5
  const log = [];
  const au = { music: { id: 'c13_shadow' }, setPhase: (x) => log.push(x), setPinch: () => {}, setTimeOfDay: () => {}, setIntensity: () => {}, playAmbience: () => {}, stopAmbience: () => {} };
  const sa = new SceneAudio(au, { tracks: _TRACKS });
  sa.battleStart();
  const ally = { side: 'ally', alive: true, hp: 100, maxHp: 100 };
  const tick = (e) => sa.battleTick({ combatants: [ally, e], boss: true });
  tick(body(900, { stolenSeals: 0 }));
  tick(body(900, { stolenSeals: 1 }));
  tick(body(800, { stolenSeals: 2 }));
  tick(body(700, { stolenSeals: 1 }));
  tick(body(400, { stolenSeals: 1 }));
  tick(body(450, { stolenSeals: 2 }));
  tick(body(300, { stolenSeals: 4 }));
  assert.deepEqual(log, [0, 1, 2, 1, 2, 3, 5], 'うばう たびに ＋1・取りもどすと −1・HP の だんは 下がらない');
  // こうもり・たつまき・しるしの ない ボスは 今までどおり
  const phases = (id, list) => {
    const out = [];
    const s2 = new SceneAudio({ ...au, music: { id }, setPhase: (x) => out.push(x) }, { tracks: _TRACKS });
    s2.battleStart();
    for (const e of list) s2.battleTick({ combatants: [ally, e], boss: true });
    return out;
  };
  assert.deepEqual(phases('c13_dracul', [body(900, { batForm: true }), body(400)]), [4, 1]);
  assert.deepEqual(phases('c13_witch', [body(900, { whirl: true }), body(900)]), [4, 0]);
  assert.deepEqual(phases('c12_pocket', [body(900), body(400)]), [0, 1]);
  const plain = (hp) => battlePhase({ boss: true, enemies: [body(hp, { stolenSeals: 4 })] });
  assert.deepEqual([plain(900), plain(400)], [0, 1], 'HP の だんは しるしで かわらない');
});

test('第4部 F 第2章 第4幕: 話し合いと 第2章 完は くり返さない（おわると 止まる）・第2章 完は おそく なって しめくくる', () => {
  for (const id of ONCE) {
    const c = compileTrack(_TRACKS[id]);
    const sec = formSec(c, c.form);
    const log = run(id, {}, sec * 2 + 2).log;
    const end = Math.max(...log.map((x) => x.t));
    assert.ok(end < sec + 0.01, `${id}: くり返さない ${end.toFixed(2)} / ${sec.toFixed(2)}`);
    assert.equal(formOfPhase(c, 2), c, `${id}: だんで 形が かわらない`);
    // さいごは 和音と シンバル
    const dr = c.parts.findIndex((p) => p.drums);
    assert.ok(timeline(c.segs[c.form.at(-1)].parts[dr]).some((e) => e.drum === 'c'), `${id}: シンバル`);
  }
  const co = compileTrack(_TRACKS.c13_council);
  assert.deepEqual(co.form, ['intro', 'A', 'B']);
  assert.equal(co.parts[0].inst, 'brass', 'おごそかな ブラス');
  // こたえる ふしは ブラスが のばして いる 小節（2・4・6・8小節め）だけ
  const L = C13D_LINES;
  L.councilA.forEach((b, i) => {
    const long = parseNotes(b).filter((e) => e.f).length === 1;
    assert.equal(long, i % 2 === 1, `話し合い A ${i + 1}小節め`);
    const answered = lineNotes(L.councilAnswer[i]).length + lineNotes(L.councilLamp[i]).length > 0;
    assert.equal(answered, i % 2 === 1, `話し合い A ${i + 1}小節め: こたえる`);
  });
  const en = compileTrack(_TRACKS.c13_ch2_end);
  assert.deepEqual(en.form, ['intro', 'A', 'end']);
  assert.deepEqual(END_BPM, { intro: 96, A: 96, end: 80 });
  assert.equal(en.segs.end.bpm, 80, 'おそく なる');
});

test('第4部 F 第2章 第4幕: 前の音 用の ch・今まで の 曲は 変わって いない', () => {
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.ch.length, tr.parts.length, id);
    for (const ch of tr.ch) for (const t of ch.n.split(/\s+/)) assert.match(t, ch.drums ? /^[kshr]:\d+$/ : /^(r|[A-G][#b]?\d):\d+$/, `${id}: ${t}`);
    const total = (ch) => ch.n.split(/\s+/).reduce((a, t) => a + Number(t.split(':')[1]), 0);
    assert.equal(new Set(tr.ch.map(total)).size, 1, `${id}: 前の音の チャンネルの 長さ`);
    assert.equal(legacyChannels(tr).ch, tr.ch, id);
  }
  for (const T of [C12A_TRACKS, C12D_TRACKS, C13A_TRACKS, C13B_TRACKS, C13C_TRACKS]) {
    for (const id of Object.keys(T)) {
      assert.ok(!(id in C13D_TRACKS), id);
      assert.equal(_TRACKS[id].parts, T[id].parts, id);
    }
  }
  // 題の 画面・中ボス・湖の 岸・島は 今 ある 曲
  for (const id of ['c13_title', 'c12_pocket', 'battle4', 'victory', 'c12_launch', 'c12_port', 'village', 'shrine']) {
    assert.ok(!(id in C13D_TRACKS), id);
    assert.ok(_TRACKS[id], id);
  }
  // A班の マップ・台本が 使う 曲の id（maps/c13d-flags.js の C13D_TRACKS）は どれも ある
  for (const id of C13D_TRACK_IDS) assert.ok(_TRACKS[id], `A班の 曲 ${id}`);
  for (const id of IDS) assert.ok(C13D_TRACK_IDS.includes(id), `A班が 使う ${id}`);
  for (const id of LOOP) assert.equal(formOfPhase(compileTrack(_TRACKS[id]), 2) === compileTrack(_TRACKS[id]), id !== 'c13_shadow', id);
});
