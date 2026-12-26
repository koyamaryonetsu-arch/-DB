// フィールドの 呪文と 道具（サーバーの きまり）: リレミト・トヘロス・マモノヨセ・聖水・魔物よせの笛
//   データは data/abilities-field27.js
//
// 魔物よけ（トヘロス・聖水）と 魔物よせ（マモノヨセ・魔物よせの笛）
// ・s.repelUntil … 魔物よけが 切れる 時こく（今までの 聖水と 同じ。world/monsters.js が 見る）
// ・s.lureUntil  … 魔物よせが 切れる 時こく（world/monsters.js・battles.js が 見る）
// ・char.aura    … 画面に 出す しるし { kind: 'repel'|'lure', until, name }（client/ui/hud.js。セーブに のこっても 時こくで 切れる）
// ・あとから 使った ほうが 勝つ（片方を 使うと もう 片方は 消える）
// ・家族と いっしょの ときは、同じ 場所に いる パーティーの 家族にも 効く
import { MAPS } from '../maps/index.js';
import { ABILITIES } from '../data/abilities.js';
import { ITEMS } from '../data/items.js';
import { AURA_NAMES, LURE } from '../data/abilities-field27.js';
import { mpCost, itemCount, removeItem } from '../stats.js';
import { partyOf } from './party.js';
import { isDungeonMap, dungeonExit } from './escape.js';
import { secretEscape } from './secret.js';
import { fdEscape } from './family-dungeon.js';
import { isFdRunMap } from '../data/family-dungeon.js';
import { SD_NAME } from '../data/secret.js';
import { warpParty, warpOwner } from './travel.js';
import { noExitText } from '../data/warp-kinds.js';
import { rollGroup } from './monsters.js';
import { ENCOUNTER_TABLES } from '../data/encounters.js';
import { MONSTERS } from '../data/monsters.js';

// ここで あつかう 効き目
export const FIELD27_EFFECTS = new Set(['exit', 'repel', 'lure']);

// 今 効いている もの（'repel' / 'lure' / null）
export function auraOf(s, now) {
  if (!s) return null;
  if (s.lureUntil > now) return 'lure';
  if (s.repelUntil > now) return 'repel';
  return null;
}
export const lureOn = (s, now) => !!s && s.lureUntil > now;

// 魔物よせの 戦い: 出現表から 組を ふりなおして、強い ほう（経験値の 合計が 多い ほう）に する
//   きらきらぷるりんなど 逃げる 魔物の 組・出現表の ない 魔物は そのまま
export function lureGroup(world, sym) {
  const table = ENCOUNTER_TABLES[sym.table];
  if (!table || !Array.isArray(sym.group) || sym.sp === 'kirakira') return sym.group;
  const power = (g) => g.reduce((a, sp) => a + (MONSTERS[sp]?.exp || 0), 0);
  let best = sym.group;
  for (let i = 1; i < LURE.strong; i++) {
    const g = rollGroup(world.rng, sym.table);
    if (power(g) > power(best)) best = g;
  }
  return best;
}

// 効き目を つける 人: 自分と、同じ 場所に いる パーティーの 家族
function auraTargets(world, s) {
  const out = [s];
  const p = partyOf(world, s);
  for (const sid of p?.members || []) {
    const m = world.sessions.get(sid);
    if (m && m !== s && m.inWorld && m.char && m.map === s.map) out.push(m);
  }
  return out;
}

// kind: 'repel' | 'lure'、seconds: 何秒、name: しるしに 出す 名前
export function setAura(world, s, kind, seconds, name) {
  const now = world.now();
  const until = now + seconds * 1000;
  const people = auraTargets(world, s);
  for (const m of people) {
    if (kind === 'lure') {
      m.lureUntil = until;
      m.repelUntil = 0;
    } else {
      m.repelUntil = until;
      m.lureUntil = 0;
    }
    m.char.aura = { kind, until, name: name || AURA_NAMES[kind] };
    if (m !== s) {
      world.sendSelf(m);
      world.send(m, { t: 'toast', text: kind === 'lure' ? `${s.char.name}の${name}で、魔物がどんどん寄ってくる…！` : `${s.char.name}の${name}で、弱い魔物が近よらなくなった。` });
    }
  }
  world.markDirty?.();
  return people.length;
}

