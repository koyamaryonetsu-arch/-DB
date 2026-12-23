



import { OW_W, OW_H } from '../maps/overworld.js?v=9cac4326539a';
import { SEA_W, SEA_H, PORT, SEA_POS } from '../maps/sea.js?v=9cac4326539a';
import { NORTH_W, NORTH_H, NORTH_LANDING, NORTH_ARRIVE } from '../maps/north.js?v=9cac4326539a';
import { SOUTH_W, SOUTH_H, SOUTH_LANDING, SOUTH_ARRIVE, SOUTH_SKY_ZAID } from '../maps/south.js?v=9cac4326539a';
import { KUMOI_W, KUMOI_H, KUMOI_SKY, KUMOI_SKY2, KUMOI_ARRIVE } from '../maps/kumoi.js?v=9cac4326539a';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);

export const SKY_BIRD = { name: 'フウラ', title: '風の大鳥' };

export const SKY_DRAGON = { name: 'アステル', title: '星の竜' };
export const DRAGON_FLAG = 'c3_dragon';

export function mountOf(flags) {
return flags?.[DRAGON_FLAG] ? { ...SKY_DRAGON, btn: '竜' } : { ...SKY_BIRD, btn: '大鳥' };
}

export const FLY_MULT = 1.9;
export const DRAGON_FLY_MULT = 2.35;
export function flySpeed(flags) {
return flags?.[DRAGON_FLAG] ? DRAGON_FLY_MULT : FLY_MULT;
}

export const SKY_FLAG = 'sky_flute';
export const FLUTE_ID = 'wind_flute';

export const RIDE_ASK_MS = 60000;

export const SKY_ITEMS = {
wind_flute: {
name: '風の笛', type: 'key', flute: true,
desc: '風の守り星の力がこもった笛。ふくと風の大鳥フウラ（星の竜が目覚めたあとは竜）が来て、空を飛べる。町の外で使う。',
},

earth_shard: {
name: '大地の守り星のかけら', type: 'key',
desc: '大地の守り星から欠けた、小さなかけら。しずみゆく島の古い神殿の、一番下にあった。にぎると、だれかの思い出が見えた気がする。',
},

star_lamp: {
name: '星読みのランプ', type: 'key',
desc: '星読みのじいさまカナタにもらった、小さなランプ。思い出の迷宮のランプ台に光をうつすと、柱の影が伸びて、影の中にだけ見える道が現れる。',
},

pipi_letter: {
name: 'ピピの手紙', type: 'key',
desc: 'ハネビトの子ピピが、ノクトにあてて書いた手紙。大きな字で、一生懸命に書いてある。ノクトに会ったら、わたしてあげよう。',
},
yukina_song: {
name: '祈りの歌', type: 'key',
desc: '竜のみこユキナに教わった、古い祈りの歌。闇に閉ざされたとびらも、この歌を聞けば、心を開くという。',
},
hoshifuru_stone: {
name: '星の石のかけら', type: 'key',
desc: 'ホシフル村の守り星の石の、小さなかけら。ホシミばあちゃんに預かった。いつか、ある子にわたしてほしいと、たのまれた。',
},
};
export const SKY_ITEM_KANA = {
wind_flute: 'かぜのふえ',
earth_shard: 'だいちのまもりぼしのかけら',
star_lamp: 'ほしよみのらんぷ',
pipi_letter: 'ぴぴのてがみ',
yukina_song: 'いのりのうた',
hoshifuru_stone: 'ほしのいしのかけら',
};


export const SKY_HINT_OBJECTIVE = '風の守り星（カモメ港の風の祭壇）に、もう一度話しかけよう';
export const SKY_OBJECTIVE = '風の笛で大鳥フウラを呼んで、空の旅に出よう（続きはアップデートで！）';

export const C3_LEAD_OBJECTIVE = '守り星の石が光っている…！ホシフル村のホシミばあちゃんに会いに行こう';

export const C4_LEAD_OBJECTIVE = '竜守りの村の長老ハクゲンに、もう一度話しかけてみよう';
export const SKY_OBJECTIVE_TARGETS = {
[SKY_HINT_OBJECTIVE]: [{ npc: 'wind_star' }],
};










