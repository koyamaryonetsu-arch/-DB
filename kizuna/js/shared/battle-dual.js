// 合体技の しくみ（2人・3人・4人。battle.js の Battle から よぶ）
//
// ・出す 人（c）が 合体技を えらぶ → 仲間 みんなの ゲージが たまって いれば すぐ、まだ なら「よやく」（c.waitDual）
// ・よやく中は、仲間の ゲージが たまった しゅんかんに たしかめる。
//   ほかの 仲間が まだ なら、その 仲間は ゲージが たまった まま まつ（p.dualHold。AI・オート・自分が 動かす 仲間）。
//   家族（ほかの 人が 動かす キャラ）は まつのを おしつけない（ふつうに 番が 来て、コマンドを えらんでいる あいだは「今」）
// ・みんな そろったら、家族には「参加する？」と 聞く（2人技と おなじ。何人でも、1人でも ことわれば 出ない）
// ・よやくで ゲージが たまって まっている 人（よやくした 人・先に たまって まつ 仲間）が ダメージを 受けると、
//   その 人の ゲージは 半分から やり直し（よやくは つづく。ゲージが まだ たまって いない 人は かわらない。dualHurt）
// ・強さ: 出す 人が それぞれ、その 組の 技（か ふつうの 攻撃）を 出した ときの ダメージの 合計 × DUAL_POWER[人数] × k
//   （この 敵に 当てた ときの 見つもり。守り・弱点・バフも 入る。属性は 合体技の 属性で かかる）
// 第50回 D4: 合体技の 補助の だんかい・回数（skill-tier.js）
import { tierMods, DUAL_TIER, SUPPORT_TYPES } from './skill-tier.js?v=550ea6e09233';
// 第114回 A2班: マスター技の 前の 数（合体技の 見つもり）
import { masterOrig } from './data/master-r114.js?v=550ea6e09233';
import { ABILITIES, ELEMENT_NAMES } from './data/abilities.js?v=550ea6e09233';
import { DUAL_TECHS, dualOptions, partnerNow, dualOnceReason } from './data/dual.js?v=550ea6e09233';
import { weaponOk, comboAllowed, penaltyFor } from './stats.js?v=550ea6e09233';
// 第27回: 推理（敵 それぞれの いちばんの 弱点の 属性で 当てる）の 合体技
import { deduceElement } from './data/abilities-jobs6.js?v=550ea6e09233';
import { MONSTERS } from './data/monsters.js?v=550ea6e09233';
// 第33回: 男の子の 美少女戦士が 出す ときは 合体技の 名前・セリフが かわる（ability-label.js の dualFor）
import { dualFor } from './ability-label.js?v=550ea6e09233';
// 第84回 A班: れい丸の 技は 合体技の 強さに 使う 数の √ で わって 数える（合体技は れい丸を 使わない ため。battle-r84a.js）
import { reiNeed, reiDualMult } from './battle-r84a.js?v=550ea6e09233';
// 第85回 A班: となえて から うつ 大砲（ドラグ・スレイブ など）は 2ターンで 1発 なので 割り引いて 数える（battle-r85a.js の bigDualMult）
import { bigDualMult } from './battle-r85a.js?v=550ea6e09233';
// 第87回 A班・E班: 合体技は 魔力の「頭打ちの あとの のび」の 外（pow-scale.js の powScaleDual。見つもりも 回復も）
import { powScaleDual } from './pow-scale.js?v=550ea6e09233';

// 人数ごとの 強さ（別々に 1回ずつ 動いた ときの 合計の 何倍か。全体技は parts の k で 下げる）
// 第55回: マルチプレイで 弱すぎると 家族の 声。2人分の 番と まつ 時間に 見あう ように 上げた（前は 1.8・2.2・3.0）
export const DUAL_POWER = { 2: 2.4, 3: 3.0, 4: 4.0 };
// 第31回: ボスが 1回で たおれすぎない ように、ボスへの 1回の ダメージは さいだいHPの この わりあいまで（人数ごと。技の bossCap で うわがき）。
// ミナデインは 0.35（いちばん 強い）。超級職の 4人などで ないと とどかない（tools/sim-dual.mjs minadein）
export const DUAL_BOSS_CAP = { 2: 0.25, 3: 0.3, 4: 0.35 }; // 第55回: 前は 0.2・0.25・0.3
// 合体技に さそわれた 家族が こたえるまで まつ 時間（ミリびょう）
export const DUAL_ASK_MS = 7000;
// 動けない じょうたい（合体技に 入れない）
const OUT = ['sleep', 'paralyze', 'confuse', 'prison', 'rift'];
const cantJoin = (p) => !p || !p.alive || p.fled || OUT.some((s) => p.status?.[s]);

