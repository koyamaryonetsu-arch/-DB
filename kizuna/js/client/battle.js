
import { el, esc, ListMenu, toast } from './ui/dom.js?v=bcf5f347c9f8';
import { favApply, favFullText } from '../shared/favorites.js?v=bcf5f347c9f8';

import { favBattleSecs, favBattleTabs, favBattleItems, favBattleStart, favBattleHooks, favSortStart } from './battle-fav.js?v=bcf5f347c9f8';
import { FAV_SORT_LABEL } from './ui/r120-css.js?v=bcf5f347c9f8';

import { skillListShown, skillListHidden } from './battle-r131.js?v=bcf5f347c9f8';
import { ABILITIES, ELEMENT_NAMES, abilityRole } from '../shared/data/abilities.js?v=bcf5f347c9f8';

import { abilityFor, abilityLabel } from '../shared/ability-label.js?v=bcf5f347c9f8';
import { ITEMS } from '../shared/data/items.js?v=bcf5f347c9f8';
import { JOBS } from '../shared/data/jobs.js?v=bcf5f347c9f8';
import { jobShort } from '../shared/job-label.js?v=bcf5f347c9f8';
import { MONSTERS } from '../shared/data/monsters.js?v=bcf5f347c9f8';

import { ensureVariantId } from '../shared/data/variants.js?v=bcf5f347c9f8';
import { mpCost, weaponOk, mahoukenOptions, comboAllowed, battleAbilityOk } from '../shared/stats.js?v=bcf5f347c9f8';
import { PACE, someoneChoosing } from '../shared/battle-pace.js?v=bcf5f347c9f8';
import { affinityOf, attackReach, spellSealed, SEALED_REASON, familyFight } from '../shared/battle.js?v=bcf5f347c9f8';

import { lastCmd, rememberCmd, cmdStart, lastUsed, rememberUsed, usedTab, pickStart } from './battle-cursor.js?v=bcf5f347c9f8';
import { hiraSoonKeys, hiraSoonLine } from '../shared/hira-soon.js?v=bcf5f347c9f8';
import { myDualOptions, dualMenu, showInvite, askingName, waitText, onDualWait, onDualWaitEnd, onDualHold, onDualAnswer, onDualBreak, dualPre, dualFx } from './battle-dual.js?v=bcf5f347c9f8';
import { TACTICS, tacticsItemHtml } from '../shared/ai.js?v=bcf5f347c9f8';
import { faceURL } from './field.js?v=bcf5f347c9f8';
import { monsterCanvas, monsterFine } from './render/monsters.js?v=bcf5f347c9f8';
import { whiteCopy, ctxOf, makeCanvas } from './render/pixel.js?v=bcf5f347c9f8';
import { battleBackground, Effects, BW, BH, BRES, glowSprite } from './render/battlefx.js?v=bcf5f347c9f8';
import { PARTY_ANIMS, JOB2_SFX } from './render/battlefx-jobs2.js?v=bcf5f347c9f8';
import { PARTY_ANIMS3, JOB3_SFX } from './render/battlefx-jobs3.js?v=bcf5f347c9f8';
import { SIG4, JOB4_SFX, sigAnim } from './render/battlefx-jobs4.js?v=bcf5f347c9f8';

import { r27Anim, r27Hit, r27Sfx, playAllyR27 } from './render/battlefx-r27.js?v=bcf5f347c9f8';
import { JOB5_SFX } from './render/battlefx-jobs5.js?v=bcf5f347c9f8';
import { JOB6_SFX } from './render/battlefx-jobs6.js?v=bcf5f347c9f8';

import { JOB7_SFX, JOB7_HIT, PARTY_ANIMS7 } from './render/battlefx-jobs7.js?v=bcf5f347c9f8';

import { JOB8_SFX, JOB8_HIT, PARTY_ANIMS8 } from './render/battlefx-jobs8.js?v=bcf5f347c9f8';

import { R41B_SFX, R41B_HIT, PARTY_ANIMS_R41B } from './render/battlefx-r41b.js?v=bcf5f347c9f8';

import { R41A_SFX, R41A_HIT, PARTY_ANIMS_R41A } from './render/battlefx-r41a.js?v=bcf5f347c9f8';

import { R43J_SFX, R43J_HIT, PARTY_ANIMS_R43J } from './render/battlefx-r43j.js?v=bcf5f347c9f8';

import { R66B_SFX, R66B_HIT } from './render/battlefx-r66b.js?v=bcf5f347c9f8';

import { R66A_SFX, R66A_HIT } from './render/battlefx-r66a.js?v=bcf5f347c9f8';

import { R66C_SFX, R66C_HIT, PARTY_ANIMS_R66C } from './render/battlefx-r66c.js?v=bcf5f347c9f8';

import { R66D_SFX, R66D_HIT } from './render/battlefx-r66d.js?v=bcf5f347c9f8';

import { R66E1_SFX, R66E1_HIT } from './render/battlefx-r66e1.js?v=bcf5f347c9f8';

import { R66E2_SFX, R66E2_HIT, PARTY_ANIMS_R66E2 } from './render/battlefx-r66e2.js?v=bcf5f347c9f8';

import { R82A_SFX, R82A_HIT } from './render/battlefx-r82a.js?v=bcf5f347c9f8';
import { r82aPresent } from './battle-r82a.js?v=bcf5f347c9f8';

import { R82B_SFX, R82B_HIT } from './render/battlefx-r82b.js?v=bcf5f347c9f8';
import { tamaMenu } from './battle-r82b.js?v=bcf5f347c9f8';

import { R83B_SFX, R83B_HIT } from './render/battlefx-r83b.js?v=bcf5f347c9f8';
import { r83bPresent } from './battle-r83b.js?v=bcf5f347c9f8';

import { R83A_SFX, R83A_HIT } from './render/battlefx-r83a.js?v=bcf5f347c9f8';
import { sakusenMenu } from './battle-r83a.js?v=bcf5f347c9f8';

import { R84B_SFX, R84B_HIT } from './render/battlefx-r84b.js?v=bcf5f347c9f8';
import { formMenu, r84bPresent } from './battle-r84b.js?v=bcf5f347c9f8';

import { R84A_SFX, R84A_HIT, setReiShots } from './render/battlefx-r84a.js?v=bcf5f347c9f8';
import { reiTag, reiBlock } from './battle-r84a.js?v=bcf5f347c9f8';

import { R85B_SFX, R85B_HIT } from './render/battlefx-r85b.js?v=bcf5f347c9f8';
import { ryuMenu, r85bPresent } from './battle-r85b.js?v=bcf5f347c9f8';


import { R85A_SFX, R85A_HIT } from './render/battlefx-r85a.js?v=bcf5f347c9f8';
import { r85aRow, r85aPresent } from './battle-r85a.js?v=bcf5f347c9f8';

import { R86B_SFX, R86B_HIT } from './render/battlefx-r86b.js?v=bcf5f347c9f8';
import { r86bPresent } from './battle-r86b.js?v=bcf5f347c9f8';

import { R86A_SFX, R86A_HIT } from './render/battlefx-r86a.js?v=bcf5f347c9f8';

import { KIZUNA_SFX, KIZUNA_HIT } from './render/kizuna-art.js?v=bcf5f347c9f8';

import { R88_SFX, R88_HIT } from './render/battlefx-r88.js?v=bcf5f347c9f8';
import { r86aPresent } from './battle-r86a.js?v=bcf5f347c9f8';

import { R88M_SFX, R88M_HIT } from './render/battlefx-r88m.js?v=bcf5f347c9f8';
import { r88mPresent } from './battle-r88m.js?v=bcf5f347c9f8';

import { PK_ANIMS, PK_SFX, PK_HIT, PK_ALLY_FX } from './render/battlefx-pokemon.js?v=bcf5f347c9f8';
import { DQ_ANIMS, DQ_SFX, DQ_HIT, DQ_ALLY_FX } from './render/battlefx-dqm.js?v=bcf5f347c9f8';

import { axTiming, axHoldMs, axAllyFx, axIsParty, axEventAnim, axEventOpts, axEnemyPose, axDef } from './render/axfx.js?v=bcf5f347c9f8';

import { AX_HIRA_PRE_MS } from '../shared/ax-time.js?v=bcf5f347c9f8';
import { enemyActKind, startEnemyAct, actPose, actColor, hitStyle, closeUp } from './render/enemyfx.js?v=bcf5f347c9f8';
import { targetTag } from './ui/info.js?v=bcf5f347c9f8';

import { fillStatusRow, drawEnemyMarks } from './battle-buffs.js?v=bcf5f347c9f8';
import { chantWord } from '../shared/battle-state-r134.js?v=bcf5f347c9f8';

import { hitPops, hitPopOffset, totalPopOffset, nextPopOffset, clearPop, HIT_POP_GAP } from './battle-hitpop.js?v=bcf5f347c9f8';
import { battleSkillText, battleItemText, favHint, favKeyHint, autoKeyHint, AUTO_OFF_TAG, AUTO_OFF_TITLE, AUTO_OFF_BTN, AUTO_ON_BTN } from './ui/skillinfo.js?v=bcf5f347c9f8';

import { skillTabs, abilityElements, battleStartTab, otherStartTab, OTHER_PAGE_LABEL } from '../shared/skill-tabs.js?v=bcf5f347c9f8';

import { sortByStdPower } from '../shared/skill-sort.js?v=bcf5f347c9f8';

import { wkToken, MARK_NAMES, ATK_KEY } from '../shared/skill-identity.js?v=bcf5f347c9f8';

import { wkMarkOf, wkPreviewKey, wkPreviewMarks, drawWkTag, stageBlocks, WK_TAG_H } from './battle-wk.js?v=bcf5f347c9f8';
import './ui/r69-css.js?v=bcf5f347c9f8';

import './ui/r111-css.js?v=bcf5f347c9f8';
import './ui/r35-css.js?v=bcf5f347c9f8';

import './ui/r114-css.js?v=bcf5f347c9f8';
import { bindBattlePad, battlePadMenu, TACTICS_CMD, tacticsToast } from './battle-pad.js?v=bcf5f347c9f8';
import { battleWagon, battleSwapMenu, applyBattleSwap, wagonSwapFx } from './ui/wagon.js?v=bcf5f347c9f8';
import { ENEMY_RATE_NAMES } from '../shared/data/difficulty.js?v=bcf5f347c9f8';
import { ResultSheet } from './ui/result.js?v=bcf5f347c9f8';
import { paintRare } from './ui/rarity.js?v=bcf5f347c9f8';

import { CH4_ALLY_FX, ch4ItemEntries, ch4ItemPick, ch4ItemInfo, ch4Present, vanishFx, drawShade, drawBurrow } from './battle-ch4.js?v=bcf5f347c9f8';

import { templeSprite, templeDraw, templeStart, TEMPLE_SFX } from './battle-temple.js?v=bcf5f347c9f8';

import { towerDraw, TOWER_SFX } from './battle-ch5.js?v=bcf5f347c9f8';

import { gaiaSprite, GAIA_SFX } from './battle-gaia.js?v=bcf5f347c9f8';

import { noctoSprite, NOCTO_SFX } from './battle-nocto.js?v=bcf5f347c9f8';

import { EARTH_SFX, earthReachItem, earthReachPick, REACH_INFO } from './battle-earth.js?v=bcf5f347c9f8';

import { FINAL_SFX, FINAL_HIT, FINAL_OWN_TELE, finalCmdItems, finalCmdPick } from './battle-final.js?v=bcf5f347c9f8';

import { c8rCmdItems, c8rCmdPick, C8R_SFX } from './battle-c8r.js?v=bcf5f347c9f8';

import { c9aStart, c9aStatus, C9A_SFX } from './battle-c9a.js?v=bcf5f347c9f8';

import { C9B_SFX } from './battle-c9b.js?v=bcf5f347c9f8';

import { C9C_SFX } from './battle-c9c.js?v=bcf5f347c9f8';

import { C9D_SFX } from './battle-c9d.js?v=bcf5f347c9f8';

import { C10A_SFX } from './battle-c10a.js?v=bcf5f347c9f8';

import { C10B_SFX } from './battle-c10b.js?v=bcf5f347c9f8';

import { C10C_SFX } from './battle-c10c.js?v=bcf5f347c9f8';

import { C10D_SFX } from './battle-c10d.js?v=bcf5f347c9f8';

import { C11A_SFX } from './battle-c11a.js?v=bcf5f347c9f8';

import { C11B_SFX } from './battle-c11b.js?v=bcf5f347c9f8';

import { C11C_SFX } from './battle-c11c.js?v=bcf5f347c9f8';

import { C11D_SFX } from './battle-c11d.js?v=bcf5f347c9f8';

import { C12A_SFX } from './battle-c12a.js?v=bcf5f347c9f8';

import { C12B_SFX } from './battle-c12b.js?v=bcf5f347c9f8';

import { C12C_SFX } from './battle-c12c.js?v=bcf5f347c9f8';

import { C12D_SFX } from './battle-c12d.js?v=bcf5f347c9f8';

import { C13A_SFX } from './battle-c13a.js?v=bcf5f347c9f8';

import { C13B_SFX, c13bBurrowArt } from './battle-c13b.js?v=bcf5f347c9f8';

import { C13C_SFX } from './battle-c13c.js?v=bcf5f347c9f8';

import { C13D_SFX } from './battle-c13d.js?v=bcf5f347c9f8';

import { PHANTOM_SFX } from './battle-phantom.js?v=bcf5f347c9f8';

import { CH6_SFX, CH6_OWN_TELE } from './battle-ch6.js?v=bcf5f347c9f8';

import { ROAD_SFX } from './battle-road.js?v=bcf5f347c9f8';

import { TOKEI_SFX } from './battle-tokei.js?v=bcf5f347c9f8';

import { TOKEI6_SFX, tokei6Sprite } from './battle-tokei6.js?v=bcf5f347c9f8';

import { c7iSprite, C7I_SFX } from './battle-c7i.js?v=bcf5f347c9f8';

import { C8A_SFX } from './battle-c8a.js?v=bcf5f347c9f8';

import { C8B_SFX } from './battle-c8b.js?v=bcf5f347c9f8';

import { C8C_SFX } from './battle-c8c.js?v=bcf5f347c9f8';

import { C7_SFX } from './battle-c7.js?v=bcf5f347c9f8';

import { C7S_SFX } from './battle-c7s.js?v=bcf5f347c9f8';

import { talkBind, talkUnbind, talkSnap, talkDoneEv, talkStart, talkUpdate, talkBusy } from './battle-talk.js?v=bcf5f347c9f8';


let battleRes = BRES;


const FINE_RES_MAX = 6;

const whiteCache = new WeakMap();
function white(img, color = '#ffffff') {
let m = whiteCache.get(img);
if (!m) { m = {}; whiteCache.set(img, m); }
if (!m[color]) m[color] = whiteCopy(img, color);
return m[color];
}