export const SKY_MAPS = {
overworld: { name: 'ミドリナ地方', short: 'ミドリナ', edges: { south: 'sea', north: 'north' } },
sea: { name: '風の海', short: '風の海', edges: { north: 'overworld', south: 'south' } },
north: {
name: 'シロガネ地方', short: 'シロガネ', edges: { south: 'overworld' }, need: 'c3_start', box: { ...NORTH_LANDING, until: DRAGON_FLAG },
storm: 'ふぶき', boxHint: '南の雪原の広場', lockedHint: { flag: 'c2_clear', text: 'ホシフル村のホシミばあちゃんに、話を聞いてみよう' },
},
south: {
name: 'コガネ地方', short: 'コガネ', edges: { north: 'sea' }, need: 'c4_start',
box: [{ ...SOUTH_LANDING, until: 'c4_zaid', hint: '北の海辺' }, { ...SOUTH_SKY_ZAID, until: 'c4_morgana', hint: '王都サファラや北の海辺の辺り' }],
storm: '砂嵐', boxHint: '北の海辺', lockedHint: { flag: 'c3_clear', text: '竜守りの村の長老ハクゲンに、話を聞いてみよう' },
},



kumoi: {
name: 'クモイ地方', short: 'クモイ', edges: {}, need: 'c5_sky', aboveVeil: true,

box: [{ ...KUMOI_SKY, until: 'c5_shard', hint: 'ハネノの島' }, { ...KUMOI_SKY2, until: 'c5_village', hint: 'ほかの島' }], storm: '風', boxHint: 'ハネノの島',
},
};



export const VEIL = { id: 'veil', name: '雲の上', short: '雲の上', need: 'c5_wings', first: 'c5_veil', hint: 'c5_book', open: 'c5_sky' };
export function veilShown(hasFlag) {
return okFlag(hasFlag, VEIL.need);
}

export function veilState(hasFlag) {
if (!okFlag(hasFlag, VEIL.need)) return null;
if (!okFlag(hasFlag, VEIL.first)) return 'first';
return okFlag(hasFlag, VEIL.open) ? 'open' : 'shut';
}
export function veilText(hasFlag) {
if (veilState(hasFlag) === 'open') return '天のとばりを越えて、雲の上へ…！';
const hint = okFlag(hasFlag, VEIL.hint) ? '星の塔のてっぺんで、紋章をかざそう' : 'ホシフル村のホシミばあちゃんに、話を聞いてみよう';
return `雲の上をめざして、高く飛んだ…！\nしかし、天のとばりにはじき返された！\n（${hint}）`;
}


const REGION_ORDER = {
overworld: ['sea', 'north', 'south'], sea: ['overworld', 'north', 'south'], north: ['overworld', 'sea', 'south'], south: ['sea', 'overworld', 'north'],

kumoi: ['overworld', 'sea', 'north', 'south'],
};

const ARRIVE = {
sea: { x: SEA_POS.homePier.x + 1, y: 2.5, dir: 'down' },
overworld: { x: 28, y: OW_H - 4.5, dir: 'up' },
north: { ...NORTH_ARRIVE, dir: 'up' },
south: { ...SOUTH_ARRIVE, dir: 'down' },
kumoi: { ...KUMOI_ARRIVE, dir: 'up' },
};
const SIZE = { overworld: [OW_W, OW_H], sea: [SEA_W, SEA_H], north: [NORTH_W, NORTH_H], south: [SOUTH_W, SOUTH_H], kumoi: [KUMOI_W, KUMOI_H] };

const okFlag = (hasFlag, f) => !f || (typeof hasFlag === 'function' ? hasFlag(f) : !!hasFlag?.[f]);


export function regionOpen(mapId, hasFlag) {
const r = SKY_MAPS[mapId];
return !!r && okFlag(hasFlag, r.need);
}


export function regionsFrom(mapId, hasFlag) {
return (REGION_ORDER[mapId] || []).filter((id) => id !== mapId && regionOpen(id, hasFlag));
}


export function skyBox(mapId, hasFlag) {
const b = SKY_MAPS[mapId]?.box;
if (!b) return null;
return (Array.isArray(b) ? b : [b]).find((x) => !okFlag(hasFlag, x.until)) || null;
}
export function inSkyBox(box, x, y) {
return !box || (x >= box.x && y >= box.y && x < box.x + box.w && y < box.y + box.h);
}
export function clampSkyBox(box, x, y) {
if (!box) return { x, y };
return { x: Math.max(box.x + 0.4, Math.min(box.x + box.w - 0.4, x)), y: Math.max(box.y + 0.6, Math.min(box.y + box.h - 0.3, y)) };
}


export function edgeAt(mapId, y, h) {
const r = SKY_MAPS[mapId];
if (!r) return null;
if (r.edges.south && y >= h - 1.6) return 'south';
if (r.edges.north && y <= 1.6) return 'north';
return null;
}

export function atEdge(mapId, y, h) {
return !!edgeAt(mapId, y, h);
}

export function edgeTarget(mapId, edge, hasFlag) {
const to = SKY_MAPS[mapId]?.edges?.[edge];
return to && regionOpen(to, hasFlag) ? to : null;
}


export function edgeLockedText(mapId, edge, hasFlag) {
const r = SKY_MAPS[SKY_MAPS[mapId]?.edges?.[edge]];
const storm = r?.storm || 'ふぶき';
const hint = r?.lockedHint && okFlag(hasFlag, r.lockedHint.flag) ? `\n（${r.lockedHint.text}）` : '';
return `この先の空は、激しい${storm}で進めない…${hint}`;
}


