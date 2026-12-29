// レア度と、レア装備が 手に入る 所（第31回 C）
//   ・宝の洞窟の 宝箱 … 地図の 名前の ことば（大地・氷・炎 …）に ちなんだ 装備。地図の レベルが 高いほど 強い（data/treasure.js の chestLoot）
//   ・物語の ボス … そのボスに ちなんだ 装備を かならず（第32回。BOSS_RARE_N 回に 1回 ＝ 1。loot.js）。強さは その章の 店と おなじ くらい
//   ・ふつうの 魔物 … その地方に 合った 装備を まれに（REGION_RARE_N 体に 1体。第32回 500。loot.js）
//   ・ひみつのダンジョン … ここだけの ★4〜★5（深いほど 強い。20階から。休み所の ごほうび・魔物・番人。data/secret.js・loot.js）
//   ・店の 品は レア度なし（0）
import { ITEMS, baseItemId } from './items.js';
import { MONSTERS } from './monsters.js';
import { RARITY_OVERRIDE, defaultRarity, starsFor, isShopGear } from './items-rare.js';

export const RARITY_MAX = 5;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const EQUIP_TYPES = ['weapon', 'armor', 'shield', 'head', 'acc'];

// その 品の レア度（0〜5。きたえた 装備は もとの 装備。装備で ない 物は 0）
export function rarityOf(id) {
  const bid = baseItemId(id);
  const it = ITEMS[bid];
  if (!it || !EQUIP_TYPES.includes(it.type)) return 0;
  if (Number.isInteger(it.rarity)) return clamp(it.rarity, 0, RARITY_MAX);
  // あとから 足された 品（ほかの 担当の 品など）
  return RARITY_OVERRIDE[bid] ?? defaultRarity(it);
}
// ★の 数（強さ。第35回）: 店の 品 1・店では 買えない 品は ランクで 2〜5（items-rare.js の starsFor）。装備で ない 物は 0
export function starsOf(id) {
  return starsFor(ITEMS[baseItemId(id)]);
}
export const rarityStars = (id) => '★'.repeat(starsOf(id));
// 店で 買える 装備か（★1。きたえられない）
export const isShopItem = (id) => isShopGear(ITEMS[baseItemId(id)]);

