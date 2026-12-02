// 第110回 T班: 第3部の ボス 25戦の 魔物と 技の 一らん（攻撃力・魔力・HP・技の 種類・倍率・もとの 数）
//   node tools/sim-r110-moves.mjs [ボス,…]
process.env.KIT = 'shop';
const { CH9_IDS } = await import('./sim-ch9.mjs');
await import('./sim-ch10.mjs');
await import('./sim-ch11.mjs');
const { BOSSES25 } = await import('./sim-r110.mjs');
const { MONSTERS } = await import('../public/js/shared/data/monsters.js');
const { ABILITIES } = await import('../public/js/shared/data/abilities.js');
const { FIXED_ENCOUNTERS } = await import('../public/js/shared/data/encounters.js');

const bosses = process.argv[2] ? process.argv[2].split(',') : BOSSES25;
for (const boss of bosses) {
  const g = FIXED_ENCOUNTERS[CH9_IDS[boss]].group;
  console.log(`■ ${boss}（${CH9_IDS[boss]}）`);
  for (const [sp] of g) {
    const m = MONSTERS[sp];
    console.log(`  ${sp} ${m.name} Lv${m.lv} HP${m.hp} 攻${m.str} 魔${m.mag} 守${m.def} 速${m.agi} turns${m.turns || 1} speed${m.speed || '-'}`);
    for (const a of m.actions) {
      const ab = ABILITIES[a.id];
      const e = ab?.effect?.type === 'multi' ? ab.effect.parts?.[0] : ab?.effect;
      console.log(`    w${a.w} ${a.id} ${ab?.name || ''} ${ab?.target || ''} ${e?.type || ''} ${e?.mult != null ? 'mult' + e.mult : ''} ${e?.base ? 'base' + JSON.stringify(e.base) : ''} ${e?.hits ? 'hits' + e.hits : ''} ${a.cond || ''}`);
    }
  }
}
