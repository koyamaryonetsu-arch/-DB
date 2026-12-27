// レースの 乗り物: その人が 本当に 持って いる 物だけ 選べる（1つも ない 人には「貸し馬車」）
//   持って いる しるし … 乗り物屋・景品・クエスト・物語の 乗り物は c.vehicles（data/vehicles.js）。馬車は c.wagon、船・大鳥・竜は 物語の 旗
//   強さは 種類（TYPES）だけで きまる。どの 種類も 合わせて 12。種類が ちがっても タイムは ほとんど 同じ（test/race.test.js で たしかめる）
import { VEHICLES, ownedVehicles } from './vehicles.js';

// v 最高の 速さ・a 加速・t 曲がり（にぎる 力）・w 重さ（当たりに 強い）
export const TYPES = {
  horse: { name: '馬', v: 3, a: 4, t: 3, w: 2, line: '立ち上がりが速い' },
  beast: { name: '獣', v: 3, a: 3, t: 3, w: 3, line: '苦手がない' },
  dragon: { name: '竜と鳥', v: 4, a: 2, t: 4, w: 2, line: '速さに乗ると強い' },
  car: { name: '車', v: 4, a: 3, t: 3, w: 2, line: '直線でのびる' },
  cycle: { name: '二輪', v: 2, a: 4, t: 5, w: 1, line: '細かい曲がりに強い' },
  float: { name: '浮く物', v: 3, a: 3, t: 5, w: 1, line: 'するどく曲がる' },
  dash: { name: '術', v: 2, a: 5, t: 4, w: 1, line: 'すぐ最高の速さになる' },
  cart: { name: '荷車', v: 3, a: 2, t: 2, w: 5, line: '当たり負けしない' },
  ship: { name: '船', v: 4, a: 2, t: 2, w: 4, line: '重くて速い' },
  heavy: { name: '大型', v: 5, a: 1, t: 1, w: 5, line: '最高の速さは一番' },
};
const LIST = {
  horse: 'horse armor_horse pegasus water_horse white_horse hero_pegasus gold_mane_horse lucky_pegasus galaxy_pegasus zenmai_horse sr_star_horse',
  beast: 'yoshi slime big_tiger twin_cat panda white_dog sun_toad sky_hippo kin_kaba hippo_stage c15_buddy_ride c15_buddy_ride_ao c15_buddy_ride_mi panda_amagumo fd_storm_wolf sr_camel sr_turtle sr_dash_bird',
  dragon: 'baby_dragon thunder_dragon fire_dragon twin_dragons kagebunshin_ryu tenkakeru_ryu rei_bird patolamp_bird sky_bird sky_dragon star_dragon',
  car: 'taxi limo open_car relief_car patrol_car spy_car kart gold_open_car kei_truck kitchen_car qv_lamp_car qv_kinoko_car hover_pod',
  cycle: 'kickboard unicycle bicycle tricycle mamachari police_bike delivery_bike skateboard pogo big_ball gold_bicycle galaxy_bicycle star_bicycle teacher_bike qv_family_bike rocket_mamachari pta_sanrinsha roll_chair sr_shop_trike sr_lava_board',
  float: 'carpet cloud book broom crescent flying_card shooting_star lotus gold_carpet rainbow_carpet medal_carpet comet_cloud gold_cloud magic_disc tiny_planet typhoon_eye silk_hat qv_big_spoon weather_balloon netsukikyu detective_blimp drone',
  dash: 'dark_wings bukujutsu propeller sakura_dash glider gomu_rocket ninja_dash psy_float sr_onibi sr_kite',
  cart: 'wagon trolley gold_trolley qv_mini_cart food_cart rock_cart rickshaw big_cart feast_cart rensei_gochisou moon_carriage gold_mikoshi hyakki_mikoshi dark_throne tenka_ring qv_drill_sled qv_star_sled qv_dish_sled',
  ship: 'ship sand_ship pirate_cart swan_boat c14d_plate_ship sky_galleon sr_squid_boat sr_yuoke sr_iron_leaf',
  heavy: 'red_train town_bus fire_truck commuter_train steam_train lift_truck live_truck road_roller team_bus relay_car dream_express sr_windmill',
};
const TYPE = new Map(Object.entries(LIST).flatMap(([t, s]) => s.split(' ').map((id) => [id, t])));
export const typeOf = (id) => TYPE.get(id) || 'beast'; // 新しい 乗り物で まだ 書いて いない 物は 苦手の ない 形
export const statOf = (id) => TYPES[typeOf(id)];

// 物語で 手に入る 乗り物（c.vehicles に 入らない 物）。have … 持って いるか
export const STORY_RIDES = [
  { id: 'wagon', name: '馬車', have: (c) => !!c.wagon },
  { id: 'ship', name: 'しおかぜ号', have: (c) => !!c.flags?.c2_ship },
  { id: 'sky_bird', name: '大鳥フウラ', have: (c) => !!c.flags?.sky_flute },
  { id: 'sky_dragon', name: '星の竜アステル', have: (c) => !!c.flags?.c3_dragon && !c.flags?.c5_wings },
  { id: 'star_dragon', name: '星の竜アステル', have: (c) => !!c.flags?.c5_wings },
  { id: 'sand_ship', name: 'すなかぜ号', have: (c) => !!c.flags?.c4_ship },
];
export const LOAN = { id: 'wagon', name: '貸し馬車', loan: true };
// その人が 選べる 乗り物 [{ id, name, type }]。いま 乗って いる 物が 先頭
export function raceRides(c) {
  const l = [...STORY_RIDES.filter((r) => r.have(c)).map(({ id, name }) => ({ id, name })), ...ownedVehicles(c).map((id) => ({ id, name: VEHICLES[id].name }))].map((r) => ({ ...r, type: typeOf(r.id) }));
  if (!l.length) return [{ ...LOAN, type: typeOf(LOAN.id) }];
  const now = l.findIndex((r) => r.id === c.vehicle); if (now > 0) l.unshift(...l.splice(now, 1));
  return l;
}
