// 第5部 第3章 第2幕の ボス「カゾエール」の しかけ「かぞえ歌」（土台は battle-c17.js。数は data/monsters-c17b.js の c17）
//
//   1. warn.first（その あと warn.every）回 動くと 数えはじめる（10）。1つの 番に count.step ずつ へって、0に なると 光る（全員に ダメージ。防御で しのげる）
//   2. 数えて いる 間に:
//      ・だれかが 技を 使う … 数が count.skill もどる（1つの 数の 間に 1人 1回）。歌・おたけびは count.cmd
//      ・命令「ちがう数を言う」… count.cmd もどる（何回でも）
//   3. ずれた 数の 合計（held）が count.need に なると、数が 分からなく なって 目を 回す（rest 回 休み・rested 倍）
//   ・held は 光った あとも のこる ＝ 1人だけ・技だけ・自動の 仲間だけでも、いつか 必ず 目を 回す
import { START, TICK, LIGHT, DIZZY, SAY } from './data/abilities-c17b.js';
import { ABILITIES } from './data/abilities.js';
import { bodyOf17, byN, freeAllies, live17, post, rest17, selfFx } from './battle-c17-kit.js';

export { SAY };
export const NUMS = ['さんじゅうご', 'はちじゅうはち', 'ひゃくまん', 'ななじゅうに', 'きゅうじゅうきゅう', 'にじゅうろく', 'よんひゃく', 'ろくじゅういち'];
const DIGIT = ['35', '88', '1000000', '72', '99', '26', '400', '61'];
// 歌・おたけび（大きな 声の 技）か
const LOUD = /歌|うた|おたけび|雄たけび|ほえ|遠ぼえ|大声|コーラス|ソング/;
export const loud17 = (id) => { const a = ABILITIES[id]; return !!a && (LOUD.test(a.name) || /song/i.test(a.effect?.type || '')); };
export const need17b = (cf) => byN(cf.count.need, cf.n) || 1;
const calls17b = (cf, st) => Math.max(1, Math.ceil((need17b(cf) - st.held) / cf.count.cmd)); // 「ちがう数を言う」なら あと 何回

