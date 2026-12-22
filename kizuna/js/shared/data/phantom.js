





































import { ABILITIES, abilityRole } from './abilities.js?v=a8f9a6908581';
import { JOBS, JOB_MAX_LEVEL, PHANTOM_ORDER, JOB_HINTS } from './jobs.js?v=a8f9a6908581';
import { jobLabel } from '../job-label.js?v=a8f9a6908581';
import { kizunaMap } from './kizuna.js?v=a8f9a6908581';

export const PHANTOM_TAGS = ['gomu', 'thunderSpell', 'kame', 'hinokami', 'ninjutsu', 'support', 'deduce', 'healSpell', 'attackSpell',
'sword', 'debuff', 'train', 'pitch', 'sun', 'rain', 'thunder',

'fist', 'counter', 'sakusen'];

PHANTOM_TAGS.push('kabau', 'yokai', 'bolt', 'karyu');

export const BIG_HIT = 5000;
export const FEAT_STATS = ['dmg', 'dmgSpell', 'dmgFire', 'heal', 'crit', 'big5000'];

export function newFeat() {
return { use: {}, dmg: 0, dmgSpell: 0, dmgFire: 0, heal: 0, crit: 0, big5000: 0 };
}


const MASTER_NAMES = { tenkou_tsukai: '天候を操る者' };



export const PHANTOM_JOBS = {
pirate_king: {
name: '海賊王', masters: ['nika', 'pirate'],
conds: [{ use: ['gomu'], goal: 500, text: 'ゴムゴムの技を500回使う' }, { stat: 'dmg', goal: 200000, text: '与えたダメージの合計20万' }],
},
super_hero: {
name: '伝説の超勇者', masters: ['loto_hero', 'ss3'],
conds: [{ use: ['thunderSpell', 'kame'], goal: 300, text: '雷の呪文とかめはめ波の仲間を合わせて300回使う' }, { stat: 'dmg', goal: 300000, text: '与えたダメージの合計30万' }],
},
sun_hokage: {
name: '日の火影', masters: ['hinokami', 'hokage'],
conds: [{ use: ['hinokami'], goal: 200, text: 'ヒノカミ神楽の技を200回使う' }, { use: ['ninjutsu'], goal: 200, text: '忍術を200回使う' }, { stat: 'dmgFire', goal: 200000, text: '炎のダメージの合計20万' }],
},
facility_ai: {
name: '天才しせつ管理者AI', masters: ['facility_genius', 'creator'],
conds: [{ use: ['support'], goal: 1500, text: '補助の技を1500回使う' }, { stat: 'heal', goal: 50000, text: '回復量の合計5万' }],
},
detective_king: {
name: '名探偵王', masters: ['meitantei', 'oshiri_tantei'],
conds: [{ use: ['deduce'], goal: 500, text: '推理・調べる技を500回使う' }, { stat: 'dmg', goal: 100000, text: '与えたダメージの合計10万' }],
},
galaxy_queen: {
name: '銀河の女王', masters: ['neo_queen', 'fifth_spirit'],
conds: [{ use: ['healSpell'], goal: 1000, text: '回復の呪文を1000回使う' }, { stat: 'heal', goal: 300000, text: '回復量の合計30万' }],
},
grand_magus: {
name: '大魔導王', masters: ['archmage', 'harry'],
conds: [{ use: ['attackSpell'], goal: 1000, text: '攻撃の呪文を1000回使う' }, { stat: 'dmgSpell', goal: 500000, text: '呪文のダメージの合計50万' }],
},
sword_saint: {
name: '天下無双の剣聖', masters: ['hiten', 'abarenbo_shogun'],
conds: [{ use: ['sword'], goal: 1000, text: '剣の技を1000回使う' }, { stat: 'crit', goal: 300, text: '会心の一撃を300回出す' }],
},
cosmic_okan: {
name: '宇宙一のおかん', masters: ['saikyo_okan', 'homeroom_3b'],
conds: [{ use: ['debuff'], goal: 1000, text: '敵を弱くする技（しかるなど）を1000回使う' }, { stat: 'heal', goal: 50000, text: '回復量の合計5万' }],
},
chaos_creator: {
name: '破壊と創造の神', masters: ['hakaishin', 'creator'],
conds: [{ stat: 'big5000', goal: 50, text: '1回で5000以上のダメージを50回与える' }],
},
dream_stadium: {
name: '夢のスタジアム鉄道', masters: ['keikyu_president', 'hall_of_fame'],
conds: [{ use: ['train'], goal: 300, text: '電車の技を300回使う' }, { use: ['pitch'], goal: 300, text: '速球の技を300回使う' }, { stat: 'dmg', goal: 200000, text: '与えたダメージの合計20万' }],
},
weather_god: {
name: '天候の神', masters: ['tenkou_tsukai', 'summoner'],
conds: [{ use: ['sun'], goal: 200, text: '晴れの技を200回使う' }, { use: ['rain'], goal: 200, text: '雨の技を200回使う' }, { use: ['thunder'], goal: 200, text: '雷の技を200回使う' }],
},

tenkaichi_king: {
name: '天下一の格闘王', masters: ['makai_prince', 'hiryu_master'],
conds: [{ use: ['fist'], goal: 1000, text: '素手の技を1000回使う' }, { use: ['counter'], goal: 200, text: 'カウンターの構えの技を200回使う' }],
},
chaos_gunshi: {
name: '混沌の大軍師', masters: ['doramata', 'hoshin_gunshi'],
conds: [{ use: ['attackSpell'], goal: 500, text: '攻撃の呪文を500回使う' }, { use: ['sakusen'], goal: 500, text: '作戦の技を500回使う' }, { stat: 'dmgSpell', goal: 400000, text: '呪文のダメージの合計40万' }],
},

yokai_bridge: {
name: '人と妖怪の架け橋', masters: ['bakuryuha', 'jigoku_sensei'],
conds: [{ use: ['kabau'], goal: 500, text: 'かばう・守る技を500回使う' }, { use: ['yokai'], goal: 500, text: 'つめ・風・鬼の手の技を500回使う' }],
},
ryujin_kenshi: {
name: '竜神の剣士', masters: ['ryujin_samurai', 'rekka'],
conds: [{ use: ['bolt'], goal: 300, text: '雷の技を300回使う' }, { use: ['karyu'], goal: 300, text: '火竜の技を300回使う' }, { stat: 'dmg', goal: 300000, text: '与えたダメージの合計30万' }],
},
};


