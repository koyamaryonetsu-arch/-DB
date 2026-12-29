// 第6部 第1章 第4幕の 曲（audio-c18d.js）※ ネタバレ注意
//   幕が 開くまで 一覧に 出ない・長さ・ぶつかり・名前・しるしは 1か所ずつ・元の 音へ 帰らない・戸の 音は 16・弦が 1人ずつ やめる・表と 裏・胸の 風・ほとんど 無音・さいごの 1音
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { MusicEngine } from '../public/js/client/music-engine.js';
import { recordVoices } from './audio-voices-record.mjs';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import * as M from '../public/js/client/audio-c18d.js';
import { SFX_C18D, C18D_SFX_IDS, FUURA_PITCH, BIN6_LEFT, binSfx } from '../public/js/client/sfx-c18d.js';
import { AWAY6_MOTIF } from '../public/js/client/audio-c18a.js';
import { compileTrack, midiOf, formOfPhase } from '../public/js/client/music-engine.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import { SceneAudio, lord18Phase, chest18Tags, iki18Tags } from '../public/js/client/audio-scene.js';

const IDS = M.C18D_MUSIC_IDS;
const RANGE = { c18d_doors: [52, 55], c18d_nest: [79, 81], c18d_trunk: [79, 81], c18d_boss: [30, 31], c18d_top: [83, 85], c18d_end: [27, 29] }; // 形の はじめから おわりまで（秒）
const HOME = { c18d_doors: 0, c18d_nest: 8, c18d_trunk: 3, c18d_boss: 10, c18d_top: 2, c18d_end: 2 };
const mid = (f) => Math.round(midiOf(f));
const pcOf = (m) => ((m % 12) + 12) % 12;
const secOf = (c, nm) => (c.segs[nm].steps * 60) / (c.segs[nm].bpm || c.bpm) / 4;
const timeline = (p) => { let t = 0; return p.map((e) => { const o = { t, len: e.len, ms: (e.fs || (e.f ? [e.f] : [])).map(mid), drum: e.drum }; t += e.len; return o; }); };
const melody = (p) => p.filter((e) => e.f).map((e) => mid(e.f));
const silent = (p) => p.every((e) => !e.f && !e.fs && !e.drum);
const C = Object.fromEntries(IDS.map((id) => [id, compileTrack(_TRACKS[id])]));
const forms = (id, P) => Object.values(P).map((n) => formOfPhase(C[id], n).form);

test('第6部 第1章 第4幕: 約束の 曲・幕が 開くまで 一覧に 出ない・名前・大きさの そろえ・土地の 楽器', () => {
  assert.deepEqual([...IDS].sort(), Object.values(M.C18D_TRACKS).sort());
  const NEW = ['breath', 'twig'];
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.parts, M.C18D_MUSIC[id].parts); assert.equal(TRACK_IDS.includes(id), M.C18D_MUSIC_OPEN, id);
    assert.deepEqual(checkText(TRACK_NAMES[id]).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s|巣|鳥|羽|母|戸|びん|閉|トワ|フウラ|十六|十七|針|帰|止/.test(TRACK_NAMES[id]), `${id}: ネタバレ`);
    assert.ok(Math.abs(TRACK_TRIM[id]) <= 3.5, `${id}: 大きさの そろえ`);
    assert.ok(tr.parts.every((p) => p.drums || ['cello', 'strings', 'piano', 'pizz', 'glass', 'marimba', ...NEW].includes(p.i)), `${id}: 第6部の 音だけ`);
    assert.ok(!/\bd[nk]:/.test(JSON.stringify(tr.sections)), id);
  }
  assert.ok(_TRACKS.c18d_end.parts.every((p) => p.i === 'piano'), 'ピアノだけ');
  for (const [id, tr] of Object.entries(_TRACKS)) if (!IDS.includes(id) && !/^c19_/.test(id)) assert.ok(!(tr.parts || []).some((p) => NEW.includes(p.i)), `${id}: 前の 曲は つかって いない`);
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length);
  for (const f of ['audio-c18d.js', 'sfx-c18d.js']) assert.ok(gameFiles().some((x) => x.endsWith(`public/js/client/${f}`)));
});

