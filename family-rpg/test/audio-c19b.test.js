// 第6部 第2章 第2幕の 曲（audio-c19b.js）と 音（sfx-c19b.js）※ ネタバレ注意: 名前・長さ・にごり・返る 音の 有る 無し・つなぎ目・ボスの 合図・台本が 使う 音
import { test } from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { _TRACKS, TRACK_IDS } from '../public/js/client/audio.js';
import * as M from '../public/js/client/audio-c19b.js';
import { SFX_C19B, C19B_SFX_IDS } from '../public/js/client/sfx-c19b.js';
import { AWAY6_MOTIF } from '../public/js/client/audio-c18a.js';
import { compileTrack, midiOf, formOfPhase } from '../public/js/client/music-engine.js';
import { TRACK_NAMES } from '../public/js/client/audio-names.js';
import { TRACK_TRIM } from '../public/js/client/audio-trim.js';
import { SceneAudio, back19Sound, back19State, back19Tags, land19bIntensity, lord18Phase } from '../public/js/client/audio-scene.js';
import { C19B_MAP } from '../public/js/shared/maps/c19b-flags.js';
import { C19B_MARK } from '../public/js/shared/maps/c19b-names.js';
import { K2_POS19 } from '../public/js/shared/maps/c19b-rows.js';
import { checkText } from '../tools/kanji-check.mjs';

const IDS = M.C19B_MUSIC_IDS, C = Object.fromEntries(IDS.map((id) => [id, compileTrack(_TRACKS[id])]));
const mid = (f) => Math.round(midiOf(f)), stepSec = (c) => 60 / c.bpm / 4, secOf = (c, form = c.form) => form.reduce((a, n) => a + c.segs[n].steps * stepSec(c), 0);
const timeline = (p) => { let t = 0; return p.map((e) => { const o = { t, len: e.len, ms: (e.fs || (e.f ? [e.f] : [])).map(mid) }; t += e.len; return o; }).filter((o) => o.ms.length); };
const silent = (p) => p.every((e) => !e.f && !e.fs && !e.drum), lead = (id, nm) => C[id].segs[nm].parts[0].filter((e) => e.f).map((e) => [mid(e.f), e.len]);
const RANGE = { c19_oto: [68, 69], c19_kemuri: [75, 76.5], c19_boss2: [68, 69], c19_hoshi: [94, 96], c19_iki: [64, 69] };

test('第6部 第2章 第2幕: 約束の 曲・幕が 開くまで 一覧に 出ない・名前・土地の 楽器・長さ・にごらない', () => {
  assert.deepEqual([...IDS].sort(), Object.values(M.C19B_TRACKS).sort());
  for (const id of IDS) {
    const tr = _TRACKS[id], c = C[id], bad = [], sec = secOf(c);
    assert.equal(TRACK_IDS.includes(id), M.C19B_MUSIC_OPEN, id); assert.ok(Math.abs(TRACK_TRIM[id] ?? 0) <= 3.5, id); assert.ok(sec >= RANGE[id][0] && sec <= RANGE[id][1], `${id}: ${sec.toFixed(1)} 秒`);
    assert.deepEqual(checkText(TRACK_NAMES[id]).filter((p) => p.kind !== 'kana'), [], id);
    assert.ok(!/\s|音|石|声|塩|煙|けむり|夕|飯|宿|星|夜|息|木|帰|返|耳/.test(TRACK_NAMES[id]), `${id}: ネタバレ`);
    assert.ok(tr.parts.every((p) => p.drums || ['cello', 'strings', 'piano', 'pizz', 'glass', 'marimba', 'breath'].includes(p.i)), `${id}: 第6部の 音だけ`);
    assert.ok(!/\bd[nk]:/.test(JSON.stringify(tr.sections)), id);
    for (const [nm, s] of Object.entries(c.segs)) {
      const lens = s.parts.map((p) => p.reduce((a, e) => a + e.len, 0)); assert.ok(lens.every((l) => l === s.steps) && s.steps % c.bar === 0, `${id} ${nm}: ${lens}`);
      const tl = s.parts.map(timeline);
      for (let st = 0; st < s.steps; st += 2) {
        const at = tl.map((x) => x.find((e) => st >= e.t && st < e.t + e.len));
        at.forEach((a, i) => at.slice(i + 1).forEach((b) => a && b && a.ms.forEach((x) => b.ms.forEach((y) => { if ([1, 13].includes(Math.abs(x - y))) bad.push(`${nm} ${st} ${x}/${y}`); }))));
      }
    }
    assert.deepEqual([...new Set(bad)], [], id);
  }
});

