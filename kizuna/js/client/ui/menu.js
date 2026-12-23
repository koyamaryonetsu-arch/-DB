
import { HAND_NAMES, handPref, nextHand } from './hand.js?v=bcf5f347c9f8';
import { layoutEditor, loadLayout, saveLayout } from './layout.js?v=bcf5f347c9f8';
import { fxText, fxListOf, fxShort } from '../../shared/data/gear-fx.js?v=bcf5f347c9f8';

import { r88Short } from '../../shared/gear-r88-view.js?v=bcf5f347c9f8';

import { shapeSource, shapeForms, shapeTarget } from '../../shared/gear-r88.js?v=bcf5f347c9f8';
import { el, ListMenu, toast, confirmBox, bar, esc, padScroll, scrollerOf, scrollStep, moreMark, tapOncePref, setTapOncePref } from './dom.js?v=bcf5f347c9f8';
import { ITEMS, SLOTS, SLOT_NAMES, ITEM_SORTS, sortItemIds, WEAPON_CAT_NAMES } from '../../shared/data/items.js?v=bcf5f347c9f8';

import './r106-css.js?v=bcf5f347c9f8';

import './r107-css.js?v=bcf5f347c9f8';

import './r114-css.js?v=bcf5f347c9f8';
import { hiraRow, HIRA_LEGEND_HTML } from './hira-view.js?v=bcf5f347c9f8';
import { ABILITIES, ELEMENT_NAMES, ELEMENT_ORDER, abilityRole } from '../../shared/data/abilities.js?v=bcf5f347c9f8';

import { abilityFor, dualForView } from '../../shared/ability-label.js?v=bcf5f347c9f8';

import { jobLabel } from '../../shared/job-label.js?v=bcf5f347c9f8';

import { nowBonusBox } from './job-bonus-view.js?v=bcf5f347c9f8';
import { affinityOf, normBattleSettings, BATTLE_SPEEDS, TEXT_SPEEDS, waitOn } from '../../shared/battle.js?v=bcf5f347c9f8';
import { battleFontPref, battleDensityPref, setBattleFontPref, setBattleDensityPref, UI_FONTS, uiFontPref, setUiFontPref, uiFontFamily, gearSortPref, setGearSortPref } from '../prefs.js?v=bcf5f347c9f8';
import { JOBS, ALL_JOBS, JOB_MAX_LEVEL, TIER_NAMES } from '../../shared/data/jobs.js?v=bcf5f347c9f8';
import { computeStats, learnedAbilities, mpCost, expForLevel, comboAllowed, comboJobNames, jobProgress, hiraProgress, partyJobSet, hiraOfJob, monsterSlots, canEquipChar, itemCount, MAX_LEVEL } from '../../shared/stats.js?v=bcf5f347c9f8';
import { HIRAMEKI } from '../../shared/data/hirameki.js?v=bcf5f347c9f8';
import { DUAL_TECHS, DUAL_ORDER, dualKnown, dualRelated, dualMateNames, dualMateText } from '../../shared/data/dual.js?v=bcf5f347c9f8';
import { addDualCss } from '../render/dualfx.js?v=bcf5f347c9f8';
import { MONSTERS } from '../../shared/data/monsters.js?v=bcf5f347c9f8';

import { colorMon, VARIANT_KINDS } from '../../shared/data/variants.js?v=bcf5f347c9f8';
import { ougiLearn } from '../../shared/data/abilities-ougi.js?v=bcf5f347c9f8';
import { monsterDrops } from '../../shared/data/loot.js?v=bcf5f347c9f8';
import { MONSTER_FRIENDS, RACE_NAMES, recipeHint, joinTier, bestiaryOrder } from '../../shared/data/companions.js?v=bcf5f347c9f8';

import { EVOLVE_FROM, evolveNote } from '../../shared/data/companions.js?v=bcf5f347c9f8';
import { TACTICS, tacticsItemHtml } from '../../shared/ai.js?v=bcf5f347c9f8';
import { PLACES } from '../../shared/maps/overworld.js?v=bcf5f347c9f8';
import { PAST_PLACES, pastVisited } from '../../shared/data/past-places.js?v=bcf5f347c9f8';
import { ruraPlaceTable, ruraShown, ruraCastOk } from '../../shared/data/rura-places.js?v=bcf5f347c9f8';
import { MAPS, tileAt, effectiveTile } from '../../shared/maps/index.js?v=bcf5f347c9f8';
import { T, TILE_INFO } from '../../shared/tiles.js?v=bcf5f347c9f8';
import { menuItemText, skillPowerLine, powStats, skillCardInfo } from './skillinfo.js?v=bcf5f347c9f8';


import { cmdOffList, offList } from '../../shared/cmd-off.js?v=bcf5f347c9f8';
import { FAV_MAX, FAV_GROUPS, favApply, favFull, favFullText, favGroup, favCount, favAutoOrder, favIsAuto } from '../../shared/favorites.js?v=bcf5f347c9f8';

import { FAV_AUTO_LABEL, FAV_AUTO_INFO } from './r120-css.js?v=bcf5f347c9f8';
import '../battle-buffs.js?v=bcf5f347c9f8';
import { itemDetail, abilityDetail, skillBrief, gearText, targetTag, statChanges, statChangesHtml, gearOwnStats, gearRowHtml, gearDetailHtml } from './info.js?v=bcf5f347c9f8';
import { bestEquipPlan, bestTeamOrder, gearChoices, sortGearChoices, GEAR_SORTS, gearScore } from '../../shared/equip-plan.js?v=bcf5f347c9f8';
import { shownEquip, lookChoices, LOOK_SLOTS, LOOK_NONE } from '../../shared/look-equip.js?v=bcf5f347c9f8';
import { makeCanvas, ctxOf } from '../render/pixel.js?v=bcf5f347c9f8';
import { heroPreview, PREVIEW_W, PREVIEW_H } from '../render/hero-preview.js?v=bcf5f347c9f8';
import { monsterCanvas } from '../render/monsters.js?v=bcf5f347c9f8';
import { mapIconCanvas, boardIconURL } from '../render/boards.js?v=bcf5f347c9f8';
import { medalItemRow, walletView } from './casino.js?v=bcf5f347c9f8';
import { compareTeam, whoItems } from './counter.js?v=bcf5f347c9f8';
import { faceURL } from '../field.js?v=bcf5f347c9f8';
import { partyRows } from './hud.js?v=bcf5f347c9f8';
import { questMarks, questHop, subQuests, OBJECTIVE_TARGETS, whereName } from '../../shared/data/quest-targets.js?v=bcf5f347c9f8';
import { jqSubQuests } from '../../shared/data/job-quests.js?v=bcf5f347c9f8';
import { labDoneQuests, sideQuestHint } from '../../shared/data/sidequests.js?v=bcf5f347c9f8';
import { difficultyOf, visibleMarks, EXP_RATES, EXP_RATE_NAMES, EXP_RATE_NOTES, ENEMY_RATES, ENEMY_RATE_NAMES, ENEMY_RATE_NOTES } from '../../shared/data/difficulty.js?v=bcf5f347c9f8';
import { memberTalk, talkFor } from '../../shared/data/party-talk.js?v=bcf5f347c9f8';
import { treasureRows, treasureDetail, openTreasureMap } from './treasure.js?v=bcf5f347c9f8';

import { eggRows, eggDetail, openEgg } from './eggs.js?v=bcf5f347c9f8';
import { rareNameHtml } from './rarity.js?v=bcf5f347c9f8';

import { gearOwnBase, hasBoost, baseStronger } from '../../shared/gear-base.js?v=bcf5f347c9f8';
import { equipCompareHtml, EQC_VIEWS } from './equip-compare.js?v=bcf5f347c9f8';
import { themeHex } from '../render/themes.js?v=bcf5f347c9f8';
import { sdRecordOf, sdRecordText } from '../../shared/data/secret.js?v=bcf5f347c9f8';
import { wagonMenuView, wagonHereClient, menuArrange } from './wagon.js?v=bcf5f347c9f8';
import { readErrLog, errLogText, clearErrLog } from '../errlog.js?v=bcf5f347c9f8';
import { fieldUsableAbilities, splitFieldAbilities } from '../../shared/fieldskills.js?v=bcf5f347c9f8';

import { sortByStdPower, favSection, mergeSectionOrder, moveInGrid } from '../../shared/skill-sort.js?v=bcf5f347c9f8';

import { LEARN_SECS, learnedKindTabs, pickLearnTab, nextLearnTab } from '../../shared/skill-view.js?v=bcf5f347c9f8';
import { MENU_VIEWS, SIMPLE_NOTE, menuSimple, menuViewOf, simpleLearnGroups } from '../../shared/menu-view.js?v=bcf5f347c9f8';
import './r69-css.js?v=bcf5f347c9f8';

import './r111-css.js?v=bcf5f347c9f8';
import { bindForgeViewer } from './forge.js?v=bcf5f347c9f8';
import './r35-css.js?v=bcf5f347c9f8';
import { newsView } from './news.js?v=bcf5f347c9f8';

import { openSoundTest } from './soundtest.js?v=bcf5f347c9f8';

import { askSection, askView } from './subquest-hints.js?v=bcf5f347c9f8';

import { qvSection, qvView } from './quests-v2.js?v=bcf5f347c9f8';
import { qvHasList, QV_PREP_NAMES } from '../../shared/data/quests-v2.js?v=bcf5f347c9f8';
import { hasNewAsk, availableSubQuests } from '../../shared/data/subquest-hints.js?v=bcf5f347c9f8';
import { hasUnreadNews } from '../../shared/data/news.js?v=bcf5f347c9f8';
import { vehicleMenuView } from './vehicles.js?v=bcf5f347c9f8';

import { jobLevelText, trialStatusBox, trialQuestBox } from './job-trials.js?v=bcf5f347c9f8';

import { canGift, giftFlow } from './gift.js?v=bcf5f347c9f8';

import { quickItemOf, quickUseOf, quickList, quickLabel, QUICK_PADS, quickPadOf, quickPadName } from '../../shared/data/quick-item.js?v=bcf5f347c9f8';
import { openStampEditor } from './stamps.js?v=bcf5f347c9f8';

import { familyBoardView, hasBoardUnread } from './family-board.js?v=bcf5f347c9f8';

import { phantomBookView } from './phantom-book.js?v=bcf5f347c9f8';

import { shioriPreview, openShiori } from './shiori.js?v=bcf5f347c9f8';

import { missionsPreview, openMissions, prefetchMissions } from './missions.js?v=bcf5f347c9f8';

import { drawC11cMini } from '../c11c-view.js?v=bcf5f347c9f8';


const LOOK_HELP = '見た目だけを、持っている装備に変える（強さは変わらない）\n職業で装備できない物も選べる。「装備なし」も選べる';



const SKILL_TABS = [['list', '覚えた技'], ['heal', '回復'], ['other', '回復以外'], ['fav', 'お気に入り'], ['combo', 'ひらめき'], ['dual', '合体技']];




const PAD_GRID_HINT = '左右でとなり（はしで1画面）';
export function skillTopKeys() {
return SKILL_TABS.map(([k]) => k);
}


const FAV_SECS = FAV_GROUPS;


export const MAIN = [
{ label: '話す', value: 'talk' },
{ label: '道具', value: 'items' },
{ label: '呪文・技', value: 'skills' },
{ label: 'まんたん', value: 'fullheal' },
{ label: '装備', value: 'equip' },
{ label: '強さ', value: 'status' },
{ label: '仲間', value: 'party' },
{ label: '作戦', value: 'tactics' },

{ label: '乗り物', value: 'vehicle' },
{ label: '図鑑', value: 'zukan' },
{ label: '幻の書', value: 'phantom' },
{ label: 'マップ', value: 'map' },
{ label: 'クエスト', value: 'quest' },
{ label: '冒険のしおり', value: 'shiori' },
{ label: '家族ミッション', value: 'mission' },

{ label: 'お知らせ', value: 'news' },

{ label: '掲示板', value: 'fboard' },
{ label: '設定', value: 'settings' },
{ label: '終わる', value: 'quit' },
];


const MAIN_BREAK = { 家族ミッション: 2, 冒険のしおり: 3 };



const ITEM_TABS = [['use', '消耗品'], ['equip', '装備品'], ['key', '大事な物'], ['mat', '素材'], ['tmap', '宝の地図'], ['egg', '魔物の卵']];
const GEAR_TYPES = new Set(['weapon', 'armor', 'shield', 'head', 'acc']);

export function itemTabOf(row) {
if (row.tmap) return 'tmap';
if (row.egg) return 'egg';
if (row.key || row.pot) return 'key';
const t = ITEMS[row.value]?.type;
if (GEAR_TYPES.has(t)) return 'equip';
if (t === 'mat') return 'mat';
if (t === 'use') return 'use';
return 'key';
}


function itemSortPref() {
try { return ITEM_SORTS[localStorage.getItem('kizuna_isort')] ? localStorage.getItem('kizuna_isort') : 'got'; } catch { return 'got'; }
}
function setItemSortPref(k) {
try { localStorage.setItem('kizuna_isort', k); } catch { /* */ }
}




export function itemSlotTabs(rows) {
const gear = rows.filter((x) => itemTabOf(x) === 'equip');
const tabs = SLOTS.map((sl) => ({ k: `eq:${sl}`, label: SLOT_NAMES[sl], slot: true, list: gear.filter((x) => ITEMS[x.value]?.type === sl) })).filter((t) => t.list.length);
return tabs.length > 1 ? tabs : [];
}


function foeName(r) {
return r > 1 && ENEMY_RATE_NAMES[r] ? `${ENEMY_RATE_NAMES[r]}（${r}倍）` : ENEMY_RATE_NAMES[1];
}


export function barPct(v, max) {
return `${Math.round(Math.max(0, Math.min(1, (Number(v) || 0) / Math.max(1, Number(max) || 0))) * 100)}%`;
}


const zukanOrder = () => bestiaryOrder(MONSTERS);




export function questNow(all, leaderName = null, max = 0, more = null) {
if (!all.length) return null;
const list = max ? [...all].sort((a, b) => (b.ready ? 1 : 0) - (a.ready ? 1 : 0)).slice(0, max) : all;
const head = el('h3', {}, el('span', { text: leaderName ? `${leaderName}の受けているクエスト` : '受けているクエスト' }));
const box = el('div', { class: `quest-now${max ? ' small-now' : ''}` }, head);
for (const q of list) {
const where = whereName({ npc: q.ready ? q.who : q.find || q.who });
box.append(el('div', { class: 'qn' },
el('div', { class: 'qn-name' }, el('i', { class: `qdot ${q.ready ? 'ready' : 'sub'}` }), q.name, ...(max && where ? [el('span', { class: 'small muted', text: `（${where}）` })] : [])),
el('div', { class: 'qn-next', text: `次：${q.text}` }),
...(where && !max ? [el('div', { class: 'small muted', text: `行き先：${where}（地図の${q.ready ? '緑' : '水色'}のしるし）` })] : [])));
}
const rest = all.length - list.length;
if (more && all.length > 1) {

head.append(el('button', { class: `btn qn-more${rest > 0 ? '' : ' big-only'}`, type: 'button', onclick: (e) => { e.stopPropagation(); more(); } }, el('span', { class: 'qn-r', text: `ほかに${rest}つ` }), el('span', { class: 'qn-r1', text: `ほかに${all.length - 1}つ` }), ' ▶'));
box.classList.add('has-more');
box.addEventListener('click', () => more());
} else if (rest > 0) box.append(el('div', { class: 'small muted', text: `ほかに${rest}つ、受けている。` }));
return box;
}

