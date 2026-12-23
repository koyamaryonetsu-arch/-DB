// 第4部 第3章 第1幕「霧の向こう」の A班（世界と 物語）の 名前（第140回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 16）。maps/c14a-flags.js（幕の 線・戦い・曲・題）に ない、A班の マップ・宝箱・小さな しるし
// c14a-flags.js の ほかは 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// ※ フラグ・id は 幕が 開いた あと セーブに のこるので かえない
//
// 遊ぶ 流れ（くわしくは data/story-c14a.js）:
//   0 湖の 南の 岸（霧の 前の 石の 台・題の 画面。c14a_start）→ 1 四つの 国の おみやげ集め（すきな じゅん。c14a_g_*・c14a_gifts）
//   → 2 台に のせると 霧が 晴れる（c14a_open）→ 谷の 道 → だれも いない 村 → 3 ひとりの 子（c14a_child）
//   → 4 空っぽの 大倉 1〜3階（台に 物を のせると とびら・中ボス c14a_rat）→ 5 屋根うら（ボス c14a_piper）→ 6 夜の 食卓（c14_act1）

import { C14A_SHOWMON } from './c14a-flags.js';

// ───── マップの ID ─────
export const C14A_MAP = {
  road: 'c14a_road', // 谷の 道（湖の 南の 岸の 霧の 先。フィールド）
  town: 'c14a_town', // 谷の 村 ナカツ（長い 食卓・家 6けん・大倉の 前の 屋台）
  store1: 'c14a_store_1', // 空っぽの 大倉 1階（から の 木箱）
  store2: 'c14a_store_2', // 2階（ネズミの 道。中ボス）
  store3: 'c14a_store_3', // 3階（屋根うら。ボス）
};
export const C14A_MAP_IDS = Object.values(C14A_MAP);
export const C14A_STORE_MAPS = [C14A_MAP.store1, C14A_MAP.store2, C14A_MAP.store3];
// 前の マップ
export const C14A_LAKE = 'c13d_lake'; // まんなかの 湖（第2章 第4幕）
export const C14A_PLACES = { water: 'c12d_lake', bread: 'c13a_town', lamp: 'c13b_town', wind: 'c13c_town' }; // おみやげの 国の 場所

// ───── 小さな しるし（線に 入れない。リーダーの フラグ）─────
// おみやげの お願いの とちゅう（その おみやげを もらうと ぜんぶ 消える … セーブを ふやさない）
//   0 … お願いを 聞いた / 1〜3 … 町を 回って 見つけた 物（得意な 人が いれば いらない）
export const C14A_ASK = Object.fromEntries(['water', 'bread', 'lamp', 'wind'].map((k) => [k, [0, 1, 2, 3].map((i) => `c14a_q_${k}${i}`)]));
// 大倉の 台（has … 物を 見つけた / on … 台に のせた ＝ とびらが 開く）
export const C14A_KEY = [
  { has: 'c14a_k1', on: 'c14a_p1', item: '木のお皿' }, // 1階
  { has: 'c14a_k2', on: 'c14a_p2', item: 'チーズのかけら' }, // 2階
  { has: 'c14a_k3', on: 'c14a_p3', item: 'ふた付きのおわん' }, // 3階
];
export const C14A_DOOR_FLAGS = C14A_KEY.map((k) => k.on);
export const C14A_MARK = { seen: 'c14a_seen', put: 'c14a_put' }; // だれも いない 村を はじめて 見た（場面 2 の つづき）・台に おみやげを のせて いる 間（場面 2 の 間だけ。すぐ 消える）

// ───── 名前（16。台本・ヒントは ここを 読む）─────
export const C14A_ROAD_NAME = '霧の谷の道';
export const C14A_TOWN_NAME = '谷の村ナカツ';
export const C14A_STORE_NAME = '空っぽの大倉';
export const C14A_CHILD = 'オワン';
export const C14A_RAT = 'ガブロク';
export const C14A_RAT_FULL = '大ネズミのガブロク';
export const C14A_PIPER = 'フエフキン';
export const C14A_PIPER_FULL = '笛吹きフエフキン';
export const C14A_GIFT_NAME = { water: 'みなもとの水', bread: '焼きたての大きなパン', lamp: '消えないランプ', wind: 'よく回る風車' };
export const C14A_GIFT_SHORT = { water: '水', bread: 'パン', lamp: 'ランプ', wind: '風車' };
export const C14A_PLATES = 412; // 食卓の お皿の 数（台本の 文と 合わせる）

// ───── 人・魔物の 絵（C班。ない 間は client/render/c14a-npc-art.js の かり）─────
export const C14A_ART = { child: 'c14a_owan', rat: 'mon:c14a_bigrat', piper: 'c14a_piper_npc' };
// 台本の showMon で 出す 魔物の id（B班・C班の 物が ある 時だけ 出す）
export const C14A_BOSS_MON = C14A_SHOWMON;

// ───── おみやげの お願いの 人・しらべる 所（だいほんは data/story-c14a-gifts.js）─────
export const C14A_SPRING_WOMAN = '水くみ番のイズミ';
export const C14A_BAKER = 'パン屋のおじさん'; // 今 いる 人（c13a_baker）
export const C14A_LAMPMAN = 'ランプ屋のおじいさん'; // 今 いる 人（c13b_lampman）
export const C14A_LAMPKID = 'ねむれない子のホタ';
export const C14A_MILLER = '風車番のおじさん'; // 今 いる 人（c13c_tfolk1）

// ───── 宝箱の id（中みは お金・素材・小さな メダル だけ。maps/c14a.js の C14A_CHESTS）─────
export const C14A_CHEST_IDS = [
  'c14a_r1', 'c14a_r2', 'c14a_r3', // 谷の 道
  'c14a_t1', // 村
  'c14a_s1', 'c14a_s2', 'c14a_s3', // 大倉 1階
  'c14a_s4', 'c14a_s5', // 2階
  'c14a_s6', 'c14a_s7', // 3階（メダルは 3階）
];