test('第6部 第2章 第2幕: 題の ふしの 形は 主の ふしに 1か所だけ・前の 曲と 続けて 8音 同じ 動きと 長さに ならない', () => {
  const steps = (id) => { const c = compileTrack(_TRACKS[id]), li = Math.max(0, c.parts.findIndex((p) => p.role === 'lead')); return Object.values(c.segs).map((s) => { let t = 0; const o = []; for (const e of s.parts[li] || []) { if (e.f) o.push([mid(e.f), t]); t += e.len; } return o.slice(1).map((x, i) => [x[0] - o[i][0], x[1] - o[i][1]]); }); };
  const all = Object.getOwnPropertyNames(_TRACKS).filter((k) => _TRACKS[k]?.parts || _TRACKS[k]?.ch), book = Object.fromEntries(all.map((k) => [k, steps(k)]));
  assert.ok(all.length > 280);
  for (const id of IDS) {
    let hits = 0; for (const nm of Object.keys(C[id].segs)) { const m = lead(id, nm).map((x) => x[0]); m.forEach((_, k) => { if (AWAY6_MOTIF.every((x, j) => m[k + j] - m[k] === x)) hits++; }); }
    assert.equal(hits, 1, id);
    for (const k of all) if (k !== id) for (const a of book[id]) for (const b of book[k]) for (let i = 0; i + 7 <= a.length; i++) for (let j = 0; j + 7 <= b.length; j++) {
      let n = 0; while (n < 7 && a[i + n][0] === b[j + n][0] && a[i + n][1] * b[j][1] === b[j + n][1] * a[i][1]) n++;
      assert.ok(n < 7, `${id} と ${k} が 似すぎ`);
    }
  }
});

test('第6部 第2章 第2幕: 音の 島は 鳴った 音が 1.6秒 おくれて 同じ 高さで 返る。強さ 0.5 では 返る 音だけが ぬける', () => {
  const c = C.c19_oto, [a, , b, d] = c.segs.A.parts.map(timeline), late = M.OTO19_LATE; assert.ok(Math.abs(late * stepSec(c) - 1.6) < 0.05);
  assert.deepEqual(b, a.map((e) => ({ ...e, t: e.t + late }))); assert.deepEqual(d, a.map((e) => ({ ...e, t: e.t + late * 2 })));
  const on = (l) => c.parts.filter((p) => p.minI <= l + 1e-9).map((p) => p.inst); assert.deepEqual(on(1), ['piano', 'cello', 'glass', 'glass']); assert.deepEqual(on(0.5), ['piano', 'cello']);
  const v = _TRACKS.c19_oto.parts.map((p) => p.v); assert.ok(v[2] < v[0] * 0.5 && v[3] < v[2] * 0.6, '返る 音は だんだん 小さい');
  assert.ok(a.length <= 24 && a.reduce((x, e) => x + e.len, 0) < c.segs.A.steps * 0.55, '静けさが 半分 近く');
  const f = (x) => (k) => x && k === C19B_MARK.shizuka; for (const m of [C19B_MAP.o1, C19B_MAP.o2, C19B_MAP.o3]) { assert.equal(land19bIntensity(m, 5, 5, f(false)), 1); assert.equal(land19bIntensity(m, 5, 5, f(true)), 0.5); }
});

test('第6部 第2章 第2幕: 夕けむりの 島は 4分の3。宿の 中（0.4）は チェロ・はじく 低音・ピアノだけ', () => {
  const c = C.c19_kemuri, on = (l) => c.parts.filter((p) => p.minI <= l + 1e-9).map((p) => p.inst); assert.equal(c.bar, 12); assert.deepEqual(on(0.4), ['cello', 'pizz', 'piano']); assert.equal(on(0.6).length, 5); assert.equal(on(1).length, 7);
  const p = K2_POS19, at = (q, m = C19B_MAP.k2) => land19bIntensity(m, q.x, q.y); for (const q of [p.inn, p.touji, ...p.exit]) assert.equal(at(q), 0.4); for (const q of [p.arrive, p.out, p.start, ...p.door, ...p.north]) assert.equal(at(q), 1); assert.equal(at(p.inn, C19B_MAP.k1), 1);
});

