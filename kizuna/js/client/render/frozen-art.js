


import { Painter } from './pixel.js?v=920969a41edb';

function paintAltar(f) {
const p = new Painter(16, 21);
const g = f ? '#ffffff' : '#bfe6ff';
p.stamp(0, 0, [
'................',
'.......g........',
'....g..g..g.....',
'.....g.g.g......',
'...gggg.gggg....',
'.....g.g.g......',
'....g..g..g.....',
'.......g........',
'..CCCCCCCCCCCC..',
'..CwiwwpwwbwnC..',
'..CCCCCCCCCCCC..',
'...CsssssssssC..',
'....CsiiiissC...',
'....CsisssisC...',
'....CsiiiissC...',
'....CssssssC....',
'...CCCCCCCCCC...',
'..CsssssssssssC.',
'..CCCCCCCCCCCCC.',
'.DDDDDDDDDDDDDD.',
'................',
], { C: '#8ab8d8', s: '#dff2ff', i: '#a8d8f0', w: '#ffffff', p: '#b070e0', b: '#3a8ae8', n: '#8a6a3a', D: '#4a6a8a', g });
return { p, oc: '#1a2a3e' };
}

export function paintFifthSpecial(kind, dir, f) {
return kind === 'r88_fifth_altar' ? paintAltar(f) : null;
}
