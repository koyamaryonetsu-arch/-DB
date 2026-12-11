// 第4部 F班: 第4部 第1章 第2幕「大うずの帯」の 曲（audio-c12b.js）
//   6曲が ある・id が 約束どおり・区切りの 長さ・ひとまわりの 秒・音の 高さ・強拍の ぶつかり・大きさの そろえ・名前（ネタバレなし）・
//   海の 曲と しおさいの 港が 海の 向こうの ふしで 始まる・うず巻き貝の 館が 階で 楽器が ふえる・魔女の 曲が だん 1 で 大きい 形に なる・
//   人魚の 歌の ふしを 魔女が 短調で 使う・2ひきの うつぼが まねっこ／3度で ならぶ・人魚の 歌は くり返さない・今の 曲が かわって いない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import {
  C12B_TRACKS, C12B_IDS, C12B_LINES, C12B_CHORDS, SEA_MOTIF, MERMAID_MOTIF, WITCH_MOTIF, SHELL_LAYERS, UZURA_BIG_FORM, HABANERA, EEL_ECHO, HARP, BUBBLE, SEA_SWELL,
} from '../public/js/client/audio-c12b.js';
import { C12A_TRACKS } from '../public/js/client/audio-c12a.js';
import { compileTrack, legacyChannels, midiOf, MusicEngine, parseNotes, formOfPhase } from '../public/js/client/music-engine.js';
import { INSTRUMENTS } from '../public/js/client/music-inst.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import { battleBgm, isPart4Track, isPart3Track, buildFloorIndex, depthIntensity } from '../public/js/client/audio-scene.js';

const IDS = ['c12_sea', 'c12_shell', 'c12_uzura', 'c12_eels', 'c12_shiosai', 'c12_mermaid'];
const LOOP = IDS.filter((id) => id !== 'c12_mermaid');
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

// ───── 小さな にせの AudioContext（audio-c12a.test.js と 同じ）─────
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

test('第4部 F 第2幕: 6曲（約束の id）が 区切りで 書いて あり、ゲームの 曲に 入って いる・名前（ネタバレなし）・大きさの そろえ・漢字の 調べ', () => {
  assert.deepEqual(C12B_IDS, IDS);
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.parts, C12B_TRACKS[id].parts, `${id}: 入って いる`);
    assert.ok(!(id in C12A_TRACKS), `${id}: 第1幕の 曲と 重ならない`);
    assert.ok(tr.sections && tr.form, id);
    assert.ok(TRACK_IDS.includes(id), id);
    assert.ok(isPart4Track(id) && !isPart3Track(id), `${id}: 第4部の 曲`);
    const name = TRACK_NAMES[id];
    assert.ok(name, `${id}: 名前`);
    assert.deepEqual(checkText(name).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s/.test(name), `${id}: スペース なし`);
    assert.ok(Number.isFinite(TRACK_TRIM[id]) && Math.abs(TRACK_TRIM[id]) <= 3, `${id}: 大きさの そろえ ${TRACK_TRIM[id]}`);
    // わる者・ボスの 名前・もとの 作品・この あとの 話（ダム・水の国・大陸・手紙）は 出さない
    assert.ok(!/ウズーラ|魔女|ヌルリ|ニュルリ|うつぼ|ウツボ|アースラ|人魚|マリーネ|トーマ|ポケット|ダム|水の国|大陸|手紙|王/.test(name), `${id}: ネタバレ ${name}`);
    assert.ok(tr.night && !Object.keys(tr.night).length, `${id}: 夜の 楽器の かえは しない`);
  }
  for (const id of LOOP) assert.ok(!_TRACKS[id].once && _TRACKS[id].loopFrom >= 1, `${id}: くり返す`);
  assert.ok(_TRACKS.c12_mermaid.once && _TRACKS.c12_mermaid.loopFrom === undefined, '人魚の 歌は くり返さない');
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length, '名前が 重ならない');
  assert.ok(gameFiles().some((f) => f.endsWith('public/js/client/audio-c12b.js')), '漢字の 調べに 入って いる');
});