test('第6部 第2章 第2幕: 初めての 夜は 一つの 音から ふえ、つなぎ目の 前後も ほかの 所と 同じ 重なり', () => {
  const c = C.c19_hoshi, S = M.HOSHI19, T = M.HOSHI19_LAYERS; assert.deepEqual(c.form, ['intro', 'sky']); assert.equal(c.loopFrom, 1); assert.ok(Math.abs(secOf(c, ['intro']) - 31.8) < 0.1);
  const tl = c.segs.intro.parts.map(timeline), early = tl.flatMap((l) => l.filter((e) => e.t < 12)); assert.equal(early.length, 1, 'はじめは 1つの 音だけ');
  const count = (a, b) => tl.flat().filter((e) => e.t >= a && e.t < b).length; assert.ok(count(0, 48) < count(48, 96) && count(48, 96) < count(96, 144), 'ふえて いく');
  assert.ok(T.every((o) => S.sky % o.every === 0), '輪を 割り切る'); assert.ok(new Set(T.map((o) => o.every)).size >= 6);
  // 輪の おわり → はじめ は、輪の 中の ふつうの 所と 同じ: どの 重ねも、くり返しの 長さだけ ずらした 音と 同じ
  T.forEach((o, i) => { const l = timeline(c.segs.sky.parts[i + 1]).map((e) => `${e.t}|${e.ms}`), set = new Set(l); for (const x of l) { const [t, m] = x.split('|'); assert.ok(set.has(`${(Number(t) + o.every) % S.sky}|${m}`), `${o.i} ${x}`); } });
  const low = timeline(c.segs.sky.parts[1 + T.findIndex((o) => o.role === 'bass')]); assert.equal(low.reduce((a, e) => a + e.len, 0), S.sky, '低い 弦は とぎれない');
});

test('第6部 第2章 第2幕: 四つの 息は 息ごとに 楽器が 1つずつ ふえ、終わったら 無音で まつ', () => {
  const c = C.c19_iki, s = c.segs.A, at = M.IKI19.at; assert.equal(s.steps / 4, M.IKI19.end);
  const n = at.map((a, i) => s.parts.filter((p) => timeline(p).some((e) => e.t / 4 >= a && e.t / 4 < (at[i + 1] ?? 64))).length); assert.deepEqual(n, [3, 4, 5, 6]);
  assert.ok(c.segs.still.parts.every(silent) && c.loopFrom === 1);
});

const na = (o) => [{ id: 'b', side: 'enemy', c18Kind: 'nariyamazu', ...o }], ku = (o) => [{ id: 'b', side: 'enemy', c18Kind: 'kusuburi', ...o }];
test('第6部 第2章 第2幕: ボスの 合図（だん・しるし）。どちらの ボスかは、いつも 鳴る 重ねで 分かる', () => {
  const P = M.BOSS19B_PHASES, id = 'c19_boss2', c = C[id];
  for (const f of [na, ku]) assert.deepEqual([{}, { open18: 1 }, { fast18: 1 }, { open18: 1, fast18: 1 }, { down18: 1, open18: 1 }].map((o) => lord18Phase(f(o), id)), [P.fight, P.open, P.fast, P.open, P.after]);
  assert.deepEqual(back19Tags(na({ oto19: { 1: ['utsu', 2] }, mimi19: 0 })), ['nari']); assert.deepEqual(back19Tags(na({ oto19: { 1: ['utsu', 1], 2: ['iya', 3] }, mimi19: 1 })), ['nari', 'oto3', 'mimi']);
  assert.deepEqual(back19Tags(ku({ iro19: 'ten', kemu19: ['b', 1] })), ['kusu']); assert.deepEqual(back19Tags(ku({ iro19: 'aka', kemu19: ['b', 'b'] })), ['kusu', 'aka', 'kemu']); assert.equal(back19Tags([]), null);
  assert.deepEqual([...new Set(c.parts.map((p) => p.tag).filter(Boolean))].sort(), [...M.C19B_TAGS].sort());
  const of = (t) => c.parts.filter((p) => p.tag === t).map((p) => p.inst); assert.ok(!of('nari').some((i) => of('kusu').includes(i)), 'ちがう 楽器');
  const pre = compileTrack(_TRACKS.c19_boss); assert.notEqual(pre.bar, c.bar); assert.notEqual(pre.parts[0].inst, c.parts[0].inst); assert.ok(Math.abs(pre.bpm - c.bpm) > 20, '前の 幕の ボスと ちがう');
  assert.deepEqual(Object.values(P).map((n) => formOfPhase(c, n).form.length), [4, 1, 4, 1]);
});

