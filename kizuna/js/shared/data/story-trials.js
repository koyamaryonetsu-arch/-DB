


export const TRIAL_HOOKS = {};
const call = (k) => [['call', (run) => TRIAL_HOOKS[k]?.(run)]];

export const TRIAL_KEEPER = '試練の番人';

export const TRIAL_SCRIPTS = {
trial_keeper: () => call('keeper'),
};
