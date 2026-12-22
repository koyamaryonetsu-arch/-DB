

















import { C9A_TOOLS } from './audio-c9a.js?v=9507974a6014';
import { C9C_TOOLS } from './audio-c9c.js?v=9507974a6014';
import { C9D_SONG } from './audio-c9d.js?v=9507974a6014';

const { SHARP, FLAT, bassLine, comp, arp, pad, drums, rest, bars, oldView } = C9A_TOOLS;
const { shift } = C9C_TOOLS;
const F = { sp: FLAT };
const S = { sp: SHARP };
const F12 = { sp: FLAT, bar: 12 };






const SB = 12;
const SEA = {
intro: ['Eb', 'F'],
A: ['Eb', 'F', 'Cm', 'Ab', 'Eb', 'F', 'Ab', 'Bb'],
B: ['Cm', 'Ab', 'Eb', 'Bb', 'Cm', 'Ab', 'F', 'Bb'],
C: ['Ab', 'Gm', 'Fm', 'Bb', 'Gb', 'Ab', 'F', 'Bb'],
A2: ['Eb', 'F', 'Cm', 'Ab', 'Eb', 'F', 'Ab Bb', 'Eb'],
};
const SEA_A = [
'G5:4! F5:2 G5:4 Bb5:2', 'A5:6! C6:4 A5:2', 'G5:4! Eb5:2 G5:4 C6:2', 'Bb5:6! Ab5:6',
'G5:4! F5:2 G5:4 Bb5:2', 'C6:4! A5:2 F5:4 A5:2', 'Eb6:6! C6:4 Ab5:2', 'F5:12!',
];
const SEA_B = [
'Eb6:6! D6:4 C6:2', 'C6:6! Bb5:4 Ab5:2', 'Bb5:4! G5:2 Bb5:4 Eb6:2', 'D6:12!',
'Eb6:6! G6:4 F6:2', 'Eb6:6! C6:4 Ab5:2', 'A5:4! C6:2 F6:4 Eb6:2', 'D6:6! C6:4 Bb5:2',
];
const SEA_C = [
'C6:12!', 'Bb5:6! D6:6', 'Ab5:6! C6:4 Ab5:2', 'D6:12!',
'Bb5:6! Db6:4 Bb5:2', 'C6:6! Eb6:4 C6:2', 'C6:4! A5:2 F5:4 A5:2', 'Bb5:4! C6:2 D6:6',
];
const SEA_A2 = [...SEA_A.slice(0, 7), 'Eb6:12!'];

const ROCK = '0:2 1:2 2:2 3:2 2:2 1:2';

const TWINKLE = 'r:4 4:1? r:3 r:2 5:1? r:1';
const TWINKLE2 = 'r:2 4:1? r:1 5:1? r:3 3:1? r:3';

const SWELL = ['tl:2? r:4 sh:2? sh:2? sh:2?', 'r:6 sh:2? sh:2? sh:2?'];

