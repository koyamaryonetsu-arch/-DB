// 家族の パーティーで 戦って、魔物が 仲間に なりたがった とき: 戦いに 出ていた 家族 みんなに、ひとりずつ べつべつに きく
//
// ・なつかれた 人（今の しくみ: 戦いに 出ていた リーダー。いなければ 魔物に ふれた 人）は 今の まま、その 場で
//   （パーティー → 馬車 → 酒場の じゅん。world.js の offerBefriend・scripts.js の 'befriend'）
// ・ほかの 人には、戦いが おわった 時に ならび（下の befriendWait）へ 入れて、その 人の 手が あいた 時に きく。
//   なつかれた 人の 答えは 待たない・答えにも よらない（「いいえ」でも、切れても、ほかの 人は えらべる）
//   （家族の 声 2026-12-28「誘われた側は、魔物を仲間にするかしないか選べるようにして」「1人ずつ別々に選べるようにして」）
//   - 「はい」なら その 人の 酒場に 入る（パーティー・馬車は かえない。レベルは befriendLevel()・名前は その 人の 仲間と かさならない もの・＋値なし）。
//     「いいえ」なら 入らない。酒場が いっぱい（ROSTER_MAX）なら、ふだんと 同じ「どうする？」の まど（第131回 M）
//   - 戦いに 出ていた 人 … 戦いの おわりの ctx.sids（とちゅうから かけつけた 人・馬車に 乗った 人・
//     通信が とぎれて オートで 戦っていた 人も）。同じ パーティーでも 戦いに 出ていない 人・オフラインの 人には きかない
//   - 家族の キャラの「うつし」（サポートの 仲間）は 入れない（その 人は 遊んでいない。ひとりの 時と 同じに するため）
// ・今 いない 人には、つぎに 入った ときに きく
// ・c.tavernNews … 前の 版が のこした「酒場に 来た」知らせと、家族の おくり物（world/gift.js）。つぎに 入った ときに 出す（world.js の takeTavernNews）
import { MONSTERS } from '../data/monsters.js';
import { ensureCompanions, addMonsterCompanion } from './party.js';
import { MONSTER_FRIENDS, ROSTER_MAX } from '../data/companions.js';
import { isFdRunMap } from '../data/family-dungeon.js';
import { befriendFullSteps } from './farewell.js';
import { inPrep } from './fd-kit.js';
import { sceneOn } from './qv-scenes.js';
// 第50回 N6: 家族から もらった 道具の 知らせも 同じ 所に のこす（world/gift.js）
import { giftNewsText } from './gift.js';

// 戦いに 出ていた 家族（人）の キャラの id（受け取る 人を のぞく。同じ キャラは 1回）
export function befriendShare(sessions, receiver) {
  const out = [];
  for (const m of sessions || []) {
    const id = m?.charId;
    if (!id || m === receiver || id === receiver?.charId || out.includes(id)) continue;
    out.push(id);
  }
  return out;
}

// 知らせの 文
export function tavernNewsText(n) {
  if (n?.gift) return giftNewsText(n);
  const sp = MONSTERS[n?.species]?.name || '魔物';
  const who = String(n?.who || '');
  if (n?.full) return `${sp}が${who}の仲間にもなりたそうだったが、\n酒場がいっぱいで入れなかった…\n（酒場でだれかと別れると入れるよ）`;
  const name = String(n?.name || sp);
  return `${name}が、ルミナの町の酒場で待っている！\n（${n?.from ? `${n.from}と一緒に戦った` : ''}${sp}が、${who}の仲間にもなった）`;
}

// 魔物が 仲間に なりたがった 戦いの おわり（battles.js の finishBattle から 1回だけ）: ほかの 家族の ならびに 入れる
//   s … なつかれた 人（まどの「〇〇と一緒に」の 名前）。もどりち: きく 人の キャラの id
export function shareBefriend(world, s, species, level, share) {
  const asked = [];
  for (const id of Array.isArray(share) ? share : []) {
    const c = world.data.characters[id];
    if (c && c !== s?.char && queueBefriendWait(c, species, level, s?.char?.name || '')) asked.push(id);
  }
  if (asked.length) world.markDirty();
  return asked;
}