test('第6部 第1章 第4幕: 区切りの 長さ・秒・ぶつからない', () => {
  for (const id of IDS) {
    const c = C[id], bass = c.parts.findIndex((p) => p.role === 'bass'), bad = [], sec = c.form.reduce((a, n) => a + secOf(c, n), 0);
    assert.ok(sec >= RANGE[id][0] && sec <= RANGE[id][1], `${id}: ${sec.toFixed(1)} 秒`);
    for (const [nm, s] of Object.entries(c.segs)) {
      const lens = s.parts.map((p) => p.reduce((a, e) => a + e.len, 0));
      assert.ok(lens.every((l) => l === s.steps) && (s.steps % c.bar === 0), `${id} ${nm}: ${lens}`);
      const tl = s.parts.map(timeline);
      for (let st = 0; st < s.steps; st += 4) {
        const at = tl.map((x, i) => (c.parts[i].drums || c.parts[i].inst === 'twig' ? null : x.find((e) => st >= e.t && st < e.t + e.len && e.ms.length)));
        if (st % 8 === 0) at.forEach((a, i) => { if (a && i !== bass && at[bass] && a.ms.length === 1 && [1, 6, 11].includes(pcOf(a.ms[0] - at[bass].ms[0]))) bad.push(`${nm} ${st} ぶつかり ${a.ms[0]}/${at[bass].ms[0]}`); });
        for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (at[i] && at[j]) for (const x of at[i].ms) for (const y of at[j].ms) if ([1, 13].includes(Math.abs(x - y))) bad.push(`${nm} ${st} にごり ${x}/${y}`);
      }
    }
    assert.deepEqual([...new Set(bad)], [], id);
  }
});

test('第6部 第1章 第4幕: 題の ふしの 形は 1か所だけ・どの 曲も 元の 音へ 帰らない', () => {
  for (const id of IDS) {
    const c = C[id], ends = [];
    let hits = 0;
    for (const s of Object.values(c.segs)) c.parts.forEach((p, i) => {
      if (p.drums || p.inst === 'twig') return;
      const m = melody(s.parts[i]);
      m.forEach((_, k) => { if (AWAY6_MOTIF.every((x, j) => m[k + j] - m[k] === x)) hits++; });
      if ((!['cello', 'strings', 'breath'].includes(p.inst) && id !== 'c18d_end') || p.role === 'bass') return;
      const tl = timeline(s.parts[i]);
      tl.forEach((e, k) => { if (e.ms.length === 1 && !tl[k + 1]?.ms.length) ends.push(pcOf(e.ms[0])); });
    });
    assert.equal(hits, 1, id); assert.ok(!ends.includes(HOME[id]), `${id}: 元の 音で 終わらない`);
  }
});

test('第6部 第1章 第4幕: 戸が 開くと 2小節だけ ちがう 楽器・弦は 1人ずつ やめて、16軒目で 無音・戸の 音は 16', () => {
  const c = C.c18d_doors, P = M.DOORS6_PHASES;
  assert.deepEqual(forms('c18d_doors', P), [['A', 'B'], ['clock', 'A', 'B'], ['cloth', 'A', 'B'], ['lamp', 'A', 'B'], ['forty', 'A', 'B']]);
  const guests = (nm) => c.parts.filter((p, i) => i >= M.DOORS6_STRINGS && !silent(c.segs[nm].parts[i])).map((p) => p.inst);
  assert.deepEqual(['A', 'B', 'clock', 'cloth', 'lamp'].map(guests), [[], [], ['marimba'], ['glass'], ['piano']]);
  for (const nm of ['clock', 'cloth', 'lamp']) assert.equal(c.segs[nm].steps, 32, '2小節だけ');
  assert.equal(guests('forty').length, 5); assert.ok(Math.abs(secOf(c, 'forty') - 40) < 0.1);
  assert.ok((c.bar * 60) / c.bpm / 4 < 1.7, '戸が 開いたら すぐ');
  const on = (k) => c.parts.filter((p, i) => i < M.DOORS6_STRINGS && (p.minI ?? 0) <= M.doorsLevel(k) + 1e-9).length, seq = Array.from({ length: 16 }, (_, i) => on(i + 1));
  assert.deepEqual(seq, [5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 1, 0]);
  assert.ok(Object.values(M.HOUSE6_SFX).every((id) => SFX_C18D[id]) && M.HOUSE6_SFX.first === 'c18d_shimaru', '1軒目は たたかない');
  for (const sec of [40, 15]) {
    const h = M.houses16(sec);
    assert.equal(h.length, 16); assert.deepEqual(h.map((x) => x.house), Array.from({ length: 16 }, (_, i) => i + 1));
    assert.ok(h.slice(2).every((x, i) => x.at - h[i + 1].at > 0.5) && h[15].at < sec - 0.8 && h[0].at === null, `${sec} 秒`);
  }
});

