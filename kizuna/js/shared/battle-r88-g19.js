





export function r88g19AfterUse(b, c, a, ev) {
if (!a?.r88Dodge || !c?.alive) return;
c.r88Dodge = a.r88Dodge;
ev.lines.push(`（${c.name}は、次に受ける攻撃を1回かわす）`);
}


export function r88DodgeTake(c, t, estimate = false) {
if (estimate || !t?.r88Dodge || !c || c.side === t.side) return false;
t.r88Dodge -= 1;
if (t.r88Dodge <= 0) delete t.r88Dodge;
return true;
}
