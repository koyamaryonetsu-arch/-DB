// 第6部 第1章 第3幕の 曲（audio-c18c.js）※ ネタバレ注意
//   幕が 開くまで 一覧に 出ない・長さ・ぶつかり・名前・しるしは 1か所ずつ・元の 音へ 帰るのは c18c_home だけ・町は 来た 道を もどる・1針ずつ もどる・合図で 形が かわる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import * as M from '../public/js/client/audio-c18c.js';
import { SFX_C18C } from '../public/js/client/sfx-c18c.js';
import { AWAY6_MOTIF } from '../public/js/client/audio-c18a.js';
import { compileTrack, midiOf, formOfPhase } from '../public/js/client/music-engine.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import { SceneAudio, lord18Phase, seam18Tags, sail18Tags } from '../public/js/client/audio-scene.js';

const IDS = M.C18C_MUSIC_IDS;
const RANGE = { c18c_town: [100, 112], c18c_towa: [34, 38], c18c_home: [15.9, 16.1], c18c_window: [68, 74], c18c_sail: [58, 62], c18c_boss: [25, 28] }; // ひとまわり（秒）
const HOME = { c18c_town: 10, c18c_towa: 4, c18c_home: 2, c18c_window: 7, c18c_sail: 1, c18c_boss: 5 };
const mid = (f) => Math.round(midiOf(f));
const pcOf = (m) => ((m % 12) + 12) % 12;
const secOf = (c, nm) => (c.segs[nm].steps * 60) / (c.segs[nm].bpm || c.bpm) / 4;
const timeline = (p) => { let t = 0; return p.map((e) => { const o = { t, len: e.len, ms: (e.fs || (e.f ? [e.f] : [])).map(mid), drum: e.drum }; t += e.len; return o; }); };
const melody = (p) => p.filter((e) => e.f).map((e) => mid(e.f));
const C = Object.fromEntries(IDS.map((id) => [id, compileTrack(_TRACKS[id])]));

test('第6部 第1章 第3幕: 約束の 曲・幕が 開くまで 一覧に 出ない・名前・大きさの そろえ・土地の 楽器', () => {
  assert.deepEqual([...IDS].sort(), Object.values(M.C18C_TRACKS).sort());
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.parts, M.C18C_MUSIC[id].parts); assert.equal(TRACK_IDS.includes(id), M.C18C_MUSIC_OPEN, id);
    assert.deepEqual(checkText(TRACK_NAMES[id]).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s|船|声|呼|帰|父|手紙|トワ|針|窓|ぬ[いう]|町|帆|十七|返事|ほころ/.test(TRACK_NAMES[id]), `${id}: ネタバレ`);
    assert.ok(Math.abs(TRACK_TRIM[id]) <= 3.5, `${id}: 大きさの そろえ`);
    assert.ok(tr.parts.every((p) => p.drums || ['cello', 'strings', 'piano', 'toll', 'pizz', 'glass', 'marimba'].includes(p.i)), `${id}: 第6部の 音と 木の 音だけ`);
    assert.ok(!/\bd[nk]:/.test(JSON.stringify(tr.sections)), id);
  }
  assert.ok(_TRACKS.c18c_window.parts.every((p) => p.i === 'piano'), 'ピアノだけ');
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length);
  for (const f of ['audio-c18c.js', 'sfx-c18c.js']) assert.ok(gameFiles().some((x) => x.endsWith(`public/js/client/${f}`)));
  assert.deepEqual(Object.keys(SFX_C18C).sort(), ['c18c_break', 'c18c_cha', 'c18c_kaze', 'c18c_mado', 'c18c_nui', 'c18c_sen']);
  let n = 0;
  for (const f of Object.values(SFX_C18C)) f({ ctx: null, noise: () => n++ }, () => n++); // 音の 出ない 所でも 落ちない
  assert.equal(n, 7);
});

test('第6部 第1章 第3幕: 区切りの 長さ・秒・ぶつからない', () => {
  for (const id of IDS) {
    const c = C[id], bass = c.parts.findIndex((p) => p.role === 'bass'), bad = [], sec = c.form.slice(c.loopFrom).reduce((a, n) => a + secOf(c, n), 0);
    assert.ok(sec >= RANGE[id][0] && sec <= RANGE[id][1], `${id}: ${sec.toFixed(1)} 秒`);
    const beat = c.bar === 12 ? 6 : 4;
    for (const [nm, s] of Object.entries(c.segs)) {
      const lens = s.parts.map((p) => p.reduce((a, e) => a + e.len, 0));
      assert.ok(lens.every((l) => l === s.steps) && (s.steps % c.bar === 0), `${id} ${nm}: ${lens}`);
      const tl = s.parts.map(timeline);
      for (let st = 0; st < s.steps; st += beat) {
        const at = tl.map((x, i) => (c.parts[i].drums ? null : x.find((e) => st >= e.t && st < e.t + e.len && e.ms.length)));
        if (c.bar >= 12 && st % (c.bar / 2) === 0) at.forEach((a, i) => { if (a && i !== bass && at[bass] && a.ms.length === 1 && [1, 6, 11].includes(pcOf(a.ms[0] - at[bass].ms[0]))) bad.push(`${nm} ${st} ぶつかり ${a.ms[0]}/${at[bass].ms[0]}`); });
        for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (at[i] && at[j]) for (const x of at[i].ms) for (const y of at[j].ms) if ([1, 13].includes(Math.abs(x - y))) bad.push(`${nm} ${st} にごり ${x}/${y}`);
      }
    }
    assert.deepEqual([...new Set(bad)], [], id);
  }
});

