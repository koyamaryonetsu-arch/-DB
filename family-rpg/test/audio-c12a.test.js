// 第4部 F班: 第4部 第1章 第1幕「流れついた手紙」の 曲（audio-c12a.js）
//   6曲が ある・id が 約束どおり・区切りの 長さ・ひとまわりの 秒・音の 高さ・強拍の ぶつかり・大きさの そろえ・名前（ネタバレなし）・
//   題の 曲と 船出の 曲が 海の 向こうの ふしで 始まる・港町が 6/8・うもれた 船が 階で 楽器が ふえる・2人組の 名のりと ずっこけ・
//   大ダコの 曲が 2人組の 名のりを 使う・今の 曲が かわって いない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import {
  C12A_TRACKS, C12A_IDS, C12A_LINES, C12A_CHORDS, SEA_MOTIF, SHIP_LAYERS, POCKET_NAME, POCKET_FALL, LEGS, WAVE, PORT_HAMMER,
} from '../public/js/client/audio-c12a.js';
import { C11D_TRACKS } from '../public/js/client/audio-c11d.js';
import { compileTrack, legacyChannels, midiOf, MusicEngine, parseNotes, formOfPhase } from '../public/js/client/music-engine.js';
import { INSTRUMENTS } from '../public/js/client/music-inst.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import {
  battleBgm, isPart3Track, isPart3Map, isPart2Map, isPart4Track, isPart4Map, buildFloorIndex, depthIntensity, PART4_BATTLE,
} from '../public/js/client/audio-scene.js';

const IDS = ['c12_title', 'c12_port', 'c12_ship_dungeon', 'c12_pocket', 'c12_boss', 'c12_launch'];
// 第4部の ふつうの 戦い（Z班の わくの PART4_BATTLE）も この ファイルで 作る
const ALL = [...IDS, 'battle4'];
const secOf = (c, nm) => (c.segs[nm].steps * 60) / (c.segs[nm].bpm || c.bpm) / 4;
const formSec = (c, form, from = 0) => form.slice(from).reduce((a, n) => a + secOf(c, n), 0);
const notesOf = (evs) => evs.filter((e) => e.f).map((e) => Math.round(midiOf(e.f)));
const lineNotes = (list) => notesOf(parseNotes([list].flat().join(' ')));
const pcOf = (m) => ((m % 12) + 12) % 12;
const timeline = (p) => {
  let t = 0;
  return p.map((e) => { const o = { t, len: e.len, m: e.f ? Math.round(midiOf(e.f)) : null, acc: e.acc, drum: e.drum, fs: e.fs }; t += e.len; return o; });
};
const partOf = (c, inst) => c.parts.findIndex((p) => p.inst === inst);

// ───── 小さな にせの AudioContext（audio-c11c.test.js と 同じ）─────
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