export class FieldMenu {
constructor(game) {
this.game = game;
bindForgeViewer(game); // きたえる 回数は 自分の きろくで（前に 錬金で ふやした 回数。ui/forge.js）
}

get sfx() { return (x) => this.game.audio.sfx(x); }

open() {
const g = this.game;
if (this.root) return;
g.menuOpen = true;
this.trail = [];
this.view = null;

this.backdrop = el('div', { class: 'modal-back', onclick: () => this.closeByUser() });
this.root = el('div', { class: 'panel fmenu-panel' });

const head = el('div', { class: 'win fm-head' });
this.headParty = el('div', { class: 'fm-party' });
this.headGold = el('div', { class: 'fm-gold' });
const closeBtn = el('button', { class: 'btn closebtn', text: '✕ 閉じる', 'aria-label': 'メニューを閉じる', onclick: () => this.closeByUser() });
head.append(this.headParty, this.headGold, closeBtn);
document.body.classList.add('menu-open');
this.side = el('div', { class: 'win side' });
this.main = el('div', { class: 'win main scroll' });

this.titleText = el('span', { class: 'fm-tt' });
this.titleBar = el('div', { class: 'fm-title' },
el('button', { class: 'btn fm-back', text: '← もどる', 'aria-label': 'もどる', onclick: (e) => { e.stopPropagation(); this.titleBack(); } }),
this.titleText);
this.side.append(this.titleBar);
this.root.append(head, el('div', { class: 'fmenu' }, this.side, this.main));
document.getElementById('ui').append(this.backdrop, this.root);
this.updateHead();
this.menu = new ListMenu(g.input, {
items: MAIN.map((it) => ((it.value === 'news' && hasUnreadNews(g.me)) || (it.value === 'quest' && hasNewAsk(g.me)) || (it.value === 'fboard' && hasBoardUnread(g)) ? { ...it, cls: 'has-new' } : it)),
sound: this.sfx,
back: null,
onMove: (it) => this.preview(it.value),
className: 'mainfit', // 第135回 F4班: 名前は 1行で（fitMain）
onSelect: (it) => this.select(it.value),
onCancel: () => this.close(),

preview: () => this.main,
});
this.side.append(this.menu.root);
this.fitMain();
this.menu.focus();
prefetchMissions(this); // 第78回 3-10: 家族ミッション（見本・冒険のしおりの 行）
}




fitMain() {
for (const lab of this.menu?.root.querySelectorAll('.item > .l') || []) {
if (!lab.clientWidth) continue;
let k = 1;
while (lab.scrollWidth > lab.clientWidth && k > 0.8) {
k -= 0.05;
lab.style.fontSize = `${k.toFixed(2)}em`;
}
const at = MAIN_BREAK[lab.textContent];
if (lab.scrollWidth <= lab.clientWidth || !at) continue;
const t = lab.textContent;
lab.style.fontSize = '';
lab.classList.add('two');
lab.replaceChildren(t.slice(0, at), el('br'), t.slice(at));
}
}



setSubOpen(on) {
if (!this.root) return;
this.root.classList.toggle('sub-open', !!on);
if (on) this.titleText.textContent = MAIN.find((m) => m.value === this.current)?.label || '';
}


titleBack() {
if (this.popupOpen) return;
if (this.sub?.active) this.sub.cancel();
else if (!this.menu?.active) {
this.sfx('cancel');
this.back();
}
}

updateHead() {
const c = this.game.me;
this.headParty.innerHTML = '';
const rows = partyRows(this.game);

const head = this.headParty.parentElement;
head?.classList.toggle('many', rows.length >= 4);
head?.style.setProperty('--n', String(Math.min(6, Math.max(1, rows.length))));
for (const m of rows) {
this.headParty.append(el('div', { class: `fm-mem ${m.hp <= 0 ? 'dead' : ''}` },
el('div', { class: `n ${m.hpCls}`, text: m.name }),
el('div', { class: `v ${m.hpCls}` }, el('span', { class: 'k', text: 'H' }), `${Math.max(0, m.hp)}`),

el('div', { class: `hpb ${m.hpCls}` }, el('i', { style: { width: barPct(m.hp, m.maxHp) } })),
el('div', { class: 'v' }, el('span', { class: 'k', text: 'M' }), `${m.mp}`),
el('div', { class: 'mpb' }, el('i', { style: { width: barPct(m.mp, m.maxMp) } })),
el('div', { class: 'v lv' }, el('span', { class: 'k', text: 'Lv' }), `${m.level}`),

m.jb ? el('div', { class: 'jb', text: m.jb }) : null));
}
this.headGold.innerHTML = '';
this.headGold.append(el('span', { class: 'k', text: '所持金' }), el('span', { class: 'g', text: `${c.gold.toLocaleString('ja-JP')} G` }));
}

close() {
this.sub?.blur();
this.menu?.blur();
this.root?.remove();
this.backdrop?.remove();
this.root = null;
this.backdrop = null;
this.game.menuOpen = false;
document.body.classList.remove('menu-open');
}


closeByUser() {
if (this.popupOpen) return;
this.game.audio.sfx('cancel');
this.close();
}

refresh() {
if (!this.root) return;
this.updateHead();


if (this.current && this.menu?.active) this.preview(this.current);
}



showView(make, start = -1, top = 0) {
this.sub?.blur();
this.sub = null;
this.view = make;
this.startIdx = start;
const node = make();
this.startIdx = -1;
this.focusSub(node);
if (this.root) this.main.scrollTop = top;
}


openView(make) {
this.trail = [];
this.showView(make);
}


pushView(make) {
if (this.view) this.trail.push({ make: this.view, idx: this.sub ? this.sub.idx : -1, top: this.main.scrollTop });
this.showView(make);
}


redraw() {
if (!this.root) return;
if (!this.view) {
if (this.menu.active) this.preview(this.current);
return;
}
this.showView(this.view, this.sub ? this.sub.idx : -1, this.main.scrollTop);
}

back() {
this.sub?.blur();
this.sub = null;
if (!this.root) return; // もう とじている（おくれて よばれた とき）

const prev = this.trail?.pop();
if (prev) return this.showView(prev.make, prev.idx, prev.top);
this.view = null;
this.setSubOpen(false);
this.menu.focus();
this.preview(this.current);
this.main.scrollTop = 0;
}

preview(v) {
this.current = v;
this.main.innerHTML = '';
const g = this.game;

switch (v) {
case 'items': this.main.append(el('div', { class: 'muted', text: '持っている道具を見る。\n使う・装備する・捨てる。宝の地図もここから見る。' })); break;
case 'talk': this.main.append(el('div', { class: 'muted', text: '仲間と話す。次にどこへ行けばいいか、仲間がヒントをくれる。' })); break;
case 'fullheal': this.main.append(el('div', { class: 'muted', text: 'みんなのHPを満タンにする。\n「呪文で」…回復の呪文を、MPのむだが少ない順に使う。\n「道具で」…薬草などを、むだが少ない順に使う。' })); break;
case 'skills': this.main.append(el('div', { class: 'muted', text: '覚えた呪文・技を見る。\n回復やルーラなど、ここで使える技は「今使える」からすぐ使える。お気に入りの並びも決められる。' })); break;
case 'equip': this.main.append(this.equipView(false)); break;
case 'status': this.main.append(this.statusView()); break;
case 'party': this.main.append(this.partyView(false)); break;
case 'tactics': this.main.append(this.tacticsView(false)); break;
case 'vehicle': this.main.append(vehicleMenuView(this, false)); break;
case 'zukan': this.main.append(this.zukanView(false)); break;
case 'phantom': this.main.append(phantomBookView(this, false)); break;
case 'map': this.main.append(el('div', { class: 'muted', text: '探検した場所の地図を見る。（Mキーでも開ける）\n次の行き先はピンク、たのまれごとは水色、報告できるときは緑のしるし。\n困っている人（クエストで選んだ人）は黄色のしるし。' })); break;
case 'quest':
this.main.append(this.questView());

for (const it of this.menu?.items || []) if (it.value === 'quest') it.cls = '';
for (const n of this.menu?.root.querySelectorAll('.item.has-new') || []) if (n.textContent.includes('クエスト')) n.classList.remove('has-new');
break;
case 'settings': this.main.append(this.settingsView(false)); break;
case 'shiori': this.main.append(shioriPreview(this)); break;
case 'mission': this.main.append(missionsPreview(this)); break;
case 'news': this.main.append(newsView(this, false)); break;
case 'fboard': this.main.append(familyBoardView(this, false)); break;
case 'quit': {
const where = g.net.mode !== 'offline' ? '家族サーバー' : g.net.local?.cloud?.state === 'on' ? 'claude.ai' : 'このブラウザ';
this.main.append(el('div', { class: 'muted', text: `セーブしてタイトルにもどる。（${where}にセーブされます）` }));
break;
}
default:
}
}


myMates() {
const g = this.game;
return [...(g.party?.supports || []), ...(g.party?.wagon || [])].filter((x) => x.owner === g.me.id && x.kind !== 'family');
}




partyFocus(c) {
const g = this.game;
const chars = [g.me, c];
for (const m of g.party?.members || []) if (m.charId !== g.me.id) chars.push({ job: m.job, mjobs: m.mjobs });
for (const x of g.party?.supports || []) chars.push(x.owner === g.me.id && x.kind !== 'family' ? this.charOf(x.key) || x : x);
const skills = new Set();
for (const ch of chars) {
if (!ch || ch.kind === 'family' || (!ch.jobs && !ch.species)) continue;
try {
for (const id of learnedAbilities(ch)) skills.add(id);
} catch { /* 形の ちがう データは とばす */ }
}
return { jobs: partyJobSet(chars), skills };
}



dualTeam(c) {
const g = this.game;
const p = g.party;
const all = [{ id: `c:${g.me.id}`, name: g.me.name, job: g.me.job, mon: !!g.me.species }];
for (const m of p?.members || []) if (m.charId !== g.me.id) all.push({ id: `c:${m.charId}`, name: m.name, job: m.job });
for (const x of p?.supports || []) all.push({ id: `s:${x.owner}:${x.key}`, name: x.name, job: x.job, mon: !!x.species });
for (const x of p?.guests || []) all.push({ id: `g:${x.id}`, name: x.name, job: x.job });
const myId = c === g.me || !c?.key ? `c:${g.me.id}` : `s:${g.me.id}:${c.key}`;
const me = all.find((x) => x.id === myId) || { id: myId, name: c?.name, job: c?.job, mon: !!c?.species };
return { me, mates: all.filter((x) => x.id !== myId) };
}


charOf(who) {
const g = this.game;
if (!who || who === 'self') return g.me;
const x = [...(g.party?.supports || []), ...(g.party?.wagon || [])].find((m) => m.key === who && m.owner === g.me.id);
if (!x) return null;
return {
key: x.key, name: x.name, level: x.level, exp: x.exp || 0, job: x.job, jobs: x.jobs || {}, equip: x.equip || {}, seeds: x.seeds || {},
species: x.species || undefined, color: x.color || undefined, hp: x.hp, mp: x.mp, look: x.look, lookEquip: x.lookEquip, tactics: x.tactics, status: {}, companion: true,
plus: x.plus || 0, bonus: x.bonus || undefined, inherit: x.inherit || undefined,
hirameki: x.hirameki || [], skillUse: x.skillUse || {}, favorites: x.favorites || [],
autoOff: x.autoOff || [],

cmdOff: x.cmdOff || [],
};
}


whoView(next) {
const g = this.game;
const box = el('div');
const mates = this.myMates();
const title = { skills: 'だれの呪文・技？', equip: 'だれの装備？', status: 'だれの強さ？' }[next] || 'だれ？';
const items = [{ label: `${g.me.name}（自分）`, value: 'self', face: faceURL({ look: g.me.look, job: g.me.job, eq: shownEquip(g.me) }) },
...mates.map((m) => ({ label: `${m.name}（${m.species ? MONSTERS[m.species]?.name : jobLabel(m.job, m)} Lv${m.level}${m.wagon ? '・馬車' : ''}）`, value: m.key, face: faceURL({ look: m.look, job: m.job, eq: shownEquip(m), mon: colorMon(m.species, m.color) }) }))];

if (next === 'status') items.unshift({ label: '全員（一覧で比べる）', value: '__all' });

if (next === 'equip' && mates.length) items.push({ label: 'みんなさいきょう装備', value: '__bestAll', cls: 'best-all' });
const m = this.mkSub({
items,

onSelect: async (it) => {
if (it.value === '__bestAll') {

this.sub.blur();
const done = await this.bestEquipAsk('all');
setTimeout(() => this.redraw(), done ? 250 : 0);
return;
}
this.pushView(() => (it.value === '__all' ? this.allStatusView(true)
: next === 'skills' ? this.skillsView(true, it.value) : next === 'equip' ? this.equipView(true, it.value) : this.statusView(it.value, true)));
},
});
box.append(el('div', { class: 'small gold', text: title }), m.root);
if (next === 'equip' && mates.length) box.append(el('div', { class: 'detail', text: '「みんなさいきょう装備」…自分と仲間みんな（馬車の仲間も）を、並びの順にさいきょう装備にする。1つしかない物は、戦う仲間が先（何が何に変わるかを見てから決められる）' }));
return box;
}


hasOthers() {
const p = this.game.party;
return !!p && ((p.members || []).length > 1 || (p.supports || []).length > 0 || (p.guests || []).length > 0);
}

select(v) {
const g = this.game;
this.trail = [];
this.view = null;
if (['skills', 'equip'].includes(v) && this.myMates().length) return this.openView(() => this.whoView(v));
if (v === 'status' && (this.myMates().length || this.hasOthers())) return this.openView(() => this.whoView(v));

if (v === 'status') return this.openView(() => this.statusView('self', true));
switch (v) {
case 'items': return this.focusSub(this.itemsList(true));
case 'skills': return this.focusSub(this.skillsView(true));
case 'equip': return this.openView(() => this.equipView(true));
case 'party': return this.openView(() => this.partyView(true));
case 'tactics': return this.openView(() => this.tacticsView(true));
case 'vehicle': return this.openView(() => vehicleMenuView(this, true));
case 'zukan': return this.focusSub(this.zukanView(true));
case 'phantom': return this.openView(() => phantomBookView(this, true));
case 'settings': return this.focusSub(this.settingsView(true));
case 'news':

for (const it of this.menu.items) if (it.value === 'news') it.cls = '';
this.menu.root.querySelector('.item.has-new')?.classList.remove('has-new');
return this.focusSub(newsView(this, true));
case 'fboard': return this.focusSub(familyBoardView(this, true));
case 'shiori':
this.menu.blur();
return openShiori(this).then(() => { if (this.root) this.menu.focus(); });
case 'mission':
this.menu.blur();
return openMissions(this).then(() => { if (this.root) this.menu.focus(); });
case 'talk':
this.close();
return partyTalk(g);
case 'fullheal':
this.menu.blur();
return this.pick('どうやって満タンにする？', [{ label: '呪文で', value: 'spell' }, { label: '道具で', value: 'item' }, { label: 'やめる', value: null }]).then((mode) => {
if (mode) g.net.send({ t: 'menu', action: 'fullHeal', mode });
if (this.root) this.menu.focus();
});
case 'map':
this.close();
return openWorldMap(g);

case 'quest':
if (availableSubQuests(g.me).length) this.openView(() => this.withQuestNow(qvView(this, () => this.pushView(() => askView(this) || el('div', { class: 'muted', text: '今は、だれも困っていないみたい。' }))) || askView(this) || el('div', { class: 'muted', text: '今は、だれも困っていないみたい。' })));

else if (qvHasList(g.me)) this.openView(() => this.withQuestNow(qvView(this) || el('div', { class: 'muted', text: '今は、寄り道のクエストはない。' })));

else this.openView(() => this.readOnly(this.questView()));
return undefined;
case 'quit':
this.menu.blur();
return confirmBox(g.input, 'セーブしてタイトルにもどりますか？', 'はい', 'いいえ', this.sfx).then((ok) => {
if (ok) {
this.close();
g.quitToTitle();
} else this.menu.focus();
});
default:
}
}

focusSub(node) {
if (!this.root) { this.sub?.blur(); return; }
this.main.innerHTML = '';
this.main.append(node);
if (this.sub) {
this.menu.blur();
this.setSubOpen(true);
this.sub.focus();
}
}

mkSub(opts) {

const start = this.startIdx ?? -1;
this.startIdx = -1;


this.sub = new ListMenu(this.game.input, { sound: this.sfx, onCancel: () => this.back(), start, list: true, ...opts });
return this.sub;
}



itemsList(active, focus = null) {
const g = this.game;
const c = g.me;


const box = el('div', { class: 'items-view' });
box.classList.add('inv-view');
const detail = el('div', { class: 'detail item-detail' });
const mode = itemSortPref();
const counts = new Map(c.items.map((e) => [e.id, e.n]));

const items = sortItemIds(c.items.map((e) => e.id), mode).map((id) => ({ label: ITEMS[id].name, html: ITEMS[id].type === 'mat' ? `${esc(ITEMS[id].name)}<span class="tag mat">素材</span>` : rareNameHtml(id), right: `×${counts.get(id)}`, value: id }));


const qk = quickItemOf(c);
for (const k of c.keyItems) items.push({ html: `${ITEMS[k].name}<span class="tag gold">大事</span>${k === qk ? '<span class="tag quick">ボタン</span>' : ''}`, value: k, key: true });
items.push(...treasureRows(c)); // 宝の地図
items.push(...eggRows(c)); // 第117回: 魔物の 卵
const medal = medalItemRow(c);
if (medal) items.push(medal);
if (!items.length) {
box.append(el('div', { class: 'muted', text: '何も持っていない。' }));
if (active) setTimeout(() => this.back(), 600);
return box;
}
if (!active) {
box.append(el('div', { class: 'small', text: items.map((i) => i.label || ITEMS[i.value].name).join('、') }));
return box;
}



const kinds0 = ITEM_TABS.map(([k, label]) => ({ k, label, list: items.filter((x) => itemTabOf(x) === k) })).filter((t) => t.list.length);
const slotTabs = itemSlotTabs(items);
const kinds = kinds0.flatMap((t) => (t.k === 'equip' ? [t, ...slotTabs] : [t]));
const fRow = focus && items.find((x) => x.value === focus.id);
const want = fRow ? itemTabOf(fRow) : this.itemTab;

const keepSlot = fRow && this.itemTab === `eq:${ITEMS[fRow.value]?.type}` ? this.itemTab : null;
const cur = kinds.find((t) => t.k === (keepSlot || want)) || kinds.find((t) => t.k === this.itemTab) || kinds[0];
this.itemTab = cur.k;
const goTab = (k) => {
this.itemTab = k;
this.sfx('cursor');
this.focusSub(this.itemsList(true));
};
const kindTabs = kinds.length > 1 ? el('div', { class: 'item-tabs', role: 'tablist' }, ...kinds.map((t) => el('button', {
class: `btn ${t.k === cur.k ? 'sel' : ''}${t.slot ? ' slot' : ''}`,
title: t.slot ? `装備品の${t.label}` : null,
role: 'tab',
text: t.label,
onclick: (e) => { e.stopPropagation(); goTab(t.k); },
}))) : null;
items.splice(0, items.length, ...cur.list);

const tabs = el('div', { class: 'tabs sort-tabs' }, el('span', { class: 'small muted', text: g.input.touch && !g.input.pad?.on ? '並べ替え' : '並べ替え（Y）' }),
...Object.entries(ITEM_SORTS).map(([k, label]) => el('button', {
class: `btn ${k === mode ? 'on' : ''}`,
text: label,
onclick: () => {
setItemSortPref(k);
this.sfx('cursor');
this.focusSub(this.itemsList(true));
},
})));

const mons = this.myMates().filter((x) => x.species).map((x) => ({ name: x.name, species: x.species }));
let start = -1;
if (focus) {
start = items.findIndex((x) => x.value === focus.id);
if (start < 0) start = Math.min(Math.max(0, focus.idx || 0), items.length - 1);
}


const touch = !!g.input.touch;
const m = this.mkSub({
items,
start,
tapConfirm: touch,
onMove: (it) => {

const gear = it && !it.tmap && !it.egg && !it.key && GEAR_TYPES.has(ITEMS[it.value]?.type);


const keyNote = g.input.pad?.on ? '右スティックの上下で、この文を動かせる' : !touch ? 'Q・Eキーで、この文を上下に動かせる' : '';
if (gear) {
const team = compareTeam(g, it.value).map((r) => ({ name: r.name, can: r.can }));
detail.innerHTML = gearDetailHtml(it.value, { char: c, mons, who: c, can: team.length > 1 ? team : null, tail: [touch ? '▶もう一度タップで「装備する」など' : '', keyNote].filter(Boolean).join('\n') });
} else detail.textContent = it ? [it.tmap ? treasureDetail(g, it.tmap) : it.egg ? eggDetail(g, it.egg) : menuItemText(it.value, { touch: touch && !it.key, mons }), keyNote].filter(Boolean).join('\n') : '';
detail.scrollTop = 0;
moreMark(detail);

requestAnimationFrame(() => { if (m.root.isConnected) m.scrollToSel(); });
},


onLR: (d) => { if (scrollStep(detail, true, d)) moreMark(detail); },
preview: detail,
onSelect: (it) => this.itemAction(it),
onSide: kinds.length > 1 ? (d) => goTab(kinds[(kinds.indexOf(cur) + d + kinds.length) % kinds.length].k) : null,
onTab: kinds.length > 1 ? (d) => goTab(kinds[(kinds.indexOf(cur) + d + kinds.length) % kinds.length].k) : null,

onY: () => {
const keys = Object.keys(ITEM_SORTS);
setItemSortPref(keys[(keys.indexOf(mode) + 1) % keys.length]);
this.sfx('cursor');
this.focusSub(this.itemsList(true));
},
});

const padHint = g.input.pad?.on ? el('div', { class: 'tab-hint pad-hint', text: `コントローラー：${kinds.length > 1 ? 'L・Rでタブ・' : ''}左右で1画面・右スティックでせつめい` }) : null;
box.append(...(kindTabs ? [kindTabs] : []), tabs, ...(padHint ? [padHint] : []), m.root, detail);

if (kindTabs) requestAnimationFrame(() => kindTabs.querySelector('.btn.sel')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }));
return box;
}

async itemAction(entry) {
const g = this.game;
if (entry.tmap) return openTreasureMap(this, entry.tmap);
if (entry.egg) return openEgg(this, entry.egg);
const it = ITEMS[entry.value];

const focus = { id: entry.value, idx: this.sub ? this.sub.idx : 0 };
const backToList = (ms = 150) => setTimeout(() => { if (this.root) this.focusSub(this.itemsList(true, focus)); }, ms);

if (it.flute) {
this.sub.blur();
const act = await this.pick(`${it.name}をどうする？`, [{ label: '吹く', value: 'use' }, { label: 'やめる', value: null }]);
if (act === 'use') {
this.close();
g.sky.call();
return;
}
backToList();
return;
}


if (it.hourglass || it.menuUse) {
this.sub.blur();

const onBtn = quickUseOf(entry.value) && quickItemOf(g.me) === entry.value;
const acts = [{ label: '使う', value: 'use' }];
if (quickUseOf(entry.value)) acts.push(onBtn ? { label: 'すぐ使うボタンからはずす', value: 'qoff' } : { label: 'すぐ使うボタンにする', value: 'qon' });
acts.push({ label: 'やめる', value: null });
const act = await this.pick(`${it.name}をどうする？`, acts);
if (act === 'use') {
this.close();
g.net.send({ t: 'menu', action: it.menuUse || 'timeGlass' });
return;
}
if (act === 'qon' || act === 'qoff') {
await this.menuCall({ t: 'menu', action: 'quickSet', id: act === 'qon' ? entry.value : '' });
}
backToList();
return;
}
if (entry.key || it.type === 'key') return;
const acts = [];
if (it.type === 'use' && it.field) acts.push({ label: '使う', value: 'use' });
const team = ['weapon', 'armor', 'shield', 'head', 'acc'].includes(it.type) ? compareTeam(g, entry.value) : null;
if (team) acts.push({ label: '装備する', value: 'equip', disabled: !team.some((r) => r.can && !r.same) });

if (canGift(g, entry.value)) acts.push({ label: '家族にあげる', value: 'gift' });
acts.push({ label: '捨てる', value: 'drop' }, { label: 'やめる', value: 'cancel' });
this.sub.blur();
const act = await this.pick(`${it.name}をどうする？`, acts);
if (act === 'use') {
if (it.effect.type === 'warp' && MAPS[g.field?.mapId]?.noEscape) {

await this.menuCall({ t: 'menu', action: 'useItem', id: entry.value });
} else if (it.effect.type === 'warp') {
const place = await this.pick('どこへ飛ぶ？', [...this.warpChoices(), { label: 'やめる', value: null }], { list: true });
if (place) {
g.net.send({ t: 'menu', action: 'useItem', id: entry.value, place });
this.close();
return;
}
} else if (it.effect.type === 'exit') {



const r = await this.menuCall({ t: 'menu', action: 'useItem', id: entry.value });
if (r?.ok) return this.close();
} else if (it.target === 'self') {

await this.menuCall({ t: 'menu', action: 'useItem', id: entry.value, ref: 'self' });
} else {

return this.useOnTargets(entry.value, focus);
}
} else if (act === 'equip') {

const who = team.length === 1 ? 'self'
: await this.pick(`だれが${it.name}を装備する？`, [...whoItems(team.filter((r) => r.can)), { label: 'やめる', value: null }], { wide: true });
if (who) await this.menuCall({ t: 'menu', action: 'equip', id: entry.value, who });
} else if (act === 'gift') {
await giftFlow(this, entry.value);
} else if (act === 'drop') {
if (await confirmBox(g.input, `${it.name}を捨てますか？`, '捨てる', 'やめる', this.sfx)) await this.menuCall({ t: 'menu', action: 'discard', id: entry.value, n: 1 });
}
backToList();
}




