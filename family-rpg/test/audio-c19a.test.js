// 第6部 第2章 第1幕の 場面の 音（sfx-c19a.js）※ ネタバレ注意: 台本が 使う 名前が ぜんぶ ある・音の 出ない 所でも 落ちない・器の 音の ならび
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SFX_C19A, C19A_SFX_IDS, UTSUWA19 } from '../public/js/client/sfx-c19a.js';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import * as M from '../public/js/client/audio-c19a.js';
import { AWAY6_MOTIF } from '../public/js/client/audio-c18a.js';
import { MusicEngine, compileTrack, midiOf, formOfPhase } from '../public/js/client/music-engine.js';
import { RAIN19, YAMU19, battleRain19, fieldRain19, startRain19, yamuRain19 } from '../public/js/client/music-rain19.js';
import { AMBIENCES } from '../public/js/client/music-amb.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { SceneAudio, land19Intensity, lord18Phase, root19Tags } from '../public/js/client/audio-scene.js';
import { MAPS as ALL } from '../public/js/shared/maps/index.js';
import { buildC19a } from '../public/js/shared/maps/c19a.js';
import { checkText } from '../tools/kanji-check.mjs';

test('第6部 第2章 第1幕: 台本が 使う 音が ぜんぶ あり、音の 出ない 所でも 落ちない', () => {
  const WANT = ['kumu', 'kogu', 'fumu', 'nobiru', 'pon', 'pasha', 'ita', 'hiku', 'zaa', 'neiki', 'gi', 'shizuku', 'tarai', 'nabe', 'wan', 'bin'];
  assert.deepEqual([...C19A_SFX_IDS].sort(), WANT.map((k) => `c19a_${k}`).sort());
  for (const id of C19A_SFX_IDS) SFX_C19A[id]({ ctx: null, noise() {} }, () => {});
});

test('第6部 第2章 第1幕: 器は たらいが いちばん 低く、びんが いちばん 高い。4つとも ちがう 高さ', () => {
  const low = (k) => { const f = []; SFX_C19A[`c19a_${k}`]({ ctx: null, noise() {} }, (x) => f.push(x)); return Math.min(...f); };
  const got = ['tarai', 'nabe', 'wan', 'bin'].map(low);
  assert.deepEqual(got, Object.values(UTSUWA19)); assert.ok(got.every((f, i) => !i || f > got[i - 1] * 1.4));
});

// ───── 曲 ─────
const IDS = M.C19A_MUSIC_IDS, C = Object.fromEntries(IDS.map((id) => [id, compileTrack(_TRACKS[id])]));
const mid = (f) => Math.round(midiOf(f)), secOf = (c, nm) => (c.segs[nm].steps * 60) / (c.segs[nm].bpm || c.bpm) / 4;
const timeline = (p) => { let t = 0; return p.map((e) => { const o = { t, len: e.len, ms: (e.fs || (e.f ? [e.f] : [])).map(mid) }; t += e.len; return o; }); };
const silent = (p) => p.every((e) => !e.f && !e.fs && !e.drum);

test('第6部 第2章 第1幕: 約束の 曲・幕が 開くまで 一覧に 出ない・名前・土地の 楽器・区切りの 長さ・にごらない', () => {
  assert.deepEqual([...IDS].sort(), Object.values(M.C19A_TRACKS).sort());
  for (const id of IDS) {
    const tr = _TRACKS[id], c = C[id], bad = [];
    assert.equal(TRACK_IDS.includes(id), M.C19A_MUSIC_OPEN, id); assert.ok(Math.abs(TRACK_TRIM[id] ?? 0) <= 3.5, id);
    assert.deepEqual(checkText(TRACK_NAMES[id]).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s|雨|種|根|風|息|舟|船|空|晴|舞|芽|実|母|止/.test(TRACK_NAMES[id]), `${id}: ネタバレ`);
    assert.ok(tr.parts.every((p) => p.drums || ['cello', 'strings', 'piano', 'toll', 'pizz', 'glass', 'marimba', 'breath'].includes(p.i)), `${id}: 第6部の 音だけ`);
    assert.ok(!/\bd[nk]:/.test(JSON.stringify(tr.sections)), id);
    for (const [nm, s] of Object.entries(c.segs)) {
      const lens = s.parts.map((p) => p.reduce((a, e) => a + e.len, 0)); assert.ok(lens.every((l) => l === s.steps) && s.steps % c.bar === 0, `${id} ${nm}: ${lens}`);
      const tl = s.parts.map(timeline);
      for (let st = 0; st < s.steps; st += 4) {
        const at = tl.map((x) => x.find((e) => st >= e.t && st < e.t + e.len && e.ms.length));
        at.forEach((a, i) => at.slice(i + 1).forEach((b) => a && b && a.ms.forEach((x) => b.ms.forEach((y) => { if ([1, 13].includes(Math.abs(x - y))) bad.push(`${nm} ${st} ${x}/${y}`); }))));
      }
    }
    assert.deepEqual([...new Set(bad)], [], id);
  }
});