const HIT_DELAY = {

...FINAL_HIT,
fire1: 320, fire2: 360, fire3: 400, void: 340, ice1: 260, ice2: 180, minadein: 220, slash_light: 100, strash: 300,
holy_punch: 60, mahouken: 150, fire_wave: 120, wind2: 150, blast2: 110, dark1: 120,
bolt1: 60, bolt2: 180, gigabreak: 250, whip: 200, shuriken: 260, dragon_beam: 380, summon: 420, meteor: 480, dark_slash: 120,
slash_heavy: 110, slash_multi: 120, hit: 20, hit_all: 20, tackle: 140, bat_swing: 110, ball: 200, train: 180, cards: 240, hearts: 420,
coins: 380, ice_arrow: 220, holy: 160, blizzard: 350, cross_slash: 260, rock_smash: 120,
};
Object.assign(HIT_DELAY, JOB7_HIT);
Object.assign(HIT_DELAY, JOB8_HIT);
Object.assign(HIT_DELAY, R41B_HIT);
Object.assign(HIT_DELAY, R41A_HIT);
Object.assign(HIT_DELAY, R43J_HIT);

Object.assign(HIT_DELAY, R66B_HIT);
Object.assign(HIT_DELAY, R66A_HIT);
Object.assign(HIT_DELAY, R66C_HIT);
Object.assign(HIT_DELAY, R66D_HIT);
Object.assign(HIT_DELAY, R66E1_HIT);
Object.assign(HIT_DELAY, R66E2_HIT);
Object.assign(HIT_DELAY, R82A_HIT);
Object.assign(HIT_DELAY, R82B_HIT);
Object.assign(HIT_DELAY, R83B_HIT);
Object.assign(HIT_DELAY, R83A_HIT);
Object.assign(HIT_DELAY, R84B_HIT);
Object.assign(HIT_DELAY, R84A_HIT);
Object.assign(HIT_DELAY, R85B_HIT);
Object.assign(HIT_DELAY, R85A_HIT);
Object.assign(HIT_DELAY, R86B_HIT);
Object.assign(HIT_DELAY, R86A_HIT);
Object.assign(HIT_DELAY, KIZUNA_HIT);
Object.assign(HIT_DELAY, R88_HIT);
Object.assign(HIT_DELAY, R88M_HIT);
Object.assign(HIT_DELAY, PK_HIT);
Object.assign(HIT_DELAY, DQ_HIT);
const SPELL_ANIMS = new Set(['fire1', 'fire2', 'fire3', 'fire_wave', 'fire_tornado', 'ice1', 'ice2', 'wind1', 'wind2', 'blast1', 'blast2', 'void', 'dark1', 'meteor']);
const ELEM_COLORS = {
fire: ['#ff5a2a', '#ff9a3a', '#ffe07a'], ice: ['#9ae6ff', '#e6fbff', '#5ab8e8'], wind: ['#d8ffe0', '#9af0b0', '#ffffff'],
blast: ['#ffffff', '#ffd66b', '#ff8a2a'], dark: ['#8a5ac8', '#3a2a5a', '#c8a8f0'], light: ['#ffffff', '#fff6b0', '#ffd66b'],
bolt: ['#ffffff', '#fff6b0', '#9ad8ff'], water: ['#2f7bff', '#a8d0ff', '#e8f4ff'],
};


function allyFxKind(anim, fx, ab) {
const eff = ab?.effect;
if (eff) {
if (eff.type === 'heal' || eff.type === 'cure') return 'heal';
if (eff.type === 'revive') return 'revive';
if (eff.type === 'buff') return 'up';
if (eff.type === 'debuff') return 'down';
if (eff.type === 'cover') return 'shield';
if (eff.type === 'charge') return 'charge';
if (eff.type === 'status') return eff.status === 'sleep' ? 'sleep' : eff.status === 'poison' ? 'poison' : 'dark';
}
if (CH4_ALLY_FX[anim]) return CH4_ALLY_FX[anim];
if (PK_ALLY_FX[anim]) return PK_ALLY_FX[anim];
if (DQ_ALLY_FX[anim]) return DQ_ALLY_FX[anim];
if (axAllyFx(anim)) return axAllyFx(anim);
const el = fx.element;
if (/^bolt|gigabreak|dragon_beam/.test(anim) || el === 'bolt') return 'bolt';
if (anim === 'dark_slash') return 'dark';
if (/^fire|blast|meteor|summon/.test(anim) || el === 'fire') return 'fire';
if (/^ice/.test(anim) || el === 'ice' || el === 'water') return 'ice';
if (/^wind/.test(anim) || el === 'wind') return 'wind';
if (anim === 'dark1' || el === 'dark' || anim === 'void') return 'dark';
if (anim === 'sleep') return 'sleep';
if (anim === 'quake') return 'quake';
if (anim === 'stage' || anim === 'dance' || anim === 'hearts') return 'up';
if (/^heal|revive/.test(anim)) return anim === 'revive' ? 'revive' : 'heal';
if (anim === 'buff' || anim === 'warcry') return 'up';
if (anim === 'debuff') return 'down';
if (anim === 'guard') return 'shield';
if (anim === 'charge') return 'charge';
return 'claw';
}

const ANIM_SFX = {
fire1: 'fire', fire2: 'fire', fire3: 'fire', fire_wave: 'fire', fire_tornado: 'fire', ice1: 'ice', ice2: 'ice', wind1: 'wind', wind2: 'wind',
blast1: 'blast', blast2: 'blast', void: 'void', dark1: 'dark', minadein: 'bolt', heal1: 'heal', heal2: 'heal', heal_dance: 'heal', revive: 'heal',
buff: 'buff', debuff: 'debuff', sleep: 'sleep', dance: 'buff', breath: 'wind', quake: 'rumble', charge: 'buff', guard: 'buff',
warcry: 'buff', tackle: 'hit', bite: 'hit',
bolt1: 'bolt', bolt2: 'thunder', gigabreak: 'thunder', whip: 'hit', shuriken: 'miss', dragon_beam: 'void', summon: 'fire', meteor: 'blast', dark_slash: 'dark',
bat_swing: 'bat', train: 'train', cards: 'miss', hearts: 'buff', coins: 'item', laugh: 'buff', ice_arrow: 'ice', holy: 'heal', blizzard: 'ice',
heal_ring: 'heal', stage: 'buff', cross_slash: 'smash', rock_smash: 'smash', ball: 'miss',

notes: 'sleep', odama: 'smash', pillow: 'hit', camera: 'sparkle', stamp: 'stamp', siren: 'warn', water: 'wind',
fruits: 'debuff', fruits_big: 'blast', storm: 'wind', horn: 'warn', redtrain: 'train',

sandstorm: 'wind', sand_vortex: 'rumble', mirage: 'dark',

...JOB2_SFX,

...JOB3_SFX,

...JOB4_SFX,

...JOB5_SFX,

...JOB6_SFX,

...JOB7_SFX,

...JOB8_SFX,

...R41B_SFX,

...R41A_SFX,

...R43J_SFX,

...R66B_SFX,

...R66A_SFX,

...R66D_SFX,

...R66E1_SFX,

...PK_SFX,

...DQ_SFX,

...TEMPLE_SFX,

...TOWER_SFX,

...GAIA_SFX,

...NOCTO_SFX,

...EARTH_SFX,

...FINAL_SFX,
...PHANTOM_SFX,
...CH6_SFX,
...ROAD_SFX,
...TOKEI_SFX,
...TOKEI6_SFX,
...C7_SFX,
...C7S_SFX,
...C7I_SFX,
...C8A_SFX,
...C8B_SFX,
...C8C_SFX,
...C8R_SFX,
...C9A_SFX,
...C9B_SFX,
...C9C_SFX,
...C9D_SFX,
...C10A_SFX,
...C10B_SFX,
...C10C_SFX,
...C10D_SFX,
...C11A_SFX,
...C11B_SFX,
...C11C_SFX,
...C11D_SFX,
...C12A_SFX,
...C12B_SFX,
...C12C_SFX,
...C12D_SFX,
...C13A_SFX,
...C13B_SFX,
...C13C_SFX,
...C13D_SFX,
};

Object.assign(ANIM_SFX, R66C_SFX);

Object.assign(ANIM_SFX, R66E2_SFX);

Object.assign(ANIM_SFX, R82A_SFX);
Object.assign(ANIM_SFX, R82B_SFX);

Object.assign(ANIM_SFX, R83B_SFX);
Object.assign(ANIM_SFX, R83A_SFX);
Object.assign(ANIM_SFX, R84B_SFX);
Object.assign(ANIM_SFX, R84A_SFX);
Object.assign(ANIM_SFX, R85B_SFX);
Object.assign(ANIM_SFX, R85A_SFX);
Object.assign(ANIM_SFX, R86B_SFX);
Object.assign(ANIM_SFX, R86A_SFX);
Object.assign(ANIM_SFX, KIZUNA_SFX);
Object.assign(ANIM_SFX, R88_SFX);
Object.assign(ANIM_SFX, R88M_SFX);


const BULB_SVG = '<svg viewBox="0 0 16 20" width="100%" height="100%" shape-rendering="crispEdges"><path fill="#fff6b0" d="M5 1h6v1h2v2h1v5h-1v2h-1v2h-1v2H5v-2H4v-2H3V9H2V4h1V2h2z"/><path fill="#ffd66b" d="M6 3h1v1H6zM4 5h1v3H4z"/><path fill="#fffbe6" d="M6 2h4v1H6z"/><path fill="#9aa0b8" d="M5 15h6v1H5zM5 17h6v1H5z"/><path fill="#6a6f88" d="M5 16h6v1H5zM6 18h4v1H6z"/></svg>';


export const FOLLOW_MAX_MS = 45000;
export const FOLLOW_SHOW_MS = 1200;

export class BattleScene {
constructor(game, msg) {
this.game = game;
this.id = msg.snap.id;
this.mine = msg.mine || [];
this.readyQ = []; // コマンドを まっている じぶんの キャラ（じぶん・めいれいさせろの なかま）
this.cur = null; // いま コマンドを えらんでいる キャラ
this.boss = !!msg.boss;
this.canFlee = msg.snap.canFlee;

this.noSpells = !!msg.snap.noSpells;

this.dualUsed = new Set(msg.snap.dualUsed || []);

this.mirror = msg.snap.mirror ? { ...msg.snap.mirror } : null;

this.enemyRate = ENEMY_RATE_NAMES[msg.snap.enemyRate] ? msg.snap.enemyRate : 1;
this.c = new Map();
for (const c of msg.snap.combatants) {
ensureVariantId(c.species);
ensureVariantId(c.mon);
}
for (const c of msg.snap.combatants) this.c.set(c.id, { ...c, flash: 0, dead: !c.alive ? 1 : 0, lunge: 0 });

this.tried = new Set();

this.wkLocal = new Map();

this.fxSpeed = msg.snap.speed || 1;
this.textSpeed = msg.snap.textSpeed || 1;

this.waitMode = !!msg.snap.wait;

this.talkWait = !!msg.snap.talkWait;
this.fx = new Effects();
this.bg = battleBackground(msg.snap.bg);
this.queue = [];
this.showing = null;
this.time = 0;
this.ended = false;
this.lock = false;
this.build();
talkBind(this);

if (msg.resume || msg.joined) talkSnap(this, msg.snap);

templeStart(this, msg.snap);

c9aStart(this, msg.snap);

const sa = this.game.sceneAudio;
const f = this.game.field;
const bgm = sa ? sa.battleTrack({ snap: msg.snap, boss: this.boss, story: !!msg.story, mapId: f?.mapId, map: f?.map }) : msg.snap.bgm || (this.boss ? 'boss' : 'battle');
this.game.audio.play(bgm, { force: true });
sa?.battleStart();
const names = this.enemyNames();
if (msg.resume) this.say(['つなぎ直した！戦いの続きだ！']);
else if (msg.joined) this.say([`${names}との戦いにかけつけた！`]);
else this.say([msg.preemptive === 'ally' ? '魔物はまだこちらに気づいていない！' : msg.preemptive === 'enemy' ? '魔物たちがいきなりおそいかかってきた！' : `${names}が現れた！`]);

for (const id of this.mine) {
const c = this.c.get(id);
if (c?.ready && c.alive && !c.auto && !this.readyQ.includes(id)) this.readyQ.push(id);
}
if (this.readyQ.length) this.nextCommand();
}

enemyNames() {
const counts = {};
for (const c of this.c.values()) if (c.side === 'enemy') counts[c.species] = (counts[c.species] || 0) + 1;
return Object.entries(counts).map(([sp, n]) => (n > 1 ? `${MONSTERS[sp].name}たち` : MONSTERS[sp].name)).join('と');
}


get primary() {
return this.c.get(this.mine[0]);
}


get myActor() {
return this.c.get(this.cur) || this.primary;
}


nextCommand() {

if (talkBusy(this)) return;
while (this.readyQ.length) {
const id = this.readyQ[0];
const a = this.c.get(id);
const stuck = (a?.status || []).some((x) => x === 'sleep' || x === 'paralyze' || x === 'prison' || x === 'rift' || x === 'okashi' || x === 'nobose' || x === 'kinoko');
if (a && a.alive && a.ready && !a.auto && !stuck && !this.ended) {
this.cur = id;
this.openCommand();
return;
}
this.readyQ.shift();
}
this.cur = null;
if (this.menu) this.renderCmdIdle();
}

dropReady(id) {
this.readyQ = this.readyQ.filter((x) => x !== id);
if (this.cur === id) {
this.cur = null;
this.closeMenus();
this.nextCommand();
if (!this.cur) this.renderCmdIdle();
}
}


onReject() {
const id = this.lastSent;
const a = id && this.c.get(id);
if (a && a.ready && !this.readyQ.includes(id)) this.readyQ.unshift(id);
if (!this.cur) this.nextCommand();
}


build() {
const root = document.getElementById('battle');
root.innerHTML = '';
root.hidden = false;
this.root = root;
this.statusEl = el('div', { class: 'b-status' });

const top = el('div', { class: 'b-top' }, this.statusEl);
this.res = battleRes;
this.canvas = makeCanvas(BW * this.res, BH * this.res);
this.ctx = ctxOf(this.canvas);
this.floatEl = el('div', { class: 'b-float' });
this.autoBtn = el('button', { class: 'btn', text: 'オート', title: 'SELECT・Mキーでも（戦いのメニュー）', onclick: () => this.toggleAuto() });

this.unbindPad = bindBattlePad(this);
this.speedHint = el('div');
const tools = el('div', { class: 'b-tools' }, this.autoBtn);

const foe = this.enemyRate > 1
? el('div', { class: `b-foe r${String(this.enemyRate).replace('.', '')}`, text: ENEMY_RATE_NAMES[this.enemyRate], title: `敵の強さ：${this.enemyRate}倍` })
: null;

this.holdEl = el('div', { class: 'b-hold', text: '選ぶまで、待っているよ' });
this.holdEl.hidden = true;
this.tellHold = false;
this.stage = el('div', { class: 'b-stage' }, this.canvas, this.floatEl, tools, foe, this.holdEl);
this.canvas.addEventListener('click', (e) => this.onCanvasClick(e));
this.cmdEl = el('div', { class: 'win b-cmd' });
this.msgEl = el('div', { class: 'win b-msg' });
this.msgEl.addEventListener('click', () => this.skipMsg());

this.infoEl = el('div', { class: 'win b-info' });
const bottom = el('div', { class: 'b-bottom' }, this.cmdEl, this.infoEl, this.msgEl);

this.backBar = el('div', { class: 'b-backbar' }, el('button', {
class: 'btn b-backbig',
'aria-label': 'もどる',
text: '← もどる',
onclick: (e) => {
e.stopPropagation();
this.menu?.cancel();
},
}));
root.append(top, this.stage, bottom, this.backBar);
this.statusBoxes = new Map();
this.renderStatus(true);
this.renderCmdIdle();
this.updateAutoBtn();
this.resizeCanvas();

this.onResize = () => { this.resizeCanvas(); this.menu?.fitText && this.menu.fit(); };
addEventListener('resize', this.onResize);

this.onFonts = () => { this.menu?.fitText && this.menu.fit(); };
document.fonts?.addEventListener?.('loadingdone', this.onFonts);

if (window.ResizeObserver) {
this.ro = new ResizeObserver(() => { this.resizeCanvas(); this.menu?.fitText && this.menu.fit(); });
this.ro.observe(this.stage);
}
}


resizeCanvas() {
const r = this.stage.getBoundingClientRect();
if (!r.width || !r.height) return;
const dpr = window.devicePixelRatio || 1;
const kmax = Math.min(r.width / BW, r.height / BH);
let k = Math.floor(kmax * dpr) / dpr;

if (k < 0.5 || (dpr >= 2 && k < kmax * 0.94)) k = kmax;
this.canvas.style.width = `${Math.round(BW * k)}px`;
this.canvas.style.height = `${Math.round(BH * k)}px`;
this.cssK = k;
}


allies() { return [...this.c.values()].filter((c) => c.side === 'ally' && !c.fled && !c.benched && !c.pending).sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0)); }
enemies() { return [...this.c.values()].filter((c) => c.side === 'enemy' && !c.fled).sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0)); }