export const partnersOf = (cmd) => (cmd?.partners?.length ? cmd.partners : cmd?.partner ? [cmd.partner] : []);
const sameTeam = (o, ids) => o.partners.length === ids.length && ids.every((id) => o.partners.includes(id));
// 家族（ほかの 人が 動かしている キャラ）なので 聞く ひつようが ある
const needsAsk = (c, p) => !!p.controller && !p.auto && p.controller !== c.controller;
const nowOf = (p) => partnerNow({ queued: p.queued, hold: p.dualHold, ready: p.ready, atb: p.atb });

// ───── 第87回 D班: 1つの 戦いで 1度だけの 合体技（データの oncePerBattle。今は ミナデイン）─────
// ・数えるのは 出た 時（performDual の さいご）。参加できずに 失敗・MPが 足りずに 出なかった 時は 数えない
// ・しるしは Battle の b.dualUsed（Set。キャラにも セーブにも 足さない）。とちゅうで 入りなおした 人へは snapshot の dualUsed で
// ・しかけ（台本）で 出す 時は cmd.scripted … 数えない・しばりを 受けない（家族の 命令からは 出せない。validateDual が ことわる）
export const onceDual = (id) => !!DUAL_TECHS[id]?.oncePerBattle;
export const onceUsed = (b, id) => onceDual(id) && !!b.dualUsed?.has(id);
export const onceReason = dualOnceReason;
// オート（シミュレーターの 合体技の えらび方）: 1度だけの 技は ボスか、ボス戦で いちばん HPの 多い 敵に だけ 使う（ざこには 使わない）
export function onceWorth(b, id, tg) {
  if (!onceDual(id)) return true;
  if (!tg || onceUsed(b, id)) return false;
  if (tg.boss) return true;
  return !!b.boss && b.aliveEnemies().every((e) => e === tg || e.maxHp <= tg.maxHp);
}

// c が 今 出せる 合体技（exec: 出す しゅんかんの たしかめ。よやくした 相手も かぞえる）
// anyGauge: 仲間の ゲージが まだでも よやく できる ものも かぞえる
export function optionsFor(b, c, others = null, exec = false, anyGauge = false, scripted = false) {
  // 第87回 D班: 1度だけの 合体技は、この 戦いで もう 出て いれば のぞく（しかけで 出す 時は のぞかない）
  if (!scripted && b.dualUsed?.size) return optionsFor(b, c, others, exec, anyGauge, true).filter((o) => !onceUsed(b, o.id));
  // 第32回: モンスターの 仲間も 入れる（モンスターの 仲間の 組が ある 技だけ。data/dual.js の fitsGroup）
  if (!c || c.side !== 'ally') return [];
  const list = (others || b.allies.filter((x) => x !== c)).filter((x) => x && x.side === 'ally');
  const info = (x) => ({
    id: x.id, name: x.name, job: x.job, mon: x.mon, alive: x.alive, abilities: x.abilities || [], mp: x.mp, atb: x.atb, ready: x.ready, hold: !!x.dualHold,
    queued: exec && x.dualWith === c.id ? false : !!x.queued,
    // ほかの 人の 合体技に 入る ことに なっている
    busy: !!x.dualWith && x.dualWith !== c.id,
    inviting: !exec && x !== c && !!(x.inviting || x.invited),
    // ほかの 人の 合体技を まっている・まって もらって いる
    waiting: x !== c && (!!x.waitDual || (!!x.dualTarget && x.dualTarget !== c.id)),
    // 呪文が ふうじられた 場所では、呪文の 合体技は 出せない（マホトーンと おなじ）。水のろうの 中も 出られない
    statuses: [...Object.keys(x.status || {}), ...(x.status?.prison || x.status?.rift ? ['paralyze'] : []), ...(b.noSpells ? ['silence'] : [])], weaponCat: x.weaponCat,
    usable: (id) => {
      const a = ABILITIES[id];
      return !!a && (a.kind !== 'combo' || comboAllowed(x.penChar, id)) && weaponOk(a, x.weaponCat);
    },
  });
  return dualOptions(info(c), list.map(info), weaponOk, { anyGauge });
}