// めずらしさの 文（説明に 出す。店の 品は ''）。ネタバレに ならない ように「どこで」だけ
const SRC_TEXT = {
  tm: '宝の洞窟でしか手に入らない', boss: 'ボスからしか手に入らない', region: '魔物がまれに落とす', sd: '秘密のダンジョンでしか手に入らない',
  alchemy: '錬金でしか作れない', reborn: '普通には手に入らない', ruin: '神殿の宝箱でしか手に入らない', memory: '迷宮の宝箱でしか手に入らない',
  // 第5章 Step 6・7（items-earth.js）: 大地の神殿の 宝箱・ボスが まれに 落とす 品（ノクトの紋章）・みんなが くれる 品
  earth: '大地の神殿の宝箱でしか手に入らない', bossrare: 'ボスがまれに落とす', gift: 'たくされた品（ほかでは手に入らない）',
  // 第5章 Step 8（items-castle.js）: 影の城の 宝箱・3人の まぼろしが かならず 落とす 品
  castle: '影の城の宝箱でしか手に入らない', phantom: 'まぼろしからしか手に入らない',
  // 第2部 第6章 Step 1・2（items-past.js）: 千年前の 宝箱・サンドクロックと ギアドンの 品
  past: '千年前の宝箱でしか手に入らない', pastboss: '時の魔物からしか手に入らない',
  // 第2部 第6章 Step 3・4（items-road.js）: 星めぐりの古道の 宝箱
  road: '星めぐりの古道の宝箱でしか手に入らない',
  // 第2部 第6章 Step 5（items-tokei.js）: 止まった時計塔の 宝箱
  tokei: '時計塔の宝箱でしか手に入らない',
  // 第2部 第6章 Step 6（items-tokei6.js）: 第6章クリアの ★5の 武器（時計塔の てっぺん）
  clear6: '時計塔のてっぺんでしか手に入らない',
  // 第2部 第7章 第1幕（items-c7.js）: みどりの水の神殿の 宝箱・時をこえる手紙の ごほうび
  c7: '緑の水の神殿の宝箱でしか手に入らない', letter7: '時を越える手紙でしか手に入らない',
  // 第2部 第7章 第2幕（items-c7s.js）: しずむ前の島の灯台の 宝箱（手紙の ごほうびは letter7 の まま）
  c7s: 'しずむ前の島の灯台の宝箱でしか手に入らない',
  // 第2部 第7章 第3幕（items-c7i.js）: 氷の竜の城の 宝箱（手紙の ごほうびは letter7 の まま）
  c7i: '氷の竜の城の宝箱でしか手に入らない',
  // 第2部 第8章 第1幕（items-c8a.js）: 月の王宮の 地下迷宮の 宝箱
  c8a: '月の王宮の地下迷宮の宝箱でしか手に入らない',
  // 第2部 第8章 第2幕（items-c8b.js）: よみの 海底神殿の 宝箱
  c8b: 'よみの海底神殿の宝箱でしか手に入らない',
  // 第2部 第8章 第3幕（items-c8c.js）: くろがねの 空中ようさいの 宝箱
  c8c: 'くろがねの空中要塞の宝箱でしか手に入らない',
  // 第2部 第8章 第4幕（items-c8r.js）: 時のはざまの 宝箱
  c8r: '時のはざまの宝箱でしか手に入らない',
  // 第3部 第1章 第1幕（items-c9a.js）: 星ふるえの森・星の石の地下道の 宝箱
  c9a: '星ふるえの夜の宝箱でしか手に入らない',
  // 第3部 第1章 第2幕（items-c9b.js）: 大地の下・大王の やしきの 宝箱
  c9b: '鉱山の底の先の宝箱でしか手に入らない',
  // 第3部 第1章 第3幕（items-c9c.js）: 地下の川・さかさのピラミッドの 宝箱
  c9c: 'さかさのピラミッドの宝箱でしか手に入らない',
  // 第3部 第1章 第4幕（items-c9d.js）: ふたごの道の 宝箱
  c9d: '双子の道の宝箱でしか手に入らない',
  // 第3部 第2章 第1幕（items-c10a.js）: 古い 道・根の国の 宝箱
  c10r: '炎の山の下の古い道の宝箱でしか手に入らない',
  c10g: '根の国の宝箱でしか手に入らない',
  // 第3部 第2章 第2幕（items-c10b.js）: 水鏡の うら・氷の 下の 道の 宝箱
  c10b: '水鏡のうらの宝箱でしか手に入らない',
  c10w: '氷の下の道の宝箱でしか手に入らない',
  // 第3部 第2章 第3幕（items-c10c.js）: 空の 小島・少年の とりでの 宝箱
  c10i: '空の小島の宝箱でしか手に入らない',
  c10f: '少年のとりでの宝箱でしか手に入らない',
  // 第3部 第2章 第4幕（items-c10d.js）: 星の 階段の 宝箱
  c10d: '星の階段の宝箱でしか手に入らない',
  // 第3部 第3章 第1幕（items-c11a.js）: 星の海・星座の 島の 宝箱
  c11a: '星の海の宝箱でしか手に入らない',
  // 第3部 第3章 第2幕（items-c11b.js）: 月の都・名前の 塔の 宝箱
  c11b: '月の都の宝箱でしか手に入らない',
  // 第3部 第3章 第3幕（items-c11c.js）: はかりの 回ろうの 宝箱
  c11c: 'はかりの回廊の宝箱でしか手に入らない',
  // 第3部 第3章 第4幕（items-c11d.js）: かがやきの 塔の 宝箱
  c11d: 'かがやきの塔の宝箱でしか手に入らない',
  // 第37回 B: カジノの 景品（宝の地図の 段で ふえる）・すごろくの ゴールや 宝箱
  casino: 'カジノの景品でしか手に入らない', sugoroku: 'すごろくでしか手に入らない',
  // 第37回 A: サファラ闘技場の ごほうび（items-arena.js）
  arena: '闘技場のごほうびでしか手に入らない',
  // 第5章 Step 9（items-final.js）: 魔王ソリトゥスの いちばん 強い ★5
  final: '魔王ソリトゥスからしか手に入らない',
  // 第88回: 作品を 思い出す 装備（data/items-r88-*.js。手に入れ方は あとの 回）
  r88: '普通には手に入らない',
  // 第117回 G2班: 職業ごとの ★5 の 武器（items-r117-job5.js）
  job5: '宝の地図の主からしか手に入らない',
  // 第4部 第1章 第4幕 B班: 第1章の 大事な 装備（items-c12d.js の みなもとの首飾り。物語で 水の国の 王が わたす）
  c12d: '水の国の王からしか手に入らない',
  // 第4部 第2章 第4幕 B班: 第2章の 大事な 装備（items-c13d.js の 四つの約束の腕輪。物語で 4つの 国の 王が わたす）
  c13d: '四つの国の王からしか手に入らない',
  // 第4部 第3章 第2幕 B班: 祭りの 見た目装備（items-c14b.js の C14B_FEST。まつりの 屋台の 景品）
  c14bf: '祭りの屋台でしか手に入らない',
  // 第4部 第3章 第4幕 B班: 第3章の 大事な 装備（items-c14d.js の わけあう日の…。物語で 1人 1つ）
  c14dw: '第4部第3章の最後にもらえる',
  // 第5部 第1章 第1幕: 海岸の 見た目装備（items-c15a.js の C15A_FUN）
  c15af: '名もない大地でしか手に入らない',
  // 第5部 第1章 第2幕: 草の海の 見た目の 品（items-c15b.js の C15B_FUN）
  c15bf: '名もない大地でしか手に入らない',
  // 第5部 第1章 第3幕: ドンドコ村の 見た目の 品（items-c15c.js の C15C_FUN）
  c15cf: '名もない大地でしか手に入らない',
  // 第5部 第1章 第4幕: 骨の谷の 見た目の 品（items-c15d.js の C15D_FUN）
  c15df: '名もない大地でしか手に入らない',
  // 記念の 品（C15D_MEMORY。第1章の さいごに 1人 1つ）
  fdf: '家族ダンジョンでしか手に入らない',
  c15dm: '第5部第1章の最後にもらえる',
  // 第5部 第2章 第1幕: 湯けむりの 谷の 見た目の 品（items-c16a.js の C16A_FUN）
  c16af: '名もない大地でしか手に入らない',
  // 第2幕・第3幕: 火の山・氷の山の 見た目の 品（items-c16bc.js）
  c16bf: '名もない大地でしか手に入らない',
  c16cf: '名もない大地でしか手に入らない',
  // 第4幕: 光る 森の 見た目の 品（items-c16d.js）
  c16df: '名もない大地でしか手に入らない',
  // 第3章: 鉄の森・船の 見た目の 品（items-c17a.js）
  c17af: '名もない大地でしか手に入らない',
  c17bf: '名もない大地でしか手に入らない',
  c17cf: '名もない大地でしか手に入らない',
  c17df: '名もない大地でしか手に入らない',
  // 第6部 第1章 第1幕の 見た目の 品（items-c18a.js）
  c18af: '嵐の内側でしか手に入らない',
  c18bf: '嵐の内側でしか手に入らない',
  c18cf: '嵐の内側でしか手に入らない',
  c18df: '嵐の内側でしか手に入らない',
  c19af: '根の海の島でしか手に入らない', // 第2章 第1幕（items-c19a.js）
  c19bf: '根の海の島でしか手に入らない', // 第2幕（items-c19b.js）
};
// 第117回 G1班: 物語の 宝箱から 装備を 出さなく した（data/chest-swap.js）。宝箱 だけで 手に入った 品は「前は 〜に あった（今は 手に入らない）」
//   錬金で 作って いた 品は 鍛冶屋の「作る」へ（data/alchemy-move.js）。材料が もう ない 物（GONE_ALCHEMY）は 今は 手に入らない
export const GONE_CHEST_SRC = new Set(['ruin', 'memory', 'earth', 'castle', 'past', 'road', 'tokei', 'c7', 'c7s', 'c7i', 'c8a', 'c8b', 'c8c', 'c8r',
  'c9a', 'c9b', 'c9c', 'c9d', 'c10r', 'c10g', 'c10b', 'c10w', 'c10i', 'c10f', 'c10d', 'c11a', 'c11b', 'c11c', 'c11d']);
