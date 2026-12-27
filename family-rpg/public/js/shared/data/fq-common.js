// お仕事いらい板の たのまれごとで 使う どうぐ（第39回 C の sidequests-family.js から 分けた。第41回）
// ・職業の 系統（jobLine）・その 系統の 人（lineMember）・いない 時の ヒント（need）・乗り物を もらう（vehicleSteps）
// ・sidequests-family.js（はじめの 5つ）と sidequests-work.js（第41回の 6つ）の どちらも ここを 使う
import { JOBS, jobAncestry, JOB_MAX_LEVEL } from './jobs.js';
import { FAMILY_VEHICLES } from './vehicles-family.js';
// 第6章 Step 6: ぜんまい馬（vehicles-tokei.js）も おなじ 形で わたせる
import { TOKEI_VEHICLES } from './vehicles-tokei.js';
import { SIDE_VEHICLES } from './vehicles-side.js';

export const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
export const N = (...lines) => lines.map((l) => ['say', null, l]);

// ───────────── 職業の 系統 ─────────────
// roots の どれかから 転職で つながる 職業（roots も 入る。新しい 職業が ふえても 合う）
const lineCache = new Map();
export function jobLine(roots) {
  const key = roots.join(',');
  if (lineCache.has(key)) return lineCache.get(key);
  const set = new Set();
  for (const id of Object.keys(JOBS)) if (roots.some((r) => jobAncestry(id).has(r))) set.add(id);
  lineCache.set(key, set);
  return set;
}
// 系統の 職業の 名前（基本職 → 上級職 → 超級職 → その先 の じゅん）
export function jobLineNames(roots) {
  return [...jobLine(roots)].sort((a, b) => (JOBS[a].tier || 0) - (JOBS[b].tier || 0)).map((id) => JOBS[id].name);
}
// その 人が その 系統の 人か（職業クエスト 2.0: 今 その 系統の 職業 か、系統の 職業の どれかを マスター 済み）
export function inLine(c, roots) {
  if (!c || c.species) return false;
  const line = jobLine(roots);
  if (line.has(c.job)) return true;
  return Object.keys(c.jobs || {}).some((j) => line.has(j) && (c.jobs[j]?.lv || 0) >= JOB_MAX_LEVEL);
}
// chars … いっしょに 戦う 人の キャラ。その 系統の 人（魔物の 仲間は 職業が ないので 数えない）
//   職業クエスト 2.0（docs/plan-job-quests-v2.md の 1-2）: マスター した 人も 数える（今の 職業で なくて よい）。今 その 系統の 人を 先に
export function lineMember(chars, roots) {
  const list = (chars || []).filter(Boolean);
  const line = jobLine(roots);
  return list.find((c) => !c.species && line.has(c.job)) || list.find((c) => inLine(c, roots)) || null;
}
export function partyHasLine(chars, roots) {
  return !!lineMember(chars, roots);
}
const partyOfCtx = (x) => (x.partyChars ? x.partyChars() : [x.c].filter(Boolean));
export const proOf = (x, q) => lineMember(partyOfCtx(x), q.roots);

// いない 時の ヒント（系統の 名前は 4つまで）
export function needText(q) {
  const names = jobLineNames(q.roots);
  const list = names.slice(0, 4).join('・') + (names.length > 4 ? ' など' : '');
  return [`${q.job}の人が、パーティーにいてくれたら…。`, `（${list}の人か、マスターした人と、一緒に来よう。\n酒場の仲間や、家族の仲間でもいいよ）`];
}
export const need = (q) => N(...needText(q));

// 乗り物を もらう（パーティーの みんな。もう 持っていたら そのまま）。第6章クリアの ぜんまい馬（'zenmai_horse'）も
export function vehicleSteps(id) {
  const v = FAMILY_VEHICLES[id] || TOKEI_VEHICLES[id] || SIDE_VEHICLES[id];
  return [
    ['call', (run) => {
      for (const m of run.everyone) {
        const c = m.char;
        if (!Array.isArray(c.vehicles)) c.vehicles = [];
        if (!c.vehicles.includes(id)) c.vehicles.push(id);
      }
      run.world.markDirty();
      run.say(`${run.who()}は${v.name}をもらった！\n（メニューの「乗り物」で、走る時に乗れる）`);
    }],
    ['sfx', 'key'],
  ];
}

// クエストの 画面の どうぐ（いくつ すんだか・まだの 1つめ）
export const cnt = (f, list) => list.filter((k) => f(k)).length;
export const firstMissing = (f, list) => list.findIndex((k) => !f(k));

// まちがえたら もう一度 きく 選たく（まちがえた 答えは 次から へる ので、読まずに おしても 終わる。第140回 A班）
//   opts … [文字] / bodies … 正しい 答えは 台本、まちがいは { no: 台本 }
export function askAgain(q, opts, bodies) {
  const left = opts.map((_, i) => i);
  const ask = (ids) => ['choice', q, ids.map((i) => opts[i]), ids.map((i) => (bodies[i].no ? [...bodies[i].no, ['call', (run) => run.runSteps([ask(ids.filter((k) => k !== i))])]] : bodies[i]))];
  return ask(left);
}
