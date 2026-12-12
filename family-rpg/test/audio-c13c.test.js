// 第4部 F班: 第4部 第2章 第3幕「風の国」の 曲（audio-c13c.js）
//   6曲が ある・id が 約束どおり・区切りの 長さ・ひとまわりの 秒・音の 高さ・強拍の ぶつかり・大きさの そろえ・名前（ネタバレなし）・
//   風の ふし（都・風が もどる 場面）・やんだ 風の ふし（高原）・ぬすまれた 風の ふし（塔・魔女）・海の 向こうの ふし（風が もどる 場面の B）・
//   都の くるくる・塔は 上の 階ほど 楽器が ふえる・魔女は たつまきの 前ぶれ（whirl）の 間 うずまきの 形・中ボスは 短い 曲・
//   風が もどる 場面は くり返さない・今の 曲が かわって いない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import {
  C13C_TRACKS, C13C_IDS, C13C_LINES, C13C_CHORDS, SEA_MOTIF, WIND_MOTIF, STILL_MOTIF, WIND_MINOR, TOWER_LAYERS, TREAD, SPIN, GUST,
  FLUTTER, WHIRL_FORM, WITCH_WHIRL_PHASE, SWIRL, TURN_SLOW, TURN,
} from '../public/js/client/audio-c13c.js';
import { C13A_TRACKS } from '../public/js/client/audio-c13a.js';
import { C13C_TRACK_IDS } from '../public/js/shared/maps/c13c-flags.js';
import { C13B_TRACKS } from '../public/js/client/audio-c13b.js';
import { C12A_TRACKS } from '../public/js/client/audio-c12a.js';
import { C12D_TRACKS } from '../public/js/client/audio-c12d.js';
import { compileTrack, legacyChannels, midiOf, MusicEngine, parseNotes, formOfPhase, phaseOf, MAX_PHASE } from '../public/js/client/music-engine.js';
import { INSTRUMENTS } from '../public/js/client/music-inst.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import {
  battleBgm, battlePhase, isPart4Track, isPart3Track, isPart4Map, buildFloorIndex, depthIntensity,
  SceneAudio, SWARM_KEYS, SWARM_PHASE, WHIRL_KEYS, whirlOn, swarmOn, FORM_KEYS,
} from '../public/js/client/audio-scene.js';

const IDS = ['c13_highland', 'c13_windel', 'c13_tower', 'c13_monkeys', 'c13_witch', 'c13_wind_back'];
const ONCE = ['c13_wind_back'];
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

// ───── 小さな にせの AudioContext（audio-c13b.test.js と 同じ）─────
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

test('第4部 F 第2章 第3幕: 6曲（約束の id）が 区切りで 書いて あり、ゲームの 曲に 入って いる・名前（ネタバレなし）・大きさの そろえ・漢字の 調べ', () => {
  assert.deepEqual(C13C_IDS, IDS);
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.parts, C13C_TRACKS[id].parts, `${id}: 入って いる`);
    for (const T of [C12A_TRACKS, C12D_TRACKS, C13A_TRACKS, C13B_TRACKS]) assert.ok(!(id in T), `${id}: 前の 幕の 曲と 重ならない`);
    assert.ok(tr.sections && tr.form, id);
    assert.ok(TRACK_IDS.includes(id), id);
    assert.ok(isPart4Track(id) && !isPart3Track(id), `${id}: 第4部の 曲`);
    const name = TRACK_NAMES[id];
    assert.ok(name, `${id}: 名前`);
    assert.deepEqual(checkText(name).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s/.test(name), `${id}: スペース なし`);
    assert.ok(Number.isFinite(TRACK_TRIM[id]) && Math.abs(TRACK_TRIM[id]) <= 3, `${id}: 大きさの そろえ ${TRACK_TRIM[id]}`);
    // ボス・中ボス・王・都・村の 名前・もとの お話・この あとの 話（たつまき・金の くつ・約束の しるし）は 出さない
    assert.ok(!/ウエスティア|魔女|まじょ|ゼフィル|ウィンデル|粉ひき|猿|さる|オズ|たつまき|竜巻|金の|くつ|約束|しるし|ほうき|もどる|もどった/.test(name), `${id}: ネタバレ ${name}`);
    assert.ok(tr.night && !Object.keys(tr.night).length, `${id}: 夜の 楽器の かえは しない`);
  }
  for (const id of LOOP) assert.ok(!_TRACKS[id].once && _TRACKS[id].loopFrom >= 1, `${id}: くり返す`);
  for (const id of ONCE) assert.ok(_TRACKS[id].once && _TRACKS[id].loopFrom === undefined, `${id}: くり返さない`);
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length, '名前が 重ならない');
  assert.ok(gameFiles().some((f) => f.endsWith('public/js/client/audio-c13c.js')), '漢字の 調べに 入って いる');
});

