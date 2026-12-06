// たたかいの 中で さくせんを かえる（なかまの つよさの まどを タップ → client/battle.js）
//   msg: { t: 'battle', actor: 戦っている 人の id, tactics: 'balanced' など（ai.js の TACTICS） }
//   かえられるのは じぶん（オートの ときの さくせん。めいれいさせろ は なし）と じぶんの なかま だけ。
//   家族の キャラ（ほかの 人が うごかす）・ほかの 人の なかま・ゲストは かえられない。
//   かえた さくせんは すぐ たたかいに つかい、キャラにも のこす（メニューの「作戦」と おなじ）
import { TACTICS, isTactic } from '../ai.js?v=4ec84a208531';
import { partyOf, companionOf, ensureCompanions } from './party.js?v=4ec84a208531';
// 第111回 A班: たたかいの 中で 技の「オートで 使う／使わない」（battleAutoOff）
import { ABILITIES } from '../data/abilities.js?v=4ec84a208531';
import { learnedAbilities } from '../stats.js?v=4ec84a208531';
import { abilityLabel } from '../ability-label.js?v=4ec84a208531';
import { fixCmdOff, toggleOffList, sameNameOff } from '../cmd-off.js?v=4ec84a208531';

export function battleTactics(world, s, ctx, msg) {
  const b = ctx.battle;
  const no = (text) => {
    world.send(s, { t: 'menuRes', ok: false, text });
    return { ok: false, reason: text };
  };
  const t = isTactic(msg.tactics) ? String(msg.tactics) : null;
  const a = b.get(String(msg.actor || ''));
  const who = a && ctx.actorMap[a.id];
  if (!t || !a || a.side !== 'ally' || a.fled || !who || b.over) return no('作戦は変えられない');
  const self = who.type === 'human' && who.sid === s.id;
  const own = who.type === 'support' && who.owner === s.char.id;
  if (!self && !own) return no(`${a.name}の作戦は変えられない`);
  if (self && t === 'manual') return no('自分の作戦に「めいれいさせろ」はない');
  // キャラに のこす（つぎの たたかいからも この さくせん）
  if (self) s.char.tactics = t;
  else {
    const e = companionOf(ensureCompanions(s.char), who.key);
    if (e) e.char.tactics = t;
    if (who.char) who.char.tactics = t;
    who.manual = t === 'manual' || ctx.wagonStandIn === who.key;
  }
  // たたかいの 中の すがたにも すぐ
  a.tactics = t === 'manual' ? 'balanced' : t;
  a.manualTac = t === 'manual';
  if (own) {
    // 自分の 代わりに 出ている 仲間は、さくせんが かわっても 自分が うごかす（world/wagon.js）
    const standIn = ctx.wagonStandIn === who.key;
    if (t === 'manual' && !a.controller) {
      // めいれいさせろ: これからは 自分が コマンドを えらぶ（オートの せっていは 自分と おなじ）
      a.controller = s.id;
      a.auto = !!s.char.battleSettings?.auto;
    } else if (t !== 'manual' && a.controller === s.id && !standIn) {
      // AIに まかせる（コマンドを まっていたら すぐ うごく）
      a.controller = null;
      b.setAuto(a.id, true);
    }
  }
  b.emit({ t: 'tactics', id: a.id, tactics: t, controller: a.controller || null, auto: !!a.auto });
  world.send(s, { t: 'menuRes', ok: true, text: `${a.name}の作戦を「${TACTICS[t].name}」にした。` });
  world.sendSelf(s);
  const p = partyOf(world, s);
  if (p) world.sendParty(p);
  world.markDirty();
  return { ok: true };
}

// 第111回 A班: たたかいの 中で、技を「オートで 使う／使わない」（戦いの 技の 一覧で カーソルの 技。client/battle.js の toggleAutoOff）
//   msg: { t: 'battle', actor: 戦っている 人の id, autoOff: { id: 技の id, op: 'on'（使う）・'off'（使わない） } }
//   かえられる 人は 作戦と 同じ（じぶんと じぶんの なかま）。キャラの autoOff に のこし（メニューの「オートで使う技を選ぶ」と 同じ。
//   同じ 名前の 技も いっしょ）、たたかいの 中の すがたにも すぐ 入れる（ai.js が 見る a.autoOff）。命令の 一覧（cmdOff）は かえない。
//   その場の 対戦（ctx.tactics。world/monarena-live.js）では かえない
export function battleAutoOff(world, s, ctx, msg) {
  const b = ctx.battle;
  const no = (text) => {
    world.send(s, { t: 'menuRes', ok: false, text });
    return { ok: false, reason: text };
  };
  const req = msg.autoOff && typeof msg.autoOff === 'object' ? msg.autoOff : {};
  const op = req.op === 'on' || req.op === 'off' ? req.op : null;
  const a = b.get(String(msg.actor || ''));
  const who = a && ctx.actorMap?.[a.id];
  if (!op || !a || a.side !== 'ally' || a.fled || !who || b.over || ctx.tactics) return no('今はかえられない');
  const self = who.type === 'human' && who.sid === s.id;
  const own = who.type === 'support' && who.owner === s.char.id;
  if (!self && !own) return no(`${a.name}の技はかえられない`);
  const chars = self ? [s.char] : [...new Set([companionOf(ensureCompanions(s.char), who.key)?.char, who.char].filter(Boolean))];
  if (!chars.length) return no('今はかえられない');
  const c0 = chars[0];
  const id = String(req.id || '');
  if (!ABILITIES[id] || !(a.abilities || []).includes(id)) return no('');
  // autoOff を かえる 前に、まだの 人は 今の autoOff を cmdOff に うつす（命令の 一覧は かわらない。shared/cmd-off.js）
  for (const ch of chars) fixCmdOff(ch);
  const list = toggleOffList(c0.autoOff, learnedAbilities(c0), op, id);
  if (!list) return no('');
  for (const ch of chars) {
    if (list.length) ch.autoOff = list.slice();
    else delete ch.autoOff;
  }
  a.autoOff = sameNameOff(list, a.abilities);
  b.emit({ t: 'autoOff', id: a.id, autoOff: a.autoOff.slice() });
  const name = abilityLabel(id, c0);
  world.send(s, { t: 'menuRes', ok: true, text: op === 'off' ? `${a.name}は、オートで${name}を使わない。` : `${a.name}は、オートで${name}を使う。` });
  world.sendSelf(s);
  const p = partyOf(world, s);
  if (p) world.sendParty(p);
  world.markDirty();
  return { ok: true };
}