async useOnTargets(id, focus) {
const g = this.game;
const it = ITEMS[id];
const dead = it.target === 'deadAlly';
const goOn = () => !!this.root && itemCount(g.me, id) > 0 && this.partyRefs(dead).some((r) => !r.disabled);
let last;
let note = null;
for (;;) {
const ref = await this.pickTarget(`${it.name}をだれに使う？（残り${itemCount(g.me, id)}こ）`, dead, { start: last, note });
if (!ref || !this.root) break;
last = ref;

const res = await this.menuCall({ t: 'menu', action: 'useItem', id, ref }, goOn);
if (!res || !goOn()) break;
note = { text: res.text, cls: res.ok ? 'ok' : 'ng' };

this.main.innerHTML = '';
this.main.append(this.itemsList(true, focus));
}
if (this.root) this.focusSub(this.itemsList(true, focus));
}





menuCall(msg, keep = null) {
const g = this.game;
const cover = el('div', { class: 'modal-back', style: { zIndex: 6, background: 'transparent' } });
const hold = { onNav: () => {}, pad: true };
document.getElementById('ui').append(cover);
g.input.push(hold);
return new Promise((resolve) => {
const finish = (m) => {
clearTimeout(timer);
cover.remove();
g.input.pop(hold);
resolve(m);
};
const w = (m) => {
finish(m);
return !!keep?.(m);
};
const timer = setTimeout(() => {
if (g.menuWaiter === w) g.menuWaiter = null;
finish(null);
}, 6000);
g.menuWaiter = w;
g.net.send(msg);
});
}



warpChoices() {
const g = this.game;
const helper = g.worldVisited && g.party && g.party.leader !== g.sid;
const been = helper ? g.worldVisited : new Set(Object.keys(g.me.visited || {}).filter((k) => g.me.visited[k]));

const past = !!MAPS[g.field?.mapId]?.past;
const towns = past
? Object.entries(PAST_PLACES).filter(([id]) => (helper ? been.has(id) : pastVisited(g.me, id))).map(([id, p]) => ({ label: p.name, value: id }))
: Object.entries(ruraPlaceTable()).filter(([id]) => ruraShown(id, been, g.me.flags)).map(([id, p]) => ({ label: p.name, value: id })); // 第108回: data/rura-places.js

const pray = helper || (g.me.spawn && MAPS[g.me.spawn.map] && !/^(tm_|sd_)/.test(g.me.spawn.map));
return pray ? [{ label: '最後に祈った場所', value: 'pray' }, ...towns] : towns;
}


errLogPopup() {
const g = this.game;
return new Promise((resolve) => {
const text = errLogText();
const back = el('div', { class: 'modal-back', style: { zIndex: 4 }, onclick: () => done() });
const ta = el('textarea', { class: 'errlog-text', readonly: true });
ta.value = text || '記録はありません（不具合は起きていません）';
const box = el('div', { class: 'win panel center-panel', style: { width: 'min(94vw, 560px)', zIndex: 5, background: 'var(--win-solid)' } },
el('div', { class: 'small gold', text: '不具合の記録（動けなくなった時などに、家族に送ってください）' }), ta);
const copy = () => {
const ok = () => toast('コピーしました。LINEなどにはりつけて送れます');
const manual = () => {
ta.focus({ preventScroll: true });
ta.select();
let r = false;
try { r = document.execCommand('copy'); } catch { /* */ }
toast(r ? 'コピーしました。LINEなどにはりつけて送れます' : '文字を長おしして、コピーしてください');
};
if (navigator.clipboard?.writeText) navigator.clipboard.writeText(ta.value).then(ok, manual);
else manual();
};
const m = new ListMenu(g.input, {
items: [{ label: 'コピーする', value: 'copy', disabled: !text }, { label: '記録を消す', value: 'clear', disabled: !text }, { label: '閉じる', value: null }],
sound: this.sfx,
back: null,
onSelect: (it) => {
if (it.value === 'copy') return copy();
if (it.value === 'clear') {
clearErrLog();
toast('記録を消しました');
}
done();
},
onCancel: () => done(),
});
box.append(m.root);
document.getElementById('ui').append(back, box);
this.popupOpen = true;
m.focus();
const done = () => {
m.blur();
back.remove();
box.remove();
this.popupOpen = false;
resolve();
};
});
}











pick(title, items, { wide = false, big = false, tapConfirm = false, list = false, cls = '', body = null, note = null, start, head = null, onSide = null, onMove = null, foot = null, onTab = null, onWide = null, preview = null, sideKeys = false } = {}) {
const g = this.game;
return new Promise((resolve) => {
const hasCancel = items.some((i) => i.value === null || i.value === 'cancel');
const back = el('div', { class: 'modal-back', style: { zIndex: 4 }, onclick: () => { this.sfx('cancel'); done(null); } });
const size = big ? {} : { width: wide ? 'min(94vw, 560px)' : 'min(86vw, 380px)' };
const box = el('div', { class: `win panel center-panel ${big ? 'big-pick' : ''} ${cls}`, style: { ...size, zIndex: 5, background: 'var(--win-solid)' } }, el('div', { class: 'small gold pick-title', text: title }));
const at = start === undefined ? -1 : items.findIndex((i) => i.value === start && !i.disabled && !i.header);
const m = new ListMenu(g.input, {
items,
cols: body ? 2 : 1,
sound: this.sfx,
back: hasCancel ? null : 'やめる',
start: at,
tapConfirm,
list,
onSide: onSide ? (d) => onSide(d, m) : null,
onTab: onTab ? (d) => onTab(d, m) : null,
onWide: onWide ? (d) => onWide(d, m) : null,
preview: preview || body || foot || null,
sideKeys,
onMove: onMove || undefined,
onSelect: (it) => done(it.value),
onCancel: () => done(null),
});
if (note?.text) box.append(el('div', { class: `pick-note ${note.cls || ''}`, text: note.text }));
if (head) box.append(head(m));
if (body) {
const nav = m.nav.bind(m);
m.nav = (a, rep) => {
if (a !== 'up' && a !== 'down') return nav(a, rep);
body.scrollTop += (a === 'up' ? -1 : 1) * Math.max(40, body.clientHeight * 0.6);
};
box.append(body);
}
box.append(m.root);
if (foot) box.append(foot);
document.getElementById('ui').append(back, box);
this.popupOpen = true;
m.focus();
const done = (v) => {
m.blur();
back.remove();
box.remove();
this.popupOpen = false;
resolve(v);
};
});
}

partyRefs(dead = false) {
const g = this.game;
const p = g.party;
const out = [];
const st = computeStats(g.me);
const fmt = (name, hp, maxHp, mp, maxMp) => `${name}　HP ${hp}/${maxHp}　MP ${mp}/${maxMp}`;
out.push({ label: fmt(g.me.name, g.me.hp, st.maxHp, g.me.mp, st.maxMp), value: 'self', hp: g.me.hp });
for (const m of p?.members || []) if (m.sid !== g.sid) out.push({ label: fmt(m.name, m.hp, m.maxHp, m.mp, m.maxMp), value: 'sid:' + m.sid, hp: m.hp });
for (const s of p?.supports || []) out.push({ label: fmt(s.name, s.hp, s.maxHp, s.mp, s.maxMp), value: 'sup:' + s.key, hp: s.hp });
for (const gu of p?.guests || []) out.push({ label: `${gu.name}　HP ${gu.hp}/${gu.maxHp}`, value: 'guest:' + gu.id, hp: gu.hp });

if (wagonHereClient(g)) for (const w of p?.wagon || []) out.push({ label: fmt(`${w.name}（馬車）`, w.hp, w.maxHp, w.mp, w.maxMp), value: 'wagon:' + w.key, hp: w.hp });
return out.map((o) => ({ ...o, disabled: dead ? o.hp > 0 : o.hp <= 0 }));
}


pickTarget(title, dead = false, opts = {}) {
return this.pick(title, [...this.partyRefs(dead), { label: 'やめる', value: null }], { cls: 'pick-target', ...opts });
}



