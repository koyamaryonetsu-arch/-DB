


import { RIVAL_DOORS } from './rivals-r88.js?v=d0c8a3112ff6';

export const RIVAL_HOOKS = {};

export const RIVAL_SCRIPTS = Object.fromEntries(RIVAL_DOORS.map((d) => [`rival_door_${d.work}`, () => [['call', (run) => RIVAL_HOOKS.door?.(run, d.work)]]]));
