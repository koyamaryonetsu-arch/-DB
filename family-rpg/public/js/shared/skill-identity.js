// 第114回 A2班: 技の 個性（型 と 場面）と、弱点の しるし（docs/plan-r114-skills-kanji.md の A2・docs/plan-skill-identity.md）
//
// ■ 型（何で 強く なるか）… 技の 効果（effect か multi の parts）の idn: { key, type, ref, scene, … }
//   物理は 力の もと（calcPhys の 攻撃力）に、呪文は ダメージに かける。0.8〜1.4倍
//   ref … その 職業の 物さしの 人（超級職・Lv126・職業Lv10・系統マスター・店の いちばん よい 品）の 値。物さしの 人で ちょうど 1.0倍
//   （tools/sim-r114.mjs ref で 出した 数。data/master-r114.js）
//     power … 攻撃力（1.0）            spd … 攻撃力＋素早さ           guard … 攻撃力＋守備力
//     body … 攻撃力＋最大HP             ki … 今の HP（多いほど）        grit … HP が 少ないほど（背水。上に だけ）
//     magsword … 攻撃力＋魔力           holyfist … 攻撃力＋回復魔力
//     mag … 魔力（1.0）                magspd … 魔力＋素早さ          holy … 回復魔力       sage … 魔力＋回復魔力
//     mp … のこりの MP（多いほど）      crew … 生きて いる 仲間の 数（4人で 1.0）
//     gauge・foe … 職業の ゲージ・相手の 力（今の しくみ。1.0）
//   第117回 S班（伝説・幻・きずなの 技。data/skills-r117.js）で 足した 型:
//     shield … 守備力 だけ（守りの神・人とようかいのかけ橋の たて）
//     magmax … 魔力（頭打ち なし。魔力の のびの 頭打ちを こえて、魔力に そのまま 比べて 強く なる。カイザーフェニックス・ビッグバン）
// ■ 場面（とくいな 場面）… 合う 時だけ 上がる（ふつうの 時に 下がる 倍は ない。例外は 反動〈いつも 上がる かわりに あとで 損〉）
//     race … 種族・とくべつな 敵（races）×2.0（ボスへは ×1.5）   weak … 状態異常か 能力ダウンの 敵 ×1.5
//     finish … HP 30% いかの 敵 ×1.5   big … HP 90% いじょうの 敵 ×1.5（50% で 1.0 まで へる）
//     swarm … 敵 1体 ふえる ごとに ＋15%   long … 同じ 戦いで 使う たびに ＋15%   combo … つづけて 使う たびに ＋15%
//     dispel … 敵の 強化 1つ ＋25%   buffs … 自分の 強化 1つ ＋15%   pierce … かたい 敵（物理）・属性の 耐性を 半分 むし（呪文）
//     chain … れんけい中（仲間の 攻撃に つづけて）×1.5   protect … 仲間の ピンチ（HP 70% → 20% で ×1.0 → 1.5）
//     first … 戦いの はじめの 自分の 番 ×1.5・敵より 速い ほど（速さ 1.5倍 で ×1.5）   weather … 天気が 合う 属性 ×1.5
//     recoil … いつも ×1.3（かわりに 反動。自分は たおれない）
//   第117回 S班で 足した 場面（data/skills-r117.js）:
//     weakel … 技の 属性が 敵の 弱点（耐性 1 より 大きい）×1.3   duel … 敵が 1体 だけ ×1.3
//     omen … 敵の だれかが 大技の 前ぶれ中（telegraph）×1.5   alone … 生きて いる 仲間が 少ない（4人 → 1人 で ×1.0 → 1.5）
//     unhurt … この 戦いで まだ 1回も ダメージを 受けて いない ×1.5   luck … 3回に 1回 ×1.5（運が よいと 大当たり）
//     party … 仲間の 職業の 系統（力・魔法・技・魔物）が ばらばら（2つ ×1.25・3つ いじょう ×1.5）
//     charge … ためる（c.charge）の あとで 撃つ ×1.25（ためるの 2倍と 合わせて 2.5倍）
//   上限: 場面 ×1.5（race は ×2.0）・会心の 時 ×1.5・型 × 場面 ×2.0 まで
//   型・場面は 味方の 技だけ（敵が 同じ 技を 使っても 1.0）
// ■ 弱点の しるし … 攻撃する 相手を えらぶ 時（client/battle.js の pickFoe）。属性の 弱点・耐性 × 種族特効 などの 合計の 倍
//   第115回: 技・たたかうに カーソルを 合わせた 時も 敵の 絵の 下に（client/battle.js の wkPreview）。たたかうは attackMark（ATK_KEY）
//     2倍〜 超弱点 ／ 1.25倍〜 弱点 ／ 0.75倍 いか 耐性 ／ 0.35倍 いか 超耐性 ／ 0 無効（それ いがいは 出さない）
//   出す 条件: その 人が その 敵（種類）を たおした ことが あり（char.kills）、かつ その 技を その 敵に 当てた ことが ある（char.wkHit）
//   当てた きろくは しるしが 出る 組（ふつうで ない 倍）だけ（たたかうは 武器を かえると 倍が かわる ので、当てた 種類 みんな。443しゅるい ＝ 2.2KB まで）。「種類|技」の 5文字の しるしを つないだ 1本の 文字列（セーブを 小さく）
// サーバーでも ブラウザでも 使う（canvas・DOM なし）

