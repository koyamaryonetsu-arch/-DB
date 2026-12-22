
import { SFX_R26 } from './sfx-r26.js?v=a8f9a6908581';
import { SFX_R27 } from './sfx-r27.js?v=a8f9a6908581';
import { SFX_R29 } from './sfx-r29.js?v=a8f9a6908581';
import { SFX_R33 } from './sfx-r33.js?v=a8f9a6908581';
import { SFX_PK } from './sfx-pokemon.js?v=a8f9a6908581';
import { SFX_DQ } from './sfx-dqm.js?v=a8f9a6908581';

import { SFX_AX } from './sfx-ax.js?v=a8f9a6908581';
import { KUMOI_TRACKS } from './audio-kumoi.js?v=a8f9a6908581';
import { HOSHIYOMI_TRACKS } from './audio-hoshiyomi.js?v=a8f9a6908581';
import { EARTH_TRACKS } from './audio-earth.js?v=a8f9a6908581';
import { CASTLE_TRACKS } from './audio-castle.js?v=a8f9a6908581';
import { TOP_TRACKS } from './audio-top.js?v=a8f9a6908581';
import { CH6_TRACKS } from './audio-ch6.js?v=a8f9a6908581';

import { C8B_TRACKS } from './audio-c8b.js?v=a8f9a6908581';

import { C8C_TRACKS } from './audio-c8c.js?v=a8f9a6908581';

import { R77A_TRACKS } from './audio-r77a.js?v=a8f9a6908581';
import { R77B_TRACKS } from './audio-r77b.js?v=a8f9a6908581';
import { C8R_TRACKS } from './audio-c8r.js?v=a8f9a6908581';
import { C9A_TRACKS } from './audio-c9a.js?v=a8f9a6908581';
import { C9B_TRACKS } from './audio-c9b.js?v=a8f9a6908581';
import { C9C_TRACKS } from './audio-c9c.js?v=a8f9a6908581';
import { C9D_TRACKS } from './audio-c9d.js?v=a8f9a6908581';
import { C10A_TRACKS } from './audio-c10a.js?v=a8f9a6908581';
import { C10B_TRACKS } from './audio-c10b.js?v=a8f9a6908581';
import { C10C_TRACKS } from './audio-c10c.js?v=a8f9a6908581';
import { C10D_TRACKS } from './audio-c10d.js?v=a8f9a6908581';
import { C11A_TRACKS } from './audio-c11a.js?v=a8f9a6908581';
import { C11B_TRACKS } from './audio-c11b.js?v=a8f9a6908581';
import { C11C_TRACKS } from './audio-c11c.js?v=a8f9a6908581';
import { C11D_TRACKS } from './audio-c11d.js?v=a8f9a6908581';
import { C12A_TRACKS } from './audio-c12a.js?v=a8f9a6908581';
import { C12B_TRACKS } from './audio-c12b.js?v=a8f9a6908581';
import { C12C_TRACKS } from './audio-c12c.js?v=a8f9a6908581';
import { C12D_TRACKS } from './audio-c12d.js?v=a8f9a6908581';
import { C13A_TRACKS } from './audio-c13a.js?v=a8f9a6908581';
import { C13B_TRACKS } from './audio-c13b.js?v=a8f9a6908581';
import { C13C_TRACKS } from './audio-c13c.js?v=a8f9a6908581';
import { C13D_TRACKS } from './audio-c13d.js?v=a8f9a6908581';


import { MusicEngine, AdaptiveState, legacyParse, blipFreq } from './music-engine.js?v=a8f9a6908581';
import { TRACK_TRIM } from './audio-trim.js?v=a8f9a6908581';


const parse = legacyParse;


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

sea: {
bpm: 120,
ch: [
{ w: 'pulse', v: 0.1, n: 'C5:4 F5:2 A5:4 G5:2 F5:6 C5:6 D5:4 G5:2 Bb5:4 A5:2 G5:6 r:6 A5:4 G5:2 F5:4 E5:2 D5:4 E5:2 F5:4 D5:2 C5:4 A4:2 Bb4:4 G4:2 F4:12 A4:4 C5:2 F5:4 A5:2 C6:6 A5:6 Bb5:4 A5:2 G5:4 F5:2 E5:6 C5:6 D5:4 F5:2 Bb5:4 D6:2 C6:4 A5:2 F5:4 A5:2 G5:4 E5:2 C5:4 E5:2 F5:12' },
{ w: 'triangle', v: 0.22, n: 'F2:6 C3:6 F2:6 A2:6 Bb2:6 D3:6 C3:6 G2:6 F2:6 C3:6 Bb2:6 F2:6 C3:6 C2:6 F2:6 C3:6 F2:6 C3:6 F2:6 A2:6 Bb2:6 D3:6 C3:6 E3:6 Bb2:6 D3:6 F2:6 A2:6 C3:6 C2:6 F2:6 F2:6' },
{ w: 'square', v: 0.03, n: 'A4:12 A4:12 Bb4:12 G4:12 A4:12 F4:12 E4:12 F4:12 C5:12 C5:12 D5:12 C5:12 D5:12 C5:12 Bb4:12 A4:12' },
{ drums: true, v: 0.4, n: 'k:2 h:2 h:2 s:2 h:2 h:2 '.repeat(16) },
],
},

tower: {
bpm: 108,
ch: [
{ w: 'pulse', v: 0.09, n: 'D5:4 F5:4 E5:2 D5:2 C#5:4 D5:6 A4:2 A4:8 Bb4:4 D5:4 C5:2 Bb4:2 A4:4 G4:6 A4:2 E4:8 F4:4 A4:4 D5:4 F5:4 E5:4 G5:4 A5:8 G5:2 F5:2 E5:2 D5:2 C#5:4 E5:4 D5:16' },
{ w: 'triangle', v: 0.24, n: ('D2:2 D3:2 '.repeat(8) + 'Bb1:2 Bb2:2 '.repeat(4) + 'A1:2 A2:2 '.repeat(4) + 'D2:2 D3:2 '.repeat(4) + 'C2:2 C3:2 '.repeat(4) + 'A1:2 A2:2 '.repeat(4) + 'D2:2 D3:2 '.repeat(4)) },
{ w: 'saw', v: 0.025, n: 'F4:16 F4:16 F4:16 E4:16 A4:16 G4:16 E4:16 F4:16' },
{ drums: true, v: 0.4, n: 'k:4 h:4 s:4 h:4 '.repeat(8) },
],
},

snow: {
bpm: 116,
ch: [
{ w: 'pulse', v: 0.1, n: 'E4:2 G4:2 B4:4 E5:6 D5:2 C5:4 B4:2 A4:2 G4:6 r:2 B4:2 D5:2 G5:4 F#5:4 D5:4 A4:12 r:4 E4:2 G4:2 B4:4 E5:6 F#5:2 G5:4 F#5:2 E5:2 C5:6 E5:2 A5:4 G5:2 F#5:2 E5:4 C5:4 D#5:12 r:4 E5:6 G5:2 E5:4 C5:4 F#5:6 A5:2 F#5:4 D5:4 B5:6 A5:2 F#5:4 D5:4 E5:4 G5:4 B5:8 C6:6 B5:2 A5:4 G5:4 F#5:4 A5:4 D5:8 D#5:4 F#5:4 B5:6 A5:2 G5:4 F#5:2 D#5:2 E5:8' },
{ w: 'triangle', v: 0.22, n: 'E2:4 B2:4 E3:4 B2:4 C2:4 G2:4 C3:4 G2:4 G2:4 D3:4 G3:4 D3:4 D2:4 A2:4 D3:4 A2:4 E2:4 B2:4 E3:4 B2:4 C2:4 G2:4 C3:4 G2:4 A2:4 E3:4 A3:4 E3:4 B1:4 F#2:4 B2:4 F#2:4 C2:4 G2:4 C3:4 G2:4 D2:4 A2:4 D3:4 A2:4 B1:4 F#2:4 B2:4 F#2:4 E2:4 B2:4 E3:4 B2:4 C2:4 G2:4 C3:4 G2:4 D2:4 A2:4 D3:4 A2:4 B1:4 F#2:4 B2:4 D#3:4 E2:4 B2:4 E3:4 E2:4' },
{ w: 'square', v: 0.03, n: 'G4:16 E4:16 D4:16 F#4:16 G4:16 E4:16 E4:16 F#4:16 G4:16 A4:16 F#4:16 G4:16 E4:16 F#4:16 D#4:16 B3:16' },
{ drums: true, v: 0.35, n: 'k:4 h:2 h:2 h:4 h:2 h:2 '.repeat(15) + 'k:4 h:2 h:2 s:4 s:2 s:2 ' },
],
},

snowtown: {
bpm: 92,
ch: [
{ w: 'triangle', v: 0.15, n: 'C5:4 F5:4 A5:4 G5:6 F5:2 D5:4 F5:4 D5:4 Bb4:4 C5:6 D5:2 E5:4 C5:4 F5:4 A5:4 C6:8 A5:4 G5:4 F5:4 D5:4 F5:8 E5:4 D5:4 F5:4 A5:4 Bb5:6 A5:2 G5:4 A5:4 G5:4 F5:4 E5:8 C5:4 D5:4 F5:4 Bb5:4 A5:6 G5:2 E5:4 F5:4 A4:4 D5:4 E5:6 D5:2 C5:4' },
{ w: 'triangle', v: 0.17, n: 'F2:4 C3:4 A2:4 D2:4 A2:4 F2:4 Bb1:4 F2:4 D2:4 C2:4 G2:4 E2:4 F2:4 C3:4 A2:4 A1:4 E2:4 C3:4 Bb1:4 F2:4 D2:4 C2:4 G2:4 E2:4 D2:4 A2:4 F2:4 Bb1:4 F2:4 D2:4 F2:4 C3:4 A2:4 C2:4 G2:4 E2:4 Bb1:4 F2:4 D2:4 C2:4 G2:4 E2:4 D2:4 A2:4 F2:4 C2:4 G2:4 Bb2:4' },
{ w: 'square', v: 0.028, n: 'r:4 A3:4 C4:4 r:4 F3:4 A3:4 r:4 Bb3:4 D4:4 r:4 G3:4 C4:4 r:4 A3:4 C4:4 r:4 A3:4 E4:4 r:4 Bb3:4 D4:4 r:4 G3:4 E4:4 r:4 F3:4 A3:4 r:4 Bb3:4 F4:4 r:4 A3:4 C4:4 r:4 G3:4 E4:4 r:4 D4:4 F4:4 r:4 E4:4 G4:4 r:4 F3:4 A3:4 r:4 E3:4 G3:4' },
{ drums: true, v: 0.18, n: 'k:4 h:4 h:4 '.repeat(16) },
],
},

