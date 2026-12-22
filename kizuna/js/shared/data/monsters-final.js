













const BOSS_STATUS = { sleep: 0.1, poison: 0.3, confuse: 0.1, blind: 0.3, silence: 0.2, paralyze: 0.1 };
export const NOCTO2 = 'nocto_2';
export const SOLITUS = 'solitus';

export const MONSTERS_FINAL = {

[NOCTO2]: {
name: 'ノクト', lv: 55, hp: 28000, mp: 4000, str: 450, def: 190, agi: 108, mag: 420, exp: 26000, gold: 9000,
race: 'human', size: 'l', boss: true, turns: 2, speed: 0.68, hit: 'slash', drops: { boss: ['nocto2_twin_charm'] },
resist: { ...BOSS_STATUS, sleep: 0, confuse: 0, light: 1.2, dark: 0.3 },


nocto: { mimicEvery: 5, mimicRate: 0.3, half: 0.5, bond: { mult: 3.45, ignoreDef: 0.3, buff: 1.15 } },


nocto1: { clones: 2, stay: true, combo: { mult: 1.6, ignoreDef: 0.3, bond: true }, rift: 3, stopAt: 0 },

nocto2: { heartAt: 0.5 },
actions: [
{ w: 3, id: 'attack' }, { w: 3, id: 'm_n2_blade' }, { w: 2, id: 'm_n1_dark', cond: 'notRecent:m_n1_dark' },
{ w: 4, id: 'm_n1_clones', cond: ['c5:n1Clones', 'notRecent:m_n1_clones'] },
{ w: 2, id: 'm_n1_rift', cond: ['c5:n1Rift', 'notRecent:m_n1_rift'] },
{ w: 10, id: 'm_n1_rift', cond: ['c5:n1Rift', 'c5:nsBond'] },


],
phases: [
{ hpBelow: 0.5, msg: ['ノクトの紋章が、黒く、強く光った…！', 'ノクトの攻撃力が上がった！'], buff: { atk: 1.12 } },
],
desc: '星のない広間で待っていた、もうひとりの紋章の子。本気のノクト。まね・影・地割れ・きずなくだき、今までの力を全て使ってくる。',
},


[SOLITUS]: {
name: '魔王ソリトゥス', lv: 58, hp: 32000, mp: 9999, str: 600, def: 205, agi: 96, mag: 480, exp: 40000, gold: 12000,
race: 'demon', size: 'xl', boss: true, turns: 2, speed: 0.9, hit: 'claw', drops: { boss: ['solitus_bond_star'], rare: ['solitus_dawn_sword', 1] },
resist: { ...BOSS_STATUS, sleep: 0, confuse: 0, paralyze: 0, light: 1.3, dark: 0.1 },






solitus: {
p2: 0.72, p3: 0.42,
alone: { turns: 4, hurt: 1.25 },
eat: { every: 6, mult: 1.5, ignoreDef: 0.3, heal: 0.008, healCap: 0.01 },
night: { every: 3, base: [480, 540] },
bond: { start: 100, perAct: 8, k: 2.4, cap: 0.1, heal: 0.35, mp: 0.15 },
},
actions: [
{ w: 3, id: 'attack' }, { w: 3, id: 'm_sl_claw' }, { w: 2, id: 'm_sl_wave', cond: 'notRecent:m_sl_wave' },

{ w: 4, id: 'm_sl_alone', cond: ['c5:slAlone', 'notRecent:m_sl_alone', 'c5:sl1'] },
{ w: 2, id: 'm_sl_alone', cond: ['c5:slAlone', 'notRecent:m_sl_alone', 'c5:sl23'] },
{ w: 10, id: 'm_sl_alone', cond: ['c5:slAlone', 'c5:nsBond'] },

{ w: 2, id: 'm_sl_maw', cond: ['c5:sl23', 'notRecent:m_sl_maw'] },

],
desc: 'ノクトの心のさびしさから生まれた、ひとりぼっちの魔王。人を一人にし、きずなを食べる。けれど、つながった手は、闇よりも強い。',
},
};
