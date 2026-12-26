// 家族ダンジョン（家族 2〜5人で 遊ぶ、5〜10分の 小さな ダンジョン）の データ。ほかの ファイルは 読まない
//   入口（ルミナの町の 南門の 外の「わいわいの門」→ 広間の 扉）→ 部屋 2つ（毎回 ちがう）→ 主「チョロマル」（追いかけて 囲む → 戦う → にげる → もう一度）→ 宝箱
//   遊びの 中みは world/qv-scenes-fd.js・にげる 動きは fd-chase.js・戦いの しかけは battle-fd.js・地図は maps/family-dungeon.js
export const FAMILY_DUNGEON_OPEN = true; // 開けると、町に 入口と 案内人が 出る

// 地図の id は ぜんぶ famdun で 始める（古い 画面を 入れない 守り〈screen-maps.js〉・町へ もどす 守りが きく）
export const isFdMap = (id) => String(id || '').startsWith('famdun');
export const FD_MAPS = ['famdun', 'famdun2']; // おいかけっこの森（同じ 地図 2つ。2組が 同時に 遊べる … run.slot）
export const FD_HALLS = ['famdun_hall', 'famdun_hall2']; // 終わりの 部屋（どの ダンジョンでも 同じ 物）
export const FD_LOBBY = 'famdun_gate'; // わいわいの門の 広間（ダンジョンごとの 扉。1人でも 入れる）
export const isFdRunMap = (id) => isFdMap(id) && id !== FD_LOBBY; // 冒険の 中（広間は ちがう）
export const FD_NAME = '家族ダンジョン', FD_GATE_NAME = 'わいわいの門';
export const FD_DOORS = 3; // 広間の 扉の 数（FD_LIST の 上から。まだ ない 分は「？」）
export const FD_BOSS = 'fd_nushi', FD_BOSS_NAME = 'チョロマル', FD_MAME = 'fd_mame', FD_MAME2 = 'fd_mame2';
export const FD_MAX = 5;


// ダンジョンの 一覧（入口で 選ぶ）。1つ 足す 時は ここに 1行 ＋ world/family-dungeon.js の FD_GAMES に「始める」関数
//   no … 記録（c.quests.fdClr）の 場所。あとから 変えない ／ art … 一覧の 絵（魔物の 種）／ lv … ★1〜★3の めやす
//   need … ★1が ひらく 条件 [ダンジョン, ★]（なし … はじめから）。★2・★3は 同じ ダンジョンの 1つ 下の ★で ひらく
//   ready … false の 間は、扉は「？？？」の まま（お知らせも 出ない）。届ける 時は その 行の ready を true に する だけ
//   map … はじめの 地図（それを 知らない 古い 画面の 人は 入れない）／ lines … ★ごとの 1行（なし … めやすの レベル）
export const FD_LIST = [
  { no: 0, id: 'chase', name: 'おいかけっこの森', line: 'すばやい主を、つかまえよう！', art: 'fd_nushi', lv: [30, 90, 150], need: null, map: 'famdun', ready: true },
  { no: 1, id: 'side', name: 'かけぬけろ！竜のとりで', line: '走って、とんで、技を決めろ！とりでの主にいどむ冒険', art: 'great_dragon', lv: [1, 1, 1], need: ['chase', 1], map: 'famdun_side', lines: ['全員が倒れたら終わり。まずは腕だめし！', '敵が速く、数も多い。防御と技を使いこなせ！', '強敵が次々におそう。はじき返して、すきを作れ！'], ready: true },
];
export const FD_STARS = 3;
export const fdOf = (id) => FD_LIST.find((d) => d.id === id) || null;
export const starMark = (n) => '★'.repeat(n);
// 記録: c.quests.fdClr … 1つの 数。ダンジョンごとに クリアした いちばん 上の ★（0〜3）を 2ビットずつ。ない 人は 0（★1だけ ひらいて いる）
const place = (no) => 4 ** no;
export const clearedOf = (c, d) => Math.floor((Number(c?.quests?.fdClr) || 0) / place(d.no)) % 4;
export function markClear(c, d, star) {
  const old = clearedOf(c, d);
  if (star <= old) return false;
  c.quests = { ...(c.quests || {}), fdClr: (Number(c.quests?.fdClr) || 0) + (Math.min(FD_STARS, star) - old) * place(d.no) };
  return true;
}
// いちばん 速い タイム（秒）: c.quests.fdBest … { side1: 63, … }（ダンジョンの id＋★）。ない・おかしな 値は 0（何も 出さない）
const DAY = 86400;
export const bestOf = (c, d, star) => { const b = c?.quests?.fdBest, v = b && typeof b === 'object' && Object.hasOwn(b, d.id + star) ? b[d.id + star] : 0; return typeof v === 'number' && v > 0 && v < DAY ? Math.round(v) : 0; };
export const timeText = (sec) => `${Math.floor(sec / 60)}分${String(sec % 60).padStart(2, '0')}秒`;
// クリアした 時: 前より 速ければ 書いて true（はじめての 時も）
export function markBest(c, d, star, ms) {
  const v = Math.max(1, Math.round(ms / 1000)), old = bestOf(c, d, star), b = c.quests?.fdBest;
  if (!(v < DAY) || (old && v >= old)) return false;
  c.quests = { ...(c.quests || {}), fdBest: { ...(b && typeof b === 'object' && !Array.isArray(b) ? b : {}), [d.id + star]: v } };
  return true;
}
// いま 入れる いちばん 上の ★（0 … まだ 1つも）。だれか 1人が ひらいて いれば、みんなで 入れる
export function openStar(chars, d) {
  const top = Math.max(0, ...chars.map((c) => clearedOf(c, d)));
  if (top) return Math.min(FD_STARS, top + 1);
  const n = d.need && fdOf(d.need[0]);
  return !d.need || (n && chars.some((c) => clearedOf(c, n) >= d.need[1])) ? 1 : 0;
}
export const fdStars = (c) => FD_LIST.reduce((n, d) => n + clearedOf(c, d), 0); // ぜんぶの ★の 数（広間の 豆が ふえる）
export const needText = (d, star) => (star > 1 ? `${starMark(star - 1)}をクリアすると開く` : `「${fdOf(d.need?.[0])?.name}」の${starMark(d.need?.[1] || 1)}をクリアすると開く`);