renderStatus(full = false) {
const allies = this.allies();
if (full || this.statusBoxes.size !== allies.length || allies.some((a) => !this.statusBoxes.has(a.id))) {
this.statusEl.innerHTML = '';
this.statusBoxes.clear();

this.statusEl.dataset.n = String(allies.length);
for (const a of allies) {
const box = el('div', { class: 'win b-mem' });
box.addEventListener('click', () => this.onAllyClick(a.id));
const name = el('span', { class: 'n', text: a.name });
const tag = el('span', { class: 'tg' });

const jb = el('span', { class: 'jb' });
const lv = el('span', { class: 'lv' });
const nm = el('div', { class: 'nm' }, el('span', { class: 'nl' }, name, tag, jb), lv);
const gauge = (label, kind) => {
const bar = el('div', { class: `gb ${kind}` }, el('i'));
const num = el('span', { class: 'gn' });
const row = el('div', { class: `grow ${kind}` }, el('span', { class: 'gl', text: label }), bar, num);
return { row, bar: bar.firstChild, num };
};
const hp = gauge('HP', 'hp');
const mp = gauge('MP', 'mp');
const sts = el('div', { class: 'sts' });
const atb = el('div', { class: 'atb' }, el('i'), el('b'));
box.append(nm, hp.row, mp.row, sts, atb);
this.statusEl.append(box);
this.statusBoxes.set(a.id, { box, name, tag, jb, lv, hp, mp, sts, atb: atb.firstChild, atbKeep: atb.lastChild, atbBox: atb });
}
}

const multi = allies.filter((a) => a.kind === 'player').length >= 2;
for (const a of allies) {
const s = this.statusBoxes.get(a.id);
if (!s) continue;
const r = a.maxHp ? Math.max(0, a.hp) / a.maxHp : 0;
const hpCls = !a.alive ? 'dead' : r <= 0.1 ? 'red' : r <= 0.5 ? 'orange' : '';
s.box.classList.toggle('dead', !a.alive);
s.box.classList.toggle('me', this.mine.includes(a.id));
s.box.classList.toggle('ready', !!a.ready && this.mine.includes(a.id));
s.box.classList.toggle('cur', this.cur === a.id);

s.box.classList.toggle('tac', this.canTactics(a));
s.name.className = `n ${multi && a.kind === 'player' ? 'player' : ''} ${hpCls}`;
s.lv.textContent = `Lv${a.lv}`;
s.jb.textContent = a.mon || a.kind === 'monster' || !JOBS[a.job] ? '' : jobShort(a.job, a);
s.hp.row.className = `grow hp ${hpCls}`;
s.hp.bar.style.width = `${Math.round(r * 100)}%`;
s.hp.num.textContent = `${Math.max(0, a.hp)}/${a.maxHp}`;
s.mp.bar.style.width = `${a.maxMp ? Math.round(Math.max(0, a.mp) / a.maxMp * 100) : 0}%`;
s.mp.num.textContent = `${Math.max(0, a.mp)}/${a.maxMp}`;
s.tag.textContent = a.auto && a.controller ? 'オート' : a.controller && a.kind !== 'player' ? '命令' : a.kind === 'support' ? '仲間' : a.kind === 'monster' ? '魔物' : a.kind === 'guest' ? 'ゲスト' : '';
fillStatusRow(s.sts, a);
c9aStatus(s, a); // 第3部 第1章 第1幕: ともしびの しるし（battle-c9a.js）
}
}

updateGauges() {
for (const a of this.allies()) {
const s = this.statusBoxes.get(a.id);
if (!s) continue;
const v = a.alive ? Math.min(100, a.atb) : 0;
s.atb.style.width = `${v}%`;
s.atbBox.classList.toggle('full', v >= 99.9);

const k = v >= 99.9 && a.alive ? a.keep || 0 : 0;
if (s.keepW !== k) { s.keepW = k; s.atbKeep.style.width = `${k}%`; s.atbBox.classList.toggle('keep', k > 0); }
}
}


say(lines, dur = 1200) {
this.msgEl.innerHTML = '';
this.msgEl.classList.remove('info');
const els = lines.map((l) => el('div', { class: 'ln', text: l }));
const per = Math.max(90, Math.min(260 / this.textSpeed, (dur * 0.8) / Math.max(1, lines.length)));

els.forEach((e, i) => {
if (i) e.style.display = 'none';
this.msgEl.append(e);
if (i) setTimeout(() => { e.style.display = ''; }, i * per);
});
while (this.msgEl.children.length > 7) this.msgEl.firstChild.remove();
}

skipMsg() {
for (const e of this.msgEl.children) e.style.display = '';
}



info(text) {
if (!this.infoEl) return;
this.infoEl.innerHTML = '';
this.infoEl.classList.remove('hasfav', 'fav-sortinfo');
if (!text) return this.clearInfo();
this.infoEl.append(el('div', { class: 'ln small', text }));
this.infoEl.scrollTop = 0;
this.root?.classList.add('has-info');
}

clearInfo() {
if (this.infoEl) this.infoEl.innerHTML = '';
this.root?.classList.remove('has-info');
}


renderCmdIdle(text) {
this.closeMenus();
this.clearInfo();
this.cmdEl.innerHTML = '';
const a = this.primary;
if (!a) {
this.cmdEl.append(el('div', { class: 'wait', text: '仲間が戦っている…' }));
return;
}

const dw = a.alive && waitText(this, a);
if (dw) {
this.cmdEl.append(
el('div', { class: 'who', text: a.name }),
el('div', { class: 'wait', text: dw }),

...(a.waitDual ? [el('button', { class: 'btn dual-cancel', text: '予約をやめる', onclick: () => this.game.net.send({ t: 'battle', actor: a.id, cmd: { type: 'dualCancel' } }) })] : []),
);
return;
}
this.cmdEl.append(el('div', { class: 'who', text: a.name }), el('div', { class: 'wait', text: text || (a.alive ? (a.auto ? 'オートで戦っている' : '行動ゲージがたまるのを待っている…') : '死んでしまった…') }));
}

closeMenus() {
this.root?.classList.remove('has-back');
skillListHidden(this);
if (this.ended) this.closeTactics();
this.closeFavPop();
this.menu?.blur();
this.menu = null;
this.targeting = null;
this.hoverGroup = null;
this.wkPrev = null;
}



setWkPrev(value) {
const key = wkPreviewKey(value);
this.wkPrev = key && this.menu ? { key, menu: this.menu, at: -Infinity, marks: null } : null;
}


wkPrevMarks() {
const p = this.wkPrev;
if (!p || p.menu !== this.menu || this.targeting || this.ended) return null;

if (!p.marks || this.time - p.at > 250 || this.time < p.at) {
p.marks = wkPreviewMarks(this, p.key);

p.blocks = p.marks.size ? stageBlocks(this, BW, BH) : [];
p.at = this.time;
}
return p.marks;
}

openCommand() {
const a = this.myActor;
if (!a || !a.alive || this.ended) return;
this.cur = a.id;
this.clearInfo();
this.renderStatus();
this.game.audio.sfx('warn');



const pc = a.pc || { job: a.job, jobs: {} };



const off = new Set(a.cmdOff || []);


const learned = sortByStdPower((a.abilities || []).filter((id) => !off.has(id) && battleAbilityOk(pc, id, a.weaponCat) && !ABILITIES[id]?.cmdOnly && (ABILITIES[id].effect?.type !== 'mahouken' || (this.mahoukenOpts(a).length && !this.noSpells))));
const spells = learned.filter((id) => ABILITIES[id].kind === 'spell' || ABILITIES[id].spellLike);
const skills = learned.filter((id) => ABILITIES[id].kind === 'skill' || ABILITIES[id].kind === 'monster' || (ABILITIES[id].kind === 'combo' && !ABILITIES[id].spellLike));

this.cmdPools = { id: a.id, spell: spells, skill: skills };
const duals = this.myDualOptions(a);
const items = [
{ label: '戦う', value: 'attack' },
this.noSpells && spells.length
? { html: '呪文<span class="tag muted">ふうじられた</span>', value: 'spell', disabled: true }
: { label: '呪文', value: 'spell', disabled: !spells.length },
{ label: '特技', value: 'skill', disabled: !skills.length },
{ label: '道具', value: 'item' },
{ label: '防御', value: 'defend' },
{ label: '逃げる', value: 'flee', disabled: !this.canFlee },
];

const wagon = battleWagon(this);
if (wagon) items.splice(items.length - 1, 0, { label: '入れ替え', value: 'wagon', disabled: !wagon.outs.length || !wagon.ins.some((x) => x.hp > 0) });
items.push(TACTICS_CMD); // 第100回 U1: 作戦（戦いのメニューを 開く。番は 使わない。battle-pad.js）
if (duals.length) items.splice(3, 0, { html: '<span class="dual-cmd">合体技</span>', value: 'dual', cls: 'k-dual' });

const reach = earthReachItem(this, a);
if (reach) items.unshift(reach);

const fin = finalCmdItems(this, a);
if (fin.items.length) items.unshift(...fin.items);

const c8r = c8rCmdItems(this, a);
if (c8r.items.length) items.unshift(...c8r.items);
const cmdAt = cmdStart(items, lastCmd(a));
this.showMenu(items, (it) => {
rememberCmd(a, it.value);
switch (it.value) {
case 'attack': {

const reach = a.reach || attackReach(a.weaponCat); // 第88回: 品の とどく 広さ（shared/battle-r88.js）

return this.pickFoe(reach, (t) => this.send({ type: 'attack', target: t }), reach === 'group' ? 'どのグループをねらう？' : 'だれをねらう？', { skill: ATK_KEY });
}
case 'spell': return this.abilityMenu(spells, 'spell');
case 'skill': return this.abilityMenu(skills, 'skill');
case 'dual': return this.dualMenu(this.myDualOptions(a));
case 'item': return this.itemMenu();
case 'defend': return this.send({ type: 'defend' });
case 'flee': return this.send({ type: 'flee' });
case 'wagon': return battleSwapMenu(this);
case 'tactics': return battlePadMenu(this);
case 'reach': return earthReachPick(this, a);
case 'c8rcall': case 'c8rpromise': case 'c8rcheer0': case 'c8rcheer1': case 'c8rcheer2': case 'c9ashare': case 'c9bteru': case 'c9canswer': case 'c9cflip': case 'c9dsong': case 'c10dring': case 'c11apass': case 'c11bcall': case 'c11ceat': case 'c11dhold': case 'c11deight': case 'c10bring': case 'c10cmove': return c8rCmdPick(this, a, it.value);
default: return finalCmdPick(this, a, it.value);
}
}, null, this.noSpells ? `${a.name}はどうする？（ここでは呪文がふうじられている）` : `${a.name}はどうする？`, (it) => this.setWkPrev(it?.value));

if (cmdAt >= 0 && this.menu) {
this.menu.idx = cmdAt;
this.menu.updateSel();
this.restoreScroll(this.menu, null);
}

this.setWkPrev(this.menu?.current?.value);

if (reach) this.info(REACH_INFO);
if (fin.info) this.info(fin.info);
if (c8r.info) this.info(c8r.info);
if (this.noSpells && spells.length && !this.sealNoted) {
this.sealNoted = true;
this.info(`${SEALED_REASON}\n特技・道具・攻撃で戦おう。`);
}
}




showMenu(items, onSelect, onCancel, title, detailFn, start = -1, keep = null, tapConfirm = false, pager = false) {
this.closeMenus();
this.cmdEl.innerHTML = '';
this.cmdEl.classList.remove('has-tabs');
if (title) this.cmdEl.append(el('div', { class: 'who', text: title }));
const m = new ListMenu(this.game.input, {
items,
sound: (x) => this.game.audio.sfx(x),
onSelect,
onCancel: onCancel || null,
onMove: detailFn ? (it) => detailFn(it) : null,
press: 130,
start,
fit: true,
tapConfirm,


list: tapConfirm,

preview: () => this.infoEl,
});

this.cmdEl.append(pager && this.touchUi() ? this.pagerWrap(m) : m.root);
this.menu = m;

this.root?.classList.toggle('has-back', !!onCancel);
if (start >= 0) this.restoreScroll(m, keep);
m.focus();

if (this.tac) m.blur();
if (start >= 0 && detailFn) detailFn(items[m.idx]);
}



pagerWrap(m) {
const wrap = el('div', { class: 'b-pagewrap' });
const btn = (d) => el('button', {
class: `btn b-page ${d < 0 ? 'pg-prev' : 'pg-next'}`,
'aria-label': d < 0 ? 'まえの技' : 'つぎの技',
text: d < 0 ? '◀' : '▶',
onclick: (e) => {
e.stopPropagation();
if (this.menu === m) m.pageJump(d);
},
});
const prev = btn(-1), next = btn(1);
wrap.append(prev, m.root, next);
const upd = () => {
if (!wrap.isConnected) return;
const p = m.pageInfo();
wrap.classList.toggle('pg-on', p.scroll);
prev.disabled = !p.prev;
next.disabled = !p.next;
};
m.root.addEventListener('scroll', upd, { passive: true });
const mv = m.onMove;
m.onMove = (it, i) => {
mv?.(it, i);
upd();
};
m.pageWrap = wrap;
requestAnimationFrame(upd);
return wrap;
}