export const GONE_ALCHEMY = new Set(['et_alch_sword', 'et_alch_mail', 'cs_alch_sword', 'cs_alch_mail', 'cs_alch_crown', 'p6_alch_sword', 'p6_alch_mail']);
export function rareWhereText(id) {
  const it = ITEMS[baseItemId(id)];
  if (!it || !EQUIP_TYPES.includes(it.type) || isShopGear(it)) return '';
  if (GONE_CHEST_SRC.has(it.src) && SRC_TEXT[it.src]) return `前は${SRC_TEXT[it.src].replace('でしか手に入らない', '')}にあった品（今は手に入らない）`;
  if (it.src === 'alchemy') return GONE_ALCHEMY.has(baseItemId(id)) ? '前は錬金で作った品（今は手に入らない）' : '不思議な鍛冶で作る';
  if (SRC_TEXT[it.src]) return SRC_TEXT[it.src];
  if (it.forge) return '不思議な鍛冶で作る';
  return '店では買えない';
}

// とくせいの 文（「炎に強い・ねむりにくい・会心が出やすい・行動するとMP+1・ときどき毒」）
const EL = { fire: '炎', ice: '氷', water: '水', wind: '風', blast: '爆発', bolt: '雷', light: '光', dark: '闇', void: '消滅' };
const ST = { sleep: 'ねむり', paralyze: 'マヒ', confuse: '混乱', blind: 'マヌーサ', silence: 'マホトーン', poison: '毒' };
export function traitText(id) {
  const it = ITEMS[id];
  if (!it) return '';
  const out = [];
  const res = Object.entries(it.resist || {});
  const els = res.filter(([k, v]) => EL[k] && v < 1).map(([k]) => EL[k]);
  if (els.length) out.push(`${els.join('・')}に強い`);
  const sts = res.filter(([k, v]) => ST[k] && v < 1).map(([k]) => ST[k]);
  if (sts.length) out.push(`${sts.join('・')}にかかりにくい`);
  if (it.crit > 0) out.push(`会心が出やすい（+${Math.round(it.crit * 100)}%）`);
  if (it.mpRegen > 0) out.push(`行動するたびにMP+${it.mpRegen}`);
  if (it.onHit && ST[it.onHit.status]) out.push(`時々敵を${ST[it.onHit.status]}に`);
  return out.join('・');
}

