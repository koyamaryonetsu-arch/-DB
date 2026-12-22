






import { MAPS } from '../maps/index.js?v=d0c8a3112ff6';

import { stepGear } from './tokei-gear.js?v=d0c8a3112ff6';

export const STOP_TEXT = {
start: (n) => `止まった部屋だ。\n魔物も水も、時が止まって、ぴくりとも動かない。\n（止まりが切れるまで、あと${n}歩くらい）`,
half: (n) => `カチ…カチ…。\n止まった時が、少しずつ動き出そうとしている…（あと${n}歩）`,
back: '時が動き出した！\n目をさました魔物におされて、部屋の入口にもどされてしまった…。\n（止まった水の上なら、近道できるかもしれない）',
};
export const STOP_WARN = 5;


export function stepTokei(world, s, tx, ty) {
stepGear(world, s, tx, ty);
const map = MAPS[s.map];
const rooms = map?.stopRooms;
const k = rooms ? ty * map.w + tx : -1;
const room = rooms?.find((r) => r.cells.has(k));
if (!room) {
if (s.stopRoom) s.stopRoom = null;
return false;
}
const st = s.stopRoom;
if (!st || st.map !== map.id || st.id !== room.id) {
s.stopRoom = { map: map.id, id: room.id, left: room.steps - 1 };
world.send(s, { t: 'toast', text: STOP_TEXT.start(room.steps) });
return false;
}
if (st.left <= 0) {
s.stopRoom = null;
world.placeSession(s, map.id, room.back.x, room.back.y, 'down', true);
world.send(s, { t: 'toast', text: STOP_TEXT.back });
return true;
}
st.left -= 1;
if (st.left === STOP_WARN) world.send(s, { t: 'toast', text: STOP_TEXT.half(st.left) });
return false;
}
