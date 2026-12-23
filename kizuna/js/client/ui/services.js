
import { statBox, skillLine } from './mon-stats.js?v=fa5bfdad8296';
import './r135-f4-css.js?v=fa5bfdad8296';
import { el, ListMenu, toast, askText, confirmBox, esc } from './dom.js?v=fa5bfdad8296';

import './r106-css.js?v=fa5bfdad8296';
import { ITEMS } from '../../shared/data/items.js?v=fa5bfdad8296';
import { SUPER_ORDER, LEGEND_ORDER, TIER_ORDERS, TIER_NAMES, JOB_MAX_LEVEL, JOB_TOP_LEVEL, jobReqText, jobReqSets, jobBodyOk, BODY_NAMES, superMasteredCount } from '../../shared/data/jobs.js?v=fa5bfdad8296';
import { ABILITIES } from '../../shared/data/abilities.js?v=fa5bfdad8296';
import { abilityFor } from '../../shared/ability-label.js?v=fa5bfdad8296';
import { jobFor, jobLabel, jobHint } from '../../shared/job-label.js?v=fa5bfdad8296';
import { salonUI } from './salon.js?v=fa5bfdad8296';
import { vehicleShopUI } from './vehicles.js?v=fa5bfdad8296';
import { itemCount, learnedAbilities, jobUnlocked, jobProgress, jobKnown, jobMastered, canEquip } from '../../shared/stats.js?v=fa5bfdad8296';
import { TRIALS } from '../../shared/data/job-trials.js?v=fa5bfdad8296';

import { bonusBox } from './job-bonus-view.js?v=fa5bfdad8296';
import { MONSTERS } from '../../shared/data/monsters.js?v=fa5bfdad8296';

import { colorMon, VARIANT_KINDS } from '../../shared/data/variants.js?v=fa5bfdad8296';

import { MIX_RUMOR } from '../../shared/data/breed-mix.js?v=fa5bfdad8296';
import { ougiLearn } from '../../shared/data/abilities-ougi.js?v=fa5bfdad8296';
import { MONSTER_FRIENDS, BREED_MIN_LEVEL, RACE_NAMES, breedOutcome, breedRumors, rankOf, monsterLevelCap, SPECIAL_KINDS } from '../../shared/data/companions.js?v=fa5bfdad8296';
import { breedForecast, TREND_MARK } from '../../shared/breed-calc.js?v=fa5bfdad8296';
import { TACTICS } from '../../shared/ai.js?v=fa5bfdad8296';
import { itemDetail, gearText } from './info.js?v=fa5bfdad8296';
import { playerSprite, followerSprite, faceURL } from '../field.js?v=fa5bfdad8296';
import { shopUI, churchUI } from './shop.js?v=fa5bfdad8296';
import { bankUI } from './bank.js?v=fa5bfdad8296';
import { forgeUI } from './forge.js?v=fa5bfdad8296';
import { tavernWagonItems, tavernWagonOpts, tavernWagonAct, tavernPlace, arrangeUI } from './wagon.js?v=fa5bfdad8296';
import { casinoUI } from './casino.js?v=fa5bfdad8296';

import { starTradeRows, prizeInfo, prizeFx, useHint } from './prizes.js?v=fa5bfdad8296';
import { sdBoardUI } from './secret.js?v=fa5bfdad8296';

import { arenaCardUI, arenaBoutUI, arenaWallUI } from './arena.js?v=fa5bfdad8296';

import { monArenaUI } from './monarena.js?v=fa5bfdad8296';

import { gachaUI } from './gacha-r88.js?v=fa5bfdad8296';
import { shownEquip } from '../../shared/look-equip.js?v=fa5bfdad8296';
import { jobAskText } from '../../shared/data/job-talk.js?v=fa5bfdad8296';
import { sortRoster, rosterSortName, nextRosterSort } from '../../shared/roster-sort.js?v=fa5bfdad8296';
import { rosterSortPref, setRosterSortPref } from '../prefs.js?v=fa5bfdad8296';

import { storageUI } from './storage.js?v=fa5bfdad8296';
import { canBreedRoom, canStore } from '../../shared/world/farewell.js?v=fa5bfdad8296';

import { PHANTOM_JOBS, condNow, bigNum, phantomRumors } from '../../shared/data/phantom.js?v=fa5bfdad8296';

import { WHERE_LABEL } from './monarena-team.js?v=fa5bfdad8296';

import { kidArt, parentArt } from '../../shared/breed-finder.js?v=fa5bfdad8296';

export function openServiceUI(game, kind, data) {
switch (kind) {
case 'shop': return shopUI(game, data);
case 'jobChange': return jobUI(game);
case 'tavern': return tavernUI(game, data);
case 'storage': return storageUI(game, data);
case 'salon': return salonUI(game, data);

case 'vehicles': return vehicleShopUI(game, data);
case 'board': return boardUI(game, data);
case 'starTrade': return starUI(game, data);
case 'church': return churchUI(game, data);
case 'bank': return bankUI(game, data);
case 'forge': return forgeUI(game, data);

case 'casino': case 'medalKing': return casinoUI(game, kind, data);

case 'sdBoard': return sdBoardUI(game, data);
case 'arenaCard': return arenaCardUI(game, data);
case 'arenaBout': return arenaBoutUI(game, data);
case 'arenaWall': return arenaWallUI(game, data);

case 'monarena': return monArenaUI(game, data);

case 'gacha': return gachaUI(game, data);
default: return Promise.resolve();
}
}




function request(game, msg, ms = 6000) {
return new Promise((resolve) => {
game.svcWaiter = resolve;
game.net.send({ t: 'svc', ...msg });
setTimeout(() => {
if (game.svcWaiter === resolve) {
game.svcWaiter = null;
resolve({ ok: false, text: '通信が遅れています' });
}
}, ms);
});
}


function shell(title, extraCls = '') {
const backdrop = el('div', { class: 'modal-back' });
const root = el('div', { class: `panel center-panel svc-panel ${extraCls}` });
const right = el('span', { class: 'svc-right' });
const s = { root, right, onClose: null };
const userClose = () => {
if (!s.onClose) return;
s.game?.audio.sfx('cancel');
s.onClose();
};
const closeBtn = el('button', { class: 'btn closebtn', text: '✕ 閉じる', 'aria-label': '閉じる', onclick: userClose });
const head = el('div', { class: 'win svc-head' }, el('span', { class: 'gold', text: title }), right, closeBtn);
const body = el('div', { class: 'fmenu' });
root.append(head, body);
backdrop.addEventListener('click', userClose);
document.getElementById('ui').append(backdrop, root);

const removeRoot = root.remove.bind(root);
root.remove = () => {
backdrop.remove();
removeRoot();
};
return Object.assign(s, { head, body });
}




export function jobKeyNote(input) {
if (input?.pad?.on) return '（左右で一覧を1画面ずつ動かせる。右スティックの上下で、このせつめいをスクロールできる）';
if (!input?.touch) return '（十字キーの左右で一覧を1画面ずつ動かせる。Q・Eキーで、このせつめいをスクロールできる）';
return '（十字キーの左右で、一覧を1画面ずつ動かせる）';
}