// レア装備（items-rare.js。きたえた 装備は のぞく）
let cache = null;
function lists() {
  if (cache) return cache;
  const all = Object.entries(ITEMS).filter(([, it]) => it && it.src && !it.base && EQUIP_TYPES.includes(it.type));
  cache = {
    tm: all.filter(([, it]) => it.src === 'tm').map(([id]) => id),
    boss: all.filter(([, it]) => it.src === 'boss').map(([id]) => id),
    region: all.filter(([, it]) => it.src === 'region').map(([id]) => id),
    sd: all.filter(([, it]) => it.src === 'sd').map(([id]) => id),
  };
  return cache;
}
export const rareIds = (src) => lists()[src] || [];

// ───────────── 宝の洞窟 ─────────────
// 地図の 名前の ことば（data/treasure.js の TM_THEMES の words）→ 装備の なかま
export const TM_WORD_GROUP = { 大地: 'rock', 岩: 'rock', まぼろし: 'mirage', ねむり: 'sleep', ひみつ: 'secret', 古代: 'ancient' };
// 氷・炎の 洞窟は ことばに かかわらず その なかま
export const TM_THEME_GROUP = { ice: 'ice', lava: 'fire' };
// 土の 洞窟の なかま（ことばの なかまが 足りない ときは 土の なかま 全部から）
export const TM_THEME_GROUPS = { earth: ['rock', 'mirage', 'sleep', 'secret', 'ancient'], ice: ['ice'], lava: ['fire'] };
export function tmGroupOf(theme, word) {
  return TM_THEME_GROUP[theme] || TM_WORD_GROUP[word] || 'rock';
}
// 地図の レベル → 装備の ランク（Lv1 2・Lv4 4・Lv6 5・Lv8 6・Lv10 7・Lv12〜25 8・第65回: Lv26〜35 10）
// 第5章（店は ランク7）で 地図 Lv10〜12 なら、店と おなじ〜1つ 上
// 第65回 C: 地図 Lv26 から ランク10 の ★5（items-rare.js の 深い 宝の洞窟の 品。ランク9 は とばす〈第6章の 店が もう ランク10〉）
export const TM_GEAR_DEEP = 26;
export const tmGearRank = (lv) => ((lv || 1) >= TM_GEAR_DEEP ? 10 : clamp(2 + Math.floor((lv || 1) / 2), 2, 8));
// 第65回 C: 宝の洞窟の 品の 「だん」（ランクと おなじ ものさし。ランク10 の 中を 3だんに 分ける: 地図 Lv26〜 10・Lv30〜 11・Lv33〜 12）
//   Lv25 までは ランクと おなじ。品の だんは tmStep（なければ ランク）
// 第68回 C: 地図 Lv36 から 13（TM_GEAR_C7。上限 Lv40 まで。物語の 灯台の 宝箱〈1.12×1.63〜1.70〉の 少し あとを 追う 強さ）
export const TM_GEAR_C7 = 36;
// 第74回 C: 地図 Lv41 から 14（TM_GEAR_C8。上限 Lv45 まで。物語の 月の王宮の 宝箱〈1.12×1.79〜1.86〉の 少し あとを 追う 強さ）
export const TM_GEAR_C8 = 41;
// 第80回 C: 地図 Lv46 から 15（TM_GEAR_END8。上限 Lv50 まで。物語の くろがねの 空中ようさいの 宝箱〈1.12×1.95〜2.02〉と おなじ くらい）
export const TM_GEAR_END8 = 46;
export const tmGearStep = (lv) => ((lv || 1) >= TM_GEAR_END8 ? 15 : (lv || 1) >= TM_GEAR_C8 ? 14 : (lv || 1) >= TM_GEAR_C7 ? 13 : (lv || 1) >= 33 ? 12 : (lv || 1) >= 30 ? 11 : tmGearRank(lv));
export const tmStepOf = (it) => it?.tmStep ?? it?.rank ?? 0;
// レア度の 出やすさ（normal: ふつうの 宝箱 / bossA: 主の 宝箱）
//   第65回 C: 地図 Lv26 から（深い 宝の洞窟の 品は レア度 3〜4）: ふつうの 宝箱は 3 が 多め・主の 宝箱は 4 が 多め
export function tmRarityWeights(lv, kind = 'normal') {
  if (lv >= TM_GEAR_DEEP) return kind === 'bossA' ? [{ k: 3, w: 2 }, { k: 4, w: 3 }] : [{ k: 3, w: 3 }, { k: 4, w: lv >= 30 ? 2 : 1 }];
  if (kind === 'bossA') return [{ k: 2, w: 2 }, { k: 3, w: 5 }, { k: 4, w: lv >= 6 ? 3 : 1 }];
  return [{ k: 2, w: 6 }, { k: 3, w: lv >= 4 ? 3 : 1 }, { k: 4, w: lv >= 8 ? 1 : 0 }].filter((x) => x.w > 0);
}
// 宝箱の レア装備を 1つ（cave: { theme, word }。なければ 土の 洞窟）
export function pickTmGear(rng, lv, cave = null, kind = 'normal') {
  const theme = cave?.theme && TM_THEME_GROUPS[cave.theme] ? cave.theme : 'earth';
  const grp = tmGroupOf(theme, cave?.word);
  // だん（Lv25 までは ランク。第65回: Lv26 から ランク10 の 中の 3だん）
  const R = tmGearStep(lv);
  const weights = tmRarityWeights(lv, kind);
  const rar = rng.weighted(weights).k;
  const top = Math.max(...weights.map((x) => x.k));
  // 第65回 C: 深い 洞窟（Lv26〜）は 深い 洞窟の 品（tmStep の ある 品）だけ
  const ids = R >= 10 ? rareIds('tm').filter((id) => ITEMS[id].tmStep) : rareIds('tm');
  const inTheme = (it) => TM_THEME_GROUPS[theme].includes(it.grp);
  const near = (it, d) => tmStepOf(it) >= R - d && tmStepOf(it) <= R;
  // おなじ なかま・ランクの 近い 物を いちばんに（レア度は となりまで ゆるめる）。なければ 洞窟の しゅるい ぜんぶから
  const tries = [
    (it) => it.grp === grp && it.rarity === rar && near(it, 1),
    (it) => it.grp === grp && Math.abs(it.rarity - rar) <= 1 && it.rarity <= top && near(it, 1),
    (it) => it.grp === grp && it.rarity <= top && near(it, 2),
    (it) => inTheme(it) && it.rarity <= top && near(it, 1),
    (it) => inTheme(it) && tmStepOf(it) <= R,
    (it) => tmStepOf(it) <= R,
  ];
  for (const ok of tries) {
    const list = ids.filter((id) => ok(ITEMS[id]));
    if (list.length) return rng.pick(list);
  }
  return null;
}
// 第65回 C: 宝箱の レア装備の 出やすさが 地図の レベルで ふえるのは Lv25 まで（data/treasure.js の chestLoot・こうふくの靴）
export const TM_RARE_LV_CAP = 25;
// こうふくの靴（B が 作る。まだ ない ときは 出さない）。主の 宝箱で まれに・ふつうの 宝箱で ごくまれに
export const LUCKY_SHOES = 'koufuku_kutsu';
//   第65回 C: 地図 Lv25 より 上は Lv25 の 出やすさの まま（第64回: 装備が 手に入りすぎない ように）
export function luckyShoesRate(lv, kind = 'normal') {
  if (!ITEMS[LUCKY_SHOES]) return 0;
  if (kind === 'bossA') return lv >= 4 ? 0.04 + Math.min(lv, TM_RARE_LV_CAP) * 0.005 : 0;
  return lv >= 6 ? 0.03 : 0;
}