export const TYPE_MIN = 0.8;
export const TYPE_MAX = 1.4;
export const SCENE_MAX = 1.5;
export const RACE_MAX = 2.0;
export const RACE_BOSS_MAX = 1.5;
export const ID_MAX = 2.0;
export const RECOIL_MULT = 1.3;
// 第117回 S班: 弱点を つく（×1.3）・一騎打ち（×1.3）・ためて 撃つ（×1.25）・運（3回に 1回）
export const WEAKEL_MULT = 1.3;
export const DUEL_MULT = 1.3;
export const CHARGE_MULT = 1.25;
export const LUCK_CHANCE = 1 / 3;
// 地面の 敵（大地のやり）: 空を とばない 物質・植物
export const GROUND_RACES = ['material', 'plant'];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const buffAt = (c, st) => {
  let v = 1;
  if (c?.buffs?.[st]) v *= c.buffs[st].mult;
  if (c?.debuffs?.[st]) v *= c.debuffs[st].mult;
  return v;
};
const atkOf = (c) => (c.atk || 0) * buffAt(c, 'atk');
const agiOf = (c) => (c.agi || 0) * buffAt(c, 'agi');
const magOf = (c) => (c.mag || 0) * buffAt(c, 'mag');
const dfnOf = (c) => (c.dfn || 0) * buffAt(c, 'def');
const healOf = (c) => c.healPow || 0;

// 型の もとの 値（物さしの 人で ref と 同じ に なる 物）。kind … 'phys' | 'magic'
export function typeRaw(c, type, kind = 'phys') {
  const p = kind === 'magic' ? magOf(c) : atkOf(c);
  if (!(p > 0)) return null;
  switch (type) {
    case 'spd': return 0.6 + 0.8 * agiOf(c) / p;
    case 'magspd': return 0.7 + 0.6 * agiOf(c) / p;
    case 'guard': return 1 + dfnOf(c) / p;
    case 'body': return 0.7 + 0.1 * (c.maxHp || 0) / p;
    case 'ki': return 0.7 + 0.1 * Math.max(0, c.hp || 0) / p;
    case 'magsword': return kind === 'magic' ? 0.7 + 0.6 * atkOf(c) / p : 0.6 + 0.8 * magOf(c) / p;
    case 'holyfist': return 0.6 + 0.8 * healOf(c) / p;
    case 'holy': return 0.3 + 0.7 * healOf(c) / p;
    case 'sage': return 0.8 + 0.4 * healOf(c) / p;
    case 'mp': return 0.6 + 0.8 * Math.max(0, c.mp || 0) / p;
    // 第117回 S班
    case 'shield': return dfnOf(c) / p;
    case 'magmax': return magOf(c) / 100;
    default: return null;
  }
}

