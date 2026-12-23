



















import { C9A_TOOLS } from './audio-c9a.js?v=bcf5f347c9f8';
import { SEA_MOTIF } from './audio-c12a.js?v=bcf5f347c9f8';

const { SHARP, FLAT, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView, FILL } = C9A_TOOLS;
const F = { sp: FLAT };
const S = { sp: SHARP };


export const HARVEST_MOTIF = [0, 4, 7, 9, 7];
export const LONELY_MOTIF = [0, 3, 7, 8, 7];
export { SEA_MOTIF };







const TI = {
intro: ['D'],
A: ['D', 'Bm', 'G', 'A'],
B: ['G', 'F#m', 'Em', 'A'],
end: ['Bm', 'G A', 'D', 'D'],
};
const TITLE_A = ['D5:4! A5:4 B5:8', 'B5:4 D6:4 F#6:8', 'G6:6 F#6:2 E6:4 D6:4', 'C#6:4 E6:4 A6:8'];
const TITLE_B = [
'B5:2. D6:2. G6:2. D6:2. B5:2. D6:2. G6:4',
'A5:8 C#6:8',
'B5:4 G5:4 E5:8',
'E6:4 C#6:4 A5:4 C#6:4',
];
const TITLE_END = ['D6:8 F#6:4 B5:4', 'B5:4 D6:4 C#6:4 A5:4', 'D5:4! A5:4 B5:4 A5:4', 'D6:12! r:4'];
export const TITLE_BPM = { intro: 100, A: 100, B: 100, end: 84 };

export const TITLE_LANDS = ['brass', 'musicbox', 'flute', 'strings'];

const c13Title = {
bpm: 100, bar: 16, once: true, reverb: 0.45, night: {},
parts: [
{ i: 'brass', v: 0.08, role: 'lead' },
{ i: 'bass', v: 0.15, role: 'bass' },
{ i: 'strings', v: 0.034, role: 'harmony', minIntensity: 0, pan: -0.25 },

{ i: 'musicbox', v: 0.028, role: 'harmony', minIntensity: 0, pan: 0.25 },

{ i: 'flute', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.3, minIntensity: 0 },
],
sections: {
intro: { bpm: TITLE_BPM.intro, ch: [
'r:8 A5:4 C#6:4',
bassLine(TI.intro, '1:16', { lo: 38, ...S }),
pad(TI.intro, { center: 62, mods: '?', ...S }),
arp(TI.intro, '0:2? 1:2? 2:2? 3:2? 4:2? 5:2? 6:2? 7:2?', { center: 67, ...S }),
'r:16',
'tl:2? tl:2? tl:2? tl:2 t:2 t:2 th:2 th:2',
] },
A: { bpm: TITLE_BPM.A, ch: [
bars(TITLE_A),
bassLine(TI.A, '1:4! 1:4 5:4 1:4', { lo: 38, ...S }),
pad(TI.A, { center: 62, ...S }),
arp(TI.A, 'r:4 2:2? 3:2? r:4 4:2? 3:2?', { center: 76, ...S }),
guide(TI.A, 'r:8 x:8', { center: 69, ...S }),
drums(4, 'k:4! r:2 k:2 s:4 r:4', { first: 'c:4! r:2 k:2 s:4 r:4', last: 'k:4! r:2 k:2 s:2 s:2 t:2 th:2' }),
] },

B: { bpm: TITLE_BPM.B, ch: [
bars(TITLE_B),
bassLine(TI.B, ['1:2! r:2 8:2 r:2 5:2 r:2 8:2 r:2', '1:8! 5:8', '1:4! 5:4 1:4 5:4', '1:4! 5:4 8:4 5:4'], { lo: 38, ...S }),
[pad(TI.B.slice(0, 3), { center: 62, mods: '?', ...S }), pad(TI.B.slice(3), { center: 64, ...S })].join(' '),
arp(TI.B, ['r:16', 'r:2 4:2? 5:2? 6:2? r:2 5:2? 6:2? 7:2?', 'r:16', 'r:4 2:2? 3:2? r:4 4:2? 3:2?'], { center: 72, ...S }),
[
guide(TI.B.slice(0, 2), 'r:8 x:8', { center: 74, ...S }),

arp(TI.B.slice(2, 3), 'r:2 0:1 1:1 2:1 3:1 4:1 5:1 r:2 5:1 4:1 3:1 2:1 1:1 0:1', { center: 74, ...S }),
guide(TI.B.slice(3), 'x:8 x:8', { center: 74, ...S }),
].join(' '),
['k:2! r:2 R:2? r:2 k:2 r:2 R:2? r:2', 'k:4! r:4 sh:2? sh:2? sh:2? sh:2?', 'k:4! sh:2? sh:2? s:4 sh:2? sh:2?', 'k:4! r:2 k:2 s:2 s:2 tl:2 th:2'].join(' '),
] },

end: { bpm: TITLE_BPM.end, ch: [
bars(TITLE_END),
bassLine(TI.end, ['1:8! 5:8', '1:8! 1:8', '1:8! 5:8', '1:16!'], { lo: 38, ...S }),
pad(TI.end, { center: 64, ...S }),
arp(TI.end, ['0:2? 1:2? 2:2? 3:2? 4:2? 3:2? 2:2? 1:2?', '0:2? 1:2? 2:2? 3:2? 0:2? 1:2? 2:2? 3:2?', '0:2? 1:2? 2:2? 3:2? 4:2? 5:2? 6:4?', 'r:16'], { center: 72, ...S }),
guide(TI.end, ['x:16', 'x:8 x:8', 'r:8 x:8', 'x:16?'], { center: 69, ...S }),

'k:4! r:4 tl:4? r:4 k:4! r:4 tl:4? r:4 tl:2 tl:2 t:2 t:2 th:2 th:2 s:2 s:2 c:4! r:12',
] },
},
form: ['intro', 'A', 'B', 'end'],
};





