// 第4部 F班: 第4部 第1章 第3幕「水をためる国」の 曲（audio-c12c.js）
//   6曲が ある・id が 約束どおり・区切りの 長さ・ひとまわりの 秒・音の 高さ・強拍の ぶつかり・大きさの そろえ・名前（ネタバレなし）・
//   かれ川の 道と 水が 流れる 場面が 海の 向こうの ふしで 始まる・大ダムが 階で 楽器が ふえる・はかせの ふし・
//   はかせの マシンが 色で 1だんずつ 上がる・水が 流れる 場面は くり返さない・今の 曲が かわって いない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import {
  C12C_TRACKS, C12C_IDS, C12C_LINES, C12C_CHORDS, SEA_MOTIF, DOCTOR_MOTIF, DAM_LAYERS, GEAR, SIREN, WAIDAM_BLUE_FORM, WAIDAM_POWER_FORM,
  TRAVEL, FOUNTAIN, DROPS, STREAM, SPRING, POP,
} from '../public/js/client/audio-c12c.js';
import { C12A_TRACKS } from '../public/js/client/audio-c12a.js';
import { C12B_TRACKS } from '../public/js/client/audio-c12b.js';
import { compileTrack, legacyChannels, midiOf, MusicEngine, parseNotes, formOfPhase } from '../public/js/client/music-engine.js';
import { INSTRUMENTS } from '../public/js/client/music-inst.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import { battleBgm, battlePhase, isPart4Track, isPart3Track, buildFloorIndex, depthIntensity, FORM_KEYS } from '../public/js/client/audio-scene.js';

const IDS = ['c12_dryriver', 'c12_aqua', 'c12_dam', 'c12_waidam', 'c12_flow', 'c12_bubble'];
const LOOP = IDS.filter((id) => id !== 'c12_flow');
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

// ───── 小さな にせの AudioContext（audio-c12b.test.js と 同じ）─────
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

test('第4部 F 第3幕: 6曲（約束の id）が 区切りで 書いて あり、ゲームの 曲に 入って いる・名前（ネタバレなし）・大きさの そろえ・漢字の 調べ', () => {
  assert.deepEqual(C12C_IDS, IDS);
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.parts, C12C_TRACKS[id].parts, `${id}: 入って いる`);
    assert.ok(!(id in C12A_TRACKS) && !(id in C12B_TRACKS), `${id}: 第1幕・第2幕の 曲と 重ならない`);
    assert.ok(tr.sections && tr.form, id);
    assert.ok(TRACK_IDS.includes(id), id);
    assert.ok(isPart4Track(id) && !isPart3Track(id), `${id}: 第4部の 曲`);
    const name = TRACK_NAMES[id];
    assert.ok(name, `${id}: 名前`);
    assert.deepEqual(checkText(name).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s/.test(name), `${id}: スペース なし`);
    assert.ok(Number.isFinite(TRACK_TRIM[id]) && Math.abs(TRACK_TRIM[id]) <= 3, `${id}: 大きさの そろえ ${TRACK_TRIM[id]}`);
    // わる者・ボスの 名前・もとの 作品・この あとの 話（王・手紙）は 出さない
    assert.ok(!/ワイダム|ワイリー|ロックマン|バブルボーイ|バブル|ミズハ|ミオ|アクアリア|王|手紙|はかせ|博士/.test(name), `${id}: ネタバレ ${name}`);
    assert.ok(tr.night && !Object.keys(tr.night).length, `${id}: 夜の 楽器の かえは しない`);
  }
  for (const id of LOOP) assert.ok(!_TRACKS[id].once && _TRACKS[id].loopFrom >= 1, `${id}: くり返す`);
  assert.ok(_TRACKS.c12_flow.once && _TRACKS.c12_flow.loopFrom === undefined, '水が 流れる 場面は くり返さない');
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length, '名前が 重ならない');
  assert.ok(gameFiles().some((f) => f.endsWith('public/js/client/audio-c12c.js')), '漢字の 調べに 入って いる');
});