selOffset(m = this.menu) {
const li = m?.root.children[m.idx];
return li ? li.getBoundingClientRect().top - m.root.getBoundingClientRect().top : null;
}


restoreScroll(m, keep) {
const box = m.root;
const li = box.children[m.idx];
if (!li) return;
if (keep && Number.isFinite(keep.off)) {
const top = li.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
box.scrollTop = Math.max(0, top - keep.off);
}
const r = li.getBoundingClientRect(), br = box.getBoundingClientRect();
if (r.top < br.top || r.bottom > br.bottom) m.scrollToSel();
}


lastPick(a, page) {
try { return JSON.parse(localStorage.getItem('kizuna_bcur') || '{}')[`${a.charId || a.id}:${page}`] || null; } catch { return null; }
}


lastScroll(a, page) {
try {
const v = JSON.parse(localStorage.getItem('kizuna_bscroll') || '{}')[`${a.charId || a.id}:${page}`];
return v && Number.isFinite(v.off) ? v : null;
} catch { return null; }
}

rememberPick(a, page, value) {
const off = this.selOffset();
try {
const m = JSON.parse(localStorage.getItem('kizuna_bcur') || '{}');
m[`${a.charId || a.id}:${page}`] = value;
localStorage.setItem('kizuna_bcur', JSON.stringify(m));
if (off !== null) {
const sc = JSON.parse(localStorage.getItem('kizuna_bscroll') || '{}');

sc[`${a.charId || a.id}:${page}`] = { off: Math.round(off), fav: !!this.menu?.current?.fav };
localStorage.setItem('kizuna_bscroll', JSON.stringify(sc));
}
} catch { /* */ }
}

favsOf(a) {
return this.localFavs?.get(a.id) || a.favs || [];
}


toggleFav(a, id) {

const prev = this.favsOf(a).slice();
const on = !prev.includes(id);


const r = favApply(prev, id, on ? 'add' : 'remove', new Set(a.abilities || []));
if (!r.ok) {
if (r.full) {
toast(favFullText(id));
this.game.audio.sfx('buzz');
}
return false;
}
const favs = r.list;
(this.localFavs || (this.localFavs = new Map())).set(a.id, favs);
a.favs = favs;
const who = String(a.charId || '').includes(':') ? String(a.charId).split(':').pop() : 'self';

this.game.menuWaiter = (m) => {
if (m && !m.ok && this.localFavs?.get(a.id) === favs) {
this.localFavs.set(a.id, prev);
a.favs = prev;
}
return false;
};
this.game.net.send({ t: 'menu', action: 'favorite', who, id, op: on ? 'add' : 'remove' });
return true;
}


autoOffOf(a) {
return this.localAutoOff?.get(a.id) || a.autoOff || [];
}



toggleAutoOff(a, id) {
const ab = ABILITIES[id];
if (!a || !ab) return false;
const prev = this.autoOffOf(a).slice();
const off = prev.includes(id);
const same = (a.abilities || []).filter((x) => x === id || ABILITIES[x]?.name === ab.name);
const next = off ? prev.filter((x) => !same.includes(x)) : [...new Set([...prev, ...same])];
(this.localAutoOff || (this.localAutoOff = new Map())).set(a.id, next);
a.autoOff = next;

const prevCmd = a.cmdOff;
a.cmdOff = next.slice();
this.game.audio.sfx('cursor');

this.game.menuWaiter = (m) => {
if (m && !m.ok && this.localAutoOff?.get(a.id) === next) {
this.localAutoOff.set(a.id, prev);
a.autoOff = prev;
a.cmdOff = prevCmd;
}
return false;
};
this.game.net.send({ t: 'battle', actor: a.id, autoOff: { id, op: off ? 'on' : 'off' } });
return true;
}









abilityMenu(ids, page = 'spell', keep = null) {
const a = this.myActor;



const partyHp = this.allies().filter((x) => x.alive).map((x) => x.hp || 0);
const pc = { ...(a.pc || { job: a.job, jobs: this.game.me.jobs }), look: a.look, mon: a.mon, pow: a.pow, partyHp };
const silenced = (a.status || []).includes('silence');

const foes = this.enemies().filter((e) => e.alive);
const weak = (ab) => abilityElements(ab).some((elm) => foes.some((e) => this.knownAffinity(e, elm) === 'weak'));
const autoOff = new Set(this.autoOffOf(a));
const favSet = new Set(this.favsOf(a));

const soon = hiraSoonKeys(a.hiraSoon);
const row = (id, fav) => {
const ab = abilityFor(id, a);
const isMk = ab.effect.type === 'mahouken';
const cost = isMk ? 0 : mpCost(pc, id);
const noMp = !isMk && cost > a.mp;
const sil = (silenced || this.noSpells) && spellSealed(ab);

const noRei = !!reiBlock(a, ab);
const el = ab.effect?.element;

const tt = targetTag(ab);

const r85 = r85aRow(ab, a);


const aoff = autoOff.has(id);
return {
html: `${!fav && favSet.has(id) ? '<span class="favmk" title="お気に入り">★</span>' : ''}${ELEMENT_NAMES[el] ? `<span class="elem e-${el}">${ELEMENT_NAMES[el]}</span>` : ''}${soon.has(id) ? `<span class="hsoon">${ab.name}</span>` : ab.name}${tt ? `<span class="tag tgt t-${ab.effect?.random ? 'random' : ab.target}">${tt}</span>` : ''}${weak(ab) ? '<span class="tag weak">弱点</span>' : ''}${ab.hirameki || ab.kind === 'combo' ? '<span class="tag hira">閃</span>' : ''}${reiTag(ab)}${r85.tag}${aoff ? `<span class="tag aoff" title="${AUTO_OFF_TITLE}">${AUTO_OFF_TAG}</span>` : ''}`,
right: isMk ? '▶' : `${cost}`,
value: id,
cls: `k-${abilityRole(ab)}${fav ? ' fav' : ''}${aoff ? ' aoff' : ''}${soon.has(id) ? ' hsoon-row' : ''}`,
fav: !!fav,
disabled: noMp || sil || noRei || r85.off,
};
};

const favSecs = favBattleSecs(this, a, page, ids, keep);
const tabs = favBattleTabs(skillTabs(ids, { abs: (id) => abilityFor(id, a), job: pc.job, favs: this.favsOf(a) }), favSecs);


const used = keep ? null : lastUsed(a, page);
const tab = keep?.tab && tabs.some((t) => t.id === keep.tab) ? keep.tab : usedTab(tabs, used) || battleStartTab(tabs, this.lastTab(a, page));
const cur = tabs.find((t) => t.id === tab) || { id: 'all', ids: [] };
const items = cur.id === 'fav' ? favBattleItems(this, favSecs, row) : cur.ids.map((id) => row(id, false));

const key = `${page}/${cur.id}`;


const last = (keep ? keep.value : this.lastPick(a, key)) ?? (cur.id === 'fav' ? favBattleStart(items, page) : null);
const view = keep || this.lastScroll(a, key);

const start = pickStart(items, last, used && used.tab === cur.id ? used.idx : -1);
const detail = (it) => {

this.setWkPrev(it && !it.header ? it.value : null);
if (!it || it.header) return;


const compact = this.compactInfo();
const txt0 = battleSkillText(it.value, pc, { touch: this.touchUi(), compact });

const why = reiBlock(a, abilityFor(it.value, a));
const txt = why ? `【${why}】${txt0}` : txt0;
this.info(compact ? txt : favHint(txt, this.touchUi(), !!this.game.input.pad?.on));

const hs = soon.has(it.value) ? hiraSoonLine(a.hiraSoon, it.value, (k) => abilityFor(k, a)?.name) : '';
if (hs) this.infoEl.prepend(el('div', { class: 'ln small hsoon-ln', text: hs }));
const on = this.favsOf(a).includes(it.value);
this.infoEl.classList.add('hasfav');


this.infoEl.prepend(el('div', { class: 'favwrap' }, el('button', {
class: `btn favbtn ${on ? 'on' : ''}`,
text: on ? '★お気に入り' : '☆お気に入り',
title: on ? 'お気に入りからはずす' : 'お気に入りに入れる',
onclick: (e) => {
e.stopPropagation();
const off = this.selOffset();
this.toggleFav(a, it.value);
this.abilityMenu(ids, page, { value: it.value, off, tab: cur.id });
},
}), el('div', { class: 'favkey', text: favKeyHint(this.touchUi(), on, cur.id === 'fav') }),

el('button', {
class: `btn autobtn ${autoOff.has(it.value) ? 'off' : 'on'}`,
text: autoOff.has(it.value) ? AUTO_OFF_BTN : AUTO_ON_BTN,
title: autoOff.has(it.value) ? '使うにする' : '使わないにする（オートでも、自分で選ぶ時も出ない）',
onclick: (e) => {
e.stopPropagation();
toggleAuto(it);
},
}), el('div', { class: 'favkey autokey', text: autoKeyHint(this.touchUi(), !!this.game.input.pad?.on) })));
};

const toggleAuto = (it) => {
if (!it || it.header || !this.menu) return;
const off = this.selOffset();
if (!this.toggleAutoOff(a, it.value)) return;
this.abilityMenu(ids, page, { value: it.value, off, tab: cur.id });
};
this.showMenu(items, (it) => {
const ab = abilityFor(it.value, a);
this.rememberPick(a, key, it.value);
rememberUsed(a, page, cur.id, it.value, items.indexOf(it));
if (ab.effect.type === 'mahouken') return this.mahoukenMenu();

this.info(battleSkillText(it.value, pc, { compact: this.compactInfo() }));
const t = ab.target;
const back = () => this.abilityMenu(ids, page, { value: it.value, tab: cur.id });

if (ab.effect.type === 'tamagae') return tamaMenu(this, a, it.value, back);

if (ab.effect.type === 'r83aSakusen') return sakusenMenu(this, a, it.value, back);

if (ab.effect.type === 'r84bForm') return formMenu(this, a, it.value, back);

if (ab.effect.type === 'r85bRyu') return ryuMenu(this, a, it.value, back);
if (t === 'enemy' || t === 'group') return this.pickFoe(t, (tid) => this.send({ type: 'ability', id: it.value, target: tid }), ab.name, { skill: it.value }, back);
if (t === 'ally' || t === 'deadAlly') return this.pickAlly((tid) => this.send({ type: 'ability', id: it.value, target: tid }), t === 'deadAlly', ab.name, back);
return this.send({ type: 'ability', id: it.value });
}, () => this.openCommand(), null, detail, start, view, true, true);

if (start < 0) this.setWkPrev(this.menu?.current?.value);

this.menu.onSide = (d) => this.menu.pageJump(d);

const go = (id) => {
if (!id || id === cur.id) return;

if (id !== 'fav') this.rememberTab(a, page, id);
this.abilityMenu(ids, page, { tab: id });
};
const tabBtn = (t) => el('button', {
class: `btn bt ${t.id === cur.id ? 'sel' : ''} bt-${t.id}`,
role: 'tab',
title: t.title,

text: t.id === 'fav' ? (cur.id === 'fav' ? '★お気に入り' : t.label) : t.label,
onclick: (e) => {
e.stopPropagation();
this.game.audio.sfx('cursor');
go(t.id);
},
});
const others = tabs.filter((t) => t.id !== 'fav');
if (tabs.length > 1) {

const bar = el('div', { class: 'b-tabs', role: 'tablist' }, el('button', {
class: 'btn bt bt-back',
'aria-label': 'もどる',
text: '←',
onclick: (e) => {
e.stopPropagation();
this.menu?.cancel();
},
}), ...tabs.filter((t) => t.id === 'fav').map(tabBtn),

...(cur.id === 'fav'
? [el('button', {
class: 'btn bt bt-other',
role: 'tab',
title: `${OTHER_PAGE_LABEL}（種類ごと）`,
text: `${OTHER_PAGE_LABEL} ▶`,
onclick: (e) => {
e.stopPropagation();
this.game.audio.sfx('cursor');
go(otherStartTab(tabs, this.lastTab(a, page)));
},
})]
: [el('span', { class: 'bt-olabel', text: `${OTHER_PAGE_LABEL}：` }), ...others.map(tabBtn)]));
this.cmdEl.insertBefore(bar, this.menu.pageWrap || this.menu.root);

const sel = bar.querySelector('.sel');
if (sel) {
const x = sel.getBoundingClientRect().left - bar.getBoundingClientRect().left + bar.scrollLeft;
bar.scrollLeft = Math.max(0, x - (bar.clientWidth - sel.offsetWidth) / 2);
}
this.menu.onLR = (d) => {
const i = tabs.findIndex((t) => t.id === cur.id);
this.game.audio.sfx('cursor');
go(tabs[(i + d + tabs.length) % tabs.length].id);
};
}
this.cmdEl.classList.toggle('has-tabs', tabs.length > 1);


this.menu.onWide = () => toggleAuto(this.menu?.current);
this.menu.onToggle = (it) => toggleAuto(it);

this.menu.onLong = (it) => {
if (!it || it.header) return;
this.favPopup(a, it.value, () => {
const off = this.selOffset();
this.toggleFav(a, it.value);
this.abilityMenu(ids, page, { value: it.value, off, tab: cur.id });
}, cur.id === 'fav' ? () => favSortStart(this, a, ids, page, it.value) : null);
};

favBattleHooks(this, { a, ids, page, cur });

skillListShown(this, view, start);
}


lastTab(a, page) {
try { return JSON.parse(localStorage.getItem('kizuna_btab') || '{}')[`${a.charId || a.id}:${page}`] || null; } catch { return null; }
}

rememberTab(a, page, tab) {
try {
const m = JSON.parse(localStorage.getItem('kizuna_btab') || '{}');
m[`${a.charId || a.id}:${page}`] = tab;
localStorage.setItem('kizuna_btab', JSON.stringify(m));
} catch { /* */ }
}




favPopup(a, id, toggle, sort = null) {
this.closeFavPop();
const on = this.favsOf(a).includes(id);
const back = el('div', { class: 'b-favpop-back', onclick: (e) => { e.stopPropagation(); cancel(); } });
const menu = new ListMenu(this.game.input, {
items: [{ label: on ? '☆お気に入りからはずす' : '★お気に入りに入れる', value: 'toggle', cls: on ? '' : 'gold' }, ...(sort ? [{ label: FAV_SORT_LABEL, value: 'sort' }] : []), { label: 'やめる', value: null }],
sound: (x) => this.game.audio.sfx(x),
back: null,
onSelect: (it) => {
close();
if (it.value === 'sort') sort();
else if (it.value) toggle();
else this.menu?.focus();
},
onCancel: () => cancel(),
});
const box = el('div', { class: 'win b-favpop', role: 'dialog' }, el('div', { class: 'bf-t', text: `${abilityLabel(id, a)}${on ? '（お気に入り）' : ''}` }), menu.root);
const close = () => {
menu.blur();
back.remove();
box.remove();
this.favPop = null;
};
const cancel = () => {
close();
this.menu?.focus();
};
this.favPop = { close, id };
this.menu?.blur();
this.root.append(back, box);
menu.focus();
}