test('第6部 第2章 第1幕: 題の ふしの 形は 1曲に 1か所だけ・さいごの 歌も 元の 音までは 帰らない（二音だけ）', () => {
  for (const id of IDS) {
    let hits = 0;
    for (const s of Object.values(C[id].segs)) s.parts.forEach((p) => { const m = p.filter((e) => e.f).map((e) => mid(e.f)); m.forEach((_, k) => { if (AWAY6_MOTIF.every((x, j) => m[k + j] - m[k] === x)) hits++; }); });
    assert.equal(hits, 1, id);
  }
  const m = C.c19_tooru.segs.A.parts[0].filter((e) => e.f).map((e) => mid(e.f) - 60);
  assert.deepEqual(m, [...AWAY6_MOTIF, 10, 7]);
});

test('第6部 第2章 第1幕: 根の 海は 強さ 0.25 で 低い 弦 一つだけ・種の 島は 強さで 土地の ふしが ふえ、長さが ぜんぶ ちがう', () => {
  const on = (id, l) => C[id].parts.filter((p) => p.minI <= l + 1e-9);
  assert.deepEqual(on('c19_sea', 0.25).map((p) => [p.inst, p.role]), [['cello', 'bass']]); assert.equal(on('c19_sea', 1).length, 5);
  assert.deepEqual([0.25, 0.35, 0.6, 0.8, 1].map((l) => on('c19_tane', l).filter((p) => !['bass', 'strings'].includes(p.role === 'bass' ? 'bass' : p.inst)).length), [1, 2, 3, 4, 5]);
  const lens = Object.values(M.TANE19_LANDS).map((o) => o.line.split(' ').reduce((a, x) => a + parseFloat(x.split(':')[1]), 0)); assert.equal(new Set(lens).size, 5, String(lens));
  assert.deepEqual(['c19a_tane_1', 'c19a_tane_2', 'c19a_tane_3', 'c19a_ame_2', 'c19a_sea'].map(land19Intensity), [0.6, 0.8, 1, 0.5, 1]);
});

test('第6部 第2章 第1幕: 雨の 島の 曲は どの 小節にも ピアノの 休みが ある（雨の 音は 曲に 入れない）', () => {
  const c = C.c19_ame; assert.equal(c.parts[0].inst, 'piano');
  assert.ok(!_TRACKS.c19_ame.parts.some((p) => p.drums || ['breath', 'twig', 'pizz', 'marimba'].includes(p.i)));
  const gap = Object.values(c.segs).flatMap((s) => timeline(s.parts[0])).filter((e) => !e.ms.length).length; assert.ok(gap >= 11, String(gap));
});

