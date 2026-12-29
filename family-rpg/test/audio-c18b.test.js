// 第6部 第1章 第2幕の 曲（audio-c18b.js）※ ネタバレ注意
//   幕が 開くまで 一覧に 出ない・長さ・ぶつかり・名前・しるしは 1か所ずつ・元の 音へ 帰るのは c18b_call だけ・合図で 休む・場所と 戦いで 形が かわる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import * as M from '../public/js/client/audio-c18b.js';
import { AWAY6_MOTIF } from '../public/js/client/audio-c18a.js';
import { PART6_C18B_OPEN, C18B_TRACKS, C18B_MAP } from '../public/js/shared/maps/c18b-flags.js';
import { C18B_MARK } from '../public/js/shared/maps/c18b-names.js';
import { BOOK_STOPS } from '../public/js/shared/data/c18b-book.js';
import { VOICES } from '../public/js/shared/battle-c18b.js';
import { compileTrack, midiOf, formOfPhase } from '../public/js/client/music-engine.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { checkText, gameFiles } from '../tools/kanji-check.mjs';
import { SceneAudio, battleBgm, lord18Phase, koe18Tags, bottleIntensity, shelfPhase } from '../public/js/client/audio-scene.js';

const IDS = M.C18B_MUSIC_IDS;
const RANGE = { c18b_rope: [76, 84], c18b_kuga: [88, 97], c18b_call: [7.9, 8.1], c18b_bottle: [60, 68], c18b_boss: [34, 39], c18b_shelf: [86, 90] }; // ひとまわり（秒）
const HOME = { c18b_rope: 11, c18b_kuga: 5, c18b_call: 2, c18b_bottle: 6, c18b_boss: 0, c18b_shelf: 2 };
const mid = (f) => Math.round(midiOf(f));
const pcOf = (m) => ((m % 12) + 12) % 12;
const secOf = (c, nm) => (c.segs[nm].steps * 60) / (c.segs[nm].bpm || c.bpm) / 4;
const formSec = (c, form) => form.reduce((a, n) => a + secOf(c, n), 0);
const timeline = (p) => { let t = 0; return p.map((e) => { const o = { t, len: e.len, ms: (e.fs || (e.f ? [e.f] : [])).map(mid), drum: e.drum }; t += e.len; return o; }); };
const melody = (p) => p.filter((e) => e.f).map((e) => mid(e.f));

test('第6部 第1章 第2幕: 約束の 曲・幕が 開くまで 一覧に 出ない・名前・大きさの そろえ・土地の 楽器', () => {
  assert.deepEqual([...IDS].sort(), Object.values(C18B_TRACKS).sort());
  const NEW = ['pizz', 'glass', 'creak'], LAND = ['cello', 'strings', 'piano', 'toll', ...NEW];
  for (const id of IDS) {
    const tr = _TRACKS[id];
    assert.equal(tr.parts, M.C18B_MUSIC[id].parts); assert.equal(TRACK_IDS.includes(id), PART6_C18B_OPEN, id); assert.equal(!!tr.once, id === 'c18b_call');
    assert.deepEqual(checkText(TRACK_NAMES[id]).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s|船|びん|札|声|呼|帰|父|旗|手紙|たな|クガ|四十|十七|休/.test(TRACK_NAMES[id]), `${id}: ネタバレ`);
    assert.ok(Math.abs(TRACK_TRIM[id]) <= 3.5, `${id}: 大きさの そろえ`);
    assert.ok(tr.parts.every((p) => p.drums || LAND.includes(p.i)), `${id}: 第6部の 音だけ`);
    assert.ok(!/\bd[nk]:/.test(JSON.stringify(tr.sections)), id);
  }
  assert.ok(_TRACKS.c18b_kuga.parts.every((p) => p.i === 'piano'), 'ピアノ 1本');
  for (const [id, tr] of Object.entries(_TRACKS)) if (!IDS.includes(id) && !/^c18[cd]_|^c19_/.test(id)) assert.ok(!(tr.parts || []).some((p) => NEW.includes(p.i)), `${id}: 前の 曲は つかって いない`);
  assert.equal(new Set(Object.values(TRACK_NAMES)).size, Object.keys(TRACK_NAMES).length);
  assert.ok(gameFiles().some((x) => x.endsWith('public/js/client/audio-c18b.js')));
});