test('第4部 F 第2幕: 区切りの 長さ・ひと周りの 秒・区切りごとに ちがう', () => {
  const range = {
    c12_sea: [55, 80], c12_shell: [55, 80], c12_uzura: [45, 70], c12_eels: [45, 70], c12_shiosai: [50, 80], c12_mermaid: [30, 55],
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

test('第4部 F 第2幕: テンポ・パートは 5つまで・楽器・音の 高さの はんい・とびすぎない', () => {
  const range = {
    c12_sea: [104, 120], c12_shell: [72, 88], c12_uzura: [128, 148], c12_eels: [140, 160], c12_shiosai: [80, 96], c12_mermaid: [66, 84],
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
test('第4部 F 第2幕: 強拍で ぶつからない・にごらない（0こ）', () => {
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
    assert.ok(n >= (id === 'c12_mermaid' ? 20 : 40), `${id}: 強拍が すくない ${n}`);
    assert.deepEqual(bad, [], id);
  }
});

test('第4部 F 第2幕: 海の 曲・しおさいの 港は 海の 向こうの ふし（主音 → 5度 → 6度）で 始まる・海の 曲の C は 嬰ヘ短調の うずの かべ', () => {
  const head = (list) => shape(lineNotes(list[0]).slice(0, 3));
  assert.deepEqual(SEA_MOTIF, [0, 7, 9]);
  assert.deepEqual(head(C12B_LINES.seaA), SEA_MOTIF, '海');
  assert.deepEqual(head(C12B_LINES.seaA2), SEA_MOTIF, '海 A2');
  assert.deepEqual(head(C12B_LINES.shiosaiA), SEA_MOTIF, 'しおさい');
  assert.deepEqual(head(C12B_LINES.shiosaiA2), SEA_MOTIF, 'しおさい A2');
  // 主音: 海は ラ（イ長調）・しおさいは ミb（変ホ長調）
  assert.equal(pcOf(lineNotes(C12B_LINES.seaA[0])[0]), 9);
  assert.equal(pcOf(lineNotes(C12B_LINES.shiosaiA[0])[0]), 3);
  assert.equal(C12B_CHORDS.sea.C[0], 'F#m');
  assert.equal(C12B_CHORDS.sea.A2.at(-1), 'A');
  assert.equal(C12B_CHORDS.shiosai.A2.at(-1), 'Eb');
  // 海の 波（はじく 音）・C は スネアなしの 低い タム
  const c = compileTrack(_TRACKS.c12_sea);
  assert.equal(SEA_SWELL.split(' ').length, 8);
  assert.equal(c.parts[0].inst, 'saw_lead');
  const dr = c.parts.findIndex((p) => p.drums);
  assert.ok(!timeline(c.segs.C.parts[dr]).some((e) => e.drum === 's'), 'うずの かべに スネアなし');
  assert.ok(timeline(c.segs.C.parts[dr]).filter((e) => e.drum === 'tl').length >= 16, '低い タム');
  // しおさいの B は かれた 川（ベルの しずくは 2小節に 1つ）・7小節めに ヘ長調の 和音（明るさが もどる）
  const s = compileTrack(_TRACKS.c12_shiosai);
  const bell = partOf(s, 'bell');
  assert.equal(timeline(s.segs.B.parts[bell]).filter((e) => e.m !== null).length, 4);
  assert.equal(C12B_CHORDS.shiosai.B[6], 'F');
  assert.ok(lineNotes(C12B_LINES.shiosaiB[6]).some((m) => pcOf(m) === 9), 'ラ（ナチュラル）');
});

test('第4部 F 第2幕: うず巻き貝の 館は ダンジョンの 深さ（4階でも 5階でも）で 楽器が ふえる・あわ・とじこめられた 声', () => {
  const tr = _TRACKS.c12_shell;
  const c = compileTrack(tr);
  const voiced = (p) => (p.drums ? 'drums' : p.inst);
  const onAt = (v) => new Set(c.parts.filter((p) => (p.minI ?? 0) <= v + 1e-9).map(voiced));
  for (const n of [4, 5]) {
    const maps = Array.from({ length: n }, (_, i) => ({ id: `c12b_shell_b${i + 1}`, kind: 'dungeon', bgm: 'c12_shell' }));
    const idx = buildFloorIndex(maps);
    const lv = maps.map((m) => { const f = idx.get(m.id); return depthIntensity(f.floor, f.floors); });
    const sets = lv.map(onAt);
    // 1階は 笛・低い ベース・あわ だけ・いちばん 下は ぜんぶ・下へ 行くほど ふえる（へらない）
    assert.deepEqual([...sets[0]].sort(), ['flute', 'musicbox', 'sub_bass'], `${n}階: 1階`);
    assert.equal(sets.at(-1).size, c.parts.length, `${n}階: いちばん 下`);
    for (let i = 1; i < n; i++) {
      for (const x of sets[i - 1]) assert.ok(sets[i].has(x), `${n}階: ${i + 1}階で ${x} が へった`);
      if (i <= 3) assert.ok(sets[i].size > sets[i - 1].size, `${n}階: ${i + 1}階で ふえる`);
    }
  }
  // 約束の 表（5階の 時の 強さ）
  let prevSet = new Set();
  for (const layer of SHELL_LAYERS) {
    const on = onAt(layer.intensity);
    assert.deepEqual([...on].filter((x) => !prevSet.has(x)).sort(), [...layer.add].sort(), `${layer.floor}階`);
    prevSet = on;
  }
  // じっさいに 鳴らして: 1階は ベル・たいこ・のばし なし。ふし（笛）は 同じ
  const sec = formSec(c, c.form);
  const lo = run('c12_shell', { intensity: 0.4 }, sec - 0.5).log;
  const hi = run('c12_shell', { intensity: 1 }, sec - 0.5).log;
  assert.ok(!lo.some((x) => x.kind === 'd'), '1階: たいこ なし');
  assert.ok(!lo.some((x) => x.inst === 'bell' || x.inst === 'pad'), '1階: ベル・のばし なし');
  assert.ok(lo.some((x) => x.inst === 'musicbox'), '1階: あわ');
  assert.ok(hi.some((x) => x.kind === 'd') && hi.some((x) => x.inst === 'bell') && hi.some((x) => x.inst === 'pad'), 'いちばん 下: ぜんぶ');
  const fl = (log) => log.filter((x) => x.inst === 'flute').map((x) => `${x.t.toFixed(3)}:${x.f.toFixed(1)}`);
  assert.deepEqual(fl(lo), fl(hi), 'ふしは 同じ');
  // あわ: オルゴールが 16分で 4つ のぼる
  assert.equal(BUBBLE.split(' ').length, 4);
  const mb = partOf(c, 'musicbox');
  const up = timeline(c.segs.A.parts[mb]).filter((e) => e.m !== null && e.t < 16).map((e) => e.m);
  assert.equal(up.length, 4);
  for (let i = 1; i < up.length; i++) assert.ok(up[i] > up[i - 1], `あわが のぼる ${up}`);
  // ドリアの ラ（F の 和音）・とじこめられた 声（ベルの B の 1・5小節めは 魔女の 形）
  assert.equal(C12B_CHORDS.shell.A[1], 'F');
  const bell = partOf(c, 'bell');
  const bt = timeline(c.segs.B.parts[bell]).filter((e) => e.m !== null);
  for (const b of [0, 4]) {
    const ns = bt.filter((e) => e.t >= b * 16 && e.t < b * 16 + 16).map((e) => e.m);
    assert.deepEqual(shape(ns), WITCH_MOTIF, `B ${b + 1}小節め`);
  }
  assert.deepEqual(shape(lineNotes(C12B_LINES.shellVoice)), WITCH_MOTIF);
});

test('第4部 F 第2幕: 魔女の 曲は ヘ短調の タンゴ・C は 人魚の 歌を 短調で うばう・だん 1（HP 半分）で 大きい 形に なる', () => {
  const tr = _TRACKS.c12_uzura;
  const c = compileTrack(tr);
  assert.equal(C12B_CHORDS.uzura.A[0], 'Fm');
  assert.equal(c.parts[0].inst, 'organ');
  // ハバネラ（3・1・2・2）の ベース
  assert.equal(HABANERA.split(' ').map((t) => parseInt(t.split(':')[1], 10)).join(','), '3,1,2,2,3,1,2,2');
  const bass = c.parts.findIndex((p) => p.role === 'bass');
  const ba = timeline(c.segs.A.parts[bass]).filter((e) => e.t < 16).map((e) => e.len);
  assert.deepEqual(ba, [3, 1, 2, 2, 3, 1, 2, 2]);
  // おどけ（B）は スタッカートが 多い
  const b = parseNotes(C12B_LINES.uzuraB.join(' ')).filter((e) => e.f);
  assert.ok(b.filter((e) => e.stac).length >= 20, `スタッカート ${b.filter((e) => e.stac).length}`);
  // 人魚の 歌（ヘ長調）と 魔女の C（ヘ短調）は 同じ 形・同じ 高さで 始まり、3度と 6度だけ 半音 下がる
  assert.deepEqual(shape(lineNotes(C12B_LINES.mermaidA[0]).slice(0, 4)), MERMAID_MOTIF);
  assert.deepEqual(shape(lineNotes(C12B_LINES.uzuraC[0]).slice(0, 4)), WITCH_MOTIF);
  assert.equal(lineNotes(C12B_LINES.uzuraC[0])[0], lineNotes(C12B_LINES.mermaidA[0])[0]);
  for (let i = 0; i < 4; i++) {
    const a = lineNotes(C12B_LINES.mermaidA[i]);
    const w = lineNotes(C12B_LINES.uzuraC[i]);
    assert.equal(a.length, w.length, `${i + 1}小節め`);
    assert.ok(a.every((m, k) => m - w[k] === 0 || m - w[k] === 1), `${i + 1}小節め: ${a} / ${w}`);
    assert.deepEqual(parseNotes(C12B_LINES.mermaidA[i]).map((e) => e.len), parseNotes(C12B_LINES.uzuraC[i]).map((e) => e.len), `${i + 1}小節めの 長さ`);
  }
  // だん 1: 大きい 形（同じ ふし）・キーと テンポが 上がる
  assert.equal(formOfPhase(c, 0), c);
  const big = formOfPhase(c, 1);
  assert.deepEqual(big.form, UZURA_BIG_FORM);
  assert.equal(formOfPhase(c, 3).form, big.form, 'だん 2・3 も 大きい 形');
  const lead = c.parts.findIndex((p) => p.role === 'lead');
  for (const [a, g] of [['A', 'gA'], ['B', 'gB'], ['C', 'gC'], ['A2', 'gA2']]) {
    assert.deepEqual(c.segs[g].parts[lead], c.segs[a].parts[lead], `${g}: ふしは 同じ`);
    const bl = (nm) => timeline(c.segs[nm].parts[bass]).filter((e) => e.m !== null && e.t < 16).map((e) => e.len);
    assert.deepEqual(bl(g), Array(8).fill(2), `${g}: ベースが 8分で 走る`);
    assert.deepEqual(bl(a), [3, 1, 2, 2, 3, 1, 2, 2], `${a}: ハバネラ`);
    const dr = c.parts.findIndex((p) => p.drums);
    const kn = (nm) => timeline(c.segs[nm].parts[dr]).filter((e) => e.drum === 'k').length;
    assert.ok(kn(g) > kn(a), `${g}: キックが ふえる`);
  }
  const p0 = run('c12_uzura', { phase: 0 }, 3).log.filter((x) => x.inst === 'organ');
  const p1 = run('c12_uzura', { phase: 1 }, 3).log.filter((x) => x.inst === 'organ');
  assert.ok(p0.length && p1.length);
  assert.ok(p1[0].f > p0[0].f, 'キーが 上がる');
  assert.ok(run('c12_uzura', { pinch: true }, 4).log.some((x) => x.inst === 'chip_arp'), 'ピンチ');
  // 決まった 戦いの 曲（B班が snap.bgm に 書く）は そのまま
  assert.equal(battleBgm({ snapBgm: 'c12_uzura', boss: true, mapId: 'c12b_shell_b4' }), 'c12_uzura');
  assert.equal(battleBgm({ snapBgm: 'c12_eels', boss: true, mapId: 'c12b_shell_b2' }), 'c12_eels');
  assert.equal(battleBgm({ snapBgm: 'battle', mapId: 'c12b_sea', has: (t) => !!_TRACKS[t] }), 'battle4', 'ふつうの 戦いは 第4部の 戦い');
});

test('第4部 F 第2幕: 2ひきの うつぼ（A は 1オクターブ 下で まねる・B は 3度で ならぶ・C は 反対に すべる）', () => {
  const c = compileTrack(_TRACKS.c12_eels);
  const lead = c.parts.findIndex((p) => p.role === 'lead');
  const two = partOf(c, 'chip_lead');
  assert.ok(two > 0 && c.parts[two].role === 'harmony');
  assert.ok(c.parts[lead].pan < 0 && c.parts[two].pan > 0, '左と 右');
  // A: 1ぴきめが 鳴く 小節は 2ひきめが 休み、次の 小節で 2ひきめが 1オクターブ 下で 同じ ふし
  const L = timeline(c.segs.A.parts[lead]);
  const T = timeline(c.segs.A.parts[two]);
  for (let b = 0; b < 8; b += 2) {
    const l = L.filter((e) => e.t >= b * 16 && e.t < b * 16 + 16 && e.m !== null);
    const t = T.filter((e) => e.t >= (b + 1) * 16 && e.t < (b + 2) * 16 && e.m !== null);
    assert.ok(!T.some((e) => e.t >= b * 16 && e.t < b * 16 + 16 && e.m !== null), `${b + 1}小節め: 2ひきめは 休み`);
    assert.ok(!L.some((e) => e.t >= (b + 1) * 16 && e.t < (b + 2) * 16 && e.m !== null), `${b + 2}小節め: 1ぴきめは 休み`);
    assert.deepEqual(t.map((e) => e.m + 12), l.map((e) => e.m), `${b + 2}小節め: まねる`);
    assert.deepEqual(t.map((e) => e.t - 16), l.map((e) => e.t), `${b + 2}小節め: 同じ リズム`);
  }
  assert.equal(EEL_ECHO.length, 4);
  // にょろ: どの 小節も 半音の となりが 3つ いじょう
  for (const x of C12B_LINES.nyoro) {
    const ns = lineNotes(x);
    assert.ok(ns.slice(1).filter((m, i) => Math.abs(m - ns[i]) === 1).length >= 3, `にょろ ${x}`);
  }
  // B: 強拍で 2ひきは 3度・4度・6度（ならんで 泳ぐ）。2ひきめが 下
  const lb = timeline(c.segs.B.parts[lead]);
  const tb = timeline(c.segs.B.parts[two]);
  for (let st = 0; st < 128; st += 8) {
    const a = lb.find((e) => st >= e.t && st < e.t + e.len);
    const b = tb.find((e) => st >= e.t && st < e.t + e.len);
    assert.ok([3, 4, 5, 8, 9].includes(a.m - b.m), `B ${st}: ${a.m}/${b.m}`);
  }
  // C: 1ぴきめは 上へ・2ひきめは 下へ（1・3・5小節めの はじめの 3つ）
  for (const b of [0, 2, 4]) {
    const up = lineNotes(C12B_LINES.eelsC[b]).slice(0, 3);
    const dn = lineNotes(C12B_LINES.eelsC_2[b]).slice(0, 3);
    assert.ok(up[1] > up[0] && up[2] > up[1], `C ${b + 1}: 上へ ${up}`);
    assert.ok(dn[1] < dn[0] && dn[2] < dn[1], `C ${b + 1}: 下へ ${dn}`);
  }
  // ボスの だん（HP 半分）で キーが 上がる・ピンチ
  const p0 = run('c12_eels', { phase: 0 }, 3).log.filter((x) => x.inst === 'lead');
  const p1 = run('c12_eels', { phase: 1 }, 3).log.filter((x) => x.inst === 'lead');
  assert.ok(p0.length && p1.length && p1[0].f > p0[0].f, 'だんで キーが 上がる');
  assert.ok(run('c12_eels', { pinch: true }, 4).log.some((x) => x.inst === 'chip_arp'), 'ピンチ');
});

test('第4部 F 第2幕: 人魚の 歌は ヘ長調・ソミラソで 始まる・ハープ・くり返さない（おわると 止まる）', () => {
  const c = compileTrack(_TRACKS.c12_mermaid);
  assert.equal(c.parts[0].inst, 'flute');
  assert.deepEqual(MERMAID_MOTIF, [0, -3, 2, 0]);
  assert.equal(pcOf(lineNotes(C12B_LINES.mermaidA[0])[0]), 0, 'ソ（ヘ長調の 5度 ＝ ド）');
  assert.deepEqual(shape(lineNotes(C12B_LINES.mermaidA[4]).slice(0, 4)), MERMAID_MOTIF, '5小節めも');
  assert.deepEqual(shape(lineNotes(C12B_LINES.mermaidB[1]).slice(0, 4)), MERMAID_MOTIF, 'B の 2小節めも');
  assert.equal(C12B_CHORDS.mermaid.B.at(-1), 'F');
  assert.equal(pcOf(lineNotes(C12B_LINES.mermaidB.at(-1)).at(-1)), 5, 'さいごは ファ');
  assert.equal(HARP, '0:2 1:2 2:2 3:2 4:2 5:2 r:4');
  const pl = partOf(c, 'pluck');
  const h = timeline(c.segs.A.parts[pl]).filter((e) => e.m !== null && e.t < 16).map((e) => e.m);
  assert.equal(h.length, 6);
  for (let i = 1; i < h.length; i++) assert.ok(h[i] > h[i - 1], `ハープが のぼる ${h}`);
  // おわると 止まる（2回目は 鳴らない）
  const sec = formSec(c, c.form);
  const log = run('c12_mermaid', {}, sec * 2 + 2).log;
  const last = Math.max(...log.map((x) => x.t));
  assert.ok(last < sec + 0.01, `くり返さない ${last.toFixed(2)} / ${sec.toFixed(2)}`);
});

test('第4部 F 第2幕: 前の音 用の ch・今まで の 曲は 変わって いない・町・ダンジョン・海は だんで 形が かわらない', () => {
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.ch.length, tr.parts.length, id);
    for (const ch of tr.ch) for (const t of ch.n.split(/\s+/)) assert.match(t, ch.drums ? /^[kshr]:\d+$/ : /^(r|[A-G][#b]?\d):\d+$/, `${id}: ${t}`);
    const total = (ch) => ch.n.split(/\s+/).reduce((a, t) => a + Number(t.split(':')[1]), 0);
    assert.equal(new Set(tr.ch.map(total)).size, 1, `${id}: 前の音の チャンネルの 長さ`);
    assert.equal(legacyChannels(tr).ch, tr.ch, id);
  }
  for (const id of [...Object.keys(C12A_TRACKS), 'title', 'sea', 'town', 'forest', 'battle', 'boss', 'c7s_light', 'c10b_night', 'c11a_pirate']) {
    assert.ok(!(id in C12B_TRACKS), id);
    if (C12A_TRACKS[id]) assert.equal(_TRACKS[id].parts, C12A_TRACKS[id].parts, id);
    assert.ok(_TRACKS[id], id);
  }
  for (const id of ['c12_sea', 'c12_shell', 'c12_shiosai', 'c12_mermaid']) {
    assert.equal(formOfPhase(compileTrack(_TRACKS[id]), 2), compileTrack(_TRACKS[id]), id);
  }
});