test('第4部 F: 6曲（約束の id）が 区切りで 書いて あり、ゲームの 曲に 入って いる・名前（ネタバレなし）・大きさの そろえ・漢字の 調べ', () => {
  assert.deepEqual(C12A_IDS, ALL);
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.parts, C12A_TRACKS[id].parts, `${id}: 入って いる`);
    assert.ok(tr.sections && tr.form, id);
    assert.ok(TRACK_IDS.includes(id), id);
    assert.ok(isPart4Track(id), `${id}: 第4部の 曲`);
    assert.ok(!isPart3Track(id), `${id}: 第3部の 曲では ない`);
    const name = TRACK_NAMES[id];
    assert.ok(name, `${id}: 名前`);
    assert.deepEqual(checkText(name).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s/.test(name), `${id}: スペース なし`);
    assert.ok(Number.isFinite(TRACK_TRIM[id]) && Math.abs(TRACK_TRIM[id]) <= 3, `${id}: 大きさの そろえ ${TRACK_TRIM[id]}`);
    // わる者・ボス・人の 名前・もとの 作品・この あとの 話（うずを まわす 者・魔女・博士・ダム）は 出さない
    assert.ok(!/ポケット|ムーサ|コージ|ニャンジ|ロケット|ねこ|ネコ|猫|タコ|たこ|蛸|オルカ|ガモン|ウズーラ|魔女|ワイダム|博士|ダム|うず|渦|水の国|王国|大陸|手紙/.test(name), `${id}: ネタバレ ${name}`);
    assert.ok(tr.night && !Object.keys(tr.night).length, `${id}: 夜の 楽器の かえは しない`);
    assert.ok(!_TRACKS[id].once && _TRACKS[id].loopFrom >= 1, `${id}: 繰り返す`);
  }
  // 第4部の ふつうの 戦い
  assert.equal(PART4_BATTLE, 'battle4');
  assert.equal(_TRACKS.battle4.parts, C12A_TRACKS.battle4.parts);
  assert.equal(TRACK_NAMES.battle4, '戦い・その4');
  assert.ok(Number.isFinite(TRACK_TRIM.battle4) && Math.abs(TRACK_TRIM.battle4) <= 3, `battle4: 大きさの そろえ ${TRACK_TRIM.battle4}`);
  assert.ok(!_TRACKS.battle4.once && _TRACKS.battle4.loopFrom >= 1);
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length, '名前が 重ならない');
  assert.ok(gameFiles().some((f) => f.endsWith('public/js/client/audio-c12a.js')), '漢字の 調べに 入って いる');
});

test('第4部 F: 区切りの 長さ・ひと周りの 秒・区切りごとに ちがう', () => {
  const range = {
    c12_title: [50, 80], c12_port: [45, 80], c12_ship_dungeon: [55, 85], c12_pocket: [45, 70], c12_boss: [40, 70], c12_launch: [50, 80], battle4: [40, 70],
  };
  for (const id of ALL) {
    const c = compileTrack(_TRACKS[id]);
    assert.equal(c.bar, id === 'c12_port' ? 12 : 16, id);
    for (const [nm, s] of Object.entries(c.segs)) {
      const lens = s.parts.map((p) => p.reduce((a, e) => a + e.len, 0));
      assert.ok(lens.every((l) => l === s.steps), `${id} ${nm}: ${lens.join(',')}`);
      assert.equal(s.steps % c.bar, 0, `${id} ${nm}`);
      assert.ok(s.parts.some((p) => p.some((e) => e.f > 0)), `${id} ${nm}: 音が ある`);
    }
    const [lo, hi] = range[id];
    const sec = formSec(c, c.form, c.loopFrom);
    assert.ok(sec >= lo && sec <= hi, `${id}: 一回り ${sec.toFixed(1)} 秒`);
    const loopNames = c.form.slice(c.loopFrom);
    const sig = (nm) => c.parts.map((p, i) => JSON.stringify(c.segs[nm].parts[i].slice(0, 24))).join('|');
    assert.equal(new Set(loopNames.map(sig)).size, new Set(loopNames).size, `${id}: 区切りが ちがう`);
  }
});