closeFavPop() {
this.favPop?.close();
}


compactInfo() {
return this.touchUi() && !!globalThis.matchMedia?.('(max-aspect-ratio: 1/1)').matches;
}


touchUi() {
return document.body.classList.contains('touch');
}


mahoukenOpts(a) {
return mahoukenOptions({ ...(a.pc || this.game.me), job: a.job }, a.abilities || []);
}

mahoukenMenu() {
const a = this.myActor;
const opts = this.mahoukenOpts(a);
const items = opts.map((o) => ({ label: o.name, right: `${o.mp}`, value: o, disabled: o.mp > a.mp || !weaponOk({ weapon: 'blade' }, a.weaponCat) }));
if (!items.length) return toast('魔法剣にできる技がない');

const mkKey = (o) => `${o.spell}+${o.skill}`;
const last = this.lastPick(a, 'mahouken');
const start = last ? items.findIndex((x) => mkKey(x.value) === last) : -1;
this.showMenu(items, (it) => {
this.rememberPick(a, 'mahouken', mkKey(it.value));
this.pickEnemy((tid) => this.send({ type: 'mahouken', spell: it.value.spell, skill: it.value.skill, target: tid }), it.value.name, ABILITIES[it.value.spell]?.effect?.element, () => this.mahoukenMenu());
}, () => this.openCommand(), '魔法剣（呪文×剣技）', (it) => {
if (!it) return;
this.info(`${ABILITIES[it.value.spell].name}の力を${ABILITIES[it.value.skill].name}に宿らせる。\nMP ${it.value.mp}（剣が必要）`);
}, start, start >= 0 ? this.lastScroll(a, 'mahouken') : null);
}

itemMenu() {
const a = this.myActor;

const special = ch4ItemEntries(this, a);
const bag = this.game.me.items.filter((e) => ITEMS[e.id]?.battle && !special.some((x) => x.value === e.id));
if (!bag.length && !special.length) {
toast('戦いで使える道具がない');
return this.openCommand();
}
const bagItems = [...special, ...bag.map((e) => ({ label: ITEMS[e.id].name, right: `×${e.n}`, value: e.id }))];
const last = a && this.lastPick(a, 'item');
this.showMenu(bagItems, (it) => {
if (a) this.rememberPick(a, 'item', it.value);
if (ch4ItemPick(this, it.value)) return;
const item = ITEMS[it.value];
if (item.target === 'self' || item.target === 'allies') return this.send({ type: 'item', id: it.value }); // allies … 全員（ひみつのダンジョンの いやしの大すず）
return this.pickAlly((tid) => this.send({ type: 'item', id: it.value, target: tid }), item.target === 'deadAlly', item.name, () => this.itemMenu());
}, () => this.openCommand(), '道具', (it) => {
if (!it) return;

this.info(ITEMS[it.value] && !special.some((x) => x.value === it.value) ? battleItemText(it.value, { touch: this.touchUi() }) : ch4ItemInfo(it.value));
}, last ? bagItems.findIndex((x) => x.value === last) : -1, a && this.lastScroll(a, 'item'), true);
}


knownAffinity(e, element) {
if (!e?.species || !element || element === 'phys') return null;
const known = this.tried.has(`${e.species}|${element}`) || !!this.game.me?.bestiary?.[e.species]?.[`el_${element}`];
if (!known) return null;
return affinityOf(MONSTERS[e.species]?.resist?.[element] ?? 1);
}





weakMark(e, skill) {
return wkMarkOf(this, e, skill);
}






pickFoe(mode, done, title = 'だれをねらう？', element = null, back = null) {
const skill = element && typeof element === 'object' ? element.skill : null;
if (skill) element = null;

const list = this.enemies().filter((e) => e.alive && !e.burrow);
if (mode === 'enemies' || !list.length) return done(undefined);
const groups = mode === 'group' ? this.foeGroups(list) : null;
if (groups ? groups.length === 1 : list.length === 1) return done(groups ? groups[0].lead : list[0].id);

const AFF = { weak: '弱点！', resist: '効きにくい', null: '効かない', normal: 'ふつう' };
const affTag = (e) => {
if (skill) {
const mk = this.weakMark(e, skill);
return mk ? `<span class="aff-line wk-${mk}">${MARK_NAMES[mk]}</span>` : '';
}
const aff = element ? this.knownAffinity(e, element) : null;
return aff ? `<span class="aff-line a-${aff}">${AFF[aff]}</span>` : element && ELEMENT_NAMES[element] ? '<span class="aff-line a-unknown">？</span>' : '';
};

const stanceTag = (es) => (es.some((e) => e.stance === 'counter') ? '<span class="aff-line a-stance">反撃の構え</span>' : '');
const items = groups
? groups.map((gp) => ({ html: `${esc(gp.name)}<span class="cnt">（${gp.members.length}ひき）</span>${affTag(gp.members[0])}${stanceTag(gp.members)}`, value: gp.lead }))
: list.map((e) => ({ html: `${esc(e.name)}${affTag(e)}${stanceTag([e])}`, value: e.id }));
const hover = (it) => {
this.hover = it?.value;
this.hoverGroup = groups ? this.c.get(it?.value)?.species || null : null;
};

const prev = this.c.get(this.lastFoe);
const start = !prev ? 0 : Math.max(0, groups
? groups.findIndex((gp) => gp.members[0].species === prev.species)
: Math.max(list.findIndex((e) => e.id === prev.id), list.findIndex((e) => e.species === prev.species)));
const pick = (v) => {
if (v != null) this.lastFoe = v;
done(v);
};
this.showMenu(items, (it) => pick(it.value), back || (() => this.openCommand()), title, hover, start);

this.targeting = { side: 'enemy', mode, done: pick };
}


pickEnemy(done, title = 'だれをねらう？', element = null, back = null) {
return this.pickFoe('enemy', done, title, element, back);
}


foeGroups(list = this.enemies().filter((e) => e.alive && !e.burrow)) {
const out = [];
for (const e of list) {
let gp = out.find((x) => x.species === e.species);
if (!gp) out.push((gp = { species: e.species, name: MONSTERS[e.species]?.name || e.baseName || e.name, members: [], lead: e.id }));
gp.members.push(e);
}
return out;
}

pickAlly(done, dead = false, title = 'だれに？', back = null) {
const list = this.allies();
this.showMenu(list.map((a) => ({ label: `${a.name}　HP${a.hp}`, value: a.id, disabled: dead ? a.alive : !a.alive })), (it) => done(it.value), back || (() => this.openCommand()), title);
this.targeting = { side: 'ally', done, dead };
}

onCanvasClick(e) {
if (!this.targeting || this.targeting.side !== 'enemy') return;
const r = this.canvas.getBoundingClientRect();
const x = (e.clientX - r.left) / r.width * BW, y = (e.clientY - r.top) / r.height * BH;
for (const m of this.layout || []) {
if (x >= m.x && x <= m.x + m.w && y >= m.y && y <= m.y + m.h && m.c.alive && !m.c.burrow) {
this.game.audio.sfx('confirm');

if (this.targeting.mode === 'group') {
const gp = this.foeGroups().find((g) => g.species === m.c.species);
return this.targeting.done(gp ? gp.lead : m.c.id);
}
return this.targeting.done(m.c.id);
}
}
}

onAllyClick(id) {

if (!this.targeting || this.targeting.side !== 'ally') return this.tacticsMenu(id);
const a = this.c.get(id);
if (!a || (this.targeting.dead ? a.alive : !a.alive)) return;
this.game.audio.sfx('confirm');
this.targeting.done(id);
}

send(cmd) {
const a = this.myActor;
if (!a) return;
this.closeMenus();
this.lastSent = a.id;
this.readyQ = this.readyQ.filter((x) => x !== a.id);
this.cur = null;
this.game.net.send({ t: 'battle', actor: a.id, cmd });
const asking = askingName(this, cmd);
this.renderCmdIdle(asking ? `${asking}の返事を待っている…` : 'コマンドを選んだ！');

this.nextCommand();
}


toggleAuto() {
const a = this.primary;
if (!a) return;
const on = !a.auto;
for (const id of this.mine) this.game.net.send({ t: 'battle', actor: id, auto: on });
}

updateAutoBtn() {
const a = this.primary;
this.autoBtn.classList.toggle('on', !!a?.auto);
this.autoBtn.textContent = a?.auto ? 'オート中' : 'オート';
this.autoBtn.hidden = !a;
}


onEvents(evs) {
for (const ev of evs) {

if (ev.dual?.once) this.dualUsed.add(ev.dual.id);
switch (ev.t) {
case 'g':
for (const [id, v] of Object.entries(ev.g)) {
const c = this.c.get(id);
if (c) c.atb = v;
}

for (const c of this.c.values()) c.keep = ev.k?.[c.id] || 0;
this.actLeft = 0; // 第135回 F5: サーバーの ゲージが 動いて いる
break;

case 'hold':
this.tellHold = !!ev.on;
this.tellHoldAll = !!ev.all;
if (this.holdEl) this.holdEl.hidden = !this.tellHold;
break;
case 'ready': {
const c = this.c.get(ev.id);
if (c) { c.ready = true; c.atb = 100; c.waitDual = null; c.dualHold = false; }
if (this.mine.includes(ev.id)) {
if (!this.readyQ.includes(ev.id)) this.readyQ.push(ev.id);
if (!this.cur) this.nextCommand();
}
this.renderStatus();
break;
}
case 'queued': {
const c = this.c.get(ev.id);
if (c) { c.ready = false; c.queued = true; c.waitDual = null; c.dualHold = false; }
if (this.mine.includes(ev.id)) this.dropReady(ev.id);
this.renderStatus();
break;
}
case 'auto': {
const c = this.c.get(ev.id);
if (c) c.auto = ev.auto;
if (this.mine.includes(ev.id)) {
this.updateAutoBtn();
if (ev.auto) this.dropReady(ev.id);
if (ev.auto && !this.cur) this.renderCmdIdle();
}
this.renderStatus();
break;
}
case 'act':
case 'msg':

if (ev.swap) applyBattleSwap(this, ev);
this.queue.push(ev);

this.actLeft = ev.dur || 0;
break;
case 'dualInvite': {
if (this.mine.includes(ev.to)) this.showInvite(ev);
if (this.mine.includes(ev.from)) {
const c = this.c.get(ev.from);
if (c) { c.waitDual = null; c.ready = true; }
if (!this.cur) this.renderCmdIdle(`${ev.toName}の返事を待っている…`);
}
break;
}
case 'dualWait': {
onDualWait(this, ev);
this.queue.push({ t: 'msg', lines: ev.lines || [], dur: 900 });
if (this.mine.includes(ev.id)) {
this.dropReady(ev.id);
if (!this.cur) this.renderCmdIdle();
}
this.renderStatus();
break;
}
case 'dualWaitEnd': {
onDualWaitEnd(this, ev);
if (ev.lines?.length && this.mine.includes(ev.id)) toast(ev.lines[0]);
if (this.mine.includes(ev.id) && !this.cur) this.renderCmdIdle();
this.renderStatus();
break;
}
case 'dualAnswer':
onDualAnswer(this, ev);
break;
case 'dualHold':
onDualHold(this, ev);
break;
case 'tactics':
this.onTactics(ev);
break;


case 'autoOff': {
const c = this.c.get(ev.id);
if (c) {
c.autoOff = ev.autoOff || [];
c.cmdOff = c.autoOff.slice();
}
(this.localAutoOff || (this.localAutoOff = new Map())).set(ev.id, ev.autoOff || []);
break;
}
case 'end':
this.endPending = ev.outcome;
break;

case 'talkDone':
talkDoneEv(this, ev);
break;
default:
}
}
}

present(ev) {

ev.axAnim = axEventAnim(ev);

ev.axOpts = ev.axAnim ? axEventOpts(ev) : null;
ev.axHold = ev.axAnim ? axHoldMs(ev.axAnim, { tempo: this.fxTempo(), ...ev.axOpts, targets: ev.axOpts.n, crit: (ev.results || []).some((r) => r.crit) }) : 0;
if (ev.t === 'act') this.plate(ev);

if (ev.dual?.id && (ev.dual.m || [ev.dual.a, ev.dual.b]).some((id) => this.mine.includes(id))) {
const me = this.game.me;
if (me) me.dualSeen = { ...(me.dualSeen || {}), [ev.dual.id]: 1 };
}

const pre = ev.dual ? dualPre(ev, this.fxSpeed) : (ev.hirameki ? AX_HIRA_PRE_MS : 0) / this.fxSpeed;
if (pre) {
this.say((ev.lines || []).slice(0, ev.dual ? 2 : 1), 500);
if (ev.dual) this.dualFx(ev);
else this.hiramekiFx(ev);
if (ev.axHold) ev.axHold += pre;
setTimeout(() => { if (!this.destroyed) this.presentBody(ev); }, pre);
return;
}
this.presentBody(ev);

if (this.isTalk(ev)) talkStart(this, ev);
}


talkBusy() {
return talkBusy(this);
}


isTalk(ev) {
return !!ev?.talk && this.talkWait;
}