mine: {
bpm: 126,
ch: [
{ w: 'pulse', v: 0.09, n: 'D5:2 D5:2 F5:2 A5:2 G5:4 F5:4 E5:2 F5:2 D5:4 A4:8 C5:2 C5:2 E5:2 G5:2 F5:4 E5:4 D5:2 E5:2 C5:4 G4:8 Bb4:2 D5:2 F5:4 Bb5:4 A5:4 G5:2 F5:2 D5:4 F5:8 E5:2 C#5:2 E5:2 A5:2 G5:4 E5:4 C#5:4 E5:4 A4:8 F5:4 F5:2 G5:2 A5:4 D6:4 C6:4 A5:2 F5:2 C5:4 F5:4 E5:4 E5:2 F5:2 G5:4 C6:4 B5:4 G5:2 D5:2 B4:4 D5:4 D5:2 F5:2 Bb5:4 A5:2 G5:2 F5:4 E5:2 G5:2 C6:4 Bb5:2 A5:2 G5:4 A5:6 G5:2 F5:4 E5:4 C#5:4 E5:4 A5:4 r:4' },
{ w: 'triangle', v: 0.23, n: ('D2:2 D3:2 r:2 D2:2 A2:2 D3:2 C3:2 A2:2 '.repeat(2) + 'C2:2 C3:2 r:2 C2:2 G2:2 C3:2 Bb2:2 G2:2 '.repeat(2) + 'Bb1:2 Bb2:2 r:2 Bb1:2 F2:2 Bb2:2 A2:2 F2:2 '.repeat(2) + 'A1:2 A2:2 r:2 A1:2 E2:2 A2:2 G2:2 E2:2 '.repeat(2) + 'D2:2 D3:2 r:2 D2:2 A2:2 D3:2 C3:2 A2:2 F2:2 F3:2 r:2 F2:2 C3:2 F3:2 E3:2 C3:2 C2:2 C3:2 r:2 C2:2 G2:2 C3:2 Bb2:2 G2:2 G1:2 G2:2 r:2 G1:2 D2:2 G2:2 F2:2 D2:2 Bb1:2 Bb2:2 r:2 Bb1:2 F2:2 Bb2:2 A2:2 F2:2 C2:2 C3:2 r:2 C2:2 G2:2 C3:2 Bb2:2 G2:2 ' + 'A1:2 A2:2 r:2 A1:2 E2:2 A2:2 G2:2 E2:2 '.repeat(2)) },
{ w: 'square', v: 0.022, n: 'r:4 A6:1 r:3 r:4 A6:1 r:1 A6:1 r:1 '.repeat(7) + 'r:4 A6:1 r:3 E6:1 r:1 A6:1 r:1 E6:1 r:1 A6:1 r:1 ' + 'r:4 D6:1 r:3 r:4 D6:1 r:1 D6:1 r:1 '.repeat(7) + 'r:4 A6:1 r:3 E6:1 r:1 A6:1 r:1 E6:1 r:1 A6:1 r:1 ' },
{ drums: true, v: 0.45, n: 'k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2 '.repeat(15) + 'k:2 s:1 s:1 s:2 h:2 k:2 s:1 s:1 s:2 s:2 ' },
],
},

volcano: {
bpm: 144,
ch: [
{ w: 'pulse', v: 0.09, n: 'C5:2 r:2 C5:2 Eb5:2 G5:4 F5:2 Eb5:2 D5:2 Eb5:2 C5:4 G4:8 Db5:2 r:2 Db5:2 F5:2 Ab5:4 G5:2 F5:2 Eb5:2 F5:2 Db5:4 Ab4:8 G5:4 Ab5:2 G5:2 Eb5:4 C5:4 D5:4 Eb5:2 D5:2 B4:8 Bb4:4 D5:4 F5:4 Bb5:4 Ab5:6 G5:2 B4:4 D5:4 C6:4 Ab5:2 F5:2 C5:4 F5:4 G5:2 Ab5:2 G5:2 F5:2 Eb5:4 C5:4 Db6:4 Ab5:2 F5:2 Db5:4 F5:4 Ab5:2 Bb5:2 Ab5:2 F5:2 Eb5:4 Db5:4 C5:4 Eb5:4 Ab5:4 C6:4 D6:4 Bb5:4 F5:4 D5:4 B5:6 G5:2 D5:4 B4:4 G5:2 F5:2 Eb5:2 D5:2 B4:8' },
{ w: 'triangle', v: 0.25, n: ('C2:2 C2:2 C3:2 C2:2 C2:2 Bb2:2 C2:2 G2:2 '.repeat(2) + 'Db2:2 Db2:2 Db3:2 Db2:2 Db2:2 C3:2 Db2:2 Ab2:2 '.repeat(2) + 'C2:2 C2:2 C3:2 C2:2 C2:2 Bb2:2 C2:2 G2:2 '.repeat(2) + 'Bb1:2 Bb1:2 Bb2:2 Bb1:2 Bb1:2 Ab2:2 Bb1:2 F2:2 ' + 'Ab1:2 Ab1:2 Ab2:2 Ab1:2 G1:2 G1:2 G2:2 G1:2 ' + 'F1:2 F1:2 F2:2 F1:2 F1:2 Eb2:2 F1:2 C2:2 '.repeat(2) + 'Db2:2 Db2:2 Db3:2 Db2:2 Db2:2 C3:2 Db2:2 Ab2:2 '.repeat(2) + 'Ab1:2 Ab1:2 Ab2:2 Ab1:2 Ab1:2 G2:2 Ab1:2 Eb2:2 ' + 'Bb1:2 Bb1:2 Bb2:2 Bb1:2 Bb1:2 Ab2:2 Bb1:2 F2:2 ' + 'G1:2 G1:2 G2:2 G1:2 G1:2 F2:2 G1:2 D2:2 '.repeat(2)) },
{ w: 'saw', v: 0.026, n: 'G4:16 G4:16 Ab4:16 F4:16 Eb4:16 G4:16 F4:16 Eb4:8 D4:8 F4:16 Ab4:16 F4:16 Ab4:16 Eb4:16 F4:16 D4:16 B3:16' },
{ drums: true, v: 0.44, n: 'k:2 h:1 h:1 s:2 h:2 k:2 k:1 h:1 s:2 k:2 '.repeat(15) + 'k:2 s:1 s:1 s:2 s:1 s:1 k:2 s:1 s:1 s:2 s:2 ' },
],
},

temple: {
bpm: 76,
ch: [
{ w: 'triangle', v: 0.15, n: 'E5:8 A5:8 G5:4 F5:4 E5:8 D5:8 G5:6 F5:2 E5:16 A5:8 C6:6 B5:2 A5:4 G5:4 F5:8 F5:4 E5:4 D5:4 F5:4 E5:8 G#5:8 A5:8 C6:8 B5:8 D6:6 C6:2 C6:4 B5:4 A5:8 E5:12 r:4 F5:8 A5:6 G5:2 G5:8 B5:6 A5:2 A5:4 G5:4 F5:4 E5:4 G#5:6 F5:2 E5:8' },
{ w: 'square', v: 0.026, n: 'A4:2 C5:2 E5:2 A5:2 E5:2 C5:2 A4:2 E4:2 F4:2 A4:2 C5:2 F5:2 C5:2 A4:2 F4:2 C4:2 G4:2 B4:2 D5:2 G5:2 D5:2 B4:2 G4:2 D4:2 E4:2 G4:2 B4:2 E5:2 B4:2 G4:2 E4:2 B3:2 A4:2 C5:2 E5:2 A5:2 E5:2 C5:2 A4:2 E4:2 F4:2 A4:2 C5:2 F5:2 C5:2 A4:2 F4:2 C4:2 D4:2 F4:2 A4:2 D5:2 A4:2 F4:2 D4:2 A3:2 E4:2 G#4:2 B4:2 E5:2 B4:2 G#4:2 E4:2 B3:2 F4:2 A4:2 C5:2 F5:2 C5:2 A4:2 F4:2 C4:2 G4:2 B4:2 D5:2 G5:2 D5:2 B4:2 G4:2 D4:2 A4:2 C5:2 E5:2 A5:2 E5:2 C5:2 A4:2 E4:2 A4:2 C5:2 E5:2 A5:2 E5:2 C5:2 A4:2 E4:2 D4:2 F4:2 A4:2 D5:2 A4:2 F4:2 D4:2 A3:2 E4:2 G4:2 B4:2 E5:2 B4:2 G4:2 E4:2 B3:2 F4:2 A4:2 C5:2 F5:2 C5:2 A4:2 F4:2 C4:2 E4:2 G#4:2 B4:2 E5:2 B4:2 G#4:2 E4:2 B3:2' },
{ w: 'triangle', v: 0.18, n: 'A2:16 F2:16 G2:16 E2:16 A2:16 F2:16 D2:16 E2:16 F2:16 G2:16 A2:16 A2:16 D2:16 E2:16 F2:16 E2:16' },
{ drums: true, v: 0.26, n: 'k:4 r:12 '.repeat(16) },
],
},

