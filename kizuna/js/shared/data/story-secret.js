

export const SD_HOOKS = {};

const call = (k) => () => [['call', (run) => SD_HOOKS[k]?.(run)]];

export const SD_SCRIPTS = {

sd_door: call('door'),

sd_guide: call('guide'),
sd_board: call('board'),
sd_enter: call('enter'),

sd_down: call('down'),
sd_up: () => [['say', null, '上り階段は、不思議な力でふさがっている…。\n（入口へもどるときは、リレミトか導きの糸を使おう。5階ごとの休み所からも、もどれるよ）']],

sd_rest: call('rest'),
sd_chest: call('chest'),

sd_inn: call('inn'),
sd_shop: call('shop'),
sd_guard: call('down'),


sd_fake: call('fake'),
sd_box_hit: call('boxHit'),
sd_box_empty: call('boxEmpty'),
sd_box_jack: call('boxJack'),
sd_tea: call('tea'),
sd_craftsman: call('craft'),
sd_cart: call('cart'),
sd_kotatsu: call('kotatsu'),
};