test('第6部 第2章 第2幕: 戦いの 音は 状態が かわった 時に 1回だけ', () => {
  const snd = (f, a, b) => back19Sound(back19State(f(a)), back19State(f(b))), o = (x, m = 0, e = {}) => ({ oto19: x, mimi19: m, ...e });
  assert.equal(snd(na, o({}), o({ 1: ['utsu', 1] })), 'c19b_kasanaru'); assert.equal(snd(na, o({ 1: ['utsu', 1] }), o({ 1: ['utsu', 2] })), 'c19b_kasanaru2'); assert.equal(snd(na, o({ 1: ['utsu', 2] }), o({ 1: ['utsu', 3] })), 'c19b_kasanaru3');
  assert.equal(snd(na, o({ 1: ['utsu', 3] }), o({})), null, 'だまる: 音は しない'); assert.equal(snd(na, o({}), o({}, 1)), 'c19b_mimi'); assert.equal(snd(na, o({ 1: ['utsu', 2] }, 1), o({ 1: ['utsu', 1] })), 'c19b_kaeru'); assert.equal(snd(na, o({}, 1), o({}, 0, { open18: 1 })), null);
  assert.equal(snd(ku, { iro19: 'ten', kemu19: [1, 2] }, { iro19: 'ten', kemu19: ['b', 2] }), 'c19b_aogu'); assert.equal(snd(ku, { iro19: 'aka', kemu19: [1, 2] }, { iro19: 'shiro', kemu19: [1, 2] }), 'c19b_haze'); assert.equal(snd(ku, { iro19: 'aka', kemu19: ['b', 2] }, { iro19: 'ten', kemu19: ['b', 'b'], open18: 1 }), 'c19b_seki');
  assert.equal(snd(ku, { iro19: 'aka' }, { iro19: 'shiro', down18: 1 }), null); assert.equal(back19Sound(null, back19State(na({}))), null);
  // 本物の 流れ: はじめの 1回・同じ 状態では 鳴らない。ほかの 戦いでは 何も しない
  const log = [], tags = [], audio = { music: { id: 'c19_boss2' }, sfx: (x) => log.push(x), setTags: (x) => tags.push(x), setPhase() {}, setPinch() {}, setTimeOfDay() {}, playAmbience() {}, stopAmbience() {}, setIntensity() {} }, sa = new SceneAudio(audio, { tracks: _TRACKS, maps: {}, monsters: {} });
  sa.battleStart(null); const t = (l) => sa.battleTick({ combatants: l, boss: true }); t(na(o({ 1: ['utsu', 1] }))); t(na(o({ 1: ['utsu', 1] }))); assert.deepEqual(log, []); t(na(o({ 1: ['utsu', 2] }))); t(na(o({ 1: ['utsu', 2] }))); assert.deepEqual(log, ['c19b_kasanaru2']); assert.deepEqual(tags, [['nari']]);
  sa.battleStart(null); audio.music = { id: 'battle6' }; t([{ id: 1, side: 'enemy' }]); assert.equal(log.length, 1);
});

test('第6部 第2章 第2幕: 台本・しかけが 使う 音が ぜんぶ ある。音の 出ない 所でも 落ちない', () => {
  const dir = new URL('../public/js/', import.meta.url), files = [...readdirSync(new URL('shared/data/', dir)).filter((f) => f.startsWith('story-c19b')).map((f) => `shared/data/${f}`), 'client/c19b-play.js'], used = new Set();
  for (const f of files) { const s = readFileSync(new URL(f, dir), 'utf8'); for (const m of s.matchAll(/sndB\('(\w+)'\)/g)) used.add(`c19b_${m[1]}`); for (const m of s.matchAll(/sfx\??\.?\((?:f, )?'(c19b_\w+)'\)/g)) used.add(m[1]); }
  for (const k of ['yuki', 'ichi', 'kiteki', 'kazoe', 'namonai', 'kushami', 'ishi_mijika', 'hikaru']) used.add(`c19b_${k}`); // 音が 帰る 場面（at19 の 表）
  assert.ok(used.size >= 28, String(used.size)); for (const id of used) assert.ok(SFX_C19B[id], id);
  for (const id of C19B_SFX_IDS) SFX_C19B[id]({ ctx: null, noise() {}, tone() {} }, () => {});
});
