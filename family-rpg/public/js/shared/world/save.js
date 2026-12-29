// セーブデータの バージョンと ひきつぎ
//
// やくそく（これからも ずっと まもる こと）
// ・あたらしい ゲームは、むかしの セーブを かならず 読める。形を かえた ときは UPGRADES に 手順を たす
// ・知らない 項目や 知らない 品物・職業・モンスターは けさずに とっておく（stash）。
//   あとで その ゲームが 知っている ものに なったら もとに もどす
// ・品物・職業・モンスター・マップの ID は けさない・なまえを かえない
import { repairDish } from './dish.js';
import { repairTe19 } from './hand19.js';
import { repairGearFx } from '../data/gear-fx.js';
import { ITEMS, SLOTS } from '../data/items.js';
import { JOBS } from '../data/jobs.js';
import { MONSTERS } from '../data/monsters.js';
import { migrateJobs, oldComboUnlocks, addItem, fixBodyJob } from '../stats.js';
import { repairTreasureMaps, SPOT_MAPS, TM_THEMES } from '../data/treasure.js';
// 第117回 T班: 魔物の 卵（data/eggs.js）
import { repairEggs, EGG_RARITIES } from '../data/eggs.js';
import { RECIPE_BY_ID } from '../data/alchemy.js';
import { ensureTmClears } from '../data/casino-tier.js';
import { repairSecret } from '../data/secret.js';
import { repairAlchemy } from './alchemy.js';
import { normBank } from './bank.js';
import { cleanWagon } from '../data/wagon.js';
import { cleanHold } from '../data/holds.js';
import { cleanLookEquip } from '../look-equip.js';
import { cleanVehicles } from '../data/vehicles.js';
import { repairTrialInfo } from '../data/job-trials.js';
import { cleanQuick } from '../data/quick-item.js';
import { repairSubAsk } from '../data/subquest-hints.js';
import { cleanStamps } from '../data/stamps.js';
import { cleanFamilyBoard, cleanBoardSeen } from './family-board.js';
import { repairFeats } from './phantom.js';
// 第114回 A2班: 弱点の しるしの きろく
import { wkSet, wkJoin } from '../skill-identity.js';
// 第67回 B: モンスター闘技場の 記録
import { repairGot } from '../got-order.js';
import { repairMonArena } from '../data/monarena.js';
// 第88回 G3班: まぼろしの回廊の 勝った 記録（data/rivals-r88.js）
import { repairRivals } from '../data/rivals-r88.js';
// 第114回 A1班: お気に入りの 職業ごとの セット
import { favRepair } from '../favorites.js';

export const SAVE_VERSION = 4;

const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const num = (v, d = 0) => (Number.isFinite(v) ? v : d);
// 'constructor' などを 品物や 職業と まちがえない
const known = (table, id) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(table, id);

// バージョンごとの 手順（from の バージョンから 1つ 上げる）
const UPGRADES = {
  // 1 → 2: 職業レベル（勝った 数）・仲間・ゲスト・第2章。1人ずつの 手直しは repairChar が する
  1: (d) => {
    for (const c of Object.values(d.characters)) migrateJobs(c);
  },
  // 2 → 3: 掛け合わせ技は「ひらめき」で 覚える きまりに なった。
  //        今まで 覚えていた 掛け合わせ技は、ひらめいた 技として のこす（仲間・ゲストも）
  2: (d) => {
    const keep = (c) => {
      if (!c || typeof c !== 'object' || c.species) return;
      const had = oldComboUnlocks(c);
      const list = Array.isArray(c.hirameki) ? c.hirameki : [];
      c.hirameki = [...new Set([...list, ...had])];
    };
    for (const c of Object.values(d.characters)) {
      keep(c);
      for (const e of Array.isArray(c?.companions) ? c.companions : []) keep(e?.char);
      for (const g of Array.isArray(c?.guests) ? c.guests : []) keep(g?.char);
    }
  },
  // 3 → 4: ボスが かならず 物を 落とす ように なった。もう たおした ボスの ぶんを わたす
  //        （ふくろ・装備・仲間の 装備に もう あれば わたさない）
  3: (d) => {
    const BOSS = [['c1_treant', 'dark_treant', 'forest_necklace'], ['c1_boss', 'goldoon', 'rock_bangle'],
      ['c2_kraken', 'giant_squid', 'deep_ring'], ['c2_boss', 'storm_general', 'storm_bangle']];
    for (const c of Object.values(d.characters)) {
      if (!c || typeof c !== 'object' || !c.flags || typeof c.flags !== 'object') continue;
      const have = (id) => (Array.isArray(c.items) && c.items.some((e) => e?.id === id))
        || Object.values(obj(c.equip)).includes(id)
        || (Array.isArray(c.companions) && c.companions.some((e) => Object.values(obj(e?.char?.equip)).includes(id)));
      for (const [flag, boss, id] of BOSS) {
        if (!c.flags[flag] || have(id)) continue;
        if (!Array.isArray(c.items)) c.items = [];
        addItem(c, id, 1);
        c.bestiary = obj(c.bestiary);
        c.bestiary[boss] = { ...obj(c.bestiary[boss]), [`drop_${id}`]: 1 };
      }
    }
  },
};