export function boxLockedText(mapId, flute, mountName, box = null) {
const r = SKY_MAPS[mapId];
return `${flute}をふいた！\nしかし、激しい${r?.storm || 'ふぶき'}で${mountName}はここまで降りてこられない…\n（${box?.hint || r?.boxHint || '南の雪原の広場'}でふこう）`;
}


const PIER_OW = 27.5, PIER_SEA = SEA_POS.homePier.x + 0.5;
function owToSeaX(x) {
return x <= PIER_OW ? (x / PIER_OW) * PIER_SEA : PIER_SEA + ((x - PIER_OW) / (OW_W - PIER_OW)) * (SEA_W - PIER_SEA);
}
function seaToOwX(x) {
return x <= PIER_SEA ? (x / PIER_SEA) * PIER_OW : PIER_OW + ((x - PIER_SEA) / (SEA_W - PIER_SEA)) * (OW_W - PIER_OW);
}

function mapX(from, to, x) {
if (from === 'overworld' && to === 'sea') return owToSeaX(x);
if (from === 'sea' && to === 'overworld') return seaToOwX(x);
return (x / SIZE[from][0]) * SIZE[to][0];
}




export function regionHop(mapId, x, y, edge = null, to = null, hasFlag = null) {
const r = SKY_MAPS[mapId];
if (!r) return null;
if (edge === true) edge = edgeAt(mapId, y, SIZE[mapId][1]);
if (!edge) {
const dest = to || (REGION_ORDER[mapId] || [])[0];
if (!dest || dest === mapId || !SKY_MAPS[dest]) return null;
return { map: dest, ...ARRIVE[dest] };
}
const dest = r.edges[edge];
if (!dest) return null;
const [w, h] = SIZE[dest];
const nx = Math.max(0.5, Math.min(w - 0.5, mapX(mapId, dest, x)));

const ny = edge === 'north' ? h - 1.2 : 1.2;
const p = clampSkyBox(skyBox(dest, hasFlag || (() => false)), nx, ny);
return { map: dest, x: p.x, y: p.y, dir: edge === 'north' ? 'up' : 'down' };
}

export { SEA_H };


export const TRAVEL_ABILITIES = {
rura: {
name: 'ルーラ', kana: 'るーら', kind: 'spell', job: 'mage', mp: 2, target: 'self', field: true, fieldOnly: true, hidden: true,
effect: { type: 'warp' },
desc: '一度行った町や村へ、仲間と一緒に飛んでいける移動の呪文。洞窟や塔の中では使えない。',
cast: '{a}はルーラを唱えた！\nしかし、戦いの中では使えない！', anim: 'none',
},
};



export function skyScripts(base) {
const altar = base.wind_altar;
return {
wind_altar: (x) => {
if (x.flag('c2_clear') && !x.flag(SKY_FLAG)) return fluteEvent();
const steps = altar(x);

if (!x.flag('c2_clear') && x.flag('c2_boss')) {
return [...steps, ...N('……', '風の守り星が、まだ何か伝えたそうに光っている…'), ['objective', SKY_HINT_OBJECTIVE]];
}
return steps;
},
};
}

function fluteEvent() {
const bx = PORT.x + 25.5, by = PORT.y + 0.5;
return [
...N('風の守り星が、優しく光った…'),
...S('風の守り星', '紋章の子らよ…嵐を鎮めてくれて、ありがとう。',
'お礼に、わたしの風の力を、この笛にこめました。',
'笛をふけば、風の大鳥フウラが、あなたたちを乗せて空をかけるでしょう。'),
['sfx', 'sparkle'], ['flash'],
['item', FLUTE_ID, 1],
['flag', SKY_FLAG],
['actor', 'fuura', { sprite: 'sky_bird', x: bx, y: by, dir: 'left' }],
['move', 'fuura', [[PORT.x + 19.5, PORT.y + 3.8]]],
...S('風の守り星', 'この鳥がフウラ。風の島にすむ、優しい大鳥です。',
'空からなら、山も海も越えていけます。\nミドリナ地方へも、この風の海へも…。'),
['move', 'fuura', [[PORT.x + 8.5, PORT.y + 1.5], [PORT.x - 6, PORT.y - 6]]],
['remove', 'fuura'],
...N('（道具の「風の笛」か、画面の「大鳥」ボタンで、フウラを呼べる。\n町の外で使おう。空の上ではAボタンか「降りる」で降りる）'),

...N('……', 'そのころ、遠いホシフル村で、守り星の石がかすかに光り始めていた――'),
['objective', C3_LEAD_OBJECTIVE],
];
}



export function migrateSky(c) {
if (!c?.flags?.c2_clear) return;
if (!c.flags[SKY_FLAG]) {
if (/続きはアップデート/.test(c.objective || '')) c.objective = SKY_HINT_OBJECTIVE;
return;
}
if (!c.flags.c3_start && (/続きはアップデート/.test(c.objective || '') || !c.objective)) c.objective = C3_LEAD_OBJECTIVE;
}
