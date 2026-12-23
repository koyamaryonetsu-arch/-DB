





import { ITEMS } from '../data/items.js?v=bcf5f347c9f8';
import { MONSTERS } from '../data/monsters.js?v=bcf5f347c9f8';
import { addItem } from '../stats.js?v=bcf5f347c9f8';
import { dayKeyOf, tokiPhantomBase } from '../data/encounters-tokei6.js?v=bcf5f347c9f8';
import { tokiPhantomId } from '../data/monsters-tokei6.js?v=bcf5f347c9f8';
import { TOKI_PHANTOM_REWARD } from '../data/items-tokei6.js?v=bcf5f347c9f8';
import { familyChar, BOARD_KINDS } from './family-board.js?v=bcf5f347c9f8';

export const TOKI_PHANTOM_ENC = 'toki_phantom';

BOARD_KINDS.toki_phantom = BOARD_KINDS.toki_phantom || '時のまぼろし';

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

export function tokiState(c) {
const s = isObj(c?.tokiPhantom) ? c.tokiPhantom : {};
return { day: typeof s.day === 'string' ? s.day.slice(0, 10) : '', wins: Number.isFinite(s.wins) && s.wins > 0 ? Math.floor(s.wins) : 0 };
}

export const tokiPhantomDone = (c, now) => tokiState(c).day === dayKeyOf(now);

export function tokiPhantomToday(now) {
const base = tokiPhantomBase(now);
const id = tokiPhantomId(base);
return { base, id, name: MONSTERS[id]?.name || '' };
}


export function tokiPhantomAfter(world, ctx, sessions, perSession, outcome) {
if (ctx?.opts?.fixed !== TOKI_PHANTOM_ENC || outcome !== 'win') return;
const now = world.now();
const day = dayKeyOf(now);
const foe = ctx.battle.enemies.find((e) => e.boss) || ctx.battle.enemies[0];
const { id, n } = TOKI_PHANTOM_REWARD;
const names = sessions.map((m) => m.char?.name).filter(Boolean);
for (const m of sessions) {
const c = m.char;
if (!c || c.species) continue;
const L = (perSession[m.id] = perSession[m.id] || { lines: [] }).lines;
const st = tokiState(c);
const first = st.wins === 0;
if (st.day !== day) {
addItem(c, id, n);
st.day = day;
L.push(`★ ${c.name}は${ITEMS[id].name}を${n}つ手に入れた！（時のまぼろしのごほうびは、1日1回）`);
} else L.push('（今日の時のまぼろしのごほうびは、もうもらった。また明日！）');
st.wins++;
c.tokiPhantom = st;
if (first && familyChar(world, c)) {
const with_ = names.length > 1 ? `${names.join('と')}で` : `${c.name}一人で`;
try {
world.boardPost?.({
kind: 'toki_phantom', by: c.name, charId: c.id,
title: `${c.name}が時のまぼろしに勝った！`,
detail: `${with_}、${foe?.name || '時のまぼろし'}に勝った。（Lv${c.level}）\n時のまぼろしは、日ごとに、姿が変わる。勝つと、1日1回、${ITEMS[id].name}がもらえる。`,
});
} catch { /* けいじ板が なくても 戦いの おわりは とめない */ }
}
}
world.markDirty?.();
}


const note = (text) => ['say', null, text];
export async function tokiPhantomRun(run) {
const c = run.init.char;
const now = run.world.now();
const t = tokiPhantomToday(now);
const steps = [note(`止まった時の間に、${t.name}が、ゆらゆらとうかんでいる…！`)];
if (tokiPhantomDone(c, now)) steps.push(note('（今日のごほうびは、もうもらった。戦うことはできるが、ごほうびは、また明日）'));
else steps.push(note('（勝つと、1日に1回、ごほうびがもらえるようだ…）'));
steps.push(['choice', `${t.name}と戦う？`, ['戦う', 'やめる'], [
[['sfx', 'encounter'], ['battle', TOKI_PHANTOM_ENC]],
[note('…まぼろしは、しずかにゆれている。')],
]]);
return run.runSteps(steps);
}
