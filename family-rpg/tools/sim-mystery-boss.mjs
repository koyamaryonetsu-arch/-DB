// 謎解きの扉の ボス戦（番人・犯人）を はかる。めやす: 1回 1〜2分・だいたい 勝てる（全員 おまかせで）
//   node tools/sim-mystery-boss.mjs [回数=8] [e,c] [★ 1,2,3,4,5] [人数 1,2,3,4,5]　KIT=shop,mid … 装備・STRONG=1 … 犯人を 外した 時・LV=… 人の レベル
import { kitChar, storyHooks } from './gear-kits.mjs';
import { jobChar } from './sim-jobs.mjs';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { fullHeal } from '../public/js/shared/stats.js';
import { scaleEnemy } from '../public/js/shared/data/treasure.js';
import { scaleByPeople } from '../public/js/shared/data/quests-v2.js';
import { MY_LV, STRONG } from '../public/js/shared/data/mystery.js';

const BASIC = ['warrior', 'priest', 'mage', 'monk', 'performer'], SUPER = ['hero', 'high_priest', 'daikenja', 'god_hand', 'guardian'];
export function myFight(k, star, n, seed, { kit = 'shop', strong = false, lv = MY_LV[star - 1] } = {}) {
  const enc = FIXED_ENCOUNTERS[`my_${k}${star}`]; if (!enc) return null;
  const ps = (lv < 70 ? BASIC : SUPER).slice(0, n).map((j) => kitChar(jobChar, j, lv, kit)); for (const c of ps) fullHeal(c);
  const b = new Battle({ rng: makeRng(seed), allies: ps.map((c, i) => ({ char: c, kind: 'player', controller: `h${i}`, auto: true, tactics: 'balanced' })), enemies: enc.group.map((q) => q[0]), boss: true, canFlee: false, hooks: storyHooks(lv), enemyMod: (m) => scaleEnemy(m, enc.enemyLv, enc.enemyPow, { curve: true }) });
  scaleByPeople(b, undefined, enc.people);
  if (strong) for (const e of b.enemies) { e.maxHp = Math.round(e.maxHp * STRONG); e.hp = e.maxHp; for (const q of ['atk', 'mag']) e[q] = Math.round(e[q] * STRONG); }
  let t = 0; while (!b.over && t < 15 * 60000) { b.tick(50); t += 50; }
  return { win: b.result?.outcome === 'win' ? 1 : 0, sec: t / 1000, hp: b.allies.reduce((a, x) => a + x.hp / x.maxHp, 0) / n, down: b.allies.filter((x) => !x.alive).length, boss: b.enemies[0].maxHp };
}
if (process.argv[1]?.endsWith('sim-mystery-boss.mjs')) {
  const [N = 8, KS = 'e,c', TS = '1,2,3,4,5', PS = '1,2,3,4,5'] = process.argv.slice(2);
  for (const k of KS.split(',')) for (const t of TS.split(',').map(Number)) for (const kit of (process.env.KIT || 'shop').split(',')) console.log(`${k}${t} ${kit}: ${PS.split(',').map(Number).map((n) => { const r = Array.from({ length: +N }, (_, i) => myFight(k, t, n, 100 + i * 7919, { kit, strong: !!process.env.STRONG, ...(process.env.LV ? { lv: +process.env.LV } : {}) })).filter(Boolean); if (!r.length) return 'なし'; const a = (q) => r.reduce((x, y) => x + y[q], 0) / r.length; return `${n}人 勝ち${Math.round(a('win') * 100)}% ${Math.round(a('sec'))}秒 HP${Math.round(a('hp') * 100)}% 倒${a('down').toFixed(1)}（${Math.round(a('boss'))}）`; }).join(' ／ ')}`);
}