test('第6部 第1章 第2幕: 区切りの 長さ・秒・ぶつからない', () => {
  for (const id of IDS) {
    const c = compileTrack(_TRACKS[id]), bass = c.parts.findIndex((p) => p.role === 'bass'), bad = [], sec = formSec(c, c.form.slice(c.loopFrom));
    assert.ok(sec >= RANGE[id][0] && sec <= RANGE[id][1], `${id}: ${sec.toFixed(1)} 秒`);
    const beat = c.bar === 12 ? 6 : 4;
    for (const [nm, s] of Object.entries(c.segs)) {
      const lens = s.parts.map((p) => p.reduce((a, e) => a + e.len, 0));
      assert.ok(lens.every((l) => l === s.steps) && (s.steps % c.bar === 0), `${id} ${nm}: ${lens}`);
      const tl = s.parts.map(timeline);
      for (let st = 0; st < s.steps; st += beat) {
        const at = tl.map((x, i) => (c.parts[i].drums || c.parts[i].inst === 'creak' ? null : x.find((e) => st >= e.t && st < e.t + e.len && e.ms.length)));
        if (c.bar >= 12 && st % (c.bar / 2) === 0) at.forEach((a, i) => { if (a && i !== bass && at[bass] && a.ms.length === 1 && [1, 6, 11].includes(pcOf(a.ms[0] - at[bass].ms[0]))) bad.push(`${nm} ${st} ぶつかり ${a.ms[0]}/${at[bass].ms[0]}`); });
        for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (at[i] && at[j]) for (const x of at[i].ms) for (const y of at[j].ms) if ([1, 13].includes(Math.abs(x - y))) bad.push(`${nm} ${st} にごり ${x}/${y}`);
      }
    }
    assert.deepEqual([...new Set(bad)], [], id);
  }
});

test('第6部 第1章 第2幕: 題の ふしの 形は どの 曲にも 1か所だけ・帰るのは c18b_call だけ', () => {
  const back = [...AWAY6_MOTIF].reverse();
  for (const id of IDS) {
    const c = compileTrack(_TRACKS[id]);
    let hits = 0, rev = 0;
    const ends = [];
    for (const s of Object.values(c.segs)) c.parts.forEach((p, i) => {
      if (p.drums) return;
      const m = melody(s.parts[i]);
      m.forEach((_, k) => {
        if (AWAY6_MOTIF.every((x, j) => m[k + j] - m[k] === x)) hits++;
        if (back.every((x, j) => m[k + j] !== undefined && pcOf(m[k + j] - m[k] - (x - back[0])) === 0)) rev++;
      });
      if (!['cello', 'strings'].includes(p.inst) || p.role === 'bass') return;
      const tl = timeline(s.parts[i]);
      tl.forEach((e, k) => { if (e.ms.length === 1 && !tl[k + 1]?.ms.length) ends.push(pcOf(e.ms[0])); });
    });
    assert.deepEqual([hits, rev], id === 'c18b_call' ? [0, 1] : [1, 0], id);
    assert.equal(ends.includes(HOME[id]), id === 'c18b_call', `${id}: 元の 音で 終わるか`);
  }
  const c = compileTrack(_TRACKS.c18b_call), all = c.segs.A.parts.flatMap((p) => p.flatMap((e) => (e.fs || (e.f ? [e.f] : [])).map((f) => pcOf(mid(f)))));
  assert.ok(!all.includes(5) && !all.includes(6), '長調か 短調かは まだ 言わない');
  const lead = timeline(c.segs.A.parts[0]), top = lead.filter((e) => e.ms.length);
  assert.equal(top[0].ms[0], Math.max(...top.map((e) => e.ms[0]))); assert.equal(top.at(-1).ms[0], Math.min(...top.map((e) => e.ms[0])), '上から 下へ');
  assert.ok(top.at(-1).len >= 12, '着いた 音を のばす');
});

test('第6部 第1章 第2幕: 家の ピアノは おそく なっても とぎれない・「ラ」が 出て 来ない', () => {
  const c = compileTrack(_TRACKS.c18b_kuga);
  for (const s of Object.values(c.segs)) for (const p of s.parts) for (const e of p) for (const f of e.fs || [e.f]) assert.ok(!f || pcOf(mid(f)) !== 9);
  // どの 時も、次の 音まで 3秒 より 長く 空かない
  let t = 0, prev = 0, max = 0;
  for (const nm of [...c.form, ...c.form]) {
    const s = c.segs[nm], spb = 60 / s.bpm / 4;
    const on = [...new Set(s.parts.flatMap((p) => timeline(p).filter((e) => e.ms.length).map((e) => e.t)))].sort((a, b) => a - b);
    for (const x of on) { max = Math.max(max, t + x * spb - prev); prev = t + x * spb; }
    t += s.steps * spb;
  }
  assert.ok(max >= 1.2 && max <= 3, `いちばん 長い 間 ${max.toFixed(2)} 秒`);
});

