


















import { C9A_TOOLS } from './audio-c9a.js?v=d0c8a3112ff6';
import { SEA_MOTIF } from './audio-c12a.js?v=d0c8a3112ff6';

const { SHARP, FLAT, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView, FILL } = C9A_TOOLS;
const F = { sp: FLAT };
const S = { sp: SHARP };


export const MERMAID_MOTIF = [0, -3, 2, 0];
export const WITCH_MOTIF = [0, -4, 1, 0];
export { SEA_MOTIF };





const SE = {
intro: ['A', 'E'],
A: ['A', 'E', 'F#m', 'D', 'A', 'C#m', 'D E', 'A'],
B: ['D', 'A', 'Bm', 'F#m', 'D', 'E', 'C#m', 'E'],
C: ['F#m', 'D', 'Bm', 'C#', 'F#m', 'D', 'Bm', 'E'],
A2: ['A', 'E', 'F#m', 'D', 'A', 'C#m', 'D E', 'A'],
};
const SEA_A = [
'A5:3! E6:3 F#6:6 E6:2 C#6:2', 'E6:6 D6:2 B5:8', 'C#6:3 F#6:3 A6:6 G#6:2 F#6:2', 'F#6:6 E6:2 D6:4 A5:4',
'A5:3! E6:3 F#6:6 A6:4', 'G#6:6 E6:2 C#6:8', 'D6:4 F#6:4 E6:4 G#6:4', 'A6:12! r:4',
];
const SEA_B = [
'F#6:8 E6:4 D6:4', 'C#6:8 A5:4 E5:4', 'F#5:4 B5:4 D6:8', 'C#6:8 A5:4 F#5:4',
'F#5:4 A5:4 D6:4 F#6:4', 'G#6:8 E6:4 B5:4', 'C#6:8 E6:4 G#6:4', 'F#6:4 E6:4 D6:4 B5:4',
];

const SEA_C = [
'F#5:8 G#5:4 A5:4', 'A5:8 F#5:4 D5:4', 'D5:8 F#5:4 B5:4', 'G#5:8 F5:4 C#6:4',
'C#6:8 B5:4 A5:4', 'F#5:8 A5:4 D6:4', 'F#6:8 E6:4 D6:4', 'G#5:8 B5:4 E6:4',
];
const SEA_A2 = [...SEA_A.slice(0, 6), 'F#6:4 A6:4 G#6:4 B5:4', 'A6:16!'];

export const SEA_SWELL = '0:2 1:2 2:2 3:2 4:2 3:2 2:2 1:2';
const SEA_DR = 'k:4! sh:2? sh:2? s:4 sh:2? sh:2?';

