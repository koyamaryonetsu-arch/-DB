











import { PERK_TEXT } from './items-r31.js?v=9507974a6014';

export const PURSE_ID = 'r81_purse';
export const VAULT_ID = 'r81_vault';

export const WIPE_DIV = 2;

export const ITEMS_R81 = {
[PURSE_ID]: {
name: 'へそくりのさいふ', type: 'acc', rank: 1, price: 150, perk: 'wipeQuarter', wipeDiv: 4, wipeWord: 'さいふ',
desc: 'へそくりを、こっそりしまっておく小さなさいふ。つけていると、全滅した時にへるお金が、半分から4分の1になる。強さは上がらない。',
},
[VAULT_ID]: {
name: '金庫番のお守り', type: 'acc', rank: 10, price: 15000, perk: 'wipeTenth', wipeDiv: 10, wipeWord: 'お守り',
desc: 'お金を守る、金庫番の小さなお守り。つけていると、全滅した時にへるお金が、半分から10分の1になる。強さは上がらない。',
},
};

export const R81_ITEM_KANA = { [PURSE_ID]: 'へそくりのさいふ', [VAULT_ID]: 'きんこばんのおまもり' };

Object.assign(PERK_TEXT, {
wipeQuarter: '全滅した時にへるお金が、半分から4分の1になる',
wipeTenth: '全滅した時にへるお金が、半分から10分の1になる',
});


export const wipeShare = (div) => (div === WIPE_DIV ? '半分' : `${div}分の1`);




export const R81_SHOP_ADD = {
village: [PURSE_ID],
item: [PURSE_ID],
past_item: [VAULT_ID],
c7_item: [VAULT_ID],
c7s_item: [VAULT_ID],
c7i_item: [VAULT_ID],
};

export function addR81Shops(shops) {
for (const [id, list] of Object.entries(R81_SHOP_ADD)) {
const shop = shops?.[id];
if (!shop || (shop.more || []).some((m) => m.r81)) continue;
shop.more = [...(shop.more || []), { show: {}, items: [...list], r81: true }];
}
}
