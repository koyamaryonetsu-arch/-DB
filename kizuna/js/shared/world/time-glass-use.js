


import { ScriptRun } from './scripts.js?v=a8f9a6908581';
import { glassCheck, glassCompanions, shiftSteps, GLASS_TEXT } from './time-glass.js?v=a8f9a6908581';


export function useTimeGlass(world, s, reply) {
const r = glassCheck(world, s);
if (!r.ok) return reply(false, GLASS_TEXT[r.key] || GLASS_TEXT.none);
const others = glassCompanions(world, s);
const go = (movers) => shiftSteps(r.to, movers);
const steps = others.length
? [['choice', '家族も一緒に、時を越える？', ['みんなで', 'ひとりで', 'やめる'], [go([s, ...others]), go([s]), []]]]
: go([s]);
const run = new ScriptRun(world, s, [s, ...others], steps, { scriptId: 'time_glass', owner: s });
run.start();
return reply(true, '');
}
