








export const SKILL_UPS = {

sz_kame: 'sy_kamehameha',
s2_kame: 'sz_kame',
s3_kame: 's2_kame',
hi_bigbang_kame: 'sy_bigbang',
s2_final: 'sz_kikouha',

am_meragaia: 'merazoma',
hi_ima_mera: 'merazoma',
am_begiragon: 'begirama',
hi_giragureido: 'begirama',
am_ionazun: 'iora',
dz_iogurande: 'iora',
sg_bagikurosu: 'bagima',
hp_bagimuta: 'sg_bagikurosu',

dk_gigabreak: 'mk_inazuma',
lt_gigacross: 'hr_gigaslash',

kaito_kid_sig: 'kt_card',
sl_hashira: 'al_toge',
fullmetal_sig: 'sl_hashira',
state_alchemist_sig: 'al_bakuhatsu',
sailor_moon_sig: 'sailor_soldier_sig',
harry_sig: 'ws_hikari',
};


export function skillBase(id) {
return SKILL_UPS[id] || null;
}