// 知らない ものを しまう・知っている ものに なったら もどす
function stashOf(c) {
  c.stash = obj(c.stash);
  c.stash.items = Array.isArray(c.stash.items) ? c.stash.items : [];
  c.stash.keyItems = Array.isArray(c.stash.keyItems) ? c.stash.keyItems : [];
  c.stash.companions = Array.isArray(c.stash.companions) ? c.stash.companions : [];
  return c.stash;
}

function cleanStash(c) {
  const st = c.stash;
  if (st) for (const k of STASH_MORE) if (st[k] && !(Array.isArray(st[k]) ? st[k].length : Object.keys(st[k]).length)) delete st[k];
  if (st && !STASH_MORE.some((k) => st[k]) && !st.items.length && !st.keyItems.length && !st.companions.length && !st.job && !st.storage?.length) delete c.stash;
}

// 装備に つけた 効果・れん金の レシピと 上限・宝の地図・卵 も、知らない 物は しまう・知っている 物に なったら もどす
// （新しい 版で 遊んだ あと 前の 版に もどった 時に、前の 版が けさない ように）
const STASH_MORE = ['gearFx', 'recipes', 'cap', 'maps', 'eggs'];
function stashMore(c, st) {
  // 表（id → 中み）。今の 物が 先
  const table = (cur, key, ok) => {
    const all = { ...obj(st[key]), ...obj(cur) };
    st[key] = Object.fromEntries(Object.entries(all).filter(([k]) => !ok(k)));
    return Object.fromEntries(Object.entries(all).filter(([k]) => ok(k)));
  };
  // ならび
  const list = (cur, key, ok) => {
    const all = [...(Array.isArray(cur) ? cur : []), ...(Array.isArray(st[key]) ? st[key] : [])];
    st[key] = all.filter((e) => !ok(e));
    return all.filter(ok);
  };
  const item = (id) => known(ITEMS, id);
  if (Object.keys(obj(c.gearFx)).length || st.gearFx) c.gearFx = table(c.gearFx, 'gearFx', item);
  const a = obj(c.alchemy);
  if (Array.isArray(a.known) || st.recipes) {
    const l = list(a.known, 'recipes', (id) => typeof id !== 'string' || known(RECIPE_BY_ID, id));
    st.recipes = [...new Set(st.recipes)];
    if (l.length || a.known) c.alchemy = Object.assign(a, { known: l });
  }
  if (Object.keys(obj(a.cap)).length || st.cap) {
    const t = table(a.cap, 'cap', item);
    if (Object.keys(t).length || a.cap) c.alchemy = Object.assign(a, { cap: t });
  }
  // 地図: 形は 正しいのに、知らない 地方の 物だけ しまう（こわれた 物は repairTreasureMaps が すてる）
  if (Array.isArray(c.treasureMaps) || st.maps) {
    const l = list(c.treasureMaps, 'maps', (m) => !(m && typeof m === 'object' && typeof m.map === 'string' && Number.isInteger(m.seed)) || TM_MAPS.has(m.map));
    if (l.length || c.treasureMaps) c.treasureMaps = l;
  }
  const egg = (e) => !(e && typeof e === 'object' && typeof e.id === 'string' && typeof e.theme === 'string' && typeof e.rar === 'string') || (known(TM_THEMES, e.theme) && known(EGG_RARITIES, e.rar));
  if (Array.isArray(c.eggs) || Array.isArray(c.eggBox) || st.eggs) {
    const warm = Array.isArray(c.eggs) ? c.eggs : [];
    const back = list([...(Array.isArray(c.eggBox) ? c.eggBox : []), ...warm.filter((e) => !egg(e))], 'eggs', egg);
    if (c.eggs) c.eggs = warm.filter(egg);
    if (back.length || c.eggBox) c.eggBox = back;
  }
}
const TM_MAPS = new Set(Object.values(SPOT_MAPS));

