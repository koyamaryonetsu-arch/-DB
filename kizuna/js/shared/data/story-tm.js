

export const TM_HOOKS = {};

export const TM_SCRIPTS = {
tm_hunter: () => [['call', (run) => TM_HOOKS.hunter?.(run)]],
tm_exit: () => [['call', (run) => TM_HOOKS.exit?.(run)]],
tm_boss: () => [['call', (run) => TM_HOOKS.boss?.(run)]],
};


export const TM_STORY_SCRIPTS = ['tm_boss'];