// その 仲間と その 技が 出せるか（出せる ものを かえす）
export function findOpt(b, c, id, ids, exec = false, anyGauge = false, scripted = false) {
  const ps = ids.map((x) => b.get(x));
  if (ps.some((p) => !p)) return null;
  return optionsFor(b, c, ps, exec, anyGauge, scripted).find((o) => o.id === id && sameTeam(o, ids)) || null;
}

// コマンドの たしかめ（battle.js の validate）
export function validateDual(b, c, cmd) {
  const ids = partnersOf(cmd);
  if (!ids.length || new Set(ids).size !== ids.length || cmd.scripted) return { ok: false, reason: '合体技は出せない' };
  // 第87回 D班: 1度だけの 合体技（ミナデイン）を もう 出した
  if (onceUsed(b, cmd.id)) return { ok: false, reason: onceReason(cmd.id) };
  return findOpt(b, c, cmd.id, ids, false, true) ? { ok: true } : { ok: false, reason: '合体技は出せない' };
}

// ほかの 仲間を まつ（ゲージは たまった まま。番は 合体技に 使う）
function hold(b, c, p) {
  p.dualTarget = c.id;
  if (p.dualHold) return;
  p.dualHold = true;
  p.atb = 100;
  p.ready = false;
  b.emit({ t: 'dualHold', id: p.id, by: c.id });
}

// まつのを やめる（ゲージは たまって いるので、すぐ 自分の 番）
function unhold(b, p) {
  if (!p.dualHold) return;
  p.dualHold = false;
  if (p.alive && !p.fled && !p.queued) {
    p.atb = 100;
    b.onReady(p);
  }
}

// 合体技を はじめる（家族が いれば さそう。AI・自分の 仲間なら すぐ）
// 仲間の ゲージが まだ たまって いなければ「よやく」して まつ（みんな たまった ときに 出す）
export function startDual(b, c, cmd) {
  const ids = partnersOf(cmd);
  const ps = ids.map((id) => b.get(id));
  if (!ps.length || ps.some((p) => !p)) return { ok: false, reason: 'no' };
  if (!ps.every(nowOf)) return waitForPartners(b, c, cmd);
  const ask = ps.filter((p) => needsAsk(c, p));
  if (!ask.length) {
    reserveDual(b, c, ps, cmd);
    return { ok: true };
  }
  // 家族の 返事を まつ あいだ、ほかの 仲間は ゲージが たまった まま まつ
  for (const p of ps) if (!ask.includes(p)) hold(b, c, p);
  const inv = {
    id: 'd' + (++b.inviteSeq), from: c.id, to: ask[0].id, asks: ask.map((p) => p.id), pending: new Set(ask.map((p) => p.id)),
    partners: ids, tech: cmd.id, target: cmd.target, remaining: DUAL_ASK_MS,
  };
  b.invites.set(inv.id, inv);
  c.inviting = inv.id;
  const names = [c.name, ...ps.map((p) => p.name)];
  for (const p of ask) {
    p.invited = inv.id;
    b.emit({ t: 'dualInvite', invite: inv.id, from: c.id, to: p.id, tech: cmd.id, fromName: c.name, toName: p.name, partners: ids, names, ms: DUAL_ASK_MS });
  }
  return { ok: true, pending: true };
}

// よやく: 自分の 番を とっておき、仲間 みんなの ゲージが たまったら いっしょに 出す
function waitForPartners(b, c, cmd) {
  const ids = partnersOf(cmd);
  const ps = ids.map((id) => b.get(id));
  c.ready = false;
  c.waitDual = { id: cmd.id, partner: ids[0], partners: ids, target: cmd.target };
  for (const p of ps) p.dualTarget = c.id;
  // もう 番が 来ている 仲間（AI・オート・自分が 動かす 仲間）は、ほかの 仲間を まつ
  for (const p of ps) if (p.ready && !p.queued && !needsAsk(c, p)) hold(b, c, p);
  const t = dualFor(cmd.id, [c, ...ps]);
  b.emit({ t: 'dualWait', id: c.id, partner: ids[0], partners: ids, tech: cmd.id, lines: [`${c.name}は${ps.map((p) => p.name).join('・')}と「${t?.name || '合体技'}」を出すため、力をためている！`] });
  return { ok: true, waiting: true };
}