test('第6部 第2章 第1幕: 息が 通る 曲は 種の 舞う 絵（58秒）の 秒に 合う', () => {
  const c = C.c19_tooru, s = c.segs.A, T = M.TOORU19; assert.equal(secOf(c, 'A'), T.end); assert.ok(T.end >= 63);
  const starts = s.parts.map((p) => timeline(p).filter((e) => e.ms.length).map((e) => e.t / 4)), all = starts.flat();
  assert.ok(!all.some((t) => t >= T.still && t < T.breath), '何も 起こらない 間'); assert.deepEqual([...new Set(all.filter((t) => t >= T.breath && t < T.one))], [T.breath]);
  assert.equal(starts[0][0], T.whirl); assert.ok(all.filter((t) => t >= T.whirl && t < T.back).length > 60 && all.filter((t) => t >= T.quiet).length <= 7);
  assert.ok(c.segs.still.parts.every(silent) && c.loopFrom === 1);
});

test('第6部 第2章 第1幕: ボスの 合図（だん・しるし）', () => {
  const nk = (o) => [{ side: 'enemy', c18Kind: 'nekosogi', ...o }], na = (o) => [{ side: 'enemy', c18Kind: 'nagaame', ...o }], P = M.BOSS19_PHASES;
  for (const f of [nk, na]) assert.deepEqual([{}, { open18: 1 }, { fast18: 1 }, { open18: 1, fast18: 1 }, { down18: 1, open18: 1 }].map((o) => lord18Phase(f(o), 'c19_boss')), [P.fight, P.open, P.fast, P.open, P.after]);
  assert.deepEqual(root19Tags(nk({ me19: [0, 1, 3], hige19: null, big19: [] })), ['me2', 'me3', 'mi3']); assert.deepEqual(root19Tags(nk({ me19: [-1, 0, 0], hige19: 0, big19: ['a'] })), ['hige', 'big']);
  assert.deepEqual(root19Tags(na({ sky19: ['ko', 'kami', 'zaa'] })), ['kami']); assert.deepEqual(root19Tags(na({ sky19: ['zaa', 'ko', 'hare'] })), ['zaa']); assert.equal(root19Tags([]), null);
  const c = C.c19_boss; assert.deepEqual([...new Set(c.parts.map((p) => p.tag).filter(Boolean))].sort(), [...M.C19_TAGS].sort());
  assert.deepEqual(Object.values(P).map((n) => formOfPhase(c, n).form.length), [4, 1, 4, 1]);
});

// ───── 雨（まわりの 音）─────
class P0 { constructor(v = 0) { this.value = v; this.to = v; } setValueAtTime(v) { this.to = v; return this; } setTargetAtTime(v) { this.to = v; return this; } linearRampToValueAtTime() { return this; } exponentialRampToValueAtTime() { return this; } setValueCurveAtTime() { return this; } cancelScheduledValues() { return this; } }
class N0 { constructor(k) { this.k = k; this.on = false; this.next = []; for (const p of ['gain', 'frequency', 'detune', 'Q', 'pan', 'threshold', 'knee', 'ratio', 'attack', 'release', 'delayTime', 'playbackRate']) this[p] = new P0(p === 'gain' ? 1 : 0); } connect(n) { this.next.push(n); return n; } disconnect() {} start() { this.on = true; } stop() { this.on = false; } setPeriodicWave() {} }
const fake = () => { const made = [], ctx = { currentTime: 0, sampleRate: 8000, destination: new N0('dest'), createPeriodicWave: () => ({}), createBuffer: (ch, len) => ({ getChannelData: () => new Float32Array(len), length: len }) }; for (const k of ['Gain', 'Oscillator', 'BiquadFilter', 'BufferSource', 'StereoPanner', 'Convolver', 'WaveShaper', 'DynamicsCompressor', 'Delay']) ctx[`create${k}`] = () => { const n = new N0(k); made.push(n); return n; }; return { ctx, made }; };

