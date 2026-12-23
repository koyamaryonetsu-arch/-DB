







import { KIZUNA_KUUCHOU } from './jobs-r98-kuuchou.js?v=bcf5f347c9f8';
import { KIZUNA_HOKAGE } from './jobs-r98-hokage.js?v=bcf5f347c9f8';
import { KIZUNA_HYAKKI } from './jobs-r98-hyakki.js?v=bcf5f347c9f8';
import { KIZUNA_KENGOU } from './jobs-r98-kengou.js?v=bcf5f347c9f8';
import { KIZUNA_SAISHOU } from './jobs-r98-saishou.js?v=bcf5f347c9f8';
import { KIZUNA_PTA } from './jobs-r98-pta.js?v=bcf5f347c9f8';
import { KIZUNA_KEIJI } from './jobs-r98-keiji.js?v=bcf5f347c9f8';
import { KIZUNA_OTENKI } from './jobs-r98-otenki.js?v=bcf5f347c9f8';
import { KIZUNA_TOUKA } from './jobs-r98-touka.js?v=bcf5f347c9f8';

export const KIZUNA = [
KIZUNA_KUUCHOU, // 第98回 K1班: 熱と風の空調マスター（烈火 ＋ 天才しせつ管理者）
KIZUNA_HOKAGE, // 第98回 K1班: 八竜の火影（烈火 ＋ 七代目火影）
KIZUNA_HYAKKI, // 第98回 K2班: 百きの大将（ばくりゅうはの大よう ＋ かっぱの大王）
KIZUNA_KENGOU, // 第98回 K2班: 天下無そうの剣ごう（竜神けんのサムライ ＋ 飛天御剣流けい承者）
KIZUNA_SAISHOU, // 第98回 K3班: 国を動かす名さいしょう（ほう神の大軍師 ＋ 総理大臣）
KIZUNA_PTA, // 第98回 K3班: 伝説のPTA会長（おにの手のじごく先生 ＋ 最強のおかん）
KIZUNA_KEIJI, // 第98回 K4班: 元ヤンのけいじ（魔界の王の子 ＋ トリプルフェイス）
KIZUNA_OTENKI, // 第98回 K4班: おてんき格闘流の師はん（飛竜しょう天はの達人 ＋ 天候をあやつる者）
KIZUNA_TOUKA, // 第98回 K4班: 等価交かんの大魔道士（ドラまた ＋ 真理のとびらをひらく者）
];


export const KIZUNA_IDS = KIZUNA.map((k) => k.job.id);
export const isKizuna = (id) => KIZUNA_IDS.includes(id);

export const kizunaOf = (id) => KIZUNA.find((k) => k.job.id === id) || null;

export function kizunaMap(key) {
const out = {};
for (const k of KIZUNA) if (k[key] !== undefined) out[k.job.id] = k[key];
return out;
}

export const KIZUNA_ABILITIES = Object.assign({}, ...KIZUNA.map((k) => k.abilities));
export const KIZUNA_HIRA_ABILITIES = Object.assign({}, ...KIZUNA.map((k) => k.hira?.abilities || {}));
export const KIZUNA_HIRAMEKI = Object.assign({}, ...KIZUNA.map((k) => k.hira?.conds || {}));
export const KIZUNA_VEHICLES = Object.fromEntries(KIZUNA.filter((k) => k.vehicle).map((k) => [k.vehicle.id, k.vehicle.v]));
