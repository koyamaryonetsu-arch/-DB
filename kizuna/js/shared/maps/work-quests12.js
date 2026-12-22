








import { npc } from './npc.js?v=9507974a6014';
import { C12B } from './c12b-flags.js?v=9507974a6014';
import { C12B_MAP } from './c12b-names.js?v=9507974a6014';
import { REEF_POS12B, LIGHT_POS12B, TOWN_POS12B } from './c12b-rows.js?v=9507974a6014';


export const WQ12_OPEN = { song: C12B.voice, pirate: C12B.keeper, ledger: C12B.act2 };
export const WQ12 = {
songStart: 'fq_song_start', songDone: 'fq_song_done', // 47. 人魚の 歌
pirateStart: 'fq_pirate_start', pirateDone: 'fq_pirate_done', // 48. 海賊の 宝の 地図
ledgerStart: 'fq_ledger_start', ledgerDone: 'fq_ledger_done', // 49. 港の 荷物の 帳面
};

const K = REEF_POS12B.kids, L = LIGHT_POS12B, Tw = TOWN_POS12B;

const WORK12_NPCS = [

[C12B_MAP.reef, 'fq_song_host', '人魚の子どもミルル', 'c12b_merkid', 'fq_song_host', K[0].x, K[0].y, { dir: 'down' }, WQ12_OPEN.song],
[C12B_MAP.reef, 'fq_song_v1', '人魚の子どもポポ', 'c12b_merkid2', 'fq_song_v1', K[1].x, K[1].y, { dir: 'left' }, WQ12_OPEN.song],

[C12B_MAP.light, 'fq_pirate_host', '灯台守の孫ナギ', 'boy', 'fq_pirate_host', L.nagi.x, L.nagi.y, { dir: 'down' }, WQ12_OPEN.pirate],
[C12B_MAP.light, 'fq_pirate_v1', 'つり好きのモリじい', 'fisher', 'fq_pirate_v1', 5, 11, { dir: 'right' }, WQ12_OPEN.pirate],

[C12B_MAP.town, 'fq_ledger_host', '港の荷物係ソロバ', 'banker', 'fq_ledger_host', Tw.clerk.x, Tw.clerk.y, { dir: 'down' }, WQ12_OPEN.ledger],
[C12B_MAP.town, 'fq_ledger_v1', '荷物運びのガッツ', 'sailor', 'fq_ledger_v1', 7, 18, { dir: 'up' }, WQ12_OPEN.ledger],
];
export const WORK12_NPC_IDS = WORK12_NPCS.map((r) => r[1]);


export function attachWorkQuests12(maps) {
for (const [mapId, id, name, sprite, script, x, y, opts, open] of WORK12_NPCS) {
const m = maps[mapId];
if (m) m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: { all: [open] } }));
}
return maps;
}
