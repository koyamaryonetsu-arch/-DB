





















import { C9A_TOOLS } from './audio-c9a.js?v=9507974a6014';
import { C9C_TOOLS } from './audio-c9c.js?v=9507974a6014';
import { C9D_SONG } from './audio-c9d.js?v=9507974a6014';

const { FLAT, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView } = C9A_TOOLS;
const { shift } = C9C_TOOLS;
const F = { sp: FLAT };

const B12 = { bar: 12 };
const F12 = { sp: FLAT, bar: 12 };


const dry = (str) => str.trim().split(/\s+/).map((t) => {
const m = /^([^:]+):(\d+)([!?.~]*)$/.exec(t);
if (!m || m[1] === 'r' || Number(m[2]) < 2) return t;
return `${m[1]}:1${m[3].replace(/[~.]/g, '')} r:${Number(m[2]) - 1}`;
}).join(' ');




const BLUE = {
intro: ['Am', 'E'],
A: ['Am', 'Am', 'Dm', 'Am', 'Am', 'Em', 'F', 'G'],
B: ['F', 'Dm', 'C', 'Am', 'Dm', 'G', 'E', 'Am'],
C: ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C', 'E'],
};
const BLUE_A = [
'E5:3! A5:3 G5:2 E5:1 D5:3', 'C5:5! D5:1 E5:6', 'F5:3! E5:2 D5:1 C5:3 B4:3', 'A4:9! r:3',
'E5:3! A5:3 B5:2 C6:1 B5:3', 'A5:5! G5:1 E5:6', 'F5:3! G5:2 A5:1 G5:3 E5:3', 'D5:9! r:3',
];
const BLUE_B = [
'C6:3! A5:2 G5:1 F5:3 A5:3', 'F5:5! E5:1 D5:6', 'E5:3! C5:2 D5:1 E5:3 G5:3', 'A5:9! r:3',
'G5:3! F5:2 E5:1 D5:3 C5:3', 'B4:5! C5:1 D5:6', 'E5:2! D5:2 C5:2 B4:3 G#4:3', 'A4:9! r:3',
];
const BLUE_C = [
'A5:3! C6:3 A5:3 F5:3', 'B5:3! D6:3 B5:3 G5:3', 'G5:3! B5:3 E6:6', 'C6:6! B5:3 A5:3',
'F5:3! A5:3 D6:3 C6:3', 'B5:6! G5:3 D5:3', 'E5:3! G5:3 C6:3 B5:3', 'B5:6! G#5:3 E5:3',
];

const DRIP = '0:2 1:2 2:2 3:2 2:2 1:2';
const DRIP2 = '0:2 2:2 1:2 3:2 2:2 1:2';
const DRY_BASS = '1:2! r:4 5:2 r:4';
const DRY_DR = 'R:1! r:5 R:1? r:2 R:1? r:2';

export const WATER_TRANSPOSE = [-2, 0, 1];

