// 第5部 第2・3章の 入口（まえの 幕の 地図から 先の 幕へ 入る 道・ふむ所・人・調べる所）。c16-int.test.js が、旗を 開けた 形・閉じた 形の 両方で 動かす
//   開いた 形 … まえの 幕を 終えて いない 人には、どれも 出ない ／ 閉じた 形 … 道が 1つも ない
import { MAPS, condOk } from '../public/js/shared/maps/index.js';

const ACTS = ['c16a', 'c16b', 'c16c', 'c16d', 'c17a', 'c17b', 'c17c', 'c17d'];
const NEED = { c16a: ['c15_clear'], c16b: ['c16_act1'], c16c: ['c16_act1'], c16d: ['c16_act2', 'c16_act3'], c17a: ['c16_act4'], c17b: ['c17_act1'], c17c: ['c17_act2'], c17d: ['c17_act3'] };
const END = { c16_act1: 'c16a', c16_act2: 'c16b', c16_act3: 'c16c', c16_act4: 'c16d', c17_act1: 'c17a', c17_act2: 'c17b', c17_act3: 'c17c', c17_clear: 'c17d' };
const actOf = (s) => ACTS.indexOf(/^c1[67][a-d]/.exec(String(s))?.[0]);
const seen = new Set(), bad = [], ways = [];
for (const m of Object.values(MAPS)) for (const [kind, list] of [['warp', m.warps], ['trigger', m.triggers], ['action', m.actions], ['npc', m.npcs]]) for (const o of list || []) {
  const id = kind === 'warp' ? o.to?.map : o.script, to = actOf(id);
  if (to < 0 || to <= actOf(m.id)) continue; // うしろの 幕へ もどる 道は いつでも よい
  const name = `${kind} ${m.id} → ${id}`;
  if (kind === 'warp') ways.push(name);
  seen.add(ACTS[to]);
  for (const miss of NEED[ACTS[to]]) {
    const has = (f) => f !== miss && (END[f] ? ACTS.indexOf(END[f]) : actOf(f)) < to; // まえの 幕の しるしは 全部 ある・1つだけ たりない
    if (!o.show || condOk(o.show, has)) bad.push(`${name}（${miss} が ない）`);
  }
}
console.log(JSON.stringify({ seen: [...seen].sort(), bad, ways }));