const HV = {
intro: ['A', 'E'],
A: ['A', 'D', 'A', 'E', 'A', 'D', 'Bm E', 'A'],
B: ['D', 'E', 'C#m', 'F#m', 'D', 'E', 'A F#m', 'Bm E'],
C: ['F#m', 'D', 'A', 'E', 'F#m', 'D', 'Bm', 'E'],
A2: ['A', 'D', 'A', 'E', 'A', 'D', 'Bm E', 'A'],
};
const HARVEST_A = [
'A5:2! C#6:2 E6:2 F#6:2 E6:4 C#6:4', 'D6:4 F#6:4 A6:4 F#6:4', 'E6:2 D6:2 C#6:2 B5:2 C#6:4 A5:4', 'B5:4 G#5:4 E5:8',
'A5:2! C#6:2 E6:2 F#6:2 E6:4 A6:4', 'F#6:4 E6:2 D6:2 A5:8', 'D6:4 B5:4 B5:2 C#6:2 D6:2 B5:2', 'A5:12! r:4',
];

const HARVEST_B = [
'F#6:4! E6:2 D6:2 A5:4 D6:4', 'E6:4 D6:2 C#6:2 B5:4 E6:4', 'C#6:2 E6:2 G#6:4 E6:4 C#6:4', 'F#6:8 r:4 C#6:4',
'D6:2 F#6:2 A6:4 F#6:4 D6:4', 'E6:2 G#5:2 B5:4 E6:4 G#6:4', 'A6:4 E6:4 F#6:4 C#6:4', 'D6:4 B5:4 E6:4 G#5:4',
];

const HARVEST_C = [
'C#6:8! A5:4 F#5:4', 'A5:8 F#5:4 D5:4', 'E5:4 A5:4 C#6:8', 'B5:12 r:4',
'C#6:4 F#6:4 E6:4 C#6:4', 'D6:8 A5:4 F#5:4', 'B5:4 D6:4 F#6:4 D6:4', 'E6:8 G#5:4 B5:4',
];
const HARVEST_A2 = [...HARVEST_A.slice(0, 6), 'D6:4 F#6:4 E6:4 G#5:4', 'A5:8! E5:4 C#5:4'];

export const OOMPAH = { bass: '1:4! r:4 5:4 r:4', comp: 'r:4 x:4. r:4 x:4.' };
const HV_DR = 'k:4! sh:2? sh:2? s:4 sh:2? sh:2?';

