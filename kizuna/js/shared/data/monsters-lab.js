









const BOSS_STATUS = { sleep: 0.1, poison: 0.3, confuse: 0.1, blind: 0.3, silence: 0.2, paralyze: 0.1 };

export const MONSTERS_LAB = {
old_dragon: {
name: '古竜オルドラ', lv: 48, hp: 10800, mp: 300, str: 176, def: 108, agi: 52, mag: 150, exp: 21000, gold: 8000,
race: 'dragon', size: 'xl', boss: true, turns: 2, speed: 0.66, hit: 'bite', drops: { boss: ['old_dragon_eye'] },
resist: { ...BOSS_STATUS, ice: 1.3, bolt: 1.1, fire: 0.3, dark: 0.7 },
actions: [
{ w: 3, id: 'attack' }, { w: 2, id: 'm_old_bite' }, { w: 2, id: 'm_old_tail', cond: 'notRecent:m_old_tail' },
{ w: 2, id: 'm_old_breath', cond: 'notRecent:m_old_breath' },
{ w: 2, id: 'm_old_inhale', cond: ['notRecent:m_old_inhale', 'notRecent:m_old_flare'] },
{ w: 1, id: 'm_old_stance', cond: 'notRecent:m_old_stance' },
],
phases: [
{ hpBelow: 0.5, msg: ['古竜オルドラは、大きくつばさを広げた！', 'こはく色の目が、燃えるように光っている…！'], buff: { atk: 1.2 } },
{ hpBelow: 0.25, msg: ['古竜オルドラは、ほえた！', '大地がふるえる…！オルドラの動きが速くなった！'], speed: 1.2 },
],
desc: '古代の大迷宮の一番下でねむっていた、大昔の竜。古代都市の守り神だったという。大きく息を吸い込んだら「いにしえの炎」の前触れ。身を守ろう。しっぽを高くかかげたら、反撃の構え。呪文で戦おう。氷がよく効き、炎はほとんど効かない。',
},
};


export const LAB_MAT_DROPS = {};