test('第4部 F 第2章 第3幕: 区切りの 長さ・ひと周りの 秒・区切りごとに ちがう', () => {
  const range = { c13_highland: [60, 80], c13_windel: [55, 75], c13_tower: [45, 60], c13_monkeys: [20, 32], c13_witch: [36, 56], c13_wind_back: [45, 64] };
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
  // うずまきの 形も ひと回り 15秒 いじょう
  const w = compileTrack(_TRACKS.c13_witch);
  const wf = formSec(w, WHIRL_FORM);
  assert.ok(wf >= 15 && wf <= 30, `うずまきの 形 ${wf.toFixed(1)} 秒`);
});

test('第4部 F 第2章 第3幕: テンポ・パートは 5つまで・楽器・音の 高さの はんい・とびすぎない', () => {
  const range = { c13_highland: [84, 100], c13_windel: [116, 132], c13_tower: [124, 140], c13_monkeys: [140, 164], c13_witch: [150, 172], c13_wind_back: [76, 92] };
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
test('第4部 F 第2章 第3幕: 強拍で ぶつからない・にごらない（0こ）', () => {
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
    assert.ok(n >= (id === 'c13_monkeys' ? 20 : 30), `${id}: 強拍が すくない ${n}`);
    assert.deepEqual(bad, [], id);
  }
});

test('第4部 F 第2章 第3幕: 風の ふし（都・風が もどる）・やんだ 風（高原）・ぬすまれた 風（塔・魔女）・海の 向こうの ふし', () => {
  assert.deepEqual(WIND_MOTIF, [0, 2, 4, 7, 4]);
  assert.deepEqual(STILL_MOTIF, WIND_MOTIF.slice(0, 3), 'やんだ 風は 風の ふしの とちゅうまで');
  assert.deepEqual(WIND_MINOR, [0, 2, 3, 7, 3], 'ぬすまれた 風は 3度が 半音 下がる');
  assert.deepEqual(SEA_MOTIF, [0, 7, 9]);
  const L = C13C_LINES;
  // 高原: ふしが レ・ミ・ファ# で 止まって のびる（1・5小節め）
  for (const b of [0, 4]) {
    const evs = parseNotes(L.highlandA[b]).filter((e) => e.f);
    assert.deepEqual(head(L.highlandA[b], 3), STILL_MOTIF, `高原 A ${b + 1}小節め`);
    assert.ok(evs[2].len >= 8, `高原 A ${b + 1}小節め: 3つめが のびる`);
  }
  assert.deepEqual(head(L.highlandA2[0], 3), STILL_MOTIF, '高原 A2');
  // 都: 風の ふし
  assert.deepEqual(head(L.windelA[0], 5), WIND_MOTIF, '都 A');
  assert.deepEqual(head(L.windelA2[0], 5), WIND_MOTIF, '都 A2');
  // 塔・魔女: ぬすまれた 風の ふし（塔は 5小節めから 長調で 上へ）
  assert.deepEqual(head(L.towerA[0], 5), WIND_MINOR, '塔 A');
  assert.deepEqual(head(L.towerA[4], 5), WIND_MOTIF, '塔 A 5小節め');
  assert.deepEqual(head(L.towerA2[0], 5), WIND_MINOR, '塔 A2');
  assert.deepEqual(head(L.witchA[0], 5), WIND_MINOR, '魔女 A');
  assert.deepEqual(head(L.witchA[4], 5), WIND_MINOR, '魔女 A 5小節め');
  // 風が もどる: はじめは 高原と 同じく 止まりかけて、次の 小節で さいごまで 行く・5小節めは 1小節で 風の ふし
  assert.deepEqual(head(L.backA[0], 3), STILL_MOTIF, '風が もどる A');
  assert.deepEqual(head(L.backA.slice(0, 2), 5), WIND_MOTIF, '風が もどる A（2小節で さいごまで）');
  assert.deepEqual(head(L.backA[4], 5), WIND_MOTIF, '風が もどる A 5小節め');
  assert.deepEqual(head(L.backB[4], 3), SEA_MOTIF, '風が もどる B 5小節め');
  // 主音: 高原 レ・都 ソ・塔 レ・中ボス ド（ソから）・魔女 ミ・風が もどる ソ
  const tonic = { highlandA: 2, windelA: 7, towerA: 2, witchA: 4, backA: 7 };
  for (const [k, pc] of Object.entries(tonic)) assert.equal(pcOf(lineNotes(L[k][0])[0]), pc, k);
  const C = C13C_CHORDS;
  assert.deepEqual([C.highland.A[0], C.windel.A[0], C.tower.A[0], C.monkeys.A[0], C.witch.A[0], C.back.A[0]], ['D', 'G', 'Dm', 'Cm', 'Em', 'G']);
  // さいごの 音: 風が もどる 場面は 高い ソ（ト長調の 和音の 上で）
  const last = lineNotes(L.backB.at(-1)).at(-1);
  assert.equal(pcOf(last), 7);
  assert.ok(last >= 91, '高い ソ');
  assert.equal(C.back.B.at(-1), 'G');
});

test('第4部 F 第2章 第3幕: 高原は とぼとぼ 足どり（4分）・C で 足どりが 止まる・たいこは 小さく（スネア なし）', () => {
  const c = compileTrack(_TRACKS.c13_highland);
  assert.equal(c.parts[0].inst, 'flute');
  const pl = partOf(c, 'pluck');
  const dr = c.parts.findIndex((p) => p.drums);
  assert.equal(TREAD.split(' ').length, 4);
  assert.deepEqual([...new Set(voicedIn(c, 'A', pl).map((e) => e.len))], [4], '足どりは 4分');
  assert.equal(voicedIn(c, 'C', pl).length, 0, 'C は 足どりが 止まる');
  for (const nm of c.form) assert.equal(timeline(c.segs[nm].parts[dr]).filter((e) => e.drum === 's').length, 0, `${nm}: スネア なし`);
});

test('第4部 F 第2章 第3幕: 風車の都は くるくる（16分）・B は ずっと くるくる・外を 見る（C）は くるくるが 止まり 短調・たいこ 小さく', () => {
  const c = compileTrack(_TRACKS.c13_windel);
  const mb = partOf(c, 'marimba');
  const dr = c.parts.findIndex((p) => p.drums);
  assert.ok(SPIN.includes(':1?'));
  for (const nm of ['A', 'A2']) assert.ok(voicedIn(c, nm, mb).filter((e) => e.len === 1).length >= 60, `${nm}: くるくる`);
  assert.ok(voicedIn(c, 'B', mb).length >= voicedIn(c, 'A', mb).length * 1.8, 'B は ずっと くるくる');
  assert.equal(voicedIn(c, 'C', mb).length, 0, '外を 見る 時は くるくる なし');
  assert.equal(C13C_CHORDS.windel.C[0], 'Em');
  const hits = (nm) => timeline(c.segs[nm].parts[dr]).filter((e) => e.drum && e.drum !== 'r').length;
  assert.ok(hits('C') * 2 < hits('A'), `たいこ 小さく ${hits('C')} / ${hits('A')}`);
});

test('第4部 F 第2章 第3幕: たつまきの 塔は 上の 階ほど 楽器が ふえる（3階・4階・塔の 上 つき）・ふしは 同じ', () => {
  const tr = _TRACKS.c13_tower;
  const c = compileTrack(tr);
  assert.equal(c.parts[c.parts.findIndex((p) => p.role === 'lead')].inst, 'brass');
  const voiced = (p) => (p.drums ? 'drums' : p.inst);
  const onAt = (v) => new Set(c.parts.filter((p) => (p.minI ?? 0) <= v + 1e-9).map(voiced));
  for (const n of [3, 4, 5]) {
    // 5 … 4階 ＋ 塔の 上（top）
    const maps = Array.from({ length: n }, (_, i) => ({ id: n === 5 && i === 4 ? 'c13c_tower_top' : `c13c_tower_${i + 1}`, kind: 'dungeon', bgm: 'c13_tower' }));
    const idx = buildFloorIndex(maps);
    const lv = maps.map((m) => { const fl = idx.get(m.id); return depthIntensity(fl.floor, fl.floors); });
    assert.equal(lv[0], 0.4, `${n}: 1階（入り口）`);
    assert.equal(lv.at(-1), 1, `${n}: いちばん 上`);
    const sets = lv.map(onAt);
    assert.deepEqual([...sets[0]].sort(), ['bass', 'brass', 'marimba'], `${n}: 1階`);
    assert.equal(sets.at(-1).size, c.parts.length, `${n}: いちばん 上は ぜんぶ`);
    for (let i = 1; i < n; i++) {
      for (const x of sets[i - 1]) assert.ok(sets[i].has(x), `${n}: ${i + 1}階で ${x} が へった`);
      if (n <= 4) assert.ok(sets[i].size > sets[i - 1].size, `${n}: ${i + 1}階で ふえる`);
    }
  }
  let prevSet = new Set();
  for (const layer of TOWER_LAYERS) {
    const on = onAt(layer.intensity);
    assert.deepEqual([...on].filter((x) => !prevSet.has(x)).sort(), [...layer.add].sort(), `${layer.floor}階`);
    prevSet = on;
  }
  // 吹きぬける 風は 16分で 上る
  assert.ok(GUST.startsWith('0:1? 1:1? 2:1? 3:1?'));
  assert.deepEqual([...new Set(voicedIn(c, 'A', partOf(c, 'marimba')).map((e) => e.len))], [1]);
  // じっさいに 鳴らして: 1階は たいこ・弦・笛 なし。ふしは 同じ
  const sec = formSec(c, c.form);
  const lo = run('c13_tower', { intensity: 0.4 }, sec - 0.5).log;
  const hi = run('c13_tower', { intensity: 1 }, sec - 0.5).log;
  assert.ok(!lo.some((x) => x.kind === 'd'), '1階: たいこ なし');
  assert.ok(!lo.some((x) => x.inst === 'strings' || x.inst === 'flute'), '1階: 弦・笛 なし');
  assert.ok(hi.some((x) => x.kind === 'd') && hi.some((x) => x.inst === 'strings') && hi.some((x) => x.inst === 'flute'), 'いちばん 上: ぜんぶ');
  const mel = (log) => log.filter((x) => x.inst === 'brass').map((x) => `${x.t.toFixed(3)}:${x.f.toFixed(1)}`);
  assert.deepEqual(mel(lo), mel(hi), 'ふしは 同じ');
  assert.equal(formOfPhase(c, 2), c, '塔は だんで 形が かわらない');
  // ふつうの 戦いは 第4部の 戦い（マップの id が c13 で 始まる）
  for (const m of ['c13c_field', 'c13c_town', 'c13c_village', 'c13c_tower_1', 'c13c_tower_4', 'c13c_tower_top']) {
    assert.ok(isPart4Map(m), m);
    assert.equal(battleBgm({ snapBgm: 'battle', mapId: m, has: (t) => !!_TRACKS[t] }), 'battle4', m);
  }
});

test('第4部 F 第2章 第3幕: 中ボスの 短い 曲（きーきー・ばたばた・HP 半分で ふつうの だん）', () => {
  const c = compileTrack(_TRACKS.c13_monkeys);
  assert.deepEqual(c.form, ['intro', 'A', 'B']);
  assert.equal(c.phaseForms.length, 0, 'だんの 形は ふつうの しくみ');
  assert.equal(c.parts[0].inst, 'chip_lead');
  const fl = partOf(c, 'chip_thin');
  assert.equal(FLUTTER.split(' ').length, 14);
  assert.deepEqual([...new Set(voicedIn(c, 'B', fl).map((e) => e.len))], [1], 'ばたばた（16分）');
  assert.ok(voicedIn(c, 'B', fl).length > voicedIn(c, 'A', fl).length, '飛びまわると ふえる');
  // きーきー（A の ふしは 16分の さえずりと 短い 音が 多い）
  const lead = c.parts.findIndex((p) => p.role === 'lead');
  const v = voicedIn(c, 'A', lead);
  assert.ok(v.filter((e) => e.len === 1).length >= 16, 'さえずり');
  assert.ok(v.filter((e) => e.stac).length >= 20, '短い 音');
  const plain = (hp) => battlePhase({ boss: true, enemies: [{ side: 'enemy', alive: true, boss: true, species: 'x', hp, maxHp: 1000 }] });
  assert.deepEqual([plain(900), plain(400)], [0, 1]);
  assert.ok(run('c13_monkeys', { pinch: true }, 4).log.some((x) => x.inst === 'chip_arp'), 'ピンチ');
  assert.equal(battleBgm({ snapBgm: 'c13_monkeys', boss: true, mapId: 'c13c_tower_2' }), 'c13_monkeys');
});

test('第4部 F 第2章 第3幕: ボスは いじわるな スキップ・たつまきの 前ぶれ（だん 4〜7）は うずまきの 形・HP で テンポと キー', () => {
  const tr = _TRACKS.c13_witch;
  const c = compileTrack(tr);
  assert.ok(c.swing > 0, 'スキップの はね');
  assert.equal(c.parts[0].inst, 'saw_lead');
  // だん 0〜3 ＝ ふつう・4〜7 ＝ うずまきの 形
  assert.equal(WITCH_WHIRL_PHASE, SWARM_PHASE);
  assert.equal(tr.phases.length, 8);
  assert.ok(MAX_PHASE >= 7);
  for (let n = 0; n < 4; n++) assert.equal(formOfPhase(c, n), c, `だん ${n}: ふつう`);
  for (let n = 4; n < 8; n++) {
    assert.deepEqual(formOfPhase(c, n).form, WHIRL_FORM, `だん ${n}: うずまき`);
    assert.equal(formOfPhase(c, n).loopFrom, 0);
    assert.equal(phaseOf(c, n).tempo, phaseOf(c, n - 4).tempo);
    assert.equal(phaseOf(c, n).transpose, phaseOf(c, n - 4).transpose);
  }
  for (let n = 1; n < 4; n++) assert.ok(phaseOf(c, n).tempo > phaseOf(c, n - 1).tempo, `だん ${n}: テンポが 上がる`);
  assert.equal(phaseOf(c, 1).transpose, 0, 'HP 半分では キーは そのまま');
  assert.ok(phaseOf(c, 2).transpose > 0);
  // うずまきの 形: きざみ なし・オルゴールの 16分の うず・ベースが 8分・ふしは 8分で ぐるぐる（上って 下りる）・タム
  const lead = c.parts.findIndex((p) => p.role === 'lead');
  const bass = c.parts.findIndex((p) => p.role === 'bass');
  const pl = partOf(c, 'pluck');
  const mb = partOf(c, 'musicbox');
  const dr = c.parts.findIndex((p) => p.drums);
  assert.equal(SWIRL.split(' ').length, 16);
  for (const nm of WHIRL_FORM) {
    assert.equal(voicedIn(c, nm, pl).length, 0, `${nm}: きざみ なし`);
    assert.ok(voicedIn(c, nm, mb).filter((e) => e.len === 1).length >= 120, `${nm}: うず`);
    assert.deepEqual([...new Set(voicedIn(c, nm, bass).map((e) => e.len))], [2], `${nm}: ベースが 8分`);
    const v = voicedIn(c, nm, lead);
    assert.ok(v.filter((e) => e.len === 2).length / v.length > 0.9, `${nm}: 8分で ぐるぐる`);
    let turns = 0;
    for (let i = 2; i < v.length; i++) if (Math.sign(v[i].m - v[i - 1].m) * Math.sign(v[i - 1].m - v[i - 2].m) < 0) turns++;
    assert.ok(turns >= 16, `${nm}: 上って 下りる ${turns}`);
    assert.ok(timeline(c.segs[nm].parts[dr]).filter((e) => /^t/.test(e.drum || '')).length >= 48, `${nm}: タムが ぐるぐる`);
  }
  // C（空を 飛ぶのが 大すき）は きざみ なし
  assert.equal(voicedIn(c, 'C', pl).length, 0);
  // じっさいに 鳴らして: だん 4 は はじめから うずまき・だん 6 は 半音 上
  const first = (ph) => run('c13_witch', { phase: ph }, 2).log.filter((x) => x.inst === 'saw_lead')[0].f;
  assert.ok(Math.abs(first(4) - midiFreq(83)) < 1, 'うずまきは シ から');
  assert.ok(first(6) > first(4), 'だん 6 は 半音 上');
  assert.ok(run('c13_witch', { pinch: true }, 4).log.some((x) => x.inst === 'chip_arp'), 'ピンチ');
  assert.equal(battleBgm({ snapBgm: 'c13_witch', boss: true, mapId: 'c13c_tower_top' }), 'c13_witch');
});
const midiFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

test('第4部 F 第2章 第3幕: たつまきの 前ぶれの しるし（whirl）で 送る だんが ＋4・おわると HP の だんへ（こうもり・ほかの ボスは かわらない）', () => {
  assert.deepEqual(WHIRL_KEYS, ['whirl']);
  assert.deepEqual(SWARM_KEYS, ['batForm'], 'こうもりの しるしは そのまま');
  assert.ok(!FORM_KEYS.includes('whirl'), 'HP の だんを 上げる しるしでは ない');
  const body = (hp, extra = {}) => ({ side: 'enemy', alive: true, boss: true, species: 'x', hp, maxHp: 1000, ...extra });
  assert.equal(whirlOn([body(900)]), false);
  assert.equal(whirlOn([body(900, { whirl: true })]), true);
  assert.equal(whirlOn([body(900, { whirl: 1 })]), true);
  assert.equal(whirlOn([body(900, { whirl: 0 })]), false);
  assert.equal(whirlOn([body(900, { whirl: false })]), false);
  assert.equal(whirlOn([{ side: 'ally', whirl: true }]), false, '味方は 見ない');
  assert.equal(swarmOn([body(900, { whirl: true })]), false, 'こうもりの しるしとは べつ');
  // 戦いの 間 まいフレーム（SceneAudio.battleTick）: 前ぶれ → だん 4・たつまきの あと → 0・HP 半分 → 1・前ぶれ → 5
  const log = [];
  const au = { music: { id: 'c13_witch' }, setPhase: (x) => log.push(x), setPinch: () => {}, setTimeOfDay: () => {}, setIntensity: () => {}, playAmbience: () => {}, stopAmbience: () => {} };
  const sa = new SceneAudio(au, { tracks: _TRACKS });
  sa.battleStart();
  const ally = { side: 'ally', alive: true, hp: 100, maxHp: 100 };
  const tick = (e) => sa.battleTick({ combatants: [ally, e], boss: true });
  tick(body(900));
  tick(body(900, { whirl: true }));
  tick(body(900));
  tick(body(400));
  tick(body(400, { whirl: true }));
  tick(body(450));
  assert.deepEqual(log, [0, 4, 0, 1, 5, 1], 'HP の だんは 下がらない・前ぶれの 間だけ ＋4');
  // こうもりの しるしも 今までどおり
  const log2 = [];
  const sa2 = new SceneAudio({ ...au, music: { id: 'c13_dracul' }, setPhase: (x) => log2.push(x) }, { tracks: _TRACKS });
  sa2.battleStart();
  sa2.battleTick({ combatants: [ally, body(900, { batForm: true })], boss: true });
  sa2.battleTick({ combatants: [ally, body(400)], boss: true });
  assert.deepEqual(log2, [4, 1]);
  // しるしの ない ボスは 今までと 同じ
  const log3 = [];
  const sa3 = new SceneAudio({ ...au, music: { id: 'c13_monkeys' }, setPhase: (x) => log3.push(x) }, { tracks: _TRACKS });
  sa3.battleStart();
  sa3.battleTick({ combatants: [ally, body(900)], boss: true });
  sa3.battleTick({ combatants: [ally, body(400)], boss: true });
  assert.deepEqual(log3, [0, 1]);
});

test('第4部 F 第2章 第3幕: 風が もどる 場面は くり返さない（おわると 止まる）・風車が 回り出す（8分 → 16分）・やさしい', () => {
  for (const id of ONCE) {
    const c = compileTrack(_TRACKS[id]);
    const sec = formSec(c, c.form);
    const log = run(id, {}, sec * 2 + 2).log;
    const end = Math.max(...log.map((x) => x.t));
    assert.ok(end < sec + 0.01, `${id}: くり返さない ${end.toFixed(2)} / ${sec.toFixed(2)}`);
    assert.equal(formOfPhase(c, 2), c, `${id}: だんで 形が かわらない`);
  }
  const c = compileTrack(_TRACKS.c13_wind_back);
  assert.deepEqual(c.form, ['intro', 'A', 'B']);
  assert.equal(c.parts[0].inst, 'flute', '高原と 同じ 笛');
  const mr = partOf(c, 'marimba');
  assert.equal(TURN_SLOW.split(' ').length, 8);
  assert.equal(TURN.split(' ').length, 16);
  const a = voicedIn(c, 'A', mr);
  assert.ok(a.filter((e) => e.t < 64).every((e) => e.len === 2), 'はじめは ゆっくり（8分）');
  assert.ok(a.filter((e) => e.t >= 64).every((e) => e.len === 1), '5小節めから 16分');
  assert.ok(voicedIn(c, 'B', mr).length > a.length, '風車が くるくる');
  const dr = c.parts.findIndex((p) => p.drums);
  for (const nm of c.form) assert.equal(timeline(c.segs[nm].parts[dr]).filter((e) => e.drum === 's').length, 0, `${nm}: スネア なし`);
});

test('第4部 F 第2章 第3幕: 前の音 用の ch・今まで の 曲は 変わって いない', () => {
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.ch.length, tr.parts.length, id);
    for (const ch of tr.ch) for (const t of ch.n.split(/\s+/)) assert.match(t, ch.drums ? /^[kshr]:\d+$/ : /^(r|[A-G][#b]?\d):\d+$/, `${id}: ${t}`);
    const total = (ch) => ch.n.split(/\s+/).reduce((a, t) => a + Number(t.split(':')[1]), 0);
    assert.equal(new Set(tr.ch.map(total)).size, 1, `${id}: 前の音の チャンネルの 長さ`);
    assert.equal(legacyChannels(tr).ch, tr.ch, id);
  }
  for (const T of [C12A_TRACKS, C12D_TRACKS, C13A_TRACKS, C13B_TRACKS]) {
    for (const id of Object.keys(T)) {
      assert.ok(!(id in C13C_TRACKS), id);
      assert.equal(_TRACKS[id].parts, T[id].parts, id);
    }
  }
  // 題の 画面・粉ひき村・山の 上の ほこらは 今 ある 曲
  for (const id of ['title', 'town', 'field', 'battle', 'boss', 'battle4', 'village', 'shrine', 'c13_title']) {
    assert.ok(!(id in C13C_TRACKS), id);
    assert.ok(_TRACKS[id], id);
  }
  // A班の マップ・台本が 使う 曲の id（maps/c13c-flags.js の C13C_TRACKS）は どれも ある
  for (const id of C13C_TRACK_IDS) assert.ok(_TRACKS[id], `A班の 曲 ${id}`);
  for (const id of ['c13_highland', 'c13_windel']) assert.equal(formOfPhase(compileTrack(_TRACKS[id]), 2), compileTrack(_TRACKS[id]), id);
});