function jobUI(game) {
return new Promise((resolve) => {
const s = shell('星の神殿 ― 転職', 'job-panel');
s.game = game;
const side = el('div', { class: 'win side scroll job-list' });
const main = el('div', { class: 'win main scroll' });
s.body.append(side, main);

let who = 'self';
const mates = () => (game.party?.supports || []).filter((x) => x.kind === 'npc' && x.owner === game.me.id);
const target = () => {

if (who === 'self') return { name: game.me.name, job: game.me.job, jobs: game.me.jobs, look: game.me.look, equip: game.me.equip, lookEquip: game.me.lookEquip, feats: game.me.feats };
return mates().find((x) => x.key === who) || null;
};

const people = () => [{ key: 'self', name: game.me.name }, ...mates()];



const band = el('div', { class: 'win job-band' });
s.root.insertBefore(band, s.body);
const renderBand = () => {
band.innerHTML = '';
const list = people();
const c = target();
const many = list.length > 1;
const i = Math.max(0, list.findIndex((m) => m.key === who));
const arrow = (d) => el('button', { class: `btn jb-btn ${d < 0 ? 'jb-prev' : 'jb-next'}`, text: d < 0 ? '◀' : '▶', 'aria-label': d < 0 ? '前の人' : '次の人', onclick: (e) => { e.stopPropagation(); nextWho(d); } });
band.append(el('span', { class: 'jb-q', text: 'だれが転職する？' }));
if (many) band.append(arrow(-1));
band.append(el('span', { class: 'jb-name', text: c?.name || '' }));
if (many) band.append(arrow(1), el('span', { class: 'jb-n', text: `${i + 1}/${list.length}` }));
else band.append(el('div', { class: 'jb-note', text: '酒場の仲間をつれていると、仲間もここで転職できる' }));

if (many && game.input.pad?.on) band.append(el('div', { class: 'jb-key', text: 'コントローラー：L・Rで人を変える・左右で1画面・右スティックでせつめい' }));
};

const nextWho = (d) => {
const list = people();
if (list.length < 2) return;
const i = Math.max(0, list.findIndex((m) => m.key === who));
const keep = menu.current?.value;
who = list[(i + d + list.length) % list.length].key;
game.audio.sfx('cursor');
const items = render();
const at = keep ? items.findIndex((it) => !it.header && it.value === keep) : -1;
if (at >= 0) menu.idx = at;
menu.setItems(items, at >= 0);
const v = menu.current?.value;
showJob(v && v !== '__who' ? v : target().job);
};
const render = () => {
if (!target()) who = 'self';
const c = target();
s.right.textContent = `${c.name}: ${jobLabel(c.job, c)}`;
renderBand();
const out = [];

if (people().length > 1) out.push({ html: `だれが転職する？<b class="gold">◀ ${esc(c.name)} ▶</b>`, value: '__who', cls: 'job-who', side: true });
TIER_ORDERS.forEach((all, tier) => {

const order = all.filter((j) => jobBodyOk(j, c.look));

if (!order.length) return;
const open = order.filter((j) => jobUnlocked(c, j)).length;
out.push({ header: true, label: tier ? `${TIER_NAMES[tier]}（なれる ${open}/${order.length}）` : TIER_NAMES[tier] });

const known = order.filter((j) => jobKnown(c, j));
const secret = order.length - known.length;
for (const j of known) {
const ok = jobUnlocked(c, j);
const lv = c.jobs?.[j]?.lv || 0;
out.push({

html: ok ? esc(jobLabel(j, c)) : `<span class="muted">🔒 ${esc(jobLabel(j, c))}</span>`,

right: !ok ? '' : lv > JOB_MAX_LEVEL ? `★Lv${lv}` : lv >= JOB_MAX_LEVEL ? '★マスター' : lv ? `Lv${lv}` : '初めて',
rightCls: lv >= JOB_MAX_LEVEL ? 'gold' : '',
value: j,
disabled: !ok,
cls: j === c.job ? 'good' : '',
});
}
if (secret) out.push({ html: `<span class="muted">？？？　×${secret}</span>`, right: 'ひみつ', value: '__secret', disabled: true });
});
return out;
};
const menu = new ListMenu(game.input, {
items: render(),
list: true, // 第96回: 一覧の まど（タップ 1回め … カーソル・同じ 行を もう1回 … 決定。dom.js）
sound: (x) => game.audio.sfx(x),
onMove: (it) => showJob(it.value === '__who' ? target().job : it.value),




onSide: (d) => {
if (menu.current?.value === '__who') return nextWho(d);
menu.pageJump(d);
},
onTab: people().length > 1 ? (d) => nextWho(d) : null,

onLR: (d) => main.scrollBy({ top: d * main.clientHeight * 0.7, behavior: 'smooth' }),
preview: main,
onSelect: async (it) => {
if (it.value === '__who') return nextWho(1);
const c = target();
if (!c) return;
if (it.value === c.job) {
toast('今の職業です');
return;
}
menu.blur();

const ok = await confirmBox(game.input, jobAskText(jobLabel(it.value, c), who === 'self' ? null : c.name), 'はい', 'いいえ', (x) => game.audio.sfx(x));
if (ok) {
const r = await request(game, { kind: 'jobChange', job: it.value, who });
if (r.ok) {
game.audio.sfx('join');
if (who === 'self') game.field.flashLocal?.();
}
toast(r.text || '');

setTimeout(() => { menu.setItems(render()); showJob(it.value); }, 150);
}
menu.focus();
},
back: null,
onCancel: () => close(),
});
const close = () => {
menu.blur();
s.root.remove();
resolve();
};
s.onClose = close;
side.append(menu.root);
const showJob = (j) => {
const c = target();
if (j === '__secret' && c) {
main.innerHTML = '';
main.append(el('h3', { text: '？？？' }), el('div', { class: 'small gold', text: TIER_NAMES.slice(2).join('・') }),
el('div', { class: 'detail', text: 'まだだれも知らない、秘密の職業。\n上級職をマスターすると、その先の職業のヒントがここに出てくる。\n（幻の職業の条件は、メニューの「幻の書」でも見られる）' }));


const rumors = [...SUPER_ORDER, ...LEGEND_ORDER].filter((s) => jobHint(s, c) && jobBodyOk(s, c.look) && !jobKnown(c, s)
&& jobReqSets(s).some((set) => set.some((r) => c.jobs?.[r]))).map((s) => jobHint(s, c));
rumors.push(...phantomRumors(c));
if (rumors.length) {
const box = el('div', { class: 'small job-rumor' }, el('div', { class: 'gold', text: '神殿のうわさ' }));
for (const s of rumors) box.append(el('div', { class: 'jl-desc', text: `・${s}` }));
main.append(box);
}
return;
}

const job = jobFor(j, c);
if (!job || !c) return;
const lv = c.jobs?.[j]?.lv || 0;
const open = jobUnlocked(c, j);
main.innerHTML = '';


const eq = shownEquip({ equip: Object.fromEntries(Object.entries(c.equip || {}).map(([k, v]) => [k, v && canEquip(j, v) ? v : null])), lookEquip: c.lookEquip });
const pv = playerSprite(c.look, j, 'down', 0, eq);
const img = el('canvas', { width: pv.width, height: pv.height, style: { width: '64px', height: '84px', imageRendering: 'pixelated', float: 'right', opacity: open ? '1' : '0.45' } });
img.getContext('2d').drawImage(pv, 0, 0);
main.append(img, el('h3', { text: `${job.name}（${job.kana}）` }), el('div', { class: 'small gold', text: TIER_NAMES[job.tier || 0] }), el('div', { class: 'detail', text: job.desc }));



const secretSkills = (job.tier || 0) >= 2 && !open;
const secretReq = secretSkills && job.tier !== 4;
const reqName = (r) => (secretReq && !jobMastered(c, r) ? '？？？？' : jobLabel(r, c));
if (job.req) {
const req = el('div', { class: 'small', style: { margin: '0.4em 0' } });
req.append(el('div', { class: open ? 'good' : 'warn', text: open ? `なれる！（${jobReqText(j, (r) => jobLabel(r, c))}）` : `なるには: ${jobReqText(j, reqName)}` }));
if (job.body !== undefined) req.append(el('div', { class: 'muted', text: `（${BODY_NAMES[job.body]}だけがなれる職業）` }));
jobReqSets(j).forEach((set, i) => {
if (i) req.append(el('div', { class: 'muted', text: '　または' }));
for (const r of set) {
const rl = c.jobs?.[r]?.lv || 0;
const state = rl >= JOB_MAX_LEVEL ? '★マスター' : secretReq ? '' : rl ? `Lv${rl}/${JOB_MAX_LEVEL}` : 'まだなったことがない';
req.append(el('div', { class: rl >= JOB_MAX_LEVEL ? 'good' : 'muted', text: `　${reqName(r)}　${state}` }));
}
});

if (job.reqSuper) {
const n = superMasteredCount(c.jobs, j);
req.append(el('div', { class: n >= job.reqSuper ? 'good' : 'muted', text: `　ほかの超級職のマスター　${Math.min(n, job.reqSuper)}/${job.reqSuper}` }));
}

if (job.tier === 4 && PHANTOM_JOBS[j]) {
req.append(el('div', { class: 'muted', text: '　やりこみの条件（どの職業の時でも数える）' }));
for (const x of PHANTOM_JOBS[j].conds) {
const now = Math.min(condNow(c, x), x.goal);
req.append(el('div', { class: now >= x.goal ? 'good' : 'muted', text: `　${x.text}　${bigNum(now)}/${bigNum(x.goal)}` }));
}
}
main.append(req);
}
if (open && lv) {
const pg = jobProgress(c, j);
main.append(el('div', { class: 'small', text: pg.done ? `職業レベル ${lv}（${lv > JOB_MAX_LEVEL ? `★上限Lv${pg.cap}` : '★マスター'}）` : `職業レベル ${lv}${pg.cap > JOB_MAX_LEVEL ? `/${pg.cap}` : ''}　次まであと${pg.next}回勝つ` }));
}

if ((job.tier || 0) >= 2) main.append(el('div', { class: 'small muted', text: `職業の試練（この神殿の「試練の番人」）を越えると、上限が${TRIALS.map((T) => `Lv${T.cap}`).join('・')}に上がる。\nLv11からは技を覚えないので、レベルが上がるたびに職業レベルのボーナスが増える。` }));

if (!secretSkills) main.append(bonusBox(c, j, { name: (r) => jobLabel(r, c) }));

if (job.passive?.train > 1) main.append(el('div', { class: 'small good', text: `のびざかり：戦いに1回勝つと、${job.passive.train}回分の修行になる` }));

const learn = el('div', { class: 'small job-learn' });
learn.append(el('div', { class: 'gold', text: `覚える技（職業レベル）　全${job.learn.length}こ` }));
for (const [l, id] of job.learn) {

const a = abilityFor(id, c);
const got = lv >= l;
const row = el('div', { class: `jl-row ${got ? 'good' : 'muted'}` },
el('span', { class: 'jl-lv', text: `Lv${l}` }),
el('span', { class: 'jl-name', text: `${secretSkills ? '？？？' : a.name}${got ? '（覚えた）' : ''}` }));
if (!secretSkills && a?.desc) row.append(el('div', { class: 'jl-desc', text: a.desc }));
learn.append(row);
}
main.append(learn);
const bars = el('div', { class: 'statbars', style: { margin: '0.5em 0' } });
for (const [k, n] of [['hp', 'HP'], ['mp', 'MP'], ['str', '力'], ['def', '身の守り'], ['agi', '素早さ'], ['mag', '魔力'], ['heal', '回復']]) {
const v = job.mods[k];
bars.append(el('span', { text: n }), el('div', { class: 'b' }, el('i', { style: { width: `${Math.min(100, v / 1.5 * 100)}%` } })), el('span', { class: v > 1 ? 'up' : v < 1 ? 'down' : '', text: `${Math.round(v * 100)}%` }));
}
main.append(el('div', { class: 'small gold', text: '強さのかたむき' }), bars);
main.append(el('div', { class: 'detail', text: `職業レベルは戦いに勝つと上がる（最大${JOB_MAX_LEVEL}。超級職からは職業の試練で${JOB_TOP_LEVEL}まで）。職業ごとに別で、転職しても今の職業のレベルは残る。ただし、1回の攻撃で終わってしまう戦いでは、修行は半分しか進まない。\n基本職を2つマスターすると上級職、上級職をマスターすると超級職になれる（超級職は、上級職をマスターするとヒントが出る）。超級職を極めた先には、伝説の職業もある（ロトの勇者・ニカ・竜魔人・総理大臣・ポケモンマスターなど、${LEGEND_ORDER.length}こ。どの超級職も、伝説か幻の職業につながっている）。\nさらにその上には、幻の職業もある（2つの職業を極めて、やりこみの条件をみたすとなれる。メニューの「幻の書」で見られる）。\n呪文の掛け合わせは、元の職業を合わせ持つ上級職以上で使える。\n他の職業で覚えた技も、同じ威力・同じMPで使える。\n酒場の仲間もここで転職できる。\n${jobKeyNote(game.input)}` }));

const more = el('div', { class: 'scroll-more', text: '▼ 下に続く' });
main.append(more);
const upd = () => { more.hidden = main.scrollTop + main.clientHeight >= main.scrollHeight - 4; };
main.onscroll = upd;
requestAnimationFrame(upd);
};
menu.focus();
});
}