// まっている 人を しらべる（仲間が 出られなく なった・出せなく なった・みんなの 番が 来ている）
export function checkWaits(b) {
  for (const c of b.allies) {
    const w = c.waitDual;
    if (!w) continue;
    const ps = w.partners.map((id) => b.get(id));
    if (!waitStillOk(b, c, ps)) continue;
    // 番が 来ている 自分の 仲間・AIは まつ
    for (const p of ps) if (p.ready && !p.queued && !p.dualHold && !needsAsk(c, p)) hold(b, c, p);
    // みんなの 番が 来ている（家族は コマンドを えらんでいる あいだ）。自分の ゲージが みだれて ためなおしている 間は まつ
    if (!w.slow && ps.every((p) => p.dualHold || (p.ready && !p.queued))) fire(b, c);
  }
}

// よやくが まだ 出せるか（だめなら よやくを 終わりに して false）
export function waitStillOk(b, c, ps) {
  if (!c.alive) {
    endWait(b, c, null, false);
    return false;
  }
  const bad = ps.find(cantJoin);
  if (bad !== undefined) {
    endWait(b, c, `${bad?.name || '仲間'}は合体技に参加できなくなった…`);
    return false;
  }
  if (onceUsed(b, c.waitDual.id)) {
    endWait(b, c, `${onceReason(c.waitDual.id)}…`);
    return false;
  }
  if (!findOpt(b, c, c.waitDual.id, c.waitDual.partners, true, true)) {
    endWait(b, c, '合体技は出せなくなった…');
    return false;
  }
  return true;
}

// よやくした 合体技を 出す
function fire(b, c) {
  const w = c.waitDual;
  c.waitDual = null;
  for (const id of w.partners) {
    const p = b.get(id);
    if (p && p.dualTarget === c.id && !p.dualHold) p.dualTarget = null;
  }
  c.ready = true;
  return startDual(b, c, { type: 'dual', id: w.id, partner: w.partner, partners: w.partners, target: w.target });
}

// 仲間 p の ゲージが たまった（p.dualTarget の c が まっている）。p の 番を 合体技に 使ったら true
export function fireWait(b, c, p) {
  const w = c?.waitDual;
  if (!w || !w.partners.includes(p.id)) return false;
  const ps = w.partners.map((id) => b.get(id));
  if (!waitStillOk(b, c, ps)) return false;
  const others = ps.filter((x) => x !== p);
  if (!w.slow && others.every((x) => x.dualHold || (x.ready && !x.queued))) {
    const r = fire(b, c);
    // 家族に「参加する？」と 聞いている ときは、家族の 番は ふつうに 来る（参加すると その 番を 使う）。ほかの 仲間は まつ
    return !!r?.ok && ((!r.pending && !r.waiting) || !!p.dualHold);
  }
  // まだ そろって いない: ほかの 仲間を まつ（家族は まつのを おしつけない）
  if (!needsAsk(c, p)) {
    hold(b, c, p);
    return true;
  }
  return false;
}

// よやくを おわりに して、自分の 番に もどす（まっていた 仲間も 自分の 番に）
export function endWait(b, c, msg, back = true) {
  const w = c.waitDual;
  c.waitDual = null;
  for (const id of w?.partners || []) {
    const p = b.get(id);
    if (!p || p.dualTarget !== c.id) continue;
    p.dualTarget = null;
    unhold(b, p);
  }
  b.emit({ t: 'dualWaitEnd', id: c.id, partners: w?.partners || [], lines: msg ? [msg] : [] });
  if (back && c.alive) b.onReady(c);
}

