// 第5部 第3章 第3幕の ボス「ツマミーア」の しかけ「おとどけ」（土台は battle-c17.js。数は data/monsters-c17c.js の c17）
//
//   1. warn.first（その あと warn.every）回 動くと、1人を つまみ上げる（held。その 人は 動けない ＝ status.rift の kind 'c17claw'。札「荷物　4」）
//   2. だれか 1人が 命令「名前をよぶ」… 手が すべって、自分の 荷物が 頭に 落ちる（rest 回 休み・rested 倍）
//      よばない まま つぎの 番に なると、ぽいっ（最大HP の drop 倍。たおれない）
//   ・よべる 人が いない（1人で 戦う・ほかの 人が 動けない）時は、相棒が ほえて よぶ ＝ 必ず もどれる
//   ・いっしょに 遊ぶ 人が いる 時、自動の 仲間は 1回 待つ（人が よべる ように）
import { CLAWED, DROP, HEAVY17, CALL } from './data/abilities-c17c.js';
import { NO_REACH, TRAP_KINDS, trap } from './battle-earth.js';
import { palName } from './battle-c16bc.js';
import { bodyOf17, confNow, freeAllies, live17, people17, post, rest17, selfFx } from './battle-c17-kit.js';

export { CALL };
export const CLAW_KIND = 'c17claw';
export const CALL_ON = {}; // ほかの ボスの「名前をよぶ」（ゼロバン。battle-c17d.js が 足す）
export const heldOf = (b) => (b?.c17?.kind === 'claw' && b.c17.who ? b.get(b.c17.who) : null);
export const orderOf = (b, c) => b.allies.filter((a) => a.kind !== 'guest').findIndex((a) => a.id === c?.id) + 1;
// t の 名前を よべる 人（動ける・ゲストでは ない）
export const callers = (b, t) => people17(b).filter((a) => a.id !== t?.id && !a.status.sleep && !a.status.paralyze && !a.status.prison && !a.status.okashi);

const TEXT = {
  name: 'つめの中',
  turn(b, c, ev) {
    ev.name = TEXT.name;
    ev.fx = { type: 'n1RiftTurn', actor: c.id, kind: CLAW_KIND };
    if (heldOf(b)?.id !== c.id) { freeOne(c); ev.upd.push(c); return; }
    if (!callers(b, c).length) { roar(b, c, ev); return; }
    ev.lines.push(`${c.name}は、つめの中で、足をぱたぱたさせている！（「名前をよぶ」で、助けよう！）`);
    ev.upd.push(c);
  },
  reach: (t) => [`${t.name}には、手が届かない…！「名前をよぶ」で、助けよう！`],
  free: (x) => `${x.name}は、ふわりと、地面に下りた！`,
};
const freeOne = (t) => { if (t?.status?.rift?.kind === CLAW_KIND) delete t.status.rift; };

// 手が すべる → 荷物が 頭に 落ちる
function slipHand(b, ev, st, cf) {
  const g = bodyOf17(b), t = heldOf(b);
  freeOne(t);
  if (t && !t.ready && !t.queued) t.atb = Math.max(t.atb, 60);
  st.who = null;
  st.wins++;
  rest17(b, g, cf.rest);
  post(ev).push(`${g.name}「えっ、荷物に、お名前が！？」つるっ！`, 'ごちん！自分の荷物が、頭に落ちてきた！大チャンス！');
  ev.c17cSlip = { id: g.id, who: t?.id };
  ev.upd?.push(g, ...(t ? [t] : []));
}
// よべる 人が いない 時: 相棒が よぶ
function roar(b, t, ev) {
  const st = b.c17;
  ev.lines.push(`${palName(b)}「ぐおおおん！」${t.name}を、大きな声でよんだ！`);
  st.roars++;
  ev.fxAs = CALL;
  slipHand(b, ev, st, confNow(b));
}

