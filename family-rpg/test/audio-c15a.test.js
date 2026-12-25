// 第5部 F班: 第1章 第1幕「大きな足あと」の 曲（audio-c15a.js）と、第5部の 楽器・太鼓・ふつうの 戦い（battle5）
//   幕が 開くまで 一覧に 出ない・区切りの 長さ・高さ・ぶつかり・名前（ネタバレなし）・今までの 部と 楽器が ちがう・大地の ふし・ドン、ドコ、ドン・
//   野営地は 育つと 楽器が ふえる・貝がらの どうくつは 上ほど 太鼓が 近い・大ヤドカリは 貝の 着がえで 曲が かわる・相棒は いつも 同じ ふしで 気もちだけ かわる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import {
  C15A_MUSIC, C15A_MUSIC_IDS, C15A_LINES, LAND5_MOTIF, BUDDY5_MOTIF, BUDDY5, BUDDY5_MOODS, DONDOKO, CAMP5_LEVELS, CAMP5_LAYERS, SHELL5_LAYERS, HERMIT5_MOTIF,
} from '../public/js/client/audio-c15a.js';
import { PART5_C15A_OPEN, C15A_TRACK_IDS, C15A_CAVE_MAPS, C15A } from '../public/js/shared/maps/c15a-flags.js';
import { compileTrack, midiOf, MusicEngine, parseNotes, formOfPhase, phaseOf, DRUMS, legacyChannels } from '../public/js/client/music-engine.js';
import { INSTRUMENTS } from '../public/js/client/music-inst.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import {
  battleBgm, isPart2Map, isPart4Map, isPart5Map, PART5_BATTLE, SceneAudio, buildFloorIndex, depthIntensity, campIntensity, CAMP5_FLAGS, CAMP5_TRACK, shellPhase,
} from '../public/js/client/audio-scene.js';

const PROMISED = ['c15_title', 'c15_land', 'c15_camp', 'c15_grass', 'c15_shell', 'c15_hermit', 'c15_buddy'];
const IDS = [...PROMISED, 'battle5'];
const L = C15A_LINES;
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

const onAt = (c, v) => c.parts.map((p, i) => i).filter((i) => (c.parts[i].minI ?? 0) <= v + 1e-9);

const drumsIn = (c, nm, d) => c.segs[nm].parts.flatMap((p) => p.filter((e) => e.drum === d)).length;

test('第5部 F 第1章 第1幕: 約束の 7曲 ＋ battle5・幕が 開くまで 一覧に 出ない・名前（ネタバレなし）・大きさの そろえ', () => {
  assert.deepEqual(C15A_MUSIC_IDS, IDS);
  for (const id of PROMISED) assert.ok(C15A_TRACK_IDS.includes(id), `${id}: 物語の 係の 名前と 同じ`);
  for (const id of C15A_TRACK_IDS) assert.ok(_TRACKS[id], `物語が 使う 曲 ${id}`);
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.parts, C15A_MUSIC[id].parts, id);
    assert.equal(TRACK_IDS.includes(id), PART5_C15A_OPEN, id);
    assert.equal(!!tr.once, id === 'c15_title', id);
    const name = TRACK_NAMES[id];
    assert.ok(name && !/\s/.test(name), id);
    assert.deepEqual(checkText(name).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/ドンドコ|鉄|恐竜|卵|ヤドロック|ヤドカリ|足あと|足跡/.test(name), `${id}: ネタバレ ${name}`);
    assert.ok(Math.abs(TRACK_TRIM[id]) <= 3, `${id}: ${TRACK_TRIM[id]}`);
    assert.equal(tr.ch.length, tr.parts.length, id);
    assert.equal(legacyChannels(tr).ch, tr.ch, id);
    for (const ch of tr.ch) for (const t of ch.n.split(/\s+/)) assert.match(t, ch.drums ? /^[kshr]:\d+$/ : /^(r|[A-G][#b]?\d):\d+$/, `${id}: 前の音 ${t}`);
  }
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length);
  assert.ok(gameFiles().some((x) => x.endsWith('public/js/client/audio-c15a.js')));
});

