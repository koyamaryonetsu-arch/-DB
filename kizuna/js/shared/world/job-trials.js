// 第38回 B: 職業の試練（ルミナの町の 星の神殿の「試練の番人」。だいほんは data/story-trials.js、きまりは data/job-trials.js）
// ・超級職・伝説の職業で、今の 職業の「〇〇の一の試練」（Lv10 から）・「〇〇の二の試練」（Lv15 から）・
//   「〇〇の三の試練」（Lv20 から。第6章クリアの あと。第65回 D1）を 受けられる
// ・師しょうのまぼろしと 戦う → 勝つと 上限が 15・20・25 に
//   第118回 K6: 前の「1. 修行（技を 30回・60回 使って 勝つ）」の 段は なくした。受けられる 人は 番人に 話すと すぐ 戦える
// ・ひとりずつ（自分の 職業）。師しょうのまぼろしの 戦いには、そばに いる 家族も 入る（とちゅうから かけつけても よい）。
//   勝っても 上限が 上がるのは 試練を 受けた 人だけ。負けても お金は へらない（その場で 立ち上がる）
import { TRIAL_HOOKS, TRIAL_KEEPER } from '../data/story-trials.js?v=02dbed481f9d';
import {
  TRIALS, TRIAL_FLAG_TEXT, trialState, clearTrial, trialName, masterName, trialWords, titleFor, jobTopCap,
} from '../data/job-trials.js?v=02dbed481f9d';
import { JOBS, TIER_NAMES, JOB_MAX_LEVEL } from '../data/jobs.js?v=02dbed481f9d';
import { jobLabel } from '../job-label.js?v=02dbed481f9d';
import { breakText, breakCount } from '../job-bonus.js?v=02dbed481f9d';
import { startFixedBattle, battleSessions } from './battles.js?v=02dbed481f9d';
import { partyOf } from './party.js?v=02dbed481f9d';
import { setupTrialPhantom } from '../battle-trial.js?v=02dbed481f9d';
// 第88回 G4班: 試練の ごほうび（world/gacha-r88.js）
import { trialGiftSteps } from './gacha-r88.js?v=02dbed481f9d';

const say = (text) => ['say', TRIAL_KEEPER, text];
const note = (text) => ['say', null, text];

async function flushOk(run) {
  const r = await run.flush();
  if (r.aborted) {
    run.abort();
    return false;
  }
  return true;
}

// ───────────── 試練の番人 ─────────────
export async function keeperTalk(run) {
  const c = run.init.char;
  const id = c.job;
  const st = trialState(c, id);
  const J = jobLabel(id, c);
  const steps = [];
  if (!c.flags?.trial_seen) {
    steps.push(
      say('わしは試練の番人。\n超級職より上の者に、職業の試練をさずけておる。'),
      say(`試練を越えると、職業レベルを${JOB_MAX_LEVEL}より上に上げられる。\n${TRIALS.map((T) => `${T.name}でLv${T.cap}`).join('、')}までじゃ。`),
      say('ただし、新しい技は覚えぬ。\nレベルが上がるたびに、その職業の得意な強さが\n少しずつのびるだけじゃ。'),
      say('それに、試練を越えるたびに職業突破じゃ。\nその職業の技が強くなり、ほかの職業の時も\nボーナスがよく効くようになるぞ。'),
    );
    c.flags.trial_seen = true;
  }
  // 第88回 G4班: もう 一の試練を こえて いる 人に、作品の ごほうび（works.js の trialGift。world/gacha-r88.js）
  steps.push(...trialGiftSteps(c, TRIAL_KEEPER));
  if (st.why === 'tier') {
    const tier = JOBS[id]?.tier || 0;
    steps.push(say(`${c.name}は今、${J}（${TIER_NAMES[tier]}）じゃな。\n試練は、超級職か伝説の職業でないと受けられぬ。`), say('上の職業を極めたら、また来るがよい。'));
    return run.runSteps(steps);
  }
  if (st.all) {
    const t = titleFor(id, st.lv, c);
    steps.push(say(`${J}の試練は、全てこえたな。\n${t ? `「${t}」の名に、はじぬように。` : 'あとは、レベルを上げるだけじゃ。'}`));
    // 第133回 G2: 職業突破の 恩恵
    steps.push(say(`今の職業突破は、\n${breakText(id, breakCount(id, c.jobs?.[id]))}`));
    if (st.lv < st.cap) steps.push(say(`今はLv${st.lv}。Lv${st.cap}まで上げられるぞ。`));
    return run.runSteps(steps);
  }
  const T = st.next;
  if (st.why === 'story') {
    // 第65回 D1: 三の試練は 物語の しるし（第6章クリア）が いる
    steps.push(
      say(`${trialName(id, T.n, c)}の相手は、とても強いまぼろしじゃ。\n強さは、Lv${T.lv}くらいの者と同じくらいある。`),
      say(`${TRIAL_FLAG_TEXT[T.flag] || 'もっと旅をして'}から、受けに来るがよい。`),
    );
    return run.runSteps(steps);
  }
  if (!st.canTake) {
    steps.push(say(`${trialName(id, T.n, c)}は、${J}の職業レベルが\n${T.needLv}になったら受けられる。（今はLv${st.lv}）`), say('もっと戦って、鍛えてくるがよい。'));
    return run.runSteps(steps);
  }
  // 第118回 K6: 修行の 段は なくした。受けられる 人は すぐ 師匠のまぼろしと 戦える
  const p = partyOf(run.world, run.init);
  const fam = (p?.members.length || 1) > 1;
  steps.push(
    say(`${c.name}よ。${trialName(id, T.n, c)}を受けるか？`),
    say(`試練は、${masterName(id, c)}のまぼろしとの戦い。\nまぼろしは、${J}の技を使ってくるぞ。\n勝てば、${J}の職業レベルの上限がLv${T.cap}になる。`),
    say('上限を超えたぶんは技を覚えぬが、\nレベルが上がるたびに、職業レベルのボーナスが増えるぞ。'),
    // 第133回 G2: 職業突破の 恩恵（今 → 越えたら）
    say(`それに、越えると職業突破じゃ。\n${breakText(id, T.n)}${T.n > 1 ? `\n（今は${breakText(id, T.n - 1)}）` : ''}`),
    say(`${masterName(id, c)}は、よくこう言っておった。\n「${trialWords(id, c)}」`),
    say(`強さは、Lv${T.lv}くらいの者と同じくらいじゃ。\n負けても、お金はへらぬ。${fam ? '\nそばにいる家族も、一緒に戦えるぞ。' : ''}`),
    ['choice', '師匠のまぼろしと戦う？', ['戦う', 'やめる'], [
      [['call', (r) => trialBattle(r, id, T.n)]],
      [say('準備ができたら、また来るがよい。')],
    ]],
  );
  return run.runSteps(steps);
}

