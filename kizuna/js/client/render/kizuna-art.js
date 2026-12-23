







import { PARTY_ANIMS } from './battlefx-jobs2.js?v=9cac4326539a';
import { KUUCHOU_ART } from './kizuna-kuuchou.js?v=9cac4326539a';
import { HOKAGE_ART } from './kizuna-hokage.js?v=9cac4326539a';
import { HYAKKI_ART } from './kizuna-hyakki.js?v=9cac4326539a';
import { KENGOU_ART } from './kizuna-kengou.js?v=9cac4326539a';
import { SAISHOU_ART } from './kizuna-saishou.js?v=9cac4326539a';
import { PTA_ART } from './kizuna-pta.js?v=9cac4326539a';
import { KEIJI_ART } from './kizuna-keiji.js?v=9cac4326539a';
import { OTENKI_ART } from './kizuna-otenki.js?v=9cac4326539a';
import { TOUKA_ART } from './kizuna-touka.js?v=9cac4326539a';

export const KIZUNA_ART = [
KUUCHOU_ART, // 熱と風の空調マスター
HOKAGE_ART, // 八竜の火影
HYAKKI_ART, // 百きの大将
KENGOU_ART, // 天下無そうの剣ごう
SAISHOU_ART, // 国を動かす名さいしょう
PTA_ART, // 伝説のPTA会長
KEIJI_ART, // 元ヤンのけいじ
OTENKI_ART, // おてんき格闘流の師はん
TOUKA_ART, // 等価交かんの大魔道士
];

const byId = (key) => Object.fromEntries(KIZUNA_ART.filter((k) => k[key]).map((k) => [k.id, k[key]]));
export const KIZUNA_OUTFIT = byId('outfit');
export const KIZUNA_BODY = byId('body');
export const KIZUNA_HAT = byId('hat');
export const KIZUNA_OLD_LOOK = byId('oldLook');
export const KIZUNA_AURA = Object.assign({}, ...KIZUNA_ART.map((k) => k.aura || {}));
export const KIZUNA_EMBLEM = Object.assign({}, ...KIZUNA_ART.map((k) => k.emblems || {}));
export const KIZUNA_HIT = Object.assign({}, ...KIZUNA_ART.map((k) => k.fx?.hit || {}));
export const KIZUNA_SFX = Object.assign({}, ...KIZUNA_ART.map((k) => k.fx?.sfx || {}));
export const KIZUNA_ANIMS = new Set(KIZUNA_ART.flatMap((k) => [...(k.fx?.anims || [])]));

for (const k of KIZUNA_ART) for (const a of k.fx?.party || []) PARTY_ANIMS.add(a);


export function playKizunaFx(fx, anim, targets, element, opts, W, H) {
if (!KIZUNA_ANIMS.has(anim)) return false;
for (const k of KIZUNA_ART) if (k.fx?.anims.has(anim)) return k.fx.play(fx, anim, targets, element, opts, W, H);
return false;
}

export function addKizunaVehicleArt(ART, kit) {
for (const k of KIZUNA_ART) if (k.vehicle) ART[k.vehicle.id] = k.vehicle.art(kit);
}