const auraText = (kind, before) => {
  const swap = before && before !== kind ? (kind === 'lure' ? '\n（魔物よけの力は消えた）' : '\n（魔物よせの力は消えた）') : '';
  return kind === 'lure' ? `しばらく魔物がよく出て、強い魔物の組も出やすくなる！${swap}` : `しばらく弱い魔物が寄ってこない。${swap}`;
};

// 道具（聖水・魔物よせの笛。world/services.js の useItem から）
export function useAuraItem(world, s, id, reply) {
  const c = s.char;
  const it = ITEMS[id];
  if (!it || itemCount(c, id) < 1) return reply(false, '持っていない');
  const kind = it.effect.type;
  const before = auraOf(s, world.now());
  removeItem(c, id, 1);
  const n = setAura(world, s, kind, it.effect.seconds, it.name);
  const head = kind === 'lure' ? `${c.name}は${it.name}をふいた！\nピィーーッ…！` : `${c.name}は${it.name}をふりまいた！`;
  return reply(true, `${head}\n${auraText(kind, before)}${n > 1 ? '\n（一緒にいる家族にも効く）' : ''}`);
}

// 呪文（リレミト・トヘロス・マモノヨセ。world/services.js の 'cast' から）。reply(ok, text)
export function castField27(world, s, caster, id, reply) {
  const a = ABILITIES[id];
  const type = a.effect?.type;
  const head = `${caster.name}は${a.name}を唱えた！`;
  if (type === 'exit') {
    // リレミト: みちびきの糸と 同じ（world/escape.js）。使えない 所では MPは へらない
    const here = MAPS[s.map];
    if (!isDungeonMap(here)) return reply(false, `${head}\nしかし、何も起こらなかった…\n（${a.name}は、洞窟や塔の中で使う呪文）`);
    // 第79回: ひみつのダンジョンの 階: 入口の 広間へ（いっしょの 家族も。全滅で もどる 時と おなじ あつかい。world/secret.js）
    if (here.sd?.floor) {
      const cost = mpCost(caster, id);
      if (caster.mp < cost) return reply(false, 'MPが足りない！');
      caster.mp -= cost;
      const note = secretEscape(world, s, a.name);
      return reply(true, `${head}\nまばゆい光に包まれて、${SD_NAME}の入口へもどってきた！\n${note}`);
    }
    // 家族ダンジョンの 部屋: 使った 人だけ 広間へ（糸と 同じ）
    if (isFdRunMap(s.map)) {
      const cost = mpCost(caster, id);
      if (caster.mp < cost) return reply(false, 'MPが足りない！');
      caster.mp -= cost;
      return reply(true, `${head}\nまばゆい光に包まれて、${fdEscape(world, s)}`);
    }
    if (here.noEscape) return reply(false, `${head}\nしかし、不思議な力にはばまれて、何も起こらなかった！\n（${here.noEscapeHint || '来た道を歩いてもどろう'}）`);
    const wait = noExitText(here, warpOwner(world, s)?.flags);
    if (wait) return reply(false, `${caster.name}は${a.name}を唱えようとした…。\n（${wait}）`);
    const to = dungeonExit(world, s);
    if (!to) return reply(false, `${head}\nしかし、出口が見つからない…`);
    const cost = mpCost(caster, id);
    if (caster.mp < cost) return reply(false, 'MPが足りない！');
    caster.mp -= cost;
    // 「ついていく」なかま・いっしょの 家族も（糸・ルーラと 同じ。travel.js）
    warpParty(world, s, to, { exit: true, name: here.name.split('　')[0] });
    return reply(true, `${head}\nまばゆい光に包まれて、${here.name.split('　')[0]}の外へもどってきた！`);
  }
  if (type === 'repel' || type === 'lure') {
    const cost = mpCost(caster, id);
    if (caster.mp < cost) return reply(false, 'MPが足りない！');
    const before = auraOf(s, world.now());
    caster.mp -= cost;
    const n = setAura(world, s, type, a.effect.seconds, a.name);
    return reply(true, `${head}\n${auraText(type, before)}${n > 1 ? '\n（一緒にいる家族にも効く）' : ''}`);
  }
  return reply(false, '今は使えない');
}