skillsView(active, who = 'self') {
const g = this.game;
const c = this.charOf(who) || g.me;
const box = el('div', { class: 'skills-view' });
if (c.companion) box.append(el('div', { class: 'gold small', text: `${c.name}の呪文・技　MP ${c.mp}` }));
const learned = learnedAbilities(c);
const detail = el('div', { class: 'detail' });

const touch = !!g.input.touch;

const sealed = !!g.field?.map?.noSpells;
const usable = splitFieldAbilities(fieldUsableAbilities(c, { mapKind: g.field?.map?.kind, noSpells: sealed }));

const first = usable.heal.length ? 'heal' : usable.other.length ? 'other' : 'list';
const mode = SKILL_TABS.some(([k]) => k === this.skillMode) ? this.skillMode : this.skillMode === 'now' ? 'heal' : first;
if (mode !== 'fav' || this.favGrab?.who !== who) this.favGrab = null;
const go = (m) => { this.skillMode = m; this.favGrab = null; this.focusSub(this.skillsView(true, who)); };


const simple = menuSimple(g.me);

const topKeys = skillTopKeys();
const side = (d) => {
const i = Math.max(0, topKeys.indexOf(mode));
this.sfx?.('cursor');
go(topKeys[(i + d + topKeys.length) % topKeys.length]);
};

const head = el('div', { class: 'sk-head' },
el('div', { class: 'tabs' }, ...SKILL_TABS.map(([id, label]) => el('button', { class: `btn ${mode === id ? 'sel' : ''}`, text: label, onclick: () => go(id) }))),


active ? el('div', { class: 'tab-hint', text: g.input.pad?.on ? `コントローラー：L・Rでタブ・${mode === 'fav' ? PAD_GRID_HINT : '左右で1画面'}` : '◀ ▶（左右）でタブを切り替え' }) : null);
box.append(head);
if (simple) {
this.favGrab = null;
addSimpleCss();
box.classList.add('sk-simple');
head.append(el('div', { class: 'simple-note', text: SIMPLE_NOTE }));
}

if (active && typeof ResizeObserver === 'function') {
new ResizeObserver(() => { if (head.offsetHeight) box.style.setProperty('--sk-head-h', `${head.offsetHeight + 12}px`); }).observe(head);
}



const list = (items, opts = {}) => {
const f = this.skFocus;
const at = f && f.who === who && f.mode === mode ? items.findIndex((it) => !it.header && it.value === f.id) : -1;
const mv = opts.onMove;

const m = this.mkSub({
items, onSide: side, onTab: side, ...(at >= 0 ? { start: at } : {}), ...opts,
onMove: (it, i) => {
if (it && !it.header && it.value !== undefined && it.value !== 'back') this.skFocus = { who, mode, id: it.value };
mv?.(it, i);
},
});
box.append(m.root);
return m;
};
const backOnly = () => list([{ label: 'もどる', value: 'back' }], { onSelect: () => this.back() });

const rows = (rs) => {
if (active && rs.length) list(rs.map((r) => ({ html: r.html, value: r.id, cls: `sk-row ${r.cls || ''}` })), { onSelect: () => {} });
else for (const r of rs) box.append(el('div', { class: `combo-row ${r.cls || ''}`, html: r.html }));
if (active && !rs.length) backOnly();
};

const useSkill = async (id) => {
const a = abilityFor(id, c);

if (a.effect?.type === 'warp') {

const inField = ruraCastOk(g.field.mapId, g.field.me.x, g.field.me.y, g.me?.flags);
const place = inField ? await this.pick(`${a.name}：どこへ飛ぶ？`, [...this.warpChoices(), { label: 'やめる', value: null }], { list: true }) : '';
if (place !== null) {
g.net.send({ t: 'menu', action: 'cast', id, place, who });
if (place) { this.close(); return; }
}
this.reSkills(who);
return;
}

if (a.effect?.type === 'exit') {
const r = await this.menuCall({ t: 'menu', action: 'cast', id, ref: 'self', who });
if (r?.ok) return this.close();
this.reSkills(who);
return;
}
let ref = 'self';
if (a.target === 'self' && c.companion) ref = 'sup:' + c.key;
else if (a.target !== 'allies' && a.target !== 'self') ref = await this.pickTarget(`だれに${a.name}？`, a.target === 'deadAlly');
if (ref) g.net.send({ t: 'menu', action: 'cast', id, ref, who });
this.reSkills(who, 200);
};
if (mode === 'heal' || mode === 'other') {



const now = usable[mode];
const why = { mp: 'MPが足りない', dead: '死んでいる', seal: '呪文がふうじられている' };
if (!now.length) {
box.append(el('div', { class: 'muted', text: mode === 'heal' ? '今ここで使える回復の呪文・技はない。\n回復の呪文などを覚えると、ここからすぐ使える。' : '今ここで使える回復以外の呪文・技はない。\nルーラは外で、リレミトはダンジョンの中で使える。' }));
if (active) backOnly();
return box;
}
if (!active) {
for (const x of now) box.append(el('div', { class: 'sk-mini' }, el('span', { class: x.ok ? 'nm' : 'nm muted', text: abilityFor(x.id, c).name }), el('span', { class: 'muted small', text: `　MP${x.cost}　${skillBrief(abilityFor(x.id, c))}` })));
return box;
}
const showNow = (it) => {
const x = now.find((n) => n.id === it?.value);
detail.textContent = x ? `${abilityDetail(x.id, c)}${x.ok ? '' : `\n（${why[x.why]}）`}${touch ? '\n▶もう一度タップで「使う・お気に入り」' : ''}` : '';
};


const m = list(now.map((x) => {
const a = abilityFor(x.id, c);
const tt = targetTag(a);
const hid = this.cmdHidden(c, x.id);
return {
html: `${esc(a.name)}${tt ? `<span class="tag tgt t-${a.target}">${tt}</span>` : ''}${x.ok ? '' : `<span class="tag muted">${why[x.why]}</span>`}${hid ? '<span class="tag cmdhide">使わない</span>' : ''}<span class="sk-desc">${esc(skillBrief(a))}</span>`,
right: `MP${x.cost}`,
rightCls: x.ok ? '' : 'dis',
value: x.id,
cls: `k-${abilityRole(a)} sk${x.ok ? '' : ' dis'}`,
};
}), {
tapConfirm: touch,
onMove: showNow,
onSelect: async (it) => {
const x = now.find((n) => n.id === it.value);
this.sub.blur();
const act = await this.skillAsk(c, it.value, { use: { ok: !!x?.ok, why: why[x?.why] || '今は使えない' } });
if (act === 'use') return useSkill(it.value);
const did = await this.doSkillAct(c, who, it.value, act);
this.reSkills(who, did === 'cmd' ? 200 : 0);
},
});
showNow(m.current);
box.append(el('div', { class: 'small muted', text: `${c.name}のMP ${c.mp}　選ぶと「使う」「お気に入り」などを選べる` }), detail);
if (sealed) box.append(el('div', { class: 'small gold', text: 'ここでは呪文がふうじられている。特技と道具は使える。' }));
return box;
}
if (mode === 'combo') {


const known = new Set(learned);
const shown = hiraOfJob(c);

const order = sortByStdPower(shown).sort((x, y) => (known.has(y) ? 1 : 0) - (known.has(x) ? 1 : 0));

if (order.some((id) => !known.has(id))) box.append(el('div', { class: 'hira-legend', html: HIRA_LEGEND_HTML }));
rows(order.map((id) => {
const a = abilityFor(id, c);
const whoText = a.kind === 'combo' ? `掛け合わせ技（${comboJobNames(id, c).join('・')}とその超級職）` : '';
const r = hiraRow(c, id, known, { whoText, brief: skillBrief(a) });
return { id, cls: r.cls, html: r.html };
}));
const jobName = jobLabel(c.job, c);
if (!order.length) box.append(el('div', { class: 'muted', text: jobName ? `${jobName}でひらめく技はない。` : 'ひらめく技はない。' }));
box.append(el('div', { class: 'detail', text: `${c.name}の今の職業（${jobName || 'なし'}）でひらめく技だけ出している。ほかの職業の技は、その職業についた時に出る。\n書いてある回数を超えると、その技を使ったしゅんかんに、ひらめくことがある。神殿の「ひらめきの賢者」がヒントを教えてくれる。` }));
return box;
}
if (mode === 'fav') {



const favs = (c.favorites || []).filter((id) => abilityFor(id, c) && learned.includes(id));
const secs = FAV_SECS.map(([k, label]) => ({ k, label, ids: favs.filter((id) => (favSection(abilityFor(id, c)) || 'skill') === k) })).filter((x) => x.ids.length);
const cols = battleDensityPref() === 3 ? 3 : 2;
const gr = this.favGrab;
if (gr) {
const sec = secs.find((x) => x.k === gr.sec);

if (!sec || sec.ids.length !== gr.orig.length || !sec.ids.every((id) => gr.orig.includes(id))) this.favGrab = null;
else sec.ids = gr.ids;
}
const grab = this.favGrab;


if (!c.species) box.append(el('div', { class: 'fav-count' }, el('span', { class: 'fc-job', text: `${jobLabel(c.job, c) || ''}のお気に入り` }), ` 呪文 ${favCount(favs, 'spell')}/${FAV_MAX}個・技 ${favCount(favs, 'skill')}/${FAV_MAX}個`, el('div', { class: 'small muted', text: '転職すると、その職業のお気に入りになる。' })));
if (!favs.length) box.append(el('div', { class: 'muted', text: 'まだお気に入りはない。「覚えた技」で技を選んで「お気に入りに入れる」を選ぼう。' }));
if (active && favs.length) {
const items = [];
for (const sec of secs) {
items.push({ header: true, label: sec.label, cls: 'fav-h' });
for (const id of sec.ids) {
const a = abilityFor(id, c);
const elm = a.effect?.element;
const held = grab && grab.sec === sec.k && grab.ids[grab.pos] === id;
const hid = this.cmdHidden(c, id);
items.push({
html: `${ELEMENT_NAMES[elm] ? `<span class="elem e-${elm}">${ELEMENT_NAMES[elm]}</span>` : ''}${esc(a.name)}${held ? '<span class="tag gold">つかんでいる</span>' : ''}`,
right: a.effect?.type === 'mahouken' ? '▶' : `${mpCost(c, id)}`,
value: id,
sec: sec.k,
cls: `k-${abilityRole(a)} fav${held ? ' grab' : ''}${grab && grab.sec !== sec.k ? ' dim' : ''}${hid ? ' cmd-off' : ''}`,
});
}
}

if (!grab && !simple) items.push({ label: FAV_AUTO_LABEL, value: '__auto', cls: 'fav-auto', disabled: favIsAuto(favs) });
const at = grab ? items.findIndex((it) => it.value === grab.ids[grab.pos]) : -1;

const redo = () => {
const top = this.main.scrollTop;
this.focusSub(this.skillsView(true, who));
this.main.scrollTop = top;
this.sub?.scrollToSel();
};
const endGrab = (ok) => {
const gg = this.favGrab;
this.favGrab = null;

this.favFocusId = gg ? gg.ids[gg.pos] : null;
if (ok && gg && gg.ids.some((id, i) => id !== gg.orig[i])) {
this.sendFavOrder(c, who, mergeSectionOrder(c.favorites || [], gg.orig, gg.ids));
this.sfx('confirm');
} else this.sfx(ok ? 'confirm' : 'cancel');
redo();
};
const moveGrab = (dir) => {
const gg = this.favGrab;
const r = gg && moveInGrid(gg.ids, gg.pos, dir, cols);
if (!r) { this.sfx('buzz'); return; }
gg.ids = r.ids;
gg.pos = r.pos;
this.sfx('cursor');
redo();
};

const info = el('div', { class: 'fav-info' });
const showInfo = (id) => {
info.innerHTML = '';
if (id === '__auto') {
info.append(el('div', { class: 'fi-h', text: FAV_AUTO_LABEL }), el('div', { class: 'fi-d', text: FAV_AUTO_INFO }));
return;
}
const x = id && skillCardInfo(id, c);
if (!x) return;
const hid = this.cmdHidden(c, id);
info.append(
el('div', { class: 'fi-h' }, x.head, hid ? el('span', { class: 'fi-t', text: '使わない技' }) : null),
x.pow ? el('div', { class: 'fi-p', text: x.pow }) : null,
el('div', { class: 'fi-d', text: [x.desc, x.warn].filter(Boolean).join('') }),
);
};
const m = list(items, grab ? {
start: at,
onSide: null,
onTab: null,

onSelect: (it) => {
const gg = this.favGrab;
if (!gg) return;
const j = gg.ids.indexOf(it.value);
if (j === gg.pos) return endGrab(true);
if (j < 0) { this.sfx('buzz'); return redo(); }
const ids = gg.ids.slice();
[ids[gg.pos], ids[j]] = [ids[j], ids[gg.pos]];
gg.ids = ids;
gg.pos = j;
this.sfx('cursor');
redo();
},
onCancel: () => endGrab(false),
} : {
...(this.favFocusId ? { start: items.findIndex((it) => it.value === this.favFocusId) } : {}),

tapConfirm: touch,
onMove: (it) => showInfo(it?.value),
onSelect: async (it) => {

if (it.value === '__auto') {
const ids = favAutoOrder(c.favorites || []);
this.favFocusId = null;
this.sendFavOrder(c, who, ids);
this.sfx('confirm');
return redo();
}
this.sub.blur();


const op = await this.skillAsk(c, it.value, { pre: [{ label: '動かす', value: 'move' }] });
if (op === 'move') {
const sec = secs.find((x) => x.k === it.sec);
this.favGrab = { who, sec: sec.k, orig: sec.ids.slice(), ids: sec.ids.slice(), pos: sec.ids.indexOf(it.value) };
return redo();
}

this.favFocusId = op === 'remove' ? null : it.value;
const did = await this.doSkillAct(c, who, it.value, op);
this.reSkills(who, did === 'cmd' ? 200 : 0);
},
});
this.favFocusId = null;
m.root.classList.add('fav-grid');
m.root.style.setProperty('--fcols', String(cols));

if (!grab) this.stickInfo(box, info);
showInfo(grab ? grab.ids[grab.pos] : m.current?.value);
box.append(info);
if (grab) {

m.nav = (a) => {
if (a === 'a') return endGrab(true);
if (a === 'b') return endGrab(false);
if (['up', 'down', 'left', 'right'].includes(a)) moveGrab(a);
};
box.classList.add('fav-grabbing');

if (touch) {
const kb = (text, aria, fn, cls = '') => el('button', { class: `btn ${cls}`, text, 'aria-label': aria, onclick: (e) => { e.stopPropagation(); fn(); } });
box.append(el('div', { class: 'fav-grab-bar' },
el('div', { class: 'fg-cross' }, kb('▲', '上へ', () => moveGrab('up'), 'fg-up'), kb('◀', '左へ', () => moveGrab('left'), 'fg-left'), kb('▶', '右へ', () => moveGrab('right'), 'fg-right'), kb('▼', '下へ', () => moveGrab('down'), 'fg-down')),
el('div', { class: 'fg-ab' }, kb('置く', 'ここに置く', () => endGrab(true), 'gold'), kb('やめる', 'やめる', () => endGrab(false)))));
}
}
box.append(el('div', { class: grab ? 'small muted' : 'detail', text: grab
? `「${abilityFor(grab.ids[grab.pos], c).name}」をつかんでいる。${touch ? '▲▼◀▶で動かして「置く」。ほかの技をタップすると、そこと入れ替わる。' : '十字キーで動かして、決定でおく。Bでやめる（元にもどる）。'}`
: simple ? '戦いで呪文・特技を開くと、初めにこの並びで出る（呪文・技の二つに分かれる）。選ぶと「お気に入りからはずす」を選べる。'
: '戦いで呪文・特技を開くと、初めにこの並びで出る（呪文・技の二つに分かれる。戦いの中でも並び替えられる）。選ぶと「動かす」「外す」「使わない」を選べる。動かすと、つかんだ技を十字キーで動かせる。新しく入れた技は、お任せの並びで近い場所に入る。' }));
} else if (favs.length) {
for (const sec of secs) box.append(el('div', { class: 'small', text: `${sec.label}：${sec.ids.map((id) => abilityFor(id, c).name).join('、')}` }));
box.append(el('div', { class: 'detail', text: '戦いで呪文・特技を開くと、初めにこの順で出る。' }));
} else if (active) backOnly();
return box;
}
if (mode === 'dual') {


addDualCss();
const focus = this.partyFocus(c);
const shownDual = DUAL_ORDER.filter((id) => dualKnown(c, id) || dualKnown(g.me, id) || dualRelated(id, focus.jobs, focus.skills));
const hiddenDual = DUAL_ORDER.length - shownDual.length;

shownDual.sort((x, y) => DUAL_TECHS[x].need.length - DUAL_TECHS[y].need.length);

const mates = [g.me, ...(g.party?.members || []), ...(g.party?.supports || [])];

const team = this.dualTeam(c);
rows(shownDual.map((id) => {
const t = dualForView(id, c, mates);
const n = t.need.length;

const known = dualKnown(c, id) || dualKnown(g.me, id);
return {
id, cls: `dual-row n${n}${known ? '' : ' unknown'}`,
html: `<span class="nm dual-nm">${esc(t.name)}</span><span class="ln">${esc(`${n}人技・MP ${t.mp.join('＋')}・${dualMateText(dualMateNames(id, team.me, team.mates))}`)}</span><span class="ln muted">${known ? esc(t.desc) : '効果は？？？（一度使うと分かる。まだ使っていない）'}</span>`,
};
}));
if (!shownDual.length) box.append(el('div', { class: 'muted', text: '今のパーティーで出せそうな合体技は、まだない。' }));
box.append(el('div', { class: 'detail', text: (hiddenDual > 0 ? `今のパーティーの職業に関係する合体技だけ出している（ほかにあと${hiddenDual}こ）。\n` : '') + '合体技は、2人・3人・4人で一緒に出す技。出せるかは、今ついている職業で決まる。出す人みんなの番を使う。自分のゲージがたまった時に「合体技」から選んでおく。一緒に出す仲間のゲージがたまっていればすぐ、まだの時は「予約」して、みんなのゲージがたまった時に一緒に出す（先にたまった仲間は、ほかの仲間を待つ）。\n予約で待っている間にダメージを受けると、その人のゲージは半分からやり直し。どんな効果かは、一度使うまで分からない。家族のキャラと出す時は、相手の画面に「参加する？」と出る。' }));
return box;
}

const order = sortByStdPower(learned);
if (!order.length) {
box.append(el('div', { class: 'muted', text: 'まだ何も覚えていない。' }));
if (active) backOnly();
return box;
}
if (!active) {
for (const id of order.slice(0, 12)) box.append(el('div', { class: 'sk-mini' }, el('span', { class: 'nm', text: abilityFor(id, c).name }), el('span', { class: 'muted small', text: `　${skillBrief(abilityFor(id, c))}` })));
if (learned.length > 12) box.append(el('div', { class: 'small muted', text: `ほか${learned.length - 12}こ` }));
box.append(el('div', { class: 'detail', text: '今の職業以外で覚えた技も、同じ威力・同じMPで使える。' }));
return box;
}





const pref = this.learnPref();
const view = 'kind';

const groups = simple ? simpleLearnGroups(learned, c.species ? null : c.job, (id) => abilityFor(id, c)) : [];
const tabs = simple ? [{ key: 'simple', id: 'simple', label: '', ids: groups.flatMap((gr) => gr.ids) }]
: learnedKindTabs(learned, { abs: (id) => abilityFor(id, c), job: c.job });
const cur = simple ? tabs[0] : pickLearnTab(tabs, pref.tab?.[view]);
const cols = !simple && battleDensityPref() === 3 ? 3 : 2;
const goTab = (t) => {
if (!t || t.key === cur.key) return;
const p = this.learnPref();
p.tab = { ...(p.tab || {}), [view]: t.key };
this.saveLearnPref(p);
this.sfx('cursor');
this.reSkills(who);
};
const chip = (text, on, fn, cls = '', dis = false) => el('button', { class: `btn ${on ? 'sel' : ''} ${cls}`, text, disabled: dis, onclick: (e) => { e.stopPropagation(); fn(); } });



head.classList.add('lv-head');
head.querySelector('.tab-hint')?.remove();

if (!simple) head.append(el('div', { class: 'lv-bar' },
el('div', { class: 'lv-secs' }, ...LEARN_SECS.map(([k, label]) => {
const first = tabs.find((t) => t.sec === k);
return chip(label, cur.sec === k, () => goTab(first), 'lv-s', !first);
}))));
const subs = tabs.filter((t) => t.sec === cur.sec);
if (!simple) {
const subBar = el('div', { class: 'tabs lv-tabs' }, ...subs.map((t) => chip(t.label, t.key === cur.key, () => goTab(t), `lv-t${t.id === 'job' ? ' now' : ''}`)));
head.append(subBar);





if (g.input.pad?.on) head.append(el('div', { class: 'tab-hint pad-hint', text: `コントローラー：L・Rで上のタブ・L2・R2で種類・${PAD_GRID_HINT}` }));
else if (!touch) head.append(el('div', { class: 'tab-hint', text: 'L・R（Q・E）で種類・◀ ▶（左右のはし）で上のタブを切り替え' }));

requestAnimationFrame(() => subBar.querySelector('.btn.sel')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }));
} else if (g.input.pad?.on) head.append(el('div', { class: 'tab-hint pad-hint', text: `今の職業の技が先（強い技が上）・L・Rで上のタブ・${PAD_GRID_HINT}` }));
else if (!touch) head.append(el('div', { class: 'tab-hint', text: '今の職業の技が先（強い技が上）・◀ ▶（左右のはし）で上のタブを切り替え' }));

const favSet = new Set(c.favorites || []);
const row = (id) => {
const a = abilityFor(id, c);
const elm = a.effect?.element;
const locked = a.kind === 'combo' && !comboAllowed(c, id);
const hid = this.cmdHideable(a) && this.cmdHidden(c, id);
return {
html: `${favSet.has(id) ? '<span class="favmk">★</span>' : ''}${hid ? '<span class="tag cmdhide">使わない</span>' : ''}${ELEMENT_NAMES[elm] ? `<span class="elem e-${elm}">${ELEMENT_NAMES[elm]}</span>` : ''}${esc(a.name)}`,
right: a.effect?.type === 'mahouken' ? '' : `${mpCost(c, id)}`,
value: id,
cls: `k-${abilityRole(a)} fav${hid ? ' cmd-off' : ''}${locked ? ' dis' : ''}`,
};
};

const items = simple
? groups.flatMap((gr) => [...(gr.label ? [{ header: true, label: gr.label, cls: 'fav-h' }] : []), ...gr.ids.map(row)])
: cur.ids.map(row);

const info = el('div', { class: 'fav-info lv-info' });
const showInfo = (it) => {
info.innerHTML = '';
const id = it?.value;
const x = id && skillCardInfo(id, c);
if (!x) return;
const a = abilityFor(id, c);
const locked = a.kind === 'combo' && !comboAllowed(c, id);
const hid = this.cmdHideable(a) && this.cmdHidden(c, id);
info.append(
el('div', { class: 'fi-h' }, x.head, favSet.has(id) ? el('span', { class: 'fi-t gold', text: '★お気に入り' }) : null, hid ? el('span', { class: 'fi-t', text: '使わない技' }) : null),
x.pow ? el('div', { class: 'fi-p', text: x.pow }) : null,
el('div', { class: 'fi-d', text: [x.desc, x.warn, locked ? '⚠掛け合わせ技（上級職で使える）' : ''].filter(Boolean).join('') }),
...(touch ? [el('div', { class: 'fi-l', text: '▶もう一度タップで「使う・お気に入り」' })] : []),
);
};
const m = list(items, {
tapConfirm: touch,
onMove: showInfo,

...(simple ? {} : {
onLR: (d) => goTab(nextLearnTab(tabs, cur.key, d)),

onWide: (d) => goTab(nextLearnTab(tabs, cur.key, d)),
}),
onSelect: async (it) => {
const a = abilityFor(it.value, c);
const locked = a.kind === 'combo' && !comboAllowed(c, it.value);
this.sub.blur();

const act = await this.skillAsk(c, it.value, { use: a.field && !locked ? { ok: true } : null });
const did = await this.doSkillAct(c, who, it.value, act);
if (did) return this.reSkills(who, did === 'cmd' ? 200 : 0);
if (act !== 'use') return this.reSkills(who);
await useSkill(it.value);
},
});
m.root.classList.add('fav-grid', 'learn-grid');
m.root.style.setProperty('--fcols', String(cols));
this.stickInfo(box, info);
showInfo(m.current);
box.append(info, el('div', { class: 'small muted', text: simple
? '今の職業の技が先で、その中は強い技が上。選ぶと「使う」「お気に入り」を選べる。★…お気に入り'
: '選ぶと「使う」「お気に入り」「使わない」を選べる。★…お気に入り　使わない…戦いで使わない技（オートでも、自分で選ぶ時も出ない）' }));
return box;
}


stickInfo(box, info) {
box.classList.add('sticky-info');
info.classList.add('lv-info');

const pb = this.main ? parseFloat(getComputedStyle(this.main).paddingBottom) || 0 : 0;
if (pb > 0) info.style.bottom = `${-pb}px`;
if (typeof ResizeObserver === 'function') {
new ResizeObserver(() => { if (info.offsetHeight) box.style.setProperty('--sk-info-h', `${info.offsetHeight + 12}px`); }).observe(info);
}
}


reSkills(who, delay = 0) {
const run = () => {
if (!this.root) return;
const top = this.main.scrollTop;
this.focusSub(this.skillsView(true, who));
this.main.scrollTop = top;
this.sub?.scrollToSel();
};
if (delay) setTimeout(run, delay);
else run();
}



learnPref() {
try {
const v = JSON.parse(localStorage.getItem('kizuna_learnview') || '{}');
if (!v || typeof v !== 'object') return {};
if ('view' in v || v.tab?.job !== undefined) {
delete v.view;
if (v.tab && typeof v.tab === 'object') delete v.tab.job;
this.saveLearnPref(v);
}
return v;
} catch { return {}; }
}

saveLearnPref(v) {
try { localStorage.setItem('kizuna_learnview', JSON.stringify(v)); } catch { /* */ }
}


sendFavOrder(c, who, ids) {
const list = Array.isArray(c.favorites) ? c.favorites : (c.favorites = []);
list.splice(0, list.length, ...ids);
this.game.net.send({ t: 'menu', action: 'favorite', who: who || 'self', op: 'order', ids });
}









sendFav(c, who, id, op) {
const r = favApply(c.favorites, id, op, new Set(learnedAbilities(c)));
if (!r.ok) {
if (r.full) {
toast(favFullText(id));
this.sfx('buzz');
}
return Promise.resolve(false);
}
const list = Array.isArray(c.favorites) ? c.favorites : (c.favorites = []);
list.splice(0, list.length, ...r.list);
return this.menuCall({ t: 'menu', action: 'favorite', who: who || 'self', id, op }).then((res) => (res ? !!res.ok : true));
}



cmdHideable(a) {
return !!a && !a.fieldOnly && !a.hidden && a.kind !== 'bond';
}


cmdHidden(c, id) {
const off = cmdOffList(c);
if (!off.length) return false;
if (off.includes(id)) return true;
const nm = abilityFor(id, c)?.name;
return !!nm && off.some((x) => abilityFor(x, c)?.name === nm);
}


toggleCmdOff(c, who, id) {
const key = who || 'self';
const hide = !this.cmdHidden(c, id);
const nm = abilityFor(id, c)?.name;
const same = learnedAbilities(c).filter((x) => x === id || abilityFor(x, c)?.name === nm);
const cur = cmdOffList(c);
this.setOffLocal(key, 'cmdOff', hide ? [...new Set([...cur, ...same])] : cur.filter((x) => !same.includes(x)));
this.game.net.send({ t: 'menu', action: 'autoSkill', key, id, op: hide ? 'off' : 'on' });
return hide;
}



setOffLocal(key, field, list) {
const g = this.game;
const src = key === 'self' ? g.me : [...(g.party?.supports || []), ...(g.party?.wagon || [])].find((x) => x.key === key && x.owner === g.me.id);
if (!src) return;
src.autoOff = list.slice();
src.cmdOff = list.slice();
}





skillAsk(c, id, { use = null, pre = [] } = {}) {
const a = abilityFor(id, c);
const fav = (c.favorites || []).includes(id);
const hidden = this.cmdHidden(c, id);


const full = !c.species && !fav && favFull(c.favorites, new Set(learnedAbilities(c)), id);


const simple = menuSimple(this.game.me);
const items = [];
if (use) items.push(use.ok ? { label: '使う', value: 'use' } : { label: `使う（${use.why}）`, value: 'use', disabled: true });
if (!simple) items.push(...pre);
if (full) items.push({ label: `★ お気に入りに入れる（${favGroup(id) === 'spell' ? '呪文' : '技'}は${FAV_MAX}個でいっぱい）`, value: 'add', disabled: true });
else if (!c.species) items.push({ label: fav ? 'お気に入りからはずす' : '★ お気に入りに入れる', value: fav ? 'remove' : 'add' });

if (!simple && this.cmdHideable(a)) items.push({ label: hidden ? '戦いで使う' : '戦いで使わない', value: 'cmd' });
items.push({ label: 'やめる', value: null });
const note = [full ? favFullText(id) : '', hidden ? (simple ? '今は、戦いで使わない技にしている（詳しい表示で変えられる）。' : '今は、戦いで使わない技にしている（オートでも、自分で選ぶ時も出ない）。') : ''].filter(Boolean).join('\n');
return this.pick(a.name, items, note ? { note: { text: note, cls: 'muted' } } : {});
}


async doSkillAct(c, who, id, act) {
if (act === 'add' || act === 'remove') {
await this.sendFav(c, who, id, act);
return 'fav';
}
if (act === 'cmd') {
this.toggleCmdOff(c, who, id);
return 'cmd';
}
return false;
}


