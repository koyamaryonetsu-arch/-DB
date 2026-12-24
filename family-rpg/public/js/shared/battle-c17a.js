// 第5部 第3章 第1幕の ボス「ピカピカン」の しかけ「みがき上げ」（土台は battle-c17.js。数は data/monsters-c17a.js の c17）
//
//   1. warn.first（その あと warn.every）回 動くと「お次の方、どうぞ」（foam。foam.rounds 番の 間）
//   2. その 間に:
//      ・命令「手を上げる」… 自分の 番で、先に 洗って もらう → ぴかぴか（すべらない・その 番は 防御・体力が foam.heal だけ もどる）
//      ・何も しないと、ピカピカンが 1つの 番に foam.wash 人ずつ 洗いに 来る → つるん（つぎの 番が 少し おくれる）→ ぴかぴか
//   3. ぴかぴかに なった 人は、つぎの 技が 大きく なる（big 倍）。ぴかぴかは、みんなが そろうまで のこる（つぎの「どうぞ」にも）
//   4. 戦える 人が みんな ぴかぴか → ピカピカンが 自分の よごれに 気づいて、自分を 磨く（rest 回 休み・rested 倍）
//   ・泡に ダメージは ない。何も しなくても いつか そろう ＝ 1人だけ・自動の 仲間だけでも 必ず できる
import { FOAM, WASH, SHINE, RAISE } from './data/abilities-c17a.js';
import { bodyOf17, byN, live17, people17, post, rest17, selfFx, setBig, slip17 } from './battle-c17-kit.js';

export { RAISE };
export const left17a = (b) => (b?.c17?.kind === 'cleaner' ? people17(b).filter((a) => !b.c17.done.includes(a.id)) : []); // まだ ぴかぴかで ない 人

function shine(b, who, ev) {
  const st = b.c17;
  st.done.push(who.id);
  setBig(b, who.id);
  ev.upd?.push(who, bodyOf17(b));
}
// みんな ぴかぴかか（人が たおれて へった 時も 見る）
function check(b, ev, cf) {
  const st = b.c17, g = bodyOf17(b);
  if (!live17(b) || st.rest || !st.done.length || left17a(b).length) return false;
  Object.assign(st, { done: [], foam: 0 });
  st.wins++;
  rest17(b, g, cf.rest);
  post(ev).push(cf.n < 2 ? '体に、ピカピカンの顔が映った！「…よごれ？どこですか。…わたし！？」' : 'みんなの体に、ピカピカンの顔が映った！「…よごれ？どこですか。…わたし！？」', 'ピカピカンは、自分を磨くのに、忙しい！（今だ、攻撃しよう！）');
  ev.c17aAll = { id: g.id };
  ev.upd?.push(g);
  return true;
}