test('第6部 第1章 第4幕: 森は 息と 枝だけ・鳥に 聞こえる 高い 音は 無い', () => {
  const c = C.c18d_nest;
  assert.deepEqual([...new Set(c.parts.map((p) => p.inst))], ['breath', 'twig']);
  assert.ok(Math.max(...melody(c.segs.wood.parts[0])) <= M.NEST6_TOP);
  assert.deepEqual(forms('c18d_nest', M.NEST6_PHASES), [['wood'], ['twigs'], ['still']]);
  assert.ok(silent(c.segs.twigs.parts[0]) && !silent(c.segs.twigs.parts[1])); assert.ok(c.segs.still.parts.every(silent));
});

test('第6部 第1章 第4幕: 幹の 表と 裏は 上下 さかさ・木の 息の 合図・八つ目が 無い', () => {
  const c = C.c18d_trunk;
  for (const s of Object.values(c.segs)) for (const [a, b] of [[0, 1], [2, 3]]) {
    const up = timeline(s.parts[a]), dn = timeline(s.parts[b]);
    up.forEach((e, i) => { assert.equal(e.len, dn[i].len); if (e.ms.length) assert.equal(e.ms[0] + dn[i].ms[0], 126, 'ミ♭を はさんで さかさ'); });
  }
  assert.deepEqual(timeline(c.segs.C.parts[0]).slice(0, 8).map((e) => e.ms.length), [1, 1, 1, 1, 1, 1, 1, 0]);
  assert.deepEqual(['up', 'stop', undefined].map(iki18Tags), [M.TRUNK6_TAGS.up, M.TRUNK6_TAGS.stop, null]);
  const got = [], sa = new SceneAudio({ music: { id: 'c18d_trunk' }, setIntensity() {}, setPhase() {}, setTags: (x) => got.push(x), setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  for (const s of ['up', 'up', 'stop', undefined]) sa.fieldApply({ areaTrack: 'c18d_trunk', intensity: 1, iki18: iki18Tags(s), phase: null, tod: 'day', ambience: null });
  assert.deepEqual(got, [['omote'], ['ura'], null]);
});

test('第6部 第1章 第4幕: ボスは 胸の 風の 数だけ 重なり、吐くと その 人の 音が はがれる・中ボスは c18_mid', () => {
  const c = C.c18d_boss, E = { side: 'enemy', c18Kind: 'ikizumari' }, P = ['p1', 'p2', 'p3', 'p4', 'p5'], al = (n) => P.slice(0, n).map((id) => ({ side: 'ally', id })), mune = (...n) => Object.fromEntries(n.map((v, i) => [P[i], v]));
  assert.deepEqual(c.parts.map((p) => p.tag).filter(Boolean).sort(), [...M.IKI6_TAGS].sort());
  const T = (...n) => chest18Tags([...al(n.length), { ...E, cap18: 4, mune18: mune(...n) }]);
  assert.deepEqual(T(0, 0, 0, 0), []); assert.deepEqual(T(1, 0, 2, 0), ['m11', 'm31', 'm32']); assert.deepEqual(T(3, 0, 2, 0), ['m11', 'm12', 'm31', 'm32', 'full']);
  assert.deepEqual(T(0, 0, 2, 0), ['m31', 'm32'], '1人めが 吐いた'); assert.deepEqual(T(3, 3, 3, 3), M.IKI6_TAGS); assert.deepEqual(T(0, 0, 0, 0, 2), ['m11', 'm12']);
  assert.deepEqual(chest18Tags([{ side: 'ally', id: 'p2' }, { side: 'ally', id: 'p1' }, { ...E, mune18: mune(1, 2) }]), ['m11', 'm12', 'm21'], '人の じゅんは 味方の ならび');
  assert.ok(!chest18Tags([...al(1), { ...E, cap18: 5, mune18: mune(3) }]).includes('full'), 'むせる 数の 1つ 前で full');
  const big = (...n) => chest18Tags([...al(n.length), { side: 'enemy', c18Kind: 'ooiki', dim18: 1, cap18: 0, mune18: mune(...n) }]);
  assert.deepEqual(big(3, 0), big(0, 0), '数を かくす 戦いでは 音でも 分からない');
  assert.equal(chest18Tags(al(2)), null);
  assert.deepEqual(forms('c18d_boss', M.IKI6_PHASES), [['A', 'B'], ['loose'], ['hold'], ['A', 'B'], ['after']]);
  assert.deepEqual([{ loose18: 1 }, { loose18: 2, open18: 1, fast18: 1 }, { tome18: 1, fast18: 1 }, { fast18: 1 }, { fast18: 1, down18: 1 }].map((o) => lord18Phase([{ ...E, ...o }], 'c18d_boss')), [0, 1, 2, 3, 4]);
  assert.deepEqual([{}, { creak18: 1 }, { creak18: 1, open18: 1 }].map((o) => lord18Phase([{ side: 'enemy', c18Kind: 'karisu', ...o }], 'c18_mid')), [0, 1, 2]);
  const got = [], sa = new SceneAudio({ music: { id: 'c18d_boss' }, setPhase: (x) => got.push(x), setTags: (x) => got.push(x), setPinch() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  sa.battleStart();
  for (const mune18 of [0, 2, 0]) sa.battleTick({ combatants: [{ side: 'ally', id: 'p1', alive: true, hp: 9, maxHp: 9 }, { alive: true, boss: true, species: 'x', ...E, mune18: mune(mune18), hp: 900, maxHp: 1000 }], boss: true });
  assert.deepEqual(got, [0, [], ['m11', 'm12'], []]);
});

test('第6部 第1章 第4幕: うろは 75秒に 音が 6つ・一羽は 元の 音の すぐ となりで 止まる', () => {
  const top = timeline(C.c18d_top.segs.A.parts[0]).filter((e) => e.ms.length);
  assert.equal(C.c18d_top.parts.length, 1); assert.deepEqual(top.map((e) => e.t / 4), M.TOP6_NOTES.map((n) => n[0])); assert.equal(top.length, 6);
  assert.ok((top.at(-1).t + top.at(-1).len) / 4 <= 73, 'スピカが 息を 吐く 時に 消える'); assert.ok(C.c18d_top.segs.still.parts.every(silent));
  const e = C.c18d_end, on = timeline(e.segs.A.parts[0]).filter((x) => x.ms.length), last = on.at(-1);
  assert.equal(last.t / 4, M.END6_LAST); assert.equal(pcOf(last.ms[0]), 1); assert.equal(on.at(-2).ms[0], 64, 'ミ → ド#（レを とびこす）');
  for (const p of e.segs.A.parts) for (const x of timeline(p)) for (const m of x.ms) assert.ok(![5, 6].includes(pcOf(m)), '長調か 短調かは まだ 言わない');
  assert.ok(timeline(e.segs.A.parts[1]).every((x) => !x.ms.length || x.t < last.t - 4), 'さいごは 1つの 音だけ');
  assert.ok(e.segs.still.parts.every(silent));
});

test('第6部 第1章 第4幕: 場面の 音は 音の 出ない 所でも 落ちない・びんは へるほど 少ない・返事は 同じ 高さ', () => {
  const count = (id) => { let n = 0; SFX_C18D[id]({ ctx: null, noise: () => n++ }, () => n++); return n; };
  for (const id of C18D_SFX_IDS) count(id);
  const glass = BIN6_LEFT.slice(0, 5).map((n) => count(`c18d_bin_${n}`));
  assert.deepEqual(glass, [...glass].sort((a, b) => b - a)); assert.equal(new Set(glass).size, glass.length);
  assert.deepEqual([43, 30, 10, 7, 5, 4, 3, 2, 1, 0].map(binSfx).map((s) => Number(s.slice(9))), [43, 43, 10, 10, 5, 5, 3, 2, 1, 1]);
  assert.equal(count('c18d_ton'), 6, 'こん、こん（2回）');
  const beats = new Set(); SFX_C18D.c18d_tokei({ ctx: null, noise() {} }, (f, d, o) => beats.add(Math.round(o.delay * 20) / 20));
  assert.deepEqual([...beats], [0, 0.5, 1, 1.5, 2, 2.5], '七つの 時計は おなじ 拍');
  assert.deepEqual(FUURA_PITCH.map((x) => x[1]), [150, 164.8, 185, 246.9, 243]);
});

// 息・枝の 音（INSTRUMENTS の noise）の ために エンジンを 足した。前からの 楽器・たいこは、足す 前の エンジンで 記録した 物（audio-voices-before-c18d.json）と ノード 1つまで 同じ
test('第6部 第1章 第4幕: 前からの 楽器と たいこの 鳴らし方は 1つも 変わって いない', () => {
  const want = JSON.parse(readFileSync(new URL('./audio-voices-before-c18d.json', import.meta.url), 'utf8')), now = recordVoices(MusicEngine, Object.keys(want.voices), Object.keys(want.drums));
  assert.ok(Object.keys(want.voices).length >= 25 && Object.keys(want.drums).length >= 10);
  assert.deepEqual(now, want);
});
