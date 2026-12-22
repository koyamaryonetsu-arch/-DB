







export const OPEN_GUARD_MS = 600;


const GROW_RE = /^([^　]+)　([^！]*Lv\d+→\d+)！(?:　(.*))?$/;



export function growthParts(line) {
const m = GROW_RE.exec(String(line || ''));
if (!m) return null;
return { name: m[1], ups: m[2], level: /^Lv\d+→/.test(m[2]), stats: m[3] || '' };
}


export function resultKind(line) {
const s = String(line || '');
const g = growthParts(s);
if (g) return g.level ? 'level' : 'job';
if (/^覚えた：/.test(s)) return 'learn';

if (/^ボーナス：/.test(s)) return 'learn';

if (/職業レベルが\d+に上がった/.test(s)) return 'job';
if (/のレベルが\d+に上がった/.test(s)) return 'level';
if (/(覚えた|ひらめいた)！/.test(s) || /になれるようになった|をマスターした|ヒントを見つけた/.test(s)) return 'learn';
if (/ゴールドを手に入れた/.test(s)) return 'gold';
if (/を手に入れた！|を拾った！/.test(s)) return 'item';
if (/を持っていた！/.test(s)) return 'found';
if (/経験値/.test(s)) return 'exp';
if (/^(HP|MP|力|守り|素早さ|魔力|回復)\+\d/.test(s)) return 'stats';
return 'other';
}


export function levelUpName(line) {
const g = growthParts(line);
if (g) return g.level ? g.name : null;
const m = /^(.+?)のレベルが\d+に上がった/.exec(String(line || ''));
return m ? m[1] : null;
}


export class ResultSheet {
constructor(lines, now = 0) {
this.lines = (lines || []).filter((l) => l !== '' && l != null);
this.rows = this.lines.map((line) => ({ line, kind: resultKind(line), grow: growthParts(line) }));
this.readyAt = this.lines.length ? now + OPEN_GUARD_MS : now;
this.closed = false;
}


get levelNames() {
return this.rows.map((r) => levelUpName(r.line)).filter(Boolean);
}

has(kind) {
return this.rows.some((r) => r.kind === kind);
}

tap(now) {
if (this.closed || now < this.readyAt) return null;
this.closed = true;
return { close: true };
}

waitLeft(now) {
return Math.max(0, this.readyAt - now);
}
}