const c10bBlue = {
bpm: 84, bar: 12, reverb: 0.42, night: {},
parts: [
{ i: 'flute', v: 0.1, role: 'lead' },
{ i: 'bass', v: 0.16, role: 'bass' },

{ i: 'marimba', v: 0.22, role: 'harmony', minIntensity: 0, pan: -0.1 },

{ i: 'pluck', v: 0.045, role: 'harmony', minIntensity: 0, pan: 0.25 },
{ i: 'pad', v: 0.04, role: 'harmony', minIntensity: 0, pan: -0.05 },
{ drums: true, v: 0.26, minIntensity: 0 },
],
sections: {

intro: [
rest(2, 12),
bassLine(BLUE.intro, '1:12', { lo: 40, ...B12 }),
rest(2, 12),
arp(BLUE.intro, DRIP, { center: 64, ...B12 }),
pad(BLUE.intro, { center: 60, mods: '?', ...B12 }),
drums(2, 'r:12', { last: 'r:6 tl:3? tl:3' }),
],
A: [
bars(BLUE_A),
bassLine(BLUE.A, '1:6! 5:6', { lo: 40, ...B12 }),
rest(8, 12),
arp(BLUE.A, DRIP, { center: 64, ...B12 }),
pad(BLUE.A, { center: 60, mods: '?', ...B12 }),
drums(8, 'k:6! h:3? h:3?', { last: 'k:6! R:3? R:3' }),
],
B: [
bars(BLUE_B),
bassLine(BLUE.B, '1:6! 8:3 5:3', { lo: 40, ...B12 }),
rest(8, 12),
arp(BLUE.B, DRIP2, { center: 64, ...B12 }),
pad(BLUE.B, { center: 60, mods: '?', ...B12 }),
drums(8, 'k:6! h:3? R:3?', { last: 'k:3! R:3 tl:3? tl:3' }),
],

C: [
bars(BLUE_C),
bassLine(BLUE.C, '1:9! 5:3', { lo: 40, ...B12 }),
rest(8, 12),
arp(BLUE.C, '0:3 1:3 2:3 3:3', { center: 66, ...B12 }),
pad(BLUE.C, { center: 62, ...B12 }),
drums(8, 'k:6! R:3? h:3?', { last: 'k:3! R:3 R:2 R:2 tl:2' }),
],

A2: [
bars(BLUE_A),
bassLine(BLUE.A, '1:6! 5:3 8:3', { lo: 40, ...B12 }),
guide(BLUE.A, 'x:3? r:3 x:3? x:3?', { center: 69, ...B12 }),
arp(BLUE.A, DRIP, { center: 64, ...B12 }),
pad(BLUE.A, { center: 60, mods: '?', ...B12 }),
drums(8, 'k:6! h:3? h:3?', { last: 'k:6! R:3? R:3' }),
],

dI: [
rest(2, 12),
bassLine(BLUE.intro, '1:1! r:11', { lo: 40, ...B12 }),
arp(BLUE.intro, '0:1! r:2 2:1 r:2 1:1 r:5', { center: 72, ...B12 }),
rest(2, 12),
rest(2, 12),
drums(2, 'R:1! r:2 R:1? r:2 R:1? r:5'),
],
dA: [rest(8, 12), bassLine(BLUE.A, DRY_BASS, { lo: 40, ...B12 }), bars(BLUE_A.map(dry)), rest(8, 12), rest(8, 12), drums(8, DRY_DR)],
dB: [rest(8, 12), bassLine(BLUE.B, DRY_BASS, { lo: 40, ...B12 }), bars(BLUE_B.map(dry)), rest(8, 12), rest(8, 12), drums(8, DRY_DR, { last: 'R:1! r:2 R:1 r:2 R:1 R:1 R:1 r:3' })],
dC: [rest(8, 12), bassLine(BLUE.C, '1:1! r:2 1:1? r:2 5:1 r:5', { lo: 40, ...B12 }), bars(BLUE_C.map(dry)), rest(8, 12), rest(8, 12), drums(8, 'R:1! r:5 R:1? r:5')],

wI: [
rest(2, 12),
bassLine(BLUE.intro, '1:12', { lo: 33, ...B12 }),
rest(2, 12),
bars(['A4:1? C5:1? E5:1? A5:1? C6:1? E6:1? r:6', 'r:12']),
pad(BLUE.intro, { center: 62, ...B12 }),
drums(2, 'tl:3? r:9', { last: 'r:12' }),
],
wA: [guide(BLUE.A, 'x:12', { center: 76, ...B12 }), bassLine(BLUE.A, '1:12', { lo: 33, ...B12 }), rest(8, 12), bars(BLUE_A), pad(BLUE.A, { center: 60, ...B12 }), drums(8, 'r:12', { first: 'tl:3? r:9' })],
wB: [guide(BLUE.B, 'x:12', { center: 76, ...B12 }), bassLine(BLUE.B, '1:12', { lo: 33, ...B12 }), rest(8, 12), bars(BLUE_B), pad(BLUE.B, { center: 60, ...B12 }), drums(8, 'r:12', { first: 'tl:3? r:9' })],
wC: [guide(BLUE.C, 'x:12', { center: 78, ...B12 }), bassLine(BLUE.C, '1:12', { lo: 33, ...B12 }), rest(8, 12), bars(BLUE_C), pad(BLUE.C, { center: 62, ...B12 }), drums(8, 'r:12', { first: 'tl:3? r:9' })],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,

phases: [
{ transpose: WATER_TRANSPOSE[0], tempo: 1.04, form: ['dI', 'dA', 'dB', 'dC'], loopFrom: 1 },
{ transpose: WATER_TRANSPOSE[1], tempo: 1 },
{ transpose: WATER_TRANSPOSE[2], tempo: 0.94, form: ['wI', 'wA', 'wB', 'wC'], loopFrom: 1 },
],
};





const GK = {
intro: ['Dm', 'A7'],
A: ['Dm', 'Dm', 'A7', 'Dm', 'Gm', 'Dm', 'A7', 'Dm'],
B: ['F', 'C7', 'F', 'Bb', 'Gm', 'C7', 'F', 'A7'],
C: ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Dm', 'Gm', 'A7'],
};
const GK_A = [
'A5:6! G#5:1 A5:1 F5:4 D5:4', 'E5:2! F5:2 G5:2 A5:2 D6:4! r:4',
'C#6:6! B5:1 C#6:1 E6:4 A5:4', 'D6:4! A5:2 F5:2 D5:4! r:4',
'Bb5:6! A5:1 Bb5:1 G5:4 D5:4', 'F5:2! G5:2 A5:2 Bb5:2 A5:4! r:2 F5:2',
'E5:2! F5:2 G5:2 Bb5:2 C#6:4! E6:2 C#6:2', 'D6:2! r:2 A5:2 r:2 D5:4! r:4',
];
const GK_B = [
'C6:6! Bb5:1 A5:1 G5:4 F5:4', 'E5:2! F5:2 G5:2 Bb5:2 C6:4! Bb5:2 G5:2',
'A5:6! G5:1 A5:1 C6:4 F6:4', 'D6:4! C6:2 Bb5:2 F5:4! r:4',
'G5:2! A5:2 Bb5:2 D6:2 G6:4! F6:2 D6:2', 'E6:4! D6:2 C6:2 Bb5:2 G5:2 E5:4',
'F5:3! A5:3 C6:2 F6:4! r:4', 'E6:2! C#6:2 A5:2 G5:2 E5:4! C#5:4',
];
const GK_C = [
'D5:2! r:6 F5:2 r:2 A5:4', 'D6:2! r:2 C#6:1 D6:1 r:10',
'D5:2! r:6 F5:2 r:2 Bb5:4', 'C#6:4! r:4 E5:4! r:4',
'F5:2! r:6 A5:2 r:2 D6:4', 'F6:2! r:2 E6:1 F6:1 r:2 D6:8!',
'Bb5:2! A5:2 G5:2 D5:2 G5:4! r:4', 'A5:2! r:2 G5:2 r:2 E5:2! r:2 C#5:2 r:2',
];
const HABANERA = '1:3! 1:1 5:2 r:2 1:4! 5:4';
const MARCATO = '1:2.! r:2 1:2. r:2 1:2.! r:2 5:2. r:2';
const T332 = 'x:3.! x:3. x:2.! r:8';
const TANGO_K = 'k:4! R:4? k:4! R:2 R:2?';
const SAND = 'sh:2! sh:1? sh:1? sh:2 sh:1? sh:1? sh:2! sh:1? sh:1? sh:2 sh:1? sh:1?';

const c10bGecko = {
bpm: 120, bar: 16, reverb: 0.2, fill: 0, night: {},
parts: [
{ i: 'organ', v: 0.1, role: 'lead' },
{ i: 'bass', v: 0.18, role: 'bass' },
{ i: 'pluck', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.2 },
{ i: 'brass', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0.2 },
{ i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.34, minIntensity: 0 },

{ drums: true, v: 0.3, minIntensity: 0 },
],
sections: {

intro: [
rest(2),
bassLine(GK.intro, ['r:16', '1:3! r:1 1:2 r:2 1:4! r:4'], { lo: 38, ...F }),
comp(GK.intro, ['r:16', T332], { center: 62, ...F }),
comp(GK.intro, ['r:16', 'x:2.! r:2 x:2. r:2 x:4! r:4'], { center: 64, ...F }),
rest(2),
drums(2, 'r:16', { last: 'k:4! r:4 k:4! r:4' }),
drums(2, SAND),
],
A: [
bars(GK_A),
bassLine(GK.A, HABANERA, { lo: 38, ...F }),
comp(GK.A, T332, { center: 62, ...F }),
comp(GK.A, ['r:12 x:2.! r:2', 'r:16'], { center: 64, ...F }),
rest(8),
drums(8, TANGO_K, { last: 'k:4! R:4 k:2 k:2 R:2 R:2' }),
drums(8, SAND),
],

B: [
bars(GK_B),
bassLine(GK.B, MARCATO, { lo: 38, ...F }),
comp(GK.B, 'x:2.! r:2 x:2. r:2 x:2.! r:2 x:2. r:2', { center: 62, ...F }),
comp(GK.B, ['r:16', 'r:12 x:2.! r:2'], { center: 64, ...F }),
guide(GK.B, 'x:8 x:8', { center: 67, ...F }),
drums(8, 'k:4! R:4 k:4! R:4', { last: 'k:4! R:4 k:2 R:2 k:2 k:2' }),
drums(8, SAND),
],

C: [
bars(GK_C),
bassLine(GK.C, '1:3! r:5 1:4! r:4', { lo: 38, ...F }),
rest(8),
rest(8),
pad(GK.C, { center: 60, mods: '?', ...F }),
drums(8, 'r:16', { last: 'r:8 R:2 R:2 R:2 R:2' }),
drums(8, 'sh:4! sh:2? sh:2? sh:4 sh:2? sh:2?'),
],

A2: [
bars(GK_A),
bassLine(GK.A, HABANERA, { lo: 38, ...F }),
comp(GK.A, T332, { center: 62, ...F }),
comp(GK.A, 'r:4 x:2.! r:2 r:4 x:2. r:2', { center: 64, ...F }),
guide(GK.A, 'x:8 x:8', { center: 69, ...F }),
drums(8, TANGO_K, { first: 'c:4! R:4? k:4! R:2 R:2?', last: 'k:2! k:2 R:2 R:2 k:2 R:2 k:4!' }),
drums(8, SAND),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,

pinch: { n: 'D6:2 Eb6:2 D6:2 A5:2 D6:2 Eb6:2 D6:2 F6:2', i: 'chip_arp', v: 0.03 },
};




const NIGHT = {
I: ['Em'],
S: ['Em', 'Am', 'G', 'C', 'B'],
E: ['Em'],
};
const NIGHT_S = ['E5:4! G5:4 B5:4 E6:4', 'D6:6! C6:2 B5:4 A5:4', 'G5:4! B5:4 D6:8', 'E6:6! D6:2 C6:8', 'D#6:8! F#6:4 B5:4'];

const c10bNight = {
bpm: 64, bar: 16, once: true, reverb: 0.5, night: {},
parts: [
{ i: 'bell', v: 0.09, role: 'lead' },
{ i: 'sub_bass', v: 0.13, role: 'bass' },
{ i: 'musicbox', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.3 },
{ i: 'pad', v: 0.04, role: 'harmony', minIntensity: 0, pan: -0.25 },
{ i: 'strings', v: 0.022, role: 'harmony', minIntensity: 0, pan: -0.05 },
],
sections: {
I: [
'r:16',
bassLine(NIGHT.I, '1:16', { lo: 36 }),
'B6:4? r:4 E7:4? r:4',
pad(NIGHT.I, { center: 60, mods: '?' }),
'r:16',
],
S: [
bars(NIGHT_S),
bassLine(NIGHT.S, '1:16', { lo: 36 }),
arp(NIGHT.S, 'r:4 0:2? 2:2? r:4 1:2? 3:2?', { center: 86 }),
pad(NIGHT.S, { center: 60 }),
guide(NIGHT.S, 'x:16?', { center: 72 }),
],
E: [
'E6:16!',
bassLine(NIGHT.E, '1:16', { lo: 36 }),
'r:4 G6:4? B6:4? E7:4?',
pad(NIGHT.E, { center: 62 }),
'B5:16?',
],
},
form: ['I', 'S', 'E'],
};








const WH = {
intro: ['Em', 'B7'],
A: ['Em', 'Em', 'Am', 'B7', 'Em', 'C', 'Am B7', 'Em'],
B: ['C', 'C', 'Am', 'B', 'C', 'C', 'Am', 'B7'],
xI: ['B7'],
};
const WH_A = [
'E5:1! r:1 G5:1 r:1 B5:1 r:3 B5:1! r:1 A#5:1 B5:1 G5:1 r:3',
'E6:1! r:3 D#6:1 E6:1 r:2 B5:1! r:7',
'A5:1! r:1 C6:1 r:1 E6:1 r:3 E6:1! D#6:1 E6:1 r:1 C6:1 r:3',
'B5:1! r:1 A5:1 r:1 F#5:1 r:1 D#5:1 r:1 B4:2! r:6',
'G5:1! r:1 B5:1 r:1 E6:1 r:3 E6:1! r:1 D#6:1 E6:1 B5:1 r:3',
'E6:1! r:1 C6:1 r:1 G5:1 r:3 C6:1! r:1 B5:1 C6:1 G5:1 r:3',
'A5:1! r:1 C6:1 r:1 E6:1 r:3 D#6:1! r:1 F#6:1 r:1 B5:1 r:3',
'E6:1! r:3 B5:1 r:3 E5:2! r:6',
];
const WH_B = [
'G5:1! r:3 G#5:1 r:3 A5:1! r:7',
'A#5:1! r:3 B5:1 r:3 C6:2! r:6',
'E6:1! r:1 C6:1 r:1 A5:1 r:3 E5:1! r:7',
'D#6:1! r:1 B5:1 r:1 F#5:1 r:3 D#5:2! r:6',
'E5:1! r:3 E5:1 r:3 G5:1! r:7',
'G5:1! r:1 C6:1 r:1 E6:1 r:3 G6:2! r:6',
'F#6:1! r:3 E6:1 r:3 C6:1! r:3 A5:1 r:3',
'B5:1! r:1 A5:1 r:1 F#5:1 r:1 D#5:1 r:1 B4:4! r:4',
];

const WH_X = [
'E5:2! G5:2 B5:2 G5:2 B5:2! E6:2 B5:2 G5:2',
'E6:2! D#6:2 E6:2 B5:2 G5:2! B5:2 E5:2 G5:2',
'A5:2! C6:2 E6:2 C6:2 A5:2! E6:2 D#6:2 E6:2',
'D#6:2! C6:2 B5:2 A5:2 F#5:2! D#5:2 B4:4',
'G5:2! B5:2 E6:2 B5:2 G6:2! F#6:2 E6:2 B5:2',
'E6:2! C6:2 G5:2 C6:2 E6:2! G6:2 E6:2 C6:2',
'C6:2! B5:2 A5:2 E5:2 D#6:2! C6:2 B5:2 A5:2',
'G5:2! F#5:2 F5:2 E5:2 E5:2! r:2 B4:2 E5:2',
];
const TIPTOE = 'h:1? r:3 R:1? r:3 h:1? r:3 R:1? r:3';
const ICE = 'r:12 2:2? r:2';

const CREEP = 'r:2 1:1? r:1 1:1 r:3 r:2 1:1? r:1 1:1 r:3';

export const ALERT_INTENSITY = [0.4, 0.7, 1];

const c10bWhite = {
bpm: 104, bar: 16, reverb: 0.3, fill: 0, night: {},
parts: [
{ i: 'pluck', v: 0.34, role: 'lead' },
{ i: 'bass', v: 0.3, role: 'bass' },
{ i: 'musicbox', v: 0.036, role: 'harmony', minIntensity: 0, pan: 0.3 },

{ i: 'sub_bass', v: 0.13, role: 'harmony', minIntensity: 0.7, pan: 0 },

{ i: 'brass', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.25 },
{ drums: true, v: 0.32, minIntensity: 0 },
],
sections: {
intro: [
rest(2),
bassLine(WH.intro, '1:1! r:7 5:1 r:7', { lo: 40 }),
arp(WH.intro, ICE, { center: 86 }),
bassLine(WH.intro, CREEP, { lo: 28 }),
rest(2),
drums(2, TIPTOE),
],
A: [
bars(WH_A),
bassLine(WH.A, '1:1! r:3 5:1 r:3 1:1! r:3 5:1 r:3', { lo: 40 }),
arp(WH.A, ICE, { center: 86 }),
bassLine(WH.A, CREEP, { lo: 28 }),
rest(8),
drums(8, TIPTOE),
],

B: [
bars(WH_B),
bassLine(WH.B, '1:1! r:7 1:1! r:3 5:1 r:3', { lo: 40 }),
arp(WH.B, 'r:12 0:1? 2:1? r:2', { center: 86 }),
bassLine(WH.B, CREEP, { lo: 28 }),
rest(8),
drums(8, 'R:1? r:7 R:1? r:3 h:1? r:3'),
],

A2: [
bars(WH_A),
bassLine(WH.A, '1:1! r:3 8:1 r:3 1:1! r:3 5:1 r:3', { lo: 40 }),
arp(WH.A, 'r:4 0:1? r:3 r:4 2:1? 1:1? r:2', { center: 86 }),
bassLine(WH.A, CREEP, { lo: 28 }),
rest(8),
drums(8, TIPTOE, { last: 'h:1? r:3 R:1? r:3 R:1 R:1 r:2 R:1? r:3' }),
],

xI: [
'B5:2! A#5:2 A5:2 G#5:2 G5:4! r:4',
bassLine(WH.xI, '1:4! r:4 1:2 1:2 5:2 r:2', { lo: 40 }),
'r:16',
'r:16',
comp(WH.xI, 'x:4! r:12', { center: 64 }),
'c:4! r:4 s:2 s:2 t:2 tl:2',
],
xA: [
bars(WH_X),
bassLine(WH.A, '1:2! r:2 5:2 r:2 1:2! r:2 5:2 r:2', { lo: 40 }),
arp(WH.A, ICE, { center: 86 }),
bassLine(WH.A, 'r:2 1:2 r:4 r:2 1:2 r:4', { lo: 28 }),
comp(WH.A, 'r:2 x:2! r:4 r:2 x:2 r:4', { center: 64 }),
drums(8, 'k:2! h:2 s:2! h:2 k:2 k:2 s:2! h:2', { last: 'k:2! s:1 s:1 s:2 s:1 s:1 t:2 th:2 tl:2 tl:2' }),
],
},
form: ['intro', 'A', 'B', 'A2'],
loopFrom: 1,

phases: [
{ transpose: 0, tempo: 1 },
{ transpose: 0, tempo: 1 },
{ transpose: 0, tempo: 1.15, form: ['xI', 'xA'], loopFrom: 1 },
],
};





const OW = {
intro: ['Gm', 'Gm', 'D7', 'D7'],
T: ['Gm', 'Cm', 'D7', 'Gm'],
K: ['Eb', 'Cm', 'D7', 'D7'],
U: ['Bb', 'Eb', 'F7', 'Bb'],
L: ['Gm', 'Eb', 'Cm', 'D7'],
C: ['Cm', 'Gm', 'Cm', 'D7', 'Eb', 'Bb', 'Cm', 'D7'],
};
const OW_T = ['D5:4! G5:2 A5:2 Bb5:4', 'Eb6:6! D6:2 C6:4', 'A5:4! F#5:2 D5:2 A5:2 C6:2', 'G5:8! r:4'];
const OW_K = ['G5:4! Bb5:4 Eb6:4', 'G6:4! Eb6:4 C6:4', 'F#6:6! D6:2 A5:4', 'D6:4! C6:2 A5:2 F#5:4'];
const OW_U = ['F5:4! Bb5:2 C6:2 D6:4', 'G6:6! F6:2 Eb6:4', 'C6:4! A5:2 F5:2 A5:2 Eb6:2', 'D6:8! r:4'];
const OW_L = ['D6:4! Bb5:4 G5:4', 'G5:4! Bb5:4 Eb6:4', 'Eb6:6! D6:2 C6:4', 'D6:12!'];
const OW_C = [
'G5:2! Ab5:2 G5:2 Eb5:2 C5:4', 'D6:2! Eb6:2 D6:2 Bb5:2 G5:4', 'G6:2! Ab6:2 G6:2 Eb6:2 C6:4', 'F#6:2! G6:2 A6:2 F#6:2 D6:4',
'G5:4! Bb5:2 Eb6:2 G6:4', 'F6:4! D6:2 Bb5:2 F5:4', 'Eb6:4! C6:2 G5:2 Eb5:4', 'D5:2! F#5:2 A5:2 C6:2 D6:4',
];

export const OWL_VOICES = ['flute', 'musicbox', 'pluck'];


const SPARK = 'r:8 0:1? 1:1? 2:1? 3:1?';
const WALTZ_STR = 'r:4 x:4 x:4';
function owlSection(themeProg, theme, tuttiProg, tutti, who, { bass = '1:4! r:8', str = WALTZ_STR, dr = 'k:4! h:4? h:4?', last } = {}) {
const prog = [...themeProg, ...themeProg, ...themeProg, ...tuttiProg];
const voice = (k) => {
const out = [];
who.forEach((w, r) => theme.forEach((b, i) => {
if (w === k) out.push(b);
else if (k === 1) out.push(arp([prog[r * 4 + i]], SPARK, { center: 86, ...F12 }));
else out.push('r:12');
}));
for (const b of tutti) out.push(k === 2 ? shift(b, -12) : b);
return out.join(' ');
};
return [
voice(0),
bassLine(prog, bass, { lo: 38, ...F12 }),
voice(1),
voice(2),
comp(prog, str, { center: 62, ...F12 }),
drums(16, dr, { last }),
];
}

function owlShuffle(line, who) {
return [0, 1, 2].map((k) => line.map((b, i) => (who[i % who.length] === k ? b : 'r:12')).join(' '));
}

const c10bOwl = {
bpm: 152, bar: 12, reverb: 0.3, fill: 0, night: {},
parts: [
{ i: 'flute', v: 0.1, role: 'lead' },
{ i: 'bass', v: 0.17, role: 'bass' },
{ i: 'musicbox', v: 0.05, role: 'harmony', minIntensity: 0, pan: 0.25 },
{ i: 'pluck', v: 0.06, role: 'harmony', minIntensity: 0, pan: -0.25 },
{ i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.3, minIntensity: 0 },
],
sections: {

intro: [
rest(4, 12),
bassLine(OW.intro, '1:4! r:8', { lo: 38, ...F12 }),
arp(OW.intro, ['0:1? 1:1? 2:1? 3:1? 4:1? 5:1? r:6', 'r:12', '0:1? 1:1? 2:1? 3:1? 4:1? 5:1? r:6', 'r:8 3:1? 2:1? 1:1? 0:1?'], { center: 84, ...F12 }),
rest(4, 12),
comp(OW.intro, WALTZ_STR, { center: 62, ...F12 }),
drums(4, 'k:4! r:8', { last: 'k:4! R:4 R:2 R:2?' }),
],
A: owlSection(OW.T, OW_T, OW.K, OW_K, [0, 1, 2], { last: 'k:4! R:4 R:2 R:2' }),
B: owlSection(OW.U, OW_U, OW.L, OW_L, [2, 0, 1], { bass: '1:4! r:4 5:4', dr: 'k:4! R:4? R:4?', last: 'k:4! R:2 R:2 R:2 R:2' }),

C: (() => {
const [fl, mb, pl] = owlShuffle(OW_C, [0, 1, 2]);
return [
fl,
bassLine(OW.C, '1:4! 5:4 r:4', { lo: 38, ...F12 }),
mb,
pl,
comp(OW.C, 'r:4 x:2 x:2 x:4', { center: 62, ...F12 }),
drums(8, 'k:4! R:2 R:2? R:4', { last: 'k:4! R:2 R:2 R:2 R:2' }),
];
})(),

A2: owlSection(OW.T, OW_T, OW.K, OW_K, [2, 0, 1], { bass: '1:4! r:4 5:4', last: 'k:4! R:4 k:2 R:2' }),
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,

pinch: { n: 'G6:2 Ab6:2 G6:2 D6:2 G6:2 Ab6:2 G6:2 Bb6:2', i: 'chip_arp', v: 0.03 },
};




const FIVE_HEADS = C9D_SONG.phrases.slice(0, 5).map((ph) => ph[0]);
const FIVE_CH = [...C9D_SONG.chords.slice(0, 5).map((c) => c[0]), 'F G'];
const headOf = (b) => b.trim().split(/\s+/)[0].split(':')[0];
const FIVE_BELL = [...FIVE_HEADS.map((b) => `${shift(`${headOf(b)}:8`, 12)}! r:8`), 'D6:2 E6:2 F6:2 G6:2 A6:8!'];

const c10bFive = {
bpm: 108, bar: 16, once: true, reverb: 0.4, night: {},
parts: [
{ i: 'flute', v: 0.11, role: 'lead' },
{ i: 'bass', v: 0.15, role: 'bass' },
{ i: 'bell', v: 0.04, role: 'harmony', minIntensity: 0, pan: -0.1 },
{ i: 'pluck', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0.25 },
{ i: 'pad', v: 0.04, role: 'harmony', minIntensity: 0, pan: -0.15 },
{ drums: true, v: 0.3, minIntensity: 0 },
],
sections: {
S: [
bars([...FIVE_HEADS, 'C6:4! D6:4 E6:4! G6:4']),
`${bassLine(FIVE_CH.slice(0, 5), '1:4! 5:4 1:4 5:4', { lo: 36 })} ${bassLine(FIVE_CH.slice(5), '1:4! 5:4 1:8!', { lo: 36 })}`,
bars(FIVE_BELL),
arp(FIVE_CH, '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2', { center: 64 }),
pad(FIVE_CH, { center: 62 }),
drums(6, 'k:4! h:4? R:4 h:4?', { first: 'c:4! h:4? R:4 h:4?', last: 'c:4! r:4 tl:2 t:2 th:2 c:2?' }),
],
},
form: ['S'],
};

for (const tr of [c10bBlue, c10bGecko, c10bNight, c10bWhite, c10bOwl, c10bFive]) tr.ch = oldView(tr);


export const C10B_LINES = { blueA: BLUE_A, blueB: BLUE_B, nightS: NIGHT_S, fiveHeads: FIVE_HEADS, owlT: OW_T, owlU: OW_U, owlC: OW_C };


export const C10B_TRACKS = {
c10b_blue: c10bBlue,
c10b_gecko: c10bGecko,
c10b_night: c10bNight,
c10b_white: c10bWhite,
c10b_owl: c10bOwl,
c10b_five: c10bFive,
};
export const C10B_IDS = Object.keys(C10B_TRACKS);

