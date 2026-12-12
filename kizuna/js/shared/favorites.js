// 第72回: 技の お気に入りの きまり（サーバー〈world/services.js の favorite〉と 画面〈client/ui/menu.js・client/battle.js〉で おなじ）
//   家族の ねがい「覚えた技からお気に入りにしても、お気に入りにならない」:
//   まえは 30こ まで で、いっぱいの ときは だまって 入れなかった（サーバーは「入れた」と 返事を していた）。
//   → いっぱいの ときは 入れられない ことと わけを 出す。
//     もう 覚えていない 技（数に 入るが 画面に 出ない）は、いっぱいの ときに さきに すてる。
//
// 第114回 A1班: お気に入りは 職業ごとの セット。1セット 16こ まで（呪文・特技 合わせて。docs/plan-r114-skills-kanji.md の A1）
//   ・c.favorites … 今の 職業の セット（今までと 同じ 項目。戦い・メニュー・サーバーは ここを 見る）
//   ・c.favSets   … ほかの 職業の セット（{ 職業: [技] }。今の 職業の セットは 入れない。転職した 時に できる）
//   ・転職（stats.js の changeJob）: 今の セットを favSets へ しまい、なる 職業の セットを 出す。
//     まだ セットの ない 職業は「おすすめ」で うめる（favRecommend）
//   ・上の 技を 覚えたら（stats.js の gainJobBattles・ひらめき）、同じ 系れつの 下の 技を 入れかえる（favLearned。skill-line.js）
//   ・前の セーブ: 今の お気に入りが 今の 職業の セット（16こを こえて いたら 前から 16こ。world/save.js の repairChar → favRepair）
//
// 第120回 R10: 呪文と 技（特技）で 別々に 16こずつ（1セット 合わせて 32こ まで。docs/plan-r114-skills-kanji.md の「R10の 実装メモ」）
//   ・どちらかは 戦いの 呪文／特技の 分け方（skill-sort.js の favSection。どちらでも ない 技は「技」の ほうで 数える）
//   ・おまかせの ならび（favAutoOrder）: 呪文・技 それぞれの 中で 回復 → 強くする・弱くする → 攻撃1体 → 攻撃全体 → そのほか、
//     同じ 種類の 中は 消費MP（もとの MP）の 少ない じゅん → 今の 一覧の じゅん（弱い じゅん。skill-sort.js）
//   ・新しく 入れた 技は おまかせの きまりで いちばん 近い 位置（favInsertAt。おまかせの ままなら その 位置・ならびかえた 後も さいごに つけない）
//   ・前の セーブ: 入って いた 技は 減らさない（呪文・技 それぞれ 16こ まで。ならびも そのまま）
import { ABILITIES, abilityRole, ELEMENT_ORDER } from './data/abilities.js?v=a0bfb042960f';
import { JOBS } from './data/jobs.js?v=a0bfb042960f';
import { skillStdPower, skillStdMp, favSection } from './skill-sort.js?v=a0bfb042960f';
import { effectTab } from './skill-tabs.js?v=a0bfb042960f';
import { skillSupersedes, lineTops } from './skill-line.js?v=a0bfb042960f';

// 呪文・技 それぞれの 数（第120回 R10。前は 合わせて 16こ）
export const FAV_MAX = 16;
// 1セットの ぜんぶ（呪文 16 ＋ 技 16）
export const FAV_TOTAL = FAV_MAX * 2;

// 呪文と 技の まとまり（id・見出しの 名前。戦いの ★お気に入り・メニューの お気に入りで おなじ）
export const FAV_GROUPS = [['spell', '呪文'], ['skill', '技']];

// その 技は 呪文か 技か（どちらでも ない 物〈なぞに答える など〉は 技で 数える）
export function favGroup(id) {
  return favSection(ABILITIES[id]) === 'spell' ? 'spell' : 'skill';
}

// いっぱいの ときの 知らせ（画面と サーバーで おなじ）。g: 'spell' | 'skill'
export const FAV_FULL_TEXTS = {
  spell: `呪文のお気に入りは${FAV_MAX}個まで。「お気に入り」のタブで、使わない呪文を外してから入れよう。`,
  skill: `技のお気に入りは${FAV_MAX}個まで。「お気に入り」のタブで、使わない技を外してから入れよう。`,
};
export const favFullText = (id) => FAV_FULL_TEXTS[favGroup(id)];
// 前からの 名前（技の ほうの 文）
export const FAV_FULL_TEXT = FAV_FULL_TEXTS.skill;

