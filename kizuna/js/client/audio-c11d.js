


























import { C9A_TOOLS } from './audio-c9a.js?v=9507974a6014';
import { C9C_TOOLS } from './audio-c9c.js?v=9507974a6014';
import { C9D_SONG } from './audio-c9d.js?v=9507974a6014';
import { MIRROR_LINES, EIGHTH_NOTE, BRIDGE_LAST } from './audio-c10d.js?v=9507974a6014';
import { C11A_LINES } from './audio-c11a.js?v=9507974a6014';
import { C11B_LINES, C11B_TRACKS, MIRROR_SUM } from './audio-c11b.js?v=9507974a6014';
import { TOP_TRACKS } from './audio-top.js?v=9507974a6014';

const { SHARP, FLAT, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView, FILL } = C9A_TOOLS;
const { shift } = C9C_TOOLS;
const F = { sp: FLAT };
const S = { sp: SHARP };
const SONG = C9D_SONG;



export function splitBars(str, bar = 16) {
const out = [];
let cur = [];
let n = 0;
for (const t of String(str).trim().split(/\s+/)) {
cur.push(t);
n += Number(/:(\d+)/.exec(t)[1]);
if (n >= bar) {
if (n > bar) throw new Error(`c11d splitBars: ${t}`);
out.push(cur.join(' '));
cur = [];
n = 0;
}
}
if (cur.length) throw new Error('c11d splitBars: のこり');
return out;
}

const to16 = (b) => {
const ts = b.trim().split(/\s+/);
const last = ts.pop();
const m = /^([^:]+):(\d+)(.*)$/.exec(last);
return [...ts, `${m[1]}:${Number(m[2]) + 4}${m[3]}`].join(' ');
};

const soft = (b) => b.replace(/!/g, '');




const SC = {
intro: ['Cm', 'G'],
A: ['Cm', 'G', 'Ab', 'G', 'Cm', 'Fm Bb', 'Ab G', 'Cm'],
B: ['Ab', 'Eb', 'Fm', 'Cm', 'Ab', 'Fm', 'G', 'G'],
};
const SCALE_A = [
'G5:8! Eb6:8', 'D6:8! B5:4 G5:4', 'C6:8! Eb6:8', 'D6:12! r:4',
'C6:8! G6:8', 'F6:8! D6:8', 'Eb6:8! D6:4 B5:4', 'C6:12! r:4',
];
const SCALE_B = [
'Eb6:8! C6:8', 'Bb5:8! G5:8', 'Ab5:8! C6:4 F6:4', 'Eb6:12! r:4',
'C6:8! Eb6:8', 'F6:8! Ab6:8', 'G6:8! F6:4 D6:4', 'B5:12! r:4',
];

const GLINT = ['r:6 4:2? r:8', 'r:10 3:2? r:4'];

const c11dScale = {
bpm: 66, bar: 16, reverb: 0.6, fill: 0, night: {},
parts: [

{ i: 'bell', v: 0.085, role: 'lead' },
{ i: 'sub_bass', v: 0.15, role: 'bass' },

{ i: 'organ', v: 0.028, role: 'harmony', minIntensity: 0, pan: -0.2 },

{ i: 'strings', v: 0.022, role: 'harmony', minIntensity: 0, pan: 0.2 },
{ i: 'musicbox', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.05 },
{ drums: true, v: 0.22, minIntensity: 0 },
],
sections: {
intro: [
'C6:8! r:8 G5:8! r:8',
bassLine(SC.intro, '1:16', { lo: 36, ...F }),
pad(SC.intro, { center: 60, mods: '?', ...F }),
rest(2),
arp(SC.intro, ['r:16', 'r:10 3:2? r:4'], { center: 84, ...F }),
drums(2, 'tl:4? r:12', { last: 'tl:4? r:8 tl:2? tl:2?' }),
],
A: [
bars(SCALE_A),
bassLine(SC.A, ['1:16', '1:16', '1:16', '1:16', '1:16', '1:8! 1:8', '1:8! 1:8', '1:16'], { lo: 36, ...F }),
pad(SC.A, { center: 60, ...F }),
`${rest(4)} ${guide(SC.A.slice(4), 'x:16', { center: 76, ...F })}`,
arp(SC.A, GLINT, { center: 84, ...F }),
drums(8, ['tl:4? r:12', 'r:16'], { last: 'tl:4? r:4 tl:2? r:2 tl:2? tl:2?' }),
],

B: [
bars(SCALE_B),
bassLine(SC.B, '1:8! 5:8', { lo: 36, ...F }),
pad(SC.B, { center: 62, ...F }),
guide(SC.B, 'x:8 x:8', { center: 77, ...F }),
arp(SC.B, ['r:6 4:2? r:6 3:2?', 'r:10 3:2? r:4'], { center: 84, ...F }),
drums(8, ['tl:4? r:12', 'r:8 tl:4? r:4'], { first: 'c:4? r:12', last: 'tl:4? r:4 tl:2? tl:2? t:2? th:2?' }),
],
},
form: ['intro', 'A', 'B'],
loopFrom: 1,
};









