// 第135回 F1係: 強さを はかる 時の「物さし」（装備と 突破）を 1か所に まとめた もの（docs/plan-r135-review.md）
//
//   店   （shop）… その Lv の ころに 本当に 店で 買える 品の いちばん よい 物・突破なし
//   ★   （star）… その Lv の ころまでに 物語で 手に 入る ★の 品（鍛えない）・突破なし
//   準備 （prep）… ★の 品＋5・突破3（職業Lv25）
//
// まちがいの もと（第135回で 見つけた）: ITEMS には 店の 品の「＋1〜＋8」も ある（むかしの セーブの ため）。
//   店の 品（★1）は もう 鍛えられない（data/forge.js の isShopForge）ので、ゲームでは 作れない。
//   ITEMS から 店の 品を えらぶ 時は かならず ここの shopUpToAct・shopGearAt を 使い、着せた あとは assertRealEquip で 見はる
//   （jobChar〈sim-jobs.mjs〉・酒場や 手配の 道具は どれも ここを 通る。test/gear-kits-r135.test.js）
//
// ★の えらび方（いちばん よい 品ばかりに ならない ように）:
//   ・物語の 宝箱と ボスの 品だけ（STAR_FROM の 所）。くじ・カジノ・すごろく・闘技場・ひみつのダンジョン・職業の★5・
//     生まれ変わる 武器・宝の地図の 深い 品 は 入れない（運や 長い やりこみが いる）
//   ・その Lv までに 手に 入る 品を 職業に 合う じゅんに ならべて、上から 3番め（STAR_PICK）。少ない 時は いちばん 下
//   ・それより 店の 品が よければ 店の 品
import { ITEMS } from '../public/js/shared/data/items.js';
import { JOBS } from '../public/js/shared/data/jobs.js';
import { isShopForge, maxPlus, rebirthOf } from '../public/js/shared/data/forge.js';
import { isShopGear } from '../public/js/shared/data/items-rare.js';
import { upgradeId } from '../public/js/shared/data/items-forge.js';
import { canEquip } from '../public/js/shared/stats.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';

export const GEAR_SLOTS = ['weapon', 'armor', 'shield', 'head', 'acc'];

// ───────────── 作れる 品か（見はり）─────────────
// なぜ だめか（だめで ない 時は ''）
export function unrealReason(id) {
  const it = ITEMS[id];
  if (!it) return `${id}: ない 品`;
  if (it.lb) return `${id}: 限界突破は もう できない`;
  if (!it.plus) return '';
  if (isShopForge(id)) return `${id}: 店の 品は 鍛えられない`;
  const base = it.base || id;
  if (it.plus > Math.max(maxPlus(base, {}), rebirthOf(base)?.at || 0)) return `${id}: そこまで 鍛えられない`;
  return '';
}
export const isRealGear = (id) => !unrealReason(id);
// 作れない 装備を 着せて いたら 止まる（道具が まちがった 強さを はからない ように）
export function assertRealEquip(c) {
  const bad = Object.values(c?.equip || {}).filter(Boolean).map(unrealReason).filter(Boolean);
  if (bad.length) throw new Error(`作れない 装備を 着せて いる（${c?.name || c?.job}）: ${bad.join('・')}`);
  return c;
}

