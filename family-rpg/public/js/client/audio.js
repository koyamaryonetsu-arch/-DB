// おんがくと こうかおん（Web Audio で その場で つくる。きょくは すべて オリジナル）
import { hideC14a } from '../shared/maps/c14a-flags.js'; // 第141回: まだ 開いて いない 幕の 物を 一覧に 出さない
import { SFX_R26 } from './sfx-r26.js';
import { SFX_R27 } from './sfx-r27.js';
import { SFX_R29 } from './sfx-r29.js';
import { SFX_R33 } from './sfx-r33.js';
import { SFX_PK } from './sfx-pokemon.js';
import { SFX_DQ } from './sfx-dqm.js';
// 第48回の 大技の ためる 音・はなつ 音（sfx-ax.js）
import { SFX_AX } from './sfx-ax.js';
import { KUMOI_TRACKS } from './audio-kumoi.js';
import { HOSHIYOMI_TRACKS } from './audio-hoshiyomi.js';
import { EARTH_TRACKS } from './audio-earth.js';
import { CASTLE_TRACKS } from './audio-castle.js';
import { TOP_TRACKS } from './audio-top.js';
import { CH6_TRACKS } from './audio-ch6.js';
// 第2部 第8章 第2幕: ペイニックと パニクル・よみの王ハデロスの 曲（audio-c8b.js）
import { C8B_TRACKS } from './audio-c8b.js';
// 第2部 第8章 第3幕: マジカメック・初代大魔王クッパードの 曲（audio-c8c.js）
import { C8C_TRACKS } from './audio-c8c.js';
// 第77回 B: 作りなおした 曲（下で 前の 曲の 上に かぶせる）
import { R77A_TRACKS } from './audio-r77a.js';
import { R77B_TRACKS } from './audio-r77b.js';
import { C8R_TRACKS } from './audio-c8r.js';
import { C9A_TRACKS } from './audio-c9a.js';
import { C9B_TRACKS } from './audio-c9b.js';
import { C9C_TRACKS } from './audio-c9c.js';
import { C9D_TRACKS } from './audio-c9d.js';
import { C10A_TRACKS } from './audio-c10a.js';
import { C10B_TRACKS } from './audio-c10b.js';
import { C10C_TRACKS } from './audio-c10c.js';
import { C10D_TRACKS } from './audio-c10d.js';
import { C11A_TRACKS } from './audio-c11a.js';
import { C11B_TRACKS } from './audio-c11b.js';
import { C11C_TRACKS } from './audio-c11c.js';
import { C11D_TRACKS } from './audio-c11d.js';
import { C12A_TRACKS } from './audio-c12a.js';
import { C12B_TRACKS } from './audio-c12b.js';
import { C12C_TRACKS } from './audio-c12c.js';
import { C12D_TRACKS } from './audio-c12d.js';
import { C13A_TRACKS } from './audio-c13a.js';
import { C13B_TRACKS } from './audio-c13b.js';
import { C13C_TRACKS } from './audio-c13c.js';
import { C13D_TRACKS } from './audio-c13d.js';
import { C14A_TRACKS } from './audio-c14a.js';
// 第4部 第3章 第1幕: 笛ふきの ボス戦の 前ぶれの 合図（sfx-c14a.js）
import { SFX_C14A } from './sfx-c14a.js';
// 第4部 第3章 第2幕（第146回 F班）: 曲と 場面の 音。幕が 開くまで 一覧に 出さない
import { hideC14b } from '../shared/maps/c14b-flags.js';
import { C14B_TRACKS } from './audio-c14b.js';
import { SFX_C14B } from './sfx-c14b.js';
import { SFX_C15AX } from './sfx-c15ax.js';
import { SFX_C18A } from './sfx-c18a.js';
import { SFX_C18C } from './sfx-c18c.js';
import { SFX_C18D } from './sfx-c18d.js';
import { SFX_C19A } from './sfx-c19a.js';
import { SFX_C19B } from './sfx-c19b.js';
// 第4部 第3章 第3幕・第4幕（第147回 F班）
import { hideC14c } from '../shared/maps/c14c-flags.js';
import { hideC14d } from '../shared/maps/c14d-flags.js';
import { C14C_TRACKS } from './audio-c14c.js';
import { C14D_TRACKS } from './audio-c14d.js';
// 第5部 第1章 第1幕（第150回 F班）
import { hideC15a } from '../shared/maps/c15a-flags.js';
import { C15A_MUSIC } from './audio-c15a.js';
import { hideC15b } from '../shared/maps/c15b-flags.js'; // 第1章 第2幕（第151回 F班）
import { C15B_MUSIC } from './audio-c15b.js';
import { hideC15c } from '../shared/maps/c15c-flags.js'; // 第1章 第3幕・第4幕（第153・154回 F班）
import { C15C_MUSIC } from './audio-c15c.js';
import { hideC15d } from '../shared/maps/c15d-flags.js';
import { C15D_MUSIC } from './audio-c15d.js';
import { hideC16a } from '../shared/maps/c16a-flags.js';
import { C16A_MUSIC } from './audio-c16a.js';
import { hideC16b } from '../shared/maps/c16b-flags.js';
import { hideC16c } from '../shared/maps/c16c-flags.js';
import { C16B_MUSIC, C16C_MUSIC } from './audio-c16bc.js';
import { hideC16d } from '../shared/maps/c16d-flags.js';
import { C16D_MUSIC } from './audio-c16d.js';
import { hideC17a } from '../shared/maps/c17a-flags.js';
import { hideC17b } from '../shared/maps/c17b-flags.js';
import { C17A_MUSIC, C17B_MUSIC } from './audio-c17ab.js';
import { hideC17c } from '../shared/maps/c17c-flags.js';
import { hideC17d } from '../shared/maps/c17d-flags.js';
import { C17C_MUSIC, C17D_MUSIC } from './audio-c17cd.js';
import { hideC18a } from '../shared/maps/c18a-flags.js';
import { C18A_MUSIC } from './audio-c18a.js';
import { hideC18b } from '../shared/maps/c18b-flags.js';
import { C18B_MUSIC } from './audio-c18b.js';
import { C18C_MUSIC, hideC18cMusic } from './audio-c18c.js';
import { C18D_MUSIC, hideC18dMusic } from './audio-c18d.js';
import { C19A_MUSIC, hideC19aMusic } from './audio-c19a.js';
import { C19B_MUSIC, hideC19bMusic } from './audio-c19b.js';

// 第77回: 音を 作る ところは music-engine.js（新しい音・前の音）。ここは 曲の データと こうかおん
import { MusicEngine, AdaptiveState, legacyParse, blipFreq } from './music-engine.js';
import { TRACK_TRIM } from './audio-trim.js';

// 'C5:4 D5:2 r:2' → [{f, len}]（第76回までの 読み方。テストが つかう）
const parse = legacyParse;