// だれかが 仲間に した: 一緒に いる 家族へ 短い 知らせ
export function tellBefriended(world, s, text) {
  for (const id of world.parties.get(s.partyId)?.members || []) {
    const m = world.sessions.get(id);
    if (m && m !== s) world.send(m, { t: 'toast', text: `${s.char.name}が、${text}仲間にした！`, afterBattle: true });
  }
}

// のこっている 知らせを 文に して けす（入った とき・つなぎなおした とき）
export function takeTavernNews(c) {
  if (!c || c.tavernNews === undefined) return [];
  const list = Array.isArray(c.tavernNews) ? c.tavernNews : [];
  delete c.tavernNews;
  return list.filter((n) => n && typeof n === 'object').map(tavernNewsText);
}

// ───────────── 一緒に 戦った 家族に、ひとりずつ きく（第131回 M: 酒場が いっぱいの 人 → 今は みんな）─────────────
// ・c.befriendWait … まっている 魔物の ならび（{ id, species, level, from }。BEFRIEND_WAIT_MAX まで。キャラと いっしょに のこる）
// ・その 人の 手が あいたら（台本・戦い・けっかの まどが ない 時。world.js の tick → checkBefriendWait）、その 人だけに まどを 出す
//   1ぴき … ふだんと 同じ「はい／いいえ」（world.js の offerBefriend）。2ひき 以上 … まどを 何まいも 出さず、1つの 一らんで えらぶ（pickWaiting）
// ・えらび おわる（仲間に した・いいえ・やめる）まで ならびから けさない（scripts.js の 'befriend' → dropBefriendWait）。
//   とちゅうで 通信が 切れても、つぎに 入った 時に また きく
// ・えらんで いる 間に 家族の 戦い・物語・移動が 始まったら、まどを とじて いっしょに 行き、あとで また きく（askLetGo）
export const BEFRIEND_WAIT_MAX = 30; // 1つ 80字くらい（いっぱいでも 3KB たらず）

const waitOk = (w) => w && typeof w === 'object' && typeof w.id === 'string' && !!MONSTERS[w.species] && !!MONSTER_FRIENDS[w.species];

export function befriendWaitList(c) {
  return Array.isArray(c?.befriendWait) ? c.befriendWait.filter(waitOk) : [];
}

export function queueBefriendWait(c, species, level, from) {
  if (!c || !MONSTERS[species] || !MONSTER_FRIENDS[species]) return false;
  const id = 'w' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  c.befriendWait = [...befriendWaitList(c), { id, species, level: lv, from: String(from || '') }].slice(-BEFRIEND_WAIT_MAX);
  return true;
}

export function dropBefriendWait(c, id) {
  if (!c || c.befriendWait === undefined) return;
  const list = befriendWaitList(c).filter((w) => w.id !== id);
  if (list.length) c.befriendWait = list;
  else delete c.befriendWait;
}

// 手が あいて いれば、まっている 魔物の まどを 出す（world.js の tick から）
//   空の 上・家族ダンジョンの 準備と 冒険の 中・遊びの 場面（qv-scenes）・モンスター闘技場の 対戦の 間は 出さない。終わった あとに
//   画面だけの 窓（メニュー・装備・地図・チャット など）が 開いて いるかは、サーバーから 見えない。だから 画面に「手が あいたら 教えて」と
//   たのみ（calmAsk）、返事（calm）が 来てから 出す（client/calm.js。知らない 前の 画面には すぐ 出す）
const CALM_MS = 5000; // 返事が ない 時に もう 一度 たのむ まで
export function checkBefriendWait(world, s, calm = false) {
  if (!s?.char || s.char.befriendWait === undefined) return false;
  if (!world.sessions.has(s.id) || !s.inWorld || s.busy || s.away || s.flying || s.battleId || s.prac || (s.reading && s.invuln > 0)) return false;
  if (isFdRunMap(s.map) || inPrep(world, s) || s.monLive || s.monArenaGo || sceneOn(world, s)) return false;
  const list = befriendWaitList(s.char);
  if (!list.length) {
    delete s.char.befriendWait;
    return false;
  }
  if (s.conn?.calm && !calm) {
    const now = world.now();
    if (!(s.calmAt > now - CALM_MS)) { s.calmAt = now; world.send(s, { t: 'calmAsk' }); }
    return false;
  }
  s.calmAt = 0;
  const w = list[0];
  if (list.length > 1) world.offerWaiting(s, list.length);
  else world.offerBefriend(s, w.species, w.level, null, { wait: w.id, from: w.from });
  return !!s.busy;
}