test('第6部 第1章 第2幕: 山は 上るほど ふしが 重なる', () => {
  const c = compileTrack(_TRACKS.c18b_bottle);
  let prev = [];
  assert.deepEqual([C18B_MAP.b1, C18B_MAP.b2, C18B_MAP.b3].map(bottleIntensity), M.BOTTLE6_LEVELS);
  M.BOTTLE6_LEVELS.forEach((v, i) => {
    const on = c.parts.map((p, k) => k).filter((k) => (c.parts[k].minI ?? 0) <= v + 1e-9);
    assert.deepEqual(on.filter((k) => !prev.includes(k)).map((k) => c.parts[k].inst).sort(), [...M.BOTTLE6_LAYERS[i]].sort());
    prev = on;
  });
  assert.equal(c.segs.A.parts[0][0].f > 0, true, 'ガラスの 音 1つから 始まる');
});

test('第6部 第1章 第2幕: たなは 44の 切れ端・合図で 1秒 いないに 休む・休みは 17拍', () => {
  const c = compileTrack(_TRACKS.c18b_shelf), P = M.SHELF6_PHASES, bare = M.SHELF6_PIECES.map((x) => x.replace(/[!?~.]/g, ''));
  assert.equal(bare.length, 44); assert.equal(new Set(bare).size, 44, 'おなじ 物は 1つも ない');
  assert.equal(BOOK_STOPS.length, M.SHELF6_REST); assert.equal(c.segs.blank.steps, M.SHELF6_REST * 4);
  assert.ok((c.bar * 60) / c.bpm / 4 <= 1, '1拍ずつ 切りかわる');
  assert.ok(c.segs.blank.parts.every((p) => p.every((e) => !e.f && !e.drum)), '本当に 無音');
  assert.deepEqual(Object.values(P).map((n) => formOfPhase(c, n).form), [['pieces'], ['blank'], ['pieces', 'blank']]);
  assert.equal(shelfPhase(() => false), null, '場面の 間は 台本の 合図の まま'); assert.equal(shelfPhase((f) => f === C18B_MARK.shelf), P.whole);
  const got = [], sa = new SceneAudio({ music: { id: 'c18b_shelf' }, setIntensity() {}, setPhase: (x) => got.push(x), setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  for (const s of [null, null, P.whole, P.whole]) sa.fieldApply({ areaTrack: 'c18b_shelf', intensity: 1, shelfPhase: s, phase: null, tod: 'day', ambience: null });
  assert.deepEqual(got, [P.whole]);
});

test('第6部 第1章 第2幕: ふつうの 戦いは battle6・中ボスは c18_mid・ボスは びんの 声が 重なる', () => {
  for (const mapId of Object.values(C18B_MAP)) assert.equal(battleBgm({ mapId, map: { id: mapId, c18: true }, tracks: _TRACKS }), 'battle6');
  const T = { side: 'enemy', c18Kind: 'tsuna' }, K = { side: 'enemy', c18Kind: 'koe' };
  assert.deepEqual([{}, { blade18: 1 }, { open18: 1 }].map((o) => lord18Phase([{ ...T, ...o }], 'c18_mid')), [0, 1, 2]);
  assert.deepEqual(M.KOE6_TAGS, VOICES);
  assert.deepEqual(_TRACKS.c18b_boss.parts.map((p) => p.tag).filter(Boolean), VOICES);
  const cases = [[{ jars18: [] }, 0, []], [{ jars18: ['heal'] }, 0, ['heal']], [{ jars18: ['heal', 'heal', 'atk'] }, 0, ['atk', 'heal']], [{ jars18: [], rest18: 1 }, 1, VOICES], [{ jars18: [], down18: 1 }, 2, VOICES]];
  for (const [o, phase, tags] of cases) { assert.equal(lord18Phase([{ ...K, ...o }], 'c18b_boss'), phase); assert.deepEqual(koe18Tags([{ ...K, ...o }]), tags); }
  assert.equal(koe18Tags([T]), null); assert.equal(koe18Tags([{ ...K, side: 'ally' }]), null);
  const c = compileTrack(_TRACKS.c18b_boss);
  assert.deepEqual([0, 1, 2].map((n) => formOfPhase(c, n).form[0]), ['A', 'chord', 'after']);
  const got = [], sa = new SceneAudio({ music: { id: 'c18b_boss' }, setPhase: (x) => got.push(x), setTags: (x) => got.push(x), setPinch() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {} }, { tracks: _TRACKS });
  sa.battleStart();
  for (const [o] of cases.slice(0, 2)) sa.battleTick({ combatants: [{ side: 'ally', alive: true, hp: 9, maxHp: 9 }, { alive: true, boss: true, species: 'x', ...K, hp: 900, maxHp: 1000, ...o }], boss: true });
  assert.deepEqual(got, [0, [], ['heal']]);
});