// ───────────── きょく ─────────────
const TRACKS = {
  title: {
    bpm: 84,
    ch: [
      { w: 'pulse', v: 0.11, n: 'G4:4 C5:4 E5:4 G5:4 A5:8 G5:4 E5:4 F5:4 E5:4 D5:4 C5:4 D5:12 r:4 E5:4 G5:4 C6:6 B5:2 A5:8 F5:4 A5:4 G5:4 E5:4 D5:4 E5:4 C5:16' },
      { w: 'triangle', v: 0.22, n: 'C3:16 F2:16 D3:8 G2:8 G2:16 C3:16 F2:16 G2:16 C3:16' },
      { w: 'square', v: 0.04, n: 'E4:16 C4:16 A3:8 B3:8 B3:16 G4:16 A4:16 B3:16 E4:16' },
    ],
  },
  field: {
    bpm: 132,
    ch: [
      { w: 'pulse', v: 0.1, n: 'A4:4 D5:2 E5:2 F#5:4 E5:2 D5:2 B4:4 G5:4 F#5:2 E5:2 D5:4 C#5:4 E5:2 D5:2 C#5:2 B4:2 A4:4 D5:6 A4:2 D5:8 F#5:4 B5:2 A5:2 F#5:4 D5:4 G5:4 F#5:2 E5:2 D5:2 E5:2 B4:4 E5:4 G5:2 F#5:2 E5:4 D5:2 C#5:2 A4:4 C#5:4 E5:4 A5:4' },
      { w: 'triangle', v: 0.22, n: 'D3:4 A2:4 D3:4 A2:4 G2:4 D3:4 G2:4 D3:4 A2:4 E3:4 A2:4 E3:4 D3:4 A2:4 D3:4 D3:4 B2:4 F#3:4 B2:4 F#3:4 G2:4 D3:4 G2:4 D3:4 E3:4 B2:4 E3:4 B2:4 A2:4 E3:4 A2:4 C#3:4' },
      { w: 'square', v: 0.035, n: 'F#4:8 A4:8 G4:8 B4:8 E4:8 A4:8 F#4:8 D4:8 D4:8 F#4:8 B3:8 D4:8 G4:8 E4:8 E4:8 C#4:8' },
      { drums: true, v: 0.5, n: 'k:2 h:2 s:2 h:2 k:2 h:2 s:2 h:2 '.repeat(8) },
    ],
  },
  village: {
    bpm: 104,
    ch: [
      { w: 'pulse', v: 0.1, n: 'A4:6 C5:2 A4:4 G4:6 E4:2 G4:4 F4:4 A4:4 D5:4 C5:8 Bb4:4 A4:6 C5:2 F5:4 E5:4 D5:4 C5:4 D5:4 C5:4 A4:4 F4:12' },
      { w: 'triangle', v: 0.2, n: 'F2:12 C3:12 D3:12 Bb2:12 F2:12 C3:12 Bb2:12 F2:12' },
      { w: 'square', v: 0.035, n: 'r:4 A3:4 C4:4 r:4 G3:4 C4:4 r:4 F3:4 A3:4 r:4 F3:4 D4:4 r:4 A3:4 C4:4 r:4 G3:4 E4:4 r:4 F3:4 D4:4 r:4 A3:4 C4:4' },
    ],
  },
  town: {
    bpm: 116,
    ch: [
      { w: 'pulse', v: 0.1, n: 'D5:2 B4:2 G4:2 B4:2 D5:4 G5:4 E5:3 D5:1 B4:4 G4:4 E4:4 C5:2 E5:2 G5:4 E5:2 C5:2 E5:4 D5:4 F#5:4 A5:6 r:2 B5:4 A5:2 G5:2 D5:4 B4:4 G5:4 F#5:2 E5:2 B4:8 C5:2 E5:2 A5:4 D5:2 F#5:2 A5:4 G5:8 D5:4 G4:4' },
      { w: 'triangle', v: 0.22, n: 'G2:4 D3:4 G2:4 D3:4 E2:4 B2:4 E2:4 B2:4 C3:4 G2:4 C3:4 G2:4 D3:4 A2:4 D3:4 F#2:4 G2:4 D3:4 G2:4 D3:4 E2:4 B2:4 E2:4 B2:4 A2:4 E3:4 D3:4 F#2:4 G2:4 D3:4 G2:8' },
      { w: 'square', v: 0.03, n: 'B3:16 G3:16 E4:16 F#4:16 B3:16 G3:16 E4:8 F#4:8 B3:16' },
      { drums: true, v: 0.45, n: 'k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2 '.repeat(8) },
    ],
  },
  forest: {
    bpm: 100,
    ch: [
      { w: 'pulse', v: 0.09, n: 'E5:4 F#5:2 G5:2 A5:4 G5:2 F#5:2 E5:4 D5:4 B4:8 C#5:4 D5:2 E5:2 F#5:4 E5:2 D5:2 E5:16 G5:4 A5:2 B5:2 A5:4 G5:2 F#5:2 E5:4 F#5:4 D5:8 C#5:4 E5:4 A4:4 D5:4 E5:16' },
      { w: 'triangle', v: 0.2, n: 'E2:4 B2:4 E2:4 B2:4 D2:4 A2:4 D2:4 A2:4 A2:4 E3:4 A2:4 E3:4 E2:4 B2:4 E2:4 B2:4 G2:4 D3:4 G2:4 D3:4 D2:4 A2:4 D2:4 A2:4 A2:4 E3:4 A2:4 E3:4 E2:4 B2:4 E2:8' },
      { drums: true, v: 0.3, n: 'k:4 h:4 s:4 h:4 '.repeat(8) },
    ],
  },
  shrine: {
    bpm: 92,
    ch: [
      { w: 'triangle', v: 0.13, n: 'E5:2 B4:2 G4:2 B4:2 E5:2 B4:2 G4:2 B4:2 F#5:2 C#5:2 A4:2 C#5:2 F#5:2 C#5:2 A4:2 C#5:2 G5:2 D5:2 B4:2 D5:2 G5:2 D5:2 B4:2 D5:2 F#5:2 D5:2 A4:2 D5:2 E5:8' },
      { w: 'triangle', v: 0.16, n: 'E3:16 A2:16 G2:16 D3:8 E3:8' },
    ],
  },
  cave: {
    bpm: 84,
    ch: [
      { w: 'square', v: 0.06, n: 'A4:8 r:4 E5:4 D5:8 C5:4 B4:4 A4:4 C5:4 E5:4 G5:4 F5:12 E5:4 D5:8 r:4 F5:4 E5:8 C5:4 A4:4 B4:4 C5:4 D5:4 E5:4 A4:16' },
      { w: 'triangle', v: 0.22, n: 'A2:16 F2:16 C3:16 D3:16 Bb2:16 A2:16 E2:16 A2:16' },
      { w: 'saw', v: 0.025, n: 'E4:16 C4:16 G4:16 A4:16 F4:16 E4:16 G#4:16 E4:16' },
      { drums: true, v: 0.35, n: 'k:4 r:12 '.repeat(8) },
    ],
  },
  // 第2章: 海（6/8 の ふなうた）
  sea: {
    bpm: 120,
    ch: [
      { w: 'pulse', v: 0.1, n: 'C5:4 F5:2 A5:4 G5:2 F5:6 C5:6 D5:4 G5:2 Bb5:4 A5:2 G5:6 r:6 A5:4 G5:2 F5:4 E5:2 D5:4 E5:2 F5:4 D5:2 C5:4 A4:2 Bb4:4 G4:2 F4:12 A4:4 C5:2 F5:4 A5:2 C6:6 A5:6 Bb5:4 A5:2 G5:4 F5:2 E5:6 C5:6 D5:4 F5:2 Bb5:4 D6:2 C6:4 A5:2 F5:4 A5:2 G5:4 E5:2 C5:4 E5:2 F5:12' },
      { w: 'triangle', v: 0.22, n: 'F2:6 C3:6 F2:6 A2:6 Bb2:6 D3:6 C3:6 G2:6 F2:6 C3:6 Bb2:6 F2:6 C3:6 C2:6 F2:6 C3:6 F2:6 C3:6 F2:6 A2:6 Bb2:6 D3:6 C3:6 E3:6 Bb2:6 D3:6 F2:6 A2:6 C3:6 C2:6 F2:6 F2:6' },
      { w: 'square', v: 0.03, n: 'A4:12 A4:12 Bb4:12 G4:12 A4:12 F4:12 E4:12 F4:12 C5:12 C5:12 D5:12 C5:12 D5:12 C5:12 Bb4:12 A4:12' },
      { drums: true, v: 0.4, n: 'k:2 h:2 h:2 s:2 h:2 h:2 '.repeat(16) },
    ],
  },
  // 第2章: 嵐の塔
  tower: {
    bpm: 108,
    ch: [
      { w: 'pulse', v: 0.09, n: 'D5:4 F5:4 E5:2 D5:2 C#5:4 D5:6 A4:2 A4:8 Bb4:4 D5:4 C5:2 Bb4:2 A4:4 G4:6 A4:2 E4:8 F4:4 A4:4 D5:4 F5:4 E5:4 G5:4 A5:8 G5:2 F5:2 E5:2 D5:2 C#5:4 E5:4 D5:16' },
      { w: 'triangle', v: 0.24, n: ('D2:2 D3:2 '.repeat(8) + 'Bb1:2 Bb2:2 '.repeat(4) + 'A1:2 A2:2 '.repeat(4) + 'D2:2 D3:2 '.repeat(4) + 'C2:2 C3:2 '.repeat(4) + 'A1:2 A2:2 '.repeat(4) + 'D2:2 D3:2 '.repeat(4)) },
      { w: 'saw', v: 0.025, n: 'F4:16 F4:16 F4:16 E4:16 A4:16 G4:16 E4:16 F4:16' },
      { drums: true, v: 0.4, n: 'k:4 h:4 s:4 h:4 '.repeat(8) },
    ],
  },
  // 第3章: シロガネ地方（ひろくて すんだ 雪原。すこし さびしく、でも 冒険の わくわく）
  snow: {
    bpm: 116,
    ch: [
      { w: 'pulse', v: 0.1, n: 'E4:2 G4:2 B4:4 E5:6 D5:2 C5:4 B4:2 A4:2 G4:6 r:2 B4:2 D5:2 G5:4 F#5:4 D5:4 A4:12 r:4 E4:2 G4:2 B4:4 E5:6 F#5:2 G5:4 F#5:2 E5:2 C5:6 E5:2 A5:4 G5:2 F#5:2 E5:4 C5:4 D#5:12 r:4 E5:6 G5:2 E5:4 C5:4 F#5:6 A5:2 F#5:4 D5:4 B5:6 A5:2 F#5:4 D5:4 E5:4 G5:4 B5:8 C6:6 B5:2 A5:4 G5:4 F#5:4 A5:4 D5:8 D#5:4 F#5:4 B5:6 A5:2 G5:4 F#5:2 D#5:2 E5:8' },
      { w: 'triangle', v: 0.22, n: 'E2:4 B2:4 E3:4 B2:4 C2:4 G2:4 C3:4 G2:4 G2:4 D3:4 G3:4 D3:4 D2:4 A2:4 D3:4 A2:4 E2:4 B2:4 E3:4 B2:4 C2:4 G2:4 C3:4 G2:4 A2:4 E3:4 A3:4 E3:4 B1:4 F#2:4 B2:4 F#2:4 C2:4 G2:4 C3:4 G2:4 D2:4 A2:4 D3:4 A2:4 B1:4 F#2:4 B2:4 F#2:4 E2:4 B2:4 E3:4 B2:4 C2:4 G2:4 C3:4 G2:4 D2:4 A2:4 D3:4 A2:4 B1:4 F#2:4 B2:4 D#3:4 E2:4 B2:4 E3:4 E2:4' },
      { w: 'square', v: 0.03, n: 'G4:16 E4:16 D4:16 F#4:16 G4:16 E4:16 E4:16 F#4:16 G4:16 A4:16 F#4:16 G4:16 E4:16 F#4:16 D#4:16 B3:16' },
      { drums: true, v: 0.35, n: 'k:4 h:2 h:2 h:4 h:2 h:2 '.repeat(15) + 'k:4 h:2 h:2 s:4 s:2 s:2 ' },
    ],
  },
  // 第3章: 竜守りの村・温泉の里（だんろの そばの ような あたたかい ワルツ）
  snowtown: {
    bpm: 92,
    ch: [
      { w: 'triangle', v: 0.15, n: 'C5:4 F5:4 A5:4 G5:6 F5:2 D5:4 F5:4 D5:4 Bb4:4 C5:6 D5:2 E5:4 C5:4 F5:4 A5:4 C6:8 A5:4 G5:4 F5:4 D5:4 F5:8 E5:4 D5:4 F5:4 A5:4 Bb5:6 A5:2 G5:4 A5:4 G5:4 F5:4 E5:8 C5:4 D5:4 F5:4 Bb5:4 A5:6 G5:2 E5:4 F5:4 A4:4 D5:4 E5:6 D5:2 C5:4' },
      { w: 'triangle', v: 0.17, n: 'F2:4 C3:4 A2:4 D2:4 A2:4 F2:4 Bb1:4 F2:4 D2:4 C2:4 G2:4 E2:4 F2:4 C3:4 A2:4 A1:4 E2:4 C3:4 Bb1:4 F2:4 D2:4 C2:4 G2:4 E2:4 D2:4 A2:4 F2:4 Bb1:4 F2:4 D2:4 F2:4 C3:4 A2:4 C2:4 G2:4 E2:4 Bb1:4 F2:4 D2:4 C2:4 G2:4 E2:4 D2:4 A2:4 F2:4 C2:4 G2:4 Bb2:4' },
      { w: 'square', v: 0.028, n: 'r:4 A3:4 C4:4 r:4 F3:4 A3:4 r:4 Bb3:4 D4:4 r:4 G3:4 C4:4 r:4 A3:4 C4:4 r:4 A3:4 E4:4 r:4 Bb3:4 D4:4 r:4 G3:4 E4:4 r:4 F3:4 A3:4 r:4 Bb3:4 F4:4 r:4 A3:4 C4:4 r:4 G3:4 E4:4 r:4 D4:4 F4:4 r:4 E4:4 G4:4 r:4 F3:4 A3:4 r:4 E3:4 G3:4' },
      { drums: true, v: 0.18, n: 'k:4 h:4 h:4 '.repeat(16) },
    ],
  },
  // 第3章: 鉱山の町・鉱山（はたらく リズム。カーン カーンと かなづちの 音）
  mine: {
    bpm: 126,
    ch: [
      { w: 'pulse', v: 0.09, n: 'D5:2 D5:2 F5:2 A5:2 G5:4 F5:4 E5:2 F5:2 D5:4 A4:8 C5:2 C5:2 E5:2 G5:2 F5:4 E5:4 D5:2 E5:2 C5:4 G4:8 Bb4:2 D5:2 F5:4 Bb5:4 A5:4 G5:2 F5:2 D5:4 F5:8 E5:2 C#5:2 E5:2 A5:2 G5:4 E5:4 C#5:4 E5:4 A4:8 F5:4 F5:2 G5:2 A5:4 D6:4 C6:4 A5:2 F5:2 C5:4 F5:4 E5:4 E5:2 F5:2 G5:4 C6:4 B5:4 G5:2 D5:2 B4:4 D5:4 D5:2 F5:2 Bb5:4 A5:2 G5:2 F5:4 E5:2 G5:2 C6:4 Bb5:2 A5:2 G5:4 A5:6 G5:2 F5:4 E5:4 C#5:4 E5:4 A5:4 r:4' },
      { w: 'triangle', v: 0.23, n: ('D2:2 D3:2 r:2 D2:2 A2:2 D3:2 C3:2 A2:2 '.repeat(2) + 'C2:2 C3:2 r:2 C2:2 G2:2 C3:2 Bb2:2 G2:2 '.repeat(2) + 'Bb1:2 Bb2:2 r:2 Bb1:2 F2:2 Bb2:2 A2:2 F2:2 '.repeat(2) + 'A1:2 A2:2 r:2 A1:2 E2:2 A2:2 G2:2 E2:2 '.repeat(2) + 'D2:2 D3:2 r:2 D2:2 A2:2 D3:2 C3:2 A2:2 F2:2 F3:2 r:2 F2:2 C3:2 F3:2 E3:2 C3:2 C2:2 C3:2 r:2 C2:2 G2:2 C3:2 Bb2:2 G2:2 G1:2 G2:2 r:2 G1:2 D2:2 G2:2 F2:2 D2:2 Bb1:2 Bb2:2 r:2 Bb1:2 F2:2 Bb2:2 A2:2 F2:2 C2:2 C3:2 r:2 C2:2 G2:2 C3:2 Bb2:2 G2:2 ' + 'A1:2 A2:2 r:2 A1:2 E2:2 A2:2 G2:2 E2:2 '.repeat(2)) },
      { w: 'square', v: 0.022, n: 'r:4 A6:1 r:3 r:4 A6:1 r:1 A6:1 r:1 '.repeat(7) + 'r:4 A6:1 r:3 E6:1 r:1 A6:1 r:1 E6:1 r:1 A6:1 r:1 ' + 'r:4 D6:1 r:3 r:4 D6:1 r:1 D6:1 r:1 '.repeat(7) + 'r:4 A6:1 r:3 E6:1 r:1 A6:1 r:1 E6:1 r:1 A6:1 r:1 ' },
      { drums: true, v: 0.45, n: 'k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2 '.repeat(15) + 'k:2 s:1 s:1 s:2 h:2 k:2 s:1 s:1 s:2 s:2 ' },
    ],
  },
  // 第3章: 炎の山（あつくて きんちょうする。ぐいぐい すすむ）
  volcano: {
    bpm: 144,
    ch: [
      { w: 'pulse', v: 0.09, n: 'C5:2 r:2 C5:2 Eb5:2 G5:4 F5:2 Eb5:2 D5:2 Eb5:2 C5:4 G4:8 Db5:2 r:2 Db5:2 F5:2 Ab5:4 G5:2 F5:2 Eb5:2 F5:2 Db5:4 Ab4:8 G5:4 Ab5:2 G5:2 Eb5:4 C5:4 D5:4 Eb5:2 D5:2 B4:8 Bb4:4 D5:4 F5:4 Bb5:4 Ab5:6 G5:2 B4:4 D5:4 C6:4 Ab5:2 F5:2 C5:4 F5:4 G5:2 Ab5:2 G5:2 F5:2 Eb5:4 C5:4 Db6:4 Ab5:2 F5:2 Db5:4 F5:4 Ab5:2 Bb5:2 Ab5:2 F5:2 Eb5:4 Db5:4 C5:4 Eb5:4 Ab5:4 C6:4 D6:4 Bb5:4 F5:4 D5:4 B5:6 G5:2 D5:4 B4:4 G5:2 F5:2 Eb5:2 D5:2 B4:8' },
      { w: 'triangle', v: 0.25, n: ('C2:2 C2:2 C3:2 C2:2 C2:2 Bb2:2 C2:2 G2:2 '.repeat(2) + 'Db2:2 Db2:2 Db3:2 Db2:2 Db2:2 C3:2 Db2:2 Ab2:2 '.repeat(2) + 'C2:2 C2:2 C3:2 C2:2 C2:2 Bb2:2 C2:2 G2:2 '.repeat(2) + 'Bb1:2 Bb1:2 Bb2:2 Bb1:2 Bb1:2 Ab2:2 Bb1:2 F2:2 ' + 'Ab1:2 Ab1:2 Ab2:2 Ab1:2 G1:2 G1:2 G2:2 G1:2 ' + 'F1:2 F1:2 F2:2 F1:2 F1:2 Eb2:2 F1:2 C2:2 '.repeat(2) + 'Db2:2 Db2:2 Db3:2 Db2:2 Db2:2 C3:2 Db2:2 Ab2:2 '.repeat(2) + 'Ab1:2 Ab1:2 Ab2:2 Ab1:2 Ab1:2 G2:2 Ab1:2 Eb2:2 ' + 'Bb1:2 Bb1:2 Bb2:2 Bb1:2 Bb1:2 Ab2:2 Bb1:2 F2:2 ' + 'G1:2 G1:2 G2:2 G1:2 G1:2 F2:2 G1:2 D2:2 '.repeat(2)) },
      { w: 'saw', v: 0.026, n: 'G4:16 G4:16 Ab4:16 F4:16 Eb4:16 G4:16 F4:16 Eb4:8 D4:8 F4:16 Ab4:16 F4:16 Ab4:16 Eb4:16 F4:16 D4:16 B3:16' },
      { drums: true, v: 0.44, n: 'k:2 h:1 h:1 s:2 h:2 k:2 k:1 h:1 s:2 k:2 '.repeat(15) + 'k:2 s:1 s:1 s:2 s:1 s:1 k:2 s:1 s:1 s:2 s:2 ' },
    ],
  },
  // 第3章: 竜の試練の神殿・星竜山（おごそかで ふしぎ。たかい ところ）
  temple: {
    bpm: 76,
    ch: [
      { w: 'triangle', v: 0.15, n: 'E5:8 A5:8 G5:4 F5:4 E5:8 D5:8 G5:6 F5:2 E5:16 A5:8 C6:6 B5:2 A5:4 G5:4 F5:8 F5:4 E5:4 D5:4 F5:4 E5:8 G#5:8 A5:8 C6:8 B5:8 D6:6 C6:2 C6:4 B5:4 A5:8 E5:12 r:4 F5:8 A5:6 G5:2 G5:8 B5:6 A5:2 A5:4 G5:4 F5:4 E5:4 G#5:6 F5:2 E5:8' },
      { w: 'square', v: 0.026, n: 'A4:2 C5:2 E5:2 A5:2 E5:2 C5:2 A4:2 E4:2 F4:2 A4:2 C5:2 F5:2 C5:2 A4:2 F4:2 C4:2 G4:2 B4:2 D5:2 G5:2 D5:2 B4:2 G4:2 D4:2 E4:2 G4:2 B4:2 E5:2 B4:2 G4:2 E4:2 B3:2 A4:2 C5:2 E5:2 A5:2 E5:2 C5:2 A4:2 E4:2 F4:2 A4:2 C5:2 F5:2 C5:2 A4:2 F4:2 C4:2 D4:2 F4:2 A4:2 D5:2 A4:2 F4:2 D4:2 A3:2 E4:2 G#4:2 B4:2 E5:2 B4:2 G#4:2 E4:2 B3:2 F4:2 A4:2 C5:2 F5:2 C5:2 A4:2 F4:2 C4:2 G4:2 B4:2 D5:2 G5:2 D5:2 B4:2 G4:2 D4:2 A4:2 C5:2 E5:2 A5:2 E5:2 C5:2 A4:2 E4:2 A4:2 C5:2 E5:2 A5:2 E5:2 C5:2 A4:2 E4:2 D4:2 F4:2 A4:2 D5:2 A4:2 F4:2 D4:2 A3:2 E4:2 G4:2 B4:2 E5:2 B4:2 G4:2 E4:2 B3:2 F4:2 A4:2 C5:2 F5:2 C5:2 A4:2 F4:2 C4:2 E4:2 G#4:2 B4:2 E5:2 B4:2 G#4:2 E4:2 B3:2' },
      { w: 'triangle', v: 0.18, n: 'A2:16 F2:16 G2:16 E2:16 A2:16 F2:16 D2:16 E2:16 F2:16 G2:16 A2:16 A2:16 D2:16 E2:16 F2:16 E2:16' },
      { drums: true, v: 0.26, n: 'k:4 r:12 '.repeat(16) },
    ],
  },
  // 第3章: 炎の魔女イグニアとの たたかい（四ツ影との とくべつな たたかい）
  boss3: {
    bpm: 172,
    ch: [
      { w: 'pulse', v: 0.1, n: 'F5:2 C5:2 F5:2 Ab5:2 G5:2 F5:2 E5:2 F5:2 Ab5:2 F5:2 Db5:2 F5:2 Ab5:4 Bb5:4 Db6:4 C6:2 Bb5:2 F5:4 Db5:4 C5:2 E5:2 G5:2 C6:2 Bb5:4 G5:4 F5:2 C5:2 F5:2 Ab5:2 G5:2 F5:2 E5:2 F5:2 Ab5:2 Bb5:2 C6:2 Db6:2 C6:4 Ab5:4 G5:2 Bb5:2 Eb6:2 Bb5:2 G5:4 Eb5:4 E5:4 G5:4 C6:6 Bb5:2 Ab5:6 F5:2 Db6:8 G5:6 Eb5:2 Bb5:8 G5:4 Ab5:2 G5:2 Eb5:4 C5:4 F5:4 G5:2 Ab5:2 C6:8 Db6:6 C6:2 Bb5:4 F5:4 E6:6 D6:2 C6:4 G5:4 F6:4 Db6:4 G6:4 Eb6:4 E6:2 C6:2 G5:2 E5:2 C5:4 r:4' },
      { w: 'triangle', v: 0.25, n: 'F1:2 F2:2 F1:2 F2:2 F1:2 F2:2 G1:2 C2:2 Db2:2 Db3:2 Db2:2 Db3:2 Db2:2 Db3:2 C3:2 Ab2:2 Bb1:2 Bb2:2 Bb1:2 Bb2:2 Bb1:2 Bb2:2 Ab2:2 F2:2 C2:2 C3:2 C2:2 C3:2 C2:2 C3:2 Bb2:2 G2:2 F1:2 F2:2 F1:2 F2:2 F1:2 F2:2 G1:2 C2:2 Db2:2 Db3:2 Db2:2 Db3:2 Db2:2 Db3:2 C3:2 Ab2:2 Eb2:2 Eb3:2 Eb2:2 Eb3:2 Eb2:2 Eb3:2 Db3:2 Bb2:2 C2:2 C3:2 C2:2 C3:2 E2:2 G2:2 Bb2:2 C3:2 Db2:2 Db3:2 Db2:2 Db3:2 Db2:2 Db3:2 Db2:2 Db3:2 Eb2:2 Eb3:2 Eb2:2 Eb3:2 Eb2:2 Eb3:2 Eb2:2 Eb3:2 C2:2 C3:2 C2:2 C3:2 C2:2 C3:2 Bb2:2 G2:2 F1:2 F2:2 F1:2 F2:2 F1:2 F2:2 G2:2 Ab2:2 Bb1:2 Bb2:2 Bb1:2 Bb2:2 Bb1:2 Bb2:2 C3:2 Db3:2 C2:2 C3:2 C2:2 C3:2 C2:2 C3:2 C2:2 C3:2 Db2:2 Db3:2 Db2:2 Db3:2 Eb2:2 Eb3:2 Eb2:2 Eb3:2 C2:2 C3:2 C2:2 C3:2 C2:2 E2:2 G2:2 Bb2:2' },
      { w: 'saw', v: 0.03, n: 'C4:16 Db4:16 F4:16 E4:16 C4:16 F4:16 G4:16 E4:16 F4:16 G4:16 Eb4:16 C4:16 Db4:16 E4:16 F4:8 G4:8 E4:16' },
      { drums: true, v: 0.6, n: 'k:2 h:1 h:1 s:2 h:1 k:1 k:2 h:1 h:1 s:2 k:1 h:1 '.repeat(15) + 'k:1 k:1 s:1 s:1 k:1 k:1 s:1 s:1 s:1 s:1 s:1 s:1 k:2 s:2 ' },
    ],
  },
  // 第3章: 星の竜アステル（めざめ・竜に のって 空を とぶ。おおらかに 空へ）
  dragon: {
    bpm: 104,
    ch: [
      { w: 'pulse', v: 0.1, n: 'A4:4 D5:4 F#5:6 E5:2 E5:4 G#5:4 B5:8 A5:4 G5:2 F#5:2 D5:4 B4:4 F#5:6 E5:2 D5:8 B4:4 D5:4 F#5:6 E5:2 A5:6 F#5:2 E5:4 C#5:4 D5:4 G5:4 B5:6 A5:2 A5:12 r:4 A5:4 D6:4 F#6:6 E6:2 E6:4 B5:4 G#5:8 G5:4 B5:4 D6:6 C#6:2 B5:8 F#5:8 G5:4 B5:4 E6:6 D6:2 C#6:4 A5:4 E5:8 D6:6 B5:2 G5:4 B5:4 E6:4 C#6:4 A5:4 E5:4' },
      { w: 'square', v: 0.028, n: 'D4:2 A4:2 D5:2 F#5:2 A5:2 F#5:2 D5:2 A4:2 E4:2 B4:2 E5:2 G#5:2 B5:2 G#5:2 E5:2 B4:2 G3:2 D4:2 G4:2 B4:2 D5:2 B4:2 G4:2 D4:2 D4:2 A4:2 D5:2 F#5:2 A5:2 F#5:2 D5:2 A4:2 B3:2 F#4:2 B4:2 D5:2 F#5:2 D5:2 B4:2 F#4:2 F#3:2 C#4:2 F#4:2 A4:2 C#5:2 A4:2 F#4:2 C#4:2 G3:2 D4:2 G4:2 B4:2 D5:2 B4:2 G4:2 D4:2 A3:2 E4:2 A4:2 C#5:2 E5:2 C#5:2 A4:2 E4:2 D4:2 A4:2 D5:2 F#5:2 A5:2 F#5:2 D5:2 A4:2 E4:2 B4:2 E5:2 G#5:2 B5:2 G#5:2 E5:2 B4:2 G3:2 D4:2 G4:2 B4:2 D5:2 B4:2 G4:2 D4:2 B3:2 F#4:2 B4:2 D5:2 F#5:2 D5:2 B4:2 F#4:2 E3:2 B3:2 E4:2 G4:2 B4:2 G4:2 E4:2 B3:2 A3:2 E4:2 A4:2 C#5:2 E5:2 C#5:2 A4:2 E4:2 G3:2 D4:2 G4:2 B4:2 D5:2 B4:2 G4:2 D4:2 A3:2 E4:2 A4:2 C#5:2 E5:2 C#5:2 A4:2 E4:2' },
      { w: 'triangle', v: 0.22, n: 'D2:8 A2:8 E2:8 B2:8 G2:8 D3:8 D2:8 A2:8 B1:8 F#2:8 F#2:8 C#3:8 G2:8 D3:8 A2:8 E2:8 D2:8 A2:8 E2:8 B2:8 G2:8 D3:8 B1:8 F#2:8 E2:8 B2:8 A2:8 E3:8 G2:8 D3:8 A2:8 C#3:8' },
      { drums: true, v: 0.36, n: 'k:4 h:2 h:2 s:4 h:2 k:2 '.repeat(15) + 'k:4 s:2 s:2 k:2 s:2 s:2 s:2 ' },
    ],
  },
  // 第4章: 砂ばく（昼）・コガネ地方（あつくて ひろい 砂の 海。ラクダの あゆみの リズムに、ひくい 音が ずっと つづく）
  // ※ たいこの パートに r を つかうと「s」の 音が 出るので、すきまは 前の 音を ながく して つくる
  desert: {
    bpm: 112,
    ch: [
      { w: 'pulse', v: 0.1, n: 'A4:2 D5:2 F#5:3 G5:1 A5:4 Bb5:2 A5:2 G5:2 F#5:2 Eb5:4 D5:8 C5:2 Eb5:2 G5:3 A5:1 Bb5:4 C6:2 Bb5:2 A5:4 F#5:2 G5:2 A5:8 A4:2 D5:2 F#5:3 G5:1 A5:4 Bb5:2 A5:2 C6:6 Bb5:2 A5:4 G5:4 Bb5:3 C6:1 Bb5:2 G5:2 Eb5:4 G5:4 F#5:3 G5:1 F#5:2 Eb5:2 D5:8 G5:4 Bb5:4 D6:8 C6:2 Bb5:2 A5:2 Bb5:2 G5:8 Eb5:4 G5:4 Bb5:6 C6:2 Bb5:2 A5:2 G5:2 A5:2 F#5:8 D5:2 G5:2 Bb5:3 C6:1 D6:4 C6:2 Bb5:2 C6:6 Bb5:2 G5:4 Eb5:4 Bb5:3 C6:1 Bb5:2 G5:2 Eb5:4 G5:4 F#5:3 G5:1 F#5:2 Eb5:2 D5:8' },
      { w: 'triangle', v: 0.22, n: ('D2:3 A2:1 D2:4 '.repeat(4) + 'C2:3 G2:1 C2:4 '.repeat(2) + 'D2:3 A2:1 D2:4 '.repeat(6) + 'Eb2:3 Bb2:1 Eb2:4 '.repeat(2) + 'D2:3 A2:1 D2:4 '.repeat(2) + 'G2:3 D3:1 G2:4 '.repeat(4) + 'Eb2:3 Bb2:1 Eb2:4 '.repeat(2) + 'D2:3 A2:1 D2:4 '.repeat(2) + 'G2:3 D3:1 G2:4 '.repeat(2) + 'C2:3 G2:1 C2:4 '.repeat(2) + 'Eb2:3 Bb2:1 Eb2:4 '.repeat(2) + 'D2:3 A2:1 D2:4 '.repeat(2)) },
      { w: 'saw', v: 0.025, n: 'F#3:32 G3:16 A3:32 C4:16 Bb3:16 A3:16 Bb3:16 D4:16 Eb4:16 D4:32 Eb4:16 Bb3:16 A3:16' },
      { drums: true, v: 0.32, n: 'k:3 h:1 s:2 h:2 k:3 h:1 s:2 h:2 '.repeat(7) + 'k:3 h:1 s:2 h:2 k:3 h:1 s:1 s:1 s:2 ' + 'k:3 h:1 s:2 h:2 k:3 h:1 s:2 h:2 '.repeat(7) + 'k:3 h:1 s:2 h:2 k:2 s:1 s:1 k:2 s:1 s:1' },
    ],
  },
  // 第4章: 砂ばく（夜）（つめたく しずかな 星空。昼の きょくの はじまりを ゆっくり やさしく。すこし さびしい）
  desert_night: {
    bpm: 76,
    ch: [
      { w: 'triangle', v: 0.14, n: 'A4:4 D5:4 F5:6 G5:2 A5:8 Bb5:4 A5:4 G5:4 F5:4 E5:8 D5:12 r:4 F5:4 Bb5:4 D6:8 C6:6 A5:2 F5:8 Bb5:6 A5:2 G5:8 F5:2 E5:2 C#5:4 E5:6 r:2 D6:8 Bb5:4 F5:4 E5:4 G5:4 C6:8 F5:4 A5:4 D6:8 C#6:4 Bb5:2 A5:2 E5:6 r:2 A4:4 D5:4 F5:6 G5:2 A5:8 Bb5:4 A5:4 G5:4 F5:4 E5:4 C#5:4 D5:12 r:4' },
      // 星の またたき
      { w: 'square', v: 0.022, n: 'r:2 D6:1 r:7 A5:1 r:5 r:5 F6:1 r:7 D6:1 r:2 r:2 D6:1 r:9 E6:1 r:3 r:5 A5:1 r:1 A5:1 r:4 F6:1 r:3 r:2 D6:1 r:7 F6:1 r:5 r:5 F6:1 r:7 C6:1 r:2 r:2 D6:1 r:9 Bb5:1 r:3 r:5 E6:1 r:1 E6:1 r:4 A5:1 r:3 r:2 F6:1 r:7 D6:1 r:5 r:5 E6:1 r:7 G5:1 r:2 r:2 D6:1 r:9 F6:1 r:3 r:6 E6:1 r:1 E6:1 r:3 A5:1 r:3 r:2 D6:1 r:7 A5:1 r:5 r:5 F6:1 r:7 D6:1 r:2 r:2 D6:1 r:9 E6:1 r:3 r:5 A5:1 r:1 A5:1 r:4 D6:1 r:3' },
      { w: 'triangle', v: 0.18, n: 'D2:6 A2:2 D2:8 D2:6 A2:2 D2:8 G2:6 D3:2 A2:8 D2:6 A2:2 D2:8 Bb1:6 F2:2 Bb1:8 F2:6 C3:2 F2:8 G2:6 D3:2 G2:8 A2:6 E2:2 A2:8 Bb1:6 F2:2 Bb1:8 C2:6 G2:2 C2:8 D2:6 A2:2 D2:8 A2:6 E2:2 A2:8 D2:6 A2:2 D2:8 D2:6 A2:2 D2:8 G2:6 D3:2 A2:8 D2:6 A2:2 D2:8' },
      { drums: true, v: 0.15, n: 'k:6 h:2 k:8 '.repeat(15) + 'k:6 h:2 k:4 h:2 h:2' },
    ],
  },
  // 第4章: オアシスの村ハミル（あたたかく やさしい おどりの リズム。水が へっていく すこしの さびしさ）
  oasis: {
    bpm: 100,
    ch: [
      { w: 'triangle', v: 0.15, n: 'E5:6 C#5:2 D5:2 E5:2 A4:4 D5:6 B4:2 C#5:2 D5:2 G#4:4 C#5:4 D5:2 E5:2 F#5:4 A5:4 G#5:6 F5:2 E5:2 D5:2 B4:4 E5:3 F#5:1 E5:2 C#5:2 D5:2 E5:2 A5:4 A5:6 F#5:2 E5:2 F#5:2 D5:4 A5:6 F5:2 E5:2 F5:2 D5:4 C#5:6 B4:2 A4:8 F5:4 A5:4 D6:8 C6:6 B5:2 A5:8 C6:6 A5:2 F5:4 A5:4 G#5:6 F5:2 E5:2 D5:2 B4:4 F5:4 A5:4 D6:8 C6:6 B5:2 A5:4 E5:4 A5:6 G#5:2 F5:2 E5:2 D5:4 C#5:6 B4:2 A4:8' },
      { w: 'square', v: 0.028, n: 'r:2 E4:2 C#4:2 r:2 E4:2 C#4:2 r:2 A4:2 r:2 B3:2 D4:2 r:2 B3:2 D4:2 r:2 G#4:2 r:2 C#4:2 A3:2 r:2 C#4:2 A3:2 r:2 F#4:2 r:2 B3:2 D4:2 r:2 B3:2 D4:2 r:2 G#4:2 r:2 E4:2 C#4:2 r:2 E4:2 C#4:2 r:2 A4:2 r:2 D4:2 F#4:2 r:2 D4:2 F#4:2 r:2 A4:2 r:2 D4:2 F4:2 r:2 D4:2 F4:2 r:2 A4:2 r:2 E4:2 C#4:2 r:2 E4:2 C#4:2 r:2 A4:2 r:2 D4:2 F4:2 r:2 D4:2 F4:2 r:2 A4:2 r:2 C4:2 E4:2 r:2 C4:2 E4:2 r:2 A4:2 r:2 C4:2 F4:2 r:2 C4:2 F4:2 r:2 A4:2 r:2 B3:2 D4:2 r:2 B3:2 D4:2 r:2 G#4:2 r:2 D4:2 F4:2 r:2 D4:2 F4:2 r:2 A4:2 r:2 C4:2 E4:2 r:2 C4:2 E4:2 r:2 A4:2 r:2 C4:2 F4:2 r:2 B3:2 D4:2 r:2 G#4:2 r:2 E4:2 C#4:2 r:2 E4:2 C#4:2 r:2 A4:2' },
      { w: 'triangle', v: 0.2, n: 'A2:6 E2:6 A2:4 E2:6 B2:6 E2:4 F#2:6 C#2:6 F#2:4 E2:6 B2:6 E2:4 A2:6 E2:6 A2:4 D2:6 A2:6 D2:4 D2:6 A2:6 D2:4 A2:6 E2:6 A2:4 D2:6 A2:6 D2:4 A2:6 E2:6 A2:4 F2:6 C2:6 F2:4 E2:6 B2:6 E2:4 D2:6 A2:6 D2:4 A2:6 E2:6 A2:4 F2:6 E2:6 B2:4 A2:6 E2:6 A2:4' },
      { drums: true, v: 0.26, n: 'k:4 h:2 k:4 h:2 s:2 h:2 '.repeat(7) + 'k:4 h:2 k:4 h:2 s:1 s:1 s:2 ' + 'k:4 h:2 k:4 h:2 s:2 h:2 '.repeat(7) + 'k:4 h:2 k:2 s:2 h:2 s:2 s:1 s:1' },
    ],
  },
  // 第4章: かれた地下水路（くらい 石の 水路に メロディーが こだまして、水の しずくが ぽたり ぽたり。とちゅうで 水が ながれていた ころを 思い出す）
  canal: {
    bpm: 92,
    ch: [
      { w: 'pulse', v: 0.1, n: 'D5:2 A5:6 G5:2 F#5:2 Eb5:2 F#5:2 D5:8 r:8 C5:2 G5:6 F#5:2 Eb5:2 D5:2 Eb5:2 C5:8 r:8 Bb4:2 G5:6 F#5:2 G5:2 A5:2 Bb5:2 C6:6 Bb5:2 A5:4 G5:4 A5:3 Bb5:1 A5:2 G5:2 F#5:4 Eb5:2 F#5:2 D5:8 r:8 D5:2 A5:6 G5:2 F#5:2 Eb5:2 F#5:2 D5:8 r:8 Eb5:2 Bb5:6 A5:2 G5:2 F#5:2 G5:2 F#5:8 r:8 C5:2 Eb5:2 G5:2 C6:6 Bb5:2 C6:2 D6:6 C6:2 Bb5:4 G5:4 Bb5:3 C6:1 Bb5:2 A5:2 G5:2 F#5:2 G5:4 A5:8 r:8 G5:6 A5:2 Bb5:4 A5:2 G5:2 F#5:4 G5:2 A5:2 D5:8 G5:6 A5:2 Bb5:4 C6:2 Bb5:2 A5:12 r:4 Eb5:6 F#5:2 G5:4 A5:2 Bb5:2 C6:6 Bb5:2 A5:4 G5:4 F#5:3 G5:1 F#5:2 Eb5:2 F#5:4 A5:4 D5:8 r:8 G5:6 A5:2 Bb5:4 A5:2 G5:2 F#5:4 G5:2 A5:2 D5:6 r:2 G5:6 A5:2 Bb5:4 C6:2 Bb5:2 A5:8 r:8 Eb5:6 F#5:2 G5:4 A5:2 Bb5:2 C6:6 Bb5:2 A5:4 G5:4 A5:3 Bb5:1 A5:2 G5:2 F#5:4 Eb5:2 F#5:2 D5:8 r:8' },
      // こだま: メロディーを 16ぶおんぷ 3つぶん おくらせる。すきまに 水の しずく。17〜24小節は むかしの 水の ながれ
      { w: 'triangle', v: 0.025, n: 'r:3 D5:2 A5:6 G5:2 F#5:2 Eb5:2 F#5:2 D5:8 r:1 D6:1 r:2 A5:1 r:3 C5:2 G5:6 F#5:2 Eb5:2 D5:2 Eb5:2 C5:8 r:2 A5:1 r:1 A5:1 r:3 Bb4:2 G5:6 F#5:2 G5:2 A5:2 Bb5:2 C6:6 Bb5:2 A5:4 G5:4 A5:3 Bb5:1 A5:2 G5:2 F#5:4 Eb5:2 F#5:2 D5:8 r:1 F#6:1 r:2 D6:1 r:3 D5:2 A5:6 G5:2 F#5:2 Eb5:2 F#5:2 D5:8 r:1 D6:1 r:2 A5:1 r:3 Eb5:2 Bb5:6 A5:2 G5:2 F#5:2 G5:2 F#5:8 r:2 A5:1 r:1 A5:1 r:3 C5:2 Eb5:2 G5:2 C6:6 Bb5:2 C6:2 D6:6 C6:2 Bb5:4 G5:4 Bb5:3 C6:1 Bb5:2 A5:2 G5:2 F#5:2 G5:4 A5:8 r:1 A5:1 r:1 D6:1 r:1 G4:2 Bb4:2 D5:2 Bb4:2 G4:2 Bb4:2 D5:2 Bb4:2 F#4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 G4:2 Bb4:2 Eb5:2 Bb4:2 G4:2 Bb4:2 Eb5:2 Bb4:2 F#4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 G4:2 C5:2 Eb5:2 C5:2 G4:2 C5:2 Eb5:2 C5:2 G4:2 C5:2 Eb5:2 C5:2 G4:2 C5:2 Eb5:2 C5:2 F#4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 r:4 D6:1 r:2 A5:1 r:3 G5:6 A5:2 Bb5:4 A5:2 G5:2 F#5:4 G5:2 A5:2 D5:6 r:2 G5:6 A5:2 Bb5:4 C6:2 Bb5:2 A5:8 r:2 A5:1 r:1 A5:1 r:3 Eb5:6 F#5:2 G5:4 A5:2 Bb5:2 C6:6 Bb5:2 A5:4 G5:4 A5:3 Bb5:1 A5:2 G5:2 F#5:4 Eb5:2 F#5:2 D5:8 r:1 D6:1 r:2 A5:1' },
      { w: 'triangle', v: 0.2, n: ('D2:16 D2:12 A1:4 '.repeat(8) + 'G2:12 D2:4 D2:12 A1:4 Eb2:12 Bb1:4 D2:12 A1:4 C2:12 G1:4 C2:12 G1:4 D2:12 A1:4 D2:12 A1:4 ' + 'G2:12 D2:4 D2:12 A1:4 Eb2:12 Bb1:4 D2:12 A1:4 C2:12 G1:4 C2:12 G1:4 D2:16 D2:12 A1:4') },
      // しずかな あしおと
      { drums: true, v: 0.15, n: ('k:8 k:8 '.repeat(3) + 'k:8 k:4 h:2 h:2 ').repeat(4) + ('k:8 k:6 h:2 '.repeat(3) + 'k:8 k:4 h:2 h:2 ').repeat(4) },
    ],
  },
  // 第4章: 王都サファラ（砂の国の 都。おごそかな 宮殿の ファンファーレに、水の かれた 町の さびしさ）
  safara: {
    bpm: 96,
    ch: [
      { w: 'pulse', v: 0.1, n: 'D5:4 A4:2 D5:2 F5:4 E5:2 D5:2 C#5:6 D5:2 E5:8 F5:4 G5:2 A5:2 Bb5:4 A5:2 G5:2 A5:12 r:4 D6:4 C#6:2 Bb5:2 A5:4 G5:2 F5:2 G5:6 F5:2 E5:4 C#5:4 D5:4 E5:2 F5:2 E5:4 C#5:2 A4:2 D5:12 r:4 F5:6 E5:2 F5:4 A5:4 G5:6 F5:2 E5:8 Eb5:6 D5:2 Eb5:4 G5:4 F#5:12 r:4 G5:4 Bb5:4 D6:6 C6:2 Bb5:4 A5:4 G5:4 F5:4 E5:4 G5:2 F5:2 E5:4 C#5:4 D5:12 r:4' },
      { w: 'square', v: 0.03, n: 'r:2 F4:2 A4:2 r:2 F4:2 A4:2 r:2 D5:2 r:2 E4:2 A4:2 r:2 E4:2 A4:2 r:2 C#5:2 r:2 F4:2 Bb4:2 r:2 F4:2 Bb4:2 r:2 D5:2 r:2 F4:2 A4:2 r:2 F4:2 A4:2 r:2 C5:2 r:2 G4:2 Bb4:2 r:2 G4:2 Bb4:2 r:2 D5:2 r:2 E4:2 A4:2 r:2 E4:2 A4:2 r:2 C#5:2 r:2 F4:2 A4:2 r:2 F4:2 A4:2 r:2 D5:2 r:2 F4:2 A4:2 r:2 F4:2 A4:2 r:2 D5:2 r:2 F4:2 A4:2 r:2 F4:2 A4:2 r:2 D5:2 r:2 E4:2 G4:2 r:2 E4:2 G4:2 r:2 C5:2 r:2 Eb4:2 G4:2 r:2 Eb4:2 G4:2 r:2 C5:2 r:2 F#4:2 A4:2 r:2 F#4:2 A4:2 r:2 D5:2 r:2 G4:2 Bb4:2 r:2 G4:2 Bb4:2 r:2 D5:2 r:2 G4:2 Bb4:2 r:2 G4:2 Bb4:2 r:2 D5:2 r:2 E4:2 A4:2 r:2 E4:2 A4:2 r:2 C#5:2 r:2 F4:2 A4:2 r:2 F4:2 A4:2 r:2 D5:2' },
      { w: 'triangle', v: 0.21, n: 'D2:6 A2:2 D2:4 A2:4 A1:6 E2:2 A1:4 E2:4 Bb1:6 F2:2 Bb1:4 F2:4 F2:6 C3:2 F2:4 C3:4 G1:6 D2:2 G1:4 D2:4 A1:6 E2:2 A1:4 E2:4 D2:6 A2:2 D2:4 A2:4 D2:6 A2:2 D2:4 A2:4 D2:6 A2:2 D2:4 A2:4 C2:6 G2:2 C2:4 G2:4 C2:6 G2:2 C2:4 G2:4 D2:6 A2:2 D2:4 A2:4 G1:6 D2:2 G1:4 D2:4 G1:6 D2:2 G1:4 D2:4 A1:6 E2:2 A1:4 E2:4 D2:6 A2:2 D2:4 A2:4' },
      { drums: true, v: 0.3, n: 'k:4 h:2 h:2 s:4 h:2 h:2 '.repeat(7) + 'k:4 h:2 k:2 s:2 s:2 s:2 s:2 ' + 'k:4 h:2 h:2 s:4 h:2 h:2 '.repeat(7) + 'k:4 h:2 k:2 s:2 s:2 s:2 s:2' },
    ],
  },
  // 第4章 Step 4: 王家のピラミッド（ふしぎで おごそかな 古い 王の 墓。とくべつな 音階の メロディーが、石の へやに ひびく）
  // ※ たいこの パートに r を つかうと「s」の 音が 出るので、すきまは 前の 音を ながく して つくる
  pyramid: {
    bpm: 88,
    ch: [
      { w: 'pulse', v: 0.1, n: 'D5:4 Eb5:2 D5:2 C#5:4 Bb4:4 A4:6 Bb4:2 C#5:4 D5:4 Eb5:4 F#5:4 G5:3 F#5:1 Eb5:4 D5:12 r:4 A5:4 G5:2 F#5:2 G5:4 Eb5:4 F#5:6 Eb5:2 D5:4 C#5:4 D5:2 Eb5:2 F#5:2 G5:2 A5:4 Bb5:4 A5:12 r:4 Bb5:4 A5:2 G5:2 A5:4 F#5:4 G5:6 F#5:2 Eb5:4 D5:4 C#5:4 D5:2 Eb5:2 F#5:4 A5:4 G5:8 F#5:4 Eb5:4 D5:4 Eb5:2 D5:2 C#5:4 Bb4:4 A4:4 C#5:4 Eb5:4 F#5:4 G5:4 F#5:2 Eb5:2 D5:4 C#5:4 D5:16' },
      { w: 'square', v: 0.028, n: 'D4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 D4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 Eb4:2 G4:2 Bb4:2 G4:2 Eb4:2 G4:2 Bb4:2 G4:2 D4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 G4:2 Bb4:2 D5:2 Bb4:2 G4:2 Bb4:2 D5:2 Bb4:2 D4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 G4:2 Bb4:2 D5:2 Bb4:2 G4:2 Bb4:2 D5:2 Bb4:2 A3:2 C#4:2 E4:2 C#4:2 A3:2 C#4:2 E4:2 C#4:2 G4:2 Bb4:2 D5:2 Bb4:2 G4:2 Bb4:2 D5:2 Bb4:2 Eb4:2 G4:2 Bb4:2 G4:2 Eb4:2 G4:2 Bb4:2 G4:2 A3:2 C#4:2 E4:2 C#4:2 A3:2 C#4:2 E4:2 C#4:2 G4:2 Bb4:2 D5:2 Bb4:2 G4:2 Bb4:2 D5:2 Bb4:2 D4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 A3:2 C#4:2 E4:2 C#4:2 A3:2 C#4:2 E4:2 C#4:2 G4:2 Bb4:2 D5:2 Bb4:2 G4:2 Bb4:2 D5:2 Bb4:2 D4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2' },
      { w: 'triangle', v: 0.2, n: 'D2:6 A2:2 D2:8 D2:6 A2:2 D2:8 Eb2:6 Bb2:2 Eb2:8 D2:6 A2:2 D2:8 G1:6 D2:2 G1:8 D2:6 A2:2 D2:8 G1:6 D2:2 G1:8 A1:6 E2:2 A1:8 G1:6 D2:2 G1:8 Eb2:6 Bb2:2 Eb2:8 A1:6 E2:2 A1:8 G1:6 D2:2 G1:8 D2:6 A2:2 D2:8 A1:6 E2:2 A1:8 G1:6 D2:2 G1:8 D2:6 A2:2 D2:8' },
      { drums: true, v: 0.2, n: 'k:4 h:2 h:2 s:4 h:4 '.repeat(15) + 'k:4 h:2 h:2 s:2 s:2 s:2 s:2' },
    ],
  },
  // 第4章 Step 4: ミイラの王アンク（王のへやの ボス戦。ピラミッドの 音階で はげしく）
  pharaoh: {
    bpm: 156,
    ch: [
      { w: 'pulse', v: 0.1, n: 'D5:2 Eb5:2 F#5:2 G5:2 A5:4 G5:2 F#5:2 Eb5:4 D5:2 C#5:2 D5:8 Bb5:2 A5:2 G5:2 F#5:2 G5:4 Eb5:4 F#5:12 A5:4 D6:4 C#6:2 Bb5:2 A5:4 G5:4 F#5:2 G5:2 A5:2 G5:2 F#5:4 Eb5:4 D5:2 F#5:2 A5:2 D6:2 C#6:4 Bb5:4 A5:16 G5:2 A5:2 Bb5:2 A5:2 G5:4 F#5:4 Eb5:2 F#5:2 G5:2 F#5:2 Eb5:4 D5:4 C#5:2 D5:2 Eb5:2 F#5:2 G5:4 A5:4 Bb5:8 A5:8 D6:2 C#6:2 Bb5:2 A5:2 G5:2 F#5:2 Eb5:2 D5:2 C#5:4 Eb5:4 F#5:4 A5:4 G5:4 F#5:4 Eb5:4 C#5:4 D5:12 r:4' },
      { w: 'saw', v: 0.03, n: 'A4:16 A4:16 G4:16 A4:16 A4:16 G4:16 A4:16 C#5:16 Bb4:16 G4:16 C#5:16 Bb4:16 A4:16 C#5:16 Bb4:16 A4:16' },
      { w: 'triangle', v: 0.25, n: 'D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 Eb2:2 Eb2:2 Eb3:2 Eb2:2 Eb2:2 Eb2:2 Eb3:2 Eb2:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 Eb2:2 Eb2:2 Eb3:2 Eb2:2 Eb2:2 Eb2:2 Eb3:2 Eb2:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 A1:2 A1:2 A2:2 A1:2 A1:2 A1:2 A2:2 A1:2 G1:2 G1:2 G2:2 G1:2 G1:2 G1:2 G2:2 G1:2 Eb2:2 Eb2:2 Eb3:2 Eb2:2 Eb2:2 Eb2:2 Eb3:2 Eb2:2 A1:2 A1:2 A2:2 A1:2 A1:2 A1:2 A2:2 A1:2 G1:2 G1:2 G2:2 G1:2 G1:2 G1:2 G2:2 G1:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 A1:2 A1:2 A2:2 A1:2 A1:2 A1:2 A2:2 A1:2 G1:2 G1:2 G2:2 G1:2 G1:2 G1:2 G2:2 G1:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2' },
      { drums: true, v: 0.55, n: 'k:2 h:1 h:1 s:2 h:2 k:2 k:2 s:2 h:2 '.repeat(15) + 'k:2 s:1 s:1 s:2 s:1 s:1 k:2 s:2 s:2 s:2' },
    ],
  },
  // 第4章 Step 5: 大臣ザイード・砂の魔神ザイード（夜の 王の間の ボス戦。砂の 国の 音階で、うずを まく ように はやく）
  sand_demon: {
    bpm: 168,
    ch: [
      { w: 'pulse', v: 0.1, n: 'E5:2 F5:2 G#5:2 A5:2 B5:4 A5:2 G#5:2 F5:4 E5:2 F5:2 E5:8 E5:2 F5:2 G#5:2 A5:2 C6:4 B5:2 A5:2 G#5:4 F5:2 G#5:2 A5:8 B5:2 C6:2 B5:2 A5:2 G#5:4 A5:2 B5:2 C6:4 B5:2 A5:2 G#5:4 F5:4 E5:2 G#5:2 B5:2 E6:2 D6:4 C6:2 B5:2 C6:2 B5:2 A5:2 G#5:2 F5:4 E5:4 A5:2 A5:2 G#5:2 A5:2 B5:4 C6:4 D6:2 C6:2 B5:2 A5:2 G#5:8 F5:2 F5:2 E5:2 F5:2 G#5:4 A5:4 B5:2 A5:2 G#5:2 F5:2 E5:8 E6:4 D6:2 C6:2 B5:4 A5:4 G#5:2 A5:2 B5:2 C6:2 B5:4 G#5:4 F5:2 G#5:2 A5:2 B5:2 C6:2 B5:2 A5:2 G#5:2 F5:4 G#5:4 E5:6 r:2' },
      { w: 'saw', v: 0.03, n: 'B4:16 A4:16 C5:16 B4:16 E5:16 C5:16 B4:16 A4:16 C5:16 B4:16 A4:16 G#4:16 C5:16 B4:16 A4:16 G#4:16' },
      // ベース（小節ごとの ね: E・F・A。オクターブで はねる）
      { w: 'triangle', v: 0.25, n: 'EFAEEFEFAEFEAEFE'.split('').map((r) => ({ E: 'E2:2 E2:2 E3:2 E2:2 E2:2 E2:2 E3:2 E2:2 ', F: 'F2:2 F2:2 F3:2 F2:2 F2:2 F2:2 F3:2 F2:2 ', A: 'A1:2 A1:2 A2:2 A1:2 A1:2 A1:2 A2:2 A1:2 ' })[r]).join('') },
      { drums: true, v: 0.6, n: 'k:2 h:1 h:1 s:2 k:2 k:2 h:2 s:2 h:2 '.repeat(15) + 's:1 s:1 s:2 k:2 s:2 s:1 s:1 s:2 k:2 s:2' },
    ],
  },
  // 第4章 Step 6: 砂の港ドゥナ（砂の 海賊の 港町。はずむ 船乗りの 歌。王国を うらむ 気もちと、仲間の あたたかさ）
  duna: {
    bpm: 126,
    ch: [
      { w: 'pulse', v: 0.1, n: 'D5:2 F5:2 A5:2 D6:2 C6:2 A5:2 G5:2 A5:2 F5:4 E5:2 D5:2 E5:4 C5:4 D5:2 F5:2 A5:2 C6:2 D6:2 C6:2 A5:2 G5:2 A5:6 G5:2 F5:4 E5:4 F5:2 G5:2 A5:2 B5:2 C6:2 A5:2 F5:2 A5:2 G5:4 E5:2 C5:2 E5:4 G5:4 A5:2 G5:2 F5:2 E5:2 D5:2 E5:2 F5:2 A5:2 D5:8 r:4 A4:4 D6:4 C6:2 A5:2 B5:4 G5:4 C6:4 A5:2 F5:2 G5:4 E5:4 F5:2 A5:2 D6:2 A5:2 G5:2 B5:2 E6:2 B5:2 A5:8 G5:4 E5:4 D5:2 D5:2 F5:2 A5:2 G5:2 G5:2 B5:2 D6:2 C6:4 B5:2 A5:2 G5:4 E5:4 F5:2 E5:2 D5:2 C5:2 D5:2 E5:2 F5:2 E5:2 D5:12 r:4' },
      // ベース（小節ごとの ね。オクターブで はねる）
      { w: 'triangle', v: 0.22, n: 'DCDAFCGDDFDADGAD'.split('').map((r) => ({ D: 'D2:4 D3:2 D2:2 D2:4 D3:4 ', C: 'C2:4 C3:2 C2:2 C2:4 C3:4 ', A: 'A1:4 A2:2 A1:2 A1:4 A2:4 ', F: 'F2:4 F3:2 F2:2 F2:4 F3:4 ', G: 'G1:4 G2:2 G1:2 G1:4 G2:4 ' })[r]).join('') },
      { w: 'square', v: 0.026, n: 'F4:16 E4:16 F4:16 C#5:16 A4:16 E4:16 B4:16 F4:16 F4:16 A4:16 F4:16 C#5:16 F4:16 B4:16 C#5:16 F4:16' },
      { drums: true, v: 0.32, n: 'k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2 '.repeat(15) + 'k:2 h:2 s:2 h:2 k:2 s:1 s:1 s:2 s:2' },
    ],
  },
  // 第4章 Step 6: 砂の海（すなかぜ号の 航海。金色の 砂の 波を こえて いく、大きな うねりの メロディー）
  sand_sea: {
    bpm: 112,
    ch: [
      { w: 'pulse', v: 0.1, n: 'A4:4 C5:4 E5:4 A5:4 G5:6 F5:2 E5:4 D5:4 C5:4 E5:4 A5:4 C6:4 B5:8 G#5:4 E5:4 F5:4 A5:4 C6:4 F6:4 E6:6 D6:2 C6:4 B5:4 A5:4 G#5:4 F5:4 E5:4 E5:12 r:4 A5:2 B5:2 C6:4 B5:2 A5:2 G#5:4 A5:2 E5:2 C5:4 E5:4 A5:4 D6:2 C6:2 B5:4 A5:2 G5:2 F5:4 E5:8 G#5:4 B5:4 C6:4 B5:2 A5:2 B5:4 E5:4 A5:4 G#5:2 F5:2 E5:4 C5:4 D5:4 F5:4 B5:4 G#5:4 A5:12 r:4' },
      { w: 'triangle', v: 0.21, n: 'AGAEFGDEAADEAFDE'.split('').map((r) => ({ A: 'A1:6 A2:2 A1:4 A2:4 ', G: 'G1:6 G2:2 G1:4 G2:4 ', E: 'E2:6 E3:2 E2:4 E3:4 ', F: 'F2:6 F3:2 F2:4 F3:4 ', D: 'D2:6 D3:2 D2:4 D3:4 ' })[r]).join('') },
      { w: 'saw', v: 0.024, n: 'C5:16 B4:16 C5:16 G#4:16 A4:16 B4:16 F4:16 G#4:16 C5:16 C5:16 F4:16 G#4:16 C5:16 A4:16 F4:16 G#4:16' },
      { drums: true, v: 0.28, n: 'k:4 h:2 h:2 s:4 h:2 k:2 '.repeat(15) + 'k:4 h:2 h:2 s:2 s:2 s:2 s:2' },
    ],
  },
  // 第4章 Step 6: 砂クジラ（すなかぜ号の かんぱんの ボス戦。大きな うねりの ように、はげしく）
  whale: {
    bpm: 160,
    ch: [
      { w: 'pulse', v: 0.1, n: 'F#5:2 F#5:2 A5:2 C#6:2 B5:2 A5:2 G#5:2 F#5:2 E5:4 F#5:2 G#5:2 A5:4 C#5:4 D5:2 F#5:2 A5:2 D6:2 C#6:2 B5:2 A5:2 G#5:2 A5:6 G#5:2 F#5:4 E5:4 F#5:2 A5:2 C#6:2 F#6:2 E6:2 D6:2 C#6:2 B5:2 C#6:4 A5:4 F#5:4 A5:4 B5:2 A5:2 G#5:2 F#5:2 E5:2 F#5:2 G#5:2 A5:2 G#5:8 C#5:8 D6:4 C#6:2 B5:2 A5:4 F#5:4 E6:4 D6:2 C#6:2 B5:4 G#5:4 F#6:2 E6:2 D6:2 C#6:2 B5:2 A5:2 G#5:2 F#5:2 E5:4 G#5:4 B5:4 E6:4 D6:2 D6:2 C#6:2 B5:2 C#6:4 A5:4 B5:2 B5:2 A5:2 G#5:2 A5:4 F#5:4 G#5:2 A5:2 B5:2 C#6:2 D6:2 C#6:2 B5:2 G#5:2 F#5:12 r:4' },
      { w: 'saw', v: 0.03, n: 'C#5:16 B4:16 A4:16 G#4:16 C#5:16 A4:16 B4:16 G#4:16 A4:16 B4:16 C#5:16 B4:16 A4:16 F#4:16 G#4:16 C#5:16' },
      // ベース（小節ごとの ね: F#・E・D・C#・B。オクターブで はねる）
      { w: 'triangle', v: 0.25, n: ['F#', 'E', 'D', 'C#', 'F#', 'D', 'E', 'C#', 'D', 'E', 'F#', 'E', 'D', 'B', 'C#', 'F#'].map((r) => { const [a, b] = { 'F#': ['F#2', 'F#3'], E: ['E2', 'E3'], D: ['D2', 'D3'], 'C#': ['C#2', 'C#3'], B: ['B1', 'B2'] }[r]; return `${a}:2 ${a}:2 ${b}:2 ${a}:2 ${a}:2 ${a}:2 ${b}:2 ${a}:2 `; }).join('') },
      { drums: true, v: 0.6, n: 'k:2 s:2 k:1 k:1 s:2 k:2 s:2 k:2 s:2 '.repeat(15) + 'k:2 s:1 s:1 s:2 s:1 s:1 k:2 s:2 s:2 s:2' },
    ],
  },
  // 第4章 Step 6: 砂の古城（ふるい 石の 城。ふしぎな 古い 音階で、ゆっくりと。よろいの 足音が とおくで ひびく）
  sand_castle: {
    bpm: 96,
    ch: [
      { w: 'pulse', v: 0.09, n: 'D5:4 r:2 F5:2 E5:4 C#5:4 D5:6 A4:2 Bb4:4 A4:4 F5:4 r:2 A5:2 G5:4 E5:4 F5:6 E5:2 D5:8 A5:4 Bb5:2 A5:2 G5:4 F5:4 E5:4 F5:2 G5:2 A5:8 Bb5:4 A5:2 G5:2 F5:4 E5:4 C#5:8 E5:8 D6:4 C#6:2 Bb5:2 A5:4 G5:4 F5:4 E5:2 D5:2 E5:8 G5:4 F5:2 E5:2 D5:4 C#5:4 D5:8 A4:8 Bb4:4 D5:4 F5:4 Bb5:4 A5:6 G5:2 F5:4 E5:4 D5:2 E5:2 F5:2 G5:2 A5:2 G5:2 F5:2 E5:2 D5:12 r:4' },
      { w: 'triangle', v: 0.2, n: 'DDFDFCGABAGDBCAD'.split('').map((r) => ({ D: 'D2:8 D2:4 D3:4 ', F: 'F2:8 F2:4 F3:4 ', C: 'C2:8 C2:4 C3:4 ', G: 'G1:8 G1:4 G2:4 ', A: 'A1:8 A1:4 A2:4 ', B: 'Bb1:8 Bb1:4 Bb2:4 ' })[r]).join('') },
      { w: 'saw', v: 0.022, n: 'F4:16 F4:16 A4:16 F4:16 A4:16 E4:16 Bb4:16 C#5:16 D5:16 C#5:16 Bb4:16 F4:16 D5:16 E4:16 C#5:16 F4:16' },
      { drums: true, v: 0.18, n: 'k:4 h:4 s:4 h:4 '.repeat(15) + 'k:4 h:4 s:2 s:2 s:2 s:2' },
    ],
  },
  // 第4章 Step 7: 砂の底の神殿（水の 迷宮。しずくが おちる ような アルペジオと、ひくく ながれる 水の ベース）
  sand_temple: {
    bpm: 84,
    ch: [
      { w: 'pulse', v: 0.09, n: 'E5:4 A5:4 G5:2 E5:2 D5:4 C5:6 D5:2 E5:8 F5:4 E5:2 D5:2 C5:4 B4:4 A4:12 r:4 E5:4 A5:4 B5:2 C6:2 B5:4 A5:6 G5:2 E5:8 F5:4 G5:2 A5:2 G5:4 E5:4 D5:12 r:4 C6:4 B5:2 A5:2 G5:4 E5:4 F5:6 E5:2 D5:8 E5:4 C5:2 D5:2 E5:4 G5:4 A5:12 r:4 G5:4 F5:2 E5:2 D5:4 C5:4 B4:6 C5:2 D5:8 E5:2 F5:2 E5:2 D5:2 C5:4 B4:4 A4:16' },
      // しずくの アルペジオ（小節ごとの 和音: Am・Dm・Em・F・G・C）
      { w: 'square', v: 0.022, n: 'AADAAEFGFDCADGEA'.split('').map((r) => ({ A: 'A4:2 C5:2 E5:2 A5:2 E5:2 C5:2 A4:2 r:2 ', D: 'D4:2 F4:2 A4:2 D5:2 A4:2 F4:2 D4:2 r:2 ', E: 'E4:2 G4:2 B4:2 E5:2 B4:2 G4:2 E4:2 r:2 ', F: 'F4:2 A4:2 C5:2 F5:2 C5:2 A4:2 F4:2 r:2 ', G: 'G4:2 B4:2 D5:2 G5:2 D5:2 B4:2 G4:2 r:2 ', C: 'C4:2 E4:2 G4:2 C5:2 G4:2 E4:2 C4:2 r:2 ' })[r]).join('') },
      { w: 'triangle', v: 0.2, n: 'AADAAEFGFDCADGEA'.split('').map((r) => ({ A: 'A1:6 A2:2 A1:8 ', D: 'D2:6 D3:2 D2:8 ', E: 'E2:6 E3:2 E2:8 ', F: 'F2:6 F3:2 F2:8 ', G: 'G1:6 G2:2 G1:8 ', C: 'C2:6 C3:2 C2:8 ' })[r]).join('') },
      { drums: true, v: 0.14, n: 'k:8 h:4 h:4 '.repeat(15) + 'k:4 h:4 s:4 h:4' },
    ],
  },
  // 第4章 Step 7: 水鏡の魔人モルガナ（最後の ボス戦。うずを まく 水の ように はげしく、鏡の ように 上から 下へ おちる メロディー）
  morgana: {
    bpm: 164,
    ch: [
      { w: 'pulse', v: 0.1, n: 'E5:2 G5:2 B5:2 E6:2 D#6:4 B5:4 C6:2 B5:2 A5:2 G5:2 F#5:4 D#5:4 E5:2 F#5:2 G5:2 A5:2 B5:4 G5:4 F#5:8 B4:8 E5:2 G5:2 B5:2 E6:2 F#6:4 E6:4 D6:2 C6:2 B5:2 A5:2 B5:4 G5:4 A5:2 B5:2 C6:2 D6:2 E6:4 D#6:4 E6:12 r:4 G6:4 F#6:2 E6:2 D#6:4 B5:4 C6:4 B5:2 A5:2 G5:4 E5:4 F#5:2 G5:2 A5:2 B5:2 C6:2 B5:2 A5:2 G5:2 F#5:8 D#5:8 E5:2 E5:2 G5:2 G5:2 B5:2 B5:2 E6:2 E6:2 D6:4 C6:4 B5:4 A5:4 G5:2 A5:2 B5:2 C6:2 D#6:4 F#6:4 E6:8 B5:4 r:4' },
      { w: 'saw', v: 0.03, n: 'G4:16 E4:16 B4:16 D#5:16 G4:16 D5:16 C5:16 B4:16 B4:16 E5:16 C5:16 B4:16 G4:16 F#4:16 D#5:16 E5:16' },
      // ベース（小節ごとの ね: E・C・B・D・A。オクターブで はねる）
      { w: 'triangle', v: 0.25, n: ['E', 'C', 'E', 'B', 'E', 'D', 'A', 'B', 'E', 'C', 'D', 'B', 'E', 'A', 'B', 'E'].map((r) => { const [a, b] = { E: ['E2', 'E3'], C: ['C2', 'C3'], B: ['B1', 'B2'], D: ['D2', 'D3'], A: ['A1', 'A2'] }[r]; return `${a}:2 ${a}:2 ${b}:2 ${a}:2 ${a}:2 ${b}:2 ${a}:2 ${b}:2 `; }).join('') },
      { drums: true, v: 0.6, n: 'k:2 s:2 h:2 k:2 k:2 s:2 h:1 h:1 s:2 '.repeat(15) + 'k:2 s:1 s:1 s:2 k:1 k:1 s:2 s:2 s:2 s:2' },
    ],
  },
  // 第4章 Step 7: エンディング（水が もどった 砂の 国。あたたかく、ひろびろと。さいごは 夜空の 星へ）
  ending4: {
    bpm: 96,
    ch: [
      { w: 'pulse', v: 0.1, n: 'E5:4 G5:4 C6:6 B5:2 A5:4 G5:4 E5:8 F5:4 A5:4 C6:4 D6:4 E6:12 r:4 D6:4 C6:2 B5:2 A5:4 G5:4 F5:4 E5:2 F5:2 G5:8 A5:4 F5:4 E5:4 D5:4 G5:12 r:4 E5:4 G5:4 C6:6 D6:2 E6:4 D6:4 C6:8 A5:4 C6:4 F6:6 E6:2 D6:12 r:4 C6:4 B5:2 A5:2 G5:4 E5:4 F5:4 A5:4 D6:8 E6:2 D6:2 C6:2 B5:2 A5:4 B5:4 C6:16' },
      { w: 'triangle', v: 0.2, n: 'CCFCFCDGCCFDCFGC'.split('').map((r) => ({ C: 'C2:8 C3:4 C2:4 ', F: 'F2:8 F3:4 F2:4 ', D: 'D2:8 D3:4 D2:4 ', G: 'G1:8 G2:4 G1:4 ' })[r]).join('') },
      { w: 'square', v: 0.026, n: 'CCFCFCDGCCFDCFGC'.split('').map((r) => ({ C: 'E4:8 G4:8 ', F: 'F4:8 A4:8 ', D: 'F4:8 A4:8 ', G: 'D4:8 B4:8 ' })[r]).join('') },
      { drums: true, v: 0.2, n: 'k:4 h:4 s:4 h:2 h:2 '.repeat(15) + 'k:4 s:4 s:2 s:2 k:4' },
    ],
  },
  // 第5章 Step 2: 星の塔（雲の 上まで のびる 塔。星が またたく ような アルペジオと、上へ 上へ のぼって いく メロディー）
  star_tower: {
    bpm: 92,
    ch: [
      { w: 'pulse', v: 0.09, n: 'A4:4 D5:4 E5:4 F5:4 G5:6 F5:2 D5:8 E5:4 G5:4 C6:6 B5:2 A5:12 r:4 D6:4 C6:2 A5:2 F5:4 A5:4 G5:6 Bb5:2 D6:8 C#6:4 B5:2 A5:2 E5:4 G5:4 F5:12 r:4 A5:4 C6:4 F6:6 E6:2 D6:4 C6:4 G5:8 F5:4 D5:2 F5:2 Bb5:4 D6:4 C6:6 Bb5:2 G5:8 A5:4 F5:2 D5:2 E5:4 F5:4 G5:4 F5:2 E5:2 D5:4 Bb5:4 A5:4 G5:2 F5:2 E5:4 C#5:4 D5:16' },
      // 星の アルペジオ（小節ごとの 和音: Dm・B♭・C・Am・Gm・A・F・D）
      { w: 'square', v: 0.02, n: 'DBCADGXDFCBGDBXZ'.split('').map((r) => { const [a, b, c, d] = { D: ['D4', 'F4', 'A4', 'D5'], B: ['Bb3', 'D4', 'F4', 'Bb4'], C: ['C4', 'E4', 'G4', 'C5'], A: ['A3', 'C4', 'E4', 'A4'], G: ['G3', 'Bb3', 'D4', 'G4'], X: ['A3', 'C#4', 'E4', 'A4'], F: ['F3', 'A3', 'C4', 'F4'], Z: ['D4', 'F#4', 'A4', 'D5'] }[r]; return `${a}:2 ${b}:2 ${c}:2 ${d}:2 ${c}:2 ${b}:2 ${a}:2 r:2 `; }).join('') },
      { w: 'triangle', v: 0.2, n: 'DBCADGXDFCBGDBXZ'.split('').map((r) => { const [a, b] = { D: ['D2', 'D3'], B: ['Bb1', 'Bb2'], C: ['C2', 'C3'], A: ['A1', 'A2'], G: ['G1', 'G2'], X: ['A1', 'A2'], F: ['F1', 'F2'], Z: ['D2', 'D3'] }[r]; return `${a}:8 ${b}:4 ${a}:4 `; }).join('') },
      { drums: true, v: 0.16, n: 'k:4 h:4 s:4 h:4 '.repeat(15) + 'k:4 h:2 h:2 s:4 s:4' },
    ],
  },
  // 第5章 Step 2: 星の番人アルゴス（3つの 目が こちらを 見通す ボス戦。上へ かけ上がる アルペジオと、半音で ゆれる ふしぎな ことば）
  argos: {
    bpm: 168,
    ch: [
      { w: 'pulse', v: 0.1, n: 'E5:2 G5:2 B5:2 E6:2 D#6:2 B5:2 G5:2 F#5:2 G5:2 A5:2 B5:4 C6:2 B5:2 A5:4 F#5:2 A5:2 C6:2 F#6:2 E6:2 C6:2 A5:2 G5:2 F#5:4 D#5:4 B4:8 E5:2 E5:2 B5:2 B5:2 C6:2 B5:2 A5:2 G5:2 A5:2 B5:2 C6:4 D6:2 C6:2 B5:4 C6:2 B5:2 A5:2 G5:2 F#5:2 G5:2 A5:2 B5:2 E5:8 r:4 B4:4 G5:4 F#5:2 E5:2 F5:4 E5:2 D#5:2 E5:2 G5:2 Bb5:2 D6:2 C#6:4 Bb5:4 A5:2 C6:2 E6:2 A6:2 G6:2 E6:2 C6:2 A5:2 B5:4 A5:2 G5:2 F#5:8 G5:2 B5:2 D6:2 G6:2 F#6:2 D6:2 B5:2 G5:2 A5:2 C6:2 E6:2 A6:2 G6:4 F#6:4 E6:2 D#6:2 C6:2 B5:2 A5:2 G5:2 F#5:2 D#5:2 E5:12 r:4' },
      { w: 'saw', v: 0.03, n: 'ECDBEACEEXADGABE'.split('').map((r) => `${{ E: 'B4', C: 'G4', D: 'A4', B: 'D#5', A: 'C5', G: 'D5', X: 'Bb4' }[r]}:16 `).join('') },
      // ベース（小節ごとの ね。オクターブで はねる）
      { w: 'triangle', v: 0.25, n: 'ECDBEACEEXADGABE'.split('').map((r) => { const [a, b] = { E: ['E2', 'E3'], C: ['C2', 'C3'], D: ['D2', 'D3'], B: ['B1', 'B2'], A: ['A1', 'A2'], G: ['G1', 'G2'], X: ['Bb1', 'Bb2'] }[r]; return `${a}:2 ${b}:2 ${a}:2 ${a}:2 ${b}:2 ${a}:2 ${b}:2 ${a}:2 `; }).join('') },
      { drums: true, v: 0.6, n: 'k:2 s:2 h:2 k:2 k:2 s:2 h:2 s:2 '.repeat(15) + 'k:2 s:1 s:1 s:2 k:1 k:1 s:2 s:2 s:2 s:2' },
    ],
  },
  // ひみつのダンジョン: 終わりの ない 地下の めいろ（ふしぎで すこし こわい。でも もっと 下へ 行きたくなる）
  secret: {
    bpm: 100,
    ch: [
      { w: 'pulse', v: 0.08, n: 'E5:4 F5:2 E5:2 D5:4 C5:4 B4:6 C5:2 D5:8 E5:4 G5:2 F5:2 E5:4 D5:4 C5:6 B4:2 A4:8 A5:4 G5:2 F5:2 E5:4 F5:4 G5:6 F5:2 E5:8 F5:4 E5:2 D5:2 C5:4 B4:4 C5:4 B4:4 A4:8' },
      { w: 'triangle', v: 0.22, n: 'AFCEFCDE'.split('').map((r) => ({ A: 'A2:6 A2:2 E3:4 A2:4 ', F: 'F2:6 F2:2 C3:4 F2:4 ', C: 'C3:6 C3:2 G3:4 C3:4 ', E: 'E2:6 E2:2 B2:4 E2:4 ', D: 'D2:6 D2:2 A2:4 D2:4 ' })[r]).join('') },
      { w: 'square', v: 0.025, n: 'C5:16 A4:16 G4:16 G#4:16 A4:16 G4:16 F4:16 G#4:16' },
      { drums: true, v: 0.3, n: 'k:4 h:4 s:4 h:4 '.repeat(8) },
    ],
  },
  // ひみつのダンジョンの 休み所と 入口の 広間（ほっと ひと休み）
  secret_rest: {
    bpm: 76,
    ch: [
      { w: 'triangle', v: 0.12, n: 'E5:4 G5:4 C6:8 B5:4 A5:4 G5:8 A5:4 F5:4 D5:4 E5:4 C5:16 E5:4 G5:4 A5:4 C6:4 D6:8 B5:8 C6:4 A5:4 F5:4 D5:4 E5:8 C5:8' },
      { w: 'square', v: 0.02, n: 'CGFCAGFC'.split('').map((r) => ({ C: 'C4:2 E4:2 G4:2 C5:2 G4:2 E4:2 C4:2 E4:2 ', G: 'G3:2 B3:2 D4:2 G4:2 D4:2 B3:2 G3:2 B3:2 ', F: 'F3:2 A3:2 C4:2 F4:2 C4:2 A3:2 F3:2 A3:2 ', A: 'A3:2 C4:2 E4:2 A4:2 E4:2 C4:2 A3:2 C4:2 ' })[r]).join('') },
      { w: 'triangle', v: 0.18, n: 'C3:16 G2:16 F2:16 C3:16 A2:16 G2:16 F2:16 C3:16' },
      { drums: true, v: 0.1, n: 'k:8 h:8 '.repeat(8) },
    ],
  },
  battle: {
    bpm: 152,
    ch: [
      { w: 'pulse', v: 0.1, n: 'E5:2 E5:2 B4:2 E5:2 G5:2 F#5:2 E5:2 B4:2 C5:2 C5:2 G4:2 C5:2 E5:2 D5:2 C5:2 G4:2 D5:2 D5:2 A4:2 D5:2 F#5:2 E5:2 D5:2 A4:2 B4:2 D#5:2 F#5:2 B5:2 A5:2 F#5:2 D#5:2 B4:2 G5:4 F#5:4 E5:4 B4:4 A4:4 C5:4 E5:4 A5:4 G5:4 E5:4 F#5:4 A5:4 B5:6 A5:2 G5:2 F#5:2 D#5:4' },
      { w: 'triangle', v: 0.24, n: 'E2:2 E3:2 E2:2 E3:2 E2:2 E3:2 E2:2 E3:2 C2:2 C3:2 C2:2 C3:2 C2:2 C3:2 C2:2 C3:2 D2:2 D3:2 D2:2 D3:2 D2:2 D3:2 D2:2 D3:2 B1:2 B2:2 B1:2 B2:2 B1:2 B2:2 B1:2 B2:2 E2:2 E3:2 E2:2 E3:2 E2:2 E3:2 E2:2 E3:2 A1:2 A2:2 A1:2 A2:2 A1:2 A2:2 A1:2 A2:2 C2:2 C3:2 C2:2 C3:2 D2:2 D3:2 D2:2 D3:2 B1:2 B2:2 B1:2 B2:2 B1:2 B2:2 B1:2 B2:2' },
      { w: 'square', v: 0.03, n: 'B4:16 G4:16 A4:16 F#4:16 B4:16 E4:16 E4:8 F#4:8 D#4:16' },
      { drums: true, v: 0.55, n: 'k:2 h:2 s:2 h:2 k:2 h:2 s:2 k:2 '.repeat(8) },
    ],
  },
  boss: {
    bpm: 164,
    ch: [
      { w: 'pulse', v: 0.1, n: 'D5:2 F5:2 A5:2 D6:2 C#6:2 A5:2 F5:2 E5:2 F5:2 D5:2 Bb4:2 D5:2 F5:4 E5:4 G5:2 Bb5:2 D6:2 Bb5:2 A5:2 G5:2 F5:2 E5:2 E5:4 C#5:4 A4:4 E5:4 D5:6 E5:2 F5:6 G5:2 A5:6 Bb5:2 A5:4 G5:4 G5:4 F5:4 E5:4 D5:4 C#5:4 E5:4 A5:8' },
      { w: 'triangle', v: 0.25, n: ('D2:2 D2:2 A2:2 D2:2 D2:2 D2:2 A2:2 D2:2 Bb1:2 Bb1:2 F2:2 Bb1:2 Bb1:2 Bb1:2 F2:2 Bb1:2 G1:2 G1:2 D2:2 G1:2 G1:2 G1:2 D2:2 G1:2 A1:2 A1:2 E2:2 A1:2 A1:2 A1:2 E2:2 A1:2 ').repeat(2) },
      { w: 'saw', v: 0.03, n: 'A4:16 F4:16 D4:16 C#4:16 A4:16 F4:16 D4:16 E4:16' },
      { drums: true, v: 0.6, n: 'k:2 s:2 k:2 s:2 k:1 k:1 s:2 k:2 s:2 '.repeat(8) },
    ],
  },
  festival: {
    bpm: 120,
    ch: [
      { w: 'pulse', v: 0.1, n: 'C5:2 E5:2 G5:2 E5:2 C5:2 E5:2 F5:2 A5:2 C6:2 A5:2 F5:2 A5:2 G5:2 F5:2 E5:2 D5:2 C5:2 B4:2 C5:6 G4:6 E5:2 G5:2 C6:2 G5:2 E5:2 G5:2 F5:2 E5:2 D5:2 A5:6 G5:3 F5:1 E5:2 D5:3 B4:1 G4:2 C5:12' },
      { w: 'triangle', v: 0.22, n: 'C3:6 G2:6 F2:6 C3:6 G2:6 G2:6 C3:6 C3:6 C3:6 G2:6 D3:6 F2:6 G2:6 G2:6 C3:12' },
      { drums: true, v: 0.45, n: 'k:2 h:2 h:2 s:2 h:2 h:2 '.repeat(8) },
    ],
  },
  // カジノ（はずむ リズム）
  casino: {
    bpm: 138,
    ch: [
      { w: 'pulse', v: 0.09, n: 'F5:2 A5:2 C6:2 A5:2 F5:4 r:2 E5:2 D5:2 F5:2 A5:2 F5:2 D5:4 r:4 G5:2 Bb5:2 D6:2 Bb5:2 G5:3 F5:1 E5:4 F5:4 A5:4 C6:8 C6:2 A5:2 F5:2 A5:2 Bb5:2 G5:2 E5:2 G5:2 A5:2 F5:2 D5:2 F5:2 G5:4 r:4 E5:2 G5:2 C6:2 E6:2 D6:2 C6:2 Bb5:2 G5:2 F5:6 C5:2 F5:8' },
      { w: 'triangle', v: 0.22, n: 'F2:4 A2:4 C3:4 A2:4 D2:4 F2:4 A2:4 F2:4 G2:4 Bb2:4 D3:4 Bb2:4 F2:4 A2:4 C3:4 E3:4 F2:4 A2:4 Bb2:4 G2:4 D2:4 F2:4 G2:4 B2:4 C3:4 E3:4 G2:4 Bb2:4 F2:4 C3:4 F2:8' },
      { w: 'square', v: 0.03, n: 'A4:16 F4:16 Bb4:16 A4:16 C5:8 D5:8 F4:8 B4:8 E4:8 Bb4:8 A4:16' },
      { drums: true, v: 0.42, n: 'k:2 h:2 s:2 h:2 '.repeat(16) },
    ],
  },
  danger: {
    bpm: 70,
    ch: [
      { w: 'square', v: 0.08, n: 'D4:4 D#4:4 D4:4 C#4:4 D4:8 A3:8 D4:4 F4:4 E4:4 D#4:4 D4:16' },
      { w: 'triangle', v: 0.25, n: 'D2:16 D2:16 D2:16 D2:16' },
      { drums: true, v: 0.5, n: 'k:8 k:8 '.repeat(4) },
    ],
  },
  // ジングル（くりかえさない）
  // 勝利: のぼって もどって、さいごに ドーン（約3.3びょう）
  victory: {
    bpm: 144, once: true,
    ch: [
      { w: 'pulse', v: 0.12, n: 'E5:2 G5:2 C6:4 B5:1 C6:1 D6:2 E6:4 D6:2 C6:2 G5:2 C6:10' },
      { w: 'square', v: 0.05, n: 'C5:4 E5:4 D5:4 C5:4 B4:4 E5:2 D5:2 E5:8' },
      { w: 'triangle', v: 0.22, n: 'C3:4 G2:4 C3:4 E3:4 G2:4 G2:4 C3:8' },
      { drums: true, v: 0.4, n: 'k:4 h:4 s:4 h:4 k:4 s:2 s:2 k:8' },
    ],
  },
  // レベルアップ: かけあがる アルペジオから あかるい 和音に ついて、さいごの 音を ながく のこす（約3.9びょう）
  levelup: {
    bpm: 116, once: true,
    ch: [
      { w: 'pulse', v: 0.12, n: 'C5:1 F5:1 A5:1 C6:1 F6:4 E6:2 D6:2 C6:2 D6:1 E6:1 F6:14' },
      { w: 'square', v: 0.05, n: 'A4:4 C5:4 Bb4:4 G4:2 Bb4:2 A4:14' },
      { w: 'triangle', v: 0.22, n: 'F2:4 F3:4 Bb2:4 C3:4 F2:14' },
      { w: 'triangle', v: 0.06, n: 'r:16 A6:1 C7:1 F7:2 C7:1 A6:1 F6:8' },
    ],
  },
  inn: {
    bpm: 90, once: true,
    ch: [
      { w: 'triangle', v: 0.16, n: 'E5:4 D5:4 C5:4 G4:4 A4:4 B4:4 C5:8' },
      { w: 'triangle', v: 0.16, n: 'C3:16 G2:8 C3:8' },
    ],
  },
  chapter: {
    bpm: 110, once: true,
    ch: [
      { w: 'pulse', v: 0.12, n: 'G4:3 G4:1 G4:4 C5:8 E5:4 D5:4 C5:8 G5:16' },
      { w: 'triangle', v: 0.22, n: 'C3:16 A2:8 F2:8 G2:8 C3:8' },
      { w: 'square', v: 0.04, n: 'E4:16 C4:8 A3:8 B3:8 E4:8' },
    ],
  },
  // カジノの 大当たり
  jackpot: {
    bpm: 150, once: true,
    ch: [
      { w: 'pulse', v: 0.12, n: 'G4:2 C5:2 E5:2 G5:2 E5:2 G5:2 C6:4 A5:2 C6:2 E6:10' },
      { w: 'triangle', v: 0.22, n: 'C3:4 G2:4 C3:4 F2:4 C3:14' },
      { w: 'square', v: 0.05, n: 'E4:8 G4:8 A4:4 G4:10' },
    ],
  },
  lose: {
    bpm: 80, once: true,
    ch: [
      { w: 'pulse', v: 0.1, n: 'A4:4 G#4:4 G4:4 F#4:12' },
      { w: 'triangle', v: 0.2, n: 'D3:12 D2:12' },
    ],
  },
};