// ごほうび（★ごと。どの ダンジョンも 同じ）。big … 1日 1回の 大きい ごほうび
export const FD_PRIZES = [
  { gold: 1500, mats: [['jou_herb', 2]], big: { gold: 6000, item: ['seed_hp', 1] } },
  { gold: 4000, mats: [['jou_herb', 3]], big: { gold: 15000, item: ['seed_hp', 2] } },
  { gold: 8000, mats: [['jou_herb', 4]], big: { gold: 30000, item: ['seed_hp', 3] } },
];
export const prizeOf = (star) => FD_PRIZES[Math.max(0, Math.min(FD_STARS, Number(star) || 1) - 1)];
// ───── おいかけっこの森 ─────
export const fdEnc = (star, last) => `fd_${star}${last ? 'b' : 'a'}`;

// 部屋の 遊び（説明は 1行だけ）
export const FD_ROOMS = {
  catch: { t: 'つかまえろ！', s: '2人ではさんで、さわろう！' },
  sync: { t: 'せーの！', s: '1人1つ、光る印に乗ろう！' },
  quiz: { t: 'みんなで答えよう', s: 'みんなで、同じ絵に乗ろう！' },
  oni: { t: 'おにごっこ', s: '鬼から逃げて、鍵を拾おう！' },
};
export const FD_ROOM_N = [0, 2, 2, 3]; // ★ごとの 部屋の 数
// 毎回 ちがう 組（前と 同じ 組は つづかない）。past … いっしょに いる 人の 前の 組（'catch,oni' の 形）
export const roomKey = (l) => [...l].sort().join();
export function pickRooms(star, past, rng) {
  const all = Object.keys(FD_ROOMS), n = FD_ROOM_N[star] || 2;
  let l = [];
  for (let i = 0; i < 30; i++) {
    const p = all.slice();
    l = Array.from({ length: n }, () => p.splice(Math.floor(rng() * p.length), 1)[0]);
    if (!past.has(roomKey(l))) return l;
  }
  return l;
}
// 主が 弱点を 見せる 時間（ミリ秒）: もと ＋ 部屋の できばえ（0〜1）ごと
export const FD_WEAK = { base: 5000, room: 3500 };