test('第5部 F 第1章 第1幕: 区切りの 長さ・ひと周りの 秒・高さ・とびすぎない・強拍で ぶつからない・つなぎ目', () => {
  const range = { c15_title: [20, 34], c15_land: [70, 95], c15_camp: [60, 85], c15_grass: [50, 70], c15_shell: [65, 90], c15_hermit: [40, 60], c15_buddy: [14, 22], battle5: [36, 56] };
  for (const id of IDS) {
    const c = compileTrack(_TRACKS[id]);
    const bass = c.parts.findIndex((p) => p.role === 'bass');
    const sec = formSec(c, c.form, c.loopFrom ?? 0);
    assert.ok(sec >= range[id][0] && sec <= range[id][1], `${id}: ${sec.toFixed(1)} 秒`);
    assert.ok(c.parts.filter((p) => !p.drums).length <= 6, id);
    const sings = c.parts.map((p, i) => i).filter((i) => !c.parts[i].drums && (c.parts[i].role === 'lead' || ['bell'].includes(c.parts[i].inst)));
    const bad = [];
    for (const [nm, s] of Object.entries(c.segs)) {
      const lens = s.parts.map((p) => p.reduce((a, e) => a + e.len, 0));
      assert.ok(lens.every((l) => l === s.steps) && s.steps % c.bar === 0, `${id} ${nm}: ${lens}`);
      const tl = s.parts.map(timeline);
      for (const i of sings) for (const e of tl[i]) if (e.m !== null && (e.m < 67 || e.m > 93)) bad.push(`${nm} 高さ ${e.m}`);
      for (const e of tl[bass]) if (e.m !== null && (e.m < 31 || e.m > 62)) bad.push(`${nm} ベース ${e.m}`);
      for (let st = 0; st < s.steps; st += 8) {
        const at = tl.map((x, i) => (c.parts[i].drums ? null : x.find((e) => st >= e.t && st < e.t + e.len && e.ms.length)));
        for (const i of sings) if (at[i] && at[bass] && [1, 6, 11].includes(pcOf(at[i].m - at[bass].m))) bad.push(`${nm} ${st} ぶつかり ${at[i].m}/${at[bass].m}`);
        for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (at[i] && at[j]) for (const x of at[i].ms) for (const y of at[j].ms) if ([1, 13].includes(Math.abs(x - y))) bad.push(`${nm} ${st} にごり p${i}/p${j} ${x}/${y}`);
      }
    }
    for (const f of [c, ...(c.phaseForms || []).filter(Boolean)]) for (const i of sings) {
      let prev = null;
      let gap = 0;
      for (const nm of [...f.form, ...(c.once ? [] : f.form.slice(f.loopFrom))]) for (const e of c.segs[nm].parts[i]) {
        if (!e.f) { gap += e.len; continue; }
        const m = Math.round(midiOf(e.f));
        if (prev !== null && gap < c.bar && Math.abs(m - prev) > 12) bad.push(`${nm} とび ${prev}→${m}`);
        prev = m;
        gap = 0;
      }
    }
    assert.deepEqual([...new Set(bad)], [], id);
    if (c.once) continue;
    const total = formSec(c, c.form);
    const log = run(id, {}, total + 8).log;
    assert.ok(longestRest(log.filter((x) => x.t > total - 6), total - 2, total + 3) <= 0.8, `${id}: つなぎ目`);
  }
});

test('第5部 F: 今までの 部と 楽器が ちがう（木の 笛・低い 声・ドンと ドコの 太鼓。弦と オルゴールは つかわない）・大地の ふし・ドン、ドコ、ドン', () => {
  for (const k of ['wood_flute', 'choir']) assert.ok(INSTRUMENTS[k], k);
  for (const d of ['dn', 'dk']) assert.ok(DRUMS.includes(d), d);
  for (const [id, tr] of Object.entries(_TRACKS)) if (!/^c1[5-7][a-d]?(_|$)|^battle5$/.test(id)) assert.ok(!(tr.parts || []).some((p) => ['wood_flute', 'choir'].includes(p.i)), `${id}: 前の 曲は つかって いない`);
  for (const id of IDS) {
    const insts = _TRACKS[id].parts.map((p) => p.i);
    assert.ok(insts.includes('choir'), `${id}: 声`);
    assert.ok(!insts.some((i) => ['strings', 'musicbox', 'pad'].includes(i)), id);
    const c = compileTrack(_TRACKS[id]);
    assert.ok(Object.keys(c.segs).some((nm) => drumsIn(c, nm, 'dn') > 0), `${id}: 大きな 太鼓`);
  }
  assert.deepEqual(parseNotes(DONDOKO).map((e) => [e.drum, e.len]), [['dn', 4], ['dk', 2], ['dk', 2], ['dn', 8]]);
  for (const [k, x] of [['海岸', L.landA], ['草の海', L.grassC], ['野営地', L.campC], ['戦い', L.battleB], ['題', L.titleA]]) assert.deepEqual(head(x.slice(0, 2), 5), LAND5_MOTIF, `${k}: 大地の ふし`);
  // 海岸: はじめは ドン、ドコ、ドン だけ → 木の 笛 → さいごは 声が いっしょに 歌う
  const c = compileTrack(_TRACKS.c15_land);
  const first = run('c15_land', {}, 2.8).log;
  assert.ok(first.every((x) => x.kind === 'd' || x.inst === 'bass'), 'はじめの 1小節は 太鼓');
  assert.deepEqual(notesOf(c.segs.A2.parts[3]).map((m) => m + 12), notesOf(c.segs.A2.parts[0]), '声が 1オクターブ 下で 同じ ふし');
  // 新しい 太鼓も 出だしで「プチッ」と 鳴らない・軽い 設定でも こわれない
  const { eng } = spyEngine();
  const real = new MusicEngine(eng.ctx, eng.ctx.destination, { offline: true, quality: 'light' });
  for (const d of ['dn', 'dk']) real.drum(d, 0, 0.3, eng.ctx.destination);
  for (const k of ['wood_flute', 'choir']) real.voice(220, 0, 1, k, 0.1, eng.ctx.destination);
});

