
import { VEHICLE_SHOP, vehicleShelf, ownedVehicles, chosenVehicle, buyVehicle, chooseVehicle, cleanVehicles } from '../data/vehicles.js?v=bcf5f347c9f8';


export function vehicleShopInfo(world, s) {
const c = s.char;
if (!c || c.species) return null;
cleanVehicles(c);
s.openVehicleShop = true;
return { name: VEHICLE_SHOP.name, keeper: VEHICLE_SHOP.keeper, hello: VEHICLE_SHOP.hello, shelf: vehicleShelf(c), owned: ownedVehicles(c), chosen: chosenVehicle(c) };
}


export function vehicleShopAction(world, s, msg, reply) {
const c = s.char;
if (!c || c.species || !s.openVehicleShop) return reply(false, '');
const extra = () => ({ shelf: vehicleShelf(c), owned: ownedVehicles(c), chosen: chosenVehicle(c) });

if (msg.action === 'ride') {
const r = chooseVehicle(c, msg.id ?? null);
return reply(r.ok, r.text, extra());
}
if (msg.action !== 'buy') return reply(false, '');
const r = buyVehicle(c, String(msg.id || ''));
if (r.ok && msg.ride) chooseVehicle(c, msg.id);
return reply(r.ok, r.text, extra());
}


export function vehicleMenuAction(world, s, msg) {
const c = s.char;
if (!c || c.species) return { ok: false, text: '' };
return chooseVehicle(c, msg.id ?? null);
}


export function vehicleSnap(p) {
if (!p?.moving || !p.running || p.flying || p.busy) return null;
return chosenVehicle(p.char);
}
