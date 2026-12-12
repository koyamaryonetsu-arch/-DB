// 第4部 F班: 第4部 第2章 第2幕「明かりの国」の 曲（audio-c13b.js）
//   6曲が ある・id が 約束どおり・区切りの 長さ・ひとまわりの 秒・音の 高さ・強拍の ぶつかり・大きさの そろえ・名前（ネタバレなし）・
//   ともしびの ふし（都・星見）・夜の ふし（暗い 道・城・ワルツ）・星見の B で 夜の ふしが 長調に・海の 向こうの ふし（星見の B）・
//   城は 上の 階ほど 楽器が ふえる・ボスは 3/4 の ワルツで、こうもりの 間（batForm）は こうもりの 形・中ボスは 短い 曲・
//   星見は くり返さない・今の 曲が かわって いない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import {
  C13B_TRACKS, C13B_IDS, C13B_LINES, C13B_CHORDS, SEA_MOTIF, LAMP_MOTIF, NIGHT_MOTIF, CASTLE_LAYERS, STEPS, FLAP, SPARKLE, HARPSI,
  ZAP, BAT_FORM, DRACUL_SWARM_PHASE, WALTZ, WINGS, TWINKLE,
} from '../public/js/client/audio-c13b.js';
import { C13A_TRACKS } from '../public/js/client/audio-c13a.js';
import { C12A_TRACKS } from '../public/js/client/audio-c12a.js';
import { C12D_TRACKS } from '../public/js/client/audio-c12d.js';
import { compileTrack, legacyChannels, midiOf, MusicEngine, parseNotes, formOfPhase, phaseOf, MAX_PHASE } from '../public/js/client/music-engine.js';
import { INSTRUMENTS } from '../public/js/client/music-inst.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import {
  battleBgm, battlePhase, isPart4Track, isPart3Track, isPart4Map, buildFloorIndex, depthIntensity,
  SceneAudio, SWARM_KEYS, SWARM_PHASE, swarmOn, swarmPhase, FORM_KEYS,
} from '../public/js/client/audio-scene.js';

const IDS = ['c13_dusk', 'c13_lamp', 'c13_castle', 'c13_franken', 'c13_dracul', 'c13_stars'];
const ONCE = ['c13_stars'];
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

// ───── 小さな にせの AudioContext（audio-c13a.test.js と 同じ）─────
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

test('第4部 F 第2章 第2幕: 6曲（約束の id）が 区切りで 書いて あり、ゲームの 曲に 入って いる・名前（ネタバレなし）・大きさの そろえ・漢字の 調べ', () => {
  assert.deepEqual(C13B_IDS, IDS);
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.parts, C13B_TRACKS[id].parts, `${id}: 入って いる`);
    for (const T of [C12A_TRACKS, C12D_TRACKS, C13A_TRACKS]) assert.ok(!(id in T), `${id}: 前の 幕の 曲と 重ならない`);
    assert.ok(tr.sections && tr.form, id);
    assert.ok(TRACK_IDS.includes(id), id);
    assert.ok(isPart4Track(id) && !isPart3Track(id), `${id}: 第4部の 曲`);
    const name = TRACK_NAMES[id];
    assert.ok(name, `${id}: 名前`);
    assert.deepEqual(checkText(name).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s/.test(name), `${id}: スペース なし`);
    assert.ok(Number.isFinite(TRACK_TRIM[id]) && Math.abs(TRACK_TRIM[id]) <= 3, `${id}: 大きさの そろえ ${TRACK_TRIM[id]}`);
    // ボス・中ボス・女王・都・村の 名前・もとの お話・この あとの 話（こうもり・星見・約束の しるし・朝日）は 出さない
    assert.ok(!/ドラキュ|伯爵|フランケ|ボルト|ルミエラ|女王|ランプール|よいやみ|こうもり|星見|朝日|かけら|約束|しるし|ドラキュラ|魔女|風|実り/.test(name), `${id}: ネタバレ ${name}`);
    assert.ok(tr.night && !Object.keys(tr.night).length, `${id}: 夜の 楽器の かえは しない`);
  }
  for (const id of LOOP) assert.ok(!_TRACKS[id].once && _TRACKS[id].loopFrom >= 1, `${id}: くり返す`);
  for (const id of ONCE) assert.ok(_TRACKS[id].once && _TRACKS[id].loopFrom === undefined, `${id}: くり返さない`);
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length, '名前が 重ならない');
  assert.ok(gameFiles().some((f) => f.endsWith('public/js/client/audio-c13b.js')), '漢字の 調べに 入って いる');
});