function pinch(b, c, ev, st, cf) {
  selfFx(c, ev);
  const all = st && !st.won ? people17(b) : [], ts = all.filter((t) => t.id !== st.last), t = all.length ? b.rng.pick(ts.length ? ts : all) : null;
  if (!t) { ev.lines.push(`${c.name}は、荷物の札を、たしかめている。`); return; }
  ev.fx.targets = [t.id];
  const n = ev.lines.length;
  trap(b, t, c, CLAW_KIND, ev, 9);
  ev.lines.length = n; // 地われの 文は 使わない
  Object.assign(st, { who: t.id, last: t.id, waited: [] });
  st.pinches++;
  ev.lines.push(`ひょいっ！${t.name}が、つまみ上げられた！`, '（つままれた人の「名前をよぶ」と、びっくりして、手がすべるぞ！だれか1人でいい！）');
  ev.c17cPinch = { id: c.id, who: t.id };
  ev.atbAfter = -cf.warn.wait;
  ev.upd.push(c);
}
function drop(b, c, ev, st, cf) {
  selfFx(c, ev);
  const t = heldOf(b);
  if (!t) { ev.lines.push(`${c.name}は、空っぽのつめを、かちかち鳴らした。`); return; }
  if (!callers(b, t).length) { roar(b, t, ev); return; }
  freeOne(t);
  st.who = null;
  st.drops++;
  ev.fx = { type: 'ability', anim: 'smash', actor: c.id, targets: [t.id], side: 'enemy' };
  ev.lines.push(`${c.name}「おとどけでーす！」ぽいっ。どすん！`);
  // 倍率は 先に かける ＝ のこりの HP を こえない（たおれない）
  const was = [c.dmgRate, c.dmgK];
  c.dmgRate = 0; c.dmgK = 0;
  try { b.damage(c, t, Math.max(0, Math.min(t.hp - 1, Math.round(t.maxHp * cf.claw.drop))), ev, {}); } finally { [c.dmgRate, c.dmgK] = was; }
  if (!t.ready && !t.queued) t.atb = Math.max(t.atb, 50);
  ev.c17cDrop = { id: c.id, who: t.id };
  ev.upd.push(c, t);
}
const MORE = ['「お、お名前ですね！？」', '「お荷物に、お名前…。メモ、メモ。」'];
function heavy(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (st) st.rest = Math.max(0, st.rest - 1);
  const on = st?.rest || 0;
  ev.lines.push(`${MORE[on % MORE.length]}${c.name}は、荷物の下で、じたばたしている。`, on ? '（まだ、すきだらけだ！今のうちだ！）' : `${c.name}は、荷物を、きちんと積み直した！`);
  if (on) ev.atbAfter = -(cf.restWait || 0);
  ev.c17Rest = { id: c.id, left: on };
  ev.upd.push(c);
}
// 命令「名前をよぶ」（ゼロバンの 時は battle-c17d.js）
function call(b, c, ev, st, cf) {
  selfFx(c, ev, 'ally');
  if (CALL_ON[st?.kind]) { CALL_ON[st.kind](b, c, ev, st, cf); return; }
  const t = live17(b) ? heldOf(b) : null;
  if (!t || t.id === c.id) { c.defending = true; ev.lines.push(`${c.name}は、みんなの名前を思い浮かべて、身を守った。`); ev.upd.push(c); return; }
  ev.fx.targets = [st.body];
  st.calls++;
  ev.lines.push(`${c.name}「${t.name}ーーっ！」`);
  c.defending = true; // 大きな 声を 出したら、すぐ 身を 守る
  slipHand(b, ev, st, cf);
  ev.upd.push(c);
}
function after(b, c, ev, st) {
  const t = heldOf(b);
  if (st.who && (!t?.alive || t.status?.rift?.kind !== CLAW_KIND)) { freeOne(t); st.who = null; }
  if (st.who && c?.side === 'ally' && c.id !== st.who && !st.waited.includes(c.id)) st.waited.push(c.id); // つままれて から 1回 動いた
}

export const CLAW_KIT = {
  rest: HEAVY17, cmds: [CALL],
  init: () => {
    TRAP_KINDS[CLAW_KIND] = TEXT;
    NO_REACH.add(CLAW_KIND);
    return { who: null, last: null, waited: [], pinches: 0, calls: 0, drops: 0, roars: 0 };
  },
  hello: () => ['ツマミーア「ツマミーアです！速くて、丁寧、おとどけ一番！」', '（つままれた人の「名前をよぶ」と、びっくりして、手がすべるぞ！だれか1人でいい！）'],
  tell: (b, st) => (st.who ? 'held17' : null),
  warn: () => CLAWED,
  next: (b, st) => (st.who ? DROP : null),
  fx: { c17cPinch: pinch, c17cDrop: drop, c17cHeavy: heavy, c17Call: call },
  after,
  needs: (b, c, st) => {
    const t = heldOf(b);
    if (!t || t.id === c.id) return null;
    if (c.controller && !c.auto) return CALL;
    if (freeAllies(b).some((a) => a !== c && a.controller && !a.auto) && !st.waited.includes(c.id)) return null;
    return CALL;
  },
  clear: (b, st) => { freeOne(b.get(st.who)); st.who = null; },
  down: () => ['つめが、そっと開いた。', '運び手は、持っていた荷物を、一つずつ、地面に下ろし始めた。'],
  // held17（つままれた 人の id）・num17（その 人の 順番 ＝ 札の 番号）
  pub: (b, st, cf, on) => ({ held17: on ? st.who : null, num17: on && st.who ? orderOf(b, heldOf(b)) : 0 }),
};