function foam(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push(`${c.name}は、ブラシの数を、たしかめている。`); return; }
  st.foam = cf.foam.rounds;
  const n = left17a(b).length;
  ev.lines.push('しゅわしゅわしゅわ…！10本のブラシが、泡だらけになった！「お次の方、どうぞ！」', st.done.length ? `（「手を上げる」と、泡で洗ってもらえる！あと${n}人で、全員ぴかぴかだ！）` : '（「手を上げる」と、泡で洗ってもらえる！ぴかぴかの人の、次の技は大きくなるぞ！）');
  ev.c17aFoam = { id: c.id, left: n };
  ev.warn = true;
  ev.atbAfter = -cf.warn.wait;
  ev.upd.push(c);
}
function wash(b, c, ev, st, cf) {
  const left = st ? left17a(b) : [], ts = [];
  if (st) st.foam = Math.max(0, st.foam - 1);
  for (let i = 0; i < (byN(cf.foam.wash, cf.n) || 1) && left.length; i++) ts.push(left.splice(b.rng.int(0, left.length - 1), 1)[0]);
  selfFx(c, ev, 'enemy', ts.length ? ts : [c]);
  if (!ts.length) { ev.lines.push(`${c.name}は、次のお客様を、さがしている。`); return; }
  for (const t of ts) {
    ev.lines.push(`「はい、次の方。」ごしごし、しゅわー！${t.name}が、泡だらけになった！`);
    post(ev).push(`つるん！${t.name}は、泡ですべって、技が一回遅れる！…でも、ぴかーん！次の技が、大きくなる！`);
    slip17(t, cf.foam.slip);
    shine(b, t, ev);
    st.washes++;
  }
  ev.c17aWash = { ids: ts.map((t) => t.id), left: left17a(b).length };
  if (!check(b, ev, cf) && st.foam) ev.atbAfter = -Math.round(cf.warn.wait * 0.6);
}
const SHINES = ['きゅっ…きゅっ…。', 'きゅきゅっ、きゅーっ。', 'はーっ…きゅっ。'];
function self(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (st) st.rest = Math.max(0, st.rest - 1);
  const on = st?.rest || 0;
  ev.lines.push(`${SHINES[on % SHINES.length]}${c.name}は、自分の鼻の頭を、夢中で磨いている。`, on ? '（まだ、すきだらけだ！今のうちだ！）' : '「…取れた、と思います。では、お仕事にもどります！」');
  if (on) ev.atbAfter = -(cf.restWait || 0);
  ev.c17Rest = { id: c.id, left: on };
  ev.upd.push(c);
}
function raise(b, c, ev, st, cf) {
  if (!live17(b) || !st.foam || st.done.includes(c.id)) { selfFx(c, ev, 'ally'); c.defending = true; ev.lines.push(`${c.name}は、「はい！」と手を上げて、身を守った。`); ev.upd.push(c); return; }
  const g = bodyOf17(b);
  selfFx(c, ev, 'ally', [c]);
  ev.lines.push(`${c.name}は、元気よく手を上げた！「お願いします！」`, `${g.name}「自分から…！？なんて、いいお客様でしょう！」しゅわー！`);
  shine(b, c, ev);
  c.defending = true; // 泡に 包まれて いる 間は、身を 守って いるのと 同じ（手を 上げた 人の ごほうび）
  st.raises++;
  // 自分から 洗って もらった 人は、さっぱりして 体力も もどる
  const up = Math.min(c.maxHp - c.hp, Math.round(c.maxHp * (cf.foam.heal || 0)));
  if (up > 0) { c.hp += up; (ev.results = ev.results || []).push({ id: c.id, heal: up }); post(ev).push(`${c.name}は、さっぱりした！HPが${up}回復した！`); }
  const n = left17a(b).length;
  post(ev).push(`ぴかーん！${c.name}の次の技が、大きくなる！${n ? `（あと${n}人で、全員ぴかぴか！）` : ''}`);
  ev.c17aRaise = { id: c.id, left: n };
  ev.upd.push(c);
  check(b, ev, cf);
}

export const PIKA_KIT = {
  rest: SHINE, cmds: [RAISE],
  init: () => ({ foam: 0, done: [], raises: 0, washes: 0 }),
  hello: () => ['ピカピカン「はじめまして。すみずみまで、磨かせていただきます！」', '（「手を上げる」と、泡で洗ってもらえる！ぴかぴかの人の、次の技は大きくなるぞ！）'],
  tell: (b, st) => (st.foam ? 'foam17' : null),
  warn: () => FOAM,
  next: (b, st) => (st.foam ? WASH : null),
  fx: { c17aFoam: foam, c17aWash: wash, c17aShine: self, c17aRaise: raise },
  after: (b, c, ev, st, cf) => { check(b, ev, cf); },
  needs: (b, c, st) => (st.foam && !st.done.includes(c.id) ? RAISE : null),
  clear: (b, st) => Object.assign(st, { foam: 0, done: [] }),
  down: () => ['ブラシが、ぴたりと止まった。', '丸い顔が、ぴかぴかのみんなを、じっと見ている。'],
  // foam17（あと 何番。0 … ない）・shiny17（ぴかぴかの 人の id）・left17（あと 何人）
  pub: (b, st, cf, on) => ({ foam17: on ? st.foam : 0, shiny17: on ? st.done : [], left17: on ? left17a(b).length : 0 }),
};
