// 第4部 第1章 第1幕「流れついた手紙」の 戦いの しかけ（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part4.md の 6-3・さいごの「実装メモ（第1幕 B班 … 戦いと 品）」
//
// ・中ボス「ポケット団」（monsters-c12a.js の c12a.kind 'pocket'）… ムーサ・コージ・ニャンジ（3体の 敵）
//   1. ニャンジは ふくろから 道具を 出して 投げる（ばくだん・あみ・バナナの 皮。ふつうの 技）
//   2. 名乗り: ムーサと コージが あわせて nanori.every 回 動く ごとに 前ぶれ（ふつうに 動きながら「せなかを 合わせて、ポーズを とりはじめた…！」）
//      → つぎの 2人の 番から 名乗り（nanori.lines 回。1回ごとに 決めぜりふの もじりを 1つ。攻撃 しない）。
//      名乗りの 間だけ、ムーサと コージが 受ける ダメージは nanori.guardK（守りが 固い）。ニャンジは ふつう。おわると 決めポーズ
//      2人の どちらかが 下がると、もう 名乗りは しない
//   3. たおれない: HP が 1 に なると 目を 回して 下がる（戦いから ぬける。b.killed に 入れて 経験値・お金・ごほうびは ふつう）。
//      3人 そろって 下がると、にげて いく（勝ち）
// ・幕の ボス「ポケット団と 大ダコ」（c12a.kind 'octo'）… 大ダコの 本体 ＋ 足 4本（5体の 敵）
//   足を たおす ごとに、本体の 与える ダメージが legCut へる（しくみは これ 1つ）。足は よみがえらない
//   本体の HP が 1 に なると 勝ち（大ダコは 海へ 帰り、頭の 上の ポケット団は 空の かなたへ。のこった 足も しずむ）
// ・森の 長老（c12a.kind 'elder'。軽い 戦い・しくみ なし）… HP が 1 に なると「みとめた」（たおれない。勝ち）
// ・スピカは かならず 出る（てらす・星のうた・第3部の ごほうび〈ながれ星 など〉も そのまま きく）
// ・戦いは、人が えらぶ 間 ずっと 待つ 形（b.tellAll）。b.mechBoss も 立てる（shared/ai.js の mechBoss）
// ・人数で 合わせる（few・bare・solo・monK）は 第2章 第1幕と おなじ 数え方（battle-c10a.js の peopleOf10。魔物の 仲間は 半人ぶん）。
//   ダメージの 倍率（dmgK）・速さ（spdK）は 魔物の 表に（battle.js の addEnemies）
import { counted } from './battle-count.js';
import { MONSTERS } from './data/monsters.js';
import { ABILITIES } from './data/abilities.js';
import { C12A_ELDER, ELDER_NAME, C12A_MUSA, C12A_KOJI, C12A_NYANJI, C12A_TAKO, C12A_LEG, MUSA_NAME, KOJI_NAME, NYANJI_NAME, TAKO_NAME, POCKET_NAME } from './data/monsters-c12a.js';
import { NANORI, REST } from './data/abilities-c12a.js';
import { pickPeople } from './battle-c9a.js';
import { peopleOf10 } from './battle-c10a.js';

export { NANORI, REST };
// 名乗りの 文（ムーサ・コージ べつべつ。自分の 番が 来るたびに 1つずつ）… もとの 決めぜりふは 使わない（もじり）
export const MOTTO = {
  musa: ['海の風が、よんでいる！', '世界のおたからを、ひとりじめするため！', 'ポケットいっぱいの、ゆめをかかえて！'],
  koji: ['砂の船が、待っている！', '世界のおやつも、ひとりじめするため！', 'ポケットいっぱいの、あしたへ、ひとっとび！'],
};
export const MOTTO_END = [
  `${MUSA_NAME}「さすらいの美女、${MUSA_NAME}！」`,
  `${KOJI_NAME}「さすらいの美男子、${KOJI_NAME}！」`,
  `2人「${POCKET_NAME}、ここに、さんじょう！」`,
  `${NYANJI_NAME}「…ニャンて、キマったニャ！」`,
];

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const NAME_OF = { musa: MUSA_NAME, koji: KOJI_NAME, nyanji: NYANJI_NAME };

