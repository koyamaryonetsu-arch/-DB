






export const FRIENDS_EARTH = {
root_sprite: {
rate: 1 / 12, names: ['コロン', 'ネッコ', 'カラコロ', 'ちびね'],
growth: { hp: 0.9, mp: 1.05, str: 0.9, def: 1.0, agi: 1.4, mag: 1.0, heal: 0.75 },
learn: [[1, 'm_tackle'], [4, 'm_rs_root'], [8, 'hoimi'], [13, 'm_rs_rattle'], [19, 'behoimi']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: 'hat' },
note: '木の根から生まれた、小さな森の精霊。頭をからから鳴らして、ついてくる。',
},
sky_guard: {
rate: 1 / 18, names: ['マモル', 'ロボ', 'テツ', 'そらまる'],
growth: { hp: 1.2, mp: 0.5, str: 1.2, def: 1.3, agi: 0.55, mag: 0.75, heal: 0.5 },
learn: [[1, 'm_swing'], [4, 'm_sg_arm'], [9, 'kabau'], [14, 'sukara'], [20, 'm_sg_beam']],
gear: { weapons: [], armor: ['heavy'], shield: true, head: false },
note: '空の古い城を守っていた機械の兵。今は仲間を守って、目からビームを出す。',
},
earth_pillbug: {
rate: 1 / 22, names: ['ダンゴ', 'コロコロ', 'まるお', 'ゴロン'],
growth: { hp: 1.25, mp: 0.45, str: 1.15, def: 1.4, agi: 0.55, mag: 0.5, heal: 0.5 },
learn: [[1, 'm_tackle'], [4, 'm_pb_curl'], [9, 'm_pb_roll'], [14, 'sukara'], [20, 'm_pb_stomp']],
gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: false },
note: '大地の下にすむ大きなダンゴムシ。仲間になると、もうおこらない。めったに仲間にならない。',
},
faceless_shade: {
rate: 1 / 22, names: ['オメン', 'ポツリ', 'シロメン', 'ひとりん'],
growth: { hp: 1.05, mp: 1.25, str: 0.8, def: 0.9, agi: 1.0, mag: 1.35, heal: 0.6 },
learn: [[1, 'mera'], [4, 'm_fs_grab'], [9, 'manusa'], [14, 'm_fs_gold'], [20, 'merami']],
gear: { weapons: [], armor: ['cloth', 'robe'], shield: false, head: false },
note: 'お面をつけた、顔のない影。仲間になると、もうさびしくない。めったに仲間にならない。',
},
};


for (const f of Object.values(FRIENDS_EARTH)) f.noFamily = true;
