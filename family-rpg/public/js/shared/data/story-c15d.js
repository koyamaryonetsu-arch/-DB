const N = (...l) => l.map((t) => ['say', null, t]);
export const C15D_HOOKS = { go: '{buddy}が、走り出した！', hideEnd: () => N('ぬけた。'), rideEnd: () => N('着いた。'), rideAgainEnd: () => N('着いた。') };