Object.assign(PHANTOM_JOBS, kizunaMap('phantom'));



const SWORD_ANIMS = new Set(['gigabreak', 'strash', 'dark_slash', 'cross_slash', 'mahouken', 'r40_magic_sword', 'nc_dawn_blade']);
const SWORD_JOBS = new Set(['samurai', 'sword_master', 'rurouni', 'hitokiri', 'himura', 'hiten', 'kisatsu', 'enbashira', 'hinokami', 'shogun', 'abarenbo_shogun', 'magic_swordsman']);
const RAIL_JOBS = new Set(['railman', 'train_driver', 'keikyu_driver', 'keikyu_president']);
const BALL_JOBS = new Set(['ballplayer', 'major_leaguer', 'nitoryu', 'hall_of_fame']);
const TANTEI_JOBS = new Set(['shonen_tantei', 'oshiri_tantei', 'meitantei']);

const INU_JOBS = new Set(['hanyo_boy', 'tessaiga_user', 'inuyasha', 'bakuryuha']);
const NOT_SUPPORT = new Set(['nothing', 'escape', 'flee', 'warp', 'exit', 'lure', 'repel']);
const FOE = new Set(['enemy', 'group', 'enemies']);

const SAKUSEN_TYPES = new Set(['r83aSakusen', 'r83aSeal', 'r83aTaikyoku', 'r83aHata', 'r83aGorei', 'r83aSaki', 'r83aKeikaku', 'r86bChantAll']);
const COUNTER_TYPES = new Set(['stance', 'r84bHiryu', 'r86bReiHiryu']);

