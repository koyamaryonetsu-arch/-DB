



















import { C9A_TOOLS } from './audio-c9a.js?v=d0c8a3112ff6';
import { C9C_TOOLS } from './audio-c9c.js?v=d0c8a3112ff6';
import { C9D_SONG } from './audio-c9d.js?v=d0c8a3112ff6';

const { SHARP, FLAT, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView } = C9A_TOOLS;
const { shift, midiOfName } = C9C_TOOLS;
const F = { sp: FLAT };
const F12 = { sp: SHARP, bar: 12 };





const ST = {
intro: ['Dm', 'A'],
A: ['Dm', 'Bb', 'C', 'Am', 'Dm', 'Gm', 'A', 'Dm'],
B: ['F', 'C', 'Bb', 'Gm', 'Dm', 'Bb', 'A', 'D'],
C: ['F', 'Gm', 'Am', 'Bb', 'C', 'Dm', 'Bb', 'A'],
A2: ['Dm', 'Bb', 'C', 'Am', 'Dm', 'Gm', 'A', 'Dm A'],
};

const TOWER_A = [
'A4:4! D5:4 E5:4 F5:4', 'G5:6! F5:2 D5:8', 'E5:4! G5:4 C6:6 B5:2', 'A5:12! r:4',
'D6:4! C6:2 A5:2 F5:4 A5:4', 'G5:6! Bb5:2 D6:8', 'C#6:4! B5:2 A5:2 E5:4 G5:4', 'F5:12! r:4',
];
const TOWER_B = [
'A5:4! C6:4 F6:6 E6:2', 'D6:4! C6:4 G5:8', 'F5:4! D5:2 F5:2 Bb5:4 D6:4', 'C6:6! Bb5:2 G5:8',
'A5:4! F5:2 D5:2 E5:4 F5:4', 'G5:4! F5:2 E5:2 D5:4 Bb5:4', 'A5:4! G5:2 F5:2 E5:4 C#5:4', 'D5:16!',
];

const STAIR_C = [
'F5:4! A5:4 C6:8', 'G5:4! Bb5:4 D6:8', 'A5:4! C6:4 E6:8', 'Bb5:4! D6:4 F6:8',
'E6:4! C6:4 G5:4 C6:4', 'D6:6! E6:2 F6:8', 'F6:4! E6:2 D6:2 Bb5:4 D6:4', 'C#6:8! E6:4 A5:4',
];
const STAIR_A2 = [...TOWER_A.slice(0, 7), 'D5:8! E5:4 C#5:4'];

const STAR_ARP = '0:2 1:2 2:2 3:2 2:2 1:2 0:2 r:2';
const STAR_ARP_DOWN = '3:2 2:2 1:2 0:2 1:2 2:2 3:2 r:2';

const STAR_BELL = 'r:4 2:1? r:5 r:2 3:1? r:3';
const STAR_RISE = 'r:8 0:1? 1:1? 2:1? 3:1? 4:1? 5:1? 6:2?';
const starBells = (prog) => prog.map((c, i) => arp([c.split(' ')[0]], i % 4 === 3 ? STAR_RISE : STAR_BELL, { center: 78, ...F })).join(' ');
const CLIMB_DR = 'k:4! h:4? s:4 h:4?';

export const GATE_INTENSITY = [0, 0.25, 0.5, 0.75, 1];
export const STAIRS_PHASES = [0, 1, 2, 3, 4].map((n) => ({ transpose: n, tempo: Math.round((1 + n * 0.01) * 100) / 100 }));