equipView(active, who = 'self') {
const g = this.game;
const c = this.charOf(who) || g.me;
const box = el('div');
const detail = el('div', { class: 'detail' });
const st = computeStats(c);
const stats = el('div', { class: 'small', text: `攻撃 ${st.atk}　守備 ${st.dfn}　素早さ ${st.agi}　魔力 ${st.mag}　回復 ${st.heal}` });
const mons = this.myMates().filter((x) => x.species).map((x) => ({ name: x.name, species: x.species }));

const slots = c.species ? SLOTS.filter((sl) => monsterSlots(c.species).includes(sl) || c.equip?.[sl]) : SLOTS;

const fxTag = (id) => { const f = id ? [fxShort(fxListOf(c, id)), r88Short(id)].filter(Boolean).join('・') : ''; return f ? `<span class="muted small">［${esc(f)}］</span>` : ''; };
const items = slots.map((sl) => ({ label: `${SLOT_NAMES[sl]}：${c.equip?.[sl] ? ITEMS[c.equip[sl]].name : 'なし'}`, html: `${SLOT_NAMES[sl]}：${c.equip?.[sl] ? rareNameHtml(c.equip[sl]) + fxTag(c.equip[sl]) : 'なし'}`, value: sl }));


items.push({ label: 'さいきょう装備', value: '__best' });

const shapeSrc = shapeSource(c, g.me);
if (shapeSrc) items.push({ label: `形を変える（${ITEMS[shapeSrc].name.split('・')[0]}）`, value: '__shape' });

if (!c.species) items.push({ label: '見た目装備', value: '__look' });
if (c.companion) box.append(el('div', { class: 'gold small', text: `${c.name}の装備` }));

const gear = c.species ? el('div', { class: 'small muted', text: `装備できる物: ${gearText(c.species)}` }) : null;
if (!active) {
for (const it of items) box.append(el('div', { text: it.label }));
box.append(stats, ...(gear ? [gear] : []));
return box;
}
const m = this.mkSub({
items,
onMove: (it) => {
if (it.value === '__best') detail.textContent = '袋の中から、攻撃力・守備力が一番上がる武器・よろい・たて・かぶとを選ぶ（アクセサリーはそのまま）\n何が何に変わるかを見てから、決められる';
else if (it.value === '__look') detail.textContent = LOOK_HELP;
else if (it.value === '__shape') detail.textContent = '武器の形を変える。その職業が持てる形だけ選べる（鍛えた回数・わくの効果はそのまま）';
else {
const eid = c.equip?.[it.value];

const fl = eid ? fxListOf(c, eid) : [];
detail.textContent = eid ? `E ${ITEMS[eid].name}（装備している）${fl.length ? `\nわくの効果：${fl.map((x) => fxText(x.k, x.v)).join('・')}` : ''}\n${itemDetail(eid, mons, c)}` : '';
}
},
onSelect: async (it) => {
const slot = it.value;
if (slot === '__look') return this.pushView(() => this.lookView(who));
if (slot === '__shape') {
this.sub.blur();
const done = await this.shapeAsk(c, who);
setTimeout(() => this.redraw(), done ? 250 : 0);
return;
}
if (slot === '__best') {

this.sub.blur();
const done = await this.bestEquipAsk(who);
setTimeout(() => this.redraw(), done ? 250 : 0);
return;
}
this.sub.blur();
const changed = await this.pickGear(c, who, slot);

setTimeout(() => this.redraw(), changed ? 200 : 0);
},
});
box.append(m.root, stats, ...(gear ? [gear] : []), detail);
return box;
}


async shapeAsk(c, who) {
const src = shapeSource(c, this.game.me);
if (!src) return false;
const cur = ITEMS[src];
const worn = c.equip?.weapon === src;
const rows = shapeForms(src).map((f) => {
const nid = shapeTarget(src, f);
const it = ITEMS[f];
const can = !!nid && canEquipChar(c, nid);
const now = worn && f === (cur.base || src);
const cat = it.formCat ? `${it.formCat}・${WEAPON_CAT_NAMES[it.cat]}と同じ` : WEAPON_CAT_NAMES[it.cat] || '';
return { label: `${it.form}（${cat}）${now ? '　今の形' : can ? '' : '　持てない'}`, value: f, disabled: now || !can };
});
rows.push({ label: 'やめる', value: null });
const note = { text: worn ? `今：${cur.name}` : `袋の${cur.name}を、選んだ形にして装備する`, cls: 'muted' };
const pick = await this.pick(`${cur.name.split('・')[0]}の形を変える`, rows, { note });
if (!pick) return false;
const r = await this.menuCall({ t: 'menu', action: 'shapeShift', who, to: pick });
return !!r?.ok;
}






async pickGear(c, who, slot) {
const g = this.game;
const cur = c.equip?.[slot] || null;
const before = computeStats(c);
const changes = (id) => statChanges(before, computeStats({ ...c, equip: { ...(c.equip || {}), [slot]: id } }));

const own = (id) => gearOwnStats(c, slot, id);


const row = (nameHtml, tag, id, rec = false, baseUp = false) => `<span class="eq-nm">${nameHtml}${tag ? `<span class="tag eq-tag">${esc(tag)}</span>` : ''}${rec ? '<span class="tag eq-rec">おすすめ</span>' : ''}${baseUp ? '<span class="tag eq-baseup">もとが強い</span>' : ''}</span><span class="eq-sc">${gearRowHtml(own(id), changes(id), id && hasBoost(c, id) ? gearOwnBase(c, slot, id) : null)}</span>`;

const others = this.teamChars().filter((m) => m.key !== who);
const nameOf = (key) => others.find((m) => m.key === key)?.char.name || '';
const choices = gearChoices(c, slot, g.me, others);

const curScore = gearScore(c, slot, cur);
const recs = new Set(sortGearChoices(choices, 'power').filter((x) => !x.from && x.id !== cur && x.score > curScore).slice(0, 3).map((x) => x.id));
const baseUp = new Set(choices.filter((x) => x.id !== cur && x.score <= curScore && baseStronger(c, slot, cur, x.id)).map((x) => x.id));
let mode = gearSortPref();
const rows = () => {
const opts = sortGearChoices(choices, mode).map((x) => (x.from
? { html: row(rareNameHtml(x.id), `${nameOf(x.from)}が装備中`, x.id, false, baseUp.has(x.id)), value: `swap:${x.from}`, cls: 'eq-opt eq-swap' }
: { html: row(rareNameHtml(x.id), x.n > 1 ? `×${x.n}` : '', x.id, recs.has(x.id), baseUp.has(x.id)), value: x.id, cls: 'eq-opt' }));
if (!opts.length) opts.push({ header: true, label: '装備できる物を持っていない', cls: 'eq-none' });
if (cur) opts.push({ html: row(esc('外す'), '', null), value: '__off', cls: 'eq-opt' });
opts.push({ label: 'やめる', value: null });
return opts;
};

const keys = Object.keys(GEAR_SORTS);
let chips = null;
const setMode = (k, m) => {
if (!GEAR_SORTS[k] || k === mode) return;
mode = k;
setGearSortPref(k);
this.sfx('cursor');
for (const b of chips?.querySelectorAll('.btn') || []) b.classList.toggle('on', b.dataset.k === mode);
m.setItems(rows(), false);
m.root.scrollTop = 0;

onMove(m.current);
};
const head = choices.length > 1 ? (m) => (chips = el('div', { class: 'tabs sort-tabs gear-sort' },
el('span', { class: 'small muted', text: '並び' }),
...keys.map((k) => el('button', { class: `btn ${k === mode ? 'on' : ''}`, 'data-k': k, text: GEAR_SORTS[k], onclick: (e) => { e.stopPropagation(); setMode(k, m); } })),


g.input.pad?.on ? el('span', { class: 'tab-hint', text: 'L・Rで切り替え' }) : !g.input.touch || g.input.padOn ? el('span', { class: 'tab-hint', text: '◀▶で切り替え' }) : null)) : null;
const onSide = head ? (d, m) => setMode(keys[(keys.indexOf(mode) + d + keys.length) % keys.length], m) : null;



const foot = el('div', { class: 'eq-compare', 'data-preview': '' });
let eqcView = 0;
let lastIt = null;
const onMove = (it) => {
lastIt = it;
const v = it?.value;
const id = typeof v === 'string' && v.startsWith('swap:') ? others.find((x) => `swap:${x.key}` === v)?.char.equip?.[slot] : v === '__off' ? null : v;
const top = foot.scrollTop;
foot.innerHTML = equipCompareHtml(c, slot, cur, v === null || v === undefined ? undefined : v === '__off' ? null : id && ITEMS[id] ? id : undefined, EQC_VIEWS[eqcView][0]);
if (g.input.pad?.on) foot.insertAdjacentHTML('beforeend', `<div class="eqc-view">L2・R2：らん（${EQC_VIEWS.map(([, n], i) => (i === eqcView ? `<b>${n}</b>` : n)).join('・')}）／右スティック：上下</div>`);
foot.scrollTop = top;
};
const onWide = (d) => {
eqcView = (eqcView + d + EQC_VIEWS.length) % EQC_VIEWS.length;
this.sfx('cursor');
onMove(lastIt);
};

const touch = !!g.input.touch;
const title = `${c.companion ? c.name + 'の' : ''}${SLOT_NAMES[slot]}を選ぶ（今：${cur ? ITEMS[cur].name : 'なし'}）`;
const pick = await this.pick(title, rows(), { wide: true, big: true, tapConfirm: touch, list: true, note: touch ? { text: 'タップで比べる・もう一度タップで装備', cls: 'info' } : null, cls: 'eq-pick', head, onSide, onTab: onSide, onWide, preview: foot, onMove, foot });
if (!pick) return false;
if (pick === '__off') {
g.net.send({ t: 'menu', action: 'unequip', slot, who });
return true;
}
if (pick.startsWith('swap:')) {
const m = others.find((x) => `swap:${x.key}` === pick);
const id = m?.char.equip?.[slot];
if (!id) return false;

const back = !!cur && canEquipChar(m.char, cur);
const body = el('div', { class: 'eq-swap-body' },
el('div', { text: `${c.name}：${cur ? ITEMS[cur].name : 'なし'} → ${ITEMS[id].name}` }),
el('div', { text: `${m.char.name}：${ITEMS[id].name} → ${back ? ITEMS[cur].name : 'なし'}` }),
...(cur && !back ? [el('div', { class: 'muted small', text: `（${ITEMS[cur].name}は${m.char.name}には装備できないので、袋にしまう）` })] : []));
const ok = await this.pick(`${m.char.name}が装備している。\n装備を入れ替える？`, [{ label: 'はい', value: 'yes' }, { label: 'いいえ', value: null }], { body, cls: 'eq-swap-pop' });
if (ok !== 'yes') return false;
g.net.send({ t: 'menu', action: 'swapEquip', slot, who, from: m.key });
return true;
}
g.net.send({ t: 'menu', action: 'equip', id: pick, who });
return true;
}



lookView(who = 'self') {
const g = this.game;
const c = this.charOf(who) || g.me;
const box = el('div', { class: 'look-view' });
box.append(el('div', { class: 'gold small', text: `${c.name}の見た目装備` }), this.lookPreview(c, shownEquip(c)));
const items = LOOK_SLOTS.map((sl) => ({ html: `<span class="muted">${SLOT_NAMES[sl]}：</span>${esc(this.lookName(c, sl))}`, value: sl }));
items.push({ label: '全部今の装備と同じにする', value: '__reset', disabled: !c.lookEquip });
const detail = el('div', { class: 'detail', text: LOOK_HELP });
const m = this.mkSub({
items,
onMove: (it) => { detail.textContent = it.value === '__reset' ? '見た目を、全部本当の装備と同じにもどす' : LOOK_HELP; },
onSelect: async (it) => {
this.sub.blur();
if (it.value === '__reset') await this.menuCall({ t: 'menu', action: 'lookEquip', who, slot: 'all', id: null });
else await this.pickLook(c, who, it.value);

this.redraw();
},
});
box.append(m.root, detail);
return box;
}


lookName(c, slot) {
const v = c.lookEquip?.[slot];
if (v === LOOK_NONE) return '装備なし';
if (v && ITEMS[v]?.type === slot) return ITEMS[v].name;
const real = c.equip?.[slot];
return `今の装備と同じ（${real ? ITEMS[real].name : 'なし'}）`;
}


lookPreview(c, eq, cls = '') {
const live = this.lookLive || (this.lookLive = heroPreview(64));
const row = el('div', { class: `look-pv ${cls}` });
for (const dir of ['down', 'left']) {
const cv = el('canvas', { class: 'look-big hero-cv', width: PREVIEW_W, height: PREVIEW_H });
const x = cv.getContext('2d');
x.imageSmoothingEnabled = false;
const draw = () => { x.clearRect(0, 0, PREVIEW_W, PREVIEW_H); live.draw(x, { look: c.look, job: c.job, eq, dir }); };
draw();
row.append(cv);

const timer = setInterval(() => { if (cv.isConnected) draw(); else clearInterval(timer); }, 60);
}
return row;
}



async pickLook(c, who, slot) {
const g = this.game;
const ids = lookChoices(slot, g.me, this.teamChars().map((m) => m.char));
const v0 = c.lookEquip?.[slot];
const cur = v0 === LOOK_NONE ? LOOK_NONE : v0 && ITEMS[v0]?.type === slot ? v0 : 'same';
const real = c.equip?.[slot];
const mark = (v) => (v === cur ? '<span class="tag eq-tag">今</span>' : '');
const items = [
{ html: `<span class="eq-nm">今の装備と同じ<span class="muted small">（${esc(real ? ITEMS[real].name : 'なし')}）</span>${mark('same')}</span>`, value: 'same', cls: 'look-opt' },
{ html: `<span class="eq-nm">装備なし${mark(LOOK_NONE)}</span>`, value: LOOK_NONE, cls: 'look-opt' },
...(ids.length ? [] : [{ header: true, label: `${SLOT_NAMES[slot]}を持っていない`, cls: 'eq-none' }]),
...ids.map((id) => ({ html: `<span class="eq-nm">${esc(ITEMS[id].name)}${mark(id)}</span>`, value: id, cls: 'look-opt' })),
{ label: 'やめる', value: null },
];
const eqFor = (v) => shownEquip({ equip: c.equip || {}, lookEquip: { ...(c.lookEquip || {}), [slot]: v === 'same' ? undefined : v } });
const pv = el('div', { class: 'look-pv-box' });
const show = (v) => {
pv.innerHTML = '';
pv.append(this.lookPreview(c, eqFor(v), 'small'));
};
show(cur);
const pick = await this.pick(`${c.companion ? c.name + 'の' : ''}${SLOT_NAMES[slot]}の見た目を選ぶ`, items, {
wide: true, cls: 'look-pick', start: cur, head: () => pv, list: true,
onMove: (it) => { if (it.value) show(it.value); },
});
if (!pick || pick === cur) return false;
const r = await this.menuCall({ t: 'menu', action: 'lookEquip', who, slot, id: pick === 'same' ? null : pick });
return !!r?.ok;
}


teamChars() {
return [{ key: 'self', char: this.game.me }, ...this.myMates().map((x) => ({ key: x.key, char: this.charOf(x.key) })).filter((m) => m.char)];
}


bestTeam() {
const g = this.game;
const mine = (list) => (list || []).filter((x) => x.owner === g.me.id && x.kind !== 'family')
.map((x) => ({ key: x.key, char: this.charOf(x.key) })).filter((m) => m.char);
return bestTeamOrder({ key: 'self', char: g.me }, mine(g.party?.supports), mine(g.party?.wagon), g.me.selfPos);
}


async bestEquipAsk(who) {
const g = this.game;
const all = who === 'all';
const team = all ? this.bestTeam() : [{ key: who, char: this.charOf(who) || g.me }];
const plan = bestEquipPlan(team, g.me);
if (!plan.length) {
await this.pick(all ? 'みんな、もういちばん強い装備をしている。\n（変わる物はない）' : `${team[0].char.name}は、もういちばん強い装備をしている。\n（変わる物はない）`, [{ label: 'もどる', value: null }]);
return false;
}
const body = el('div', { class: 'bp-body scroll' });
for (const p of plan) {
const sec = el('div', { class: 'bp-who' }, el('div', { class: 'bp-name', text: p.name }));

for (const x of p.changes) {
sec.append(el('div', { class: 'bp-ch' }, el('span', { class: 'k', text: `${SLOT_NAMES[x.slot]}：` }),
el('span', { class: 'from', text: x.from ? ITEMS[x.from].name : 'なし' }), el('span', { class: 'ar', text: '→' }), el('span', { class: 'to', text: ITEMS[x.to].name })));
}

sec.append(el('div', { class: 'bp-st', html: statChangesHtml(statChanges(p.before, p.after)) }));
body.append(sec);
}
const ok = await this.pick(all ? 'みんなをさいきょう装備にすると、こう変わる' : `${team[0].char.name}をさいきょう装備にすると、こう変わる`,
[{ label: 'これにする', value: 'ok' }, { label: '変えない', value: null }], { wide: true, cls: 'bp-pop', body });
if (ok !== 'ok') return false;
g.net.send({ t: 'menu', action: 'bestEquip', who });
return true;
}



readOnly(box) {
this.mkSub({ items: [{ label: 'もどる', value: 'back' }], list: false, onSelect: () => this.back() });
padScroll(this.sub, { ys: () => scrollerOf(box) || this.main });
box.append(this.sub.root);
return box;
}

statusView(who = 'self', active = false) {
const c = this.charOf(who) || this.game.me;
const st = computeStats(c);
const box = el('div');

const next = c.level >= MAX_LEVEL ? null : expForLevel(c.level + 1) - (c.exp || 0);
const kind = c.species ? `${MONSTERS[c.species]?.name || ''}（モンスター）` : jobLabel(c.job, c);
box.append(el('h3', { text: `${c.name}　${kind}` }));
const kv = (k, v, cls = '') => el('div', { class: 'kv' }, el('span', { class: 'k', text: k }), el('span', { class: cls, text: String(v) }));
box.append(el('div', { class: 'twocol' },
kv('レベル', c.level), kv('次のレベルまで', next === null ? `最大（Lv${MAX_LEVEL}）` : Math.max(0, next)),
kv('HP', `${Math.max(0, c.hp)}/${st.maxHp}`), kv('MP', `${c.mp}/${st.maxMp}`),
kv('力', st.str), kv('身の守り', st.def),
kv('素早さ', st.agi), kv('攻撃魔力', st.mag),
kv('回復魔力', st.heal), c.companion ? kv('作戦', TACTICS[c.tactics]?.name || '') : kv('ゴールド', c.gold),
kv('攻撃力', st.atk, 'gold'), kv('守備力', st.dfn, 'gold')));
if (c.species) {
const f = MONSTER_FRIENDS[c.species];
const learnList = el('div', { style: { marginTop: '0.6em' } }, el('div', { class: 'gold small', text: '覚える技（レベル）' }));
for (const [l, id] of f?.learn || []) learnList.append(el('div', { class: `small ${c.level >= l ? 'good' : 'muted'}`, text: `Lv${l}　${ABILITIES[id]?.name || id}` }));

for (const [l, id] of ougiLearn(MONSTERS[c.species]?.race)) learnList.append(el('div', { class: `small ${c.level >= l ? 'good' : 'muted'}`, text: `Lv${l}　${ABILITIES[id]?.name || id}（おうぎ）` }));
box.append(learnList, el('div', { class: 'small', style: { marginTop: '0.4em' }, text: `装備できる物: ${gearText(c.species)}` }), el('div', { class: 'detail', text: f?.note || '' }));
} else {
const jobs = el('div', { style: { marginTop: '0.6em' } }, el('div', { class: 'gold small', text: '職業レベル（勝った戦いの数で上がる）' }));
for (const j of ALL_JOBS) {
const info = c.jobs?.[j];
if (!info) continue;
const lt = jobLevelText(c, j);
jobs.append(el('div', { class: 'kv small' },
el('span', { class: j === c.job ? 'good' : '', text: `${jobLabel(j, c)}${JOBS[j].tier ? `（${TIER_NAMES[JOBS[j].tier]}）` : ''}` }),
el('span', { class: lt.cls, text: lt.text })));
}

const tb = trialStatusBox(c, !c.companion);
if (tb) jobs.append(tb);
box.append(jobs, el('div', { class: 'detail', text: '1回の攻撃で終わってしまう戦いでは、職業の修行は半分しか進まない。' }));

const bb = nowBonusBox(c);
if (bb) box.append(bb);

const sd = sdRecordOf(c);
if (sd.best > 0) box.append(el('div', { class: 'kv small' }, el('span', { class: 'k', text: 'ひみつのダンジョン' }), el('span', { class: 'gold', text: `最高は地下${sd.best}階` })));
}


const speedNote = el('div', { class: 'detail', text: `素早さが高いほど、戦いで早く順番が来る\n素早さの差は少しだけ（3倍ちがっても約1.2倍）。ピオリムなどは約1.25倍` });
box.append(speedNote);

return active ? this.readOnly(box) : box;
}


