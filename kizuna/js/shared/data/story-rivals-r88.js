


import { RIVAL_DOORS } from './rivals-r88.js?v=fa5bfdad8296';

export const RIVAL_HOOKS = {};

export const RIVAL_SCRIPTS = Object.fromEntries(RIVAL_DOORS.map((d) => [`rival_door_${d.work}`, () => [['call', (run) => RIVAL_HOOKS.door?.(run, d.work)]]]));