// ───────────── 店 ─────────────
// 第3部からの 幕（店の 品の id … c9bs_・c10as_ など）と、その 店が 開く ころの Lv（その 幕の はじめの ボスの Lv より 少し 前）
export const SHOP_ACTS = ['9a', '9b', '9c', '9d', '10a', '10b', '10c', '10d', '11a', '11b', '11c', '11d', '12a', '12b', '12c', '12d', '13a', '13b', '13c', '13d', '14a', '14b', '15a', '15b', '15c', '15d', '16a', '16b', '16c', '16d', '17a', '17b', '17c', '17d', '18a', '18b', '18c', '18d', '19a', '19b']; // 閉じて いる 幕の 品は 一覧に 出ない ＝ 本当の 強さは 幕を 開けた 写しで はかる（第156回: 15c・15d が ぬけて いて、古い 店の 品で はかって いた。第3章の 点検: 16b〜17d も。第6部 第2章 第2幕: 18d・19a が ぬけて いて、息づまり・ねこそぎ・ながあめを 古い 店の 品で はかって いた）
const ACT_LV = { '9a': 96, '9b': 99, '9c': 101, '9d': 103, '10a': 106, '10b': 110, '10c': 114, '10d': 116, '11a': 119, '11b': 121, '11c': 123, '11d': 125, '12a': 128, '12b': 130, '12c': 132, '12d': 134, '13a': 138, '13b': 140, '13c': 142, '13d': 145, '14a': 147, '14b': 149, '15a': 155, '15b': 157, '15c': 159, '15d': 161, '16a': 163, '16b': 165, '16c': 165, '16d': 167, '17a': 171, '17b': 173, '17c': 176, '17d': 179, '18a': 180, '18b': 180, '18c': 180, '18d': 180, '19a': 180, '19b': 180 };
export const actAtLv = (lv) => SHOP_ACTS.filter((a) => ACT_LV[a] <= lv).pop() || null;
//   c11bf_ … 月の都の 裏の ほり出し物（第3章 第2幕。shopUpToAct には 前から 入れて いない）
const actOfId = (id) => { const m = /^c(\d+)([a-d])s_/.exec(id); return m ? `${m[1]}${m[2]}` : null; };
// 店の 品（★1・鍛えて いない）。ITEMS の「＋1〜」は 入れない
const SHOP_ALL = Object.keys(ITEMS).filter((id) => { const it = ITEMS[id]; return it && GEAR_SLOTS.includes(it.type) && !it.base && !it.star && !it.src && it.price > 0 && isShopGear(it); });
// その 幕 までに 開く 第3部からの 店の 品
export function shopUpToAct(act) {
  const i = SHOP_ACTS.indexOf(act);
  return i < 0 ? [] : SHOP_ALL.filter((id) => { const a = SHOP_ACTS.indexOf(actOfId(id)); return a >= 0 && a <= i; });
}
// 第6章〜第7章の 店が 開く ころの Lv（どれも 装備の ランクは 10）
//   雪の品（c7i_snow_…）は ★1 だけれど どの 店にも 出て いない（魔物が まれに 落とす だけ）ので 入れない
const SHOP10_LV = [[/^p6_/, 61], [/^c7_/, 70], [/^c7s_/, 78], [/^c7i_/, Infinity]];
// 装備の ランク 1〜9 の 店が 開く ころの Lv（tools/sim-tm.mjs の TIERS と 同じ ころ）
const RANK_LV = [0, 1, 4, 10, 14, 20, 33, 38, 45, 56];
function shopLv(id) {
  const a = /^c11bf_/.test(id) ? '11b' : actOfId(id);
  if (a) return ACT_LV[a];
  const r = ITEMS[id].rank || 1;
  if (r < 10) return RANK_LV[r];
  return SHOP10_LV.find(([re]) => re.test(id))?.[1] ?? 61;
}
export const shopIdsAt = (lv) => SHOP_ALL.filter((id) => shopLv(id) <= lv);

// ───────────── ★ ─────────────
// 物語で ★の 品が 手に 入る 所（ITEMS の src）と その ころの Lv
export const STAR_FROM = {
  region: 45, ruin: 50, memory: 50, boss: 50, castle: 57, earth: 57, final: 58, phantom: 58,
  past: 61, road: 63, tokei: 66, clear6: 70, c7: 72, c7s: 75, c7i: 79, letter7: 80,
  c8a: 83, c8b: 86, c8c: 88, c8r: 92, c9a: 97, c9b: 100, c9c: 102, c9d: 104,
  c10r: 107, c10g: 108, c10b: 112, c10f: 113, c10i: 114, c10w: 115, c10d: 117, c11a: 120, c11b: 122, c11c: 124, c11d: 126,
};
// ボスの 品（src pastboss）は id の はじめで 見る
const BOSS_FROM = [[/^p6_/, 62], [/^p6r_/, 65], [/^p6t_/, 67], [/^p6z_/, 70], [/^c7[gtrlwh]_/, 80], [/^c8[a-z]_/, 92], [/^c9b_/, 98], [/^c9bb_/, 101], [/^c9cb_/, 103], [/^c9db_/, 105], [/^c10[rg]b_/, 109], [/^c10bb_/, 114], [/^c10cb_/, 117], [/^c10db_/, 119], [/^c11ab_/, 121], [/^c11bb_/, 123], [/^c11cb_/, 125], [/^c11db_/, 127]];
export const STAR_PICK = 3;
function starLv(id) {
  const it = ITEMS[id];
  if (it.src === 'pastboss') return BOSS_FROM.find(([re]) => re.test(id))?.[1] ?? Infinity;
  return STAR_FROM[it.src] ?? Infinity;
}
const STAR_ALL = Object.keys(ITEMS).filter((id) => { const it = ITEMS[id]; return it && GEAR_SLOTS.includes(it.type) && !it.base && !isShopGear(it) && starLv(id) < Infinity; });
export const starIdsAt = (lv) => STAR_ALL.filter((id) => starLv(id) <= lv);