test('第5部 F: 第5部の 場所の ふつうの 戦いは battle5（第2・4部の 場所では ない）', () => {
  assert.equal(PART5_BATTLE, 'battle5');
  for (const m of ['c15a_beach', 'c15a_grass', 'c15a_cave_3', 'c16a_x', 'c17a_x']) {
    assert.ok(isPart5Map(m) && !isPart4Map(m) && !isPart2Map(m, { past: false }), m);
    assert.equal(battleBgm({ snapBgm: 'battle', mapId: m, has: (x) => !!_TRACKS[x] }), 'battle5', m);
    assert.equal(battleBgm({ snapBgm: 'battle', mapId: m, has: () => false }), 'battle');
  }
  assert.equal(battleBgm({ snapBgm: 'battle', mapId: 'c14a_road', has: () => true }), 'battle4');
  assert.equal(battleBgm({ snapBgm: 'c15_hermit', boss: true, mapId: 'c15a_cave_3' }), 'c15_hermit');
});

test('第5部 F 第1章 第1幕: 野営地は 物語が すすむと 楽器が 1つずつ ふえる・貝がらの どうくつは 上ほど 太鼓が 近い', () => {
  const c = compileTrack(_TRACKS.c15_camp);
  const key = (i) => (c.parts[i].drums ? (c.segs.A.parts[i].some((e) => e.drum === 'dn') ? 'drum' : 'claps') : c.parts[i].inst);
  let prev = [];
  CAMP5_LEVELS.forEach((v, n) => { const on = onAt(c, v).map(key); assert.deepEqual(on.filter((x) => !prev.includes(x)).sort(), [...CAMP5_LAYERS[n]].sort(), `${n}`); prev = on; });
  assert.deepEqual(CAMP5_FLAGS, [C15A.hatch, C15A.grass, C15A.mid, C15A.act1]);
  for (let n = 0; n <= 4; n++) assert.equal(campIntensity((f) => CAMP5_FLAGS.slice(0, n).includes(f)), CAMP5_LEVELS[n]);
  for (const area of [CAMP5_TRACK, 'c15_land']) {
    const got = [];
    const sa = new SceneAudio({ music: { id: CAMP5_TRACK }, setIntensity: (v) => got.push(v), setPhase() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
    sa.fieldApply({ areaTrack: area, intensity: area === CAMP5_TRACK ? 0.6 : 1, phase: null, campIntensity: 0.6, tod: 'night', ambience: null });
    assert.deepEqual(got, [0.6], area);
  }
  const s = compileTrack(_TRACKS.c15_shell);
  const idx = buildFloorIndex(C15A_CAVE_MAPS.map((id) => ({ id, kind: 'dungeon', bgm: 'c15_shell' })));
  assert.deepEqual(C15A_CAVE_MAPS.map((id) => depthIntensity(idx.get(id).floor, idx.get(id).floors)), SHELL5_LAYERS.map((x) => x.intensity));
  const kinds = SHELL5_LAYERS.map((x) => run('c15_shell', { intensity: x.intensity }, 30).log);
  assert.deepEqual(kinds.map((l) => l.some((x) => x.d === 'dn')), [false, true, true]);
  assert.deepEqual(kinds.map((l) => l.some((x) => x.inst === 'choir')), [false, false, true]);
  assert.equal(onAt(s, 1).length, s.parts.length);
});

test('第5部 F 第1章 第1幕: 大ヤドカリは 貝の 着がえで 曲の 形が かわる（かがみ ＝ ふしが さかさ・はだか ＝ 低い 音が 消える）', () => {
  const c = compileTrack(_TRACKS.c15_hermit);
  assert.deepEqual(head(L.hermitA[0], 6), HERMIT5_MOTIF);
  // 音階の 上で さかさ（上がる 所は 下がる）
  const dir = (x) => lineNotes(x).slice(1).map((m, i, a) => Math.sign(m - (i ? a[i - 1] : lineNotes(x)[0])));
  assert.deepEqual(dir(L.hermitM[0]), dir(L.hermitA[0]).map((d) => (d ? -d : 0)));
  const foe = (o) => [{ side: 'enemy', species: 'c15a_hermit', ...o }];
  assert.deepEqual([
    shellPhase(0, foe({ shell15: 'stone' })), shellPhase(1, foe({ shell15: 'stone' })), shellPhase(0, foe({ shell15: 'mirror' })), shellPhase(1, foe({ shell15: 'mirror' })),
    shellPhase(1, foe({ shell15: 'mirror', tight15: true })), shellPhase(1, foe({ shell15: 'mirror', naked15: true })),
  ], [0, 1, 2, 3, 4, 5]);
  assert.equal(shellPhase(2, [{ side: 'enemy', species: 'x' }]), null);
  assert.equal(shellPhase(2, [{ side: 'ally', shell15: 'mirror' }]), null);
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((n) => formOfPhase(c, n).form[0]), ['intro', 'intro', 'mirror', 'mirror', 'A2', 'bare']);
  assert.ok(phaseOf(c, 4).tempo > phaseOf(c, 1).tempo && phaseOf(c, 4).transpose > 0);
  const insts = (ph) => new Set(run('c15_hermit', { phase: ph }, 8).log.map((x) => x.inst || x.d));
  assert.ok(insts(2).has('bell') && !insts(2).has('brass'));
  assert.ok(insts(5).has('wood_flute') && !insts(5).has('bass') && !insts(5).has('dn'));
  const log = [];
  const sa = new SceneAudio({ music: { id: 'c15_hermit' }, setPhase: (x) => log.push(x), setPinch() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  sa.battleStart();
  for (const o of [{ shell15: 'stone' }, { shell15: 'stone', tight15: true }, { naked15: true }, { shell15: 'mirror' }]) sa.battleTick({ combatants: [{ side: 'ally', alive: true, hp: 9, maxHp: 9 }, { side: 'enemy', alive: true, boss: true, species: 'c15a_hermit', hp: 900, maxHp: 1000, ...o }], boss: true });
  assert.deepEqual(log, [0, 4, 5, 2]);
});

test('第5部 F 第1章 第1幕: 相棒は いつも 同じ ふし（卵・元気・さびしい・背中に 乗る）・気もちだけ かわる', () => {
  const c = compileTrack(_TRACKS.c15_buddy);
  assert.deepEqual(head(BUDDY5[0], 4), BUDDY5_MOTIF);
  const seg = { egg: [2, 'egg'], genki: [0, 'genki'], sabishii: [0, 'sabi'], ride: [0, 'ride'] };
  for (const [k, [part, nm]] of Object.entries(seg)) {
    assert.deepEqual(notesOf(c.segs[nm].parts[part]), lineNotes(BUDDY5), `${k}: 同じ ふし`);
    assert.ok(formOfPhase(c, BUDDY5_MOODS[k]).form.includes(nm), k);
  }
  assert.deepEqual([c.form, c.loopFrom], [['egg', 'genki'], 1], 'うまれた: 卵 → 元気');
  const bpm = (nm) => c.segs[nm].bpm;
  assert.ok(bpm('sabi') < bpm('genki') && bpm('genki') < bpm('ride'));
  assert.equal(drumsIn(c, 'sabi', 'dn') + drumsIn(c, 'sabi', 'dk'), 0, 'さびしい 時は 足音が ない');
  const low = (nm) => pcOf(notesOf(c.segs[nm].parts[1])[0]);
  assert.deepEqual([low('genki'), low('ride'), low('sabi')], [5, 5, 2], '和音だけ かげる（ファ → レ）');
});