// 型の 倍（0.8〜1.4）。grit … 今の gritMult（社ちくの 力。背水の 型と 合わせて 1.8 まで）・s … { allyN: 生きて いる 仲間の 数 }
export function typeMult(c, idn, kind = 'phys', grit = 1, s = {}) {
  if (!idn || c?.side !== 'ally') return 1;
  switch (idn.type) {
    case 'grit': {
      const lost = c.maxHp > 0 ? clamp((1 - c.hp / c.maxHp) / 0.7, 0, 1) : 0;
      const m = 1 + (TYPE_MAX - 1) * lost;
      // 社ちくの 力（jobs.js の passive.grit）と かさねても 1.8倍 まで（同じ 力の 二重に しない）
      return grit > 1 ? Math.max(1, Math.min(m, 1.8 / grit)) : m;
    }
    case 'crew': {
      const n = s.allyN ?? 4;
      return clamp(1 + 0.15 * (n - 4), TYPE_MIN, TYPE_MAX);
    }
    default: {
      const raw = typeRaw(c, idn.type, kind);
      if (raw == null || !(idn.ref > 0)) return 1;
      return clamp(raw / idn.ref, TYPE_MIN, TYPE_MAX);
    }
  }
}

// 種族・とくべつな 敵か（race の 場面）
export function raceHit(idn, t) {
  if (!idn?.races || !t) return false;
  for (const r of idn.races) {
    if (r === 'ground') { if (!t.flying && GROUND_RACES.includes(t.race)) return true; continue; }
    if (r === 'fireFoe') { if ((t.resist?.fire ?? 1) < 1) return true; continue; }
    // 第117回 S班: 空を とぶ 敵（火車）
    if (r === 'sky') { if (t.flying) return true; continue; }
    if (t.race === r) return true;
  }
  return false;
}
// 種族の 倍（ボスへは 1.5 まで）
export function raceMult(idn, t) {
  if (!raceHit(idn, t)) return 1;
  return t.boss ? Math.min(RACE_BOSS_MAX, idn.raceMult || RACE_MAX) : (idn.raceMult || RACE_MAX);
}

const countBuffs = (map) => Object.values(map || {}).filter(Boolean).reduce((s, b) => s + (b.lv || 1), 0);

// 場面の 倍。s … battle の ようす { allies, enemies, time, combo, weather, comboWindow }
//   opts … { crit, kind, estimate, uses, chain, first, element }
export function sceneMult(s, c, t, idn, opts = {}) {
  if (!idn || c?.side !== 'ally' || !t) return 1;
  let m = 1;
  switch (idn.scene) {
    case 'race': m = raceMult(idn, t); break;
    case 'weak': m = Object.keys(t.status || {}).length || Object.values(t.debuffs || {}).some(Boolean) ? SCENE_MAX : 1; break;
    case 'finish': m = t.maxHp > 0 && t.hp <= t.maxHp * 0.3 ? SCENE_MAX : 1; break;
    case 'big': m = t.maxHp > 0 ? 1 + 0.5 * clamp((t.hp / t.maxHp - 0.5) / 0.4, 0, 1) : 1; break;
    case 'swarm': m = 1 + 0.15 * Math.max(0, (s.enemies ?? 1) - 1); break;
    case 'long': m = 1 + 0.15 * (opts.uses || 0); break;
    case 'combo': m = 1 + 0.15 * (opts.chain || 0); break;
    case 'dispel': m = 1 + 0.25 * countBuffs(t.buffs); break;
    case 'buffs': m = 1 + 0.15 * countBuffs(c.buffs); break;
    case 'pierce': {
      // 物理: かたい 敵（守備 ÷ 攻撃力 が 0.75 → 1.25 で ×1.0 → 1.5）。呪文は calcMagic で 耐性を 半分 むし（ここは 1）
      if (opts.kind === 'magic') break;
      const a = atkOf(c);
      const h = a > 0 ? dfnOf(t) / a : 0;
      m = 1 + 0.5 * clamp((h - 0.75) / 0.5, 0, 1);
      break;
    }
    case 'chain': m = opts.chainOn ? SCENE_MAX : 1; break;
    case 'protect': {
      const low = s.allyLow ?? 1;
      m = 1 + 0.5 * clamp((0.7 - low) / 0.5, 0, 1);
      break;
    }
    case 'first': {
      if (opts.first) { m = SCENE_MAX; break; }
      const ta = agiOf(t);
      m = ta > 0 ? 1 + clamp(agiOf(c) / ta - 1, 0, 0.5) : 1;
      break;
    }
    case 'weather': m = opts.weatherUp ? SCENE_MAX : 1; break;
    case 'recoil': m = RECOIL_MULT; break;
    // 第117回 S班
    case 'weakel': m = opts.kind !== 'deduce' && opts.element && opts.element !== 'phys' && (t.resist?.[opts.element] ?? 1) > 1 ? WEAKEL_MULT : 1; break;
    case 'duel': m = (s.enemies ?? 1) <= 1 ? DUEL_MULT : 1; break;
    case 'omen': m = s.omen ? SCENE_MAX : 1; break;
    case 'alone': m = 1 + 0.5 * clamp((4 - (s.allyN ?? 4)) / 3, 0, 1); break;
    case 'unhurt': m = c.idnHurt ? 1 : SCENE_MAX; break;
    case 'luck': m = opts.lucky ? SCENE_MAX : 1; break;
    case 'party': m = (s.families ?? 1) >= 3 ? SCENE_MAX : (s.families ?? 1) >= 2 ? 1.25 : 1; break;
    case 'charge': m = (opts.charged ?? (c.charge || 1) > 1) ? CHARGE_MULT : 1; break;
    default: m = 1;
  }
  const cap = idn.scene === 'race' ? RACE_MAX : SCENE_MAX;
  m = clamp(m, 1, cap);
  if (opts.crit) m = Math.min(m, SCENE_MAX);
  return m;
}