test('第6部 第2章 第1幕: 雨は 止めると 全部の 線が 止まり、しずくも もう 落ちない。大きさだけ かえる 時は 鳴らしなおさない', () => {
  const { ctx, made } = fake(), eng = new MusicEngine(ctx, ctx.destination, { offline: true }), from = made.length;
  eng.playAmbience(RAIN19, [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0]); const amb = eng.amb, src = made.slice(from).filter((n) => n.k === 'BufferSource'); assert.equal(src.length, 6); assert.ok(src.every((n) => n.on));
  assert.ok(made.slice(from).some((n) => n.k === 'BiquadFilter' && n.type === 'lowpass' && n.frequency.value <= 3000), '高い 音を けずる');
  eng.playAmbience(RAIN19, [0, 0, 0, 0, 0, 0, 0]); assert.equal(eng.amb, amb); assert.deepEqual(amb.levels(), [0, 0, 0, 0, 0, 0, 0]);
  let n = made.length; amb.pump(3); assert.equal(made.length, n, '大きさ 0 では しずくも 船の 音も 無い');
  amb.set([1, 1, 1, 1, 1, 1, 0]); amb.pump(6); assert.ok(made.length > n);
  eng.playAmbience(null); assert.equal(eng.amb, null); assert.ok(src.every((x) => !x.on)); n = made.length; amb.pump(60); assert.equal(made.length, n);
  assert.ok(!AMBIENCES.includes(RAIN19), '音の 一覧は 前の まま'); assert.equal(typeof startRain19, 'function');
});

test('第6部 第2章 第1幕: 雨の 線は 場所で かわり、一段ずつ やんで、さいごの 一しずくの 前に 全部 止まる', () => {
  const at = (n, x, y) => fieldRain19({ mapId: `c19a_ame_${n}`, map: { h: 46 }, x, y }), top = (l) => l.slice(0, 5).indexOf(Math.max(...l.slice(0, 5)));
  assert.ok(top(at(1, 20, 44)) > top(at(2, 20, 10)) && top(at(2, 20, 10)) >= top(at(3, 20, 5))); assert.equal(top(at(3, 20, 5)), 0);
  const under = at(2, 20, 41), out = at(2, 3, 41); assert.ok(under[5] > out[5] * 2 && under.slice(0, 5).every((v, i) => v < out[i] * 0.6), '船の 腹の 下'); assert.equal(at(1, 20, 20)[5], 0);
  for (const id of ['c19a_sea', 'c19a_tane_1', 'field', '']) assert.equal(fieldRain19({ mapId: id }), null);
  YAMU19.rows.forEach(([a, b], i) => { assert.equal(yamuRain19(a)[i], 0.8); assert.equal(yamuRain19(b)[i], 0); });
  for (let s = 0; s < 61; s++) yamuRain19(s).slice(0, 6).forEach((v, i) => assert.ok(v >= yamuRain19(s + 1)[i], `${s}秒: 線は ふえない`));
  for (let s = 35; s <= 62; s++) assert.ok(yamuRain19(s).every((v) => v === 0)); assert.ok(YAMU19.drop > 35);
});