const TW = {
intro: ['Am', 'E'],
A: ['C', 'F', 'G', 'Am', 'Am', 'F', 'Dm', 'E'],
B: ['Em', 'Am', 'F', 'G', 'C', 'Am', 'Dm', 'E'],
C: ['F', 'G', 'Em', 'Am', 'Dm', 'E', 'F', 'E'],
};
const TOWER_INTRO = 'r:16 r:8 B5:4 G#5:4';
const TOWER_A = [
'E5:16!', 'F5:8! A5:8', 'G5:4! A5:4 B5:4 D6:4', 'C6:8! B5:4 A5:4',
'E5:12! r:4', 'F5:8! A5:8', 'F5:4! A5:4 D6:4 F6:4', 'E6:8! B5:4 G#5:4',
];
const TOWER_B = [
'B5:16!', 'C6:8! E6:8', 'A5:4! C6:4 F6:4 E6:4', 'D6:12! r:4',
'C6:16!', 'C6:8! E6:8', 'F6:4! E6:4 D6:4 A5:4', 'G#5:8! B5:4 E6:4',
];

const TOWER_C = [
'A5:4! C6:4 F6:8', 'B5:4! D6:4 G6:8', 'B5:4! E6:4 G6:8', 'C6:4! E6:4 A6:8',
'A6:6! F6:2 D6:8', 'G#6:6! E6:2 B5:8', 'A6:4! F6:4 C6:4 A5:4', 'B5:8! G#5:4 E5:4',
];

export const TOWER_ISLE_SHIFT = 3;
export const TOWER_ISLE = C11A_LINES.isleA.slice(0, 2).map((b) => shift(b, TOWER_ISLE_SHIFT));

export const TOWER_MOON_SHIFT = 5;
export const TOWER_MOON = C11B_LINES.towerA.slice(0, 2).map((b) => shift(b, TOWER_MOON_SHIFT));

export const TOWER_HALL_DR = 'R:4? sh:2? sh:2? R:4? sh:2? sh:2?';

export const TOWER_SONG = SONG.phrases[0].slice(0, 2);

export const TOWER_INTENSITY = [0, 0.25, 0.5, 0.75, 1];

const STAR = 'r:4 2:1? r:5 r:2 3:1? r:3';
const THINK = 'r:8 0:2? 2:2? 1:2? 3:2?';
const CLIMB = 'k:4! h:2? h:2? tl:4 h:2? k:2';

const c11dTower = {
bpm: 104, bar: 16, reverb: 0.4, fill: 0, night: {},
parts: [
{ i: 'brass', v: 0.062, role: 'lead', minIntensity: 0 },
{ i: 'bass', v: 0.16, role: 'bass', minIntensity: 0 },

{ i: 'bell', v: 0.05, role: 'harmony', minIntensity: 0.25, pan: -0.25 },

{ i: 'marimba', v: 0.075, role: 'harmony', minIntensity: 0.5, pan: 0.25 },

{ i: 'flute', v: 0.085, role: 'harmony', minIntensity: 1, pan: 0 },
{ drums: true, v: 0.3, minIntensity: 0 },

{ drums: true, v: 0.2, minIntensity: 0.75 },
],
sections: {
intro: [
TOWER_INTRO,
bassLine(TW.intro, ['1:16', '1:4! 1:4 1:4 1:4'], { lo: 40, ...S }),
arp(TW.intro, ['r:16', STAR], { center: 84, ...S }),
arp(TW.intro, ['r:16', THINK], { center: 72, ...S }),
rest(2),
drums(2, 'k:4! r:12', { last: 'k:4! r:4 tl:2 tl:2 t:2 th:2' }),
drums(2, 'r:16', { last: 'r:8 R:4? sh:2? sh:2?' }),
],
A: [
bars(TOWER_A),
bassLine(TW.A, '1:4! 5:4 8:4 5:4', { lo: 40, ...S }),
`${bars(TOWER_ISLE)} ${arp(TW.A.slice(2), STAR, { center: 84, ...S })}`,
`${arp(TW.A.slice(0, 4), THINK, { center: 72, ...S })} ${bars(TOWER_MOON)} ${arp(TW.A.slice(6), THINK, { center: 72, ...S })}`,
rest(8),
drums(8, CLIMB, { last: 'k:4! h:2? h:2? s:2 s:2 t:2 th:2' }),
drums(8, TOWER_HALL_DR),
],
B: [
bars(TOWER_B),
bassLine(TW.B, '1:4! 5:4 8:4 5:4', { lo: 40, ...S }),
arp(TW.B, STAR, { center: 84, ...S }),
arp(TW.B, THINK, { center: 72, ...S }),
`${rest(4)} ${bars(TOWER_SONG)} ${rest(2)}`,
drums(8, CLIMB, { first: 'c:4! h:2? h:2? tl:4 h:2? k:2', last: 'k:4! h:2? s:2 s:2 s:2 t:2 th:2' }),
drums(8, TOWER_HALL_DR, { last: 'R:4? sh:2? sh:2? R:2? R:2? R:2? R:2?' }),
],

C: [
bars(TOWER_C),
bassLine(TW.C, '1:2! 1:2 8:2 1:2 5:2 1:2 8:2 1:2', { lo: 40, ...S }),
arp(TW.C, 'r:2 1:1? r:3 r:2 2:1? r:3 r:2 3:1? r:1', { center: 84, ...S }),
arp(TW.C, '0:2 1:2 2:2 3:2 0:2 1:2 2:2 3:2', { center: 72, ...S }),
rest(8),
drums(8, 'k:2! h:2 tl:2 h:2 k:2 k:2 t:2 h:2', { first: 'c:2! h:2 tl:2 h:2 k:2 k:2 t:2 h:2', last: FILL }),
drums(8, TOWER_HALL_DR, { last: 'R:2? R:2? R:2? R:2? sh:2? sh:2? sh:2? sh:2?' }),
],
},
form: ['intro', 'A', 'B', 'C'],
loopFrom: 1,
};