export const MONSTERS_FD = {
  [FD_BOSS]: {
    name: FD_BOSS_NAME, lv: 40, hp: 5200, mp: 999, str: 150, def: 80, agi: 70, mag: 100, exp: 0, gold: 0,
    race: 'beast', size: 'l', hit: 'claw', region: 1, boss: true, turns: 1,
    dexExtra: true, // 図鑑の 全部の 数に 入れない（家族が 2人 いないと 会えない。会った 人の 図鑑の さいごに のる だけ。companions.js の bestiaryCounted）
    resist: { fire: 1, ice: 1, wind: 1, blast: 1, bolt: 1, light: 1, dark: 1, poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 }, drops: {},
    actions: [{ w: 3, id: 'fd_dash' }, { w: 2, id: 'fd_tail', cond: 'notRecent:fd_tail' }, { w: 1, id: 'fd_scarf', cond: 'notRecent:fd_scarf' }, { w: 1, id: 'attack' }],
    desc: '家族ダンジョンの主。すばしっこくて、いたずらが大好き。つかまるのは悔しいけれど、追いかけっこは、もっと好き。',
  },
};
// ★3の 2体目（主の 弟分）。強さは 同じ
export const FD_BOSS2 = 'fd_nushi2';
MONSTERS_FD[FD_BOSS2] = { ...MONSTERS_FD[FD_BOSS], name: 'チョロスケ', desc: 'チョロマルの弟分。いつもチョロマルのまねをして、いっしょに走り回る。まちがえて、ぶつかる事も多い。' };
export const ABILITIES_FD = {
  fd_dash: { name: 'びゅんびゅん体当たり', kind: 'monster', mp: 0, target: 'enemy', effect: { type: 'phys', mult: 1.5 }, cast: '{a}は、びゅんびゅん走って、{t}にぶつかった！', anim: 'tackle', desc: '走り回って、1人に大きなダメージ。' },
  fd_tail: { name: '星のしっぽ', kind: 'monster', mp: 0, target: 'enemies', effect: { type: 'phys', mult: 0.75 }, cast: '{a}は、星のしっぽをぐるんと回した！', anim: 'hit_all', desc: 'しっぽを回して、みんなにダメージ。' },
  fd_scarf: { name: 'マフラーばたばた', kind: 'monster', mp: 0, target: 'enemies', effect: { type: 'status', status: 'blind', chance: 0.25, turns: [2, 2] }, cast: '{a}は、マフラーをばたばたさせて、砂ぼこりを上げた！', anim: 'breath', desc: '砂ぼこりで、みんなの目をくらませることがある。' },
};
// 人数ごとの 倍（1〜5人）×段の ちょうせい（1回の 戦いが 1〜2分。tools/sim-famdun.mjs）。人数と ★ だけで きまる
const PEOPLE = { hp: [0.42, 1, 1.7, 2.1, 2.4], atk: [0.75, 1, 1.05, 1.1, 1.15] }, FIT = { 1: [1.7, 1.05], 2: [1, 1.15], 3: [0.5, 0.95] };
const peopleOf = (id) => ({ hp: PEOPLE.hp.map((v) => v * FIT[id][0]), atk: PEOPLE.atk.map((v) => v * FIT[id][1]) });
export const FIXED_FD = Object.fromEntries(FD_LIST[0].lv.flatMap((lv, i) => [0, 1].map((last) => [fdEnc(i + 1, last), {
  group: i === 2 ? [[FD_BOSS, 1, 1], [FD_BOSS2, 1, 1]] : [[FD_BOSS, 1, 1]], bg: 'forest', bgm: last ? 'boss' : 'battle_strong', canFlee: true, sureFlee: true, boss: true, loseOk: true, famOnly: true, enemyLv: lv, enemyCurve: true, people: peopleOf(i + 1),
}])));

export function hideFd(table, add, open = FAMILY_DUNGEON_OPEN) {
  if (!open) for (const k of Object.keys(add)) if (Object.hasOwn(table, k)) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