// みんなの 番を おさえて、合体技を 出す じゅんばんに ならべる
function reserveDual(b, c, ps, cmd) {
  for (const p of ps) {
    p.ready = false;
    p.queued = true;
    p.dualWith = c.id;
    p.dualHold = false;
    if (p.dualTarget === c.id) p.dualTarget = null;
    b.emit({ t: 'queued', id: p.id });
  }
  c.inviting = null;
  const ids = ps.map((p) => p.id);
  b.enqueue(c, { type: 'dual', id: cmd.id, partner: ids[0], partners: ids, target: cmd.target });
  b.emit({ t: 'queued', id: c.id, dual: cmd.id, partner: ids[0], partners: ids });
}

// 合体技の 仲間を もとに もどす（出せなかった とき）。cmd か 仲間の id
export function releasePartners(b, cmdOrId) {
  const ids = typeof cmdOrId === 'string' ? [cmdOrId] : partnersOf(cmdOrId);
  for (const id of ids) {
    const p = b.get(id);
    if (!p || !p.dualWith) continue;
    p.dualWith = null;
    p.queued = false;
  }
}

// さそわれた 家族の こたえ
export function answerDual(b, pid, cmd) {
  const inv = b.invites.get(cmd.invite);
  if (!inv || !inv.pending.has(pid)) return { ok: false, reason: 'もう終わっている' };
  if (!cmd.ok) {
    endInvite(b, inv, 'ことわった', pid);
    return { ok: true };
  }
  inv.pending.delete(pid);
  const p = b.get(pid);
  const c = b.get(inv.from);
  if (p) p.invited = null;
  // ほかの 家族の 返事を まつ（参加する 人は、ゲージが たまった まま まつ）
  if (inv.pending.size) {
    if (p && c) hold(b, c, p);
    b.emit({ t: 'dualAnswer', invite: inv.id, ok: true, partial: true, from: inv.from, to: pid });
    return { ok: true };
  }
  b.invites.delete(inv.id);
  const ps = inv.partners.map((id) => b.get(id));
  const ok = c && c.alive && c.ready && !ps.some(cantJoin) && findOpt(b, c, inv.tech, inv.partners);
  if (!ok) {
    if (c) c.inviting = null;
    for (const x of ps) if (x && c && x.dualTarget === c.id) { x.dualTarget = null; unhold(b, x); }
    b.emit({ t: 'dualAnswer', invite: inv.id, ok: false, from: inv.from, to: pid, reason: '出せなくなった' });
    return { ok: true };
  }
  b.emit({ t: 'dualAnswer', invite: inv.id, ok: true, from: c.id, to: pid });
  reserveDual(b, c, ps, { id: inv.tech, target: inv.target });
  return { ok: true };
}

// さそいを おわりに する（ことわった・時間切れ・やめた・倒れた）。by … ことわった 人
export function endInvite(b, inv, reason, by = null) {
  b.invites.delete(inv.id);
  const c = b.get(inv.from);
  if (c && c.inviting === inv.id) c.inviting = null;
  for (const id of inv.asks || [inv.to]) {
    const p = b.get(id);
    if (p && p.invited === inv.id) p.invited = null;
  }
  // まっていた 仲間は 自分の 番に
  for (const id of inv.partners || []) {
    const p = b.get(id);
    if (p && c && p.dualTarget === c.id) {
      p.dualTarget = null;
      unhold(b, p);
    }
  }
  const who = by || (reason === '時間切れ' ? [...(inv.pending || [])][0] : null) || inv.to;
  b.emit({ t: 'dualAnswer', invite: inv.id, ok: false, from: inv.from, to: who, reason });
  // オートの 人は ふつうに 動く
  if (c && c.alive && c.ready && (!c.controller || c.auto)) {
    c.ready = false;
    b.onReady(c);
  } else if (c && c.alive && c.ready) b.emit({ t: 'ready', id: c.id });
}

