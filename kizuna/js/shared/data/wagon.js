












import { COMPANION_SLOTS } from './companions.js?v=920969a41edb';


export const WAGON_SLOTS = 4;



export const WAGON_EXP_RATE = 0.5;
export const WAGON_EXP_RATE_WITH = 1;

export const wagonExpRate = (here) => (here ? WAGON_EXP_RATE_WITH : WAGON_EXP_RATE);


export function wagonMapOk(m) {
return m?.kind === 'field' || !!m?.wagon;
}

export function hasWagon(c) {
return !!c?.wagon;
}




export function cleanWagon(c) {
if (!c || typeof c !== 'object') return c;
if (!Array.isArray(c.wagonKeys)) {
if (c.wagonKeys !== undefined) delete c.wagonKeys;
if (c.wagon) c.wagonKeys = [];
return c;
}
const own = new Set((Array.isArray(c.companions) ? c.companions : []).map((e) => e?.key).filter(Boolean));
const party = new Set(Array.isArray(c.partyKeys) ? c.partyKeys.slice(0, COMPANION_SLOTS) : []);
const ok = (k) => (k.startsWith('fam:') ? k.length > 4 && k !== `fam:${c.id}` : own.has(k));
c.wagonKeys = c.wagonKeys.filter((k, i, arr) => typeof k === 'string' && ok(k) && !party.has(k) && arr.indexOf(k) === i)
.slice(0, WAGON_SLOTS);
return c;
}


export function dropGoneFamily(c, chars) {
const ok = (k) => !String(k).startsWith('fam:') || !!chars?.[String(k).slice(4)];
if (Array.isArray(c?.partyKeys)) c.partyKeys = c.partyKeys.filter(ok);
if (Array.isArray(c?.wagonKeys)) c.wagonKeys = c.wagonKeys.filter(ok);
return c;
}


export function wagonEventSteps() {
const M = '酒場のマスター';
return [
['say', M, 'おお、{name}！\nなげきの洞窟の魔物をやっつけたそうだな。町中のうわさだぞ。'],
['say', M, '仲間もずいぶんふえたようだ。\nそこでだ、わしからのお祝いを受け取ってくれ。'],
['fade', 'out'],
['sfx', 'key'],
['wagon'],
['fade', 'in'],
['say', null, '{name}は馬車を手に入れた！'],
['say', M, `馬車には仲間を${WAGON_SLOTS}人まで乗せておける。\n戦いの中でも「入れ替え」で、馬車の仲間と入れ替われるぞ。`],
['say', M, 'ただし、洞窟や塔の中には入れない。\n馬車は入り口で待っているから、中では入れ替えられないんだ。'],
['say', M, '馬車の仲間は戦いに出なくても、\n戦った仲間と同じだけ経験値をもらえる。\n（洞窟や塔の中では、入り口で待っているから半分だ）'],
['say', M, '乗り換えはこの酒場か、\nメニューの「仲間」→「総入れ替え」や「馬車」でできるぞ。'],
];
}
