



















import { C9A_TOOLS } from './audio-c9a.js?v=920969a41edb';
import { SEA_MOTIF } from './audio-c12a.js?v=920969a41edb';

const { SHARP, FLAT, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView, FILL } = C9A_TOOLS;
const F = { sp: FLAT };
const S = { sp: SHARP };


export const WIND_MOTIF = [0, 2, 4, 7, 4];
export const STILL_MOTIF = [0, 2, 4];
export const WIND_MINOR = [0, 2, 3, 7, 3];
export { SEA_MOTIF };





const HL = {
intro: ['D', 'A'],
A: ['D', 'G', 'D', 'A', 'Bm', 'G', 'Em A', 'D'],
B: ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'Em', 'F#'],
C: ['G', 'D', 'Em', 'A'],
A2: ['D', 'G', 'D', 'A', 'Bm', 'G', 'Em A', 'D'],
};
const HIGHLAND_A = [
'D5:4! E5:4 F#5:8', 'B5:6 A5:2 G5:8', 'F#5:4 A5:4 D6:4 C#6:2 B5:2', 'C#6:6 B5:2 A5:8',
'D5:4! E5:4 F#5:8', 'G5:4 B5:4 D6:6 B5:2', 'E6:4 D6:4 C#6:4 E6:4', 'D6:12 r:4',
];

const HIGHLAND_B = [
'F#5:4 B5:4 D6:6 C#6:2', 'B5:8 G5:4 D5:4', 'A5:4 D6:4 F#6:6 E6:2', 'E6:8 C#6:8',
'D6:4 B5:4 F#5:4 B5:4', 'D6:6 B5:2 G5:8', 'G5:4 B5:4 E6:4 D6:4', 'C#6:8 A#5:4 F#5:4',
];

const HIGHLAND_C = ['G5:8 A5:4 B5:4', 'A5:12 r:4', 'G5:4 B5:4 E6:8', 'C#6:4 E6:4 A5:8'];
const HIGHLAND_A2 = [...HIGHLAND_A.slice(0, 7), 'D6:8! A5:4 F#5:4'];

export const TREAD = '0:4 1:4 2:4 1:4';
const HL_DR = 'k:4? r:4 sh:4? r:4';

