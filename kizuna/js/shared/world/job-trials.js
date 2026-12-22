






import { TRIAL_HOOKS, TRIAL_KEEPER } from '../data/story-trials.js?v=a8f9a6908581';
import {
TRIALS, TRIAL_FLAG_TEXT, trialState, clearTrial, trialName, masterName, trialWords, titleFor, jobTopCap,
} from '../data/job-trials.js?v=a8f9a6908581';
import { JOBS, TIER_NAMES, JOB_MAX_LEVEL } from '../data/jobs.js?v=a8f9a6908581';
import { jobLabel } from '../job-label.js?v=a8f9a6908581';
import { breakText, breakCount } from '../job-bonus.js?v=a8f9a6908581';
import { startFixedBattle, battleSessions } from './battles.js?v=a8f9a6908581';
import { partyOf } from './party.js?v=a8f9a6908581';
import { setupTrialPhantom } from '../battle-trial.js?v=a8f9a6908581';

import { trialGiftSteps } from './gacha-r88.js?v=a8f9a6908581';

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

steps.push(...trialGiftSteps(c, TRIAL_KEEPER));
if (st.why === 'tier') {
const tier = JOBS[id]?.tier || 0;
steps.push(say(`${c.name}は今、${J}（${TIER_NAMES[tier]}）じゃな。\n試練は、超級職か伝説の職業でないと受けられぬ。`), say('上の職業を極めたら、また来るがよい。'));
return run.runSteps(steps);
}
if (st.all) {
const t = titleFor(id, st.lv, c);
steps.push(say(`${J}の試練は、全てこえたな。\n${t ? `「${t}」の名に、はじぬように。` : 'あとは、レベルを上げるだけじゃ。'}`));

steps.push(say(`今の職業突破は、\n${breakText(id, breakCount(id, c.jobs?.[id]))}`));
if (st.lv < st.cap) steps.push(say(`今はLv${st.lv}。Lv${st.cap}まで上げられるぞ。`));
return run.runSteps(steps);
}
const T = st.next;
if (st.why === 'story') {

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

const p = partyOf(run.world, run.init);
const fam = (p?.members.length || 1) > 1;
steps.push(
say(`${c.name}よ。${trialName(id, T.n, c)}を受けるか？`),
say(`試練は、${masterName(id, c)}のまぼろしとの戦い。\nまぼろしは、${J}の技を使ってくるぞ。\n勝てば、${J}の職業レベルの上限がLv${T.cap}になる。`),
say('上限を超えたぶんは技を覚えぬが、\nレベルが上がるたびに、職業レベルのボーナスが増えるぞ。'),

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


function gatherFamily(run) {
const w = run.world;
for (const m of battleSessions(w, run.init)) {
if (m === run.init || run.parts.includes(m)) continue;
run.parts.push(m);
m.busy = 'script';
m.runId = run.id;
}
}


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

if (r) lines.push(note(`${jobLabel(id, c)}の職業突破！\n${breakText(id, r.trial.n)}\n（${jobLabel(id, c)}の技は、どの職業で使っても強い）`));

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
