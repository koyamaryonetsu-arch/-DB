











export const REPEL_SECONDS = 120; // 聖水（data/items.js の holy_water）と 同じ
export const LURE_SECONDS = 120;

export const LURE = {
spawn: 1.5, // 魔物の 数（ちいきごとの 数の 何倍まで）
spawnMs: 350, // 魔物が 出てくる 間（ふつうは 700ミリ秒）
reach: 9, // 魔物が 気づく きょり（ふつうは 6）
chase: 7, // おいかけてくる きょり（ふつうは 4.5）
strong: 2, // 組を 何回 ふって 強い ほうを とるか
};

export const FIELD27_ABILITIES = {
riremito: {
name: 'リレミト', kana: 'りれみと', kind: 'spell', job: 'mage', mp: 4, target: 'self', field: true, fieldOnly: true, hidden: true,
effect: { type: 'exit' },
desc: '洞窟や塔の中で唱えると、入り口の外まで一気にもどれる（導きの糸と同じ）。一緒にいる仲間も外へ出られる。秘密のダンジョンでは、入口へもどる。ピラミッドなどでは使えない。',
cast: '{a}はリレミトを唱えた！\nしかし、戦いの中では使えない！', anim: 'none',
},
toheros: {
name: 'トヘロス', kana: 'とへろす', kind: 'spell', job: 'priest', mp: 3, target: 'self', field: true, fieldOnly: true, hidden: true,
effect: { type: 'repel', seconds: REPEL_SECONDS },
desc: `しばらく（${REPEL_SECONDS / 60}分）、弱い魔物が近よってこない（聖水と同じ）。マモノヨセと同時には効かない（あとから使ったほうが効く）。`,
cast: '{a}はトヘロスを唱えた！\nしかし、戦いの中では使えない！', anim: 'none',
},
mamonoyose: {
name: 'マモノヨセ', kana: 'まものよせ', kind: 'spell', job: 'jester', mp: 3, target: 'self', field: true, fieldOnly: true, hidden: true,
effect: { type: 'lure', seconds: LURE_SECONDS },
desc: `しばらく（${LURE_SECONDS / 60}分）、魔物がよく出て、強めの魔物の組が出やすくなる。レベル上げに。トヘロス・聖水と同時には効かない（あとから使ったほうが効く）。`,
cast: '{a}はマモノヨセを唱えた！\nしかし、戦いの中では使えない！', anim: 'none',
},
};


export const FIELD27_LEARN = {
mage: [[3, 'riremito']],
priest: [[4, 'riremito'], [5, 'toheros']],
sage: [[1, 'riremito'], [2, 'toheros'], [3, 'mamonoyose']],
jester: [[5, 'mamonoyose']],
tamer: [[2, 'mamonoyose']],
};


export function applyField27Learn(jobs) {
for (const [jid, list] of Object.entries(FIELD27_LEARN)) {
const j = jobs[jid];
if (!j || !Array.isArray(j.learn)) continue;
for (const [lv, id] of list) if (!j.learn.some((e) => e[1] === id)) j.learn.push([lv, id]);
j.learn = j.learn.map((e, i) => [e, i]).sort((a, b) => a[0][0] - b[0][0] || a[1] - b[1]).map((x) => x[0]);
}
}


export const LURE_ITEM = 'lure_flute';
export const FIELD27_ITEMS = {
[LURE_ITEM]: {
name: '魔物よせの笛', type: 'use', price: 60, target: 'self', battle: false, field: true,
effect: { type: 'lure', seconds: LURE_SECONDS },
desc: `ふくと、しばらく（${LURE_SECONDS / 60}分）魔物がよく出て、強めの魔物の組が出やすくなる。トヘロス・聖水と同時には効かない（あとから使ったほうが効く）。`,
},
};
export const FIELD27_KANA = {
lure_flute: 'まものよせのふえ',
};

export const FIELD27_SHOPS = ['item', 'port_item', 'kanatoko_item', 'safara_item'];


export const AURA_NAMES = { repel: '魔物よけ', lure: '魔物よせ' };


export function auraLabel(aura, now) {
if (!aura || !AURA_NAMES[aura.kind] || !(aura.until > now)) return '';
const sec = Math.ceil((aura.until - now) / 1000);
const left = sec > 60 ? `残り${Math.ceil(sec / 60)}分` : `残り${sec}秒`;
return `${aura.name || AURA_NAMES[aura.kind]}\n${left}`;
}