// とちゅうで かけつけた 家族（戦いの あとで だいほんの 外に のこった 人）を だいほんに 入れる（world/arena.js と おなじ）
function adopt(run) {
  const w = run.world;
  const p = partyOf(w, run.init);
  for (const sid of p?.members || []) {
    const m = w.sessions.get(sid);
    if (!m || run.parts.includes(m) || m.busy !== 'script' || (m.runId && w.runs.has(m.runId))) continue;
    run.parts.push(m);
    m.runId = run.id;
  }
}

// そばに いる 家族（ふつうの 戦いと おなじ きょり。ほかの ことを していない 人）を だいほんに 入れる
function gatherFamily(run) {
  const w = run.world;
  for (const m of battleSessions(w, run.init)) {
    if (m === run.init || run.parts.includes(m)) continue;
    run.parts.push(m);
    m.busy = 'script';
    m.runId = run.id;
  }
}

// 師しょうのまぼろしとの 戦い
export async function trialBattle(run, id, n) {
  const w = run.world;
  const c = run.init.char;
  const T = TRIALS[n - 1];
  gatherFamily(run);
  const others = run.everyone.filter((m) => m !== run.init).map((m) => m.char.name);
  run.batch.push(['sfx', 'encounter']);
  if (others.length) run.batch.push(note(`${others.join('と')}も、一緒に戦ってくれる！`));
  if (!(await flushOk(run))) return;
  const res = await startFixedBattle(w, run.init, run.everyone, T.enc, { setup: (b) => setupTrialPhantom(b, { job: id, n, who: c }) });
  adopt(run);
  if (res === 'win') {
    const r = clearTrial(c, id);
    w.sendSelf(run.init);
    w.markDirty();
    const lines = [['sfx', 'win'], note(`${c.name}は、${trialName(id, n, c)}を越えた！`)];
    if (r) lines.push(note(`${jobLabel(id, c)}の職業レベルの上限が、Lv${r.cap}になった！`));
    // 第133回 G2: 職業突破の 恩恵（技の 強さ・いつも 効く 率）
    if (r) lines.push(note(`${jobLabel(id, c)}の職業突破！\n${breakText(id, r.trial.n)}\n（${jobLabel(id, c)}の技は、どの職業で使っても強い）`));
    // 第88回 G4班: 一の試練の ごほうび（works.js の trialGift）
    lines.push(...trialGiftSteps(c, TRIAL_KEEPER));
    lines.push(say(`見事じゃ。${masterName(id, c)}も、\nきっと、喜んでおるじゃろう。`));
    if (r && r.cap < jobTopCap(id)) lines.push(say(`職業レベルが${r.cap}になったら、\n次の試練を受けに来るがよい。`));
    else lines.push(say(`これで${jobLabel(id, c)}の試練は、全てこえた。\nLv${r?.cap || jobTopCap(id)}をめざして、鍛えるがよい。`));
    w.saveNow?.({ urgent: true });
    return run.runSteps(lines);
  }
  if (res === 'lose') {
    return run.runSteps([
      note('気がつくと、神殿で倒れていた…。\n（お金はへっていない。HPとMPはもどった）'),
      say('まぼろしとはいえ、師匠の力は本物じゃ。\n強くなって、また来るがよい。'),
    ]);
  }
  return run.runSteps([say('戦いが止まったようじゃな。\nまた来るがよい。')]);
}

Object.assign(TRIAL_HOOKS, { keeper: keeperTalk });