test('第6部 第1章 第3幕: 題の ふしの 形は 1か所だけ・帰るのは c18c_home だけ（長調か 短調かは 言わない）', () => {
  const back = [...AWAY6_MOTIF].reverse();
  for (const id of IDS) {
    const c = C[id], ends = [];
    let hits = 0, rev = 0;
    for (const s of Object.values(c.segs)) {
      const lines = c.parts.map((p, i) => (p.drums ? [] : melody(s.parts[i])));
      if (id === 'c18c_boss') lines.push(M.TEAR6_SEAMS.flatMap((t) => melody(s.parts[c.parts.findIndex((p) => p.tag === t)]))); // ぬい目を つなげた ふし
      for (const m of lines) m.forEach((_, k) => {
        if (AWAY6_MOTIF.every((x, j) => m[k + j] - m[k] === x)) hits++;
        if (back.every((x, j) => m[k + j] !== undefined && pcOf(m[k + j] - m[k] - (x - back[0])) === 0)) rev++;
      });
      c.parts.forEach((p, i) => {
        if (!['cello', 'strings'].includes(p.inst) || p.role === 'bass') return;
        const tl = timeline(s.parts[i]);
        tl.forEach((e, k) => { if (e.ms.length === 1 && !tl[k + 1]?.ms.length) ends.push(pcOf(e.ms[0])); });
      });
    }
    if (id === 'c18c_home') assert.ok(hits === 0 && rev >= M.HOME6_MAX); else assert.deepEqual([hits, rev], [1, 0], id);
    assert.equal(ends.includes(HOME[id]), id === 'c18c_home', `${id}: 元の 音で 終わるか`);
  }
  for (const s of Object.values(C.c18c_home.segs)) for (const p of s.parts) for (const e of timeline(p)) for (const m of e.ms) assert.ok(![5, 6].includes(pcOf(m)), '長調か 短調かは まだ 言わない');
});

test('第6部 第1章 第3幕: 町は 来た 道を もどる・おかみは 1針ずつ もどる（だん 1 だけ もどらない）', () => {
  const t = C.c18c_town, seq = (i) => t.form.filter((n) => n !== 'M').flatMap((n) => timeline(t.segs[n].parts[i]).map((e) => `${e.ms}:${e.len}`)), M0 = seq(0);
  for (const i of [0, 1]) assert.deepEqual(seq(i), [...seq(i)].reverse());
  assert.equal(M0[0], M0.at(-1), 'さいごの 音が はじめの 音'); assert.equal(t.loopFrom, 0);
  const c = C.c18c_towa, hand = melody(c.segs.A.parts[0]), P = M.TOWA6_PHASES;
  for (let k = 0; k < hand.length; k += 3) assert.ok(hand[k + 1] > hand[k] && hand[k + 2] < hand[k + 1] && hand[k + 2] > hand[k], '2つ 進んで 1つ もどる');
  assert.deepEqual(Object.values(P).map((n) => formOfPhase(c, n).form), [['A', 'B'], ['up', 'hold'], ['undo', 'A', 'B'], ['faint'], ['up4', 'hold']]);
  assert.deepEqual(melody(c.segs.up4.parts[5]), melody(c.segs.up.parts[0])); assert.ok(c.segs.up4.parts.every((p, i) => i === 5 || p.every((e) => !e.f && !e.fs)), 'だん 4 は 小さいまま もどらずに 終わる');
  c.parts.forEach((p, i) => assert.equal(c.segs.faint.parts[i].some((e) => e.f || e.fs), i === 5, 'だん 3 は 小さい 手の 音だけ'));
  assert.ok(c.segs.A.parts[5].every((e) => !e.f) && _TRACKS.c18c_towa.parts[5].v < _TRACKS.c18c_towa.parts[0].v / 3);
  const up = melody(c.segs.up.parts[0]);
  assert.ok(up.length === 9 && up.every((m, k) => !k || m > up[k - 1]), 'まっすぐ 先へ');
  assert.ok(c.segs.hold.parts.every((p) => p.every((e) => !e.f && !e.fs && !e.drum)), '手が 止まる');
  const undo = melody(c.segs.undo.parts[0]);
  assert.ok(undo.every((m, k) => !k || m < undo[k - 1]), 'ほどく');
});