// ───── 強さ ─────
// その 人が 技 id を この 敵に ふつうに 出した ときの ダメージ（見つもり。属性は のぞく）
//   第114回 A2班: マスター技は 前の 数で 見つもる（合体技の 強さは かえない。data/master-r114.js）
export function skillEstimate(b, m, id, tg, ignoreDef = 0) {
  const a = ABILITIES[id];
  const e = masterOrig(id) || a?.effect;
  if (!e) return 0;
  const pen = m.penChar ? penaltyFor(m.penChar, id).powMult : 1;
  let best = 0;
  for (const p of e.type === 'multi' ? e.parts || [] : [e]) {
    if (p.type === 'phys') {
      const eff = { ...p, element: undefined, ignoreDef: Math.max(p.ignoreDef || 0, ignoreDef) };
      // 第55回: ランダムに 何回も 当たる 技も その 回数で 見つもる（前は 1回ぶん だけ。ほかの 敵に それる ぶん 少し ひく）
      best = Math.max(best, b.calcPhys(m, tg, eff, pen, 'phys', true).dmg * (p.random ? Math.max(1, (p.hits || 1) * 0.75) : p.hits || 1));
    } else if (p.type === 'magic' && Array.isArray(p.base)) {
      // 第87回 E班: dualEst … 魔力の 倍率は 頭打ちで 止まる 式（pow-scale.js の powScaleDual）
      best = Math.max(best, b.calcMagic(m, tg, { ...p, element: undefined, dualEst: true }, pen, true).dmg);
    }
  }
  return best;
}

// 合体技に 入った 人の ぶん: list の 技で いちばん 強い もの（なければ ふつうの 攻撃）
export function memberPower(b, m, list, tg, ignoreDef = 0) {
  let best = b.calcPhys(m, tg, { mult: 1, ignoreDef }, 1, 'phys', true).dmg;
  const set = new Set(list);
  for (const id of m.abilities || []) {
    if (!set.has(id) || !weaponOk(ABILITIES[id], m.weaponCat)) continue;
    // 第84回 A班: れい丸の 技は 使う 数の √ で わって 数える（合体技は れい丸を 使わない。battle-r84a.js）
    if (reiNeed(ABILITIES[id])) { best = Math.max(best, skillEstimate(b, m, id, tg, ignoreDef) * reiDualMult(m, ABILITIES[id])); continue; }
    // 第85回 A班: 大砲の 呪文は 2ターンで 1発 なので 割り引く（合体技は となえなくても 出る。battle-r85a.js）
    if (bigDualMult(ABILITIES[id]) < 1) { best = Math.max(best, skillEstimate(b, m, id, tg, ignoreDef) * bigDualMult(ABILITIES[id])); continue; }
    best = Math.max(best, skillEstimate(b, m, id, tg, ignoreDef));
  }
  return best;
}

// 合体技に 入った 人の 回復の 力: その 組の 回復の 技で いちばん 強い もの（1人ぶん）
export function memberHeal(m, list) {
  let best = 0;
  const set = new Set(list);
  for (const id of m.abilities || []) {
    if (!set.has(id)) continue;
    const e = ABILITIES[id]?.effect;
    for (const p of e?.type === 'multi' ? e.parts || [] : [e]) {
      if (p?.type !== 'heal' || !Array.isArray(p.base)) continue;
      const scale = p.fixed ? 1 : powScaleDual(m.healPow, p);
      best = Math.max(best, ((p.base[0] + p.base[1]) / 2) * scale);
    }
  }
  return best;
}

// 合体技の ダメージ（敵 1体ぶんの 見つもり）: 出す 人 それぞれが ふつうに 出せる いちばん 強い 技（か ふつうの 攻撃）の 合計 × DUAL_POWER × k
// （組の 技に かぎらない。「2人が 1回ずつ 動く」より はっきり 強く なる ように）
export function dualPower(b, members, tg, part, n) {
  let sum = 0;
  for (const m of members) sum += memberPower(b, m, m.abilities || [], tg, part.ignoreDef || 0);
  return sum * DUAL_POWER[n] * (part.k ?? 1);
}