allStatusView(active = false) {
const g = this.game;
const p = g.party || {};
const cols = [];
const add = (x, st, kind) => cols.push({
name: x.name, level: x.level, hp: x.hp, mp: x.mp, maxHp: st.maxHp ?? x.maxHp, maxMp: st.maxMp ?? x.maxMp, st, kind,
face: faceURL({ look: x.look, job: x.job, eq: shownEquip(x), mon: colorMon(x.species, x.color) }),
});
add(g.me, computeStats(g.me), jobLabel(g.me.job, g.me));
for (const m of this.myMates()) {
const c = this.charOf(m.key);
if (c) add(m, computeStats(c), `${m.wagon ? '馬車・' : ''}${m.species ? MONSTERS[m.species]?.name || '' : jobLabel(m.job, m)}`);
}

for (const m of p.members || []) if (m.sid !== g.sid && m.st) add(m, m.st, jobLabel(m.job, m));
for (const m of p.supports || []) if (m.owner !== g.me.id && m.st) add(m, m.st, m.species ? MONSTERS[m.species]?.name || '' : jobLabel(m.job, m));
for (const m of p.guests || []) if (m.st) add(m, m.st, jobLabel(m.job, m));
const rows = [
['レベル', (x) => x.level],
['HP', (x) => x.maxHp, (x) => `${Math.max(0, x.hp)}/${x.maxHp}`],
['MP', (x) => x.maxMp, (x) => `${Math.max(0, x.mp)}/${x.maxMp}`],
['力', (x) => x.st.str], ['身の守り', (x) => x.st.def], ['素早さ', (x) => x.st.agi],
['攻撃魔力', (x) => x.st.mag], ['回復魔力', (x) => x.st.heal],
['攻撃力', (x) => x.st.atk], ['守備力', (x) => x.st.dfn],
];
const table = el('table', { class: 'allstat' });
const head = el('tr', {}, el('th'));
for (const x of cols) head.append(el('th', {}, el('img', { class: 'face', src: x.face, alt: '' }), el('div', { class: 'nm', text: x.name }), el('div', { class: 'jb', text: x.kind })));
table.append(head);
for (const [label, val, show] of rows) {
const vals = cols.map(val);
const best = cols.length > 1 ? Math.max(...vals) : null;
const tr = el('tr', {}, el('th', { text: label }));
cols.forEach((x, i) => tr.append(el('td', { class: vals[i] === best ? 'gold' : '', text: String(show ? show(x) : vals[i]) })));
table.append(tr);
}
const box = el('div');
const wrap = el('div', { class: 'allstat-wrap' }, table);
box.append(el('h3', { text: '全員の強さ' }), wrap,
el('div', { class: 'detail', text: '黄色は、その強さが一番高い人。' }));
if (active) {
this.mkSub({ items: [{ label: 'もどる', value: 'back' }], list: false, onSelect: () => this.back() });

padScroll(this.sub, { ys: () => scrollerOf(box) || this.main, xs: wrap });
box.append(this.sub.root);
}
return box;
}


partyView(active) {
const g = this.game;
const p = g.party;
const box = el('div');
const iAmLeader = p?.leader === g.sid;
const rows = [];
const face = (x) => el('img', { class: 'face', src: faceURL({ look: x.look, job: x.job, eq: shownEquip(x), mon: colorMon(x.species, x.color) }), alt: '' });
const row = (x, name, tag, cls = '') => el('div', { class: 'kv party-row' }, el('span', { class: cls }, face(x), name), el('span', { class: 'small muted', text: tag }));

const memRows = (p?.members || []).map((m) => row(m, `${m.sid === p.leader ? '★' : ''}${m.name}（${jobLabel(m.job, m)} Lv${m.level}）`, `HP ${m.hp}/${m.maxHp}`, m.sid === p.leader ? 'gold' : ''));
const supRows = (p?.supports || []).map((s) => {
const kind = s.species ? `${MONSTERS[s.species]?.name}${s.plus ? `＋${s.plus}` : ''} Lv${s.level}` : `${jobLabel(s.job, s)} Lv${s.level}`;
return row(s, `${s.name}（${kind}）`, s.family ? '家族サポート' : s.species ? 'モンスター' : '仲間');
});
const pos = Math.max(0, Math.min(supRows.length, p?.selfPos || 0));
rows.push(...supRows.slice(0, pos), ...memRows, ...supRows.slice(pos));
rows.forEach((r, i) => r.firstChild.prepend(el('span', { class: 'ord', text: `${i + 1}` })));
for (const gu of p?.guests || []) rows.push(row(gu, gu.name, 'ゲスト'));

if (p?.wagon) {
rows.push(el('div', { class: 'small gold', style: { marginTop: '0.4em' }, text: `馬車（${p.wagon.length}人）` }));
for (const w of p.wagon) rows.push(row(w, `${w.name}（${w.species ? MONSTERS[w.species]?.name : jobLabel(w.job, w)} Lv${w.level}）`, w.hp > 0 ? `HP ${w.hp}/${w.maxHp}` : '死んでいる'));
}
box.append(...rows);
if (!active) {
box.append(el('div', { class: 'detail', text: `遊んでいる家族をパーティーにさそえる。仲間はルミナの町の酒場で探したり入れ替えたりできる。\n近くにいる仲間は一緒に戦う。離れている仲間も、戦っている場所へかけつけると、途中から参加できる。\n「並びを変える」で順番を変えられる（先頭ほど敵にねらわれやすい）。${g.me.wagon ? '\n「総入れ替え」で、戦う仲間（1〜4番目）と馬車の仲間（5〜8番目）をまとめて決められる。' : ''}` }));
return box;
}
const acts = [];

const mates = (g.me.partyKeys || []).length + (g.me.wagonKeys || []).length;
if (g.me.wagon && (iAmLeader || !p) && mates) acts.push({ label: '総入れ替え', value: { a: 'arrange' } });
if (iAmLeader && (p?.supports?.length || 0) >= 1) acts.push({ label: '並びを変える', value: { a: 'order' } });
if (g.me.wagon) acts.push({ label: '馬車', value: { a: 'wagon' } });
const others = (g.players || []).filter((x) => x.sid !== g.sid && x.partyId !== p?.id && !x.away);
if (iAmLeader) for (const o of others) acts.push({ label: `${o.name}をさそう`, value: { a: 'invite', sid: o.sid } });
if (iAmLeader) for (const s of p?.supports || []) acts.push({ label: `${s.name}に酒場で待っていてもらう`, value: { a: 'dismiss', key: s.key, name: s.name } });
if (iAmLeader) for (const m of p?.members || []) if (m.sid !== g.sid) acts.push({ label: `${m.name}をリーダーにする`, value: { a: 'leader', sid: m.sid } });
if (!iAmLeader && p) acts.push({ label: g.follow ? 'リーダーについていくのをやめる' : 'リーダーについていく（自動）', value: { a: 'follow' } });
if ((p?.members.length || 1) > 1) acts.push({ label: 'パーティーをぬける', value: { a: 'leave' } });
if (!acts.length) acts.push({ label: '（今遊んでいる家族はいないみたい）', value: null, disabled: true });
const m = this.mkSub({
items: acts,
onSelect: async (it) => {
const v = it.value;
if (!v) return;

if (v.a === 'wagon') return this.pushView(() => wagonMenuView(this, true));
if (v.a === 'arrange') {
if (!wagonHereClient(g)) {
toast('馬車は入り口で待っている。\n（洞窟や塔の中では乗り換えられない）');
this.sfx('buzz');
return;
}
this.sub.blur();
const r = await menuArrange(this);

if (r) setTimeout(() => { if (this.root) this.main.scrollTop = 0; }, 300);
} else if (v.a === 'order') {
this.sub.blur();
const order = await this.pickOrder();
if (order) g.net.send({ t: 'menu', action: 'order', order });
} else if (v.a === 'follow') {
g.follow = !g.follow;
toast(g.follow ? 'リーダーについていきます' : '自分で歩きます');
} else if (v.a === 'dismiss') {
this.sub.blur();
const ok = await confirmBox(g.input, `${v.name}にルミナの町の酒場で待っていてもらう？\n（酒場でまた連れていけるよ）`, 'はい', 'いいえ', this.sfx);
if (ok) g.net.send({ t: 'party', action: 'dismiss', key: v.key });
} else g.net.send({ t: 'party', action: v.a, sid: v.sid, key: v.key });

setTimeout(() => this.redraw(), 250);
},
});
box.append(el('div', { style: { marginTop: '0.5em' } }, m.root));
return box;
}


async pickOrder() {
const p = this.game.party;
const people = (p?.members || []).map((m) => m.name).join('・') || this.game.me.name;
const pool = [{ label: people, value: 'self' }, ...(p?.supports || []).map((s) => ({ label: s.name, value: s.key }))];
const order = [];
while (pool.length > 1) {
const v = await this.pick(`${order.length + 1}番目はだれにする？（先頭ほど敵にねらわれやすい）`, [...pool, { label: 'やめる', value: null }]);
if (!v) return null;
order.push(v);
pool.splice(pool.findIndex((x) => x.value === v), 1);
}
order.push(pool[0].value);
return order;
}


zukanView(active) {
const c = this.game.me;
const bs = c.bestiary || {};
const kills = c.kills || {};
const order = zukanOrder();
const st = (sp) => {
const b = bs[sp] || {};
const friend = (b.friend || 0) > 0;
const bred = (b.bred || 0) > 0;
return { seen: (b.seen || 0) > 0 || (kills[sp] || 0) > 0 || friend || bred, friend, bred, kills: kills[sp] || 0, raw: b };
};
const box = el('div', { class: active ? 'zukan-box' : '' });
const count = (k) => order.filter((sp) => st(sp)[k]).length;
box.append(el('div', { class: 'small gold', text: `見つけた ${count('seen')}/${order.length}　仲間にした ${count('friend')}　配合で生んだ ${count('bred')}` }));
if (!active) {
box.append(el('div', { class: 'detail', text: '出会ったモンスターがのる図鑑。\n仲間にしたモンスターや、配合で生まれたモンスターも記録される。\n「仲間になりやすさ」は4段階。魔物使いやモンスターマスターがいると、もっと仲間になりやすい。\n配合でしか生まれないモンスターもいるらしい…' }));
return box;
}
const detail = el('div', { class: 'detail zukan-detail' });
const showMon = (sp) => {
detail.innerHTML = '';
detail.scrollTop = 0;
const M = MONSTERS[sp];
if (!M) return;
const s = st(sp);
const src = monsterCanvas(sp, 0);
const cv = makeCanvas(src.width, src.height);
const x = ctxOf(cv);
x.drawImage(src, 0, 0);
if (!s.seen) {

x.globalCompositeOperation = 'source-in';
x.fillStyle = '#2a2440';
x.fillRect(0, 0, cv.width, cv.height);
}
cv.className = 'zukan-mon';
detail.append(cv);
if (!s.seen) {
detail.append(el('div', { class: 'gold', text: '？？？' }));
if (M.breedOnly) detail.append(el('div', { class: 'small', text: `${EVOLVE_FROM[sp] ? '進化で会えるらしい…' : '配合で生まれるらしい…'}\nヒント: ${recipeHint(sp, MONSTERS)}${evolveNote(sp) ? `\n（${evolveNote(sp)}）` : ''}` }));
else detail.append(el('div', { class: 'small muted', text: M.boss ? 'どこかにいる大きな魔物…' : 'まだ出会っていない' }));
return;
}

const hint = recipeHint(sp, MONSTERS);

const tier = M.boss ? null : joinTier(sp);
const join = el('div', { class: 'small zukan-join' });
if (M.breedOnly) join.append(el('span', { text: `${EVOLVE_FROM[sp] ? '進化で生まれる' : '配合で生まれる'}（${hint}）${evolveNote(sp) ? `・${evolveNote(sp)}` : ''}` }));
else if (tier) {
join.append(
el('span', { class: 'muted', text: '仲間になりやすさ' }),
el('span', { class: 'join-meter', 'aria-hidden': 'true' }, [1, 2, 3, 4].map((i) => el('i', { class: i <= tier.level ? 'on' : '' }))),
el('span', { class: `join-t j${tier.level}`, text: tier.text }),
);
} else join.append(el('span', { text: '仲間にならない' }));
if (s.friend) join.append(el('span', { class: 'good', text: '★仲間にした' }));
if (s.bred) join.append(el('span', { class: 'good', text: '★配合で生んだ' }));

const colors = Object.keys(VARIANT_KINDS).filter((k) => s.raw[`color_${k}`] > 0);
if (colors.length) join.append(el('span', { class: 'good', text: `★色違い：${colors.map((k) => VARIANT_KINDS[k].prefix).join('・')}` }));
const notes = [
tier && hint ? `配合でも生まれる（${hint}）` : '',

tier && !c.flags?.monster_bond ? '今はまだ、魔物は仲間にならないようだ…' : '',
].filter(Boolean);
detail.append(
el('div', { class: 'zukan-title' },
el('span', { class: 'gold', text: `${M.name}${M.boss ? '（ボス）' : ''}` }),
el('span', { class: 'small muted', text: `${RACE_NAMES[M.race] || ''}${M.breedOnly ? '' : `　Lv${M.lv}`}　倒した数 ${s.kills}` })),
join,
...notes.map((t) => el('div', { class: 'small', text: t })),
el('div', { class: 'small', text: M.desc || '' }),
);

const MARK = { weak: '◎', normal: '○', resist: '△', null: '×' };
const affRow = el('div', { class: 'small zukan-aff' }, el('span', { class: 'muted', text: '属性 ' }));
for (const e of ELEMENT_ORDER) {
const known = !!s.raw[`el_${e}`];
const aff = known ? affinityOf(M.resist?.[e] ?? 1) : null;
affRow.append(el('span', { class: `zaff ${aff || 'unk'}` }, el('span', { class: `elem e-${e}`, text: ELEMENT_NAMES[e] }), el('span', { text: known ? MARK[aff] : '？' })));
}
detail.append(affRow, el('div', { class: 'small muted', text: '◎弱点 ○普通 △効きにくい ×効かない ？まだためしていない' }));

const ORDER = { common: 0, mat: 0.5, rare: 1, brare: 1.5, boss: 2 };
const drops = monsterDrops(sp).sort((p, q) => ORDER[p.kind] - ORDER[q.kind]);
if (drops.length) {
const KIND = { boss: '必ず', brare: '必ず', rare: 'レア', common: 'よく', mat: '素材' };
const row = el('div', { class: 'small zukan-drops' }, el('span', { class: 'muted', text: '落とす物 ' }));
for (const d of drops) {
const known = !!s.raw[`drop_${d.item}`];
row.append(el('span', { class: `zdrop ${d.kind} ${known ? '' : 'unk'}` }, el('span', { text: known ? ITEMS[d.item].name : '？？？' }), el('span', { class: 'tag', text: KIND[d.kind] })));
}
detail.append(row);
}
};
const m = this.mkSub({
items: order.map((sp, i) => {
const s = st(sp);
const M = MONSTERS[sp];
return {
html: `<span class="muted small">No.${String(i + 1).padStart(2, '0')}</span> ${s.seen ? esc(M.name) : '？？？'}`,
right: [s.friend ? '仲間' : '', s.bred ? '配合' : ''].filter(Boolean).join('・') || (M.boss && s.seen ? 'ボス' : ''),
rightCls: s.friend || s.bred ? 'good' : '',
value: sp,
cls: s.seen ? '' : 'muted',
};
}),
onMove: (it) => showMon(it.value),
});
box.append(detail, el('div', { class: 'zukan-list scroll' }, m.root));
return box;
}


tacticsView(active) {
const g = this.game;
const c = g.me;
const box = el('div');
const bs = c.battleSettings || {};
const tname = (t) => TACTICS[t]?.name || t;

const offN = (x) => offList(x).length;
const offTag = (x) => (offN(x) ? `（使わない技 ${offN(x)}）` : '');
const items = [{ label: `${c.name}（オートのとき）：${tname(c.tactics || 'balanced')}${offTag(c)}`, value: { key: 'self', name: c.name, tac: c.tactics || 'balanced' } }];

for (const s of this.myMates()) {
items.push({ label: `${s.name}${s.wagon ? '（馬車）' : ''}：${tname(s.tactics)}${offTag(s)}`, value: { key: s.key, name: s.name, tac: s.tactics }, face: faceURL({ look: s.look, job: s.job, eq: shownEquip(s), mon: colorMon(s.species, s.color) }) });
}
items.push({ label: `戦いの初めからオート：${bs.auto ? 'ON' : 'OFF'}`, value: { toggle: 'auto' } });
if (!active) {
for (const it of items) box.append(el('div', { text: it.label }));
box.append(el('div', { class: 'detail', text: '仲間やオートのときの戦い方を決める。戦いで使わない技も選べる（自分も仲間も）。\n仲間を「命令させろ」にすると、仲間のコマンドも自分で選べる。' }));
return box;
}
const m = this.mkSub({
items,
onSelect: async (it) => {
const v = it.value;
if (v.toggle === 'auto') {
g.net.send({ t: 'menu', action: 'settings', auto: !bs.auto });
setTimeout(() => this.redraw(), 250);
return;
}
this.sub.blur();


const what = await this.pick(v.name, [
{ label: '作戦を変える', value: 'tac' },
{ label: '使う技を選ぶ', value: 'skills' },
{ label: 'やめる', value: null },
]);
if (what === 'skills') return this.pushView(() => this.autoSkillsView(v.key));
if (what === 'tac') {

const list = Object.entries(TACTICS).filter(([k]) => v.key !== 'self' || k !== 'manual').map(([k, x]) => ({ label: x.name, html: tacticsItemHtml(x), value: k, right: k === v.tac ? '今' : '' })); // 第100回 U1: 今の 作戦に「今」
const t = await this.pick(v.key === 'self' ? 'オートのときの作戦' : `${v.name}の作戦`, [...list, { label: 'やめる', value: null }]);
if (t) g.net.send({ t: 'menu', action: 'tactics', key: v.key, tactics: t, label: TACTICS[t].name });
setTimeout(() => this.redraw(), t ? 250 : 0);
return;
}
this.redraw();
},
});
box.append(m.root, el('div', { class: 'detail', text: `${Object.values(TACTICS).map((x) => `${x.name}: ${x.desc}`).join('\n')}\n「使う技を選ぶ」で、戦いで使わない技を決められる。使わない技は、オートでも、自分で選ぶ時の技の一覧にも出ない（フィールドで使う時は出る）。` }));
return box;
}



autoSkillsView(key) {
return this.skillOffView(key);
}










