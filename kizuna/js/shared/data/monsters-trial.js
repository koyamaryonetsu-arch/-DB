




const STATUS = { sleep: 0.15, poison: 0.3, confuse: 0.15, blind: 0.3, silence: 0.3, paralyze: 0.15 };

export const TRIAL_MONSTERS = {
trial_phantom1: {
name: '師匠のまぼろし', lv: 50, hp: 15500, mp: 999, str: 200, def: 130, agi: 92, mag: 190, dmgRate: 0.55, exp: 9000, gold: 0,
race: 'human', size: 'm', boss: true, turns: 2, speed: 0.7, hit: 'slash', art: 'utsushimi',
resist: { ...STATUS },
actions: [{ w: 1, id: 'attack' }],
phases: [{ hpBelow: 0.4, msg: ['師匠のまぼろしの目が、するどく光った！', '「ここからが、本当の試練だ！」…攻撃力が上がった！'], buff: { atk: 1.15 } }],
desc: '職業の試練で戦う、師匠のまぼろし。その職業の技を使ってくる。',
},
trial_phantom2: {
name: '師匠のまぼろし', lv: 58, hp: 23500, mp: 999, str: 230, def: 150, agi: 100, mag: 215, dmgRate: 0.55, exp: 16000, gold: 0,
race: 'human', size: 'm', boss: true, turns: 2, speed: 0.72, hit: 'slash', art: 'utsushimi',
resist: { ...STATUS },
actions: [{ w: 1, id: 'attack' }],
phases: [{ hpBelow: 0.4, msg: ['師匠のまぼろしの体から、金色の気があふれ出した！', '「見事だ…！だが、まだ終わらぬ！」…攻撃力が上がった！'], buff: { atk: 1.15 } }],
desc: '職業の試練で戦う、師匠のまぼろし。その職業の技を使ってくる。',
},

trial_phantom3: {
name: '師匠のまぼろし', lv: 70, hp: 36000, mp: 999, str: 272, def: 175, agi: 112, mag: 250, dmgRate: 0.55, exp: 30000, gold: 0,
race: 'human', size: 'm', boss: true, turns: 2, speed: 0.74, hit: 'slash', art: 'utsushimi',
resist: { ...STATUS },
actions: [{ w: 1, id: 'attack' }],
phases: [{ hpBelow: 0.4, msg: ['師匠のまぼろしが、にじ色の光に包まれた！', '「その力、最後まで見せてみよ！」…攻撃力が上がった！'], buff: { atk: 1.15 } }],
desc: '職業の試練で戦う、師匠のまぼろし。その職業の技を使ってくる。',
},
};


const TRIAL = (sp) => ({ group: [[sp, 1, 1]], bg: 'mirror_hall', bgm: 'boss', canFlee: false, loseOk: true, boss: true, trial: true });
export const FIXED_TRIAL = {
job_trial_1: TRIAL('trial_phantom1'),
job_trial_2: TRIAL('trial_phantom2'),
job_trial_3: TRIAL('trial_phantom3'),
};


export function addTrialHidden(table) {
for (const [id, m] of Object.entries(TRIAL_MONSTERS)) {
if (Object.prototype.hasOwnProperty.call(table, id)) continue;
Object.defineProperty(table, id, { value: { noBefriend: true, ...m }, enumerable: false, configurable: true, writable: true });
}
}