function tavernUI(game, data) {
return new Promise((resolve) => {
const s = shell('仲間の酒場', 'tavern-panel');
s.game = game;
const titleEl = s.head.firstChild;
const side = el('div', { class: 'win side scroll tavern-list' });
const main = el('div', { class: 'win main scroll' });
s.body.append(side, main);
let info = data;
const sfx = (x) => game.audio.sfx(x);
const face = (e) => faceURL({ look: e.look, job: e.job, eq: shownEquip(e), mon: colorMon(e.species, e.color) });
const who = (e) => (e.species ? `${MONSTERS[e.species]?.name || ''} Lv${e.level}` : `${jobLabel(e.job, e)} Lv${e.level}`);
const plusTag = (e) => (e.plus ? `<span class="plus">+${e.plus}</span>` : '');
const ARRANGE_KEY = '#arrange';
const SORT_KEY = '#sort';
const V_HUMAN = '#v-human', V_MON = '#v-monster', V_BREED = '#v-breed';

const FIND_KEY = '#find', FIND_LOW = '#find-low';
const TITLES = { top: '仲間の酒場', human: '酒場 ― 人間の仲間', monster: '酒場 ― モンスターの仲間', breed: '酒場 ― モンスターの配合', find: '酒場 ― 作れる魔物', findKid: '酒場 ― 配合の組み合わせ' };

let view = 'top';
let topIdx = -1;
let parentA = null;
let sortMode = rosterSortPref();

let room = data.makeRoom ? { name: data.makeRoom.name } : null;
let shut = false;


let finder = null, finderKid = null, findLow = false, findAt = null;
const byKey = () => {
const m = new Map();

for (const e of info.stored || []) m.set(e.key, { ...e, sec: 'stored' });
for (const e of info.roster) m.set(e.key, { ...e, sec: 'roster' });
for (const e of info.family) m.set(e.key, { ...e, sec: 'family' });
for (const e of info.recruits) m.set(e.key, { ...e, sec: 'recruit' });
return m;
};
let entries = byKey();
const partyKeys = () => [...entries.values()].filter((e) => e.inParty).map((e) => e.key);
const mons = () => info.roster.filter((e) => e.species);

const breedMons = () => [...mons(), ...(info.stored || []).map((e) => ({ ...e, sec: 'stored' }))];
const ready = () => breedMons().filter((e) => e.level >= BREED_MIN_LEVEL);

const ofKind = (monster) => new Map([...entries].filter(([, e]) => !!e.species === monster && e.sec !== 'stored'));
const rowOf = (e, tags = '') => ({ face: face(e), html: `${esc(e.name)}${plusTag(e)} <span class="muted small">${who(e)}</span>${tags}`, value: e.key });
const sortRow = (n) => (n > 1 ? [{ html: `並び：<span class="gold">${rosterSortName(sortMode)}</span> <span class="muted small">（選ぶと変わる）</span>`, value: SORT_KEY }] : []);

const wagonRows = (map, label) => {
const out = tavernWagonItems(info, map, { face, who, plusTag });
if (out[0]?.header) out[0].label = `${label}（${[...map.values()].filter((e) => e.inWagon).length}）　馬車${info.wagon.keys.length}/${info.wagon.max}`;
return out;
};
const topItems = () => {
const humans = info.roster.filter((e) => !e.species).length + info.family.length;
const out = [
{ html: '<span class="gold">人間の仲間</span>', right: `${humans}人${info.recruits.length ? '・NEW' : ''}`, value: V_HUMAN },
{ html: '<span class="gold">モンスターの仲間</span>', right: `${mons().length}ひき`, value: V_MON },
{ html: '<span class="gold">モンスターの配合</span>', right: `Lv${BREED_MIN_LEVEL}+ ${ready().length}ひき`, value: V_BREED },
];
const inParty = [...entries.values()].filter((e) => e.inParty);

if (info.wagon && info.isLeader && inParty.length + info.wagon.keys.length > 0) {
out.push({ html: '総入れ替え <span class="muted small">（まとめて決める）</span>', value: ARRANGE_KEY });
}
return out;
};
const humanItems = () => {
const map = ofKind(false);
const list = [...map.values()];
const out = [];
const inParty = list.filter((e) => e.inParty);
if (inParty.length) out.push({ header: true, label: `一緒にいる人間の仲間（${inParty.length}）` });
for (const e of inParty) out.push(rowOf(e, `${e.family ? `<span class="tag gold">${e.here ? '本人が一緒' : '家族'}</span>` : ''}${!e.active && !e.here ? '<span class="tag muted">今は待つ</span>' : ''}`));
out.push(...wagonRows(map, '馬車の人間の仲間'));
const waiting = sortRoster(info.roster.filter((e) => !e.species && !e.inParty && !e.inWagon), sortMode);
if (waiting.length) {
out.push({ header: true, label: `酒場で待っている仲間（${waiting.length}）` }, ...sortRow(waiting.length));
for (const e of waiting) out.push(rowOf(e, e.hp <= 0 ? '<span class="tag warn">休んでいる</span>' : ''));
}
if (info.recruits.length) {
out.push({ header: true, label: '新しい仲間を探す（レベル1から）' });
for (const e of info.recruits) out.push(rowOf(e, '<span class="tag good">NEW</span>'));
}
const fam = info.family.filter((e) => !e.inParty && !e.inWagon);
if (fam.length) {
out.push({ header: true, label: '家族のキャラクター（サポート）' });
for (const e of fam) out.push(rowOf(e));
}
return out;
};
const monsterItems = () => {
const map = ofKind(true);
const list = [...map.values()];
const out = [];
const inParty = list.filter((e) => e.inParty);

if (inParty.length) out.push({ header: true, label: `一緒にいるモンスター（${inParty.length}）` });
for (const e of inParty) out.push(rowOf(e, !e.active ? '<span class="tag muted">今は待つ</span>' : ''));
out.push(...wagonRows(map, '馬車のモンスター'));
const waiting = sortRoster(list.filter((e) => !e.inParty && !e.inWagon), sortMode);
if (waiting.length) out.push({ header: true, label: `酒場で待っているモンスター（${waiting.length}）　仲間${info.roster.length}/${info.rosterMax || info.roster.length}` });
if (!list.length) out.push({ label: '（まだモンスターの仲間はいない）', value: null, disabled: true });
out.push(...sortRow(waiting.length));
for (const e of waiting) out.push(rowOf(e, e.hp <= 0 ? '<span class="tag warn">休んでいる</span>' : ''));
return out;
};


const pairInfo = (A, X, pick = null) => {
const o = breedOutcome(A, X, MONSTERS, game.me, pick);
return { o, f: breedForecast(A, X, o.child, o.plus), can: o.items.some((it) => SPECIAL_KINDS.slice(0, 2).includes(it.kind)) };
};
const TREND_CLS = { up: 'good', same: '', down: 'danger' };
const breedItems = () => {
const A = parentA && entries.get(parentA);
if (parentA && !A) parentA = null;
const all = sortRoster(breedMons(), sortMode);
const out = [{ header: true, label: A ? `2ひきめ：${A.name}の相手を選んでね` : '1ぴきめの親を選んでね' }];

if (!A && ready().length >= 2) out.unshift({ html: '<span class="gold">★ 作れる魔物から選ぶ</span>', right: '一覧', rightCls: 'good', value: FIND_KEY });

if (room) out.unshift({ header: true, label: `${room.name}がまっている（配合すると1ぴきあく）` });
if (ready().length < 2) out.push({ label: `レベル${BREED_MIN_LEVEL}以上のモンスターが2ひき必要だよ`, value: null, disabled: true });
const rows = [], can = [];
for (const e of all) {
const low = e.level < BREED_MIN_LEVEL;
const isA = e.key === parentA;
const row = {
face: face(e), html: `${isA ? '<span class="good">●</span> ' : ''}${esc(e.name)}${plusTag(e)} <span class="muted small">${who(e)}</span>`, value: e.key,
disabled: low, right: isA ? '1ぴきめ' : low ? `Lv${BREED_MIN_LEVEL}から` : '', rightCls: isA ? 'good' : '', cls: isA ? 'breed-a' : '',
};

if (e.sec === 'stored') row.html += '<span class="tag muted">預かり中</span>';
if (room && A?.sec === 'stored' && e.sec === 'stored' && !isA) {
row.disabled = true;
row.right = '仲間はあかない';
rows.push(row);
continue;
}
if (A && !isA && !low) {
const { o, f, can: sp } = pairInfo(A, e);
row.html += ` <span class="small ${f.trend === 'down' ? 'danger' : 'muted'}">→${o.unseen ? '？？？' : esc(MONSTERS[o.child]?.name || '')}</span>`;
row.right = `${o.rank}${TREND_MARK[f.trend]}`;
row.rightCls = TREND_CLS[f.trend];
if (sp) { can.push(row); continue; }
} else if (!A) row.right = row.right || rankOf(e.species, MONSTERS);
rows.push(row);
}

if (can.length) out.push({ header: true, label: '★ 特別な配合ができる！' }, ...can, { header: true, label: 'そのほかの相手' });
out.push(...rows);

out.push(...sortRow(all.length));
return out;
};

const KIND_TAG = { four: '4体配合', material: '素材配合', special: '特別', recipe: '特別', same: '新生配合', mix: 'まぜ配合' };
const kidName = (k) => (k.unseen ? '？？？' : MONSTERS[k.sp]?.name || k.sp);
const kindTag = (kind) => (KIND_TAG[kind] ? `<span class="tag ${SPECIAL_KINDS.includes(kind) ? 'gold' : 'muted'}">${KIND_TAG[kind]}</span>` : '');
const itemTag = (id) => (id ? `<span class="tag warn">${esc(ITEMS[id]?.name || '')}を使う</span>` : '');
const findItems = () => {
const f = finder;
if (!f) return [{ label: '調べています…', value: null, disabled: true }];
const out = [{ header: true, label: `作れる魔物 ${f.kids.length}種（${f.count}ひきの親から）` }];
if (room) out.unshift({ header: true, label: `${room.name}がまっている（配合すると1ぴきあく）` });
out.push({ html: `ランクが下がる子も見る：<span class="gold">${findLow ? '見る' : '見ない'}</span>`, right: !findLow && f.hidden ? `ほかに${f.hidden}種` : '', value: FIND_LOW });
if (!f.kids.length) out.push({ label: f.count < 2 ? `レベル${BREED_MIN_LEVEL}以上のモンスターが2ひき必要だよ` : '今の仲間で作れる魔物はいない', value: null, disabled: true });
for (const k of f.kids) {
out.push({

face: artFace(kidArt(k)), value: `kid:${k.sp}`, cls: 'find-kid',
html: `${esc(kidName(k))} <span class="muted small">ランク${k.rank}</span>${k.unseen ? '<span class="tag good">NEW</span>' : ''}${kindTag(k.kind)}${itemTag(k.item)}${k.lowOnly ? '<span class="tag warn">ランク↓</span>' : ''}`,
right: `${k.count}組`, rightCls: k.special ? 'good' : '',
});
}
return out;
};

const parOf = (key) => finderKid?.parents?.[key] || finder?.parents?.[key] || entries.get(key) || { name: '？', level: 0 };

const parFace = (key) => {
const u = artFace(parentArt(parOf(key)));
return u ? `<img class="pface" src="${u}" alt="">` : '';
};
const parHtml = (key) => {
const p = parOf(key);
const where = WHERE_LABEL[p.where] || '';
return `${parFace(key)}${esc(p.name)}${p.plus ? `<span class="plus">+${p.plus}</span>` : ''} <span class="muted small">Lv${p.level}${where ? `・${where}` : ''}</span>`;
};
const findKidItems = () => {
const f = finderKid;
if (!f?.child) return [{ label: '調べています…', value: null, disabled: true }];
const k = f.child;
const out = [{ header: true, label: `${kidName(k)}が生まれる組み合わせ（${f.pairs.length + (f.more || 0)}組）` }];
if (room) out.unshift({ header: true, label: `${room.name}がまっている（配合すると1ぴきあく）` });
f.pairs.forEach((p, i) => {
out.push({
value: `pair:${i}`, cls: 'find-pair',
html: `${parHtml(p.a)}<br>＋${parHtml(p.b)}${kindTag(p.kind)}${itemTag(p.item)}${p.low ? '<span class="tag warn">ランク↓</span>' : ''}`,
right: `＋${p.plus}${TREND_MARK[p.trend]}`, rightCls: TREND_CLS[p.trend],
});
});
if (f.more) out.push({ label: `ほかに${f.more}組（よい組が先）`, value: null, disabled: true });
return out;
};
const items = () => (view === 'human' ? humanItems() : view === 'monster' ? monsterItems() : view === 'breed' ? breedItems()
: view === 'find' ? findItems() : view === 'findKid' ? findKidItems() : topItems());
const partyText = () => {
const n = Math.min(4, (info.humans || 1) + info.used);
const wg = info.wagon ? `　馬車 ${info.wagon.keys.length}/${info.wagon.max}人` : '';
return `パーティー ${n}/4人${wg}${info.isLeader ? '' : '（リーダーの仲間がついてくる）'}`;
};
const spName = (sp) => MONSTERS[sp]?.name || '？';

const monLines = (e) => {
const out = [`ランク${rankOf(e.species, MONSTERS)}${e.plus ? `　＋${e.plus}` : ''}${e.ranked ? `　レベルの上限 ${monsterLevelCap(e, MONSTERS)}` : ''}`];

if (e.catchUp > e.level) out.push(`追いつき中：Lv${e.catchUp}まで経験値3倍`);
const p = e.lineage?.p;
if (e.parents || p) out.push(`両親: ${[0, 1].map((i) => `${e.parents?.[i] || ''}${p?.[i] ? `（${spName(p[i])}）` : ''}`).join(' ＋ ')}`);
const g = e.lineage?.g;
if (g && (g[0] || g[1])) out.push(`祖父母: ${g.map((x) => (x ? x.map(spName).join('・') : '野生')).join(' ／ ')}`);
return out;
};



const shortStats = (e) => (e.st ? `HP${e.maxHp} 攻${e.st.atk} 守${e.st.dfn} 速${e.st.agi} 魔${e.st.mag} 回${e.st.heal}` : '');
const parentsBox = (A, X) => {
const line = (e, label) => el('div', { class: 'tv-par' },
el('div', { class: 'small' }, el('span', { class: 'gold', text: `${label} ${e.name}${e.plus ? `＋${e.plus}` : ''} Lv${e.level}　` }), el('span', { text: shortStats(e) })),
el('div', { class: 'small muted', text: `技: ${(e.abilities || learnedAbilities({ species: e.species, level: e.level })).map((id) => ABILITIES[id]?.name).filter(Boolean).join('・') || 'なし'}` }));
return el('div', { class: 'tv-pars' }, line(A, '1ぴきめ'), line(X, '2ひきめ'));
};
const KIND_TEXT = {
four: '★ 4体配合！', material: '★ 素材配合！', rank: '★ ランク配合！', special: '★ めずらしい組み合わせ！', recipe: '★ めずらしい組み合わせ！',
same: '★ 新生配合（「+」が大きく上がる）',

mix: '★ まぜ配合（ちがう系統の子）',
};
const trendText = (f) => `${TREND_MARK[f.trend]} ${f.lowRank ? 'ランクが下がる' : f.trend === 'down' ? '親より弱くなるかも' : f.trend === 'up' ? '育てると親より強くなる' : '育てると親と同じくらい'}`;
const breedRules = () => el('div', { class: 'detail', text: [
`レベル${BREED_MIN_LEVEL}以上のモンスター2ひきを掛け合わせて、新しいモンスターを生み出す。`,
'・子のランクは、高いほうの親と同じか1つ上（親を育てると1つ上も）',
'・子はレベル1から。親の強さの1/4ずつと、技を4つまで受け継ぐ',
'・「+」が多いほどよく育ち、レベルの上限も上がる',
'・同じ種類の2ひきだと、同じ魔物のまま「+」が大きく上がる',
'・生まれる子が何種類かある時は、自分で選べる。どちらを1ぴきめにしても同じ',
`・${MIX_RUMOR}`,
'・色の石を持っていると、色違いの子が生まれることがある',
'・親の2ひきは旅立っていく（装備は袋にもどる）',
].join('\n') });

const showBreed = (key) => {
const A = parentA && entries.get(parentA);
const X = key && key !== parentA ? entries.get(key) : null;
main.append(el('div', { class: 'breed-slots' },
el('span', { class: A ? 'gold' : 'muted', text: `1ぴきめ：${A ? A.name : '？'}` }),
el('span', { class: A && X ? 'gold' : 'muted', text: `2ひきめ：${A && X ? X.name : '？'}` })));
if (A && X) {

main.append(parentsBox(A, X));
const top = el('div', { class: 'breed-pv' });
main.append(top);
if (X.level < BREED_MIN_LEVEL) top.append(el('div', { class: 'small muted', text: `${X.name}はレベル${BREED_MIN_LEVEL}になると配合できる` }));
else breedPreviewBox(top, A, X);
main.append(el('div', { class: 'small muted', text: '選ぶと配合する（受け継ぐ技と名前を決める）。\n「もどる」で1ぴきめを選びなおせる。' }));
if (A.sec === 'stored' || X.sec === 'stored') main.append(el('div', { class: 'small muted', text: '預かり中の親から生まれた子は、預かり所に入る。' }));
return;
}
const e = (key && entries.get(key)) || A;
if (e && e.species) {
main.append(el('div', { class: 'small gold', text: `${e.name}${e.plus ? ` ＋${e.plus}` : ''}（${who(e)}）` }));
main.append(statBox(e), skillLine(e));
main.append(...monLines(e).map((t) => el('div', { class: 'small muted', text: t })));
main.append(el('div', { class: 'small muted', text: A ? '2ひきめにカーソルを合わせると、生まれる子がここに出る' : '選ぶと1ぴきめになる' }));
}
if (!A) {
main.append(breedRules());

const rumors = breedRumors(game.me, MONSTERS, 3);
main.append(el('div', { class: 'small gold', text: '酒場のうわさ' }), el('div', { class: 'small detail', text: [`・${MIX_RUMOR}`, ...rumors.map((h) => `・？？？ … ${h}`)].join('\n') }));
}
};
const TOP_TEXT = {
[V_HUMAN]: '人間の仲間と家族のキャラクター。連れていく・待ってもらう・新しい仲間を探す（レベル1から）。',
[V_MON]: '魔物の仲間。連れていく・待ってもらう・名前を変える・別れる。',
[V_BREED]: `レベル${BREED_MIN_LEVEL}以上のモンスター2ひきを掛け合わせて、新しいモンスターを生み出す。\n子のランクは親より下がらない。生まれる子は選べる。`,
};

const showFind = (key) => {
if (key === FIND_KEY) {
main.append(el('h3', { text: '作れる魔物から選ぶ' }), el('div', { class: 'detail', text: [
'今の仲間で生まれる魔物を、まとめて見られる。',
'・生まれる子を選ぶと、どの2ひきを配合すればいいかが分かる',
'・組み合わせを選ぶと、いつもの配合に進む（技・色の石・確かめ）',
'・預かり所の魔物も親になれる',
].join('\n') }));
return;
}
if (key === FIND_LOW) {
main.append(el('h3', { text: 'ランクが下がる子' }), el('div', { class: 'detail', text: `親より1つ下のランクの子も、配合で生まれることがある。\nふだんは隠している。${findLow ? '今は見せている。' : '今は隠している。'}\n選ぶと「見る・見ない」が変わる。` }));
return;
}
if (typeof key === 'string' && key.startsWith('kid:')) {
const k = finder?.kids.find((x) => x.sp === key.slice(4));
if (!k) return;
const top = el('div', { class: 'breed-pv find-pv' });
top.append(childImg(k.sp, k.unseen, { class: 'breed-pv-img' }), el('div', { class: 'breed-pv-txt' },
el('div', { class: 'small gold', text: `${kidName(k)}（ランク${k.rank}・${RACE_NAMES[MONSTERS[k.sp]?.race] || ''}）` }),
k.unseen ? el('div', { class: 'small good', text: '★ まだ見たことがない魔物！' }) : k.know < 2 ? el('div', { class: 'small good', text: '★ 初めて仲間になる！' }) : null,
KIND_TEXT[k.kind] ? el('div', { class: 'small good', text: `${KIND_TEXT[k.kind]}${k.item ? `（${ITEMS[k.item]?.name || ''}を使う）` : ''}` }) : null));
main.append(...[top,
el('div', { class: 'small', text: `${k.count}組の組み合わせで生まれる` }),
el('div', { class: `small ${TREND_CLS[k.best.trend]}`, text: `一番よい組：＋${k.best.plus} ${TREND_MARK[k.best.trend]}` }),
k.lowOnly ? el('div', { class: 'small warn', text: 'どの組でもランクが下がる' }) : k.lowCount && !findLow ? el('div', { class: 'small muted', text: `ランクが下がる組は${k.lowCount}組（隠している）` }) : null,
el('div', { class: 'small muted', text: '選ぶと、親の組み合わせが出る' })].filter(Boolean));
return;
}
if (typeof key === 'string' && key.startsWith('pair:')) {
const p = finderKid?.pairs?.[Number(key.slice(5))];
const A = p && entries.get(p.a), B = p && entries.get(p.b);
if (!A || !B) return;

const top = el('div', { class: 'breed-pv find-pv' });
main.append(top);
breedPreviewBox(top, A, B, finderKid.child.sp);
main.append(parentsBox(A, B));
const gone = [A, B].filter((e) => e.inParty || e.inWagon).map((e) => e.name);
if (gone.length) main.append(el('div', { class: 'small warn', text: `${gone.join('と')}は一緒に旅をしている（配合すると旅立っていく）` }));
if (A.sec === 'stored' || B.sec === 'stored') main.append(el('div', { class: 'small muted', text: '預かり中の親から生まれた子は、預かり所に入る。' }));
main.append(el('div', { class: 'small muted', text: '選ぶと配合する（受け継ぐ技を決める）。' }));
}
};
const show = (key) => {
main.innerHTML = '';
if (view === 'find' || view === 'findKid') return showFind(key);
if (view === 'breed' && key !== SORT_KEY && key !== FIND_KEY) return showBreed(key);
if (key === FIND_KEY) return showFind(key);
if (TOP_TEXT[key]) {
main.append(el('h3', { text: { [V_HUMAN]: '人間の仲間', [V_MON]: 'モンスターの仲間', [V_BREED]: 'モンスターの配合' }[key] }), el('div', { class: 'detail', text: TOP_TEXT[key] }));

const pr = key === V_HUMAN ? phantomRumors(game.me).slice(0, 2) : [];
if (pr.length) main.append(el('div', { class: 'small gold', text: '酒場のうわさ' }), el('div', { class: 'small detail', text: pr.map((h) => `・${h}`).join('\n') }));
if (key === V_BREED) {
const rumors = breedRumors(game.me, MONSTERS, 3);
main.append(el('div', { class: 'small gold', text: '酒場のうわさ' }), el('div', { class: 'small detail', text: [`・${MIX_RUMOR}`, ...rumors.map((h) => `・？？？ … ${h}`)].join('\n') }));
}
return;
}
if (key === ARRANGE_KEY) {
main.append(el('h3', { text: '総入れ替え' }), el('div', { class: 'detail', text: [
'パーティーと馬車にいるみんなを、1番目から順番に選びなおす。',
'・1〜4番目が戦う仲間（自分は必ずここに入る）',
'・5〜8番目は馬車で待つ仲間（戦わなくても経験値をもらえる。洞窟や塔の中では半分）',
'・酒場で待っている仲間とは、一人ずつ入れ替えよう',
].join('\n') }));
return;
}
if (key === SORT_KEY) {
main.append(el('h3', { text: '待っている仲間の並び' }), el('div', { class: 'detail', text: `今は「${rosterSortName(sortMode)}」。\n選ぶたびに、仲間になった順→種類順→レベル順と変わる。\n・種類順は、魔物は図鑑の順で、同じ種類はレベルの高い順\n・仲間は${info.rosterMax || 40}人（ひき）まで。いっぱいの時は、酒場でだれかと別れると、また仲間になる` }));
return;
}
const e = entries.get(key);
if (!e) {
main.append(el('div', { class: 'detail', text: view === 'monster'
? `モンスターの仲間も、連れていくと一緒に戦ってくれる。\n待っている間の装備は袋にもどる。${info.wagon ? `\n馬車には${info.wagon.max}人（ひき）まで乗れる。` : ''}`
: `仲間を連れていくと一緒に戦ってくれる。\n連れていけるのは3人まで。待っている仲間とはいつでも入れ替えられる（待っている間の装備は袋にもどる）。\n別れた人間の仲間は、後でまたさそえる（レベル1から）。${info.wagon ? `\n馬車には${info.wagon.max}人まで乗れる（装備はそのまま。戦わなくても経験値をもらえる。洞窟や塔の中では半分）。家族のキャラも乗れる。\nパーティーがいっぱいの時は、連れていく仲間は馬車に乗る。` : ''}` }));
return;
}
const pv = e.species ? followerSprite({ mon: colorMon(e.species, e.color) }, 'down', 0) : playerSprite(e.look, e.job, 'down', 0, shownEquip(e));
const img = el('canvas', { width: pv.width, height: pv.height, class: e.species ? 'tv-face' : 'tv-face hero' });
img.getContext('2d').drawImage(pv, 0, 0);
main.append(img, el('h3', { text: `${e.name}${e.plus ? ` ＋${e.plus}` : ''}` }), el('div', { class: 'small gold', text: e.sec === 'recruit' ? `${who(e)}（仲間になるとこのレベル）` : who(e) }));

if (e.maxHp) main.append(statBox(e));
if (e.tactics) main.append(el('div', { class: 'small', text: `作戦: ${TACTICS[e.tactics]?.name || ''}` }));
if (e.sec === 'roster' && e.species) {
main.append(skillLine(e));
main.append(el('div', { class: 'small', text: `装備できる物: ${gearText(e.species)}` }));
main.append(...monLines(e).map((t) => el('div', { class: 'small muted', text: t })));
if (e.level < BREED_MIN_LEVEL) main.append(el('div', { class: 'small muted', text: `レベル${BREED_MIN_LEVEL}になると配合できる` }));
}
main.append(el('div', { class: 'detail', text: e.desc || '' }));
if (e.sec === 'roster' && e.inParty && !e.active) main.append(el('div', { class: 'detail', text: '今はパーティーの人数がいっぱいなので待っている。' }));
if (e.inWagon) main.append(el('div', { class: 'detail', text: e.family ? '馬車に乗っている。本人にも経験値のおすそわけが少し届く。' : '馬車に乗っている。戦いに出なくても、戦った仲間と同じ経験値をもらえる（洞窟や塔の中では半分）。' }));
if (e.here) main.append(el('div', { class: 'detail', text: '今は本人が一緒に遊んでいるので、うつしは待っている。' }));
};
const menu = new ListMenu(game.input, {
items: items(),
list: true, // 第96回: 一覧の まど（タップ 1回め … カーソル・同じ 行を もう1回 … 決定。dom.js）
sound: sfx,
onMove: (it) => show(it?.value),
onSelect: (it) => act(it.value),
back: null,
onCancel: () => back(),
});
const refresh = (r) => {
if (r?.tavern) {
info = r.tavern;
entries = byKey();
}
menu.setItems(items());
s.right.textContent = partyText();
show(menu.current?.value);
};

const setView = (v) => {
if (view === 'top') topIdx = menu.idx;
view = v;
if (v !== 'breed') parentA = null;
titleEl.textContent = TITLES[v];
menu.back = v === 'top' ? null : 'もどる';
menu.setItems(items(), false);
if (v === 'top' && topIdx >= 0 && topIdx < menu.items.length) {
menu.idx = topIdx;
menu.render();
}
side.scrollTop = 0;
show(menu.current?.value);
};

const putCursor = (pred) => {
const i = menu.items.findIndex((it) => !it.header && !it.disabled && pred(it));
if (i >= 0) {
menu.idx = i;
menu.render();
}
show(menu.current?.value);
};

const askFinder = (child = null) => request(game, { kind: 'tavern', action: 'breedFinder', child, low: findLow, room: !!room }, 60000);

const showWait = (text) => {
menu.setItems([{ header: true, label: text }], false);
main.innerHTML = '';
main.append(el('div', { class: 'detail', text: `預けている魔物もふくめて、組み合わせを全部調べているよ。\n少し待ってね。` }));
};
const openFinder = async (at = null, row = null) => {
menu.blur();

const wait = setTimeout(() => { if (!shut) showWait('調べています…'); }, 150);
const r = await askFinder();
clearTimeout(wait);
if (shut) return;
menu.focus();
if (!r.ok || !r.finder) {
refresh();
toast(r.text || '調べられなかった');
return;
}
finder = r.finder;
finderKid = null;
setView('find');

if (row) putCursor((it) => it.value === row);
else if (at && finder.kids.some((k) => k.sp === at)) putCursor((it) => it.value === `kid:${at}`);
else putCursor((it) => String(it.value).startsWith('kid:'));
};
const openKid = async (sp) => {
menu.blur();
const wait = setTimeout(() => { if (!shut) showWait('調べています…'); }, 150);
const r = await askFinder(sp);
clearTimeout(wait);
if (shut) return;
menu.focus();
if (!r.ok || !r.finder?.child) {
refresh();
toast(r.text || '調べられなかった');
return;
}
findAt = sp;
finderKid = r.finder;
setView('findKid');
};

const pickPair = async (i) => {
const p = finderKid?.pairs?.[i];
if (!p) return;
menu.blur();
const r = await breedWith(p.a, p.b, finderKid.child.sp);
if (shut) return;
refresh();
menu.focus();
if (!r?.ok) return;

if (room) return endRoom(true);

await openFinder(findAt);
};

const back = () => {

if (view === 'findKid') {
finderKid = null;
setView('find');
putCursor((it) => it.value === `kid:${findAt}`);
return;
}
if (view === 'find') {
finder = null;
findAt = null;
setView('breed');
putCursor((it) => it.value === FIND_KEY);
return;
}
if (view === 'breed' && parentA) {

const was = parentA;
parentA = null;
refresh();
const i = menu.items.findIndex((it) => it.value === was);
if (i >= 0) {
menu.idx = i;
menu.render();
show(menu.current?.value);
}
return;
}

if (room) return endRoom(false);
if (view !== 'top') return setView('top');
close();
};
const ask = (title, opts) => choose(game, title, opts);
const doReq = async (msg) => {
const r = await request(game, { kind: 'tavern', ...msg });
toast(r.text || '');
if (r.ok) sfx(msg.action === 'wait' || msg.action === 'release' ? 'leave' : msg.action === 'breed' ? 'bond' : 'join');
refresh(r);
return r;
};

const pickSwap = async (name) => {
const cur = partyKeys().map((k) => entries.get(k)).filter(Boolean);
const wg = (info.wagon?.keys || []).map((k) => entries.get(k)).filter(Boolean);
const where = (w) => (info.wagon ? `・${w}` : '');
return ask(`${info.wagon ? 'パーティーも馬車もいっぱい！' : 'パーティーがいっぱい！'}\n${name}と入れ替わりにだれが酒場で待つ？`, [
...cur.map((e) => ({ face: face(e), label: `${e.name}（${who(e)}${where('パーティー')}）`, value: e.key })),
...wg.map((e) => ({ face: face(e), label: `${e.name}（${who(e)}${where('馬車')}）`, value: e.key })),
{ label: 'やめる', value: null },
]);
};

const byeText = (x) => (x.species
? `本当に${x.name}と別れますか？\n（もう会えなくなるよ。装備は袋にもどる）`
: `本当に${x.name}と別れますか？\n（後で酒場でまたさそえる。レベル1から。装備は袋にもどる）`);

const pickFarewell = async (name) => {
const busy = (x) => (x.inParty || x.inWagon ? 1 : 0);
const list = info.roster.map((x, i) => ({ x, i })).sort((p, q) => busy(p.x) - busy(q.x) || p.x.level - q.x.level || p.i - q.i).map(({ x }) => x);
const key = await ask(`仲間がいっぱい！（${info.roster.length}/${info.rosterMax}）\nだれかとさよならして、${name}を仲間にする？`, [
...list.map((x) => ({ face: face(x), label: `${x.name}（${who(x)}${busy(x) ? '・いっしょ' : ''}）`, value: x.key })),
{ label: 'やめる', value: null },
]);
const x = key && entries.get(key);
if (!x) return null;
return (await confirmBox(game.input, byeText(x).replace('別れますか', 'さよならしますか'), 'さよならする', 'やめる', sfx)) ? x : null;
};

const arrange = async () => {
const r = await arrangeUI(game, { send: (party, wagon) => request(game, { kind: 'tavern', action: 'arrange', party, wagon }) });
if (r) refresh(r);
};



const pickSkills = (pv) => new Promise((resolve) => {
const SIDES = ['a', 'b'];
const sel = { a: new Set(pv.auto.a), b: new Set(pv.auto.b) };
const back = el('div', { class: 'modal-back', style: { zIndex: 6 } });
const box = el('div', { class: 'win panel center-panel choose-pop breed-pick', style: { width: 'min(94vw, 480px)', zIndex: 7 } });
const img = childImg(pv.child, pv.unseen, { style: { height: '3.6em', width: 'auto', imageRendering: 'pixelated', flex: 'none' } });

const own = pv.unseen ? '？？？' : (MONSTER_FRIENDS[pv.child]?.learn || []).map(([lv, id]) => `Lv${lv} ${ABILITIES[id]?.name || id}`).join('・');
const ougi = pv.unseen ? '？？？' : ougiLearn(MONSTERS[pv.child]?.race).map(([lv, id]) => `Lv${lv} ${ABILITIES[id]?.name || id}`).join('・');
box.append(
el('div', { style: { display: 'flex', gap: '0.6em', alignItems: 'flex-start' } },
el('div', { style: { flex: '1', minWidth: '0' } },
el('div', { class: 'small gold', style: { whiteSpace: 'pre-line' }, text: `生まれる子: ${childLabel(pv)}（ランク${pv.rank}・${RACE_NAMES[MONSTERS[pv.child]?.race] || ''}）＋${pv.plus}${pv.unseen ? '\n★ まだ見たことがない魔物！' : ''}${KIND_TEXT[pv.kind] ? `\n${KIND_TEXT[pv.kind]}` : ''}` }),
el('div', { class: 'small muted', text: `自分で覚える技: ${own || 'なし'}` }),
ougi ? el('div', { class: 'small muted', text: `系統のおうぎ: ${ougi}` }) : null,
el('div', { class: 'small muted', text: `装備できる物: ${pv.unseen ? '？？？' : gearText(pv.child)}` })),
img),
el('div', { class: 'small', text: `親から受け継ぐ技を、それぞれ${pv.max}つまで選んでね（あわせて${pv.total || pv.max * 2}つまで）` }));
const desc = el('div', { class: 'small detail', style: { minHeight: '2.4em' } });
const gap = (label = '') => ({ header: true, label, cls: 'pk-gap' });
const cell = (side, id) => (id
? { html: `${sel[side].has(id) ? '●' : '○'} ${esc(ABILITIES[id]?.name || id)}`, right: ABILITIES[id]?.mp ? `MP${ABILITIES[id].mp}` : '', value: `${side}:${id}`, cls: sel[side].has(id) ? 'good' : '' }
: gap());

const rows = () => {
const out = [{ html: `これで決定 <span class="muted small">（${sel.a.size + sel.b.size}/${pv.total || pv.max * 2}）</span>`, value: '#ok' }, { label: 'やめる', value: null }];
for (const k of SIDES) out.push({ header: true, label: `${pv.names?.[k] || ''}から（${sel[k].size}/${pv.max}）`, cls: 'pk-hdr' });
for (const k of SIDES) out.push(pv.skills[k].length ? { label: 'おまかせ', value: `#auto:${k}` } : gap('受け継げる技はない'));
const n = Math.max(pv.skills.a.length, pv.skills.b.length);
for (let i = 0; i < n; i++) for (const k of SIDES) out.push(cell(k, pv.skills[k][i]));
return out;
};
const done = (v) => {
m.blur();
back.remove();
box.remove();
resolve(v);
};
const m = new ListMenu(game.input, {
items: rows(),
list: true, // 第96回: 一覧の まど（タップ 1回め … カーソル・同じ 行を もう1回 … 決定。dom.js）
cols: 2,

sideKeys: true,
fit: true,
sound: sfx,
back: null,
onMove: (it) => {
const id = typeof it?.value === 'string' && /^[ab]:/.test(it.value) ? it.value.slice(2) : null;
desc.textContent = id ? ABILITIES[id]?.desc || '' : it?.value?.startsWith?.('#auto:') ? `${pv.names?.[it.value.slice(6)] || ''}の強い技から${pv.max}つ選ぶ` : '';
},
onSelect: (it) => {
if (it.value === '#ok') return done({ a: [...sel.a], b: [...sel.b] });
if (it.value === null) return done(null);
if (it.value.startsWith('#auto:')) {
const k = it.value.slice(6);
sel[k] = new Set(pv.auto[k]);
m.setItems(rows());
return;
}
const k = it.value[0], id = it.value.slice(2);
if (sel[k].has(id)) sel[k].delete(id);
else if (sel[k].size < pv.max) sel[k].add(id);
else { toast(`${pv.names?.[k] || ''}から受け継げる技は${pv.max}つまで`); return; }
m.setItems(rows());
},
onCancel: () => done(null),
});
back.onclick = () => { sfx('cancel'); done(null); };
box.append(m.root, desc);
document.getElementById('ui').append(back, box);
m.focus();
});

const childImg = (sp, hidden, attrs) => {
const cv = followerSprite({ mon: sp }, 'down', 0);
const img = el('canvas', { width: cv.width, height: cv.height, ...attrs });
const x = img.getContext('2d');
x.drawImage(cv, 0, 0);
if (hidden) {
x.globalCompositeOperation = 'source-in';
x.fillStyle = '#2a2440';
x.fillRect(0, 0, img.width, img.height);
}
return img;
};
const childLabel = (pv) => (pv.unseen ? '？？？' : MONSTERS[pv.child]?.name || '');

const breedPreviewBox = (top, A0, B0, pick = null) => {
const { o, f } = pairInfo(A0, B0, pick);
const img = childImg(o.child, o.unseen, { class: 'breed-pv-img' });
top.append(img, el('div', { class: 'breed-pv-txt' },

el('div', { class: 'small gold' }, `生まれる子: ${childLabel(o)}`,
el('span', { style: { whiteSpace: 'nowrap' }, text: `（ランク${o.rank}）＋${o.plus}` })),
el('div', { class: `small ${TREND_CLS[f.trend]}`, text: `${trendText(f)}（生まれた時 HP${f.born.maxHp} 力${f.born.str}）` }),
o.unseen ? el('div', { class: 'small good', text: '★ まだ見たことがない魔物！' })
: o.firstFriend ? el('div', { class: 'small good', text: '★ 初めて仲間になる！' }) : null,
KIND_TEXT[o.kind] ? el('div', { class: 'small good', text: `${KIND_TEXT[o.kind]}${o.item ? `（${ITEMS[o.item]?.name || ''}を使う）` : ''}` }) : null,
o.count > 1 && !pick ? el('div', { class: 'small muted', text: `生まれる子は${o.count}種から選べる` }) : null));
};

const faceCache = new Map();
const childFace = (sp, hidden) => {
if (!hidden) return faceURL({ mon: sp });
if (!faceCache.has(sp)) {
let u = '';
try { u = childImg(sp, true, {}).toDataURL(); } catch { u = ''; }
faceCache.set(sp, u);
}
return faceCache.get(sp);
};

const artFace = (a) => (a ? childFace(a.mon, a.hidden) : '');
const pickChild = (pv) => {
const note = el('div', { class: 'small good', style: { minHeight: '1.3em' } });
const say = (ch) => { note.textContent = ch ? `${KIND_TEXT[ch.kind] || ''}${ch.item ? `（${ITEMS[ch.item]?.name || ''}がなくなる）` : ''}` : ''; };
say(pv.choices[0]);
return choose(game, `生まれる子を選んでね（${pv.choices.length}種）\n↓…親より弱くなるかも　ランク↓…ランクが1つ下`, [
...pv.choices.map((ch) => ({
face: childFace(ch.sp, ch.unseen), value: ch.sp,
html: `${ch.unseen ? '？？？' : esc(MONSTERS[ch.sp]?.name || '')} <span class="muted small">ランク${ch.rank} ＋${ch.plus}</span>${ch.unseen ? '<span class="tag good">NEW</span>' : ''}${ch.low ? '<span class="tag warn">ランク↓</span>' : ''}`,
right: TREND_MARK[ch.trend], rightCls: TREND_CLS[ch.trend],
})),
{ label: 'やめる', value: null },
], { top: note, onMove: (it) => say(pv.choices.find((x) => x.sp === it?.value)) });
};


const breedWith = async (a, b, want = null) => {
const ask = (child) => request(game, { kind: 'tavern', action: 'breedPreview', a, b, child });
let r = await ask(want);
if (!r.ok || !r.preview) {
toast(r.text || '配合できない');
return null;
}
let pv = r.preview;

if (!want && pv.choices?.length >= 2) {
const sp = await pickChild(pv);
if (!sp) return null;
if (sp !== pv.child) {
r = await ask(sp);
if (!r.ok || !r.preview) {
toast(r.text || '配合できない');
return null;
}
pv = r.preview;
}
}

let color = null;
if (pv.stone > 0 && pv.colors?.length) {
const v = await choose(game, `色の石を使う？（残り${pv.stone}こ）\n色違いの子は、属性の強さ・弱さが変わる`, [
{ label: '使わない', value: '#none' },
...pv.colors.map((x) => ({ label: pv.unseen ? `${VARIANT_KINDS[x.kind]?.prefix || ''}？？？` : x.name, value: x.kind, right: '色の石' })),
{ label: 'やめる', value: null },
]);
if (!v) return null;
if (v !== '#none') color = pv.colors.find((x) => x.kind === v) || null;
}
const inherit = pv.skills.a.length || pv.skills.b.length ? await pickSkills(pv) : { a: [], b: [] };
if (!inherit) return null;

const label = childLabel(pv);
const A = entries.get(a), B = entries.get(b);
const ok = await confirmBox(game.input, `${A.name}と${B.name}を配合しますか？\n→ ${color && !pv.unseen ? color.name : label}（ランク${pv.rank} ＋${pv.plus}）が生まれる\n※ ${A.name}と${B.name}は旅立っていく（装備は袋にもどる）${pv.itemName ? `\n※ ${pv.itemName}を使う（なくなる）` : ''}${color ? '\n※ 色の石を使う（なくなる）' : ''}`, '配合する', 'やめる', sfx);
if (!ok) return null;

const res = await request(game, { kind: 'tavern', action: 'breed', a, b, child: pv.child, inherit, name: '', color: color?.kind || null });
if (!res.ok) {
toast(res.text || '配合できない');
refresh(res);
return res;
}
sfx('bond');
refresh(res);
if (res.born) await bornName(res);
return res;
};

const bornName = async (r) => {
const b = r.born;
const img = childImg(colorMon(b.species, b.color), false, { style: { height: '5em', width: 'auto', imageRendering: 'pixelated' } });
const yes = await new Promise((resolve) => {
const back = el('div', { class: 'modal-back', style: { zIndex: 20 } });
const menu = new ListMenu(game.input, {
items: [{ label: '名前をつける', value: true }, { label: `${b.name}のままでいい`, value: false }],
sound: sfx,
back: null,
onSelect: (it) => finish(it.value),
onCancel: () => finish(false),
});
const box = el('div', { class: 'win panel center-panel born-pop', style: { width: 'min(90vw, 520px)', zIndex: 21, background: 'var(--win-solid)' } },
el('div', { style: { display: 'flex', justifyContent: 'center', margin: '0.2em 0 0.4em' } }, img),
el('div', { style: { whiteSpace: 'pre-line', marginBottom: '0.3em' }, text: r.text || `${b.name}が生まれた！` }),
el('div', { class: 'gold', style: { marginBottom: '0.3em' }, text: '名前をつける？' }),
menu.root);
const finish = (v) => {
menu.blur();
back.remove();
box.remove();
resolve(v);
};
document.getElementById('ui').append(back, box);
menu.focus();
});
if (!yes) return;
const nm = await askText(game.input, { title: `${b.name}の名前`, max: 8, initial: b.name });
if (nm && nm !== b.name) await doReq({ action: 'rename', key: b.key, name: nm });
};

const breedPick = async (key) => {
const x = entries.get(key);
if (!x?.species) return;
if (x.level < BREED_MIN_LEVEL) {
sfx('buzz');
toast(`レベル${BREED_MIN_LEVEL}になると配合できる`);
return;
}
if (!parentA || parentA === key) {
parentA = parentA === key ? null : key;
refresh();

if (parentA) {
const i = menu.items.findIndex((it) => !it.header && !it.disabled && it.value && it.value !== parentA && it.value !== SORT_KEY);
if (i >= 0) {
menu.idx = i;
menu.render();
show(menu.current?.value);
}
}
return;
}
menu.blur();
const r = await breedWith(parentA, key);
if (r?.ok) parentA = null;
refresh();
menu.focus();

if (r?.ok && room) endRoom(true);
};

const endRoom = (ok) => {
const done = room?.done;
room = null;
if (!done) return close();
parentA = null;
setView('human');
done(ok);
};

const breedRoom = (name) => new Promise((resolve) => {
room = { name, done: resolve };
parentA = null;
setView('breed');
menu.focus();
});

const pickStore = async () => {
const busy = (x) => (x.inParty || x.inWagon ? 1 : 0);
const list = info.roster.filter((x) => x.species).map((x, i) => ({ x, i })).sort((p, q) => busy(p.x) - busy(q.x) || p.x.level - q.x.level || p.i - q.i).map(({ x }) => x);
const key = await ask('だれを預かり所へ送る？\n（預かり所の魔物は、後で酒場にもどせる）', [
...list.map((x) => ({ face: face(x), label: `${x.name}（${who(x)}${busy(x) ? '・いっしょ' : ''}）`, value: x.key })),
{ label: 'もどる', value: null },
]);
return (key && entries.get(key)) || null;
};


const pickFull = async (e) => {
for (;;) {
const me = game.me || {};
const opts = [];
if (canBreedRoom(me)) opts.push({ label: '配合してあける', value: 'breed' });
if (canStore(me)) opts.push({ label: '預かり所へ送る', value: 'store' });
opts.push({ label: 'だれかとさよならする', value: 'bye' }, { label: 'やめる', value: null });
const a = await ask(`仲間がいっぱい！（${info.roster.length}/${info.rosterMax}）\n${e.name}のために、どうする？`, opts);
if (!a) return null;
if (a === 'bye') {
const x = await pickFarewell(e.name);
if (x) return { farewell: x };
} else if (a === 'store') {
const x = await pickStore();
if (x) return { store: x };
} else if (a === 'breed') {
const ok = await breedRoom(e.name);
if (shut) return null;
menu.blur();
if (ok && info.roster.length < info.rosterMax) return { bred: true };
if (ok) toast('預かり中の魔物どうしの配合では、仲間はあかない…');
}
}
};
const act = async (key) => {
if (key === V_HUMAN) return setView('human');
if (key === V_MON) return setView('monster');
if (key === V_BREED) return setView('breed');
if (key === SORT_KEY) {

sortMode = nextRosterSort(sortMode);
setRosterSortPref(sortMode);
refresh();
return;
}
if (key === ARRANGE_KEY) {
menu.blur();
await arrange();
menu.focus();
return;
}

if (key === FIND_KEY) {
findAt = null;
return openFinder();
}
if (key === FIND_LOW) {
findLow = !findLow;
return openFinder(null, FIND_LOW);
}
if (typeof key === 'string' && key.startsWith('kid:')) return openKid(key.slice(4));
if (typeof key === 'string' && key.startsWith('pair:')) return pickPair(Number(key.slice(5)));
if (view === 'breed') return breedPick(key);
const e = entries.get(key);
if (!e) return;
menu.blur();

const place = tavernPlace(info, partyKeys().length);
const full = place.full;
if (e.sec === 'recruit') {

let bye = null;
let store = null;
if (info.roster.length >= (info.rosterMax || info.roster.length + 1)) {

const how = await pickFull(e);
if (!how) {
if (!shut) menu.focus();
return;
}
bye = how.farewell || null;
store = how.store || null;
}
const gone = bye || store;
const full2 = tavernPlace(info, partyKeys().length).full && !(gone && (gone.inParty || gone.inWagon));
const farewell = bye?.key || null;
const a = await ask(`${e.name}（${who(e)}）を仲間にする？`, [
{ label: full2 ? '仲間にして入れ替わる' : `仲間にして連れていく${place.note}`, value: 'join' },
{ label: '仲間にして酒場で待ってもらう', value: 'wait' },
{ label: 'やめる', value: null },
]);
if (a === 'join') {
let swap = null;
if (full2) swap = await pickSwap(e.name);
if (!full2 || swap) await doReq({ action: 'recruit', key, swap, farewell, store: store?.key || null });
} else if (a === 'wait') await doReq({ action: 'recruit', key, join: false, farewell, store: store?.key || null });
} else if (e.inWagon) {
const opts = [...tavernWagonOpts(info, e)];
if (e.sec === 'roster') opts.push({ label: '名前を変える', value: 'rename' });
if (e.sec === 'roster') opts.push({ label: '別れる', value: 'release' });
opts.push({ label: 'やめる', value: null });
const a = await ask(`${e.name}をどうする？`, opts);
if (a === 'rename') await rename(e);
else if (a === 'release') {
const ok = await confirmBox(game.input, byeText(e), '別れる', 'やめる', sfx);
if (ok) await doReq({ action: 'release', key });
} else if (a) await tavernWagonAct(wagonCtx(), e, a);
} else if (e.inParty) {
const opts = [...tavernWagonOpts(info, e), { label: '酒場で待っていてもらう', value: 'wait' }];
if (e.sec === 'roster') opts.push({ label: '名前を変える', value: 'rename' });
opts.push({ label: 'やめる', value: null });
const a = await ask(`${e.name}をどうする？`, opts);
if (a === 'wait') await doReq({ action: 'wait', key });
else if (a === 'rename') await rename(e);
else if (a) await tavernWagonAct(wagonCtx(), e, a);
} else {
const opts = [{ label: `連れていく${place.note}`, value: 'join' }, ...tavernWagonOpts(info, e)];
if (e.sec === 'roster') opts.push({ label: '名前を変える', value: 'rename' });
if (e.sec === 'roster') opts.push({ label: '別れる', value: 'release' });
opts.push({ label: 'やめる', value: null });
const a = await ask(`${e.name}をどうする？`, opts);
if (a === 'join') {
let swap = null;
if (full) swap = await pickSwap(e.name);
if (!full || swap) await doReq({ action: 'join', key, swap });
} else if (a === 'rename') await rename(e);
else if (a === 'release') {
const ok = await confirmBox(game.input, byeText(e), '別れる', 'やめる', sfx);
if (ok) await doReq({ action: 'release', key });
} else if (a) await tavernWagonAct(wagonCtx(), e, a);
}
menu.focus();
};
const wagonCtx = () => ({ info, entries, ask, doReq, face, who });
const rename = async (e) => {
const nm = await askText(game.input, { title: `${e.name}の新しい名前`, max: 8, initial: e.name });
if (nm) await doReq({ action: 'rename', key: e.key, name: nm });
};
const close = () => {
menu.blur();
s.root.remove();

shut = true;
room?.done?.(false);
room = null;
resolve();
};
s.onClose = close;
side.append(menu.root);

if (room) setView('breed');
s.right.textContent = partyText();
show(menu.current?.value);
menu.focus();
});
}



