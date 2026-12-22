



















export const TELL_HOLD_MAX = 20000;


export function tellHold(b, dtReal, skip = false, fam = false) {
let on = false;
if (fam) {
if (b.tell || b.holding) {
for (const h of b.humans()) {
if (!b.tell || skip || !h.alive || !h.ready) {
if (h.tellMs) h.tellMs = 0;
continue;
}
h.tellMs = (h.tellMs || 0) + dtReal;
if (h.tellMs <= TELL_HOLD_MAX) on = true;
}
}
} else {

for (const h of b.humans()) if (h.tellMs) h.tellMs = 0;
if (b.tell && !skip && !b.wait) on = b.humans().some((h) => h.alive && h.ready);
}

const all = on && (!fam || !!b.tellAll);
if (on !== !!b.holding || (on && all !== !!b.holdAll)) {
b.holding = on;
b.holdAll = all;
b.emit({ t: 'hold', on, all });
}
return on;
}
