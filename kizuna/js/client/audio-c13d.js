
























import { C9A_TOOLS } from './audio-c9a.js?v=920969a41edb';
import { SEA_MOTIF } from './audio-c12a.js?v=920969a41edb';
import { SOURCE_MOTIF, DRAGON_MOTIF } from './audio-c12d.js?v=920969a41edb';
import { HARVEST_MOTIF, LONELY_MOTIF } from './audio-c13a.js?v=920969a41edb';
import { LAMP_MOTIF, NIGHT_MOTIF } from './audio-c13b.js?v=920969a41edb';
import { WIND_MOTIF, WIND_MINOR } from './audio-c13c.js?v=920969a41edb';

const { SHARP, FLAT, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView, FILL } = C9A_TOOLS;
const F = { sp: FLAT };
const S = { sp: SHARP };

export { SEA_MOTIF, SOURCE_MOTIF, HARVEST_MOTIF, LAMP_MOTIF, WIND_MOTIF, DRAGON_MOTIF, LONELY_MOTIF, NIGHT_MOTIF, WIND_MINOR };

export const LAND_MOTIFS = { water: SOURCE_MOTIF, harvest: HARVEST_MOTIF, lamp: LAMP_MOTIF, wind: WIND_MOTIF };
export const STOLEN_MOTIFS = { water: DRAGON_MOTIF, harvest: LONELY_MOTIF, lamp: NIGHT_MOTIF, wind: WIND_MINOR };

export const UNITED_MOTIF = [0, 2, 4, 7, 9, 7, 12];

export const HOLLOW_MOTIF = [0, 7, 6, 5];





const LK = {
intro: ['F', 'C'],
A: ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb C', 'F'],
B: ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Gm', 'C'],
C: ['Bb', 'F', 'Gm', 'C'],
A2: ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb C', 'F'],
};
const LAKE_A = [
'F5:4! C6:4 D6:8', 'D6:4 F6:4 E6:2 D6:2 A5:4', 'Bb5:6 C6:2 D6:4 F6:4', 'E6:8 C6:4 G5:4',
'F5:4! C6:4 D6:4 F6:4', 'E6:6 D6:2 C6:8', 'D6:4 Bb5:4 C6:4 E6:4', 'F6:12 r:4',
];

const LAKE_B = [
'A5:4 D6:4 F6:6 E6:2', 'Bb5:4! C6:4 D6:4 F6:4', 'F6:6 E6:2 C6:8', 'E6:4 D6:4 C6:4 G5:4',
'A5:4 D6:4 F6:4 E6:4', 'F6:4 D6:4 Bb5:4 D6:4', 'G6:6 F6:2 D6:8', 'E6:4 C6:4 G5:4 C6:4',
];

const LAKE_C = ['D6:8 F6:4 D6:4', 'C6:12 r:4', 'Bb5:4 D6:4 G6:8', 'E6:4 C6:4 G5:8'];
const LAKE_A2 = [...LAKE_A.slice(0, 7), 'F6:8! C6:4 A5:4'];

export const RIPPLE = '0:2? 1:2? 2:2? 3:2? 4:2? 3:2? 2:2? 1:2?';
const LK_DR = 'k:4? r:4 sh:4? r:4';