// ───── 出す ─────
export function performDual(b, c, cmd, ev) {
  const ids = partnersOf(cmd);
  const ps = ids.map((id) => b.get(id));
  const t = dualFor(cmd.id, [c, ...ps]);
  ev.name = t?.name || '合体技';
  const bad = ps.find(cantJoin);
  if (!t || !ps.length || bad !== undefined) {
    ev.lines.push(`しかし${bad?.name || '仲間'}は合体技に参加できなかった！`);
    releasePartners(b, cmd);
    return;
  }
  // 第87回 D班: 1度だけの 合体技を、よやくの 間に ほかの 人が 先に 出した（しかけで 出す 時は しばらない）
  const scripted = !!cmd.scripted;
  if (!scripted && onceUsed(b, cmd.id)) {
    ev.lines.push(`しかし${onceReason(cmd.id)}！`);
    releasePartners(b, cmd);
    return;
  }
  const opt = findOpt(b, c, cmd.id, ids, true, false, scripted);
  if (!opt) {
    ev.lines.push('しかし合体技は出背中った！');
    releasePartners(b, cmd);
    return;
  }
  const team = opt.partners.map((id) => b.get(id));
  const members = [c, ...team];
  c.mp -= opt.mp[0];
  team.forEach((p, i) => { p.mp -= opt.mp[i + 1]; });
  const n = members.length;
  ev.dual = { id: cmd.id, name: t.name, a: c.id, b: team[0].id, m: members.map((x) => x.id), n };
  // 第87回 D班: 1度だけの 合体技が 出た（MPを はらった 後。しかけで 出す 時は 数えない）。ev.dual.once で 画面にも 伝える
  if (!scripted && onceDual(cmd.id)) {
    (b.dualUsed = b.dualUsed || new Set()).add(cmd.id);
    ev.dual.once = true;
  }
  ev.lines.push(`${members.map((x) => x.name).join('と')}の合体技！`, `${t.name}！`);
  // 第66回: 幻の職業の 技の 条件にも 数える（参加した みんな）
  b.featDual?.(members, t);
  // 組の じゅんの 人と、その 人の 組（強さの 見つもりに 使う）
  const byGroup = opt.who.map((id) => b.get(id));
  const groups = byGroup.map((m) => t.need[opt.who.indexOf(m.id)]);
  const hit = new Set();
  for (const part of t.parts) {
    if (part.say) ev.lines.push(part.say);
    const scope = part.target || t.target;
    if (part.type === 'power') {
      const element = part.elementFrom !== undefined ? opt.element || undefined : part.element;
      powerHit(b, c, byGroup, part, scope, element, cmd, ev, hit, n);
    } else if (part.type === 'heal') {
      const sum = byGroup.reduce((s, m, i) => s + memberHeal(m, groups[i]), 0);
      for (const x of b.targetsFor(c, { target: scope === 'enemies' || scope === 'enemy' ? 'allies' : scope }, cmd)) {
        const amt = Math.max(1, Math.round(x.maxHp * (part.pct || 0) + sum * DUAL_POWER[n] * (part.k ?? 0)));
        b.heal(c, x, { base: [amt, Math.round(amt * 1.06)], fixed: true }, ev, 1);
        hit.add(x.id);
      }
    } else if (part.type === 'revive') {
      const dead = b.targetsFor(c, { target: 'deadAllies' }, cmd);
      if (dead.length) b.applyAbility(c, { name: t.name, effect: { type: 'revive', hpRatio: part.pct || 0.3 }, target: 'deadAllies', anim: t.anim }, cmd, ev, 1, dead);
      for (const x of dead) hit.add(x.id);
    } else {
      const eff = { ...part };
      delete eff.say;
      delete eff.target;
      const ab = { name: t.name, effect: eff, target: scope, anim: t.anim };
      const targets = b.targetsFor(c, ab, cmd);
      ev.inMulti = true;
      // 第50回 D4: 合体技の 補助（バフ・デバフ）は 超級職の 技と おなじ（2だんかい・4回行動。skill-tier.js）
      if (SUPPORT_TYPES.has(eff.type)) ev.tier = { by: c.id, ...tierMods(DUAL_TIER), healMul: 1 };
      b.applyAbility(c, ab, cmd, ev, 1, targets);
      delete ev.tier;
      delete ev.inMulti;
      for (const x of targets) hit.add(x.id);
    }
  }
  ev.fx = { type: 'dual', anim: t.anim, actor: c.id, partner: team[0].id, members: ev.dual.m, targets: [...hit], side: 'ally', element: opt.element || t.element, size: n };
  ev.extraLock = (ev.extraLock || 0) + 700 + 300 * (n - 2);
  for (const p of team) {
    p.atb = 0;
    p.ready = false;
  }
  releasePartners(b, cmd);
  ev.upd.push(c, ...team);
}

