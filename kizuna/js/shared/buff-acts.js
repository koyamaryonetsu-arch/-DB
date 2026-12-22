










export const BUFF_ACTS = 3;



export const REGEN_BASE = 3;
export const REGEN_SKILL = 4;


export function leftOf(b) {
return Number.isFinite(b?.left) ? b.left : Infinity;
}


export function renewLeft(cur, n = BUFF_ACTS) {
return cur && !Number.isFinite(cur.left) ? Infinity : n;
}


export const BUFF_MARKS = { atk: '攻', def: '守', agi: '速', mag: '魔', eva: 'かわ', breath: '息' };