const c11aSea = {
bpm: 84, bar: SB, reverb: 0.5, fill: 0, night: {},
parts: [
{ i: 'soft_lead', v: 0.1, role: 'lead' },
{ i: 'bass', v: 0.14, role: 'bass' },

{ i: 'pluck', v: 0.04, role: 'harmony', minIntensity: 0, pan: -0.25 },
{ i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.2 },

{ i: 'musicbox', v: 0.035, role: 'harmony', minIntensity: 0, pan: 0.1 },
{ drums: true, v: 0.24, minIntensity: 0 },
],
sections: {
intro: [
'r:12 r:6 C5:4 F5:2',
bassLine(SEA.intro, '1:12', { lo: 39, ...F12 }),
arp(SEA.intro, ROCK, { center: 64, ...F12 }),
pad(SEA.intro, { center: 60, mods: '?', ...F12 }),
arp(SEA.intro, ['r:12', TWINKLE], { center: 76, ...F12 }),
drums(2, 'r:12', { last: 'r:6 sh:2? sh:2? sh:2?' }),
],
A: [
bars(SEA_A),
bassLine(SEA.A, '1:6! 5:6', { lo: 39, ...F12 }),
arp(SEA.A, ROCK, { center: 64, ...F12 }),
pad(SEA.A, { center: 60, mods: '?', ...F12 }),
arp(SEA.A, [TWINKLE, 'r:12'], { center: 76, ...F12 }),
drums(8, SWELL),
],

B: [
bars(SEA_B),
bassLine(SEA.B, '1:6! 5:4 8:2', { lo: 39, ...F12 }),
arp(SEA.B, '0:2 1:2 2:2 3:2 4:2 3:2', { center: 66, ...F12 }),
pad(SEA.B, { center: 62, ...F12 }),
arp(SEA.B, TWINKLE, { center: 76, ...F12 }),
drums(8, SWELL, { last: 'tl:2? r:4 tl:2? t:2? th:2?' }),
],

C: [
bars(SEA_C),
bassLine(SEA.C, '1:12!', { lo: 39, ...F12 }),
arp(SEA.C, '0:2 2:2 1:2 3:2 2:2 1:2', { center: 64, ...F12 }),
pad(SEA.C, { center: 60, mods: '?', ...F12 }),
arp(SEA.C, TWINKLE2, { center: 76, ...F12 }),
drums(8, ['r:6 sh:2? r:4', 'tl:2? r:10']),
],
A2: [
bars(SEA_A2),
bassLine(SEA.A2, '1:6! 5:6', { lo: 39, ...F12 }),
arp(SEA.A2, ROCK, { center: 64, ...F12 }),
pad(SEA.A2, { center: 60, mods: '?', ...F12 }),
arp(SEA.A2, [TWINKLE, TWINKLE2], { center: 76, ...F12 }),
drums(8, SWELL, { last: 'tl:2? r:4 sh:2? sh:2? sh:2?' }),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,
};





const ISL = {
intro: ['A', 'D'],
A: ['A', 'D', 'A', 'E', 'F#m', 'D', 'Bm', 'E'],
B: ['D', 'C#m', 'Bm', 'A', 'D', 'E', 'F#m', 'E'],
A2: ['A', 'D', 'A', 'E', 'F#m', 'D', 'Bm E', 'A'],
};
const ISLE_A = [
'E5:4! A5:4 B5:4 C#6:4', 'A5:8! F#5:4 E5:4', 'E5:4! A5:4 C#6:4 E6:4', 'D6:4! C#6:4 B5:8',
'C#6:6! B5:2 A5:8', 'F#5:4! A5:4 C#6:8', 'D6:4! C#6:4 B5:4 A5:4', 'B5:12! r:4',
];
const ISLE_B = [
'F#6:4! E6:4 D6:8', 'E6:4! C#6:4 G#5:8', 'F#5:4! B5:4 D6:4 C#6:4', 'C#6:12! r:4',
'A5:4! D6:4 F#6:4 E6:4', 'G#6:6! F#6:2 E6:8', 'C#6:4! A5:4 F#5:4 A5:4', 'B5:8! G#5:4 E5:4',
];
const ISLE_A2 = [...ISLE_A.slice(0, 7), 'A5:12! r:4'];

const THINK = '0:2 2:2 1:2 3:2 0:2 2:2 1:2 3:2';

const CON_STAR = 'r:2 4:1? r:3 3:1? r:3 r:2 5:1? r:3';
const ISLE_DR = 'tl:4? sh:2? r:2 R:2? r:2 sh:2? r:2';

export const CON_INTENSITY = [0, 0.5, 1];

const c11aIsle = {
bpm: 84, bar: 16, reverb: 0.45, fill: 0, night: {},
parts: [
{ i: 'flute', v: 0.1, role: 'lead', minIntensity: 0 },
{ i: 'bass', v: 0.14, role: 'bass', minIntensity: 0 },
{ i: 'pluck', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.25 },

{ i: 'musicbox', v: 0.04, role: 'harmony', minIntensity: 0.5, pan: 0.3 },

{ i: 'strings', v: 0.028, role: 'harmony', minIntensity: 1, pan: -0.05 },
{ drums: true, v: 0.24, minIntensity: 1 },
],
sections: {
intro: [
'r:16 r:8 A4:4 E5:4',
bassLine(ISL.intro, '1:16', { lo: 40, ...S }),
arp(ISL.intro, THINK, { center: 66, ...S }),
arp(ISL.intro, ['r:16', CON_STAR], { center: 76, ...S }),
pad(ISL.intro, { center: 62, mods: '?', ...S }),
drums(2, 'r:16', { last: 'r:8 R:2? r:2 R:2? r:2' }),
],
A: [
bars(ISLE_A),
bassLine(ISL.A, '1:8! 5:8', { lo: 40, ...S }),
arp(ISL.A, THINK, { center: 66, ...S }),
arp(ISL.A, CON_STAR, { center: 76, ...S }),
pad(ISL.A, { center: 62, mods: '?', ...S }),
drums(8, ISLE_DR),
],

B: [
bars(ISLE_B),
bassLine(ISL.B, '1:8! 5:4 1:4', { lo: 40, ...S }),
arp(ISL.B, '0:2 1:2 2:2 3:2 2:2 1:2 0:2 2:2', { center: 68, ...S }),
arp(ISL.B, 'r:2 5:1? r:3 4:1? r:3 r:2 3:1? r:1 4:1? r:1', { center: 76, ...S }),
pad(ISL.B, { center: 64, mods: '?', ...S }),
drums(8, ISLE_DR, { last: 'tl:4? sh:2? r:2 tl:2? r:2 th:2? r:2' }),
],
A2: [
bars(ISLE_A2),
bassLine(ISL.A2, '1:8! 5:8', { lo: 40, ...S }),
arp(ISL.A2, THINK, { center: 66, ...S }),
arp(ISL.A2, CON_STAR, { center: 76, ...S }),
pad(ISL.A2, { center: 62, mods: '?', ...S }),
drums(8, ISLE_DR),
],
},
form: ['intro', 'A', 'B', 'A2'],
loopFrom: 1,
};





const PR = {
intro: ['F', 'C'],
A: ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb', 'C'],
B: ['Bb', 'F', 'Gm', 'Dm', 'Bb', 'Am', 'Gm', 'C'],
A2: ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb C', 'F'],
};
const PERCH_A = [
'A5:4! C6:4 A5:4', 'F5:8! D5:4', 'D6:4! C6:4 Bb5:4', 'G5:8! E5:4',
'A5:4! C6:4 F6:4', 'E6:4! D6:4 C6:4', 'D6:4! Bb5:4 G5:4', 'C6:8! r:4',
];
const PERCH_B = [
'F6:6! D6:2 Bb5:4', 'C6:8! A5:4', 'Bb5:4! D6:4 G6:4', 'F6:8! r:4',
'D6:4! F6:4 D6:4', 'C6:4! E6:4 A5:4', 'Bb5:6! A5:2 G5:4', 'G5:4! C6:4 E6:4',
];
const PERCH_A2 = [...PERCH_A.slice(0, 7), 'F5:8! r:4'];
const WALTZ = 'r:4 x:4? x:4?';

const LAMP = ['r:6 4:2? r:4', 'r:12'];
const PERCH_DR = 'tl:4? sh:4? sh:4?';

const c11aPerch = {
bpm: 88, bar: 12, reverb: 0.36, fill: 0, night: {},
parts: [
{ i: 'flute', v: 0.1, role: 'lead' },
{ i: 'bass', v: 0.14, role: 'bass' },

{ i: 'pluck', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.2 },
{ i: 'strings', v: 0.026, role: 'harmony', minIntensity: 0, pan: 0.25 },

{ i: 'bell', v: 0.035, role: 'harmony', minIntensity: 0, pan: -0.05 },
{ drums: true, v: 0.2, minIntensity: 0 },
],
sections: {
intro: [
'r:12 r:4 C5:4 F5:4',
bassLine(PR.intro, '1:4! r:4 5:4', { lo: 41, ...F12 }),
comp(PR.intro, WALTZ, { center: 64, ...F12 }),
pad(PR.intro, { center: 60, mods: '?', ...F12 }),
arp(PR.intro, LAMP, { center: 80, ...F12 }),
drums(2, 'r:12', { last: 'r:4 sh:4? sh:4?' }),
],
A: [
bars(PERCH_A),
bassLine(PR.A, '1:4! r:4 5:4', { lo: 41, ...F12 }),
comp(PR.A, WALTZ, { center: 64, ...F12 }),
pad(PR.A, { center: 60, mods: '?', ...F12 }),
arp(PR.A, LAMP, { center: 80, ...F12 }),
drums(8, PERCH_DR),
],

B: [
bars(PERCH_B),
bassLine(PR.B, '1:4! r:4 5:4', { lo: 41, ...F12 }),
arp(PR.B, 'r:4 1:2? 2:2? 3:2? 2:2?', { center: 66, ...F12 }),
pad(PR.B, { center: 62, mods: '?', ...F12 }),
arp(PR.B, ['r:6 4:2? r:4', 'r:6 3:2? r:2 5:2?'], { center: 80, ...F12 }),
drums(8, PERCH_DR, { last: 'tl:4? tl:4? sh:4?' }),
],
A2: [
bars(PERCH_A2),
bassLine(PR.A2, '1:4! r:4 5:4', { lo: 41, ...F12 }),
comp(PR.A2, WALTZ, { center: 64, ...F12 }),
pad(PR.A2, { center: 60, mods: '?', ...F12 }),
arp(PR.A2, LAMP, { center: 80, ...F12 }),
drums(8, PERCH_DR, { last: 'tl:4? r:8' }),
],
},
form: ['intro', 'A', 'B', 'A2'],
loopFrom: 1,
};



export const CONST_STARS = ['D6', 'F#6', 'A6', 'D7'];
const c11aConst = {
bpm: 132, bar: 16, once: true, reverb: 0.45, night: {},
parts: [
{ i: 'flute', v: 0.1, role: 'lead' },
{ i: 'bass', v: 0.14, role: 'bass' },

{ i: 'bell', v: 0.045, role: 'harmony', minIntensity: 0, pan: 0.1 },

{ i: 'pluck', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.25 },
{ i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.15 },
{ drums: true, v: 0.24, minIntensity: 0 },
],
sections: {
S: [
'r:16 A5:2! B5:2 D6:2 E6:2 F#6:4! A6:4 D6:12! r:4',
bassLine(['D', 'A', 'D'], ['1:16', '1:16', '1:12! r:4'], { lo: 38, ...S }),
`${CONST_STARS.map((n) => `r:2 ${n}:2!`).join(' ')} r:16 D7:8? r:8`,
`r:16 ${arp(['A'], '0:1 1:1 2:1 3:1 4:1 5:1 6:1 7:1 r:8', { center: 66, ...S })} ${arp(['D'], '0:2 1:2 2:2 3:2 4:4? r:4', { center: 66, ...S })}`,
`r:16 r:16 ${pad(['D'], { center: 62, ...S })}`,
'R:2? r:2 R:2? r:2 R:2? r:2 R:2? r:2 r:8 t:2? th:2 th:2 th:2 c:4! r:12',
],
},
form: ['S'],
};





const LA = {
intro: ['Ab', 'Bb'],
R: ['Eb', 'Cm', 'Ab', 'Bb'],
S: ['Ab', 'Bb', 'Gm', 'Cm'],
F: ['Ab Bb', 'Eb'],
};

export const LAUNCH_SONG = C9D_SONG.phrases[0].slice(0, 2).map((b) => shift(b, 3));
const LAUNCH_R = [...LAUNCH_SONG, 'Ab5:4! C6:4 Eb6:4 F6:4', 'G6:4! F6:4 D6:4 Bb5:4'];
const LAUNCH_S = ['C6:6! Eb6:2 Ab6:8', 'G6:4! F6:4 D6:4 F6:4', 'G6:6! D6:2 Bb5:8', 'Eb6:4! D6:4 C6:4 G5:4'];
const LAUNCH_F = ['Ab5:4! C6:4 D6:4 F6:4', 'G6:12! r:4'];

export const LAUNCH_LAST_CHORD = LA.F.at(-1);
const c11aLaunch = {
bpm: 120, bar: 16, once: true, reverb: 0.45, night: {},
parts: [
{ i: 'flute', v: 0.11, role: 'lead' },
{ i: 'bass', v: 0.15, role: 'bass' },
{ i: 'strings', v: 0.032, role: 'harmony', minIntensity: 0, pan: -0.2 },
{ i: 'pluck', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0.25 },
{ i: 'bell', v: 0.04, role: 'harmony', minIntensity: 0, pan: -0.05 },
{ drums: true, v: 0.32, minIntensity: 0 },
],
sections: {

intro: [
'r:16 r:8 Bb4:4! Eb5:4',
bassLine(LA.intro, '1:16', { lo: 39, ...F }),
pad(LA.intro, { center: 60, mods: '?', ...F }),
arp(LA.intro, ['0:2 1:2 2:2 3:2 4:2 3:2 2:2 1:2', '0:1 1:1 2:1 3:1 4:1 5:1 6:1 7:1 r:8'], { center: 64, ...F }),
'Eb6:2? F6:2? G6:2? Ab6:2? Bb6:2? C7:2? r:4 D7:4! r:12',
drums(2, 'r:8 tl:2? tl:2? t:2? t:2?', { last: 't:1 t:1 t:1 t:1 th:1 th:1 th:1 th:1 s:1 s:1 s:1 s:1 s:1 s:1 s:1 s:1' }),
],

R: [
bars(LAUNCH_R),
bassLine(LA.R, '1:4! 5:4 8:4 5:4', { lo: 39, ...F }),
pad(LA.R, { center: 62, ...F }),
arp(LA.R, '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2', { center: 64, ...F }),
bars(['r:16', 'r:16', 'r:8 Eb7:4? r:4', 'r:8 D7:4? r:4']),
drums(4, 'k:4! h:2 h:2? s:4 h:2 k:2', { first: 'c:4! h:2 h:2? s:4 h:2 k:2', last: 'k:4! h:2 h:2 s:2 s:2 t:2 th:2' }),
],

S: [
bars(LAUNCH_S),
bassLine(LA.S, '1:2! 1:2 8:2 1:2 5:2! 1:2 8:2 1:2', { lo: 39, ...F }),
pad(LA.S, { center: 64, ...F }),
arp(LA.S, '0:1 1:1 2:1 3:1 4:1 3:1 2:1 1:1 0:1 1:1 2:1 3:1 4:1 5:1 4:1 3:1', { center: 66, ...F }),
bars(['C7:4? r:12', 'r:8 F6:4? Bb6:4?', 'G6:4? r:12', 'r:8 Eb7:4? r:4']),
drums(4, 'k:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2', { first: 'c:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2', last: 'k:2! h:2 s:2 h:2 tl:2 t:2 th:2 s:2' }),
],

F: [
bars(LAUNCH_F),
bassLine(LA.F, ['1:4! 5:4 1:4! 5:4', '1:12! r:4'], { lo: 39, ...F }),
pad(LA.F, { center: 62, ...F }),
arp(LA.F, ['0:2 1:2 2:2 3:2 0:2 1:2 2:2 3:2', '0:2 1:2 2:2 3:2 4:2 5:2? r:4'], { center: 66, ...F }),
'r:8 Bb6:4? D7:4? Eb7:8? r:8',
drums(2, 's:1 s:1 s:1 s:1 s:1 s:1 s:1 s:1 tl:2! t:2 th:2 c:2!', { last: 'c:4! r:12' }),
],
},
form: ['intro', 'R', 'S', 'F'],
};





const BS = {
intro: ['Cm', 'G'],
A: ['Cm', 'Ab', 'Fm', 'G', 'Cm', 'Ab', 'Bb', 'G'],
B: ['Eb', 'Bb', 'Cm', 'G', 'Ab', 'Eb', 'F', 'G'],
C: ['Cm', 'Cm', 'Ab', 'Ab', 'Fm', 'Fm', 'G', 'G'],
};
const BEAST_A = [
'G5:2! G5:2 C6:2 Eb6:2 D6:4! C6:4', 'Eb6:6! C6:2 Ab5:8!', 'F5:2! Ab5:2 C6:2 F6:2 Eb6:4! C6:4', 'D6:6! B5:2 G5:8!',
'G5:2! G5:2 C6:2 Eb6:2 G6:4! F6:4', 'Eb6:4! C6:4 Ab5:4! C6:4', 'D6:4! F6:4 Bb5:4! D6:4', 'B5:8! D6:4 G5:4',
];
const BEAST_B = [
'G6:6! F6:2 Eb6:8!', 'D6:6! C6:2 Bb5:8!', 'C6:4! Eb6:4 G6:4! Eb6:4', 'D6:12! r:4',
'C6:6! Eb6:2 Ab6:8!', 'Bb5:4! Eb6:4 G6:8!', 'A6:6! G6:2 F6:8!', 'G6:4! F6:4 D6:4 B5:4',
];

const BEAST_C = [
'C6:4! G5:4 Eb6:8!', 'D6:4! Eb6:4 C6:8', 'C6:4! Ab5:4 Eb6:8!', 'F6:4! Eb6:4 C6:8',
'C6:4! Ab5:4 F6:8!', 'G6:4! F6:4 Eb6:4 C6:4', 'D6:4! B5:4 G6:8!', 'F6:4! D6:4 B5:4 G5:4',
];
const BEAST_A2 = [...BEAST_A.slice(0, 7), 'B5:4! D6:4 G6:4! F6:4'];

export const THREE_STARS = 'r:2 2:2? 0:2? 1:2? r:2 2:2? 0:2? 1:2?';
const BEAST_DR = 'k:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2';

const c11aBeast = {
bpm: 152, bar: 16, reverb: 0.3, fill: 0, night: {},
parts: [
{ i: 'brass', v: 0.065, role: 'lead' },
{ i: 'bass', v: 0.18, role: 'bass' },

{ i: 'bell', v: 0.045, role: 'harmony', minIntensity: 0, pan: 0.25 },
{ i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0, pan: -0.25 },
{ i: 'musicbox', v: 0.035, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.38, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 G5:4! B5:4',
bassLine(BS.intro, '1:2! 1:2 1:2 1:2 1:2 1:2 1:2 1:2', { lo: 36, ...F }),
arp(BS.intro, THREE_STARS, { center: 84, ...F }),
comp(BS.intro, ['x:2! r:14', 'x:2! r:6 x:2 r:2 x:2 r:2'], { center: 64, ...F }),
rest(2),
drums(2, ['c:4! r:12', 'k:2! s:2 s:2 k:2 s:1 s:1 s:2 t:2 th:2']),
],
A: [
bars(BEAST_A),
bassLine(BS.A, '1:2! 1:2 8:2 1:2 1:2! 1:2 8:2 5:2', { lo: 36, ...F }),
arp(BS.A, THREE_STARS, { center: 84, ...F }),
comp(BS.A, 'x:2! r:6 x:2 r:2 x:2 r:2', { center: 64, ...F }),
rest(8),
drums(8, BEAST_DR, { last: 'k:2! h:2 s:2 h:2 s:1 s:1 s:2 t:2 tl:2' }),
],

B: [
bars(BEAST_B),
bassLine(BS.B, '1:4! 1:2 1:2 5:4 1:2 1:2', { lo: 36, ...F }),
arp(BS.B, THREE_STARS, { center: 86, ...F }),
pad(BS.B, { center: 62, mods: '?', ...F }),
arp(BS.B, 'r:2 4:1? r:1 3:1? r:3 r:2 5:1? r:1 4:1? r:3', { center: 78, ...F }),
drums(8, 'k:4! s:2? h:2 k:2 h:2 s:4', { last: 'k:2! s:2 s:2 k:2 s:1 s:1 s:1 s:1 tl:2 c:2!' }),
],

C: [
bars(BEAST_C),
bassLine(BS.C, '1:4! 1:4 1:4! 1:4', { lo: 36, ...F }),
arp(BS.C, THREE_STARS, { center: 84, ...F }),
pad(BS.C, { center: 62, ...F }),
rest(8),
drums(8, 'k:4! R:4 s:4 R:4', { first: 'c:4! R:4 s:4 R:4', last: 's:1 s:1 s:1 s:1 s:1 s:1 s:1 s:1 tl:2! tl:2 th:2 c:2!' }),
],
A2: [
bars(BEAST_A2),
bassLine(BS.A, '1:2! 1:2 8:2 1:2 5:2! 1:2 8:2 1:2', { lo: 36, ...F }),
arp(BS.A, THREE_STARS, { center: 84, ...F }),
comp(BS.A, 'x:2! r:2 x:2 r:2 x:2 r:2 x:2 r:2', { center: 64, ...F }),
rest(8),
drums(8, BEAST_DR, { first: 'c:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2', last: 'k:2! s:2 s:2 k:2 s:1 s:1 s:1 s:1 tl:2 c:2!' }),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,

pinch: { n: 'C6:2 Db6:2 C6:2 G5:2 C6:2 Db6:2 C6:2 Eb6:2', i: 'chip_arp', v: 0.03 },
};







const PI = {
intro: ['Gm', 'D'],
A: ['Gm', 'F', 'Eb', 'D', 'Gm', 'F', 'Eb', 'D'],
B: ['Bb', 'F', 'Gm', 'D', 'Eb', 'Bb', 'C', 'D'],
C: ['Gm', 'Gm', 'Eb', 'Eb', 'Cm', 'Cm', 'D', 'D'],
A2: ['Gm', 'F', 'Eb', 'D', 'Gm', 'F', 'Eb D', 'Gm'],
};
const PIRATE_A = [
'G5:3! A5:1 Bb5:4 D6:4! G5:4', 'A5:3! Bb5:1 C6:4 F6:4! C6:4', 'Bb5:3! C6:1 Eb6:4 G6:4! Eb6:4', 'F#6:6! E6:2 D6:8!',
'G5:3! A5:1 Bb5:4 D6:4! G6:4', 'F6:3! Eb6:1 D6:4 C6:4! A5:4', 'Bb5:4! G5:4 Eb6:4! C6:4', 'D6:4! A5:4 F#5:4! D5:4',
];
const PIRATE_B = [
'D6:2! r:2 D6:2 r:2 F6:2! r:2 D6:2 r:2', 'C6:2! r:2 C6:2 r:2 A5:2! r:2 F5:2 r:2',
'Bb5:2! A5:2 Bb5:2 B5:2 C6:2! C#6:2 D6:4', 'A6:2! r:6 D6:2! r:6',
'G6:2! r:2 G6:2 r:2 Eb6:2! r:2 Bb5:2 r:2', 'F6:2! r:2 F6:2 r:2 D6:2! r:2 Bb5:2 r:2',

'E6:2! Eb6:2 D6:2 Db6:2 C6:4! G5:4', 'D6:4! F#6:4 A6:4! D6:4',
];
const PIRATE_C = [
'G5:8! Bb5:8', 'A5:8! G5:8', 'G5:8! Bb5:8', 'C6:8! Bb5:8',
'Eb6:8! C6:8', 'G6:8! Eb6:8', 'F#6:8! A6:8', 'D6:4! C6:4 A5:4 F#5:4',
];
const PIRATE_A2 = [...PIRATE_A.slice(0, 6), 'Bb5:4! G5:4 A5:4! F#5:4', 'G5:8! r:4 D5:4'];

export const TICK_TOCK = '2:4! 0:4? 2:4! 0:4?';
const CLOCK = 'R:4! R:4? R:4! R:4?';
const MARCH = 'k:4! s:2 h:2 k:2 k:2 s:4';
const POMPA = 'r:4 x:4 r:4 x:4';

const c11aPirate = {
bpm: 140, bar: 16, reverb: 0.26, fill: 0, night: {},
parts: [
{ i: 'brass', v: 0.065, role: 'lead' },
{ i: 'bass', v: 0.18, role: 'bass' },

{ i: 'marimba', v: 0.06, role: 'harmony', minIntensity: 0, pan: 0.3 },

{ i: 'pluck', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.3 },
{ i: 'strings', v: 0.026, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.34, minIntensity: 0 },

{ drums: true, v: 0.26, minIntensity: 0 },
],
sections: {

intro: [
'r:16 r:8 D5:4! D5:4',
bassLine(PI.intro, ['r:16', '1:4! r:4 1:4! 1:4'], { lo: 38, ...F }),
arp(PI.intro, TICK_TOCK, { center: 76, ...F }),
rest(2),
pad(PI.intro, { center: 60, mods: '?', ...F }),
drums(2, 'r:16', { last: 'r:8 s:2 s:2 s:1 s:1 s:2' }),
drums(2, CLOCK),
],
A: [
bars(PIRATE_A),
bassLine(PI.A, '1:4! 5:4 1:4! 5:4', { lo: 38, ...F }),
arp(PI.A, TICK_TOCK, { center: 76, ...F }),
comp(PI.A, POMPA, { center: 62, ...F }),
rest(8),
drums(8, MARCH, { first: 'c:4! s:2 h:2 k:2 k:2 s:4', last: 'k:4! s:2 s:2 s:1 s:1 s:2 t:2 tl:2' }),
drums(8, CLOCK),
],

B: [
bars(PIRATE_B),
bassLine(PI.B, '1:4! 5:4 1:4! 5:4', { lo: 38, ...F }),
arp(PI.B, TICK_TOCK, { center: 76, ...F }),
comp(PI.B, 'r:4 x:2 r:2 r:4 x:2 r:2', { center: 62, ...F }),
rest(8),
drums(8, 'k:4! s:2? r:2 k:4 s:2? r:2', { last: 's:1 s:1 s:1 s:1 s:2 r:2 tl:2 t:2 th:2 c:2!' }),
drums(8, CLOCK),
],

C: [
bars(PIRATE_C),
bassLine(PI.C, '1:4! r:4 1:4! r:4', { lo: 38, ...F }),
arp(PI.C, TICK_TOCK, { center: 76, ...F }),
rest(8),
pad(PI.C, { center: 58, ...F }),
drums(8, 'k:4! r:4 k:4 r:4', { last: 'k:4! r:4 tl:2 tl:2 t:2 th:2' }),
drums(8, 'R:4! R:4 R:4! R:4'),
],
A2: [
bars(PIRATE_A2),
bassLine(PI.A2, '1:4! 5:4 1:4! 5:4', { lo: 38, ...F }),
arp(PI.A2, TICK_TOCK, { center: 76, ...F }),
comp(PI.A2, POMPA, { center: 62, ...F }),
rest(8),
drums(8, MARCH, { first: 'c:4! s:2 s:2 k:2 k:2 s:2 s:2', last: 'k:4! s:2 s:2 k:2 s:2 c:4!' }),
drums(8, CLOCK),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,

pinch: { n: Array.from({ length: 8 }, () => 'G6:1 D6:1').join(' '), i: 'marimba', v: 0.035 },
};

for (const tr of [c11aSea, c11aIsle, c11aPerch, c11aConst, c11aLaunch, c11aBeast, c11aPirate]) tr.ch = oldView(tr);


export const C11A_LINES = {
seaA: SEA_A, seaB: SEA_B, seaC: SEA_C, isleA: ISLE_A, isleB: ISLE_B, perchA: PERCH_A,
launchR: LAUNCH_R, launchF: LAUNCH_F, beastC: BEAST_C, pirateB: PIRATE_B,
};


export const C11A_TRACKS = {
c11a_sea: c11aSea,
c11a_isle: c11aIsle,
c11a_perch: c11aPerch,
c11a_const: c11aConst,
c11a_launch: c11aLaunch,
c11a_beast: c11aBeast,
c11a_pirate: c11aPirate,
};
export const C11A_IDS = Object.keys(C11A_TRACKS);