// ───────────── ボス・ふつうの 魔物 ─────────────
// ボスが かならず 落とす（第32回。前は 4回に 1回）
export const BOSS_RARE_N = 1;
export function bossRareOf(species) {
  return rareIds('boss').find((id) => ITEMS[id].boss === species) || null;
}
// ふつうの 魔物が まれに 落とす（第32回: 500体に 1体。前は 200体）。地方は 魔物の レベルで（ミドリナ 〜9・海 〜16・シロガネ 〜28・コガネ 〜38・星の塔 39〜）
export const REGION_RARE_N = 500;
// 地方の 名前（region。1〜5 は 魔物の レベルで きまる・6 は 魔物の region … 空〈第5章〉と 第3部・
//   第120回 Z班: 7 は 第4部の 魔物〈まだ見ぬ大陸。monsters-c12a.js などの region: 7〉）。
//   地方 7 の「魔物が まれに 落とす」品は まだ ない（regionRareList が 空 ＝ 落とさない）。作る 時は items-rare.js の region(7)
export const REGION_NAMES = { 1: 'ミドリナ', 2: '海', 3: 'シロガネ', 4: 'コガネ', 5: '星の塔', 6: '空', 7: 'まだ見ぬ大陸' };
export function regionOf(species) {
  const m = MONSTERS[species];
  if (!m || m.boss || m.breedOnly || !(m.exp > 0) || String(species).startsWith('tm_')) return 0;
  // 第5章 Step 3・4: 雲の上の 魔物は 地方 6（空の レア。monsters-kumoi.js の region）
  if (m.region) return m.region;
  const lv = m.lv || 1;
  return lv <= 9 ? 1 : lv <= 16 ? 2 : lv <= 28 ? 3 : lv <= 38 ? 4 : 5;
}
export function regionRareList(species) {
  const r = regionOf(species);
  return r ? rareIds('region').filter((id) => ITEMS[id].region === r) : [];
}

