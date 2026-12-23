









import { MONSTERS } from './monsters.js?v=bcf5f347c9f8';

export const SD_GUARD_FROM = 40; // ここから 強く する 階
export const SD_GUARD_POW_DEFAULT = 1.3;
export const SD_GUARD_POW = {
tm_golem: 1.52, tm_king: 1.72, tm_dragon: 1.5, tm_knight: 1.75, tm_serpent: 1.88, tm_panther: 1.85,
giant_squid: 1.36, storm_general: 1.33,
blizzard_mammoth: 1.15, magma_golem: 1.16, flame_knight: 1.18, trial_guardian: 1.17,
armor_scorpion: 1.15, sand_whale: 1,
};


export const sdGuardLevel = (f) => Math.max(1, Math.floor(f)) + 5;

export function sdGuardStrength(f, species) {
const lv = sdGuardLevel(f);
if (f < SD_GUARD_FROM) return { lv, pow: 1 };
const base = SD_GUARD_POW[species] ?? (MONSTERS[species] ? SD_GUARD_POW_DEFAULT : 1);
return { lv, pow: base };
}
