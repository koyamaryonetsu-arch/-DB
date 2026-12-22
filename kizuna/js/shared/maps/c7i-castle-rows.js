

















export const C7IC_W = 32;
export const C7IC_H = 20;
const wall = '#'.repeat(32);
const inner = (s) => {
if (s.length !== 30) throw new Error(`c7i_castleの行の長さ${s.length}:${s}`);
return `#${s}#`;
};
const R = (ch, n) => ch.repeat(n);

export const C7IC_ROWS = {

1: [
wall,
inner('i.............U..............i'),
inner(R('.', 30)),
inner('....p........M..........p.....'),
inner(R('.', 30)),
inner(R('f', 30)),
inner(R('f', 30)),
inner(R('.', 30)),
inner('.....$...................$....'),
inner('...p..................p.......'),
inner(R('.', 30)),
inner(R('g', 30)),
inner(R('g', 30)),
inner(R('.', 30)),
inner('...p.........M.........p......'),
inner(R('.', 30)),
inner(R('.', 30)),
inner('i.............A..............i'),
`${R('#', 15)}O${R('#', 16)}`,
wall,
],

2: [
wall,
inner('i.....................U......i'),
inner(R('.', 30)),
inner(`${R('#', 21)}.${R('#', 8)}`),
inner('ffffffffffffffffffffffffffffff'),
inner('fffffZffffffffffffffffffffffff'),
inner('ffffffffffffffffffffffZfffffff'),
inner('fffffffffffffffffffffffffffffZ'),
inner('fffffffffffffffffffffffffZffff'),
inner('ffffffffffZffffffffffffffffff$'),
inner('fffffffffffffffffffffZffffffff'),
inner('ffffffffffffffffffffffffffffff'),
inner('ffZfffffffffffffffffffffffffff'),
inner('fffffffffffffffZffffffffffffff'),
inner('ffffffffffffffffffffffffffffff'),
inner('ffffffffffffffffffffffffffffff'),
inner('...p.........M..........p.....'),
inner('.$............................'),
inner('iA.D.........................i'),
wall,
],


3: [
wall,
inner('i...........$.U..............i'),
inner(R('.', 30)),
inner('....p..................p......'),
inner(R('f', 30)),
inner(`${R('f', 20)}Z${R('f', 9)}`),
inner(`${R('g', 18)}..${R('g', 10)}`),
inner(R('g', 30)),
inner(`${R('g', 3)}Z${R('g', 26)}`),
inner(`${R('f', 4)}..${R('f', 24)}`),
inner(R('f', 30)),
inner(`${R('f', 26)}Z${R('f', 3)}`),
inner(`${R('g', 24)}..${R('g', 4)}`),
inner(R('g', 30)),
inner(R('g', 30)),
inner(R('.', 30)),
inner('...p.....M..........p.........'),
inner('.....$........................'),
inner('i.............AD.............i'),
wall,
],

4: [
wall,
inner('i.............U..............i'),
inner(R('.', 30)),
inner('...p......................p...'),
inner(R('.', 30)),
inner('.....M..............M.........'),
inner(R('.', 30)),
inner(R('.', 30)),
inner('..............F...............'),
inner(R('.', 30)),
inner(R('.', 30)),
inner('...p......................p...'),
inner(R('.', 30)),
inner('.....$..................$.....'),
inner(R('.', 30)),
inner(R('.', 30)),
inner('...p......................p...'),
inner(R('.', 30)),
inner('i.............AD.............i'),
wall,
],


5: [
wall,
inner(`i..........${R('#', 10)}.......i.`),
inner(`...........${R('#', 10)}.........`),
inner(`...p.......${R('#', 10)}....U....`),
inner(`...........${R('#', 10)}.........`),
inner(`.....M.....${R('#', 10)}...p.....`),
inner(`...........${R('#', 10)}.........`),
inner(`...........${R('#', 10)}.........`),
inner(`..........k#${R('w', 9)}.........`),
inner(`...........K${R('w', 9)}.....$...`),
inner(`...........#${R('w', 9)}.........`),
inner(`...........${R('#', 10)}.........`),
inner(`...p.......${R('#', 10)}....p....`),
inner(`...........${R('#', 10)}.........`),
inner(`...........${R('#', 10)}.........`),
inner(`.....$.....${R('#', 10)}.........`),
inner(`...........${R('#', 10)}.........`),
inner(`...........${R('#', 10)}....M....`),
inner(`i.....AD...${R('#', 10)}.......i.`),
wall,
],


6: [
wall,
inner('i..............U.............i'),
inner(R('.', 30)),
inner(`${R('#', 15)}.${R('#', 14)}`),
inner(R('I', 30)),
inner('IIIIIIIIIIIIIIIIIIIIIIIIIIIIII'),
inner('IIIIrZIIIIIIIIIIIIIIIIIIIIIIZI'),
inner('IIIIIIIIIIIIIIIrIIIIIIIIIIIIII'),
inner('IZIIIIIIIIIIIIIIIIIIIIIIIIIIII'),
inner('IIIIIIIIIIIIIIIIIIIIIIIIIZIIII'),
inner('IIIIIIIIIIZIIIIIIIIIIIIIIIIIII'),
inner('IIIIIIIIIIIIIIIIIIIIIIIIIIIIII'),
inner('IIIIIIIIIIIIIIIIIIIIZIIIIIIIII'),
inner('IIIIIIIIIIIIIIIZIIIIIIIIIIIIII'),
inner('IIIIIIIIIIIIIIIIIIIIIIIIIIIIII'),
inner('...p.........M..........p.....'),
inner(R('.', 30)),
inner('.$..........................$.'),
inner('i.AD.........................i'),
wall,
],

7: [
wall,
inner(`${R('#', 17)}i...........i`),
inner(`${R('#', 17)}..........U..`),
inner(`${R('#', 17)}......F......`),
inner(`${R('#', 17)}..M.......M..`),
inner(`${R('#', 17)}.............`),
inner(`${R('#', 17)}..p.......p..`),
inner(`${R('#', 17)}..........$..`),
inner(`${R('#', 23)}.${R('#', 6)}`),
inner(`${R('#', 23)}b${R('#', 6)}`),
inner(`${R('#', 23)}.${R('#', 6)}`),
inner(`${R('#', 23)}a${R('#', 6)}`),
inner(`${R('#', 23)}.${R('#', 6)}`),
inner(`${R('#', 23)}b${R('#', 6)}`),
inner(`${R('#', 23)}.${R('#', 6)}`),
inner(`i....i${R('#', 17)}a${R('#', 6)}`),
inner(`..$...${R('#', 17)}.${R('#', 6)}`),
inner(`.......a.b.a.b.a.b.a.b..${R('#', 6)}`),
inner(`.A.D.i${R('#', 24)}`),
wall,
],

8: [
wall,
inner(`${R('#', 7)}i..............i${R('#', 7)}`),
inner(`${R('#', 7)}....hhhhhhh.....${R('#', 7)}`),
inner(`${R('#', 7)}....h.....h.....${R('#', 7)}`),
inner(`${R('#', 7)}..p.h.....h..p..${R('#', 7)}`),
inner(`${R('#', 7)}....hhh.hhh.....${R('#', 7)}`),
inner(`${R('#', 7)}${R('.', 16)}${R('#', 7)}`),
inner(`${R('#', 7)}..p..........p..${R('#', 7)}`),
inner(`${R('#', 7)}${R('.', 16)}${R('#', 7)}`),
inner(`${R('#', 7)}${R('.', 16)}${R('#', 7)}`),
inner(`${R('#', 7)}${R('.', 16)}${R('#', 7)}`),
inner(`##${R('.', 26)}##`),
inner(`##${R('.', 26)}##`),
inner(`##..p${R('.', 20)}p..##`),
inner(`##...$${R('.', 18)}$...##`),
inner(`##${R('.', 26)}##`),
inner(`##${R('.', 26)}##`),
inner(`##${R('.', 13)}A${R('.', 12)}##`),
`${R('#', 16)}D${R('#', 15)}`,
wall,
],
};