export const DUO_BLOCK = 4;
export const DUO_MIRROR_SHIFT = -2;
const mirrorBlock = (list) => list.map((b) => shift(to16(b), DUO_MIRROR_SHIFT));
const OBORO_SRC = { A: splitBars(C11B_TRACKS.c11b_oboro.sections.A[0]), B: splitBars(C11B_TRACKS.c11b_oboro.sections.B[0]) };

export const DUO_BLOCKS = {
A: [
{ who: 'mirror', bars: mirrorBlock(MIRROR_LINES.A.q), ch: ['Dm', 'F', 'Bb', 'Dm'] },
{ who: 'oboro', bars: OBORO_SRC.A.slice(0, 4), ch: ['Dm', 'Eb', 'Gm', 'Dsus4'] },
{ who: 'mirror', bars: mirrorBlock(MIRROR_LINES.A.a), ch: ['Am', 'Bb', 'C7', 'A7'] },
{ who: 'oboro', bars: OBORO_SRC.A.slice(4, 8), ch: ['Bb', 'Eb', 'Gm', 'Dm'] },
],
B: [
{ who: 'mirror', bars: mirrorBlock(MIRROR_LINES.B.q), ch: ['F', 'Bb', 'C', 'F'] },
{ who: 'oboro', bars: OBORO_SRC.B.slice(0, 4), ch: ['Gm', 'Eb', 'Bb', 'Dsus4'] },
{ who: 'mirror', bars: mirrorBlock(MIRROR_LINES.B.a), ch: ['F', 'Gm', 'Dm', 'C'] },
{ who: 'oboro', bars: OBORO_SRC.B.slice(4, 8), ch: ['Gm', 'Eb', 'Bb', 'A'] },
],
};
const MIRROR_DR = 'k:2! h:2 s:2 h:2 k:2 h:2 s:2 h:2';
const OBORO_DR = 'tl:2! h:2 R:2 h:2 tl:2 tl:2 R:2 h:2';

const SWAP_FILL = ['k:2! h:2 s:2 h:2 s:1 s:1 s:1 s:1 t:2 tl:2', 'tl:2! tl:2 R:2 tl:2 t:2 t:2 th:2 th:2'];
function duoSection(blocks, { first } = {}) {
const prog = blocks.flatMap((b) => b.ch);
const isM = (b) => b.who === 'mirror';
return [
blocks.map((b) => (isM(b) ? bars(b.bars) : rest(DUO_BLOCK))).join(' '),
blocks.map((b) => bassLine(b.ch, isM(b) ? '1:2! 1:2 8:2 1:2 5:2! 1:2 8:2 1:2' : '1:4! 1:4 1:4 1:4', { lo: 38, ...F })).join(' '),
blocks.map((b) => (isM(b) ? rest(DUO_BLOCK) : bars(b.bars))).join(' '),
blocks.map((b) => (isM(b) ? comp(b.ch, 'r:4 x:2. r:2 r:4 x:2. r:2', { center: 64, ...F }) : arp(b.ch, '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2', { center: 69, ...F }))).join(' '),
pad(prog, { center: 60, mods: '?', ...F }),
blocks.map((b, k) => drums(DUO_BLOCK, isM(b) ? MIRROR_DR : OBORO_DR, { first: k === 0 ? first : undefined, last: SWAP_FILL[isM(b) ? 0 : 1] })).join(' '),
];
}
const DU = { intro: ['Dm', 'A'] };