const c10dStairs = {
bpm: 96, bar: 16, reverb: 0.4, fill: 0, night: {},
parts: [
{ i: 'flute', v: 0.11, role: 'lead', minIntensity: 0 },
{ i: 'bass', v: 0.15, role: 'bass', minIntensity: 0 },

{ i: 'pluck', v: 0.045, role: 'harmony', minIntensity: 0.25, pan: -0.25 },

{ i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0.5, pan: 0.25 },

{ drums: true, v: 0.3, minIntensity: 0.75 },

{ i: 'bell', v: 0.04, role: 'harmony', minIntensity: 1, pan: 0 },
],
sections: {
intro: [
'r:16 r:8 E5:4 C#5:4',
bassLine(ST.intro, '1:16', { lo: 38, ...F }),
arp(ST.intro, STAR_ARP, { center: 70, ...F }),
pad(ST.intro, { center: 62, mods: '?', ...F }),
drums(2, 'r:16', { last: 'r:8 t:2? t:2 th:2 th:2' }),
`${rest(1)} ${arp(['A'], STAR_RISE, { center: 78, ...F })}`,
],
A: [
bars(TOWER_A),
bassLine(ST.A, '1:8! 5:8', { lo: 38, ...F }),
arp(ST.A, STAR_ARP, { center: 70, ...F }),
pad(ST.A, { center: 62, ...F }),
drums(8, CLIMB_DR, { last: 'k:4! h:2 h:2 s:2 s:2 t:2 th:2' }),
starBells(ST.A),
],
B: [
bars(TOWER_B),
bassLine(ST.B, '1:4! 1:4 5:4 1:4', { lo: 38, ...F }),
arp(ST.B, STAR_ARP, { center: 70, ...F }),
pad(ST.B, { center: 64, ...F }),
drums(8, CLIMB_DR, { last: 'k:4! s:2 s:2 s:2 s:2 tl:2 tl:2' }),
starBells(ST.B),
],

C: [
bars(STAIR_C),
bassLine(ST.C, '1:4! 5:4 8:4 5:4', { lo: 38, ...F }),
arp(ST.C, '0:2 1:2 2:2 3:2 4:2 3:2 2:2 1:2', { center: 72, ...F }),
guide(ST.C, 'x:8 x:8', { center: 67, ...F }),
drums(8, 'k:4! h:2 h:2? s:4 k:2 h:2?', { first: 'c:4! h:2 h:2? s:4 k:2 h:2?', last: 'k:2! k:2 s:2 s:2 t:2 t:2 th:2 c:2' }),
starBells(ST.C),
],
A2: [
bars(STAIR_A2),
bassLine(ST.A2, '1:8! 5:8', { lo: 38, ...F }),
arp(ST.A2, STAR_ARP_DOWN, { center: 70, ...F }),
pad(ST.A2, { center: 62, ...F }),
drums(8, CLIMB_DR, { first: 'c:4! h:4? s:4 h:4?', last: 'k:4! s:2 s:2 t:2 t:2 th:2 th:2' }),
starBells(ST.A2),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,

phases: STAIRS_PHASES,
};





const GT = {
intro: ['Dm', 'A'],
A: ['Dm', 'C', 'Dm', 'Am', 'Dm', 'C', 'G', 'A'],
B: ['F', 'C', 'G', 'Dm', 'Bb', 'F', 'G', 'A'],
C: ['Dm', 'C', 'F', 'G', 'Am', 'Em', 'Dm', 'A'],
};
const GATE_A = [
'A5:2! A5:1 A5:1 D6:2 A5:2 F5:4! D5:4', 'E5:2! G5:2 C6:2 E6:2 D6:4! C6:2 G5:2',
'F5:2! A5:2 D6:2 F6:2 E6:4! D6:2 A5:2', 'C6:6! B5:2 A5:4! E5:4',
'A5:2! A5:1 A5:1 D6:2 A5:2 G5:4! F5:4', 'E5:2! G5:2 C6:2 G5:2 E6:4! D6:2 C6:2',
'B5:2! D6:2 G6:2 D6:2 B5:4! G5:4', 'C#6:4! E6:4 A5:4! r:4',
];
const GATE_B = [
'A5:6! G5:2 F5:4! C6:4', 'G5:6! E5:2 C5:4! E5:4', 'D5:4! G5:4 B5:4! D6:4', 'A5:12! r:4',
'D6:6! C6:2 Bb5:4! F5:4', 'A5:6! G5:2 F5:4! A5:4', 'B5:4! D6:4 G6:4! F6:4', 'E6:8! C#6:4 A5:4',
];

export const GATE_NOTES = ['D', 'E', 'F', 'G', 'A', 'B'];
const GATE_C = [
'D6:4! A5:2 F5:2 D6:4! r:4', 'E6:4! C6:2 G5:2 E6:4! r:4', 'F6:4! C6:2 A5:2 F6:4! r:4', 'G6:4! D6:2 B5:2 G6:4! r:4',
'A5:4! E5:2 C5:2 A5:4! r:4', 'B5:4! G5:2 E5:2 B5:4! r:4', 'D5:2! E5:2 F5:2 G5:2 A5:2! B5:2 C6:2 D6:2', 'E6:4! C#6:4 A5:4! E5:4',
];

const GATE_BELL = [...GATE_NOTES.map((n) => `r:4 ${n}6:2? r:10`), 'r:16', 'r:16'];
const GLASS = 'r:2 0:2? 1:2? 2:2? r:2 3:2? 2:2? 1:2?';
const GLASS2 = 'r:2 2:2? 1:2? 3:2? r:2 2:2? 4:2? 3:2?';
const GATE_A2 = [...GATE_A.slice(0, 7), 'C#6:4! E6:4 A5:2! B5:2 C#6:2 E6:2'];
const GATE_DR = 'k:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2';

const c10dGate = {
bpm: 156, bar: 16, reverb: 0.26, fill: 0, night: {},
parts: [
{ i: 'lead', v: 0.075, role: 'lead' },
{ i: 'bass', v: 0.18, role: 'bass' },

{ i: 'musicbox', v: 0.045, role: 'harmony', minIntensity: 0, pan: 0.3 },

{ i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0, pan: -0.25 },

{ i: 'bell', v: 0.05, role: 'harmony', minIntensity: 0, pan: -0.05 },
{ drums: true, v: 0.38, minIntensity: 0 },
],
sections: {
intro: [
'r:16 r:8 E5:4! C#5:4',
bassLine(GT.intro, '1:2! 1:2 1:2 1:2 1:2 1:2 1:2 1:2', { lo: 38, ...F }),
arp(GT.intro, ['r:2 4:1? 3:1? 2:1? 1:1? 0:2? r:8', GLASS], { center: 84, ...F }),
comp(GT.intro, ['x:2! r:14', 'x:2! r:6 x:2 r:2 x:2 r:2'], { center: 64, ...F }),
rest(2),
drums(2, ['c:4! r:12', 'k:2! s:2 s:2 k:2 s:1 s:1 s:2 t:2 th:2']),
],
A: [
bars(GATE_A),
bassLine(GT.A, '1:2! 1:2 8:2 1:2 1:2! 1:2 8:2 5:2', { lo: 38, ...F }),
arp(GT.A, GLASS, { center: 84, ...F }),
comp(GT.A, 'x:2! r:6 x:2 r:2 x:2 r:2', { center: 64, ...F }),
rest(8),
drums(8, GATE_DR, { last: 'k:2! h:2 s:2 h:2 s:1 s:1 s:2 t:2 tl:2' }),
],

B: [
bars(GATE_B),
bassLine(GT.B, '1:4! 1:2 1:2 5:4 1:2 1:2', { lo: 38, ...F }),
arp(GT.B, GLASS2, { center: 86, ...F }),
pad(GT.B, { center: 62, mods: '?', ...F }),
rest(8),
drums(8, 'k:4! s:2? h:2 k:2 h:2 s:4', { last: 'k:2! s:2 s:2 k:2 s:1 s:1 s:1 s:1 tl:2 c:2!' }),
],

C: [
bars(GATE_C),
bassLine(GT.C, '1:2! 1:2 1:2 1:2 5:2! 5:2 5:2 5:2', { lo: 38, ...F }),
arp(GT.C, 'r:8 r:2 2:2? 1:2? 0:2?', { center: 84, ...F }),
comp(GT.C, 'x:2! r:14', { center: 62, ...F }),
bars(GATE_BELL),
drums(8, 'k:2! h:2 R:2 h:2 k:2 h:2 R:2 h:2', { first: 'c:2! h:2 R:2 h:2 k:2 h:2 R:2 h:2', last: 's:1 s:1 s:1 s:1 s:1 s:1 s:1 s:1 tl:2! tl:2 th:2 c:2!' }),
],
A2: [
bars(GATE_A2),
bassLine(GT.A, '1:2! 1:2 8:2 1:2 5:2! 1:2 8:2 1:2', { lo: 38, ...F }),
arp(GT.A, GLASS2, { center: 84, ...F }),
comp(GT.A, 'x:2! r:2 x:2 r:2 x:2 r:2 x:2 r:2', { center: 64, ...F }),
rest(8),
drums(8, GATE_DR, { first: 'c:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2', last: 'k:2! s:2 s:2 k:2 s:1 s:1 s:1 s:1 tl:2 c:2!' }),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,

pinch: { n: 'D5:2 Eb5:2 D5:2 A4:2 D5:2 Eb5:2 D5:2 F5:2', i: 'chip_arp', v: 0.03 },
};







const SCALE_STEPS = [0, 2, 3, 5, 7, 8, 10];
const E4 = 64;

export const scaleIndex = (m) => {
const rel = m - E4;
const o = Math.floor(rel / 12);
const d = SCALE_STEPS.indexOf(rel - 12 * o);
if (d < 0) throw new Error(`c10d_mirror:${m}`);
return o * 7 + d;
};
const midiOfIndex = (i) => {
const o = Math.floor(i / 7);
return E4 + 12 * o + SCALE_STEPS[i - 7 * o];
};
const nameOfSharp = (m) => `${SHARP[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;

export function mirrorBar(bar, axis) {
const ax = scaleIndex(midiOfName(axis));
return bar.trim().split(/\s+/).map((tok) => {
const k = tok.indexOf(':');
const n = tok.slice(0, k);
if (n === 'r') return tok;
return `${nameOfSharp(midiOfIndex(2 * ax - scaleIndex(midiOfName(n))))}${tok.slice(k)}`;
}).join(' ');
}

const MQ = {
A: { q: ['E5:4! G5:2 B5:2 E6:4', 'D6:4! C6:2 B5:2 A5:4', 'G5:4! E5:2 G5:2 A5:2 B5:2', 'E5:6! B5:2 E6:4'], axis: 'B5' },
B: { q: ['D6:4! B5:2 C6:2 D6:4', 'E6:4! D6:2 C6:2 B5:2 A5:2', 'A5:4! F#5:2 G5:2 A5:2 C6:2', 'B5:8! G5:4'], axis: 'C6' },
C: { q: ['C6:8! B5:4', 'G5:8! E5:4', 'A5:4! C6:4 E6:4', 'B5:12!'], axis: 'A5' },
};
export const MIRROR_LINES = Object.fromEntries(Object.entries(MQ).map(([k, v]) => [k, { q: v.q, a: v.q.map((b) => mirrorBar(b, v.axis)), axis: v.axis }]));
const MR = {
intro: ['Em', 'B7'],
A: ['Em', 'G', 'C', 'Em', 'Bm', 'C', 'D7', 'B7'],
B: ['G', 'C', 'D', 'G', 'G', 'Am', 'Em', 'D'],
C: ['Am', 'Em', 'C', 'B7', 'Bm', 'G', 'D', 'Em'],
};
const ML = MIRROR_LINES;
const MINUET = 'r:4 x:4 x:4';
const MIN_DR = 'k:4! h:4? h:4?';
const ghostBar = (b) => b.trim().split(/\s+/).map((t) => (t.startsWith('r:') ? t : t.replace(/[!?]*$/, '?'))).join(' ');

const GLINT = 'r:6 2:2? r:4';
const mirrorBox = (prog, sec, { answerOnly = false } = {}) => [
...prog.slice(0, 4).map((c) => arp([c], GLINT, { center: 86, ...F12 })),
...ML[sec].a.map((b) => (answerOnly ? b : ghostBar(b))),
].join(' ');

const c10dMirror = {
bpm: 120, bar: 12, reverb: 0.34, fill: 0, night: {},
parts: [
{ i: 'organ', v: 0.075, role: 'lead' },
{ i: 'bass', v: 0.17, role: 'bass' },

{ i: 'pluck', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.25 },

{ i: 'musicbox', v: 0.055, role: 'harmony', minIntensity: 0, pan: 0.3 },
{ i: 'strings', v: 0.026, role: 'harmony', minIntensity: 0, pan: -0.05 },
{ drums: true, v: 0.28, minIntensity: 0 },
],
sections: {

intro: [
'r:12 r:8 B5:4',
bassLine(MR.intro, '1:4! r:8', { lo: 40, ...F12 }),
comp(MR.intro, MINUET, { center: 62, ...F12 }),
arp(MR.intro, ['r:2 5:2? 4:2? 3:2? 2:2? 1:2?', 'r:6 2:2? r:4'], { center: 82, ...F12 }),
pad(MR.intro, { center: 60, mods: '?', ...F12 }),
drums(2, 'k:4! r:8', { last: 'k:4! R:4 R:2 R:2?' }),
],
A: [
bars([...ML.A.q, ...ML.A.a]),
bassLine(MR.A, '1:4! r:8', { lo: 40, ...F12 }),
comp(MR.A, MINUET, { center: 62, ...F12 }),
mirrorBox(MR.A, 'A'),
pad(MR.A, { center: 60, mods: '?', ...F12 }),
drums(8, MIN_DR, { last: 'k:4! R:4 R:2 R:2' }),
],

B: [
bars([...ML.B.q, ...ML.B.a]),
bassLine(MR.B, '1:4! r:4 5:4', { lo: 40, ...F12 }),
comp(MR.B, 'r:4 x:2. x:2. x:4', { center: 64, ...F12 }),
mirrorBox(MR.B, 'B'),
pad(MR.B, { center: 62, ...F12 }),
drums(8, 'k:4! R:4? R:4?', { first: 'c:4! R:4? R:4?', last: 'k:4! R:2 R:2 R:2 R:2' }),
],

C: [
bars([...ML.C.q, ...ML.C.a]),
bassLine(MR.C, '1:12!', { lo: 40, ...F12 }),
comp(MR.C, 'r:4 x:4? r:4', { center: 62, ...F12 }),
mirrorBox(MR.C, 'C'),
pad(MR.C, { center: 60, ...F12 }),
drums(8, 'r:4 h:4? r:4', { last: 'k:4! R:4 tl:2 tl:2' }),
],

A2: [
bars([...ML.A.q, rest(4, 12)]),
bassLine(MR.A, '1:4! r:4 5:4', { lo: 40, ...F12 }),
comp(MR.A, MINUET, { center: 62, ...F12 }),
mirrorBox(MR.A, 'A', { answerOnly: true }),
pad(MR.A, { center: 60, mods: '?', ...F12 }),
drums(8, MIN_DR, { first: 'c:4! h:4? h:4?', last: 'k:4! R:4 k:2 R:2' }),
],
},
form: ['intro', 'A', 'B', 'C', 'A2'],
loopFrom: 1,

pinch: { n: 'E6:2 F6:2 E6:2 B5:2 E6:2 F6:2 E6:2 G6:2', i: 'chip_arp', v: 0.03 },
};






const SONG = C9D_SONG;
const P_PICK = [[0, 1], [0, 1], [0, 1], [0, 1], [0, 2], [0, 1]];
export const BRIDGE_HEADS = P_PICK.map((ix, k) => ix.map((i) => SONG.phrases[k][i]));
const BR = {
intro: ['F', 'G'],
P: P_PICK.flatMap((ix, k) => ix.map((i) => SONG.chords[k][i])),
W: ['Am', 'F G'],
F: [...SONG.chords[6].slice(0, 3), 'G'],
};
const BR_W = ['E6:4! D6:4 C6:4 E6:4', 'F6:6! E6:2 D6:4 B5:4'];

export const BRIDGE_LAST = SONG.phrases[6].slice(0, 3);
const BR_F = [...BRIDGE_LAST, 'r:16'];

const BR_STR = [
rest(4),
pad(BR.P.slice(4), { center: 60, mods: '?' }),
];

const c10dBridge = {
bpm: 88, bar: 16, once: true, reverb: 0.5, night: {},
parts: [
{ i: 'flute', v: 0.11, role: 'lead' },
{ i: 'sub_bass', v: 0.15, role: 'bass' },
{ i: 'strings', v: 0.035, role: 'harmony', minIntensity: 0, pan: -0.2 },
{ i: 'pluck', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0.25 },
{ i: 'bell', v: 0.04, role: 'harmony', minIntensity: 0, pan: -0.05 },
{ drums: true, v: 0.3, minIntensity: 0 },
],
sections: {

intro: [
rest(2),
bassLine(BR.intro, '1:16', { lo: 36 }),
rest(2),
arp(BR.intro, ['0:2 1:2 2:2 3:2 4:2 3:2 2:2 1:2', '0:2 1:2 2:2 3:2 4:2 5:2 r:4'], { center: 64 }),
bars(['r:2 C6:2? D6:2? E6:2? r:2 F6:2? G6:2? A6:2?', 'r:2 B6:6? r:8']),
drums(2, 'r:16', { last: 'r:12 tl:2? tl:2' }),
],

P: [
bars(BRIDGE_HEADS.flat()),
bassLine(BR.P, '1:8! 5:8', { lo: 36 }),
BR_STR.join(' '),
arp(BR.P, '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2', { center: 64 }),
bars(BRIDGE_HEADS.flatMap((ph) => [`${shift(`${ph[0].split(':')[0]}:8`, 12)}? r:8`, 'r:16'])),

`${rest(8)} ${drums(4, 'tl:4? r:12', { last: 'tl:4? r:4 tl:2 t:2 th:2 tl:2' })}`,
],

W: [
bars(BR_W),
bassLine(BR.W, '1:4! 5:4 8:4 5:4', { lo: 36 }),
pad(BR.W, { center: 64 }),
arp(BR.W, '0:1 1:1 2:1 3:1 4:1 3:1 2:1 1:1 0:1 1:1 2:1 3:1 4:1 5:1 4:1 3:1', { center: 66 }),
bars(['C7:4? r:12', 'r:8 G6:4? B6:4?']),
drums(2, 'k:4! r:4 tl:4 r:4', { first: 'c:4! r:4 tl:4 k:4', last: 'k:4! r:4 tl:2 tl:2 t:2 th:2' }),
],

F: [
bars(BR_F),
bassLine(BR.F, ['1:4! 5:4 8:4 5:4', '1:4! 5:4 8:4 5:4', '1:4! 5:4 1:4! 5:4', '1:16'], { lo: 36 }),
`${bars(BRIDGE_LAST.map((b) => shift(b, -12)))} ${pad(['G'], { center: 62, mods: '?' })}`,
arp(BR.F, ['0:2 1:2 2:2 3:2 4:2 3:2 2:2 1:2', '0:2 1:2 2:2 3:2 4:2 3:2 2:2 1:2', '0:2 1:2 2:2 3:2 4:2 3:2 2:2 1:2', '0:2 1:2 2:2 3:2 4:2? r:6'], { center: 64 }),
bars(['G6:4? r:12', 'r:16', 'r:16', 'r:4 B6:4? r:8']),
drums(4, 'k:4! r:4 tl:4? r:4', { first: 'c:4! r:4 tl:4? r:4', last: 'c:4? r:12' }),
],
},
form: ['intro', 'P', 'W', 'F'],
};





const SEVEN_HEADS = SONG.phrases.map((ph) => ph[0]);
const SEVEN_CH = SONG.chords.map((c) => c[0]);
const headOf = (b) => b.trim().split(/\s+/)[0].split(':')[0];
export const SEVEN_NOTES = ['D', 'E', 'F', 'G', 'A', 'B', 'C'];

export const EIGHTH_NOTE = 'D7';
const SEVEN_BELL = SEVEN_HEADS.map((b) => `${shift(`${headOf(b)}:8`, 12)}! r:8`);
const SEVEN_RUN = `${SEVEN_NOTES.slice(0, 6).map((n) => `${n}6:1`).join(' ')} r:2 C7:4! ${EIGHTH_NOTE}:4?`;

const c10dSeven = {
bpm: 144, bar: 16, once: true, reverb: 0.4, night: {},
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
bars(SEVEN_HEADS),
bassLine(SEVEN_CH, '1:4! 5:4 1:4 5:4', { lo: 36 }),
bars(SEVEN_BELL),
arp(SEVEN_CH, '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2', { center: 64 }),
pad(SEVEN_CH, { center: 62 }),
drums(7, 'k:4! h:4? R:4 h:4?', { first: 'c:4! h:4? R:4 h:4?', last: 'k:4! h:4? tl:2 t:2 th:2 th:2' }),
],

E: {
bpm: 116,
ch: [
'G5:4! B5:4 C6:8!',
bassLine(['G C'], '1:4! 5:4 1:8!', { lo: 36 }),
SEVEN_RUN,
arp(['G C'], '0:2 1:2 2:2 3:2 0:2 1:2 2:4', { center: 64 }),
pad(['G C'], { center: 62 }),
'k:4! r:4 c:4! r:4',
],
},
},
form: ['S', 'E'],
};

for (const tr of [c10dStairs, c10dGate, c10dMirror, c10dBridge, c10dSeven]) tr.ch = oldView(tr);


export const C10D_LINES = {
towerA: TOWER_A, towerB: TOWER_B, stairC: STAIR_C, stairA2: STAIR_A2,
gateA: GATE_A, gateC: GATE_C, bridgeW: BR_W, sevenHeads: SEVEN_HEADS,
};


export const C10D_TRACKS = {
c10d_stairs: c10dStairs,
c10d_gate: c10dGate,
c10d_mirror: c10dMirror,
c10d_bridge: c10dBridge,
c10d_seven: c10dSeven,
};
export const C10D_IDS = Object.keys(C10D_TRACKS);