boss3: {
bpm: 172,
ch: [
{ w: 'pulse', v: 0.1, n: 'F5:2 C5:2 F5:2 Ab5:2 G5:2 F5:2 E5:2 F5:2 Ab5:2 F5:2 Db5:2 F5:2 Ab5:4 Bb5:4 Db6:4 C6:2 Bb5:2 F5:4 Db5:4 C5:2 E5:2 G5:2 C6:2 Bb5:4 G5:4 F5:2 C5:2 F5:2 Ab5:2 G5:2 F5:2 E5:2 F5:2 Ab5:2 Bb5:2 C6:2 Db6:2 C6:4 Ab5:4 G5:2 Bb5:2 Eb6:2 Bb5:2 G5:4 Eb5:4 E5:4 G5:4 C6:6 Bb5:2 Ab5:6 F5:2 Db6:8 G5:6 Eb5:2 Bb5:8 G5:4 Ab5:2 G5:2 Eb5:4 C5:4 F5:4 G5:2 Ab5:2 C6:8 Db6:6 C6:2 Bb5:4 F5:4 E6:6 D6:2 C6:4 G5:4 F6:4 Db6:4 G6:4 Eb6:4 E6:2 C6:2 G5:2 E5:2 C5:4 r:4' },
{ w: 'triangle', v: 0.25, n: 'F1:2 F2:2 F1:2 F2:2 F1:2 F2:2 G1:2 C2:2 Db2:2 Db3:2 Db2:2 Db3:2 Db2:2 Db3:2 C3:2 Ab2:2 Bb1:2 Bb2:2 Bb1:2 Bb2:2 Bb1:2 Bb2:2 Ab2:2 F2:2 C2:2 C3:2 C2:2 C3:2 C2:2 C3:2 Bb2:2 G2:2 F1:2 F2:2 F1:2 F2:2 F1:2 F2:2 G1:2 C2:2 Db2:2 Db3:2 Db2:2 Db3:2 Db2:2 Db3:2 C3:2 Ab2:2 Eb2:2 Eb3:2 Eb2:2 Eb3:2 Eb2:2 Eb3:2 Db3:2 Bb2:2 C2:2 C3:2 C2:2 C3:2 E2:2 G2:2 Bb2:2 C3:2 Db2:2 Db3:2 Db2:2 Db3:2 Db2:2 Db3:2 Db2:2 Db3:2 Eb2:2 Eb3:2 Eb2:2 Eb3:2 Eb2:2 Eb3:2 Eb2:2 Eb3:2 C2:2 C3:2 C2:2 C3:2 C2:2 C3:2 Bb2:2 G2:2 F1:2 F2:2 F1:2 F2:2 F1:2 F2:2 G2:2 Ab2:2 Bb1:2 Bb2:2 Bb1:2 Bb2:2 Bb1:2 Bb2:2 C3:2 Db3:2 C2:2 C3:2 C2:2 C3:2 C2:2 C3:2 C2:2 C3:2 Db2:2 Db3:2 Db2:2 Db3:2 Eb2:2 Eb3:2 Eb2:2 Eb3:2 C2:2 C3:2 C2:2 C3:2 C2:2 E2:2 G2:2 Bb2:2' },
{ w: 'saw', v: 0.03, n: 'C4:16 Db4:16 F4:16 E4:16 C4:16 F4:16 G4:16 E4:16 F4:16 G4:16 Eb4:16 C4:16 Db4:16 E4:16 F4:8 G4:8 E4:16' },
{ drums: true, v: 0.6, n: 'k:2 h:1 h:1 s:2 h:1 k:1 k:2 h:1 h:1 s:2 k:1 h:1 '.repeat(15) + 'k:1 k:1 s:1 s:1 k:1 k:1 s:1 s:1 s:1 s:1 s:1 s:1 k:2 s:2 ' },
],
},

dragon: {
bpm: 104,
ch: [
{ w: 'pulse', v: 0.1, n: 'A4:4 D5:4 F#5:6 E5:2 E5:4 G#5:4 B5:8 A5:4 G5:2 F#5:2 D5:4 B4:4 F#5:6 E5:2 D5:8 B4:4 D5:4 F#5:6 E5:2 A5:6 F#5:2 E5:4 C#5:4 D5:4 G5:4 B5:6 A5:2 A5:12 r:4 A5:4 D6:4 F#6:6 E6:2 E6:4 B5:4 G#5:8 G5:4 B5:4 D6:6 C#6:2 B5:8 F#5:8 G5:4 B5:4 E6:6 D6:2 C#6:4 A5:4 E5:8 D6:6 B5:2 G5:4 B5:4 E6:4 C#6:4 A5:4 E5:4' },
{ w: 'square', v: 0.028, n: 'D4:2 A4:2 D5:2 F#5:2 A5:2 F#5:2 D5:2 A4:2 E4:2 B4:2 E5:2 G#5:2 B5:2 G#5:2 E5:2 B4:2 G3:2 D4:2 G4:2 B4:2 D5:2 B4:2 G4:2 D4:2 D4:2 A4:2 D5:2 F#5:2 A5:2 F#5:2 D5:2 A4:2 B3:2 F#4:2 B4:2 D5:2 F#5:2 D5:2 B4:2 F#4:2 F#3:2 C#4:2 F#4:2 A4:2 C#5:2 A4:2 F#4:2 C#4:2 G3:2 D4:2 G4:2 B4:2 D5:2 B4:2 G4:2 D4:2 A3:2 E4:2 A4:2 C#5:2 E5:2 C#5:2 A4:2 E4:2 D4:2 A4:2 D5:2 F#5:2 A5:2 F#5:2 D5:2 A4:2 E4:2 B4:2 E5:2 G#5:2 B5:2 G#5:2 E5:2 B4:2 G3:2 D4:2 G4:2 B4:2 D5:2 B4:2 G4:2 D4:2 B3:2 F#4:2 B4:2 D5:2 F#5:2 D5:2 B4:2 F#4:2 E3:2 B3:2 E4:2 G4:2 B4:2 G4:2 E4:2 B3:2 A3:2 E4:2 A4:2 C#5:2 E5:2 C#5:2 A4:2 E4:2 G3:2 D4:2 G4:2 B4:2 D5:2 B4:2 G4:2 D4:2 A3:2 E4:2 A4:2 C#5:2 E5:2 C#5:2 A4:2 E4:2' },
{ w: 'triangle', v: 0.22, n: 'D2:8 A2:8 E2:8 B2:8 G2:8 D3:8 D2:8 A2:8 B1:8 F#2:8 F#2:8 C#3:8 G2:8 D3:8 A2:8 E2:8 D2:8 A2:8 E2:8 B2:8 G2:8 D3:8 B1:8 F#2:8 E2:8 B2:8 A2:8 E3:8 G2:8 D3:8 A2:8 C#3:8' },
{ drums: true, v: 0.36, n: 'k:4 h:2 h:2 s:4 h:2 k:2 '.repeat(15) + 'k:4 s:2 s:2 k:2 s:2 s:2 s:2 ' },
],
},


desert: {
bpm: 112,
ch: [
{ w: 'pulse', v: 0.1, n: 'A4:2 D5:2 F#5:3 G5:1 A5:4 Bb5:2 A5:2 G5:2 F#5:2 Eb5:4 D5:8 C5:2 Eb5:2 G5:3 A5:1 Bb5:4 C6:2 Bb5:2 A5:4 F#5:2 G5:2 A5:8 A4:2 D5:2 F#5:3 G5:1 A5:4 Bb5:2 A5:2 C6:6 Bb5:2 A5:4 G5:4 Bb5:3 C6:1 Bb5:2 G5:2 Eb5:4 G5:4 F#5:3 G5:1 F#5:2 Eb5:2 D5:8 G5:4 Bb5:4 D6:8 C6:2 Bb5:2 A5:2 Bb5:2 G5:8 Eb5:4 G5:4 Bb5:6 C6:2 Bb5:2 A5:2 G5:2 A5:2 F#5:8 D5:2 G5:2 Bb5:3 C6:1 D6:4 C6:2 Bb5:2 C6:6 Bb5:2 G5:4 Eb5:4 Bb5:3 C6:1 Bb5:2 G5:2 Eb5:4 G5:4 F#5:3 G5:1 F#5:2 Eb5:2 D5:8' },
{ w: 'triangle', v: 0.22, n: ('D2:3 A2:1 D2:4 '.repeat(4) + 'C2:3 G2:1 C2:4 '.repeat(2) + 'D2:3 A2:1 D2:4 '.repeat(6) + 'Eb2:3 Bb2:1 Eb2:4 '.repeat(2) + 'D2:3 A2:1 D2:4 '.repeat(2) + 'G2:3 D3:1 G2:4 '.repeat(4) + 'Eb2:3 Bb2:1 Eb2:4 '.repeat(2) + 'D2:3 A2:1 D2:4 '.repeat(2) + 'G2:3 D3:1 G2:4 '.repeat(2) + 'C2:3 G2:1 C2:4 '.repeat(2) + 'Eb2:3 Bb2:1 Eb2:4 '.repeat(2) + 'D2:3 A2:1 D2:4 '.repeat(2)) },
{ w: 'saw', v: 0.025, n: 'F#3:32 G3:16 A3:32 C4:16 Bb3:16 A3:16 Bb3:16 D4:16 Eb4:16 D4:32 Eb4:16 Bb3:16 A3:16' },
{ drums: true, v: 0.32, n: 'k:3 h:1 s:2 h:2 k:3 h:1 s:2 h:2 '.repeat(7) + 'k:3 h:1 s:2 h:2 k:3 h:1 s:1 s:1 s:2 ' + 'k:3 h:1 s:2 h:2 k:3 h:1 s:2 h:2 '.repeat(7) + 'k:3 h:1 s:2 h:2 k:2 s:1 s:1 k:2 s:1 s:1' },
],
},

desert_night: {
bpm: 76,
ch: [
{ w: 'triangle', v: 0.14, n: 'A4:4 D5:4 F5:6 G5:2 A5:8 Bb5:4 A5:4 G5:4 F5:4 E5:8 D5:12 r:4 F5:4 Bb5:4 D6:8 C6:6 A5:2 F5:8 Bb5:6 A5:2 G5:8 F5:2 E5:2 C#5:4 E5:6 r:2 D6:8 Bb5:4 F5:4 E5:4 G5:4 C6:8 F5:4 A5:4 D6:8 C#6:4 Bb5:2 A5:2 E5:6 r:2 A4:4 D5:4 F5:6 G5:2 A5:8 Bb5:4 A5:4 G5:4 F5:4 E5:4 C#5:4 D5:12 r:4' },

{ w: 'square', v: 0.022, n: 'r:2 D6:1 r:7 A5:1 r:5 r:5 F6:1 r:7 D6:1 r:2 r:2 D6:1 r:9 E6:1 r:3 r:5 A5:1 r:1 A5:1 r:4 F6:1 r:3 r:2 D6:1 r:7 F6:1 r:5 r:5 F6:1 r:7 C6:1 r:2 r:2 D6:1 r:9 Bb5:1 r:3 r:5 E6:1 r:1 E6:1 r:4 A5:1 r:3 r:2 F6:1 r:7 D6:1 r:5 r:5 E6:1 r:7 G5:1 r:2 r:2 D6:1 r:9 F6:1 r:3 r:6 E6:1 r:1 E6:1 r:3 A5:1 r:3 r:2 D6:1 r:7 A5:1 r:5 r:5 F6:1 r:7 D6:1 r:2 r:2 D6:1 r:9 E6:1 r:3 r:5 A5:1 r:1 A5:1 r:4 D6:1 r:3' },
{ w: 'triangle', v: 0.18, n: 'D2:6 A2:2 D2:8 D2:6 A2:2 D2:8 G2:6 D3:2 A2:8 D2:6 A2:2 D2:8 Bb1:6 F2:2 Bb1:8 F2:6 C3:2 F2:8 G2:6 D3:2 G2:8 A2:6 E2:2 A2:8 Bb1:6 F2:2 Bb1:8 C2:6 G2:2 C2:8 D2:6 A2:2 D2:8 A2:6 E2:2 A2:8 D2:6 A2:2 D2:8 D2:6 A2:2 D2:8 G2:6 D3:2 A2:8 D2:6 A2:2 D2:8' },
{ drums: true, v: 0.15, n: 'k:6 h:2 k:8 '.repeat(15) + 'k:6 h:2 k:4 h:2 h:2' },
],
},