// 1人ぶんを 読める 形に ととのえる（何回 よんでも おなじ けっか）
export function repairChar(c, id) {
  if (!c || typeof c !== 'object') return null;
  if (!c.id && id) c.id = id;
  c.name = typeof c.name === 'string' && c.name ? c.name : '勇者';
  c.level = Math.max(1, Math.floor(num(c.level, 1)));
  c.exp = Math.max(0, num(c.exp, 0));
  c.gold = Math.max(0, Math.floor(num(c.gold, 0)));
  c.hp = num(c.hp, 1);
  c.mp = num(c.mp, 0);
  for (const k of ['flags', 'chests', 'kills', 'quests', 'seeds', 'status', 'visited']) c[k] = obj(c[k]);
  // 技を 使った 回数・ひらめいた 技（知らない 技も けさずに のこす）
  c.skillUse = Object.fromEntries(Object.entries(obj(c.skillUse)).filter(([, v]) => Number.isFinite(v) && v > 0));
  c.hirameki = Array.isArray(c.hirameki) ? [...new Set(c.hirameki.filter((x) => typeof x === 'string'))] : [];
  // 第114回 A2班: 弱点の しるしの きろく（5文字ずつの 文字列。前の セーブは 空から。こわれた 所は すてる。shared/skill-identity.js）
  if (c.wkHit !== undefined) {
    const wk = wkJoin(wkSet(typeof c.wkHit === 'string' ? c.wkHit : ''));
    if (wk) c.wkHit = wk;
    else delete c.wkHit;
  }
  // 第51回 F: 幻の職業の 記録（ある 人だけ。引っこしの みじかい 形も もどす。world/phantom.js）
  repairFeats(c);
  if (!c.species && !Object.keys(c.visited).length) c.visited.village = true;
  // 第135回 F4班: 全滅で 目を 覚ます 町（ない ことも ある。新しい 項目なので 版は 上げない。world/wake.js）
  if (c.wake !== undefined && (typeof c.wake !== 'string' || c.wake.length > 24)) delete c.wake;
  const st = stashOf(c);
  stashMore(c, st);
  repairGearFx(c); // 第64回 ⑥c: れん金で つけた 装備の 効果
  // 仲間の ならびが 読めない 形（配列で ない）だと、家族 みんなの セーブが 読めなく なるので 空から
  if (c.companions !== undefined && !Array.isArray(c.companions)) delete c.companions;

  // ふくろ（おなじ 品物は まとめる。知らない 品物は しまう）
  const bag = new Map();
  const put = (e) => {
    if (!e || typeof e.id !== 'string') return;
    const n = Math.max(0, Math.floor(num(e.n, 1)));
    if (!n) return;
    if (known(ITEMS, e.id)) bag.set(e.id, (bag.get(e.id) || 0) + n);
    else st.items.push({ id: e.id, n });
  };
  for (const e of Array.isArray(c.items) ? c.items : []) put(e);
  const unknown = st.items.splice(0);
  for (const e of unknown) put(e);
  c.items = [...bag].map(([iid, n]) => ({ id: iid, n }));

  // だいじな もの
  const keys = [...(Array.isArray(c.keyItems) ? c.keyItems : []), ...st.keyItems.splice(0)];
  c.keyItems = [];
  for (const k of keys) {
    if (typeof k !== 'string' || c.keyItems.includes(k) || st.keyItems.includes(k)) continue;
    (known(ITEMS, k) ? c.keyItems : st.keyItems).push(k);
  }

  // 預かり所（ある ときだけ。知らない 品物も 預けた まま のこす）
  if (c.bank !== undefined) c.bank = normBank(c.bank);

  // そうび（知らない そうびは ふくろの かわりに しまう）
  c.equip = obj(c.equip);
  for (const slot of SLOTS) {
    const eid = c.equip[slot];
    if (eid && !known(ITEMS, eid)) {
      st.items.push({ id: eid, n: 1 });
      c.equip[slot] = null;
    } else if (!eid) c.equip[slot] = null;
  }
  // 見た目装備（ない ことも ある。新しい 項目なので 版は 上げない。shared/look-equip.js）
  cleanLookEquip(c);
  // 石の 上で 待って いる 仲間の しるし（ない ことも ある。新しい 項目なので 版は 上げない。data/holds.js）
  cleanHold(c);
  // 乗り物（第37回。ない ことも ある。新しい 項目なので 版は 上げない。data/vehicles.js）
  if (!c.species) cleanVehicles(c);
  // 第50回 N3: 大事な物の すぐ使う ボタン（ない ことも ある。新しい 項目なので 版は 上げない。data/quick-item.js）
  cleanQuick(c);
  // 第50回 N7: チャットの スタンプ（ない ことも ある。新しい 項目なので 版は 上げない。data/stamps.js）
  cleanStamps(c);
  // 第147回: わが家の一品（決めた 人だけ。新しい 項目なので 版は 上げない。world/dish.js）
  repairDish(c); repairTe19(c); // 手の 覚え書き（ある 人だけ）
  // 第51回 B: 家族のけいじ板を さいごに 見た 時こく（ない ことも ある。新しい 項目なので 版は 上げない。world/family-board.js）
  cleanBoardSeen(c);

  // 職業（知らない 職業なら 戦士に して、もとの 職業を おぼえておく）
  if (!c.species) {
    if (!known(JOBS, c.job)) {
      if (c.job && !st.job) st.job = c.job;
      c.job = 'warrior';
    } else if (st.job && known(JOBS, st.job)) {
      c.job = st.job;
      delete st.job;
    }
    c.jobs = obj(c.jobs);
    if (!c.jobs[c.job]) c.jobs[c.job] = { lv: 1, b: 0 };
    // 第38回 B: 職業レベルの 上限と 職業の試練の 項目（tr・tq・tn。古い セーブには ない。版は 上げない。data/job-trials.js）
    // （職業レベルが 1〜20 だった とても 古い しくみ〈jobSys が 2 で ない〉は、あとの migrateJobs が 1〜10 に なおす ので さわらない）
    if (c.jobSys === 2) for (const [jid, info] of Object.entries(c.jobs)) if (known(JOBS, jid) && info && typeof info === 'object') repairTrialInfo(jid, info);
    // 第114回 A1班: お気に入りは 職業ごとの セット（16こ まで）。前の セーブの お気に入りは 今の 職業の セット
    //   （16こを こえて いたら 前から 16こ。新しい 項目〈favSets〉は 転職した 時に できる ので 版は 上げない。shared/favorites.js）
    favRepair(c);
  }

  // 仲間が 着ていた 新しい 品: 前の 版に もどった 時に 仲間の 中へ しまわれた 物は、また 知っている 物に なったら 持ち主の ふくろへ
  //   （仲間には ふくろの 画面が ないので、仲間の items に もどすと、家族から 見えなく なる）
  const mateGear = (e) => {
    const m = e.char, got = [], cut = (l) => (Array.isArray(l) ? l.filter((x) => !(x && known(ITEMS, x.id) && got.push(x))) : l);
    if (m.stash && typeof m.stash === 'object') m.stash.items = cut(m.stash.items);
    if (e.kind === 'monster') m.items = cut(m.items); // もう 入って しまった 分（魔物は はじめから 何も 持って いない）
    for (const x of got) {
      const n = Math.max(0, Math.floor(num(x.n, 1))), h = c.items.find((y) => y.id === x.id);
      if (h) h.n += n; else if (n) c.items.push({ id: x.id, n });
    }
    repairChar(m);
  };
  // 仲間（知らない モンスターは しまう）
  if (Array.isArray(c.companions) || st.companions.length) {
    const all = [...(Array.isArray(c.companions) ? c.companions : []), ...st.companions.splice(0)];
    c.companions = [];
    for (const e of all) {
      if (!e || !e.key || !e.char) continue;
      if (e.kind === 'monster' && !known(MONSTERS, e.species || e.char.species)) st.companions.push(e);
      else {
        mateGear(e);
        c.companions.push(e);
      }
    }
  }
  // 魔物あずかり所（第43回 C。ない ときは そのまま〈空と 同じ〉。知らない モンスターは しまう。新しい 項目なので 版は 上げない）
  if (Array.isArray(c.storage) || st.storage?.length) {
    const all = [...(Array.isArray(c.storage) ? c.storage : []), ...(Array.isArray(st.storage) ? st.storage.splice(0) : [])];
    c.storage = [];
    for (const e of all) {
      if (!e || !e.key || !e.char) continue;
      if (!known(MONSTERS, e.species || e.char.species)) (st.storage = Array.isArray(st.storage) ? st.storage : []).push(e);
      else {
        mateGear(e);
        c.storage.push(e);
      }
    }
    if (Array.isArray(st.storage) && !st.storage.length) delete st.storage;
  }
  repairTreasureMaps(c); // 宝の地図（なくても よい）
  repairEggs(c); // 第117回: 魔物の 卵（なくても よい）
  // 第37回 B: 宝の地図の クリア数（カジノの 段）。むかしの セーブは 1回だけ のこっている きろくから 数える（版は 上げない）
  if (id && !c.species) ensureTmClears(c);
  repairSecret(c); // ひみつのダンジョンの 記録（なくても よい。新しい 項目なので 版は 上げない）
  // 第144回: 入手順（自分の キャラだけ。ない ときは 今の ならびから。新しい 項目なので 版は 上げない。shared/got-order.js）
  if (!c.species && (c.got !== undefined || (c.id && !String(c.id).includes(':')))) repairGot(c);
  repairAlchemy(c); // れん金がま（第32回。なくても よい）・もう たおした ボスの 品
  repairMonArena(c); // 第67回 B: モンスター闘技場の 記録（なくても よい。data/monarena.js）
  repairRivals(c); // 第88回 G3班: まぼろしの回廊の 勝った 記録（なくても よい。data/rivals-r88.js）
  repairSubAsk(c); // 第50回 N4: 困っている人を 知らせた・見た 印（なくても よい。新しい 項目なので 版は 上げない）
  // 馬車の 仲間（いなくなった 仲間の key は はずす）
  cleanWagon(c);
  cleanStash(c);
  return c;
}