test('第6部 第1章 第3幕: 返事は 人の 数だけ 重なる・窓は 三つから 二つ', () => {
  const c = C.c18c_home, singing = (n) => c.parts.filter((p, i) => p.role !== 'bass' && p.inst !== 'toll' && (p.minI ?? 0) <= M.homeLevel(n) + 1e-9).length;
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(singing), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual([0, 1, 6, 40, undefined].map(M.homeLevel), [1 / 6, 1 / 6, 1, 1, 1 / 6]);
  const starts = c.segs.answer.parts.slice(0, 6).map((p) => timeline(p).find((e) => e.ms.length).t);
  assert.deepEqual(starts, [0, 6, 12, 18, 24, 30], '1人ずつ おくれて 出る');
  assert.deepEqual(Object.values(M.HOME6_PHASES).map((n) => formOfPhase(c, n).form), [['answer'], ['pier'], ['last', 'still']]);
  const w = C.c18c_window, left = (nm, b) => timeline(w.segs[nm].parts[1]).filter((e) => e.ms.length && Math.floor(e.t / 16) === b).length;
  for (const nm of ['A', 'B']) for (let b = 0; b < 8; b++) assert.equal(left(nm, b), 3);
  for (let b = 0; b < 3; b++) assert.equal(left('open', b), 2);
  assert.deepEqual(formOfPhase(w, M.WINDOW6_PHASES.open).form, ['open', 'still']);
  assert.ok(M.WINDOW6_KAZE > (3 * 16 * 60) / 54 / 4 - 1 && M.WINDOW6_KAZE < secOf(w, 'open'));
});

test('第6部 第1章 第3幕: 帆の 上は 張る／ゆるむで 弦が かわる', () => {
  const c = C.c18c_sail, only = (tag) => c.segs.A.parts.filter((_, i) => c.parts[i].tag === tag && !c.parts[i].drums).flatMap((p) => timeline(p).flatMap((e) => e.ms));
  assert.ok(Math.min(...only('haru')) > Math.max(...only('yurumu')), '張ると 高く、ゆるむと 低い');
  assert.deepEqual([sail18Tags('tight'), sail18Tags('loose'), sail18Tags(undefined)], [M.SAIL6_TAGS.tight, M.SAIL6_TAGS.loose, []]);
  const got = [], sa = new SceneAudio({ music: { id: 'c18c_sail' }, setIntensity() {}, setPhase() {}, setTags: (x) => got.push(x), setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  for (const s of [undefined, 'tight', 'tight', 'loose', undefined]) sa.fieldApply({ areaTrack: 'c18c_sail', intensity: 1, sail18: sail18Tags(s), phase: null, tod: 'night', ambience: null });
  assert.deepEqual(got, [[], ['haru'], ['yurumu'], []]);
});

test('第6部 第1章 第3幕: ボスは ぬい目の 数だけ ふしが そろう・中ボスは c18_mid', () => {
  const c = C.c18c_boss, S8 = M.TEAR6_SEAMS, P = M.TEAR6_PHASES;
  S8.forEach((tag, k) => { const i = c.parts.findIndex((p) => p.tag === tag); for (const nm of ['A', 'B']) assert.ok(timeline(c.segs[nm].parts[i]).every((e) => !e.ms.length || Math.floor(e.t / 16) === k), `${tag}: ${k + 1}小節めだけ`); });
  assert.deepEqual(Object.values(P).map((n) => formOfPhase(c, n).form), [['A', 'B'], ['shut'], ['broken'], ['after']]);
  const K = { side: 'enemy', c18Kind: 'hokorobi' }, H = { side: 'enemy', c18Kind: 'hikui' };
  assert.deepEqual([{}, { shut18: 1 }, { broke18: 1 }, { shut18: 1, down18: 1 }].map((o) => lord18Phase([{ ...K, ...o }], 'c18c_boss')), [0, 1, 2, 3]);
  assert.deepEqual([{}, { dark18: 1 }, { dark18: 1, open18: 1 }].map((o) => lord18Phase([{ ...H, ...o }], 'c18_mid')), [0, 1, 2]);
  const n = (seam18, need18) => seam18Tags([{ ...K, seam18, need18 }]).length;
  assert.deepEqual([0, 1, 4, 8, 9].map((x) => n(x, 8)), [0, 1, 4, 8, 8]); assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((x) => n(x, 6)), [0, 1, 2, 4, 5, 6, 8]);
  assert.equal(n(undefined, undefined), 0); assert.equal(seam18Tags([H]), null); assert.equal(seam18Tags([{ ...K, side: 'ally' }]), null);
  const got = [], sa = new SceneAudio({ music: { id: 'c18c_boss' }, setPhase: (x) => got.push(x), setTags: (x) => got.push(x), setPinch() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  sa.battleStart();
  for (const seam18 of [0, 2]) sa.battleTick({ combatants: [{ side: 'ally', alive: true, hp: 9, maxHp: 9 }, { alive: true, boss: true, species: 'x', ...K, hp: 900, maxHp: 1000, seam18, need18: 8 }], boss: true });
  assert.deepEqual(got, [0, [], ['s1', 's2']]);
});