// 第77回 B: 作りなおした 曲を 前の 曲の 上に かぶせる。
// 前の データは legacy（「前の音」で 鳴る）と ch（tr.ch を 見る 古い テスト用）に のこす。
// 新しい id の 曲（battle2 など）は legacyOf に 書いた 前の 曲を「前の音」で 鳴らす
export function overlayTracks(base, over) {
  for (const [id, t] of Object.entries(over)) {
    const old = base[t.legacyOf || id];
    const legacy = t.legacy || (old ? { bpm: old.legacy?.bpm || old.bpm, ch: old.legacy?.ch || old.ch } : undefined);
    const { legacyOf, ...rest } = t;
    base[id] = { ...rest, legacy, ch: t.ch || legacy?.ch };
  }
  return base;
}
// （かぶせるのは ファイルの 終わり。第5章〜第8章の 曲を TRACKS に まぜた あと）

// ───────────── こうかおん ─────────────
export class GameAudio {
  constructor() {
    this.ctx = null;
    this.music = null;
    this.musicVol = 0.6;
    this.sfxVol = 0.8;
    this.track = null;
    this.resumeTrack = null;
    // 第77回: 音楽の 音（new 新しい音 / old 前の音）・音の 重さ（fine きれい / light かるい）
    this.engineMode = 'new';
    this.quality = 'fine';
    this.autoLight = false;
    this.engine = null;
    // 場面で かわる 音楽（チーム C）。AudioContext が まだ なくても おぼえておく
    this.adaptive = new AdaptiveState();
    this.ambience = null;
    // まわりの音（設定の「まわりの音：あり／なし」。ふだんは あり）
    this.ambOn = true;
    try {
      const s = JSON.parse(localStorage.getItem('kizuna_audio') || '{}');
      if (typeof s.music === 'number') this.musicVol = s.music;
      if (typeof s.sfx === 'number') this.sfxVol = s.sfx;
      if (s.engine === 'old') this.engineMode = 'old';
      if (s.quality === 'light') this.quality = 'light';
      if (s.amb === false) this.ambOn = false;
    } catch { /* */ }
  }