const c13Lake = {
bpm: 80, bar: 16, reverb: 0.45, fill: 0, night: {},
parts: [

{ i: 'soft_lead', v: 0.085, role: 'lead' },
{ i: 'bass', v: 0.14, role: 'bass' },

{ i: 'pluck', v: 0.04, role: 'harmony', minIntensity: 0, pan: -0.25 },

{ i: 'strings', v: 0.028, role: 'harmony', minIntensity: 0, pan: 0.2 },

{ i: 'bell', v: 0.026, role: 'harmony', minIntensity: 0, pan: 0.05 },
{ drums: true, v: 0.18, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 A4:4 C5:4',
bassLine(LK.intro, '1:16', { lo: 41, ...F }),
arp(LK.intro, RIPPLE, { center: 62, ...F }),
pad(LK.intro, { center: 58, mods: '?', ...F }),
arp(LK.intro, ['r:16', 'r:8 2:8?'], { center: 81, ...F }),
drums(2, 'r:16', { last: 'k:4? r:4 sh:4? sh:4?' }),
],
A: [
bars(LAKE_A),
bassLine(LK.A, '1:8! 5:8', { lo: 41, ...F }),
arp(LK.A, RIPPLE, { center: 62, ...F }),
pad(LK.A, { center: 58, mods: '?', ...F }),
arp(LK.A, ['r:12 4:4?', 'r:16'], { center: 81, ...F }),
drums(8, LK_DR, { last: 'k:4? r:4 sh:2? sh:2? sh:2? sh:2?' }),
],

B: [
bars(LAKE_B),
bassLine(LK.B, '1:4! 5:4 8:4 5:4', { lo: 38, ...F }),
arp(LK.B, '0:2? 1:2? 2:2? 3:2? 2:2? 1:2? 2:2? 3:2?', { center: 62, ...F }),
pad(LK.B, { center: 60, mods: '?', ...F }),
arp(LK.B, 'r:4 2:4? r:4 3:4?', { center: 81, ...F }),
drums(8, 'k:4? sh:2? sh:2? R:4? sh:2? sh:2?', { last: 'k:4? r:4 R:2? R:2? tl:2? tl:2?' }),
],

C: [
bars(LAKE_C),
bassLine(LK.C, '1:16', { lo: 38, ...F }),
rest(4),
pad(LK.C, { center: 60, ...F }),
arp(LK.C, 'r:8 2:8?', { center: 81, ...F }),
drums(4, 'k:4? r:12', { last: 'k:4? r:4 sh:2? sh:2? sh:2? sh:2?' }),
],
A2: [
bars(LAKE_A2),
bassLine(LK.A2, [...Array(7).fill('1:8! 5:8'), '1:8! 5:4 r:4'], { lo: 41, ...F }),
arp(LK.A2, RIPPLE, { center: 62, ...F }),
pad(LK.A2, { center: 60, mods: '?', ...F }),
arp(LK.A2, ['r:8 3:4? 4:4?', 'r:16'], { center: 81, ...F }),
drums(8, LK_DR, { first: 'k:4? r:4 R:4? r:4', last: 'k:4? r:4 sh:2? sh:2? tl:2? tl:2?' }),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,
};






const CR = {
intro: ['C', 'G'],
A: ['C', 'Am', 'F', 'G', 'C', 'Em', 'F', 'G'],
B: ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'G'],
C: ['F', 'C', 'Dm', 'G'],
A2: ['C', 'Am', 'F', 'G', 'C', 'Em', 'F', 'C'],
};
const CROSS_A = [

'C5:2! D5:2 E5:4 G5:8', 'A5:4 C6:4 B5:4 A5:4',

'F5:2! A5:2 C6:4 D6:4 C6:4', 'B5:6 A5:2 G5:8',

'C5:4! G5:4 E5:4 C6:4', 'B5:6 C6:2 B5:4 G5:4',

'F5:2! G5:2 A5:4 C6:4 A5:4', 'G5:4 B5:4 D6:8',
];

const CROSS_B = [
'E6:4 C6:4 A5:4 C6:4', 'F6:6 E6:2 C6:8', 'E6:4 G6:4 E6:4 C6:4', 'D6:8 B5:4 G5:4',
'A5:4 C6:4 E6:4 A6:4', 'A6:6 G6:2 F6:8', 'F6:4 E6:4 D6:4 A5:4', 'B5:4 D6:4 G6:4 F6:4',
];

const CROSS_C = ['A5:8 C6:4 F6:4', 'E6:8 G5:8', 'F5:4 A5:4 D6:8', 'D6:4 B5:4 G5:8'];
const CROSS_A2 = [...CROSS_A.slice(0, 7), 'C6:8! G5:4 E5:4'];

export const WATER = '0:2? 1:2? 2:2? 3:2? 0:2? 1:2? 2:2? 3:2?';

export const HOP = 'r:8 0:2? 1:1? 2:1? 3:2? 2:2?';

export const TWINKLE = 'r:4 0:2? 2:2? 1:2? 3:6?';



export const CROSSROAD_LAYERS = [
{ floor: 1, intensity: 0.4, add: ['flute', 'bass', 'pluck'] },
{ floor: 2, intensity: 0.6, add: ['marimba'] },
{ floor: 3, intensity: 0.8, add: ['musicbox'] },
{ floor: 4, intensity: 1, add: ['drums'] },
];
const CR_DR = 'k:4? r:2 sh:2? R:4? sh:2? sh:2?';

const c13Crossroad = {
bpm: 108, bar: 16, reverb: 0.4, fill: 0, night: {},
parts: [

{ i: 'flute', v: 0.1, role: 'lead', minIntensity: 0 },
{ i: 'bass', v: 0.15, role: 'bass', minIntensity: 0 },

{ i: 'pluck', v: 0.04, role: 'harmony', minIntensity: 0, pan: -0.25 },

{ i: 'marimba', v: 0.045, role: 'harmony', minIntensity: 0.55, pan: 0.25 },

{ i: 'musicbox', v: 0.026, role: 'harmony', minIntensity: 0.75, pan: 0 },
{ drums: true, v: 0.22, minIntensity: 0.95 },
],
sections: {
intro: [
'r:16 r:8 G4:4 B4:4',
bassLine(CR.intro, '1:16', { lo: 36, ...S }),
arp(CR.intro, WATER, { center: 62, ...S }),
arp(CR.intro, ['r:16', HOP], { center: 72, ...S }),
arp(CR.intro, ['r:16', TWINKLE], { center: 79, ...S }),
drums(2, 'k:4? r:12', { last: 'k:4? r:4 R:2? R:2? t:2? th:2?' }),
],
A: [
bars(CROSS_A),
bassLine(CR.A, '1:8! 5:8', { lo: 36, ...S }),
arp(CR.A, WATER, { center: 62, ...S }),
arp(CR.A, HOP, { center: 72, ...S }),
arp(CR.A, ['r:16', TWINKLE], { center: 79, ...S }),
drums(8, CR_DR, { last: 'k:4? r:4 R:2? R:2? t:2? th:2?' }),
],

B: [
bars(CROSS_B),
bassLine(CR.B, '1:4! 5:4 8:4 5:4', { lo: 36, ...S }),
arp(CR.B, '0:2? 1:2? 2:2? 3:2? 4:2? 3:2? 2:2? 1:2?', { center: 62, ...S }),
arp(CR.B, 'r:4 0:2? 1:1? 2:1? r:4 3:2? 2:2?', { center: 72, ...S }),
arp(CR.B, TWINKLE, { center: 79, ...S }),
drums(8, 'k:4? sh:2? sh:2? R:4? sh:2? k:2?', { last: 'k:4? r:4 R:2? R:2? tl:2? tl:2?' }),
],

C: [
bars(CROSS_C),
bassLine(CR.C, '1:16', { lo: 36, ...S }),
arp(CR.C, '0:4? r:4 2:4? r:4', { center: 62, ...S }),
rest(4),
arp(CR.C, 'r:8 3:8?', { center: 79, ...S }),
drums(4, 'k:4? r:12', { last: 'k:4? r:4 tl:2? tl:2? t:2? th:2?' }),
],
A2: [
bars(CROSS_A2),
bassLine(CR.A2, [...Array(7).fill('1:8! 5:8'), '1:8! 5:4 r:4'], { lo: 36, ...S }),
arp(CR.A2, WATER, { center: 62, ...S }),
arp(CR.A2, HOP, { center: 72, ...S }),
arp(CR.A2, [TWINKLE, 'r:16'], { center: 79, ...S }),
drums(8, CR_DR, { first: 'k:4? r:4 R:4? r:4', last: 'k:4? r:4 R:2? R:2? t:2? th:2?' }),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,
};







const CO = {
intro: ['D', 'A'],
A: ['D', 'G', 'Bm', 'A', 'G', 'D', 'Em', 'D'],
B: ['D', 'G', 'Em', 'A', 'D', 'Bm', 'G A', 'D'],
};
const COUNCIL_A = [
'A5:8! F#5:4 A5:4', 'B5:16', 'D6:8 C#6:4 B5:4', 'C#6:16',
'B5:8 D6:4 G6:4', 'F#6:16', 'G6:8 F#6:4 E6:4', 'D6:16',
];

const COUNCIL_ANSWER = [
'r:16', 'r:4 G5:2 A5:2 B5:4 D6:4', 'r:16', 'r:4 A5:2 C#6:2 E6:4 F#6:2 E6:2',
'r:16', 'r:16', 'r:16', 'r:4 D6:2 E6:2 F#6:4 A6:2 F#6:2',
];
const COUNCIL_LAMP = ['r:16', 'r:16', 'r:16', 'r:16', 'r:16', 'r:4 D6:3 A6:3 F#6:3 D7:3', 'r:16', 'r:16'];

const COUNCIL_B = [
'D5:2! E5:2 F#5:4 A5:4 B5:2 A5:2', 'D6:8 B5:4 G5:4', 'E6:6 F#6:2 G6:4 E6:4', 'C#6:8 E6:4 A5:4',
'D6:4 A5:4 F#5:4 A5:4', 'D6:6 C#6:2 B5:8', 'B5:4 D6:4 C#6:4 E6:4', 'D6:16!',
];

const c13Council = {
bpm: 72, bar: 16, once: true, reverb: 0.5, night: {},
parts: [

{ i: 'brass', v: 0.07, role: 'lead' },
{ i: 'bass', v: 0.15, role: 'bass' },
{ i: 'strings', v: 0.034, role: 'harmony', minIntensity: 0, pan: -0.2 },

{ i: 'flute', v: 0.05, role: 'harmony', minIntensity: 0, pan: 0.25 },

{ i: 'musicbox', v: 0.026, role: 'harmony', minIntensity: 0, pan: -0.05 },
{ drums: true, v: 0.24, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 A4:4 C#5:4',
bassLine(CO.intro, '1:16', { lo: 38, ...S }),
pad(CO.intro, { center: 62, mods: '?', ...S }),
rest(2),
arp(CO.intro, ['0:4? 1:4? 2:4? 3:4?', 'r:16'], { center: 74, ...S }),
'tl:2? tl:2? tl:2? tl:2? t:2? t:2? th:2? th:2? k:4? r:12',
],
A: [
bars(COUNCIL_A),
bassLine(CO.A, '1:8 5:8', { lo: 38, ...S }),
pad(CO.A, { center: 62, mods: '?', ...S }),
bars(COUNCIL_ANSWER),
bars(COUNCIL_LAMP),
drums(8, 'k:4? r:12', { last: 'k:4? r:4 tl:2? tl:2? t:2? th:2?' }),
],

B: [
bars(COUNCIL_B),
bassLine(CO.B, [...Array(7).fill('1:8 5:8'), '1:16!'], { lo: 38, ...S }),
pad(CO.B, { center: 64, ...S }),
guide(CO.B, ['r:8 x:8', 'x:8 x:8', 'r:8 x:8', 'x:8 x:8', 'r:8 x:8', 'x:8 x:8', 'x:8 x:8', 'x:16'], { center: 69, ...S }),
arp(CO.B, [...Array(7).fill('r:8 2:2? 3:2? 4:2? 3:2?'), '0:2? 1:2? 2:2? 3:2? 4:8?'], { center: 76, ...S }),
drums(8, 'k:4? r:4 tl:4? r:4', { first: 'c:4? r:4 tl:4? r:4', last: 'c:4! r:12' }),
],
},
form: ['intro', 'A', 'B'],
};











const SH = {
intro: ['Bm', 'Bm'],
A: ['Bm', 'G', 'Em', 'F#', 'Bm', 'G', 'C#dim F#', 'Bm'],
B: ['G', 'Em', 'Bm', 'F#', 'G', 'Em', 'C#dim', 'F#'],
C: ['Bm', 'Bm', 'G', 'F#'],
A2: ['Bm', 'G', 'Em', 'F#', 'Bm', 'G', 'C#dim F#', 'Bm'],
grab: ['Bm'],
xA: ['Bm', 'G', 'Em', 'F#', 'Bm', 'G', 'Em F#', 'Bm'],
xB: ['G', 'A', 'Bm', 'Bm', 'G', 'A', 'F#', 'F#'],
yA: ['Bm', 'G', 'Em', 'F#', 'Bm', 'G', 'Em F#', 'Bm'],
yB: ['G', 'A', 'Bm', 'G', 'Em', 'F#', 'C#dim', 'F#'],
};
const SHADOW_A = [
'B4:2! F#5:4 F5:2 E5:8', 'r:4 D5:2 E5:2 G5:4 F#5:4', 'E5:2! B5:4 A#5:2 A5:8', 'r:4 A#5:4 C#6:2 A#5:2 F#5:4',
'B4:2! F#5:4 F5:2 E5:8', 'r:4 G5:2 A5:2 B5:4 D6:4', 'E6:4 C#6:4 A#5:4 C#6:4', 'B5:8 r:8',
];

const SHADOW_B = [
'D6:6 C#6:2 B5:8', 'G5:4 B5:4 E6:4 D#6:4', 'D6:6 C#6:2 B5:4 F#5:4', 'A#5:8 C#6:4 F#6:4',
'G6:6 F#6:2 D6:8', 'E6:4 G6:4 F#6:4 E6:4', 'E6:4 C#6:4 A#5:4 G5:4', 'F#5:4 A#5:4 C#6:4 E6:4',
];

const SHADOW_C = ['F#5:8 r:4 B5:4', 'B5:4 A#5:2 A5:2 F#5:8', 'G5:8 B5:4 D6:4', 'C#6:8 A#5:8'];
const SHADOW_A2 = [...SHADOW_A.slice(0, 7), 'B5:4! F#5:4 B4:8'];

const SHADOW_GRAB = ['F#6:1 F6:1 E6:1 D#6:1 D6:1 C#6:1 C6:1 B5:1 B5:8!'];

const SHADOW_XA = [
'B5:2! C#6:2 D6:4 F#6:8', 'G6:4 F#6:4 D6:4 B5:4', 'E5:2! G5:2 B5:2 C6:2 B5:8', 'A#5:4 C#6:4 F#6:4 E6:4',
'B5:2! C#6:2 D6:4 F#6:4 D6:4', 'G6:6 F#6:2 D6:8', 'E6:4 B5:4 C#6:4 A#5:4', 'B5:8! F#5:4 D5:4',
];
const SHADOW_XB = [
'B5:2 D6:2 G6:4 F#6:2 D6:2 B5:4', 'C#6:2 E6:2 A6:4 G6:2 E6:2 C#6:4', 'D6:4 F#6:4 E6:2 D6:2 C#6:4', 'B5:12 r:4',
'G5:2 B5:2 D6:4 G6:4 D6:4', 'E6:2 A6:2 E6:4 C#6:4 E6:4', 'F#6:4 E6:4 C#6:4 A#5:4', 'C#6:2 A#5:2 F#5:4 C#5:8',
];

const SHADOW_YA = [
'B4:4! F#5:4 D5:4 B5:4', 'D6:2 C#6:2 B5:4 G5:4 B5:4', 'E5:2! F#5:2 G5:4 B5:4 G5:4', 'A#5:4 C#6:4 E6:2 C#6:2 A#5:2 F#5:2',
'B4:4! F#5:4 D5:4 B5:4', 'G6:4 D6:4 B5:4 D6:4', 'E6:2 F#6:2 G6:4 F#6:4 E6:4', 'D6:2 C#6:2 B5:4 F#5:4 B5:4',
];
const SHADOW_YB = [
'B5:4 D6:4 G6:4 F#6:4', 'E6:4 C#6:4 A5:4 C#6:4', 'F#6:4 D6:4 B5:4 D6:4', 'G6:6 F#6:2 E6:4 D6:4',
'E6:2 G6:2 B5:2 G6:2 E6:4 B5:4', 'A#5:2 C#6:2 F#6:2 C#6:2 A#5:4 F#5:4', 'E5:2 G5:2 A#5:2 C#6:2 E6:4 G6:4', 'F#6:4 E6:2 C#6:2 A#5:4 F#5:4',
];

export const SHADOW_GRAB_FORM = ['grab', 'xA', 'xB'];
export const SHADOW_FULL_FORM = ['grab', 'yA', 'yB'];

export const SHADOW_STAGE_OF_SEALS = [0, 1, 1, 2, 2];

export const CREEP = 'r:4 2:1? r:3 r:4 1:1? r:3';
export const SWARM16 = '0:1 1:1 2:1 3:1 4:1 3:1 2:1 1:1 0:1 1:1 2:1 3:1 4:1 3:1 2:1 1:1';

const SH_BEAT = 'k:2! k:2? r:4 k:2! k:2? r:4';

function shadowSec(prog, mel, { bassPat, comps, box, boxCenter = 79, dr, first, last, padMods = '?' } = {}) {
return [
bars(mel),
bassLine(prog, bassPat || '1:4! r:4 1:4! r:4', { lo: 35, ...S }),
pad(prog, { center: 58, mods: padMods, ...S }),
comps ? comp(prog, comps, { center: 64, ...S }) : rest(prog.length),
box ? arp(prog, box, { center: boxCenter, ...S }) : rest(prog.length),
drums(prog.length, dr || SH_BEAT, { first, last: last || FILL }),
];
}

const c13Shadow = {
bpm: 144, bar: 16, reverb: 0.4, fill: 0, night: {},
parts: [

{ i: 'organ', v: 0.05, role: 'lead' },
{ i: 'bass', v: 0.15, role: 'bass' },

{ i: 'pad', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.2 },

{ i: 'pluck', v: 0.034, role: 'harmony', minIntensity: 0, pan: -0.25 },

{ i: 'musicbox', v: 0.024, role: 'harmony', minIntensity: 0, pan: 0.05 },
{ drums: true, v: 0.22, minIntensity: 0 },
],
sections: {

intro: [
'r:16 r:8 F#5:4 F5:4',
bassLine(SH.intro, ['1:16!', '1:8! 1:8'], { lo: 35, ...S }),
pad(SH.intro, { center: 58, mods: '?', ...S }),
rest(2),
arp(SH.intro, ['r:16', CREEP], { center: 79, ...S }),
'k:2! k:2? r:12 k:2! k:2? r:4 tl:2? tl:2? t:2? th:2?',
],
A: shadowSec(SH.A, SHADOW_A, { box: CREEP, first: 'c:2! k:2? r:4 k:2! k:2? r:4' }),
B: shadowSec(SH.B, SHADOW_B, { bassPat: '1:2! r:2 1:2 r:2 1:2! r:2 1:2 r:2', box: 'r:4 2:2? r:2 r:4 3:2? r:2', dr: 'k:2! k:2? h:2? r:2 k:2! k:2? h:2? r:2' }),

C: shadowSec(SH.C, SHADOW_C, { bassPat: '1:16!', box: 'r:8 2:1? r:7', dr: 'k:2! k:2? r:12', last: 'k:2! k:2? r:4 tl:2? tl:2? t:2? th:2?' }),
A2: shadowSec(SH.A2, SHADOW_A2, { box: [CREEP, 'r:16'], first: 'c:2! k:2? r:4 k:2! k:2? r:4', last: 'k:2! r:2 s:2 r:2 s:2 s:2 t:2 th:2' }),

grab: [
bars(SHADOW_GRAB),
bassLine(SH.grab, '1:4! 1:4 1:8!', { lo: 35, ...S }),
pad(SH.grab, { center: 58, ...S }),
comp(SH.grab, 'r:8 x:2! r:6', { center: 64, ...S }),
rest(1),
'c:2! r:2 tl:1 tl:1 tl:1 tl:1 t:1 t:1 t:1 t:1 th:1 th:1 s:1 s:1',
],

xA: shadowSec(SH.xA, SHADOW_XA, {
bassPat: '1:2! 8:2 1:2 8:2 5:2 8:2 1:2 8:2', comps: 'r:4 x:2. r:2 r:4 x:2. r:2', box: CREEP,
dr: 'k:2! r:2 h:2 r:2 s:2 r:2 h:2 k:2', first: 'c:2! r:2 h:2 r:2 s:2 r:2 h:2 k:2',
}),
xB: shadowSec(SH.xB, SHADOW_XB, {
bassPat: '1:2! 8:2 1:2 8:2 5:2 8:2 1:2 8:2', comps: 'x:2. r:2 r:2 x:2. r:2 x:2. r:4', box: 'r:4 2:2? 3:2? r:4 4:2? 3:2?',
dr: 'k:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2',
}),

yA: shadowSec(SH.yA, SHADOW_YA, {
bassPat: '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', comps: 'x:2. r:2 x:2. r:2 r:2 x:2. r:2 x:2.', box: SWARM16, boxCenter: 81,
dr: 'k:2! h:2 s:2 k:2 k:2 h:2 s:2 h:2', first: 'c:2! h:2 s:2 k:2 k:2 h:2 s:2 h:2',
}),
yB: shadowSec(SH.yB, SHADOW_YB, {
bassPat: '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', comps: 'x:2. r:2 x:2. r:2 x:2. r:2 x:2. r:2', box: SWARM16, boxCenter: 81,
dr: 'k:2! h:2 s:2 k:2 k:2 k:2 s:2 h:2', last: 'k:2! r:2 s:2 r:2 s:1 s:1 s:1 s:1 th:1 th:1 tl:1 tl:1',
}),
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,

phases: [
{ transpose: 0, tempo: 1 },
{ transpose: 0, tempo: 1.03, form: SHADOW_GRAB_FORM, loopFrom: 1 },
{ transpose: 1, tempo: 1.05, form: SHADOW_GRAB_FORM, loopFrom: 1 },
{ transpose: 1, tempo: 1.07, form: SHADOW_FULL_FORM, loopFrom: 1 },
{ transpose: 2, tempo: 1.09, form: SHADOW_FULL_FORM, loopFrom: 1 },
{ transpose: 2, tempo: 1.11, form: SHADOW_FULL_FORM, loopFrom: 1 },
{ transpose: 3, tempo: 1.13, form: SHADOW_FULL_FORM, loopFrom: 1 },
{ transpose: 3, tempo: 1.15, form: SHADOW_FULL_FORM, loopFrom: 1 },
],

pinch: { n: 'B6:2 C7:2 B6:2 F#6:2 B6:2 C7:2 B6:2 D7:2', i: 'chip_arp', v: 0.035 },
};






const EN = {
intro: ['D'],
A: ['D', 'G', 'A', 'D'],
end: ['D', 'G', 'A', 'D'],
};
const END_A = ['D5:2! E5:2 F#5:4 A5:8', 'G5:2! B5:2 D6:4 E6:4 D6:4', 'A5:2! B5:2 C#6:4 E6:4 C#6:4', 'D5:4! A5:4 F#5:4 D6:4'];
const END_END = ['D5:2! E5:2 F#5:2 A5:2 B5:4 A5:4', 'D6:8 B5:4 G5:4', 'A5:4! E6:4 F#6:8', 'D6:12! r:4'];
export const END_BPM = { intro: 96, A: 96, end: 80 };

export const END_LANDS = ['water', 'harvest', 'wind', 'lamp'];

const c13Ch2End = {
bpm: 96, bar: 16, once: true, reverb: 0.45, night: {},
parts: [
{ i: 'brass', v: 0.08, role: 'lead' },
{ i: 'bass', v: 0.15, role: 'bass' },
{ i: 'strings', v: 0.034, role: 'harmony', minIntensity: 0, pan: -0.25 },

{ i: 'musicbox', v: 0.028, role: 'harmony', minIntensity: 0, pan: 0.25 },

{ i: 'flute', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0 },
{ drums: true, v: 0.3, minIntensity: 0 },
],
sections: {
intro: { bpm: END_BPM.intro, ch: [
'r:8 A5:4 C#6:4',
bassLine(EN.intro, '1:16', { lo: 38, ...S }),
pad(EN.intro, { center: 62, mods: '?', ...S }),
arp(EN.intro, '0:2? 1:2? 2:2? 3:2? 4:2? 5:2? 6:2? 7:2?', { center: 67, ...S }),
'r:16',
'tl:2? tl:2? tl:2? tl:2 t:2 t:2 th:2 th:2',
] },
A: { bpm: END_BPM.A, ch: [
bars(END_A),
bassLine(EN.A, '1:4! 5:4 1:4 5:4', { lo: 38, ...S }),
pad(EN.A, { center: 62, mods: '?', ...S }),
arp(EN.A, 'r:4 2:2? 3:2? r:4 4:2? 3:2?', { center: 76, ...S }),
guide(EN.A, 'r:8 x:8', { center: 69, ...S }),
drums(4, 'k:4! r:2 k:2 s:4 r:4', { first: 'c:4! r:2 k:2 s:4 r:4', last: 'k:4! r:2 k:2 s:2 s:2 t:2 th:2' }),
] },

end: { bpm: END_BPM.end, ch: [
bars(END_END),
bassLine(EN.end, ['1:8! 5:8', '1:8! 5:8', '1:8! 1:8', '1:16!'], { lo: 38, ...S }),
pad(EN.end, { center: 64, ...S }),
arp(EN.end, ['0:2? 1:2? 2:2? 3:2? 4:2? 3:2? 2:2? 1:2?', '0:2? 1:2? 2:2? 3:2? 0:2? 1:2? 2:2? 3:2?', '0:2? 1:2? 2:2? 3:2? 4:2? 5:2? 6:4?', 'r:16'], { center: 72, ...S }),
guide(EN.end, ['x:16', 'x:8 x:8', 'r:8 x:8', 'x:16?'], { center: 69, ...S }),
'k:4! r:4 tl:4? r:4 k:4! r:4 tl:4? r:4 tl:2 tl:2 t:2 t:2 th:2 th:2 s:2 s:2 c:4! r:12',
] },
},
form: ['intro', 'A', 'end'],
};

for (const tr of [c13Lake, c13Crossroad, c13Council, c13Shadow, c13Ch2End]) tr.ch = oldView(tr);


export const C13D_LINES = {
lakeA: LAKE_A, lakeB: LAKE_B, lakeC: LAKE_C, lakeA2: LAKE_A2,
crossA: CROSS_A, crossB: CROSS_B, crossC: CROSS_C, crossA2: CROSS_A2,
councilA: COUNCIL_A, councilAnswer: COUNCIL_ANSWER, councilLamp: COUNCIL_LAMP, councilB: COUNCIL_B,
shadowA: SHADOW_A, shadowB: SHADOW_B, shadowC: SHADOW_C, shadowA2: SHADOW_A2, shadowGrab: SHADOW_GRAB,
shadowXA: SHADOW_XA, shadowXB: SHADOW_XB, shadowYA: SHADOW_YA, shadowYB: SHADOW_YB,
endA: END_A, endEnd: END_END,
};
export const C13D_CHORDS = { lake: LK, crossroad: CR, council: CO, shadow: SH, end: EN };


export const C13D_TRACKS = {
c13_lake: c13Lake,
c13_crossroad: c13Crossroad,
c13_council: c13Council,
c13_shadow: c13Shadow,
c13_ch2_end: c13Ch2End,
};
export const C13D_IDS = Object.keys(C13D_TRACKS);