oasis: {
bpm: 100,
ch: [
{ w: 'triangle', v: 0.15, n: 'E5:6 C#5:2 D5:2 E5:2 A4:4 D5:6 B4:2 C#5:2 D5:2 G#4:4 C#5:4 D5:2 E5:2 F#5:4 A5:4 G#5:6 F5:2 E5:2 D5:2 B4:4 E5:3 F#5:1 E5:2 C#5:2 D5:2 E5:2 A5:4 A5:6 F#5:2 E5:2 F#5:2 D5:4 A5:6 F5:2 E5:2 F5:2 D5:4 C#5:6 B4:2 A4:8 F5:4 A5:4 D6:8 C6:6 B5:2 A5:8 C6:6 A5:2 F5:4 A5:4 G#5:6 F5:2 E5:2 D5:2 B4:4 F5:4 A5:4 D6:8 C6:6 B5:2 A5:4 E5:4 A5:6 G#5:2 F5:2 E5:2 D5:4 C#5:6 B4:2 A4:8' },
{ w: 'square', v: 0.028, n: 'r:2 E4:2 C#4:2 r:2 E4:2 C#4:2 r:2 A4:2 r:2 B3:2 D4:2 r:2 B3:2 D4:2 r:2 G#4:2 r:2 C#4:2 A3:2 r:2 C#4:2 A3:2 r:2 F#4:2 r:2 B3:2 D4:2 r:2 B3:2 D4:2 r:2 G#4:2 r:2 E4:2 C#4:2 r:2 E4:2 C#4:2 r:2 A4:2 r:2 D4:2 F#4:2 r:2 D4:2 F#4:2 r:2 A4:2 r:2 D4:2 F4:2 r:2 D4:2 F4:2 r:2 A4:2 r:2 E4:2 C#4:2 r:2 E4:2 C#4:2 r:2 A4:2 r:2 D4:2 F4:2 r:2 D4:2 F4:2 r:2 A4:2 r:2 C4:2 E4:2 r:2 C4:2 E4:2 r:2 A4:2 r:2 C4:2 F4:2 r:2 C4:2 F4:2 r:2 A4:2 r:2 B3:2 D4:2 r:2 B3:2 D4:2 r:2 G#4:2 r:2 D4:2 F4:2 r:2 D4:2 F4:2 r:2 A4:2 r:2 C4:2 E4:2 r:2 C4:2 E4:2 r:2 A4:2 r:2 C4:2 F4:2 r:2 B3:2 D4:2 r:2 G#4:2 r:2 E4:2 C#4:2 r:2 E4:2 C#4:2 r:2 A4:2' },
{ w: 'triangle', v: 0.2, n: 'A2:6 E2:6 A2:4 E2:6 B2:6 E2:4 F#2:6 C#2:6 F#2:4 E2:6 B2:6 E2:4 A2:6 E2:6 A2:4 D2:6 A2:6 D2:4 D2:6 A2:6 D2:4 A2:6 E2:6 A2:4 D2:6 A2:6 D2:4 A2:6 E2:6 A2:4 F2:6 C2:6 F2:4 E2:6 B2:6 E2:4 D2:6 A2:6 D2:4 A2:6 E2:6 A2:4 F2:6 E2:6 B2:4 A2:6 E2:6 A2:4' },
{ drums: true, v: 0.26, n: 'k:4 h:2 k:4 h:2 s:2 h:2 '.repeat(7) + 'k:4 h:2 k:4 h:2 s:1 s:1 s:2 ' + 'k:4 h:2 k:4 h:2 s:2 h:2 '.repeat(7) + 'k:4 h:2 k:2 s:2 h:2 s:2 s:1 s:1' },
],
},

canal: {
bpm: 92,
ch: [
{ w: 'pulse', v: 0.1, n: 'D5:2 A5:6 G5:2 F#5:2 Eb5:2 F#5:2 D5:8 r:8 C5:2 G5:6 F#5:2 Eb5:2 D5:2 Eb5:2 C5:8 r:8 Bb4:2 G5:6 F#5:2 G5:2 A5:2 Bb5:2 C6:6 Bb5:2 A5:4 G5:4 A5:3 Bb5:1 A5:2 G5:2 F#5:4 Eb5:2 F#5:2 D5:8 r:8 D5:2 A5:6 G5:2 F#5:2 Eb5:2 F#5:2 D5:8 r:8 Eb5:2 Bb5:6 A5:2 G5:2 F#5:2 G5:2 F#5:8 r:8 C5:2 Eb5:2 G5:2 C6:6 Bb5:2 C6:2 D6:6 C6:2 Bb5:4 G5:4 Bb5:3 C6:1 Bb5:2 A5:2 G5:2 F#5:2 G5:4 A5:8 r:8 G5:6 A5:2 Bb5:4 A5:2 G5:2 F#5:4 G5:2 A5:2 D5:8 G5:6 A5:2 Bb5:4 C6:2 Bb5:2 A5:12 r:4 Eb5:6 F#5:2 G5:4 A5:2 Bb5:2 C6:6 Bb5:2 A5:4 G5:4 F#5:3 G5:1 F#5:2 Eb5:2 F#5:4 A5:4 D5:8 r:8 G5:6 A5:2 Bb5:4 A5:2 G5:2 F#5:4 G5:2 A5:2 D5:6 r:2 G5:6 A5:2 Bb5:4 C6:2 Bb5:2 A5:8 r:8 Eb5:6 F#5:2 G5:4 A5:2 Bb5:2 C6:6 Bb5:2 A5:4 G5:4 A5:3 Bb5:1 A5:2 G5:2 F#5:4 Eb5:2 F#5:2 D5:8 r:8' },

{ w: 'triangle', v: 0.025, n: 'r:3 D5:2 A5:6 G5:2 F#5:2 Eb5:2 F#5:2 D5:8 r:1 D6:1 r:2 A5:1 r:3 C5:2 G5:6 F#5:2 Eb5:2 D5:2 Eb5:2 C5:8 r:2 A5:1 r:1 A5:1 r:3 Bb4:2 G5:6 F#5:2 G5:2 A5:2 Bb5:2 C6:6 Bb5:2 A5:4 G5:4 A5:3 Bb5:1 A5:2 G5:2 F#5:4 Eb5:2 F#5:2 D5:8 r:1 F#6:1 r:2 D6:1 r:3 D5:2 A5:6 G5:2 F#5:2 Eb5:2 F#5:2 D5:8 r:1 D6:1 r:2 A5:1 r:3 Eb5:2 Bb5:6 A5:2 G5:2 F#5:2 G5:2 F#5:8 r:2 A5:1 r:1 A5:1 r:3 C5:2 Eb5:2 G5:2 C6:6 Bb5:2 C6:2 D6:6 C6:2 Bb5:4 G5:4 Bb5:3 C6:1 Bb5:2 A5:2 G5:2 F#5:2 G5:4 A5:8 r:1 A5:1 r:1 D6:1 r:1 G4:2 Bb4:2 D5:2 Bb4:2 G4:2 Bb4:2 D5:2 Bb4:2 F#4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 G4:2 Bb4:2 Eb5:2 Bb4:2 G4:2 Bb4:2 Eb5:2 Bb4:2 F#4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 G4:2 C5:2 Eb5:2 C5:2 G4:2 C5:2 Eb5:2 C5:2 G4:2 C5:2 Eb5:2 C5:2 G4:2 C5:2 Eb5:2 C5:2 F#4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 r:4 D6:1 r:2 A5:1 r:3 G5:6 A5:2 Bb5:4 A5:2 G5:2 F#5:4 G5:2 A5:2 D5:6 r:2 G5:6 A5:2 Bb5:4 C6:2 Bb5:2 A5:8 r:2 A5:1 r:1 A5:1 r:3 Eb5:6 F#5:2 G5:4 A5:2 Bb5:2 C6:6 Bb5:2 A5:4 G5:4 A5:3 Bb5:1 A5:2 G5:2 F#5:4 Eb5:2 F#5:2 D5:8 r:1 D6:1 r:2 A5:1' },
{ w: 'triangle', v: 0.2, n: ('D2:16 D2:12 A1:4 '.repeat(8) + 'G2:12 D2:4 D2:12 A1:4 Eb2:12 Bb1:4 D2:12 A1:4 C2:12 G1:4 C2:12 G1:4 D2:12 A1:4 D2:12 A1:4 ' + 'G2:12 D2:4 D2:12 A1:4 Eb2:12 Bb1:4 D2:12 A1:4 C2:12 G1:4 C2:12 G1:4 D2:16 D2:12 A1:4') },

{ drums: true, v: 0.15, n: ('k:8 k:8 '.repeat(3) + 'k:8 k:4 h:2 h:2 ').repeat(4) + ('k:8 k:6 h:2 '.repeat(3) + 'k:8 k:4 h:2 h:2 ').repeat(4) },
],
},