export function choose(game, title, items, { top = null, onMove = null } = {}) {
return new Promise((resolve) => {
const back = el('div', { class: 'modal-back', style: { zIndex: 6 }, onclick: () => { game.audio.sfx('cancel'); done(null); } });
const box = el('div', { class: 'win panel center-panel choose-pop', style: { width: 'min(90vw, 440px)', zIndex: 7 } }, el('div', { class: 'small gold', style: { whiteSpace: 'pre-line' }, text: title }), top);
const hasCancel = items.some((i) => i.value === null);
const m = new ListMenu(game.input, {
items,
sound: (x) => game.audio.sfx(x),
back: hasCancel ? null : 'やめる',
onMove: onMove ? (it) => onMove(it) : undefined,
onSelect: (it) => done(it.value),
onCancel: () => done(null),
});
box.append(m.root);
document.getElementById('ui').append(back, box);
m.focus();
const done = (v) => {
m.blur();
back.remove();
box.remove();
resolve(v);
};
});
}


function boardUI(game, data) {
return new Promise((resolve) => {
const s = shell('掲示板');
s.game = game;
const main = el('div', { class: 'win main scroll', style: { gridColumn: '1 / -1' } });
s.body.append(main);
let posts = data.posts || [];
const render = () => {
main.innerHTML = '';
if (!posts.length) main.append(el('div', { class: 'muted', text: 'まだ何も書かれていない。' }));
for (const p of posts.slice(0, 20)) {
main.append(el('div', { class: 'combo-row' }, el('span', { class: 'gold', text: p.from }), el('span', { class: 'muted small', text: `　${ago(p.time)}` }), el('div', { text: p.text })));
}
};
render();
const menu = new ListMenu(game.input, {
items: [{ label: '書き込む', value: 'post' }, { label: '閉じる', value: 'close' }],
cols: 2,
sound: (x) => game.audio.sfx(x),
onSelect: async (it) => {
if (it.value === 'close') return close();
menu.blur();
const text = await askText(game.input, { title: '掲示板に書く', placeholder: '今日は洞窟まで行ったよ！', max: 120 });
if (text) {
const r = await request(game, { kind: 'board', action: 'post', text });
toast(r.text || '');
if (r.posts) posts = r.posts;
render();
}
menu.focus();
},
back: null,
onCancel: () => close(),
});
main.before(menu.root);
const close = () => {
menu.blur();
s.root.remove();
resolve();
};
s.onClose = close;
menu.focus();
});
}