const MAPS = { ...ALL, ...Object.fromEntries(buildC19a().map((m) => [m.id, m])) }; // 幕が 閉じて いる 間も 見る
// ゲームの かわり: 雨の 島に いる 人
function stage(mapId = 'c19a_ame_1') {
  const log = [], flags = new Set(), audio = { music: { id: 'c19_ame' }, playAmbience: (id, lv) => log.push([id, lv]), stopAmbience: () => log.push(null), sfx: (id) => log.push(id), setIntensity: (v) => { audio.lv = v; }, setPhase() {}, setTags() {}, setPinch() {}, setTimeOfDay() {} };
  const sa = new SceneAudio(audio, { tracks: _TRACKS, maps: MAPS, monsters: {} });
  const g = { field: { mapId, map: MAPS[mapId], me: { x: 20, y: 20 }, hasFlag: (f) => flags.has(f), areaBgm: () => MAPS[mapId].bgm, weatherKind: () => 'rain', others: new Map() }, me: {}, party: null };
  let t = 0; const sync = () => sa.syncField(g, (t += 1000)); const go = (id) => { g.field.mapId = id; g.field.map = MAPS[id]; };
  return { log, flags, audio, sa, g, sync, go };
}
test('第6部 第2章 第1幕: 雨は 戦い・場面・画面を 閉じた 時に 鳴りっぱなしに ならない', () => {
  const s = stage(); s.sync(); assert.equal(s.sa.amb, RAIN19); const n = s.log.length; s.sync(); assert.equal(s.log.length, n, '同じ 大きさは 送りなおさない');
  // 戦い: ふつうの 戦いは 止まる（ふだんの 雨の 音にも ならない）。フィールドに もどると また 降る
  s.sa.battleStart('rain'); assert.equal(s.sa.amb, null); assert.equal(s.log.at(-1), null); s.sync(); assert.equal(s.sa.amb, RAIN19);
  // ながあめ: 今の 空で かわり、晴れで 止まり、終わったら 止まる
  const boss = (sky19, o) => new Map([[1, { side: 'enemy', id: 1, hp: 9, maxHp: 9, c18Kind: 'nagaame', sky19, ...o }]]); s.sa.battleStart(null); s.audio.music = { id: 'c19_boss' };
  const tick = (sky, o) => s.sa.battleTick({ combatants: boss(sky, o).values(), boss: true }); tick(['ko', 'zaa', 'hare']); const ko = s.log.at(-1)[1][0]; tick(['zaa', 'hare', 'ko']); assert.ok(s.log.at(-1)[1][0] > ko);
  tick(['hare', 'ko', 'ko']); assert.equal(s.sa.amb, null); tick(['ko', 'ko', 'ko']); assert.equal(s.sa.amb, RAIN19); s.sa.battleTick({ combatants: boss(['ko']).values(), boss: true, ended: true }); assert.equal(s.sa.amb, null);
  assert.equal(battleRain19([{ side: 'enemy', c18Kind: 'nekosogi' }]), null);
  // 場面: 曲が 無くても 降って いる。べつの 場所の 場面へ 行くと 止まる
  s.audio.music = null; s.sync(); assert.equal(s.sa.amb, RAIN19); s.go('c19a_sea'); s.sync(); assert.equal(s.sa.amb, null); s.go('c19a_ame_2'); s.sync(); assert.equal(s.sa.amb, RAIN19);
  // 画面を 閉じた: すぐ 止まり、閉じて いる 間は 鳴らない。もどると また 降る
  s.sa.setHidden(true); assert.equal(s.log.at(-1), null); s.sync(); assert.equal(s.sa.amb, null); s.sa.setHidden(false); s.sync(); assert.equal(s.sa.amb, RAIN19);
  // 題の 画面へ もどる（game.js が setAmbience(null)）
  s.sa.setAmbience(null); assert.equal(s.log.at(-1), null);
});

test('第6部 第2章 第1幕: 一段ずつ やむ 絵の 間は 絵の 秒に 合わせ、一しずくは 1回だけ。やんだ 後は 曲だけ のこる', () => {
  const s = stage('c19a_ame_3'); s.audio.music = null; const drops = () => s.log.filter((x) => x === 'c19a_shizuku').length;
  for (let t = 0; t <= 62; t += 0.5) { s.sa.pic = { kind: YAMU19.cut, s: t }; s.sync(); if (t < 33) assert.equal(s.sa.amb, RAIN19, String(t)); if (t >= 35) assert.equal(s.sa.amb, null, String(t)); assert.equal(drops(), t >= YAMU19.drop ? 1 : 0); }
  s.flags.add(MAPS.c19a_ame_3.skin19.flag); s.sa.pic = null; s.g.field.weatherKind = () => null; s.audio.music = { id: 'c19_ame' }; s.sync(); assert.equal(s.sa.amb, null); assert.equal(drops(), 1);
});

test('第6部 第2章 第1幕: 場面が きめた 強さは、その 場所の 曲でも そのまま。場面の 後は 場所の 強さに もどる', () => {
  const s = stage('c19a_tane_2'); s.audio.music = { id: 'c19_tane' }; s.sync(); assert.equal(s.audio.lv, 0.8);
  s.g.scriptBgm = 'c19_tane'; s.g.scriptLevel = 0.35; s.sync(); assert.equal(s.audio.lv, 0.35); s.audio.music = { id: 'c19_tane' }; s.sync(); assert.equal(s.audio.lv, 0.35);
  s.g.scriptBgm = 'resume'; s.g.scriptLevel = null; s.sync(); assert.equal(s.audio.lv, 0.8);
});
