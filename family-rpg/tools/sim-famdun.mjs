// 家族ダンジョンの 主の 戦いを はかる（人の 装備は tools/gear-kits.mjs の 物さし。店・★）
// つかいかた: node tools/sim-famdun.mjs [回数] [段 1,2,3] [人数 1,2,3,4,5]　LV=30 … 人の レベルを かえて みる
import { kitChar, storyHooks } from './gear-kits.mjs';
import { jobChar } from './sim-jobs.mjs';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { fullHeal } from '../public/js/shared/stats.js';
import { scaleEnemy } from '../public/js/shared/data/treasure.js';
import { scaleByPeople } from '../public/js/shared/data/quests-v2.js';
import { FD_LIST, FD_WEAK, fdEnc } from '../public/js/shared/data/family-dungeon.js';
import { setupFd } from '../public/js/shared/battle-fd.js';
const [N = 12, TS = '1,2,3', PS = '1,2,3,4,5'] = process.argv.slice(2);
const BASIC = ['warrior', 'priest', 'mage', 'monk', 'performer'], SUPER = ['hero', 'high_priest', 'daikenja', 'god_hand', 'guardian'];
export function fdFight(tier, n, last, seed, lv, kit, room = tier === 3 ? 2.4 : 1.6) {
  const enc = FIXED_ENCOUNTERS[fdEnc(tier, last)], ps = (lv < 70 ? BASIC : SUPER).slice(0, n).map((j) => kitChar(jobChar, j, lv, kit));
  for (const c of ps) fullHeal(c);
  const b = new Battle({ rng: makeRng(seed), allies: ps.map((c, i) => ({ char: c, kind: 'player', controller: `h${i}`, auto: true, tactics: 'balanced' })), enemies: enc.group.map((q) => q[0]), boss: true, canFlee: false, hooks: storyHooks(lv), enemyMod: (m) => scaleEnemy(m, enc.enemyLv, enc.enemyPow, { curve: true }) });
  scaleByPeople(b, undefined, enc.people);
  setupFd(b, { weak: FD_WEAK.base + FD_WEAK.room * room, flee: !last });
  let t = 0; while (!b.over && t < 15 * 60000) { b.tick(50); t += 50; }
  return { win: b.result?.outcome === 'win', sec: t / 1000, hp: b.allies.reduce((a, x) => a + x.hp / x.maxHp, 0) / n, down: b.allies.filter((x) => !x.alive).length, boss: b.enemies[0].maxHp };
}
if (process.argv[1].endsWith('sim-famdun.mjs')) for (const t of TS.split(',').map(Number)) for (const kit of (process.env.KIT || 'shop').split(',')) for (const n of PS.split(',').map(Number)) {
  const lv = Number(process.env.LV) || FD_LIST[0].lv[t - 1], out = [0, 1].map((last) => { const r = Array.from({ length: +N }, (_, i) => fdFight(t, n, last, 100 + i * 7919, lv, kit)), avg = (k) => r.reduce((a, x) => a + Number(x[k]), 0) / r.length; return `${last ? 'おわり' : '1回目'} 勝ち${Math.round(avg('win') * 100)}% ${avg('sec').toFixed(0)}秒 HP${Math.round(avg('hp') * 100)}% 倒れ${avg('down').toFixed(1)}（主HP ${Math.round(avg('boss'))}）`; });
  console.log(`段${t} Lv${lv} ${kit} ${n}人: ${out.join(' ／ ')}`);
}