// 数が n もどる。みんなで need まで ずらすと 目を 回す
function shift(b, ev, st, cf, n) {
  const g = bodyOf17(b);
  st.count = Math.min(10, st.count + n);
  st.held += n;
  ev.upd?.push(g);
  if (st.held < need17b(cf)) return false;
  Object.assign(st, { on: 0, count: 10, held: 0, by: [] });
  st.wins++;
  rest17(b, g, cf.rest);
  post(ev).push(`${g.name}「3…5…12…？わたしは、今、何番ですか？」目が、ぐるぐる回っている！`, '（数が、分からなくなった！大チャンスだ！）');
  ev.c17bLost = { id: g.id };
  return true;
}
function start(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push(`${c.name}は、指の数を、たしかめている。`); return; }
  Object.assign(st, { on: 1, count: 10, by: [] });
  ev.lines.push(`${c.name}「では、数えます。10…。」`, st.held ? '（さっきのずれが、まだ残っているぞ！「ちがう数を言う」で、もっとずらそう！）' : '（0で光る！技を使うと、数がずれる！「ちがう数を言う」と、もっとずれるぞ！）');
  ev.c17bStart = { id: c.id };
  ev.warn = true;
  ev.atbAfter = -cf.warn.wait;
  ev.upd.push(c);
}
function tick(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st?.on) { ev.lines.push(`${c.name}は、数を思い出している。`); return; }
  const list = [];
  for (let i = 0; i < cf.count.step && st.count > 1; i++) list.push(`${--st.count}…。`);
  st.by = [];
  ev.lines.push(`${c.name}「${list.join('') || '1…。'}」`, st.count <= 1 ? '（次は、0だ！光るぞ！防御でも、しのげる！）' : '（0になる前に、数をずらそう！）');
  ev.c17bTick = { id: c.id, n: st.count };
  ev.atbAfter = -cf.count.wait;
  ev.upd.push(c);
}
function light(b, c, ev, st, cf) {
  const ts = freeAllies(b), kept = ts.filter((t) => t.defending);
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'smash', actor: c.id, targets: ts.map((t) => t.id), side: 'enemy' };
  ev.lines.push(`${c.name}「0。…はい、まぶしいですよ。」ぴかーっ！`);
  for (const t of ts) b.physHit(c, t, { mult: cf.count?.light || 0.5, acc: 9 }, ev, 'phys');
  if (kept.length) post(ev).push('まぶしい！…でも、しのいだ！');
  if (st) {
    Object.assign(st, { on: 0, count: 10, by: [] });
    st.lights++;
    if (st.held) post(ev).push('（数のずれは、次に残っているぞ！もう少しだ！）');
  }
  ev.c17bLight = { id: c.id };
  ev.upd.push(c, ...ts);
}
const SPIN = ['「7…2…ひつじ…？」', '「えーと、えーと…。」', '「だれか、教えてください…。」'];
function dizzy(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (st) st.rest = Math.max(0, st.rest - 1);
  const on = st?.rest || 0;
  ev.lines.push(`${SPIN[on % SPIN.length]}${c.name}は、目が回って、ふらふらしている。`, on ? '（まだ、すきだらけだ！今のうちだ！）' : '「…はっ。もう一度、初めから数えます！」');
  if (on) ev.atbAfter = -(cf.restWait || 0);
  ev.c17Rest = { id: c.id, left: on };
  ev.upd.push(c);
}
function say(b, c, ev, st, cf) {
  selfFx(c, ev, 'ally');
  if (!live17(b) || !st.on) { c.defending = true; ev.lines.push(`${c.name}は、心の中で数を数えながら、身を守った。`); ev.upd.push(c); return; }
  const g = bodyOf17(b), i = b.rng.int(0, NUMS.length - 1), was = st.count;
  ev.fx.targets = [g.id];
  st.says++;
  c.defending = true; // 大きな 声を 出したら、すぐ 身を 守る
  const lost = shift(b, ev, st, cf, cf.count.cmd);
  ev.lines.push(`${c.name}「${NUMS[i]}！」`, lost ? `${g.name}「${DIGIT[i]}…？あれ？あれれ？」` : `${g.name}「${DIGIT[i]}…ちがいます！${Math.min(10, was + cf.count.cmd)}！」`);
  if (!lost) ev.c17bSay = { id: c.id, n: st.count, left: calls17b(cf, st) };
  ev.upd.push(c);
}
// 技を 使った あと（命令いがい）
function after(b, c, ev, st, cf) {
  if (c?.side !== 'ally' || !st.on || !live17(b) || st.rest || !ev.ability || ev.ability === SAY || c.kind === 'guest' || ['fizzle', 'attack'].includes(ev.fx?.type)) return;
  if (st.by.includes(c.id)) return;
  st.by.push(c.id);
  const big = loud17(ev.ability), g = bodyOf17(b);
  st.slips++;
  if (shift(b, ev, st, cf, big ? cf.count.cmd : cf.count.skill)) return;
  post(ev).push(big ? `${g.name}「いい歌ですね。…ええと、どこまで、数えましたか？」` : `${g.name}「${st.count}…あれ？今、${Math.max(1, st.count - 1)}でしたか？」`);
  ev.c17bSlip = { id: c.id, n: st.count, left: calls17b(cf, st), big };
}

export const KAZO_KIT = {
  rest: DIZZY, cmds: [SAY],
  init: () => ({ on: 0, count: 10, held: 0, by: [], says: 0, slips: 0, lights: 0 }),
  hello: () => ['カゾエール「10から、数えます。0で光ります。まぶしいので、ご注意ください！」', '（だれかが技を使うと、数がずれる！「ちがう数を言う」と、もっとずれるぞ！）'],
  tell: (b, st) => (st.on ? 'count17' : null),
  warn: () => START,
  next: (b, st) => (!st.on ? null : st.count <= 1 ? LIGHT : TICK),
  fx: { c17bStart: start, c17bTick: tick, c17bLight: light, c17bDizzy: dizzy, c17bSay: say },
  after,
  needs: (b, c, st) => (st.on ? SAY : null),
  clear: (b, st) => Object.assign(st, { on: 0, held: 0 }),
  down: () => ['指が、ぴたりと止まった。', '数え係は、みんなの顔を、ゆっくり見ている。'],
  // count17（今の 数。0 … 数えて いない）・held17／need17（ずれた 数）・left17（「ちがう数を言う」なら あと 何回）・slip17（ずれて いる。曲も 見る）
  pub: (b, st, cf, on) => ({ count17: on && st.on ? st.count : 0, held17: on ? st.held : 0, left17: calls17b(cf, st), need17: need17b(cf), slip17: on && st.on && st.held ? 1 : 0 }),
};