// しかけの 数（人数で 合わせた もの）
export function c12aConf(species, b = null) {
  b = counted(b, '12a'); // 4人 そろうまで 仲間は 数えない
  const c = MONSTERS[species]?.c12a || {};
  const pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  return {
    kind: c.kind, role: c.role,
    hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    nanori: { every: 4, first: 3, lines: 4, guardK: 0.2, ...(c.nanori || {}) },
    legCut: c.legCut ?? 0.15,
  };
}
export const c12aState = (b) => b?.c12a || null;
export const trioOf = (b) => (b?.c12a?.kind === 'pocket' ? b.enemies.filter((e) => e.c12p) : []);
export const memberOf = (b, role) => trioOf(b).find((e) => e.c12p.role === role) || null;
export const bodyOf = (b) => (b?.c12a?.kind === 'octo' ? b.get(b.c12a.body) : null);
export const legsOf = (b) => (b?.c12a?.kind === 'octo' ? b.enemies.filter((e) => e.c12l) : []);
export const legsUp = (b) => legsOf(b).filter((e) => e.alive);
// 名乗りが できるか（ムーサと コージが 2人とも いる）
const duoUp = (b) => ['musa', 'koji'].every((r) => memberOf(b, r)?.alive);
export const nanoriOn = (b) => b?.c12a?.kind === 'pocket' && !b.c12a.won && b.c12a.nanori > 0;
// 本体の 与える ダメージの 倍（足 1本ごとに legCut へる）
export function octoAtkK(b) {
  const st = b?.c12a;
  if (!st || st.kind !== 'octo') return 1;
  const cf = c12aConf(C12A_TAKO, b);
  return Math.max(0.1, 1 - cf.legCut * st.legKills);
}

function scale(e, cf) {
  if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
  if (cf.atk !== 1) e.dmgRate = cf.atk;
  hide(e, '_atk12', e.dmgRate > 0 ? e.dmgRate : 1);
}

// ───────────── はじめ（battle-c9b.js の setupC9b から。setupC11d の あと）─────────────
// かえす 値: スピカを 出すか（ポケット団・大ダコの 戦いは かならず）
export function setupC12a(b, lines) {
  const trio = b.enemies.filter((e) => MONSTERS[e.species]?.c12a?.kind === 'pocket');
  const octo = b.enemies.filter((e) => MONSTERS[e.species]?.c12a?.kind === 'octo');
  const elder = b.enemies.find((e) => e.species === C12A_ELDER);
  if (!trio.length && !octo.length && !elder) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  // 人が えらんで いる 間は、敵も 味方も 時間を 止める（前の 幕と おなじ）
  b.tellAll = true;
  if (elder) setupElder(b, elder, lines);
  else if (trio.length) setupPocket(b, trio, lines);
  else setupOcto(b, octo, lines);
  b.tell = c12aTell(b);
  return true;
}

function setupElder(b, e, lines) {
  scale(e, c12aConf(e.species, b));
  hide(e, '_b12', b);
  b.c12a = { kind: 'elder', won: false, id: e.id };
  lines.push(
    `${ELDER_NAME}「…森の古い木を、ゆずってほしいと言うのか。」`,
    `${ELDER_NAME}「ならば、その力を、見せてもらおう。」`,
    '（力比べだ！長老を、倒すまでやる必要はない。押し返して、認めてもらおう！）',
  );
}

function setupPocket(b, trio, lines) {
  const cf0 = c12aConf(C12A_MUSA, b);
  for (const e of trio) {
    const cf = c12aConf(e.species, b);
    scale(e, cf);
    hide(e, '_b12', b);
    e.c12p = { role: cf.role, out: false };
  }
  b.c12a = {
    kind: 'pocket', won: false, duoActs: 0, next: cf0.nanori.first, warn: false, nanori: 0, said: { musa: 0, koji: 0 },
    nanoris: 0, warns: 0, guarded: 0, outs: [], catHits: 0, duoHits: 0,
  };
  lines.push(
    `${MUSA_NAME}「ちょっと、ちょっと！その、いかりとくぎは、あたしたちが先に見つけたのよ！」`,
    `${KOJI_NAME}「船の材料は、全部、おれたちのポケットに入れるのさ！」`,
    `${NYANJI_NAME}「ひとりじめは、悪のロマンだニャ！」`,
    `（${MUSA_NAME}と${KOJI_NAME}が名乗りを始めたら、2人は守りが固くなる。その間は、${NYANJI_NAME}をねらおう！）`,
  );
}