test('第4部 F 第3幕: 区切りの 長さ・ひと周りの 秒・区切りごとに ちがう', () => {
  const range = {
    c12_dryriver: [55, 80], c12_aqua: [50, 75], c12_dam: [50, 75], c12_waidam: [40, 65], c12_flow: [30, 55], c12_bubble: [20, 35],
  };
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

test('第4部 F 第3幕: テンポ・パートは 5つまで・楽器・音の 高さの はんい・とびすぎない', () => {
  const range = {
    c12_dryriver: [96, 112], c12_aqua: [84, 100], c12_dam: [112, 128], c12_waidam: [156, 176], c12_flow: [72, 88], c12_bubble: [144, 160],
  };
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
test('第4部 F 第3幕: 強拍で ぶつからない・にごらない（0こ）', () => {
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
    assert.ok(n >= (id === 'c12_flow' ? 20 : id === 'c12_bubble' ? 20 : 40), `${id}: 強拍が すくない ${n}`);
    assert.deepEqual(bad, [], id);
  }
});

test('第4部 F 第3幕: かれ川の 道・水が 流れる 場面は 海の 向こうの ふし（主音 → 5度 → 6度）で 始まる・かれ川は ドリアの シ・C は かわいた 風', () => {
  const head = (x) => shape(lineNotes(x).slice(0, 3));
  assert.deepEqual(SEA_MOTIF, [0, 7, 9]);
  assert.deepEqual(head(C12C_LINES.dryA[0]), SEA_MOTIF, 'かれ川');
  assert.deepEqual(head(C12C_LINES.dryA[4]), SEA_MOTIF, 'かれ川 5小節め');
  assert.deepEqual(head(C12C_LINES.dryA2[0]), SEA_MOTIF, 'かれ川 A2');
  assert.deepEqual(head(C12C_LINES.flowA[0]), SEA_MOTIF, '水が 流れる');
  assert.deepEqual(head(C12C_LINES.flowA[4]), SEA_MOTIF, '水が 流れる 5小節め');
  // どちらも レ が 主音。かれ川の 6度は シ（ドリア ＝ 少し さみしい）、ニ短調の 和音の 上
  assert.equal(pcOf(lineNotes(C12C_LINES.dryA[0])[0]), 2);
  assert.equal(pcOf(lineNotes(C12C_LINES.flowA[0])[0]), 2);
  assert.equal(pcOf(lineNotes(C12C_LINES.dryA[0])[2]), 11, 'ドリアの シ');
  assert.equal(C12C_CHORDS.dry.A[0], 'Dm');
  assert.equal(C12C_CHORDS.dry.A[1], 'G', 'ドリアの 4の 和音（長調）');
  assert.equal(C12C_CHORDS.flow.A[0], 'D', '水が もどると 長調');
  assert.equal(C12C_CHORDS.dry.B[0], 'F', 'B は 広い 空（ヘ長調の 明るさ）');
  assert.ok(C12C_CHORDS.dry.C.includes('Bb'), 'C は シb の 短調');
  assert.equal(pcOf(lineNotes(C12C_LINES.dryA2.at(-1))[0]), 2, 'A2 の さいごは レ');
  // かわいた 風（C）: スネアなし・はじく 音の ギターが へる・たいこは シェイカーと 低い タム
  const c = compileTrack(_TRACKS.c12_dryriver);
  assert.equal(c.parts[0].inst, 'flute');
  assert.equal(TRAVEL.split(' ').length, 8);
  const dr = c.parts.findIndex((p) => p.drums);
  assert.ok(!timeline(c.segs.C.parts[dr]).some((e) => e.drum === 's'), '風に スネアなし');
  assert.ok(timeline(c.segs.C.parts[dr]).filter((e) => e.drum === 'sh').length >= 24, 'シェイカー');
  const pl = partOf(c, 'pluck');
  const cnt = (nm) => timeline(c.segs[nm].parts[pl]).filter((e) => e.m !== null).length;
  assert.ok(cnt('C') * 4 <= cnt('A'), `ギターが へる ${cnt('C')} / ${cnt('A')}`);
  assert.ok(c.reverb <= 0.3, 'かわいた ひびき');
});

test('第4部 F 第3幕: 水が 流れる 場面は 水が 4分 → 8分 → 16分と ふえる・さいごは 高い レ・くり返さない（おわると 止まる）', () => {
  const c = compileTrack(_TRACKS.c12_flow);
  const pl = partOf(c, 'pluck');
  const lens = (nm) => new Set(timeline(c.segs[nm].parts[pl]).filter((e) => e.m !== null && e.t < 48).map((e) => e.len));
  assert.deepEqual([...lens('intro')], [4], 'ぽつり（4分）');
  assert.deepEqual([...lens('A')], [2], '流れる（8分）');
  assert.deepEqual([...lens('B')], [1], 'あふれる（16分）');
  assert.equal(DROPS.split(' ').length, 4);
  assert.equal(STREAM.split(' ').length, 8);
  assert.equal(SPRING.split(' ').length, 16);
  assert.equal(C12C_CHORDS.flow.B.at(-1), 'D');
  const last = lineNotes(C12C_LINES.flowB.at(-1)).at(-1);
  assert.equal(pcOf(last), 2, 'さいごは レ');
  assert.ok(last >= 86, '高い レ');
  // ベルの きらきらは B（井戸が あふれる）で ふえる
  const bell = partOf(c, 'bell');
  const bn = (nm) => timeline(c.segs[nm].parts[bell]).filter((e) => e.m !== null).length / (c.segs[nm].steps / 16);
  assert.ok(bn('B') >= bn('A') * 4, `ベルが ふえる ${bn('A')} → ${bn('B')}`);
  const sec = formSec(c, c.form);
  const log = run('c12_flow', {}, sec * 2 + 2).log;
  const end = Math.max(...log.map((x) => x.t));
  assert.ok(end < sec + 0.01, `くり返さない ${end.toFixed(2)} / ${sec.toFixed(2)}`);
});

test('第4部 F 第3幕: 水の 都は ふん水（16分で 上って 下りる）・B は きちんと した 付点の 行進と ブラスの 合いの手', () => {
  const c = compileTrack(_TRACKS.c12_aqua);
  assert.equal(C12C_CHORDS.aqua.A[0], 'Bb');
  assert.equal(C12C_CHORDS.aqua.A2.at(-1), 'Bb');
  assert.equal(FOUNTAIN.split(' ').filter((t) => t.endsWith(':1?')).length, 8);
  const mb = partOf(c, 'musicbox');
  const f = timeline(c.segs.A.parts[mb]).filter((e) => e.m !== null && e.t < 16).map((e) => e.m);
  assert.equal(f.length, 8);
  for (let i = 1; i < 6; i++) assert.ok(f[i] > f[i - 1], `ふん水が 上る ${f}`);
  for (let i = 6; i < 8; i++) assert.ok(f[i] < f[i - 1], `ふん水が 下りる ${f}`);
  // B: 1・3・5小節めは 付点（3・1）で 始まる
  for (const b of [0, 2, 4]) assert.deepEqual(parseNotes(C12C_LINES.aquaB[b]).slice(0, 2).map((e) => e.len), [3, 1], `B ${b + 1}小節め`);
  // ブラスは B と A2 だけ（A は 休み）・B の ベースは 短く 切る
  const br = partOf(c, 'brass');
  assert.ok(!timeline(c.segs.A.parts[br]).some((e) => e.m !== null), 'A は ブラス なし');
  assert.ok(timeline(c.segs.B.parts[br]).filter((e) => e.m !== null).length >= 16, 'B は ブラスの 合いの手');
  const bass = c.parts.findIndex((p) => p.role === 'bass');
  assert.ok(c.segs.B.parts[bass].filter((e) => e.f && e.stac).length >= 16, 'B の ベースは 短く');
});

test('第4部 F 第3幕: 大ダムは ダンジョンの 深さ（4階でも 5階でも）で 楽器が ふえる・歯車・いちばん 下で はかせの ふし', () => {
  const tr = _TRACKS.c12_dam;
  const c = compileTrack(tr);
  const voiced = (p) => (p.drums ? 'drums' : p.inst);
  const onAt = (v) => new Set(c.parts.filter((p) => (p.minI ?? 0) <= v + 1e-9).map(voiced));
  for (const n of [4, 5]) {
    const maps = Array.from({ length: n }, (_, i) => ({ id: `c12c_dam_b${i + 1}`, kind: 'dungeon', bgm: 'c12_dam' }));
    const idx = buildFloorIndex(maps);
    const lv = maps.map((m) => { const fl = idx.get(m.id); return depthIntensity(fl.floor, fl.floors); });
    const sets = lv.map(onAt);
    assert.deepEqual([...sets[0]].sort(), ['bass', 'chip_square', 'marimba'], `${n}階: 1階`);
    assert.equal(sets.at(-1).size, c.parts.length, `${n}階: いちばん 下`);
    for (let i = 1; i < n; i++) {
      for (const x of sets[i - 1]) assert.ok(sets[i].has(x), `${n}階: ${i + 1}階で ${x} が へった`);
      if (i <= 3) assert.ok(sets[i].size > sets[i - 1].size, `${n}階: ${i + 1}階で ふえる`);
    }
  }
  // 制御室を c12c_dam_boss に すると いちばん 下の 次（強さ 1）
  const withBoss = buildFloorIndex([1, 2, 3, 4].map((k) => ({ id: `c12c_dam_b${k}`, kind: 'dungeon' })).concat({ id: 'c12c_dam_boss', kind: 'dungeon' }));
  const bf = withBoss.get('c12c_dam_boss');
  assert.equal(depthIntensity(bf.floor, bf.floors), 1);
  let prevSet = new Set();
  for (const layer of DAM_LAYERS) {
    const on = onAt(layer.intensity);
    assert.deepEqual([...on].filter((x) => !prevSet.has(x)).sort(), [...layer.add].sort(), `${layer.floor}階`);
    prevSet = on;
  }
  // じっさいに 鳴らして: 1階は たいこ・のばし・ブラス なし。ふしは 同じ
  const sec = formSec(c, c.form);
  const lo = run('c12_dam', { intensity: 0.4 }, sec - 0.5).log;
  const hi = run('c12_dam', { intensity: 1 }, sec - 0.5).log;
  assert.ok(!lo.some((x) => x.kind === 'd'), '1階: たいこ なし');
  assert.ok(!lo.some((x) => x.inst === 'brass' || x.inst === 'pad'), '1階: ブラス・のばし なし');
  assert.ok(lo.some((x) => x.inst === 'marimba'), '1階: 歯車');
  assert.ok(hi.some((x) => x.kind === 'd') && hi.some((x) => x.inst === 'brass') && hi.some((x) => x.inst === 'pad'), 'いちばん 下: ぜんぶ');
  const fl = (log) => log.filter((x) => x.inst === 'chip_square').map((x) => `${x.t.toFixed(3)}:${x.f.toFixed(1)}`);
  assert.deepEqual(fl(lo), fl(hi), 'ふしは 同じ');
  // 歯車: マリンバが 8分で きざむ（スタッカート）
  assert.equal(GEAR.split(' ').length, 8);
  const mar = partOf(c, 'marimba');
  const g = c.segs.A.parts[mar].filter((e) => e.f);
  assert.ok(g.length >= 64 && g.every((e) => e.len === 2 && e.stac), '歯車');
  // ベースは 8分で きざむ（A）
  const bass = c.parts.findIndex((p) => p.role === 'bass');
  assert.ok(timeline(c.segs.A.parts[bass]).filter((e) => e.t < 16).every((e) => e.len === 2), 'ベースが きざむ');
  // いちばん 下の ブラス: A の 1・5小節めは はかせの ふし
  const br = partOf(c, 'brass');
  const bt = timeline(c.segs.A.parts[br]).filter((e) => e.m !== null);
  for (const b of [0, 4]) {
    const ns = bt.filter((e) => e.t >= b * 16 && e.t < b * 16 + 16).map((e) => e.m);
    assert.deepEqual(shape(ns), DOCTOR_MOTIF, `A ${b + 1}小節め`);
  }
  assert.deepEqual(shape(lineNotes(C12C_LINES.damDoctor)), DOCTOR_MOTIF);
  assert.equal(C12C_CHORDS.dam.A[0], 'Gm');
});

test('第4部 F 第3幕: はかせの マシンは ボディの 色が かわる たびに 1だん 上がる（赤 → 青 → 黄）・はかせの ふし', () => {
  const tr = _TRACKS.c12_waidam;
  const c = compileTrack(tr);
  assert.equal(c.parts[0].inst, 'saw_lead');
  assert.equal(C12C_CHORDS.waidam.A[0], 'Em');
  assert.deepEqual(DOCTOR_MOTIF, [0, 0, 7, 12, 11, 7]);
  // はかせの ふし: A の 1・5小節め（ホ短調）・B の 1小節め（ト長調）
  for (const x of [C12C_LINES.waidamA[0], C12C_LINES.waidamA[4], C12C_LINES.waidamB[0], C12C_LINES.waidamA2[0]]) assert.deepEqual(shape(lineNotes(x)), DOCTOR_MOTIF, x);
  assert.equal(pcOf(lineNotes(C12C_LINES.waidamA[0])[0]), 4, 'ミ');
  assert.equal(pcOf(lineNotes(C12C_LINES.waidamB[0])[0]), 7, 'ソ');
  // だん 0 赤 ＝ ふつうの 形 ・ だん 1 青 ＝ サイレン → A … ・ だん 2 黄（3 も）＝ サイレン → 大きい 形
  assert.equal(formOfPhase(c, 0), c);
  assert.deepEqual(formOfPhase(c, 1).form, WAIDAM_BLUE_FORM);
  assert.deepEqual(formOfPhase(c, 2).form, WAIDAM_POWER_FORM);
  assert.equal(formOfPhase(c, 3).form, formOfPhase(c, 2).form, 'だん 3 も 黄');
  assert.equal(formOfPhase(c, 1).loopFrom, 1, 'サイレンは 1回だけ');
  assert.equal(formOfPhase(c, 2).loopFrom, 1, 'サイレンは 1回だけ');
  assert.equal(c.segs.blue.steps, 16);
  assert.equal(c.segs.yellow.steps, 16);
  const lead = c.parts.findIndex((p) => p.role === 'lead');
  assert.deepEqual(shape(notesOf(c.segs.blue.parts[lead])), [0, -1, 0, -1], 'サイレン');
  assert.equal(SIREN.split(' ').length, 4);
  const tp = tr.phases.map((p) => p.transpose);
  const tm = tr.phases.map((p) => p.tempo);
  for (let i = 1; i < tp.length; i++) {
    assert.ok(tp[i] > tp[i - 1], `だん ${i}: キーが 上がる`);
    assert.ok(tm[i] > tm[i - 1], `だん ${i}: テンポが 上がる`);
  }
  // 大きい 形: 同じ ふしの まま ベースが 8分で 走る・キックが ふえる
  const bass = c.parts.findIndex((p) => p.role === 'bass');
  const dr = c.parts.findIndex((p) => p.drums);
  for (const [a, y] of [['A', 'yA'], ['B', 'yB'], ['C', 'yC'], ['A2', 'yA2']]) {
    assert.deepEqual(c.segs[y].parts[lead], c.segs[a].parts[lead], `${y}: ふしは 同じ`);
    const bl = (nm) => timeline(c.segs[nm].parts[bass]).filter((e) => e.m !== null && e.t < 16).map((e) => e.len);
    assert.deepEqual(bl(y), Array(8).fill(2), `${y}: ベースが 8分で 走る`);
    const kn = (nm) => timeline(c.segs[nm].parts[dr]).filter((e) => e.drum === 'k').length;
    assert.ok(kn(y) > kn(a), `${y}: キックが ふえる`);
  }
  // じっさいに 鳴らして: だん 0 → 1 → 2 で はじめの 音が 上がる
  const first = (ph) => run('c12_waidam', { phase: ph }, 2).log.filter((x) => x.inst === 'saw_lead')[0].f;
  assert.ok(first(1) > first(0) && first(2) > first(1), 'だんで キーが 上がる');
  assert.ok(run('c12_waidam', { pinch: true }, 4).log.some((x) => x.inst === 'chip_arp'), 'ピンチ');
  // ボディの 色の しるし waidamForm（1 赤・2 青・3 黄）→ だん 0・1・2
  assert.ok(FORM_KEYS.includes('waidamForm'));
  const boss = (form, hp = 1000) => battlePhase({ boss: true, enemies: [{ side: 'enemy', alive: true, boss: true, species: 'x', hp, maxHp: 1000, waidamForm: form }] });
  assert.equal(boss(1), 0, '赤');
  assert.equal(boss(2), 1, '青');
  assert.equal(boss(3), 2, '黄');
  assert.equal(boss(1, 300), 0, '色の しるしが ある 間は HP では かわらない');
  // しるしが なくても 魔物の phases（hpBelow 2つ）で 3だんに なる
  const monsters = { x: { boss: true, phases: [{ hpBelow: 0.67 }, { hpBelow: 0.34 }] } };
  const hp = (h) => battlePhase({ boss: true, monsters, enemies: [{ side: 'enemy', alive: true, species: 'x', hp: h, maxHp: 1000 }] });
  assert.deepEqual([hp(900), hp(500), hp(200)], [0, 1, 2]);
  // 決まった 戦いの 曲（B班が snap.bgm に 書く）は そのまま・ふつうの 戦いは 第4部の 戦い
  assert.equal(battleBgm({ snapBgm: 'c12_waidam', boss: true, mapId: 'c12c_dam_boss' }), 'c12_waidam');
  assert.equal(battleBgm({ snapBgm: 'c12_bubble', boss: true, mapId: 'c12c_dam_b2' }), 'c12_bubble');
  assert.equal(battleBgm({ snapBgm: 'battle', mapId: 'c12c_field', has: (t) => !!_TRACKS[t] }), 'battle4');
  assert.equal(battleBgm({ snapBgm: 'battle', mapId: 'c12c_dam_b3', has: (t) => !!_TRACKS[t] }), 'battle4');
});

test('第4部 F 第3幕: あわの ロボ（中ボス）は 短い くり返し・あわが はじける・B で はかせの ふし・HP 半分で キーが 上がる', () => {
  const c = compileTrack(_TRACKS.c12_bubble);
  assert.equal(c.parts[0].inst, 'chip_square');
  assert.equal(C12C_CHORDS.bubble.A[0], 'Am');
  for (const b of [0, 4]) assert.deepEqual(shape(lineNotes(C12C_LINES.bubbleB[b])), DOCTOR_MOTIF, `B ${b + 1}小節め`);
  const mb = partOf(c, 'musicbox');
  const up = timeline(c.segs.A.parts[mb]).filter((e) => e.m !== null && e.t < 16).map((e) => e.m);
  assert.equal(up.length, 4);
  for (let i = 1; i < up.length; i++) assert.ok(up[i] > up[i - 1], `あわが のぼる ${up}`);
  assert.equal(POP.split(' ').length, 6);
  const p0 = run('c12_bubble', { phase: 0 }, 3).log.filter((x) => x.inst === 'chip_square');
  const p1 = run('c12_bubble', { phase: 1 }, 3).log.filter((x) => x.inst === 'chip_square');
  assert.ok(p0.length && p1.length && p1[0].f > p0[0].f, 'だんで キーが 上がる');
  assert.ok(run('c12_bubble', { pinch: true }, 4).log.some((x) => x.inst === 'chip_arp'), 'ピンチ');
});

test('第4部 F 第3幕: 前の音 用の ch・今まで の 曲は 変わって いない・フィールド・町・ダンジョン・流れる 場面は だんで 形が かわらない', () => {
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.ch.length, tr.parts.length, id);
    for (const ch of tr.ch) for (const t of ch.n.split(/\s+/)) assert.match(t, ch.drums ? /^[kshr]:\d+$/ : /^(r|[A-G][#b]?\d):\d+$/, `${id}: ${t}`);
    const total = (ch) => ch.n.split(/\s+/).reduce((a, t) => a + Number(t.split(':')[1]), 0);
    assert.equal(new Set(tr.ch.map(total)).size, 1, `${id}: 前の音の チャンネルの 長さ`);
    assert.equal(legacyChannels(tr).ch, tr.ch, id);
  }
  for (const id of [...Object.keys(C12A_TRACKS), ...Object.keys(C12B_TRACKS), 'title', 'town', 'field', 'battle', 'boss', 'battle4']) {
    assert.ok(!(id in C12C_TRACKS), id);
    if (C12A_TRACKS[id]) assert.equal(_TRACKS[id].parts, C12A_TRACKS[id].parts, id);
    if (C12B_TRACKS[id]) assert.equal(_TRACKS[id].parts, C12B_TRACKS[id].parts, id);
    assert.ok(_TRACKS[id], id);
  }
  for (const id of ['c12_dryriver', 'c12_aqua', 'c12_dam', 'c12_flow']) {
    assert.equal(formOfPhase(compileTrack(_TRACKS[id]), 2), compileTrack(_TRACKS[id]), id);
  }
});