export function ago(t) {
const d = (Date.now() - t) / 1000;
if (d < 60) return 'たった今';
if (d < 3600) return `${Math.floor(d / 60)}分前`;
if (d < 86400) return `${Math.floor(d / 3600)}時間前`;
return `${Math.floor(d / 86400)}日前`;
}


function starUI(game, data) {
return new Promise((resolve) => {
const s = shell('星のかけらこうかん');
s.game = game;
const main = el('div', { class: 'win main scroll', style: { gridColumn: '1 / -1' } });
const detail = el('div', { class: 'detail' });
s.body.append(main);
const upd = () => { s.right.textContent = `星のかけら ${itemCount(game.me, 'star_shard')}個`; };
upd();

const rows = () => starTradeRows(game, data);
const show = (it) => {
detail.innerHTML = '';
if (!it || it.header) return;
detail.append(el('div', { text: itemDetail(it.value) }));

const box = prizeInfo(game, it.value);
box.querySelector('.hd')?.remove();
box.querySelector('.detail')?.remove();
detail.append(box);
};
const menu = new ListMenu(game.input, {
items: rows(),
list: true, // 第96回: 一覧の まど（タップ 1回め … カーソル・同じ 行を もう1回 … 決定。dom.js）
sound: (x) => game.audio.sfx(x),
onMove: (it) => show(it),
onSelect: async (it) => {
const t = it.trade;
if (!t) return;
menu.blur();
if (await confirmBox(game.input, `星のかけら${t.shards}個で${ITEMS[t.item].name}とこうかんする？`, 'はい', 'いいえ', (x) => game.audio.sfx(x))) {
const r = await request(game, { kind: 'starTrade', item: t.item });
if (r.ok) prizeFx(game, t.item, { big: t.shards >= 30 });
else game.audio.sfx('buzz');
toast(`${r.text || ''}${r.ok ? useHint(t.item) : ''}`);
setTimeout(() => {
upd();
menu.setItems(rows(), true);
}, 100);
}
menu.focus();
},
back: null,
onCancel: () => close(),
});
const close = () => {
menu.blur();
s.root.remove();
resolve();
};
s.onClose = close;
main.append(menu.root, detail);
if (data.more) main.append(el('div', { class: 'detail muted', text: '（旅が進むと、こうかんできる品が増えるよ）' }));
menu.focus();
});
}