// まって いる 魔物が 2ひき 以上: 1つの 一らんから えらぶ（台本の ['call', pickWaiting]）
export async function pickWaiting(run) {
  const w = run.world, s = run.init, c = s.char;
  let done = ''; // 前に えらんだ 魔物の ことば（まどの 上に。1ぴきごとに 文の まどを 出さない）
  while (!run.aborted) {
    const list = befriendWaitList(c);
    if (!list.length) break;
    const names = list.map((x) => MONSTERS[x.species].name);
    const all = list.length > 1 && ROSTER_MAX - ensureCompanions(c).companions.length >= list.length;
    // 「みんな」は、1ぴき えらんだ あとは 下へ（続けて 押して しまっても、かってに 全部 入らない）
    const top = all && !done ? 1 : 0;
    const labels = list.length === 1 ? ['はい', 'いいえ'] : [...(top ? ['みんな仲間にする'] : []), ...names, ...(all && !top ? ['残りもみんな仲間にする'] : []), done ? '残りは断る' : 'みんな断る'];
    const every = all ? (top ? 0 : names.length) : -1;
    const i = await ask(run, `${done}${list.length > 1 ? 'どの魔物を仲間にする？' : `${names[0]}を仲間にしてあげますか？`}`, labels);
    if (i === null) return;
    done = '';
    if (i === labels.length - 1) {
      if (list.length > 1 && (await ask(run, `本当に、${list.length}ひきとも断る？`, ['もどる', '断る'])) !== 1) continue;
      for (const x of list) dropBefriendWait(c, x.id);
      run.say(`${list.length > 1 ? '魔物たち' : names[0]}はさびしそうに去っていった…`);
      break;
    }
    const got = [];
    let sp = '';
    for (const x of i === every ? list : [list[i - top]]) {
      const r = addMonsterCompanion(w, s, x.species, x.level, '__tavern');
      if (r.ok) {
        dropBefriendWait(c, x.id);
        got.push(r.name);
        sp = MONSTERS[x.species].name;
        continue;
      }
      // 酒場が いっぱい: ふだんと 同じ「どうする？」（world/farewell.js）
      run.meta.ask = false;
      const id = `p${x.id}`;
      s.befriendOffer = { id, species: x.species, level: x.level, wait: x.id };
      await run.runSteps(befriendFullSteps(c, id, MONSTERS[x.species].name));
      if (run.aborted) return;
      run.meta.ask = true;
    }
    if (!got.length) continue;
    run.batch.push(['sfx', 'join']);
    w.sendSelf(s);
    w.markDirty();
    tellBefriended(w, s, got.length > 1 ? `魔物を${got.length}ひき` : `${sp}を`);
    if (befriendWaitList(c).length) done = `${got[0]}が仲間になった！\n`;
    else run.say(`${got.length > 3 ? `${got.length}ひきの魔物` : got.join('と')}が仲間になった！\nルミナの町の酒場で待っている。`);
  }
}
async function ask(run, question, labels) {
  let pick = null;
  await run.runSteps([['choice', question, labels, labels.map((_, i) => [['call', () => { pick = i; }]])]]);
  return run.aborted ? null : pick;
}
