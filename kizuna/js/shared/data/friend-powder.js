







export const POWDER_ID = 'friend_powder';
export const POWDER = { mult: 2, battles: 10, max: 30 };

export const POWDER_ITEMS = {
[POWDER_ID]: {
name: '仲間の粉', type: 'use', price: 100, target: 'self', battle: false, field: true,
effect: { type: 'befriendBoost', mult: POWDER.mult, battles: POWDER.battles },
desc: `ふりかけると、魔物が仲間になりやすくなる（${POWDER.mult}倍・${POWDER.battles}回の戦い）。ボスや秘密のダンジョンの魔物には効かない。`,
},
};
export const POWDER_KANA = {
friend_powder: 'なかまのこな',
};
export const POWDER_SHOPS = ['item', 'port_item', 'kanatoko_item', 'safara_item'];


export function powderLeft(c) {
const n = Math.floor(Number(c?.befriendBoost) || 0);
return n > 0 ? Math.min(POWDER.max, n) : 0;
}


export function powderLabel(c) {
const n = powderLeft(c);
return n ? `仲間の粉\n残り${n}回` : '';
}