presentBody(ev) {
const g = this.game;
const wasTele = !!this.c.get(ev.id)?.telegraph;

const axHp = ev.axAnim ? new Map() : null;
const axHit = new Set(ev.axAnim ? (ev.results || []).filter((r) => r.dmg > 0 || r.heal > 0).map((r) => r.id) : []);
for (const u of ev.upd || []) {
const c = this.c.get(u.id);
if (c) {
const was = c.alive;
const oldHp = c.hp;
Object.assign(c, u, { ready: u.ready });
if (axHp && c.side === 'ally' && c.alive && axHit.has(c.id) && Number.isFinite(oldHp) && c.hp !== oldHp) { axHp.set(c.id, [oldHp, c.hp]); c.hp = oldHp; }

if (c.side === 'enemy' && c.alive && !was) { c.dead = 0; c.appear = 1; c.vanished = false; }
} else this.c.set(u.id, { ...u, flash: 0, dead: 0, lunge: 0 });
}
for (const j of ev.joined || []) if (!this.c.has(j.id)) this.c.set(j.id, { ...j, flash: 0, dead: 0, lunge: 0, appear: 1 });
if (!this.isTalk(ev)) this.say(ev.lines || [], ev.dur || 1000);

for (const r of ev.regenHeal || []) {
const t = this.c.get(r.id);
if (!t) continue;
this.floatNum(t, `+${r.heal}`, 'heal');
if (t.side === 'ally') this.glowStatus(t.id, '#8ff0a8');
}

for (const r of ev.genki || []) {
const t = this.c.get(r.id);
if (!t) continue;
this.floatNum(t, `-${r.hp}`, 'genki');
if (t.side === 'ally') this.glowStatus(t.id, '#a8e4ff');
}
const actor = this.c.get(ev.id);
const fx = ev.fx || {};

const counterIds = new Set((ev.counter || []).map((k) => k.target));
const counterRes = counterIds.size ? (ev.results || []).filter((r) => counterIds.has(r.id)) : [];
if (counterIds.size) ev.results = (ev.results || []).filter((r) => !counterIds.has(r.id));
if (actor && this.mine.includes(actor.id) && !this.cur) this.renderCmdIdle();

const targets = (fx.targets || []).map((id) => this.c.get(id)).filter(Boolean);
const enemyPts = targets.filter((t) => t.side === 'enemy').map((t) => this.center(t)).filter(Boolean);
const anim = ev.axAnim || sigAnim(ev.ability) || r27Anim(ev.ability) || fx.anim || (fx.type === 'attack' ? (fx.side === 'ally' ? (fx.weapon === 'claw' || fx.weapon === 'none' ? 'punch' : 'slash_heavy') : 'hit') : null);
const crit = (ev.results || []).some((r) => r.crit);
const fromAlly = fx.side === 'ally';
const ab = ev.ability ? ABILITIES[ev.ability] : null;
const tempo = this.fxTempo();
const allyTargets = targets.filter((t) => t.side === 'ally');



const axT = ev.axAnim ? axTiming(ev.axAnim, { tempo, ...ev.axOpts, targets: ev.axOpts.n, crit }) : null;
const lead = actor && actor.side === 'enemy' && ev.t === 'act' ? (axT?.charge ? axEnemyPose(actor, ev.axAnim, ev.axOpts) : this.enemyAct(actor, fx, ab, allyTargets, wasTele)) : 0;

const axOpts = ev.axAnim ? { ...ev.axOpts, sfx: (id) => { if (!this.destroyed) g.audio.sfx(id); }, actorImg: actor?.side === 'enemy' ? (this.layout || []).find((m) => m.c === actor)?.img || null : null } : {};

if (axT?.charge && actor?.side === 'ally') {

const col = axT.kind === 'ki' ? '#ffd23a' : axDef(ev.axAnim)?.charge?.color || '#ffd66b';
for (let t = 0; t < axT.chargeAt; t += 300) this.fx.at(t, () => { if (!this.destroyed) this.glowStatus(actor.id, col); });
}

setReiShots(fx.rei);
let hitDelay = 0;

let perHit = null;
if (fx.type === 'attack' && fromAlly && fx.reach && enemyPts.length) {
const hitTs = targets.filter((t) => t.side === 'enemy' && this.center(t));
const crits = hitTs.map((t) => (ev.results || []).some((r) => r.id === t.id && r.crit));
const times = this.fx.weaponReach(hitTs.map((t) => this.center(t)), fx.weapon, crits, { id: fx.weaponId, mon: actor?.mon });
perHit = new Map(hitTs.map((t, i) => [t.id, times[i]]));
hitDelay = Math.min(...times);
g.audio.sfx(fx.weapon === 'boomerang' ? 'wind' : 'card');
} else if (anim && anim !== 'none' && enemyPts.length) {
if (fx.type === 'attack' && fromAlly) {

hitDelay = this.fx.weaponHit(enemyPts, fx.weapon, crit, { id: fx.weaponId, mon: actor?.mon });
if (fx.weapon === 'bat') g.audio.sfx('bat');
else if (fx.weapon === 'axe') g.audio.sfx('smash');
} else {
this.fx.play(anim, enemyPts, fx.element, { crit, fromAlly, ability: ev.ability, from: actor && (actor.side === 'ally' ? this.allyPt(actor) : this.center(actor)), ...axOpts });
hitDelay = axT ? axT.hitAt : r27Hit(anim, ev.ability) ?? HIT_DELAY[anim] ?? 0;
}
}

if (fx.type === 'dual' && anim && !enemyPts.length && !axT) this.fx.play(anim, [{ x: BW / 2, y: BH * 0.55 }], fx.element, { fromAlly: true });


else if (fromAlly && axT && !enemyPts.length) {
const pts = allyTargets.length ? allyTargets.map((t) => this.allyPt(t)) : [{ x: BW / 2, y: BH * 0.62 }];
if (allyTargets.length || axIsParty(anim)) this.fx.play(anim, pts, fx.element, { crit, fromAlly: true, ability: ev.ability, from: actor?.side === 'ally' ? this.allyPt(actor) : undefined, ...axOpts });
hitDelay = axT.hitAt;
} else if (fromAlly && (PARTY_ANIMS.has(anim) || PARTY_ANIMS3.has(anim) || PARTY_ANIMS7.has(anim) || PARTY_ANIMS8.has(anim) || PARTY_ANIMS_R41B.has(anim) || PARTY_ANIMS_R41A.has(anim) || PARTY_ANIMS_R43J.has(anim) || PARTY_ANIMS_R66C.has(anim) || SIG4.has(anim)) && !enemyPts.length) this.fx.play(anim, [{ x: BW / 2, y: BH * 0.62 }], fx.element, { fromAlly: true });

if (fromAlly && !axT && PARTY_ANIMS_R66E2.has(anim) && !enemyPts.length) this.fx.play(anim, [{ x: BW / 2, y: BH * 0.62 }], fx.element, { fromAlly: true });

if (anim && anim !== 'none' && allyTargets.length) {
const kind = allyFxKind(anim, fx, ab);
let d = lead;
if (!fromAlly && SPELL_ANIMS.has(anim) && !/^wind/.test(anim) && actor) {
const from = this.center(actor);
if (from) {
this.fx.proj(this.allyPt(allyTargets[0]).x, BH + 8, ELEM_COLORS[fx.element] || ELEM_COLORS.dark, { from, travel: 240, delay: lead, size: 4.5 });
d = lead + 240;
}
}
if (!fromAlly && anim === 'breath') this.fx.tintAt(fx.element === 'fire' ? 'rgba(255, 120, 40, 0.16)' : 'rgba(200, 230, 255, 0.14)', 500 + lead);



const pkHit = PK_ANIMS.has(anim) || DQ_ANIMS.has(anim) || !!axT;
if (pkHit && !(axT && fromAlly)) {
const from = actor && (actor.side === 'ally' ? this.allyPt(actor) : this.center(actor));
const at = allyTargets.map((t) => this.allyPt(t));
const hitMs = axT ? axT.hitAt : PK_HIT[anim] || DQ_HIT[anim] || 0;
d = Math.max(lead, hitMs);
const go = () => { if (!this.destroyed) this.fx.play(anim, at, fx.element, { crit, fromAlly: false, from: from || undefined, ability: ev.ability, ...axOpts, toParty: true }); };
if (d - hitMs > 0) this.fx.at(d - hitMs, go);
else go();
}

if (axT && fromAlly) d = Math.max(d, axT.hitAt);
if (actor?.side === 'enemy' && !pkHit) {
const style = hitStyle(fx, ab, actor);
const col = actColor('shimmy', fx, ab);
allyTargets.forEach((t, i) => {
const r = (ev.results || []).find((x) => x.id === t.id);
if (!r?.miss) closeUp(this.fx, this.allyPt(t), style, (r?.dmg || 0) / (t.maxHp || 1), d + i * 60, col);
});
}
allyTargets.forEach((t, i) => this.allyFx(t.id, kind, (d + (allyTargets.length > 1 ? i * 60 : 0)) / tempo));
if (fromAlly && !pkHit && fx.type !== 'dual' && !SIG4.has(anim) && !PARTY_ANIMS.has(anim) && !PARTY_ANIMS3.has(anim) && !PARTY_ANIMS7.has(anim) && !PARTY_ANIMS8.has(anim) && !PARTY_ANIMS_R41B.has(anim) && !PARTY_ANIMS_R41A.has(anim) && !PARTY_ANIMS_R43J.has(anim) && !PARTY_ANIMS_R66C.has(anim)) playAllyR27(this.fx, anim, allyTargets.map((t) => this.allyPt(t)), { ability: ev.ability, element: fx.element, from: actor && this.allyPt(actor) });
if (!hitDelay) hitDelay = d;
}

if (fromAlly && actor?.side === 'ally' && ab && (ab.kind === 'spell' || ab.spellLike)) {
this.glowStatus(actor.id, (ELEM_COLORS[fx.element] || ELEM_COLORS.light)[0]);
}
if (fx.type === 'poison') {
for (const u of ev.upd || []) {
const c = this.c.get(u.id);
if (!c || !(c.status || []).includes('poison')) continue;
if (c.side === 'ally') this.allyFx(c.id, 'poison');
else {
const pt = this.center(c);
if (pt) this.fx.burst(pt.x, pt.y, ['#b06ae0', '#7a3aa8', '#d8a8ff'], 10, 30, { vy: -20 });
}
}
}

if (fx.type === 'telegraph' && !FINAL_OWN_TELE.has(actor?.species) && !CH6_OWN_TELE.has(actor?.species)) { g.audio.sfx('warn'); this.banner(fx.chant ? `！${chantWord(fx.chantSpell)}の前触れ！大きなダメージで止めろ！` : '！大技が来る！防御で身を守れ！', 'danger'); }

if (ev.chantBreak) { g.audio.sfx('crit'); this.banner(`${chantWord(ev.chantSpell)}を止めた！`, 'combo'); }

r82aPresent(this, ev, hitDelay);

r83bPresent(this, ev);

r84bPresent(this, ev, hitDelay);

r85bPresent(this, ev, hitDelay);

r85aPresent(this, ev);

r86bPresent(this, ev, hitDelay);

r86aPresent(this, ev, hitDelay);

r88mPresent(this, ev, hitDelay);
if (fx.type === 'stance') { g.audio.sfx('warn'); this.banner('！反撃の構え！なぐると反撃される', 'danger'); }

if (ev.dualBreak) onDualBreak(this, ev);
if (fx.type === 'flee') g.audio.sfx('flee');
if (fx.type === 'wagon') wagonSwapFx(this, ev);

ch4Present(this, ev, fx, anim, actor, lead);
if (ev.combo >= 2 && !ev.dual) this.banner(`れんけい ${ev.combo}！`, 'combo');
if (anim === 'minadein') g.audio.sfx('bolt');

const sfxId = axT ? null : (fx.type !== 'attack' && r27Sfx(anim, ev.ability)) || ANIM_SFX[anim];
if (anim && sfxId) g.audio.sfx(sfxId);
else if (fx.type === 'ability' && fromAlly && !axT) g.audio.sfx('spell');
if (fx.anim === 'quake') {
const q = () => { if (!this.destroyed) this.shake(500, 7); };
if (lead) setTimeout(q, lead / tempo);
else q();
}

const apply = (only = null) => {
if (this.destroyed) return;
let hurtAlly = false;

if (axHp?.size) {
for (const [id, [was, now]] of axHp) { const c = this.c.get(id); if (c && c.hp === was) c.hp = now; }
axHp.clear();
this.renderStatus();
}

const pops = hitPops(ev.results || [], only);
for (const r of ev.results || []) {
if (only && r.id !== only) continue;
const t = this.c.get(r.id);
if (!t) continue;

if (r.vanish) { vanishFx(this, t); continue; }
const k = pops.nth.get(r) || 0;
const mh = pops.multi.has(r.id) ? ' mh' : '';
if (k > 0) {
setTimeout(() => {
if (this.destroyed) return;
if (r.dmg > 0) {
if (t.side === 'enemy') t.flash = 320;
else this.hitStatus(t.id, r.dmg / (t.maxHp || 1));
g.audio.sfx(r.crit ? 'crit' : t.side === 'enemy' ? 'hit' : 'hurt');
this.floatNum(t, String(r.dmg), `${r.crit ? 'crit' : ''}${mh}`, k);
} else if (r.miss || r.dmg === 0) {
this.floatNum(t, 'ミス', `miss${mh}`, k);
g.audio.sfx('miss');
}
}, (k * HIT_POP_GAP) / tempo);
continue;
}

if (r.wk && ev.wk && t.species) {
if (!this.wkLocal.has(ev.id)) this.wkLocal.set(ev.id, new Set());
this.wkLocal.get(ev.id).add(wkToken(t.species, ev.wk));
}
if (r.aff && r.element && t.species) {
this.tried.add(`${t.species}|${r.element}`);
if (r.aff === 'weak' && r.dmg > 0) this.floatNum(t, '弱点！', 'weak');
}
if (r.dmg > 0) {
if (t.side === 'enemy') {
t.flash = 320;
if (!fx.anim || fx.type === 'attack' || hitDelay) g.audio.sfx(r.crit ? 'crit' : 'hit');
} else {
hurtAlly = true;
this.hitStatus(t.id, r.dmg / (t.maxHp || 1));
g.audio.sfx(r.crit ? 'crit' : 'hurt');
}
this.floatNum(t, String(r.dmg), `${r.crit ? 'crit' : ''}${mh}`, mh ? 0 : -1);
} else if (r.heal > 0) {
this.floatNum(t, `+${r.heal}`, 'heal');
if (t.side === 'ally') { if (!allyTargets.includes(t)) this.allyFx(t.id, 'heal'); } else this.fx.play('heal1', [this.center(t)].filter(Boolean));
} else if (r.miss || r.dmg === 0) {
this.floatNum(t, 'ミス', `miss${mh}`, mh ? 0 : -1);
g.audio.sfx('miss');
}
}

for (const p of pops.totals) {
const t = this.c.get(p.id);
if (!t) continue;
setTimeout(() => { if (!this.destroyed) this.floatNum(t, `合計${p.sum}`, 'total', 'total'); }, ((p.n - 1) * HIT_POP_GAP + 260) / tempo);
}

const bigHurt = (ev.results || []).some((r) => r.dmg > 0 && this.c.get(r.id)?.side === 'ally' && r.dmg >= (this.c.get(r.id).maxHp || 1) * 0.2);

const worst = Math.min(1, Math.max(0, ...(ev.results || []).filter((r) => r.dmg > 0 && this.c.get(r.id)?.side === 'ally').map((r) => r.dmg / (this.c.get(r.id).maxHp || 1))));
if (hurtAlly && actor?.side === 'enemy') {
this.fx.hitStop(120 + worst * 260, 0, 0.7 + worst * 3.5);
this.fx.vignette('#ff2020', 460, Math.min(0.55, 0.2 + worst * 0.8));
}
if (hurtAlly && actor?.side === 'enemy' && (actor.boss || bigHurt || (ev.results || []).some((r) => r.crit))) {
this.shake(bigHurt || actor.boss ? 380 : 300, 4 + worst * 8);
this.fx.flash = 80;
this.fx.flashColor = '#ff5a5a';
}
for (const c of this.c.values()) {
if (c.side === 'enemy' && !c.alive && !c.dead && (!only || c.id === only)) {

const n = pops.count.get(c.id) || 0;
const die = () => { if (this.destroyed || c.dead) return; c.dead = 1; g.audio.sfx(c.vanished ? 'sparkle' : 'defeat'); };
if (n >= 2) setTimeout(die, ((n - 1) * HIT_POP_GAP) / tempo);
else die();
}
}
};
if (perHit) {

for (const [id, ms] of perHit) this.fx.at(ms, () => apply(id));
const rest = (ev.results || []).some((r) => !perHit.has(r.id));
this.fx.at(Math.max(...perHit.values()) + 30, () => {
if (this.destroyed) return;
if (rest) for (const r of ev.results || []) if (!perHit.has(r.id)) apply(r.id);
for (const c of this.c.values()) if (c.side === 'enemy' && !c.alive && !c.dead) c.dead = 1;
});
} else if (hitDelay > 0 && axT) this.fx.at(hitDelay, apply); // 大技は エフェクトの 時計で（おもい きかいでも はなつ 前に 数が 出ない）
else if (hitDelay > 0) setTimeout(apply, hitDelay / tempo);
else apply();
if (ev.counter?.length) this.counterFx(ev.counter, counterRes, (perHit ? Math.max(...perHit.values()) : hitDelay) + 380);

const cur = this.cur && this.c.get(this.cur);
if (cur && (!cur.alive || (cur.status || []).some((x) => x === 'sleep' || x === 'paralyze' || x === 'prison' || x === 'rift' || x === 'okashi' || x === 'nobose' || x === 'kinoko') || !cur.ready)) this.dropReady(cur.id);
else if (!this.cur && this.menu && !this.targeting) this.renderCmdIdle();
this.renderStatus();
this.updateAutoBtn();
}