// ───── よやくの 待ち中に ダメージ（第31回）─────
// よやくで ゲージが たまって まっている 人が ダメージを 受けると、その 人の ゲージは 半分から やり直し（よやくは つづく）
//  ・よやくした 人（c.waitDual）: ゲージが また たまるまで、みんな そろっても 出さない（waitDual.slow）
//  ・先に ゲージが たまって まっている 仲間（p.dualHold）: まつのを やめて、ゲージが また たまったら もう一度 まつ・出す
//  ・ゲージが まだ たまって いない 仲間・家族に「参加する？」と 聞いている 間は かわらない
// battle.js の damage から よぶ（t … ダメージを 受けた 人、ev … 今の 行動の できごと）
export const DUAL_BREAK_ATB = 50;
export function dualHurt(b, t, ev) {
  if (t.side !== 'ally' || !t.alive || t.hp <= 0) return;
  if (t.waitDual && !t.waitDual.slow) t.waitDual.slow = true;
  else if (t.dualHold && b.get(t.dualTarget)?.waitDual) t.dualHold = false;
  else return;
  t.atb = DUAL_BREAK_ATB;
  t.ready = false;
  ev.lines.push(`${t.name}の力あわせがみだれた！`);
  ev.dualBreak = [...(ev.dualBreak || []), t.id];
  ev.upd.push(t);
}

// よやくした 人の ゲージが また たまった（battle.js の advance。true … この 番は よやくの まま まつ）
export function dualRecharged(b, c) {
  if (!c.waitDual?.slow) return false;
  c.waitDual.slow = false;
  return true;
}

// 合体技の ダメージを 当てる（hits 回に 分けて）
function powerHit(b, c, byGroup, part, scope, element, cmd, ev, hit, n) {
  const targets = b.targetsFor(c, { target: scope }, cmd);
  if (!targets.length) {
    ev.lines.push('しかし効果がなかった！');
    return;
  }
  // 推理（element: 'deduce'）: ことばは 敵の しゅるいごとに 1回
  const told = new Set();
  let last = element;
  for (const tg of targets) {
    if (!tg.alive) continue;
    hit.add(tg.id);
    if (part.kind === 'phys') b.noteCounter(c, tg, ev);
    let el = element;
    if (element === 'deduce') {
      el = deduceElement(tg) || undefined;
      last = el || last;
      if (tg.species && !tg.clone && !told.has(tg.species)) {
        told.add(tg.species);
        const nm = MONSTERS[tg.species]?.name || tg.name;
        ev.lines.push(el ? `${nm}の弱点は…${ELEMENT_NAMES[el]}だ！` : `${nm}には、弱点がない…！`);
      }
    }
    const r = el && el !== 'phys' ? tg.resist?.[el] ?? 1 : 1;
    if (r === 0) {
      ev.lines.push(`しかし${tg.name}には効かなかった！`);
      (ev.results = ev.results || []).push({ id: tg.id, miss: true, element: el, aff: b.noteTried(tg, el) || undefined });
      continue;
    }
    let d = dualPower(b, byGroup, tg, part, n) * r * b.rng.float(0.92, 1.08);
    if (tg.boss) d = Math.min(d, tg.maxHp * (DUAL_TECHS[cmd.id]?.bossCap ?? DUAL_BOSS_CAP[n] ?? 0.3));
    if (tg.metal) d = b.rng.int(1, n + 1);
    const hits = Math.max(1, part.hits || 1);
    const each = Math.max(1, Math.round(d / hits));
    for (let h = 0; h < hits && tg.alive; h++) b.damage(c, tg, tg.metal && h > 0 ? 0 : each, ev, { element: el || 'phys' });
    if (part.dispel && tg.alive) b.dispel(tg, ev);
    if (part.status && tg.alive) b.tryStatus(c, tg, part.status, ev, 1);
    if (part.debuff && tg.alive) b.applyDebuff(c, tg, part.debuff, ev, 1);
  }
  // ポイントバック（ポイント10倍デー）: 当てた 敵の お金の points 倍
  if (part.points) b.givePoints(c, targets, part, ev);
  b.afterDamage(c, ev, (element === 'deduce' ? last : element) || 'phys');
}