test('第4部 F 第2章 第2幕: 区切りの 長さ・ひと周りの 秒・区切りごとに ちがう', () => {
  const range = { c13_dusk: [55, 70], c13_lamp: [55, 70], c13_castle: [50, 68], c13_franken: [20, 32], c13_dracul: [42, 60], c13_stars: [48, 64] };
  for (const id of IDS) {
    const c = compileTrack(_TRACKS[id]);
    assert.equal(c.bar, id === 'c13_dracul' ? 12 : 16, id);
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
  // こうもりの 形も ひと回り 15秒 いじょう
  const d = compileTrack(_TRACKS.c13_dracul);
  const bf = formSec(d, BAT_FORM);
  assert.ok(bf >= 15 && bf <= 25, `こうもりの 形 ${bf.toFixed(1)} 秒`);
});

test('第4部 F 第2章 第2幕: テンポ・パートは 5つまで・楽器・音の 高さの はんい・とびすぎない', () => {
  const range = { c13_dusk: [100, 116], c13_lamp: [112, 128], c13_castle: [88, 104], c13_franken: [130, 150], c13_dracul: [160, 190], c13_stars: [68, 84] };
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

// 強拍（小節の 頭と まん中。ワルツは 拍 0・4・8 も）: メロディと ベースが 短2度・増4度・長7度で ぶつからない。
//   強拍で 鳴る パートどうしが 短2度（と 1オクターブ上）で にごらない
test('第4部 F 第2章 第2幕: 強拍で ぶつからない・にごらない（0こ）', () => {
  for (const id of IDS) {
    const c = compileTrack(_TRACKS[id]);
    const lead = c.parts.findIndex((p) => p.role === 'lead');
    const bass = c.parts.findIndex((p) => p.role === 'bass');
    const beats = c.bar === 12 ? [0, 4, 6, 8] : [0, c.bar / 2];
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
    assert.ok(n >= (id === 'c13_franken' ? 20 : 30), `${id}: 強拍が すくない ${n}`);
    assert.deepEqual(bad, [], id);
  }
});

test('第4部 F 第2章 第2幕: ともしびの ふし（都・星見）・夜の ふし（暗い 道・城・ワルツ）・星見の B で 長調に・海の 向こうの ふし', () => {
  assert.deepEqual(LAMP_MOTIF, [0, 7, 4, 12]);
  assert.deepEqual(NIGHT_MOTIF, [0, 7, 3, 12], '夜の ふしは 3度が 半音 下がる');
  assert.deepEqual(SEA_MOTIF, [0, 7, 9]);
  const L = C13B_LINES;
  for (const b of [0, 4]) {
    assert.deepEqual(head(L.lampA[b], 4), LAMP_MOTIF, `都 A ${b + 1}小節め`);
    assert.deepEqual(head(L.starsA[b], 4), LAMP_MOTIF, `星見 A ${b + 1}小節め`);
    assert.deepEqual(head(L.duskA[b], 4), NIGHT_MOTIF, `暗い 道 A ${b + 1}小節め`);
  }
  assert.deepEqual(head(L.lampA2[0], 4), LAMP_MOTIF, '都 A2');
  assert.deepEqual(head(L.duskA2[0], 4), NIGHT_MOTIF, '暗い 道 A2');
  assert.deepEqual(head(L.castleA[0], 4), NIGHT_MOTIF, '城 A');
  assert.deepEqual(head(L.castleA2[0], 4), NIGHT_MOTIF, '城 A2');
  // ワルツは 2小節で 1つの ふし（3/4）
  assert.deepEqual(head(L.draculA.slice(0, 2), 4), NIGHT_MOTIF, 'ワルツ A');
  assert.deepEqual(head(L.draculA.slice(8, 10), 4), NIGHT_MOTIF, 'ワルツ A 9小節め');
  assert.deepEqual(head(L.draculC.slice(0, 3), 4), NIGHT_MOTIF, 'ワルツ C（ゆっくり）');
  // 夜の ふしが 長調に なって ともしびの ふしと 同じに なる（星見の B の はじめ）
  assert.deepEqual(head(L.starsB[0], 4), LAMP_MOTIF, '星見 B');
  assert.deepEqual(head(L.starsB[4], 3), SEA_MOTIF, '星見 B 5小節め');
  // 主音: 暗い 道 シ・都 ミ・城 ド・ワルツ ソ・星見 ファ
  const tonic = { duskA: 11, lampA: 4, castleA: 0, draculA: 7, starsA: 5 };
  for (const [k, pc] of Object.entries(tonic)) assert.equal(pcOf(lineNotes(L[k][0])[0]), pc, k);
  const C = C13B_CHORDS;
  assert.deepEqual([C.dusk.A[0], C.lamp.A[0], C.castle.A[0], C.dracul.A[0], C.stars.A[0], C.stars.B[0]], ['Bm', 'E', 'Cm', 'Gm', 'F', 'C']);
  // さいごの 音: 星見は 高い ラ（ヘ長調の 和音の 上で）
  const last = lineNotes(L.starsB.at(-1)).at(-1);
  assert.equal(pcOf(last), 9);
  assert.ok(last >= 93, '高い ラ');
  assert.equal(C.stars.B.at(-1), 'F');
});

test('第4部 F 第2章 第2幕: 暗い 道は 足音（8分）・B で 遠くの 明かりが ふえる・C は こうもりの はばたき（スネア なし）', () => {
  const c = compileTrack(_TRACKS.c13_dusk);
  const pl = partOf(c, 'pluck');
  const bell = partOf(c, 'bell');
  const dr = c.parts.findIndex((p) => p.drums);
  assert.equal(STEPS.split(' ').length, 8);
  assert.deepEqual([...new Set(voicedIn(c, 'A', pl).map((e) => e.len))], [2], '足音は 8分');
  assert.ok(voicedIn(c, 'C', pl).filter((e) => e.len === 1).length >= 24, 'はばたき（16分）');
  assert.equal(FLAP.split(' ').length, 10);
  assert.ok(voicedIn(c, 'B', bell).length >= voicedIn(c, 'A', bell).length * 3, '明かりが ふえる');
  assert.equal(timeline(c.segs.C.parts[dr]).filter((e) => e.drum === 's').length, 0, 'C は スネア なし');
  assert.equal(C13B_CHORDS.dusk.C[1], 'C', 'ナポリの 和音');
});

test('第4部 F 第2章 第2幕: 灯りの都は きらきら（16分）・かべの 外（C）は きらきらが 止まり 短調・たいこ 小さく', () => {
  const c = compileTrack(_TRACKS.c13_lamp);
  const mb = partOf(c, 'musicbox');
  const dr = c.parts.findIndex((p) => p.drums);
  assert.equal(c.parts[0].inst, 'brass');
  assert.ok(SPARKLE.includes(':1?'));
  for (const nm of ['A', 'B', 'A2']) assert.ok(voicedIn(c, nm, mb).filter((e) => e.len === 1).length >= 40, `${nm}: きらきら`);
  assert.equal(voicedIn(c, 'C', mb).length, 0, 'かべの 外は きらきら なし');
  assert.equal(C13B_CHORDS.lamp.C[0], 'C#m');
  const hits = (nm) => timeline(c.segs[nm].parts[dr]).filter((e) => e.drum && e.drum !== 'r').length;
  assert.ok(hits('C') * 2 < hits('A'), `たいこ 小さく ${hits('C')} / ${hits('A')}`);
});

test('第4部 F 第2章 第2幕: 伯爵の 城は 上の 階ほど 楽器が ふえる（3階・4階・塔の 上 つき）・オルガンと はじく 音', () => {
  const tr = _TRACKS.c13_castle;
  const c = compileTrack(tr);
  assert.equal(c.parts[c.parts.findIndex((p) => p.role === 'lead')].inst, 'organ');
  const voiced = (p) => (p.drums ? 'drums' : p.inst);
  const onAt = (v) => new Set(c.parts.filter((p) => (p.minI ?? 0) <= v + 1e-9).map(voiced));
  for (const n of [3, 4, 5]) {
    // 5 … 4階 ＋ 塔の 上（top）
    const maps = Array.from({ length: n }, (_, i) => ({ id: n === 5 && i === 4 ? 'c13b_castle_top' : `c13b_castle_${i + 1}`, kind: 'dungeon', bgm: 'c13_castle' }));
    const idx = buildFloorIndex(maps);
    const lv = maps.map((m) => { const fl = idx.get(m.id); return depthIntensity(fl.floor, fl.floors); });
    assert.equal(lv[0], 0.4, `${n}: 1階（入り口）`);
    assert.equal(lv.at(-1), 1, `${n}: いちばん 上`);
    const sets = lv.map(onAt);
    assert.deepEqual([...sets[0]].sort(), ['bass', 'organ', 'pluck'], `${n}: 1階`);
    assert.equal(sets.at(-1).size, c.parts.length, `${n}: いちばん 上は ぜんぶ`);
    for (let i = 1; i < n; i++) {
      for (const x of sets[i - 1]) assert.ok(sets[i].has(x), `${n}: ${i + 1}階で ${x} が へった`);
      if (n <= 4) assert.ok(sets[i].size > sets[i - 1].size, `${n}: ${i + 1}階で ふえる`);
    }
  }
  let prevSet = new Set();
  for (const layer of CASTLE_LAYERS) {
    const on = onAt(layer.intensity);
    assert.deepEqual([...on].filter((x) => !prevSet.has(x)).sort(), [...layer.add].sort(), `${layer.floor}階`);
    prevSet = on;
  }
  // はじく 音は 8分（チェンバロの ように）
  assert.equal(HARPSI.split(' ').length, 8);
  assert.deepEqual([...new Set(voicedIn(c, 'A', partOf(c, 'pluck')).map((e) => e.len))], [2]);
  // じっさいに 鳴らして: 1階は たいこ・弦・ベル なし。ふしは 同じ
  const sec = formSec(c, c.form);
  const lo = run('c13_castle', { intensity: 0.4 }, sec - 0.5).log;
  const hi = run('c13_castle', { intensity: 1 }, sec - 0.5).log;
  assert.ok(!lo.some((x) => x.kind === 'd'), '1階: たいこ なし');
  assert.ok(!lo.some((x) => x.inst === 'strings' || x.inst === 'bell'), '1階: 弦・ベル なし');
  assert.ok(hi.some((x) => x.kind === 'd') && hi.some((x) => x.inst === 'strings') && hi.some((x) => x.inst === 'bell'), 'いちばん 上: ぜんぶ');
  const mel = (log) => log.filter((x) => x.inst === 'organ').map((x) => `${x.t.toFixed(3)}:${x.f.toFixed(1)}`);
  assert.deepEqual(mel(lo), mel(hi), 'ふしは 同じ');
  assert.equal(formOfPhase(c, 2), c, '城は だんで 形が かわらない');
});

test('第4部 F 第2章 第2幕: 中ボスの 短い 曲（ビリビリ・HP 半分で ふつうの だん）', () => {
  const c = compileTrack(_TRACKS.c13_franken);
  assert.deepEqual(c.form, ['intro', 'A', 'B']);
  assert.equal(c.phaseForms.length, 0, 'だんの 形は ふつうの しくみ');
  const zp = partOf(c, 'chip_thin');
  assert.ok(ZAP.startsWith('0:1 2:1'));
  assert.deepEqual([...new Set(voicedIn(c, 'A', zp).map((e) => e.len))], [1], 'ビリビリ（16分）');
  assert.ok(voicedIn(c, 'B', zp).length >= voicedIn(c, 'A', zp).length * 2, 'かみなりを ためると ふえる');
  // のっし のっし（A の ベースは 強拍だけ）
  const bass = c.parts.findIndex((p) => p.role === 'bass');
  for (const e of voicedIn(c, 'A', bass)) assert.equal(e.t % 8, 0);
  const plain = (hp) => battlePhase({ boss: true, enemies: [{ side: 'enemy', alive: true, boss: true, species: 'x', hp, maxHp: 1000 }] });
  assert.deepEqual([plain(900), plain(400)], [0, 1]);
  assert.ok(run('c13_franken', { pinch: true }, 4).log.some((x) => x.inst === 'chip_arp'), 'ピンチ');
  assert.equal(battleBgm({ snapBgm: 'c13_franken', boss: true, mapId: 'c13b_castle_2' }), 'c13_franken');
});

test('第4部 F 第2章 第2幕: ボスは 3/4 の ワルツ（ズン・チャッ・チャッ）・こうもりの 間（だん 4〜7）は こうもりの 形・HP で テンポと キー', () => {
  const tr = _TRACKS.c13_dracul;
  const c = compileTrack(tr);
  assert.equal(c.bar, 12);
  assert.equal(c.parts[0].inst, 'saw_lead');
  const bass = c.parts.findIndex((p) => p.role === 'bass');
  const st = partOf(c, 'strings');
  const mb = partOf(c, 'musicbox');
  // ズン（ベースは 1拍め だけ）・チャッ チャッ（弦は 2拍め・3拍め）
  assert.equal(WALTZ.bass, '1:4! r:8');
  for (const e of voicedIn(c, 'A', bass)) assert.equal(e.t % 12, 0, 'ズン は 1拍め');
  for (const e of voicedIn(c, 'A', st)) assert.ok(e.t % 12 === 4 || e.t % 12 === 8, 'チャッ は 2・3拍め');
  assert.ok(voicedIn(c, 'A', st).filter((e) => e.stac).length >= 32, 'チャッ は 短く');
  // だん 0〜3 ＝ ワルツ・4〜7 ＝ こうもりの 形
  assert.equal(DRACUL_SWARM_PHASE, SWARM_PHASE);
  assert.equal(tr.phases.length, 8);
  assert.ok(MAX_PHASE >= 7);
  for (let n = 0; n < 4; n++) assert.equal(formOfPhase(c, n), c, `だん ${n}: ワルツ`);
  for (let n = 4; n < 8; n++) {
    assert.deepEqual(formOfPhase(c, n).form, BAT_FORM, `だん ${n}: こうもり`);
    assert.equal(formOfPhase(c, n).loopFrom, 0);
    // こうもりの 形は 同じ HP の だんの テンポと キー
    assert.equal(phaseOf(c, n).tempo, phaseOf(c, n - 4).tempo);
    assert.equal(phaseOf(c, n).transpose, phaseOf(c, n - 4).transpose);
  }
  for (let n = 1; n < 4; n++) assert.ok(phaseOf(c, n).tempo > phaseOf(c, n - 1).tempo, `だん ${n}: テンポが 上がる`);
  assert.equal(phaseOf(c, 1).transpose, 0, 'HP 半分では キーは そのまま');
  assert.ok(phaseOf(c, 2).transpose > 0);
  // こうもりの 形: チャッ チャッ なし・はばたき（16分）・ベースが 8分・ふしは 短い キイキイ
  for (const nm of BAT_FORM) {
    assert.equal(voicedIn(c, nm, st).length, 0, `${nm}: ワルツの きざみ なし`);
    assert.ok(voicedIn(c, nm, mb).filter((e) => e.len === 1).length >= 90, `${nm}: はばたき`);
    assert.deepEqual([...new Set(voicedIn(c, nm, bass).map((e) => e.len))], [2], `${nm}: ベースが 8分`);
  }
  assert.equal(WINGS.split(' ').length, 12);
  const lead = c.parts.findIndex((p) => p.role === 'lead');
  const shortRate = (nm) => { const v = voicedIn(c, nm, lead); return v.filter((e) => e.len <= 2).length / v.length; };
  assert.ok(shortRate('bat') > 0.9 && shortRate('A') < 0.3, `キイキイ ${shortRate('bat')} / ${shortRate('A')}`);
  // じっさいに 鳴らして: だん 4 は はじめから こうもり（キイキイ）・だん 2 は キーが 上がる
  const first = (ph) => run('c13_dracul', { phase: ph }, 2).log.filter((x) => x.inst === 'saw_lead')[0].f;
  assert.ok(first(4) > first(0), 'こうもりの 形は 高い キイキイから');
  assert.ok(first(6) > first(4), 'だん 6 は 半音 上');
  assert.ok(run('c13_dracul', { pinch: true }, 4).log.some((x) => x.inst === 'chip_arp'), 'ピンチ');
  // 決まった 戦いの 曲（B班が snap.bgm に 書く）は そのまま・ふつうの 戦いは 第4部の 戦い
  assert.equal(battleBgm({ snapBgm: 'c13_dracul', boss: true, mapId: 'c13b_castle_top' }), 'c13_dracul');
  for (const m of ['c13b_field', 'c13b_town', 'c13b_village', 'c13b_castle_1', 'c13b_castle_4']) {
    assert.ok(isPart4Map(m), m);
    assert.equal(battleBgm({ snapBgm: 'battle', mapId: m, has: (t) => !!_TRACKS[t] }), 'battle4', m);
  }
});

test('第4部 F 第2章 第2幕: こうもりの しるし（batForm）で 送る だんが ＋4・もどると HP の だんへ（ほかの ボスは かわらない）', () => {
  assert.deepEqual(SWARM_KEYS, ['batForm']);
  assert.ok(!FORM_KEYS.includes('batForm'), 'HP の だんを 上げる しるしでは ない');
  const body = (hp, extra = {}) => ({ side: 'enemy', alive: true, boss: true, species: 'x', hp, maxHp: 1000, ...extra });
  assert.equal(swarmOn([body(900)]), false);
  assert.equal(swarmOn([body(900, { batForm: true })]), true);
  assert.equal(swarmOn([body(900, { batForm: 1 })]), true);
  assert.equal(swarmOn([body(900, { batForm: 0 })]), false);
  assert.equal(swarmOn([body(900, { batForm: false })]), false);
  assert.equal(swarmOn([{ side: 'ally', batForm: true }]), false, '味方は 見ない');
  // 本体が かくれて（alive: false）、こうもりの 方に しるしが あっても よい
  assert.equal(swarmOn([body(900, { alive: false }), { side: 'enemy', alive: true, species: 'bat', hp: 10, maxHp: 10, batForm: true }]), true);
  assert.deepEqual([0, 1, 2, 3].map((n) => swarmPhase(n, true)), [4, 5, 6, 7]);
  assert.deepEqual([0, 1, 2, 3].map((n) => swarmPhase(n, false)), [0, 1, 2, 3]);
  // 戦いの 間 まいフレーム（SceneAudio.battleTick）: こうもり → だん 4・本体 → 0・HP 半分 → 1・こうもり → 5
  const log = [];
  const au = { music: { id: 'c13_dracul' }, setPhase: (x) => log.push(x), setPinch: () => {}, setTimeOfDay: () => {}, setIntensity: () => {}, playAmbience: () => {}, stopAmbience: () => {} };
  const sa = new SceneAudio(au, { tracks: _TRACKS });
  sa.battleStart();
  const ally = { side: 'ally', alive: true, hp: 100, maxHp: 100 };
  const tick = (e) => sa.battleTick({ combatants: [ally, e], boss: true });
  tick(body(900));
  tick(body(900, { batForm: true }));
  tick(body(900));
  tick(body(400));
  tick(body(400, { batForm: true }));
  tick(body(450));
  assert.deepEqual(log, [0, 4, 0, 1, 5, 1], 'HP の だんは 下がらない・こうもりの 間だけ ＋4');
  // しるしの ない ボスは 今までと 同じ
  const log2 = [];
  const sa2 = new SceneAudio({ ...au, music: { id: 'c13_grincho' }, setPhase: (x) => log2.push(x) }, { tracks: _TRACKS });
  sa2.battleStart();
  sa2.battleTick({ combatants: [ally, body(900)], boss: true });
  sa2.battleTick({ combatants: [ally, body(400)], boss: true });
  assert.deepEqual(log2, [0, 1]);
});

test('第4部 F 第2章 第2幕: 星見の 時間は くり返さない（おわると 止まる）・星が またたく・やさしい', () => {
  for (const id of ONCE) {
    const c = compileTrack(_TRACKS[id]);
    const sec = formSec(c, c.form);
    const log = run(id, {}, sec * 2 + 2).log;
    const end = Math.max(...log.map((x) => x.t));
    assert.ok(end < sec + 0.01, `${id}: くり返さない ${end.toFixed(2)} / ${sec.toFixed(2)}`);
    assert.equal(formOfPhase(c, 2), c, `${id}: だんで 形が かわらない`);
  }
  const c = compileTrack(_TRACKS.c13_stars);
  assert.deepEqual(c.form, ['intro', 'A', 'B']);
  assert.equal(c.parts[0].inst, 'bell');
  assert.ok(TWINKLE.split(' ').length >= 6);
  const mb = partOf(c, 'musicbox');
  assert.ok(voicedIn(c, 'B', mb).length > voicedIn(c, 'A', mb).length, '星が ふえる');
  // たいこは 小さく（スネア なし）
  const dr = c.parts.findIndex((p) => p.drums);
  for (const nm of c.form) assert.equal(timeline(c.segs[nm].parts[dr]).filter((e) => e.drum === 's').length, 0, `${nm}: スネア なし`);
});

test('第4部 F 第2章 第2幕: 前の音 用の ch・今まで の 曲は 変わって いない', () => {
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.ch.length, tr.parts.length, id);
    for (const ch of tr.ch) for (const t of ch.n.split(/\s+/)) assert.match(t, ch.drums ? /^[kshr]:\d+$/ : /^(r|[A-G][#b]?\d):\d+$/, `${id}: ${t}`);
    const total = (ch) => ch.n.split(/\s+/).reduce((a, t) => a + Number(t.split(':')[1]), 0);
    assert.equal(new Set(tr.ch.map(total)).size, 1, `${id}: 前の音の チャンネルの 長さ`);
    assert.equal(legacyChannels(tr).ch, tr.ch, id);
  }
  for (const T of [C12A_TRACKS, C12D_TRACKS, C13A_TRACKS]) {
    for (const id of Object.keys(T)) {
      assert.ok(!(id in C13B_TRACKS), id);
      assert.equal(_TRACKS[id].parts, T[id].parts, id);
    }
  }
  for (const id of ['title', 'town', 'field', 'battle', 'boss', 'battle4', 'c9b_village', 'kumoi_dusk']) {
    assert.ok(!(id in C13B_TRACKS), id);
    assert.ok(_TRACKS[id], id);
  }
  for (const id of ['c13_dusk', 'c13_lamp']) assert.equal(formOfPhase(compileTrack(_TRACKS[id]), 2), compileTrack(_TRACKS[id]), id);
});