skillOffView(key) {
const g = this.game;
const c = this.charOf(key) || g.me;
const box = el('div', { class: 'off-view' });
const kind = 'auto';

const off = new Set(offList(c));


const seen = new Set();
const ids = sortByStdPower(learnedAbilities(c)).filter((id) => {
const a = abilityFor(id, c);
if (!a || a.fieldOnly || a.hidden || a.kind === 'bond' || seen.has(a.name)) return false;
seen.add(a.name);
return true;
});

const offNames = new Set([...off].map((id) => abilityFor(id, c)?.name).filter(Boolean));
const W = { yes: '使う', no: '使わない', all: '全部使う', none: '全部使わない', action: 'autoSkill', field: 'autoOff' };
box.append(el('div', { class: 'gold small', text: `${c.name}が戦いで使う技` }));
if (!ids.length) {
box.append(el('div', { class: 'muted', text: 'まだ技を覚えていない。' }));
this.mkSub({ items: [{ label: 'もどる', value: 'back' }], list: false, onSelect: () => this.back() });
box.append(this.sub.root);
return box;
}
const isOff = (id) => off.has(id) || offNames.has(abilityFor(id, c)?.name);
const abs = (id) => abilityFor(id, c);

const secName = Object.fromEntries(LEARN_SECS);
const kindTabs = learnedKindTabs(ids, { abs, job: c.job }).map((t) => ({ ...t, label: `${secName[t.sec]}・${t.label}` }));


this.offState = this.offState || {};
const stt = this.offState[kind] || (this.offState[kind] = { tab: 'every' });
if ('view' in stt || String(stt.tab).startsWith('job:')) {
delete stt.view;
if (String(stt.tab).startsWith('job:')) stt.tab = 'every';
}
const every = { key: 'every', label: '全て', ids };
const tabs = [every, ...kindTabs];
const cur = tabs.find((t) => t.key === stt.tab) || every;
const shown = cur.ids;
const remake = () => {
this.sfx('cursor');
this.showView(this.view, -1, 0);
};
const goTab = (d) => {
const i = tabs.indexOf(cur);
stt.tab = tabs[(i + d + tabs.length) % tabs.length].key;
remake();
};
const tabBar = el('div', { class: 'item-tabs', role: 'tablist' },
...tabs.map((t) => el('button', {
class: `btn ${t.key === cur.key ? 'sel' : ''}`,
role: 'tab',
text: t.label,
onclick: (e) => {
e.stopPropagation();
if (t.key === cur.key) return;
stt.tab = t.key;
remake();
},
})));

const applyMany = (list, on) => {
if (on && list === ids) {
this.setOffLocal(key, W.field, []);
g.net.send({ t: 'menu', action: W.action, key, op: 'all' });
} else {
const names = new Set(list.map((x) => abs(x)?.name));
const same = learnedAbilities(c).filter((x) => names.has(abs(x)?.name));
const next = on ? [...off].filter((x) => !same.includes(x)) : [...new Set([...off, ...same])];
this.setOffLocal(key, W.field, next);
g.net.send({ t: 'menu', action: W.action, key, op: on ? 'onMany' : 'offMany', ids: list });
}
};
const offCount = (list) => list.filter(isOff).length;
const tally = (list) => `${W.no} ${offCount(list)}/${list.length}`;
const st = powStats(c);
const items = [
{ header: true, label: '全部の技', cls: 'off-hdr' },
{ label: W.all, value: '__allOn', right: '全て', cls: 'off-all', disabled: !offCount(ids) },
{ label: W.none, value: '__allOff', right: '全て', cls: 'off-all', disabled: offCount(ids) === ids.length },
{ header: true, label: '種類ごと', cls: 'off-hdr' },
{ label: '種類を選んで切り替える', value: '__kind', right: '▶', cls: 'off-all' },
...(cur === every ? [] : [
{ label: `このタブを${W.all}`, value: '__tabOn', right: cur.label, cls: 'off-all off-tab', disabled: !offCount(shown) },
{ label: `このタブを${W.none}`, value: '__tabOff', right: cur.label, cls: 'off-all off-tab', disabled: offCount(shown) === shown.length },
]),
{ header: true, label: `1つずつ（${cur.label}）`, cls: 'off-hdr' },
...shown.map((id) => {
const a = abs(id);
const no = isOff(id);

const mp = a.effect?.type === 'mahouken' ? '' : `MP${mpCost(c, id)}`;
const pw = skillPowerLine(id, c, { st });
return {
html: `${esc(a.name)}${mp || pw ? `<span class="sk-pow">${esc([mp, pw].filter(Boolean).join('　'))}</span>` : ''}<span class="sk-desc">${esc(skillBrief(a))}</span>`,
right: no ? W.no : W.yes,
rightCls: no ? 'dis' : 'up',
value: id,
cls: `k-${abilityRole(a)} sk ${no ? 'auto-off' : ''}`,
};
}),
];
const m = this.mkSub({
items,
onSide: goTab,
onTab: goTab,
onSelect: async (it) => {
const v = it.value;
if (v === '__allOn' || v === '__allOff') applyMany(ids, v === '__allOn');
else if (v === '__tabOn' || v === '__tabOff') applyMany(shown, v === '__tabOn');
else if (v === '__kind') {

this.sub.blur();
const k = await this.pick('使うか、種類を選ぶ', [
...kindTabs.map((t) => ({ label: t.label, value: t.key, right: tally(t.ids) })),
{ label: 'やめる', value: null },
]);
const t = kindTabs.find((x) => x.key === k);
const how = t && await this.pick(`${t.label}（${t.ids.length}こ）`, [
{ label: `${t.label}を${W.all}`, value: 'on', disabled: !offCount(t.ids) },
{ label: `${t.label}を${W.none}`, value: 'off', disabled: offCount(t.ids) === t.ids.length },
{ label: 'やめる', value: null },
]);
if (t && how) applyMany(t.ids, how === 'on');
} else {
const nm = abs(v)?.name;
const same = learnedAbilities(c).filter((x) => abs(x)?.name === nm);
const no = off.has(v) || offNames.has(nm);
const next = no ? [...off].filter((x) => !same.includes(x)) : [...new Set([...off, ...same])];
this.setOffLocal(key, W.field, next);
g.net.send({ t: 'menu', action: W.action, key, id: v, op: no ? 'on' : 'off' });
}
this.redraw();
},
});

const hint = el('div', { class: 'tab-hint', text: g.input.pad?.on ? 'コントローラー：L・Rでタブ・左右で1画面' : g.input.touch ? 'タブのボタンをタップ' : '◀ ▶（左右）でタブを切り替え' });
box.append(tabBar, hint, m.root, el('div', { class: 'detail', text: `選ぶたびに「使う／使わない」が切り替わる。\n「使わない」にした技は、オートや作戦で戦う時も、自分で選ぶ時（主人公・「命令させろ」の仲間）の技の一覧にも出ない。フィールドで使う時は出る。\n「呪文・技」や、戦いの技の一覧でも切り替えられる。\n上の段の「${W.all}」「${W.none}」は全部の技、「種類を選んで切り替える」は選んだ種類の技、「このタブを…」は右に出ているタブの技。` }));
requestAnimationFrame(() => tabBar.querySelector('.btn.sel')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }));
return box;
}


questDoing(max = 0, more = null) {
const leader = this.game.visitingLeader?.();
return questNow(leader ? jqSubQuests({}, (k) => !!this.game.worldFlagSet?.has(k)) : subQuests(this.game.me).filter((q) => !q.qv && !QV_PREP_NAMES.has(q.name)), leader?.name, max, more);
}


withQuestNow(view) {

const more = () => { this.sfx('ok'); this.pushView(() => this.readOnly(el('div', { class: 'quest-all' }, this.questDoing()))); };
const now = view && this.questDoing(2, more);
if (now?.classList.contains('has-more') && this.sub && !this.sub.onY) this.sub.onY = more;
if (now) { view.classList.add('has-now'); view.prepend(now); }
return view;
}

questView() {
const c = this.game.me;
const box = el('div');
const leader = this.game.visitingLeader?.();

const doing = this.questDoing();
if (doing) box.append(doing);
if (leader) {
box.append(el('h3', { text: `${leader.name}の目標（一緒に冒険中）` }), el('div', { text: this.game.party.objective || '（特になし）' }));
box.append(el('div', { class: 'detail', text: `${leader.name}の冒険を手伝っているあいだは、自分のストーリーは進みません。\nレベル・お金・道具はそのままもらえるよ。パーティーをぬけると、自分の冒険の場所にもどります。` }));
}
box.append(el('h3', { text: leader ? '自分の目標' : '今の目標' }), el('div', { class: 'q-main' }, el('i', { class: 'qdot qmain' }), c.objective || '（特になし）'));
const tgt = difficultyOf(c).mainMarks && OBJECTIVE_TARGETS[c.objective || ''];
if (tgt) box.append(el('div', { class: 'small muted', text: `行き先: ${whereName(tgt[tgt.length - 1])}（地図のピンクのしるし）` }));

const f = (k) => !!c.flags[k];

const active = subQuests(c).filter((q) => !q.qv && !QV_PREP_NAMES.has(q.name));
const done = [['q_mike_done', '迷子のねこミケ'], ['q_jelly_done', 'コックの特製ゼリー'], ['q_wolf_done', 'ウルフ退治'], ['q_bottle_done', 'びんの手紙']].filter(([k]) => f(k));
done.push(...labDoneQuests(c).map((n) => [null, n]));
box.append(el('h3', { style: { marginTop: '0.6em' }, text: 'たのまれごと' }));
if (!active.length && !done.length) box.append(el('div', { class: 'muted small', text: 'まだない。町の人の話を聞くと、たのまれごとが見つかることがある。' }));
for (const q of active) {
box.append(el('div', { class: 'kv' }, el('span', {}, el('i', { class: `qdot ${q.ready ? 'ready' : 'sub'}` }), q.name), el('span', { class: q.ready ? 'good' : 'muted', text: q.text })));
}
for (const [, n] of done) box.append(el('div', { class: 'kv' }, el('span', { class: 'muted', text: n }), el('span', { class: 'good', text: 'クリア！' })));

const qv = qvSection(this.game);
if (qv) box.append(qv);

box.append(askSection(this.game));

const tq = trialQuestBox(c);
if (tq) box.append(tq);
const chests = Object.keys(c.chests || {}).length;
const total = Object.values(MAPS).reduce((s, m) => s + m.chests.length, 0);
box.append(el('div', { class: 'detail', text: `宝箱 ${chests}/${total}　フィールドの宝箱 ${c.fieldChests || 0}こ　倒した魔物 ${Object.values(c.kills || {}).reduce((s, x) => s + x, 0)}ひき` }));

const sd = sdRecordOf(c);
if (sd.best > 0 || sd.tries > 0) box.append(el('div', { class: 'kv' }, el('span', { class: 'muted', text: 'ひみつのダンジョン' }), el('span', { class: 'gold', text: sdRecordText(sd) })));
const wallet = walletView(c);
if (wallet) box.append(wallet);
return box;
}


settingsView(active) {
const g = this.game;
const c = g.me;
const bs = c.battleSettings || {};
const cur = normBattleSettings(bs);

const wait = waitOn(bs);
const STEP = ['とてもゆっくり', 'ゆっくり', '普通', '速い', 'とても速い'];
const sp = STEP[BATTLE_SPEEDS.indexOf(cur.speed)] || '普通';
const tsp = STEP[TEXT_SPEEDS.indexOf(cur.textSpeed)] || '普通';
const bfs = { s: '小さい', m: '普通', l: '大きい' }[battleFontPref()];
const bden = { 1: '少なめ（大きく）', 2: '普通', 3: '多め（3列）' }[battleDensityPref()];
const vol = (v) => '■'.repeat(Math.round(v * 5)) + '□'.repeat(5 - Math.round(v * 5));
const send = (patch) => g.net.send({ t: 'menu', action: 'settings', speed: cur.speed, textSpeed: cur.textSpeed, wait, auto: !!bs.auto, ...patch });

const dif = difficultyOf(c);
const sendDif = (patch) => g.net.send({ t: 'menu', action: 'settings', difficulty: patch });

const lead = g.visitingLeader?.();
const leadRate = lead && ENEMY_RATES.includes(g.party?.enemyRate) ? g.party.enemyRate : null;
const items = [
{ header: true, label: 'ゲームの難しさ', cls: 'set-hdr' },
{ label: `目的地のしるし（メイン）：${dif.mainMarks ? '出す' : '出さない'}`, value: 'dMain' },
{ label: `目的地のしるし（たのまれごと）：${dif.subMarks ? '出す' : '出さない'}`, value: 'dSub' },
{ label: `もらえる経験値：${EXP_RATE_NAMES[dif.exp]}`, value: 'dExp' },
{ label: `敵の強さ：${foeName(dif.enemy)}`, value: 'dEnemy' },
{ header: true, label: '画面と音・戦い', cls: 'set-hdr' },
{ label: `戦いの速さ（エフェクト）：${sp}`, value: 'speed' },
{ label: `文字の速さ：${tsp}`, value: 'textSpeed' },
{ label: `戦いの文字の大きさ：${bfs}`, value: 'bfont' },
{ label: `戦いのコマンドの数：${bden}`, value: 'bdense' },
{ label: `選ぶ間は止まる（ウェイト）：${wait ? 'ON' : 'OFF'}`, value: 'wait' },

{ label: `タップ1回で決定：${ListMenu.tapOnce ? 'ON' : 'OFF'}`, value: 'tap1' },
{ label: `音楽：${vol(g.audio.musicVol)}`, value: 'music' },
{ label: `効果音：${vol(g.audio.sfxVol)}`, value: 'sfx' },

{ label: `音楽の音：${g.audio.engineMode === 'old' ? '前の音' : '新しい音'}`, value: 'engine' },
{ label: `音の重さ：${g.audio.quality === 'light' ? '軽い' : g.audio.autoLight ? 'きれい（今は自動で軽い）' : 'きれい'}`, value: 'quality' },

{ label: `周りの音：${g.audio.ambOn === false ? 'なし' : 'あり'}`, value: 'amb' },
{ label: '音楽を聞く', value: 'soundtest' },
{ label: `文字の大きさ：${document.body.classList.contains('big-text') ? '大きい' : '普通'}`, value: 'text' },
{ label: `字の形：${UI_FONTS[uiFontPref()]}`, value: 'font' },
{ label: 'チャットのスタンプを変える', value: 'stamps' }, // 第50回 N7（ui/stamps.js）

{ label: `メニューの表示：${MENU_VIEWS[menuViewOf(c)]}`, value: 'menuView' },
];

if (quickList(c).length) {
const qk = quickItemOf(c);
items.push({ header: true, label: '大事な物のボタン', cls: 'set-hdr' },
{ label: `すぐ使う大事な物：${qk ? ITEMS[qk].name : 'なし'}`, value: 'quickItem' },
{ label: `コントローラーのボタン：${quickPadName(quickPadOf(c))}`, value: 'quickPad' });
}
if (g.field.constructor.webgl2()) items.splice(items.findIndex((x) => x.value === 'speed'), 0, { label: `画面：${g.field.view === '3d' ? '2.5D（立体）' : '2D（ドット）'}`, value: 'view' });

items.push({ header: true, label: '困った時', cls: 'set-hdr' },
{ label: '動けない・画面が止まった時は（立てなおす）', value: 'rescue' },
{ label: `不具合の記録（${readErrLog().length}件）`, value: 'errlog' });
if (g.input.touch) {
items.push({ label: `ボタンの並び（たて持ち）：${loadLayout().tate ? '自分で決めた配置' : HAND_NAMES[handPref()]}`, value: 'hand' });

items.push({ label: 'ボタンの配置を自分で決める（指で動かす）', value: 'layout' });
items.push({ label: `ウインドウの十字キー：${g.input.padOn ? '出す' : '出さない'}`, value: 'pad' });
items.push({ label: `遊んでいる間は画面を消さない：${g.awakeOn ? 'ON' : 'OFF'}`, value: 'awake' });
if (navigator.audioSession) items.push({ label: `マナーモードでも音を出す：${g.audio.silentPlay ? 'ON' : 'OFF'}`, value: 'silent' });
}
const box = el('div');
if (!active) {
for (const it of items) box.append(el('div', { class: it.header ? 'gold small' : '', text: it.label }));
box.append(el('div', {
class: 'detail',
text: g.input.touch
? '操作: 画面の左側（左手用は右側、片手は下の半分）をさわるとそこにスティックが出る（指を動かして移動）。「ボタンの並び」で、たて持ちの時のボタンの場所を変えられる。「走る」ボタンで走る／歩くを切り替え。Aで話す・決定、Bでメニュー。メニューは右上の「✕ 閉じる」か、外をタップで閉じる\nメニューやお店などのウインドウは、直接タップするほかに、十字キー（▲▼◀▶）とA・Bでも選べる（「ウインドウの十字キー」で出さないこともできる）\n戦いの呪文・特技は、初めにお気に入りが出る。上の札をタップすると「ほかの技」とその種類が出る。技の一覧の左右のはしの◀▶で、次の（前の）技のまとまりへ\n戦いの作戦は、コマンドの「作戦」か、味方の強さの窓をタップで変えられる（ターンは使わない。コントローラーはSELECT・STARTでも）'
: `操作: 矢印/WASDで移動、Shiftをおしながらで走る、Z/Enterで話す・決定、X/Escでメニュー・もどる、Mでマップ、Cでチャット${quickList(c).length ? `、Tで${quickLabel(quickItemOf(c)) || '大事な物'}（すぐ使う）` : ''}\n戦いの呪文・特技: 初めにお気に入りが出る。Q・E（コントローラーのL・R）でお気に入り・ほかの技の種類を切り替え。左右は、列のはしでおすと次の（前の）技のまとまりへ\n戦いの作戦: コマンドの「作戦」・Mキー（コントローラーはSELECT・START）・味方の強さの窓をクリックで変えられる（ターンは使わない）`,
}));
return box;
}

const again = (idx) => {
if (!this.root) return;
this.startIdx = idx;
this.focusSub(this.settingsView(true));
};
const m = this.mkSub({
items,
onSelect: (it, idx) => {
if (it.value === 'dMain') {
sendDif({ mainMarks: !dif.mainMarks });
} else if (it.value === 'dSub') {
sendDif({ subMarks: !dif.subMarks });
} else if (it.value === 'dExp') {

this.sub.blur();
this.pickExpRate(dif.exp).then(async (r) => {
if (r && r !== dif.exp && this.root) await this.menuCall({ t: 'menu', action: 'settings', difficulty: { exp: r } });
again(idx);
});
return;
} else if (it.value === 'dEnemy') {

this.sub.blur();
this.pickEnemyRate(dif.enemy, lead, leadRate).then(async (r) => {
if (r && r !== dif.enemy && this.root) await this.menuCall({ t: 'menu', action: 'settings', difficulty: { enemy: r } });
again(idx);
});
return;
} else if (it.value === 'speed') {
send({ speed: BATTLE_SPEEDS[(BATTLE_SPEEDS.indexOf(cur.speed) + 1) % BATTLE_SPEEDS.length] });
} else if (it.value === 'textSpeed') {
send({ textSpeed: TEXT_SPEEDS[(TEXT_SPEEDS.indexOf(cur.textSpeed) + 1) % TEXT_SPEEDS.length] });
} else if (it.value === 'bfont') {
setBattleFontPref({ s: 'm', m: 'l', l: 's' }[battleFontPref()]);
} else if (it.value === 'bdense') {
setBattleDensityPref({ 1: 2, 2: 3, 3: 1 }[battleDensityPref()]);
} else if (it.value === 'wait') {
send({ wait: !wait });
} else if (it.value === 'tap1') {
setTapOncePref(!tapOncePref());
} else if (it.value === 'music') {
g.audio.setVolumes((Math.round(g.audio.musicVol * 5) + 1) % 6 / 5, g.audio.sfxVol);
} else if (it.value === 'sfx') {
g.audio.setVolumes(g.audio.musicVol, (Math.round(g.audio.sfxVol * 5) + 1) % 6 / 5);
g.audio.sfx('confirm');
} else if (it.value === 'engine') {
g.audio.setEngineMode(g.audio.engineMode === 'old' ? 'new' : 'old');
g.audio.sfx('confirm');
} else if (it.value === 'quality') {
g.audio.setQuality(g.audio.quality === 'light' ? 'fine' : 'light');
g.audio.sfx('confirm');
} else if (it.value === 'amb') {
g.audio.setAmbienceOn(g.audio.ambOn === false);
g.audio.sfx('confirm');
} else if (it.value === 'soundtest') {
this.sub.blur();
openSoundTest(g).then(() => again(idx));
return;
} else if (it.value === 'text') {
document.body.classList.toggle('big-text');
try { localStorage.setItem('kizuna_bigtext', document.body.classList.contains('big-text') ? '1' : ''); } catch { /* */ }
} else if (it.value === 'font') {
const keys = Object.keys(UI_FONTS);
setUiFontPref(keys[(keys.indexOf(uiFontPref()) + 1) % keys.length]);
} else if (it.value === 'view') {
g.field.setView(g.field.view === '3d' ? '2d' : '3d', true).then((v) => {
toast(v === '3d' ? '画面を2.5D（立体）にしました' : '画面を2D（ドット）にしました');
again(idx);
});
return;
} else if (it.value === 'hand') {

if (loadLayout().tate) {
saveLayout('tate', null);
toast('たて持ちのボタンを、もとの並びにもどしました');
} else nextHand();
} else if (it.value === 'layout') {

this.close();
layoutEditor(g).then((saved) => { if (saved) toast('ボタンの配置を決めました'); });
return;
} else if (it.value === 'pad') {
g.input.padOn = !g.input.padOn;
} else if (it.value === 'awake') {
g.awakeOn = !g.awakeOn;
} else if (it.value === 'silent') {
g.audio.silentPlay = !g.audio.silentPlay;
g.audio.sfx('confirm');
} else if (it.value === 'quickItem') {

this.sub.blur();
const qk = quickItemOf(c);
const list = quickList(c).map((k) => ({ label: ITEMS[k].name, right: k === qk ? '今' : '', value: k }));
this.pick('すぐ使う大事な物', [...list, { label: 'なし（ボタンを出さない）', value: '' }, { label: 'やめる', value: null }], { start: qk || '' }).then(async (v) => {
if (v !== null && v !== undefined && v !== (qk || '') && this.root) await this.menuCall({ t: 'menu', action: 'quickSet', id: v });
again(idx);
});
return;
} else if (it.value === 'quickPad') {
const now = QUICK_PADS.findIndex((p) => p.b === quickPadOf(c));
g.net.send({ t: 'menu', action: 'quickPad', pad: QUICK_PADS[(now + 1) % QUICK_PADS.length].b });
} else if (it.value === 'menuView') {

this.sub.blur();
const next = menuSimple(c) ? 'full' : 'simple';
this.menuCall({ t: 'menu', action: 'settings', menuView: next }).then(() => again(idx));
return;
} else if (it.value === 'stamps') {
this.sub.blur();
openStampEditor(g).then(() => again(idx));
return;
} else if (it.value === 'rescue') {
this.close();
g.rescue();
return;
} else if (it.value === 'errlog') {
this.errLogPopup().then(() => again(idx));
return;
}
setTimeout(() => again(idx), 200);
},
});
const foeNote = `敵の強さをハード（1.2倍）・ベリーハード（1.5倍）・スーパーハード（2倍）にすると、魔物のHP・MP・攻撃・守り・素早さ・魔力がその倍になる（もらえる経験値・ゴールド・落とす物は同じ）。パーティーでは、リーダーの設定で戦う。${lead ? `\n今は${lead.name}の設定で戦っている：${foeName(leadRate || 1)}` : ''}`;
box.append(m.root, el('div', { class: 'detail', text: `ゲームの難しさ: 目的地のしるしを「出さない」にすると、地図のしるしと仲間の「行き先は〇〇のほう」が出なくなる。経験値を0.75倍・0.5倍・0.25倍・0.1倍にすると、レベルが上がりにくくなる（仲間・馬車の仲間も同じ）。\n${foeNote}\nウェイトがONの時は、コマンドを選ぶ間は戦いの時間が止まる（初めはON）。家族で戦う時は止まらない。家族の時は、選んでいる間も、次の行動ゲージが紫でたまる。OFFにすると、選ぶ間も時間が進む（ボスの大技の前触れの時だけは、選ぶまで待つ）\n「タップ1回で決定」がOFFの時は、道具や呪文などの一覧は、1回目のタップで選んで、同じ所をもう1回タップで決定（スクロールを指で止めても決まらない）。ONにすると、1回のタップで決定\n音楽の音を「前の音」にすると、前までの音楽の鳴り方にもどる。音の重さを「軽い」にすると、音のひびきと重ねを止めて、スマホが軽くなる。周りの音は、町のざわめきや波・風の音（新しい音の時だけ）\nメニューの表示を「簡単」にすると、「呪文・技」の画面が簡単になる（覚えた技は、今の職業の技が先で強い技が上。お気に入りの並びかえと、使わない技の切り替えは出さない。前に決めたことは、そのまま戦いで使われる）。キャラごとに決められる` +(quickList(c).length ? '\n大事な物のボタン: 時の砂時計などを、画面の右上のボタン（使える場所だけ出る）・コントローラーのボタン・キーボードのTで、すぐ使える。「道具」の「大事な物」からも選べる' : '') + (g.input.touch ? '\n画面が消えると家族との通信がとぎれやすいので「画面を消さない」はONがおすすめ' : '') }));
return box;
}


