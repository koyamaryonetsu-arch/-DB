














export const INSTRUMENTS = {

lead: {
osc: 'auto', osc2: { type: 'auto', detune: 8, mix: 0.6 },
a: 0.008, d: 0.22, s: 0.72, r: 0.09,
vib: { delay: 0.2, rate: 5.6, depth: 11 },
filter: { type: 'lowpass', f: 3800, q: 0.7, env: 3000, decay: 0.2, key: 0.5 },
gain: 1.8, alt: 'chip_lead',
},

soft_lead: {
osc: 'soft', osc2: { type: 'soft', detune: 6, mix: 0.5 },
a: 0.025, d: 0.3, s: 0.78, r: 0.16,
vib: { delay: 0.25, rate: 5.2, depth: 10 },
gain: 0.8, alt: 'bell',
},

flute: {
osc: 'triangle', osc2: { type: 'sine', oct: 12, mix: 0.22 },
a: 0.035, d: 0.2, s: 0.86, r: 0.12,
vib: { delay: 0.18, rate: 5.4, depth: 16 },
gain: 0.97, alt: 'bell',
},

bell: {
osc: 'sine', fm: { ratio: 3.5, index: 2.2, decay: 0.5 },
a: 0.003, d: 1.1, s: 0, r: 0.5, ring: true, gate: 1,
gain: 1.02, alt: 'soft_lead',
},

musicbox: {
osc: 'sine', fm: { ratio: 5, index: 1.2, decay: 0.25 },
a: 0.002, d: 0.7, s: 0, r: 0.35, ring: true, gate: 1,
gain: 1.28, alt: 'bell',
},

marimba: {
osc: 'sine', fm: { ratio: 4, index: 0.9, decay: 0.06 },
a: 0.002, d: 0.42, s: 0, r: 0.2, ring: true, gate: 1,
gain: 1.64, alt: 'pluck',
},

pluck: {
osc: 'auto', a: 0.002, d: 0.26, s: 0.12, r: 0.08,
filter: { type: 'lowpass', f: 900, q: 1.2, env: 3600, decay: 0.12, key: 0.6 },
gain: 3.37, alt: 'marimba',
},

strings: {
osc: 'sawtooth', osc2: { type: 'sawtooth', detune: 11, mix: 1 },
a: 0.12, d: 0.5, s: 0.85, r: 0.35,
vib: { delay: 0.3, rate: 5, depth: 6 },
filter: { type: 'lowpass', f: 1500, q: 0.6, env: 500, decay: 0.4, key: 0.3 },
gain: 0.86, alt: 'pad',
},

pad: {
osc: 'warm', osc2: { type: 'warm', detune: 9, mix: 1 },
a: 0.22, d: 0.6, s: 0.9, r: 0.5,
filter: { type: 'lowpass', f: 1300, q: 0.5, env: 300, decay: 0.6, key: 0.2 },
gain: 0.58, alt: 'strings',
},

brass: {
osc: 'sawtooth', osc2: { type: 'sawtooth', detune: 6, mix: 0.8 },
a: 0.035, d: 0.25, s: 0.8, r: 0.1,
vib: { delay: 0.3, rate: 5.5, depth: 8 },
filter: { type: 'lowpass', f: 700, q: 1, env: 2600, decay: 0.22, key: 0.5 },
gain: 0.97, alt: 'saw_lead',
},

saw_lead: {
osc: 'sawtooth', osc2: { type: 'sawtooth', detune: 13, mix: 0.9 },
a: 0.01, d: 0.2, s: 0.75, r: 0.1,
vib: { delay: 0.22, rate: 5.8, depth: 12 },
filter: { type: 'lowpass', f: 2200, q: 1.1, env: 1800, decay: 0.2, key: 0.4 },
gain: 0.96, alt: 'lead',
},

organ: {
osc: 'organ', a: 0.012, d: 0.1, s: 0.95, r: 0.07,
vib: { delay: 0.05, rate: 6.5, depth: 5 },
gain: 0.86, alt: 'pad',
},

bass: {
osc: 'triangle', osc2: { type: 'pulse50', mix: 0.32 },
a: 0.005, d: 0.22, s: 0.72, r: 0.06,
filter: { type: 'lowpass', f: 520, q: 1.4, env: 900, decay: 0.1, key: 0.4 },
gain: 0.79, alt: 'sub_bass',
},

sub_bass: {
osc: 'sine', osc2: { type: 'triangle', oct: 12, mix: 0.25 },
a: 0.01, d: 0.3, s: 0.9, r: 0.08,
gain: 0.76, alt: 'bass',
},

chip_lead: {
osc: 'pulse25', a: 0.003, d: 0.12, s: 0.75, r: 0.03,
vib: { delay: 0.16, rate: 6, depth: 18 },
gain: 2.15, alt: 'lead',
},
chip_square: {
osc: 'pulse50', a: 0.003, d: 0.12, s: 0.7, r: 0.03,
gain: 0.84, alt: 'chip_lead',
},
chip_thin: {
osc: 'pulse12', a: 0.003, d: 0.1, s: 0.7, r: 0.03,
gain: 2.6, alt: 'chip_lead',
},
chip_tri: {
osc: 'triangle', a: 0.003, d: 0.05, s: 1, r: 0.02,
gain: 0.87, alt: 'bass',
},
chip_arp: {
osc: 'pulse12', a: 0.002, d: 0.1, s: 0.3, r: 0.03,
gain: 3.1, alt: 'pluck',
},
};

export const INSTRUMENT_NAMES = Object.keys(INSTRUMENTS);





export const WAVE_LEVEL = { square: 1, triangle: 0.92, sine: 0.83, saw: 0.61, pulse: 0.36 };



export const ROLE_PAN = { lead: 0, bass: 0, drums: 0 };
export const HARMONY_PANS = [-0.45, 0.45, -0.3, 0.3];


export const ROLE_SEND = { lead: 1, harmony: 1.1, bass: 0.12, drums: 0.3 };


export function defaultInstrument(w, role, { style = 'mid', high = false } = {}) {
const wave = w || 'square';
if (role === 'lead') {
if (wave === 'pulse' || wave === 'square') return 'lead';
if (wave === 'triangle') return 'flute';
if (wave === 'sine') return 'soft_lead';
if (wave === 'saw') return 'brass';
}
if (role === 'bass') {
if (wave === 'sine') return 'sub_bass';
return 'bass';
}

if (style === 'long') {
if (wave === 'saw' || wave === 'square' || wave === 'pulse') return 'strings';
return 'pad';
}
if (style === 'short') {
if (wave === 'triangle' || wave === 'sine') return high ? 'musicbox' : 'marimba';
return high ? 'chip_arp' : 'pluck';
}
if (wave === 'saw') return 'brass';
if (wave === 'triangle' || wave === 'sine') return 'soft_lead';
return 'organ';
}


export const DEFAULT_NIGHT = { lead: 'bell' };