// 型 × 場面 を 2.0 まで（場面の 方を けずる）
export function capScene(tm, sm) {
  if (tm * sm <= ID_MAX) return sm;
  return Math.max(1, ID_MAX / Math.max(tm, 1e-9));
}

// ───────────── 弱点の しるし ─────────────
export const MARK_NAMES = { superWeak: '超弱点', weak: '弱点', resist: '耐性', superResist: '超耐性', immune: '無効' };
export function markOf(m) {
  if (!Number.isFinite(m)) return null;
  if (m <= 0) return 'immune';
  if (m >= 2) return 'superWeak';
  if (m >= 1.25) return 'weak';
  if (m <= 0.35) return 'superResist';
  if (m <= 0.75) return 'resist';
  return null;
}
const ELS = ['fire', 'ice', 'water', 'wind', 'blast', 'bolt', 'light', 'dark'];
// ダメージの 部分（multi の parts を ひらく）
const DMG_PARTS = new Set(['phys', 'magic', 'deduce', 'allMp', 'bakuryu', 'r84bHiryu', 'drainHp', 'genki', 'gather', 'mahouken', 'telegraph', 'destroy']);
export function damageParts(eff) {
  if (!eff) return [];
  if (eff.type === 'multi') return (eff.parts || []).filter((p) => DMG_PARTS.has(p.type));
  return DMG_PARTS.has(eff.type) ? [eff] : [];
}
// 1つの 部分の 倍（mon … { resist, race, flying, boss }）
function partMult(p, mon) {
  const res = mon.resist || {};
  let el = p.element;
  if (p.type === 'deduce') {
    // 推理: いちばんの 弱点（なければ 属性 なし）
    let best = 1;
    for (const e of ELS) best = Math.max(best, res[e] ?? 1);
    return best;
  }
  let r = 1;
  if (Array.isArray(p.balls) && p.balls.length) {
    // 四つ玉斬り: 玉ごとの 平均（弱点の 玉は weakBonus）
    r = p.balls.reduce((s, b) => s + (res[b] ?? 1) * ((res[b] ?? 1) > 1 ? p.weakBonus || 1 : 1), 0) / p.balls.length;
    el = null;
  } else if (el && el !== 'phys') r = res[el] ?? 1;
  if (p.idn?.scene === 'pierce' && p.type === 'magic' && r < 1) r += (1 - r) / 2;
  let m = r;
  if (p.vsRace?.[mon.race]) m *= p.vsRace[mon.race];
  if (p.vsElement) for (const [e, k] of Object.entries(p.vsElement)) if ((res[e] ?? 1) < 1) m *= k;
  if (p.idn?.scene === 'race') m *= raceMult(p.idn, mon);
  // 第117回 S班: 弱点を つく 技（その 属性が 弱点の 敵に ×1.3）
  if (p.idn?.scene === 'weakel' && p.type !== 'deduce' && el && el !== 'phys' && (res[el] ?? 1) > 1) m *= WEAKEL_MULT;
  return m;
}
// 技（effect）× 魔物（{ resist, race, flying, boss }）の 合計の 倍（ダメージの 部分の 平均。ダメージの ない 技は null）
export function skillMult(eff, mon) {
  const parts = damageParts(eff);
  if (!parts.length || !mon) return null;
  return parts.reduce((s, p) => s + partMult(p, mon), 0) / parts.length;
}
export function skillMark(eff, mon) {
  const m = skillMult(eff, mon);
  return m == null ? null : markOf(m);
}