// 今の お気に入り（ある 技だけ・かさならない）
export function favClean(cur) {
  const out = [];
  for (const x of Array.isArray(cur) ? cur : []) if (typeof x === 'string' && ABILITIES[x] && !out.includes(x)) out.push(x);
  return out;
}

// その まとまりの 数
export function favCount(list, g) {
  return favClean(list).filter((x) => favGroup(x) === g).length;
}

// 呪文・技 それぞれ 16こ まで（こえた 分は 後ろを すてる。ならびは そのまま）
export function favCap(list) {
  const n = { spell: 0, skill: 0 };
  return favClean(list).filter((x) => ++n[favGroup(x)] <= FAV_MAX);
}

// これ以上 入れられないか（learned: 覚えている 技の Set。あれば 覚えていない 技は 数えない）
//   第120回 R10: id … 入れたい 技（その 技の まとまりで 見る）。ない 時は 呪文・技 どちらも いっぱいか
export function favFull(cur, learned = null, id = null) {
  const list = favClean(cur).filter((x) => !learned || learned.has(x));
  if (id) return favCount(list, favGroup(id)) >= FAV_MAX;
  return favCount(list, 'spell') >= FAV_MAX && favCount(list, 'skill') >= FAV_MAX;
}

// ───── 第120回 R10: おまかせの ならび ─────
// 種類の じゅん（戦いの タブと おなじ 決め方。skill-tabs.js の effectTab）
const AUTO_RANK = { heal: 0, buff: 1, debuff: 1, one: 2, all: 3, other: 4 };
export function favAutoRank(id) {
  return AUTO_RANK[effectTab(ABILITIES[id])] ?? 4;
}

// おまかせの くらべ（小さい ほうが 前）。種類 → 消費MP → 今の 一覧の じゅん（ダメージ・回復の ある 技が 先・弱い じゅん）→ id
export function favAutoCmp(x, y) {
  const r = favAutoRank(x) - favAutoRank(y);
  if (r) return r;
  const m = skillStdMp(x) - skillStdMp(y);
  if (m) return m;
  const px = skillStdPower(x), py = skillStdPower(y);
  if ((px > 0) !== (py > 0)) return px > 0 ? -1 : 1;
  if (px !== py) return px - py;
  return x < y ? -1 : x > y ? 1 : 0;
}

// おまかせの ならび（呪文 → 技。それぞれの 中は favAutoCmp）
export function favAutoOrder(list) {
  const l = favClean(list);
  return ['spell', 'skill'].flatMap((g) => l.filter((x) => favGroup(x) === g).sort(favAutoCmp));
}

// おまかせの ならびか（ならびかえて いないか）
export function favIsAuto(list) {
  const l = favClean(list);
  return ['spell', 'skill'].every((g) => {
    const s = l.filter((x) => favGroup(x) === g);
    return s.every((x, i) => i === 0 || favAutoCmp(s[i - 1], x) < 0);
  });
}

// 新しい 技を 入れる 位置（同じ まとまりの 中の 何番め）
//   お任せの きまりと くらべて、前後が 逆に なる 組が いちばん 少ない 所。同じ 時は となりに 同じ 種類（回復・強くする …）の 技が ある 所 → 前の ほう。
//   お任せの ままなら お任せの 位置。並び替えた 後も いちばん 近い 所（さいごに つけない）
export function favInsertAt(sec, id) {
  const r = favAutoRank(id);
  let best = 0, bestCost = Infinity;
  for (let k = 0; k <= sec.length; k++) {
    let cost = 0;
    for (let i = 0; i < sec.length; i++) {
      const c = favAutoCmp(sec[i], id);
      if (i < k ? c > 0 : c < 0) cost += 2;
    }
    // となりに 同じ 種類が ない 時は 少しだけ 悪い（同じ 数の 時だけ 効く）
    if (!(k > 0 && favAutoRank(sec[k - 1]) === r) && !(k < sec.length && favAutoRank(sec[k]) === r)) cost += 1;
    if (cost < bestCost) {
      best = k;
      bestCost = cost;
    }
  }
  return best;
}

// list に id を 入れた 新しい 配列（同じ まとまりの 技の 間の いちばん 近い 位置）
export function favInsert(list, id) {
  const l = favClean(list).filter((x) => x !== id);
  const g = favGroup(id);
  const sec = l.filter((x) => favGroup(x) === g);
  const k = favInsertAt(sec, id);
  if (k < sec.length) l.splice(l.indexOf(sec[k]), 0, id);
  else if (sec.length) l.splice(l.indexOf(sec[sec.length - 1]) + 1, 0, id);
  else if (g === 'spell') l.unshift(id);
  else l.push(id);
  return l;
}