const c11dDuo = {
bpm: 152, bar: 16, reverb: 0.3, fill: 0, night: {},
parts: [

{ i: 'organ', v: 0.07, role: 'lead' },
{ i: 'bass', v: 0.18, role: 'bass' },

{ i: 'flute', v: 0.1, role: 'harmony', minIntensity: 0, pan: 0 },

{ i: 'pluck', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.25 },
{ i: 'strings', v: 0.024, role: 'harmony', minIntensity: 0, pan: 0.25 },
{ drums: true, v: 0.4, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 E5:4! C#6:4',
bassLine(DU.intro, ['1:2! r:2 1:2! r:2 1:2! r:6', '1:2! 1:2 1:2 1:2 5:2! 5:2 5:2 5:2'], { lo: 38, ...F }),
'r:16 r:12 D6:4',
comp(DU.intro, ['x:2! r:2 x:2! r:2 x:2! r:6', 'r:4 x:2. r:2 r:4 x:2. r:2'], { center: 64, ...F }),
pad(DU.intro, { center: 60, mods: '?', ...F }),
drums(2, ['k:2! r:2 k:2! r:2 k:2! r:6', 'k:2! s:2 s:2 k:2 s:1 s:1 s:2 t:2 th:2']),
],
A: duoSection(DUO_BLOCKS.A),
B: duoSection(DUO_BLOCKS.B, { first: 'c:2! h:2 s:2 h:2 k:2 h:2 s:2 h:2' }),
},
form: ['intro', 'A', 'B'],
loopFrom: 1,

phases: [1, 1.05, 1.1, 1.15].map((tempo) => ({ transpose: 0, tempo })),

pinch: { n: 'D6:2 Eb6:2 D6:2 A5:2 D6:2 Eb6:2 D6:2 F6:2', i: 'chip_arp', v: 0.03 },
};






export const QUEEN_STAR = 'G6';
const star = (n) => `${QUEEN_STAR}:${n * 16}`;
const QN = {
intro: ['Cm', 'G'],
A: ['Cm', 'Ab', 'Fm', 'G', 'Cm', 'Eb', 'Fm G', 'Cm'],
B: ['Ab', 'Bb', 'Gm', 'Cm', 'Fm', 'Bb', 'Eb', 'G'],
C: ['Cm', 'Cm', 'Ab', 'Ab', 'Fm', 'Fm', 'G', 'G'],
A2: ['Cm', 'Ab', 'Fm', 'G', 'Cm', 'Eb', 'Fm G', 'Cm'],
};
const QUEEN_A = [
'G5:6! C6:2 Eb6:8', 'Eb6:4! C6:4 Ab5:8', 'F5:6! Ab5:2 C6:8', 'B5:8! D6:4 G5:4',
'C6:6! Eb6:2 G6:8', 'Bb5:4! G5:4 Eb6:8', 'D6:4! C6:4 B5:4 D6:4', 'C6:12! r:4',
];
const QUEEN_B = [
'Eb6:6! F6:2 Eb6:4 C6:4', 'D6:6! Eb6:2 F6:8', 'G6:6! F6:2 D6:8', 'Eb6:12! r:4',
'C6:6! D6:2 Eb6:4 F6:4', 'F6:4! Eb6:4 D6:8', 'Eb6:4! G6:4 Bb5:4 Eb6:4', 'D6:8! B5:4 G5:4',
];
const QUEEN_C = [
'G5:16!', 'Eb5:8! G5:8', 'C6:16!', 'Ab5:8! C6:8',
'F5:16!', 'Ab5:8! F5:8', 'G5:16!', 'B5:12! r:4',
];
const QUEEN_A2 = [...QUEEN_A.slice(0, 6), 'D6:4! B5:4 G5:4 B5:4', 'C6:12! r:4'];

const QBELL = 'r:2 2:2? r:2 1:2? r:2 2:2? r:2 3:2?';
const QDR = 'k:4! h:2? h:2? s:4 h:2? h:2?';
export const QUEEN_TEMPOS = [1, 1.06, 1.12, 1.18];

