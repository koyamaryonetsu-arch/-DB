// 第117回 T班: 魔物の 卵（せかいの しくみ）: 宝箱で もらう・歩いて あたためる・かえる・メニューで あずける
// データ・きまりは data/eggs.js。画面は client/ui/eggs.js（メニューの「道具」の「魔物の卵」）
import { MONSTERS } from '../data/monsters.js';
import { computeStats } from '../stats.js';
import {
  EGG_WARM_MAX, EGG_BOX_MAX, makeEgg, eggName, eggRarLabel, eggStage, rollHatch, repairEggs,
} from '../data/eggs.js';
import { VARIANT_KINDS, colorMon } from '../data/variants.js';
import { companionOf, ensureStorage } from './party.js';
import { grantPrizeMonster } from './prizes-r50.js';
import { runSteps } from './scripts.js';
import { isNightFor } from './clock.js';

const warmOf = (c) => (Array.isArray(c.eggs) ? c.eggs : (c.eggs = []));
const boxOf = (c) => (Array.isArray(c.eggBox) ? c.eggBox : (c.eggBox = []));
const tidy = (c) => {
  if (Array.isArray(c.eggs) && !c.eggs.length) delete c.eggs;
  if (Array.isArray(c.eggBox) && !c.eggBox.length) delete c.eggBox;
};

// 卵を 1こ わたす（あたためる 卵が 3こ より 少なければ あたためる・ほかは あずかり所）。どちらも いっぱいなら null
// → { egg, where: 'warm' | 'box' }
export function grantEgg(world, c, cave, lv) {
  repairEggs(c);
  const egg = makeEgg(world.rng, cave, lv, world.now());
  let where = null;
  if (warmOf(c).length < EGG_WARM_MAX) { c.eggs.push(egg); where = 'warm'; }
  else if (boxOf(c).length < EGG_BOX_MAX) { c.eggBox.push(egg); where = 'box'; }
  tidy(c);
  if (!where) return null;
  world.markDirty();
  return { egg, where };
}

// 主の 卵の 宝箱を 開けた（world.js の openChest。chest.egg … { theme, gold, mystery }）。1人 1こ
export function eggChestSteps(world, s, chest) {
  const c = s.char;
  const got = grantEgg(world, c, chest.egg, chest.egg.lv || parseLv(s.map));
  const steps = [['sfx', 'chest'], ['chestOpen', chest.id]];
  if (!got) {
    steps.push(['say', null, `${c.name}は宝箱を開けた！\n魔物の卵が入っている…\nしかし、卵がいっぱいで、もう持てない…`]);
    return steps;
  }
  c.chests[chest.id] = true;
  const { egg, where } = got;
  steps.push(
    ['sfx', 'sparkle'],
    ['showEgg', egg],
    ['say', null, `${c.name}は宝箱を開けた！\n${eggName(egg)}（${eggRarLabel(egg)}）を手に入れた！`],
    ['say', null, where === 'warm'
      ? '卵を温めながら歩くと、いつか魔物が生まれるらしい。\n（メニューの「道具」→「魔物の卵」で、様子が見られる）'
      : `温めている卵が${EGG_WARM_MAX}こあるので、\n${eggName(egg)}は卵の預かり所へ送った。`],
    ['showEgg', null],
  );
  world.markDirty();
  return steps;
}
// 宝の洞窟の マップ ID から 地図の レベル
function parseLv(mapId) {
  const m = /^tm_[0-9a-z]+_(\d+)_/.exec(String(mapId || ''));
  return m ? Number(m[1]) : 1;
}

// ───────────── 歩いて あたためる（world.js の onMove）─────────────
// n … 歩いた マスの 数。かえる 卵が あれば かえす（1回に 1こ）。ひびが ふえたら 画面へ 知らせる
// sky … 今の 所の 天気（world/weather.js）。晴れの 昼は 1わり 早く たまる（10歩ごとに ＋1。はしたは セーブに 入れない）
export const EGG_SUN = 0.1;
export function eggSteps(world, s, n, sky = null) {
  const c = s?.char;
  if (!c || !Array.isArray(c.eggs) || !c.eggs.length || !(n > 0)) return;
  if (sky?.kind === 'clear' && n > 0 && !isNightFor(world, s)) {
    s.eggSun = (s.eggSun || 0) + n * EGG_SUN;
    const more = Math.floor(s.eggSun + 1e-9);
    s.eggSun -= more;
    n += more;
  }
  let changed = false, ready = null;
  for (const egg of c.eggs) {
    const before = eggStage(egg);
    egg.steps = Math.min(egg.need, (Number(egg.steps) || 0) + n);
    const after = eggStage(egg);
    if (after !== before) {
      changed = true;
      if (after === 3) world.send(s, { t: 'toast', text: `${eggName(egg)}にひびが入った！もうすぐかえりそうだ！` });
    }
    if (egg.steps >= egg.need && !ready) ready = egg;
  }
  world.markDirty();
  if (ready && !s.busy) {
    if (hatchEgg(world, s, ready)) return;
  }
  if (changed) world.sendSelf(s);
}

