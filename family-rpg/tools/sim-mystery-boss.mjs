// 謎解きの扉の ボス戦（番人・犯人）を はかる
//   めやす: 家族の ふつうの 人（home）が 1回目で 勝てる わりあい ★1 95%・★2 85%・★3 70%・★4 55%・★5 40%（負けても、主の 体力は 減った まま もう 一度）。レベルは ★の めやす・装備は その ころの 店の 品
//   node tools/sim-mystery-boss.mjs [回数=8] [e,c] [★ 1,2,3,4,5] [人数 1,2,3,4,5]　WHO=auto … 全員 おまかせ・KIT=shop,star,prep … 装備・STRONG=1 … 犯人を 外した 時・LV=… 人の レベル
import { kitChar, storyHooks } from './gear-kits.mjs';
import { jobChar } from './sim-jobs.mjs';
import { Battle } from '../public/js/shared/battle.js';
import { decideAlly } from '../public/js/shared/ai.js';
import { makeRng } from '../public/js/shared/rng.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { fullHeal } from '../public/js/shared/stats.js';
import { scaleEnemy } from '../public/js/shared/data/treasure.js';
import { scaleByPeople } from '../public/js/shared/data/quests-v2.js';
import { MY_LV, STRONG } from '../public/js/shared/data/mystery.js';

const BASIC = ['warrior', 'priest', 'mage', 'monk', 'performer'], SUPER = ['hero', 'high_priest', 'daikenja', 'god_hand', 'guardian'];
// 家族の ふつうの 人: 選ぶのに 2〜6秒・3回に 1回は ただ なぐる・ときどき 見当ちがい（身を 守る）・回復に 気づかない 事も ある
const HOME = { min: 2000, more: 4000, plain: 0.33, lost: 0.08, late: 0.35 };
function homeTurn(b, a, r, dt) {
  if (!a.alive || !a.ready || a.queued) { a.think = 0; return; }
  a.think ||= HOME.min + r() * HOME.more; a.think -= dt; if (a.think > 0) return; a.think = 0;
  const hit = { type: 'attack', target: b.aliveEnemies()[0]?.id }, k = r(); let cmd = k < HOME.lost ? { type: 'defend' } : k < HOME.lost + HOME.plain ? hit : decideAlly(b, a);
  if (!cmd || cmd.type === 'ai' || (r() < HOME.late && cmd.type === 'ability' && /heal|revive|cure/i.test(ABILITIES[cmd.id]?.effect?.type || ''))) cmd = hit;
  if (!b.command(a.id, cmd).ok && !b.command(a.id, hit).ok) b.command(a.id, { type: 'defend' });
}
export function myFight(k, star, n, seed, { kit = 'shop', strong = false, lv = MY_LV[star - 1], who = 'home' } = {}) {
  const enc = FIXED_ENCOUNTERS[`my_${k}${star}`]; if (!enc) return null;
  const ps = (lv < 70 ? BASIC : SUPER).slice(0, n).map((j) => kitChar(jobChar, j, lv, kit)); for (const c of ps) fullHeal(c);
  const b = new Battle({ rng: makeRng(seed), allies: ps.map((c, i) => ({ char: c, kind: 'player', controller: `h${i}`, auto: who === 'auto', tactics: 'balanced' })), enemies: enc.group.map((q) => q[0]), boss: true, canFlee: false, hooks: storyHooks(lv), enemyMod: (m) => scaleEnemy(m, enc.enemyLv, enc.enemyPow, { curve: true }) });
  scaleByPeople(b, undefined, enc.people);
  if (strong) for (const e of b.enemies) { e.maxHp = Math.round(e.maxHp * STRONG); e.hp = e.maxHp; for (const q of ['atk', 'mag']) e[q] = Math.round(e[q] * STRONG); }
  const r = makeRng(seed + 77), dice = () => (typeof r === 'function' ? r() : r.next());
  let big = 0; const was = new Map(b.allies.map((x) => [x, x.hp]));
  let t = 0; while (!b.over && t < 15 * 60000) { b.tick(50); t += 50; if (who === 'home') for (const a of b.allies) homeTurn(b, a, dice, 50); for (const a of b.allies) { big = Math.max(big, (was.get(a) - a.hp) / a.maxHp); was.set(a, a.hp); } }
  return { big, win: b.result?.outcome === 'win' ? 1 : 0, sec: t / 1000, hp: b.allies.reduce((a, x) => a + x.hp / x.maxHp, 0) / n, foe: b.enemies.reduce((a, x) => a + Math.max(0, x.hp) / x.maxHp, 0) / b.enemies.length, down: b.allies.filter((x) => !x.alive).length, boss: b.enemies[0].maxHp };
}
if (process.argv[1]?.endsWith('sim-mystery-boss.mjs')) {
  const [N = 8, KS = 'e,c', TS = '1,2,3,4,5', PS = '1,2,3,4,5'] = process.argv.slice(2);
  for (const k of KS.split(',')) for (const t of TS.split(',').map(Number)) for (const kit of (process.env.KIT || 'shop').split(',')) console.log(`${k}${t} ${kit}: ${PS.split(',').map(Number).map((n) => { const r = Array.from({ length: +N }, (_, i) => myFight(k, t, n, 100 + i * 7919, { kit, strong: !!process.env.STRONG, who: process.env.WHO || 'home', ...(process.env.LV ? { lv: +process.env.LV } : {}) })).filter(Boolean); if (!r.length) return 'なし'; const a = (q) => r.reduce((x, y) => x + y[q], 0) / r.length; return `${n}人 勝ち${Math.round(a('win') * 100)}% ${Math.round(a('sec'))}秒 HP${Math.round(a('hp') * 100)}% 残${Math.round(a('foe') * 100)} 一撃${Math.round(a('big') * 100)}%（${Math.round(a('boss'))}）`; }).join(' ／ ')}`);
}