// ───────────── えらぶ ─────────────
// 職業に 合う 強さ（tools/sim-jobs.mjs の 店の 品えらびと 同じ 式）。魔法・回復の 職業の 武器は 魔力・回復魔力の のびる 物を 先に
export function gearScore(job, it) {
  const m = JOBS[job].mods;
  const b = (k) => it.bonus?.[k] || 0;
  const extra = b('mag') * m.mag + b('heal') * m.heal * 0.5 + b('agi') * 0.3 + b('str') * m.str + b('def') * 0.5 + b('hp') * 0.2;
  if (it.type !== 'weapon') return (it.def || 0) + extra;
  if (Math.max(m.mag, m.heal) > m.str) {
    const mh = b('mag') * m.mag + b('heal') * m.heal;
    return (mh > 0 ? 1e6 : 0) + mh * 10 + (it.atk || 0) * m.str * 0.1;
  }
  return (it.atk || 0) * m.str + extra;
}
const ranked = (job, ids, slot) => ids.filter((id) => ITEMS[id].type === slot && canEquip(job, id)).sort((x, y) => gearScore(job, ITEMS[y]) - gearScore(job, ITEMS[x]) || (x < y ? -1 : 1));
// 店の いちばん よい 品（ids … えらんで よい 品）
export const bestOf = (job, ids) => Object.fromEntries(GEAR_SLOTS.map((s) => [s, ranked(job, ids, s)[0] || null]));
export const shopGearAt = (job, lv) => bestOf(job, shopIdsAt(lv));
export function starGearAt(job, lv, plus = 0) {
  const shop = shopGearAt(job, lv), ids = starIdsAt(lv);
  const eq = {};
  for (const s of GEAR_SLOTS) {
    const l = ranked(job, ids, s);
    let id = l[Math.min(STAR_PICK, l.length) - 1] || null;
    if (!id || (shop[s] && gearScore(job, ITEMS[shop[s]]) > gearScore(job, ITEMS[id]))) id = shop[s];
    // ＋plus（鍛えられる 回数まで。アクセサリーと 店の 品は 鍛えられない）
    if (id && plus && !isShopForge(id) && ITEMS[upgradeId(id, Math.min(plus, maxPlus(id, {})))]) id = upgradeId(id, Math.min(plus, maxPlus(id, {})));
    eq[s] = id;
  }
  return eq;
}
// 物さし: 装備と 突破の 数
export const GEAR_KITS = { shop: { label: '店', tr: 0 }, star: { label: '★', tr: 0 }, prep: { label: '準備', tr: 3 } };
export const kitGear = (kit, job, lv) => (kit === 'shop' ? shopGearAt(job, lv) : starGearAt(job, lv, kit === 'prep' ? 5 : 0));
// Lv lv の 人（職業Lv10・系統マスター。make … tools/sim-jobs.mjs の jobChar）を 物さしの 装備で 作る。何回も 作るので 覚えて おく
const CHARS = new Map();
export function kitChar(make, job, lv, kit = 'shop', name = job) {
  const k = `${job}|${lv}|${kit}|${name}`;
  if (!CHARS.has(k)) CHARS.set(k, JSON.stringify(wearKit(make(job, lv, 10, name), kit)));
  return JSON.parse(CHARS.get(k));
}
// 人 c（職業 c.job・Lv c.level）に 物さしの 装備を 着せる（突破3 … 職業Lv25）。HP は 着せた あとに fullHeal する
export function wearKit(c, kit, lv = c.level) {
  const K = GEAR_KITS[kit];
  if (!K) throw new Error(`物さし: ${kit}`);
  c.equip = kitGear(kit, c.job, lv);
  if (K.tr) c.jobs[c.job] = { ...c.jobs[c.job], lv: 10 + 5 * K.tr, b: 9999, tr: K.tr };
  return assertRealEquip(c);
}

// ───────────── 物語の 仲間の 応援（スピカ）─────────────
// 第3部の 星の子（しるし c9_child）と 会った あとは、どの 戦いにも スピカの 応援が つく（shared/battle-c9a.js の setupC9a。
//   ほのかな光の 回復 ＋ 物語の ごほうび … ながれ星〈c11_act1。敵の 最大HPの 2.5%〉・名前をよぶ声・ふたりの光・八つの音のうた など）。
//   手配・職業クエストの 道具も、その Lv の ころまでに 立つ 物語の しるしを リーダーが 持つ ことに して はかる（前は 応援が なかった）
const STEP_LV = [['c9_child', 96], ['c9_act1', 98], ['c9_act2', 101], ['c9_act3', 103], ['c9_act4', 105], ['c10_act1', 109], ['c10_act2', 114], ['c10_act3', 117], ['c10_act4', 119], ['c11_act1', 121], ['c11_act2', 123], ['c11_act3', 125], ['c11_act4', 127], ['c12_act4', 136]];
// 第3部 第2章の 音の ごほうび（STORY_STEPS に ない しるし）
const NOTE_LV = [['c10_note_re', 109], ['c10_note_fa', 109], ['c10_note_so', 114], ['c10_note_la', 114], ['c10_note_si', 117], ['c10_note_do', 119]];
const HELP = new Map();
export function storyFlagsAt(lv) {
  const last = STEP_LV.filter(([, l]) => l <= lv).pop()?.[0];
  if (!last) return new Set();
  const key = `${last}|${NOTE_LV.filter(([, l]) => l <= lv).length}`;
  if (!HELP.has(key)) {
    const i = STORY_STEPS.indexOf(last);
    if (i < 0) throw new Error(`物語の しるし: ${last}`);
    HELP.set(key, new Set([...STORY_STEPS.slice(0, i + 1), ...NOTE_LV.filter(([, l]) => l <= lv).map(([f]) => f)]));
  }
  return HELP.get(key);
}
// Battle に わたす hooks（HELP=0 … 応援 なしで くらべる）
export const storyHooks = (lv) => { const f = process.env.HELP === '0' ? new Set() : storyFlagsAt(lv); return { leaderFlag: (id) => f.has(id) }; };