// 卵が かえる（仲間の しくみ。パーティー → 馬車 → 酒場 → いっぱいなら 魔物預かり所。world/prizes-r50.js の grantPrizeMonster）
export function hatchEgg(world, s, egg) {
  const c = s.char;
  const { species, color } = rollHatch(world.rng, egg);
  const r = grantPrizeMonster(world, s, species);
  if (!r.ok) {
    // 仲間も 魔物預かり所も いっぱい: 卵は かえらずに 待つ（1回だけ 知らせる）
    if (!s.eggFullTold) {
      s.eggFullTold = true;
      world.send(s, { t: 'toast', text: `${eggName(egg)}がかえりそう！でも仲間も預かり所もいっぱいだ…` });
    }
    return false;
  }
  s.eggFullTold = false;
  c.eggs = (c.eggs || []).filter((e) => e !== egg);
  tidy(c);
  const entry = companionOf(c, r.key) || ensureStorage(c).storage.find((e) => e.key === r.key);
  const ch = entry?.char;
  if (ch) {
    ch.hatched = egg.theme;
    if (color) {
      ch.color = color;
      const st = computeStats(ch);
      ch.hp = st.maxHp;
      ch.mp = st.maxMp;
    }
  }
  c.bestiary = c.bestiary || {};
  const b = c.bestiary[species] || (c.bestiary[species] = {});
  b.hatch = (b.hatch || 0) + 1;
  if (color) b[`color_${color}`] = (b[`color_${color}`] || 0) + 1;
  const where = { party: 'パーティーに加わった！', wagon: '馬車に乗った！', tavern: '酒場で待っている。', storage: '仲間がいっぱいなので、魔物預かり所で待っている。' }[r.where] || '仲間になった！';
  const monName = MONSTERS[species]?.name || '魔物';
  const shiny = color ? `なんと、${VARIANT_KINDS[color]?.prefix || ''}色の、めずらしい色違いだ！\n` : '';
  runSteps(world, s, [
    ['showEgg', { ...egg, steps: egg.need, hatching: true }],
    ['sfx', 'sparkle'],
    ['say', null, `おや？\n${eggName(egg)}の様子が…！`],
    ['shake'],
    ['showEgg', null],
    ['showMon', color ? colorMon(species, color) : species],
    ['sfx', 'item'],
    ['say', null, `卵がかえった！\n${monName}が生まれた！`],
    ['say', null, `${shiny}${r.name}が仲間になった！\n${r.name}は${where}`],
    ['showMon', null],
  ]);
  world.markDirty();
  return true;
}

// ───────────── メニュー（world.js の onMenu の action 'egg'）─────────────
//   op 'warm' … あずかり所の 卵を あたためる（3こ まで）/ op 'store' … あたためて いる 卵を あずかり所へ
export function eggMenu(world, s, msg) {
  const c = s.char;
  const reply = (ok, text) => {
    world.send(s, { t: 'menuRes', ok, text });
    world.sendSelf(s);
    world.markDirty();
  };
  if (s.busy) return reply(false, '今はできません');
  repairEggs(c);
  const id = String(msg.id || '');
  if (msg.op === 'warm') {
    const egg = (c.eggBox || []).find((e) => e.id === id);
    if (!egg) return reply(false, '');
    if ((c.eggs || []).length >= EGG_WARM_MAX) return reply(false, `温められる卵は${EGG_WARM_MAX}こまで。\nほかの卵を預けてから、温めよう。`);
    c.eggBox = c.eggBox.filter((e) => e !== egg);
    warmOf(c).push(egg);
    tidy(c);
    return reply(true, `${eggName(egg)}を温めはじめた。`);
  }
  if (msg.op === 'store') {
    const egg = (c.eggs || []).find((e) => e.id === id);
    if (!egg) return reply(false, '');
    if ((c.eggBox || []).length >= EGG_BOX_MAX) return reply(false, '卵の預かり所がいっぱいです。');
    c.eggs = c.eggs.filter((e) => e !== egg);
    boxOf(c).push(egg);
    tidy(c);
    return reply(true, `${eggName(egg)}を卵の預かり所に預けた。\n（歩いた分は、そのまま）`);
  }
  return reply(false, '');
}