safara: {
bpm: 96,
ch: [
{ w: 'pulse', v: 0.1, n: 'D5:4 A4:2 D5:2 F5:4 E5:2 D5:2 C#5:6 D5:2 E5:8 F5:4 G5:2 A5:2 Bb5:4 A5:2 G5:2 A5:12 r:4 D6:4 C#6:2 Bb5:2 A5:4 G5:2 F5:2 G5:6 F5:2 E5:4 C#5:4 D5:4 E5:2 F5:2 E5:4 C#5:2 A4:2 D5:12 r:4 F5:6 E5:2 F5:4 A5:4 G5:6 F5:2 E5:8 Eb5:6 D5:2 Eb5:4 G5:4 F#5:12 r:4 G5:4 Bb5:4 D6:6 C6:2 Bb5:4 A5:4 G5:4 F5:4 E5:4 G5:2 F5:2 E5:4 C#5:4 D5:12 r:4' },
{ w: 'square', v: 0.03, n: 'r:2 F4:2 A4:2 r:2 F4:2 A4:2 r:2 D5:2 r:2 E4:2 A4:2 r:2 E4:2 A4:2 r:2 C#5:2 r:2 F4:2 Bb4:2 r:2 F4:2 Bb4:2 r:2 D5:2 r:2 F4:2 A4:2 r:2 F4:2 A4:2 r:2 C5:2 r:2 G4:2 Bb4:2 r:2 G4:2 Bb4:2 r:2 D5:2 r:2 E4:2 A4:2 r:2 E4:2 A4:2 r:2 C#5:2 r:2 F4:2 A4:2 r:2 F4:2 A4:2 r:2 D5:2 r:2 F4:2 A4:2 r:2 F4:2 A4:2 r:2 D5:2 r:2 F4:2 A4:2 r:2 F4:2 A4:2 r:2 D5:2 r:2 E4:2 G4:2 r:2 E4:2 G4:2 r:2 C5:2 r:2 Eb4:2 G4:2 r:2 Eb4:2 G4:2 r:2 C5:2 r:2 F#4:2 A4:2 r:2 F#4:2 A4:2 r:2 D5:2 r:2 G4:2 Bb4:2 r:2 G4:2 Bb4:2 r:2 D5:2 r:2 G4:2 Bb4:2 r:2 G4:2 Bb4:2 r:2 D5:2 r:2 E4:2 A4:2 r:2 E4:2 A4:2 r:2 C#5:2 r:2 F4:2 A4:2 r:2 F4:2 A4:2 r:2 D5:2' },
{ w: 'triangle', v: 0.21, n: 'D2:6 A2:2 D2:4 A2:4 A1:6 E2:2 A1:4 E2:4 Bb1:6 F2:2 Bb1:4 F2:4 F2:6 C3:2 F2:4 C3:4 G1:6 D2:2 G1:4 D2:4 A1:6 E2:2 A1:4 E2:4 D2:6 A2:2 D2:4 A2:4 D2:6 A2:2 D2:4 A2:4 D2:6 A2:2 D2:4 A2:4 C2:6 G2:2 C2:4 G2:4 C2:6 G2:2 C2:4 G2:4 D2:6 A2:2 D2:4 A2:4 G1:6 D2:2 G1:4 D2:4 G1:6 D2:2 G1:4 D2:4 A1:6 E2:2 A1:4 E2:4 D2:6 A2:2 D2:4 A2:4' },
{ drums: true, v: 0.3, n: 'k:4 h:2 h:2 s:4 h:2 h:2 '.repeat(7) + 'k:4 h:2 k:2 s:2 s:2 s:2 s:2 ' + 'k:4 h:2 h:2 s:4 h:2 h:2 '.repeat(7) + 'k:4 h:2 k:2 s:2 s:2 s:2 s:2' },
],
},


pyramid: {
bpm: 88,
ch: [
{ w: 'pulse', v: 0.1, n: 'D5:4 Eb5:2 D5:2 C#5:4 Bb4:4 A4:6 Bb4:2 C#5:4 D5:4 Eb5:4 F#5:4 G5:3 F#5:1 Eb5:4 D5:12 r:4 A5:4 G5:2 F#5:2 G5:4 Eb5:4 F#5:6 Eb5:2 D5:4 C#5:4 D5:2 Eb5:2 F#5:2 G5:2 A5:4 Bb5:4 A5:12 r:4 Bb5:4 A5:2 G5:2 A5:4 F#5:4 G5:6 F#5:2 Eb5:4 D5:4 C#5:4 D5:2 Eb5:2 F#5:4 A5:4 G5:8 F#5:4 Eb5:4 D5:4 Eb5:2 D5:2 C#5:4 Bb4:4 A4:4 C#5:4 Eb5:4 F#5:4 G5:4 F#5:2 Eb5:2 D5:4 C#5:4 D5:16' },
{ w: 'square', v: 0.028, n: 'D4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 D4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 Eb4:2 G4:2 Bb4:2 G4:2 Eb4:2 G4:2 Bb4:2 G4:2 D4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 G4:2 Bb4:2 D5:2 Bb4:2 G4:2 Bb4:2 D5:2 Bb4:2 D4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 G4:2 Bb4:2 D5:2 Bb4:2 G4:2 Bb4:2 D5:2 Bb4:2 A3:2 C#4:2 E4:2 C#4:2 A3:2 C#4:2 E4:2 C#4:2 G4:2 Bb4:2 D5:2 Bb4:2 G4:2 Bb4:2 D5:2 Bb4:2 Eb4:2 G4:2 Bb4:2 G4:2 Eb4:2 G4:2 Bb4:2 G4:2 A3:2 C#4:2 E4:2 C#4:2 A3:2 C#4:2 E4:2 C#4:2 G4:2 Bb4:2 D5:2 Bb4:2 G4:2 Bb4:2 D5:2 Bb4:2 D4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2 A3:2 C#4:2 E4:2 C#4:2 A3:2 C#4:2 E4:2 C#4:2 G4:2 Bb4:2 D5:2 Bb4:2 G4:2 Bb4:2 D5:2 Bb4:2 D4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 A4:2' },
{ w: 'triangle', v: 0.2, n: 'D2:6 A2:2 D2:8 D2:6 A2:2 D2:8 Eb2:6 Bb2:2 Eb2:8 D2:6 A2:2 D2:8 G1:6 D2:2 G1:8 D2:6 A2:2 D2:8 G1:6 D2:2 G1:8 A1:6 E2:2 A1:8 G1:6 D2:2 G1:8 Eb2:6 Bb2:2 Eb2:8 A1:6 E2:2 A1:8 G1:6 D2:2 G1:8 D2:6 A2:2 D2:8 A1:6 E2:2 A1:8 G1:6 D2:2 G1:8 D2:6 A2:2 D2:8' },
{ drums: true, v: 0.2, n: 'k:4 h:2 h:2 s:4 h:4 '.repeat(15) + 'k:4 h:2 h:2 s:2 s:2 s:2 s:2' },
],
},

pharaoh: {
bpm: 156,
ch: [
{ w: 'pulse', v: 0.1, n: 'D5:2 Eb5:2 F#5:2 G5:2 A5:4 G5:2 F#5:2 Eb5:4 D5:2 C#5:2 D5:8 Bb5:2 A5:2 G5:2 F#5:2 G5:4 Eb5:4 F#5:12 A5:4 D6:4 C#6:2 Bb5:2 A5:4 G5:4 F#5:2 G5:2 A5:2 G5:2 F#5:4 Eb5:4 D5:2 F#5:2 A5:2 D6:2 C#6:4 Bb5:4 A5:16 G5:2 A5:2 Bb5:2 A5:2 G5:4 F#5:4 Eb5:2 F#5:2 G5:2 F#5:2 Eb5:4 D5:4 C#5:2 D5:2 Eb5:2 F#5:2 G5:4 A5:4 Bb5:8 A5:8 D6:2 C#6:2 Bb5:2 A5:2 G5:2 F#5:2 Eb5:2 D5:2 C#5:4 Eb5:4 F#5:4 A5:4 G5:4 F#5:4 Eb5:4 C#5:4 D5:12 r:4' },
{ w: 'saw', v: 0.03, n: 'A4:16 A4:16 G4:16 A4:16 A4:16 G4:16 A4:16 C#5:16 Bb4:16 G4:16 C#5:16 Bb4:16 A4:16 C#5:16 Bb4:16 A4:16' },
{ w: 'triangle', v: 0.25, n: 'D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 Eb2:2 Eb2:2 Eb3:2 Eb2:2 Eb2:2 Eb2:2 Eb3:2 Eb2:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 Eb2:2 Eb2:2 Eb3:2 Eb2:2 Eb2:2 Eb2:2 Eb3:2 Eb2:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 A1:2 A1:2 A2:2 A1:2 A1:2 A1:2 A2:2 A1:2 G1:2 G1:2 G2:2 G1:2 G1:2 G1:2 G2:2 G1:2 Eb2:2 Eb2:2 Eb3:2 Eb2:2 Eb2:2 Eb2:2 Eb3:2 Eb2:2 A1:2 A1:2 A2:2 A1:2 A1:2 A1:2 A2:2 A1:2 G1:2 G1:2 G2:2 G1:2 G1:2 G1:2 G2:2 G1:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2 A1:2 A1:2 A2:2 A1:2 A1:2 A1:2 A2:2 A1:2 G1:2 G1:2 G2:2 G1:2 G1:2 G1:2 G2:2 G1:2 D2:2 D2:2 D3:2 D2:2 D2:2 D2:2 D3:2 D2:2' },
{ drums: true, v: 0.55, n: 'k:2 h:1 h:1 s:2 h:2 k:2 k:2 s:2 h:2 '.repeat(15) + 'k:2 s:1 s:1 s:2 s:1 s:1 k:2 s:2 s:2 s:2' },
],
},

sand_demon: {
bpm: 168,
ch: [
{ w: 'pulse', v: 0.1, n: 'E5:2 F5:2 G#5:2 A5:2 B5:4 A5:2 G#5:2 F5:4 E5:2 F5:2 E5:8 E5:2 F5:2 G#5:2 A5:2 C6:4 B5:2 A5:2 G#5:4 F5:2 G#5:2 A5:8 B5:2 C6:2 B5:2 A5:2 G#5:4 A5:2 B5:2 C6:4 B5:2 A5:2 G#5:4 F5:4 E5:2 G#5:2 B5:2 E6:2 D6:4 C6:2 B5:2 C6:2 B5:2 A5:2 G#5:2 F5:4 E5:4 A5:2 A5:2 G#5:2 A5:2 B5:4 C6:4 D6:2 C6:2 B5:2 A5:2 G#5:8 F5:2 F5:2 E5:2 F5:2 G#5:4 A5:4 B5:2 A5:2 G#5:2 F5:2 E5:8 E6:4 D6:2 C6:2 B5:4 A5:4 G#5:2 A5:2 B5:2 C6:2 B5:4 G#5:4 F5:2 G#5:2 A5:2 B5:2 C6:2 B5:2 A5:2 G#5:2 F5:4 G#5:4 E5:6 r:2' },
{ w: 'saw', v: 0.03, n: 'B4:16 A4:16 C5:16 B4:16 E5:16 C5:16 B4:16 A4:16 C5:16 B4:16 A4:16 G#4:16 C5:16 B4:16 A4:16 G#4:16' },

{ w: 'triangle', v: 0.25, n: 'EFAEEFEFAEFEAEFE'.split('').map((r) => ({ E: 'E2:2 E2:2 E3:2 E2:2 E2:2 E2:2 E3:2 E2:2 ', F: 'F2:2 F2:2 F3:2 F2:2 F2:2 F2:2 F3:2 F2:2 ', A: 'A1:2 A1:2 A2:2 A1:2 A1:2 A1:2 A2:2 A1:2 ' })[r]).join('') },
{ drums: true, v: 0.6, n: 'k:2 h:1 h:1 s:2 k:2 k:2 h:2 s:2 h:2 '.repeat(15) + 's:1 s:1 s:2 k:2 s:2 s:1 s:1 s:2 k:2 s:2' },
],
},

