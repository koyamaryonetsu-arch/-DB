// 相棒が いっしょに 戦う（第158回。第5部 第2章 第4幕から。battle-c9a.js・battle-c9b.js・battle-c16d.js から よぶ）
// docs/plan-part5-ch2.md の 第4幕・「3. 相棒」
//
// ・戦う 人の わくは 取らない（b.allies に 入らない ＝ 人数の 手かげんも 変わらない）。ねらわれない・えらばなくて よい
// ・家族の 番の 間に、自分で 1つだけ 助ける（家族が ひとまわり 動く たびに 1回）
//     かばう（guard）… HP が 少ない 人の 前に 立つ。その 人が つぎに うける ダメージが 少し 軽く なる
//     運ぶ（carry）… 草を 運んで くる（HP が 少し 回復）。ヒエモエの 戦いでは、雪玉・焼き石を 運ぶ（battle-c16d.js の palHue）
//     ほえる（roar）… 相手が びっくりして、つぎの 番が 少し 遅く なる
// ・強さの 足しは 家族 1人の 1わり5分まで（数は PAL16。ヒエモエ 20回ずつ: 助けなし 4人 6.3分 → 5.6分〈−11%〉・1人 3.8 → 3.6分・勝つ 割合は 同じ）
// ・出るのは、相棒が 大きく なった あと（c16d_side）の、第5部の 土地の 魔物との 戦いと ヒエモエだけ。ほかの ボス・第1〜4部・闘技場・塔には 出ない
import { MONSTERS } from './data/monsters.js';
import { palName } from './battle-c16bc.js';

export const PAL16 = { low: 0.55, guard: 0.7, heal: 0.05, roar: 90 };
const HERE = /^c1[56][a-z]_/;
const post = (ev) => (ev.postLines = ev.postLines || []);
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const fighters = (b) => (b.allies || []).filter((a) => a.kind !== 'guest').length;

export const palOn = (b) => !!b?.pal16;
// はじめ（battle-c9b.js の setupC9b から。ほかの しかけの あと）
export function setupPal16(b, lines) {
  const es = b?.enemies || [], hiemoe = es.some((e) => MONSTERS[e.species]?.c16d);
  if (!hiemoe && (b.boss || !es.length || !es.every((e) => HERE.test(e.species)) || !b.hooks?.palHelp?.())) return false;
  b.pal16 = { acts: 0, last: '', guard: null, n: 0 };
  for (const e of es) hide(e, '_p16', b);
  if (!hiemoe) lines.push(`${palName(b)}も、となりにならんだ！`);
  return true;
}
// 1つ 助ける。kind … きめて 助ける 時（ない 時は 自分で えらぶ）
export function palHelp(b, ev) {
  const p = b.pal16, n = palName(b), low = b.aliveAllies().filter((a) => !a.status?.rift).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0], es = b.enemies.filter((e) => e.alive);
  if (!low || !es.length) return null;
  const hurt = low.hp / low.maxHp;
  let kind = 'roar';
  if (hurt <= PAL16.low && !p.guard && p.last !== 'guard') kind = 'guard';
  else if (hurt < 0.9 && p.last !== 'carry') kind = 'carry';
  if (kind === 'guard') { p.guard = low.id; post(ev).push(`${n}が、${low.name}の前に、さっと立った！（次の攻撃が、少し軽くなる）`); }
  else if (kind === 'carry') { const v = Math.max(1, Math.min(low.maxHp - low.hp, Math.round(low.maxHp * PAL16.heal))); low.hp += v; post(ev).push(`${n}が、元気の出る草を運んできた！${low.name}のHPが${v}回復した！`); ev.upd?.push(low); }
  else { for (const e of es) if (!e.ready && !e.queued) e.atb = Math.max(Math.min(e.atb, 0), e.atb - PAL16.roar); post(ev).push(`${n}が、がおーっとほえた！${es.length > 1 ? '相手は' : `${es[0].name}は`}、びっくりした！`); }
  return palDid(b, ev, kind, kind === 'roar' ? null : low.id);
}
export function palDid(b, ev, kind, to = null) {
  const p = b.pal16;
  Object.assign(p, { last: kind, acts: 0 });
  p.n++;
  ev.pal16 = { kind, to, name: palName(b) };
  return kind;
}
// 1回 動いた あと（battle-c9a.js の c9aAfter から）
export function pal16After(b, c, ev) {
  const p = b.pal16;
  if (!p || b.over || b.pendingEnd || ev.pal16 || c?.side !== 'ally') return;
  p.acts++;
  if (p.acts >= Math.max(2, fighters(b)) && b.enemies.some((e) => e.alive)) palHelp(b, ev);
}
// うける ダメージ（battle-c9b.js の c9bDamage の いちばん 外）
export function pal16Damage(b, c, t, dmg, ev) {
  const p = b.pal16;
  if (!p?.guard || !(dmg > 0) || t?.id !== p.guard || c?.side !== 'enemy') return dmg;
  p.guard = null;
  if (ev) { post(ev).push(`${palName(b)}が、${t.name}をかばった！`); ev.pal16 ||= { kind: 'shield', to: t.id, name: palName(b) }; }
  return Math.max(1, Math.round(dmg * PAL16.guard));
}
// がめんへ（battle-c9b.js の c9bPub から。敵の どれか … 相棒の 絵を 出す しるし）
export const pal16Pub = (c, b = c?._p16) => (b?.pal16 ? { pal16: 1 } : {});