const c13Harvest = {
bpm: 128, bar: 16, reverb: 0.24, fill: 0, night: {},
parts: [

{ i: 'flute', v: 0.1, role: 'lead' },
{ i: 'bass', v: 0.15, role: 'bass' },

{ i: 'marimba', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.25 },

{ i: 'organ', v: 0.022, role: 'harmony', minIntensity: 0, pan: 0.2 },

{ i: 'bell', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.05 },
{ drums: true, v: 0.28, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 E5:4 G#5:4',
bassLine(HV.intro, OOMPAH.bass, { lo: 33, ...S }),
comp(HV.intro, OOMPAH.comp, { center: 66, ...S }),
pad(HV.intro, { center: 62, mods: '?', ...S }),
arp(HV.intro, ['0:4? 1:4? 2:4? 3:4?', 'r:8 2:4? 3:4?'], { center: 81, ...S }),
drums(2, 'k:4! r:4 k:4 r:4', { last: 'k:4! r:4 s:2 s:2 s:1 s:1 t:1 th:1' }),
],
A: [
bars(HARVEST_A),
bassLine(HV.A, OOMPAH.bass, { lo: 33, ...S }),
comp(HV.A, OOMPAH.comp, { center: 66, ...S }),
pad(HV.A, { center: 62, mods: '?', ...S }),
arp(HV.A, ['r:12 4:4?', 'r:16'], { center: 81, ...S }),
drums(8, HV_DR, { first: 'c:4! sh:2? sh:2? s:4 sh:2? sh:2?', last: FILL }),
],

B: [
bars(HARVEST_B),
bassLine(HV.B, '1:4! 5:4 8:4 5:4', { lo: 33, ...S }),
comp(HV.B, 'r:2 x:2. r:2 x:2. r:2 x:2. r:2 x:2.', { center: 66, ...S }),
pad(HV.B, { center: 64, mods: '?', ...S }),
arp(HV.B, 'r:4 2:2? 3:2? r:4 4:2? 3:2?', { center: 81, ...S }),
drums(8, 'k:2! k:2 sh:2? sh:2? s:4 sh:2? k:2', { last: 'k:2! r:2 s:2 r:2 s:2 s:2 t:2 th:2' }),
],

C: [
bars(HARVEST_C),
bassLine(HV.C, '1:8! 5:8', { lo: 33, ...S }),
comp(HV.C, 'r:4 x:4? r:4 x:4?', { center: 64, ...S }),
pad(HV.C, { center: 62, ...S }),
arp(HV.C, ['r:8 4:8?', 'r:16'], { center: 81, ...S }),
drums(8, 'k:4? r:4 R:4? r:4', { last: 'k:4 r:4 s:2 s:2 t:2 th:2' }),
],
A2: [
bars(HARVEST_A2),
bassLine(HV.A2, [...Array(7).fill(OOMPAH.bass), '1:8! 5:4 r:4'], { lo: 33, ...S }),
comp(HV.A2, OOMPAH.comp, { center: 66, ...S }),
pad(HV.A2, { center: 64, mods: '?', ...S }),
arp(HV.A2, 'r:4 2:2? 3:2? r:4 4:2? 3:2?', { center: 81, ...S }),
drums(8, HV_DR, { first: 'c:4! sh:2? sh:2? s:4 sh:2? sh:2?', last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,
};







const SB = 12;
const B12 = { bar: SB };
const ST = {
intro: ['Dm', 'A'],
A: ['Dm', 'A', 'Dm', 'Gm A', 'Dm', 'Bb', 'Gm A', 'Dm'],
B: ['F', 'C', 'Bb', 'F', 'Gm', 'Dm', 'Bb', 'A'],
C: ['Dm', 'G', 'Dm', 'G', 'Bb', 'C', 'Gm', 'A'],
A2: ['Dm', 'A', 'Dm', 'Gm A', 'Dm', 'Bb', 'Gm A', 'Dm'],
};
const STORE_A = [
'D5:2. F5:2. A5:2. D6:4 A5:2.', 'C#6:2. E6:2. C#6:2. A5:6', 'D6:2. C6:2. A5:2. F5:4 A5:2.', 'G5:2. Bb5:2. D6:2. E6:4 C#6:2.',
'D5:2. F5:2. A5:2. D6:4 F6:2.', 'F6:2. D6:2. Bb5:2. F5:6', 'G5:2. Bb5:2. G5:2. E5:2. A5:2. C#6:2.', 'D6:6! r:6',
];

const STORE_B = [
'F5:4 A5:2 C6:4 A5:2', 'G5:4 E5:2 C5:4 E5:2', 'D5:2 F5:2 Bb5:2 D6:4 Bb5:2', 'A5:6 F5:6',
'G5:2 Bb5:2 D6:2 G6:4 D6:2', 'F6:4 D6:2 A5:4 F5:2', 'Bb5:2 D6:2 F6:2 D6:4 Bb5:2', 'A5:2 C#6:2 E6:2 A6:6',
];

const STORE_C = [
'A5:6 F5:2 E5:2 D5:2', 'B5:6 G5:2 D5:2 G5:2', 'A5:4 D6:2 F6:4 D6:2', 'E6:2 D6:2 B5:2 G5:6',
'F5:4 Bb5:2 D6:6', 'C6:4 E6:2 G6:6', 'Bb5:4 G5:2 D6:4 Bb5:2', 'A5:2 C#6:2 E6:2 C#6:6',
];
const STORE_A2 = [...STORE_A.slice(0, 6), 'G5:2. Bb5:2. D6:2. C#6:2. A5:2. E5:2.', 'D5:6! r:6'];

export const ROLL = '0:2 2:2 1:2 0:2 2:2 1:2';
const STORE_DR = 'k:2! r:2 R:2? s:2 r:2 R:2?';


export const STORE_LAYERS = [
{ floor: 1, intensity: 0.4, add: ['marimba', 'bass', 'pluck'] },
{ floor: 2, intensity: 0.6, add: ['drums'] },
{ floor: 3, intensity: 0.8, add: ['organ'] },
{ floor: 4, intensity: 1, add: ['flute'] },
];

const c13Store = {
bpm: 116, bar: SB, reverb: 0.3, fill: 0, night: {},
parts: [

{ i: 'marimba', v: 0.13, role: 'lead', minIntensity: 0 },
{ i: 'bass', v: 0.15, role: 'bass', minIntensity: 0 },

{ i: 'pluck', v: 0.045, role: 'harmony', minIntensity: 0, pan: 0.25 },

{ i: 'organ', v: 0.02, role: 'harmony', minIntensity: 0.65, pan: -0.25 },

{ i: 'flute', v: 0.04, role: 'harmony', minIntensity: 0.85, pan: 0 },
{ drums: true, v: 0.26, minIntensity: 0.55 },
],
sections: {
intro: [
'r:12 r:6 A4:3 C#5:3',
bassLine(ST.intro, '1:4. r:2 5:4. r:2', { lo: 38, ...F, ...B12 }),
arp(ST.intro, ROLL, { center: 62, ...F, ...B12 }),
pad(ST.intro, { center: 60, mods: '?', ...F, ...B12 }),
rest(2, SB),
drums(2, 'k:2! r:4 R:2? r:4', { last: 'k:2! r:2 R:2 R:2 t:2 th:2' }),
],
A: [
bars(STORE_A),
bassLine(ST.A, '1:4. r:2 5:4. r:2', { lo: 38, ...F, ...B12 }),
arp(ST.A, ROLL, { center: 62, ...F, ...B12 }),
pad(ST.A, { center: 60, mods: '?', ...F, ...B12 }),
guide(ST.A, ['r:6 x:6?', 'r:12'], { center: 86, ...F, ...B12 }),
drums(8, STORE_DR, { last: 'k:2! r:2 s:2 s:1 s:1 t:2 th:2' }),
],

B: [
bars(STORE_B),
bassLine(ST.B, '1:2! r:2 8:2. 5:2! r:2 8:2.', { lo: 38, ...F, ...B12 }),
arp(ST.B, '0:2 1:2 2:2 3:2 2:2 1:2', { center: 64, ...F, ...B12 }),
pad(ST.B, { center: 62, mods: '?', ...F, ...B12 }),
guide(ST.B, 'x:6? x:6?', { center: 86, ...F, ...B12 }),
drums(8, 'k:2! R:2? R:2? s:2 R:2? R:2?', { last: 'k:2! r:2 s:2 s:2 t:2 th:2' }),
],

C: [
bars(STORE_C),
bassLine(ST.C, '1:6! 5:6', { lo: 38, ...F, ...B12 }),
arp(ST.C, '0:2? r:4 1:2? r:4', { center: 62, ...F, ...B12 }),
pad(ST.C, { center: 60, mods: '?', ...F, ...B12 }),
guide(ST.C, 'x:12?', { center: 84, ...F, ...B12 }),
drums(8, 'k:2? r:4 R:2? r:4', { last: 'k:2 r:2 R:2 R:2 t:2 th:2' }),
],
A2: [
bars(STORE_A2),
bassLine(ST.A2, [...Array(7).fill('1:4. r:2 5:4. r:2'), '1:6! r:6'], { lo: 38, ...F, ...B12 }),
arp(ST.A2, ROLL, { center: 65, ...F, ...B12 }),
pad(ST.A2, { center: 62, mods: '?', ...F, ...B12 }),
guide(ST.A2, 'r:6 x:6?', { center: 86, ...F, ...B12 }),
drums(8, STORE_DR, { last: 'k:2! r:2 R:2 R:2 t:2 th:2' }),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,
};




const NB = {
intro: ['Fm', 'C'],
A: ['Fm', 'Fm', 'Db', 'C', 'Fm', 'Fm', 'Bbm C', 'Fm'],
B: ['Ab', 'Eb', 'Fm', 'C', 'Db', 'Ab', 'Bbm', 'C'],
};
const NIBBLE_A = [
'F5:2! r:2 Ab5:2 r:2 C6:2. C6:2. Db6:2 C6:2', 'Ab5:2 G5:2 F5:2 r:2 C6:4 r:4', 'Db6:2! r:2 F6:2 r:2 Ab6:2. Ab6:2. G6:2 F6:2', 'E6:2 G6:2 E6:2 C6:2 G5:8',
'F5:2! r:2 Ab5:2 r:2 C6:2. C6:2. Db6:2 C6:2', 'F6:2 Eb6:2 C6:2 Ab5:2 F5:4 r:4', 'Db6:2 Bb5:2 F5:2 Bb5:2 C6:2 E6:2 G6:4', 'F6:4! r:2 C6:2 F5:4 r:4',
];

const NIBBLE_B = [
'Ab5:2! C6:2 Eb6:4 C6:4 Ab5:4', 'G5:2 Bb5:2 Eb6:4 Bb5:4 G5:4', 'F5:2 Ab5:2 C6:4 F6:4 C6:4', 'E6:2 C6:2 G5:4 C6:8',
'F6:2 Db6:2 Ab5:4 Db6:4 F6:4', 'Eb6:2 C6:2 Ab5:4 C6:4 Eb6:4', 'Db6:2 F6:2 Bb5:4 Db6:4 F6:4', 'G6:4 E6:4 C6:2 G5:2 C6:4',
];

export const MUNCH = '0:1 1:1 0:1 1:1 r:4 0:1 1:1 0:1 1:1 r:4';
const NIBBLE_DR = 'k:2! sh:2 s:2 sh:2 k:2 k:2 s:2 sh:2';

const c13Nibble = {
bpm: 148, bar: 16, reverb: 0.24, fill: 0, night: {},
parts: [
{ i: 'lead', v: 0.055, role: 'lead' },
{ i: 'bass', v: 0.18, role: 'bass' },

{ i: 'marimba', v: 0.05, role: 'harmony', minIntensity: 0, pan: -0.25 },

{ i: 'pluck', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0.25 },
{ i: 'strings', v: 0.024, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.34, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 G5:2 r:2 C6:2 E6:2',
bassLine(NB.intro, '1:2! r:2 1:2 8:2 r:2 1:2 5:2 r:2', { lo: 36, ...F }),
comp(NB.intro, 'r:2 l:2. r:2 l:2. r:2 l:2. r:2 l:2.', { center: 64, ...F }),
arp(NB.intro, MUNCH, { center: 67, ...F }),
pad(NB.intro, { center: 60, mods: '?', ...F }),
drums(2, NIBBLE_DR, { last: FILL }),
],
A: [
bars(NIBBLE_A),
bassLine(NB.A, '1:2! r:2 1:2 8:2 r:2 1:2 5:2 r:2', { lo: 36, ...F }),
comp(NB.A, 'r:2 l:2. r:2 l:2. r:2 l:2. r:2 l:2.', { center: 64, ...F }),
arp(NB.A, MUNCH, { center: 67, ...F }),
pad(NB.A, { center: 60, mods: '?', ...F }),
drums(8, NIBBLE_DR, { first: 'c:2! sh:2 s:2 sh:2 k:2 k:2 s:2 sh:2', last: FILL }),
],
B: [
bars(NIBBLE_B),
bassLine(NB.B, '1:2! 8:2 1:2 8:2 1:2 8:2 5:2 8:2', { lo: 36, ...F }),
comp(NB.B, 'l:2! r:2 l:2. r:2 l:2 r:2 l:2. r:2', { center: 64, ...F }),
arp(NB.B, ['r:4 0:2? 1:2? 2:2? r:2 r:4', '0:1 1:1 2:1 3:1 r:4 2:1 3:1 4:1 5:1 r:4'], { center: 72, ...F }),
pad(NB.B, { center: 62, mods: '?', ...F }),
drums(8, 'k:2! sh:2 s:2 k:2 r:2 k:2 s:2 sh:2', { last: 'k:2! r:2 s:2 r:2 s:1 s:1 s:1 s:1 th:1 th:1 tl:1 tl:1' }),
],
},
form: ['intro', 'A', 'B'],
loopFrom: 1,

pinch: { n: 'F7:2 Gb7:2 F7:2 C7:2 F7:2 Gb7:2 F7:2 Ab7:2', i: 'chip_arp', v: 0.035 },
};











const GR = {
intro: ['Em', 'B'],
A: ['Em', 'Em', 'C', 'B', 'Em', 'Em', 'Am B', 'Em'],
B: ['C', 'D', 'G', 'Em', 'C', 'D', 'B', 'B'],
C: ['Em', 'C', 'Am', 'B', 'Em', 'C', 'Am', 'B'],
A2: ['Em', 'Em', 'C', 'B', 'Em', 'Em', 'Am B', 'Em'],
sniff: ['Em'],
};
const GRINCHO_A = [
'E5:2! r:2 E5:2. G5:2. B5:4 A#5:2 B5:2', 'C6:2 B5:2 A5:2 G5:2 E5:8', 'E6:2! r:2 E6:2. C6:2. G5:4 F#5:2 G5:2', 'F#5:2 A5:2 B5:2 D#6:2 F#6:4 D#6:4',
'E5:2! r:2 E5:2. G5:2. B5:4 A#5:2 B5:2', 'G5:2 B5:2 E6:2 G6:2 E6:4 B5:4', 'C6:2 A5:2 E5:2 A5:2 B5:2 D#6:2 F#6:4', 'E6:4! B5:2. G5:2. E5:4 r:4',
];

const GRINCHO_B = [
'C6:4! E6:4 G6:6 E6:2', 'D6:4 F#6:4 A6:6 F#6:2', 'G6:4 D6:4 B5:4 G5:4', 'E5:4 G5:4 B5:8',
'C6:4! E6:4 G6:6 E6:2', 'D6:4 F#6:4 A6:4 F#6:4', 'B5:4 D#6:4 F#6:4 D#6:4', 'F#6:2 E6:2 D#6:2 C6:2 B5:8',
];

const GRINCHO_C = [
'E5:4! G5:4 B5:4 C6:2 B5:2', 'C6:8 G5:4 E5:4', 'A5:4 C6:4 E6:4 D6:2 C6:2', 'B5:12 r:4',
'E5:4! G5:4 B5:4 C6:2 B5:2', 'E6:8 C6:4 G5:4', 'A5:4 C6:4 E6:4 C6:4', 'B5:8 F#5:4 D#5:4',
];
const GRINCHO_A2 = [...GRINCHO_A.slice(0, 6), 'C6:2 A5:2 E5:2 A5:2 B5:2 F#5:2 D#5:4', 'E5:4! G5:2. B5:2. E6:4 r:4'];

export const SNIFF = 'B5:3! A#5:1 B5:4 G5:2 E5:6';
export const GRINCHO_SAD_FORM = ['sniff', 'sC', 'sA', 'sB', 'sA2'];
const GR_BASS = '1:4! 5:2. 8:2. 1:4 5:4';
const RUN_BASS = '1:2! 1:2 8:2 1:2 5:2 1:2 8:2 1:2';
const GR_DR = 'k:4! sh:2? k:2 s:4 sh:2? sh:2?';
const SAD_DR = 'k:2! k:2 s:2 k:2 k:2 k:2 s:2 tl:1 tl:1';

const ECHO = 'r:4 2:2? 1:2? r:4 3:2? 2:2?';


function grSec(prog, mel, { sad = false, bassPat, first, last, organ, food, echo, dr } = {}) {
return [
bars(mel),
bassLine(prog, bassPat || (sad ? RUN_BASS : GR_BASS), { lo: 35, ...S }),
organ ? pad(prog, { center: 60, mods: '?', ...S }) : comp(prog, 'r:2 x:2. r:2 x:2. r:2 x:2. r:2 x:2.', { center: 60, ...S }),
arp(prog, food || '0:2 2:2 1:2 2:2 0:2 2:2 1:2 2:2', { center: 67, ...S }),
echo === false ? rest(prog.length) : arp(prog, echo || ECHO, { center: 84, ...S }),
drums(prog.length, dr || (sad ? SAD_DR : GR_DR), { first, last: last || FILL }),
];
}
const LONELY = { bassPat: '1:8! 5:8', organ: true, food: '0:4 1:4 2:4 1:4', echo: 'r:4 2:4? r:4 1:4?', dr: 'k:4? r:4 R:4? r:4' };

const c13Grincho = {
bpm: 150, bar: 16, reverb: 0.28, fill: 0, night: {},
parts: [

{ i: 'saw_lead', v: 0.07, role: 'lead' },
{ i: 'bass', v: 0.17, role: 'bass' },

{ i: 'organ', v: 0.022, role: 'harmony', minIntensity: 0, pan: -0.2 },

{ i: 'pluck', v: 0.045, role: 'harmony', minIntensity: 0, pan: 0.2 },

{ i: 'musicbox', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.32, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 B4:2 r:2 D#5:2 F#5:2',
bassLine(GR.intro, '1:4! r:4 1:4 r:4', { lo: 35, ...S }),
comp(GR.intro, 'r:2 x:2. r:2 x:2. r:2 x:2. r:2 x:2.', { center: 60, ...S }),
arp(GR.intro, ['r:8 0:2 2:2 1:2 2:2', '0:2 2:2 1:2 2:2 0:2 2:2 1:2 2:2'], { center: 67, ...S }),
rest(2),
drums(2, 'k:4! r:4 s:4 r:4', { last: FILL }),
],
A: grSec(GR.A, GRINCHO_A, { echo: false, first: 'c:4! sh:2? k:2 s:4 sh:2? sh:2?' }),
B: grSec(GR.B, GRINCHO_B, { echo: false, bassPat: '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', dr: 'k:2! k:2 s:4 k:2 k:2 s:2 tl:1 tl:1' }),
C: grSec(GR.C, GRINCHO_C, { ...LONELY, last: 'k:4? r:4 s:2 s:2 t:2 th:2' }),
A2: grSec(GR.A2, GRINCHO_A2, { echo: false, bassPat: [...Array(7).fill(GR_BASS), '1:4! 5:4 1:4 r:4'] }),

sniff: [
SNIFF,
bassLine(GR.sniff, '1:16', { lo: 35, ...S }),
pad(GR.sniff, { center: 60, mods: '?', ...S }),
arp(GR.sniff, '0:4? 1:4? 2:4? r:4', { center: 67, ...S }),
arp(GR.sniff, 'r:4 2:4? r:4 1:4?', { center: 84, ...S }),
'tl:4 r:4 tl:2 r:2 t:2 th:2',
],

sC: grSec(GR.C, GRINCHO_C, { sad: true, organ: true, food: '0:2 1:2 2:2 1:2 0:2 1:2 2:2 1:2', echo: 'r:4 2:2? 1:2? r:4 2:2? 3:2?', dr: 'k:4! r:2 k:2 s:4 r:2 k:2', first: 'c:4! r:2 k:2 s:4 r:2 k:2' }),
sA: grSec(GR.A, GRINCHO_A, { sad: true }),
sB: grSec(GR.B, GRINCHO_B, { sad: true }),
sA2: grSec(GR.A2, GRINCHO_A2, { sad: true }),
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,

phases: [
{ transpose: 0, tempo: 1 },
{ transpose: 0, tempo: 1.04, form: GRINCHO_SAD_FORM, loopFrom: 1 },
{ transpose: 1, tempo: 1.08, form: GRINCHO_SAD_FORM, loopFrom: 1 },
],

pinch: { n: 'E7:2 F7:2 E7:2 B6:2 E7:2 F7:2 E7:2 G7:2', i: 'chip_arp', v: 0.035 },
};






const FE = {
intro: ['A', 'E'],
A: ['A', 'E', 'F#m', 'D', 'A', 'C#m', 'D E', 'A'],
B: ['E', 'B', 'C#m', 'A', 'D', 'A', 'Bm E', 'A'],
};
const FEAST_A = [
'A5:4! C#6:4 E6:2 F#6:2 E6:4', 'E6:6 D6:2 B5:8', 'C#6:4 A5:4 F#5:4 A5:4', 'A5:6 F#5:2 D5:8',
'A5:4! C#6:4 E6:2 F#6:2 E6:4', 'G#6:6 E6:2 C#6:8', 'D6:4 F#6:4 E6:4 G#5:4', 'A5:12 r:4',
];
const FEAST_B = [
'E5:4! G#5:4 B5:2 C#6:2 B5:4', 'D#6:6 C#6:2 B5:8', 'C#6:4 E6:4 G#6:4 E6:4', 'E6:6 C#6:2 A5:8',
'A5:4! E6:4 F#6:8', 'E6:6 C#6:2 A5:8', 'B5:4 D6:4 E6:4 G#6:4', 'A6:16!',
];

export const BOUNCE = '0:2 1:2 2:2 3:2 2:2 1:2 2:2 3:2';

const c13Feast = {
bpm: 84, bar: 16, once: true, reverb: 0.45, night: {},
parts: [
{ i: 'soft_lead', v: 0.12, role: 'lead' },
{ i: 'bass', v: 0.15, role: 'bass' },
{ i: 'strings', v: 0.034, role: 'harmony', minIntensity: 0, pan: -0.2 },

{ i: 'marimba', v: 0.045, role: 'harmony', minIntensity: 0, pan: 0.2 },

{ i: 'bell', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.22, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 E5:4 G#5:4',
bassLine(FE.intro, '1:16', { lo: 33, ...S }),
pad(FE.intro, { center: 62, mods: '?', ...S }),
arp(FE.intro, ['0:2? 1:2? 2:2? 3:2? 4:2? 3:2? 4:2? 5:2?', '0:2? 1:2? 2:2? 3:2? 4:4? r:4'], { center: 67, ...S }),
arp(FE.intro, ['r:16', 'r:8 2:4? 4:4?'], { center: 81, ...S }),
drums(2, 'r:16', { last: 'r:8 sh:4? sh:4?' }),
],
A: [
bars(FEAST_A),
bassLine(FE.A, '1:8 5:8', { lo: 33, ...S }),
pad(FE.A, { center: 62, mods: '?', ...S }),
arp(FE.A, BOUNCE, { center: 67, ...S }),
arp(FE.A, ['r:12 4:4?', 'r:16'], { center: 81, ...S }),
drums(8, 'k:4? r:4 sh:4? r:4', { last: 'k:4? r:4 sh:2? sh:2? sh:2? sh:2?' }),
],

B: [
bars(FEAST_B),
bassLine(FE.B, [...Array(7).fill('1:4! 5:4 8:4 5:4'), '1:16'], { lo: 33, ...S }),
pad(FE.B, { center: 64, mods: '?', ...S }),
`${arp(FE.B.slice(0, 7), BOUNCE, { center: 67, ...S })} ${arp(FE.B.slice(7), '0:2 1:2 2:2 3:2 4:2 5:2 6:4', { center: 67, ...S })}`,
`${arp(FE.B.slice(0, 7), 'r:2 2:2? 1:2? 3:2? r:2 4:2? 3:2? 5:2?', { center: 81, ...S })} ${arp(FE.B.slice(7), '0:2? 1:2? 2:2? 3:2? 4:8?', { center: 81, ...S })}`,
drums(8, 'k:4 sh:2? sh:2? R:4? sh:2? sh:2?', { last: 'k:4 r:12' }),
],
},
form: ['intro', 'A', 'B'],
};

for (const tr of [c13Title, c13Harvest, c13Store, c13Nibble, c13Grincho, c13Feast]) tr.ch = oldView(tr);


export const C13A_LINES = {
titleA: TITLE_A, titleB: TITLE_B, titleEnd: TITLE_END,
harvestA: HARVEST_A, harvestB: HARVEST_B, harvestC: HARVEST_C, harvestA2: HARVEST_A2,
storeA: STORE_A, storeB: STORE_B, storeC: STORE_C, storeA2: STORE_A2,
nibbleA: NIBBLE_A, nibbleB: NIBBLE_B,
grinchoA: GRINCHO_A, grinchoB: GRINCHO_B, grinchoC: GRINCHO_C, grinchoA2: GRINCHO_A2,
feastA: FEAST_A, feastB: FEAST_B,
};
export const C13A_CHORDS = { title: TI, harvest: HV, store: ST, nibble: NB, grincho: GR, feast: FE };


export const C13A_TRACKS = {
c13_title: c13Title,
c13_harvest: c13Harvest,
c13_store: c13Store,
c13_nibble: c13Nibble,
c13_grincho: c13Grincho,
c13_feast: c13Feast,
};
export const C13A_IDS = Object.keys(C13A_TRACKS);