duna: {
bpm: 126,
ch: [
{ w: 'pulse', v: 0.1, n: 'D5:2 F5:2 A5:2 D6:2 C6:2 A5:2 G5:2 A5:2 F5:4 E5:2 D5:2 E5:4 C5:4 D5:2 F5:2 A5:2 C6:2 D6:2 C6:2 A5:2 G5:2 A5:6 G5:2 F5:4 E5:4 F5:2 G5:2 A5:2 B5:2 C6:2 A5:2 F5:2 A5:2 G5:4 E5:2 C5:2 E5:4 G5:4 A5:2 G5:2 F5:2 E5:2 D5:2 E5:2 F5:2 A5:2 D5:8 r:4 A4:4 D6:4 C6:2 A5:2 B5:4 G5:4 C6:4 A5:2 F5:2 G5:4 E5:4 F5:2 A5:2 D6:2 A5:2 G5:2 B5:2 E6:2 B5:2 A5:8 G5:4 E5:4 D5:2 D5:2 F5:2 A5:2 G5:2 G5:2 B5:2 D6:2 C6:4 B5:2 A5:2 G5:4 E5:4 F5:2 E5:2 D5:2 C5:2 D5:2 E5:2 F5:2 E5:2 D5:12 r:4' },

{ w: 'triangle', v: 0.22, n: 'DCDAFCGDDFDADGAD'.split('').map((r) => ({ D: 'D2:4 D3:2 D2:2 D2:4 D3:4 ', C: 'C2:4 C3:2 C2:2 C2:4 C3:4 ', A: 'A1:4 A2:2 A1:2 A1:4 A2:4 ', F: 'F2:4 F3:2 F2:2 F2:4 F3:4 ', G: 'G1:4 G2:2 G1:2 G1:4 G2:4 ' })[r]).join('') },
{ w: 'square', v: 0.026, n: 'F4:16 E4:16 F4:16 C#5:16 A4:16 E4:16 B4:16 F4:16 F4:16 A4:16 F4:16 C#5:16 F4:16 B4:16 C#5:16 F4:16' },
{ drums: true, v: 0.32, n: 'k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2 '.repeat(15) + 'k:2 h:2 s:2 h:2 k:2 s:1 s:1 s:2 s:2' },
],
},

sand_sea: {
bpm: 112,
ch: [
{ w: 'pulse', v: 0.1, n: 'A4:4 C5:4 E5:4 A5:4 G5:6 F5:2 E5:4 D5:4 C5:4 E5:4 A5:4 C6:4 B5:8 G#5:4 E5:4 F5:4 A5:4 C6:4 F6:4 E6:6 D6:2 C6:4 B5:4 A5:4 G#5:4 F5:4 E5:4 E5:12 r:4 A5:2 B5:2 C6:4 B5:2 A5:2 G#5:4 A5:2 E5:2 C5:4 E5:4 A5:4 D6:2 C6:2 B5:4 A5:2 G5:2 F5:4 E5:8 G#5:4 B5:4 C6:4 B5:2 A5:2 B5:4 E5:4 A5:4 G#5:2 F5:2 E5:4 C5:4 D5:4 F5:4 B5:4 G#5:4 A5:12 r:4' },
{ w: 'triangle', v: 0.21, n: 'AGAEFGDEAADEAFDE'.split('').map((r) => ({ A: 'A1:6 A2:2 A1:4 A2:4 ', G: 'G1:6 G2:2 G1:4 G2:4 ', E: 'E2:6 E3:2 E2:4 E3:4 ', F: 'F2:6 F3:2 F2:4 F3:4 ', D: 'D2:6 D3:2 D2:4 D3:4 ' })[r]).join('') },
{ w: 'saw', v: 0.024, n: 'C5:16 B4:16 C5:16 G#4:16 A4:16 B4:16 F4:16 G#4:16 C5:16 C5:16 F4:16 G#4:16 C5:16 A4:16 F4:16 G#4:16' },
{ drums: true, v: 0.28, n: 'k:4 h:2 h:2 s:4 h:2 k:2 '.repeat(15) + 'k:4 h:2 h:2 s:2 s:2 s:2 s:2' },
],
},

whale: {
bpm: 160,
ch: [
{ w: 'pulse', v: 0.1, n: 'F#5:2 F#5:2 A5:2 C#6:2 B5:2 A5:2 G#5:2 F#5:2 E5:4 F#5:2 G#5:2 A5:4 C#5:4 D5:2 F#5:2 A5:2 D6:2 C#6:2 B5:2 A5:2 G#5:2 A5:6 G#5:2 F#5:4 E5:4 F#5:2 A5:2 C#6:2 F#6:2 E6:2 D6:2 C#6:2 B5:2 C#6:4 A5:4 F#5:4 A5:4 B5:2 A5:2 G#5:2 F#5:2 E5:2 F#5:2 G#5:2 A5:2 G#5:8 C#5:8 D6:4 C#6:2 B5:2 A5:4 F#5:4 E6:4 D6:2 C#6:2 B5:4 G#5:4 F#6:2 E6:2 D6:2 C#6:2 B5:2 A5:2 G#5:2 F#5:2 E5:4 G#5:4 B5:4 E6:4 D6:2 D6:2 C#6:2 B5:2 C#6:4 A5:4 B5:2 B5:2 A5:2 G#5:2 A5:4 F#5:4 G#5:2 A5:2 B5:2 C#6:2 D6:2 C#6:2 B5:2 G#5:2 F#5:12 r:4' },
{ w: 'saw', v: 0.03, n: 'C#5:16 B4:16 A4:16 G#4:16 C#5:16 A4:16 B4:16 G#4:16 A4:16 B4:16 C#5:16 B4:16 A4:16 F#4:16 G#4:16 C#5:16' },

{ w: 'triangle', v: 0.25, n: ['F#', 'E', 'D', 'C#', 'F#', 'D', 'E', 'C#', 'D', 'E', 'F#', 'E', 'D', 'B', 'C#', 'F#'].map((r) => { const [a, b] = { 'F#': ['F#2', 'F#3'], E: ['E2', 'E3'], D: ['D2', 'D3'], 'C#': ['C#2', 'C#3'], B: ['B1', 'B2'] }[r]; return `${a}:2 ${a}:2 ${b}:2 ${a}:2 ${a}:2 ${a}:2 ${b}:2 ${a}:2 `; }).join('') },
{ drums: true, v: 0.6, n: 'k:2 s:2 k:1 k:1 s:2 k:2 s:2 k:2 s:2 '.repeat(15) + 'k:2 s:1 s:1 s:2 s:1 s:1 k:2 s:2 s:2 s:2' },
],
},

sand_castle: {
bpm: 96,
ch: [
{ w: 'pulse', v: 0.09, n: 'D5:4 r:2 F5:2 E5:4 C#5:4 D5:6 A4:2 Bb4:4 A4:4 F5:4 r:2 A5:2 G5:4 E5:4 F5:6 E5:2 D5:8 A5:4 Bb5:2 A5:2 G5:4 F5:4 E5:4 F5:2 G5:2 A5:8 Bb5:4 A5:2 G5:2 F5:4 E5:4 C#5:8 E5:8 D6:4 C#6:2 Bb5:2 A5:4 G5:4 F5:4 E5:2 D5:2 E5:8 G5:4 F5:2 E5:2 D5:4 C#5:4 D5:8 A4:8 Bb4:4 D5:4 F5:4 Bb5:4 A5:6 G5:2 F5:4 E5:4 D5:2 E5:2 F5:2 G5:2 A5:2 G5:2 F5:2 E5:2 D5:12 r:4' },
{ w: 'triangle', v: 0.2, n: 'DDFDFCGABAGDBCAD'.split('').map((r) => ({ D: 'D2:8 D2:4 D3:4 ', F: 'F2:8 F2:4 F3:4 ', C: 'C2:8 C2:4 C3:4 ', G: 'G1:8 G1:4 G2:4 ', A: 'A1:8 A1:4 A2:4 ', B: 'Bb1:8 Bb1:4 Bb2:4 ' })[r]).join('') },
{ w: 'saw', v: 0.022, n: 'F4:16 F4:16 A4:16 F4:16 A4:16 E4:16 Bb4:16 C#5:16 D5:16 C#5:16 Bb4:16 F4:16 D5:16 E4:16 C#5:16 F4:16' },
{ drums: true, v: 0.18, n: 'k:4 h:4 s:4 h:4 '.repeat(15) + 'k:4 h:4 s:2 s:2 s:2 s:2' },
],
},

sand_temple: {
bpm: 84,
ch: [
{ w: 'pulse', v: 0.09, n: 'E5:4 A5:4 G5:2 E5:2 D5:4 C5:6 D5:2 E5:8 F5:4 E5:2 D5:2 C5:4 B4:4 A4:12 r:4 E5:4 A5:4 B5:2 C6:2 B5:4 A5:6 G5:2 E5:8 F5:4 G5:2 A5:2 G5:4 E5:4 D5:12 r:4 C6:4 B5:2 A5:2 G5:4 E5:4 F5:6 E5:2 D5:8 E5:4 C5:2 D5:2 E5:4 G5:4 A5:12 r:4 G5:4 F5:2 E5:2 D5:4 C5:4 B4:6 C5:2 D5:8 E5:2 F5:2 E5:2 D5:2 C5:4 B4:4 A4:16' },

{ w: 'square', v: 0.022, n: 'AADAAEFGFDCADGEA'.split('').map((r) => ({ A: 'A4:2 C5:2 E5:2 A5:2 E5:2 C5:2 A4:2 r:2 ', D: 'D4:2 F4:2 A4:2 D5:2 A4:2 F4:2 D4:2 r:2 ', E: 'E4:2 G4:2 B4:2 E5:2 B4:2 G4:2 E4:2 r:2 ', F: 'F4:2 A4:2 C5:2 F5:2 C5:2 A4:2 F4:2 r:2 ', G: 'G4:2 B4:2 D5:2 G5:2 D5:2 B4:2 G4:2 r:2 ', C: 'C4:2 E4:2 G4:2 C5:2 G4:2 E4:2 C4:2 r:2 ' })[r]).join('') },
{ w: 'triangle', v: 0.2, n: 'AADAAEFGFDCADGEA'.split('').map((r) => ({ A: 'A1:6 A2:2 A1:8 ', D: 'D2:6 D3:2 D2:8 ', E: 'E2:6 E3:2 E2:8 ', F: 'F2:6 F3:2 F2:8 ', G: 'G1:6 G2:2 G1:8 ', C: 'C2:6 C3:2 C2:8 ' })[r]).join('') },
{ drums: true, v: 0.14, n: 'k:8 h:4 h:4 '.repeat(15) + 'k:4 h:4 s:4 h:4' },
],
},