canTactics(a) {
const me = this.game.me?.id;
return !!a && a.side === 'ally' && !a.fled && !!me && a.tacBy === me && !this.ended;
}

tacticsMenu(id) {
const a = this.c.get(id);
if (!this.canTactics(a) || this.destroyed) return;
this.closeTactics();
const self = a.kind === 'player';
const now = a.tactics || 'balanced';

const items = Object.entries(TACTICS).filter(([k]) => !self || k !== 'manual')
.map(([k, x]) => ({ label: x.name, html: tacticsItemHtml(x), value: k, right: k === now ? '今' : '', cls: k === now ? 'tac-now' : '' }));
const m = new ListMenu(this.game.input, {
items,
sound: (x) => this.game.audio.sfx(x),
start: Math.max(0, items.findIndex((it) => it.value === now)),
back: '閉じる',
onSelect: (it) => {
this.closeTactics();
if (it.value !== now) this.game.net.send({ t: 'battle', actor: id, tactics: it.value });
tacticsToast(a, it.value, now);
},
onCancel: () => this.closeTactics(),
});
const box = el('div', { class: 'win b-tactics b-tacsel' },
el('div', { class: 'bt-t', text: self ? `${a.name}の作戦（オートのとき）` : `${a.name}の作戦` }), m.root);
box.addEventListener('click', (e) => e.stopPropagation());

this.root.append(box);
this.menu?.blur();
m.focus();
this.tac = { id, box, menu: m };
this.game.audio.sfx('cursor');
}

closeTactics() {
const t = this.tac;
if (!t) return;
this.tac = null;
t.menu.blur();
t.box.remove();
if (!this.invite && !talkBusy(this)) this.menu?.focus();
}


onTactics(ev) {
const c = this.c.get(ev.id);
if (!c) return;
c.tactics = ev.tactics;
c.controller = ev.controller;
c.auto = ev.auto;
const mine = !!ev.controller && ev.controller === this.game.sid;
if (mine && !this.mine.includes(ev.id)) {
this.mine.push(ev.id);
this.mine.sort((x, y) => (this.c.get(x)?.kind === 'player' ? 0 : 1) - (this.c.get(y)?.kind === 'player' ? 0 : 1));
if (c.ready && c.alive && !c.auto && !this.readyQ.includes(ev.id)) {
this.readyQ.push(ev.id);
if (!this.cur) this.nextCommand();
}
} else if (!mine && this.mine.includes(ev.id)) {
this.mine = this.mine.filter((x) => x !== ev.id);
this.dropReady(ev.id);
}
if (this.tac?.id === ev.id) this.closeTactics();
this.renderStatus();
}


myDualOptions(a) { return myDualOptions(this, a); }
dualMenu(opts) { return dualMenu(this, opts); }

showInvite(ev) { showInvite(this, ev); }

closeInvite() {
const iv = this.invite;
if (!iv) return;
this.invite = null;
iv.menu.blur();
iv.box.remove();
if (!talkBusy(this)) this.menu?.focus();
}


plate(ev) {
const a = this.c.get(ev.id);
if (!a || !ev.name) return;
let cls = a.side === 'enemy' ? 'enemy' : 'ally';
let who = a.name;
let what = ev.sub ? `${ev.name} → ${ev.sub}` : ev.name;
if (ev.dual) {
cls = 'dual';
who = (ev.dual.m || [ev.dual.a, ev.dual.b]).map((id) => this.c.get(id)?.name || '').join('＆');
what = ev.dual.name;
} else if (ev.hirameki) cls = 'hira';
const ai = a.side === 'ally' && (!a.controller || a.auto);
this.plateEl?.remove();
const e = el('div', { class: `b-plate ${cls}` }, el('span', { class: 'who', text: who }), ai ? el('span', { class: 'ai', text: 'オート' }) : null, el('span', { class: 'what', text: what }));
this.stage.append(e);
this.plateEl = e;
clearTimeout(this.plateT);
this.plateT = setTimeout(() => e.remove(), Math.max(1400, (ev.dur || 900) * 0.9, ev.axHold ? ev.axHold + 200 : 0));
if (a.side === 'ally' && !ev.dual) this.glowStatus(a.id, ev.hirameki ? '#fff6b0' : '#9ad8ff');
}


hiramekiFx(ev) {
const h = ev.hirameki;
this.game.audio.sfx('hirameki');
this.fx.flash = 220;
this.fx.flashColor = '#fff6b0';
const s = this.statusBoxes.get(h.actor);
if (s) {
const bulb = el('div', { class: 'bulb', html: BULB_SVG });
s.box.append(bulb);
setTimeout(() => bulb.remove(), 2000);
this.glowStatus(h.actor, '#fff6b0');
}
const who = this.c.get(h.actor)?.name || '';
const cut = el('div', { class: 'b-hira' }, el('div', { class: 'h0', html: BULB_SVG }), el('div', { class: 'h1', text: `${who}はひらめいた！` }), el('div', { class: 'h2', text: h.name }));
this.stage.append(cut);
setTimeout(() => cut.remove(), 1700);
}


dualFx(ev) { dualFx(this, ev); }

center(t) {
const m = (this.layout || []).find((l) => l.c === t || l.c.id === t.id);
if (!m) return null;
return { x: m.x + m.w / 2, y: m.y + m.h / 2, w: m.w, h: m.h, foot: m.y + m.h };
}


allyPt(t) {
const list = this.allies();
const n = Math.max(1, list.length);
const i = Math.max(0, list.findIndex((a) => a.id === t.id));
return { x: BW / 2 + (i - (n - 1) / 2) * Math.min(58, (BW * 0.8) / n), y: BH - 22 };
}


enemyAct(actor, fx, ab, allyTargets, finisher) {
const kind = enemyActKind(fx, ab, actor);
const pt = kind && this.center(actor);
if (!pt) return 0;
const to = allyTargets.map((t) => this.allyPt(t));
return startEnemyAct(this.fx, actor, pt, kind, to, { fx, ab, finisher: finisher && kind !== 'charge' });
}



checkQuality(dt) {
this.avgDt = this.avgDt ? this.avgDt * 0.9 + dt * 0.1 : 16;
if (this.res > 1 && this.time > 2500 && this.time - (this.resAt || 0) > 1500 && this.avgDt > 38) {
if (this.res > battleRes) this.fineOff = true;
else battleRes = this.res - 1;
this.res = battleRes;
this.resAt = this.time;
this.avgDt = 16;
this.canvas.width = BW * this.res;
this.canvas.height = BH * this.res;
}
}


fxTempo() {

return Math.max(0.5, Math.min(2, this.fxSpeed || 1));
}


hudMarkBottom() {
if (this.hmbAt !== undefined && Math.abs(this.time - this.hmbAt) < 500) return this.hmb;
this.hmbAt = this.time;
let bottom = BH - 1;
const hud = this.stage?.querySelector?.('.c9a-hud');
if (hud && this.canvas?.getBoundingClientRect) {
const r = this.canvas.getBoundingClientRect(), h = hud.getBoundingClientRect();

if (h.height > 0 && r.height > 0 && h.top > r.top + r.height / 2 && h.top < r.bottom) bottom = Math.max(BH * 0.6, Math.floor(((h.top - r.top) / r.height) * BH) - 1);
}
this.hmb = bottom;
return bottom;
}


floatNum(t, text, cls, k = -1) {
let px, py;
const [ox, oy] = k === 'total' ? totalPopOffset(t.side) : k >= 0 ? hitPopOffset(k, t.side) : k === -1 && cls !== 'weak' ? nextPopOffset(t, performance.now(), text) : [0, 0];
if (t.side === 'enemy') {
const p = this.center(t);
if (!p) return;
const r = this.canvas.getBoundingClientRect();
const sr = this.stage.getBoundingClientRect();
px = r.left - sr.left + p.x / BW * r.width;
py = r.top - sr.top + (p.y - 8) / BH * r.height;
const e = el('div', { class: `dmg ${cls}`, text, style: { left: `${px + ox}px`, top: `${py + oy}px` } });
this.floatEl.append(e);

if (cls !== 'weak') {
const w = e.offsetWidth, x = Math.max(w / 2, Math.min(sr.width - w / 2, px + ox));
const dy = clearPop(this.livePops || (this.livePops = []), { id: t.id, x, y: py + oy, w, h: e.offsetHeight * 0.8 }, performance.now(), { own: k === 'total', top: 0, bottom: sr.height });
if (dy) e.style.top = `${py + oy + dy}px`;
if (x !== px + ox) e.style.left = `${x}px`; // 画面の はしで 切れない
}
setTimeout(() => e.remove(), 1150);
} else {
const s = this.statusBoxes.get(t.id);
if (!s) return;
const e = el('div', { class: `dmg ${cls}`, text, style: { left: `calc(50% + ${ox}px)`, top: `calc(40% + ${oy}px)` } });
s.box.append(e);
setTimeout(() => e.remove(), 1150);
}
}


hitStatus(id, power = 0) {
const s = this.statusBoxes.get(id);
if (!s) return;
s.box.classList.remove('hit');
void s.box.offsetWidth;
s.box.classList.add('hit');
if (power > 0 && s.box.animate) {
const k = Math.min(1, power * 2.5);
const px = Math.round(3 + k * 6);
const red = `0 0 0 2px #000, 0 0 ${Math.round(8 + k * 14)}px rgba(255, 50, 50, ${(0.5 + k * 0.45).toFixed(2)})`;
s.box.animate([
{ transform: 'translate(0, 0)', boxShadow: red },
{ transform: `translate(${-px}px, 1px)` },
{ transform: `translate(${px}px, -1px)` },
{ transform: `translate(${-Math.round(px / 2)}px, 0)` },
{ transform: 'translate(0, 0)', boxShadow: '0 0 0 2px #000' },
], { duration: 300 + k * 200, easing: 'ease-out' });
}
}


allyFx(id, kind, delay = 0) {
const run = () => {
if (this.destroyed) return;
const s = this.statusBoxes.get(id);
if (!s) return;
const e = el('div', { class: `afx afx-${kind}` });
if (kind === 'up') e.textContent = '▲ ▲ ▲';
else if (kind === 'down') e.textContent = '▼ ▼ ▼';
else if (kind === 'sleep') e.textContent = 'Z z z';
s.box.append(e);
setTimeout(() => e.remove(), 950);
};
if (delay > 0) setTimeout(run, delay);
else run();
}


counterFx(list, results, delay) {
const g = this.game;
const tempo = this.fxTempo();
setTimeout(() => {
if (this.destroyed) return;
this.banner('反撃された！', 'danger');
list.forEach((k, i) => {
const by = this.c.get(k.actor), t = this.c.get(k.target);
if (!t) return;
const r = results.find((x) => x.id === t.id);
const lead = (by ? this.enemyAct(by, { type: 'attack' }, null, [t], false) : 0) + i * 120;
setTimeout(() => {
if (this.destroyed) return;
if (!r || r.miss || !(r.dmg > 0)) {
this.floatNum(t, 'ミス', 'miss');
g.audio.sfx('miss');
return;
}
const pow = r.dmg / (t.maxHp || 1);
closeUp(this.fx, this.allyPt(t), 'claw', pow, 0, '#ffa22a');
this.hitStatus(t.id, pow);
this.floatNum(t, String(r.dmg), r.crit ? 'crit' : '');
g.audio.sfx(r.crit ? 'crit' : 'hurt');
this.fx.vignette('#ff2020', 460, Math.min(0.5, 0.2 + pow * 0.8));
this.shake(320, 4 + pow * 8);
}, lead / tempo);
});
}, delay / tempo);
}

glowStatus(id, color) {
const s = this.statusBoxes.get(id);
if (!s) return;
s.box.animate([{ boxShadow: `0 0 0 2px #000, 0 0 18px ${color}` }, { boxShadow: '0 0 0 2px #000' }], { duration: 700 });
}

banner(text, cls = '') {

if (cls === 'combo') for (const o of this.stage.querySelectorAll?.('.b-banner.combo') || []) o.remove();
const b = el('div', { class: `b-banner ${cls}`, text });
this.stage.append(b);
setTimeout(() => b.remove(), 1600);
}

