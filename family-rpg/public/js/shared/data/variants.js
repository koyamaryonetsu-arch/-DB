// 色ちがいの 魔物（今 いる 魔物の 絵を 使い回して、色・名前・強さ・経験値を かえる。2026年10月 第32回 B）
//
// つかいかた（物語でも ひみつのダンジョンでも おなじ）
//   const id = registerVariant('frost_wolf', 'dark');   // → 'v_dark_frost_wolf'（MONSTERS に とうろくして ID を かえす）
//   出現表・きまった 戦いには この ID を そのまま 書く（[['v_dark_frost_wolf', 1, 2]] など）
//   とうろくは モジュールを 読みこんだ ときに すませる（サーバーと 画面の 両方で おなじ ID が 引けるように）
//
// きまり
//   ・ID は 'v_<しゅるい>_<もとの 魔物>'。MONSTERS には「数えない」形（enumerable: false）で 入れる
//     → Object.keys(MONSTERS)（図鑑の ならび・魔物の 数・配合の 一覧）には 出ない。MONSTERS[id] は ふつうに 引ける
//   ・絵: もとの 魔物の 絵（art）に 色の かえかた（tint。render/themes.js の tintCanvas）を かける。hueTo … 色あいを その 色に そろえる
//   ・強さ: もとの 魔物に しゅるいの 倍率（k）を かける。レベルは もとと おなじ（ひみつのダンジョンでは 階の レベルまで 強くなる）
//   ・経験値・お金: しゅるいの 倍率（exp・gold）。落とす 物は もとと おなじ（素材〈loot.js の MAT_DROPS〉は 落とさない）
//   ・仲間に ならない（noBefriend。MONSTER_FRIENDS にも 入れない）。図鑑には 出ない（見た・たおした 記録は 色ちがいの ID で のこる）
//   ・第53回 D: 配合で「色の石」を 使うと 色ちがいの 仲間が 生まれる（下の colorKinds・colorMon。仲間は もとの しゅぞくに color を つける）
import { MONSTERS } from './monsters.js';

// しゅるい（名前の 前に つける ことば・色・強さ）
export const VARIANT_KINDS = {
  dark: {
    prefix: 'ダーク', tint: { hueTo: 272, sat: 0.95, light: 0.68 },
    k: { hp: 1.3, str: 1.2, def: 1.15, agi: 1.1, mag: 1.25 }, exp: 1.6, gold: 1.5,
    resist: { dark: 0.5, light: 1.25 }, desc: '闇の力で黒くそまった色違い。もとの魔物より強い。',
  },
  shadow: {
    prefix: 'シャドウ', tint: { hueTo: 228, sat: 0.3, light: 0.62 },
    k: { hp: 1.2, str: 1.25, def: 1.1, agi: 1.45, mag: 1.2 }, exp: 1.8, gold: 1.5,
    resist: { dark: 0.6, blind: 0.5 }, desc: '影のように姿がうすい色違い。とても素早い。',
  },
  red: {
    prefix: 'レッド', tint: { hueTo: 356, sat: 1.25, light: 0.92 },
    k: { hp: 1.35, str: 1.35, def: 1.2, agi: 1.15, mag: 1.3 }, exp: 2, gold: 1.6,
    resist: { fire: 0.5, ice: 1.25 }, desc: '炎のように赤くもえる色違い。力がとても強い。',
  },
  gold: {
    prefix: 'ゴールド', tint: { hueTo: 46, sat: 1.4, light: 1.18 },
    k: { hp: 1.5, str: 1.1, def: 1.3, agi: 1, mag: 1 }, exp: 2.5, gold: 6,
    resist: {}, desc: '金色にかがやく、めずらしい色違い。倒すとお金をたくさん落とす。',
  },
  // 第2部 第6章 Step 5: 止まった時計塔の ぜんまいじかけ（真ちゅう色。時のいせきの からくりの 魔物を 使い回す。encounters-tokei.js）
  clock: {
    prefix: 'ぜんまい', tint: { hueTo: 38, sat: 0.85, light: 0.95 },
    k: { hp: 1.25, str: 1.2, def: 1.25, agi: 1.05, mag: 1.15 }, exp: 1.7, gold: 1.6,
    resist: { bolt: 1.2, poison: 0.5 }, desc: '時計塔のぜんまいで動く、真ちゅう色の色違い。体がかたく、雷に少し弱い。',
  },
  // 第143回: 天気の 日だけ 会える 色ちがい（data/weather-mons.js）。もとより 少し 強く、もらえる 物が 多い
  ...Object.fromEntries(Object.entries({
    rain: ['レイン', { hueTo: 205, sat: 1.15, light: 1.08 }, { water: 0.5, bolt: 1.2 }, '雨粒の色に染まった色違い。雨の日にだけ、姿を見せる。'],
    thunder: ['サンダー', { hueTo: 52, sat: 1.35, light: 1.02 }, { bolt: 0.5, ice: 1.2 }, '雷の光をためこんだ色違い。雷雨の日にだけ、姿を見せる。'],
    mist: ['ミスト', { hueTo: 190, sat: 0.32, light: 1.24 }, { dark: 0.7, light: 1.2 }, '霧のように、うすく白い色違い。霧の日にだけ、姿を見せる。'],
    wind: ['ウィンド', { hueTo: 150, sat: 1.1, light: 1.1 }, { wind: 0.5, fire: 1.2 }, '風の色に染まった色違い。風の強い日にだけ、姿を見せる。'],
    snow: ['スノー', { hueTo: 212, sat: 0.4, light: 1.3 }, { ice: 0.5, fire: 1.2 }, '新しい雪のように白い色違い。雪の日にだけ、姿を見せる。'],
    sand: ['サンド', { hueTo: 34, sat: 0.8, light: 1.12 }, { wind: 0.7, water: 1.2 }, '砂の色に染まった色違い。砂ぼこりの日にだけ、姿を見せる。'],
  }).map(([k, [prefix, tint, resist, desc]]) => [k, { prefix, tint, k: { hp: 1.25, str: 1.15, def: 1.1, agi: 1.1, mag: 1.2 }, exp: 1.8, gold: 1.8, resist, desc, weather: true }])),
};
export const VARIANT_PREFIX = 'v_';
export const variantId = (baseId, kind) => `${VARIANT_PREFIX}${kind}_${baseId}`;