test('第4部 F: テンポ・パートは 5つまで・楽器・音の 高さの はんい・とびすぎない', () => {
  const range = {
    c12_title: [92, 108], c12_port: [104, 120], c12_ship_dungeon: [76, 92], c12_pocket: [132, 148], c12_boss: [152, 172], c12_launch: [112, 128], battle4: [160, 176],
  };
  for (const id of ALL) {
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
    // 1小節 いじょう 休んだ あとは 新しい ふし。区切りを またいでも（form の じゅん・くり返しの もどりも）見る
    const order = [...c.form, ...c.form.slice(c.loopFrom ?? c.form.length)];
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
});

// 強拍（4/4 は 小節の 頭と まん中・6/8 は 1つめと 2つめの 付点4分）: メロディと ベースが 短2度・増4度・長7度で ぶつからない。
//   強拍で 鳴る パートどうしが 短2度（と 1オクターブ上）で にごらない
test('第4部 F: 強拍で ぶつからない・にごらない（0こ）', () => {
  for (const id of ALL) {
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
    assert.ok(n >= 40, `${id}: 強拍が すくない ${n}`);
    assert.deepEqual(bad, [], id);
  }
});

test('第4部 F: 題の 曲と 船出の 曲は 海の 向こうの ふし（主音 → 5度 → 6度）で 始まる・題は ブラス・題の イントロは オルゴールが のぼる', () => {
  const head = (list) => { const ns = lineNotes(list[0]).slice(0, 3); return ns.map((m) => m - ns[0]); };
  assert.deepEqual(SEA_MOTIF, [0, 7, 9]);
  assert.deepEqual(head(C12A_LINES.titleA), SEA_MOTIF, '題');
  assert.deepEqual(head(C12A_LINES.titleA2), SEA_MOTIF, '題 A2');
  assert.deepEqual(head(C12A_LINES.launchA), SEA_MOTIF, '船出');
  assert.deepEqual(head(C12A_LINES.launchA2), SEA_MOTIF, '船出 A2');
  // 主音: 題は レ（ニ長調）・船出は ソ（ト長調）
  assert.equal(pcOf(lineNotes(C12A_LINES.titleA[0])[0]), 2);
  assert.equal(pcOf(lineNotes(C12A_LINES.launchA[0])[0]), 7);
  const t = compileTrack(_TRACKS.c12_title);
  assert.equal(t.parts[0].inst, 'brass');
  // 雲が ひらく: イントロの オルゴールは 16こ ずっと 上がる
  const mb = partOf(t, 'musicbox');
  const rise = notesOf(t.segs.intro.parts[mb]);
  assert.equal(rise.length, 16);
  for (let i = 1; i < rise.length; i++) if (i % 8) assert.ok(rise[i] > rise[i - 1], `のぼる ${rise}`);
  // A・A2 は 主和音（D）で おわる・いちばん 高い 所は B の ソ
  assert.equal(C12A_CHORDS.title.A.at(-1), 'D');
  assert.equal(C12A_CHORDS.title.A2.at(-1), 'D');
  assert.equal(Math.max(...lineNotes(C12A_LINES.titleB)), 91);
  // 船出の 波（0 1 2 3 2 1 …）・C は 水平線（たいこ 小さく ＝ キック・スネアに 強い しるし なし）
  const l = compileTrack(_TRACKS.c12_launch);
  assert.equal(WAVE, '0:2 1:2 2:2 3:2 2:2 1:2 0:2 1:2');
  const dr = l.parts.findIndex((p) => p.drums);
  assert.ok(!timeline(l.segs.C.parts[dr]).some((e) => e.drum === 's'), '水平線に スネアなし');
  assert.ok(timeline(l.segs.A.parts[dr]).some((e) => e.drum === 's'), 'A は スネア');
});

test('第4部 F: カモメ港の 町は 6/8（1小節 12）・ブン・チャッ・船大工の トン・カン（B）', () => {
  const c = compileTrack(_TRACKS.c12_port);
  assert.equal(c.bar, 12);
  assert.equal(c.parts[0].inst, 'flute');
  // ベースは 1つめと 2つめの 付点4分の 頭だけ（A）
  const bass = c.parts.findIndex((p) => p.role === 'bass');
  const bt = timeline(c.segs.A.parts[bass]).filter((e) => e.m !== null);
  assert.ok(bt.every((e) => e.t % 6 === 0), 'ブン・チャッ');
  assert.equal(bt.length, 16);
  // B は トン・カン（リムと 高い タム）が 1小節に 5つ
  const dr = c.parts.findIndex((p) => p.drums);
  const hits = timeline(c.segs.B.parts[dr]).filter((e) => e.t < 12 && ['R', 'rim', 'th'].includes(e.drum));
  assert.equal(hits.length, 5, `トン・カン ${hits.map((e) => e.drum)}`);
  assert.ok(PORT_HAMMER.includes('th:2'));
  // ヘ長調で 始まり ヘ長調で おわる
  assert.equal(C12A_CHORDS.port.A[0], 'F');
  assert.equal(C12A_CHORDS.port.A2.at(-1), 'F');
  assert.equal(pcOf(lineNotes(C12A_LINES.portA2).at(-1)), 5);
});

test('第4部 F: 砂に うもれた 船は ダンジョンの 深さ（1〜4階）で 楽器が ふえる（ふし・形は 同じ）', () => {
  // 4階の ダンジョン（A班が c12a_ship_b1〜b4 の 名前で 作る 時）→ 強さ 0.4・0.6・0.8・1
  const maps = [1, 2, 3, 4].map((n) => ({ id: `c12a_ship_b${n}`, kind: 'dungeon', bgm: 'c12_ship_dungeon' }));
  const idx = buildFloorIndex(maps);
  const want = SHIP_LAYERS.map((x) => x.intensity);
  assert.deepEqual(maps.map((m) => { const f = idx.get(m.id); return depthIntensity(f.floor, f.floors); }), want);
  const tr = _TRACKS.c12_ship_dungeon;
  const c = compileTrack(tr);
  const voiced = (p) => (p.drums ? 'drums' : p.inst);
  let prevSet = new Set();
  for (const layer of SHIP_LAYERS) {
    const on = new Set(c.parts.filter((p) => (p.minI ?? 0) <= layer.intensity + 1e-9).map(voiced));
    const added = [...on].filter((x) => !prevSet.has(x)).sort();
    assert.deepEqual(added, [...layer.add].sort(), `${layer.floor}階`);
    prevSet = on;
  }
  // じっさいに 鳴らして: 1階は ベルも たいこも 鳴らない・4階は 鳴る。ふし（笛）は 同じ
  const sec = formSec(c, c.form);
  const lo = run('c12_ship_dungeon', { intensity: 0.4 }, sec - 0.5).log;
  const hi = run('c12_ship_dungeon', { intensity: 1 }, sec - 0.5).log;
  assert.ok(!lo.some((x) => x.kind === 'd'), '1階: たいこ なし');
  assert.ok(!lo.some((x) => x.inst === 'bell' || x.inst === 'pad'), '1階: ベル・のばし なし');
  assert.ok(hi.some((x) => x.kind === 'd') && hi.some((x) => x.inst === 'bell') && hi.some((x) => x.inst === 'pad'), '4階: ぜんぶ');
  const fl = (log) => log.filter((x) => x.inst === 'flute').map((x) => `${x.t.toFixed(3)}:${x.f.toFixed(1)}`);
  assert.deepEqual(fl(lo), fl(hi), 'ふしは 同じ');
  // なぞめいた: フリギアの ファ（F の 和音）が A に 2つ
  assert.equal(C12A_CHORDS.ship.A.filter((x) => x === 'F').length, 2);
  assert.equal(C12A_CHORDS.ship.A[0], 'Em');
});

test('第4部 F: 2人組の 曲は ぬき足（スタッカート）→ 名のり（変ロ長調・ブラス）→ ずっこけ（半音ずつ 12こ 落ちて ドテッ）', () => {
  const c = compileTrack(_TRACKS.c12_pocket);
  const lead = c.parts.findIndex((p) => p.role === 'lead');
  // A は スタッカートが 多い（音の 半分 いじょう）
  const a = parseNotes(C12A_LINES.pocketA.join(' ')).filter((e) => e.f);
  assert.ok(a.filter((e) => e.stac).length >= a.length / 2, `スタッカート ${a.filter((e) => e.stac).length}/${a.length}`);
  // B の はじめの 3小節は 名のり（変ロ長調の 和音）
  assert.deepEqual(C12A_LINES.pocketB.slice(0, 3), POCKET_NAME);
  assert.deepEqual(C12A_CHORDS.pocket.B.slice(0, 3), ['Bb', 'Eb', 'Bb']);
  // 名のりの 合いの手は ブラス（B の 小節ごとに 3つ）
  const br = partOf(c, 'brass');
  const bt = timeline(c.segs.B.parts[br]).filter((e) => e.m !== null);
  assert.equal(bt.length, 8 * 3);
  // ずっこけ: C の さいごの 小節は レ（D6）から 半音ずつ 12こ 落ちて、さいごに 下の レ（D5）
  assert.equal(C12A_LINES.pocketC.at(-1), POCKET_FALL);
  const fall = lineNotes(POCKET_FALL);
  assert.equal(fall.length, 13);
  for (let i = 1; i < fall.length; i++) assert.equal(fall[i], fall[i - 1] - 1, `半音 ${fall}`);
  assert.equal(fall[0] - fall.at(-1), 12);
  // ドテッ（さいごの 2つの 音の 所で キックと スネアが いっしょ ＋ ブラスの 和音）
  const dr = c.parts.findIndex((p) => p.drums);
  const last = timeline(c.segs.C.parts[dr]).filter((e) => e.t >= 7 * 16 + 12 && e.drum);
  assert.deepEqual(last.map((e) => e.drum), ['k', 's']);
  assert.ok(timeline(c.segs.C.parts[br]).some((e) => e.m !== null && e.t === 7 * 16 + 12), 'ブラスの ドテッ');
  assert.equal(c.parts[lead].inst, 'lead');
  assert.ok(_TRACKS.c12_pocket.pinch, 'ピンチ');
});

test('第4部 F: 大ダコの 曲は ニ短調・足（4つの 音を くり返す）・C で 2人組の 名のりを 使う・ボスの だんで キーと テンポが 上がる', () => {
  const c = compileTrack(_TRACKS.c12_boss);
  assert.equal(C12A_CHORDS.boss.A[0], 'Dm');
  // C の はじめの 3小節は 2人組の 名のりと 同じ（音も 長さも）
  assert.deepEqual(C12A_LINES.bossC.slice(0, 3), POCKET_NAME);
  // 足: はじく 音が A の 1小節で 8つ・4つの ちがう 音
  const pl = partOf(c, 'pluck');
  const bar1 = timeline(c.segs.A.parts[pl]).filter((e) => e.m !== null && e.t < 16);
  assert.equal(bar1.length, 8);
  assert.equal(new Set(bar1.map((e) => e.m)).size, 4);
  assert.equal(LEGS.split(' ').length, 8);
  // だん 1（HP 半分）で キーが 上がる・ピンチの 重ね
  const p0 = run('c12_boss', { phase: 0 }, 3).log.filter((x) => x.inst === 'brass');
  const p1 = run('c12_boss', { phase: 1 }, 3).log.filter((x) => x.inst === 'brass');
  assert.ok(p0.length && p1.length);
  assert.ok(p1[0].f > p0[0].f, 'キーが 上がる');
  const pin = run('c12_boss', { pinch: true }, 4).log.filter((x) => x.inst === 'chip_arp');
  assert.ok(pin.length > 0, 'ピンチ');
});

test('第4部 F: 第4部の 場所と 曲の 見分け・戦いの 曲（今の まま）・前の音 用の ch・今まで の 曲は 変わって いない', () => {
  for (const id of ['c12a_port', 'c12a_ship_b1', 'c13_x', 'c14_y']) {
    assert.ok(isPart4Map(id), id);
    assert.ok(!isPart3Map(id), id);
    assert.ok(!isPart2Map(id), id);
  }
  for (const id of ['c11d_tower', 'c9a_forest', 'sea', 'c1_x']) assert.ok(!isPart4Map(id) && !isPart4Track(id), id);
  // 第4部の マップの ふつうの 戦いは、第4部の 戦いの 曲（battle4。Z班の わく）が ない 間は battle（第3部の battle3 には しない）
  assert.equal(battleBgm({ snapBgm: 'battle', mapId: 'c12a_ship_b1', has: (t) => t !== 'battle4' }), 'battle');
  // この 班の battle4 が 入った ので、第4部の マップの ふつうの 戦いは battle4（今の マップは かわらない）
  const has = (t) => !!_TRACKS[t];
  assert.equal(battleBgm({ snapBgm: 'battle', mapId: 'c12a_ship_b1', has }), 'battle4');
  assert.equal(battleBgm({ snapBgm: 'battle', mapId: 'c11d_tower1', has }), 'battle3');
  assert.equal(battleBgm({ snapBgm: 'battle', mapId: 'field', has }), 'battle');
  // 決まった 戦いの 曲（B班が snap.bgm に 書く）は そのまま
  assert.equal(battleBgm({ snapBgm: 'c12_boss', boss: true, mapId: 'c12a_port' }), 'c12_boss');
  assert.equal(battleBgm({ snapBgm: 'c12_pocket', boss: true, mapId: 'c12a_ship_b4' }), 'c12_pocket');
  for (const id of ALL) {
    const tr = _TRACKS[id];
    assert.equal(tr.ch.length, tr.parts.length, id);
    for (const ch of tr.ch) for (const t of ch.n.split(/\s+/)) assert.match(t, ch.drums ? /^[kshr]:\d+$/ : /^(r|[A-G][#b]?\d):\d+$/, `${id}: ${t}`);
    const total = (ch) => ch.n.split(/\s+/).reduce((a, t) => a + Number(t.split(':')[1]), 0);
    assert.equal(new Set(tr.ch.map(total)).size, 1, `${id}: 前の音の チャンネルの 長さ`);
    assert.equal(legacyChannels(tr).ch, tr.ch, id);
  }
  for (const id of [...Object.keys(C11D_TRACKS), 'title', 'sea', 'town', 'forest', 'battle', 'battle2', 'battle3', 'boss', 'c11b_back']) {
    assert.ok(!(id in C12A_TRACKS), id);
    if (C11D_TRACKS[id]) assert.equal(_TRACKS[id].parts, C11D_TRACKS[id].parts, id);
    assert.ok(_TRACKS[id], id);
  }
  // 町・ダンジョン・船出の 曲は だんで 形が かわらない
  for (const id of ['c12_title', 'c12_port', 'c12_ship_dungeon', 'c12_launch']) {
    assert.equal(formOfPhase(compileTrack(_TRACKS[id]), 2), compileTrack(_TRACKS[id]), id);
  }
});

test('第4部 F: 戦い・その4（battle4）は イ短調・サビ C は ハ長調で 海の 向こうの ふし・ボスの だんと ピンチ', () => {
  const c = compileTrack(_TRACKS.battle4);
  assert.equal(C12A_CHORDS.battle4.A[0], 'Am');
  assert.equal(C12A_CHORDS.battle4.C[0], 'C');
  // サビの はじめと 5小節めが 海の 向こうの ふし（ド・ソ・ラ）
  for (const i of [0, 4]) {
    const ns = lineNotes(C12A_LINES.battle4C[i]).slice(0, 3);
    assert.deepEqual(ns.map((m) => m - ns[0]), SEA_MOTIF, `C ${i + 1}小節め`);
    assert.equal(pcOf(ns[0]), 0);
  }
  // 今までの 戦いの 曲と ちがう 調・はやさ（battle ホ短調・battle2 ト短調・battle3 ロ短調）
  assert.ok(!['battle', 'battle2', 'battle3'].some((id) => _TRACKS[id].bpm === _TRACKS.battle4.bpm));
  assert.equal(c.parts[0].role, 'lead');
  const p0 = run('battle4', { phase: 0 }, 3).log.filter((x) => x.inst === c.parts[0].inst);
  const p1 = run('battle4', { phase: 1 }, 3).log.filter((x) => x.inst === c.parts[0].inst);
  assert.ok(p0.length && p1.length && p1[0].f > p0[0].f, 'だんで キーが 上がる');
  assert.ok(run('battle4', { pinch: true }, 4).log.some((x) => x.inst === 'chip_arp'), 'ピンチ');
});