morgana: {
bpm: 164,
ch: [
{ w: 'pulse', v: 0.1, n: 'E5:2 G5:2 B5:2 E6:2 D#6:4 B5:4 C6:2 B5:2 A5:2 G5:2 F#5:4 D#5:4 E5:2 F#5:2 G5:2 A5:2 B5:4 G5:4 F#5:8 B4:8 E5:2 G5:2 B5:2 E6:2 F#6:4 E6:4 D6:2 C6:2 B5:2 A5:2 B5:4 G5:4 A5:2 B5:2 C6:2 D6:2 E6:4 D#6:4 E6:12 r:4 G6:4 F#6:2 E6:2 D#6:4 B5:4 C6:4 B5:2 A5:2 G5:4 E5:4 F#5:2 G5:2 A5:2 B5:2 C6:2 B5:2 A5:2 G5:2 F#5:8 D#5:8 E5:2 E5:2 G5:2 G5:2 B5:2 B5:2 E6:2 E6:2 D6:4 C6:4 B5:4 A5:4 G5:2 A5:2 B5:2 C6:2 D#6:4 F#6:4 E6:8 B5:4 r:4' },
{ w: 'saw', v: 0.03, n: 'G4:16 E4:16 B4:16 D#5:16 G4:16 D5:16 C5:16 B4:16 B4:16 E5:16 C5:16 B4:16 G4:16 F#4:16 D#5:16 E5:16' },

{ w: 'triangle', v: 0.25, n: ['E', 'C', 'E', 'B', 'E', 'D', 'A', 'B', 'E', 'C', 'D', 'B', 'E', 'A', 'B', 'E'].map((r) => { const [a, b] = { E: ['E2', 'E3'], C: ['C2', 'C3'], B: ['B1', 'B2'], D: ['D2', 'D3'], A: ['A1', 'A2'] }[r]; return `${a}:2 ${a}:2 ${b}:2 ${a}:2 ${a}:2 ${b}:2 ${a}:2 ${b}:2 `; }).join('') },
{ drums: true, v: 0.6, n: 'k:2 s:2 h:2 k:2 k:2 s:2 h:1 h:1 s:2 '.repeat(15) + 'k:2 s:1 s:1 s:2 k:1 k:1 s:2 s:2 s:2 s:2' },
],
},

ending4: {
bpm: 96,
ch: [
{ w: 'pulse', v: 0.1, n: 'E5:4 G5:4 C6:6 B5:2 A5:4 G5:4 E5:8 F5:4 A5:4 C6:4 D6:4 E6:12 r:4 D6:4 C6:2 B5:2 A5:4 G5:4 F5:4 E5:2 F5:2 G5:8 A5:4 F5:4 E5:4 D5:4 G5:12 r:4 E5:4 G5:4 C6:6 D6:2 E6:4 D6:4 C6:8 A5:4 C6:4 F6:6 E6:2 D6:12 r:4 C6:4 B5:2 A5:2 G5:4 E5:4 F5:4 A5:4 D6:8 E6:2 D6:2 C6:2 B5:2 A5:4 B5:4 C6:16' },
{ w: 'triangle', v: 0.2, n: 'CCFCFCDGCCFDCFGC'.split('').map((r) => ({ C: 'C2:8 C3:4 C2:4 ', F: 'F2:8 F3:4 F2:4 ', D: 'D2:8 D3:4 D2:4 ', G: 'G1:8 G2:4 G1:4 ' })[r]).join('') },
{ w: 'square', v: 0.026, n: 'CCFCFCDGCCFDCFGC'.split('').map((r) => ({ C: 'E4:8 G4:8 ', F: 'F4:8 A4:8 ', D: 'F4:8 A4:8 ', G: 'D4:8 B4:8 ' })[r]).join('') },
{ drums: true, v: 0.2, n: 'k:4 h:4 s:4 h:2 h:2 '.repeat(15) + 'k:4 s:4 s:2 s:2 k:4' },
],
},

star_tower: {
bpm: 92,
ch: [
{ w: 'pulse', v: 0.09, n: 'A4:4 D5:4 E5:4 F5:4 G5:6 F5:2 D5:8 E5:4 G5:4 C6:6 B5:2 A5:12 r:4 D6:4 C6:2 A5:2 F5:4 A5:4 G5:6 Bb5:2 D6:8 C#6:4 B5:2 A5:2 E5:4 G5:4 F5:12 r:4 A5:4 C6:4 F6:6 E6:2 D6:4 C6:4 G5:8 F5:4 D5:2 F5:2 Bb5:4 D6:4 C6:6 Bb5:2 G5:8 A5:4 F5:2 D5:2 E5:4 F5:4 G5:4 F5:2 E5:2 D5:4 Bb5:4 A5:4 G5:2 F5:2 E5:4 C#5:4 D5:16' },

{ w: 'square', v: 0.02, n: 'DBCADGXDFCBGDBXZ'.split('').map((r) => { const [a, b, c, d] = { D: ['D4', 'F4', 'A4', 'D5'], B: ['Bb3', 'D4', 'F4', 'Bb4'], C: ['C4', 'E4', 'G4', 'C5'], A: ['A3', 'C4', 'E4', 'A4'], G: ['G3', 'Bb3', 'D4', 'G4'], X: ['A3', 'C#4', 'E4', 'A4'], F: ['F3', 'A3', 'C4', 'F4'], Z: ['D4', 'F#4', 'A4', 'D5'] }[r]; return `${a}:2 ${b}:2 ${c}:2 ${d}:2 ${c}:2 ${b}:2 ${a}:2 r:2 `; }).join('') },
{ w: 'triangle', v: 0.2, n: 'DBCADGXDFCBGDBXZ'.split('').map((r) => { const [a, b] = { D: ['D2', 'D3'], B: ['Bb1', 'Bb2'], C: ['C2', 'C3'], A: ['A1', 'A2'], G: ['G1', 'G2'], X: ['A1', 'A2'], F: ['F1', 'F2'], Z: ['D2', 'D3'] }[r]; return `${a}:8 ${b}:4 ${a}:4 `; }).join('') },
{ drums: true, v: 0.16, n: 'k:4 h:4 s:4 h:4 '.repeat(15) + 'k:4 h:2 h:2 s:4 s:4' },
],
},

argos: {
bpm: 168,
ch: [
{ w: 'pulse', v: 0.1, n: 'E5:2 G5:2 B5:2 E6:2 D#6:2 B5:2 G5:2 F#5:2 G5:2 A5:2 B5:4 C6:2 B5:2 A5:4 F#5:2 A5:2 C6:2 F#6:2 E6:2 C6:2 A5:2 G5:2 F#5:4 D#5:4 B4:8 E5:2 E5:2 B5:2 B5:2 C6:2 B5:2 A5:2 G5:2 A5:2 B5:2 C6:4 D6:2 C6:2 B5:4 C6:2 B5:2 A5:2 G5:2 F#5:2 G5:2 A5:2 B5:2 E5:8 r:4 B4:4 G5:4 F#5:2 E5:2 F5:4 E5:2 D#5:2 E5:2 G5:2 Bb5:2 D6:2 C#6:4 Bb5:4 A5:2 C6:2 E6:2 A6:2 G6:2 E6:2 C6:2 A5:2 B5:4 A5:2 G5:2 F#5:8 G5:2 B5:2 D6:2 G6:2 F#6:2 D6:2 B5:2 G5:2 A5:2 C6:2 E6:2 A6:2 G6:4 F#6:4 E6:2 D#6:2 C6:2 B5:2 A5:2 G5:2 F#5:2 D#5:2 E5:12 r:4' },
{ w: 'saw', v: 0.03, n: 'ECDBEACEEXADGABE'.split('').map((r) => `${{ E: 'B4', C: 'G4', D: 'A4', B: 'D#5', A: 'C5', G: 'D5', X: 'Bb4' }[r]}:16 `).join('') },

{ w: 'triangle', v: 0.25, n: 'ECDBEACEEXADGABE'.split('').map((r) => { const [a, b] = { E: ['E2', 'E3'], C: ['C2', 'C3'], D: ['D2', 'D3'], B: ['B1', 'B2'], A: ['A1', 'A2'], G: ['G1', 'G2'], X: ['Bb1', 'Bb2'] }[r]; return `${a}:2 ${b}:2 ${a}:2 ${a}:2 ${b}:2 ${a}:2 ${b}:2 ${a}:2 `; }).join('') },
{ drums: true, v: 0.6, n: 'k:2 s:2 h:2 k:2 k:2 s:2 h:2 s:2 '.repeat(15) + 'k:2 s:1 s:1 s:2 k:1 k:1 s:2 s:2 s:2 s:2' },
],
},

secret: {
bpm: 100,
ch: [
{ w: 'pulse', v: 0.08, n: 'E5:4 F5:2 E5:2 D5:4 C5:4 B4:6 C5:2 D5:8 E5:4 G5:2 F5:2 E5:4 D5:4 C5:6 B4:2 A4:8 A5:4 G5:2 F5:2 E5:4 F5:4 G5:6 F5:2 E5:8 F5:4 E5:2 D5:2 C5:4 B4:4 C5:4 B4:4 A4:8' },
{ w: 'triangle', v: 0.22, n: 'AFCEFCDE'.split('').map((r) => ({ A: 'A2:6 A2:2 E3:4 A2:4 ', F: 'F2:6 F2:2 C3:4 F2:4 ', C: 'C3:6 C3:2 G3:4 C3:4 ', E: 'E2:6 E2:2 B2:4 E2:4 ', D: 'D2:6 D2:2 A2:4 D2:4 ' })[r]).join('') },
{ w: 'square', v: 0.025, n: 'C5:16 A4:16 G4:16 G#4:16 A4:16 G4:16 F4:16 G#4:16' },
{ drums: true, v: 0.3, n: 'k:4 h:4 s:4 h:4 '.repeat(8) },
],
},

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


victory: {
bpm: 144, once: true,
ch: [
{ w: 'pulse', v: 0.12, n: 'E5:2 G5:2 C6:4 B5:1 C6:1 D6:2 E6:4 D6:2 C6:2 G5:2 C6:10' },
{ w: 'square', v: 0.05, n: 'C5:4 E5:4 D5:4 C5:4 B4:4 E5:2 D5:2 E5:8' },
{ w: 'triangle', v: 0.22, n: 'C3:4 G2:4 C3:4 E3:4 G2:4 G2:4 C3:8' },
{ drums: true, v: 0.4, n: 'k:4 h:4 s:4 h:4 k:4 s:2 s:2 k:8' },
],
},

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




