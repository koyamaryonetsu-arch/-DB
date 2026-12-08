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
import { ABILITIES, abilityRole, ELEMENT_ORDER } from './data/abilities.js?v=52700770c539';
import { JOBS } from './data/jobs.js?v=52700770c539';
import { skillStdPower } from './skill-sort.js?v=52700770c539';
import { effectTab } from './skill-tabs.js?v=52700770c539';
import { skillSupersedes, lineTops } from './skill-line.js?v=52700770c539';

export const FAV_MAX = 16;

// いっぱいの ときの 知らせ（画面と サーバーで おなじ）
export const FAV_FULL_TEXT = `お気に入りは1つの職業で${FAV_MAX}個まで。「お気に入り」のタブで、使わない技を外してから入れよう。`;

// 今の お気に入り（ある 技だけ・かさならない）
export function favClean(cur) {
  const out = [];
  for (const x of Array.isArray(cur) ? cur : []) if (typeof x === 'string' && ABILITIES[x] && !out.includes(x)) out.push(x);
  return out;
}

// これ以上 入れられないか（learned: 覚えている 技の Set。あれば 覚えていない 技は 数えない）
export function favFull(cur, learned = null) {
  const list = favClean(cur);
  return (learned ? list.filter((x) => learned.has(x)) : list).length >= FAV_MAX;
}

// お気に入りを かえる（op: add・remove・up・down）。もどりち: { ok, list, full }
//   ok が false の ときは list は 今の まま（いっぱい・ない 技）
export function favApply(cur, id, op, learned = null) {
  let list = favClean(cur);
  if (typeof id !== 'string' || !ABILITIES[id]) return { ok: false, list };
  const i = list.indexOf(id);
  if (op === 'add') {
    if (i >= 0) return { ok: true, list };
    if (list.length >= FAV_MAX && learned) list = list.filter((x) => learned.has(x));
    if (list.length >= FAV_MAX) return { ok: false, full: true, list: favClean(cur) };
    list.push(id);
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
  if (c.favorites !== undefined) c.favorites = favClean(c.favorites).slice(0, FAV_MAX);
  if (c.favSets !== undefined) {
    const src = c.favSets && typeof c.favSets === 'object' && !Array.isArray(c.favSets) ? c.favSets : {};
    const out = {};
    for (const [jid, list] of Object.entries(src)) {
      if (!Object.prototype.hasOwnProperty.call(JOBS, jid) || jid === c.job) continue;
      out[jid] = favClean(list).slice(0, FAV_MAX);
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
  if (fromJob && JOBS[fromJob]) sets[fromJob] = favClean(c.favorites).slice(0, FAV_MAX);
  const had = Array.isArray(sets[toJob]);
  c.favorites = had ? favClean(sets[toJob]).slice(0, FAV_MAX) : favClean(recommend ? recommend() : []).slice(0, FAV_MAX);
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
      changed = true;
    }
    return out;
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
//   opts.usable(id): 戦いで 使える か（stats.js の battleAbilityOk）・opts.score(id): くらべる 強さ（転職の ペナルティ こみ）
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