const r = (v, k) => Math.max(0, Math.round((Number(v) || 0) * k));
// 色の かえかたを かさねる（もとの 魔物が 色がえの 絵〈宝の洞窟の 主 など〉なら その 上に）
function mixTint(a, b) {
  if (!a) return { ...b };
  const out = { hue: a.hue || 0, sat: (a.sat ?? 1) * (b.sat ?? 1), light: (a.light ?? 1) * (b.light ?? 1) };
  if (b.hueTo !== undefined) out.hueTo = b.hueTo;
  else out.hue += b.hue || 0;
  return out;
}

// 色ちがいの データを 作る（とうろくは しない。もとが なければ null）
export function makeVariant(baseId, kind) {
  const m = MONSTERS[baseId];
  const v = VARIANT_KINDS[kind];
  if (!m || !v || m.variant) return null;
  const resist = colorResist(m.resist, kind);
  return {
    ...m,
    name: `${v.prefix}${m.name}`,
    hp: Math.max(1, r(m.hp, v.k.hp)), mp: r(m.mp, 1),
    str: r(m.str, v.k.str), def: r(m.def, v.k.def), agi: r(m.agi, v.k.agi), mag: r(m.mag, v.k.mag),
    exp: r(m.exp, v.exp), gold: r(m.gold, v.gold),
    resist,
    actions: (m.actions || [{ w: 1, id: 'attack' }]).map((a) => ({ ...a })),
    drops: m.drops ? JSON.parse(JSON.stringify(m.drops)) : undefined,
    art: m.art || baseId,
    tint: mixTint(m.tint, v.tint),
    variant: { base: baseId, kind },
    noBefriend: true,
    desc: v.desc,
  };
}

// MONSTERS に とうろく（何回 よんでも おなじ。ID を かえす。作れなければ null）
export function registerVariant(baseId, kind) {
  const id = variantId(baseId, kind);
  if (Object.prototype.hasOwnProperty.call(MONSTERS, id)) return id;
  const data = makeVariant(baseId, kind);
  if (!data) return null;
  Object.defineProperty(MONSTERS, id, { value: data, enumerable: false, configurable: true, writable: true });
  return id;
}

// その しゅるいが あるか（'__proto__' などは だめ）
export const kindOk = (kind) => typeof kind === 'string' && Object.prototype.hasOwnProperty.call(VARIANT_KINDS, kind);
// 属性の 強さ・弱さに 色ちがいの しゅるいを かさねる（効きにくい ほうは 小さい ほう・弱い ほうは 大きい ほう）
export function colorResist(base, kind) {
  const resist = { ...(base || {}) };
  if (!kindOk(kind)) return resist;
  for (const [el, x] of Object.entries(VARIANT_KINDS[kind].resist || {})) resist[el] = x < 1 ? Math.min(resist[el] ?? 1, x) : Math.max(resist[el] ?? 1, x);
  return resist;
}

// 第53回 D: 色ちがいの 仲間（配合で 色の石を 使う。world/breed.js の char.color。しゅぞくは もとの 魔物の まま）
// その 魔物に とうろく ずみの 色ちがいの しゅるい（敵に 出る 色ちがいが ある 魔物だけ。新しい 色ちがいを 足すと ふえる）
export const colorKinds = (sp) => Object.keys(VARIANT_KINDS).filter((k) => Object.prototype.hasOwnProperty.call(MONSTERS, variantId(sp, k)));
// 色ちがいの 仲間の 絵の ID（顔・ついてくる 絵・戦い。色が ない・作れない ときは もとの ID）
export const colorMon = (sp, kind) => (sp && kindOk(kind) ? registerVariant(sp, kind) || sp : sp || undefined);

// 色ちがいなら { base, kind }（ちがえば null）
export function variantOf(sp) {
  return MONSTERS[sp]?.variant || null;
}
// もとの 魔物の ID（色ちがいで なければ そのまま）
export const baseSpecies = (sp) => variantOf(sp)?.base || sp;
// 名前が もう その ことばで 始まる 魔物（ダークトレント など）には、その しゅるいを 作らない
export const variantFits = (baseId, kind) => !!MONSTERS[baseId] && !!VARIANT_KINDS[kind] && !MONSTERS[baseId].name.startsWith(VARIANT_KINDS[kind].prefix);

// 第67回 B: ID（'v_<しゅるい>_<もとの 魔物>'）から 色ちがいを とうろく（画面が まだ 知らない 色ちがい。
//   モンスター闘技場で 家族の 色ちがいの 仲間が 敵の がわに 出る 時。client/battle.js）。とうろく できた ID か null
export function ensureVariantId(id) {
  if (typeof id !== 'string' || !id.startsWith(VARIANT_PREFIX)) return null;
  if (Object.prototype.hasOwnProperty.call(MONSTERS, id)) return id;
  const rest = id.slice(VARIANT_PREFIX.length);
  const i = rest.indexOf('_');
  if (i <= 0) return null;
  const kind = rest.slice(0, i);
  return kindOk(kind) ? registerVariant(rest.slice(i + 1), kind) : null;
}