pickExpRate(now) {
const items = EXP_RATES.map((r) => ({
html: `${esc(EXP_RATE_NAMES[r])}${r === now ? '<span class="tag gold">今</span>' : ''}<span class="sk-desc">${esc(EXP_RATE_NOTES[r])}</span>`,
right: `${r}倍`,
value: r,
cls: 'sk',
}));
const note = '戦いでもらえる経験値が、この倍になる。\n仲間・馬車の仲間も同じ。ゴールド・落とす物は同じ。';
return this.pick('もらえる経験値', [...items, { label: 'やめる', value: null }], { wide: true, cls: 'foe-pick', start: now, note: { text: note, cls: 'info' } });
}



pickEnemyRate(now, lead = null, leadRate = null) {
const items = ENEMY_RATES.map((r) => ({
html: `${esc(ENEMY_RATE_NAMES[r])}${r === now ? '<span class="tag gold">今</span>' : ''}<span class="sk-desc">${esc(ENEMY_RATE_NOTES[r])}</span>`,
right: `${r}倍`,
value: r,
cls: 'sk',
}));
const lines = ['魔物のHP・MP・攻撃・守り・素早さ・魔力が、この倍になる。', 'もらえる経験値・ゴールド・落とす物は同じ。', 'パーティーでは、リーダーの設定で戦う。'];
if (lead) lines.push(`今は${lead.name}の設定で戦っている：${foeName(leadRate || 1)}`);
return this.pick('敵の強さ', [...items, { label: 'やめる', value: null }], { wide: true, cls: 'foe-pick', start: now, note: { text: lines.join('\n'), cls: 'info' } });
}
}


function canvasFont(px, text) {
const fam = uiFontFamily();
const f = `${px}px ${fam}, sans-serif`;
try { document.fonts?.load(f, text).catch(() => {}); } catch { /* */ }
return f;
}


const MAP_COLORS = {
[T.GRASS]: '#5bab4b', [T.FLOWERS]: '#79c663', [T.TALLGRASS]: '#4a953f', [T.DIRT]: '#caa367', [T.SAND]: '#ead79c', [T.WATER]: '#3c80d6',
[T.DEEP]: '#2a58a8', [T.TREE]: '#2f7a36', [T.PINE]: '#2a6a3a', [T.MOUNTAIN]: '#8f8270', [T.HILL]: '#6cb558', [T.ROCK]: '#8f8270',
[T.BRIDGE_H]: '#a8733e', [T.BROKEN_BRIDGE]: '#3c80d6', [T.SWAMP]: '#6a4a7a', [T.FOREST_FLOOR]: '#3f7d3a', [T.STEPPING]: '#8a9ab8',
[T.CAVE_FLOOR]: '#6a5a4a', [T.CAVE_WALL]: '#1d1714', [T.CAVE_WATER]: '#1f3f6e', [T.BOSS_FLOOR]: '#5a4870',
[T.PIER]: '#a8733e', [T.WHIRLPOOL]: '#9a8ad8',
};

export function renderMiniMap(game, canvas, full = false) {
const f = game.field;
const m = f.map;
if (!m) return;
const ctx = ctxOf(canvas);
const pxPer = full ? Math.max(2, Math.min(5, Math.floor(Math.min(innerWidth * 0.86 / m.w, innerHeight * 0.72 / m.h)))) : 2;
let x0 = 0, y0 = 0, w = m.w, h = m.h;
if (!full) {
w = Math.floor(canvas.width / pxPer);
h = Math.floor(canvas.height / pxPer);
x0 = Math.floor(f.me.x - w / 2);
y0 = Math.floor(f.me.y - h / 2);
} else {
canvas.width = m.w * pxPer;
canvas.height = m.h * pxPer;
}
ctx.fillStyle = '#0a0b1e';
ctx.fillRect(0, 0, canvas.width, canvas.height);
for (let y = 0; y < h; y++) {
for (let x = 0; x < w; x++) {
const mx = x0 + x, my = y0 + y;
if (mx < 0 || my < 0 || mx >= m.w || my >= m.h) continue;
if (!f.isExplored(mx, my)) continue;
const t = m.gates.length ? effectiveTile(m, mx, my, (fl) => f.gateFlag(fl)) : tileAt(m, mx, my);
ctx.fillStyle = themeHex(MAP_COLORS[t] || TILE_INFO[t]?.mapColor || (t >= 30 && t < 70 ? '#c8bfae' : '#555'), m.theme, t);
ctx.fillRect(x * pxPer, y * pxPer, pxPer, pxPer);
}
}
const dot = (x, y, c, r = 2) => {
ctx.fillStyle = '#000';
ctx.fillRect((x - x0) * pxPer - r - 1, (y - y0) * pxPer - r - 1, r * 2 + 2, r * 2 + 2);
ctx.fillStyle = c;
ctx.fillRect((x - x0) * pxPer - r, (y - y0) * pxPer - r, r * 2, r * 2);
};

const labels = m.id === 'overworld' ? Object.values(PLACES) : m.labels || [];
if (full) {
for (const p of labels) {
if (!f.isExplored(p.x + Math.floor(p.w / 2), p.y + Math.floor(p.h / 2))) continue;
ctx.fillStyle = '#fff';
ctx.font = canvasFont(Math.max(10, pxPer * 4), p.name);
ctx.fillText(p.name, Math.max(2, (p.x - x0) * pxPer), Math.max(12, (p.y - y0) * pxPer - 3));
}
}

for (const b of m.boards || []) {
if (!f.isExplored(b.x, b.y)) continue;
const ic = mapIconCanvas(b.kind);
const px = Math.round((b.x + 0.5 - x0) * pxPer - ic.width / 2), py = Math.round((b.y + 0.5 - y0) * pxPer - ic.height / 2);
if (px + ic.width < 0 || py + ic.height < 0 || px > canvas.width || py > canvas.height) continue;
ctx.drawImage(ic, px, py);
}
drawQuestMarks(game, ctx, canvas, x0, y0, pxPer, full);
if (m.c11c) drawC11cMini(game, ctx, x0, y0, pxPer, full); // 第103回 A班: アルゴルが 今 いる 台
for (const o of f.others.values()) dot(o.x, o.y, o.partyId === game.party?.id ? '#ffd66b' : '#8fd0ff', full ? 3 : 2);
const blink = Math.floor(performance.now() / 300) % 2;
dot(f.me.x, f.me.y, blink ? '#ff5a5a' : '#ffffff', full ? 3 : 2);
}


const DIR8 = ['東', '南東', '南', '南西', '西', '北西', '北', '北東'];
export function questDirection(game) {
const f = game.field;
const m = visibleMarks(game.me, questMarks(game.me, f.mapId, currentObjective(game))).find((x) => x.kind === 'main');

if (!m) {
const hop = difficultyOf(game.me).mainMarks ? questHop(game.me, f.mapId, currentObjective(game)) : null;
if (!hop) return '';
return hop.how === 'rura' ? `次の行き先へは、ルーラ（帰り道の羽）で「${hop.name}」へ飛ぶと近い。` : `次の行き先へは、空をとんで「${hop.name}」へ行こう。`;
}
if (m.sky) return `次の行き先へは、この地方の${m.sky === 'north' ? '北' : '南'}のはしから、空をとんで行ける。`;
const dx = m.x + 0.5 - f.me.x, dy = m.y + 0.5 - f.me.y;
const dist = Math.hypot(dx, dy);
if (dist < 3) return m.via ? '次の行き先へは、すぐそこの出入り口から行ける。' : '次の行き先は、すぐ近くだ。';
const i = ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8;
const where = `ここから${DIR8[i]}${dist > 40 ? 'のずっと先' : 'のほう'}`;
return m.via ? `次の行き先へは、${where}にある出入り口から行ける。` : `次の行き先は、${where}。`;
}
export async function partyTalk(game) {
const g = game;
const obj = currentObjective(g);
const p = g.party;
const speakers = [];
for (const s of p?.supports || []) speakers.push(memberTalk({ key: s.key, name: s.name, species: s.species }, obj));
for (const gu of p?.guests || []) speakers.push(memberTalk({ key: gu.id, name: gu.name }, obj));
g.audio.sfx('confirm');
if (!speakers.length) await g.script.say(g.me.name, talkFor(obj, 'self'));
for (const sp of speakers.slice(0, 4)) await g.script.say(sp.mon ? '' : sp.name, sp.text);
const dir = questDirection(g);
if (dir) await g.script.say('', `――${dir}`);
const side = sideQuestHint(g.me);
if (side) await g.script.say('', side);
g.script.closeDialog();
}



const QUEST_COLORS = { main: '#ff5fd2', sub: '#5fd8ff', subReady: '#7dff8a', ask: '#ffd84a' }; // ask … 困っている人（第50回 N4）
export function currentObjective(game) {
return game.visitingLeader?.() ? game.party?.objective : game.me?.objective;
}

const CLOCK_COVER = 20, ARROW_HALF = 6;
const underClock = (px, py, canvas, size) => px < size && py > canvas.height - size;

export function clearOfClock(px, py, canvas) {
const size = CLOCK_COVER + ARROW_HALF;
if (!underClock(px, py, canvas, size)) return [px, py];
return px <= canvas.height - py ? [px, canvas.height - size] : [size, py];
}
function drawQuestMarks(game, ctx, canvas, x0, y0, pxPer, full) {

const marks = visibleMarks(game.me, questMarks(game.me, game.field.mapId, currentObjective(game)));
const t = performance.now();
const pulse = 0.5 + 0.5 * Math.sin(t / 220);

marks.sort((a, b) => (b.kind === 'main') - (a.kind === 'main'));
for (const m of marks.reverse()) {
const col = QUEST_COLORS[m.kind];
let px = (m.x + 0.5 - x0) * pxPer, py = (m.y + 0.5 - y0) * pxPer;
const r = full ? Math.max(5, pxPer * 1.6) : 4;

const out = px < r || py < r || px > canvas.width - r || py > canvas.height - r || (!full && underClock(px, py, canvas, CLOCK_COVER));

if (out && full && px >= -pxPer && py >= -pxPer && px <= canvas.width + pxPer && py <= canvas.height + pxPer) {
px = Math.max(r + 1, Math.min(canvas.width - r - 1, px));
py = Math.max(r + 1, Math.min(canvas.height - r - 1, py));
} else if (out) {
if (full) continue;

const cx = canvas.width / 2, cy = canvas.height / 2;
const ang = Math.atan2(py - cy, px - cx);
const k = Math.min((cx - 5) / Math.max(1e-6, Math.abs(Math.cos(ang))), (cy - 5) / Math.max(1e-6, Math.abs(Math.sin(ang))));
[px, py] = clearOfClock(cx + Math.cos(ang) * k, cy + Math.sin(ang) * k, canvas);
ctx.save();
ctx.translate(px, py);
ctx.rotate(ang);
ctx.fillStyle = '#000';
ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -5); ctx.lineTo(-4, 5); ctx.closePath(); ctx.fill();
ctx.fillStyle = col;
ctx.beginPath(); ctx.moveTo(4.5, 0); ctx.lineTo(-3, -3.5); ctx.lineTo(-3, 3.5); ctx.closePath(); ctx.fill();
ctx.restore();
continue;
}
ctx.save();
ctx.translate(px, py);
if (m.kind === 'main') {

ctx.globalAlpha = 0.35 + 0.4 * pulse;
ctx.fillStyle = col;
ctx.beginPath(); ctx.arc(0, 0, r * (1.5 + 0.5 * pulse), 0, Math.PI * 2); ctx.fill();
ctx.globalAlpha = 1;
ctx.fillStyle = '#000';
ctx.beginPath(); ctx.moveTo(0, -r - 1.5); ctx.lineTo(r + 1.5, 0); ctx.lineTo(0, r + 1.5); ctx.lineTo(-r - 1.5, 0); ctx.closePath(); ctx.fill();
ctx.fillStyle = col;
ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0); ctx.closePath(); ctx.fill();
} else {
ctx.fillStyle = '#000';
ctx.beginPath(); ctx.arc(0, 0, r * 0.85 + 1.5, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = col;
ctx.beginPath(); ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2); ctx.fill();
if (full && m.kind === 'subReady') {
ctx.fillStyle = '#000';
ctx.font = canvasFont(Math.max(9, r * 1.5), '!');
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText('!', 0, 0.5);
}
}
ctx.restore();
if (full) {
let label = m.via ? `${m.label}（この先）` : m.label;
ctx.font = canvasFont(Math.max(10, pxPer * 3.4), label);

if (ctx.measureText(label).width > canvas.width - 4) label = m.label;
ctx.lineWidth = 3;
ctx.strokeStyle = '#000';
ctx.fillStyle = col;
const tx = Math.max(2, Math.min(canvas.width - ctx.measureText(label).width - 2, px + r + 3));
const ty = Math.max(12, py - r - 2);
ctx.strokeText(label, tx, ty);
ctx.fillText(label, tx, ty);
}
}
}


function mapLegend(game) {
const f = game.field;
const seen = new Map();
for (const b of f.map.boards || []) if (f.isExplored(b.x, b.y) && !seen.has(b.kind)) seen.set(b.kind, b.name);
if (!seen.size) return null;
const box = el('div', { class: 'map-legend small' });
for (const [kind, name] of seen) box.append(el('span', { class: 'lg' }, el('img', { src: boardIconURL(kind), alt: '' }), name));
return box;
}

export function openWorldMap(game) {
if (document.querySelector('.worldmap')) return;
const back = el('div', { class: 'modal-back' });
const box = el('div', { class: 'win panel center-panel worldmap', style: { width: 'auto', maxWidth: '96vw' } });
const cv = makeCanvas(10, 10);
const head = el('div', { class: 'wm-head' }, el('span', { class: 'gold', text: game.field.map.name }),
el('button', { class: 'btn closebtn', text: '✕ 閉じる', 'aria-label': '地図を閉じる' }));

const dif = difficultyOf(game.me);
const qlg = dif.mainMarks || dif.subMarks ? el('div', { class: 'map-legend small' },
dif.mainMarks ? el('span', { class: 'lg' }, el('i', { class: 'qdot qmain' }), '次の行き先') : null,
dif.subMarks ? el('span', { class: 'lg' }, el('i', { class: 'qdot sub' }), 'たのまれごと') : null,
dif.subMarks ? el('span', { class: 'lg' }, el('i', { class: 'qdot ready' }), '報告できる') : null) : null;
box.append(...[head, cv, qlg, mapLegend(game)].filter(Boolean), el('div', { class: 'small muted', text: `赤い点: 自分　黄色: パーティー　青: 家族　（${game.input.touch ? 'タップで閉じる' : 'B/Xで閉じる'}）` }));
document.getElementById('ui').append(back, box);
renderMiniMap(game, cv, true);
const iv = setInterval(() => renderMiniMap(game, cv, true), 400);
const h = { el: box, onNav: (a) => { if (a === 'b' || a === 'a' || a === 'map') close(); } };
const close = () => {
clearInterval(iv);
game.input.pop(h);
back.remove();
box.remove();
game.audio.sfx('cancel');
};
box.addEventListener('click', close);
back.addEventListener('click', close);
game.input.push(h);
}



let simpleCssOn = false;
function addSimpleCss() {
if (simpleCssOn || typeof document === 'undefined') return;
simpleCssOn = true;
const st = document.createElement('style');
st.textContent = '.skills-view .sk-head .simple-note { text-align: right; font-size: 0.72em; color: var(--muted, #aab); margin: 0.05em 0.2em 0.1em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }';
document.head.append(st);
}