  savePref(patch) {
    try {
      const s = JSON.parse(localStorage.getItem('kizuna_audio') || '{}');
      localStorage.setItem('kizuna_audio', JSON.stringify({ ...s, ...patch }));
    } catch { /* */ }
  }

  unlock() {
    if (!this.ctx) {
      // node の テストなど AudioContext の ない 所では 何も しない
      const W = typeof window !== 'undefined' ? window : globalThis;
      const AC = W.AudioContext || W.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 1;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVol;
      this.musicGain.connect(this.master);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVol;
      this.sfxGain.connect(this.master);
      // パルス波
      const real = new Float32Array(32), imag = new Float32Array(32);
      for (let n = 1; n < 32; n++) imag[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * 0.25);
      this.pulseWave = this.ctx.createPeriodicWave(real, imag);
      const len = this.ctx.sampleRate;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.engine = new MusicEngine(this.ctx, this.musicGain, {
        mode: this.engineMode, quality: this.quality, adaptive: this.adaptive, trims: TRACK_TRIM, seed: 77,
      });
      if (this.ambience && this.ambOn) this.engine.playAmbience(this.ambience, this.ambLevels);
      setInterval(() => this.schedule(), 30);
      if (this.pending) this.play(this.pending);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.applySession();
  }

  // iPhone: アプリを きりかえたり でんわの あとは おとが とまるので、つぎに さわった ときに もどす
  resumeIfNeeded() {
    if (!this.ctx || this.ctx.state === 'running') return;
    try { this.ctx.resume().catch(() => {}); } catch { /* */ }
  }

  // iPhone の マナーモード（サイレントスイッチ）でも おとを だすか
  get silentPlay() {
    try { return !!JSON.parse(localStorage.getItem('kizuna_audio') || '{}').silentPlay; } catch { return false; }
  }

  set silentPlay(on) {
    try {
      const s = JSON.parse(localStorage.getItem('kizuna_audio') || '{}');
      s.silentPlay = !!on;
      localStorage.setItem('kizuna_audio', JSON.stringify(s));
    } catch { /* */ }
    this.applySession();
  }

  applySession() {
    try {
      if (navigator.audioSession) navigator.audioSession.type = this.silentPlay ? 'playback' : 'auto';
    } catch { /* */ }
  }

  setVolumes(music, sfx) {
    this.musicVol = music;
    this.sfxVol = sfx;
    if (this.musicGain) this.musicGain.gain.value = music;
    if (this.sfxGain) this.sfxGain.gain.value = sfx;
    try {
      const s = JSON.parse(localStorage.getItem('kizuna_audio') || '{}');
      localStorage.setItem('kizuna_audio', JSON.stringify({ ...s, music, sfx }));
    } catch { /* */ }
  }

  // ───── おんがく ─────
  play(id, { force = false } = {}) {
    if (id === 'resume') id = this.resumeTrack || this.lastLoop;
    if (!id) return this.stop();
    if (!this.ctx) {
      this.pending = id;
      return;
    }
    const tr = TRACKS[id];
    if (!tr) return;
    if (!tr.once) this.lastLoop = id;
    if (this.music && this.music.id === id && !force) return;
    if (tr.once && this.music && !TRACKS[this.music.id]?.once) this.resumeTrack = this.music.id;
    this.stop();
    this.music = { id, tr, once: !!tr.once };
    this.engine.start(id, tr);
    this.markHeard(id);
  }

  stop(fade = 0.25) {
    if (!this.music) return;
    this.music = null;
    try { this.engine?.stop(fade); } catch { /* */ }
  }

  schedule() {
    if (!this.ctx || !this.engine) return;
    this.watchLate();
    // 画面が かくれて いる ときは タイマーが おそく なるので 先まで 予約する
    const hidden = typeof document !== 'undefined' && document.hidden;
    this.engine.pump(this.ctx.currentTime + (hidden ? 1.5 : 0.3));
    const m = this.music;
    if (m && m.once && this.engine.done()) {
      this.music = null;
      if (this.resumeTrack && this.autoResume !== false) {
        const r = this.resumeTrack;
        this.resumeTrack = null;
        this.play(r);
      }
    }
  }

  // 予約が まにあわない（スマホが いそがしい）ときは「かるい」に 自動で かえる（この 回だけ。設定は かえない）
  //   見る のは「本当に 音を 落とした」とき（予約が まにあわず 鳴らさなかった 音・小節）。
  //   20びょうの 間に 4回 あったら。はじめの 10びょう（読みこみ中）と 画面が かくれて いる 間は 見ない
  watchLate() {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const eng = this.engine;
    const drops = eng.lateBars + eng.dropped;
    const fresh = drops > (this.seenDrops ?? drops);
    this.seenDrops = drops;
    if (this.quality === 'light' || this.autoLight) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    if (!this.startedAt) this.startedAt = now;
    if (now - this.startedAt < 10000 || !fresh) return;
    this.drops = (this.drops || []).filter((t) => now - t < 20000);
    this.drops.push(now);
    if (this.drops.length >= 4) {
      this.autoLight = true;
      this.engine.setQuality('light');
      try { console.info('[audio] 予約が間に合わないので「軽い」にしました'); } catch { /* */ }
    }
  }

  // ───── 第77回: 音楽の 音・音の 重さ ─────
  setEngineMode(mode) {
    this.engineMode = mode === 'old' ? 'old' : 'new';
    this.savePref({ engine: this.engineMode });
    if (!this.engine) return;
    this.engine.mode = this.engineMode;
    if (this.engineMode === 'old') this.engine.stopAmbience(0.3);
    else if (this.ambience && this.ambOn) this.engine.playAmbience(this.ambience, this.ambLevels);
    // 鳴っている 曲を 新しい 鳴らし方で はじめから
    const m = this.music;
    if (m) {
      const keep = this.resumeTrack;
      this.play(m.id, { force: true });
      this.resumeTrack = keep;
    }
  }

  setQuality(q) {
    this.quality = q === 'light' ? 'light' : 'fine';
    this.autoLight = false;
    this.drops = [];
    this.savePref({ quality: this.quality });
    this.engine?.setQuality(this.quality);
  }

  // ───── 第77回: 場面で かわる 音楽（チーム C が よぶ。前の音 では 何も しない）─────
  // 強さ 0〜1（パートが 1つずつ ふえる。曲ごとに おぼえる）。次の 小節の 頭で 効く
  setIntensity(x) { this.adaptive.setIntensity(x); }
  // ピンチ（高い 音の 重ね・明るさ）
  setPinch(on) { this.adaptive.setPinch(on); }
  // だん（0 ふつう・1・2・3 … キーと テンポが 上がる）
  setPhase(n) { this.adaptive.setPhase(n); }
  // しるし（第147回。パートの tag。どの 国に いるか・どの 国が おわったか など）
  setTags(list) { this.adaptive.setTags(list); }
  // 昼と 夜（'day' / 'night'。夜は 楽器が かわる）
  setTimeOfDay(tod) { this.adaptive.setTimeOfDay(tod); }
  // まわりの 音（waves・wind・market・fire・cave_drip・rain。null で 止める）
  // lv … 重ねの 大きさ（rain19 だけ。music-rain19.js）
  playAmbience(id, lv = null) {
    this.ambience = id || null;
    this.ambLevels = id ? lv : null;
    if (!this.engine) return;
    if (!id || !this.ambOn) this.engine.stopAmbience();
    else if (this.engineMode === 'new') this.engine.playAmbience(id, lv);
  }

  stopAmbience() { this.playAmbience(null); }
  // 第143回: 遠くの かみなり（曲より 小さく。「まわりの音」が なし の 時は 鳴らさない）
  farThunder(vol = 1, delay = 1.5) {
    if (!this.ambOn || !this.ctx) return;
    this.noise(2.4, { vol: 0.12 * vol, delay, from: 260, to: 36 });
    this.noise(1.4, { vol: 0.07 * vol, delay: delay + 0.6, from: 170, to: 40 });
  }

  // 設定の「まわりの音：あり／なし」（kizuna_audio の amb）
  setAmbienceOn(on) {
    this.ambOn = !!on;
    this.savePref({ amb: this.ambOn });
    this.playAmbience(this.ambience, this.ambLevels);
  }

  // 会話の 文字の 音（話す 人の 名前で 高さが かわる）。前の音 では いつもの 'talk'
  blip(seed) {
    if (!this.ctx) return;
    if (this.engineMode === 'old') return this.sfx('talk');
    const f = blipFreq(seed);
    this.tone(f, 0.035, { type: 'triangle', vol: 0.035, attack: 0.003 });
  }

  // ───── 第77回 D: 聞いた 曲（音楽を 聞く の 一覧。この 機械の localStorage）─────
  heardTracks() {
    try {
      const h = JSON.parse(localStorage.getItem('kizuna_heard') || '{}');
      return h && typeof h === 'object' && !Array.isArray(h) ? h : {};
    } catch { return {}; }
  }

  markHeard(id) {
    const h = this.heardTracks();
    if (id in h) return;
    let place = '';
    try { place = this.placeOf?.() || ''; } catch { /* */ }
    h[id] = place;
    try { localStorage.setItem('kizuna_heard', JSON.stringify(h)); } catch { /* */ }
  }

  // ───── こうかおん ─────
  tone(f, dur, { type = 'square', vol = 0.2, delay = 0, slide = null, attack = 0.005 } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    if (type === 'pulse') o.setPeriodicWave(this.pulseWave);
    else o.type = type === 'saw' ? 'sawtooth' : type;
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    const g = this.ctx.createGain();
    g.gain.value = 0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.sfxGain);
    o.start(t); o.stop(t + dur + 0.02);
  }