const FIST_EXTRA = new Set(['god_hand', 'furyo']);
const fistJob = (j) => FIST_EXTRA.has(j) || (() => {
const w = JOBS[j]?.weapons || [];
return w.length > 0 && w.every((x) => x === 'claw' || x === 'none');
})();


function effects(e, out = [], depth = 0) {
if (!e || depth > 3) return out;
out.push(e);
if (e.type === 'multi') for (const p of e.parts || []) effects(p, out, depth + 1);
return out;
}

function tagsOf(id, a, jobsOf) {
const out = new Set();
if (!a || a.kind === 'monster' || a.kind === 'bond' || a.fieldOnly) return out;
const jobs = jobsOf(id, a);
const inJobs = (set) => jobs.some((j) => set.has(j));
const name = a.name || '';
const effs = effects(a.effect);
const types = new Set(effs.map((e) => e.type));
const elems = new Set(effs.map((e) => e.element).filter(Boolean));
const role = abilityRole(a);
const spell = a.kind === 'spell' || !!a.spellLike;
if (inJobs(new Set(['rubber', 'nika'])) || /ゴムゴム|ギア[0-9０-９]/.test(name)) out.add('gomu');
if (spell && elems.has('bolt')) out.add('thunderSpell');
if (a.anim === 'kamehameha' || /かめはめ/.test(name)) out.add('kame');
if (inJobs(new Set(['enbashira', 'hinokami'])) || /ヒノカミ|日の呼吸|炎の呼吸/.test(name)) out.add('hinokami');
if (inJobs(new Set(['konoha', 'hokage'])) || /らせん丸|影分身/.test(name)) out.add('ninjutsu');
if (role !== 'dmg' && !NOT_SUPPORT.has(a.effect?.type)) out.add('support');
if (types.has('deduce') || types.has('scan') || inJobs(TANTEI_JOBS) || /推理|調べ/.test(name)) out.add('deduce');
if (spell && role === 'heal') out.add('healSpell');
if (spell && role === 'dmg') out.add('attackSpell');
if (!spell && role === 'dmg' && (a.sword || a.weapon === 'blade' || a.weapon === 'sword' || /斬|(?<!手裏)剣|刀|つるぎ|居合/.test(name)
|| SWORD_ANIMS.has(a.anim) || (inJobs(SWORD_JOBS) && types.has('phys')))) out.add('sword');
if (FOE.has(a.target) && (/しか[らりるれろっ]/.test(a.desc || '')
|| (role !== 'dmg' && ['debuff', 'status', 'dispel', 'atbSet'].some((t) => types.has(t))))) out.add('debuff');
if (inJobs(RAIL_JOBS) || ['train', 'redtrain', 'manin_densha'].includes(a.anim) || /電車|列車/.test(name)) out.add('train');
if ((inJobs(BALL_JOBS) && (['ball', 'r41a_vanish', 'r41a_strikeout'].includes(a.anim) || /球|スイーパー|三しん/.test(name)))
|| /速球|直球|魔球/.test(name)) out.add('pitch');
if (['sun', 'rain', 'thunder'].includes(a.weather)) out.add(a.weather);

if (!spell && role === 'dmg' && types.has('phys') && (jobs.some(fistJob) || a.weapon === 'fist' || /パンチ|キック|けん$|拳|げり|こぶし/.test(name))) out.add('fist');
if ([...types].some((t) => COUNTER_TYPES.has(t))) out.add('counter');
if ([...types].some((t) => SAKUSEN_TYPES.has(t))) out.add('sakusen');



if (['cover', 'r85bHime', 'teShield', 'r86aKabau', 'r86aSig'].some((t) => types.has(t))
|| (role !== 'dmg' && effs.some((e) => e.type === 'buff' && (e.stat === 'def' || e.stats?.includes('def'))))) out.add('kabau');
if ((inJobs(INU_JOBS) && a.weapon === 'fist') || (role === 'dmg' && elems.has('wind')) || effs.some((e) => e.oni)
|| ['oniHand', 'oniAwake', 'oniSeal', 'daiyoukai', 'r86aKizuna'].some((t) => types.has(t))) out.add('yokai');
if (role === 'dmg' && elems.has('bolt')) out.add('bolt');
if (types.has('r85bRyu') || /火竜|八竜/.test(name)) out.add('karyu');
for (const t of Array.isArray(a.phantomTags) ? a.phantomTags : []) if (PHANTOM_TAGS.includes(t)) out.add(t);
return out;
}