// 第115回: ふつうの 攻撃（たたかう）の しるし。きろくの 技の 名前は ATK_KEY（wkToken(種類, ATK_KEY)）
//   atk … 味方の 攻撃の 属性と 種族に 強い 倍（battle-gearfx.js の atkWkOf。{ el, slay: { 種族: 倍 } }。どちらも ない 時は 空）
//   倍 … 属性の 耐性（魔物の 表）× 種族に 強い 倍。武器の 属性の「ダメージ＋」など 相手で かわらない 倍は 入れない（技と 同じ）
export const ATK_KEY = '@atk';
export function attackMult(atk, mon) {
  if (!mon) return null;
  const el = atk?.el;
  let m = el && el !== 'phys' ? (mon.resist || {})[el] ?? 1 : 1;
  const k = atk?.slay?.[mon.race];
  if (k) m *= k;
  return m;
}
export function attackMark(atk, mon) {
  const m = attackMult(atk, mon);
  return m == null ? null : markOf(m);
}

// 「種類|技」の しるし（5文字。FNV-1a）
export const WK_LEN = 5;
export const WK_MAX = 4000;
export function wkToken(species, skill) {
  let h = 0x811c9dc5;
  const s = `${species}|${skill}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return ((h >>> 0) % 60466176).toString(36).padStart(WK_LEN, '0');
}
// 文字列の しるしの あつまり（5文字ずつ）
export function wkSet(str) {
  const out = new Set();
  if (typeof str !== 'string') return out;
  for (let i = 0; i + WK_LEN <= str.length; i += WK_LEN) out.add(str.slice(i, i + WK_LEN));
  return out;
}
// あつまりを 1本の 文字列に（多すぎる 時は 古い 方から けす）
export function wkJoin(set) {
  const arr = [...set].filter((x) => typeof x === 'string' && /^[0-9a-z]{5}$/.test(x));
  return arr.slice(Math.max(0, arr.length - WK_MAX)).join('');
}
// キャラに 当てた きろくを 足す（tokens … Set か 配列）
export function addWkHits(char, tokens) {
  if (!char || !tokens) return;
  const set = wkSet(char.wkHit);
  const before = set.size;
  for (const t of tokens) set.add(t);
  if (set.size !== before) char.wkHit = wkJoin(set);
}
// 2つの セーブを 合わせる（両方の しるし）
export function mergeWk(a, b) {
  const set = wkSet(a);
  for (const t of wkSet(b)) set.add(t);
  return set.size ? wkJoin(set) : undefined;
}
// しるしを 出して よいか（kills … char.kills・hits … Set）
export function wkKnown(kills, hits, species, skill, killedNow = false) {
  if (!species || !skill) return false;
  if (!(killedNow || (kills?.[species] || 0) > 0)) return false;
  return !!hits?.has(wkToken(species, skill));
}
