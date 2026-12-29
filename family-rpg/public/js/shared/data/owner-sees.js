// 分かれて 進めて よい 物語の 場面（fn.split）で、リーダー（しるしの 立つ 人）が 1行も 見ない まま 進まない ように する 表 ※ ネタバレ注意
//   しくみは world/owner-sees.js。data/family-call-c16.js の CALLS16 に ある 場面は、はじめから 入って いる（ここに 書かなくて よい）
//   手分けして 集める 所・ひとことの 人・灯り などは 入れない（いなくても 今までどおり 進む）
import { withCall } from '../world/family-call.js';
import { C12A_PARTS } from '../maps/c12a-flags.js';
import { C14C, C14C_HOSHI } from '../maps/c14c-flags.js';
import { C14D } from '../maps/c14d-flags.js';
import { C16B } from '../maps/c16b-flags.js';
import { C16C } from '../maps/c16c-flags.js';
import { C16D } from '../maps/c16d-flags.js';
import { C17A, C17A_MAP } from '../maps/c17a-flags.js';
import { C17A_MARK } from '../maps/c17a-names.js';
import { C17B } from '../maps/c17b-flags.js';
import { C17C } from '../maps/c17c-flags.js';
import { C17D, C17D_MAP } from '../maps/c17d-flags.js';
import { SEES18B, LATER18B } from './c18b-sees.js';
import { SEES18C, LATER18C } from './c18c-sees.js';
import { SEES18D, LATER18D, LATER_AT18D } from './c18d-sees.js';
import { SEES19A, LATER19A } from './c19a-sees.js';
import { SEES19B, LATER19B } from './c19b-sees.js';
import { PART6_C18A_OPEN, C18A } from '../maps/c18a-flags.js';
import { C18A_MARK } from '../maps/c18a-names.js';
import { HILL17D } from '../maps/c17d-names.js';

const inShip = () => (m) => m.map.startsWith('c12a_ship'), inWood = () => (m) => m.map === 'c12a_forest', inWorld = () => (m) => m.map.startsWith('c14c_'); // べつの 所を 進めて いる 人は 待たない
const NOW = { place: '谷の村', hold: 0, talk: true };
// place … 「呼ぶ？」の 場所の 言葉（ない 場面は、同じ 地図に いる 時だけ 待つ）/ skip … リーダーを 待たない 時 / talk … 物語の 時（storyIf）だけの 人
export const OWNER_SEES = {
  c12a_elder_event: { place: '森の奥', skip: inShip }, c12a_pocket_event: { place: '船の底', skip: inWood },
  c14a_musa: NOW, c14a_koji: NOW, c14a_ratman: NOW, // 第3幕・第4幕の はじまり
  c14c_hoshi_water_event: { place: '広間', skip: inWorld }, c14c_hoshi_bread_event: { place: '広間', skip: inWorld }, c14c_hoshi_lamp_event: { place: '広間', skip: inWorld }, c14c_hoshi_wind_event: { place: '広間', skip: inWorld },
  c14c_table_event: { place: '長い食卓' }, c14d_big_event: { place: '谷の一番下' },
  c14d_last_book: {}, c14d_party_event: {}, // 夜明けの 祭りは、自分で「まだほかの所にいる」と 聞く
  c16b_river_event: {}, c16b_cross_event: {}, c16d_forest_event: { place: '下の森' }, c16d_swamp_event: {}, c16d_dark_event: {},
  c17b_count_event: {},
  // 第3章の 最後（甲板）: リーダーが いないと 始まらない（need）。首長で 登る だけなら 待たない（物語は、登った 先で そろってから。free）
  c17d_up_event: { place: '砂浜', hold: 0, need: true, free: (x) => x.flag(C17D.start) || x.here?.owner?.map === C17D_MAP.deck },
  c17d_x_sleep: { place: '星の甲板', hold: 0, need: true, all: true, ownerOnly: false }, // 甲板の 場面と 同じ 話が 始まる 人
  // 第6部 第1章 第1幕: 前からの 人・物から 始まる 場面（sceneOf が ある 時だけ 待つ・呼ぶ。前からの 用事は 今までどおり）・出発（リーダーが いないと 始まらない）
  ...(PART6_C18A_OPEN ? {
    c17d_ship: { place: 'ただいま号の丘', hold: 0, ownerOnly: false, scene: true }, wind_altar: { place: '風の祭壇', hold: 0, ownerOnly: false, scene: true },
    c18a_fuura_hill: { place: 'ただいま号の丘', hold: 0, need: true, all: true, ownerOnly: false, free: (x) => x.flag(C18A.through) }, c18a_call_event: {},
  } : {}),
};
export function applyOwnerSees(SCRIPTS) {
  for (const [id, was] of Object.entries(OWNER_SEES)) {
    const f = SCRIPTS[id]; if (!f) continue;
    const o = was.scene ? { ...was, free: (x) => !f.sceneOf?.(x) } : was; // scene … 新しい 場面が 始まる 時だけ
    if (o.place) SCRIPTS[id] = withCall(id, f, { ownerOnly: true, ...o, off: (x) => !!o.talk && !f.storyIf?.(x) }); else f.sees = o;
  }
}

