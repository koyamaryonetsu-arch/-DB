







import { C10D_SHARD, C10D_SHARD_W, C10D_SHARD_M, C10D_SHARD_S, C10D_MIRARE, C10D_COPY } from './monsters-c10d.js?v=fa5bfdad8296';
import { C10D_BATTLE_B as C10D_BATTLE, C10D_TRACKS_B as C10D_TRACKS } from '../maps/c10d-flags.js?v=fa5bfdad8296';

import './boss-hints-c10d.js?v=fa5bfdad8296';

const GATE = (group) => ({ group, bg: 'c10d_stair', bgm: C10D_TRACKS.gate, canFlee: false, boss: true });
export const FIXED_C10D = {
[C10D_BATTLE.gate1]: GATE([[C10D_SHARD, 1, 1]]),
[C10D_BATTLE.gate2]: GATE([[C10D_SHARD_W, 2, 2]]),
[C10D_BATTLE.gate3]: GATE([[C10D_SHARD_M, 2, 2]]),
[C10D_BATTLE.gate4]: GATE([[C10D_SHARD_S, 3, 3]]),
[C10D_BATTLE.mirror]: { group: [[C10D_MIRARE, 1, 1], [C10D_COPY, 1, 1]], bg: 'c10d_summit', bgm: C10D_TRACKS.mirror, canFlee: false, boss: true },
};

export const C10D_GATE_ORDER = [C10D_BATTLE.gate1, C10D_BATTLE.gate2, C10D_BATTLE.gate3, C10D_BATTLE.gate4];