function setupOcto(b, parts, lines) {
  const body = parts.find((e) => e.species === C12A_TAKO);
  for (const e of parts) {
    const cf = c12aConf(e.species, b);
    scale(e, cf);
    hide(e, '_b12', b);
    if (e.species === C12A_LEG) e.c12l = { dead: false };
  }
  b.c12a = { kind: 'octo', won: false, body: body?.id || null, legKills: 0, order: [], bodyHitsBefore: 0, bodyHits: 0 };
  lines.push(
    `${MUSA_NAME}「その船、あたしたちが、いただくわ！」`,
    `${KOJI_NAME}「出てこい、港の大ダコ！」`,
    `${NYANJI_NAME}「海の底から、ニャーんと、お出ましだニャ！」`,
    `海がもり上がって、${TAKO_NAME}が、ざばーっと現れた！`,
    `（${TAKO_NAME}の足を、1本倒すごとに、${TAKO_NAME}の攻撃が弱くなる！）`,
  );
}

// ───────────── 今 前ぶれ中か（battle-tell.js の b.tell。battle-c9b.js の c9bTell から）─────────────
// ポケット団: 'nanori' … 名乗りの 前ぶれ・名乗りの 間・'pocket' … いつも 待つ ／ 大ダコ: 'octo' … いつも 待つ
export function c12aTell(b) {
  const st = b?.c12a;
  if (!st || st.won) return null;
  if (st.kind === 'elder') return b.get(st.id)?.alive ? 'elder' : null;
  if (st.kind === 'pocket') {
    if (!trioOf(b).some((e) => e.alive)) return null;
    return (st.warn || st.nanori > 0) && duoUp(b) ? 'nanori' : 'pocket';
  }
  return bodyOf(b)?.alive ? 'octo' : null;
}

// ───────────── 1回 動いた あと（battle-c9a.js の c9aAfter の はじめ。味方・敵 どちらも）─────────────
export function c12aAfter(b, c, ev) {
  const st = b.c12a;
  if (!st || st.won || !c || b.pendingEnd || b.over) return;
  if (st.kind === 'elder') return;
  if (st.kind === 'pocket') return pocketAfter(b, ev);
  return octoAfter(b, ev);
}