  noise(dur, { vol = 0.3, delay = 0, type = 'lowpass', from = 3000, to = 300, q = 1 } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const s = this.ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfxGain);
    s.start(t, Math.random() * 0.4); s.stop(t + dur + 0.02);
  }

  sfx(id) {
    if (!this.ctx) return;
    const T = (...a) => this.tone(...a);
    switch (id) {
      case 'cursor': T(880, 0.04, { vol: 0.08 }); break;
      case 'confirm': T(660, 0.05, { vol: 0.1 }); T(990, 0.07, { vol: 0.1, delay: 0.05 }); break;
      case 'cancel': T(520, 0.05, { vol: 0.1 }); T(390, 0.07, { vol: 0.1, delay: 0.05 }); break;
      case 'buzz': T(110, 0.14, { vol: 0.15 }); break;
      case 'talk': T(1200, 0.015, { vol: 0.03, type: 'triangle' }); break;
      case 'hit': this.noise(0.12, { vol: 0.35, from: 4000, to: 400 }); T(300, 0.1, { vol: 0.12, slide: 80 }); break;
      case 'crit': this.noise(0.18, { vol: 0.45, from: 6000, to: 300 }); T(1600, 0.12, { vol: 0.1 }); T(400, 0.2, { vol: 0.15, slide: 60, delay: 0.03 }); break;
      case 'hurt': this.noise(0.16, { vol: 0.4, from: 1500, to: 150 }); T(160, 0.16, { vol: 0.18, slide: 50 }); break;
      case 'miss': this.noise(0.18, { vol: 0.15, type: 'bandpass', from: 800, to: 3000, q: 3 }); break;
      case 'spell': [523, 659, 784, 1047].forEach((f, i) => T(f, 0.08, { vol: 0.07, delay: i * 0.04, type: 'triangle' })); break;
      case 'fire': this.noise(0.45, { vol: 0.35, from: 600, to: 3000, type: 'lowpass' }); this.noise(0.35, { vol: 0.2, delay: 0.1, from: 3000, to: 400 }); break;
      case 'ice': [1760, 2093, 1568, 2349].forEach((f, i) => T(f, 0.12, { vol: 0.06, delay: i * 0.05, type: 'triangle' })); this.noise(0.25, { vol: 0.12, type: 'highpass', from: 5000, to: 8000 }); break;
      case 'wind': this.noise(0.5, { vol: 0.28, type: 'bandpass', from: 400, to: 2400, q: 4 }); break;
      case 'blast': this.noise(0.6, { vol: 0.6, from: 2000, to: 60 }); T(90, 0.4, { vol: 0.25, slide: 30, type: 'triangle' }); break;
      case 'bolt': this.noise(0.08, { vol: 0.5, type: 'highpass', from: 3000, to: 3000 }); this.noise(0.5, { vol: 0.4, delay: 0.06, from: 1500, to: 80 }); break;
      case 'dark': T(220, 0.4, { vol: 0.15, slide: 110, type: 'saw' }); this.noise(0.4, { vol: 0.2, from: 800, to: 100 }); break;
      case 'void': [1047, 784, 523, 262].forEach((f, i) => T(f, 0.2, { vol: 0.1, delay: i * 0.06, type: 'triangle' })); this.noise(0.7, { vol: 0.35, delay: 0.2, from: 5000, to: 100 }); break;
      case 'heal': [523, 659, 784, 1047, 1319].forEach((f, i) => T(f, 0.16, { vol: 0.07, delay: i * 0.06, type: 'sine' })); break;
      case 'buff': [392, 523, 659, 784].forEach((f, i) => T(f, 0.1, { vol: 0.08, delay: i * 0.05, type: 'triangle' })); break;
      case 'debuff': [784, 659, 523, 392].forEach((f, i) => T(f, 0.1, { vol: 0.08, delay: i * 0.05, type: 'triangle' })); break;
      case 'sleep': [660, 550, 440].forEach((f, i) => T(f, 0.25, { vol: 0.07, delay: i * 0.15, type: 'sine' })); break;
      case 'defeat': [600, 450, 300, 180].forEach((f, i) => T(f, 0.06, { vol: 0.1, delay: i * 0.05 })); break;
      case 'item': T(784, 0.08, { vol: 0.1, type: 'triangle' }); T(1047, 0.16, { vol: 0.1, delay: 0.08, type: 'triangle' }); break;
      case 'key': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => T(f, 0.1, { vol: 0.09, delay: i * 0.08, type: 'pulse' })); break;
      case 'chest': T(220, 0.05, { vol: 0.12 }); T(330, 0.05, { vol: 0.12, delay: 0.05 }); T(880, 0.18, { vol: 0.1, delay: 0.12, type: 'triangle' }); break;
      case 'door': this.noise(0.2, { vol: 0.3, from: 500, to: 100 }); T(90, 0.15, { vol: 0.2, type: 'triangle' }); break;
      case 'stairs': [400, 350, 300, 250].forEach((f, i) => T(f, 0.05, { vol: 0.1, delay: i * 0.07 })); break;
      case 'join': [523, 659, 784, 1047].forEach((f, i) => T(f, 0.12, { vol: 0.09, delay: i * 0.09, type: 'pulse' })); break;
      case 'leave': [784, 659, 523].forEach((f, i) => T(f, 0.12, { vol: 0.08, delay: i * 0.1, type: 'pulse' })); break;
      case 'sparkle': [1568, 2093, 2637, 3136].forEach((f, i) => T(f, 0.2, { vol: 0.05, delay: i * 0.07, type: 'sine' })); break;
      // 時間の わなが 出る 0.6秒 前の 合図（近くの 時だけ・小さな 音。client/trap-view.js）
      case 'trap_fire': case 'trap_geyser': this.noise(0.45, { vol: 0.11, from: 300, to: 1500 }); break;
      case 'trap_thud': [0, 0.13, 0.26].forEach((d) => T(95, 0.09, { vol: 0.09, delay: d, type: 'triangle' })); break;
      case 'trap_blade': this.noise(0.4, { vol: 0.12, type: 'bandpass', from: 500, to: 1600, q: 5 }); break;
      case 'trap_spout': [0, 0.12, 0.24, 0.36].forEach((d, i) => T(320 + i * 70, 0.07, { vol: 0.06, delay: d, type: 'sine', slide: 520 + i * 70 })); break;
      case 'trap_wave': this.noise(0.55, { vol: 0.12, from: 500, to: 1800 }); break;
      case 'trap_icicle': [0, 0.14, 0.24].forEach((d, i) => T(1900 + i * 260, 0.05, { vol: 0.05, delay: d, type: 'triangle' })); break;
      case 'trap_sand': this.noise(0.5, { vol: 0.08, type: 'highpass', from: 2600, to: 3600 }); break;
      case 'trap_steam': this.noise(0.45, { vol: 0.09, type: 'highpass', from: 3600, to: 2200 }); break;
      case 'trap_load18': this.noise(0.28, { vol: 0.34, from: 900, to: 90 }); T(74, 0.3, { vol: 0.2, type: 'triangle', slide: 38 }); break;
      case 'trap_glass18': for (let i = 0; i < 9; i++) { T(1500 + ((i * 613) % 1700), 0.09, { vol: 0.045, delay: i * 0.07, type: 'triangle' }); this.noise(0.09, { vol: 0.09, delay: i * 0.07, type: 'highpass', from: 3400, to: 2400 }); } break;
      case 'trap_poison': T(240, 0.1, { vol: 0.08, type: 'triangle', slide: 170 }); break;
      case 'rumble': this.noise(1.2, { vol: 0.5, from: 300, to: 40 }); break;
      case 'dig': [0, 0.32, 0.64].forEach((d) => { this.noise(0.14, { vol: 0.35, delay: d, from: 1400, to: 180 }); T(140, 0.1, { vol: 0.12, delay: d, slide: 70, type: 'triangle' }); }); break;
      case 'thunder': this.noise(0.1, { vol: 0.6, type: 'highpass', from: 2000, to: 2000 }); this.noise(1.4, { vol: 0.5, delay: 0.08, from: 800, to: 30 }); break;
      case 'hammer': [0, 0.28, 0.56].forEach((d) => { T(1400, 0.08, { vol: 0.12, delay: d }); this.noise(0.06, { vol: 0.2, delay: d, from: 4000, to: 2000 }); }); break;
      case 'flee': this.noise(0.3, { vol: 0.2, type: 'bandpass', from: 2000, to: 400, q: 2 }); break;
      case 'bond': [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => T(f, 0.5, { vol: 0.07, delay: i * 0.06, type: 'triangle' })); break;
      case 'poison': [300, 360, 280].forEach((f, i) => T(f, 0.08, { vol: 0.08, delay: i * 0.08, type: 'sine' })); break;
      case 'encounter': this.noise(0.4, { vol: 0.35, type: 'bandpass', from: 300, to: 3000, q: 2 }); [330, 440, 554, 659].forEach((f, i) => T(f, 0.06, { vol: 0.08, delay: i * 0.04 })); break;
      case 'warn': T(880, 0.12, { vol: 0.1 }); T(880, 0.12, { vol: 0.1, delay: 0.18 }); break;
      // ひらめき: ピコーン
      case 'hirameki': T(1319, 0.06, { vol: 0.12, type: 'pulse' }); T(1976, 0.3, { vol: 0.12, delay: 0.07, type: 'pulse' }); [2637, 3136, 3951].forEach((f, i) => T(f, 0.18, { vol: 0.05, delay: 0.2 + i * 0.06, type: 'sine' })); break;
      // 合体技: 2人の 力が 重なる
      case 'dual': this.noise(0.5, { vol: 0.3, type: 'bandpass', from: 300, to: 3000, q: 2 }); [392, 523, 659, 784, 1047].forEach((f, i) => T(f, 0.35, { vol: 0.08, delay: 0.1 + i * 0.05, type: 'triangle' })); break;
      // 大きな 一撃（ドカッ）
      case 'smash': this.noise(0.3, { vol: 0.55, from: 1200, to: 60 }); T(70, 0.3, { vol: 0.3, slide: 35, type: 'triangle' }); break;
      // バットの 快音（カキーン）
      case 'bat': T(2093, 0.05, { vol: 0.14, type: 'square' }); T(3136, 0.25, { vol: 0.09, delay: 0.03, type: 'triangle' }); this.noise(0.08, { vol: 0.2, from: 6000, to: 2000 }); break;
      // 電車（ガタンゴトン）
      case 'train': [0, 0.18, 0.36, 0.54].forEach((d) => this.noise(0.1, { vol: 0.3, delay: d, from: 900, to: 200 })); T(660, 0.4, { vol: 0.06, delay: 0.1, type: 'square' }); break;
      case 'stamp': T(1047, 0.06, { vol: 0.07, type: 'triangle' }); T(1319, 0.08, { vol: 0.07, delay: 0.06, type: 'triangle' }); break;
      // カジノ: コイン（チャリン）・リールが 止まる（カタン）・当たり・カードを めくる
      case 'coin': T(1568, 0.05, { vol: 0.07 }); T(2093, 0.14, { vol: 0.06, delay: 0.05 }); break;
      case 'reel': this.noise(0.06, { vol: 0.25, from: 2500, to: 400 }); T(196, 0.06, { vol: 0.1, type: 'triangle' }); break;
      case 'win': [784, 988, 1175, 1568].forEach((f, i) => T(f, 0.1, { vol: 0.08, delay: i * 0.07, type: 'pulse' })); break;
      case 'card': this.noise(0.05, { vol: 0.18, type: 'highpass', from: 3000, to: 6000 }); break;
      case 'reach': [988, 1175, 988, 1175].forEach((f, i) => T(f, 0.07, { vol: 0.06, delay: i * 0.09, type: 'square' })); break;
      // 第4章 Step 3: 夜の 中庭の 足音（コツ…コツ…）・サラの ムチ
      case 'steps': [0, 0.38, 0.76].forEach((d) => { this.noise(0.05, { vol: 0.22, delay: d, from: 900, to: 300 }); T(120, 0.05, { vol: 0.1, delay: d, type: 'triangle' }); }); break;
      case 'whip': this.noise(0.05, { vol: 0.45, type: 'highpass', from: 4000, to: 6000 }); this.noise(0.12, { vol: 0.25, delay: 0.03, from: 3000, to: 600 }); T(1800, 0.06, { vol: 0.06, slide: 600, delay: 0.02 }); break;
      // 第4章 Step 4: 石の ボタンを おす（カチッ）・ゆかが ぬけて おちる（ヒューン…）
      case 'click': T(1400, 0.03, { vol: 0.1, type: 'square' }); this.noise(0.04, { vol: 0.2, from: 3000, to: 1200 }); T(180, 0.06, { vol: 0.1, delay: 0.03, type: 'triangle' }); break;
      case 'fall': T(900, 0.7, { vol: 0.1, slide: 120, type: 'triangle' }); this.noise(0.6, { vol: 0.2, type: 'bandpass', from: 1800, to: 300, q: 2 }); break;
      default:
        // 第159回: 台本の ['sfx', 'tone:高さ:長さ']（野営地の 風鈴。qv-scene-view.js の playQs と おなじ 音）
        if (String(id).startsWith('tone:')) { const [, hz, dur] = id.split(':').map(Number); T(hz, dur || 0.4, { type: 'triangle', vol: 0.2, attack: 0.02 }); T(hz * 2, dur || 0.4, { type: 'sine', vol: 0.05, attack: 0.02 }); break; }
        // 第26回の 職業の 看板の技の 音（sfx-r26.js）
        if (SFX_R26[id]) SFX_R26[id](this, T);
        // 第27回に 作り直した 呪文・特技の 音（sfx-r27.js）
        else if (SFX_R27[id]) SFX_R27[id](this, T);
        // 第29回の るろうに剣士の 道の 看板の技の 音（sfx-r29.js）
        else if (SFX_R29[id]) SFX_R29[id](this, T);
        // 第33回の 11この 職業の 技の 音（sfx-r33.js）
        else if (SFX_R33[id]) SFX_R33[id](this, T);
        // 第44回の ポケモンの 技の 音（sfx-pokemon.js）
        else if (SFX_PK[id]) SFX_PK[id](this, T);
        // 第45回の ドラクエふうの 魔物の 技の 音（sfx-dqm.js）
        else if (SFX_DQ[id]) SFX_DQ[id](this, T);
        // 第48回の 大技の 音（sfx-ax.js。ax_c_〜 … ためる、ax_beam など … はなつ）
        else if (SFX_AX[id]) SFX_AX[id](this, T);
        // 第4部 第3章 第1幕の 笛の 合図（sfx-c14a.js）
        else if (SFX_C14A[id]) SFX_C14A[id](this, T);
        // 第4部 第3章 第2幕の 場面の 音（sfx-c14b.js）
        else if (SFX_C14B[id]) SFX_C14B[id](this, T);
        // 第5部 第1章 第1幕の 場面の 音（sfx-c15ax.js）
        else if (SFX_C15AX[id]) SFX_C15AX[id](this, T);
        // 第6部 第1章 第1幕の 場面の 音（sfx-c18a.js）
        else if (SFX_C18A[id]) SFX_C18A[id](this, T);
        else if (SFX_C18C[id]) SFX_C18C[id](this, T);
        else if (SFX_C18D[id]) SFX_C18D[id](this, T);
        else if (SFX_C19A[id]) SFX_C19A[id](this, T);
        else if (SFX_C19B[id]) SFX_C19B[id](this, T);
    }
  }
}

