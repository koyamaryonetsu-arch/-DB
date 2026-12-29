// 時間で 出たり 引っこんだり する わな（影の城の 炎の 柱・時計塔の 落ちる石と 刃・第7〜8章の 水・波・つらら・砂・青い火・ゆげ）
// ・道は ふさがない（maps/index.js の isBlocked）。出て いる 時に その マスに いると、HPが へる・足が おそく なる・しばらくの 毒（data/traps.js の 表）
// ・出る 前に 合図（client/trap-view.js）。出た 直後と 引っこむ 直前（TRAP_EDGE）は 当たらない（画面と サーバーの 時計の わずかな ずれの ぶん）
// ・1回 当たると TRAP_REST の 間と、足が おそい 間は 当たらない（よけられない 間に つづけて 当てない）。同じ マスに 立ちつづけて いる 間は 1回だけ（メニューを 開いて いても、へりつづけない）
// ・当てない 人: 台本・戦い・お店の 間、通信が 切れた 人、空の 上、「ついていく」の 人（自分で よけられない）。もどった 直後は TRAP_BACK の 間 守る
// じょうたいは セッションに だけ もつ（セーブには のこさない）
import { MAPS, trapOut, trapGate } from '../maps/index.js';
import { TRAPS, TRAP_EDGE, TRAP_BACK, trapRest, trapDamage } from '../data/traps.js';
import { FIRE_HALF, firePhaseMs, fracFor } from './clock.js';
import { following } from './follow-on.js';
import { hurtChar, hurtWalkers, tellHurt, walkersOf } from './party-hurt.js';
import { POISON_RATE, POISON_STEPS, clearTrapPoison, setTrapPoison, stepTrapPoison, trapPoisonLeft } from '../trap-poison.js';
import { sceneLive } from './qv-scenes.js';
import { stepGust } from './wind18.js';
import { stepLoad18, stepSlide18 } from './c18b-play.js';
import { TEAR18C_MAPS, stepTear18c } from './c18c-play.js';
import { PLAY18D_MAPS, stepPlay18d } from './c18d-play.js';
import { PLAY19_MAPS, play19Step } from './c19a-play.js';
import { PLAY19B_MAPS, play19bStep } from './c19b-play.js';

// 今 いる マスの わなを しらべる（マスに 入った 時は world.onMove・立って いる 間に 出た 時は world.tick から）。当たったら true
export function stepTrap(world, s) {
  const now = world.now(), map = MAPS[s.map];
  // 地図が かわった・もどって きた・台本や 戦いの 間 … ここから TRAP_BACK の 間は 守る
  if (s.trapMap !== s.map || s.busy || s.away) { s.trapMap = s.map; s.trapSafe = now + TRAP_BACK; s.glass18 = null; }
  const tx = Math.floor(s.x), ty = Math.floor(s.y), spot = `${s.map}:${tx},${ty}`;
  if (s.trapSpot !== spot) s.trapSpot = null;
  if (map?.wind18?.length && now >= (s.trapSafe || 0) && !(s.busy || s.away || s.flying || !(s.char?.hp > 0) || following(world, s) || sceneLive(world, s))) return stepGust(world, s, map); // 第6部の 突風
  if ((map?.loads18 || map?.slides18) && now >= (s.trapSafe || 0) && !(s.busy || s.away || s.flying || !(s.char?.hp > 0) || following(world, s) || sceneLive(world, s))) return map.loads18 ? stepLoad18(world, s, map) : stepSlide18(world, s, map); // 第2幕: 落ちる 荷・走ると くずれる 坂
  // ↓ 跳ぶ 草・下りる ふち・葉の 船は「ついていく」の 人も 見る（リーダーと はなれた 段に いる 時だけ 跳ぶ。throwTo）。わな（破れ目・落ちる 巣）は 今までどおり 当てない
  if (TEAR18C_MAPS.has(s.map) && now >= (s.trapSafe || 0) && !(s.busy || s.away || s.flying || !(s.char?.hp > 0) || sceneLive(world, s))) return stepTear18c(world, s, map, following(world, s)); // 第3幕: 帆の 破れ目
  if (PLAY18D_MAPS.has(s.map) && now >= (s.trapSafe || 0) && !(s.busy || s.away || s.flying || !(s.char?.hp > 0) || sceneLive(world, s))) return stepPlay18d(world, s, map, following(world, s)); // 第4幕: 落ちる 巣・葉の 船・根の 橋
  if (map?.play19 && PLAY19_MAPS.has(s.map) && now >= (s.trapSafe || 0) && !(s.busy || s.away || s.flying || !(s.char?.hp > 0) || sceneLive(world, s))) return play19Step(world, s, map); // 第2章 第1幕: 跳ぶ 草・段から 下りる
  if (map?.play19b && PLAY19B_MAPS.has(s.map) && now >= (s.trapSafe || 0) && !(s.busy || s.away || s.flying || !(s.char?.hp > 0) || sceneLive(world, s))) return play19bStep(world, s, map); // 第2幕: うすい 床・段から 下りる
  if (!map || !trapGate(map, tx, ty) || s.trapSpot || now < (s.trapSafe || 0)) return false;
  if (s.busy || s.away || s.flying || !(s.char?.hp > 0) || following(world, s) || sceneLive(world, s)) return false;
  const ms = firePhaseMs(fracFor(world, s));
  if (ms < TRAP_EDGE || ms > FIRE_HALF - TRAP_EDGE) return false;
  const tr = TRAPS[trapOut(map, tx, ty, world.hasFlagFn(s))];
  if (!tr) return false;
  s.trapSpot = spot;
  s.trapSafe = now + trapRest(tr);
  if (tr.slow) s.slowUntil = Math.max(s.slowUntil || 0, now + tr.slow);
  if (tr.poison) for (const c of walkersOf(world, s)) setTrapPoison(c);
  const dmg = hurtWalkers(world, s, (max) => trapDamage(max, tr.rate));
  world.send(s, { t: 'hurt', kind: 'trap', trap: tr.kind, text: tr.text, dmg, ...(tr.slow ? { slow: tr.slow } : {}) });
  return true;
}

// わなの 毒: 歩いた 数だけ すすめる（world.onMove から。n … 前の マスから 何マス 動いたか）
export function trapPoisonWalk(world, s, n) {
  if (!(n > 0) || s.busy || s.flying) return;
  const list = walkersOf(world, s).filter(trapPoisonLeft);
  if (!list.length) return;
  let dmg = 0, tell = false;
  for (const c of list) for (let i = Math.min(n, POISON_STEPS); i > 0 && trapPoisonLeft(c); i--) {
    if (!(c.hp > 0)) { clearTrapPoison(c); tell = true; break; }
    if (!stepTrapPoison(c)) continue;
    const d = hurtChar(c, (max) => Math.max(1, Math.round(max * POISON_RATE)));
    if (c === s.char) dmg += d;
    tell = true;
  }
  if (!tell) return;
  tellHurt(world, s);
  if (dmg) world.send(s, { t: 'hurt', kind: 'trapPoison', dmg });
}

// 画面へ（snap）: おそい 時間の のこり・本人の わなの 毒
export function trapSnap(world, s) {
  const slow = Math.max(0, (s.slowUntil || 0) - world.now()), po = trapPoisonLeft(s.char) ? 1 : 0;
  return slow || po ? [Math.round(slow), po] : null;
}
// 遊び始めた: 前の わなの 毒・おそさは のこさない
export function trapOnPlay(s) {
  clearTrapPoison(s.char);
  s.slowUntil = 0; s.trapSpot = null; s.trapMap = null;
}