// ── ポケット団: HP 1 に なった 人が 下がる ──
function pocketAfter(b, ev) {
  for (const e of trioOf(b)) {
    if (e.alive && e.c12p.out) retreat(b, e, ev);
  }
}
function retreat(b, t, ev) {
  const st = b.c12a;
  const role = t.c12p.role;
  Object.assign(t, { alive: false, hp: 0, ready: false, queued: false, telegraph: null, status: {}, buffs: {}, debuffs: {} });
  b.queue = b.queue.filter((q) => q.id !== t.id);
  b.killed.push(t.species);
  st.outs.push(role);
  ev.upd.push(t);
  const left = trioOf(b).filter((e) => e.alive);
  if (!left.length) return pocketDown(b, ev);
  const say = {
    musa: [`${MUSA_NAME}「きゃーっ！目が、回る〜…！」`, `${MUSA_NAME}は、目を回して、たるのかげに下がった！`],
    koji: [`${KOJI_NAME}「ぐはっ…！美しく、ない…！」`, `${KOJI_NAME}は、目を回して、たるのかげに下がった！`],
    nyanji: [`${NYANJI_NAME}「ニャ、ニャンと〜…！」`, `${NYANJI_NAME}は、目を回して、たるのかげに下がった！`],
  }[role];
  post(ev).push(...say);
  // 名乗りの 2人が そろわない: もう 名のらない
  if (role !== 'nyanji') {
    const was = st.warn || st.nanori > 0;
    st.warn = false;
    st.nanori = 0;
    const other = memberOf(b, role === 'musa' ? 'koji' : 'musa');
    if (other?.alive) post(ev).push(`${other.name}「ちょ、ちょっと！名乗りは、2人いないと、できないじゃない！」`, was ? '（名乗りが止まった！2人の守りが、もとにもどった）' : '（もう、名乗りはできない！）');
  }
  ev.c12aOut = { id: t.id, role, left: left.length };
  ev.warn = true;
}
function pocketDown(b, ev) {
  const st = b.c12a;
  st.won = true;
  st.warn = false;
  st.nanori = 0;
  post(ev).push(
    `${MUSA_NAME}「く、くやしい〜っ！今日のところは、これくらいにしてあげるわ！」`,
    `${KOJI_NAME}「覚えてろよ〜っ！」`,
    `${NYANJI_NAME}「にげるが勝ちだニャ〜！」`,
    `${POCKET_NAME}は、船のまどから、すたこらさっさと、にげていった…。`,
  );
  ev.c12aDown = { kind: 'pocket' };
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ── 大ダコ: 足が たおれた ──
function octoAfter(b, ev) {
  const st = b.c12a;
  for (const e of legsOf(b)) {
    if (e.alive || e.c12l.dead) continue;
    e.c12l.dead = true;
    st.legKills++;
    st.order.push(e.id);
    const body = bodyOf(b);
    if (body?.alive) {
      body.dmgRate = (body._atk12 || 1) * octoAtkK(b);
      const n = legsUp(b).length;
      post(ev).push(n ? `${e.name}が、ぶくぶくと、海にしずんだ！（${TAKO_NAME}の足は、あと${n}本。${TAKO_NAME}の攻撃が、少し弱くなった！）` : `${e.name}が、ぶくぶくと、海にしずんだ！（足は、もうない！${TAKO_NAME}の攻撃が、とても弱くなった！）`);
      ev.c12aLeg = { id: e.id, left: n, k: octoAtkK(b) };
      ev.upd.push(body);
      ev.warn = true;
    }
  }
}
function elderDown(b, e, ev) {
  const st = b.c12a;
  st.won = true;
  e.telegraph = null;
  b.killed.push(e.species);
  if (ev) {
    post(ev).push(
      `${ELDER_NAME}は、ツノを下ろして、静かにひざをおった。`,
      `${ELDER_NAME}「…見事だ。その力、森のために使う力だと、分かった。」`,
      `${ELDER_NAME}「古い木を、持っていくがよい。」`,
    );
    ev.c12aDown = { kind: 'elder', id: e.id };
    ev.upd.push(e);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}
function octoDown(b, body, ev) {
  const st = b.c12a;
  st.won = true;
  body.telegraph = null;
  b.killed.push(body.species);
  // のこった 足も しずむ（経験値は 本体だけ）
  for (const e of legsUp(b)) {
    Object.assign(e, { alive: false, hp: 0, ready: false, queued: false, telegraph: null });
    if (ev) ev.upd.push(e);
  }
  if (ev) {
    post(ev).push(
      `${TAKO_NAME}は、目を回して、ぷしゅ〜っと、すみをはいた…。`,
      `${TAKO_NAME}は、ぶくぶくと、海の底へ帰っていった！`,
      `${KOJI_NAME}「わ、わわっ！足場が、なくなる〜っ！」`,
      `${MUSA_NAME}「こうなったら…覚えてなさ〜い！」`,
      `${NYANJI_NAME}「また会う日まで、ごきげんようだニャ〜！」`,
      `${POCKET_NAME}は、大ダコの大きなしぶきに、ぽーんとはじかれて、空のかなたへ、とんでいった…。キラーン☆`,
    );
    ev.c12aDown = { kind: 'octo', id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c12aTurnStart(b, c, ev, stuck) {
  const st = b.c12a;
  if (!st || c.side === 'ally' || st.won || c.telegraph) return;
  if (st.kind !== 'pocket' || !c.c12p) return;
  const role = c.c12p.role;
  if (c.c12p.out) {
    c.telegraph = REST;
    return;
  }
  if (role === 'nyanji') return;
  if (stuck) return;
  // 名乗りの 間・前ぶれの つぎ: 名乗る（攻撃 しない）
  if (st.nanori > 0 || st.warn) {
    if (!duoUp(b)) {
      st.warn = false;
      st.nanori = 0;
      return;
    }
    if (st.warn) {
      st.warn = false;
      st.nanori = c12aConf(c.species, b).nanori.lines;
      st.nanoris++;
    }
    c.telegraph = NANORI;
    return;
  }
  // 前ぶれ（ふつうに 動きながら）
  if (!duoUp(b)) return;
  st.duoActs++;
  if (st.duoActs < st.next) return;
  st.duoActs = 0;
  st.next = c12aConf(c.species, b).nanori.every;
  st.warn = true;
  st.warns++;
  ev.lines.push(`${MUSA_NAME}と${KOJI_NAME}が、背中を合わせて、ポーズをとりはじめた…！`, `（名乗りが始まる！その間、2人の守りが固くなる。${NYANJI_NAME}をねらおう！）`);
  ev.c12aWarn = { id: c.id };
  ev.warn = true;
  for (const e of trioOf(b)) ev.upd.push(e);
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect の のこり。いちばん 先）─────────────
export function c12aEffect(b, c, a, eff, ev) {
  switch (eff.type) {
    case 'c12aNanori': nanori(b, c, ev); return true;
    case 'c12aRest': {
      ev.lines.length = 0;
      ev.lines.push(`${c.name}は、目を回している…。`);
      return true;
    }
    default: return false;
  }
}
function nanori(b, c, ev) {
  const st = b.c12a;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c12p_nanori', actor: c.id, targets: [c.id], side: 'enemy' };
  if (!st || st.kind !== 'pocket' || !(st.nanori > 0) || !duoUp(b)) {
    ev.lines.push(`${c.name}は、ポーズをとった。…でも、だれもついてこなかった。`);
    return;
  }
  const role = c.c12p?.role === 'koji' ? 'koji' : 'musa';
  const list = MOTTO[role];
  const i = st.said[role] % list.length;
  st.said[role]++;
  st.nanori--;
  ev.lines.push(`${c.name}「${list[i]}」`);
  if (i === 0 && st.said.musa + st.said.koji === 1) ev.lines.push('（名乗りの間は、2人の守りが固い！）');
  ev.c12aNanori = { id: c.id, left: st.nanori };
  if (st.nanori <= 0) {
    st.said = { musa: 0, koji: 0 };
    post(ev).push(...MOTTO_END.filter((l) => !l.startsWith(NYANJI_NAME) || memberOf(b, 'nyanji')?.alive), '（名乗りが終わった！2人の守りが、もとにもどった。今だ！）');
    ev.c12aNanoriEnd = { id: c.id };
    ev.warn = true;
  }
  for (const e of trioOf(b)) ev.upd.push(e);
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外。味方 → 敵）─────────────
export function c12aDamage(b, c, t, dmg, info, ev) {
  if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
  const st = b.c12a;
  if (!st || st.won) return dmg;
  if (st.kind === 'pocket') {
    if (!t.c12p) return dmg;
    if (t.c12p.out) return 0;
    const role = t.c12p.role;
    if (role !== 'nyanji' && st.nanori > 0 && duoUp(b)) {
      dmg = Math.max(1, Math.round(dmg * c12aConf(t.species, b).nanori.guardK));
      st.guarded++;
      if (ev && !ev.c12aGuard) {
        ev.c12aGuard = true;
        post(ev).push(`（名乗りの最中の${t.name}は、守りが固い…！今は、${NYANJI_NAME}をねらおう）`);
      }
    } else if (role === 'nyanji') st.catHits++;
    else st.duoHits++;
    // たおれない（HP 1 → 目を 回して 下がる。下がるのは 行動の あと … c12aAfter）
    if (dmg >= t.hp) {
      dmg = Math.max(0, t.hp - 1);
      t.c12p.out = true;
    }
    return dmg;
  }
  // 森の 長老: HP 1 で みとめる（勝ち）
  if (st.kind === 'elder') {
    if (t.id !== st.id) return dmg;
    if (dmg >= t.hp) {
      dmg = Math.max(0, t.hp - 1);
      elderDown(b, t, ev);
    }
    return dmg;
  }
  // 大ダコ: 本体は HP 1 で 止まる → 海へ 帰る（勝ち）
  if (t.id !== st.body) return dmg;
  if (legsUp(b).length) st.bodyHitsBefore++;
  else st.bodyHits++;
  if (dmg >= t.hp) {
    dmg = Math.max(0, t.hp - 1);
    octoDown(b, t, ev);
  }
  return dmg;
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
//   知って いる 人（シミュレーター）: ポケット団 … 名乗りの 前ぶれ・名乗りの 間は ニャンジ、ほかは HP の 少ない 人 ／ 大ダコ … 足から（HP の 少ない 足）
export function c12aPlan(b, c, decide, bestHit) {
  const st = b.c12a;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || st.won) return null;
  const mode = c.knows9 ?? b.knowsCh9;
  if (mode !== 'know') return null;
  const t = knowTarget(b);
  if (!t) return null;
  const cmd = base(b, c, decide);
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  if (a && ['heal', 'revive', 'reviveAll', 'buff', 'buffAll', 'cure'].includes(prim(a).type)) return cmd;
  if (cmd?.type === 'attack') return { type: 'attack', target: t.id };
  if (a && a.target === 'enemy') return { ...cmd, target: t.id };
  return cmd;
}
// 知って いる 人の ねらい
export function knowTarget(b) {
  const st = b.c12a;
  if (!st || st.won) return null;
  if (st.kind === 'elder') return b.get(st.id)?.alive ? b.get(st.id) : null;
  if (st.kind === 'pocket') {
    const up = trioOf(b).filter((e) => e.alive && !e.c12p.out);
    if (!up.length) return null;
    const cat = up.find((e) => e.c12p.role === 'nyanji');
    if ((st.warn || st.nanori > 0) && cat) return cat;
    return up.slice().sort((x, y) => x.hp - y.hp)[0];
  }
  const legs = legsUp(b);
  if (legs.length) return legs.slice().sort((x, y) => x.hp - y.hp)[0];
  const body = bodyOf(b);
  return body?.alive ? body : null;
}
function base(b, c, decide) {
  b.c9Inner = true;
  try {
    return decide(b, c);
  } finally {
    b.c9Inner = false;
  }
}
// しくみの 用が ある 間（シミュレーターの 知って いる 人は 合体技を しない）… この 幕は ねらいを かえる だけ（合体技も する）
export function c12aBusy(b) {
  void b;
  return false;
}

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// ポケット団: c12Kind 'pocket'・role12（'musa'|'koji'|'nyanji'）・nanori12（名乗りの 間 … 2人に 1）・warn12（名乗りの 前ぶれ … 2人に 1）・
//   nanoriLeft12（名乗りの のこり）・out12（下がった）・pocketStage（曲 1 ふつう・2 名乗り・3 1人 下がった・4 勝った）
// 大ダコ: c12Kind 'octo'・role12（'body'|'leg'）・legs12（のこりの 足の 数。本体に）・cut12（本体の 攻撃が へった わりあい 0〜1。本体に）・
//   c12Down（海へ 帰った）・octoStage（曲 1 ふつう・2 足が 2本 いか・3 本体の HP 半分 いか・4 勝った）
export function c12aPub(c, b = c?._b12) {
  const o = {};
  const st = b?.c12a;
  if (!st) return o;
  if (st.kind === 'elder' && c.id === st.id) {
    o.c12Kind = 'elder';
    o.c12Down = st.won ? 1 : 0;
    return o;
  }
  if (st.kind === 'pocket' && c.c12p) {
    const role = c.c12p.role;
    const duo = role !== 'nyanji';
    o.c12Kind = 'pocket';
    o.role12 = role;
    o.nanori12 = duo && st.nanori > 0 && !st.won ? 1 : 0;
    o.warn12 = duo && st.warn && !st.won ? 1 : 0;
    o.nanoriLeft12 = duo ? st.nanori : 0;
    o.out12 = c.c12p.out || !c.alive ? 1 : 0;
    o.pocketStage = st.won ? 4 : st.nanori > 0 || st.warn ? 2 : st.outs.length ? 3 : 1;
    return o;
  }
  if (st.kind === 'octo' && (c.id === st.body || c.c12l)) {
    o.c12Kind = 'octo';
    o.role12 = c.c12l ? 'leg' : 'body';
    if (c.id === st.body) {
      o.legs12 = legsUp(b).length;
      o.cut12 = Math.round((1 - octoAtkK(b)) * 100) / 100;
      o.c12Down = st.won ? 1 : 0;
      o.octoStage = st.won ? 4 : c.hp <= c.maxHp * 0.5 ? 3 : o.legs12 <= 2 ? 2 : 1;
    }
  }
  return o;
}
void C12A_KOJI;
void C12A_NYANJI;
void NAME_OF;