const c13Highland = {
bpm: 92, bar: 16, reverb: 0.4, fill: 0, night: {},
parts: [

{ i: 'flute', v: 0.1, role: 'lead' },
{ i: 'bass', v: 0.15, role: 'bass' },

{ i: 'pluck', v: 0.042, role: 'harmony', minIntensity: 0, pan: -0.25 },

{ i: 'strings', v: 0.026, role: 'harmony', minIntensity: 0, pan: 0.2 },

{ i: 'bell', v: 0.026, role: 'harmony', minIntensity: 0, pan: 0.05 },
{ drums: true, v: 0.2, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 A4:4 C#5:4',
bassLine(HL.intro, '1:8! 5:8', { lo: 38, ...S }),
arp(HL.intro, TREAD, { center: 62, ...S }),
pad(HL.intro, { center: 58, mods: '?', ...S }),
rest(2),
drums(2, 'k:4? r:12', { last: 'k:4? r:4 sh:4? sh:2? sh:2?' }),
],
A: [
bars(HIGHLAND_A),
bassLine(HL.A, '1:8! 5:8', { lo: 38, ...S }),
arp(HL.A, TREAD, { center: 62, ...S }),
pad(HL.A, { center: 58, mods: '?', ...S }),
arp(HL.A, ['r:12 4:4?', 'r:16'], { center: 81, ...S }),
drums(8, HL_DR, { last: 'k:4? r:4 sh:2? sh:2? sh:2? sh:2?' }),
],

B: [
bars(HIGHLAND_B),
bassLine(HL.B, '1:4! 5:4 8:4 5:4', { lo: 38, ...S }),
arp(HL.B, '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2', { center: 62, ...S }),
pad(HL.B, { center: 60, mods: '?', ...S }),
arp(HL.B, 'r:4 2:4? r:4 3:4?', { center: 81, ...S }),
drums(8, 'k:4? sh:2? sh:2? R:4? sh:2? sh:2?', { last: 'k:4? r:4 R:2? R:2? tl:2? tl:2?' }),
],

C: [
bars(HIGHLAND_C),
bassLine(HL.C, '1:16', { lo: 38, ...S }),
rest(4),
pad(HL.C, { center: 60, ...S }),
arp(HL.C, 'r:8 2:8?', { center: 81, ...S }),
drums(4, 'k:4? r:12', { last: 'k:4? r:4 sh:2? sh:2? sh:2? sh:2?' }),
],
A2: [
bars(HIGHLAND_A2),
bassLine(HL.A2, [...Array(7).fill('1:8! 5:8'), '1:8! 5:4 r:4'], { lo: 38, ...S }),
arp(HL.A2, TREAD, { center: 62, ...S }),
pad(HL.A2, { center: 58, mods: '?', ...S }),
arp(HL.A2, ['r:8 3:4? 4:4?', 'r:16'], { center: 81, ...S }),
drums(8, HL_DR, { first: 'k:4? r:4 R:4? r:4', last: 'k:4? r:4 sh:2? sh:2? tl:2? tl:2?' }),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,
};





const WD = {
intro: ['G', 'D'],
A: ['G', 'C', 'G', 'D', 'Em', 'C', 'Am D', 'G'],
B: ['C', 'D', 'Bm', 'Em', 'C', 'D', 'G Em', 'Am D'],
C: ['Em', 'C', 'Am', 'B', 'Em', 'C', 'Am', 'D'],
A2: ['G', 'C', 'G', 'D', 'Em', 'C', 'Am D', 'G'],
};
const WINDEL_A = [
'G5:2! A5:2 B5:4 D6:4 B5:4', 'C6:4 E6:4 D6:2 C6:2 G5:4', 'B5:6 A5:2 G5:4 B5:4', 'A5:4 F#5:4 D5:8',
'G5:2! A5:2 B5:4 E6:4 B5:4', 'C6:4 G5:4 E6:6 D6:2', 'E6:4 C6:4 D6:4 F#6:4', 'G6:12! r:4',
];

const WINDEL_B = [
'E6:4 D6:2 C6:2 G5:4 C6:4', 'F#6:4 E6:2 D6:2 A5:4 D6:4', 'D6:4 B5:4 F#5:4 B5:4', 'G5:8 B5:4 E6:4',
'E6:4 G6:4 E6:4 C6:4', 'F#6:4 A6:4 F#6:4 D6:4', 'G6:4 D6:4 E6:4 B5:4', 'C6:4 A5:4 D6:4 C6:4',
];

const WINDEL_C = [
'B5:8 G5:4 E5:4', 'G5:8 E5:4 C5:4', 'C5:4 E5:4 A5:8', 'F#5:12 r:4',
'E5:4! G5:4 B5:8', 'C6:8 G5:4 E5:4', 'A5:4 C6:4 E6:8', 'D6:4 F#5:4 A5:8',
];
const WINDEL_A2 = [...WINDEL_A.slice(0, 7), 'G5:8! D5:4 B4:4'];

export const SPIN = '0:1? 1:1? 2:1? 3:1? 0:1? 1:1? 2:1? 3:1? r:8';
const SPIN_FULL = '0:1? 1:1? 2:1? 3:1? 0:1? 1:1? 2:1? 3:1? 0:1? 1:1? 2:1? 3:1? 0:1? 1:1? 2:1? 3:1?';
const WD_DR = 'k:4! h:2? h:2? s:4 h:2? h:2?';

const c13Windel = {
bpm: 124, bar: 16, reverb: 0.28, fill: 0, night: {},
parts: [
{ i: 'lead', v: 0.055, role: 'lead' },
{ i: 'bass', v: 0.15, role: 'bass' },

{ i: 'marimba', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.25 },

{ i: 'pluck', v: 0.034, role: 'harmony', minIntensity: 0, pan: 0.25 },
{ i: 'strings', v: 0.026, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.26, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 D5:4 F#5:4',
bassLine(WD.intro, '1:8! 5:8', { lo: 36, ...S }),
arp(WD.intro, [SPIN, SPIN_FULL], { center: 74, ...S }),
comp(WD.intro, ['r:16', 'r:2 x:2. r:2 x:2. r:2 x:2. r:2 x:2.'], { center: 64, ...S }),
pad(WD.intro, { center: 60, mods: '?', ...S }),
drums(2, 'k:4! r:4 h:4? r:4', { last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
],
A: [
bars(WINDEL_A),
bassLine(WD.A, '1:4! 5:4 8:4 5:4', { lo: 36, ...S }),
arp(WD.A, SPIN, { center: 74, ...S }),
comp(WD.A, 'r:2 x:2. r:2 x:2. r:2 x:2. r:2 x:2.', { center: 64, ...S }),
pad(WD.A, { center: 60, mods: '?', ...S }),
drums(8, WD_DR, { first: 'c:4! h:2? h:2? s:4 h:2? h:2?', last: FILL }),
],

B: [
bars(WINDEL_B),
bassLine(WD.B, '1:2! r:2 1:2 r:2 5:2 r:2 8:2 r:2', { lo: 36, ...S }),
arp(WD.B, SPIN_FULL, { center: 74, ...S }),
comp(WD.B, 'r:4 x:2. r:2 r:4 x:2. x:2.', { center: 64, ...S }),
pad(WD.B, { center: 62, mods: '?', ...S }),
drums(8, 'k:2! r:2 h:2? k:2 s:4 h:2? h:2?', { last: 'k:2! r:2 s:2 r:2 s:2 s:2 t:2 th:2' }),
],

C: [
bars(WINDEL_C),
bassLine(WD.C, '1:8! 5:8', { lo: 36, ...S }),
rest(8),
comp(WD.C, ['r:8 x:8?', 'r:16'], { center: 64, ...S }),
pad(WD.C, { center: 60, ...S }),
drums(8, 'k:4? r:12', { last: 'k:4? r:4 s:2 s:2 t:2 th:2' }),
],
A2: [
bars(WINDEL_A2),
bassLine(WD.A2, [...Array(7).fill('1:4! 5:4 8:4 5:4'), '1:8! 5:4 r:4'], { lo: 36, ...S }),
arp(WD.A2, SPIN, { center: 74, ...S }),
comp(WD.A2, 'r:2 x:2. r:2 x:2. r:2 x:2. r:2 x:2.', { center: 64, ...S }),
pad(WD.A2, { center: 62, mods: '?', ...S }),
drums(8, WD_DR, { first: 'c:4! r:4 s:4 h:2? h:2?', last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,
};






const TW = {
intro: ['Dm', 'A'],
A: ['Dm', 'Dm', 'Bb', 'C', 'F', 'Bb', 'Gm A', 'Dm'],
B: ['Bb', 'C', 'Am', 'Dm', 'Bb', 'C', 'E', 'A'],
C: ['Dm', 'Bb', 'Gm', 'A'],
A2: ['Dm', 'Dm', 'Bb', 'C', 'F', 'Bb', 'Gm A', 'Dm'],
};
const TOWER_A = [
'D5:2! E5:2 F5:4 A5:4 F5:4', 'D6:6 C6:2 A5:8', 'Bb5:4 D6:4 F6:4. D6:2 Bb5:2', 'E6:4 C6:4 G5:4 E5:4',
'F5:2! G5:2 A5:4 C6:4 A5:4', 'Bb5:2 C6:2 D6:4 F6:4 D6:4', 'G6:4 F6:2 E6:2 C#6:4 E6:4', 'D6:12! r:4',
];

const TOWER_B = [
'F6:4 D6:4 Bb5:4 D6:4', 'E6:4 G6:4 C6:4 E6:4', 'A6:6 G6:2 E6:8', 'F6:4 E6:4 D6:4 A5:4',
'Bb5:4 D6:4 F6:4 D6:4', 'C6:4 E6:4 G6:4 E6:4', 'G#6:4 E6:4 B5:4 D6:4', 'C#6:8 E6:4 A6:4',
];

const TOWER_C = ['A5:8 F5:4 D5:4', 'D5:8 F5:4 Bb5:4', 'G5:8 Bb5:4 D6:4', 'C#6:8 E6:4 A5:4'];
const TOWER_A2 = [...TOWER_A.slice(0, 7), 'D6:8! A5:4 F5:4'];

export const GUST = '0:1? 1:1? 2:1? 3:1? r:4 0:1? 1:1? 2:1? 3:1? r:4';


export const TOWER_LAYERS = [
{ floor: 1, intensity: 0.4, add: ['brass', 'bass', 'marimba'] },
{ floor: 2, intensity: 0.6, add: ['drums'] },
{ floor: 3, intensity: 0.8, add: ['strings'] },
{ floor: 4, intensity: 1, add: ['flute'] },
];

const c13Tower = {
bpm: 132, bar: 16, reverb: 0.36, fill: 0, night: {},
parts: [

{ i: 'brass', v: 0.075, role: 'lead', minIntensity: 0 },
{ i: 'bass', v: 0.15, role: 'bass', minIntensity: 0 },

{ i: 'marimba', v: 0.045, role: 'harmony', minIntensity: 0, pan: 0.25 },

{ i: 'strings', v: 0.026, role: 'harmony', minIntensity: 0.7, pan: -0.25 },

{ i: 'flute', v: 0.03, role: 'harmony', minIntensity: 0.85, pan: 0 },
{ drums: true, v: 0.24, minIntensity: 0.55 },
],
sections: {
intro: [
'r:16 r:8 A4:4 C#5:4',
bassLine(TW.intro, '1:16', { lo: 38, ...F }),
arp(TW.intro, GUST, { center: 69, ...F }),
pad(TW.intro, { center: 60, mods: '?', ...F }),
arp(TW.intro, ['r:16', 'r:8 2:8?'], { center: 84, ...F }),
drums(2, 'k:4? r:12', { last: 'k:4? r:4 tl:2? r:2 t:2? th:2?' }),
],
A: [
bars(TOWER_A),
bassLine(TW.A, '1:2! r:2 1:2 r:2 5:2 r:2 1:2 r:2', { lo: 38, ...F }),
arp(TW.A, GUST, { center: 69, ...F }),
pad(TW.A, { center: 60, mods: '?', ...F }),
arp(TW.A, ['r:8 4:8?', 'r:16'], { center: 84, ...F }),
drums(8, 'k:4! r:2 k:2 s:4 r:4', { last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
],

B: [
bars(TOWER_B),
bassLine(TW.B, '1:2! 8:2 1:2 8:2 5:2 8:2 1:2 8:2', { lo: 38, ...F }),
arp(TW.B, '0:1? 1:1? 2:1? 3:1? 1:1? 2:1? 3:1? 4:1? 2:1? 3:1? 4:1? 5:1? r:4', { center: 69, ...F }),
pad(TW.B, { center: 62, mods: '?', ...F }),
arp(TW.B, 'r:4 3:4? r:4 4:4?', { center: 84, ...F }),
drums(8, 'k:2! r:2 sh:2? k:2 s:4 sh:2? sh:2?', { last: 'k:2! r:2 s:2 r:2 s:2 s:2 t:2 th:2' }),
],

C: [
bars(TOWER_C),
bassLine(TW.C, '1:16', { lo: 38, ...F }),
arp(TW.C, '0:4? r:12', { center: 69, ...F }),
pad(TW.C, { center: 60, ...F }),
arp(TW.C, 'r:8 2:8?', { center: 84, ...F }),
drums(4, 'k:4? r:12', { last: 'k:4? r:4 tl:2? tl:2? t:2? th:2?' }),
],
A2: [
bars(TOWER_A2),
bassLine(TW.A2, [...Array(7).fill('1:2! r:2 1:2 r:2 5:2 r:2 1:2 r:2'), '1:8! 5:4 r:4'], { lo: 38, ...F }),
arp(TW.A2, GUST, { center: 69, ...F }),
pad(TW.A2, { center: 62, mods: '?', ...F }),
arp(TW.A2, 'r:8 4:4? 3:4?', { center: 84, ...F }),
drums(8, 'k:4! r:2 k:2 s:4 r:4', { first: 'c:4! r:2 k:2 s:4 r:4', last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,
};




const MK = {
intro: ['Cm', 'G'],
A: ['Cm', 'Cm', 'Ab', 'G', 'Cm', 'Fm', 'Ab G', 'Cm'],
B: ['Ab', 'Bb', 'Gm', 'Cm', 'Ab', 'Bb', 'G', 'G'],
};
const MONKEY_A = [
'G5:1 Ab5:1 G5:2. C6:4. G5:1 Ab5:1 G5:2. Eb6:4.', 'C6:1 D6:1 C6:2. G6:4. Eb6:2. D6:2. C6:4.',
'C6:1 Db6:1 C6:2. Ab5:4. Eb6:1 F6:1 Eb6:2. C6:4.', 'B5:1 C6:1 B5:2. D6:4. G6:4. F6:2. D6:2.',
'G5:1 Ab5:1 G5:2. C6:4. G5:1 Ab5:1 G5:2. Eb6:4.', 'Ab5:1 Bb5:1 Ab5:2. C6:4. F6:1 G6:1 F6:2. C6:4.',
'Eb6:2. C6:2. Ab5:4 D6:2. B5:2. G5:4', 'C6:2! G5:2 Eb5:2 G5:2 C6:4 r:4',
];

const MONKEY_B = [
'Eb6:2. C6:2. Eb6:2. C6:2. Ab6:4. Eb6:4.', 'F6:2. D6:2. F6:2. D6:2. Bb5:4. D6:4.',
'D6:2. Bb5:2. D6:2. Bb5:2. G6:4. D6:4.', 'Eb6:2. C6:2. G5:2. C6:2. Eb6:8',
'C6:1 Eb6:1 Ab6:2. r:4 C6:1 Eb6:1 Ab6:2. r:4', 'D6:1 F6:1 Bb5:2. r:4 D6:1 F6:1 Bb5:2. r:4',
'B5:1 D6:1 G6:2. r:4 B5:1 D6:1 G6:2. r:4', 'G6:1 F6:1 D6:1 B5:1 G5:4 r:8',
];

export const FLUTTER = '0:1 1:1 0:1 1:1 0:1 1:1 r:2 0:1 1:1 0:1 1:1 0:1 1:1 r:2';
const MK_DR = 'k:2! r:2 s:2 k:2 r:2 k:2 s:4';

const c13Monkeys = {
bpm: 152, bar: 16, reverb: 0.24, fill: 0, night: {},
parts: [

{ i: 'chip_lead', v: 0.045, role: 'lead' },
{ i: 'bass', v: 0.17, role: 'bass' },

{ i: 'chip_thin', v: 0.016, role: 'harmony', minIntensity: 0, pan: 0.25 },
{ i: 'strings', v: 0.024, role: 'harmony', minIntensity: 0, pan: -0.25 },

{ i: 'pluck', v: 0.034, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.32, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 B5:1 C6:1 B5:2. D6:1 Eb6:1 D6:2.',
bassLine(MK.intro, '1:4! r:4 1:4! r:4', { lo: 36, ...F }),
arp(MK.intro, ['r:16', FLUTTER], { center: 76, ...F }),
pad(MK.intro, { center: 60, mods: '?', ...F }),
rest(2),
drums(2, 'k:4! r:4 k:4! r:4', { last: FILL }),
],
A: [
bars(MONKEY_A),
bassLine(MK.A, '1:2! r:2 1:2 r:2 5:2! r:2 1:2 r:2', { lo: 36, ...F }),
arp(MK.A, ['r:8 0:1 1:1 0:1 1:1 0:1 1:1 r:2', FLUTTER], { center: 76, ...F }),
pad(MK.A, { center: 60, mods: '?', ...F }),
comp(MK.A, 'r:4 x:2. r:2 r:4 x:2. r:2', { center: 64, ...F }),
drums(8, MK_DR, { first: 'c:2! r:2 s:2 k:2 r:2 k:2 s:4', last: FILL }),
],

B: [
bars(MONKEY_B),
bassLine(MK.B, '1:2! 8:2 1:2 8:2 5:2 8:2 1:2 8:2', { lo: 36, ...F }),
arp(MK.B, FLUTTER, { center: 79, ...F }),
pad(MK.B, { center: 62, mods: '?', ...F }),
comp(MK.B, 'x:2. r:6 x:2. r:6', { center: 64, ...F }),
drums(8, 'k:2! k:2 s:2 k:2 k:2 k:2 s:2 s:2', { last: 'k:2! r:2 s:2 r:2 s:1 s:1 s:1 s:1 th:1 th:1 tl:1 tl:1' }),
],
},
form: ['intro', 'A', 'B'],
loopFrom: 1,

pinch: { n: 'C7:2 Db7:2 C7:2 G6:2 C7:2 Db7:2 C7:2 Eb7:2', i: 'chip_arp', v: 0.035 },
};









const WT = {
intro: ['Em', 'B'],
A: ['Em', 'Em', 'C', 'B', 'Em', 'Am', 'Am B', 'Em'],
B: ['C', 'D', 'G', 'Em', 'C', 'D', 'B', 'B'],
C: ['G', 'C', 'Am', 'B'],
A2: ['Em', 'Em', 'C', 'B', 'Em', 'Am', 'Am B', 'Em'],
whirl: ['Em', 'F', 'Em', 'F', 'Am', 'Bb', 'B', 'B'],
whirl2: ['Am', 'Bb', 'Am', 'Bb', 'Em', 'F', 'B', 'B'],
};
const WITCH_A = [
'E5:2! F#5:2 G5:2. r:2 B5:4. G5:4.', 'B5:2 A#5:2 B5:2 C6:2 B5:4. G5:4.', 'C6:2! D6:2 E6:2. r:2 G6:4. E6:4.', 'F#6:2 G6:2 F#6:2 E6:2 D#6:4. B5:4.',
'E5:2! F#5:2 G5:2. r:2 B5:4. G5:4.', 'C6:2 B5:2 A5:2 G#5:2 A5:4. E6:4.', 'C6:2 E6:2 A6:4 F#6:2 D#6:2 B5:4', 'E6:4! B5:2. G5:2. E5:4 r:4',
];

const WITCH_B = [
'G5:4 C6:4 E6:4. D6:2 C6:2', 'F#6:4 D6:4 A5:4. B5:2 C6:2', 'D6:4 B5:4 G5:8', 'E6:2 D#6:2 E6:2 F#6:2 G6:4. E6:4.',
'E6:4 G6:4 C6:4. B5:2 A5:2', 'A5:4 D6:4 F#6:4. E6:2 D6:2', 'D#6:2 E6:2 F#6:2 G6:2 F#6:4 D#6:4', 'B5:2 C6:2 B5:2 A#5:2 B5:8',
];

const WITCH_C = ['B5:8 D6:4 G6:4', 'E6:8 C6:8', 'A5:8 C6:4 E6:4', 'D#6:8 B5:8'];
const WITCH_A2 = [...WITCH_A.slice(0, 7), 'E6:4! B5:2. G5:2. E5:8'];

const WITCH_WHIRL = [
'B5:2 E6:2 G6:2 E6:2 B5:2 G5:2 E5:2 G5:2', 'C6:2 F6:2 A6:2 F6:2 C6:2 A5:2 F5:2 A5:2',
'B5:2 E6:2 G6:2 E6:2 B5:2 G5:2 E5:2 G5:2', 'C6:2 F6:2 A6:2 F6:2 C6:2 A5:2 F5:2 A5:2',
'C6:2 E6:2 A6:2 E6:2 C6:2 A5:2 E5:2 A5:2', 'D6:2 F6:2 Bb5:2 F6:2 D6:2 Bb5:2 F5:2 Bb5:2',
'D#6:2 F#6:2 B5:2 F#6:2 D#6:2 B5:2 F#5:2 B5:2', 'B5:2 C6:2 D#6:2 E6:2 F#6:4 D#6:4',
];
const WITCH_WHIRL2 = [
'C6:2 E6:2 A6:2 E6:2 C6:2 A5:2 E5:2 A5:2', 'D6:2 F6:2 Bb5:2 F6:2 D6:2 Bb5:2 F5:2 Bb5:2',
'E6:2 A6:2 E6:2 C6:2 A5:2 C6:2 E6:2 A5:2', 'F6:2 Bb5:2 D6:2 Bb5:2 F6:2 D6:2 Bb5:2 F5:2',
'G5:2 B5:2 E6:2 B5:2 G5:2 B5:2 E6:2 G6:2', 'F6:2 C6:2 A5:2 C6:2 F6:2 A6:2 F6:2 C6:2',
'B5:2 D#6:2 F#6:2 D#6:2 B5:2 F#5:2 D#5:2 F#5:2', 'F#6:2 D#6:2 B5:2 A5:2 F#5:4 B5:4',
];
export const WHIRL_FORM = ['whirl', 'whirl2'];

export const WITCH_WHIRL_PHASE = 4;

export const SWIRL = '0:1 1:1 2:1 3:1 4:1 3:1 2:1 1:1 0:1 1:1 2:1 3:1 4:1 3:1 2:1 1:1';

const SNEAK = 'x:2. r:2 r:2 x:2. r:2 x:2. x:2. r:2';
const WT_DR = 'k:2! r:2 h:2 r:2 s:2 r:2 h:2 h:2';

function witchSec(prog, mel, { bassPat, comps, box, dr, first, last } = {}) {
return [
bars(mel),
bassLine(prog, bassPat || '1:2! r:2 5:2 r:2 1:2 r:2 5:2 r:2', { lo: 36, ...S }),
comps === false ? rest(prog.length) : comp(prog, comps || SNEAK, { center: 64, ...S }),
pad(prog, { center: 58, mods: '?', ...S }),
box ? arp(prog, box, { center: 79, ...S }) : rest(prog.length),
drums(prog.length, dr || WT_DR, { first, last: last || FILL }),
];
}
function whirlSec(prog, mel) {
return [
bars(mel),
bassLine(prog, '1:2! 8:2 1:2 8:2 1:2 8:2 1:2 8:2', { lo: 36, ...F }),
rest(prog.length),
pad(prog, { center: 58, mods: '?', ...F }),
arp(prog, SWIRL, { center: 81, ...F }),
drums(prog.length, 'tl:2! t:2 th:2 t:2 tl:2 t:2 th:2 t:2', { last: 'tl:1 tl:1 t:1 t:1 th:1 th:1 th:1 th:1 s:2 s:2 s:2 s:2' }),
];
}

const c13Witch = {
bpm: 160, bar: 16, swing: 0.12, reverb: 0.3, fill: 0, night: {},
parts: [

{ i: 'saw_lead', v: 0.05, role: 'lead' },
{ i: 'bass', v: 0.17, role: 'bass' },

{ i: 'pluck', v: 0.034, role: 'harmony', minIntensity: 0, pan: -0.2 },

{ i: 'organ', v: 0.01, role: 'harmony', minIntensity: 0, pan: 0.2 },

{ i: 'musicbox', v: 0.026, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.24, minIntensity: 0 },
],
sections: {

intro: [
'r:16 r:8 F#5:2. G5:2. F#5:2. D#5:2.',
bassLine(WT.intro, ['1:16!', '1:8! 5:8'], { lo: 36, ...S }),
comp(WT.intro, ['x:2! r:14', 'r:8 x:2. r:2 x:2. r:2'], { center: 64, ...S }),
pad(WT.intro, { center: 58, mods: '?', ...S }),
arp(WT.intro, ['0:1 1:1 2:1 3:1 4:1 5:1 r:10', 'r:16'], { center: 79, ...S }),
'c:4! r:12 k:4! r:4 s:2 s:2 t:2 th:2',
],
A: witchSec(WT.A, WITCH_A, { box: ['r:16', 'r:12 2:2? 4:2?'], first: 'c:2! r:2 h:2 r:2 s:2 r:2 h:2 h:2' }),

B: witchSec(WT.B, WITCH_B, { bassPat: '1:2! 8:2 1:2 8:2 5:2 8:2 1:2 8:2', box: 'r:4 2:2? 3:2? r:4 4:2? 3:2?', dr: 'k:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2' }),

C: witchSec(WT.C, WITCH_C, { bassPat: '1:16!', comps: false, box: 'r:4 2:4? r:4 1:4?', dr: 'k:4? r:4 sh:4? r:4', last: 'k:4? r:4 t:2? t:2? th:2? th:2?' }),
A2: witchSec(WT.A2, WITCH_A2, { box: ['r:12 2:2? 4:2?', 'r:16'], first: 'c:4! h:2 r:2 s:2 r:2 h:2 h:2', last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),

whirl: whirlSec(WT.whirl, WITCH_WHIRL),
whirl2: whirlSec(WT.whirl2, WITCH_WHIRL2),
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,

phases: [
{ transpose: 0, tempo: 1 },
{ transpose: 0, tempo: 1.04 },
{ transpose: 1, tempo: 1.06 },
{ transpose: 1, tempo: 1.08 },
{ transpose: 0, tempo: 1, form: WHIRL_FORM, loopFrom: 0 },
{ transpose: 0, tempo: 1.04, form: WHIRL_FORM, loopFrom: 0 },
{ transpose: 1, tempo: 1.06, form: WHIRL_FORM, loopFrom: 0 },
{ transpose: 1, tempo: 1.08, form: WHIRL_FORM, loopFrom: 0 },
],

pinch: { n: 'E7:2 F7:2 E7:2 B6:2 E7:2 F7:2 E7:2 G7:2', i: 'chip_arp', v: 0.035 },
};






const WB = {
intro: ['G', 'D'],
A: ['G', 'Em', 'C', 'D', 'G', 'Bm', 'C D', 'G'],
B: ['C', 'D', 'Bm', 'Em', 'G', 'C', 'Am D', 'G'],
};
const BACK_A = [
'G5:4! A5:4 B5:8', 'D6:4 B5:4 G5:8', 'C6:6 B5:2 A5:4 G5:4', 'F#5:4 A5:4 D6:8',
'G5:2! A5:2 B5:4 D6:4 B5:4', 'D6:6 E6:2 F#6:8', 'E6:4 G6:4 F#6:4 D6:4', 'G6:8 D6:4 B5:4',
];
const BACK_B = [
'C6:4! E6:4 G6:6 F#6:2', 'F#6:6 E6:2 D6:8', 'B5:4 D6:4 F#6:6 E6:2', 'E6:8 B5:4 G5:4',
'G5:4! D6:4 E6:8', 'E6:4 G6:4 C6:8', 'C6:4 E6:4 D6:4 F#6:4', 'G6:16!',
];

export const TURN_SLOW = '0:2? 1:2? 2:2? 3:2? 0:2? 1:2? 2:2? 3:2?';
export const TURN = '0:1? 1:1? 2:1? 3:1? 0:1? 1:1? 2:1? 3:1? 0:1? 1:1? 2:1? 3:1? 0:1? 1:1? 2:1? 3:1?';

const c13WindBack = {
bpm: 84, bar: 16, once: true, reverb: 0.45, night: {},
parts: [

{ i: 'flute', v: 0.1, role: 'lead' },
{ i: 'bass', v: 0.165, role: 'bass' },
{ i: 'strings', v: 0.036, role: 'harmony', minIntensity: 0, pan: -0.2 },

{ i: 'marimba', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0.25 },

{ i: 'pluck', v: 0.04, role: 'harmony', minIntensity: 0, pan: -0.05 },
{ drums: true, v: 0.2, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 D5:4 F#5:4',
bassLine(WB.intro, '1:16', { lo: 36, ...S }),
pad(WB.intro, { center: 62, mods: '?', ...S }),
arp(WB.intro, ['0:8? 1:8?', '0:4? 1:4? 2:4? 3:4?'], { center: 74, ...S }),
arp(WB.intro, ['r:16', 'r:8 0:4? 2:4?'], { center: 64, ...S }),
drums(2, 'r:16', { last: 'r:8 sh:4? sh:4?' }),
],
A: [
bars(BACK_A),
bassLine(WB.A, '1:8 5:8', { lo: 36, ...S }),
pad(WB.A, { center: 62, mods: '?', ...S }),
arp(WB.A.slice(0, 4), TURN_SLOW, { center: 74, ...S }) + ' ' + arp(WB.A.slice(4), TURN, { center: 74, ...S }),
arp(WB.A, '0:4? 1:4? 2:4? 1:4?', { center: 64, ...S }),
drums(8, 'k:4? sh:4? r:4 sh:4?', { last: 'k:4? sh:4? sh:2? sh:2? sh:2? sh:2?' }),
],

B: [
bars(BACK_B),
bassLine(WB.B, [...Array(7).fill('1:4! 5:4 8:4 5:4'), '1:16'], { lo: 36, ...S }),
pad(WB.B, { center: 64, mods: '?', ...S }),
`${arp(WB.B.slice(0, 7), TURN, { center: 74, ...S })} ${arp(WB.B.slice(7), '0:2? 1:2? 2:2? 3:2? 4:8?', { center: 74, ...S })}`,
`${arp(WB.B.slice(0, 7), '0:2? 1:2? 2:2? 3:2? 2:2? 1:2? 2:2? 3:2?', { center: 64, ...S })} ${arp(WB.B.slice(7), '0:2 1:2 2:2 3:2 4:2 5:2 6:4', { center: 64, ...S })}`,
drums(8, 'k:4? sh:4? R:4? sh:4?', { last: 'k:4? r:12' }),
],
},
form: ['intro', 'A', 'B'],
};

for (const tr of [c13Highland, c13Windel, c13Tower, c13Monkeys, c13Witch, c13WindBack]) tr.ch = oldView(tr);


export const C13C_LINES = {
highlandA: HIGHLAND_A, highlandB: HIGHLAND_B, highlandC: HIGHLAND_C, highlandA2: HIGHLAND_A2,
windelA: WINDEL_A, windelB: WINDEL_B, windelC: WINDEL_C, windelA2: WINDEL_A2,
towerA: TOWER_A, towerB: TOWER_B, towerC: TOWER_C, towerA2: TOWER_A2,
monkeyA: MONKEY_A, monkeyB: MONKEY_B,
witchA: WITCH_A, witchB: WITCH_B, witchC: WITCH_C, witchA2: WITCH_A2, witchWhirl: WITCH_WHIRL, witchWhirl2: WITCH_WHIRL2,
backA: BACK_A, backB: BACK_B,
};
export const C13C_CHORDS = { highland: HL, windel: WD, tower: TW, monkeys: MK, witch: WT, back: WB };


export const C13C_TRACKS = {
c13_highland: c13Highland,
c13_windel: c13Windel,
c13_tower: c13Tower,
c13_monkeys: c13Monkeys,
c13_witch: c13Witch,
c13_wind_back: c13WindBack,
};
export const C13C_IDS = Object.keys(C13C_TRACKS);