const c12Sea = {
bpm: 112, bar: 16, reverb: 0.32, fill: 0, night: {},
parts: [
{ i: 'saw_lead', v: 0.065, role: 'lead' },
{ i: 'bass', v: 0.15, role: 'bass' },
{ i: 'strings', v: 0.032, role: 'harmony', minIntensity: 0, pan: -0.25 },

{ i: 'pluck', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0.25 },

{ i: 'brass', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.3, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 C#5:4 E5:4',
bassLine(SE.intro, '1:8 5:8', { lo: 38, ...S }),
pad(SE.intro, { center: 62, mods: '?', ...S }),
arp(SE.intro, SEA_SWELL, { center: 66, ...S }),
rest(2),
drums(2, 'k:4! sh:2? sh:2? r:4 sh:2? sh:2?', { last: 'k:4! r:4 tl:2 tl:2 t:2 th:2' }),
],
A: [
bars(SEA_A),
bassLine(SE.A, '1:4! 1:2 5:2 1:4 5:4', { lo: 38, ...S }),
pad(SE.A, { center: 62, mods: '?', ...S }),
arp(SE.A, SEA_SWELL, { center: 66, ...S }),
rest(8),
drums(8, SEA_DR, { first: 'c:4! sh:2? sh:2? s:4 sh:2? sh:2?', last: FILL }),
],

B: [
bars(SEA_B),
bassLine(SE.B, '1:4! 5:4 8:4 5:4', { lo: 38, ...S }),
pad(SE.B, { center: 64, mods: '?', ...S }),
arp(SE.B, '0:2 1:2 2:2 1:2 3:2 2:2 1:2 2:2', { center: 66, ...S }),
guide(SE.B, 'x:8 x:4 x:4', { center: 69, ...S }),
drums(8, 'k:2! sh:2? k:2 sh:2? s:4 sh:2? o:2?', { last: 'k:2! r:2 s:2 r:2 tl:2 tl:2 t:2 th:2' }),
],

C: [
bars(SEA_C),
bassLine(SE.C, '1:6! 1:2 5:8', { lo: 38, ...S }),
pad(SE.C, { center: 60, mods: '?', ...S }),
arp(SE.C, '0:2 2:2 1:2 3:2 2:2 4:2 3:2 1:2', { center: 64, ...S }),
rest(8),
drums(8, 'tl:4! sh:2? sh:2? tl:2 tl:2 t:4', { last: 'tl:2! tl:2 tl:2 t:2 t:2 t:2 th:2 th:2' }),
],
A2: [
bars(SEA_A2),
bassLine(SE.A2, [...Array(7).fill('1:4! 1:2 5:2 1:4 5:4'), '1:16'], { lo: 38, ...S }),
pad(SE.A2, { center: 64, mods: '?', ...S }),
arp(SE.A2, SEA_SWELL, { center: 69, ...S }),
guide(SE.A2, 'x:4 x:4 x:8', { center: 74, ...S }),
drums(8, SEA_DR, { first: 'c:4! sh:2? sh:2? s:4 sh:2? sh:2?', last: 'c:8! tl:2 tl:2 t:2 th:2' }),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,
};






const SL = {
intro: ['Cm', 'G'],
A: ['Cm', 'F', 'Cm', 'Gm', 'Ab', 'Bb', 'F', 'G'],
B: ['Fm', 'Cm', 'Ab', 'Eb', 'Fm', 'Db', 'Bb', 'G'],
A2: ['Cm', 'F', 'Cm', 'Gm', 'Ab', 'Bb', 'F', 'Cm'],
};
const SHELL_A = [
'G5:6! Eb6:2 D6:8', 'C6:6 A5:2 F5:8', 'G5:4 C6:4 Eb6:8', 'D6:6 Bb5:2 G5:8',
'C6:6 Eb6:2 Ab5:8', 'D6:6 F6:2 Bb5:8', 'A5:4 C6:4 F6:8', 'D6:4 B5:4 G5:8',
];
const SHELL_B = [
'Ab5:6 G5:2 F5:8', 'G5:6 Eb5:2 C5:8', 'Eb5:4 Ab5:4 C6:8', 'Bb5:6 G5:2 Eb6:8',
'C6:6 Ab5:2 F6:8', 'F6:6 Eb6:2 Db6:8', 'D6:4 F6:4 Bb5:8', 'B5:8 D6:4 F6:4',
];
const SHELL_A2 = [...SHELL_A.slice(0, 6), 'A5:4 C6:4 D6:4 B5:4', 'C6:12! r:4'];

export const BUBBLE = '1:1? 2:1? 3:1? 4:1?';
const BUBBLES = [`r:4 ${BUBBLE} r:8`, `r:12 ${BUBBLE}`];

const SHELL_VOICE = 'C6:4 Ab5:2 Db6:2 C6:8';

const SHELL_DR = 'tl:2! tl:2? r:4 sh:2? r:2 sh:2? r:2';

export const SHELL_LAYERS = [
{ floor: 1, intensity: 0.4, add: ['flute', 'sub_bass', 'musicbox'] },
{ floor: 2, intensity: 0.55, add: ['drums'] },
{ floor: 3, intensity: 0.7, add: ['pad'] },
{ floor: 4, intensity: 0.85, add: ['bell'] },
];

const c12Shell = {
bpm: 80, bar: 16, reverb: 0.55, fill: 0, night: {},
parts: [
{ i: 'flute', v: 0.1, role: 'lead', minIntensity: 0 },
{ i: 'sub_bass', v: 0.17, role: 'bass', minIntensity: 0 },

{ i: 'musicbox', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.25 },
{ i: 'pad', v: 0.05, role: 'harmony', minIntensity: 0.65, pan: -0.25 },

{ i: 'bell', v: 0.032, role: 'harmony', minIntensity: 0.82, pan: 0.05 },
{ drums: true, v: 0.26, minIntensity: 0.5 },
],
sections: {
intro: [
'r:16 r:8 G4:8',
bassLine(SL.intro, '1:16', { lo: 36, ...F }),
arp(SL.intro, BUBBLES, { center: 74, ...F }),
pad(SL.intro, { center: 60, mods: '?', ...F }),
rest(2),
drums(2, 'tl:2! tl:2? r:12'),
],
A: [
bars(SHELL_A),
bassLine(SL.A, '1:6! 1:2 5:8', { lo: 36, ...F }),
arp(SL.A, BUBBLES, { center: 74, ...F }),
pad(SL.A, { center: 60, mods: '?', ...F }),
guide(SL.A, 'r:4 x:4 r:4 x:4', { center: 77, ...F }),
drums(8, SHELL_DR, { last: 'tl:2! tl:2? r:4 tl:2 tl:2 t:2 t:2' }),
],

B: [
bars(SHELL_B),
bassLine(SL.B, '1:4! 5:4 1:4 8:4', { lo: 36, ...F }),
arp(SL.B, [`r:8 ${BUBBLE} r:4`, `r:4 ${BUBBLE} r:8`], { center: 72, ...F }),
pad(SL.B, { center: 62, mods: '?', ...F }),
`${SHELL_VOICE} ${guide(SL.B.slice(1, 4), 'r:8 x:8', { center: 79, ...F })} ${SHELL_VOICE} ${guide(SL.B.slice(5), 'r:8 x:8', { center: 79, ...F })}`,
drums(8, 'tl:2! tl:2? r:2 sh:2? tl:2 r:2 sh:2? r:2', { last: 'tl:2! tl:2 tl:2 t:2 t:2 t:2 th:2 th:2' }),
],
A2: [
bars(SHELL_A2),
bassLine(SL.A2, [...Array(7).fill('1:6! 1:2 5:8'), '1:12 r:4'], { lo: 36, ...F }),
arp(SL.A2, BUBBLES, { center: 77, ...F }),
pad(SL.A2, { center: 60, mods: '?', ...F }),
guide(SL.A2, 'x:4 r:4 x:4 r:4', { center: 81, ...F }),
drums(8, SHELL_DR, { last: 'tl:2! tl:2? r:12' }),
],
},
form: ['intro', 'A', 'B', 'A2'],
loopFrom: 1,
};







const UZ = {
intro: ['Fm', 'C7'],
A: ['Fm', 'Fm', 'Bbm', 'C7', 'Fm', 'Db', 'Bbm C7', 'Fm'],
B: ['Ab', 'Eb7', 'Ab', 'Db', 'Bbm', 'Eb7', 'Ab', 'C7'],
C: ['Fm', 'Db', 'Bbm', 'C', 'Fm', 'Db', 'Gdim C7', 'C7'],
A2: ['Fm', 'Fm', 'Bbm', 'C7', 'Fm', 'Db', 'Bbm C7', 'Fm'],
};
const UZURA_A = [
'C6:3! Db6:1 C6:2 B5:2 C6:4. r:4', 'Ab5:3 G5:1 Ab5:2 C6:2 F6:4! r:4',
'Db6:3 C6:1 Db6:2 F6:2 Bb5:4. r:4', 'E5:3 F5:1 G5:2 Bb5:2 E6:8',
'C6:3! Db6:1 C6:2 B5:2 C6:2 F6:2 Ab6:4', 'F6:3 Eb6:1 Db6:2 C6:2 Db6:4 Ab5:4',
'Bb5:3 Db6:1 F6:4 E6:4 G5:4', 'F5:4! r:2 C5:2 F5:4. r:4',
];

const UZURA_B = [
'Eb6:2. Eb6:2. C6:2. Ab5:2. Eb6:4 r:4', 'Db6:2. Db6:2. Bb5:2. G5:2. Db6:4 r:4',
'C6:2. Eb6:2. Ab6:6 G6:2 F6:2 Eb6:2', 'F6:4 Db6:4 Ab5:8',
'Bb5:2. Db6:2. F6:4 Eb6:2 Db6:2 C6:4', 'Bb5:4 G5:4 Eb6:4 Db6:4',
'C6:2. C6:2. Ab5:2. Eb5:2. Ab5:4 C6:4', 'Bb5:2. G5:2. E5:2. C5:2. r:8',
];

const UZURA_C = [
'C6:4! Ab5:2 Db6:2 C6:8', 'F6:4 Eb6:2 Db6:2 Ab5:8', 'Bb5:4 Db6:2 F6:2 Gb6:4 F6:2 Db6:2', 'E6:6 Db6:2 C6:8',
'C6:4! Ab5:2 Db6:2 C6:6 F6:2', 'Ab6:4 F6:2 Ab6:2 Db6:8', 'G6:4 F6:2 Db6:2 E6:4 G6:4', 'C6:4 r:2 C5:2 C6:4. r:4',
];
const UZURA_A2 = [...UZURA_A.slice(0, 7), 'F5:4! Ab5:2. C6:2. F6:4! r:4'];

export const HABANERA = '1:3! 5:1 3:2 5:2 1:3 5:1 3:2 5:2';
const TANGO_DR = 'k:3! r:1 R:2 s:2 k:3 h:1 R:2 s:2';

const BIG_RUN = '1:2! 8:2 1:2 8:2 1:2 8:2 5:2 8:2';
const BIG_DR = 'k:2! h:2 s:2 k:2 k:2 h:2 s:2 h:2';
export const UZURA_BIG_FORM = ['gA', 'gB', 'gC', 'gA2'];


function uzuraSec(prog, mel, { big = false, box, last, first, bassLast } = {}) {
const bassPat = big ? BIG_RUN : HABANERA;
return [
bars(mel),
bassLine(prog, bassLast ? [...Array(prog.length - 1).fill(bassPat), bassLast] : bassPat, { lo: 36, ...F }),
comp(prog, big ? 'l:2! l:2 r:2 l:2 h:2 h:2 r:2 h:2' : 'r:2 l:2. r:2 l:2. r:2 l:2. r:2 l:2.', { center: 64, ...F }),
pad(prog, { center: big ? 62 : 60, mods: big ? '' : '?', ...F }),
arp(prog, box || (big ? '0:2? 2:2? 1:2? 3:2? 2:2? 4:2? 3:2? 1:2?' : 'r:12 4:1? 3:1? 2:1? 1:1?'), { center: 79, ...F }),
drums(prog.length, big ? BIG_DR : TANGO_DR, { first, last: last || FILL }),
];
}

const c12Uzura = {
bpm: 138, bar: 16, reverb: 0.3, fill: 0, night: {},
parts: [
{ i: 'organ', v: 0.075, role: 'lead' },
{ i: 'bass', v: 0.18, role: 'bass' },

{ i: 'marimba', v: 0.06, role: 'harmony', minIntensity: 0, pan: -0.25 },
{ i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.25 },

{ i: 'musicbox', v: 0.028, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.36, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 E5:4 G5:4',
bassLine(UZ.intro, HABANERA, { lo: 36, ...F }),
comp(UZ.intro, 'r:2 l:2. r:2 l:2. r:2 l:2. r:2 l:2.', { center: 64, ...F }),
pad(UZ.intro, { center: 60, mods: '?', ...F }),
arp(UZ.intro, ['r:12 4:1? 3:1? 2:1? 1:1?', 'r:8 4:1? 3:1? 2:1? 1:1? 4:1? 3:1? 2:1? 1:1?'], { center: 79, ...F }),
drums(2, TANGO_DR, { last: 'k:3! r:1 R:2 s:2 s:1 s:1 t:1 t:1 th:1 th:1 tl:1 tl:1' }),
],
A: uzuraSec(UZ.A, UZURA_A, { first: 'c:3! r:1 R:2 s:2 k:3 h:1 R:2 s:2' }),
B: uzuraSec(UZ.B, UZURA_B, { box: 'r:4 2:2? r:2 r:4 1:2? r:2', last: 'k:2! r:2 s:2 r:2 s:1 s:1 s:1 s:1 k:2 r:2' }),
C: uzuraSec(UZ.C, UZURA_C, { box: '0:2? r:2 1:2? r:2 2:2? r:2 3:2? r:2' }),
A2: uzuraSec(UZ.A2, UZURA_A2, { bassLast: '1:3! 5:1 3:2 5:2 1:4. r:4' }),

gA: uzuraSec(UZ.A, UZURA_A, { big: true, first: 'c:2! h:2 s:2 k:2 k:2 h:2 s:2 h:2' }),
gB: uzuraSec(UZ.B, UZURA_B, { big: true }),
gC: uzuraSec(UZ.C, UZURA_C, { big: true, first: 'c:2! h:2 s:2 k:2 k:2 h:2 s:2 h:2' }),
gA2: uzuraSec(UZ.A2, UZURA_A2, { big: true }),
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,

phases: [
{ transpose: 0, tempo: 1 },
{ transpose: 1, tempo: 1.06, form: UZURA_BIG_FORM, loopFrom: 0 },
],

pinch: { n: 'F6:2 Gb6:2 F6:2 C6:2 F6:2 Gb6:2 F6:2 Ab6:2', i: 'chip_arp', v: 0.035 },
};






const EL = {
intro: ['C#m', 'G#'],
A: ['C#m', 'C#m', 'A', 'A', 'F#m', 'F#m', 'G#', 'G#'],
B: ['C#m', 'B', 'A', 'G#', 'F#m', 'C#m', 'D', 'G#'],
C: ['A', 'A', 'F#m', 'F#m', 'D', 'D', 'G#', 'G#'],
A2: ['C#m', 'C#m', 'A', 'A', 'F#m', 'F#m', 'G#', 'G#'],
};

const NYORO = [
'C#6:2! D6:1 C#6:1 C6:1 C#6:1 E6:2 G#5:4 r:4',
'A5:2! A#5:1 A5:1 G#5:1 A5:1 C#6:2 E5:4 r:4',
'F#5:2! G5:1 F#5:1 F5:1 F#5:1 A5:2 C#6:4 r:4',
'G#5:2! A5:1 G#5:1 G5:1 G#5:1 C6:2 D#6:4 r:4',
];

const down = (s) => s.replace(/([A-G][#b]?)(\d)/g, (_, n, o) => `${n}${Number(o) - 1}`);
export const EEL_ECHO = NYORO.map(down);
const EELS_A = NYORO.flatMap((x) => [x, 'r:16']);
const EELS_A_2 = NYORO.flatMap((x, i) => ['r:16', EEL_ECHO[i]]);
const EELS_A2 = [...EELS_A.slice(0, 6), 'G#5:2! A5:1 G#5:1 G5:1 G#5:1 C6:2 D#6:4 G#6:4', 'G#6:2 F#6:2 E6:2 D#6:2 C6:4 G#5:4'];
const EELS_A2_2 = [...EELS_A_2.slice(0, 6), 'r:16', 'C6:2 D#6:2 C#6:2 C6:2 G#5:4 D#5:4'];

const EELS_B = [
'E6:2! F6:2 E6:2 D#6:2 C#6:4 G#5:4', 'D#6:2! E6:2 D#6:2 C#6:2 B5:4 F#5:4',
'C#6:2! D6:2 C#6:2 B5:2 A5:4 E6:4', 'D#6:2! E6:2 D#6:2 C6:2 G#5:8',
'A5:2! A#5:2 A5:2 G#5:2 F#5:4 C#6:4', 'G#5:2! A5:2 G#5:2 F#5:2 E5:4 G#5:4',
'F#5:2! G5:2 F#5:2 E5:2 D5:4 A5:4', 'G#5:4! C6:4 D#6:4 G#6:4',
];
const EELS_B_2 = [
'C#6:2! D6:2 C#6:2 B5:2 G#5:4 E5:4', 'B5:2! C#6:2 B5:2 A5:2 F#5:4 D#5:4',
'A5:2! B5:2 A5:2 G#5:2 E5:4 C#6:4', 'C6:2! C#6:2 C6:2 G#5:2 D#5:8',
'F#5:2! G5:2 F#5:2 F5:2 C#5:4 A5:4', 'E5:2! F5:2 E5:2 D#5:2 C#5:4 E5:4',
'D5:2! D#5:2 D5:2 C#5:2 A4:4 F#5:4', 'D#5:4! G#5:4 C6:4 D#6:4',
];

const EELS_C = [
'C#6:4! D6:2 D#6:2 E6:4 C#6:4', 'A5:4 A#5:2 B5:2 C#6:8',
'C#6:4! D6:2 D#6:2 F#6:4 C#6:4', 'A6:4 G#6:2 G6:2 F#6:8',
'F#6:4! G6:2 G#6:2 A6:4 F#6:4', 'D6:4 D#6:2 E6:2 F#6:8',
'G#6:4! F#6:2 E6:2 D#6:4 C6:4', 'G#5:8! D#6:2 C6:2 G#5:2 D#5:2',
];
const EELS_C_2 = [
'A5:4! G#5:2 G5:2 F#5:4 E5:4', 'E5:4 D#5:2 D5:2 C#5:8',
'A5:4! G#5:2 G5:2 F#5:4 A5:4', 'C#6:4 B5:2 A#5:2 A5:8',
'D6:4! C#6:2 C6:2 B5:4 A5:4', 'A5:4 G#5:2 G5:2 F#5:8',
'C6:4! C#6:2 D6:2 C6:4 D#5:4', 'D#5:8! G#5:2 D#5:2 C5:2 G#4:2',
];
const EEL_BASS = '1:2! r:2 1:2 8:2 r:2 1:2 5:2 r:2';
const EEL_DR = 'k:2! h:2 s:2 h:1 h:1 k:2 h:2 s:2 h:2';

const c12Eels = {
bpm: 150, bar: 16, reverb: 0.25, fill: 0, night: {},
parts: [

{ i: 'lead', w: 'pulse', v: 0.1, role: 'lead', pan: -0.2 },
{ i: 'bass', v: 0.18, role: 'bass' },

{ i: 'chip_lead', v: 0.06, role: 'harmony', minIntensity: 0, pan: 0.3 },
{ i: 'strings', v: 0.028, role: 'harmony', minIntensity: 0, pan: -0.3 },

{ i: 'marimba', v: 0.05, role: 'harmony', minIntensity: 0, pan: 0.15 },
{ drums: true, v: 0.36, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 D#5:2 E5:2 F#5:2 G#5:2',
bassLine(EL.intro, EEL_BASS, { lo: 37, ...S }),
'r:16 r:8 C5:2 C#5:2 D#5:2 E5:2',
pad(EL.intro, { center: 60, mods: '?', ...S }),
arp(EL.intro, 'r:2 0:2? r:2 1:2? r:2 2:2? r:2 1:2?', { center: 64, ...S }),
drums(2, EEL_DR, { last: FILL }),
],
A: [
bars(EELS_A),
bassLine(EL.A, EEL_BASS, { lo: 37, ...S }),
bars(EELS_A_2),
pad(EL.A, { center: 60, mods: '?', ...S }),
arp(EL.A, 'r:2 0:2? r:2 1:2? r:2 2:2? r:2 1:2?', { center: 64, ...S }),
drums(8, EEL_DR, { first: 'c:2! h:2 s:2 h:1 h:1 k:2 h:2 s:2 h:2', last: FILL }),
],

B: [
bars(EELS_B),
bassLine(EL.B, '1:2! 8:2 1:2 8:2 1:2 8:2 5:2 8:2', { lo: 37, ...S }),
bars(EELS_B_2),
pad(EL.B, { center: 60, mods: '?', ...S }),
arp(EL.B, 'r:2 0:1? 1:1? r:2 2:1? 1:1? r:2 0:1? 1:1? r:2 2:1? 1:1?', { center: 64, ...S }),
drums(8, 'k:2! h:2 s:2 k:2 r:2 k:2 s:2 h:2', { last: FILL }),
],

C: [
bars(EELS_C),
bassLine(EL.C, '1:4! 5:4 1:4 5:4', { lo: 37, ...S }),
bars(EELS_C_2),
pad(EL.C, { center: 62, mods: '?', ...S }),
arp(EL.C, '0:2? 1:2? 2:2? 3:2? 2:2? 1:2? 0:2? 1:2?', { center: 62, ...S }),
drums(8, 'k:2! r:2 tl:2 r:2 s:2 r:2 tl:2 t:2', { last: 'k:2! r:2 s:2 r:2 tl:1 tl:1 t:1 t:1 th:1 th:1 th:1 th:1' }),
],
A2: [
bars(EELS_A2),
bassLine(EL.A2, EEL_BASS, { lo: 37, ...S }),
bars(EELS_A2_2),
pad(EL.A2, { center: 62, mods: '?', ...S }),
arp(EL.A2, 'r:2 0:2? r:2 1:2? r:2 2:2? r:2 1:2?', { center: 66, ...S }),
drums(8, EEL_DR, { last: FILL }),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,

pinch: { n: 'C#7:2 D7:2 C#7:2 G#6:2 C#7:2 D7:2 C#7:2 E7:2', i: 'chip_arp', v: 0.035 },
};





const SS = {
intro: ['Eb', 'Bb'],
A: ['Eb', 'Bb', 'Cm', 'Ab', 'Eb', 'Gm', 'Ab Bb', 'Eb'],
B: ['Ab', 'Eb', 'Fm', 'Cm', 'Ab', 'Eb', 'F', 'Bb'],
A2: ['Eb', 'Bb', 'Cm', 'Ab', 'Eb', 'Gm', 'Ab Bb', 'Eb'],
};
const SHIOSAI_A = [
'Eb5:6! Bb5:2 C6:8', 'Bb5:6 Ab5:2 F5:8', 'G5:6 C6:2 Eb6:8', 'C6:6 Bb5:2 Ab5:8',
'Eb5:6! Bb5:2 C6:4 Eb6:4', 'D6:6 C6:2 Bb5:8', 'C6:4 Ab5:4 Bb5:4 D6:4', 'Eb6:12! r:4',
];
const SHIOSAI_B = [
'C6:6 Eb6:2 Ab6:8', 'G6:6 F6:2 Eb6:8', 'F6:6 Eb6:2 C6:8', 'Eb6:6 D6:2 C6:4 G5:4',
'Ab5:6 C6:2 Eb6:8', 'G6:6 F6:2 Eb6:4 Bb5:4', 'A5:6 C6:2 F6:8', 'D6:8 F6:4 D6:4',
];
const SHIOSAI_A2 = [...SHIOSAI_A.slice(0, 6), 'C6:4 Eb6:4 D6:4 F6:4', 'Eb6:16!'];

const DRIP = ['r:12 4:4?', 'r:16'];
const SHIOSAI_DR = 'k:4! r:2 sh:2? R:4? sh:2? sh:2?';

const c12Shiosai = {
bpm: 88, bar: 16, reverb: 0.35, fill: 0, night: {},
parts: [
{ i: 'soft_lead', v: 0.1, role: 'lead' },
{ i: 'bass', v: 0.14, role: 'bass' },

{ i: 'pluck', v: 0.04, role: 'harmony', minIntensity: 0, pan: -0.25 },

{ i: 'organ', v: 0.022, role: 'harmony', minIntensity: 0, pan: 0.25 },

{ i: 'bell', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.24, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 Bb4:4 D5:4',
bassLine(SS.intro, '1:8 5:8', { lo: 39, ...F }),
arp(SS.intro, '0:2 1:2 2:2 3:2 2:2 1:2 0:2 1:2', { center: 62, ...F }),
pad(SS.intro, { center: 60, mods: '?', ...F }),
arp(SS.intro, ['r:8 4:4? r:4', 'r:16'], { center: 79, ...F }),
drums(2, 'k:4! r:4 sh:4? r:4', { last: 'k:4! r:4 R:2? R:2? th:2 t:2' }),
],
A: [
bars(SHIOSAI_A),
bassLine(SS.A, '1:6! 5:2 8:4 5:4', { lo: 39, ...F }),
arp(SS.A, '0:2 1:2 2:2 3:2 2:2 1:2 0:2 1:2', { center: 62, ...F }),
pad(SS.A, { center: 60, mods: '?', ...F }),
arp(SS.A, ['r:8 4:4? r:4', 'r:4 3:4? r:8'], { center: 79, ...F }),
drums(8, SHIOSAI_DR, { last: 'k:4! r:4 R:2 R:2 th:2 t:2' }),
],

B: [
bars(SHIOSAI_B),
bassLine(SS.B, '1:8 5:8', { lo: 39, ...F }),
arp(SS.B, '0:4 1:4 2:4 1:4', { center: 62, ...F }),
pad(SS.B, { center: 62, mods: '?', ...F }),
arp(SS.B, DRIP, { center: 81, ...F }),
drums(8, 'k:4? r:4 sh:4? r:4', { last: 'k:4 r:4 R:2? R:2? th:2 t:2' }),
],
A2: [
bars(SHIOSAI_A2),
bassLine(SS.A2, [...Array(7).fill('1:6! 5:2 8:4 5:4'), '1:16'], { lo: 39, ...F }),
arp(SS.A2, '0:2 1:2 2:2 3:2 4:2 3:2 2:2 1:2', { center: 62, ...F }),
pad(SS.A2, { center: 62, mods: '?', ...F }),
guide(SS.A2, 'x:8 x:8', { center: 79, ...F }),
drums(8, SHIOSAI_DR, { last: 'k:4! r:4 sh:4? r:4' }),
],
},
form: ['intro', 'A', 'B', 'A2'],
loopFrom: 1,
};




const MM = {
intro: ['F', 'C'],
A: ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb C', 'F'],
B: ['Bb', 'F', 'Gm C', 'F'],
};
const MERMAID_A = [
'C6:4! A5:2 D6:2 C6:8', 'F6:4 E6:2 D6:2 A5:8', 'Bb5:4 D6:2 F6:2 G6:4 F6:2 D6:2', 'E6:6 D6:2 C6:8',
'C6:4! A5:2 D6:2 C6:6 F6:2', 'E6:4 C6:2 E6:2 A6:8', 'G6:4 F6:2 D6:2 E6:4 G6:4', 'F6:12 r:4',
];
const MERMAID_B = ['D6:6 C6:2 Bb5:4 D6:4', 'C6:4 A5:2 D6:2 C6:8', 'Bb5:4 A5:2 G5:2 C6:4 E6:4', 'F6:16'];

export const HARP = '0:2 1:2 2:2 3:2 4:2 5:2 r:4';

const c12Mermaid = {
bpm: 76, bar: 16, once: true, reverb: 0.5, night: {},
parts: [

{ i: 'flute', v: 0.135, role: 'lead' },
{ i: 'bass', v: 0.15, role: 'bass' },

{ i: 'pluck', v: 0.05, role: 'harmony', minIntensity: 0, pan: -0.2 },
{ i: 'strings', v: 0.036, role: 'harmony', minIntensity: 0, pan: 0.2 },

{ i: 'musicbox', v: 0.032, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.22, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 G5:4 A5:4',
bassLine(MM.intro, '1:16', { lo: 41, ...F }),
arp(MM.intro, HARP, { center: 64, ...F }),
pad(MM.intro, { center: 62, mods: '?', ...F }),
arp(MM.intro, '0:2? 1:2? 2:2? 3:2? 4:2? 5:2? 6:2? 7:2?', { center: 72, ...F }),
drums(2, 'r:16', { last: 'r:8 sh:4? sh:4?' }),
],
A: [
bars(MERMAID_A),
bassLine(MM.A, '1:8 5:8', { lo: 41, ...F }),
arp(MM.A, HARP, { center: 64, ...F }),
pad(MM.A, { center: 62, mods: '?', ...F }),
arp(MM.A, ['r:8 4:4? r:4', 'r:12 3:4?'], { center: 81, ...F }),
drums(8, 'k:4? r:4 sh:4? r:4', { last: 'k:4? r:4 sh:2? sh:2? sh:2? sh:2?' }),
],
B: [
bars(MERMAID_B),
bassLine(MM.B, ['1:8 5:8', '1:8 5:8', '1:8 1:8', '1:16'], { lo: 41, ...F }),
`${arp(MM.B.slice(0, 3), HARP, { center: 64, ...F })} ${arp(MM.B.slice(3), '0:2 1:2 2:2 3:2 4:2 5:2 6:4', { center: 64, ...F })}`,
pad(MM.B, { center: 64, mods: '?', ...F }),
`${guide(MM.B.slice(0, 3), 'x:8 x:8', { center: 77, ...F })} ${arp(MM.B.slice(3), '0:2? 1:2? 2:2? 3:2? 4:8?', { center: 84, ...F })}`,
drums(4, 'k:4? r:4 sh:4? r:4', { last: 'k:4? r:12' }),
],
},
form: ['intro', 'A', 'B'],
};

for (const tr of [c12Sea, c12Shell, c12Uzura, c12Eels, c12Shiosai, c12Mermaid]) tr.ch = oldView(tr);


export const C12B_LINES = {
seaA: SEA_A, seaB: SEA_B, seaC: SEA_C, seaA2: SEA_A2, shellA: SHELL_A, shellB: SHELL_B, shellA2: SHELL_A2, shellVoice: SHELL_VOICE,
uzuraA: UZURA_A, uzuraB: UZURA_B, uzuraC: UZURA_C, uzuraA2: UZURA_A2,
eelsA: EELS_A, eelsA_2: EELS_A_2, eelsB: EELS_B, eelsB_2: EELS_B_2, eelsC: EELS_C, eelsC_2: EELS_C_2, eelsA2: EELS_A2, eelsA2_2: EELS_A2_2, nyoro: NYORO,
shiosaiA: SHIOSAI_A, shiosaiB: SHIOSAI_B, shiosaiA2: SHIOSAI_A2, mermaidA: MERMAID_A, mermaidB: MERMAID_B,
};
export const C12B_CHORDS = { sea: SE, shell: SL, uzura: UZ, eels: EL, shiosai: SS, mermaid: MM };


export const C12B_TRACKS = {
c12_sea: c12Sea,
c12_shell: c12Shell,
c12_uzura: c12Uzura,
c12_eels: c12Eels,
c12_shiosai: c12Shiosai,
c12_mermaid: c12Mermaid,
};
export const C12B_IDS = Object.keys(C12B_TRACKS);
