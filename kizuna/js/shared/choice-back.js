






const BACK_WORDS = new Set([
'いいえ', 'やめる', 'もどる', 'とめる', 'またこんど', 'また今度', 'ごめんね', 'あとで', '後で', 'あとにする',
'やめておく', 'まだ、やめておく', 'まだ', 'まだ準備する', '準備をしてから', '考えなおす', '考え直す',
'そのまま', '続ける', 'つづける',
]);
const BACK_RE = [/^そのまま.*もらう$/, /が酒場で待つ$/];

const CAREFUL_RE = [/を仲間にしてあげますか？$/, /のために、どうする？$/];

const labelOf = (o) => (o && typeof o === 'object' ? String(o.label ?? '') : String(o ?? ''));
export const isBackLabel = (o) => {
const s = labelOf(o);
return BACK_WORDS.has(s) || BACK_RE.some((re) => re.test(s));
};


export function backIndex(options) {
const list = options || [];
for (let i = list.length - 1; i >= 0; i--) {
if (isBackLabel(list[i]) && !(list[i] && typeof list[i] === 'object' && list[i].off)) return i;
}
return -1;
}


export function backAction(question, options) {
const i = backIndex(options);
if (i < 0) return {};
return CAREFUL_RE.some((re) => re.test(String(question || ''))) ? { move: i } : { pick: i };
}