// お気に入りを かえる（op: add・remove・up・down）。もどりち: { ok, list, full }
//   ok が false の ときは list は 今の まま（いっぱい・ない 技）
export function favApply(cur, id, op, learned = null) {
  let list = favClean(cur);
  if (typeof id !== 'string' || !ABILITIES[id]) return { ok: false, list };
  const i = list.indexOf(id);
  if (op === 'add') {
    if (i >= 0) return { ok: true, list };
    // 第120回 R10: 呪文・技 それぞれ 16こ。いっぱいの 時は その まとまりの 覚えて いない 技を すてる
    const g = favGroup(id);
    if (favCount(list, g) >= FAV_MAX && learned) list = list.filter((x) => favGroup(x) !== g || learned.has(x));
    if (favCount(list, g) >= FAV_MAX) return { ok: false, full: true, list: favClean(cur) };
    // 第120回 R10: おまかせの きまりで いちばん 近い 位置に（さいごに つけない）
    list = favInsert(list, id);
  } else if (op === 'remove') {
    if (i >= 0) list.splice(i, 1);
  } else if (op === 'up' || op === 'down') {
    const j = op === 'up' ? i - 1 : i + 1;
    if (i >= 0 && j >= 0 && j < list.length) [list[i], list[j]] = [list[j], list[i]];
  } else return { ok: false, list };
  return { ok: true, list };
}

// ───── 第114回 A1班: 職業ごとの セット ─────

// 前の セーブ・こわれた 値を なおす（何回 よんでも 同じ。人だけ。魔物の 仲間は お気に入りを 使わない）
//   今の お気に入りは 今の 職業の セット（16こを こえたら 前から 16こ）。favSets は ある 時だけ（ない 職業の 物は 消す）
export function favRepair(c) {
  if (!c || typeof c !== 'object' || c.species) return c;
  // 第120回 R10: 呪文・技 それぞれ 16こ まで（前の 合わせて 16こ の セーブは 減らない）
  if (c.favorites !== undefined) c.favorites = favCap(c.favorites);
  if (c.favSets !== undefined) {
    const src = c.favSets && typeof c.favSets === 'object' && !Array.isArray(c.favSets) ? c.favSets : {};
    const out = {};
    for (const [jid, list] of Object.entries(src)) {
      if (!Object.prototype.hasOwnProperty.call(JOBS, jid) || jid === c.job) continue;
      out[jid] = favCap(list);
    }
    if (Object.keys(out).length) c.favSets = out;
    else delete c.favSets;
  }
  return c;
}

// その 職業の セット（今の 職業なら c.favorites。まだ ない 時は null）
export function favSetOf(c, jobId) {
  if (!c) return null;
  if (jobId === c.job) return Array.isArray(c.favorites) ? c.favorites : null;
  const l = c.favSets?.[jobId];
  return Array.isArray(l) ? l : null;
}

// 転職: 前の 職業の セットを しまい、なる 職業の セットを 出す（まだ ない 時は recommend() で うめる）
//   stats.js の changeJob が c.job を かえた あとに よぶ。もどりち: おすすめで うめた か
export function favSwitchJob(c, fromJob, toJob, recommend) {
  if (!c || c.species || !toJob || fromJob === toJob) return false;
  const sets = c.favSets && typeof c.favSets === 'object' && !Array.isArray(c.favSets) ? c.favSets : {};
  if (fromJob && JOBS[fromJob]) sets[fromJob] = favCap(c.favorites);
  const had = Array.isArray(sets[toJob]);
  // 第120回 R10: おすすめで うめた セットは おまかせの ならび
  c.favorites = had ? favCap(sets[toJob]) : favAutoOrder(favCap(recommend ? recommend() : []));
  delete sets[toJob];
  if (Object.keys(sets).length) c.favSets = sets;
  else delete c.favSets;
  return !had;
}

// 上の 技（ids）を 覚えた: ぜんぶの セットで、同じ 系れつの 下の 技を その 技に 入れかえる（わくを 食わない）
//   上の 技が もう 入って いる セットでは 下の 技を 外す。もっと 上の 技が 入って いる セットは そのまま。
//   もどりち: かわった か
export function favLearned(c, ids) {
  if (!c || c.species || !Array.isArray(ids) || !ids.length) return false;
  const news = ids.filter((id) => typeof id === 'string' && ABILITIES[id]);
  if (!news.length) return false;
  let changed = false;
  const fix = (list) => {
    if (!Array.isArray(list) || !list.length) return list;
    // 第120回 R10: おまかせの ならびの ままの セットは、入れかえた 後も おまかせの ならびに
    const auto = favIsAuto(list);
    let mine = false;
    let out = list.slice();
    for (const h of news) {
      if (out.some((x) => skillSupersedes(x, h))) continue;
      const lows = out.filter((x) => skillSupersedes(h, x));
      if (!lows.length) continue;
      const at = out.indexOf(lows[0]);
      out = out.filter((x, i) => i === at || !lows.includes(x));
      const j = out.indexOf(lows[0]);
      if (out.includes(h)) out.splice(j, 1);
      else out[j] = h;
      changed = mine = true;
    }
    return auto && mine ? favAutoOrder(out) : out;
  };
  if (Array.isArray(c.favorites)) c.favorites = fix(c.favorites);
  if (c.favSets && typeof c.favSets === 'object') for (const k of Object.keys(c.favSets)) c.favSets[k] = fix(c.favSets[k]);
  return changed;
}