let TAGS = null;
function build() {
const learners = {};
for (const j of Object.values(JOBS)) for (const [, id] of j.learn || []) (learners[id] = learners[id] || []).push(j.id);
const jobsOf = (id, a) => [...new Set([...(a.job ? [a.job] : []), ...(learners[id] || [])])];
const map = new Map();
for (const [id, a] of Object.entries(ABILITIES)) {
const t = tagsOf(id, a, jobsOf);
if (t.size) map.set(id, Object.freeze([...t]));
}
return map;
}
const NONE = Object.freeze([]);

export function abilityTags(id) {
if (!TAGS) TAGS = build();
return TAGS.get(id) || NONE;
}

export function tagMembers(tag) {
if (!TAGS) TAGS = build();
return [...TAGS].filter(([, t]) => t.includes(tag)).map(([id]) => id);
}


const num = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
export function condNow(c, cond) {
const f = c?.feats;
if (!f || typeof f !== 'object') return 0;
if (cond.use) return cond.use.reduce((s, t) => s + num(f.use?.[t]), 0);
return num(f[cond.stat]);
}
export function condDone(c, cond) {
return condNow(c, cond) >= cond.goal;
}

export function phantomCondsMet(c, id) {
const p = PHANTOM_JOBS[id];
return !!p && p.conds.every((x) => condDone(c, x));
}
const mastered = (c, r) => (c?.jobs?.[r]?.lv || 0) >= JOB_MAX_LEVEL;

export function phantomSeen(c, id) {
return !!PHANTOM_JOBS[id] && PHANTOM_JOBS[id].masters.some((r) => mastered(c, r));
}

export function phantomReady(c, id) {
return !!PHANTOM_JOBS[id] && PHANTOM_JOBS[id].masters.every((r) => mastered(c, r)) && phantomCondsMet(c, id);
}


export function phantomName(id, who = null) {
return (JOBS[id] && jobLabel(id, who)) || PHANTOM_JOBS[id]?.name || '';
}
export function masterName(id, who = null) {
return (JOBS[id] && jobLabel(id, who)) || MASTER_NAMES[id] || id;
}

export function phantomCondText(id, who = null) {
const p = PHANTOM_JOBS[id];
if (!p) return '';
return [`${p.masters.map((r) => masterName(r, who)).join('と')}を極める`, ...p.conds.map((x) => x.text)].join('。');
}


export function bigNum(n) {
n = num(n);
if (n < 10000) return String(n);
const m = Math.floor(n / 1000) / 10;
return `${m % 1 ? m.toFixed(1) : m}万`;
}



export function phantomBook(c) {
return PHANTOM_ORDER.map((id) => {
const p = PHANTOM_JOBS[id];
const known = phantomSeen(c, id) || !!c?.jobs?.[id];
const row = { id, known, name: known ? phantomName(id, c) : '？？？', live: !!JOBS[id], got: !!c?.jobs?.[id], ready: false, masters: [], conds: [] };
if (!known || !p) return row;
row.masters = p.masters.map((r) => ({ id: r, name: masterName(r, c), done: mastered(c, r) }));
row.conds = p.conds.map((x) => {
const now = condNow(c, x);
return { text: x.text, now: Math.min(now, x.goal), goal: x.goal, done: now >= x.goal };
});
row.ready = phantomReady(c, id);
return row;
});
}


export function phantomRumors(c) {
return PHANTOM_ORDER.filter((id) => JOB_HINTS[id] && !phantomSeen(c, id) && PHANTOM_JOBS[id].masters.some((r) => c?.jobs?.[r]))
.map((id) => JOB_HINTS[id]);
}