// 見ないで 終わった リーダーが、後で その 場所の 近くに もどった 時に、話だけ 見られる 場面（台本 → 終わりに 立つ しるし）
//   しるし・品・戦い・遊びは ぬいて 流す。とびらの 場面は c16d_door_late が ある
export const LATER = {
  c12a_elder_event: C12A_PARTS.wood, c12a_pocket_event: C12A_PARTS.anchor,
  c14c_hoshi_water_event: C14C_HOSHI.water, c14c_hoshi_bread_event: C14C_HOSHI.bread, c14c_hoshi_lamp_event: C14C_HOSHI.lamp, c14c_hoshi_wind_event: C14C_HOSHI.wind,
  c14c_table_event: C14C.act3, c14d_big_event: C14D.big,
  c16b_start_event: C16B.start, c16b_lamp_event: C16B.lamp, c16b_cross_event: C16B.cross, c16b_boss_event: C16B.act2,
  c16c_start_event: C16C.start, c16c_wool_event: C16C.wool, c16c_crack_event: C16C.cave, c16c_boss_event: C16C.act3,
  c16d_start_event: C16D.start, c16d_meet_event: C16D.meet, c16d_forest_event: C16D.forest, c16d_heart_event: C16D.heart, c16d_boss_event: C16D.boss, c16d_name_event: C16D.name,
  // 第3章（第4幕の 甲板は need なので、見のがす ことが ない）
  c17a_knock_event: C17A.start, c17a_forest_event: C17A.forest, c17a_robot_event: C17A.robot, c17a_keeper_event: C17A.keeper, c17a_pika_event: C17A.pika, c17a_work_event: C17A_MARK.told, c17a_tuck_event: C17A.act1,
  c17b_start_event: C17B.start, c17b_cradle_event: C17B.found, c17b_last_event: C17B.last, c17b_garden_event: C17B.yard, c17b_voice_event: C17B.voice, c17b_count_event: C17B.calm, c17b_wake_event: C17B.wake, c17b_sky_event: C17B.act2,
  c17c_camp_event: C17C.start, c17c_rest_event: C17C.rest, c17c_ship_event: C17C.ship,
  // 第6部 第1章 第1幕（頂上・出発は need）。c18a_bird_event などは、始まり方が いくつか ある 場面の 名前（story-c18a.js の sceneOf）
  ...(PART6_C18A_OPEN ? { c18a_start_event: C18A.start, c18a_bird_event: C18A.bird, c18a_altar_event: C18A.port, c18a_wall_event: C18A.wall, c18a_plan_event: C18A_MARK.cloth, c18a_call_event: C18A_MARK.voice, c18a_ikari_event: C18A.wreck } : {}),
};
// 線も 人も ない 場面（遊びの 終わりに 始まる）を、後で 見られる 地図
export const LATER_AT = { c17a_tuck_event: C17A_MAP.room, ...(PART6_C18A_OPEN ? Object.fromEntries(['bird', 'altar', 'wall', 'plan'].map((k) => [`c18a_${k}_event`, HILL17D.map])) : {}), ...LATER_AT18D };
// 第6部 第1章 第2幕（表は data/c18b-sees.js）
Object.assign(OWNER_SEES, SEES18B); Object.assign(LATER, LATER18B);
Object.assign(OWNER_SEES, SEES18C); Object.assign(LATER, LATER18C); // 第3幕（data/c18c-sees.js）
Object.assign(OWNER_SEES, SEES18D, SEES19A, SEES19B); Object.assign(LATER, LATER18D, LATER19A, LATER19B); // 第4幕（data/c18d-sees.js）・第2章 第1幕（c19a-sees.js）