// ───────────── ひみつのダンジョン ─────────────
// 階 → 装備の ランク（20階から。20〜29階 5・30階 6・40階 7・50階 8・60階 9・70階から 10）。20階より 上は 0（出ない）
export const SD_GEAR_FROM = 20;
export const sdGearRank = (f) => (f >= SD_GEAR_FROM ? clamp(5 + Math.floor((f - SD_GEAR_FROM) / 10), 5, 10) : 0);
// レア度: ランク7までは ★4・50階（ランク8）は ★4 か ★5・60階から ★5
export function sdRarityWeights(f) {
  const R = sdGearRank(f);
  if (R <= 7) return [{ k: 4, w: 1 }];
  if (R === 8) return [{ k: 4, w: 3 }, { k: 5, w: 1 }];
  return [{ k: 5, w: 1 }];
}
export function pickSdGear(rng, f) {
  const R = sdGearRank(f);
  if (!R) return null;
  const rar = rng.weighted(sdRarityWeights(f)).k;
  const ids = rareIds('sd');
  const tries = [
    (it) => it.rarity === rar && it.rank >= R - 1 && it.rank <= R,
    (it) => it.rank >= R - 1 && it.rank <= R,
    (it) => it.rank <= R,
  ];
  for (const ok of tries) {
    const list = ids.filter((id) => ok(ITEMS[id]));
    if (list.length) return rng.pick(list);
  }
  return null;
}
// ひみつのダンジョンの 魔物が 落とす（ふつうの 魔物 150体に 1体・番人 3回に 1回）
export const SD_DROP_N = 250; // 第64回 ⑥d: 150 → 250（装備が 手に入りすぎる）
export const SD_GUARD_DROP_N = 4; // 第64回 ⑥d: 3 → 4