// 技の 強さに かける 職業の 得意（攻撃の 呪文は 魔力・回復は 回復魔力・ほかは ちから）
export function favStatMod(job, id) {
  const a = ABILITIES[id];
  const m = JOBS[job]?.mods || {};
  const t = a?.effect?.type;
  if (abilityRole(a) === 'heal' || ['heal', 'regen', 'revive', 'reviveAll'].includes(t) || a?.effect?.stat === 'heal') return m.heal || 1;
  if (t === 'magic' || a?.kind === 'spell' || a?.spellLike) return m.mag || 1;
  return m.str || 1;
}

// その 職業が 覚える 技か（learn の 表・その 職業の 技）
function jobOwns(job, id) {
  return ABILITIES[id]?.job === job || (JOBS[job]?.learn || []).some(([, x]) => x === id);
}

// おすすめ（はじめて なる 職業の セット）。learned: 覚えて いる 技
//   opts.usable(id): 戦いで 使える か（stats.js の battleAbilityOk）・opts.score(id): くらべる 強さ（職業レベルの 威力 こみ）
//   1. いちばん 強い 攻撃（1体・全体） 2. いちばん 強い 回復（1人・全員・生き返る） 3. その 職業の 技（覚えた じゅん）
//   4. 属性ごとに いちばん 強い 攻撃（弱点を つける ように） 5. のこりは 強い じゅんの 攻撃・回復（16こ まで）
//   どれも 系れつの いちばん 上だけ（skill-line.js）。強さが 同じ 時は MP の 少ない ほう
export function favRecommend(job, learned, { usable = null, score = null } = {}) {
  const pool0 = favClean(learned).filter((id) => {
    const a = ABILITIES[id];
    if (!a || a.kind === 'monster' || a.kind === 'bond' || a.fieldOnly || a.hidden || a.cmdOnly) return false;
    return usable ? usable(id) : true;
  });
  const pool = lineTops(pool0);
  const sc = score || ((id) => skillStdPower(id) * favStatMod(job, id));
  const pw = new Map(pool.map((id) => [id, sc(id)]));
  const strong = (ids) => ids.filter((id) => pw.get(id) > 0).sort((x, y) => pw.get(y) - pw.get(x) || (ABILITIES[x].mp || 0) - (ABILITIES[y].mp || 0));
  const out = [];
  const put = (id) => {
    if (id && out.length < FAV_MAX && !out.includes(id)) out.push(id);
  };
  const tab = (id) => effectTab(ABILITIES[id]);
  const atk = strong(pool.filter((id) => abilityRole(ABILITIES[id]) === 'dmg' && (tab(id) === 'one' || tab(id) === 'all')));
  const heals = strong(pool.filter((id) => tab(id) === 'heal'));
  // 1. 攻撃
  put(atk.find((id) => tab(id) === 'one'));
  put(atk.find((id) => tab(id) === 'all'));
  // 2. 回復
  const tgt = (id) => ABILITIES[id].target;
  put(heals.find((id) => tgt(id) === 'ally' || tgt(id) === 'self'));
  put(heals.find((id) => tgt(id) === 'allies'));
  put(heals.find((id) => tgt(id) === 'deadAlly'));
  // 3. その 職業の 技（覚えた じゅん）
  const learnOrder = (JOBS[job]?.learn || []).map(([, x]) => x);
  const own = pool.filter((id) => jobOwns(job, id)).sort((x, y) => (learnOrder.indexOf(x) + 1 || 99) - (learnOrder.indexOf(y) + 1 || 99));
  for (const id of own) put(id);
  // 4. 属性ごとの 攻撃
  for (const el of ELEMENT_ORDER) put(atk.find((id) => ABILITIES[id].effect?.element === el));
  // 5. のこり（攻撃と 回復を 強い じゅん）
  for (const id of strong([...atk, ...heals])) put(id);
  return out;
}