// セーブ ぜんたいを 読める 形に（知らない 項目は そのまま のこす）
export function upgradeSave(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const hasChars = src.characters && typeof src.characters === 'object';
  const from = Number.isFinite(src.version) ? src.version : hasChars ? 1 : SAVE_VERSION;
  const d = { ...src };
  d.characters = hasChars ? { ...src.characters } : {};
  d.board = Array.isArray(src.board) ? src.board : [];
  // 第51回 B: 家族のけいじ板（自動の 知らせ。world/family-board.js）
  d.familyBoard = cleanFamilyBoard(src.familyBoard);
  d.createdAt = src.createdAt || Date.now();
  for (let v = from; v < SAVE_VERSION; v++) UPGRADES[v]?.(d);
  for (const [id, c] of Object.entries(d.characters)) {
    if (!repairChar(c, id)) delete d.characters[id];
    else {
      migrateJobs(c);
      // 体で なれない 職業（フルーツジッパー・アラシ）に なっていたら もとに もどす
      fixBodyJob(c);
      for (const e of Array.isArray(c.companions) ? c.companions : []) fixBodyJob(e?.char);
    }
  }
  // あたらしい ゲームで 作った セーブを 読んだ ときは、バージョンを 下げない
  d.version = Math.max(from, SAVE_VERSION);
  return { data: d, from };
}