// 第5章 Step 3・4: クモイ地方・ハネノ・しずみゆく島の 神殿・ガイアイーター（audio-kumoi.js）
Object.assign(TRACKS, KUMOI_TRACKS);
// 第5章 Step 5: 星読みの里・ノクトの思い出の迷宮・ノクトの影（audio-hoshiyomi.js）
Object.assign(TRACKS, HOSHIYOMI_TRACKS);
// 第5章 Step 6・7: 大地の神殿・ノクト（1回目）・影の城が うかんだ あとの クモイ地方（audio-earth.js）
Object.assign(TRACKS, EARTH_TRACKS);
// 第5章 Step 8: 影の城（風・炎・水の階）と 3人の まぼろし（audio-castle.js）
Object.assign(TRACKS, CASTLE_TRACKS);
// 第5章 Step 9: ノクト（本気）・魔王ソリトゥス・エンディング（audio-top.js）
Object.assign(TRACKS, TOP_TRACKS);
// 第6章 Step 1・2: 千年前の フィールドと 里・時のほこら・時のいせき・ボス・ゼンマイ（audio-ch6.js）
Object.assign(TRACKS, CH6_TRACKS);
// 第2部 第8章 第2幕: ペイニックと パニクル（yomi_imps）・よみの王ハデロス（yomi_king）（audio-c8b.js）
Object.assign(TRACKS, C8B_TRACKS);
// 第2部 第8章 第3幕: マジカメック（kamek_magic）・初代大魔王クッパード（bowser_king）（audio-c8c.js）
Object.assign(TRACKS, C8C_TRACKS);
// 第77回 B: 作りなおした 曲を 前の 曲の 上に かぶせる（ぜんぶの 曲を まぜた あと。past_field・c7_temple なども 前の データが legacy に のこる）
overlayTracks(TRACKS, { ...R77A_TRACKS, ...R77B_TRACKS });
// 第80回 F: 第8章 第4幕「時のはざま」の 曲（audio-c8r.js。新しい id だけ。前の音 では 自分の 楽譜を 前の 書き方に うつした ch）
overlayTracks(TRACKS, C8R_TRACKS);
// 第90回 F: 第3部 第1章 第1幕「星ふるえの夜」の 曲と 第3部の ふつうの 戦い（audio-c9a.js。新しい id だけ。c9a_festival の 前の音は お祭りの 曲）
overlayTracks(TRACKS, C9A_TRACKS);
// 第91回 F: 第3部 第1章 第2幕「鉱山の底の先」の 曲（audio-c9b.js。新しい id だけ）
overlayTracks(TRACKS, C9B_TRACKS);
// 第92回 F: 第3部 第1章 第3幕「さかさのピラミッド」の 曲（audio-c9c.js。新しい id だけ）
overlayTracks(TRACKS, C9C_TRACKS);
// 第93回 F: 第3部 第1章 第4幕「星のはかば」の 曲（audio-c9d.js。新しい id だけ）
overlayTracks(TRACKS, C9D_TRACKS);
// 第94回 F: 第3部 第2章 第1幕「赤と緑」の 曲（audio-c10a.js。新しい id だけ）
overlayTracks(TRACKS, C10A_TRACKS);
// 第95回 F: 第3部 第2章 第2幕「青と白」の 曲（audio-c10b.js。新しい id だけ）
overlayTracks(TRACKS, C10B_TRACKS);
// 第97回 F: 第3部 第2章 第3幕「紫と、うばわれた音」の 曲（audio-c10c.js。新しい id だけ）
overlayTracks(TRACKS, C10C_TRACKS);
// 第99回 F: 第3部 第2章 第4幕「金の音と、星の橋」の 曲（audio-c10d.js。新しい id だけ）
overlayTracks(TRACKS, C10D_TRACKS);
// 第101回 F: 第3部 第3章 第1幕「星の船と、星座の島」の 曲（audio-c11a.js。新しい id だけ）
overlayTracks(TRACKS, C11A_TRACKS);
// 第102回 F: 第3部 第3章 第2幕「月の都と、名前のランプ」の 曲（audio-c11b.js。新しい id だけ）
overlayTracks(TRACKS, C11B_TRACKS);
// 第103回 F: 第3部 第3章 第3幕「はかりの回ろうと、ふたつの光」の 曲（audio-c11c.js。新しい id だけ）
overlayTracks(TRACKS, C11C_TRACKS);
// 第104回 F: 第3部 第3章 第4幕「かがやきの女王と、八つめの音」の 曲（audio-c11d.js。新しい id だけ）
overlayTracks(TRACKS, C11D_TRACKS);
// 第4部 F班: 第4部 第1章 第1幕「流れついた手紙」の 曲（audio-c12a.js。新しい id だけ）
overlayTracks(TRACKS, C12A_TRACKS);
// 第4部 F班: 第4部 第1章 第2幕「大うずの帯」の 曲（audio-c12b.js。新しい id だけ）
overlayTracks(TRACKS, C12B_TRACKS);
// 第4部 F班: 第4部 第1章 第3幕「水をためる国」の 曲（audio-c12c.js。新しい id だけ）
overlayTracks(TRACKS, C12C_TRACKS);
// 第4部 F班: 第4部 第1章 第4幕「みなもとの約束」の 曲（audio-c12d.js。新しい id だけ）
overlayTracks(TRACKS, C12D_TRACKS);
// 第4部 F班: 第4部 第2章 第1幕「食べ物の国」の 曲（audio-c13a.js。新しい id だけ）
overlayTracks(TRACKS, C13A_TRACKS);
// 第4部 F班: 第4部 第2章 第2幕「明かりの国」の 曲（audio-c13b.js。新しい id だけ）
overlayTracks(TRACKS, C13B_TRACKS);
// 第4部 F班: 第4部 第2章 第3幕「風の国」の 曲（audio-c13c.js。新しい id だけ）
overlayTracks(TRACKS, C13C_TRACKS);
// 第4部 F班: 第4部 第2章 第4幕「四つの王の約束」の 曲（audio-c13d.js。新しい id だけ）
overlayTracks(TRACKS, C13D_TRACKS);
// 第4部 F班: 第4部 第3章 第1幕「霧の向こう」の 曲（audio-c14a.js。新しい id だけ）
overlayTracks(TRACKS, C14A_TRACKS);
hideC14a(TRACKS, C14A_TRACKS);
// 第4部 F班: 第4部 第3章 第2幕「五つめの国」の 曲（audio-c14b.js。新しい id だけ）
overlayTracks(TRACKS, C14B_TRACKS);
hideC14b(TRACKS, C14B_TRACKS);
// 第4部 F班: 第4部 第3章 第3幕「四つのほしがり」・第4幕「わけあう日」の 曲（audio-c14c.js・audio-c14d.js。新しい id だけ）
overlayTracks(TRACKS, C14C_TRACKS);
hideC14c(TRACKS, C14C_TRACKS);
overlayTracks(TRACKS, C14D_TRACKS);
hideC14d(TRACKS, C14D_TRACKS);
// 第5部 F班: 第1章 第1幕「大きな足あと」の 曲と 第5部の ふつうの 戦い（audio-c15a.js。新しい id だけ）
overlayTracks(TRACKS, C15A_MUSIC);
hideC15a(TRACKS, C15A_MUSIC);
// 第5部 F班: 第1章 第2幕「草の海」の 曲（audio-c15b.js。新しい id だけ）
overlayTracks(TRACKS, C15B_MUSIC);
hideC15b(TRACKS, C15B_MUSIC);
// 第5部 F班: 第1章 第3幕「ドンドコ村」・第4幕「大あごの王」の 曲（audio-c15c.js・audio-c15d.js。新しい id だけ）
overlayTracks(TRACKS, C15C_MUSIC);
hideC15c(TRACKS, C15C_MUSIC);
overlayTracks(TRACKS, C15D_MUSIC);
hideC15d(TRACKS, C15D_MUSIC);
// 第5部: 第2章 第1幕「湯けむりの谷」の 曲（audio-c16a.js。新しい id だけ）
overlayTracks(TRACKS, C16A_MUSIC);
hideC16a(TRACKS, C16A_MUSIC);
// 第5部: 第2章 第2幕「火の山」・第3幕「氷の山」の 曲（audio-c16bc.js。新しい id だけ）
overlayTracks(TRACKS, C16B_MUSIC);
hideC16b(TRACKS, C16B_MUSIC);
overlayTracks(TRACKS, C16C_MUSIC);
hideC16c(TRACKS, C16C_MUSIC);
// 第5部: 第2章 第4幕「燃える氷」の 曲（audio-c16d.js。新しい id だけ）
overlayTracks(TRACKS, C16D_MUSIC);
hideC16d(TRACKS, C16D_MUSIC);
// 第5部: 第3章の 曲（audio-c17ab.js・audio-c17cd.js。新しい id だけ）
overlayTracks(TRACKS, C17A_MUSIC);
hideC17a(TRACKS, C17A_MUSIC);
overlayTracks(TRACKS, C17B_MUSIC);
hideC17b(TRACKS, C17B_MUSIC);
overlayTracks(TRACKS, C17C_MUSIC);
hideC17c(TRACKS, C17C_MUSIC);
overlayTracks(TRACKS, C17D_MUSIC);
hideC17d(TRACKS, C17D_MUSIC);
// 第6部: 第1章 第1幕の 曲と 第6部の ふつうの 戦い（audio-c18a.js。新しい id だけ）
overlayTracks(TRACKS, C18A_MUSIC);
hideC18a(TRACKS, C18A_MUSIC);
// 第6部: 第1章 第2幕の 曲（audio-c18b.js。新しい id だけ）
overlayTracks(TRACKS, C18B_MUSIC);
hideC18b(TRACKS, C18B_MUSIC);
// 第6部: 第1章 第3幕の 曲（audio-c18c.js。新しい id だけ）
overlayTracks(TRACKS, C18C_MUSIC);
hideC18cMusic(TRACKS);
// 第6部: 第1章 第4幕の 曲（audio-c18d.js。新しい id だけ）
overlayTracks(TRACKS, C18D_MUSIC);
hideC18dMusic(TRACKS);
// 第6部: 第2章 第1幕の 曲（audio-c19a.js。新しい id だけ）
overlayTracks(TRACKS, C19A_MUSIC);
hideC19aMusic(TRACKS);
// 第6部: 第2章 第2幕の 曲（audio-c19b.js。新しい id だけ）
overlayTracks(TRACKS, C19B_MUSIC);
hideC19bMusic(TRACKS);
export const TRACK_IDS = Object.keys(TRACKS);
export const _TRACKS = TRACKS;
export const _parse = parse;