export function overlayTracks(base, over) {
for (const [id, t] of Object.entries(over)) {
const old = base[t.legacyOf || id];
const legacy = t.legacy || (old ? { bpm: old.legacy?.bpm || old.bpm, ch: old.legacy?.ch || old.ch } : undefined);
const { legacyOf, ...rest } = t;
base[id] = { ...rest, legacy, ch: t.ch || legacy?.ch };
}
return base;
}



export class GameAudio {
constructor() {
this.ctx = null;
this.music = null;
this.musicVol = 0.6;
this.sfxVol = 0.8;
this.track = null;
this.resumeTrack = null;

this.engineMode = 'new';
this.quality = 'fine';
this.autoLight = false;
this.engine = null;

this.adaptive = new AdaptiveState();
this.ambience = null;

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
if (this.ambience && this.ambOn) this.engine.playAmbience(this.ambience);
setInterval(() => this.schedule(), 30);
if (this.pending) this.play(this.pending);
}
if (this.ctx.state === 'suspended') this.ctx.resume();
this.applySession();
}


resumeIfNeeded() {
if (!this.ctx || this.ctx.state === 'running') return;
try { this.ctx.resume().catch(() => {}); } catch { /* */ }
}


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


setEngineMode(mode) {
this.engineMode = mode === 'old' ? 'old' : 'new';
this.savePref({ engine: this.engineMode });
if (!this.engine) return;
this.engine.mode = this.engineMode;
if (this.engineMode === 'old') this.engine.stopAmbience(0.3);
else if (this.ambience && this.ambOn) this.engine.playAmbience(this.ambience);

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



setIntensity(x) { this.adaptive.setIntensity(x); }

setPinch(on) { this.adaptive.setPinch(on); }

setPhase(n) { this.adaptive.setPhase(n); }

setTimeOfDay(tod) { this.adaptive.setTimeOfDay(tod); }

playAmbience(id) {
this.ambience = id || null;
if (!this.engine) return;
if (!id || !this.ambOn) this.engine.stopAmbience();
else if (this.engineMode === 'new') this.engine.playAmbience(id);
}

stopAmbience() { this.playAmbience(null); }


setAmbienceOn(on) {
this.ambOn = !!on;
this.savePref({ amb: this.ambOn });
this.playAmbience(this.ambience);
}


blip(seed) {
if (!this.ctx) return;
if (this.engineMode === 'old') return this.sfx('talk');
const f = blipFreq(seed);
this.tone(f, 0.035, { type: 'triangle', vol: 0.035, attack: 0.003 });
}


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


tone(f, dur, { type = 'square', vol = 0.2, delay = 0, slide = null, attack = 0.005 } = {}) {
if (!this.ctx) return;
const t = this.ctx.currentTime + delay;
const o = this.ctx.createOscillator();
if (type === 'pulse') o.setPeriodicWave(this.pulseWave);
else o.type = type === 'saw' ? 'sawtooth' : type;
o.frequency.setValueAtTime(f, t);
if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
const g = this.ctx.createGain();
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
case 'rumble': this.noise(1.2, { vol: 0.5, from: 300, to: 40 }); break;
case 'dig': [0, 0.32, 0.64].forEach((d) => { this.noise(0.14, { vol: 0.35, delay: d, from: 1400, to: 180 }); T(140, 0.1, { vol: 0.12, delay: d, slide: 70, type: 'triangle' }); }); break;
case 'thunder': this.noise(0.1, { vol: 0.6, type: 'highpass', from: 2000, to: 2000 }); this.noise(1.4, { vol: 0.5, delay: 0.08, from: 800, to: 30 }); break;
case 'hammer': [0, 0.28, 0.56].forEach((d) => { T(1400, 0.08, { vol: 0.12, delay: d }); this.noise(0.06, { vol: 0.2, delay: d, from: 4000, to: 2000 }); }); break;
case 'flee': this.noise(0.3, { vol: 0.2, type: 'bandpass', from: 2000, to: 400, q: 2 }); break;
case 'bond': [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => T(f, 0.5, { vol: 0.07, delay: i * 0.06, type: 'triangle' })); break;
case 'poison': [300, 360, 280].forEach((f, i) => T(f, 0.08, { vol: 0.08, delay: i * 0.08, type: 'sine' })); break;
case 'encounter': this.noise(0.4, { vol: 0.35, type: 'bandpass', from: 300, to: 3000, q: 2 }); [330, 440, 554, 659].forEach((f, i) => T(f, 0.06, { vol: 0.08, delay: i * 0.04 })); break;
case 'warn': T(880, 0.12, { vol: 0.1 }); T(880, 0.12, { vol: 0.1, delay: 0.18 }); break;

case 'hirameki': T(1319, 0.06, { vol: 0.12, type: 'pulse' }); T(1976, 0.3, { vol: 0.12, delay: 0.07, type: 'pulse' }); [2637, 3136, 3951].forEach((f, i) => T(f, 0.18, { vol: 0.05, delay: 0.2 + i * 0.06, type: 'sine' })); break;

case 'dual': this.noise(0.5, { vol: 0.3, type: 'bandpass', from: 300, to: 3000, q: 2 }); [392, 523, 659, 784, 1047].forEach((f, i) => T(f, 0.35, { vol: 0.08, delay: 0.1 + i * 0.05, type: 'triangle' })); break;

case 'smash': this.noise(0.3, { vol: 0.55, from: 1200, to: 60 }); T(70, 0.3, { vol: 0.3, slide: 35, type: 'triangle' }); break;

case 'bat': T(2093, 0.05, { vol: 0.14, type: 'square' }); T(3136, 0.25, { vol: 0.09, delay: 0.03, type: 'triangle' }); this.noise(0.08, { vol: 0.2, from: 6000, to: 2000 }); break;

case 'train': [0, 0.18, 0.36, 0.54].forEach((d) => this.noise(0.1, { vol: 0.3, delay: d, from: 900, to: 200 })); T(660, 0.4, { vol: 0.06, delay: 0.1, type: 'square' }); break;
case 'stamp': T(1047, 0.06, { vol: 0.07, type: 'triangle' }); T(1319, 0.08, { vol: 0.07, delay: 0.06, type: 'triangle' }); break;

case 'coin': T(1568, 0.05, { vol: 0.07 }); T(2093, 0.14, { vol: 0.06, delay: 0.05 }); break;
case 'reel': this.noise(0.06, { vol: 0.25, from: 2500, to: 400 }); T(196, 0.06, { vol: 0.1, type: 'triangle' }); break;
case 'win': [784, 988, 1175, 1568].forEach((f, i) => T(f, 0.1, { vol: 0.08, delay: i * 0.07, type: 'pulse' })); break;
case 'card': this.noise(0.05, { vol: 0.18, type: 'highpass', from: 3000, to: 6000 }); break;
case 'reach': [988, 1175, 988, 1175].forEach((f, i) => T(f, 0.07, { vol: 0.06, delay: i * 0.09, type: 'square' })); break;

case 'steps': [0, 0.38, 0.76].forEach((d) => { this.noise(0.05, { vol: 0.22, delay: d, from: 900, to: 300 }); T(120, 0.05, { vol: 0.1, delay: d, type: 'triangle' }); }); break;
case 'whip': this.noise(0.05, { vol: 0.45, type: 'highpass', from: 4000, to: 6000 }); this.noise(0.12, { vol: 0.25, delay: 0.03, from: 3000, to: 600 }); T(1800, 0.06, { vol: 0.06, slide: 600, delay: 0.02 }); break;

case 'click': T(1400, 0.03, { vol: 0.1, type: 'square' }); this.noise(0.04, { vol: 0.2, from: 3000, to: 1200 }); T(180, 0.06, { vol: 0.1, delay: 0.03, type: 'triangle' }); break;
case 'fall': T(900, 0.7, { vol: 0.1, slide: 120, type: 'triangle' }); this.noise(0.6, { vol: 0.2, type: 'bandpass', from: 1800, to: 300, q: 2 }); break;
default:

if (SFX_R26[id]) SFX_R26[id](this, T);

else if (SFX_R27[id]) SFX_R27[id](this, T);

else if (SFX_R29[id]) SFX_R29[id](this, T);

else if (SFX_R33[id]) SFX_R33[id](this, T);

else if (SFX_PK[id]) SFX_PK[id](this, T);

else if (SFX_DQ[id]) SFX_DQ[id](this, T);

else if (SFX_AX[id]) SFX_AX[id](this, T);
}
}
}


Object.assign(TRACKS, KUMOI_TRACKS);

Object.assign(TRACKS, HOSHIYOMI_TRACKS);

Object.assign(TRACKS, EARTH_TRACKS);

Object.assign(TRACKS, CASTLE_TRACKS);

Object.assign(TRACKS, TOP_TRACKS);

Object.assign(TRACKS, CH6_TRACKS);

Object.assign(TRACKS, C8B_TRACKS);

Object.assign(TRACKS, C8C_TRACKS);

overlayTracks(TRACKS, { ...R77A_TRACKS, ...R77B_TRACKS });

overlayTracks(TRACKS, C8R_TRACKS);

overlayTracks(TRACKS, C9A_TRACKS);

overlayTracks(TRACKS, C9B_TRACKS);

overlayTracks(TRACKS, C9C_TRACKS);

overlayTracks(TRACKS, C9D_TRACKS);

overlayTracks(TRACKS, C10A_TRACKS);

overlayTracks(TRACKS, C10B_TRACKS);

overlayTracks(TRACKS, C10C_TRACKS);

overlayTracks(TRACKS, C10D_TRACKS);

overlayTracks(TRACKS, C11A_TRACKS);

overlayTracks(TRACKS, C11B_TRACKS);

overlayTracks(TRACKS, C11C_TRACKS);

overlayTracks(TRACKS, C11D_TRACKS);

overlayTracks(TRACKS, C12A_TRACKS);

overlayTracks(TRACKS, C12B_TRACKS);

overlayTracks(TRACKS, C12C_TRACKS);

overlayTracks(TRACKS, C12D_TRACKS);

overlayTracks(TRACKS, C13A_TRACKS);

overlayTracks(TRACKS, C13B_TRACKS);

overlayTracks(TRACKS, C13C_TRACKS);

overlayTracks(TRACKS, C13D_TRACKS);
export const TRACK_IDS = Object.keys(TRACKS);
export const _TRACKS = TRACKS;
export const _parse = parse;
