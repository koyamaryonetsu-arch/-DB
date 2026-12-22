
















export const R85A_JOBS = ['tabi_madoshi', 'lina', 'doramata'];

export const R85A_OUTFIT = {
tabi_madoshi: { kind: 'travel', main: '#e07a2a', cloak: '#5a3a22', r85a: 0.75 },
lina: { kind: 'travel', main: '#d42a2a', cloak: '#1c1824', r85a: 0.9 },
doramata: { kind: 'travel', main: '#a8101c', cloak: '#120e18', r85a: 1.05, r85aLayers: 2 },
};


export const R85A_BODY = {
tabi_madoshi: { iris: '#8a3a1a' },
lina: { iris: '#a8202a' },
doramata: { iris: '#c81a2a', aura: 'red85' },
};


export const R85A_HAT = {
tabi_madoshi: { kind: 'headband', c: '#f2c14e' },
lina: { kind: 'headband', c: '#f6d03a' },
doramata: { kind: 'headband', c: '#e8202a' },
};


export const R85A_OLD_LOOK = {
tabi_madoshi: { outfit: 'traveler', cloth: '#e07a2a', hat: 'headband', hatColor: '#f2c14e', cape: '#5a3a22' },
lina: { outfit: 'traveler', cloth: '#d42a2a', hat: 'headband', hatColor: '#f6d03a', cape: '#1c1824' },
doramata: { outfit: 'traveler', cloth: '#a8101c', hat: 'headband', hatColor: '#e8202a', cape: '#120e18' },
};


export const AURA85A = {
red85: { glow: 0.7, len: 3.7, wid: 1.3, up: 1.15, gap: 2.0, flicker: 0.15, cols: [['#fff0d8', 210], ['#ff9a5a', 180], ['#ff3a2a', 150], ['#b00a14', 110]] },
};


export function outfit85a(O, S, metal) {
if (!S?.r85a) return;
O.pauldron = { m: metal('gold'), size: S.r85a, kind: 'plate', layers: S.r85aLayers || 1 };
}