shake(ms, px = 5) {
const a = Math.round(px), b = Math.round(px * 0.4), c = Math.round(px * 0.6);
this.stage.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${-a}px,${b}px)` }, { transform: `translate(${a}px,${-b}px)` }, { transform: `translate(${-c}px,${Math.round(b / 2)}px)` }, { transform: 'translate(0,0)' }], { duration: ms });
}


update(dt) {
this.time += dt;
this.fx.tempo = this.fxTempo();
this.checkQuality(dt);


talkUpdate(this, dt);
if (this.showing && !this.showing.talk) {
this.showing.left -= dt;
if (this.showing.left <= 0 || this.queue.length > 2) this.showing = null;
}
if (!this.showing && this.queue.length) {
const ev = this.queue.shift();
const talk = this.isTalk(ev);
this.showing = { left: Math.max(350, (ev.dur || 900) * 0.75, ev.axHold || 0), talk };
this.present(ev);
if (talk && !this.talk) this.showing = null;
}
if (!this.showing && !this.queue.length && this.endPending && !this.ended) {
this.ended = true;
this.closeMenus();
}

const locked = !!this.showing || this.choosingPause() || talkBusy(this) || this.actLeft > 0;
if (this.actLeft > 0) this.actLeft -= dt;

const flow = locked || someoneChoosing(this.c.values()) ? 1 : PACE.flow;
for (const c of this.c.values()) {
if (!c.alive || c.ready || locked) continue;


if (this.tellHold && (this.tellHoldAll || c.side === 'enemy')) continue;
if (c.rate && c.atb < 100) c.atb = Math.min(99.5, c.atb + c.rate * dt * (this.fxSpeed || 1) * 0.6 * flow);
if (c.flash > 0) c.flash -= dt;
if (c.lunge > 0) c.lunge -= dt;
}
for (const c of this.c.values()) {
if (c.flash > 0) c.flash -= dt;
if (c.lunge > 0) c.lunge -= dt;
if (c.dead > 0 && c.dead < 2) c.dead += dt / 500;
if (c.appear > 0) c.appear -= dt / 400;
if (c.act && (c.act.age += dt * this.fx.tempo) >= c.act.dur) c.act = null;
}
this.fx.update(dt); // はやさは fx.tempo で かける
this.updateGauges();

this.game.sceneAudio?.battleTick({ combatants: this.c.values(), boss: this.boss, ended: !!(this.endPending || this.ended) });
this.draw();
}


fineRes() {
const fine = !this.fineOff && this.enemies().some((c) => !(c.dead >= 2) && monsterFine(c.species) > 1);
const want = fine ? Math.max(battleRes, Math.min(FINE_RES_MAX, battleRes * 2)) : battleRes;
if (want === this.res) return;
this.res = want;
this.canvas.width = BW * want;
this.canvas.height = BH * want;
}


choosingPause() {
if (!this.waitMode) return false;

if (familyFight(this.c.values())) return false;
for (const c of this.c.values()) if (c.side === 'ally' && c.controller && !c.auto && c.alive && c.ready) return true;
return false;
}

computeLayout() {
const list = this.enemies().filter((c) => !(c.dead >= 2));

const sprites = list.map((c) => {
const frame = Math.floor(this.time / 420 + (c.slot || 0)) % 2;

const img = templeSprite(c, frame) || gaiaSprite(c, frame) || noctoSprite(c, frame) || tokei6Sprite(c) || c7iSprite(c, frame) || monsterCanvas(c.species, frame);
const r = img.res || 1;
return { c, img, iw: img.width / r, ih: img.height / r };
});
let scale = 1;
const totalW = () => sprites.reduce((s, x) => s + x.iw * scale + 6, 0);
while (totalW() > BW - 12 && scale > 0.55) scale -= 0.05;
let x = (BW - totalW()) / 2 + 3;
const baseY = 124;
return sprites.map(({ c, img, iw, ih }) => {
const w = iw * scale, h = ih * scale;
const out = { c, img, x, y: baseY - h, w, h };
x += w + 6;
return out;
});
}

draw() {

this.fineRes();
const x = this.ctx;
x.imageSmoothingEnabled = false;
const so = this.fx.shakeOffset;
if (so.x || so.y) {
x.fillStyle = '#000';
x.fillRect(0, 0, this.canvas.width, this.canvas.height);
}

const R = this.res;

if (!this.bgHi || this.bgHi.width !== BW * R) {
this.bgHi = makeCanvas(BW * R, BH * R);
const bx = ctxOf(this.bgHi);
bx.drawImage(this.bg, 0, 0, BW * R, BH * R);
}
x.setTransform(1, 0, 0, 1, Math.round(so.x * R), Math.round(so.y * R));
x.drawImage(this.bgHi, 0, 0);
x.setTransform(R, 0, 0, R, so.x * R, so.y * R);
const snap = (v) => Math.round(v * R) / R;
this.layout = this.computeLayout();
const wkMarks = this.wkPrevMarks();
for (const m of this.layout) {
const c = m.c;
let dx = 0, dy = Math.round(Math.sin(this.time / 300 + (c.slot || 0)) * 1);
if (c.flash > 0) dx = Math.round(Math.sin(c.flash / 20) * 2);
const alpha = c.dead > 0 ? Math.max(0, 1 - (c.dead - 1)) : 1;
if (c.dead > 0 && c.dead < 1.2 && !c.vanished && Math.floor(this.time / 60) % 2) continue;
const base = c.appear > 0 ? 1 - c.appear : c.dead > 1 ? alpha : 1;
x.globalAlpha = base;

if (c.shade && c.alive) drawShade(x, m, base);

if (c.burrow && c.alive && !c13bBurrowArt(c)) {
drawBurrow(x, m, this.time, c.burrow === 2, base);
x.globalAlpha = 1;
continue;
}

x.imageSmoothingEnabled = (m.img.res || 1) > x.getTransform().a * 1.01;
x.imageSmoothingQuality = 'high';

if (c.telegraph && c.alive) {
const pulse = 0.4 + Math.sin(this.time / 90) * 0.3;
x.globalAlpha = pulse;
x.drawImage(white(m.img, c.chant !== null && c.chant !== undefined ? '#b07aff' : '#ff3a3a'), snap(m.x + dx) - 2, snap(m.y + dy) - 2, m.w + 4, m.h + 4);
x.globalAlpha = base;
}

if (c.stance && c.alive) {
const pulse = 0.45 + Math.sin(this.time / 140) * 0.25;
x.globalAlpha = pulse * base;
x.drawImage(white(m.img, '#ffa22a'), snap(m.x + dx) - 2, snap(m.y + dy) - 2, m.w + 4, m.h + 4);
x.globalAlpha = base;
}

const P = c.act ? actPose(c.act) : null;
const sx = P ? P.sx : 1, sy = P ? P.sy : 1;
if (P) { dx += P.dx; dy += P.dy; }
const w = m.w * sx, h = m.h * sy;
const px = snap(m.x + m.w / 2 + dx - w / 2), py = snap(m.y + m.h + dy - h);
if (P && P.aura && P.auraA > 0) {
const r = Math.max(w, h) * 0.8;
x.globalCompositeOperation = 'lighter';
x.globalAlpha = P.auraA * 0.6 * base;
x.drawImage(glowSprite(P.aura), px + w / 2 - r, py + h / 2 - r, r * 2, r * 2);
x.globalCompositeOperation = 'source-over';
x.globalAlpha = P.auraA * 0.8 * base;
x.drawImage(white(m.img, P.aura), px - 1.5, py - 1.5, w + 3, h + 3);
}
if (P && P.ghost) {

for (const [lag, ga] of [[70, 0.18], [35, 0.3]]) {
const G = actPose(c.act, c.act.age - lag);
const gw = m.w * G.sx, gh = m.h * G.sy;
x.globalAlpha = ga * base;
x.drawImage(white(m.img, '#ffffff'), m.x + m.w / 2 + dx - P.dx + G.dx - gw / 2, m.y + m.h + dy - P.dy + G.dy - gh, gw, gh);
}
}
x.globalAlpha = base;
const img = c.flash > 0 && Math.floor(c.flash / 60) % 2 === 0 ? white(m.img) : m.img;
x.drawImage(img, px, py, w, h);
if (P && P.white > 0) {
x.globalAlpha = P.white * base;
x.drawImage(white(m.img), px, py, w, h);
}

templeDraw(this, x, m, c, px, py, w, h, base, white);

towerDraw(this, x, m, c, px, py, w, h, base);

if (c.vanished && c.dead > 0) {
x.globalAlpha = 0.7 * base;
x.drawImage(white(m.img, '#c8a0ff'), px + Math.sin(this.time / 40) * 1.5, py, w, h);
}

const tg = this.targeting;
const aimed = tg?.side === 'enemy' && c.alive && (tg.mode === 'group' ? !!this.hoverGroup && c.species === this.hoverGroup : this.hover === c.id);
if (aimed) {
x.globalAlpha = (0.16 + 0.12 * Math.sin(this.time / 110)) * base;
x.drawImage(white(m.img), px, py, w, h);
}
x.imageSmoothingEnabled = false;
x.globalAlpha = 1;
if (aimed) {
x.fillStyle = '#ffd66b';
const ax = Math.round(m.x + m.w / 2);
const ay = Math.round(m.y - 6 + Math.sin(this.time / 120) * 2);
x.fillRect(ax - 3, ay - 3, 6, 2); x.fillRect(ax - 2, ay - 1, 4, 2); x.fillRect(ax - 1, ay + 1, 2, 2);
}

if (c.stance && c.alive) {
const sx0 = Math.round(m.x + m.w / 2), sy0 = Math.round(m.y - 4 + Math.sin(this.time / 160) * 1.5);
const open = Math.floor(this.time / 280) % 2;
x.fillStyle = '#2a1206';
x.fillRect(sx0 - 9, sy0 - 5, 18, 10);
x.fillStyle = '#ffb03a';
for (const sgn of [-1, 1]) {

const bx = sx0 + sgn * (5 + open);
x.fillRect(bx - 1, sy0 - 3, 2, 2); x.fillRect(bx - 1 - sgn * 2, sy0 - 1, 2, 2); x.fillRect(bx - 1, sy0 + 1, 2, 2);
}
x.fillStyle = '#ffe2a8';
x.fillRect(sx0 - 1, sy0 - 1, 2, 2);
}


if (c.chant !== null && c.chant !== undefined && c.alive) {
const gw = Math.min(48, Math.max(28, Math.round(m.w * 0.5)));
const gx = Math.round(m.x + m.w / 2 - gw / 2), gy = Math.max(3, Math.round(m.y - 8));
x.fillStyle = '#1a0a2a';
x.fillRect(gx - 1, gy - 1, gw + 2, 5);
x.fillStyle = '#5a2a9a';
x.fillRect(gx, gy, gw, 3);
x.fillStyle = Math.floor(this.time / 200) % 2 ? '#ffd66b' : '#fff0a8';
x.fillRect(gx, gy, Math.round(gw * Math.min(1, c.chant)), 3);
x.fillStyle = '#d8b8ff';
for (let k = 0; k < 4; k++) {
const ang = this.time / 260 + k * (Math.PI / 2);
x.fillRect(Math.round(m.x + m.w / 2 + Math.cos(ang) * m.w * 0.42), Math.round(m.y + m.h * 0.35 + Math.sin(ang) * 7), 2, 2);
}
}

if (c.alive && (c.status || []).includes('sleep') && Math.floor(this.time / 500) % 2) {
x.fillStyle = '#ffffff';
x.font = '8px monospace';
x.fillText('Z', Math.round(m.x + m.w - 6), Math.round(m.y + 4));
}
if (c.alive && (c.status || []).includes('confuse')) {
x.fillStyle = '#ffe066';
const a = this.time / 150;
x.fillRect(Math.round(m.x + m.w / 2 + Math.cos(a) * 8), Math.round(m.y - 2 + Math.sin(a) * 2), 2, 2);
}

const wk = c.alive && !(c.dead > 0) && !c.burrow ? wkMarks?.get(c.id) : null;
if (wk) drawWkTag(x, m, wk, BH - 1, this.wkPrev?.blocks);

drawEnemyMarks(x, m, c, this.hudMarkBottom(), wk ? { below: WK_TAG_H + 1.5, rows: 1 } : undefined);
}
this.fx.draw(x);
x.setTransform(1, 0, 0, 1, 0, 0);
}





showResult(msg) {
return new Promise((resolve) => {
this.closeMenus();
const g = this.game;
const au = g.audio;
if (msg.outcome === 'win') au.play('victory', { force: true });
else if (msg.outcome === 'lose') au.play('lose', { force: true });
else au.stop(0.3);

au.resumeTrack = null;
const sheet = new ResultSheet(msg.lines || [], performance.now());
if (!sheet.lines.length) return resolve();

this.cmdEl.innerHTML = '';
this.msgEl.innerHTML = '';
this.clearInfo();
const list = el('div', { class: 'res-lines' });
for (const r of sheet.rows) {
if (r.grow) {

const row = el('div', { class: `res-${r.kind} res-grow ${r.kind === 'level' ? 'lvup' : ''}` },
el('span', { class: 'rg-name', text: r.grow.name }),
el('span', { class: 'rg-up', text: `${r.grow.ups}！` }));

if (r.grow.stats) row.append(el('span', { class: 'rg-st' }, ...r.grow.stats.split('　').map((t) => el('span', { text: t }))));
list.append(row);
continue;
}
const row = el('div', { class: `res-${r.kind}`, text: r.line });
if (r.kind === 'job' || /^[★☆]/.test(r.line)) row.classList.add('gold');
else if (r.kind === 'learn' || r.kind === 'item' || r.kind === 'found') row.classList.add('good');
paintRare(row, r.line); // 落とした レア装備に 色と ★（ui/rarity.js）
list.append(row);
}
const more = el('div', { class: 'res-more', text: '▼' });

const follow = msg.followLeader ? el('div', { class: 'res-follow', text: `${msg.followLeader}が閉じると、一緒に閉じます` }) : null;
const box = el('div', { class: 'win b-result scroll' }, list, ...(follow ? [follow] : []), more);
this.root.append(box);
this.resultBox = box;

if (sheet.has('level') && msg.outcome === 'win') au.resumeTrack = 'levelup';
else if (sheet.has('job')) au.sfx('key');
if (sheet.has('item') || sheet.has('found')) setTimeout(() => au.sfx('item'), 250);
for (const who of new Set(sheet.levelNames)) {
const a = this.allies().find((x) => x.name === who);
if (a) this.glowStatus(a.id, '#ffd66b');
}
let finished = false;
const moreT = setTimeout(() => { if (!finished) more.classList.add('on'); }, sheet.waitLeft(performance.now()));
const advance = () => {
if (finished || sheet.waitLeft(performance.now()) > 0) return;

if (box.scrollTop + box.clientHeight < box.scrollHeight - 4) {
box.scrollTop += Math.max(40, box.clientHeight * 0.8);
return;
}

if (follow && !leaderGone && performance.now() < followUntil) return;
if (sheet.tap(performance.now())?.close) finish();
};
const followUntil = performance.now() + FOLLOW_MAX_MS;
let leaderGone = false;
if (follow) {
const onLeader = () => {
leaderGone = true;

setTimeout(() => finish(), Math.max(0, sheet.readyAt + FOLLOW_SHOW_MS - performance.now()));
};
if (this.leaderClosed) onLeader();
else this.onLeaderClose = onLeader;
}
const h = { el: box, onNav: (a) => { if (a === 'a' || a === 'b') advance(); } };

const onTap = (e) => {
e.preventDefault();
advance();
};
this.root.addEventListener('click', onTap);
g.input.push(h);
const finish = () => {
if (finished) return;
finished = true;
clearTimeout(moreT);

if (au.resumeTrack === 'levelup') au.resumeTrack = null;
g.input.pop(h);
this.root.removeEventListener('click', onTap);
this.closeResult = null;
this.onLeaderClose = null;
resolve();
};

this.closeResult = finish;
});
}


leaderClose() {
this.leaderClosed = true;
this.onLeaderClose?.();
}

destroy() {
this.destroyed = true;
this.game.sceneAudio?.battleEnd();
this.unbindPad?.();
talkUnbind(this);
this.closeTactics();
this.closeResult?.();
this.closeMenus();
removeEventListener('resize', this.onResize);
document.fonts?.removeEventListener?.('loadingdone', this.onFonts);
this.ro?.disconnect();
this.root.innerHTML = '';
this.root.hidden = true;
}
}