const c11dQueen = {
bpm: 116, bar: 16, reverb: 0.45, fill: 0, night: {},
parts: [
{ i: 'brass', v: 0.068, role: 'lead' },
{ i: 'bass', v: 0.17, role: 'bass' },

{ i: 'organ', v: 0.026, role: 'harmony', minIntensity: 0, pan: 0 },
{ i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0, pan: -0.25 },
{ i: 'bell', v: 0.035, role: 'harmony', minIntensity: 0, pan: 0.25 },
{ drums: true, v: 0.36, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 G5:4! B5:4',
bassLine(QN.intro, ['1:16', '1:4! 1:4 1:4 1:4'], { lo: 36, ...F }),
star(2),
pad(QN.intro, { center: 62, mods: '?', ...F }),
arp(QN.intro, ['r:16', QBELL], { center: 81, ...F }),
drums(2, 'tl:4! r:12', { last: 'k:4! r:4 tl:2 tl:2 t:2 th:2' }),
],
A: [
bars(QUEEN_A),
bassLine(QN.A, '1:4! 1:4 1:4 1:4', { lo: 36, ...F }),
`${star(4)} ${star(4)}`,
pad(QN.A, { center: 62, ...F }),
arp(QN.A, QBELL, { center: 81, ...F }),
drums(8, QDR, { last: 'k:4! h:2? s:2 s:2 s:2 t:2 th:2' }),
],

B: [
bars(QUEEN_B),
bassLine(QN.B, '1:8! 5:8', { lo: 36, ...F }),
`${star(4)} ${star(4)}`,
pad(QN.B, { center: 64, ...F }),
arp(QN.B, 'r:2 2:2? 1:2? 2:2? r:2 3:2? 2:2? 1:2?', { center: 81, ...F }),
drums(8, 'k:4! h:2? h:2? s:4 k:2 h:2?', { first: 'c:4! h:2? h:2? s:4 k:2 h:2?', last: FILL }),
],

C: [
bars(QUEEN_C),
bassLine(QN.C, '1:16', { lo: 36, ...F }),
`${star(4)} ${star(4)}`,
pad(QN.C, { center: 60, mods: '?', ...F }),
arp(QN.C, ['r:16', 'r:10 2:2? r:4'], { center: 81, ...F }),
drums(8, ['tl:4! r:12', 'tl:4? r:12'], { last: 'tl:4! r:4 tl:2 tl:2 t:2 th:2' }),
],
A2: [
bars(QUEEN_A2),
bassLine(QN.A2, [...Array(7).fill('1:4! 1:4 1:4 1:4'), '1:16'], { lo: 36, ...F }),
`${star(4)} ${star(4)}`,
pad(QN.A2, { center: 62, ...F }),
arp(QN.A2, QBELL, { center: 81, ...F }),
drums(8, QDR, { first: 'c:4! h:2? h:2? s:4 h:2? h:2?', last: 'k:4! r:4 tl:2 tl:2 r:4' }),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,

phases: QUEEN_TEMPOS.map((tempo) => ({ transpose: 0, tempo })),

pinch: { n: Array.from({ length: 8 }, () => 'C6:1 G6:1').join(' '), i: 'pluck', v: 0.03 },
};






export const ENDING5_HEAD = splitBars(TOP_TRACKS.ending5.ch[0].n).slice(0, 4);
export const EIGHT_LAST_CHORD = 'G';
const EI = { intro: ['Am'], head: ['C', 'G', 'Am', 'F'], last: [EIGHT_LAST_CHORD] };
export const EIGHT_RUN = `r:2 ${['D6', 'E6', 'F6', 'G6', 'A6', 'B6'].map((n) => `${n}:1?`).join(' ')} C7:2? ${EIGHTH_NOTE}:6!`;
const c11dEight = {
bpm: 88, bar: 16, once: true, reverb: 0.55, night: {},
parts: [
{ i: 'flute', v: 0.1, role: 'lead' },
{ i: 'sub_bass', v: 0.14, role: 'bass' },
{ i: 'pad', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.15 },

{ i: 'musicbox', v: 0.034, role: 'harmony', minIntensity: 0, pan: 0.2 },

{ i: 'bell', v: 0.05, role: 'harmony', minIntensity: 0, pan: -0.05 },
{ drums: true, v: 0.2, minIntensity: 0 },
],
sections: {
S: [
`r:16 ${ENDING5_HEAD.map(soft).join(' ')} B5:8 D6:8`,
`${bassLine(EI.intro, '1:16', { lo: 33 })} ${bassLine(EI.head, '1:8 5:8', { lo: 36 })} ${bassLine(EI.last, '1:16', { lo: 36 })}`,
`${pad(EI.intro, { center: 57, mods: '?' })} ${pad(EI.head, { center: 60, mods: '?' })} ${pad(EI.last, { center: 62 })}`,

`${arp(EI.intro, '0:2? 1:2? 2:2? 3:2? 4:2? 5:2? 6:2? 7:2?', { center: 66 })} ${arp(EI.head, '0:2? 1:2? 2:2? 3:2? 2:2? 1:2? 2:2? 3:2?', { center: 72 })} ${arp(EI.last, '3:2? r:14', { center: 72 })}`,
`${rest(5)} ${EIGHT_RUN}`,
`${rest(4)} r:12 tl:2? tl:2? c:8? r:8`,
],
},
form: ['S'],
};







export const SONG8 = ['A5:6! C6:2 F6:8', 'G6:6! F6:2 D6:8', 'E6:4! C6:4 A5:4 E6:4', 'D6:8! C6:8'];
export const SONG8_CHORDS = ['F', 'G', 'Am', 'G C'];
export const SONG_ALL = [...SONG.phrases, SONG8];
export const SONG_ALL_CHORDS = [...SONG.chords, SONG8_CHORDS];
const Q2 = {
intro: ['C', 'G'],
S: SONG_ALL_CHORDS.slice(0, 4).flat(),
T: SONG_ALL_CHORDS.slice(4, 8).flat(),
};
const Q2_DR = 'k:4! h:2 h:2 s:4 h:2 k:2';
const phraseDr = (n, { first } = {}) => Array.from({ length: n }, (_, k) => drums(4, Q2_DR, {
first: k === 0 && first ? first : undefined,
last: k === n - 1 ? 'k:2! k:2 s:2 s:2 t:2 t:2 th:2 c:2!' : 'k:4! h:2 s:2 s:2 s:2 t:2 th:2',
})).join(' ');

const c11dQueen2 = {
bpm: 126, bar: 16, reverb: 0.4, fill: 0, night: {},
parts: [

{ i: 'flute', v: 0.125, role: 'lead' },
{ i: 'bass', v: 0.18, role: 'bass' },

{ i: 'organ', v: 0.024, role: 'harmony', minIntensity: 0, pan: 0 },

{ i: 'strings', v: 0.034, role: 'harmony', minIntensity: 0, pan: -0.2 },

{ i: 'brass', v: 0.032, role: 'harmony', minIntensity: 0, pan: 0.2 },
{ drums: true, v: 0.42, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 G5:4! B5:4',
bassLine(Q2.intro, ['1:4! 5:4 8:4 5:4', '1:4! 5:4 1:4! 5:4'], { lo: 36 }),
star(2),
pad(Q2.intro, { center: 62 }),
comp(Q2.intro, ['x:4! r:4 x:4 r:4', 'x:2! r:2 x:2 r:2 x:2! r:2 x:4'], { center: 65 }),
drums(2, 'k:4! h:2 h:2 s:4 h:2 k:2', { last: 'k:2! k:2 s:2 s:2 s:1 s:1 t:1 t:1 th:2 c:2!' }),
],
S: [
bars(SONG_ALL.slice(0, 4).flat()),
bassLine(Q2.S, '1:4! 5:4 8:4 5:4', { lo: 36 }),
`${star(4)} ${star(4)} ${star(4)} ${star(4)}`,
pad(Q2.S, { center: 62 }),
comp(Q2.S, 'r:4 x:2! r:2 r:4 x:2 r:2', { center: 65 }),
phraseDr(4, { first: 'c:4! h:2 h:2 s:4 h:2 k:2' }),
],
T: [
bars(SONG_ALL.slice(4, 8).flat()),
bassLine(Q2.T, '1:4! 5:4 8:4 5:4', { lo: 36 }),
`${star(4)} ${star(4)} ${star(4)} ${star(4)}`,
`${pad(Q2.T.slice(0, 8), { center: 62 })} ${bars(SONG_ALL.slice(6, 8).flat().map((b) => shift(b, -12)))}`,
comp(Q2.T, 'x:2! r:2 x:2 r:2 r:4 x:4', { center: 65 }),
phraseDr(4, { first: 'c:4! h:2 h:2 s:4 h:2 k:2' }),
],
},
form: ['intro', 'S', 'T'],
loopFrom: 1,
phases: [1, 1.04, 1.08, 1.12].map((tempo) => ({ transpose: 0, tempo })),

pinch: { n: Array.from({ length: 8 }, () => 'C6:1 G6:1').join(' '), i: 'pluck', v: 0.03 },
};







const LP = {
intro: ['D', 'A'],
A: ['D', 'A', 'Bm', 'A7', 'G A7', 'Bm', 'A7 Em', 'A7'],
B: ['A7 D', 'A7', 'Bm7 A7', 'Bm7', 'A7', 'A7', 'D', 'A7'],
A2: ['D', 'A', 'Bm', 'A7', 'G A7', 'Bm', 'A7', 'D'],
};

const LAMPS6 = '0:2 1:2 2:2 3:2 4:2 5:2 r:4';
const LAMP_DR = 'k:2! sh:2 R:2 sh:2 k:2 k:2 R:2 sh:2';
const LAMP_PAIR = { A: ['frontA', 'backA'], B: ['frontB', 'backB'], A2: ['frontA2', 'backA2'] };

export const LAMP_INTRO_FRONT = 'D6:4! A5:4 D6:4 r:4 A5:2! B5:2 C#6:2 D6:2 E6:4! C#6:4';
export const LAMP_INTRO_BACK = C9C_TOOLS.mirror(LAMP_INTRO_FRONT, MIRROR_SUM);

const c11dLamps = {
bpm: 104, bar: 16, reverb: 0.38, fill: 0, night: {},
parts: [

{ i: 'pluck', v: 0.19, role: 'lead' },
{ i: 'bass', v: 0.2, role: 'bass' },

{ i: 'flute', v: 0.085, role: 'harmony', minIntensity: 0, pan: 0.1 },
{ i: 'strings', v: 0.026, role: 'harmony', minIntensity: 0, pan: -0.2 },

{ i: 'musicbox', v: 0.036, role: 'harmony', minIntensity: 0, pan: 0.1 },
{ drums: true, v: 0.36, minIntensity: 0 },
],
sections: {
intro: [
LAMP_INTRO_FRONT,
bassLine(LP.intro, '1:2! r:2 5:2 r:2 1:2! r:2 5:2 r:2', { lo: 38, ...S }),
LAMP_INTRO_BACK,
pad(LP.intro, { center: 57, mods: '?', ...S }),
arp(LP.intro, LAMPS6, { center: 80, ...S }),
drums(2, 'k:2! r:6 R:2 sh:2 R:2 sh:2', { last: 'k:2! sh:2 R:2 sh:2 k:2 R:2 R:2 R:2' }),
],
...Object.fromEntries(Object.entries(LAMP_PAIR).map(([nm, [fk, bk]]) => [nm, [
bars(C11B_LINES[fk]),
bassLine(LP[nm], nm === 'A2'
? [...Array(7).fill('1:2! r:2 5:2 r:2 1:2! r:2 5:2 r:2'), '1:2! r:2 5:2 r:2 1:4! r:4']
: '1:2! r:2 5:2 r:2 1:2! r:2 5:2 r:2', { lo: 38, ...S }),
bars(C11B_LINES[bk]),
pad(LP[nm], { center: 57, mods: nm === 'B' ? '' : '?', ...S }),
arp(LP[nm], nm === 'B' ? ['r:6 4:2? r:6 3:2?', 'r:2 5:2? r:4 r:6 4:2?'] : ['r:6 4:2? r:8', 'r:16'], { center: 80, ...S }),
drums(8, LAMP_DR, nm === 'A2'
? { first: 'c:2! sh:2 R:2 sh:2 k:2 k:2 R:2 sh:2', last: 'k:2! sh:2 R:2 sh:2 k:4! r:4' }
: { last: 'k:2! sh:2 R:2 R:2 k:2 R:2 R:2 R:2' }),
]])),
},
form: ['intro', 'A', 'B', 'A2'],
loopFrom: 1,
};







const EN = {
intro: ['C'],
s12: SONG_ALL_CHORDS.slice(0, 2).flat(),
s34: SONG_ALL_CHORDS.slice(2, 4).flat(),
s56: SONG_ALL_CHORDS.slice(4, 6).flat(),
s7: SONG_ALL_CHORDS[6],
s8: SONG_ALL_CHORDS[7],
outro: ['C'],
};
export const END_BPM = { intro: 90, s12: 108, s34: 108, s56: 108, s7: 108, s8: 96, outro: 80 };
const echoBell = (phrases) => phrases.map((ph) => `r:16 r:16 r:16 r:8 ${shift(`${ph[3].trim().split(/\s+/).find((t) => !t.startsWith('r:')).split(':')[0]}:8`, 12)}?`).join(' ');
const HARP = '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2';

const c11dEnd = {
bpm: 108, bar: 16, once: true, reverb: 0.5, night: {},
parts: [
{ i: 'flute', v: 0.11, role: 'lead' },
{ i: 'sub_bass', v: 0.15, role: 'bass' },
{ i: 'strings', v: 0.034, role: 'harmony', minIntensity: 0, pan: -0.2 },
{ i: 'pluck', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0.25 },
{ i: 'bell', v: 0.04, role: 'harmony', minIntensity: 0, pan: -0.05 },
{ drums: true, v: 0.3, minIntensity: 0 },
],
sections: {

intro: { bpm: END_BPM.intro, ch: [
'r:16',
bassLine(EN.intro, '1:16', { lo: 36 }),
rest(1),
arp(EN.intro, '0:4? 1:4? 2:4? 3:4?', { center: 64 }),
`${['D6', 'E6', 'F6', 'G6', 'A6', 'B6', 'C7'].map((n) => `${n}:2?`).join(' ')} ${EIGHTH_NOTE}:2?`,
'r:16',
] },

s12: { bpm: END_BPM.s12, ch: [
bars(SONG_ALL.slice(0, 2).flat()),
bassLine(EN.s12, '1:16', { lo: 36 }),
rest(8),
arp(EN.s12, HARP, { center: 64 }),
echoBell(SONG_ALL.slice(0, 2)),
rest(8),
] },

s34: { bpm: END_BPM.s34, ch: [
bars(SONG_ALL.slice(2, 4).flat()),
bassLine(EN.s34, '1:8! 5:8', { lo: 36 }),
pad(EN.s34, { center: 62, mods: '?' }),
arp(EN.s34, HARP, { center: 64 }),
echoBell(SONG_ALL.slice(2, 4)),
drums(8, 'r:16', { last: 'r:12 tl:2? tl:2' }),
] },

s56: { bpm: END_BPM.s56, ch: [
bars(SONG_ALL.slice(4, 6).flat()),
bassLine(EN.s56, '1:4! 5:4 8:4 5:4', { lo: 36 }),
pad(EN.s56, { center: 64 }),
arp(EN.s56, '0:1 1:1 2:1 3:1 4:1 3:1 2:1 1:1 0:1 1:1 2:1 3:1 4:1 5:1 4:1 3:1', { center: 66 }),
echoBell(SONG_ALL.slice(4, 6)),
drums(8, 'k:4! r:4 tl:4 r:4', { first: 'c:4! r:4 tl:4 k:4', last: 'k:4! r:4 tl:2 tl:2 t:2 th:2' }),
] },

s7: { bpm: END_BPM.s7, ch: [
bars(SONG_ALL[6]),
bassLine(EN.s7, ['1:4! 5:4 8:4 5:4', '1:4! 5:4 8:4 5:4', '1:4! 5:4 1:4! 5:4', '1:16!'], { lo: 36 }),
bars(SONG_ALL[6].map((b) => shift(b, -12))),
arp(EN.s7, ['0:2 1:2 2:2 3:2 4:2 3:2 2:2 1:2', '0:2 1:2 2:2 3:2 4:2 3:2 2:2 1:2', '0:2 1:2 2:2 3:2 4:2 3:2 2:2 1:2', '0:2 1:2 2:2 3:2 4:2 5:2 6:2 7:2'], { center: 64 }),
bars(['G6:4? r:12', 'r:16', 'r:16', 'C7:8! r:8']),
drums(4, 'k:4! r:4 tl:4? r:4', { first: 'c:4! r:4 tl:4? r:4', last: 'c:4! r:4 tl:4? r:4' }),
] },

s8: { bpm: END_BPM.s8, ch: [
bars(SONG_ALL[7]),
bassLine(EN.s8, ['1:8! 5:8', '1:8! 5:8', '1:8! 5:8', '1:8! 1:8'], { lo: 36 }),
pad(EN.s8, { center: 62 }),
arp(EN.s8, HARP, { center: 64 }),
bars(['r:16', `r:8 ${EIGHTH_NOTE}:8?`, 'r:16', 'r:8 C7:8?']),
drums(4, 'tl:4? r:12', { last: 'tl:4? r:12' }),
] },

outro: { bpm: END_BPM.outro, ch: [
'C6:12 r:4',
bassLine(EN.outro, '1:16', { lo: 36 }),
pad(EN.outro, { center: 62, mods: '?' }),
arp(EN.outro, '0:2? 1:2? 2:2? 3:2? 4:4? r:4', { center: 64 }),
'r:4 E6:4? G6:4? C7:4?',
'r:16',
] },
},
form: ['intro', 's12', 's34', 's56', 's7', 's8', 'outro'],
};

for (const tr of [c11dScale, c11dTower, c11dDuo, c11dQueen, c11dEight, c11dQueen2, c11dLamps, c11dEnd]) tr.ch = oldView(tr);

c11dTower.ch = c11dTower.ch.map((ch) => ({ ...ch, v: Math.round(ch.v * (ch.drums ? 0.55 : 0.75) * 1000) / 1000 }));


export const C11D_LINES = {
scaleA: SCALE_A, scaleB: SCALE_B, towerA: TOWER_A, towerB: TOWER_B, towerC: TOWER_C,
queenA: QUEEN_A, queenB: QUEEN_B, queenC: QUEEN_C, queenA2: QUEEN_A2, bridgeLast: BRIDGE_LAST,
};
export const C11D_CHORDS = { scale: SC, tower: TW, duo: DU, queen: QN, eight: EI, queen2: Q2, lamps: LP, end: EN };


export const C11D_TRACKS = {
c11d_scale: c11dScale,
c11d_tower: c11dTower,
c11d_duo: c11dDuo,
c11d_queen: c11dQueen,
c11d_eight: c11dEight,
c11d_queen2: c11dQueen2,
c11d_lamps: c11dLamps,
c11d_end: c11dEnd,
};
export const C11D_IDS = Object.keys(C11D_TRACKS);
