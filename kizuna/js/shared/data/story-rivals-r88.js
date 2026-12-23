


import { RIVAL_DOORS } from './rivals-r88.js?v=9cac4326539a';

export const RIVAL_HOOKS = {};

export const RIVAL_SCRIPTS = Object.fromEntries(RIVAL_DOORS.map((d) => [`rival_door_${d.work}`, () => [['call', (run) => RIVAL_HOOKS.door?.(run, d.work)]]]));
